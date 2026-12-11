# Kiểm tra HW Lab 5

Ngày 11/12/2026. Node 24.24.0, MongoDB replica set 8.3.16 cục bộ, Chrome 158.0.8127.108.

| Checkpoint | Kết quả |
| --- | --- |
| State và build | 6 test frontend qua. Reducer nhận state đã freeze và reset trang. Test selector bao phủ bộ lọc giao nhau, trang cuối và kết quả rỗng. Chrome kiểm tra đổi trang và lọc về trang đầu. Lint và Vite build qua. |
| Reels | Chrome phát một video tại một thời điểm trong phép kiểm thử, pause/seek chuyển HUD sang DESYNC theo mẫu đã seed. CSS ticker dừng với reduced motion. FFprobe đo video tổng hợp 480 frame/8 giây. Chrome qua 70 frame callback báo 60 FPS, median khoảng 16,67 ms giữa các mốc media. |
| Seed và endorse | 4 test backend qua khi bật replica set. Seed hai lần giữ 4 reel và giữ counter. 10 request cùng UID chia qua PATCH và POST cho 1 thành công, 9 phản hồi 409, 1 signature và counter tăng 1. UID thứ hai tăng thêm 1. ID hợp lệ chưa có và lỗi mô phỏng giữa insert và cập nhật đều giữ nguyên dữ liệu. Firebase verifier trong bài test được giả lập. |
| API đọc | ID sai trả 400, reel thiếu trả 404, timeline theo ngày trả `deltaMs: null`; yêu cầu thứ 101 qua nhóm GET trả 429. |
| Copilot | Chrome liệt kê 3 tool WebMCP qua `document.modelContext.getTools()`. Hai tool đọc trả dữ liệu nguồn demo và timeline có `deltaMs: null` trong bài test mô phỏng runtime. Escape không tạo bản nháp, nút Tạo bản nháp tạo đúng một bản. Sau khi rời route, registry kiểm thử còn 0 tool. Test Node kiểm tra field dư, abort và gọi đồng thời. |
| Chat | Chrome gửi 21 tin qua hai tab bằng phiên đăng nhập và giao thức Pusher mô phỏng. Mỗi tab mở một WebSocket, giữ kết nối khi đổi phòng và đóng khi đăng xuất/rời route. Tin chỉ xuất hiện một lần và phân theo phòng. Test MongoDB riêng kiểm tra kênh ngoài danh sách trả 403, tin được lưu trước khi Change Stream phát, thử lại một lượt phát lỗi. |
| Accessibility | Drawer hiện ở 599 và 600 px, ẩn nút drawer ở 601 px, Enter chọn phòng và đưa focus đến tiêu đề. Nút phòng đạt ít nhất 44 × 44 px. Tương phản bubble 15,77:1, timestamp 9,88:1. Lighthouse Accessibility 100/100 trên route `/chat` ở chế độ khách của bản build production cục bộ. |
| Production | Express phục vụ `/chat`, `/reels`, `/copilot`, `/llms.txt`, `/robots.txt`, và giữ JSON 404 cho API. Health cũng chạy qua Vite proxy. Đã kiểm tra đọc kết nối Atlas. Tài khoản Render cần đăng nhập để tạo dịch vụ HTTPS. Google OAuth, Pusher thật giữa hai tab và Lighthouse trên URL HTTPS còn chờ xác minh. |

[Data demo](backend/data/demoReels.js) · [Test tích hợp](backend/lab5.integration.test.js) · [Blueprint Render](render.yaml) · [Code contract](../Lab%205%20Web.pdf#page=29)
