import connect from "../../config/db.js";

class StudentStatusDAO {
  // Lấy id mới tiếp theo (bảng student_status không có AUTO_INCREMENT)
  async getNextId() {
    try {
      const [rows] = await connect.execute(
        "SELECT COALESCE(MAX(id), 0) AS max_id FROM student_status",
      );
      return rows.length > 0 ? Number(rows[0].max_id) + 1 : 1;
    } catch (error) {
      return 1;
    }
  }

  // Create student_status record
  async create({
    id,
    class_sessions_id,
    student_id,
    fullname,
    absent = false,
  }) {
    try {
      const [result] = await connect.execute(
        "INSERT INTO student_status (id, class_sessions_id, student_id, fullname, absent) VALUES (?, ?, ?, ?, ?)",
        [id, class_sessions_id, student_id, fullname, absent],
      );
      if (result.affectedRows > 0) {
        const [rows] = await connect.execute(
          "SELECT * FROM student_status WHERE id = ?",
          [id],
        );
        return rows.length > 0 ? rows[0] : false;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Read: Get all student_status records
  async getAll() {
    try {
      const [rows] = await connect.execute("SELECT * FROM student_status");
      return rows.length > 0 ? rows : [];
    } catch (error) {
      return [];
    }
  }

  // Read: Get a student_status record by id
  async getById(id) {
    try {
      const [rows] = await connect.execute(
        "SELECT * FROM student_status WHERE id = ?",
        [id],
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      return null;
    }
  }

  // Get student_status by class_sessions_id
  async getByClassSessionId(class_sessions_id) {
    try {
      const [rows] = await connect.execute(
        "SELECT * FROM student_status WHERE class_sessions_id = ?",
        [class_sessions_id],
      );
      return rows.length > 0 ? rows : [];
    } catch (error) {
      return [];
    }
  }

  // Get student_status by student_id
  async getByStudentId(student_id) {
    try {
      const [rows] = await connect.execute(
        "SELECT * FROM student_status WHERE student_id = ?",
        [student_id],
      );
      return rows.length > 0 ? rows : [];
    } catch (error) {
      return [];
    }
  }

  // Get student_status by absent
  async getByAbsent(absent) {
    try {
      const [rows] = await connect.execute(
        "SELECT * FROM student_status WHERE absent = ?",
        [absent],
      );
      return rows.length > 0 ? rows : [];
    } catch (error) {
      return [];
    }
  }

  // Update student_status by id
  async update({ id, class_sessions_id, student_id, fullname, absent }) {
    try {
      // Build dynamic fields (allow partial updates)
      let fields = [];
      let values = [];
      if (class_sessions_id !== undefined) {
        fields.push("class_sessions_id = ?");
        values.push(class_sessions_id);
      }
      if (student_id !== undefined) {
        fields.push("student_id = ?");
        values.push(student_id);
      }
      if (fullname !== undefined) {
        fields.push("fullname = ?");
        values.push(fullname);
      }
      if (absent !== undefined) {
        fields.push("absent = ?");
        values.push(absent);
      }
      if (fields.length === 0) return false;

      values.push(id); // id at the end for WHERE clause

      const [result] = await connect.execute(
        `UPDATE student_status SET ${fields.join(", ")} WHERE id = ?`,
        values,
      );
      if (result.affectedRows > 0) {
        const [rows] = await connect.execute(
          "SELECT * FROM student_status WHERE id = ?",
          [id],
        );
        return rows.length > 0 ? rows[0] : false;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Delete student_status by id
  async delete(id) {
    try {
      const [result] = await connect.execute(
        "DELETE FROM student_status WHERE id = ?",
        [id],
      );
      return result.affectedRows > 0;
    } catch (error) {
      return false;
    }
  }
}

export default new StudentStatusDAO();
