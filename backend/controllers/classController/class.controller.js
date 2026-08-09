import ClassService from "../../services/classService/class.service.js";

class ClassController {
  getAllClasses = async (req, res) => {
    const result = await ClassService.getAllClasses(req);
    if (!result.status) {
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  };

  getClassById = async (req, res) => {
    const result = await ClassService.getClassById(req);
    if (!result.status) {
      return res.status(404).json(result);
    }
    return res.status(200).json(result);
  };

  getClassByCode = async (req, res) => {
    const result = await ClassService.getClassByCode(req);
    if (!result.status) {
      return res.status(404).json(result);
    }
    return res.status(200).json(result);
  };

  getClassesByCourseId = async (req, res) => {
    const result = await ClassService.getClassesByCourseId(req);
    if (!result.status) {
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  };

  createClass = async (req, res) => {
    const result = await ClassService.createClass(req);
    if (!result.status) {
      return res.status(400).json(result);
    }
    return res.status(201).json(result);
  };

  updateClass = async (req, res) => {
    const result = await ClassService.updateClass(req);
    if (!result.status) {
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  };

  deleteClass = async (req, res) => {
    const result = await ClassService.deleteClass(req);
    if (!result.status) {
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  };
}

export default new ClassController();
