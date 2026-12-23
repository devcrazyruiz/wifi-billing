import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "./models/Admin.js";

const username = process.env.ADMIN_USERNAME;
const password = process.env.ADMIN_PASSWORD;

if (!username || !password) {
  console.log("ADMIN_USERNAME or ADMIN_PASSWORD is missing in .env");
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 20000 });
const passwordHash = await bcrypt.hash(password, 10);
await Admin.findOneAndUpdate(
  { username },
  { username, passwordHash },
  { upsert: true }
);
console.log(`Admin "${username}" is ready (password length ${password.length})`);
process.exit();
