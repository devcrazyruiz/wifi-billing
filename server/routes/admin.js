import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Transaction from "../models/Transaction.js";
import Session from "../models/Session.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.post("/login", async (req, res) => {
  const { username, password } = req.body || {};
  const admin = await Admin.findOne({ username: String(username || "") });
  const ok = admin && (await bcrypt.compare(String(password || ""), admin.passwordHash));
  if (!ok) return res.status(401).json({ message: "Wrong username or password" });

  const token = jwt.sign(
    { id: admin._id, username: admin.username },
    process.env.JWT_SECRET,
    { expiresIn: "12h" }
  );
  res.json({ token, username: admin.username });
});

// Everything below needs a valid token
router.use(requireAdmin);

router.get("/stats", async (req, res) => {
  // Start of today in Nairobi time (UTC+3)
  const eat = new Date(Date.now() + 3 * 3600 * 1000);
  eat.setUTCHours(0, 0, 0, 0);
  const startOfToday = new Date(eat.getTime() - 3 * 3600 * 1000);

  const sum = async (match) => {
    const r = await Transaction.aggregate([
      { $match: { status: "success", ...match } },
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]);
    return { total: r[0]?.total || 0, count: r[0]?.count || 0 };
  };

  const [today, all, activeSessions, pending] = await Promise.all([
    sum({ createdAt: { $gte: startOfToday } }),
    sum({}),
    Session.countDocuments({ status: "active", expiresAt: { $gt: new Date() } }),
    Transaction.countDocuments({ status: "pending" }),
  ]);

  res.json({
    revenueToday: today.total,
    paymentsToday: today.count,
    revenueTotal: all.total,
    paymentsTotal: all.count,
    activeSessions,
    pendingPayments: pending,
  });
});

router.get("/transactions", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const rows = await Transaction.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("package", "name");
  res.json(rows);
});

router.get("/sessions", async (req, res) => {
  const rows = await Session.find({ status: "active", expiresAt: { $gt: new Date() } })
    .sort({ expiresAt: 1 })
    .populate("package", "name");
  res.json(rows);
});

export default router;
