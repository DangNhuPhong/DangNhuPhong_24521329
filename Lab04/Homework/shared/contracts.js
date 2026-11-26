const weights = { LIKE: 10, PASS: -5, SUPER: 20 };

export function scoreOf(history) {
  return history.reduce((total, action) => total + weights[action.type], 0);
}

export function validateSwipe(history, ids) {
  if (!Array.isArray(history) || history.length > ids.length ||
      history.some((action, index) => !action || action.profileId !== ids[index] ||
        !Object.hasOwn(weights, action.type))) {
    return { history: "History must follow deck order with valid actions." };
  }
  return {};
}

export function isTransition(before, after) {
  if (Math.abs(before.length - after.length) !== 1) return false;
  const shorter = before.length < after.length ? before : after;
  const longer = before.length < after.length ? after : before;
  return shorter.every((item, index) => item.profileId === longer[index].profileId &&
    item.type === longer[index].type);
}

export function validateAppeal(payload) {
  const reason = typeof payload?.reason === "string" ? payload.reason.trim() : "";
  const evidenceUrl = typeof payload?.evidenceUrl === "string" ? payload.evidenceUrl.trim() : "";
  const acknowledged = payload?.acknowledged === true;
  const errors = {};
  if (reason.length < 20 || reason.length > 2000) {
    errors.reason = "Explain your appeal in 20-2000 characters.";
  }
  if (typeof payload?.evidenceUrl !== "string") {
    errors.evidenceUrl = "Evidence URL must be a string.";
  } else if (evidenceUrl) {
    try {
      if (new URL(evidenceUrl).protocol !== "https:" || evidenceUrl.length > 500) {
        errors.evidenceUrl = "Use an HTTPS URL of at most 500 characters.";
      }
    } catch {
      errors.evidenceUrl = "Enter a valid HTTPS URL.";
    }
  }
  if (!acknowledged) errors.acknowledged = "Confirm that this is classroom demo data.";
  return { errors, value: { reason, evidenceUrl, acknowledged } };
}
