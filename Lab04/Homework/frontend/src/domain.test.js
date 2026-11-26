import test from "node:test";
import assert from "node:assert/strict";
import { selectGallery } from "./gallery/selectGallery.js";
import { remainingMs, computeMatrix } from "./tribunal/appealMath.js";

const photos = [
  { id: "a", category: "lab" }, { id: "b", category: "portrait" },
];

test("gallery selects category and rejects a hidden or unknown photo", () => {
  const result = selectGallery(photos, new URLSearchParams("category=lab&photoId=a"));
  assert.equal(result.visible.length, 1);
  assert.equal(result.selected.id, "a");
  assert.equal(selectGallery(photos, new URLSearchParams("category=lab&photoId=b")).invalidPhoto, true);
  assert.equal(selectGallery(photos, new URLSearchParams("photoId=missing")).invalidPhoto, true);
});
test("unknown category is reported explicitly", () => {
  assert.equal(selectGallery(photos, new URLSearchParams("category=fake")).invalidCategory, true);
});
test("SLA uses absolute time, catches up after a long gap and clamps at zero", () => {
  assert.equal(remainingMs(10000, 1000), 9000);
  assert.equal(remainingMs(10000, 9000), 1000);
  assert.equal(remainingMs(10000, 20000), 0);
  assert.equal(remainingMs(10000, 1000, 500), 8500);
});
test("matrix handles positive and zero reference values", () => {
  assert.deepEqual(computeMatrix(30, 10), { difference: 20, ratio: 3 });
  assert.equal(computeMatrix(30, 0).ratio, null);
});
