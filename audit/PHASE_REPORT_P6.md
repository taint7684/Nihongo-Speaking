# P6 · Hội thoại · 13/12/2026

src/app/dialogues.jsx, content/lessons/01–05, scripts/validate-lot.js. Có D1–D4, cầu nối, biến cố, 3 tầng và ôn chặng.

## Đã kiểm bằng test trên laptop

Đồ thị qua validator. Các kịch bản đã kiểm đạt tỷ lệ tái dùng từ 30%. Playwright qua tầng 3 bằng tự xác nhận, không gọi API.

Bộ kiểm chung P3–P8 trên Windows gồm npm test (38 đạt), npx playwright test --workers=1 (48 đạt trên Chromium và Pixel 5 mô phỏng), npm run validate:content, npm run test:backup, npm run test:rls, npx tsc --noEmit và npm run build đều qua. npm run lint có 75 cảnh báo và 0 lỗi. Vite cảnh báo kích thước gói và eval trong onnxruntime-web. Chưa chạy lại toàn bộ ma trận axe và zoom 200%.

## CHƯA xác nhận trên thiết bị thật và việc còn mở

Chờ nói thật trên điện thoại. Tự xác nhận không đo được phát âm. Chưa có dữ liệu đã duyệt cho 50 bài, validator hiện xét biến cố đầu tiên cho tầng 3.

Xem [mục 16](../docs/MUC-16.md) và [các vấn đề cần xác nhận](QUESTIONS.md). Chủ dự án đã xác nhận Google local và chạy SQL. Chưa kiểm HTTPS production, Brave, Edge, Safari, thiết bị vật lý hoặc đồng bộ hai máy. Chờ duyệt P6.
