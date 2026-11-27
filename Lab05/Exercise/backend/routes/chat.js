import { Router } from "express";
import { Message, roomIds, serializeMessage } from "../models/Message.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";

export const chat = Router();
const route = "/rooms/:roomId/messages";
chat.get(route, async (req, res) => {
  const { roomId } = req.params;
  if (!roomIds.includes(roomId)) return res.status(404).json({ error: "Unknown room" });
  const rows = await Message.find({ roomId }).sort({ createdAt: -1, _id: -1 }).limit(100).lean();
  return res.json(rows.reverse().map(serializeMessage));
});
chat.post(route, verifyFirebaseToken, async (req, res) => {
  const { roomId } = req.params;
  if (!roomIds.includes(roomId)) return res.status(404).json({ error: "Unknown room" });
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text || text.length > 500) return res.status(400).json({ error: "Invalid message" });
  const saved = await Message.create({
    roomId, text, senderUid: req.user.uid, senderName: req.user.name || "Member",
  });
  return res.status(201).json(serializeMessage(saved));
});
