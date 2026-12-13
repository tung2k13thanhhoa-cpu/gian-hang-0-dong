# Gian Hàng 0 Đồng

Website thiện nguyện tiếp nhận hiện vật (quần áo, giày dép, sách vở, đồ dùng học tập — **không nhận tiền mặt**) gửi tới trẻ em vùng cao khó khăn. Hỗ trợ song ngữ Tiếng Việt / English và trang quản trị `/admin` lưu dữ liệu trên Firebase Firestore.

---

## 1. Cài đặt & chạy local

### Yêu cầu
- Node.js >= 18

### Các bước
```bash
# 1. Cài đặt thư viện
npm install

# 2. Tạo file biến môi trường từ file mẫu
cp .env.example .env

# 3. Điền cấu hình Firebase và mật khẩu Admin vào file .env

# 4. Chạy môi trường phát triển (local)
npm run dev