import classSessionsService from "../../services/classSessionsService/class-sessions.service.js";

class ClassSessionsController {
  // Tạo bản ghi class_sessions
  create = async (req, res) => {
    const result = await classSessionsService.create(req);
    if (result.success) {
      return res.status(201).json(result);
    } else {
      return res.status(400).json(result);
    }
  };

  // Lấy tất cả class_sessions
  getAll = async (req, res) => {
    const result = await classSessionsService.getAll(req);
    return res.status(200).json(result);
  };

  // Lấy class_sessions theo id
  getById = async (req, res) => {
    const result = await classSessionsService.getById(req);
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(404).json(result);
    }
  };

  // Lấy class_sessions theo class_id
  getByClassId = async (req, res) => {
    const result = await classSessionsService.getByClassId(req);
    return res.status(200).json(result);
  };

  // Cập nhật class_sessions
  update = async (req, res) => {
    const result = await classSessionsService.update(req);
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(400).json(result);
    }
  };

  // Xoá class_sessions theo id
  delete = async (req, res) => {
    const result = await classSessionsService.delete(req);
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(400).json(result);
    }
  };
}

export default new ClassSessionsController();
