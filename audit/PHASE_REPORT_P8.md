# P8 · Luyện nói và AI · 13/12/2026

src/app/talk.jsx, src/lib/speech-pcm.js, api/conversation.js, speaking.json, scripts/test-rls.js. 25 nhiệm vụ, hai mẫu mỗi nhiệm vụ, tổng kết 5 câu, 4 lượt lịch sử Free Talk, âm thanh PCM tối đa 60 giây, phản hồi có mẫu và lỗi cấu trúc.

## Đã kiểm bằng test trên laptop

AI tắt chặn API, khách 403, người khác bị chặn, hạn mức theo phút và ngày, timeout giả lập, JSON lỗi và mẫu trong cùng phản hồi. PGlite chạy migration hai lần. Chủ dự án xác nhận SQL, Google local và tạo hai khóa.

Bộ kiểm chung P3–P8 trên Windows gồm npm test (38 đạt), npx playwright test --workers=1 (48 đạt trên Chromium và Pixel 5 mô phỏng), npm run validate:content, npm run test:backup, npm run test:rls, npx tsc --noEmit và npm run build đều qua. npm run lint có 75 cảnh báo và 0 lỗi. Vite cảnh báo kích thước gói và eval trong onnxruntime-web. Chưa chạy lại toàn bộ ma trận axe và zoom 200%.

## CHƯA xác nhận trên thiết bị thật và việc còn mở

Chưa kiểm API thật, 429 thật, timeout thật, Vercel, tỷ lệ nói 65%, kiểm soát từ vượt bài, đối chiếu hai lần ghi và duyệt toàn bộ mẫu. Chưa có cache phản hồi hay thử lại cùng provider. Chưa xác minh mức miễn phí trên tài khoản cá nhân.

Xem [mục 16](../docs/MUC-16.md) và [các vấn đề cần xác nhận](QUESTIONS.md). Chủ dự án đã xác nhận Google local và chạy SQL. Chưa kiểm HTTPS production, Brave, Edge, Safari, thiết bị vật lý hoặc đồng bộ hai máy. Chờ duyệt P8.
