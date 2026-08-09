import classDAO from "../daos/class.DAO.js";
const fail = { status: false, message: "Có lỗi xảy ra!" };

class ClassService {
  // Lấy tất cả lớp học
  async getAllClasses(req) {
    try {
      const classes = await classDAO.getAllClasses();
      return { status: true, data: classes };
    } catch (error) {
      return fail;
    }
  }

  // Lấy lớp học theo ID
  async getClassById(req) {
    try {
      const { id } = req.params;
      const classObj = await classDAO.getClassById(id);
      if (!classObj) {
        return { status: false, message: "Không tìm thấy lớp học!" };
      }
      return { status: true, data: classObj };
    } catch (error) {
      return fail;
    }
  }

  // Lấy lớp học theo class_code
  async getClassByCode(req) {
    try {
      const { class_code } = req.params;
      const classObj = await classDAO.getClassByCode(class_code);
      if (!classObj) {
        return {
          status: false,
          message: "Không tìm thấy lớp học theo mã lớp!",
        };
      }
      return { status: true, data: classObj };
    } catch (error) {
      return fail;
    }
  }

  // Lấy danh sách lớp học theo course_id
  async getClassesByCourseId(req) {
    try {
      const { course_id } = req.params;
      const classes = await classDAO.getClassesByCourseId(course_id);
      return { status: true, data: classes };
    } catch (error) {
      return fail;
    }
  }

  // Tạo lớp học mới
  async createClass(req) {
    try {
      const {
        class_index,
        course_id,
        max_student,
        current_student,
        day,
        shift,
        start_date,
        end_date,
      } = req.body;
      const created = await classDAO.createClass(
        class_index,
        course_id,
        max_student,
        current_student,
        day,
        shift,
        start_date,
        end_date,
      );
      if (!created) {
        return { status: false, message: "Tạo lớp học thất bại!" };
      }
      return {
        status: true,
        data: created,
        message: "Tạo lớp học thành công!",
      };
    } catch (error) {
      return fail;
    }
  }

  // Cập nhật lớp học
  async updateClass(req) {
    try {
      const { id } = req.params;
      const {
        class_index,
        course_id,
        max_student,
        current_student,
        day,
        shift,
        start_date,
        end_date,
      } = req.body;
      const updated = await classDAO.updateClass(
        id,
        class_index,
        course_id,
        max_student,
        current_student,
        day,
        shift,
        start_date,
        end_date,
      );
      if (!updated) {
        return { status: false, message: "Cập nhật lớp học thất bại!" };
      }
      return {
        status: true,
        data: updated,
        message: "Cập nhật lớp học thành công!",
      };
    } catch (error) {
      return fail;
    }
  }

  // Xóa lớp học
  async deleteClass(req) {
    try {
      const { id } = req.params;
      const result = await classDAO.deleteClass(id);
      if (!result) {
        return { status: false, message: "Xóa lớp học thất bại!" };
      }
      return { status: true, message: "Xóa lớp học thành công!" };
    } catch (error) {
      return fail;
    }
  }
}

export default new ClassService();
