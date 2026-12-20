import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true },
    amount: { type: Number, required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: true },
    macAddress: { type: String, default: "" },
    checkoutRequestId: { type: String, index: true },
    mpesaReceipt: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
    },
    resultDesc: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
