import { Router } from "express";
import { Profile, Deck } from "./models.js";
import { validateSwipe, isTransition } from "../shared/contracts.js";
const router = Router();
const validId = (value) => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const serialize = (deck) => ({ deckId: deck.deckId, version: deck.version,
  history: deck.history.map(({ profileId, type }) => ({ profileId, type })) });

router.get("/profiles", async (_req, res) => {
  const profiles = await Profile.find().sort({ order: 1 }).lean();
  res.json(profiles.map(({ id, name, bio }) => ({ id, name, bio })));
});
router.get("/swipe", async (req, res) => {
  const deckId = req.query.deckId;
  if (!validId(deckId)) return res.status(400).json({ error: "Invalid deckId" });
  let deck;
  try {
    deck = await Deck.findOneAndUpdate({ deckId },
      { $setOnInsert: { deckId, version: 0, history: [] } },
      { new: true, upsert: true, runValidators: true }).lean();
  } catch (error) {
    if (error.code !== 11000) throw error;
    deck = await Deck.findOne({ deckId }).lean();
  }
  res.json(serialize(deck));
});
router.post("/swipe", async (req, res) => {
  const { deckId, expectedVersion, history } = req.body ?? {};
  if (!validId(deckId) || !Number.isSafeInteger(expectedVersion) || expectedVersion < 0) {
    return res.status(400).json({ error: "Invalid deck or version" });
  }
  const profiles = await Profile.find().sort({ order: 1 }).lean();
  const errors = validateSwipe(history, profiles.map((profile) => profile.id));
  if (Object.keys(errors).length) return res.status(400).json({ error: "Invalid history", fields: errors });
  const previous = await Deck.findOne({ deckId }).lean();
  if (!previous || previous.version !== expectedVersion || !isTransition(previous.history, history)) {
    return res.status(409).json({ error: "Deck changed. Reload before retrying." });
  }
  const clean = history.map(({ profileId, type }) => ({ profileId, type }));
  const saved = await Deck.findOneAndUpdate({ deckId, version: expectedVersion },
    { $set: { history: clean }, $inc: { version: 1 } }, { new: true, runValidators: true }).lean();
  if (!saved) return res.status(409).json({ error: "Deck changed. Reload before retrying." });
  res.json(serialize(saved));
});
export default router;
