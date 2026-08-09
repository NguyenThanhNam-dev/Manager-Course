import express from "express";
import classSessionsController from "../../controllers/classSessionsController/class-sessions.controller.js";

const router = express.Router();

// CLASS SESSIONS routes
router.post("/", classSessionsController.create);
router.get("/", classSessionsController.getAll);
router.get("/class/:class_id", classSessionsController.getByClassId);
router.get("/:id", classSessionsController.getById);
router.put("/:id", classSessionsController.update);
router.delete("/:id", classSessionsController.delete);

export default router;
