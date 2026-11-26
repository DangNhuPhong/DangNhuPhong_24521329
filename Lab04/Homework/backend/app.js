import express from "express";
import cors from "cors";
import swipeRoutes from "./swipeRoutes.js";
import dossierRoutes from "./dossierRoutes.js";

export function createApp(origin = "http://localhost:5174") {
  const app = express();
  app.use(cors({ origin }));
  app.use(express.json({ limit: "32kb" }));
  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api", swipeRoutes);
  app.use("/api", dossierRoutes);

  app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((error, _req, res, _next) => {
    if (error.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
    if (error.type === "entity.too.large") return res.status(413).json({ error: "Body too large" });
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  });
  return app;
}
