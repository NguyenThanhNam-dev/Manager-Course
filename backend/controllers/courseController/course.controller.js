import CourseService from "../../services/courseService/course.service.js";

class CourseController {
  getAllCourses = async (req, res) => {
    const result = await CourseService.getAllCourses(req);
    if (!result.status) {
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  };

  getCourseById = async (req, res) => {
    const result = await CourseService.getCourseById(req);
    if (!result.status) {
      return res.status(404).json(result);
    }
    return res.status(200).json(result);
  };

  createCourse = async (req, res) => {
    const result = await CourseService.createCourse(req);
    if (!result.status) {
      return res.status(400).json(result);
    }
    return res.status(201).json(result);
  };

  updateCourse = async (req, res) => {
    const result = await CourseService.updateCourse(req);
    if (!result.status) {
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  };

  deleteCourse = async (req, res) => {
    const result = await CourseService.deleteCourse(req);
    if (!result.status) {
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  };
}

export default new CourseController();
