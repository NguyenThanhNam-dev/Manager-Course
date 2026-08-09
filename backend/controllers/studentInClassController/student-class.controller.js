import studentInClassService from "../../services/studentInClassService/student-in-class.service.js";

class StudentInClassController {
  // Lấy tất cả student_classes
  getAllStudentInClass = async (req, res) => {
    const result = await studentInClassService.getAll(req);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  };

  // Lấy student_class theo id
  getStudentInClassById = async (req, res) => {
    const result = await studentInClassService.getById(req);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(404).json(result);
  };

  // Tạo mới một student_class
  createStudentInClass = async (req, res) => {
    const result = await studentInClassService.create(req);
    if (result.success) {
      return res.status(201).json(result);
    }
    return res.status(400).json(result);
  };

  // Cập nhật student_class
  updateStudentInClass = async (req, res) => {
    const result = await studentInClassService.update(req);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  };

  // Xoá student_class
  deleteStudentInClass = async (req, res) => {
    const result = await studentInClassService.delete(req);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  };
}

export default new StudentInClassController();
