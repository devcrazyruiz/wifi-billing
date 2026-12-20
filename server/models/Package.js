import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 }, // KES
    durationMinutes: { type: Number, required: true, min: 1 },
    dataLimitMB: { type: Number, default: 0 }, // 0 = unlimited
    speedLimitKbps: { type: Number, default: 0 }, // 0 = no limit
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Package", packageSchema);
