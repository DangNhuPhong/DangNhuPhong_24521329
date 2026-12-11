# API Lab 5 Homework

| Method và đường dẫn | Đầu vào | Thành công |
| --- | --- | --- |
| GET /api/health | — | 200 { ok } |
| GET /api/me | Bearer | 200 { uid } |
| GET /api/v2/reels | page mặc định 1, limit mặc định 20, tối đa 100 | 200 { items, total, page, limit } |
| GET /api/v2/reels/:id/telemetry | ObjectId | 200 { reelId, telemetry, source } |
| GET /api/v2/reels/:id/timeline | ObjectId | 200 { publication, clip, comparison } |
| PATCH /api/v2/reels/:id/endorse | Bearer | 200 { reelId, endorsements } |
| POST /api/v2/reels/:id/signatures | Bearer | 201 { reelId, endorsements } |
| GET /api/v2/chat/rooms/:roomId/messages | Bearer | 200 { items } |
| POST /api/v2/chat/rooms/:roomId/messages | Bearer, { text } | 201 { _id, roomId, text, senderUid, senderName, createdAt } |
| POST /api/v2/chat/pusher/auth | Bearer, { socket_id, channel_name } | 200 chữ ký Pusher |

Lỗi có dạng `{ error }`. Mã 400 cho input sai, 401 cho token thiếu/sai, 403 nếu kênh không được cấp quyền, 404 nếu thiếu dữ liệu, 409 nếu đã ký, 429 nếu vượt 100 lượt đọc reels/phút. Hai endpoint ký chia sẻ cùng unique index và giao dịch. UI dùng PATCH.
