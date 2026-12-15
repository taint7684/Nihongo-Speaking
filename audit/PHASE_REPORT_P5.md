# P5 · Ngữ pháp · 13/12/2026

src/app/grammar.jsx, src/lib/course.js. Thêm mic và Whisper vào Nói điều kiện, tổng đã nắm và vững, cặp dễ nhầm, lịch hạ bậc 1/3/7 ngày.

## Đã kiểm bằng test trên laptop

Bảng 9 mục × 12 cột khớp generator, có test 2 ngày, nói, ôn trộn sau 7 ngày, xen kẽ và bộ 15 câu.

Bộ kiểm chung P3–P8 trên Windows gồm npm test (38 đạt), npx playwright test --workers=1 (48 đạt trên Chromium và Pixel 5 mô phỏng), npm run validate:content, npm run test:backup, npm run test:rls, npx tsc --noEmit và npm run build đều qua. npm run lint có 75 cảnh báo và 0 lỗi. Vite cảnh báo kích thước gói và eval trong onnxruntime-web. Chưa chạy lại toàn bộ ma trận axe và zoom 200%.

## CHƯA xác nhận trên thiết bị thật và việc còn mở

Chờ phiên thật qua nhiều ngày. Bài tập sinh từ 6 ví dụ mỗi điểm, chưa có 24 mục viết tay đã duyệt mỗi điểm. Xen kẽ chưa ưu tiên đầy đủ hạn ôn từng điểm.

Xem [mục 16](../docs/MUC-16.md) và [các vấn đề cần xác nhận](QUESTIONS.md). Chủ dự án đã xác nhận Google local và chạy SQL. Chưa kiểm HTTPS production, Brave, Edge, Safari, thiết bị vật lý hoặc đồng bộ hai máy. Chờ duyệt P5.

## FINAL v3 · 14/12/2026
1. Thêm src/app/skills.jsx, ưu tiên kỹ năng cần tập, nhắc mốc theo log, ba mức tự đánh giá, Phản xạ chớp, lưu bước buổi theo tab. Thêm tests/gym.test.js và kiểm bản build.
2. 14/12/2026 · P5 v3 chưa qua cổng buổi Chuẩn. scripts/test-speaking-build.mjs trên Chromium 390×844 chặn API, sau khi dùng page.clock cho 6 câu Phản xạ chớp. Hướng 1 vào / chờ Bắt đầu luyện nói quá 6000 ms. Hướng 2 vào /today chọn Chuẩn cũng quá 6000 ms. Chưa biết do ứng dụng hay môi trường đồng hồ mô phỏng. Chưa chạy được 6 hoạt động kết thúc buổi. Dừng theo giới hạn 2 hướng. Khi tiếp tục cần thu DOM, lỗi trang và trace trước khi chỉnh.
3. 59 Vitest qua, lint 75 cảnh báo 0 lỗi, tsc và build qua, 63 Playwright qua với chế độ tương thích, validate:content và test:backup qua. Đã xem audit/v3/p5-sheet.png. Axe không serious/critical. Sau bộ này đã sửa Phản xạ chớp dừng sau 6 câu và thêm Tự do. Build lại qua, test bản build qua phần 60 giây và 5 kỹ năng, còn lỗi trên. Chưa chạy lại toàn bộ sau chỉnh cuối.
4. CHỜ kiểm mic, loa, buổi thực 30 phút, người Nhật và chủ dự án duyệt audit/v3/REVIEW-01.md. Chưa khóa v3.
5. Độ trễ khi bấm là ước tính. Lượt chêm do người học tự chọn. Chưa kiểm đủ mọi nhánh đồng bộ và khôi phục khi đổi thứ tự hàng đợi.
6. Chưa chuyển P6.

## Rà soát FINAL v3 · 14/12/2026
Đã sửa Hôm nay tra screens thay cho pages. Luồng build 6 bước AI-off qua đồng hồ mô phỏng.
59 Vitest, 63 Playwright tương thích, tsc, build, backup, validate qua. Lint 75 cảnh báo. Đã xem audit/v3/p5-review.png, axe sạch mức serious/critical.
CHỜ buổi 30 phút thật và duyệt Lô 1 trước khóa. Chuyển P6.
