import test from "node:test";
import assert from "node:assert/strict";
import {
  validateSwipe, validateAppeal, isTransition, scoreOf,
} from "../../../shared/contracts.js";

const ids = ["p1", "p2"];
const one = [{ profileId: "p1", type: "LIKE" }];

test("swipe accepts a prefix and rejects fake or repeated cards", () => {
  assert.deepEqual(validateSwipe(one, ids), {});
  assert.ok(validateSwipe([{ profileId: "p2", type: "LIKE" }], ids).history);
  assert.ok(validateSwipe([...one, ...one], ids).history);
  assert.ok(validateSwipe([{ profileId: "p1", type: "FAKE" }], ids).history);
  assert.ok(validateSwipe(null, ids).history);
});
test("only one push or one LIFO pop is allowed", () => {
  const two = [...one, { profileId: "p2", type: "PASS" }];
  assert.equal(isTransition([], one), true);
  assert.equal(isTransition(two, one), true);
  assert.equal(isTransition(one, []), true);
  assert.equal(isTransition(two, []), false);
  assert.equal(isTransition(one, [{ profileId: "p1", type: "PASS" }]), false);
});
test("score is derived and Undo restores the prior score", () => {
  assert.equal(scoreOf([...one, { profileId: "p2", type: "PASS" }]), 5);
  assert.equal(scoreOf(one), 10);
  assert.equal(scoreOf([{ profileId: "p1", type: "SUPER" }]), 20);
  assert.equal(scoreOf([]), 0);
});
test("appeal normalizes valid input and ignores client metadata", () => {
  const result = validateAppeal({
    reason: "  Please review the supplied evidence carefully.  ",
    evidenceUrl: " https://example.com/evidence ",
    acknowledged: true, submittedAt: "fake",
  });
  assert.deepEqual(result.errors, {});
  assert.equal(result.value.reason, "Please review the supplied evidence carefully.");
  assert.equal(result.value.submittedAt, undefined);
});
test("appeal rejects short reason, unsafe URL and missing consent", () => {
  const { errors } = validateAppeal({
    reason: "short", evidenceUrl: "javascript:alert(1)", acknowledged: false,
  });
  assert.equal(Object.keys(errors).length, 3);
  assert.ok(validateAppeal(null).errors.reason);
  assert.deepEqual(validateAppeal({
    reason: "A valid explanation with enough detail.",
    evidenceUrl: "", acknowledged: true,
  }).errors, {});
});
