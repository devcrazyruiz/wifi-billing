import { Router } from "express";
import Transaction from "../models/Transaction.js";
import { activateSession } from "../services/sessions.js";

const router = Router();

// Development only: pretends the M-Pesa payment succeeded
router.post("/simulate/:id", async (req, res) => {
  const tx = await Transaction.findById(req.params.id);
  if (!tx) return res.status(404).json({ message: "Transaction not found" });

  if (tx.status === "pending") {
    tx.status = "success";
    tx.mpesaReceipt = "SIM" + Date.now();
    tx.resultDesc = "Simulated";
    await tx.save();
    await activateSession(tx);
  }
  res.json({ status: tx.status });
});

export default router;
