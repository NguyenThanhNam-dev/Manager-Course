import connect from "../../config/db.js";

class StudentInClassDAO {
  // Lấy tất cả bản ghi student_classes
  async getAll() {
    try {
      const [rows] = await connect.execute("SELECT * FROM student_classes");
      return rows.length > 0 ? rows : false;
    } catch (error) {
      return false;
    }
  }

  // Lấy student_class theo id
  async getById(id) {
    try {
      const [rows] = await connect.execute(
        "SELECT * FROM student_classes WHERE id = ?",
        [id],
      );
      return rows.length > 0 ? rows[0] : false;
    } catch (error) {
      return false;
    }
  }

  // Tạo bản ghi student_class mới, đồng thời tăng sĩ số lớp & khóa học
  async create({ student_id, class_code, fullname }) {
    const conn = await connect.getConnection();
    try {
      await conn.beginTransaction();

      // 1. Thêm học viên vào lớp
      const [result] = await conn.execute(
        "INSERT INTO student_classes (student_id, class_code, fullname) VALUES (?, ?, ?)",
        [student_id, class_code, fullname],
      );
      if (result.affectedRows <= 0) {
        await conn.rollback();
        return false;
      }

      // 2. Tăng sĩ số lớp
      const [classRows] = await conn.execute(
        "SELECT course_id FROM class WHERE class_code = ?",
        [class_code],
      );
      if (classRows.length > 0) {
        const course_id = classRows[0].course_id;
        await conn.execute(
          "UPDATE class SET current_student = current_student + 1 WHERE class_code = ?",
          [class_code],
        );
        // 3. Tăng sĩ số khóa học tương ứng
        if (course_id) {
          await conn.execute(
            "UPDATE course SET current_student = current_student + 1 WHERE id = ?",
            [course_id],
          );
        }
      }

      await conn.commit();

      const [rows] = await conn.execute(
        "SELECT * FROM student_classes WHERE id = ?",
        [result.insertId],
      );
      return rows.length > 0 ? rows[0] : false;
    } catch (error) {
      await conn.rollback();
      return false;
    } finally {
      conn.release();
    }
  }

  // Cập nhật thông tin student_class
  async update({ id, student_id, class_code, fullname }) {
    try {
      // Build dynamic fields (allow partial updates)
      let fields = [];
      let values = [];
      if (student_id !== undefined) {
        fields.push("student_id = ?");
        values.push(student_id);
      }
      if (class_code !== undefined) {
        fields.push("class_code = ?");
        values.push(class_code);
      }
      if (fullname !== undefined) {
        fields.push("fullname = ?");
        values.push(fullname);
      }
      if (fields.length === 0) return false;

      values.push(id); // id at the end for WHERE clause

      const [result] = await connect.execute(
        `UPDATE student_classes SET ${fields.join(", ")} WHERE id = ?`,
        values,
      );
      if (result.affectedRows > 0) {
        const [rows] = await connect.execute(
          "SELECT * FROM student_classes WHERE id = ?",
          [id],
        );
        return rows.length > 0 ? rows[0] : false;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Xoá student_class theo id, đồng thời giảm sĩ số lớp & khóa học
  async delete(id) {
    const conn = await connect.getConnection();
    try {
      await conn.beginTransaction();

      // 1. Lấy thông tin bản ghi trước khi xóa (để biết class_code)
      const [rows] = await conn.execute(
        "SELECT * FROM student_classes WHERE id = ?",
        [id],
      );
      if (rows.length <= 0) {
        await conn.rollback();
        return false;
      }
      const { class_code } = rows[0];

      // 2. Xóa học viên khỏi lớp
      const [result] = await conn.execute(
        "DELETE FROM student_classes WHERE id = ?",
        [id],
      );
      if (result.affectedRows <= 0) {
        await conn.rollback();
        return false;
      }

      // 3. Giảm sĩ số lớp (không xuống dưới 0)
      const [classRows] = await conn.execute(
        "SELECT course_id FROM class WHERE class_code = ?",
        [class_code],
      );
      if (classRows.length > 0) {
        const course_id = classRows[0].course_id;
        await conn.execute(
          "UPDATE class SET current_student = GREATEST(current_student - 1, 0) WHERE class_code = ?",
          [class_code],
        );
        // 4. Giảm sĩ số khóa học tương ứng
        if (course_id) {
          await conn.execute(
            "UPDATE course SET current_student = GREATEST(current_student - 1, 0) WHERE id = ?",
            [course_id],
          );
        }
      }

      await conn.commit();
      return true;
    } catch (error) {
      await conn.rollback();
      return false;
    } finally {
      conn.release();
    }
  }
}

export default new StudentInClassDAO();
