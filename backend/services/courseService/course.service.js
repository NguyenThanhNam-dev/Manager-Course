import courseDAO from "../daos/course.DAO.js";
const fail = { status: false, message: "Có lỗi xảy ra!" };

class CourseService {
  // Lấy tất cả khoá học
  async getAllCourses(req) {
    try {
      const courses = await courseDAO.getAllCourses();
      if (!courses) {
        return { status: false, message: "Không lấy được danh sách khoá học!" };
      }
      return { status: true, data: courses };
    } catch (error) {
      return fail;
    }
  }

  // Lấy khoá học theo ID
  async getCourseById(req) {
    try {
      const { id } = req.params;
      const course = await courseDAO.getCourseById(id);
      if (!course) {
        return { status: false, message: "Không tìm thấy khoá học!" };
      }
      return { status: true, data: course };
    } catch (error) {
      return fail;
    }
  }

  // Tạo khoá học mới
  async createCourse(req) {
    try {
      const {
        name,
        price,
        max_student,
        current_student = 0,
        full_student = false,
      } = req.body;
      const result = await courseDAO.createCourse(
        name,
        price,
        max_student,
        current_student,
        full_student,
      );
      if (!result) {
        return { status: false, message: "Tạo khoá học thất bại!" };
      }
      return { status: true, data: result };
    } catch (error) {
      return fail;
    }
  }

  // Cập nhật khoá học (hỗ trợ partial update: chỉ cần gửi các trường cần sửa)
  async updateCourse(req) {
    try {
      const { id } = req.body;
      if (!id) {
        return { status: false, message: "Thiếu id khoá học!" };
      }

      // Lấy dữ liệu hiện tại để merge với dữ liệu gửi lên
      const currentCourse = await courseDAO.getCourseById(id);
      if (!currentCourse) {
        return { status: false, message: "Không tìm thấy khoá học!" };
      }

      const body = req.body;
      const name = body.name ?? currentCourse.name;
      const price = body.price ?? currentCourse.price;
      const max_student = body.max_student ?? currentCourse.max_student;
      const current_student =
        body.current_student ?? currentCourse.current_student;
      const full_student = body.full_student ?? currentCourse.full_student;

      const updatedCourse = await courseDAO.updateCourse(
        id,
        name,
        price,
        max_student,
        current_student,
        full_student,
      );
      if (!updatedCourse) {
        return { status: false, message: "Cập nhật khoá học thất bại!" };
      }
      return { status: true, data: updatedCourse };
    } catch (error) {
      return fail;
    }
  }

  // Xoá khoá học
  async deleteCourse(req) {
    try {
      const { id } = req.body;
      const result = await courseDAO.deleteCourse(id);
      if (!result) {
        return { status: false, message: "Xoá khoá học thất bại!" };
      }
      return { status: true, message: "Xoá khoá học thành công!" };
    } catch (error) {
      return fail;
    }
  }
}

export default new CourseService();
