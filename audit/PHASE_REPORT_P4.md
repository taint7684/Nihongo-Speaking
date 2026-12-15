# P4 · Phản xạ và Hôm nay · 13/12/2026

src/app/cards.jsx, prototype.jsx, src/lib/course.js, scripts/lock-sha.js. Có sáu cách chọn thẻ, FSRS, phiên ba độ dài, thẻ từ và mốc kiểm tra.

## Đã kiểm bằng test trên laptop

Kiểm thử gợi ý 10 câu, để sau, mốc 8/10, năm vòng 50 câu bằng reducer và độ trễ. Buổi 30 phút dùng đồng hồ mô phỏng, chặn API.

Bộ kiểm chung P3–P8 trên Windows gồm npm test (38 đạt), npx playwright test --workers=1 (48 đạt trên Chromium và Pixel 5 mô phỏng), npm run validate:content, npm run test:backup, npm run test:rls, npx tsc --noEmit và npm run build đều qua. npm run lint có 75 cảnh báo và 0 lỗi. Vite cảnh báo kích thước gói và eval trong onnxruntime-web. Chưa chạy lại toàn bộ ma trận axe và zoom 200%.

## CHƯA xác nhận trên thiết bị thật và việc còn mở

Chưa đo tỷ lệ thời gian nói hoặc chạy đủ 30 phút thật. 900 câu cũ ngoài Lô 1 chưa chuẩn hóa nhóm A/B/C. Chưa khóa chính thức. Sau hai lượt duyệt mới tạo biên bản config/lot-1.approval.json với sha256 và hai mục teacher, owner có decision approved, date YYYY-MM-DD, evidence. Chạy node scripts/lock-sha.js một lần cho đúng phiên bản.

Xem [mục 16](../docs/MUC-16.md) và [các vấn đề cần xác nhận](QUESTIONS.md). Chủ dự án đã xác nhận Google local và chạy SQL. Chưa kiểm HTTPS production, Brave, Edge, Safari, thiết bị vật lý hoặc đồng bộ hai máy. Chờ duyệt P4.

## FINAL v3 · 14/12/2026
1. Bổ sung partners-01, cầu nối, biến cố, 404 MP3 tổng cộng. Phiếu Can-do trong bài, xác nhận theo bản ghi phản xạ, kiểm tra mốc 7 ngày tại src/lib/lesson-gate.js.
2. scripts/test-speaking-build.mjs chạy build thật chặn AI, tự xác nhận 8 lượt tầng 3 sau nhập sai. Validator qua ở Lô 1. D3 từ bài 20.
3. lint 75 cảnh báo, 0 lỗi. tsc, build, validate:content, test:backup qua. 56 Vitest, 63 Playwright qua (chế độ tương thích). Đã xem audit/v3/p4-sheet.png, axe không serious/critical.
4. CHỜ chủ dự án thử điện thoại, nói tầng 3, từ chối mic, nghe lại và xác nhận từng ý.
5. Chưa xác nhận loa thật, chưa gắn tự động từng lượt nhập vai với từng ý. Chưa nghiệm thu nhiệm vụ tích hợp 10 bài.
6. Tiếp tục phần độc lập P5.
