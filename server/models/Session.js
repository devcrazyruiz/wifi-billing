import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true },
    macAddress: { type: String, required: true, index: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: true },
    transaction: { type: mongoose.Schema.Types.ObjectId, ref: "Transaction" },
    startsAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    status: { type: String, enum: ["active", "expired"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("Session", sessionSchema);
