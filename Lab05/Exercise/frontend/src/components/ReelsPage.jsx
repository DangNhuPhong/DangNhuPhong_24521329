import { useEffect, useRef, useState } from "react";
import { request } from "../lib/api.js";
import Reels from "./Reels.jsx";

export default function ReelsPage() {
  const session = useRef(null);
  const [clips, setClips] = useState([]);
  const [pending, setPending] = useState(new Set());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const active = { controller: new AbortController(), busy: new Set() };
    session.current = active;
    const { signal } = active.controller;
    request("/api/v2/reels", { signal })
      .then((data) => { if (!signal.aborted) setClips(data); })
      .catch((e) => { if (!signal.aborted) setError(e.message); })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    return () => active.controller.abort();
  }, []);

  async function endorse(id) {
    const active = session.current;
    if (!active || active.busy.has(id)) return;
    const { signal } = active.controller;
    if (signal.aborted) return;
    active.busy.add(id);
    setPending(new Set(active.busy));
    setError("");
    try {
      const row = await request(`/api/v2/reels/${encodeURIComponent(id)}/endorse`, {
        method: "PATCH", signal,
      });
      if (!signal.aborted) setClips((rows) => rows.map((item) => item._id === id ? row : item));
    } catch (e) {
      if (!signal.aborted) setError(e.message);
    } finally {
      active.busy.delete(id);
      if (!signal.aborted) setPending(new Set(active.busy));
    }
  }

  return <>
    {error && <p role="alert">{error}</p>}
    {loading && <p role="status">Loading reels…</p>}
    {!loading && !error && !clips.length && <p>No reels found.</p>}
    {!!clips.length && <Reels clips={clips} onEndorse={endorse} pending={pending} />}
  </>;
}
