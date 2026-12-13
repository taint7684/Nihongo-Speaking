# P3 · Bài 0 và khung bài · 13/12/2026

config/curriculum.json, src/app/foundation.jsx, dialogues.jsx, practice.jsx và studio.jsx. scripts/validate-lot.js kiểm thêm kana, token, audio, 5 nhiệm vụ mỗi bài và nhãn bản nháp.

## Đã kiểm bằng test trên laptop

Khung 50 bài, số câu 9/8/3 trong Lô 1 và parser URL qua kiểm thử. Có theo dõi bước học, nhại và phát bản mẫu trước bản ghi.

Bộ kiểm chung P3–P8 trên Windows gồm npm test (38 đạt), npx playwright test --workers=1 (48 đạt trên Chromium và Pixel 5 mô phỏng), npm run validate:content, npm run test:backup, npm run test:rls, npx tsc --noEmit và npm run build đều qua. npm run lint có 75 cảnh báo và 0 lỗi. Vite cảnh báo kích thước gói và eval trong onnxruntime-web. Chưa chạy lại toàn bộ ma trận axe và zoom 200%.

## CHƯA xác nhận trên thiết bị thật và việc còn mở

Học trọn cả 5 bài, âm thanh thật, lỗi nhúng ngoài đời và duyệt giáo viên cùng chủ dự án. Chưa chứng minh tuyệt đối phạm vi từ, ngữ pháp và chống trùng giáo trình. Xem [gói duyệt](LOT-1-REVIEW.md).

Xem [mục 16](../docs/MUC-16.md) và [các vấn đề cần xác nhận](QUESTIONS.md). Chủ dự án đã xác nhận Google local và chạy SQL. Chưa kiểm HTTPS production, Brave, Edge, Safari, thiết bị vật lý hoặc đồng bộ hai máy. Chờ duyệt P3.
