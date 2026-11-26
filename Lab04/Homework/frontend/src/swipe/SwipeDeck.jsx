import { useRef, useState } from "react";
import { useResource } from "../api/useResource.js";
import { useSwipeSession } from "./useSwipeSession.js";
import { scoreOf, validateSwipe } from "../../../shared/contracts.js";

function getDeckId() {
  const saved = localStorage.getItem("lab4-deck-id");
  if (saved) return saved;
  const id = crypto.randomUUID(); localStorage.setItem("lab4-deck-id", id); return id;
}
export default function SwipeDeck() {
  const start = useRef(null);
  const [deckId] = useState(getDeckId);
  const profiles = useResource("/api/profiles");
  const session = useSwipeSession(deckId);
  const history = session.data?.history ?? [];
  const cards = profiles.data ?? [];
  const current = cards[history.length];
  const invalid = Boolean(profiles.data && session.data &&
    Object.keys(validateSwipe(history, cards.map((card) => card.id))).length);
  const blocked = profiles.loading || session.loading || session.posting || invalid ||
    Boolean(profiles.error || session.error || session.postError);
  function swipe(type) {
    if (!blocked && current) void session.save([...history, { profileId: current.id, type }]);
  }
  function undo() { if (!blocked && history.length) void session.save(history.slice(0, -1)); }
  function handleKeyDown(event) {
    if (event.repeat || event.target !== event.currentTarget) return;
    const actions = { ArrowLeft: "PASS", ArrowRight: "LIKE", ArrowUp: "SUPER" };
    if (actions[event.key]) {
      event.preventDefault(); swipe(actions[event.key]);
    } else if (event.key === "Backspace") {
      event.preventDefault(); undo();
    }
  }
  function pointerDown(event) {
    if (blocked || !current || !event.isPrimary || event.button !== 0) return;
    start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerUp(event) {
    const origin = start.current; start.current = null;
    if (!origin || origin.id !== event.pointerId) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) swipe(dx > 0 ? "LIKE" : "PASS");
    else if (dy < -60 && Math.abs(dy) > Math.abs(dx)) swipe("SUPER");
  }
  return <section aria-labelledby="swipe-title">
    <h2 id="swipe-title">Hen Ho Nhung Khong Yeu</h2>
    <p>Classroom card game. Decisions are saved to MongoDB.</p>
    <p role="status">Score: {scoreOf(history)} · Reviewed: {history.length}/{cards.length}</p>
    {(profiles.loading || session.loading) && <p role="status">Loading deck…</p>}
    {(profiles.error || session.error || session.postError || invalid) &&
      <p role="alert">{profiles.error || session.error || session.postError || "Deck data no longer matches the profiles."}</p>}
    <button type="button" disabled={session.posting} onClick={() => { profiles.reload(); session.reload(); }}>Reload saved deck</button>
    <section className="card" aria-label="Swipe card" tabIndex={0} aria-busy={session.posting} onKeyDown={handleKeyDown}
      onPointerDown={pointerDown} onPointerUp={pointerUp}
      onPointerCancel={() => { start.current = null; }} onLostPointerCapture={() => { start.current = null; }}>
      {current ? <><h3>{current.name}</h3><p>{current.bio}</p></> :
        !blocked && <p>All cards reviewed. Undo is still available.</p>}
    </section>
    <section className="actions" aria-label="Card actions">
      <button type="button" disabled={blocked || !current} onClick={() => swipe("PASS")}>Pass −5</button>
      <button type="button" disabled={blocked || !current} onClick={() => swipe("LIKE")}>Like +10</button>
      <button type="button" disabled={blocked || !current} onClick={() => swipe("SUPER")}>Super +20</button>
      <button type="button" disabled={blocked || !history.length} onClick={undo}>Undo last swipe</button>
    </section>
    <p>Focus the card. Left: Pass · Right: Like · Up: Super · Backspace: Undo.</p>
  </section>;
}
