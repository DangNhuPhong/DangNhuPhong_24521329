# Quy tắc dự án

- Reducer thuần, tách context state và dispatch. Lọc và phân trang từ dữ liệu đã tải ngay trong render.
- Dọn fetch, observer, video frame callback, WebMCP registration và subscription khi đổi dữ liệu hoặc rời trang.
- Mỗi tab chat đã đăng nhập dùng một kết nối WebSocket. MongoDB lưu tin trước khi Change Stream chuyển tới kênh riêng của phòng.
- API xác minh Firebase ID token và dựa trên UID đã xác minh. MongoDB dùng replica set hoặc Atlas.
- Tool đọc chỉ truy cập API định trước. Tool tạo bản nháp cần xác nhận rõ ràng từ người dùng. Render nội dung nhập dưới dạng text.
- Credential và cấu hình riêng nằm trong biến môi trường. Chỉ cấu hình client công khai dùng tiền tố VITE_.
