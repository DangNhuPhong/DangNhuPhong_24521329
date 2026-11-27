import "dotenv/config";
import mongoose from "mongoose";
import { EvidenceReel } from "./models/EvidenceReel.js";

await mongoose.connect(process.env.MONGODB_URI);
try {
  for (const n of [1, 2, 3]) {
    const videoUrl = `/videos/clip-${n}.mp4`;
    await EvidenceReel.updateOne({ videoUrl }, {
      $setOnInsert: {
        title: `Practice clip ${n}`, player: n === 2 ? "TanVuu" : "Himass",
        tag: n === 2 ? "handcam" : "telemetry",
        fps: 60, verticalRecoilDeg: 0, endorsements: 0,
      },
    }, { upsert: true });
  }
} finally {
  await mongoose.disconnect();
}
