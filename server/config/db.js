import mongoose from "mongoose";
import { seedAdmin } from "../services/admin.js";

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    await seedAdmin();
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    console.log("Retrying in 5s...");
    setTimeout(connectDB, 5000);
  }
};
