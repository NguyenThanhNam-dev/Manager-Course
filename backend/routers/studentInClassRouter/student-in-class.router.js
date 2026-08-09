import express from "express";
import studentInClassController from "../../controllers/studentInClassController/student-class.controller.js";

const router = express.Router();

// Lấy tất cả student_classes
router.get("/", studentInClassController.getAllStudentInClass);

// Lấy student_class theo id
router.get("/:id", studentInClassController.getStudentInClassById);

// Tạo mới một student_class
router.post("/", studentInClassController.createStudentInClass);

// Cập nhật student_class
router.put("/", studentInClassController.updateStudentInClass);

// Xoá student_class
router.delete("/", studentInClassController.deleteStudentInClass);

export default router;
