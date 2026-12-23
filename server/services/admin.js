import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";

// Creates the first admin from .env if none exists yet
export const seedAdmin = async () => {
  try {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !password) return;

    const exists = await Admin.findOne({ username });
    if (exists) return;

    const passwordHash = await bcrypt.hash(password, 10);
    await Admin.create({ username, passwordHash });
    console.log(`Admin "${username}" created`);
  } catch (err) {
    console.error("Admin seed error:", err.message);
  }
};
