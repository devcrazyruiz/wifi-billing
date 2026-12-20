import Session from "../models/Session.js";
import Package from "../models/Package.js";
import { authorizeDevice, revokeDevice } from "./gateway.js";

export const normalizeMac = (mac) =>
  String(mac || "").trim().toUpperCase().replace(/-/g, ":");

// Called when a payment succeeds. Safe to call twice for the same transaction.
export const activateSession = async (tx) => {
  const mac = normalizeMac(tx.macAddress);
  if (!mac) {
    console.log(`Transaction ${tx._id}: no MAC address, cannot activate`);
    return null;
  }

  const existingForTx = await Session.findOne({ transaction: tx._id });
  if (existingForTx) return existingForTx;

  const pkg = await Package.findById(tx.package);
  if (!pkg) return null;

  // If the device already has time left, add to it
  const active = await Session.findOne({
    macAddress: mac,
    status: "active",
    expiresAt: { $gt: new Date() },
  }).sort({ expiresAt: -1 });

  const startFrom = active ? active.expiresAt : new Date();
  const expiresAt = new Date(startFrom.getTime() + pkg.durationMinutes * 60000);

  const session = await Session.create({
    phone: tx.phone,
    macAddress: mac,
    package: pkg._id,
    transaction: tx._id,
    expiresAt,
  });

  const minutesLeft = Math.ceil((expiresAt - Date.now()) / 60000);
  await authorizeDevice(mac, minutesLeft);
  return session;
};

// Runs on a timer: cut off devices whose time is up
export const expireSessions = async () => {
  try {
    const due = await Session.find({
      status: "active",
      expiresAt: { $lte: new Date() },
    });

    for (const s of due) {
      const stillActive = await Session.findOne({
        macAddress: s.macAddress,
        status: "active",
        expiresAt: { $gt: new Date() },
      });
      if (!stillActive) await revokeDevice(s.macAddress);
      s.status = "expired";
      await s.save();
    }
  } catch (err) {
    console.error("Expire job error:", err.message);
  }
};
