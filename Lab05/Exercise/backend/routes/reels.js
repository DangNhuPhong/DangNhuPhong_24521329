import { Router } from "express";
import mongoose from "mongoose";
import { EvidenceReel } from "../models/EvidenceReel.js";
export const reels = Router();

reels.get("/", async (_req, res) => {
  res.json(await EvidenceReel.find().sort({ createdAt: 1, _id: 1 }).lean());
});

reels.patch("/:id/endorse", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ error: "Invalid reel ID" });
  }
  const row = await EvidenceReel.findByIdAndUpdate(req.params.id,
    { $inc: { endorsements: 1 } }, { new: true, runValidators: true });
  return row ? res.json(row) : res.status(404).json({ error: "Reel not found" });
});
