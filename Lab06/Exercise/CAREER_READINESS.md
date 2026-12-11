# Minh chứng kỹ năng

| Năng lực | Hiện vật | Cách chứng minh |
| --- | --- | --- |
| Type safety ở biên dữ liệu | [PostSchema](web/src/types/post.ts), [HTTP helper](web/src/lib/request.ts), [mergePosts](web/src/hooks/mergePosts.ts) | Vitest bác URL và ngày sai định dạng, xử lý HTTP 401/500, hợp nhất snapshot đến chậm với delta lặp và ổn định thứ tự khi thời gian bằng nhau. |
| Thiết kế API và dữ liệu | [Hợp đồng media](api/src/contracts.ts), [ký PUT](api/src/media.ts), [xác minh trước publish](api/src/publish.ts) | [Kiểm thử HTTP](api/src/app.test.ts) cho thấy Bearer guard chạy trước ghi dữ liệu, file quá 5 MiB bị chặn và presign bao gồm ba header. [Kiểm thử finalize](api/src/publish.test.ts) kiểm quyền sở hữu, ETag và đường xử lý duplicate key với adapter mô phỏng. |
| Kiểm chứng công cụ AI và accessibility | [MCP Inspector](evidence/mcp-inspector.txt), [Playwright MCP](evidence/playwright-button-fixture.txt), [test QA](mcp-audit-server/src/qaAgent.test.ts) | So sánh finding tĩnh với tên điều khiển thực tế trong browser, kiểm yêu cầu duyệt đúng diff và giữ ngân sách tổng 15 bước qua lần chạy lại bằng mock model. |
