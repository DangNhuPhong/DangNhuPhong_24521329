import mongoose from "mongoose";
const { Schema, model } = mongoose;

export const Profile = model("Profile", new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true }, bio: String, order: Number,
}));
const actionSchema = new Schema({
  profileId: { type: String, required: true },
  type: { type: String, enum: ["LIKE", "PASS", "SUPER"], required: true },
}, { _id: false });
export const Deck = model("Deck", new Schema({
  deckId: { type: String, required: true, unique: true },
  version: { type: Number, default: 0 },
  history: { type: [actionSchema], default: [] },
}, { timestamps: true }));
export const Dossier = model("Dossier", new Schema({
  playerID: { type: String, required: true, unique: true },
  name: String, summary: String, penaltyDays: Number,
  referenceDays: Number, deadlineAt: { type: Date, required: true },
}));
export const Appeal = model("Appeal", new Schema({
  playerID: { type: String, required: true },
  reason: { type: String, required: true, minlength: 20, maxlength: 2000 },
  evidenceUrl: { type: String, maxlength: 500 },
  acknowledged: { type: Boolean, required: true },
  submittedAt: { type: Date, required: true },
}));
