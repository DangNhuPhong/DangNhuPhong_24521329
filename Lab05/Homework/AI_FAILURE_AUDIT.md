# AI Failure Audit

Prompt thật dùng làm yêu cầu triển khai:

> thực hiện hw lab 5 theo file guide.md, commit từng bước bằng tài khoảng phongdang924@gmail.com

Các snippet dưới là ví dụ lỗi được đưa vào đối chiếu theo nhóm mà đề yêu cầu. Nhật ký ghi rõ ca nào chạy với hệ thống kiểm thử.

| Nhóm đối chiếu | Snippet lỗi và cách nhận diện | Nguyên nhân | Thay đổi và kiểm tra lại |
| --- | --- | --- | --- |
| Socket theo tin nhắn | `useEffect(connect, [roomId, messages])`. Gửi hơn 20 tin và đổi phòng, đếm kết nối theo tab. | Dependency đổi sau mỗi lần render danh sách tin. | [RealtimeProvider](frontend/src/context/RealtimeProvider.jsx) sở hữu Pusher theo phiên, [useRealtimeRoom](frontend/src/hooks/useRealtimeRoom.js) sở hữu subscription theo phòng. Bộ kiểm thử Chrome theo dõi kết nối và đóng khi rời route/đăng xuất. |
| Firebase v8 namespace | `firebase.auth().signInWithPopup(provider)`. Kiểm tra build với import từ SDK modular. | Bundle modular cung cấp hàm Auth riêng, và Bearer là ID token của người dùng. | [firebase.js](frontend/src/lib/firebase.js) và [AuthProvider](frontend/src/context/AuthProvider.jsx) dùng `initializeApp`, `getAuth`, `onAuthStateChanged`, `signInWithPopup`. Build và guard 401 đã chạy. |
| Callback Mongoose | `Model.findById(id, callback)`. Kiểm tra đường truy vấn ký và lỗi giữa insert và tăng counter. | API Mongoose hiện tại dùng promise. Thay đổi riêng lẻ có thể bỏ lại signature khi cập nhật thất bại. | [endorse.js](backend/endorse.js) await trong transaction và dùng tùy chọn `returnDocument: 'after'`. Ca 10 request và rollback chạy trên replica set cục bộ. |
| UI package lỗi thời | `import SwipeableDrawer from 'material-ui/SwipeableDrawer'`. Đối chiếu package tree và đo drawer trong viewport rộng với container hẹp. | Drawer dựa vào viewport hoặc package cũ có thể bỏ qua chiều rộng container và quản lý focus. | [Chat.css](frontend/src/styles/Chat.css) dùng container query, [ChatPage](frontend/src/pages/ChatPage.jsx) chuyển focus tới tiêu đề phòng. Chạy ở 599, 600 và 601 px. |
| Mutation bỏ qua consent | `await requestUserInteraction(showPreview); stage(preview)`. Thử Hủy, Escape, abort hoặc runtime trả true mà chưa mở preview. | Chờ promise kết thúc chưa chứng minh người dùng đã chọn Tạo bản nháp. | [draftTool.js](frontend/src/agent/draftTool.js) đòi kết quả đồng ý từ runtime và xác nhận trực tiếp trong preview. Test kiểm tra hủy/abort, field dư và hai lời gọi đồng thời. |
