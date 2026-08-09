import { spawn } from "child_process";
import mysql from "mysql2/promise";

// NODE-TEST.JS — Test + demo toàn bộ API. Chạy: cd backend && node node-test.js
const BASE = "http://localhost:5003";
const DB = {
  host: "localhost",
  user: "root",
  password: "",
  database: "ManagerCourse",
};
const ts = Date.now(),
  sfx = ts.toString().slice(-8),
  idx = (Math.floor(ts / 1000) % 850) + 50;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (n) => String(n).padStart(2, "0");
const now = new Date(ts);
const td = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const addD = (d) => {
  const x = new Date(td);
  x.setDate(x.getDate() + d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
};

let pass = 0,
  fail = 0,
  warn = 0;
const fails = [];
const assert = (n, ok, d = "") => {
  if (ok) {
    pass++;
    console.log("  ✅ PASS  " + n + (d ? " — " + d : ""));
  } else {
    fail++;
    fails.push(n);
    console.log("  ❌ FAIL  " + n + (d ? " — " + d : ""));
  }
};
const warnMsg = (n, d = "") => {
  warn++;
  console.log("  ⚠️  WARN  " + n + (d ? " — " + d : ""));
};
const sec = (t) => console.log("\n━━━ " + t + " ━━━");

async function api(m, p, b) {
  const o = { method: m, headers: { "Content-Type": "application/json" } };
  if (b !== undefined) o.body = JSON.stringify(b);
  try {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 8000);
    const r = await fetch(BASE + p, { ...o, signal: c.signal });
    clearTimeout(t);
    let j = null;
    try {
      j = await r.json();
    } catch {}
    return { status: r.status, json: j };
  } catch (e) {
    return { status: 0, json: null };
  }
}

const pool = mysql.createPool(DB);
const q = async (sql, p = []) => {
  const [r] = await pool.query(sql, p);
  return r;
};

let spawned = null;
async function up() {
  try {
    const r = await fetch(BASE, { signal: AbortSignal.timeout(2000) });
    return r.status < 500;
  } catch {
    return false;
  }
}
async function ensure() {
  if (await up()) {
    console.log("🔵 Server đã chạy sẵn trên 5003 — dùng luôn.");
    return;
  }
  console.log("🔵 Khởi động server (node server.js)...");
  spawned = spawn("node", ["server.js"], { cwd: ".", stdio: "inherit" });
  for (let i = 0; i < 20; i++) {
    await sleep(500);
    if (await up()) {
      console.log("✅ Server sẵn sàng.");
      return;
    }
  }
  throw new Error("Không khởi động được server sau 10s!");
}

// ===== DỮ LIỆU DEMO =====
const PASSWORD = "Matkhau@123",
  NEW_PASSWORD = "Matkhau@345";
const emails = {
  s1: `demo.student1.${sfx}@gmail.com`,
  s2: `demo.student2.${sfx}@gmail.com`,
  s3: `demo.student3.${sfx}@gmail.com`,
  del: `demo.deleteme.${sfx}@gmail.com`,
};
const courses = []; // {id, name}
const classCodes = []; // class_code strings
const studentIds = {}; // {s1,s2,s3}
const sessionIds = {}; // {c0s1, c0s2}...
const classIds = {}; // {code->id}

// ===== MAIN =====
try {
  await ensure();
  const start = Date.now();

  // ===== PHASE 1: AUTH =====
  sec("PHASE 1: AUTH — Đăng ký / Đăng nhập / OTP / Reset mật khẩu");
  const regUsers = [
    ["s1", "Nguyễn Văn Phúc", `phucn${sfx}`, "male", "0911222333"],
    ["s2", "Trần Thị Mai", `maitt${sfx}`, "female", "0922333444"],
    ["s3", "Lê Hoàng Anh", `anhlh${sfx}`, "male", "0933444555"],
    ["del", "User Xoá Test", `xoatest${sfx}`, "male", "0999999999"],
  ];
  for (const [k, fn, un, g, ph] of regUsers) {
    const r = await api("POST", "/user/auth/register", {
      email: emails[k],
      fullname: fn,
      username: un,
      password: PASSWORD,
      gender: g,
      number_phone: ph,
    });
    assert(
      `Register ${emails[k]} → 201`,
      r.status === 201 && r.json?.status === true,
      `HTTP ${r.status}`,
    );
  }
  const dup = await api("POST", "/user/auth/register", {
    email: emails.s1,
    fullname: "Dup",
    username: `dup${sfx}`,
    password: PASSWORD,
    gender: "male",
    number_phone: "0900000000",
  });
  assert(
    "Register email trùng → 400",
    dup.status === 400 && dup.json?.status === false,
    `HTTP ${dup.status}`,
  );
  const lg = await api("POST", "/user/auth/login", {
    email: emails.s1,
    password: PASSWORD,
  });
  assert(
    "Login đúng mật khẩu → 200 + data",
    lg.status === 200 &&
      lg.json?.status === true &&
      lg.json?.data?.email === emails.s1,
    `HTTP ${lg.status}`,
  );
  const lb = await api("POST", "/user/auth/login", {
    email: emails.s1,
    password: "SaiMatKhau",
  });
  assert("Login sai mật khẩu → 400", lb.status === 400, `HTTP ${lb.status}`);

  const so = await api("POST", "/user/auth/send-otp", { email: emails.s1 });
  if (so.status === 200) assert("Send OTP → 200", true, "email đã gửi");
  else
    warnMsg(
      "Send OTP trả 400 (SMTP ngoài có thể không tới)",
      "OTP vẫn lưu DB — đọc qua mysql2",
    );

  let otp = null;
  try {
    const rows = await q(
      "SELECT otp_code FROM otp WHERE email=? ORDER BY created_at DESC LIMIT 1",
      [emails.s1],
    );
    otp = rows.length ? rows[0].otp_code : null;
  } catch (e) {
    warnMsg("Không đọc được OTP từ DB", e.message);
  }
  if (otp) {
    const ck = await api("POST", "/user/auth/check-otp", {
      email: emails.s1,
      otp,
    });
    assert(
      "Check OTP đúng → 200",
      ck.status === 200 && ck.json?.status === true,
      `HTTP ${ck.status}`,
    );
    const cw = await api("POST", "/user/auth/check-otp", {
      email: emails.s1,
      otp: "000000",
    });
    assert("Check OTP sai → 400", cw.status === 400, `HTTP ${cw.status}`);
    const rs = await api("POST", "/user/auth/reset-password", {
      email: emails.s1,
      otp,
      new_password: NEW_PASSWORD,
    });
    assert(
      "Reset mật khẩu → 200",
      rs.status === 200 && rs.json?.status === true,
      `HTTP ${rs.status}`,
    );
    const ln = await api("POST", "/user/auth/login", {
      email: emails.s1,
      password: NEW_PASSWORD,
    });
    assert(
      "Login mật khẩu mới → 200",
      ln.status === 200 && ln.json?.status === true,
      `HTTP ${ln.status}`,
    );
  } else {
    assert("OTP được lưu vào DB", false, "không tìm thấy OTP");
  }
  // ===== PHASE 2: COURSE =====
  sec("PHASE 2: COURSE — Tạo 5 khoá / Danh sách / Chi tiết / Cập nhật / Xoá");
  const courseDefs = [
    {
      name: "Java Core",
      price: 3000000,
      max_student: 40,
      current_student: 12,
      full_student: false,
    },
    {
      name: "Python Django",
      price: 4000000,
      max_student: 35,
      current_student: 10,
      full_student: false,
    },
    {
      name: "Web Frontend",
      price: 2500000,
      max_student: 30,
      current_student: 8,
      full_student: false,
    },
    {
      name: "SQL Database",
      price: 3500000,
      max_student: 25,
      current_student: 15,
      full_student: false,
    },
    {
      name: "C++ Programming",
      price: 4500000,
      max_student: 20,
      current_student: 5,
      full_student: true,
    },
  ];
  for (const c of courseDefs) {
    const r = await api("POST", "/course/courses", c);
    if (r.json?.data?.id) courses.push(r.json.data);
    assert(
      `Tạo khoá "${c.name}" → 201 + id`,
      r.status === 201 && r.json?.status === true && r.json?.data?.id,
      `id=${r.json?.data?.id}`,
    );
  }
  const tmpC = await api("POST", "/course/courses", {
    name: "Temporary Course",
    price: 1000000,
    max_student: 10,
    current_student: 0,
    full_student: false,
  });
  assert(
    "Tạo course tạm (test PUT/DELETE) → 201",
    tmpC.status === 201 && tmpC.json?.data?.id,
    `HTTP ${tmpC.status}`,
  );
  const tmpCid = tmpC.json?.data?.id;
  const gcs = await api("GET", "/course/courses");
  assert(
    "Danh sách khoá học → 200 + ≥6",
    gcs.status === 200 &&
      Array.isArray(gcs.json?.data) &&
      gcs.json.data.length >= 6,
    `${gcs.json?.data?.length} khoá`,
  );
  const cid0 = courses[0]?.id;
  const gc1 = await api("GET", `/course/courses/${cid0}`);
  assert(
    `Lấy khoá id=${cid0} → 200 + đúng id`,
    gc1.status === 200 && gc1.json?.data?.id === cid0,
    `HTTP ${gc1.status}`,
  );
  const gc404 = await api("GET", "/course/courses/999999999");
  assert(
    "Lấy khoá không tồn tại → 404",
    gc404.status === 404,
    `HTTP ${gc404.status}`,
  );
  const uc = await api("PUT", "/course/courses", { id: cid0, price: 3200000 });
  assert(
    "Cập nhật khoá (id trong body) → 200 + giá mới",
    uc.status === 200 && uc.json?.data?.price === 3200000,
    `price=${uc.json?.data?.price}`,
  );
  const dc = await api("DELETE", "/course/courses", { id: tmpCid });
  assert(
    "Xoá course tạm → 200",
    dc.status === 200 && dc.json?.status === true,
    `HTTP ${dc.status}`,
  );

  // ===== PHASE 3: CLASS =====
  sec(
    "PHASE 3: CLASS — Tạo 6 lớp / Sinh class_code / Truy vấn / Cập nhật / Xoá",
  );
  const classDefs = [
    [0, idx, 25, 12, "3-5-7", "morning", 90],
    [0, idx + 1, 20, 8, "2-4-7", "afternoon", 90],
    [1, idx + 2, 30, 15, "3-5-7", "morning", 120],
    [1, idx + 3, 25, 10, "2-4-7", "evening", 120],
    [2, idx + 4, 20, 6, "3-5-7", "afternoon", 75],
    [2, idx + 5, 15, 5, "2-4-7", "morning", 75],
  ];
  for (const [ci, cidx, mx, cur, day, shift, days] of classDefs) {
    const r = await api("POST", "/class/", {
      class_index: cidx,
      course_id: courses[ci].id,
      max_student: mx,
      current_student: cur,
      day,
      shift,
      start_date: td,
      end_date: addD(days),
    });
    if (r.json?.data?.class_code) classCodes.push(r.json.data.class_code);
    assert(
      `Tạo lớp (course ${courses[ci].name}) → 201 + class_code`,
      r.status === 201 && r.json?.status === true && r.json?.data?.class_code,
      `code=${r.json?.data?.class_code}`,
    );
  }
  const tmpCl = await api("POST", "/class/", {
    class_index: idx + 99,
    course_id: courses[0].id,
    max_student: 5,
    current_student: 0,
    day: "3-5-7",
    shift: "evening",
    start_date: td,
    end_date: addD(30),
  });
  assert(
    "Tạo class tạm → 201",
    tmpCl.status === 201 && tmpCl.json?.data?.id,
    `HTTP ${tmpCl.status}`,
  );
  const tmpClid = tmpCl.json?.data?.id;
  const al = await api("GET", "/class/");
  assert(
    "Danh sách lớp → 200 + data mảng",
    al.status === 200 && Array.isArray(al.json?.data),
    `${al.json?.data?.length} lớp`,
  );
  const fc = classCodes[0];
  const gbc = await api("GET", `/class/code/${fc}`);
  assert(
    `Lấy lớp theo class_code (${fc}) → 200`,
    gbc.status === 200 && gbc.json?.data?.class_code === fc,
    `HTTP ${gbc.status}`,
  );
  const gbcid = await api("GET", `/class/course/${courses[0].id}`);
  assert(
    `Lấy lớp theo course_id (${courses[0].id}) → ≥2`,
    gbcid.status === 200 &&
      Array.isArray(gbcid.json?.data) &&
      gbcid.json.data.length >= 2,
    `${gbcid.json?.data?.length} lớp`,
  );
  const fcid = al.json?.data?.find((x) => x.class_code === fc)?.id;
  const gb = await api("GET", `/class/${fcid}`);
  assert(
    `Lấy lớp theo id (${fcid}) → 200`,
    gb.status === 200 && gb.json?.data?.id === fcid,
    `HTTP ${gb.status}`,
  );
  const uCl = await api("PUT", `/class/${tmpClid}`, {
    class_index: idx + 99,
    course_id: courses[0].id,
    max_student: 8,
    current_student: 2,
    day: "2-4-7",
    shift: "evening",
    start_date: td,
    end_date: addD(30),
  });
  assert(
    "Cập nhật class tạm → max_student=8",
    uCl.status === 200 && uCl.json?.data?.max_student === 8,
    `max=${uCl.json?.data?.max_student}`,
  );
  const dCl = await api("DELETE", `/class/${tmpClid}`);
  assert(
    "Xoá class tạm → 200",
    dCl.status === 200 && dCl.json?.status === true,
    `HTTP ${dCl.status}`,
  );
  // ===== PHASE 4: ADMIN =====
  sec("PHASE 4: ADMIN — Users / Đếm / Chi tiết / Cập nhật / Role / Xoá");
  const au = await api("GET", "/admin/auth/users");
  assert(
    "Danh sách users → 200 + ≥4",
    au.status === 200 &&
      Array.isArray(au.json?.data) &&
      au.json.data.length >= 4,
    `${au.json?.data?.length} users`,
  );
  const cu = await api("GET", "/admin/auth/users/count");
  assert(
    "Đếm users → 200 + total ≥4",
    cu.status === 200 && cu.json?.status === true && cu.json?.total >= 4,
    `total=${cu.json?.total}`,
  );
  for (const k of ["s1", "s2", "s3"]) {
    const r = await api("GET", `/admin/auth/user/${emails[k]}`);
    if (r.json?.data?.id) studentIds[k] = r.json.data.id;
    assert(
      `Lấy user theo email (${emails[k]}) → 200 + id`,
      r.status === 200 && r.json?.data?.id,
      `id=${r.json?.data?.id}`,
    );
  }
  const uu = await api("PUT", "/admin/auth/user", {
    email: emails.s1,
    fullname: "Nguyễn Văn Phúc (Đã cập nhật)",
    number_phone: "0988888777",
  });
  assert(
    "Cập nhật thông tin user → 200",
    uu.status === 200 && uu.json?.status === true,
    `HTTP ${uu.status}`,
  );
  const vu = await api("GET", `/admin/auth/user/${emails.s1}`);
  assert(
    "Xác nhận fullname đã đổi",
    vu.status === 200 &&
      vu.json?.data?.fullname === "Nguyễn Văn Phúc (Đã cập nhật)",
    `HTTP ${vu.status}`,
  );
  const rStaff = await api("PUT", "/admin/auth/user/role", {
    email: emails.s2,
    newRole: "staff",
  });
  assert(
    "Đổi role s2 → staff → 200",
    rStaff.status === 200 && rStaff.json?.status === true,
    `HTTP ${rStaff.status}`,
  );
  const rAdmin = await api("PUT", "/admin/auth/user/role", {
    email: emails.s3,
    newRole: "admin",
  });
  assert(
    "Đổi role s3 → admin → 200",
    rAdmin.status === 200 && rAdmin.json?.status === true,
    `HTTP ${rAdmin.status}`,
  );
  const bRole = await api("PUT", "/admin/auth/user/role", {
    email: emails.s1,
    newRole: "superadmin",
  });
  assert(
    "Role không hợp lệ → 400",
    bRole.status === 400,
    `HTTP ${bRole.status}`,
  );
  const ad = await api("GET", "/admin/auth/admins");
  assert(
    "Danh sách admins → có admin (s3)",
    ad.status === 200 &&
      Array.isArray(ad.json?.data) &&
      ad.json.data.some((u) => u.role === "admin"),
    `${ad.json?.data?.length} admins`,
  );
  const du = await api("DELETE", `/admin/auth/user/${emails.del}`);
  assert(
    "Xoá user tạm (del) → 200",
    du.status === 200 && du.json?.status === true,
    `HTTP ${du.status}`,
  );

  // ===== PHASE 5: STUDENT-IN-CLASS =====
  sec("PHASE 5: STUDENT-IN-CLASS — Ghép sinh viên vào lớp");
  const sic = [
    ["s1", 0, "Nguyễn Văn Phúc"],
    ["s2", 1, "Trần Thị Mai"],
    ["s1", 2, "Nguyễn Văn Phúc"],
    ["s3", 3, "Lê Hoàng Anh"],
  ];
  for (const [sk, ci, fn] of sic) {
    const r = await api("POST", "/student-in-class/", {
      student_id: studentIds[sk],
      class_code: classCodes[ci],
      fullname: fn,
    });
    assert(
      `Ghép ${sk} vào ${classCodes[ci]} → 201`,
      r.status === 201 && r.json?.success === true && r.json?.data?.id,
      `HTTP ${r.status}`,
    );
  }
  const sTmp = await api("POST", "/student-in-class/", {
    student_id: studentIds.s2,
    class_code: classCodes[4],
    fullname: "Tạm Thời",
  });
  assert(
    "Ghép tạm → 201",
    sTmp.status === 201 && sTmp.json?.data?.id,
    `HTTP ${sTmp.status}`,
  );
  const sTmpId = sTmp.json?.data?.id;
  const allS = await api("GET", "/student-in-class/");
  assert(
    "Danh sách student-in-class → 200 + ≥4",
    allS.status === 200 &&
      Array.isArray(allS.json?.data) &&
      allS.json.data.length >= 4,
    `${allS.json?.data?.length} records`,
  );
  const sGet = await api("GET", `/student-in-class/${sTmpId}`);
  assert(
    `Lấy theo id (${sTmpId}) → 200`,
    sGet.status === 200 && sGet.json?.data?.id === sTmpId,
    `HTTP ${sGet.status}`,
  );
  const upS = await api("PUT", "/student-in-class/", {
    id: sTmpId,
    fullname: "Tạm Thời (Đã sửa)",
  });
  assert(
    "Cập nhật → fullname mới",
    upS.status === 200 && upS.json?.data?.fullname === "Tạm Thời (Đã sửa)",
    `HTTP ${upS.status}`,
  );
  const delS = await api("DELETE", "/student-in-class/", { id: sTmpId });
  assert(
    "Xoá tạm → 200",
    delS.status === 200 && delS.json?.success === true,
    `HTTP ${delS.status}`,
  );
  // ===== PHASE 6: STUDENT-STATUS (seed class_sessions qua DB) =====
  sec("PHASE 6: STUDENT-STATUS — Điểm danh");
  const al2 = await api("GET", "/class/");
  for (const c of al2.json?.data || [])
    if (classCodes.includes(c.class_code)) classIds[c.class_code] = c.id;
  const sDefs = [
    [0, 1, 7],
    [0, 2, 14],
    [1, 1, 7],
    [2, 1, 7],
    [3, 1, 7],
  ];
  let nSess = 0;
  try {
    for (const [ci, snum, off] of sDefs) {
      const code = classCodes[ci],
        cid = classIds[code];
      if (!cid) continue;
      const ins = await q(
        "INSERT INTO class_sessions (class_id, session_number, session_date, shift, status) VALUES (?,?,?,?,?)",
        [cid, snum, addD(off), "morning", "SCHEDULED"],
      );
      sessionIds[`c${ci}s${snum}`] = ins.insertId;
      nSess++;
    }
    assert("Seed class_sessions", nSess >= 5, `${nSess} sessions`);
  } catch (e) {
    assert("Seed class_sessions", false, e.message);
  }
  const sess1 = sessionIds["c0s1"],
    sess2 = sessionIds["c0s2"];
  if (sess1 && sess2) {
    const b = Math.floor(ts / 1000) % 100000000;
    const ssDefs = [
      {
        id: b + 1,
        class_sessions_id: sess1,
        student_id: studentIds.s1,
        fullname: "Nguyễn Văn Phúc",
        absent: false,
      },
      {
        id: b + 2,
        class_sessions_id: sess1,
        student_id: studentIds.s2,
        fullname: "Trần Thị Mai",
        absent: true,
      },
      {
        id: b + 3,
        class_sessions_id: sess2,
        student_id: studentIds.s1,
        fullname: "Nguyễn Văn Phúc",
        absent: false,
      },
    ];
    for (const d of ssDefs) {
      const r = await api("POST", "/student-status/", d);
      assert(
        `Tạo student_status id=${d.id} → 201`,
        r.status === 201 && r.json?.success === true,
        `HTTP ${r.status}`,
      );
    }
    const ssTmp = await api("POST", "/student-status/", {
      id: b + 4,
      class_sessions_id: sess2,
      student_id: studentIds.s3,
      fullname: "Lê Hoàng Anh",
      absent: true,
    });
    assert(
      "Tạo student_status tạm → 201",
      ssTmp.status === 201,
      `HTTP ${ssTmp.status}`,
    );
    const allSs = await api("GET", "/student-status/");
    assert(
      "Danh sách student-status → 200 + ≥4",
      allSs.status === 200 &&
        Array.isArray(allSs.json?.data) &&
        allSs.json.data.length >= 4,
      `${allSs.json?.data?.length} records`,
    );
    const ss1 = await api("GET", `/student-status/${ssDefs[0].id}`);
    assert(
      `Lấy theo id (${ssDefs[0].id}) → 200`,
      ss1.status === 200 && ss1.json?.data?.id === ssDefs[0].id,
      `HTTP ${ss1.status}`,
    );
    const ssBySess = await api("GET", `/student-status/classSession/${sess1}`);
    assert(
      `Lấy theo classSession (${sess1}) → ≥2`,
      ssBySess.status === 200 &&
        Array.isArray(ssBySess.json?.data) &&
        ssBySess.json.data.length >= 2,
      `${ssBySess.json?.data?.length} records`,
    );
    const ssByStu = await api(
      "GET",
      `/student-status/student/${studentIds.s1}`,
    );
    assert(
      `Lấy theo student (${studentIds.s1}) → ≥2`,
      ssByStu.status === 200 &&
        Array.isArray(ssByStu.json?.data) &&
        ssByStu.json.data.length >= 2,
      `${ssByStu.json?.data?.length} records`,
    );
    const ssByAb = await api("GET", "/student-status/absent/true");
    assert(
      "Lấy vắng (absent=true) → ≥1",
      ssByAb.status === 200 &&
        Array.isArray(ssByAb.json?.data) &&
        ssByAb.json.data.length >= 1,
      `${ssByAb.json?.data?.length} records`,
    );
    const upSs = await api("PUT", "/student-status/", {
      id: ssDefs[0].id,
      absent: true,
    });
    assert(
      "Cập nhật absent=true → 200",
      upSs.status === 200 && upSs.json?.data?.absent === 1,
      `HTTP ${upSs.status}`,
    );
    await api("PUT", "/student-status/", { id: ssDefs[0].id, absent: false });
    const delSs = await api("DELETE", `/student-status/${b + 4}`);
    assert(
      "Xoá student-status tạm → 200",
      delSs.status === 200 && delSs.json?.success === true,
      `HTTP ${delSs.status}`,
    );
  } else {
    assert(
      "Seed class_sessions đủ session",
      false,
      "thiếu session — bỏ qua phase",
    );
  }

  // ===== PHASE 7: RENDER =====
  sec("PHASE 7: RENDER — Trang HTML");
  const home = await fetch(BASE + "/");
  const homeHtml = await home.text();
  assert(
    "GET / → HTML index",
    home.status === 200 && homeHtml.toLowerCase().includes("<!doctype"),
    `HTTP ${home.status}`,
  );
  const loginPage = await fetch(BASE + "/login");
  const loginHtml = await loginPage.text();
  assert(
    "GET /login → HTML",
    loginPage.status === 200 && loginHtml.length > 100,
    `HTTP ${loginPage.status}`,
  );
  // ===== PHASE 8: USER SEARCH =====
  sec("PHASE 8: USER SEARCH — Tìm học viên (autocomplete)");
  const s1Name = "Nguyễn Văn Phúc (Đã cập nhật)";
  const sr1 = await api(
    "GET",
    "/user/search?q=" + encodeURIComponent(s1Name) + "&role=student",
  );
  assert(
    `Tìm theo fullname ("${s1Name.slice(0, 20)}...") → có s1`,
    sr1.status === 200 &&
      Array.isArray(sr1.json?.data) &&
      sr1.json.data.some((u) => u.id === studentIds.s1),
    `${sr1.json?.data?.length} kết quả`,
  );
  const sr2 = await api(
    "GET",
    "/user/search?q=" + studentIds.s1 + "&role=student",
  );
  assert(
    `Tìm theo id (${studentIds.s1}) → đúng s1`,
    sr2.status === 200 &&
      Array.isArray(sr2.json?.data) &&
      sr2.json.data.some((u) => u.id === studentIds.s1 && u.fullname),
    `${sr2.json?.data?.length} kết quả`,
  );
  const sr3 = await api("GET", "/user/search?q=xyzzykhongtonai&role=student");
  assert(
    "Tìm không tồn tại → 200 + mảng rỗng",
    sr3.status === 200 &&
      Array.isArray(sr3.json?.data) &&
      sr3.json.data.length === 0,
    `${sr3.json?.data?.length} kết quả`,
  );
  const sr4 = await api("GET", "/user/search?q=" + encodeURIComponent(s1Name));
  assert(
    "Không truyền role → mặc định student + có s1",
    sr4.status === 200 &&
      Array.isArray(sr4.json?.data) &&
      sr4.json.data.some((u) => u.id === studentIds.s1),
    `${sr4.json?.data?.length} kết quả`,
  );
  const sr5 = await api("GET", "/user/search");
  assert(
    "Thiếu q → 400",
    sr5.status === 400 && sr5.json?.status === false,
    `HTTP ${sr5.status}`,
  );
  // INSERT_PHASES_HERE
  sec("KẾT QUẢ TỔNG KẾT");
  const total = pass + fail + warn;
  console.log(
    `  TỔNG: ${total} | ✅ PASS: ${pass} | ❌ FAIL: ${fail} | ⚠️  WARN: ${warn} | ⏱ ${((Date.now() - start) / 1000).toFixed(1)}s`,
  );
  if (fails.length) {
    console.log("\n  DANH SÁCH TEST FAIL:");
    fails.forEach((f) => console.log("   - " + f));
  }
  console.log(
    `\n  Dữ liệu demo còn lại: ${courses.length} courses, ${classCodes.length} classes, users đuôi ${sfx}, student-in-class & student_status.`,
  );
  process.exit(fail > 0 ? 1 : 0);
} catch (e) {
  console.error("❌ LỖI NGHIÊM TRỌNG:", e);
  process.exit(1);
} finally {
  if (spawned) {
    console.log("\n🔵 Dừng server đã spawn...");
    spawned.kill();
  }
  pool.end().catch(() => {});
}
