import fs from "fs/promises"; // ✅ Đã sửa import đúng chuẩn Node.js
import path from "path";

const __dirname = import.meta.dirname;

class Render {
  async page(req) {
    // Dùng req.path để loại bỏ query string (?code=..., ?id=...)
    let name = req.path;
    if (name === "/") {
      name = "index";
    }
    if (!name.endsWith(".html")) {
      name += ".html";
    }

    const htmlPath = path.join(__dirname, "../../../frontend/pages", name);

    // Đọc file bằng readFile
    const html = await fs.readFile(htmlPath, "utf-8");
    return html;
  }
}

export default new Render();
