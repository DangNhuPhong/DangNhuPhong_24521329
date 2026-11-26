import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { Deck, Profile, Dossier } from "./models.js";
import { seed } from "./seed.js";

if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI missing");
try {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([Deck.init(), Profile.init(), Dossier.init()]);
  await seed();
  const port = Number(process.env.PORT ?? 3002);
  createApp(process.env.CLIENT_ORIGIN).listen(port, () => {
    console.log(`Homework API ready at http://localhost:${port}`);
  });
} catch (error) {
  console.error("Startup failed:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
}
