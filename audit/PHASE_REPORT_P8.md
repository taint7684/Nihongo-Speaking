# P8 · Luyện nói và AI · 13/12/2026

src/app/talk.jsx, src/lib/speech-pcm.js, api/conversation.js, speaking.json, scripts/test-rls.js. 25 nhiệm vụ, hai mẫu mỗi nhiệm vụ, tổng kết 5 câu, 4 lượt lịch sử Free Talk, âm thanh PCM tối đa 60 giây, phản hồi có mẫu và lỗi cấu trúc.

## Đã kiểm bằng test trên laptop

AI tắt chặn API, khách 403, người khác bị chặn, hạn mức theo phút và ngày, timeout giả lập, JSON lỗi và mẫu trong cùng phản hồi. PGlite chạy migration hai lần. Chủ dự án xác nhận SQL, Google local và tạo hai khóa.

Bộ kiểm chung P3–P8 trên Windows gồm npm test (38 đạt), npx playwright test --workers=1 (48 đạt trên Chromium và Pixel 5 mô phỏng), npm run validate:content, npm run test:backup, npm run test:rls, npx tsc --noEmit và npm run build đều qua. npm run lint có 75 cảnh báo và 0 lỗi. Vite cảnh báo kích thước gói và eval trong onnxruntime-web. Chưa chạy lại toàn bộ ma trận axe và zoom 200%.

## CHƯA xác nhận trên thiết bị thật và việc còn mở

Chưa kiểm API thật, 429 thật, timeout thật, Vercel, tỷ lệ nói 65%, kiểm soát từ vượt bài, đối chiếu hai lần ghi và duyệt toàn bộ mẫu. Chưa có cache phản hồi hay thử lại cùng provider. Chưa xác minh mức miễn phí trên tài khoản cá nhân.

Xem [mục 16](../docs/MUC-16.md) và [các vấn đề cần xác nhận](QUESTIONS.md). Chủ dự án đã xác nhận Google local và chạy SQL. Chưa kiểm HTTPS production, Brave, Edge, Safari, thiết bị vật lý hoặc đồng bộ hai máy. Chờ duyệt P8.

## Rà soát FINAL v3 · 14/12/2026
50 bài · 1.000 câu · 250 nhiệm vụ hai mẫu · 10 gói duyệt · 0 approved · 0 khóa v3. CHỜ người Nhật/giáo viên và chủ dự án.
Giữ SHA cũ. Mỗi lô chạy node scripts/compile-v3.js N riêng, validator trước khi xuất. D3 từ bài 20. Xem audit/v3/inventory.json, node scripts/audit-v3.mjs và node scripts/validate-v3.js.
63 Vitest, 63 Playwright tương thích, lint 75 cảnh báo, tsc/build/backup/validate qua. scripts/test-speaking-build.mjs qua bài 1–50, D3 từ 20, hai chế độ, không gửi API. Đã xem audit/v3/p8-review.png. Sau đó thêm 20 SVG, 25 hình mở và Esc được kiểm bằng scripts/check-scenes.mjs. Gói ghi âm chặng cần kiểm lại.
Chưa kiểm bản xứ, nguồn tần suất, tốc độ nói, phiên âm mọi từ, thứ tự ngữ pháp từng câu, mức tự nhiên của phương án thay cụm. Bài 6–50 dùng các cặp phản xạ làm nền cho hội thoại, phần Việt là gợi ý ý định. Một số đoạn nhại ngắn, cần biên tập chuyên sâu. Cần nghe giọng thiết bị cho các câu thiếu MP3. Tiếp tục P9 độc lập.
- Lô 1 · Bài 1–5 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-01.md) · auto_checked, CHỜ hai bên duyệt.
- Lô 2 · Bài 6–10 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-02.md) · auto_checked, CHỜ hai bên duyệt.
- Lô 3 · Bài 11–15 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-03.md) · auto_checked, CHỜ hai bên duyệt.
- Lô 4 · Bài 16–20 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-04.md) · auto_checked, CHỜ hai bên duyệt.
- Lô 5 · Bài 21–25 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-05.md) · auto_checked, CHỜ hai bên duyệt.
- Lô 6 · Bài 26–30 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-06.md) · auto_checked, CHỜ hai bên duyệt.
- Lô 7 · Bài 31–35 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-07.md) · auto_checked, CHỜ hai bên duyệt.
- Lô 8 · Bài 36–40 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-08.md) · auto_checked, CHỜ hai bên duyệt.
- Lô 9 · Bài 41–45 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-09.md) · auto_checked, CHỜ hai bên duyệt.
- Lô 10 · Bài 46–50 · 100 câu 9/8/3 · [Gói duyệt](v3/REVIEW-10.md) · auto_checked, CHỜ hai bên duyệt.
