import connect from "../../config/db.js";

class ClassSessionsDAO {
  // Create a class session record
  async create({
    class_id,
    session_number,
    session_date,
    shift,
    status = "SCHEDULED",
    cancel_reason = null,
  }) {
    try {
      const [result] = await connect.execute(
        "INSERT INTO class_sessions (class_id, session_number, session_date, shift, status, cancel_reason) VALUES (?, ?, ?, ?, ?, ?)",
        [class_id, session_number, session_date, shift, status, cancel_reason],
      );
      if (result.affectedRows > 0) {
        const [rows] = await connect.execute(
          "SELECT * FROM class_sessions WHERE id = ?",
          [result.insertId],
        );
        return rows.length > 0 ? rows[0] : false;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Read: Get all class_sessions records
  async getAll() {
    try {
      const [rows] = await connect.execute(
        "SELECT * FROM class_sessions ORDER BY id DESC",
      );
      return rows.length > 0 ? rows : [];
    } catch (error) {
      return [];
    }
  }

  // Read: Get a class_sessions record by id
  async getById(id) {
    try {
      const [rows] = await connect.execute(
        "SELECT * FROM class_sessions WHERE id = ?",
        [id],
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      return null;
    }
  }

  // Read: Get class_sessions by class_id
  async getByClassId(class_id) {
    try {
      const [rows] = await connect.execute(
        "SELECT * FROM class_sessions WHERE class_id = ? ORDER BY session_number ASC, session_date ASC",
        [class_id],
      );
      return rows.length > 0 ? rows : [];
    } catch (error) {
      return [];
    }
  }

  // Get the max (latest) session_number for a class
  async getMaxSessionNumber(class_id) {
    try {
      const [rows] = await connect.execute(
        "SELECT COALESCE(MAX(session_number), 0) AS max_num FROM class_sessions WHERE class_id = ?",
        [class_id],
      );
      return rows.length > 0 ? Number(rows[0].max_num) : 0;
    } catch (error) {
      return 0;
    }
  }

  // Update class_sessions by id
  async update({
    id,
    session_number,
    session_date,
    shift,
    status,
    cancel_reason,
  }) {
    try {
      let fields = [];
      let values = [];
      if (session_number !== undefined) {
        fields.push("session_number = ?");
        values.push(session_number);
      }
      if (session_date !== undefined) {
        fields.push("session_date = ?");
        values.push(session_date);
      }
      if (shift !== undefined) {
        fields.push("shift = ?");
        values.push(shift);
      }
      if (status !== undefined) {
        fields.push("status = ?");
        values.push(status);
      }
      if (cancel_reason !== undefined) {
        fields.push("cancel_reason = ?");
        values.push(cancel_reason);
      }
      if (fields.length === 0) return false;

      values.push(id); // id at the end for WHERE clause

      const [result] = await connect.execute(
        `UPDATE class_sessions SET ${fields.join(", ")} WHERE id = ?`,
        values,
      );
      if (result.affectedRows > 0) {
        const [rows] = await connect.execute(
          "SELECT * FROM class_sessions WHERE id = ?",
          [id],
        );
        return rows.length > 0 ? rows[0] : false;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Delete class_sessions by id
  async delete(id) {
    try {
      const [result] = await connect.execute(
        "DELETE FROM class_sessions WHERE id = ?",
        [id],
      );
      return result.affectedRows > 0;
    } catch (error) {
      return false;
    }
  }
}

export default new ClassSessionsDAO();
