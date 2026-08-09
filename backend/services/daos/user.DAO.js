import connect from "../../config/db.js";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";

class UserDAO {
  async getUserByEmail(email) {
    try {
      const [rows] = await connect.execute(
        "SELECT * FROM users WHERE email = ?",
        [email],
      );
      return rows.length > 0 ? rows[0] : false;
    } catch (error) {
      return false;
    }
  }

  async getAllUser() {
    try {
      const [rows] = await connect.execute("SELECT * FROM users");
      return rows.length > 0 ? rows : false;
    } catch (error) {
      return false;
    }
  }

  // Tìm học viên theo id (nếu q là số) hoặc fullname (nếu q là chữ)
  async searchUsers(q, role) {
    try {
      const limit = 10;
      if (/^\d+$/.test(q)) {
        // q là số → tìm theo id
        const [rows] = await connect.execute(
          "SELECT id, fullname, role FROM users WHERE id = ? AND role = ? LIMIT ?",
          [parseInt(q), role || "student", limit],
        );
        return rows.length > 0 ? rows : [];
      }
      // q là chữ → tìm theo fullname (không phân biệt hoa thường)
      const like = `%${q}%`;
      const [rows] = await connect.execute(
        "SELECT id, fullname, role FROM users WHERE fullname LIKE ? AND role = ? LIMIT ?",
        [like, role || "student", limit],
      );
      return rows.length > 0 ? rows : [];
    } catch (error) {
      return [];
    }
  }

  async createUser(email, fullname, username, password, gender, number_phone) {
    try {
      const password_hash = await this.hashPassword(password);
      const [result] = await connect.execute(
        "INSERT INTO users (email, fullname, username, password_hash, gender, number_phone) VALUES (?,?,?,?,?,?)",
        [email, fullname, username, password_hash, gender, number_phone],
      );
      return result.affectedRows > 0 ? true : false;
    } catch (error) {
      return false;
    }
  }

  async comparePassword(password_current, password_hashed) {
    try {
      const isCheck = await bcrypt.compare(password_current, password_hashed);
      return isCheck;
    } catch (error) {
      return false;
    }
  }

  async getPasswordByEmail(email) {
    try {
      const [rows] = await connect.execute(
        "SELECT password_hash FROM users WHERE email = ?",
        [email],
      );
      return rows.length > 0 ? rows[0].password_hash : false;
    } catch (error) {
      return false;
    }
  }

  async hashPassword(password) {
    try {
      const password_hash = await bcrypt.hash(password, 10);
      return password_hash;
    } catch (error) {
      return false;
    }
  }

  async updatePassword(email, password) {
    try {
      const password_hash = await this.hashPassword(password);
      const [result] = await connect.execute(
        "UPDATE users SET password_hash = ? WHERE email = ?",
        [password_hash, email],
      );
      return result.affectedRows > 0 ? true : false;
    } catch (error) {
      return false;
    }
  }

  //gửi mail
  generateOTP() {
    const OTP = Math.floor(100000 + Math.random() * 900000);
    return OTP;
  }

  async sendMailOTP(toMail) {
    try {
      // setting to send mail
      const transporter = nodemailer.createTransport({
        host: "74.125.68.108",
        port: 465,
        secure: true,
        auth: {
          user: "acepro2k7@gmail.com",
          pass: "trkc hevo vdsg utnm",
        },
        tls: {
          servername: "smtp.gmail.com",
        },
        pool: true,
        maxConnections: 5,
        connectionTimeout: 3000,
      });

      // send
      const OTP = this.generateOTP();

      //create OTP in Database otp_code
      const resultOTP = await this.createOTPByEmail(toMail, OTP);
      if (!resultOTP) {
        return false;
      }
      const result = await transporter.sendMail({
        from: '"Manager Course: " <acepro2k7@gmail.com>',
        to: `${toMail}`,
        subject: "Mã OTP xác thực",
        html: `<div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #1a73e8; margin: 0; font-size: 24px;">Xác Thực Tài Khoản</h2>
          </div>
          
          <p style="color: #444444; font-size: 15px; line-height: 1.5; margin-bottom: 25px;">
            Xin chào, bạn vừa yêu cầu mã xác thực OTP để đặt lại mật khẩu. Vui lòng sử dụng mã dưới đây để hoàn tất:
          </p>

          <div style="text-align: center; margin: 25px 0;">
            <span style="display: inline-block; background-color: #f1f5f9; color: #0f172a; font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 12px 30px; border-radius: 8px; border: 1px dashed #cbd5e1;">
              ${OTP}
            </span>
          </div>

          <p style="color: #ef4444; font-size: 13px; text-align: center; margin-bottom: 25px;">
            ⏰ Mã OTP này có hiệu lực trong <b>5 phút</b>. Không chia sẻ mã này với bất kỳ ai.
          </p>

          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />

          <p style="color: #888888; font-size: 12px; text-align: center; margin: 0;">
            Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.
          </p>
        </div>`,
      });
      return result ? true : false;
    } catch (error) {
      return false;
    }
  }

  //only one slot for a mail
  async createOTPByEmail(email, OTP) {
    try {
      const rows = await this.getUserByEmail(email);
      if (!rows) {
        return false;
      }

      let [result] = await connect.execute(
        "INSERT INTO OTP (email, otp_code) VALUES(?,?) ON DUPLICATE KEY UPDATE otp_code = VALUES (otp_code)",
        [email, OTP],
      );
      return result.affectedRows > 0 ? true : false;
    } catch (error) {
      return false;
    }
  }

  //check otp
  async checkOTP(email, otp_current) {
    try {
      const otp_database = await this.getOTPFromEmail(email);
      if (!otp_database) {
        return false;
      }

      //compare
      if (otp_current !== otp_database.otp_code) {
        return false;
      }

      //check time
      const now = new Date().getTime();
      const timeOTP = new Date(otp_database.updated_at).getTime();
      if (now - timeOTP > 5 * 60 * 1000) {
        return false;
      }
      return true;
    } catch (error) {
      return false;
    }
  }

  //find otp
  async getOTPFromEmail(email) {
    try {
      const [result] = await connect.execute(
        "SELECT otp_code, update_at FROM OTP WHERE email = ? ",
        [email],
      );
      return result.length > 0 ? result[0] : false;
    } catch (error) {
      return false;
    }
  }
}

export default new UserDAO();
