import mongoose from "mongoose";
export const roomIds = ["evidence", "general"];

const schema = new mongoose.Schema({
  roomId: { type: String, enum: roomIds, required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  senderUid: { type: String, required: true },
  senderName: { type: String, required: true },
  role: { type: String, enum: ["member"], default: "member" },
}, { timestamps: true });
schema.index({ roomId: 1, createdAt: -1, _id: -1 });

export const Message = mongoose.model("Message", schema);
export function serializeMessage(doc) {
  const { roomId, text, senderName, role, createdAt } = doc;
  return { _id: String(doc._id), roomId, text, senderName, role, createdAt };
}
