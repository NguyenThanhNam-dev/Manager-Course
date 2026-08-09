import express from 'express';
import cors from 'cors';
import session from 'express-session';

import Router from './routers/mainRouter.js';
const app = express();
const PORT  = 5003;

app.use(cors({ credentials: true}));
app.use(express.json());

app.use(session({
    secret: 'webquanlytaikhoanhoc',  // chuỗi bí mật để mã hóa session
    resave: false,                  // không lưu lại session nếu không thay đổi
    saveUninitialized: true,        // lưu session mới ngay cả khi chưa có dữ liệu
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,  // session tồn tại 1 ngày (tính bằng ms)
      httpOnly: true                // cookie chỉ đọc được từ server, an toàn hơn
    }
}));


app.use(('/'), Router);

app.listen(PORT, () => {
    console.log(`Web đang chạy ở port: ${PORT}`)
})