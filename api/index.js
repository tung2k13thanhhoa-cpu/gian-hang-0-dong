import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// 1. Kết nối MongoDB tối ưu cho Vercel Serverless
let dbPromise = null;
async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!dbPromise) {
    dbPromise = mongoose.connect(process.env.MONGO_URI).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  await dbPromise;
}

// 2. Schema & Model
const giftSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    address: { type: String, default: '', trim: true },
    note: { type: String, default: '', trim: true },
    thanked: { type: Boolean, default: false },
    arrivedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Gift = mongoose.models.Gift || mongoose.model('Gift', giftSchema);

// 3. Cấu hình gửi Gmail tự động
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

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
}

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
}

function getAdminPasswords() {
  return [
    ...(process.env.ADMIN_PASSWORD || '').split(','),
    process.env.ADMIN_PASSWORD_2 || '',
  ]
    .map((p) => p.trim())
    .filter(Boolean);
}

function requireAdmin(req, res, next) {
  const password = req.headers['x-admin-password'];
  const validPasswords = getAdminPasswords();
  if (!validPasswords.length || !validPasswords.includes(password)) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
}

// 4. API Routes
app.post('/api/gifts', async (req, res) => {
  try {
    await connectDB();
    const { fullName, phone, email, address = '', note = '' } = req.body;
    if (!fullName?.trim() || !phone?.trim() || !email?.trim()) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const gift = await Gift.create({ fullName, phone, email, address, note });

    try {
      await sendAutoReplyEmail({
        to: email.trim(),
        fullName: fullName.trim(),
        note: note.trim(),
      });
    } catch (mailErr) {
      console.error('Auto-reply email error:', mailErr.message);
    }

    res.status(201).json({ id: gift._id, createdAt: gift.createdAt });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save gift', error: err.message });
  }
});

// Tra cứu trạng thái gửi quà công khai bằng SĐT hoặc Email
app.get('/api/gifts/status', async (req, res) => {
  try {
    await connectDB();
    const rawQuery = String(req.query.q || '').trim();
    if (!rawQuery) {
      return res.status(400).json({ message: 'Missing search query' });
    }

    const normalizedPhone = rawQuery.replace(/\s+/g, '');
    const escapedEmail = rawQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const gifts = await Gift.find({
      $or: [
        { phone: normalizedPhone },
        { email: { $regex: `^${escapedEmail}$`, $options: 'i' } },
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = gifts.map((item) => ({
      id: item._id.toString(),
      fullName: item.fullName,
      note: item.note,
      thanked: Boolean(item.thanked),
      createdAt: item.createdAt,
      arrivedAt: item.arrivedAt || (item.thanked ? item.updatedAt : null),
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: 'Failed to check gift status' });
  }
});

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  const validPasswords = getAdminPasswords();
  if (!validPasswords.length) {
    return res.status(500).json({ message: 'ADMIN_PASSWORD not configured' });
  }
  if (!validPasswords.includes(password)) {
    return res.status(401).json({ message: 'Wrong password' });
  }
  res.json({ ok: true });
});

app.get('/api/gifts', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const gifts = await Gift.find().sort({ createdAt: -1 }).lean();
    const formatted = gifts.map((item) => ({
      id: item._id.toString(),
      fullName: item.fullName,
      phone: item.phone,
      email: item.email,
      address: item.address,
      note: item.note,
      thanked: Boolean(item.thanked),
      createdAt: item.createdAt,
      arrivedAt: item.arrivedAt || (item.thanked ? item.updatedAt : null),
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch gifts' });
  }
});

app.patch('/api/gifts/:id/thanked', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const { thanked } = req.body;
    const gift = await Gift.findById(req.params.id);
    if (!gift) {
      return res.status(404).json({ message: 'Gift not found' });
    }

    const nextStatus = Boolean(thanked);
    const shouldSendArrivedMail = !gift.thanked && nextStatus;

    gift.thanked = nextStatus;
    gift.arrivedAt = nextStatus ? gift.arrivedAt || new Date() : null;
    await gift.save();

    if (shouldSendArrivedMail && gift.email) {
      try {
        await sendGiftArrivedEmail({
          to: gift.email,
          fullName: gift.fullName,
          note: gift.note,
        });
      } catch (mailErr) {
        console.error('Gift arrived email error:', mailErr.message);
      }
    }

    res.json({
      id: gift._id.toString(),
      thanked: gift.thanked,
      arrivedAt: gift.arrivedAt,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status' });
  }
});

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;