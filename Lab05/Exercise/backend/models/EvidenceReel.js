import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  player: { type: String, required: true },
  tag: { type: String, required: true },
  videoUrl: { type: String, required: true },
  fps: { type: Number, required: true, min: 1, default: 60 },
  verticalRecoilDeg: { type: Number, required: true },
  endorsements: { type: Number, default: 0, min: 0 },
}, { timestamps: true });
export const EvidenceReel = mongoose.model("EvidenceReel", schema);
