import express from "express";
import studentStatusController from "../../controllers/studentStatusController/student-status.controller.js";

const router = express.Router();

// Tạo bản ghi student_status
router.post("/", studentStatusController.create);

// Lấy tất cả student_status
router.get("/", studentStatusController.getAll);

// Đặt các route cụ thể TRƯỚC route động /:id để không bị khớp nhầm
// Lấy student_status theo class_sessions_id
router.get(
  "/classSession/:class_sessions_id",
  studentStatusController.getByClassSessionId,
);

// Lấy student_status theo student_id
router.get("/student/:student_id", studentStatusController.getByStudentId);

// Lấy student_status theo absent
router.get("/absent/:absent", studentStatusController.getByAbsent);

// Lấy student_status theo id
router.get("/:id", studentStatusController.getById);

// Cập nhật student_status
router.put("/", studentStatusController.update);

// Xoá student_status theo id
router.delete("/:id", studentStatusController.delete);

export default router;
