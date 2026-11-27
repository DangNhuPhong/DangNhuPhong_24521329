import { Router } from "express";
import { EvidenceReel } from "../models/EvidenceReel.js";
export const reels = Router();

reels.get("/", async (_req, res) => {
  res.json(await EvidenceReel.find().sort({ createdAt: 1, _id: 1 }).lean());
});
