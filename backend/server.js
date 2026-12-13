import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// 1. Kết nối MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// 2. Schema & Model
const giftSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    address: { type: String, default: '', trim: true },
    note: { type: String, default: '', trim: true },
    thanked: { type: Boolean, default: false }, // true = Quà đã đến nơi & đã gửi mail báo
  },
  { timestamps: true }
);

const Gift = mongoose.model('Gift', giftSchema);

// 3. Cấu hình gửi email tự động qua Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Email 1: Gửi tự động ngay khi người dùng điền form
async function sendAutoReplyEmail({ to, fullName, note }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return;

  await transporter.sendMail({
    from: `"Gian Hàng 0 Đồng" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Gian Hàng 0 Đồng đã nhận thông tin gửi quà của bạn',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2a24; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e4dac8; border-radius: 12px; background: #faf6ee;">
        <h2 style="color: #1f3a2e; margin-top: 0;">Cảm ơn ${fullName}!</h2>
        <p><strong>Gian Hàng 0 Đồng</strong> đã ghi nhận thông tin đăng ký gửi quà của bạn.</p>
        ${note ? `<p><strong>Ghi chú món quà:</strong> ${note}</p>` : ''}
        <p>Bạn có thể gửi hiện vật về địa chỉ tiếp nhận của dự án:</p>
        <div style="background: #ffffff; padding: 14px; border-radius: 8px; border: 1px solid #e4dac8;">
          <p style="margin: 4px 0;"><strong>Địa chỉ:</strong> Số nhà 28, thôn Xuân Thắng, xã Thường Xuân, tỉnh Thanh Hoá</p>
          <p style="margin: 4px 0;"><strong>Số điện thoại:</strong> 0982712333</p>
        </div>
        <p style="margin-top: 16px;">Khi món quà của bạn đến nơi, chúng mình sẽ gửi thêm một email xác nhận để bạn yên tâm theo dõi tiến độ nhé!</p>
        <p style="color: #526259; font-size: 13px; margin-bottom: 0;">— Đội ngũ Gian Hàng 0 Đồng (Chỉ nhận hiện vật, không nhận tiền mặt)</p>
      </div>
    `,
  });
  console.log('Auto-reply email sent to:', to);
}

// Email 2: Gửi khi Admin bấm "Quà đã đến nơi"
async function sendGiftArrivedEmail({ to, fullName, note }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return;

  await transporter.sendMail({
    from: `"Gian Hàng 0 Đồng" <${process.env.EMAIL_USER}>`,
    to,
    subject: '🎉 Món quà của bạn đã đến Gian Hàng 0 Đồng!',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2a24; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e4dac8; border-radius: 12px; background: #faf6ee;">
        <h2 style="color: #266b47; margin-top: 0;">Món quà của bạn đã đến nơi an toàn!</h2>
        <p>Xin chào <strong>${fullName}</strong>,</p>
        <p><strong>Gian Hàng 0 Đồng</strong> vui mừng thông báo chúng mình đã nhận được kiện hàng quà tặng từ bạn tại địa điểm tiếp nhận.</p>
        ${note ? `<p><strong>Thông tin món quà:</strong> ${note}</p>` : ''}
        <div style="background: #ffffff; padding: 14px; border-radius: 8px; border: 1px solid #e4dac8; margin: 16px 0;">
          <p style="margin: 0; color: #1f3a2e;"><strong>Trạng thái:</strong> ✅ Quà đã đến nơi và đang được phân loại để trao tận tay các em nhỏ vùng cao.</p>
        </div>
        <p>Một lần nữa, xin chân thành cảm ơn tấm lòng ấm áp của bạn dành cho các em nhỏ. Chúc bạn thật nhiều sức khỏe và bình an!</p>
        <p style="color: #526259; font-size: 13px; margin-bottom: 0;">— Đội ngũ Gian Hàng 0 Đồng</p>
      </div>
    `,
  });
  console.log('Gift arrived email sent to:', to);
}

// Middleware kiểm tra mật khẩu Admin
function requireAdmin(req, res, next) {
  const password = req.headers['x-admin-password'];
  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
}

// 4. API Routes

// Public: Gửi quà mới
app.post('/api/gifts', async (req, res) => {
  try {
    const { fullName, phone, email, address = '', note = '' } = req.body;
    if (!fullName?.trim() || !phone?.trim() || !email?.trim()) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const gift = await Gift.create({ fullName, phone, email, address, note });

    sendAutoReplyEmail({
      to: email.trim(),
      fullName: fullName.trim(),
      note: note.trim(),
    }).catch((err) => console.error('Auto-reply email error:', err.message));

    res.status(201).json({ id: gift._id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save gift', error: err.message });
  }
});

// Admin: Đăng nhập
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ message: 'ADMIN_PASSWORD not configured' });
  }
  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Wrong password' });
  }
  res.json({ ok: true });
});

// Admin: Lấy danh sách quà
app.get('/api/gifts', requireAdmin, async (req, res) => {
  try {
    const gifts = await Gift.find().sort({ createdAt: -1 }).lean();
    const formatted = gifts.map((item) => ({
      id: item._id.toString(),
      fullName: item.fullName,
      phone: item.phone,
      email: item.email,
      address: item.address,
      note: item.note,
      thanked: Boolean(item.thanked),
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch gifts' });
  }
});

// Admin: Xác nhận "Quà đã đến nơi" và gửi email về cho người gửi
app.patch('/api/gifts/:id/thanked', requireAdmin, async (req, res) => {
  try {
    const { thanked } = req.body;
    const gift = await Gift.findById(req.params.id);
    if (!gift) {
      return res.status(404).json({ message: 'Gift not found' });
    }

    const nextStatus = Boolean(thanked);
    const shouldSendArrivedMail = !gift.thanked && nextStatus;

    gift.thanked = nextStatus;
    await gift.save();

    if (shouldSendArrivedMail && gift.email) {
      sendGiftArrivedEmail({
        to: gift.email,
        fullName: gift.fullName,
        note: gift.note,
      }).catch((err) => console.error('Gift arrived email error:', err.message));
    }

    res.json({ id: gift._id.toString(), thanked: gift.thanked });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status' });
  }
});

// 5. Khởi chạy server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});