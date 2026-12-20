import { Router } from "express";
import Package from "../models/Package.js";

const router = Router();

// Public: active packages for the captive portal
router.get("/", async (req, res) => {
  const filter = req.query.all === "true" ? {} : { isActive: true };
  const packages = await Package.find(filter).sort({ price: 1 });
  res.json(packages);
});

router.get("/:id", async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) return res.status(404).json({ message: "Package not found" });
  res.json(pkg);
});

// Admin routes (JWT protection comes with the admin step)
router.post("/", async (req, res) => {
  const pkg = await Package.create(req.body);
  res.status(201).json(pkg);
});

router.put("/:id", async (req, res) => {
  const pkg = await Package.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!pkg) return res.status(404).json({ message: "Package not found" });
  res.json(pkg);
});

router.delete("/:id", async (req, res) => {
  const pkg = await Package.findByIdAndDelete(req.params.id);
  if (!pkg) return res.status(404).json({ message: "Package not found" });
  res.json({ message: "Package deleted" });
});

export default router;
