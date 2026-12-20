import "dotenv/config";
import mongoose from "mongoose";
import Package from "./models/Package.js";
import Transaction from "./models/Transaction.js";

const MAC = "AA:BB:CC:DD:EE:FF";
const base = "http://localhost:5000/api";

await mongoose.connect(process.env.MONGO_URI);
const pkg = await Package.findOne({ isActive: true });

const tx = await Transaction.create({
  phone: "254712345678",
  amount: pkg.price,
  package: pkg._id,
  macAddress: MAC,
  checkoutRequestId: "SIM" + Date.now(),
});

const res = await fetch(`${base}/payments/callback`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    Body: {
      stkCallback: {
        CheckoutRequestID: tx.checkoutRequestId,
        ResultCode: 0,
        ResultDesc: "Processed successfully",
        CallbackMetadata: {
          Item: [{ Name: "MpesaReceiptNumber", Value: "TEST" + Date.now() }],
        },
      },
    },
  }),
});
console.log("Callback response:", res.status);

await new Promise((r) => setTimeout(r, 2000));
const after = await Transaction.findById(tx._id);
console.log("Transaction:", after.status, after.mpesaReceipt);

const check = await (await fetch(`${base}/sessions/check?mac=${MAC}`)).json();
console.log("Session check:", check);
process.exit();
