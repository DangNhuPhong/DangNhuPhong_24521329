# AI Failure Audit

Ngày thực hiện: 11/12/2026, giờ Việt Nam.

Yêu cầu thực tế của người dùng: “thực hiện ex của lab6 theo guide.md, commit riêng từng bước bằng tài khoảng phongdang924@gmail.com”. Các mục bên dưới là lỗi phát hiện trong phần cài đặt được sinh cho yêu cầu này.

## 1. Adapter gọi MCP Client theo chữ ký cũ

- Đoạn sai: `client.callTool(params, undefined, options)` trong runner QA.
- Tái hiện: chạy `npm --prefix mcp-audit-server run typecheck` với SDK 2.5.0. TypeScript báo TS2554 vì `callTool` chỉ nhận một hoặc hai đối số.
- Nguyên nhân: runner dùng chữ ký ba đối số của SDK cũ.
- Sửa trong `0fb1566`: chuyển signal/timeout sang đối số thứ hai. Typecheck đã qua. Kiểm qua Inspector và Playwright MCP dùng cùng ranh giới JSON-RPC.

## 2. Lượt duyệt không trả được bản nháp đã thực thi

- Đoạn sai: runner tìm kết quả `stagePatch` chỉ trong `resumed.steps[].toolResults`.
- Tái hiện: test mock gọi 13 lượt audit, yêu cầu duyệt ở bước 14 rồi trả kết quả cuối ở bước 15. Test ban đầu nhận đúng 15 bước nhưng thiếu `draft`.
- Nguyên nhân: AI SDK chạy tool được duyệt trước bước generate tiếp theo. Kết quả ở phần tool messages của lượt resume.
- Sửa trong `0fb1566`: ghi nhận chính đối số từ lần tool thực thi sau duyệt và kiểm nội dung khớp với file, diff, giải thích đã hiển thị. [Ba test QA](mcp-audit-server/src/qaAgent.test.ts) đã qua, gồm hủy, duyệt và giới hạn lặp 15 bước.

## 3. Console báo thiếu favicon

- Tái hiện: mở fixture bằng Chrome DevTools MCP. Console báo HTTP 404 cho favicon mặc định khi HTML chưa có khai báo icon.
- Sửa trong `22bdb08`: thêm khai báo icon rỗng để browser không truy vấn file mặc định. Trace sau sửa ghi nhận API fixture trả 200 và console chỉ có thông điệp phát triển React. [Bằng chứng DevTools](evidence/chrome-devtools.txt)
