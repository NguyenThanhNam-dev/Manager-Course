import userService from "../../services/userService/user.service.js";

class UserController {
  // Tìm học viên theo từ khóa (id hoặc tên)
  search = async (req, res) => {
    const result = await userService.search(req);
    if (result.status) {
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  };

  // Đăng nhập
  login = async (req, res) => {
    const result = await userService.login(req);
    if (result.status) {
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  };

  // Đăng ký
  register = async (req, res) => {
    const result = await userService.register(req);
    if (result.status) {
      res.status(201).json(result);
    } else {
      res.status(400).json(result);
    }
  };

  // Gửi mã OTP qua email
  sendOTP = async (req, res) => {
    const result = await userService.sendOTP(req);
    if (result.status) {
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  };

  // Kiểm tra OTP
  checkOTP = async (req, res) => {
    const result = await userService.checkOTP(req);
    if (result.status) {
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  };

  // Đặt lại mật khẩu
  resetPassword = async (req, res) => {
    const result = await userService.resetPassword(req);
    if (result.status) {
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  };
}

export default new UserController();
