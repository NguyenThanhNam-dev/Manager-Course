import express from "express";
import CourseController from "../../controllers/courseController/course.controller.js";

const router = express.Router();

// Lấy tất cả khoá học
router.get("/courses", CourseController.getAllCourses);

// Lấy khoá học theo ID
router.get("/courses/:id", CourseController.getCourseById);

// Tạo khoá học mới
router.post("/courses", CourseController.createCourse);

// Cập nhật khoá học
router.put("/courses", CourseController.updateCourse);

// Xoá khoá học
router.delete("/courses", CourseController.deleteCourse);

export default router;
