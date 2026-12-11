import mongoose from 'mongoose'
import { roomIds } from '../rooms.js'

const schema = new mongoose.Schema({
  roomId: { type: String, enum: roomIds, required: true },
  text: { type: String, trim: true, minlength: 1, maxlength: 500, required: true },
  senderUid: { type: String, required: true },
  senderName: { type: String, required: true },
}, { timestamps: true })
schema.index({ roomId: 1, createdAt: -1, _id: -1 })
export const Message = mongoose.model('Message', schema, 'lab5_homework_messages')

export function serializeMessage({ _id, roomId, text, senderUid, senderName, createdAt }) {
  return { _id: _id.toString(), roomId, text, senderUid, senderName, createdAt }
}
