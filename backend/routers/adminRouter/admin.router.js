import express from "express";
import adminController from "../../controllers/adminController/admin.controller.js";

const router = express.Router();

// Get all users
router.get("/auth/users", adminController.getAllUser);

// Get user by email
router.get("/auth/user/:email", adminController.getUserByEmail);

// Delete user by email
router.delete("/auth/user/:email", adminController.deleteUser);

// Update user info
router.put("/auth/user", adminController.updateElementUser);

// Count users
router.get("/auth/users/count", adminController.countUsers);

// Get all admins
router.get("/auth/admins", adminController.getAllAdmins);

// Update user role
router.put("/auth/user/role", adminController.updateUserRole);

export default router;
