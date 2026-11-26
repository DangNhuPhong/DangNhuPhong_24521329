export function remainingMs(deadlineMs, nowMs, offsetMs = 0) {
  return Math.max(0, deadlineMs - (nowMs + offsetMs));
}

export function computeMatrix(penaltyDays, referenceDays) {
  return {
    difference: penaltyDays - referenceDays,
    ratio: referenceDays > 0 ? penaltyDays / referenceDays : null,
  };
}
