# 🎓 CourseHub — Hệ Thống Quản Lý Khóa Học

**CourseHub** là một hệ thống quản lý khóa học hoàn chỉnh, được xây dựng theo mô hình **Full-stack** với:

- 🖥️ **Backend:** Node.js + Express + MySQL (RESTful API, session authentication)
- 🌐 **Frontend:** HTML/CSS/JavaScript thuần (không dùng framework), giao diện phân theo vai trò (Role-based UI)
- 🗄️ **Database:** MySQL — 7 bảng dữ liệu được thiết kế phục vụ quản lý khóa học, lớp học, buổi học và điểm danh

> Dự án đã được kiểm chứng bằng `backend/node-test.js` — **71/71 test PASS**.

---

## ✨ Tính năng chính

### 🔐 Xác thực & tài khoản

- Đăng ký tài khoản mới (mặc định role = `student`)
- Đăng nhập bằng email + mật khẩu (mã hóa bằng `bcryptjs`)
- Quên mật khẩu qua **mã OTP gửi về email** (hiệu lực 5 phút)
- Phiên đăng nhập bằng **session cookie** (tồn tại 1 ngày)
- Phân quyền 3 vai trò: **student** | **staff** | **admin**

### 📚 Quản lý khóa học (Course)

- Tạo / sửa / xóa / xem danh sách khóa học
- Theo dõi sức chứa (`max_student`), số học viên hiện tại (`current_student`), trạng thái đủ lớp (`full_student`)
- ⚠️ Xóa khóa học sẽ **cascade xóa toàn bộ lớp học** thuộc khóa đó

### 🏫 Quản lý lớp học (Class)

- Tạo / sửa / xóa lớp học theo từng khóa
- **`class_code` do server tự sinh** theo quy tắc: `TÊN_KHÓA (bỏ khoảng trắng, in hoa) + "-" + số thứ tự (2 chữ số) + "-" + {M|A|E}`
  - Ví dụ: Khóa "Java Core", lớp thứ 5, buổi sáng → `JAVACORE-05-M` (M = Morning, A = Afternoon, E = Evening)
- Lịch học cố định: Thứ `3-5-7` hoặc `2-4-7`, chia ca sáng / chiều / tối

### 🗓️ Quản lý buổi học (Class Sessions)

- Tạo buổi học cho từng lớp, tự động tăng số buổi nếu không truyền `session_number`
- 4 trạng thái buổi học:
  - `SCHEDULED` — Dự kiến học
  - `COMPLETED` — Đã dạy xong
  - `CANCELLED` — Cho nghỉ (hủy buổi)
  - `MAKEUP` — Buổi học bù
- Hỗ trợ ghi lý do hủy buổi (`cancel_reason`)

### 📝 Điểm danh học viên (Student Status)

- Điểm danh từng học viên theo từng buổi học (`absent` = có mặt / vắng mặt)
- Tra cứu điểm danh theo: buổi học, học viên, trạng thái vắng mặt
- ⚠️ Bảng `student_status` **không có AUTO_INCREMENT** — frontend phải tự sinh `id` (ví dụ `Date.now()`)

### 👥 Quản lý người dùng (Admin)

- Xem danh sách tất cả người dùng, đếm tổng số user
- Xem / sửa / xóa người dùng theo email
- Đổi vai trò người dùng (`student` / `staff` / `admin`)
- Xem danh sách admin

### 🔎 Tìm kiếm học viên

- Tìm theo `id` hoặc `fullname` (không phân biệt hoa thường)
- Lọc theo vai trò, giới hạn 10 kết quả — hỗ trợ autocomplete

### 🌍 Trang web công khai (SEO-friendly)

- Trang chủ, danh sách khóa học, chi tiết khóa học, chi tiết lớp học
- Tối ưu SEO: title, meta description, canonical, OpenGraph, JSON-LD, semantic HTML

---

## 🏗️ Kiến trúc hệ thống

### Backend — Layered Architecture

```
Client (Frontend)
      ↓
   Router        → Định tuyến URL → Controller phù hợp
      ↓
   Controller    → Nhận request, gọi Service, trả response
      ↓
   Service       → Xử lý logic nghiệp vụ
      ↓
   DAO           → Truy vấn cơ sở dữ liệu (Data Access Object)
      ↓
   MySQL (ManagerCourse)
```

### Frontend — Role-based UI

```
frontend/pages/
├── (các trang public)     → index, login, register, forgot-password, reset-password, courses, course-detail, class-detail, dashboard, profile
├── student/               → dashboard, courses, classes, my-courses, attendance
├── staff/                 → dashboard, courses, classes, students, attendance
└── admin/                 → dashboard, users, courses, classes, admins, system
```

- **Student:** xem khóa học, đăng ký lớp, xem lớp đã đăng ký, xem điểm danh của bản thân
- **Staff:** vận hành khóa học, lớp học, quản lý sinh viên và điểm danh
- **Admin:** quản trị toàn hệ thống, người dùng và vai trò

### Cơ chế render trang

Server đọc file HTML trực tiếp từ `frontend/pages/` và trả về chuỗi HTML. **Không cần ghi đuôi `.html`** trên URL — server tự thêm:

```
GET /       → frontend/pages/index.html
GET /login  → frontend/pages/login.html
GET /admin  → frontend/pages/admin.html
```

> 💡 **Muốn thêm trang mới:** chỉ cần tạo file trong `frontend/pages/` — fetch `GET /:page` là có ngay, không cần sửa backend.

---

## 📁 Cấu trúc thư mục

```text
duanCV/
│
├── backend/                          # Backend Node.js/Express
│   ├── server.js                     # Điểm khởi động server (port 5003)
│   ├── database.sql                  # File tạo database + bảng
│   ├── node-test.js                  # Script test toàn bộ API (71/71 test)
│   ├── package.json                  # Danh sách dependencies & scripts
│   │
│   ├── config/
│   │   └── db.js                     # Cấu hình kết nối MySQL (connection pool)
│   │
│   ├── controllers/                  # Tầng xử lý request
│   │   ├── adminController/
│   │   ├── userController/
│   │   ├── courseController/
│   │   ├── classController/
│   │   ├── studentInClassController/
│   │   ├── classSessionsController/
│   │   ├── studentStatusController/
│   │   └── renderController/
│   │
│   ├── services/                     # Tầng logic nghiệp vụ
│   │   ├── adminService/
│   │   ├── userService/
│   │   ├── courseService/
│   │   ├── classService/
│   │   ├── studentInClassService/
│   │   ├── classSessionsService/
│   │   ├── studentStatusService/
│   │   └── renderService/
│   │
│   ├── services/daos/                # Tầng truy cập dữ liệu
│   │   ├── user.DAO.js
│   │   ├── admin.DAO.js
│   │   ├── course.DAO.js
│   │   ├── class.DAO.js
│   │   ├── student-in-class.DAO.js
│   │   ├── class-sessions.DAO.js
│   │   └── student-status.DAO.js
│   │
│   └── routers/                      # Tầng định tuyến URL
│       ├── mainRouter.js
│       ├── adminRouter/
│       ├── userRouter/
│       ├── courseRouter/
│       ├── classRouter/
│       ├── studentInClassRouter/
│       ├── classSessionsRouter/
│       └── studentStatusRouter/
│
└── frontend/                         # Frontend HTML/CSS/JS
    ├── API_DOCS.md                   # ✅ Tài liệu chi tiết toàn bộ API
    ├── frontend_course_management_plan.md  # Kế hoạch kiến trúc frontend
    ├── mk-redirects.js               # Script tạo trang chuyển hướng cho role
    │
    ├── pages/                        # Các trang HTML
    │   ├── index.html
    │   ├── login.html
    │   ├── register.html
    │   ├── forgot-password.html
    │   ├── reset-password.html
    │   ├── courses.html
    │   ├── course-detail.html
    │   ├── class-detail.html
    │   ├── dashboard.html
    │   ├── profile.html
    │   ├── student.html / staff.html / admin.html
    │   ├── student/                  # Giao diện cho học viên
    │   ├── staff/                    # Giao diện cho nhân viên
    │   └── admin/                    # Giao diện cho quản trị viên
    │
    └── asset/
        └── img/                      # Hình ảnh tĩnh
```

---

## 🛠️ Công nghệ sử dụng

| Thành phần           | Công nghệ                                 |
| -------------------- | ----------------------------------------- |
| **Ngôn ngữ Backend** | Node.js (ES Modules)                      |
| **Framework Web**    | Express 5                                 |
| **Cơ sở dữ liệu**    | MySQL (`mysql2`) — connection pool        |
| **Xác thực**         | `express-session` (cookie session 1 ngày) |
| **Mã hóa mật khẩu**  | `bcryptjs`                                |
| **Gửi email OTP**    | `nodemailer` (SMTP Gmail)                 |
| **CORS**             | `cors` (credentials: true)                |
| **Frontend**         | HTML5 + CSS3 + JavaScript thuần           |

---

## 🚀 Cài đặt & Chạy dự án

### Yêu cầu

- [Node.js](https://nodejs.org/) (v18+)
- [MySQL](https://www.mysql.com/) (hoặc XAMPP / Laragon)

### Bước 1 — Tạo cơ sở dữ liệu

Import file `backend/database.sql` vào MySQL:

```bash
mysql -u root -p < backend/database.sql
```

Hoặc mở file `backend/database.sql` trong phpMyAdmin / MySQL Workbench và chạy.

Script sẽ tự động:

- Tạo database `ManagerCourse`
- Tạo 7 bảng: `users`, `course`, `class`, `class_sessions`, `student_status`, `student_classes`, `otp`

### Bước 2 — Cấu hình kết nối MySQL

Mở file `backend/config/db.js` và điều chỉnh nếu cần:

```js
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "", // ← Điền mật khẩu MySQL của bạn nếu có
  database: "managercourse",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
```

### Bước 3 — Cài đặt dependencies

```bash
cd backend
npm install
```

### Bước 4 — Khởi động server

```bash
# Chạy production
npm start

# Chạy development (tự reload khi sửa code)
npm run dev
```

Server chạy tại: **http://localhost:5003** 🎉

### Bước 5 — Chạy test API (tùy chọn)

Với server đang chạy, mở terminal mới:

```bash
cd backend
node node-test.js
```

Kết quả mong đợi:

```
TỔNG: 71 | ✅ PASS: 71 | ❌ FAIL: 0 | ⚠️ WARN: 0
```

> ⚠️ Script test sẽ tạo dữ liệu demo (users, courses, classes, điểm danh) trong database.

---

## 🗄️ Cấu trúc Database

### Tổng quan các bảng

| Bảng              | Mô tả                                                        |
| ----------------- | ------------------------------------------------------------ |
| `users`           | Tài khoản người dùng (student / staff / admin)               |
| `course`          | Khóa học (tên, giá, sức chứa, số học viên)                   |
| `class`           | Lớp học thuộc khóa (mã lớp tự sinh, lịch, ca học, thời gian) |
| `class_sessions`  | Buổi học của lớp (số buổi, ngày, ca, trạng thái)             |
| `student_status`  | Điểm danh học viên theo từng buổi học                        |
| `student_classes` | Quan hệ học viên – lớp học (đăng ký lớp)                     |
| `otp`             | Mã OTP gửi qua email để đặt lại mật khẩu                     |

### Sơ đồ quan hệ

```text
users ──< student_classes >──── class
  │                                │
  │                                │
  └──< student_status >── class_sessions
         (điểm danh)        (buổi học)

course ──< class           (1 khóa có nhiều lớp)
users ──< otp              (OTP theo email)
```

### Ghi chú quan trọng

- `course` xóa → **cascade** xóa toàn bộ `class` thuộc khóa
- `class` xóa → **cascade** xóa `class_sessions` thuộc lớp
- `class_sessions` xóa → **cascade** xóa `student_status` thuộc buổi
- `student_classes` dùng **`class_code` (chuỗi)** làm khóa ngoại, **không dùng** `class_id`
- `student_status.id` **không tự tăng** — cần tự sinh id (ví dụ `Date.now()`)

---

## 📡 API Endpoints (Tổng hợp)

> Base URL: `http://localhost:5003`
> Format dữ liệu: `JSON`
> 🔑 Mọi request từ frontend phải kèm `credentials: "include"` để gửi cookie session.

### Nhóm AUTH — `/user/auth/*`

| Method | Path                          | Mô tả                        |
| ------ | ----------------------------- | ---------------------------- |
| POST   | `/user/auth/register`         | Đăng ký tài khoản            |
| POST   | `/user/auth/login`            | Đăng nhập                    |
| POST   | `/user/auth/send-otp`         | Gửi mã OTP qua email         |
| POST   | `/user/auth/check-otp`        | Kiểm tra mã OTP              |
| POST   | `/user/auth/reset-password`   | Đặt lại mật khẩu             |
| GET    | `/user/search?q=...&role=...` | Tìm kiếm học viên (id / tên) |

### Nhóm COURSE — `/course/*`

| Method | Path                  | Mô tả                                |
| ------ | --------------------- | ------------------------------------ |
| GET    | `/course/courses`     | Lấy tất cả khóa học                  |
| GET    | `/course/courses/:id` | Lấy khóa học theo id                 |
| POST   | `/course/courses`     | Tạo khóa học mới                     |
| PUT    | `/course/courses`     | Cập nhật khóa học (⚠️ id trong BODY) |
| DELETE | `/course/courses`     | Xóa khóa học (⚠️ id trong BODY)      |

### Nhóm CLASS — `/class/*`

| Method | Path                       | Mô tả                                     |
| ------ | -------------------------- | ----------------------------------------- |
| GET    | `/class/`                  | Lấy tất cả lớp học                        |
| GET    | `/class/code/:class_code`  | Lấy lớp theo mã lớp                       |
| GET    | `/class/course/:course_id` | Lấy lớp theo khóa học                     |
| GET    | `/class/:id`               | Lấy lớp theo id                           |
| POST   | `/class/`                  | Tạo lớp mới (server tự sinh `class_code`) |
| PUT    | `/class/:id`               | Cập nhật lớp (⚠️ id trên URL)             |
| DELETE | `/class/:id`               | Xóa lớp (⚠️ id trên URL)                  |

### Nhóm ADMIN — `/admin/auth/*`

| Method | Path                      | Mô tả                   |
| ------ | ------------------------- | ----------------------- |
| GET    | `/admin/auth/users`       | Danh sách người dùng    |
| GET    | `/admin/auth/users/count` | Đếm tổng số người dùng  |
| GET    | `/admin/auth/user/:email` | Lấy user theo email     |
| PUT    | `/admin/auth/user`        | Cập nhật thông tin user |
| PUT    | `/admin/auth/user/role`   | Đổi vai trò user        |
| DELETE | `/admin/auth/user/:email` | Xóa user theo email     |
| GET    | `/admin/auth/admins`      | Danh sách admin         |

### Nhóm STUDENT-IN-CLASS — `/student-in-class/*` ⚠️ format `success`

| Method | Path                    | Mô tả                               |
| ------ | ----------------------- | ----------------------------------- |
| GET    | `/student-in-class/`    | Danh sách bản ghi sinh viên – lớp   |
| GET    | `/student-in-class/:id` | Lấy bản ghi theo id                 |
| POST   | `/student-in-class/`    | Ghép sinh viên vào lớp              |
| PUT    | `/student-in-class/`    | Cập nhật bản ghi (⚠️ id trong BODY) |
| DELETE | `/student-in-class/`    | Xóa bản ghi (⚠️ id trong BODY)      |

### Nhóm CLASS-SESSIONS — `/class-sessions/*`

| Method | Path                              | Mô tả              |
| ------ | --------------------------------- | ------------------ |
| POST   | `/class-sessions/`                | Tạo buổi học       |
| GET    | `/class-sessions/`                | Danh sách buổi học |
| GET    | `/class-sessions/class/:class_id` | Buổi học theo lớp  |
| GET    | `/class-sessions/:id`             | Buổi học theo id   |
| PUT    | `/class-sessions/:id`             | Cập nhật buổi học  |
| DELETE | `/class-sessions/:id`             | Xóa buổi học       |

### Nhóm STUDENT-STATUS — `/student-status/*` ⚠️ format `success`

| Method | Path                                              | Mô tả                                 |
| ------ | ------------------------------------------------- | ------------------------------------- |
| POST   | `/student-status/`                                | Tạo bản ghi điểm danh                 |
| GET    | `/student-status/`                                | Danh sách điểm danh                   |
| GET    | `/student-status/:id`                             | Điểm danh theo id                     |
| GET    | `/student-status/classSession/:class_sessions_id` | Theo buổi học                         |
| GET    | `/student-status/student/:student_id`             | Theo sinh viên                        |
| GET    | `/student-status/absent/:absent`                  | Theo trạng thái vắng mặt              |
| PUT    | `/student-status/`                                | Cập nhật điểm danh (⚠️ id trong BODY) |
| DELETE | `/student-status/:id`                             | Xóa điểm danh (⚠️ id trên URL)        |

### Nhóm RENDER — Trang HTML

| Method | Path     | Mô tả                                        |
| ------ | -------- | -------------------------------------------- |
| GET    | `/`      | Trang chủ → `frontend/pages/index.html`      |
| GET    | `/:page` | Trang theo tên → `frontend/pages/:page.html` |

> 📖 **Chi tiết đầy đủ từng API** (request body, response mẫu, ví dụ fetch) xem tại: 👉 [`frontend/API_DOCS.md`](frontend/API_DOCS.md)

---

## ⚠️ Format Response — 2 kiểu khác nhau

Hệ thống dùng **2 kiểu format khác nhau**, frontend phải xử lý đúng theo từng nhóm:

### Kiểu A — dùng cho: AUTH, ADMIN, COURSE, CLASS

```jsonc
{
  "status": true, // true = thành công, false = thất bại
  "message": "...",
  "data": "...",
}
```

### Kiểu B — dùng cho: STUDENT-IN-CLASS, STUDENT-STATUS, CLASS-SESSIONS

```jsonc
{
  "success": true, // true = thành công, false = thất bại
  "message": "...",
  "data": "...",
}
```

### Kiểu C — API đếm số lượng (chỉ duy nhất `GET /admin/auth/users/count`)

```jsonc
{ "status": true, "total": 7 }
```

---

## 👥 Phân quyền người dùng

| Chức năng                            | student | staff | admin |
| ------------------------------------ | :-----: | :---: | :---: |
| Đăng ký / Đăng nhập / Quên mật khẩu  |   ✅    |  ✅   |  ✅   |
| Xem khóa học, lớp học (public)       |   ✅    |  ✅   |  ✅   |
| Xem khóa học / lớp đã đăng ký        |   ✅    |   —   |   —   |
| Xem điểm danh của bản thân           |   ✅    |   —   |   —   |
| Tạo / sửa / xóa khóa học             |    —    |  ✅   |  ✅   |
| Tạo / sửa / xóa lớp học              |    —    |  ✅   |  ✅   |
| Quản lý sinh viên trong lớp          |    —    |  ✅   |  ✅   |
| Điểm danh học viên                   |    —    |  ✅   |  ✅   |
| Quản lý người dùng (xem / sửa / xóa) |    —    |   —   |  ✅   |
| Đổi vai trò người dùng               |    —    |   —   |  ✅   |
| Quản lý danh sách admin              |    —    |   —   |  ✅   |

> ⚠️ **Lưu ý:** Phân quyền giao diện dựa trên role, nhưng **authorization thực sự vẫn nên do backend kiểm tra** khi triển khai production.

---

## 🧪 Kiểm thử

### `backend/node-test.js` — Kiểm thử toàn bộ API

Script tự động:

1. Khởi động server (nếu chưa chạy) trên port 5003
2. Đăng ký / đăng nhập / OTP / reset mật khẩu
3. CRUD khóa học, lớp học, người dùng
4. Ghép sinh viên vào lớp
5. Điểm danh theo buổi học
6. Kiểm tra các trang render HTML

```bash
cd backend
node node-test.js
```

```
PHASE 1 AUTH:              12/12 ✅
PHASE 2 COURSE:            11/11 ✅
PHASE 3 CLASS:             13/13 ✅
PHASE 4 ADMIN:             12/12 ✅
PHASE 5 STUDENT-IN-CLASS:   9/9 ✅
PHASE 6 STUDENT-STATUS:    12/12 ✅
PHASE 7 RENDER:             2/2  ✅
PHASE 8 USER SEARCH:        5/5  ✅
─────────────────────────────────
TỔNG: 71 | ✅ PASS: 71 | ❌ FAIL: 0
```

---

## 📄 Tài liệu liên quan

| Tài liệu                                                                                     | Mô tả                                                                                       |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [`frontend/API_DOCS.md`](frontend/API_DOCS.md)                                               | ✅ **Tài liệu chi tiết toàn bộ API** — request body, response mẫu, ví dụ fetch cho frontend |
| [`frontend/frontend_course_management_plan.md`](frontend/frontend_course_management_plan.md) | Kế hoạch kiến trúc frontend (Layered Architecture, Role-based UI, SEO)                      |
| [`backend/database.sql`](backend/database.sql)                                               | Script tạo database & bảng dữ liệu                                                          |
| [`backend/node-test.js`](backend/node-test.js)                                               | Script kiểm thử / demo toàn bộ API                                                          |

---

## 🧑💻 Hướng dẫn phát triển

### Thêm API mới

1. Tạo DAO trong `backend/services/daos/` — truy vấn database
2. Tạo Service trong `backend/services/` — xử lý nghiệp vụ
3. Tạo Controller trong `backend/controllers/` — xử lý request/response
4. Tạo Router trong `backend/routers/` — định tuyến URL
5. Đăng ký router trong `backend/routers/mainRouter.js`

### Thêm trang HTML mới

1. Tạo file `.html` trong `frontend/pages/` (hoặc `frontend/pages/<role>/`)
2. Truy cập `GET /:page` — server tự render, **không cần sửa backend**

### Thêm bảng dữ liệu mới

1. Thêm câu lệnh `CREATE TABLE` vào `backend/database.sql`
2. Chạy lại script hoặc thực thi trực tiếp trong MySQL

---

## 📜 Giấy phép

Dự án học tập — **ISC License** (xem `backend/package.json`).
