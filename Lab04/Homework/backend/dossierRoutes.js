import { Router } from "express";
import { Dossier, Appeal } from "./models.js";
import { validateAppeal } from "../shared/contracts.js";
const router = Router();

router.get("/dossiers/:playerID", async (req, res) => {
  const dossier = await Dossier.findOne({ playerID: req.params.playerID }).lean();
  if (!dossier) return res.status(404).json({ error: "Dossier not found" });
  res.json({ dossier, serverNow: new Date().toISOString() });
});
router.post("/dossiers/:playerID/appeals", async (req, res) => {
  const { errors, value } = validateAppeal(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: "Invalid appeal", fields: errors });
  const dossier = await Dossier.findOne({ playerID: req.params.playerID }).lean();
  if (!dossier) return res.status(404).json({ error: "Dossier not found" });
  const submittedAt = new Date();
  if (submittedAt.getTime() >= new Date(dossier.deadlineAt).getTime()) {
    return res.status(409).json({ error: "Appeal deadline has elapsed" });
  }
  const appeal = await Appeal.create({ ...value, playerID: dossier.playerID, submittedAt });
  res.status(201).json({ appealId: appeal.id, submittedAt: appeal.submittedAt });
});
export default router;
