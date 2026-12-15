# P3 · Bài 0 và khung bài · 13/12/2026

config/curriculum.json, src/app/foundation.jsx, dialogues.jsx, practice.jsx và studio.jsx. scripts/validate-lot.js kiểm thêm kana, token, audio, 5 nhiệm vụ mỗi bài và nhãn bản nháp.

## Đã kiểm bằng test trên laptop

Khung 50 bài, số câu 9/8/3 trong Lô 1 và parser URL qua kiểm thử. Có theo dõi bước học, nhại và phát bản mẫu trước bản ghi.

Bộ kiểm chung P3–P8 trên Windows gồm npm test (38 đạt), npx playwright test --workers=1 (48 đạt trên Chromium và Pixel 5 mô phỏng), npm run validate:content, npm run test:backup, npm run test:rls, npx tsc --noEmit và npm run build đều qua. npm run lint có 75 cảnh báo và 0 lỗi. Vite cảnh báo kích thước gói và eval trong onnxruntime-web. Chưa chạy lại toàn bộ ma trận axe và zoom 200%.

## CHƯA xác nhận trên thiết bị thật và việc còn mở

Học trọn cả 5 bài, âm thanh thật, lỗi nhúng ngoài đời và duyệt giáo viên cùng chủ dự án. Chưa chứng minh tuyệt đối phạm vi từ, ngữ pháp và chống trùng giáo trình. Xem [gói duyệt](LOT-1-REVIEW.md).

Xem [mục 16](../docs/MUC-16.md) và [các vấn đề cần xác nhận](QUESTIONS.md). Chủ dự án đã xác nhận Google local và chạy SQL. Chưa kiểm HTTPS production, Brave, Edge, Safari, thiết bị vật lý hoặc đồng bộ hai máy. Chờ duyệt P3.

## FINAL v3 · 14/12/2026

1. config/v3/curriculum.json 50 khung, content/v3/source-01.json và lot-01.json. scripts/compile-v3.js tạo bản riêng, không đụng SHA cũ. Thêm màn thông tin cá nhân, luyện thay cụm, trình phát âm thanh theo nội dung, IFrame có dự phòng. Cấu hình QA cũ giữ dữ liệu tham chiếu. Dữ liệu mới tách khóa FSRS theo phiên bản.
2. validate:content xanh, scripts/test-speaking-build.mjs đã đi qua 5 bước của 5 bài trên build khi chặn API. Test liên kết YouTube và chặn iframe qua. Chưa thử video thật. CHỜ chủ dự án và giáo viên duyệt audit/v3/REVIEW-01.md.
3. Laptop · lint 75 cảnh báo, 0 lỗi, tsc qua, 53 Vitest qua, build qua, Playwright 63 qua 1 bỏ qua, test:backup qua. Sau sửa IFrame, chạy design.spec.ts 8 qua. Ma trận dialogue 6 ảnh đã xem lại, audit/v3/p3-sheet.png, axe 0 serious/critical. 373 MP3 trong chỉ mục, 0 tệp thiếu hoặc nhỏ hơn 513 byte.
4. Mở gói duyệt, kiểm từng câu, độ tự nhiên, nhịp và tình huống. Ghi quyết định riêng của giáo viên và người học. Chưa khóa.
5. Chưa có bằng chứng bản xứ. D3 bắt đầu từ bài 20 theo 6.3. Bộ cũ có 19 bài đủ loại theo cấp (chưa xét chất lượng), 0 bài có đủ 4 loại. Bản mới có 100 câu khác nhau với 9/8/3 mỗi bài, hai đoạn nhại, 25 đề, 16 thẻ mẫu. Chưa tự động chứng minh độ phù hợp mọi từ, tần suất thực tế, trùng giáo trình hay chất lượng nhịp đọc. Các bộ tranh còn cần đối chiếu P7. Còn 45 bài ngoài Lô 1.
6. Chuyển phần độc lập sang P4.
