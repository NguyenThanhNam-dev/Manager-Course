import db from "../../config/db.js";

class ClassDAO {
  // Lấy tất cả lớp học
  async getAllClasses() {
    try {
      const [rows] = await db.execute("SELECT * FROM class");
      return rows;
    } catch (error) {
      return false;
    }
  }

  // Lấy lớp học theo ID
  async getClassById(id) {
    try {
      const [rows] = await db.execute("SELECT * FROM class WHERE id = ?", [id]);
      return rows.length > 0 ? rows[0] : false;
    } catch (error) {
      return false;
    }
  }

  // Lấy lớp học theo class_code
  async getClassByCode(class_code) {
    try {
      const [rows] = await db.execute(
        "SELECT * FROM class WHERE class_code = ?",
        [class_code],
      );
      return rows.length > 0 ? rows[0] : false;
    } catch (error) {
      return false;
    }
  }

  // Lấy danh sách lớp học theo course_id
  async getClassesByCourseId(course_id) {
    try {
      const [rows] = await db.execute(
        "SELECT * FROM class WHERE course_id = ?",
        [course_id],
      );
      return rows;
    } catch (error) {
      return false;
    }
  }

  // Tạo lớp học mới
  async createClass(
    class_index,
    course_id,
    max_student,
    current_student,
    day,
    shift,
    start_date,
    end_date,
  ) {
    try {
      // Truy vấn lấy tên khoá học để tạo class_code
      const [courseRows] = await db.execute(
        "SELECT name FROM course WHERE id = ?",
        [course_id],
      );
      if (courseRows.length === 0) return false;
      const courseName = courseRows[0].name || "COURSE";

      // Tạo class_code, ví dụ: JAVA-05-M
      // class_index padded 2 số, shift đầu (M/A/E)
      let shiftShort = "";
      if (shift === "morning") shiftShort = "M";
      else if (shift === "afternoon") shiftShort = "A";
      else if (shift === "evening") shiftShort = "E";
      const classCode = `${courseName.replace(/\s/g, "").toUpperCase()}-${String(class_index).padStart(2, "0")}-${shiftShort}`;

      const [result] = await db.execute(
        `INSERT INTO class (class_index, course_id, class_code, max_student, current_student, day, shift, start_date, end_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          class_index,
          course_id,
          classCode,
          max_student,
          current_student,
          day,
          shift,
          start_date,
          end_date,
        ],
      );
      if (result.insertId) {
        return {
          id: result.insertId,
          class_index,
          course_id,
          class_code: classCode,
          max_student,
          current_student,
          day,
          shift,
          start_date,
          end_date,
        };
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Cập nhật lớp học
  async updateClass(
    id,
    class_index,
    course_id,
    max_student,
    current_student,
    day,
    shift,
    start_date,
    end_date,
  ) {
    try {
      // Lấy class_code cũ nếu cần (không đổi class_code khi update)
      const classObj = await this.getClassById(id);
      if (!classObj) return false;

      // Giữ nguyên class_index nếu không được gửi lên (frontend không gửi field này khi sửa)
      const finalClassIndex =
        class_index !== undefined ? class_index : classObj.class_index;

      const [result] = await db.execute(
        `UPDATE class 
            SET class_index = ?, 
                course_id = ?, 
                max_student = ?, 
                current_student = ?, 
                day = ?, 
                shift = ?, 
                start_date = ?, 
                end_date = ? 
         WHERE id = ?`,
        [
          finalClassIndex,
          course_id,
          max_student,
          current_student,
          day,
          shift,
          start_date,
          end_date,
          id,
        ],
      );
      if (result.affectedRows > 0) {
        return this.getClassById(id);
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Xóa lớp học
  async deleteClass(id) {
    try {
      const [result] = await db.execute("DELETE FROM class WHERE id = ?", [id]);
      return result.affectedRows > 0 ? true : false;
    } catch (error) {
      return false;
    }
  }
}

export default new ClassDAO();
