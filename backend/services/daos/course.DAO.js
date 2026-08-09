import db from "../../config/db.js";

class CourseDAO {
  // Lấy tất cả khoá học
  async getAllCourses() {
    try {
      const [rows] = await db.execute("SELECT * FROM course");
      return rows;
    } catch (error) {
      return false;
    }
  }

  // Lấy khoá học theo ID
  async getCourseById(id) {
    try {
      const [rows] = await db.execute("SELECT * FROM course WHERE id = ?", [
        id,
      ]);
      return rows.length > 0 ? rows[0] : false;
    } catch (error) {
      return false;
    }
  }

  // Tạo khoá học mới
  async createCourse(
    name,
    price,
    max_student,
    current_student = 0,
    full_student = false,
  ) {
    try {
      const [result] = await db.execute(
        "INSERT INTO course (name, price, max_student, current_student, full_student) VALUES (?, ?, ?, ?, ?)",
        [name, price, max_student, current_student, full_student],
      );
      return result.insertId
        ? {
            id: result.insertId,
            name,
            price,
            max_student,
            current_student,
            full_student,
          }
        : false;
    } catch (error) {
      return false;
    }
  }

  // Cập nhật khoá học
  async updateCourse(
    id,
    name,
    price,
    max_student,
    current_student,
    full_student,
  ) {
    try {
      const [result] = await db.execute(
        "UPDATE course SET name = ?, price = ?, max_student = ?, current_student = ?, full_student = ? WHERE id = ?",
        [name, price, max_student, current_student, full_student, id],
      );
      // Trả về khoá học vừa cập nhật
      if (result.affectedRows > 0) {
        return this.getCourseById(id);
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Xoá khoá học
  async deleteCourse(id) {
    try {
      const [result] = await db.execute("DELETE FROM course WHERE id = ?", [
        id,
      ]);
      return result.affectedRows > 0 ? true : false;
    } catch (error) {
      return false;
    }
  }
}

export default new CourseDAO();
