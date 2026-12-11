# Lab 06 Exercise

Bảng tin bằng chứng cho hai người chơi mô phỏng Himass và TanVuu. React 19 và TypeScript strict kiểm tra dữ liệu tại biên HTTP và Pusher bằng Zod. Express 5 quản lý bài đăng trong MongoDB và cung cấp luồng tải ảnh. Hai công cụ MCP v2 kiểm tra mã nguồn và JSX.

## Cài đặt

Cài Node.js 24, đổi thư mục đến `Lab06/Exercise` và chạy các lệnh sau.

```powershell
npm --prefix web ci
npm --prefix api ci
npm --prefix mcp-audit-server ci
```

### Demo bằng dữ liệu mô phỏng

Mở hai terminal ở thư mục này và chạy mỗi lệnh ở một terminal.

```powershell
npm --prefix api run fixture
npm --prefix web run dev
```

Mở [bảng tin](http://localhost:5177) và [health check qua Vite](http://localhost:5177/api/health). Terminal API phục vụ fixture đọc ở cổng 3006 và giữ các route ghi sau Bearer guard. Stories và trạng thái Xác minh trên giao diện đều ghi rõ là mô phỏng.

### Tích hợp dịch vụ test

1. Sao chép `web/.env.example` và `api/.env.example` thành `.env` ở từng package. Bật Firebase Email/Password và dùng cùng project ID cho public config của web và Firebase Admin. Đặt credential ADC ngoài Git và trỏ `GOOGLE_APPLICATION_CREDENTIALS` đến tệp đó.
2. Dùng MongoDB Atlas hoặc replica set cho change stream. Điền cấu hình Pusher của cùng một app ở frontend và backend. Chạy một tiến trình API làm worker. Sau khi cấu hình, chạy `npm --prefix api run seed` một lần và `npm --prefix api run dev` thay cho fixture.
3. Giữ bucket S3 private và cấp AWS credentials qua chuỗi mặc định. Cho backend ghi `staging/`, đọc metadata/object staging và ghi `public/`. Quyền liệt kê bucket thích hợp giúp S3 phân biệt object staging chưa tồn tại với lỗi quyền. Bật CDN HTTPS với quyền đọc giới hạn ở `public/`. Đặt lifecycle dọn staging và theo dõi object công khai mồ côi. Ví dụ quy tắc CORS cho bucket test dùng origin `http://localhost:5177`, method `PUT` và headers `Content-Type`, `If-None-Match`.
4. Mở hai tab, đăng nhập bằng tài khoản test và tạo một bài. Kiểm tra card chỉ xuất hiện một lần mỗi tab và không phát sinh GET sau từng event. Dùng ảnh test để kiểm tra PUT trực tiếp, tiến độ, hủy, thử finalize lại, upload ID thuộc user khác và avatar multipart.

Kết quả `npm audit --omit=dev` ngày 11/12/2026 ghi hai mục critical cho chuỗi Mongoose/MongoDB driver. Giữ Mongoose 8 theo đề. Dùng fixture cho demo trong môi trường hiện tại và đánh giá hướng nâng cấp trước khi triển khai với dữ liệu thật. [Advisory SRV](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c) · [Advisory timeout](https://github.com/advisories/GHSA-77w5-j825-v4qm) · [Advisory OIDC](https://github.com/advisories/GHSA-c5cf-gf4q-92vj)

### Ranh giới API

| Route | Dữ liệu gửi | Kết quả |
| --- | --- | --- |
| `GET /api/v2/posts` | Công khai | `{ items }` gồm 20 bài mới nhất, sort theo ngày và ID |
| `POST /api/v2/media/sign` | Bearer và `{ mimeType, size }` | `{ uploadId, uploadUrl, expiresIn }` |
| `PUT uploadUrl` | File, `Content-Type`, `If-None-Match: *`; trình duyệt tính độ dài | S3 ghi vào staging trong thời hạn chữ ký |
| `POST /api/v2/posts` | Bearer và `{ caption, uploadId? }` | Bài đăng `201` hoặc `200` khi thử lại cùng upload ID |
| `POST /api/v2/media/avatar` | Bearer và multipart field `avatar` | `201 { mediaUrl }` |

Model `Upload` giữ chủ sở hữu, key, kích thước, MIME và hạn xác minh. API kiểm metadata và chữ ký nhị phân ở staging, dùng ETag làm điều kiện đọc/copy, sau đó trả URL CDN từ model `Post`. Unique index trên upload ID bảo vệ tạo bài đồng thời. JPEG, PNG và WebP được giới hạn 5 MiB. Ký ảnh giới hạn 5 bản ghi còn hạn theo UID trong cấu hình một API. Avatar qua Multer có giới hạn dung lượng, tần suất và số request đồng thời. Môi trường nhiều replica API cần bộ giới hạn chia sẻ.

### MCP và QA

Trong `mcp-audit-server`, chạy `npx @modelcontextprotocol/inspector node --import tsx src/index.ts`. List tools và gọi `check_env_leaks`, `audit_wcag_buttons` với `{"scope":"web"}` hoặc `{"scope":"api"}`. Các finding trả file, dòng và mã quy tắc. Log chẩn đoán đi qua stderr để giữ stdout cho JSON-RPC.

Để chạy QA, điền `GOOGLE_GENERATIVE_AI_API_KEY`, `QA_MODEL_ID` và đường dẫn tuyệt đối đến CLI JS của `@playwright/mcp` trong `mcp-audit-server/.env`. Khởi động demo fixture và chạy `npm --prefix mcp-audit-server run qa`. CLI in diff để người dùng duyệt. Chấp nhận tạo bản nháp trong phiên. Người dùng có thể áp bản nháp đã xem trong editor rồi chạy lại các kiểm tra.

Để chụp lại bằng chứng, mở Playwright MCP với `npx -y @playwright/mcp --headless --isolated --allowed-origins http://localhost:5177`, chạy `browser_navigate` và `browser_snapshot`. Chrome DevTools MCP mở cùng địa chỉ bằng profile riêng, đo trace khi reload và kiểm console/network. Xem [checkpoints](CHECKPOINTS.md) để biết phạm vi từng bản đo.

## Kiểm tra và bảo vệ

```powershell
foreach ($package in 'web','api','mcp-audit-server') {
  npm --prefix $package run typecheck
  npm --prefix $package run lint
  npm --prefix $package test
}
npm --prefix web run build
Push-Location web
npx playwright install chromium
npm run test:e2e
Pop-Location
```

- Phút 1. Trình bày sign → PUT → finalize và dùng Network để chỉ ra hai request JSON nhỏ cùng request binary tới S3.
- Phút 2. Bỏ accessible name của một nút fixture, so sánh snapshot trước và sau khi sửa rồi chạy lại test bàn phím.
- Phút 3. Dùng Git để tìm commit sửa lỗi. Giải thích vì sao merge snapshot/delta theo ID, vì sao metadata của Multer cần kiểm tiếp chữ ký ảnh và vì sao QA giữ chung 15 bước qua lượt duyệt.
