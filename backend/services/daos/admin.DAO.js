import connect from "../../config/db.js";

class AdminDAO {
  // Lấy tất cả người dùng
  async getAllUser() {
    try {
      const [rows] = await connect.execute(
        "SELECT id, email, fullname, username, gender, number_phone, role, created_at, updated_at FROM users",
      );
      return rows.length > 0 ? rows : [];
    } catch (error) {
      return [];
    }
  }

  // Lấy thông tin người dùng theo email
  async getUserByEmail(email) {
    try {
      const [rows] = await connect.execute(
        "SELECT id, email, fullname, username, gender, number_phone, role, created_at, updated_at FROM users WHERE email = ?",
        [email],
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      return null;
    }
  }

  // Xóa người dùng theo email
  async deleteUser(email) {
    try {
      const [result] = await connect.execute(
        "DELETE FROM users WHERE email = ?",
        [email],
      );
      return result.affectedRows > 0;
    } catch (error) {
      return false;
    }
  }

  // Cập nhật thông tin người dùng
  async updateElementUser(editUser) {
    if (!editUser || !editUser.email) return false;
    const { email, ...fields } = editUser;

    // Chỉ cho phép cập nhật những trường hợp lệ theo database
    const allowedFields = [
      "fullname",
      "username",
      "gender",
      "number_phone",
      "role",
    ];
    const keys = Object.keys(fields).filter(
      (key) =>
        allowedFields.includes(key) &&
        fields[key] !== undefined &&
        fields[key] !== null &&
        fields[key] !== "",
    );

    if (keys.length === 0) return false;

    const setClause = keys.map((key) => `${key} = ?`).join(", ");
    const values = keys.map((key) => fields[key]);

    try {
      const [result] = await connect.execute(
        `UPDATE users SET ${setClause} WHERE email = ?`,
        [...values, email],
      );
      return result.affectedRows > 0;
    } catch (error) {
      return false;
    }
  }

  // Thống kê số lượng người dùng
  async countUsers() {
    try {
      const [rows] = await connect.execute(
        "SELECT COUNT(*) as total FROM users",
      );
      return rows.length > 0 ? rows[0].total : 0;
    } catch (error) {
      return 0;
    }
  }

  // Lấy tất cả các vai trò/người dùng là admin
  async getAllAdmins() {
    try {
      const [rows] = await connect.execute(
        "SELECT id, email, fullname, username, gender, number_phone, role, created_at, updated_at FROM users WHERE role = 'admin'",
      );
      return rows.length > 0 ? rows : [];
    } catch (error) {
      return [];
    }
  }

  // Thay đổi vai trò (role) của người dùng
  async updateUserRole(email, newRole) {
    try {
      // Kiểm tra role hợp lệ
      if (!["student", "staff", "admin"].includes(newRole)) return false;
      const [result] = await connect.execute(
        "UPDATE users SET role = ? WHERE email = ?",
        [newRole, email],
      );
      return result.affectedRows > 0;
    } catch (error) {
      return false;
    }
  }
}

export default new AdminDAO();
