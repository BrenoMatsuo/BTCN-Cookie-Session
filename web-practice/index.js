const express = require('express');
const cookieParser = require('cookie-parser');
const session = require('express-session');

const app = express();
const PORT = 3000;

// Middleware cấu hình
app.use(express.urlencoded({ extended: true })); // Để xử lý dữ liệu form POST
app.use(cookieParser());
app.use(session({
    secret: 'my-secret-key', // Chuỗi bí mật để mã hóa session ID
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // Session tồn tại trong 1 ngày
}));

// --- 3.1 & 3.2: TRANG CHỦ & THEME (COOKIE) ---

app.get('/', (req, res) => {
    // Lấy theme từ cookie, mặc định là 'light' nếu chưa có
    const theme = req.cookies.theme || 'light';
    
    res.send(`
        <h1>Trang Chủ</h1>
        <p>Giao diện hiện tại: <strong>${theme}</strong></p>
        <div style="background: ${theme === 'dark' ? '#333' : '#fff'}; color: ${theme === 'dark' ? '#fff' : '#000'}; padding: 20px;">
            Nội dung hiển thị theo theme.
        </div>
        <hr>
        <a href="/set-theme/light">Chế độ Sáng</a> | 
        <a href="/set-theme/dark">Chế độ Tối</a> |
        <a href="/profile">Vào trang cá nhân</a>
    `);
});

app.get('/set-theme/:theme', (req, res) => {
    const theme = req.params.theme;
    if (theme === 'light' || theme === 'dark') {
        // Lưu cookie với thời hạn 7 ngày
        res.cookie('theme', theme, { maxAge: 7 * 24 * 60 * 60 * 1000 });
    }
    res.redirect('/');
});

// --- 3.3: ĐĂNG NHẬP (SESSION) ---

app.get('/login', (req, res) => {
    if (req.session.username) return res.redirect('/profile');
    
    res.send(`
        <h1>Đăng nhập</h1>
        <form method="POST" action="/login">
            <input type="text" name="username" placeholder="Nhập username" required />
            <button type="submit">Login</button>
        </form>
    `);
});

app.post('/login', (req, res) => {
    const { username } = req.body;
    if (username) {
        // Lưu thông tin vào session
        req.session.username = username;
        req.session.loginTime = new Date().toLocaleString();
        req.session.visitCount = 0; // Khởi tạo bộ đếm
        res.redirect('/profile');
    } else {
        res.send('Vui lòng nhập username');
    }
});

// --- 3.4: TRANG CÁ NHÂN (KIỂM SOÁT TRUY CẬP) ---

app.get('/profile', (req, res) => {
    // Kiểm tra trạng thái đăng nhập
    if (!req.session.username) {
        return res.status(401).send('Bạn chưa đăng nhập! <a href="/login">Đi tới đăng nhập</a>');
    }

    // Tăng bộ đếm mỗi lần truy cập
    req.session.visitCount++;

    res.send(`
        <h1>Thông tin cá nhân</h1>
        <p>Xin chào: <strong>${req.session.username}</strong></p>
        <p>Thời điểm đăng nhập: ${req.session.loginTime}</p>
        <p>Số lần bạn đã ghé thăm trang này: <strong>${req.session.visitCount}</strong></p>
        <hr>
        <a href="/">Về trang chủ</a> | <a href="/logout">Đăng xuất</a>
    `);
});

// --- 3.5: ĐĂNG XUẤT ---

app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.send('Lỗi khi đăng xuất');
        res.clearCookie('connect.sid'); // Xóa cookie chứa Session ID
        res.send('Đã đăng xuất thành công. <a href="/">Quay lại trang chủ</a>');
    });
});

app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});