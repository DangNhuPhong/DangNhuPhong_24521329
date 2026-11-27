import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { reels } from "./routes/reels.js";
import { chat } from "./routes/chat.js";
import { startChatStream } from "./changeStream.js";

if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
await mongoose.connect(process.env.MONGODB_URI);
const app = express();
app.use(express.json({ limit: "16kb" }));
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/v2/reels", reels);
app.use("/api/v2/chat", chat);
app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  if (error.type === "entity.too.large") return res.status(413).json({ error: "Request too large" });
  console.error(error);
  return res.status(500).json({ error: "Internal server error" });
});
const closeStream = startChatStream();
const server = app.listen(3003, () => console.log("Lab 5 API on port 3003"));
async function shutdown() {
  server.close();
  try { await closeStream(); } finally { await mongoose.disconnect(); }
}
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    shutdown().catch((error) => { console.error(error); process.exitCode = 1; });
  });
}
