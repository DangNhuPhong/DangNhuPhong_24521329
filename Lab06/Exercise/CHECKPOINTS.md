# Checkpoints Lab 06

Ngày kiểm tra: 11/12/2026 (giờ Việt Nam).

| Phần | Đã kiểm tra | Chờ môi trường tích hợp |
| --- | --- | --- |
| Sprint 1 | Fixture proxy trả health `ok` và hai bài theo ngày giảm dần. Playwright kiểm Tab/Enter/Escape, focus, bài rỗng, lỗi HTTP 500 và caption HTML dạng text. Vitest kiểm merge khi snapshot đến trễ, delta lặp và watcher teardown bằng cursor mô phỏng. [Snapshot](evidence/playwright-feed.txt) | Đăng ký/đăng nhập Firebase thật và hai tab nhận Pusher delta khi ghi MongoDB replica set. |
| Sprint 2 | Kiểm HTTP 400/401, presign đủ ba header, thời hạn chữ ký 120 giây, avatar PNG nhỏ, MIME giả, file quá 5 MiB và nhiều file. Kiểm ownership, ETag, upload chưa xong và finalize đồng thời bằng adapter mô phỏng. [Kiểm thử HTTP](api/src/app.test.ts) · [Test finalize](api/src/publish.test.ts) | PUT lên S3 thật, CORS, thử URL hết hạn và kiểm tiến độ/hủy/retry trên mạng thật. |
| Sprint 3 | Inspector liệt kê đúng hai tool. Audit JSX báo finding với structuredContent và `isError: true`. Fixture nút hiện tên sau khi thêm nhãn. Test mock model kiểm hủy, duyệt đúng diff và ngân sách tổng 15 bước. [Inspector](evidence/mcp-inspector.txt) · [Nút trước và sau](evidence/playwright-button-fixture.txt) · [Test duyệt](mcp-audit-server/src/qaAgent.test.ts) | Chạy QA với model Gemini được cấp API key. |
| Exercise 3.1–3.2 | Typecheck và lint cả ba package, 34 test Vitest, web build và 4 bài Playwright E2E. [Workflow](../../.github/workflows/lab06-exercise-ci.yml) · [Minh chứng kỹ năng](CAREER_READINESS.md) · [AI audit](AI_FAILURE_AUDIT.md) | Workflow run trên GitHub sau khi có push/PR. |

Chrome DevTools MCP đo một lượt reload Vite dev với fixture. LCP **3.374 giây**, CLS **0,00**, TTFB **48 ms**. Request snapshot thứ nhất được hủy trong chu kỳ kiểm tra của React Strict Mode và request kế tiếp trả **200**. Báo cáo gồm console và các request đã quan sát. Lượt đo chỉ có điều hướng, nên INP để trống. [Báo cáo DevTools](evidence/chrome-devtools.txt) · [Trace nén](evidence/chrome-feed.json.gz)

Lighthouse Accessibility đạt **100/100** trên fixture localhost, vượt mốc 95. Playwright E2E kiểm bổ sung khả năng điều khiển bằng bàn phím và focus quay về nút mở dialog. [Báo cáo Lighthouse](evidence/lighthouse-accessibility.json)

Node 24.24.0, React 19.3.1, Express 5.3.0, Mongoose 8.24.13, Multer 2.5.0, MCP SDK 2.5.0, Inspector 1.0.8 CLI, Vitest 5.1.2, Playwright Test 1.66.0, Chrome 158.0.8127.108 và Lighthouse 12.8.2. [Phiên bản browser MCP](evidence/browser-versions.txt)
