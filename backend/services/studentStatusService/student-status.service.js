import studentStatusDAO from "../daos/student-status.DAO.js";

// Service xử lý student_status với tham số đầu vào là req
const studentStatusService = {
  // Tạo bản ghi student_status
  async create(req) {
    // Lấy các trường từ body
    const {
      id,
      class_sessions_id,
      student_id,
      fullname,
      absent = false,
    } = req.body || {};

    if (
      class_sessions_id === undefined ||
      student_id === undefined ||
      fullname === undefined
    ) {
      return { success: false, message: "Missing required fields" };
    }

    // Bảng student_status không có AUTO_INCREMENT nên cần tự sinh id nếu không truyền
    let finalId = id;
    if (finalId === undefined) {
      finalId = await studentStatusDAO.getNextId();
    }

    const result = await studentStatusDAO.create({
      id: finalId,
      class_sessions_id,
      student_id,
      fullname,
      absent,
    });

    if (result) {
      return { success: true, data: result };
    } else {
      return { success: false, message: "Create failed" };
    }
  },

  // Lấy tất cả student_status
  async getAll(req) {
    const result = await studentStatusDAO.getAll();
    return { success: true, data: result };
  },

  // Lấy student_status theo id
  async getById(req) {
    const { id } = req.params || req.body || {};
    if (!id) return { success: false, message: "Missing id" };
    const result = await studentStatusDAO.getById(id);
    if (result) {
      return { success: true, data: result };
    } else {
      return { success: false, message: "Not found" };
    }
  },

  // Lấy student_status theo class_sessions_id
  async getByClassSessionId(req) {
    const { class_sessions_id } = req.params || req.body || {};
    if (!class_sessions_id)
      return { success: false, message: "Missing class_sessions_id" };
    const result =
      await studentStatusDAO.getByClassSessionId(class_sessions_id);
    return { success: true, data: result };
  },

  // Lấy student_status theo student_id
  async getByStudentId(req) {
    const { student_id } = req.params || req.body || {};
    if (!student_id) return { success: false, message: "Missing student_id" };
    const result = await studentStatusDAO.getByStudentId(student_id);
    return { success: true, data: result };
  },

  // Lấy student_status theo vắng mặt (absent)
  async getByAbsent(req) {
    let { absent } = req.params || req.body || {};
    // Nếu absent là string, convert sang boolean
    if (typeof absent === "string") {
      absent = absent === "true" || absent === "1";
    }
    const result = await studentStatusDAO.getByAbsent(absent);
    return { success: true, data: result };
  },

  // Cập nhật student_status
  async update(req) {
    const { id, class_sessions_id, student_id, fullname, absent } =
      req.body || {};
    if (!id) {
      return { success: false, message: "Missing id" };
    }

    const result = await studentStatusDAO.update({
      id,
      class_sessions_id,
      student_id,
      fullname,
      absent,
    });

    if (result) {
      return { success: true, data: result };
    } else {
      return { success: false, message: "Update failed or no change" };
    }
  },

  // Xoá student_status theo id
  async delete(req) {
    const { id } = req.params || req.body || {};
    if (!id) {
      return { success: false, message: "Missing id" };
    }
    const result = await studentStatusDAO.delete(id);
    if (result) {
      return { success: true, message: "Deleted successfully" };
    } else {
      return { success: false, message: "Delete failed" };
    }
  },
};

export default studentStatusService;
