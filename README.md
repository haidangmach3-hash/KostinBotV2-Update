----
----
----
----
----
----
----
----
----
----
----
----
----
<div align="center">
  <h1>🤖 Kostin Bot V2</h1>
  <p><b>Bot Discord hiện đại tích hợp Web Dashboard Real-time và hệ thống quản trị mạnh mẽ</b></p>

  [!Discord.js](https://discord.js.org/)
  [!Node.js](https://nodejs.org/)
  [!MongoDB](https://www.mongodb.com/)
</div>

---

## ✨ Tính năng nổi bật

- 🌐 **Web Dashboard:** Theo dõi trạng thái bot, xem log lệnh và điều khiển bot qua giao diện web (Port 3000).
- 🛠️ **Hệ thống Tool:** Khóa/Mở khóa kênh tức thì với nút bấm xác nhận chuyên nghiệp.
- 🛡️ **Quản trị mạnh mẽ:** Ban, Kick, Mute, Warn, Purge với khả năng lưu trữ lịch sử vào MongoDB.
- 🇻🇳 **Bản địa hóa (Localization):** Hỗ trợ tiếng Việt hoàn toàn cho tên lệnh và tham số.
- 📊 **Real-time Logs:** Ghi nhận mọi hành động admin và lệnh người dùng ngay lập tức.

---

## 📦 Yêu cầu hệ thống

- **Node.js**: Phiên bản 18.x trở lên.
- **MongoDB**: Một cơ sở dữ liệu MongoDB (Khuyên dùng MongoDB Atlas).
- **Git**: Để tải mã nguồn.

---

## 🚀 Hướng dẫn cài đặt

### 1. Clone Project
```bash
git clone <https://github.com/your-username/KostinBotV2-main.git>
cd KostinBotV2-main
```

### 2. Cài đặt Dependencies
```bash
npm install
```

### 3. Cấu hình môi trường
Tạo file `.env` tại thư mục gốc và điền đầy đủ các thông tin sau:
```env
DISCORD_TOKEN=Token_bot_của_bạn
CLIENT_ID=ID_ứng_dụng_discord
GUILD_ID=ID_server_của_bạn
MONGODB_URL=mongodb+srv://...
BANNER_URL=link_ảnh_banner_cho_lệnh_help
PORT=3000
```

---

## ⚡ Khởi chạy

**Để cập nhật lệnh Slash lên Discord (Chạy lần đầu hoặc khi sửa lệnh):**
```bash
npm run deploy
```

**Chạy bot ở chế độ phát triển (Tự động restart):**
```bash
npm run dev
```

**Chạy bot ở chế độ chính thức:**
```bash
npm start
```

---

## 📁 Cấu trúc Project

```text
KostinBotV2/
├── public/             # Giao diện Web Dashboard (HTML/JS)
├── src/
│   ├── commands/       # Danh mục lệnh Slash
│   │   ├── admin/      # Ban, Kick, Mute, Warn, Purge, Logs...
│   │   ├── tool/       # Lock, Unlock (Xác nhận qua Button)
│   │   ├── info/       # Help, Ping, Info...
│   │   └── utility/    # Avatar, Serverinfo...
│   ├── index.js        # File thực thi chính (Event Handler)
│   ├── database.js     # Kết nối & Schema MongoDB
│   ├── web-server.js   # Express server cho Dashboard
│   └── command-ui.js   # Các mẫu Embed & UI dùng chung
├── .env                # Biến môi trường
└── README.md
```

---

## 📝 Danh sách lệnh tiêu biểu

### 🛠️ Quản trị & Công cụ
- `/lock` & `/unlock`: Khóa/Mở khóa kênh với giao diện xác nhận ✅/❌.
- `/mute` & `/unmute`: Xử lý timeout thành viên linh hoạt.
- `/warn`: Cảnh cáo và lưu số lần vi phạm vào database.
- `/adminlogs`: Xem lịch sử hành động của Admin ngay trong Discord.

### ℹ️ Thông tin & Tiện ích
- `/help`: Menu trợ giúp đa năng với Select Menu & Button.
- `/info`: Xem thông số hệ thống, RAM, Uptime và thống kê server.
- `/avatar`: Lấy ảnh đại diện chất lượng cao của bất kỳ ai.

---

## 🛠️ Xử lý sự cố

- **Nút bấm không phản hồi:** Đảm bảo bạn đã thêm `await` vào các hàm `handleButton` trong `src/index.js`.
- **Lệnh không hiện ra:** Chạy lại `npm run deploy` và khởi động lại Discord (Ctrl+R).
- **Lỗi MongoDB:** Kiểm tra IP Access List trên MongoDB Atlas (Cho phép `0.0.0.0/0`).

---

## 👨‍💻 Nhà phát triển

**Nhà phát triển : Laiiboi (Mạch Hải Đăng)**

- **Discord:** laiiboi
- **Facebook:** Mạch Hải Đăng
- **Email:** haidangmach3@gmail.com
- **Số điện thoại:** 0378098050

---
<div align="center">
  <p><i>Phát triển với ❤️ bởi Mạch Hải Đăng</i></p>
  <p>Cảm ơn bạn đã sử dụng Kostin Bot V2!</p>
</div>
