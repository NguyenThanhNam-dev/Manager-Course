import express from "express";
import ClassController from "../../controllers/classController/class.controller.js";

const router = express.Router();

router.get("/", ClassController.getAllClasses);
// Đặt các route cụ thể TRƯỚC route động /:id để không bị khớp nhầm
router.get("/code/:class_code", ClassController.getClassByCode);
router.get("/course/:course_id", ClassController.getClassesByCourseId);
router.get("/:id", ClassController.getClassById);
router.post("/", ClassController.createClass);
router.put("/:id", ClassController.updateClass);
router.delete("/:id", ClassController.deleteClass);

export default router;
