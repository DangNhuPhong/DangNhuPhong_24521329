import { useEffect, useState } from "react";
import { remainingMs } from "./appealMath.js";

export function useAppealSlaTimer(deadlineAt, offsetMs, resync) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const visible = () => {
      if (document.visibilityState === "visible") { tick(); resync(); }
    };
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [resync]);
  const ms = remainingMs(Date.parse(deadlineAt), now, offsetMs);
  const seconds = Math.ceil(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  const rest = seconds % 60;
  return { expired: ms <= 0, label: [hours, minutes, rest].map((v) => String(v).padStart(2, "0")).join(":") };
}
