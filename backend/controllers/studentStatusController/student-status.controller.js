import studentStatusService from "../../services/studentStatusService/student-status.service.js";

class StudentStatusController {
  // Tạo bản ghi student_status
  create = async (req, res) => {
    const result = await studentStatusService.create(req);
    if (result.success) {
      return res.status(201).json(result);
    } else {
      return res.status(400).json(result);
    }
  };

  // Lấy tất cả student_status
  getAll = async (req, res) => {
    const result = await studentStatusService.getAll(req);
    return res.status(200).json(result);
  };

  // Lấy student_status theo id
  getById = async (req, res) => {
    const result = await studentStatusService.getById(req);
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(404).json(result);
    }
  };

  // Lấy student_status theo class_sessions_id
  getByClassSessionId = async (req, res) => {
    const result = await studentStatusService.getByClassSessionId(req);
    return res.status(200).json(result);
  };

  // Lấy student_status theo student_id
  getByStudentId = async (req, res) => {
    const result = await studentStatusService.getByStudentId(req);
    return res.status(200).json(result);
  };

  // Lấy student_status theo absent
  getByAbsent = async (req, res) => {
    const result = await studentStatusService.getByAbsent(req);
    return res.status(200).json(result);
  };

  // Cập nhật student_status
  update = async (req, res) => {
    const result = await studentStatusService.update(req);
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(400).json(result);
    }
  };

  // Xoá student_status theo id
  delete = async (req, res) => {
    const result = await studentStatusService.delete(req);
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(400).json(result);
    }
  };
}

export default new StudentStatusController();
