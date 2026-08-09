import express from "express";
import userController from "../../controllers/userController/user.controller.js";

const router = express.Router();

// Tìm học viên theo từ khóa (id hoặc tên): GET /api/user/search?q=...&role=student
router.get("/search", userController.search);

// Đăng nhập
router.post("/auth/login", userController.login);

// Đăng ký
router.post("/auth/register", userController.register);

// Gửi mã OTP qua email
router.post("/auth/send-otp", userController.sendOTP);

// Kiểm tra OTP
router.post("/auth/check-otp", userController.checkOTP);

// Đặt lại mật khẩu
router.post("/auth/reset-password", userController.resetPassword);

export default router;
