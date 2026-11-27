import test from "node:test";
import assert from "node:assert/strict";
import { initialState, appReducer } from "./appReducer.js";

test("toggle is pure", () => {
  const input = Object.freeze({ ...initialState });
  const next = appReducer(input, { type: "TOGGLE_THEME" });
  assert.equal(input.theme, "dark");
  assert.equal(next.theme, "light");
  assert.equal(appReducer(next, { type: "TOGGLE_THEME" }).theme, "dark");
});

test("changing filters resets pagination", () => {
  const next = appReducer({ ...initialState, currentPage: 3 }, {
    type: "SET_FILTER", tag: "handcam",
  });
  assert.equal(next.filterTag, "handcam");
  assert.equal(next.currentPage, 1);
});
