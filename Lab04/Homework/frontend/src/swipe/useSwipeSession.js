import { useEffect, useRef, useState } from "react";
import { request } from "../api/request.js";
import { useResource } from "../api/useResource.js";

export function useSwipeSession(deckId) {
  const resource = useResource(`/api/swipe?deckId=${encodeURIComponent(deckId)}`);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState("");
  const session = useRef(null);
  useEffect(() => {
    const active = { controller: new AbortController(), busy: false };
    session.current = active;
    return () => active.controller.abort();
  }, [deckId]);
  async function save(history) {
    const active = session.current;
    if (!active || active.busy || active.controller.signal.aborted ||
        resource.loading || !resource.data || resource.error || postError) return;
    active.busy = true; setPosting(true); setPostError("");
    try {
      const result = await request("/api/swipe", {
        method: "POST", signal: active.controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deckId, expectedVersion: resource.data.version, history }),
      });
      if (!active.controller.signal.aborted) resource.replace(result.data);
    } catch (error) {
      if (!active.controller.signal.aborted) setPostError(error.message);
    } finally {
      active.busy = false;
      if (!active.controller.signal.aborted) setPosting(false);
    }
  }
  function reload() { setPostError(""); resource.reload(); }
  return { ...resource, posting, postError, save, reload };
}
