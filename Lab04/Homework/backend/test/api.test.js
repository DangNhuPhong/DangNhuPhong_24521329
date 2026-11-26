import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const base = process.env.API_BASE ?? "http://127.0.0.1:3002/api";
async function get(path) { const response = await fetch(base + path); return { status: response.status, body: await response.json() }; }
async function post(path, body) {
  const response = await fetch(base + path, { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
}

test("API persists a swipe and Undo and rejects a stale version", async () => {
  assert.equal((await get("/health")).status, 200);
  const profiles = (await get("/profiles")).body;
  assert.ok(profiles.length > 0);
  const deckId = randomUUID();
  const first = await get(`/swipe?deckId=${deckId}`);
  assert.equal(first.body.version, 0);
  const action = { profileId: profiles[0].id, type: "LIKE" };
  const saved = await post("/swipe", { deckId, expectedVersion: 0, history: [action] });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.version, 1);
  assert.deepEqual((await get(`/swipe?deckId=${deckId}`)).body.history, [action]);
  assert.equal((await post("/swipe", { deckId, expectedVersion: 0, history: [action] })).status, 409);
  const undo = await post("/swipe", { deckId, expectedVersion: 1, history: [] });
  assert.equal(undo.status, 200);
  assert.deepEqual((await get(`/swipe?deckId=${deckId}`)).body.history, []);
});
test("API isolates dossiers and rejects invalid appeals", async () => {
  const response = await get("/dossiers/himass");
  assert.equal(response.status, 200);
  assert.equal(response.body.dossier.playerID, "himass");
  assert.ok(Number.isFinite(Date.parse(response.body.serverNow)));
  assert.equal((await get("/dossiers/unknown")).status, 404);
  assert.equal((await post("/dossiers/himass/appeals", { reason: "short" })).status, 400);
});
