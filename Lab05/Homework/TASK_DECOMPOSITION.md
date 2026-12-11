# Các bước và điều kiện nghiệm thu

| Bước | File hoặc thư mục chính | Điều kiện nghiệm thu |
| --- | --- | --- |
| 01 | frontend, backend, .gitignore | Cài được từ lockfile, bỏ qua credential |
| 02 | project-rules.md, API_CONTRACT.md | Payload và mã lỗi rõ ràng |
| 03 | server.js, vite.config.js, .env.example | Health qua proxy sau khi DB kết nối |
| 04 | App.jsx, context, lib/api.js | Ba route và reducer reset page |
| 05 | AuthProvider.jsx, verifyFirebaseToken.js | Google sign-in, sign-out, guard 401 |
| 06 | EvidenceReel.js, seedReels.js, routes/reels.js | Seed lặp lại giữ counter, mẫu có nguồn |
| 07 | useReels.js, reelFilters.js | Lọc giao nhau, chia trang và hủy tải |
| 08 | ReelsFeed.jsx, ReelCard.jsx | Scroll snap, tối đa một video chạy |
| 09 | RecoilTelemetryHud.jsx, telemetry.js | HUD theo playhead và ngưỡng FPS |
| 10 | AppealSignature.js, routes/reels.js | Hai endpoint dùng chung giao dịch và unique index |
| 11 | routes/reels.js, timeline.js | API đọc chung hạn mức và giữ độ chính xác nguồn |
| 12 | useEvidenceTools.js, webmcpRegistry.js | Hai tool đọc và gỡ theo route |
| 13 | AppealPreviewDialog.jsx, draftTool.js | Chỉ xác nhận mới tạo bản nháp |
| 14 | public/llms.txt, public/robots.txt | Hai tài liệu công khai |
| 15 | Message.js, routes/chat.js, rooms.js | Guard và history ghi đúng phòng |
| 16 | changeStream.js | Chỉ insert, kênh riêng từng phòng, khôi phục và teardown |
| 17 | RealtimeProvider.jsx, useRealtimeRoom.js | Một WebSocket, gộp theo ID |
| 18 | ChatPage.jsx, Chat.css | Drawer theo container và focus khi chọn phòng |
| 19 | app.js, README.md | Express phục vụ build cùng origin |
