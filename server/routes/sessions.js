import { Router } from "express";
import Session from "../models/Session.js";
import { normalizeMac } from "../services/sessions.js";

const router = Router();

// Portal asks: does this device have time left?
router.get("/check", async (req, res) => {
  const mac = normalizeMac(req.query.mac);
  if (!mac) return res.status(400).json({ message: "mac is required" });

  const session = await Session.findOne({
    macAddress: mac,
    status: "active",
    expiresAt: { $gt: new Date() },
  }).sort({ expiresAt: -1 });

  if (!session) return res.json({ active: false });

  res.json({
    active: true,
    expiresAt: session.expiresAt,
    secondsLeft: Math.floor((session.expiresAt - Date.now()) / 1000),
  });
});

export default router;
