import userDAO from "../daos/user.DAO.js";
const fail = { status: false, message: "Có lỗi xảy ra!" };

class UserService {
  // Tìm học viên theo từ khóa (id hoặc tên)
  async search(req) {
    try {
      const { q, role } = req.query;
      if (!q || !String(q).trim()) {
        return { status: false, message: "Missing search keyword" };
      }
      const result = await userDAO.searchUsers(String(q).trim(), role);
      return { status: true, data: result };
    } catch (error) {
      return fail;
    }
  }

  // Đăng nhập
  async login(req) {
    try {
      const { email, password } = req.body;
      const user = await userDAO.getUserByEmail(email);

      if (!user) {
        return { status: false, message: "Incorrect email or password" };
      }

      const password_hashed = user.password_hash;
      const isCheck = await userDAO.comparePassword(password, password_hashed);

      if (!isCheck) {
        return { status: false, message: "Incorrect email or password" };
      }

      const { password_hash, ...safeUser } = user;
      req.session.user = safeUser;
      return { status: true, message: "Login is successful", data: safeUser };
    } catch (error) {
      return fail;
    }
  }

  // Đăng ký
  async register(req) {
    try {
      const { email, fullname, username, password, gender, number_phone } =
        req.body;

      // Check if user already exists
      const user = await userDAO.getUserByEmail(email);
      if (user) {
        return { status: false, message: "Email already exists!" };
      }

      // Create new user
      const result = await userDAO.createUser(
        email,
        fullname,
        username,
        password,
        gender,
        number_phone,
      );

      if (!result) {
        return { status: false, message: "Registration failed!" };
      }

      return { status: true, message: "Registration successful!" };
    } catch (error) {
      return fail;
    }
  }

  // Gửi mã OTP qua email
  async sendOTP(req) {
    try {
      const { email } = req.body;
      // Kiểm tra email có tồn tại không
      const user = await userDAO.getUserByEmail(email);
      if (!user) {
        return { status: false, message: "Email does not exist!" };
      }
      // Gửi Email OTP
      const result = await userDAO.sendMailOTP(email);
      if (!result) {
        return { status: false, message: "Cannot send OTP to this email!" };
      }
      return { status: true, message: "OTP has been sent!" };
    } catch (error) {
      return fail;
    }
  }

  // Kiểm tra OTP
  async checkOTP(req) {
    try {
      const { email, otp } = req.body;
      const otp_from_db = await userDAO.getOTPFromEmail(email);
      if (!otp_from_db) {
        return { status: false, message: "OTP is not valid!" };
      }
      if (otp_from_db.otp_code !== otp) {
        return { status: false, message: "OTP is incorrect!" };
      }

      const now = new Date().getTime();
      const timeOTP = new Date(otp_from_db.update_at).getTime();
      // OTP hết hạn sau 5 phút
      if (now - timeOTP > 5 * 60 * 1000) {
        return { status: false, message: "OTP has expired!" };
      }

      return { status: true, message: "OTP is valid!" };
    } catch (error) {
      return fail;
    }
  }

  // Đặt lại mật khẩu
  async resetPassword(req) {
    try {
      const { email, otp, new_password } = req.body;
      // Kiểm tra OTP trước
      const otp_from_db = await userDAO.getOTPFromEmail(email);
      if (!otp_from_db) {
        return { status: false, message: "OTP is not valid!" };
      }
      if (otp_from_db.otp_code !== otp) {
        return { status: false, message: "OTP is incorrect!" };
      }
      const now = new Date().getTime();
      const timeOTP = new Date(otp_from_db.created_at).getTime();
      if (now - timeOTP > 5 * 60 * 1000) {
        return { status: false, message: "OTP has expired!" };
      }
      // Đổi mật khẩu
      const result = await userDAO.updatePassword(email, new_password);
      if (!result) {
        return { status: false, message: "Reset password failed!" };
      }
      return { status: true, message: "Password reset successful!" };
    } catch (error) {
      return fail;
    }
  }
}

export default new UserService();
