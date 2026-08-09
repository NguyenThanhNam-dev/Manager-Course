import adminDAO from "../daos/admin.DAO.js";
const fail = { status: false, message: "Có lỗi xảy ra!" };

class AdminService {
  // Lấy tất cả người dùng
  async getAllUser() {
    try {
      const users = await adminDAO.getAllUser();
      return { status: true, data: users };
    } catch (error) {
      return fail;
    }
  }

  // Lấy thông tin người dùng theo email
  async getUserByEmail(email) {
    try {
      const user = await adminDAO.getUserByEmail(email);
      if (!user) {
        return { status: false, message: "Không tìm thấy người dùng!" };
      }
      return { status: true, data: user };
    } catch (error) {
      return fail;
    }
  }

  // Xóa người dùng theo email
  async deleteUser(email) {
    try {
      const result = await adminDAO.deleteUser(email);
      if (!result) {
        return { status: false, message: "Xóa người dùng thất bại!" };
      }
      return { status: true, message: "Xóa người dùng thành công!" };
    } catch (error) {
      return fail;
    }
  }

  // Cập nhật thông tin người dùng
  async updateElementUser(editUser) {
    try {
      const result = await adminDAO.updateElementUser(editUser);
      if (!result) {
        return { status: false, message: "Cập nhật người dùng thất bại!" };
      }
      return { status: true, message: "Cập nhật người dùng thành công!" };
    } catch (error) {
      return fail;
    }
  }

  // Thống kê số lượng người dùng
  async countUsers() {
    try {
      const total = await adminDAO.countUsers();
      return { status: true, total };
    } catch (error) {
      return fail;
    }
  }

  // Lấy tất cả users có role là admin
  async getAllAdmins() {
    try {
      const admins = await adminDAO.getAllAdmins();
      return { status: true, data: admins };
    } catch (error) {
      return fail;
    }
  }

  // Thay đổi vai trò của người dùng
  async updateUserRole(email, newRole) {
    try {
      const updated = await adminDAO.updateUserRole(email, newRole);
      if (!updated) {
        return {
          status: false,
          message: "Cập nhật vai trò thất bại hoặc vai trò không hợp lệ!",
        };
      }
      return { status: true, message: "Cập nhật vai trò thành công!" };
    } catch (error) {
      return fail;
    }
  }
}

export default new AdminService();
