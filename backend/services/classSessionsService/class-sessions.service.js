import classSessionsDAO from "../daos/class-sessions.DAO.js";

// Service xử lý class_sessions với tham số đầu vào là req
const classSessionsService = {
  // Tạo bản ghi class_sessions
  async create(req) {
    const {
      class_id,
      session_number,
      session_date,
      shift,
      status = "SCHEDULED",
      cancel_reason,
    } = req.body || {};

    if (
      class_id === undefined ||
      session_date === undefined ||
      shift === undefined
    ) {
      return { success: false, message: "Missing required fields" };
    }

    // Nếu không truyền session_number thì tự động tăng dựa trên MAX hiện tại của lớp
    let finalSessionNumber = session_number;
    if (finalSessionNumber === undefined) {
      const maxNum = await classSessionsDAO.getMaxSessionNumber(class_id);
      finalSessionNumber = maxNum + 1;
    }

    const result = await classSessionsDAO.create({
      class_id,
      session_number: finalSessionNumber,
      session_date,
      shift,
      status,
      cancel_reason: cancel_reason || null,
    });

    if (result) {
      return { success: true, data: result };
    }
    return { success: false, message: "Create failed" };
  },

  // Lấy tất cả class_sessions
  async getAll(req) {
    const result = await classSessionsDAO.getAll();
    return { success: true, data: result };
  },

  // Lấy class_sessions theo id
  async getById(req) {
    const { id } = req.params || req.body || {};
    if (!id) return { success: false, message: "Missing id" };
    const result = await classSessionsDAO.getById(id);
    if (result) {
      return { success: true, data: result };
    }
    return { success: false, message: "Not found" };
  },

  // Lấy class_sessions theo class_id
  async getByClassId(req) {
    const { class_id } = req.params || req.body || {};
    if (!class_id) return { success: false, message: "Missing class_id" };
    const result = await classSessionsDAO.getByClassId(class_id);
    return { success: true, data: result };
  },

  // Cập nhật class_sessions
  async update(req) {
    const { id, session_number, session_date, shift, status, cancel_reason } =
      req.body || {};
    if (!id) {
      return { success: false, message: "Missing id" };
    }

    const result = await classSessionsDAO.update({
      id,
      session_number,
      session_date,
      shift,
      status,
      cancel_reason,
    });

    if (result) {
      return { success: true, data: result };
    }
    return { success: false, message: "Update failed or no change" };
  },

  // Xoá class_sessions theo id
  async delete(req) {
    const { id } = req.params || req.body || {};
    if (!id) {
      return { success: false, message: "Missing id" };
    }
    const result = await classSessionsDAO.delete(id);
    if (result) {
      return { success: true, message: "Deleted successfully" };
    }
    return { success: false, message: "Delete failed" };
  },
};

export default classSessionsService;
