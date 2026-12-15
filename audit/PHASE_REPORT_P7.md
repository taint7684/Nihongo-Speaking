# P7 · Đọc và tả tranh · 13/12/2026

src/app/visual.jsx, studio.jsx và tests/e2e/reading.spec.ts. Bổ sung gợi ý sau 3 giây tín hiệu nhỏ trong lúc ghi. Có 4 mức trên cùng cảnh.

## Đã kiểm bằng test trên laptop

Kiểm tra TTS mô phỏng phát, tạm dừng, tiếp tục, nghe lại, tua theo câu, ẩn tab và thiếu giọng Nhật. Có kiểm tra phóng to ảnh.

Bộ kiểm chung P3–P8 trên Windows gồm npm test (38 đạt), npx playwright test --workers=1 (48 đạt trên Chromium và Pixel 5 mô phỏng), npm run validate:content, npm run test:backup, npm run test:rls, npx tsc --noEmit và npm run build đều qua. npm run lint có 75 cảnh báo và 0 lỗi. Vite cảnh báo kích thước gói và eval trong onnxruntime-web. Chưa chạy lại toàn bộ ma trận axe và zoom 200%.

## CHƯA xác nhận trên thiết bị thật và việc còn mở

Cần kiểm giọng thật, ngưỡng im lặng trong môi trường ồn và nguồn quyền sử dụng ảnh JPG trong public/scenes. Nhãn SVG trong dữ liệu cũ không chứng minh quyền ảnh thực tế.

Xem [mục 16](../docs/MUC-16.md) và [các vấn đề cần xác nhận](QUESTIONS.md). Chủ dự án đã xác nhận Google local và chạy SQL. Chưa kiểm HTTPS production, Brave, Edge, Safari, thiết bị vật lý hoặc đồng bộ hai máy. Chờ duyệt P7.

## Rà soát FINAL v3 · 14/12/2026
6 cổng trên build. CHỜ người nghe bài 25 và 50. Hai bài kiểm tra nói đi đến phần tự đánh giá bằng tự xác nhận.
62 Vitest và 63 Playwright tương thích qua, lint 75 cảnh báo, tsc/build/backup/validate qua. Sau chỉnh nhãn lưu âm thanh và kiểm ô chọn bản ghi, build và smoke qua. Đã xem audit/v3/p7-review.png.
Tả tranh mở mức tại 1/19/21/31. Có 5 SVG gốc trong scene.jsx, thiếu 20 bộ. Chưa thử mic thật. Chuyển phần độc lập P8.
