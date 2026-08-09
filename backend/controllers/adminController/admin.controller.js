import adminService from "../../services/adminService/admin.service.js";

class AdminController {
  getAllUser = async (req, res) => {
    const result = await adminService.getAllUser();
    if (result.status) {
      return res.status(200).json(result);
    }
    return res.status(500).json(result);
  };

  getUserByEmail = async (req, res) => {
    const { email } = req.params;
    if (!email) {
      return res
        .status(400)
        .json({ status: false, message: "Email is required!" });
    }
    const result = await adminService.getUserByEmail(email);
    if (result.status) {
      return res.status(200).json(result);
    }
    return res
      .status(result.message === "Không tìm thấy người dùng!" ? 404 : 500)
      .json(result);
  };

  deleteUser = async (req, res) => {
    const { email } = req.params;
    if (!email) {
      return res
        .status(400)
        .json({ status: false, message: "Email is required!" });
    }
    const result = await adminService.deleteUser(email);
    if (result.status) {
      return res.status(200).json(result);
    }
    return res
      .status(result.message === "Xóa người dùng thất bại!" ? 404 : 500)
      .json(result);
  };

  updateElementUser = async (req, res) => {
    const editUser = req.body;
    if (!editUser || !editUser.email) {
      return res.status(400).json({
        status: false,
        message: "Edit user data with email is required!",
      });
    }
    const result = await adminService.updateElementUser(editUser);
    if (result.status) {
      return res.status(200).json(result);
    }
    return res
      .status(result.message === "Cập nhật người dùng thất bại!" ? 404 : 500)
      .json(result);
  };

  countUsers = async (req, res) => {
    const result = await adminService.countUsers();
    if (result.status) {
      return res.status(200).json(result);
    }
    return res.status(500).json(result);
  };

  getAllAdmins = async (req, res) => {
    const result = await adminService.getAllAdmins();
    if (result.status) {
      return res.status(200).json(result);
    }
    return res.status(500).json(result);
  };

  updateUserRole = async (req, res) => {
    const { email, newRole } = req.body;
    if (!email || !newRole) {
      return res
        .status(400)
        .json({ status: false, message: "Email and newRole are required!" });
    }
    const result = await adminService.updateUserRole(email, newRole);
    if (result.status) {
      return res.status(200).json(result);
    }
    return res
      .status(
        result.message ===
          "Cập nhật vai trò thất bại hoặc vai trò không hợp lệ!"
          ? 400
          : 500,
      )
      .json(result);
  };
}

export default new AdminController();
