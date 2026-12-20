import { Router } from "express";
import Package from "../models/Package.js";
import Transaction from "../models/Transaction.js";
import { formatPhone, stkPush } from "../services/mpesa.js";

const router = Router();

// 1. Portal calls this when the user taps "Pay"
router.post("/initiate", async (req, res) => {
  const { phone, packageId, macAddress } = req.body;

  const formatted = formatPhone(phone);
  if (!formatted) {
    return res.status(400).json({ message: "Invalid phone number" });
  }

  const pkg = await Package.findOne({ _id: packageId, isActive: true });
  if (!pkg) return res.status(404).json({ message: "Package not found" });

  try {
    const data = await stkPush({
      phone: formatted,
      amount: pkg.price,
      reference: "WIFI",
      description: pkg.name,
    });

    const tx = await Transaction.create({
      phone: formatted,
      amount: pkg.price,
      package: pkg._id,
      macAddress: macAddress || "",
      checkoutRequestId: data.CheckoutRequestID,
    });

    res.status(201).json({
      message: "Check your phone and enter your M-Pesa PIN",
      transactionId: tx._id,
    });
  } catch (err) {
    console.error("STK push error:", err.message);
    res.status(502).json({ message: "Could not start payment. Try again." });
  }
});

// 2. Safaricom calls this with the result
router.post("/callback", async (req, res) => {
  res.json({ ResultCode: 0, ResultDesc: "Accepted" });

  try {
    const cb = req.body?.Body?.stkCallback;
    if (!cb) return;

    const tx = await Transaction.findOne({
      checkoutRequestId: cb.CheckoutRequestID,
    });
    if (!tx || tx.status !== "pending") return;

    tx.resultDesc = cb.ResultDesc;

    if (cb.ResultCode === 0) {
      const items = cb.CallbackMetadata?.Item || [];
      const get = (name) => items.find((i) => i.Name === name)?.Value;
      tx.status = "success";
      tx.mpesaReceipt = get("MpesaReceiptNumber") || "";
      // Session activation is added in the next step
    } else {
      tx.status = "failed";
    }

    await tx.save();
    console.log(`Transaction ${tx._id} -> ${tx.status}`);
  } catch (err) {
    console.error("Callback error:", err.message);
  }
});

// 3. Portal polls this while waiting for the payment
router.get("/status/:id", async (req, res) => {
  const tx = await Transaction.findById(req.params.id).select(
    "status resultDesc mpesaReceipt"
  );
  if (!tx) return res.status(404).json({ message: "Transaction not found" });
  res.json(tx);
});

export default router;
