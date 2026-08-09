import studentInClassDAO from "../daos/student-in-class.DAO.js";

class StudentInClassService {
  // Lấy tất cả student_classes
  async getAll(req) {
    try {
      const data = await studentInClassDAO.getAll();
      if (data) {
        return { success: true, data };
      } else {
        return { success: false, message: "No student classes found" };
      }
    } catch (error) {
      return { success: false, message: "Error retrieving student classes" };
    }
  }

  // Lấy student_class theo id
  async getById(req) {
    try {
      const { id } = req.params;
      const data = await studentInClassDAO.getById(id);
      if (data) {
        return { success: true, data };
      } else {
        return { success: false, message: "Student class not found" };
      }
    } catch (error) {
      return { success: false, message: "Error retrieving student class" };
    }
  }

  // Tạo mới một student_class
  async create(req) {
    try {
      const { student_id, class_code, fullname } = req.body;
      const data = await studentInClassDAO.create({
        student_id,
        class_code,
        fullname,
      });
      if (data) {
        return {
          success: true,
          data,
          message: "Student class created successfully",
        };
      } else {
        return { success: false, message: "Failed to create student class" };
      }
    } catch (error) {
      return { success: false, message: "Error creating student class" };
    }
  }

  // Cập nhật student_class
  async update(req) {
    try {
      const { id, student_id, class_code, fullname } = req.body;
      const data = await studentInClassDAO.update({
        id,
        student_id,
        class_code,
        fullname,
      });
      if (data) {
        return {
          success: true,
          data,
          message: "Student class updated successfully",
        };
      } else {
        return { success: false, message: "Failed to update student class" };
      }
    } catch (error) {
      return { success: false, message: "Error updating student class" };
    }
  }

  // Xoá student_class theo id
  async delete(req) {
    try {
      const { id } = req.body;
      const success = await studentInClassDAO.delete(id);
      if (success) {
        return { success: true, message: "Student class deleted successfully" };
      } else {
        return { success: false, message: "Failed to delete student class" };
      }
    } catch (error) {
      return { success: false, message: "Error deleting student class" };
    }
  }
}

export default new StudentInClassService();
