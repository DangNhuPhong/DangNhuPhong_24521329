# Lab 4 Homework — Hướng dẫn code và commit từng bước

Đặng Như Phong — 24521329

**Trạng thái kiểm tra code mẫu:** đã kiểm tra cú pháp 28 file JavaScript/JSX, chạy đạt 9 unit test (4 frontend và 5 backend), lint frontend không có lỗi và build frontend thành công bằng bộ dependency có sẵn của Exercise. Đây là kiểm tra bản tham chiếu cuối được ghép từ các bước bên dưới, không phải code đã triển khai trong thư mục Homework. Chưa chạy HTTP acceptance tests với MongoDB thật, kiểm tra trình duyệt, Lighthouse hoặc kiểm định WCAG; các phần đó có hướng dẫn và checkpoint để bạn thực hiện. Việc cài dependency mới cần mạng trên máy bạn.

Hướng dẫn dựa trên `[UIT-S3T] Lab 4.pdf`: phần Homework và các code contract ở cuối slide. Đây là hướng dẫn để bạn tự triển khai trong VS Code và commit bằng GitHub Desktop. Không có commit hoặc push được tạo thay bạn.

**Quy tắc: làm xong một mục có nhãn Commit → kiểm tra → chỉ chọn các file của mục đó → commit ngay → sang mục tiếp theo. Không chờ hoàn thành cả Homework mới commit.** Các bước test đỏ được ghi rõ; chỉ những bước đó được commit khi test dự kiến còn fail.

Ba bài dùng **chung một project React**, một backend Express và một MongoDB database trong `Lab04/Homework`. Không sao chép hoặc sửa Exercise. Các đường dẫn file bên dưới tính từ `Lab04/Homework`.

| Bài | Yêu cầu trong đề | Route |
|---|---|---|
| HW1 | Gallery, useSearchParams, category và photoId, native dialog, WCAG 2.2 AA, Lighthouse 100 performance | /gallery |
| HW2 | Pointer/keyboard swipe, LIFO Undo, derived asymmetric score, Express và Mongoose 8 | /swipe |
| HW3 | Dossier động, form Context đồng bộ, derived matrix, SLA theo mốc thời gian tuyệt đối, visibilitychange, AI audit | /dossier/:playerID |

Các lựa chọn triển khai bổ sung: LIKE +10, PASS −5 theo ví dụ slide; SUPER +20 cho ArrowUp; deadline demo 24 giờ; mỗi trình duyệt có deckId để khôi phục lịch sử. Đây là quy ước của bản triển khai, không phải các giá trị bắt buộc trong đề. Dossier Himass/TanVuu chứa **dữ liệu mô phỏng cho bài tập**, không đưa ra kết luận hay cáo buộc về người thật.

## A. Chuẩn bị và hợp đồng

Mở GitHub Desktop, chọn repository `DangNhuPhong_24521329`. Terminal chạy các lệnh tạo project và npm; thao tác commit/push làm trong GitHub Desktop.

### 01. Tạo Vite frontend


Tại thư mục gốc repository, chạy:

```powershell
cd D:/UIT/Web/DangNhuPhong_24521329/Lab04
mkdir Homework
cd Homework
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm run dev
```

Dùng Node đáp ứng yêu cầu `engines` của Vite được cài. Nếu npm báo engine không tương thích, cập nhật Node trước khi tiếp tục. Mở URL terminal in ra; sau kiểm tra bấm Ctrl+C.

**Kiểm tra:** Trang Vite chạy được. Chỉ commit scaffold frontend; không chọn node_modules hoặc dist.

**Commit riêng trong GitHub Desktop:**

```text
chore(lab4-hw): scaffold shared homework frontend
```

### 02. Cài React Router v7 và script test


Tại `frontend`:

```powershell
npm install react-router@7
npm pkg set "scripts.test=node --test"
```

Giữ `react` và `react-dom` từ scaffold. Bài dùng import từ `react-router`, vì package v7 này đã được cài trực tiếp. Commit `frontend/package.json` và `frontend/package-lock.json` riêng.

**Kiểm tra:** Chạy `npm ls react-router`; kết quả hiển thị phiên bản 7.x.

**Commit riêng trong GitHub Desktop:**

```text
chore(lab4-hw): install router and frontend test script
```

### 03. Khởi tạo backend và shared


Quay lại `Lab04/Homework`, chạy:

```powershell
mkdir backend
mkdir shared
cd backend
npm init -y
npm pkg set type=module
npm install express@5 mongoose@8 dotenv cors
npm pkg set "scripts.dev=node --watch server.js"
npm pkg set "scripts.start=node server.js"
npm pkg set "scripts.test=node --test test/unit/contracts.test.js"
npm pkg set "scripts.test:api=node --test test/api.test.js"
```

Tạo thêm file shared dưới đây. Chưa chạy `npm test`: file test sẽ được viết trong bước sau.

Tạo hoặc thay toàn bộ `shared/package.json`:

```json
{"private":true,"type":"module"}
```

**Kiểm tra:** `npm ls express mongoose` tại backend cho thấy Express 5 và Mongoose 8. Commit backend manifests và shared/package.json.

**Commit riêng trong GitHub Desktop:**

```text
chore(lab4-hw): initialize Express and Mongoose backend
```

### 04. Bỏ qua dependency và secrets

Tạo ignore riêng trong Homework. Giữ `.env.example` để người khác có thể cấu hình.

Tạo hoặc thay toàn bộ `.gitignore`:

```text
**/node_modules/
**/dist/
**/.env
**/.env.*
!**/.env.example
coverage/
*.log
```

**Kiểm tra:** GitHub Desktop không liệt kê node_modules. Không đưa URI có mật khẩu vào commit.

**Commit riêng trong GitHub Desktop:**

```text
chore(lab4-hw): ignore dependencies and local secrets
```

### 05. Viết quy tắc dự án

Tạo tài liệu quy tắc trước khi viết tính năng.

Tạo hoặc thay toàn bộ `project-rules.md`:

```text
# Lab 4 Homework Rules

One React app contains all three homework modules.
Use semantic HTML and separate CSS. Avoid unnecessary wrappers.
Use React Router v7 and native dialog for the gallery.
Define contracts, write a failing test, implement, then refactor.
Validate client input and server input with shared pure functions.
Derive score, validation errors and matrix values from source state.
Cancel requests on cleanup and handle rejected promises.
Use Mongoose 8 async/await and MONGODB_URI from the environment.
Use an absolute server deadline for SLA; the server rejects late appeals.
Commit each completed step separately using GitHub Desktop.
Record real failures and actual verification evidence in AI_FAILURE_AUDIT.md.
```

**Commit riêng trong GitHub Desktop:**

```text
docs(lab4-hw): define homework engineering rules
```

### 06. Chia task trước khi làm

Mỗi checkbox dưới đây tương ứng một nhóm công việc; các mục hướng dẫn vẫn có commit nhỏ riêng.

Tạo hoặc thay toàn bộ `TASK_DECOMPOSITION.md`:

```text
# Lab 4 Homework Tasks

- [ ] A Setup and contracts
- [ ] B Shared test-first domain logic
- [ ] C Router and common request layer
- [ ] D HW1 URL gallery and native lightbox
- [ ] E MongoDB models and REST API
- [ ] F HW2 swipe gestures and persistent Undo
- [ ] G HW3 dossier, Context form and SLA
- [ ] H Keyboard, mobile and performance verification
- [ ] I README, checkpoints and failure audit
```

**Commit riêng trong GitHub Desktop:**

```text
docs(lab4-hw): decompose homework into atomic tasks
```

### 07. Định nghĩa API contract

Đọc kỹ trước khi viết HTTP tests.

Tạo hoặc thay toàn bộ `API_CONTRACT.md`:

```text
# Homework API Contract

Base path: /api. Responses are JSON.
Demo system: no authentication. deckId is a demo identifier, not an access token.

GET /health -> 200 { ok: true }
GET /profiles -> 200 Profile[]
Profile: { id, name, bio }. Profile order defines deck order.

GET /swipe?deckId=<UUID> -> 200 Deck
Creates an empty deck if missing.
Deck: { deckId, version, history: [{ profileId, type }] }
Types: LIKE, PASS, SUPER. Derived scores: +10, -5, +20.

POST /swipe
Body: { deckId, expectedVersion, history }
History must be an ordered prefix of profile IDs with one decision per card.
Only one push of the next card or one LIFO pop is allowed per request.
200: updated Deck, version incremented by one.
400: invalid payload. 409: stale version or invalid transition.
Undo persists the shortened history, including when it becomes empty.
Client does not submit a score; server does not trust client totals.

GET /dossiers/:playerID -> 200 { dossier, serverNow }
Dossier: { playerID, name, summary, penaltyDays, referenceDays, deadlineAt }
Unknown player -> 404.
All case data is fictional classroom data.

POST /dossiers/:playerID/appeals
Body: { reason, evidenceUrl, acknowledged }
reason: trimmed 20-2000 characters.
evidenceUrl: empty or valid HTTPS URL, maximum 500 characters.
acknowledged: boolean true.
201: { appealId, submittedAt }.
400: invalid fields. 404: unknown dossier. 409: deadline elapsed.
Deadline and submittedAt are checked/generated by the server.

Malformed JSON -> 400. Oversized body -> 413.
Unexpected errors -> 500 with a generic message.
```

**Commit riêng trong GitHub Desktop:**

```text
docs(lab4-hw): define swipe and appeal API contracts
```

## B. Logic dùng chung theo test-first

### 08. Viết test validator và chuyển trạng thái

Tạo test trước module. Lần chạy đầu **phải fail ERR_MODULE_NOT_FOUND**, vì contracts.js chưa tồn tại. Đây là bước red có chủ đích.

Tạo hoặc thay toàn bộ `backend/test/unit/contracts.test.js`:

```js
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
```

**Kiểm tra:** Tại backend, `npm test` fail do thiếu shared/contracts.js; commit test đỏ riêng.

**Commit riêng trong GitHub Desktop:**

```text
test(lab4-hw): specify swipe and appeal domain contracts
```

### 09. Implement shared contracts

Các hàm này được cả client và server import. Score không lưu thành state độc lập.

Tạo hoặc thay toàn bộ `shared/contracts.js`:

```js
const weights = { LIKE: 10, PASS: -5, SUPER: 20 };
export function scoreOf(history) {
  return history.reduce((total, action) => total + weights[action.type], 0);
}
export function validateSwipe(history, ids) {
  if (!Array.isArray(history) || history.length > ids.length ||
      history.some((action, i) => !action || action.profileId !== ids[i] ||
        !Object.hasOwn(weights, action.type))) {
    return { history: "History must follow deck order with valid actions." };
  }
  return {};
}
export function isTransition(before, after) {
  if (Math.abs(before.length - after.length) !== 1) return false;
  const shorter = before.length < after.length ? before : after;
  const longer = before.length < after.length ? after : before;
  return shorter.every((item, i) => item.profileId === longer[i].profileId &&
    item.type === longer[i].type);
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
    } catch { errors.evidenceUrl = "Enter a valid HTTPS URL."; }
  }
  if (!acknowledged) errors.acknowledged = "Confirm that this is classroom demo data.";
  return { errors, value: { reason, evidenceUrl, acknowledged } };
}
```

**Kiểm tra:** `npm test` tại backend: 5 test domain phải pass. Không cần MongoDB cho nhóm test này.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): implement shared validation and swipe transitions
```

### 10. Viết test Gallery URL và SLA

Hai module sẽ được tạo ở các bước tiếp theo. Đây là test đỏ có chủ đích.

Tạo hoặc thay toàn bộ `frontend/src/domain.test.js`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { selectGallery } from "./gallery/selectGallery.js";
import { remainingMs, computeMatrix } from "./tribunal/appealMath.js";

const photos = [
  { id: "a", category: "lab" }, { id: "b", category: "portrait" },
];
test("gallery selects category and rejects a hidden or unknown photo", () => {
  const result = selectGallery(photos, new URLSearchParams("category=lab&photoId=a"));
  assert.equal(result.visible.length, 1);
  assert.equal(result.selected.id, "a");
  assert.equal(selectGallery(photos, new URLSearchParams("category=lab&photoId=b")).invalidPhoto, true);
  assert.equal(selectGallery(photos, new URLSearchParams("photoId=missing")).invalidPhoto, true);
});
test("unknown category is reported explicitly", () => {
  assert.equal(selectGallery(photos, new URLSearchParams("category=fake")).invalidCategory, true);
});
test("SLA uses absolute time, catches up after a long gap and clamps at zero", () => {
  assert.equal(remainingMs(10000, 1000), 9000);
  assert.equal(remainingMs(10000, 9000), 1000);
  assert.equal(remainingMs(10000, 20000), 0);
  assert.equal(remainingMs(10000, 1000, 500), 8500);
});
test("matrix handles positive and zero reference values", () => {
  assert.deepEqual(computeMatrix(30, 10), { difference: 20, ratio: 3 });
  assert.equal(computeMatrix(30, 0).ratio, null);
});
```

**Kiểm tra:** Tại frontend chạy `npm test`: fail vì chưa có module. Commit riêng test này.

**Commit riêng trong GitHub Desktop:**

```text
test(lab4-hw): specify gallery filtering and absolute SLA time
```

### 11. Implement selector cho Gallery

Query string là nguồn dữ liệu cho category và modal; không tạo state riêng trùng với URL.

Tạo hoặc thay toàn bộ `frontend/src/gallery/selectGallery.js`:

```js
export function selectGallery(photos, params) {
  const category = params.get("category") ?? "all";
  const categories = ["all", ...new Set(photos.map((photo) => photo.category))];
  const invalidCategory = !categories.includes(category);
  const visible = invalidCategory ? [] : photos.filter((photo) =>
    category === "all" || photo.category === category);
  const photoId = params.get("photoId");
  const selected = visible.find((photo) => photo.id === photoId);
  return { category, categories, visible, selected, invalidCategory,
    invalidPhoto: photoId !== null && !selected };
}
```

**Kiểm tra:** Test gallery đã có implementation; test tổng vẫn đỏ vì còn thiếu appealMath.js, bước kế tiếp sẽ hoàn thiện.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): derive gallery view from query parameters
```

### 12. Implement toán SLA và matrix

Không dùng remaining -= 1000. Hàm nhận nowMs giúp test thời gian mà không chờ thực.

Tạo hoặc thay toàn bộ `frontend/src/tribunal/appealMath.js`:

```js
export function remainingMs(deadlineMs, nowMs, offsetMs = 0) {
  return Math.max(0, deadlineMs - (nowMs + offsetMs));
}
export function computeMatrix(penaltyDays, referenceDays) {
  return {
    difference: penaltyDays - referenceDays,
    ratio: referenceDays > 0 ? penaltyDays / referenceDays : null,
  };
}
```

**Kiểm tra:** `npm test` tại frontend: 4 test pass.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): calculate deadline delta and comparison matrix
```

## C. Router và lớp request chung

### 13. Tạo layout và route placeholder

Thay App.jsx của Vite. Các placeholder giúp kiểm tra navigation trước khi thêm module lớn.

Tạo hoặc thay toàn bộ `frontend/src/App.jsx`:

```jsx
import { NavLink, Outlet, Route, Routes } from "react-router";

function Layout() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header><h1>Lab 4 Homework</h1>
      <nav aria-label="Main navigation">
        <NavLink to="/gallery">Gallery</NavLink>{" "}
        <NavLink to="/swipe">Swipe deck</NavLink>{" "}
        <NavLink to="/dossier/himass">Himass dossier</NavLink>{" "}
        <NavLink to="/dossier/tanvuu">TanVuu dossier</NavLink>
      </nav>
    </header>
    <main id="main" tabIndex={-1}><Outlet /></main>
  </>;
}
export default function App() {
  return <Routes><Route path="/" element={<Layout />}>
    <Route index element={<p>Choose a homework module.</p>} />
    <Route path="gallery" element={<p>Gallery pending.</p>} />
    <Route path="swipe" element={<p>Swipe pending.</p>} />
    <Route path="dossier/:playerID" element={<p>Dossier pending.</p>} />
    <Route path="*" element={<h2>404 Page not found</h2>} />
  </Route></Routes>;
}
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): add shared layout and homework routes
```

### 14. Bọc ứng dụng bằng BrowserRouter

Giữ StrictMode để phát hiện effect cleanup thiếu.

Tạo hoặc thay toàn bộ `frontend/src/main.jsx`:

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>,
);
```

**Kiểm tra:** `npm run dev`: cả bốn link hiện placeholder và refresh trực tiếp một route vẫn hoạt động trong Vite.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): mount browser routing in StrictMode
```

### 15. Cấu hình Vite proxy và shared imports

Dùng port 5174 cho Homework, backend 3002 để không đụng Exercise.

Tạo hoặc thay toàn bộ `frontend/vite.config.js`:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174, strictPort: true,
    fs: { allow: [".."] },
    proxy: { "/api": "http://localhost:3002" },
  },
});
```

**Commit riêng trong GitHub Desktop:**

```text
chore(lab4-hw): configure API proxy and shared source access
```

### 16. Tạo JSON request helper

Offset dùng midpoint của request để giảm sai lệch độ trễ; đây là ước lượng, không phải cam kết đồng bộ đồng hồ tuyệt đối.

Tạo hoặc thay toàn bộ `frontend/src/api/request.js`:

```js
export async function request(path, options = {}) {
  const startedAt = Date.now();
  const response = await fetch(path, options);
  const body = await response.json();
  const receivedAt = Date.now();
  if (!response.ok) throw new Error(body.error ?? `HTTP ${response.status}`);
  const serverMs = Date.parse(body?.serverNow);
  return {
    data: body,
    offsetMs: Number.isFinite(serverMs)
      ? serverMs - (startedAt + receivedAt) / 2 : 0,
  };
}
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): handle HTTP errors and estimate server clock offset
```

### 17. Tạo resource hook có abort

Dùng cho API profiles, deck và dossier. Khi đổi URL, UI không hiển thị data của URL cũ.

Tạo hoặc thay toàn bộ `frontend/src/api/useResource.js`:

```js
import { useCallback, useEffect, useState } from "react";
import { request } from "./request.js";

export function useResource(url) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({
    url, data: null, offsetMs: 0, loading: true, error: "",
  });
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setState({ url, data: null, offsetMs: 0, loading: true, error: "" });
      try {
        const result = await request(url, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setState({ url, ...result, loading: false, error: "" });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setState({ url, data: null, offsetMs: 0, loading: false, error: error.message });
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [url, revision]);
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  const replace = useCallback((data) => {
    setState((previous) => ({ ...previous, data }));
  }, []);
  return {
    ...(state.url === url ? state : { data: null, loading: true, error: "", offsetMs: 0 }),
    reload, replace,
  };
}
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): add abortable resource loading and reload
```

## D. Homework 1 — Gallery và native lightbox

### 18. Chuẩn bị ảnh local và metadata


Để chạy ngay với ảnh có sẵn trong repository, tại `Lab04/Homework` chạy:

```powershell
mkdir frontend/public/photos
Copy-Item ../../Lab01/Exercises/image.png frontend/public/photos/lab1.png
Copy-Item ../../Lab02/Homework/hw1_2_3/src/assets/hero.png frontend/public/photos/hero.png
Copy-Item ../../Lab02/Homework/hw1_2_3/src/assets/ava.jpg frontend/public/photos/portrait.jpg
Copy-Item ../../Lab02/Homework/hw1_2_3/src/assets/image.png frontend/public/photos/evidence.png
```

Các ảnh này là demo tái sử dụng từ lab của bạn. Có thể thay bằng ảnh khác; sửa title/alt đúng nội dung thực tế. Trước khi đo Lighthouse, tạo thumbnail nhỏ và tối ưu WebP nếu ảnh thay thế lớn; không hotlink ảnh bên ngoài.

Tạo hoặc thay toàn bộ `frontend/src/gallery/photos.js`:

```js
export const photos = [
  { id: "lab1", category: "lab", title: "Lab 1 image", src: "/photos/lab1.png", alt: "Image from Lab 1 coursework" },
  { id: "hero", category: "lab", title: "Lab illustration", src: "/photos/hero.png", alt: "Illustration used in previous coursework" },
  { id: "portrait", category: "portrait", title: "Student portrait", src: "/photos/portrait.jpg", alt: "Student portrait" },
  { id: "evidence", category: "evidence", title: "Coursework evidence", src: "/photos/evidence.png", alt: "Image used as coursework evidence" },
];
```

**Kiểm tra:** Mở trực tiếp /photos/lab1.png và ba ảnh còn lại qua Vite. Commit metadata và 4 ảnh.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): add local gallery assets and metadata
```

### 19. Tạo lightbox native dialog

Escape và nút Close đều cập nhật URL. Cleanup không tự gọi close trong StrictMode, tránh phát sinh close event làm mất photoId ngoài ý muốn.

Tạo hoặc thay toàn bộ `frontend/src/gallery/PhotoDialog.jsx`:

```jsx
import { useEffect, useRef } from "react";

export default function PhotoDialog({ photo, onClose, returnFocus }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (photo && !dialog.open) dialog.showModal();
    if (!photo && dialog.open) {
      dialog.close();
      (returnFocus.current ?? document.getElementById("category"))?.focus();
    }
  }, [photo, returnFocus]);
  return <dialog ref={ref} aria-labelledby="photo-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }}>
    {photo && <>
      <h2 id="photo-title">{photo.title}</h2>
      <button type="button" autoFocus onClick={onClose}>Close photo</button>
      <img className="full-photo" src={photo.src} alt={photo.alt} width="960" height="640" />
    </>}
  </dialog>;
}
```

**Kiểm tra:** Chưa có route nối vào component này; kiểm tra JSX bằng lint sau khi ghép bước kế tiếp.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): add native dialog with URL-driven close and focus return
```

### 20. Ghép Gallery với query string

Giữ tham số khác khi cập nhật URL. Khi đổi category, xóa photoId để không mở ảnh nằm ngoài bộ lọc. Link ảnh hỗ trợ copy URL/open new tab.

Tạo hoặc thay toàn bộ `frontend/src/gallery/PhotoGalleryLayout.jsx`:

```jsx
import { useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { photos } from "./photos.js";
import { selectGallery } from "./selectGallery.js";
import PhotoDialog from "./PhotoDialog.jsx";

export default function PhotoGalleryLayout() {
  const [params, setParams] = useSearchParams();
  const focusTarget = useRef(null);
  const view = selectGallery(photos, params);
  function changeCategory(category) {
    const next = new URLSearchParams(params);
    if (category === "all") next.delete("category");
    else next.set("category", category);
    next.delete("photoId"); setParams(next);
  }
  function closePhoto() {
    const next = new URLSearchParams(params);
    next.delete("photoId"); setParams(next, { replace: true });
  }
  return <section aria-labelledby="gallery-title">
    <h2 id="gallery-title">Photo and Evidence Gallery</h2>
    <label htmlFor="category">Category</label>
    <select id="category" value={view.category} onChange={(e) => changeCategory(e.target.value)}>
      {view.invalidCategory && <option value={view.category}>Unknown category</option>}
      {view.categories.map((category) => <option key={category}>{category}</option>)}
    </select>
    {view.invalidCategory && <p role="alert">Unknown category. Choose All.</p>}
    {view.invalidPhoto && <p role="alert">Photo not found in this category.
      <button type="button" onClick={closePhoto}>Clear photo selection</button>
    </p>}
    <p role="status">{view.visible.length} images</p>
    <ul className="gallery-grid">
      {view.visible.map((photo, index) => {
        const next = new URLSearchParams(params); next.set("photoId", photo.id);
        return <li key={photo.id}><figure>
          <Link to={`?${next}`} aria-haspopup="dialog"
            onClick={(event) => { focusTarget.current = event.currentTarget; }}>
            <img src={photo.src} alt={photo.alt} width="480" height="320"
              loading={index === 0 ? "eager" : "lazy"} decoding="async" />
            <span>Open {photo.title}</span>
          </Link>
          <figcaption>{photo.category}</figcaption>
        </figure></li>;
      })}
    </ul>
    <PhotoDialog photo={view.selected} onClose={closePhoto} returnFocus={focusTarget} />
  </section>;
}
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): synchronize gallery filters and lightbox with URL
```

### 21. Đăng ký Gallery lazy route


Trong `frontend/src/App.jsx`, thêm import:

```jsx
import { lazy, Suspense } from "react";
const PhotoGalleryLayout = lazy(() => import("./gallery/PhotoGalleryLayout.jsx"));
```

Thay đúng route placeholder gallery bằng:

```jsx
<Route path="gallery" element={
  <Suspense fallback={<p role="status">Loading gallery…</p>}>
    <PhotoGalleryLayout />
  </Suspense>
} />
```

**Kiểm tra:** Mở /gallery?category=lab&photoId=lab1 trực tiếp; dialog mở. Đóng giữ category=lab. Tab/Shift+Tab nằm trong dialog; Esc đóng. Back/Forward phải cập nhật đúng UI.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): register lazy gallery route
```

### 22. CSS nền và Gallery responsive

Thay toàn bộ index.css của scaffold để bỏ style demo mặc định.

Tạo hoặc thay toàn bộ `frontend/src/index.css`:

```css
:root { font-family: system-ui, sans-serif; color: #172033; background: #f4f6f8; line-height: 1.6; }
* { box-sizing: border-box; }
body { margin: 0; }
header, main { max-width: 1100px; margin: auto; padding: 20px; }
nav { display: flex; flex-wrap: wrap; gap: 16px; }
a { color: #074f99; }
nav a.active { font-weight: 700; text-decoration-thickness: 3px; }
button, input, textarea, select { font: inherit; }
button, select { min-height: 44px; padding: 8px 12px; }
button { cursor: pointer; }
button:disabled { cursor: default; }
:focus-visible { outline: 3px solid #8a3b00; outline-offset: 3px; }
.skip-link { position: absolute; top: -100px; left: 12px; padding: 12px; background: white; }
.skip-link:focus { top: 8px; z-index: 10; }
.gallery-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 20px; list-style: none; padding: 0; }
figure { margin: 0; }
.gallery-grid img { display: block; width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: contain; background: #e3e8ee; }
dialog { max-width: min(94vw, 850px); max-height: 92vh; overflow: auto; border: 1px solid #526079; padding: 20px; }
dialog::backdrop { background: rgb(0 0 0 / 70%); }
.full-photo { display: block; max-width: 100%; width: auto; height: auto; max-height: 65vh; object-fit: contain; }
form { max-width: 680px; }
input:not([type="checkbox"]), textarea { display: block; width: 100%; padding: 9px; border: 1px solid #536077; }
textarea { min-height: 140px; }
.field { margin-block: 16px; }
.error, [role="alert"] { color: #9d1717; }
[aria-invalid="true"] { border-color: #9d1717; }
.actions { display: flex; gap: 10px; flex-wrap: wrap; margin-block: 16px; }
.card { padding: 24px; border: 1px solid #536077; background: white; max-width: 540px; touch-action: pan-y; }
dl { display: grid; grid-template-columns: minmax(100px, 1fr) 2fr; gap: 8px 16px; }
dt { font-weight: bold; } dd { margin: 0; overflow-wrap: anywhere; }
@media (max-width: 480px) { header, main { padding: 14px; } dl { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation: none !important; transition: none !important; } }
```

**Kiểm tra:** 375px không cuộn ngang; thấy outline khi Tab. Chưa kết luận WCAG đạt chỉ dựa trên CSS; xem checklist cuối hướng dẫn.

**Commit riêng trong GitHub Desktop:**

```text
style(lab4-hw): style semantic layouts and accessible gallery
```

## E. Backend MongoDB cho Homework 2 và 3

### 23. Viết HTTP acceptance tests trước API

Test này cần server/MongoDB thật; không gộp vào npm test unit. Lần đầu `npm run test:api` phải fail connection vì server chưa có.

Tạo hoặc thay toàn bộ `backend/test/api.test.js`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const base = process.env.API_BASE ?? "http://127.0.0.1:3002/api";
async function get(path) { const r = await fetch(base + path); return { status: r.status, body: await r.json() }; }
async function post(path, body) {
  const r = await fetch(base + path, { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: r.status, body: await r.json() };
}
test("API persists a swipe and Undo and rejects a stale version", async () => {
  assert.equal((await get("/health")).status, 200);
  const profiles = (await get("/profiles")).body;
  assert.ok(profiles.length > 0);
  const deckId = randomUUID();
  const first = await get(`/swipe?deckId=${deckId}`);
  assert.equal(first.body.version, 0);
  const action = { profileId: profiles[0].id, type: "LIKE" };
  const saved = await post("/swipe", { deckId, expectedVersion: 0, history: [action] });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.version, 1);
  assert.deepEqual((await get(`/swipe?deckId=${deckId}`)).body.history, [action]);
  assert.equal((await post("/swipe", { deckId, expectedVersion: 0, history: [action] })).status, 409);
  const undo = await post("/swipe", { deckId, expectedVersion: 1, history: [] });
  assert.equal(undo.status, 200);
  assert.deepEqual((await get(`/swipe?deckId=${deckId}`)).body.history, []);
});
test("API isolates dossiers and rejects invalid appeals", async () => {
  const response = await get("/dossiers/himass");
  assert.equal(response.status, 200);
  assert.equal(response.body.dossier.playerID, "himass");
  assert.ok(Number.isFinite(Date.parse(response.body.serverNow)));
  assert.equal((await get("/dossiers/unknown")).status, 404);
  assert.equal((await post("/dossiers/himass/appeals", { reason: "short" })).status, 400);
});
```

**Kiểm tra:** `npm run test:api` hiện fail dự kiến. Test tạo deck ngẫu nhiên riêng, không ghi đè deck bạn đang demo.

**Commit riêng trong GitHub Desktop:**

```text
test(lab4-hw): define API acceptance and persistence checks
```

### 24. Tạo Mongoose models

Schema tách model Profile, Swipe deck, Dossier và Appeal. deckId/playerID có unique index.

Tạo hoặc thay toàn bộ `backend/models.js`:

```js
import mongoose from "mongoose";
const { Schema, model } = mongoose;

export const Profile = model("Profile", new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true }, bio: String, order: Number,
}));
const actionSchema = new Schema({
  profileId: { type: String, required: true },
  type: { type: String, enum: ["LIKE", "PASS", "SUPER"], required: true },
}, { _id: false });
export const Deck = model("Deck", new Schema({
  deckId: { type: String, required: true, unique: true },
  version: { type: Number, default: 0 },
  history: { type: [actionSchema], default: [] },
}, { timestamps: true }));
export const Dossier = model("Dossier", new Schema({
  playerID: { type: String, required: true, unique: true },
  name: String, summary: String, penaltyDays: Number,
  referenceDays: Number, deadlineAt: { type: Date, required: true },
}));
export const Appeal = model("Appeal", new Schema({
  playerID: { type: String, required: true },
  reason: { type: String, required: true, minlength: 20, maxlength: 2000 },
  evidenceUrl: { type: String, maxlength: 500 },
  acknowledged: { type: Boolean, required: true },
  submittedAt: { type: Date, required: true },
}));
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): define profile deck dossier and appeal models
```

### 25. Seed dữ liệu demo không reset deadline

Dùng $setOnInsert: restart server không đặt lại thời hạn 24 giờ. Demo sau nhiều ngày có thể đã hết hạn; chỉ reset trường deadlineAt có chủ đích trong database demo.

Tạo hoặc thay toàn bộ `backend/seed.js`:

```js
import { Profile, Dossier } from "./models.js";

export async function seed() {
  const profiles = [
    { id: "p1", name: "An", bio: "Enjoys books and cooking.", order: 1 },
    { id: "p2", name: "Binh", bio: "Enjoys music and hiking.", order: 2 },
    { id: "p3", name: "Chi", bio: "Enjoys design and photography.", order: 3 },
    { id: "p4", name: "Dung", bio: "Enjoys games and software projects.", order: 4 },
  ];
  for (const profile of profiles) {
    await Profile.updateOne({ id: profile.id }, { $setOnInsert: profile }, { upsert: true });
  }
  for (const [playerID, name, penaltyDays] of [["himass", "Himass", 30], ["tanvuu", "TanVuu", 20]]) {
    await Dossier.updateOne({ playerID }, { $setOnInsert: {
      playerID, name, penaltyDays, referenceDays: 10,
      summary: "Fictional classroom scenario for demonstrating an appeal workflow.",
      deadlineAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    } }, { upsert: true });
  }
}
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): seed profiles and fictional dossiers idempotently
```

### 26. Tạo Express app và lỗi JSON

Các route nghiệp vụ được chèn trước middleware 404 trong các bước sau.

Tạo hoặc thay toàn bộ `backend/app.js`:

```js
import express from "express";
import cors from "cors";

export function createApp(origin = "http://localhost:5174") {
  const app = express();
  app.use(cors({ origin }));
  app.use(express.json({ limit: "32kb" }));
  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  // Insert homework routers here, before the 404 handler.

  app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((error, _req, res, _next) => {
    if (error.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
    if (error.type === "entity.too.large") return res.status(413).json({ error: "Body too large" });
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  });
  return app;
}
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): initialize Express health and JSON error handling
```

### 27. Implement swipe API với version guard


Mỗi POST chỉ cho push 1 hoặc pop 1. Filter theo deckId + version tránh hai tab ghi đè cùng một phiên bản. Không dùng upsert cho POST cập nhật.

Tạo hoặc thay toàn bộ `backend/swipeRoutes.js`:

```js
import { Router } from "express";
import { Profile, Deck } from "./models.js";
import { validateSwipe, isTransition } from "../shared/contracts.js";
const router = Router();
const validId = (value) => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const serialize = (deck) => ({ deckId: deck.deckId, version: deck.version,
  history: deck.history.map(({ profileId, type }) => ({ profileId, type })) });

router.get("/profiles", async (_req, res) => {
  const profiles = await Profile.find().sort({ order: 1 }).lean();
  res.json(profiles.map(({ id, name, bio }) => ({ id, name, bio })));
});
router.get("/swipe", async (req, res) => {
  const deckId = req.query.deckId;
  if (!validId(deckId)) return res.status(400).json({ error: "Invalid deckId" });
  let deck;
  try {
    deck = await Deck.findOneAndUpdate({ deckId },
      { $setOnInsert: { deckId, version: 0, history: [] } },
      { new: true, upsert: true, runValidators: true }).lean();
  } catch (error) {
    if (error.code !== 11000) throw error;
    deck = await Deck.findOne({ deckId }).lean();
  }
  res.json(serialize(deck));
});
router.post("/swipe", async (req, res) => {
  const { deckId, expectedVersion, history } = req.body ?? {};
  if (!validId(deckId) || !Number.isSafeInteger(expectedVersion) || expectedVersion < 0) {
    return res.status(400).json({ error: "Invalid deck or version" });
  }
  const profiles = await Profile.find().sort({ order: 1 }).lean();
  const errors = validateSwipe(history, profiles.map((profile) => profile.id));
  if (Object.keys(errors).length) return res.status(400).json({ error: "Invalid history", fields: errors });
  const previous = await Deck.findOne({ deckId }).lean();
  if (!previous || previous.version !== expectedVersion || !isTransition(previous.history, history)) {
    return res.status(409).json({ error: "Deck changed. Reload before retrying." });
  }
  const clean = history.map(({ profileId, type }) => ({ profileId, type }));
  const saved = await Deck.findOneAndUpdate({ deckId, version: expectedVersion },
    { $set: { history: clean }, $inc: { version: 1 } }, { new: true, runValidators: true }).lean();
  if (!saved) return res.status(409).json({ error: "Deck changed. Reload before retrying." });
  res.json(serialize(saved));
});
export default router;
```

**Kiểm tra:** Trong app.js thêm `import swipeRoutes from "./swipeRoutes.js";` và `app.use("/api", swipeRoutes);` trước 404. Commit router và thay đổi app cùng mục này.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): persist swipe pushes and LIFO Undo atomically
```

### 28. Implement dossier và appeal API

Không nhận deadline hoặc submittedAt từ client. Check deadline ở backend mới quyết định chấp nhận; timer UI chỉ phản ánh thời gian.

Tạo hoặc thay toàn bộ `backend/dossierRoutes.js`:

```js
import { Router } from "express";
import { Dossier, Appeal } from "./models.js";
import { validateAppeal } from "../shared/contracts.js";
const router = Router();

router.get("/dossiers/:playerID", async (req, res) => {
  const dossier = await Dossier.findOne({ playerID: req.params.playerID }).lean();
  if (!dossier) return res.status(404).json({ error: "Dossier not found" });
  res.json({ dossier, serverNow: new Date().toISOString() });
});
router.post("/dossiers/:playerID/appeals", async (req, res) => {
  const { errors, value } = validateAppeal(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: "Invalid appeal", fields: errors });
  const dossier = await Dossier.findOne({ playerID: req.params.playerID }).lean();
  if (!dossier) return res.status(404).json({ error: "Dossier not found" });
  const submittedAt = new Date();
  if (submittedAt.getTime() >= new Date(dossier.deadlineAt).getTime()) {
    return res.status(409).json({ error: "Appeal deadline has elapsed" });
  }
  const appeal = await Appeal.create({ ...value, playerID: dossier.playerID, submittedAt });
  res.status(201).json({ appealId: appeal.id, submittedAt: appeal.submittedAt });
});
export default router;
```

**Kiểm tra:** Trong app.js thêm import dossierRoutes và `app.use("/api", dossierRoutes);` trước 404, cùng như swipeRoutes.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): validate appeals and enforce server deadlines
```

### 29. Startup và cấu hình môi trường

Nếu MongoDB không kết nối được thì server không báo ready giả. Không thêm useNewUrlParser/useUnifiedTopology.

Tạo hoặc thay toàn bộ `backend/server.js`:

```js
import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { Deck, Profile, Dossier } from "./models.js";
import { seed } from "./seed.js";

if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI missing");
try {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([Deck.init(), Profile.init(), Dossier.init()]);
  await seed();
  const port = Number(process.env.PORT ?? 3002);
  createApp(process.env.CLIENT_ORIGIN).listen(port, () => {
    console.log(`Homework API ready at http://localhost:${port}`);
  });
} catch (error) {
  console.error("Startup failed:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
}
```

**Kiểm tra:** Thêm .env.example ở bước kế tiếp trước khi chạy startup.

**Commit riêng trong GitHub Desktop:**

```text
chore(lab4-hw): connect MongoDB before serving requests
```

### 30. Tạo env template và chạy backend


Dùng MongoDB local nếu đã cài, hoặc Atlas với URI do Atlas cung cấp. Chỉ database demo cho lab này. Với Atlas: tạo database user, cấp quyền database lab, cấu hình Network Access cho IP bạn đang dùng và lấy URI từ Connect → Drivers; không đưa URI thật vào report hoặc Git.

Tạo hoặc thay toàn bộ `backend/.env.example`:

```text
PORT=3002
CLIENT_ORIGIN=http://localhost:5174
MONGODB_URI=mongodb://127.0.0.1:27017/lab04_homework
```

**Kiểm tra:** Copy `.env.example` thành `.env`, điền URI. Chạy `npm run dev`, mở http://localhost:3002/api/health. Terminal thứ hai tại backend: `npm test`, `npm run test:api`. API tests phải xanh trước khi tiếp tục; nếu connection fail kiểm tra MongoDB, port, .env và Network Access.

**Commit riêng trong GitHub Desktop:**

```text
chore(lab4-hw): document MongoDB environment configuration
```

## F. Homework 2 — Swipe queue và Undo bền vững

### 31. Tạo hook quản lý swipe session

Không optimistic-update: đợi server xác nhận rồi cập nhật UI. Khi mạng lỗi có thể POST đã lưu xong; bắt buộc Reload để đồng bộ trước hành động tiếp theo.

Tạo hoặc thay toàn bộ `frontend/src/swipe/useSwipeSession.js`:

```js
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
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): save versioned swipe history and recover after errors
```

### 32. Tạo Swipe Deck bằng nút bấm trước

deckId được lưu localStorage; lịch sử thật nằm MongoDB. Component không dùng score state.

Tạo hoặc thay toàn bộ `frontend/src/swipe/SwipeDeck.jsx`:

```jsx
import { useState } from "react";
import { useResource } from "../api/useResource.js";
import { useSwipeSession } from "./useSwipeSession.js";
import { scoreOf, validateSwipe } from "../../../shared/contracts.js";

function getDeckId() {
  const saved = localStorage.getItem("lab4-deck-id");
  if (saved) return saved;
  const id = crypto.randomUUID(); localStorage.setItem("lab4-deck-id", id); return id;
}
export default function SwipeDeck() {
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
  return <section aria-labelledby="swipe-title">
    <h2 id="swipe-title">Hen Ho Nhung Khong Yeu</h2>
    <p>Classroom card game. Decisions are saved to MongoDB.</p>
    <p role="status">Score: {scoreOf(history)} · Reviewed: {history.length}/{cards.length}</p>
    {(profiles.loading || session.loading) && <p role="status">Loading deck…</p>}
    {(profiles.error || session.error || session.postError || invalid) &&
      <p role="alert">{profiles.error || session.error || session.postError || "Deck data no longer matches the profiles."}</p>}
    <button type="button" disabled={session.posting} onClick={() => { profiles.reload(); session.reload(); }}>Reload saved deck</button>
    <section className="card" aria-label="Swipe card" tabIndex={0} aria-busy={session.posting}>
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
```

**Kiểm tra:** Chưa ghép route; giữ nguyên phần nút bấm để thêm keyboard/pointer riêng ở bước sau.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): add swipe queue and derived scoreboard
```

### 33. Thêm keyboard listener cục bộ


Trong SwipeDeck.jsx, thêm hàm sau **trước return**:

```jsx
function handleKeyDown(event) {
  if (event.repeat || event.target !== event.currentTarget) return;
  const actions = { ArrowLeft: "PASS", ArrowRight: "LIKE", ArrowUp: "SUPER" };
  if (actions[event.key]) {
    event.preventDefault(); swipe(actions[event.key]);
  } else if (event.key === "Backspace") {
    event.preventDefault(); undo();
  }
}
```

Gắn `onKeyDown={handleKeyDown}` vào `<section className="card" ...>`.
Listener chỉ nằm trên card có focus, không gắn vào window; vì vậy không bắt phím khi đang nhập form hoặc thao tác nút khác.

**Kiểm tra:** Sau khi đăng ký route, Tab đến card rồi thử bốn phím. Giữ phím không tạo nhiều quyết định do event.repeat.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): support arrow keys and Backspace Undo
```

### 34. Thêm pointer gesture và xử lý cancellation


Trong import của SwipeDeck.jsx, đổi thành `import { useRef, useState } from "react";`.
Trong component, thêm `const start = useRef(null);` cùng các hook khác.

Thêm trước return:

```jsx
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
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
    swipe(dx > 0 ? "LIKE" : "PASS");
  } else if (dy < -60 && Math.abs(dy) > Math.abs(dx)) swipe("SUPER");
}
```

Gắn thêm vào section card:

```jsx
onPointerDown={pointerDown}
onPointerUp={pointerUp}
onPointerCancel={() => { start.current = null; }}
onLostPointerCapture={() => { start.current = null; }}
```

CSS `touch-action: pan-y` giữ cuộn dọc trên màn hình cảm ứng; trình duyệt có thể phát pointercancel khi cuộn. Up swipe khi touch bị trình duyệt chiếm được thay bằng nút Super hoặc ArrowUp. Swipe trái/phải, nút và keyboard đều gọi cùng logic lưu.

**Kiểm tra:** Kéo ngang hơn 60px đổi card đúng một lần; kéo ngắn không đổi; cuộn trang không tạo swipe nhầm.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): support pointer swipes and canceled gestures
```

### 35. Đăng ký route Swipe


Trong App.jsx thêm:

```jsx
const SwipeDeck = lazy(() => import("./swipe/SwipeDeck.jsx"));
```

Thay placeholder route swipe:

```jsx
<Route path="swipe" element={
  <Suspense fallback={<p role="status">Loading swipe deck…</p>}>
    <SwipeDeck />
  </Suspense>
} />
```

**Kiểm tra:** Chạy cả backend và frontend. Like → Pass: score 5. Undo: score 10 và card thứ hai trở lại. Refresh và restart backend: trạng thái vẫn giữ. Mở cùng /swipe ở hai tab, gửi quyết định dựa trên version cũ: tab sau báo lỗi và yêu cầu Reload.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): register persistent swipe route
```

## G. Homework 3 — Dossier, Context form và SLA

### 36. Tạo hook SLA theo đồng hồ tuyệt đối

Timer đọc lại Date.now mỗi tick và khi tab hiện lại. Callback resync tải lại deadline và serverNow; setInterval chỉ yêu cầu render, không là nguồn thời gian.

Tạo hoặc thay toàn bộ `frontend/src/tribunal/useAppealSlaTimer.js`:

```js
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
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): resynchronize SLA timer on visibility changes
```

### 37. Tạo FormContext riêng cho appeal

Tách context .js khỏi component .jsx để tương thích Fast Refresh lint.

Tạo hoặc thay toàn bộ `frontend/src/tribunal/AppealContext.js`:

```js
import { createContext, useContext } from "react";
export const AppealContext = createContext(null);
export function useAppealContext() {
  const context = useContext(AppealContext);
  if (!context) throw new Error("Appeal field must be inside AppealContext");
  return context;
}
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): define appeal context and consumer guard
```

### 38. Tạo field component với lỗi truy cập được

useId liên kết label và mô tả lỗi. State lỗi không lưu riêng và không validate trong effect.

Tạo hoặc thay toàn bộ `frontend/src/tribunal/AppealField.jsx`:

```jsx
import { useId } from "react";
import { useAppealContext } from "./AppealContext.js";

export default function AppealField({ name, label, multiline = false, maxLength }) {
  const id = useId();
  const { values, errors, touched, attempted, disabled, change, blur } = useAppealContext();
  const error = (touched[name] || attempted) && errors[name];
  const props = { id, name, value: values[name], disabled, maxLength,
    onChange: change, onBlur: blur,
    "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-error` : undefined };
  return <section className="field">
    <label htmlFor={id}>{label}</label>
    {multiline ? <textarea {...props} required /> : <input {...props} type="url" />}
    {error && <p id={`${id}-error`} role="alert">{error}</p>}
  </section>;
}
```

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): bind appeal fields to synchronous context validation
```

### 39. Ghép appeal form và gửi API

Khi đổi dossier, parent sẽ key form theo playerID. Success hiển thị ID server trả về và khóa submit để tránh gửi lại ngoài ý muốn.

Tạo hoặc thay toàn bộ `frontend/src/tribunal/AppealForm.jsx`:

```jsx
import { useEffect, useRef, useState } from "react";
import { validateAppeal } from "../../../shared/contracts.js";
import { request } from "../api/request.js";
import { AppealContext } from "./AppealContext.js";
import AppealField from "./AppealField.jsx";

export default function AppealForm({ playerID, expired }) {
  const [values, setValues] = useState({ reason: "", evidenceUrl: "", acknowledged: false });
  const [touched, setTouched] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const session = useRef(null);
  useEffect(() => {
    const active = { controller: new AbortController(), busy: false };
    session.current = active;
    return () => active.controller.abort();
  }, [playerID]);
  const { errors, value } = validateAppeal(values);
  const disabled = expired || posting || Boolean(receipt);
  function change(event) {
    const { name, type, checked, value: inputValue } = event.target;
    setValues((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : inputValue }));
  }
  function blur(event) { setTouched((previous) => ({ ...previous, [event.target.name]: true })); }
  async function submit(event) {
    event.preventDefault(); setAttempted(true);
    if (Object.keys(errors).length) {
      event.currentTarget.elements.namedItem(Object.keys(errors)[0])?.focus(); return;
    }
    const active = session.current;
    if (disabled || !active || active.busy || active.controller.signal.aborted) return;
    active.busy = true; setPosting(true); setError("");
    try {
      const result = await request(`/api/dossiers/${encodeURIComponent(playerID)}/appeals`, {
        method: "POST", signal: active.controller.signal,
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(value),
      });
      if (!active.controller.signal.aborted) setReceipt(result.data);
    } catch (failure) {
      if (!active.controller.signal.aborted) setError(failure.message);
    } finally {
      active.busy = false;
      if (!active.controller.signal.aborted) setPosting(false);
    }
  }
  return <AppealContext.Provider value={{ values, errors, touched, attempted, disabled, change, blur }}>
    <form noValidate onSubmit={submit}>
      <h3>Submit an appeal</h3>
      <AppealField name="reason" label="Reason for appeal" multiline maxLength={2000} />
      <AppealField name="evidenceUrl" label="Evidence HTTPS URL optional" maxLength={500} />
      <section className="field">
        <label><input name="acknowledged" type="checkbox" checked={values.acknowledged}
          disabled={disabled} onChange={change} onBlur={blur}
          aria-invalid={Boolean((attempted || touched.acknowledged) && errors.acknowledged)}
          aria-describedby={(attempted || touched.acknowledged) && errors.acknowledged ? "consent-error" : undefined} />
          I understand this is fictional classroom data.</label>
        {(attempted || touched.acknowledged) && errors.acknowledged &&
          <p id="consent-error" role="alert">{errors.acknowledged}</p>}
      </section>
      <button type="submit" disabled={disabled}>{posting ? "Submitting…" : "Submit appeal"}</button>
      {expired && <p role="status">The appeal deadline has elapsed.</p>}
      {error && <p role="alert">{error}</p>}
      {receipt && <p role="status">Appeal received: {receipt.appealId}. Submitted at {receipt.submittedAt}.</p>}
    </form>
  </AppealContext.Provider>;
}
```

**Kiểm tra:** Validation client/server dùng cùng validateAppeal. Cleanup abort POST không thu hồi một bản ghi server đã lưu; tránh tự động retry khi mạng không rõ trạng thái.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): submit validated appeals with guarded async state
```

### 40. Tạo dossier động và derived matrix

Timer giữ mount trong lúc resync để không mất draft. Timer không đặt aria-live mỗi giây, tránh screen reader đọc liên tục.

Tạo hoặc thay toàn bộ `frontend/src/tribunal/FairPlayAppealPortal.jsx`:

```jsx
import { useParams } from "react-router";
import { useResource } from "../api/useResource.js";
import { useAppealSlaTimer } from "./useAppealSlaTimer.js";
import { computeMatrix } from "./appealMath.js";
import AppealForm from "./AppealForm.jsx";

function DossierView({ dossier, offsetMs, resync, syncing }) {
  const timer = useAppealSlaTimer(dossier.deadlineAt, offsetMs, resync);
  const matrix = computeMatrix(dossier.penaltyDays, dossier.referenceDays);
  return <article>
    <h2>{dossier.name} dossier</h2><p>{dossier.summary}</p>
    <p>All values below are simulated classroom data.</p>
    <dl>
      <dt>Demo penalty</dt><dd>{dossier.penaltyDays} days</dd>
      <dt>Reference</dt><dd>{dossier.referenceDays} days</dd>
      <dt>Difference</dt><dd>{matrix.difference} days</dd>
      <dt>Ratio</dt><dd>{matrix.ratio === null ? "Not available" : `${matrix.ratio.toFixed(2)}×`}</dd>
      <dt>Deadline</dt><dd><time dateTime={dossier.deadlineAt}>{new Date(dossier.deadlineAt).toLocaleString()}</time></dd>
    </dl>
    <p>Time remaining: <span role="timer" aria-live="off">{timer.label}</span></p>
    {syncing && <p role="status">Resynchronizing deadline…</p>}
    <button type="button" disabled={syncing} onClick={resync}>Resync server time</button>
    <AppealForm key={dossier.playerID} playerID={dossier.playerID} expired={timer.expired} />
  </article>;
}
export default function FairPlayAppealPortal() {
  const { playerID } = useParams();
  const remote = useResource(`/api/dossiers/${encodeURIComponent(playerID)}`);
  // Keep the last successful dossier during resync; clear it on route changes.
  const dossier = remote.data?.dossier;
  return <section aria-label="Appeal portal">
    {remote.loading && !dossier && <p role="status">Loading dossier…</p>}
    {remote.error && <p role="alert">{remote.error}</p>}
    {dossier && <DossierView key={playerID} dossier={dossier} offsetMs={remote.offsetMs}
      resync={remote.reload} syncing={remote.loading} />}
    {!dossier && <button type="button" disabled={remote.loading} onClick={remote.reload}>Retry</button>}
  </section>;
}
```

**Kiểm tra:** Cần sửa resource hook ở bước refactor ngay tiếp theo để thật sự giữ draft khi resync; chưa commit thông báo giữ draft là đã kiểm tra.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): render dossiers with SLA and comparison matrix
```

### 41. Giữ resource data khi reload cùng URL


Trong `frontend/src/api/useResource.js`, thay dòng đầu của hàm async load:

```js
setState({ url, data: null, offsetMs: 0, loading: true, error: "" });
```

bằng:

```js
setState((previous) => ({
  url,
  data: previous.url === url ? previous.data : null,
  offsetMs: previous.url === url ? previous.offsetMs : 0,
  loading: true,
  error: "",
}));
```

Và trong catch, thay setState object bằng:

```js
setState((previous) => ({
  ...previous,
  loading: false,
  error: error.message,
}));
```

Khi đổi URL thì data cũ bị xóa ngay ở đầu load; khi reload cùng URL thì vẫn giữ data và form. Khi lỗi resync, UI báo lỗi và vẫn giữ draft. Server vẫn là nơi quyết định deadline.

**Kiểm tra:** Sau khi ghép route, nhập draft rồi đổi tab và quay lại hoặc bấm Resync: draft không mất. Test unit phải vẫn xanh.

**Commit riêng trong GitHub Desktop:**

```text
refactor(lab4-hw): preserve dossier drafts while resynchronizing time
```

### 42. Đăng ký dossier route


Trong App.jsx thêm:

```jsx
const FairPlayAppealPortal = lazy(() => import("./tribunal/FairPlayAppealPortal.jsx"));
```

Thay placeholder dossier:

```jsx
<Route path="dossier/:playerID" element={
  <Suspense fallback={<p role="status">Loading appeal portal…</p>}>
    <FairPlayAppealPortal />
  </Suspense>
} />
```

**Kiểm tra:** Mở /dossier/himass và /dossier/tanvuu; tên/matrix thay đúng. /dossier/unknown hiện lỗi 404. Form báo lỗi ngay sau blur hoặc submit; gửi hợp lệ tạo receipt và record trong MongoDB.

**Commit riêng trong GitHub Desktop:**

```text
feat(lab4-hw): register dynamic appeal dossier route
```

## H. Kiểm tra và nộp bài

### 43. Chạy lint cho source và Node tests


Trong `frontend/eslint.config.js` do Vite tạo, giữ các rule React/JS sẵn có. Thêm object sau **ở cuối mảng config**:

```js
{
  files: ["src/**/*.test.js"],
  languageOptions: { globals: globals.node },
}
```

File scaffold đã import globals; không khai báo lần hai. Nếu định dạng config khác, chỉ thêm override tương đương. Không tắt rules-of-hooks hoặc exhaustive-deps.

Tại frontend chạy:

```powershell
npm test
npm run lint
npm run build
```

Tại backend, giữ server chạy ở terminal khác rồi:

```powershell
npm test
npm run test:api
```

Nếu có lỗi, sửa đúng nguyên nhân và tạo **commit fix riêng mô tả lỗi thực tế**, không đổi test để che lỗi. Commit mục này chỉ chứa thay đổi lint config; những fix khác không gộp vào.

**Kiểm tra:** 4 frontend unit tests, 5 backend unit tests, 2 API acceptance tests; lint và build đạt. Không đánh dấu API pass nếu chưa có MongoDB/server chạy.

**Commit riêng trong GitHub Desktop:**

```text
chore(lab4-hw): configure lint globals for domain tests
```

### 44. Đo Lighthouse và kiểm tra WCAG


Đề yêu cầu **100/100 Performance và WCAG 2.2 AA**, nên phải đo thật và sửa theo kết quả; không tự ghi 100 hoặc kết luận AA khi chưa kiểm tra.

Tại frontend:

```powershell
npm run build
npm run preview -- --port 4174
```

Đo Gallery production tại http://localhost:4174/gallery trong cửa sổ sạch hoặc Incognito, extension tắt. DevTools → Lighthouse → Mobile → Performance và Accessibility → Analyze. Ghi mode, URL, thời gian và kết quả. Preview chỉ phục vụ build; Vite proxy trong server config không áp dụng cho preview nên kiểm tra Swipe/Tribunal qua dev server 5174, hoặc cấu hình production reverse proxy khi deploy.

Nếu Performance dưới 100, xem mục Diagnostics/Opportunities, giảm kích thước ảnh/thumbnail, giữ width/height, không lazy-load ảnh LCP đầu, loại tài nguyên chặn render và đo lại. Không giảm nội dung hoặc bỏ accessibility chỉ để nâng điểm. Kết quả dao động theo thiết bị; chỉ ghi điểm đo được.

Kiểm tra thủ công: Tab/Shift+Tab, Enter, Escape, focus quay về link mở ảnh, focus nhìn rõ và không bị che, skip link, tên truy cập được của control, contrast, zoom 200%, reflow 320px/375px, touch target tối thiểu, reduced motion và thử screen reader nếu có. Lighthouse Accessibility 100 không chứng nhận đầy đủ WCAG 2.2 AA.

Ghi kết quả đo và từng mục keyboard/focus/contrast vào file dưới đây; không commit các report máy sinh ngoài ý muốn.

Tạo hoặc thay toàn bộ `PERFORMANCE_A11Y.md`:

```text
# Gallery Performance and Accessibility

Production URL: http://localhost:4174/gallery
Measured at: Pending
Browser and device mode: Pending
Performance score and report evidence: Pending
Accessibility automated score: Pending
Keyboard Tab Shift Tab Enter Escape: Pending
Dialog focus containment and focus return including deep links: Pending
Visible focus and skip link: Pending
Labels accessible names and contrast: Pending
Zoom 200 percent and reflow 320px 375px: Pending
Touch targets and reduced motion: Pending
Screen reader test if available: Pending
Remaining issues and fixes: Pending
```

**Kiểm tra:** Ghi lại số đo thật. Nếu chưa đạt, tiếp tục tối ưu và tạo commit perf/fix riêng trước khi ghi hoàn tất.

**Commit riêng trong GitHub Desktop:**

```text
docs(lab4-hw): record gallery performance and accessibility checks
```

### 45. Ghi checkpoint thực tế

Thay Pending bằng kết quả thật sau khi làm các bước kiểm tra; không điền Pass theo dự đoán.

Tạo hoặc thay toàn bộ `CHECKPOINTS.md`:

```text
# Homework Verification

| Check | Actual result | Evidence |
|---|---|---|
| Frontend unit tests | Pending | |
| Backend unit tests | Pending | |
| API acceptance tests | Pending | |
| Frontend lint and build | Pending | |
| Gallery category and photo URL deep link | Pending | |
| Dialog Escape, focus trap and focus return | Pending | |
| Back and Forward navigation | Pending | |
| 375px and zoom/reflow | Pending | |
| Lighthouse production Performance 100 target | Pending | |
| WCAG 2.2 AA manual checklist | Pending | |
| Keyboard, pointer and canceled gesture | Pending | |
| LIFO Undo and derived score | Pending | |
| Refresh and backend restart persistence | Pending | |
| Two-tab stale-version rejection | Pending | |
| Dossier routing and unknown ID | Pending | |
| Client/server appeal validation parity | Pending | |
| Visibility resync preserves form draft | Pending | |
| Server rejects expired appeals | Pending | |
| Network errors and request cleanup | Pending | |
```

**Commit riêng trong GitHub Desktop:**

```text
docs(lab4-hw): add homework verification checkpoints
```

### 46. Viết AI failure audit từ lỗi thật


Đề yêu cầu post-mortem architecture analysis. Đừng bịa prompt, log, ảnh hay commit hash. Trong audit dưới đây, ghi phần phân tích kiến trúc ngay; phần failure chỉ điền khi có lỗi thật và test/log tương ứng.

Tạo hoặc thay toàn bộ `AI_FAILURE_AUDIT.md`:

```text
# AI Failure Audit

## Architecture analysis

Gallery state is derived from category and photoId URL parameters.
Dialog synchronization preserves unrelated query parameters and native modal focus behavior.
Swipe score is derived from history. Undo removes the most recent history item and persists the result.
The server validates transitions and uses a version guard to prevent stale overwrites.
Appeal fields use Context with synchronous shared validation.
The SLA uses the absolute server deadline and estimated server clock offset.
Visibility changes request a fresh server timestamp; timer ticks do not decrement a stored counter.
The server independently rejects submissions whose deadlines have elapsed.
Resource reloads preserve dossier data and the active form draft.

## Verified failures

No verified failures recorded yet. Replace this line only when actual evidence exists.

## Failure entry template

### Failure title
Task and original AI prompt:
Original incorrect code:
Observed error and reproduction steps:
Test output or DevTools evidence:
Root cause and architecture impact:
Engineering fix:
Retest result:
Actual fix commit:

## Defense questions

Why is photoId not duplicated in local state?
Why does resetting every query parameter lose the category filter?
Why does Undo change both the displayed card and the derived score?
How does the server handle two tabs submitting the same version?
Why can aborting a POST not guarantee that a database write was canceled?
Why does counting interval ticks drift after a tab is suspended?
Why must the server enforce the deadline even when the UI disables Submit?
```

**Commit riêng trong GitHub Desktop:**

```text
docs(lab4-hw): add evidence-based architecture failure audit
```

### 47. Hoàn thành README và trạng thái task

Tạo README; sau đó tick task thực sự hoàn thành trong TASK_DECOMPOSITION.md.

Tạo hoặc thay toàn bộ `README.md`:

```text
# Lab 4 Homework

Student: Dang Nhu Phong — 24521329

## Modules

HW1: URL-driven photo/evidence gallery with a native dialog.
HW2: keyboard/pointer swipe queue, derived score and persistent LIFO Undo.
HW3: fictional dossier routes, synchronous Context form, derived matrix and SLA.

## Stack

React, Vite, React Router v7, Express 5, Mongoose 8 and MongoDB.

## Setup

Install dependencies separately in frontend and backend using npm install.
Copy backend/.env.example to backend/.env and set MONGODB_URI.
Start MongoDB or configure Atlas access for the current client.

Terminal 1: cd backend, then npm run dev.
Terminal 2: cd frontend, then npm run dev.
Open http://localhost:5174.

## Routes

/gallery?category=lab&photoId=lab1
/swipe
/dossier/himass
/dossier/tanvuu

## Checks

Frontend: npm test, npm run lint, npm run build.
Backend unit: npm test.
Backend HTTP: npm run test:api while the real server is running.
See CHECKPOINTS.md for measured results and AI_FAILURE_AUDIT.md for analysis.

## Demo limitations

There is no authentication. deckId is a browser demo identifier.
Case records are fictional classroom data; do not infer real allegations.
Clock offset is an estimate; server time is authoritative for submissions.
Client cancellation cannot roll back an already completed database write.
The Vite API proxy is for development; deployment needs API routing configuration.
Lighthouse scores and WCAG compliance must be verified rather than assumed.
```

**Kiểm tra:** GitHub Desktop Changes: chỉ chọn file README và task status. Sau khi đủ commit, kiểm tra History rồi tự bấm Push origin.

**Commit riêng trong GitHub Desktop:**

```text
docs(lab4-hw): document homework setup and verification
```

## I. Kiểm thử cuối và ảnh report

**SLA hết hạn:** dùng MongoDB Compass hoặc Atlas Data Explorer trong database demo, sửa deadlineAt của himass thành thời điểm đã qua. Reload dossier: timer về 00:00:00, Submit bị khóa. Để kiểm tra backend độc lập, gửi payload hợp lệ bằng PowerShell:

```powershell
$payload = @{
  reason = "Please review this fictional classroom appeal carefully."
  evidenceUrl = ""
  acknowledged = $true
} | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:3002/api/dossiers/himass/appeals `
  -Method Post -ContentType 'application/json' -Body $payload
```

Kết quả khi deadline đã qua phải là HTTP 409. Sau khi kiểm tra, đặt deadline demo mới trong tương lai nếu cần trình diễn; không sửa để bỏ server guard.

**Visibility:** nhập draft, để tab nền khoảng 1 phút rồi quay lại. Timer phải bám deadline thực tế, resync lại server, draft còn nguyên. Trình duyệt có thể throttle interval; việc tính delta tránh tích lũy sai lệch từ số tick. Thay đổi đồng hồ máy trong lúc tab đang mở vẫn có thể gây sai lệch tạm thời tới lần resync; không tuyên bố đồng hồ client hoàn toàn đáng tin.

**Mạng:** tắt backend, bấm Reload saved deck hoặc Resync; phải thấy lỗi, không có unhandled rejection. Bật lại rồi Reload. Với swipe POST bị lỗi không rõ đã lưu hay chưa, Reload trước khi thử lại. Giữ Slow 3G rồi chuyển dossier nhanh để quan sát request bị hủy.

| Figure đề xuất | Nội dung cần chụp |
|---|---|
| 1 | Gallery có category filter và grid |
| 2 | URL chứa category + photoId và native lightbox mở |
| 3 | Mobile 375px và focus indicator |
| 4 | Lighthouse production với điểm Performance thực tế |
| 5 | Swipe deck với Score/Reviewed và nút action |
| 6 | Sau Like → Pass → Undo, card và score phục hồi |
| 7 | MongoDB deck record và dữ liệu giữ sau restart |
| 8 | Dossier Himass/TanVuu với matrix và SLA |
| 9 | Appeal form lỗi validation và submission receipt |
| 10 | API trả 409 khi hết hạn |
| 11 | Unit/API tests, lint, build thực tế |
| 12 | GitHub Desktop History với các commit nhỏ |

Không cần dựng ảnh lỗi cũ nếu không có. Chỉ đưa lỗi đã quan sát được vào phần verified failures.

## J. Nguồn tra cứu chính thức

- React Router v7 useSearchParams: https://reactrouter.com/7.9.6/api/hooks/useSearchParams
- Native dialog và keyboard/focus behavior: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
- Mongoose 8 findOneAndUpdate và atomic update: https://mongoosejs.com/docs/8.x/docs/tutorials/findoneandupdate.html

## K. Danh sách commit để đối chiếu

1. `chore(lab4-hw): scaffold shared homework frontend`
2. `chore(lab4-hw): install router and frontend test script`
3. `chore(lab4-hw): initialize Express and Mongoose backend`
4. `chore(lab4-hw): ignore dependencies and local secrets`
5. `docs(lab4-hw): define homework engineering rules`
6. `docs(lab4-hw): decompose homework into atomic tasks`
7. `docs(lab4-hw): define swipe and appeal API contracts`
8. `test(lab4-hw): specify swipe and appeal domain contracts`
9. `feat(lab4-hw): implement shared validation and swipe transitions`
10. `test(lab4-hw): specify gallery filtering and absolute SLA time`
11. `feat(lab4-hw): derive gallery view from query parameters`
12. `feat(lab4-hw): calculate deadline delta and comparison matrix`
13. `feat(lab4-hw): add shared layout and homework routes`
14. `feat(lab4-hw): mount browser routing in StrictMode`
15. `chore(lab4-hw): configure API proxy and shared source access`
16. `feat(lab4-hw): handle HTTP errors and estimate server clock offset`
17. `feat(lab4-hw): add abortable resource loading and reload`
18. `feat(lab4-hw): add local gallery assets and metadata`
19. `feat(lab4-hw): add native dialog with URL-driven close and focus return`
20. `feat(lab4-hw): synchronize gallery filters and lightbox with URL`
21. `feat(lab4-hw): register lazy gallery route`
22. `style(lab4-hw): style semantic layouts and accessible gallery`
23. `test(lab4-hw): define API acceptance and persistence checks`
24. `feat(lab4-hw): define profile deck dossier and appeal models`
25. `feat(lab4-hw): seed profiles and fictional dossiers idempotently`
26. `feat(lab4-hw): initialize Express health and JSON error handling`
27. `feat(lab4-hw): persist swipe pushes and LIFO Undo atomically`
28. `feat(lab4-hw): validate appeals and enforce server deadlines`
29. `chore(lab4-hw): connect MongoDB before serving requests`
30. `chore(lab4-hw): document MongoDB environment configuration`
31. `feat(lab4-hw): save versioned swipe history and recover after errors`
32. `feat(lab4-hw): add swipe queue and derived scoreboard`
33. `feat(lab4-hw): support arrow keys and Backspace Undo`
34. `feat(lab4-hw): support pointer swipes and canceled gestures`
35. `feat(lab4-hw): register persistent swipe route`
36. `feat(lab4-hw): resynchronize SLA timer on visibility changes`
37. `feat(lab4-hw): define appeal context and consumer guard`
38. `feat(lab4-hw): bind appeal fields to synchronous context validation`
39. `feat(lab4-hw): submit validated appeals with guarded async state`
40. `feat(lab4-hw): render dossiers with SLA and comparison matrix`
41. `refactor(lab4-hw): preserve dossier drafts while resynchronizing time`
42. `feat(lab4-hw): register dynamic appeal dossier route`
43. `chore(lab4-hw): configure lint globals for domain tests`
44. `docs(lab4-hw): record gallery performance and accessibility checks`
45. `docs(lab4-hw): add homework verification checkpoints`
46. `docs(lab4-hw): add evidence-based architecture failure audit`
47. `docs(lab4-hw): document homework setup and verification`

Đây là checklist, không phải lệnh tạo hàng loạt commit. Tạo commit ở đúng thời điểm từng mục hoàn thành. Các commit fix/perf phát sinh thực tế được thêm đúng sau bước phát hiện lỗi, với message mô tả thay đổi thật.

