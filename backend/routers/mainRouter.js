import express from "express";
import adminRouter from "./adminRouter/admin.router.js";
import userRouter from "./userRouter/user.router.js";
import renderController from "../controllers/renderController/render.controller.js";
import studentStatusRouter from "./studentStatusRouter/student-status.router.js";
import courseRouter from "./courseRouter/course.router.js";
import classRouter from "./classRouter/class.router.js"; // Thêm dòng này
import studentInClassRouter from "./studentInClassRouter/student-in-class.router.js";
import classSessionsRouter from "./classSessionsRouter/class-sessions.router.js";

const router = express.Router();

// Admin Router
router.use("/admin", adminRouter);

// User Router
router.use("/user", userRouter);

//COURSE
router.use("/course", courseRouter);

//CLASS
router.use("/class", classRouter);

//STUDENT IN CLASS
router.use("/student-in-class", studentInClassRouter);

//CLASS SESSIONS
router.use("/class-sessions", classSessionsRouter);

//STUDENT STATUS
router.use("/student-status", studentStatusRouter);

// Render HTML pages (đặt cuối cùng để không chặn các API phía trên)
router.use("/", renderController.render);
router.use("/:page", renderController.render);

export default router;
