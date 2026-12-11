# Lab 5 Homework

Đặng Như Phong · 24521329

| Route | Thao tác demo |
| --- | --- |
| `/reels` | Cuộn và lọc theo tuyển thủ/vòng đấu. Kéo thanh thời gian để xem HUD đổi mẫu. Đăng nhập Google rồi ký và thử gửi lại. |
| `/copilot` | Chọn reel, đọc telemetry và đối chiếu timeline. Nhập tóm tắt, mở preview rồi thử Hủy và Tạo bản nháp. |
| `/chat` | Đăng nhập Google trong hai tab. Gửi tin, đổi qua lại giữa Community Appeal Hub và Hẹn Hò Nhưng Không Yêu, rồi đăng xuất. |

[Repo GitHub](https://github.com/DangNhuPhong/DangNhuPhong_24521329) · [API contract](API_CONTRACT.md) · [Đề Lab 5 và code contract, trang PDF 19–21 và 29–32](../Lab%205%20Web.pdf#page=29) · [Kết quả kiểm tra](CHECKPOINTS.md)

## Chạy cục bộ

Dùng Node 24, MongoDB replica set hoặc Atlas, Firebase có Web App và Google sign-in, cùng một Pusher Channels app cho frontend và backend. Từ `Lab05/Homework` chạy:

```powershell
npm --prefix frontend ci
npm --prefix backend ci
Copy-Item frontend/.env.example frontend/.env
Copy-Item backend/.env.example backend/.env
```

Bật Google trong Firebase Authentication và thêm `localhost` vào Authorized domains. Lưu credential Firebase Admin ngoài repository và đặt đường dẫn tuyệt đối ở `GOOGLE_APPLICATION_CREDENTIALS`. Điền thông tin Firebase/Pusher công khai vào `frontend/.env` và thông tin máy chủ vào `backend/.env`. Dùng cùng `MONGODB_DB` khi seed và chạy backend.

```powershell
Set-Location backend
node seedReels.js
npm run dev
```

Trong terminal thứ hai, từ `Lab05/Homework`, chạy `npm --prefix frontend run dev`. Truy cập `http://localhost:5176`. Vite chuyển `/api` sang Express tại cổng 3004.

## Production

[Blueprint Render](render.yaml) nằm ở `Lab05/Homework/render.yaml`. Chọn đường dẫn này và nhánh `codex/lab5-homework` khi thêm Blueprint trên Render. Dùng các biến trong hai file `.env.example`, đặt `SERVE_FRONTEND=true` và dùng port do host cấp. Thêm Secret File `firebase-admin.json` để khớp đường dẫn `/etc/secrets/firebase-admin.json`, thêm domain deploy vào Firebase Authorized domains và cấp cho host kết nối tới Atlas. Seed đúng DB của service trước khi demo. Khi có nhiều instance, bật `CHAT_STREAM_ENABLED=true` ở một instance để xử lý Change Stream.

Có thể thử bản build cùng origin bằng `npm --prefix frontend run build`, đặt `SERVE_FRONTEND=true` và chạy `npm --prefix backend start`. Kiểm tra `/api/health`, tải lại trực tiếp `/chat` và mở `/llms.txt`, `/robots.txt`.

URL HTTPS production sẽ được điền sau khi dịch vụ Render được tạo và có biến môi trường.

## Dữ liệu và tương thích

- Ngày công bố lấy từ thông báo PUBG. Clip demo có thể chỉ có playhead tương đối. Timeline trả `deltaMs: null` khi thiếu hai mốc cùng độ chính xác. [Thông báo PUBG ngày 23/09/2026](https://pubg.com/zh-cn/news/11155)
- Ba clip của Exercise phục vụ minh họa UI. Các nhãn vòng đấu và tuyển thủ, telemetry và baseline trong seed là mô phỏng. `pacing-60fps.mp4` là video tổng hợp 60 FPS dùng để đo playback.
- Tool WebMCP đăng ký qua `document.modelContext` hoặc API preview trên `navigator.modelContext`. Nếu runtime có `requestUserInteraction`, tool chuyển callback xác nhận cho runtime. Các phiên bản khác mở dialog của trang. Trang cũng có các nút để thao tác trên trình duyệt phổ thông. [Tài liệu WebMCP của Chrome](https://developer.chrome.com/docs/ai/webmcp/updates)
- Backend dùng Mongoose 9.13.4 do npm audit đánh dấu driver của nhánh Mongoose 8 có advisory mức nghiêm trọng. Schema, transaction, unique index và hợp đồng HTTP vẫn theo yêu cầu bài. Frontend dùng riêng hai module Firebase App và Auth tương ứng Firebase 11.10, do bài chỉ dùng Authentication.
- Hàm băm dấu ký dùng Firebase UID để một tài khoản chỉ ký một lần cho mỗi reel kể cả khi IP thay đổi. Hai route ký chạy chung một transaction và unique index.

## Kiểm tra

```powershell
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix backend test
```

Để chạy thêm kiểm thử tích hợp, đặt `LAB5_TEST_MONGODB_URI` tới replica set kiểm thử. Test tạo DB ngẫu nhiên `lab5_test_...` và dọn chính DB đó sau khi chạy. Bộ test dùng verifier và đích phát Pusher giả lập, MongoDB thật chịu trách nhiệm cho transaction và Change Stream.
