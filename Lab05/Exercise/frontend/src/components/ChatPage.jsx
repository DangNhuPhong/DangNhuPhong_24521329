import { useEffect, useReducer, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase.js";
import { request } from "../lib/api.js";
import { useRealtimeRoom } from "../hooks/useRealtimeRoom.js";
import { useSupportMessageMcp } from "../hooks/useSupportMessageMcp.js";

function mergeMessages(state, action) {
  const messages = new Map(state.map((row) => [row._id, row]));
  for (const row of action.messages) messages.set(row._id, row);
  return [...messages.values()].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id)).slice(-100);
}

function ChatRoom({ roomId, user }) {
  useSupportMessageMcp(roomId);
  const [rows, dispatch] = useReducer(mergeMessages, []);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const path = `/api/v2/chat/rooms/${roomId}/messages`;
  useRealtimeRoom(roomId, dispatch);

  useEffect(() => {
    const controller = new AbortController();
    request(path, { signal: controller.signal })
      .then((messages) => {
        if (!controller.signal.aborted) dispatch({ type: "merge", messages });
      })
      .catch((e) => { if (!controller.signal.aborted) setError(e.message); });
    return () => controller.abort();
  }, [path]);

  async function submit(event) {
    event.preventDefault();
    if (!user || busy || !draft.trim()) return;
    setBusy(true);
    setError("");
    try {
      const token = await user.getIdToken();
      const saved = await request(path, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ text: draft.trim() }),
      });
      dispatch({ type: "merge", messages: [saved] });
      setDraft("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return <section aria-label={`${roomId} messages`}>
    <ol role="log" aria-live="polite">{rows.map((row) =>
      <li key={row._id}><strong>{row.senderName}</strong> {row.text}</li>)}</ol>
    {error && <p role="alert">{error}</p>}
    <form onSubmit={submit}>
      <label htmlFor="message">Message</label>
      <input id="message" maxLength={500} value={draft} disabled={!user || busy}
        onChange={(e) => setDraft(e.target.value)} />
      <button disabled={!user || busy || !draft.trim()}>Send</button>
    </form>
  </section>;
}

export default function ChatPage() {
  const [user, setUser] = useState(null);
  const [roomId, setRoomId] = useState("evidence");
  const [error, setError] = useState("");

  useEffect(() => {
    if (auth) return onAuthStateChanged(auth, setUser);
  }, []);

  async function toggleAuth() {
    setError("");
    try {
      if (user) await signOut(auth);
      else await signInWithPopup(auth, googleProvider);
    } catch (e) {
      setError(e.message);
    }
  }

  return <section>
    <h2>Realtime chat</h2>
    {!auth && <p>Configure Firebase in frontend/.env to sign in.</p>}
    <button disabled={!auth} onClick={toggleAuth}>{user ? "Sign out" : "Sign in with Google"}</button>
    {error && <p role="alert">{error}</p>}
    <label htmlFor="room">Room</label>
    <select id="room" value={roomId} onChange={(e) => setRoomId(e.target.value)}>
      <option value="evidence">Evidence</option><option value="general">General</option>
    </select>
    <ChatRoom key={roomId} roomId={roomId} user={user} />
  </section>;
}
