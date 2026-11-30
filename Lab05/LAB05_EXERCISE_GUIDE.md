# Lab 5 Exercise — Hướng dẫn thực hành


**58 commits**. Create Lab05/Exercise before step 01. All npm commands run in the directory for the affected package unless the step shows an explicit cd. Start commands containing cd Lab05/Exercise from the repository root. Use VS Code for edits and GitHub Desktop for each commit. Stage only files for that step. Include package-lock.json with dependency changes. Verify the real services before marking a check as passed.


## 1. Khởi tạo

### 01. ignore dependencies and local secrets

.gitignore

```gitignore
**/node_modules/
**/dist/
**/.env
**/.env.*
!**/.env.example
*service-account*.json
```

**Kiểm tra:** Check ignore rules

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): ignore dependencies and local secrets
```

### 02. scaffold React frontend

npm create vite and npm install in frontend

```powershell
cd Lab05/Exercise
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm run dev
```

**Kiểm tra:** Open Vite

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): scaffold React frontend
```

### 03. add frontend test script

npm pkg set scripts.test=node --test

```powershell
npm pkg set "scripts.test=node --test"
```

**Kiểm tra:** Run npm test

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): add frontend test script
```

### 04. initialize backend package

npm init -y and set type=module

```powershell
cd Lab05/Exercise
mkdir backend
cd backend
npm init -y
npm pkg set type=module
```

**Kiểm tra:** Inspect package.json

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): initialize backend package
```

### 05. install backend dependencies

express@5 mongoose@8 dotenv

```powershell
npm install express@5 mongoose@8 dotenv
```

**Kiểm tra:** Run npm ls

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): install backend dependencies
```

### 06. add backend dev script

Set scripts.dev to node --watch server.js

```powershell
npm pkg set "scripts.dev=node --watch server.js"
```

**Kiểm tra:** Inspect scripts.dev

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): add backend dev script
```

## 2. Exercise 0.1 — Reducer và Split Context

### 07. implement pure app reducer

appReducer.js

`frontend/src/context/appReducer.js`

```js
export const initialState = {
  theme: "dark", activeTab: "evidence", filterTag: "", currentPage: 1, pageSize: 6,
};

export function appReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
    case "SET_TAB":
      return { ...state, activeTab: action.tab };
    case "SET_FILTER":
      return { ...state, filterTag: action.tag, currentPage: 1 };
    case "SET_PAGE":
      return { ...state, currentPage: Math.max(1, action.page) };
    default:
      return state;
  }
}
```

**Kiểm tra:** Check JS syntax

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): implement pure app reducer
```

### 08. test reducer purity and filter reset

appReducer.test.js

`frontend/src/context/appReducer.test.js`

```js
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
```

**Kiểm tra:** Run npm test

**Commit riêng trong GitHub Desktop:**

```text
test(lab5): test reducer purity and filter reset
```

### 09. define split app contexts

appContexts.js

`frontend/src/context/appContexts.js`

```js
import { createContext, useContext } from "react";
export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);
export const useAppState = () => useContext(AppStateContext);
export const useAppDispatch = () => useContext(AppDispatchContext);
```

**Kiểm tra:** Check separate state and dispatch contexts

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): define split app contexts
```

### 10. implement app provider

AppProvider.jsx

`frontend/src/context/AppProvider.jsx`

```jsx
import { useEffect, useReducer } from "react";
import { AppStateContext, AppDispatchContext } from "./appContexts.js";
import { appReducer, initialState } from "./appReducer.js";

export default function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}
```

**Kiểm tra:** Check theme effect dependency

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): implement app provider
```

### 11. mount app provider

main.jsx

main.jsx: import AppProvider from "./context/AppProvider.jsx". Replace App inside StrictMode:

```jsx
<AppProvider><App /></AppProvider>
```

**Kiểm tra:** Inspect data-theme on html

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): mount app provider
```

### 12. isolate theme toggle from page state

ThemeToggle.jsx

`frontend/src/components/ThemeToggle.jsx`

```jsx
import { memo } from "react";
import { useAppDispatch } from "../context/appContexts.js";

export default memo(function ThemeToggle() {
  const dispatch = useAppDispatch();
  return <button type="button" onClick={() => dispatch({ type: "TOGGLE_THEME" })}>
    Toggle theme
  </button>;
});
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): isolate theme toggle from page state
```

## 3. Exercise 0.2 — Phân trang và responsive

### 13. add evidence fixtures

demoClips.js

`frontend/src/data/demoClips.js`

```js
export const demoClips = Array.from({ length: 13 }, (_, index) => ({
  _id: `demo-${index + 1}`,
  title: `Practice clip ${index + 1}`,
  player: index % 2 ? "TanVuu" : "Himass",
  tag: index % 2 ? "handcam" : "telemetry",
  fps: 60,
  videoUrl: `/videos/clip-${index % 3 + 1}.mp4`,
}));
```

**Kiểm tra:** Check 13 unique IDs

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): add evidence fixtures
```

### 14. derive filtered evidence pagination

EvidenceGrid.jsx

`frontend/src/components/EvidenceGrid.jsx`

```jsx
import { useAppDispatch, useAppState } from "../context/appContexts.js";
import { demoClips } from "../data/demoClips.js";

export default function EvidenceGrid() {
  const { currentPage, pageSize, filterTag } = useAppState();
  const dispatch = useAppDispatch();
  const filtered = demoClips.filter((clip) => !filterTag || clip.tag === filterTag);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return <section className="evidence-container">
    <h2>Evidence dashboard</h2>
    <label htmlFor="tag">Filter by tag</label>
    <select id="tag" value={filterTag} onChange={(e) =>
      dispatch({ type: "SET_FILTER", tag: e.target.value })}>
      <option value="">All clips</option>
      <option value="handcam">Handcam</option>
      <option value="telemetry">Telemetry</option>
    </select>
    {!items.length && <p>No clips found.</p>}
    <ul className="evidence-grid">
      {items.map((clip) => <li key={clip._id}><article>
        <h3>{clip.title}</h3><p>{clip.player} · {clip.tag}</p>
      </article></li>)}
    </ul>
    <nav aria-label="Evidence pages">
      <button disabled={page === 1} onClick={() =>
        dispatch({ type: "SET_PAGE", page: page - 1 })}>Previous</button>
      <span role="status">Page {page} of {totalPages}</span>
      <button disabled={page === totalPages} onClick={() =>
        dispatch({ type: "SET_PAGE", page: page + 1 })}>Next</button>
    </nav>
  </section>;
}
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): derive filtered evidence pagination
```

### 15. mount evidence dashboard

App.jsx

`frontend/src/App.jsx`

```jsx
import EvidenceGrid from "./components/EvidenceGrid.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";
import { useAppDispatch, useAppState } from "./context/appContexts.js";

export default function App() {
  const { activeTab } = useAppState();
  const dispatch = useAppDispatch();
  return <>
    <header>
      <h1>Lab 5 Evidence Workspace</h1>
      <ThemeToggle />
      <nav aria-label="Workspace views">
        {["evidence", "reels", "chat"].map((tab) => (
          <button key={tab} aria-pressed={activeTab === tab}
            onClick={() => dispatch({ type: "SET_TAB", tab })}>{tab}</button>
        ))}
      </nav>
    </header>
    <main>{activeTab === "evidence" && <EvidenceGrid />}</main>
  </>;
}
```

**Kiểm tra:** Verify pages 6/6/1 and filter reset

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): mount evidence dashboard
```

### 16. style responsive dashboard

index.css

`frontend/src/index.css`

```css
:root { font-family: system-ui, sans-serif; color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100dvh; background: Canvas; color: CanvasText; }
header, main { max-width: 76rem; margin-inline: auto; padding: 1rem; }
button, select, input { min-height: 44px; font: inherit; }
button { min-width: 44px; padding-inline: .75rem; }
nav { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
:focus-visible { outline: 3px solid Highlight; outline-offset: 3px; }
.evidence-container { container-type: inline-size; }
.evidence-grid { display: grid; gap: 1rem; list-style: none; padding: 0; }
.evidence-grid article { border: 1px solid GrayText; padding: 1rem; }
@container (min-width: 40rem) {
  .evidence-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
```

**Kiểm tra:** Check 375px and keyboard focus

**Commit riêng trong GitHub Desktop:**

```text
style(lab5): style responsive dashboard
```

## 4. Exercise 1.1 — Reels

### 17. add local reel fixtures

public/videos/clip-1.mp4 through clip-3.mp4

Use three permitted local videos. Use actual 60 FPS source footage for performance measurements.

**Kiểm tra:** Open each video

**Commit riêng trong GitHub Desktop:**

```text
test(lab5): add local reel fixtures
```

### 18. create vertical reel layout

Reels.jsx and Reels.css layout only, omit hooks and playback/ticker controls until later steps

```jsx
import { useRef } from "react";
import "../styles/Reels.css";

function ReelCard({ clip, onEndorse, busy }) {
  const cardRef = useRef(null);
  return <article className="reel-card" ref={cardRef}>
    <video src={clip.videoUrl} muted playsInline loop preload="metadata" />
    <section className="reel-overlay" aria-label={clip.title}>
      <h2>{clip.title}</h2>
      {onEndorse && <button disabled={busy} onClick={() => onEndorse(clip._id)}>
        Endorse ({clip.endorsements})
      </button>}
    </section>
  </article>;
}

export default function Reels({ clips, onEndorse, pending }) {
  const feedRef = useRef(null);
  return <section ref={feedRef} className="reel-feed" aria-label="Vertical reels" tabIndex={0}>
    {clips.map((clip) => <ReelCard key={clip._id} clip={clip}
      onEndorse={onEndorse} busy={pending?.has(clip._id)} />)}
  </section>;
}
```

Reels.css:

```css
.reel-feed { height: 100dvh; overflow-y: auto; scroll-snap-type: y mandatory; }
.reel-card { position: relative; height: 100%; scroll-snap-align: start; background: #111; color: white; }
.reel-card video { display: block; width: 100%; height: 100%; object-fit: cover; }
.reel-overlay { position: absolute; inset: auto 1rem 1rem; padding: 1rem; background: rgb(0 0 0 / 80%); }
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): create vertical reel layout
```

### 19. mount demo reel feed

App.jsx

```jsx
import Reels from "./components/Reels.jsx";
import { demoClips } from "./data/demoClips.js";

// Inside main:
{activeTab === "reels" && <Reels clips={demoClips.slice(0, 3)} />}
```

**Kiểm tra:** Verify scroll snap

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): mount demo reel feed
```

### 20. manage reel playback lifecycle

Add video ref, observer, playback state and button

Replace Reels.jsx with this version to add observer and playback controls:

```jsx
import { useEffect, useRef, useState } from "react";
import "../styles/Reels.css";

function ReelCard({ clip, feedRef, onEndorse, busy }) {
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const video = videoRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .75) void video.play().catch(() => {});
      else video.pause();
    }, { root: feedRef.current, threshold: .75 });
    observer.observe(cardRef.current);
    return () => { observer.disconnect(); video.pause(); };
  }, [feedRef]);

  function togglePlayback() {
    const video = videoRef.current;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  }

  return <article className="reel-card" ref={cardRef}>
    <video ref={videoRef} src={clip.videoUrl} muted playsInline loop
      preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <section className="reel-overlay" aria-label={clip.title}>
      <h2>{clip.title}</h2>
      <button aria-pressed={playing} onClick={togglePlayback}>Toggle playback</button>
      {onEndorse && <button disabled={busy} onClick={() => onEndorse(clip._id)}>
        Endorse ({clip.endorsements})
      </button>}
    </section>
  </article>;
}

export default function Reels({ clips, onEndorse, pending }) {
  const feedRef = useRef(null);
  return <section ref={feedRef} className="reel-feed" aria-label="Vertical reels" tabIndex={0}>
    {clips.map((clip) => <ReelCard key={clip._id} clip={clip} feedRef={feedRef}
      onEndorse={onEndorse} busy={pending?.has(clip._id)} />)}
  </section>;
}
```

**Kiểm tra:** Verify offscreen pause

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): manage reel playback lifecycle
```

### 21. add accessible telemetry ticker

Add ticker state, button and animation

Add this state inside ReelCard:

```jsx
const [pausedTicker, setPausedTicker] = useState(false);
```

Insert into the reel overlay:

```jsx
<p className="ticker"><span data-paused={pausedTicker}>{clip.tag} · {clip.fps} FPS</span></p>
      <button aria-pressed={pausedTicker} onClick={() => setPausedTicker((v) => !v)}>Pause ticker</button>
```

Append to Reels.css:

```css
.ticker { overflow: hidden; white-space: nowrap; }
.ticker span { display: inline-block; animation: marquee 8s linear infinite alternate; }
.ticker [data-paused="true"] { animation-play-state: paused; }
@keyframes marquee { to { transform: translate3d(2rem, 0, 0); } }
@media (prefers-reduced-motion: reduce) { .ticker span { animation: none; } }
```

**Kiểm tra:** Verify pause and reduced motion

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): add accessible telemetry ticker
```

## 5. Exercise 1.2 — Express, Mongoose và Endorse

### 22. define numeric evidence reel model

models/EvidenceReel.js

`backend/models/EvidenceReel.js`

```js
import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  player: { type: String, required: true },
  tag: { type: String, required: true },
  videoUrl: { type: String, required: true },
  fps: { type: Number, required: true, min: 1, default: 60 },
  verticalRecoilDeg: { type: Number, required: true },
  endorsements: { type: Number, default: 0, min: 0 },
}, { timestamps: true });
export const EvidenceReel = mongoose.model("EvidenceReel", schema);
```

**Kiểm tra:** Check syntax

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): define numeric evidence reel model
```

### 23. add reel listing route

routes/reels.js GET only, omit mongoose import until PATCH

```js
import { Router } from "express";
import { EvidenceReel } from "../models/EvidenceReel.js";
export const reels = Router();

reels.get("/", async (_req, res) => {
  res.json(await EvidenceReel.find().sort({ createdAt: 1, _id: 1 }).lean());
});
```

**Kiểm tra:** Check syntax

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): add reel listing route
```

### 24. mount reels API

server.js

`backend/server.js`

```js
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { reels } from "./routes/reels.js";

if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
await mongoose.connect(process.env.MONGODB_URI);
const app = express();
app.use(express.json({ limit: "16kb" }));
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/v2/reels", reels);
app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  if (error.type === "entity.too.large") return res.status(413).json({ error: "Request too large" });
  console.error(error);
  return res.status(500).json({ error: "Internal server error" });
});
const server = app.listen(3003, () => console.log("Lab 5 API on port 3003"));
```

**Kiểm tra:** Check syntax

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): mount reels API
```

### 25. add database environment template

backend/.env.example and ignored .env locally

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/lab05_exercise
```

Copy the template to backend/.env and set your own URI. Use Atlas or a replica set for Change Streams.

**Kiểm tra:** Open /api/health

**Commit riêng trong GitHub Desktop:**

```text
docs(lab5): add database environment template
```

### 26. seed demo reels

seedReels.js

`backend/seedReels.js`

```js
import "dotenv/config";
import mongoose from "mongoose";
import { EvidenceReel } from "./models/EvidenceReel.js";

await mongoose.connect(process.env.MONGODB_URI);
try {
  for (const n of [1, 2, 3]) {
    const videoUrl = `/videos/clip-${n}.mp4`;
    await EvidenceReel.updateOne({ videoUrl }, {
      $setOnInsert: {
        title: `Practice clip ${n}`, player: n === 2 ? "TanVuu" : "Himass",
        tag: n === 2 ? "handcam" : "telemetry",
        fps: 60, verticalRecoilDeg: 0, endorsements: 0,
      },
    }, { upsert: true });
  }
} finally {
  await mongoose.disconnect();
}
```

**Kiểm tra:** Run seed and GET

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): seed demo reels
```

### 27. increment endorsements atomically

Add PATCH and mongoose import to routes/reels.js

Add import mongoose from "mongoose"; and append:

```js
reels.patch("/:id/endorse", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ error: "Invalid reel ID" });
  }
  const row = await EvidenceReel.findByIdAndUpdate(req.params.id,
    { $inc: { endorsements: 1 } }, { new: true, runValidators: true });
  return row
    ? res.json(row)
    : res.status(404).json({ error: "Reel not found" });
});
```

Run this in the local frontend console after configuring the proxy in step 28, or open the backend origin directly to run it now:

```js
const list = () => fetch("/api/v2/reels").then((r) => r.json());
const [before] = await list();
const results = await Promise.all(Array.from({ length: 20 }, () =>
  fetch(`/api/v2/reels/${before._id}/endorse`, { method: "PATCH" })));
const after = (await list()).find((row) => row._id === before._id);
console.table({ successful: results.filter((r) => r.ok).length,
  before: before.endorsements, after: after.endorsements,
  difference: after.endorsements - before.endorsements });
```

**Kiểm tra:** Test 400, 404 and concurrent PATCH

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): increment endorsements atomically
```

### 28. proxy frontend API requests

vite.config.js

```js
server: {
  port: 5175,
  strictPort: true,
  proxy: { "/api": "http://localhost:3003" },
},
```

**Kiểm tra:** Open /api/health via 5175

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): proxy frontend API requests
```

### 29. add JSON request helper

lib/api.js

`frontend/src/lib/api.js`

```js
export async function request(path, options) {
  const response = await fetch(path, options);
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error ?? `HTTP ${response.status}`);
  if (body === null) throw new Error("Invalid API response");
  return body;
}
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): add JSON request helper
```

### 30. load reels and handle endorsements

ReelsPage.jsx

`frontend/src/components/ReelsPage.jsx`

```jsx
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
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): load reels and handle endorsements
```

### 31. mount persisted reel feed

App.jsx replace demo feed

Replace the Reels import with import ReelsPage from "./components/ReelsPage.jsx" and remove the unused demoClips import.

```jsx
{activeTab === "reels" && <ReelsPage />}
```

**Kiểm tra:** Endorse then refresh

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): mount persisted reel feed
```

## 6. Exercise 2.1 — Firebase và Pusher frontend

### 32. install frontend chat dependencies

Install firebase and pusher-js

```powershell
npm install firebase pusher-js
```

**Kiểm tra:** Run npm ls

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): install frontend chat dependencies
```

### 33. add frontend chat environment template

frontend/.env.example

`frontend/.env.example`

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
VITE_PUSHER_KEY=
VITE_PUSHER_CLUSTER=
```

**Kiểm tra:** Check actual .env is ignored

**Commit riêng trong GitHub Desktop:**

```text
docs(lab5): add frontend chat environment template
```

### 34. initialize modular Firebase authentication

lib/firebase.js

`frontend/src/lib/firebase.js`

```js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};
export const auth = Object.values(config).every(Boolean) ? getAuth(initializeApp(config)) : null;
export const googleProvider = new GoogleAuthProvider();
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): initialize modular Firebase authentication
```

### 35. subscribe to rooms with socket cleanup

useRealtimeRoom.js

`frontend/src/hooks/useRealtimeRoom.js`

```js
import { useEffect } from "react";
import Pusher from "pusher-js";

export function useRealtimeRoom(roomId, dispatch) {
  useEffect(() => {
    const { VITE_PUSHER_KEY: key, VITE_PUSHER_CLUSTER: cluster } = import.meta.env;
    if (!roomId || !key || !cluster) return;
    const client = new Pusher(key, { cluster, forceTLS: true });
    const name = `room-${roomId}`;
    const channel = client.subscribe(name);
    const receive = (message) => dispatch({ type: "merge", messages: [message] });
    channel.bind("chat-message", receive);
    return () => {
      channel.unbind("chat-message", receive);
      client.unsubscribe(name);
      client.disconnect();
    };
  }, [roomId, dispatch]);
}
```

**Kiểm tra:** Check event and dependencies

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): subscribe to rooms with socket cleanup
```

## 7. Exercise 2.2 — API chat và Change Streams

### 36. install backend chat dependencies

Install firebase-admin and pusher

```powershell
npm install firebase-admin pusher
```

**Kiểm tra:** Run npm ls

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): install backend chat dependencies
```

### 37. add server chat environment template

Extend backend/.env.example

`backend/.env.example`

```dotenv
FIREBASE_PROJECT_ID=
GOOGLE_APPLICATION_CREDENTIALS=
PUSHER_APP_ID=
PUSHER_KEY=
PUSHER_SECRET=
PUSHER_CLUSTER=
```

**Kiểm tra:** Stage template only

**Commit riêng trong GitHub Desktop:**

```text
docs(lab5): add server chat environment template
```

### 38. verify Firebase ID tokens

middleware/verifyFirebaseToken.js

`backend/middleware/verifyFirebaseToken.js`

```js
import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

export async function verifyFirebaseToken(req, res, next) {
  const match = /^Bearer (\S+)$/i.exec(req.get("Authorization") ?? "");
  if (!match) return res.status(401).json({ error: "Missing ID token" });
  const app = getApps()[0] ?? initializeApp({
    credential: applicationDefault(), projectId: process.env.FIREBASE_PROJECT_ID,
  });
  try {
    req.user = await getAuth(app).verifyIdToken(match[1]);
  } catch {
    return res.status(401).json({ error: "Invalid ID token" });
  }
  return next();
}
```

**Kiểm tra:** Check syntax

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): verify Firebase ID tokens
```

### 39. define room message model

models/Message.js

`backend/models/Message.js`

```js
import mongoose from "mongoose";
export const roomIds = ["evidence", "general"];

const schema = new mongoose.Schema({
  roomId: { type: String, enum: roomIds, required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  senderUid: { type: String, required: true },
  senderName: { type: String, required: true },
  role: { type: String, enum: ["member"], default: "member" },
}, { timestamps: true });
schema.index({ roomId: 1, createdAt: -1, _id: -1 });

export const Message = mongoose.model("Message", schema);
export function serializeMessage(doc) {
  const { roomId, text, senderName, role, createdAt } = doc;
  return { _id: String(doc._id), roomId, text, senderName, role, createdAt };
}
```

**Kiểm tra:** Check schema

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): define room message model
```

### 40. define room message routes

routes/chat.js

`backend/routes/chat.js`

```js
import { Router } from "express";
import { Message, roomIds, serializeMessage } from "../models/Message.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";

export const chat = Router();
const route = "/rooms/:roomId/messages";
chat.get(route, async (req, res) => {
  const { roomId } = req.params;
  if (!roomIds.includes(roomId)) return res.status(404).json({ error: "Unknown room" });
  const rows = await Message.find({ roomId }).sort({ createdAt: -1, _id: -1 }).limit(100).lean();
  return res.json(rows.reverse().map(serializeMessage));
});
chat.post(route, verifyFirebaseToken, async (req, res) => {
  const { roomId } = req.params;
  if (!roomIds.includes(roomId)) return res.status(404).json({ error: "Unknown room" });
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text || text.length > 500) return res.status(400).json({ error: "Invalid message" });
  const saved = await Message.create({
    roomId, text, senderUid: req.user.uid, senderName: req.user.name || "Member",
  });
  return res.status(201).json(serializeMessage(saved));
});
```

**Kiểm tra:** Check syntax

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): define room message routes
```

### 41. mount authenticated message API

server.js mount chat before 404

Add the import and mount the router before the 404 handler.

```js
import { chat } from "./routes/chat.js";
app.use("/api/v2/chat", chat);
```

**Kiểm tra:** POST without token returns 401

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): mount authenticated message API
```

### 42. define message insert broadcasting

changeStream.js

`backend/changeStream.js`

```js
import Pusher from "pusher";
import { Message, serializeMessage } from "./models/Message.js";
export function startChatStream() {
  const { PUSHER_APP_ID: appId, PUSHER_KEY: key, PUSHER_SECRET: secret,
    PUSHER_CLUSTER: cluster } = process.env;
  if (![appId, key, secret, cluster].every(Boolean)) return async () => {};

  const pusher = new Pusher({ appId, key, secret, cluster, useTLS: true });
  const stream = Message.watch([{ $match: { operationType: "insert" } }]);
  stream.on("change", ({ fullDocument }) => {
    const message = serializeMessage(fullDocument);
    pusher.trigger(`room-${message.roomId}`, "chat-message", message)
      .catch((error) => console.error("Broadcast failed:", error.message));
  });
  stream.on("error", (error) => console.error("Change Stream failed:", error.message));
  return () => stream.close();
}
```

**Kiểm tra:** Check event name

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): define message insert broadcasting
```

### 43. start and close message change stream

server.js startup and shutdown

Import startChatStream from "./changeStream.js", add const closeStream = startChatStream(); before app.listen, then append:

```js
async function shutdown() {
  server.close();
  try {
    await closeStream();
  } finally {
    await mongoose.disconnect();
  }
}
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    shutdown().catch((error) => { console.error(error); process.exitCode = 1; });
  });
}
```

**Kiểm tra:** Check on replica set

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): start and close message change stream
```

### 44. build room chat interface

ChatPage.jsx

`frontend/src/components/ChatPage.jsx`

```jsx
import { useEffect, useReducer, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase.js";
import { request } from "../lib/api.js";
import { useRealtimeRoom } from "../hooks/useRealtimeRoom.js";

function mergeMessages(state, action) {
  const messages = new Map(state.map((row) => [row._id, row]));
  for (const row of action.messages) messages.set(row._id, row);
  return [...messages.values()].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id)).slice(-100);
}

function ChatRoom({ roomId, user }) {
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
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): build room chat interface
```

### 45. mount realtime chat tab

App.jsx

Import ChatPage from "./components/ChatPage.jsx", then insert in main:

```jsx
{activeTab === "chat" && <ChatPage />}
```

**Kiểm tra:** Test two tabs and 20 messages

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): mount realtime chat tab
```

## 8. Exercise 3.1 và 3.2 — WebMCP

### 46. add browser tool registration lifecycle

registerBrowserTool.js

`frontend/src/lib/registerBrowserTool.js`

```js
export function registerBrowserTool(tool) {
  const context = document.modelContext ?? navigator.modelContext;
  if (!context?.registerTool) return () => {};
  const controller = new AbortController();
  let registered = false;

  async function register() {
    try {
      await context.registerTool(tool, { signal: controller.signal });
      if (controller.signal.aborted) context.unregisterTool?.(tool.name);
      else registered = true;
    } catch (error) {
      if (!controller.signal.aborted) console.error("WebMCP registration failed:", error);
    }
  }

  void register();
  return () => {
    controller.abort();
    if (registered) context.unregisterTool?.(tool.name);
  };
}
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): add browser tool registration lifecycle
```

### 47. define read-only evidence search

useEvidenceMcp.js

`frontend/src/hooks/useEvidenceMcp.js`

```js
import { useEffect } from "react";
import { registerBrowserTool } from "../lib/registerBrowserTool.js";

export function useEvidenceMcp(clips) {
  useEffect(() => registerBrowserTool({
    name: "searchEvidenceClips",
    description: "Search public classroom clip metadata by player.",
    inputSchema: {
      type: "object", required: ["player"], additionalProperties: false,
      properties: { player: { type: "string", minLength: 1, maxLength: 40 } },
    },
    annotations: { readOnlyHint: true },
    async execute(input) {
      const player = typeof input?.player === "string" ? input.player.trim().toLowerCase() : "";
      if (!player || player.length > 40) throw new Error("Enter a player name");
      const matches = clips.filter((clip) => clip.player.toLowerCase().includes(player))
        .map(({ _id, title, player, fps, tag }) => ({ _id, title, player, fps, tag }));
      return { content: [{ type: "text", text: JSON.stringify(matches) }] };
    },
  }), [clips]);
}
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): define read-only evidence search
```

### 48. register evidence search in app

App.jsx

Import useEvidenceMcp and demoClips into App.jsx, then call useEvidenceMcp(demoClips) in App.

**Kiểm tra:** Try valid and empty input

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): register evidence search in app
```

### 49. define confirmation gated message tool

useSupportMessageMcp.js

`frontend/src/hooks/useSupportMessageMcp.js`

```js
import { useEffect } from "react";
import { auth } from "../lib/firebase.js";
import { request } from "../lib/api.js";
import { registerBrowserTool } from "../lib/registerBrowserTool.js";

export function useSupportMessageMcp(roomId) {
  useEffect(() => {
    const lifecycle = new AbortController();
    let busy = false;
    const unregister = registerBrowserTool({
      name: "sendSupportMessage",
      description: "Post a classroom message after explicit user confirmation.",
      inputSchema: {
        type: "object", required: ["roomId", "message"], additionalProperties: false,
        properties: { roomId: { type: "string", enum: [roomId] },
          message: { type: "string", minLength: 1, maxLength: 500 } },
      },
      annotations: { readOnlyHint: false },
      async execute(input, client) {
        const user = auth?.currentUser;
        const text = typeof input?.message === "string" ? input.message.trim() : "";
        if (!user || input?.roomId !== roomId || !text || text.length > 500) {
          throw new Error("Sign in and enter a valid room and message");
        }
        if (!client?.requestUserInteraction || busy || lifecycle.signal.aborted) {
          throw new Error("Confirmation unavailable");
        }
        busy = true;
        try {
          const approved = await client.requestUserInteraction(() =>
            window.confirm(`Send to ${roomId}?\n\n${text}`));
          if (approved !== true || auth.currentUser !== user || lifecycle.signal.aborted) {
            throw new Error("Message canceled");
          }
          const token = await user.getIdToken();
          if (auth.currentUser !== user || lifecycle.signal.aborted) throw new Error("Chat session changed");
          const saved = await request(`/api/v2/chat/rooms/${roomId}/messages`, {
            method: "POST", signal: lifecycle.signal,
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
          });
          return { content: [{ type: "text", text: `Message saved: ${saved._id}` }] };
        } finally {
          busy = false;
        }
      },
    });
    return () => { lifecycle.abort(); unregister(); };
  }, [roomId]);
}
```

**Kiểm tra:** Run lint

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): define confirmation gated message tool
```

### 50. register message tool in chat room

ChatPage.jsx

Import useSupportMessageMcp from "../hooks/useSupportMessageMcp.js" and call it inside ChatRoom with roomId. If confirmation is unavailable, the tool must stop without POST.

**Kiểm tra:** Cancel 0 POST, OK 1 POST

**Commit riêng trong GitHub Desktop:**

```text
feat(lab5): register message tool in chat room
```

### 51. describe WebMCP tools

public/llms.txt

`frontend/public/llms.txt`

```text
# Lab 5 Evidence Workspace

searchEvidenceClips({ player: string }) reads public classroom clip metadata.
sendSupportMessage({ roomId: string, message: string }) posts only after explicit
user confirmation of room and text. Firebase sign-in is required.
Messages must contain 1–500 characters. Rooms: evidence, general.

GET /api/v2/reels
PATCH /api/v2/reels/:id/endorse
GET /api/v2/chat/rooms/:roomId/messages
POST /api/v2/chat/rooms/:roomId/messages (Firebase ID token required)

No application-level rate limit is configured in this demo.
```

**Kiểm tra:** Open /llms.txt

**Commit riêng trong GitHub Desktop:**

```text
docs(lab5): describe WebMCP tools
```

### 52. install Lucide icons

Install lucide-react

```powershell
npm install lucide-react
```

**Kiểm tra:** Run npm ls

**Commit riêng trong GitHub Desktop:**

```text
chore(lab5): install Lucide icons
```

### 53. polish theme toggle controls

ThemeToggle.jsx and its CSS module

In ThemeToggle.jsx import MoonStar from "lucide-react" and styles from "./ThemeToggle.module.css". Set className={styles.toggle} on the button and insert <MoonStar aria-hidden="true" size={18} /> before the text.

```css
.toggle { display: inline-flex; align-items: center; gap: .5rem; }
```

**Kiểm tra:** Check keyboard focus and label

**Commit riêng trong GitHub Desktop:**

```text
style(lab5): polish theme toggle controls
```

## 9. Kiểm tra và hoàn tất

### 54. define engineering rules

project-rules.md

```md
# Engineering rules

- Keep the reducer pure and pagination derived.
- Clean up observers, sockets and browser tools.
- Keep server secrets out of the client and Git.
- Require user consent before the message tool posts.
```

**Kiểm tra:** Review rules

**Commit riêng trong GitHub Desktop:**

```text
docs(lab5): define engineering rules
```

### 55. track exercise tasks

TASK_DECOMPOSITION.md

Copy the numbered steps into TASK_DECOMPOSITION.md as checkboxes. Tick only finished work.

**Kiểm tra:** Record actual progress

**Commit riêng trong GitHub Desktop:**

```text
docs(lab5): track exercise tasks
```

### 56. record exercise verification

CHECKPOINTS.md

```powershell
npm test
npm run lint
npm run build
```

Record actual results for 375px, Profiler, concurrent PATCH, 20 chat messages and WebMCP Cancel/OK.

**Kiểm tra:** Run test lint build and record results

**Commit riêng trong GitHub Desktop:**

```text
docs(lab5): record exercise verification
```

### 57. document AI failure audit

AI_FAILURE_AUDIT.md

```md
# AI Failure Audit

For every observed failure, document reproduction, cause, fix and retest.
```

**Kiểm tra:** Use observed evidence

**Commit riêng trong GitHub Desktop:**

```text
docs(lab5): document AI failure audit
```

### 58. document exercise setup and demo

README.md

```md
# Lab 5 Exercise

Install dependencies in frontend and backend. Copy each .env.example to .env and configure services. Place demo videos in frontend/public/videos. Run node seedReels.js in backend, then npm run dev in both directories. Open http://localhost:5175. Use CHECKPOINTS.md for verification.
```

**Kiểm tra:** Verify setup commands

**Commit riêng trong GitHub Desktop:**

```text
docs(lab5): document exercise setup and demo
```
