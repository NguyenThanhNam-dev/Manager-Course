const fs = require("fs");
const path = require("path");

const base = path.join(__dirname, "pages");
const map = {
  student: ["dashboard", "courses", "classes", "my-courses", "attendance"],
  staff: ["dashboard", "courses", "classes", "students", "attendance"],
  admin: ["dashboard", "users", "courses", "classes", "admins", "system"],
};

let count = 0;
for (const [role, views] of Object.entries(map)) {
  const dir = path.join(base, role);
  fs.mkdirSync(dir, { recursive: true });
  const target = "/" + role;
  for (const v of views) {
    const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta http-equiv="refresh" content="0;url=${target}">
<title>${role} ${v} — CourseHub</title>
</head>
<body>
<p>Đang chuyển hướng đến <a href="${target}">${target}</a>...</p>
<script>location.replace("${target}")<\/script>
</body>
</html>
`;
    fs.writeFileSync(path.join(dir, v + ".html"), html);
    count++;
  }
}
console.log("Created " + count + " redirect pages.");
