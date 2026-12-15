# P9 · PWA và hồi quy cuối FINAL v3 · 15/12/2026

Đợt tiếp theo đã sửa lỗi Range của service worker. Xem [biên bản âm thanh](AUDIO-2026-12-15.md) và [phiên chạy 30 phút](v3/session-clock.txt). Số liệu bên dưới thuộc đợt trước.

1. Đã ẩn điều hướng khi luyện riêng, giữ nút Thoát và chỉnh nhãn. scripts/runtime-batch.js loại thông tin trùng ở bản chạy, giữ nguyên nguồn. JS chính trước nén từ 5.511.264 byte xuống khoảng 3,2 MB, vẫn còn cảnh báo kích thước. Vitest so phiên bản gọn và bản gốc.
2. [Ma trận](v3/release-summary.png) kiểm 7 đường dẫn, 42 ảnh, 8 kích thước khung nhìn, axe và tải Cài đặt ngoại tuyến. [Ma trận bổ sung](v3/p1-summary.png) gồm 54 ảnh trên 9 màn. [Tả tranh](v3/p9-review.png) và [25 cảnh](v3/scenes.png) đã xem. Bản đóng gói dùng PWA hiện có. Trình duyệt kiểm thử tự động chỉ xác nhận được service worker, kích thước icon và khả năng mở Cài đặt khi mất mạng.
3. [Nhật ký lệnh](v3/p9-tests.txt) và [luồng học](v3/p9-flow.txt). Playwright mặc định giữ môi trường tương thích để chạy cả ca cũ. scripts/test-speaking-build.mjs kiểm bản v3 khi chặn API, dùng đồng hồ mô phỏng. scripts/check-p9.mjs dùng mic giả tại 25 và 50, kiểm hai cổng không tự bật, tải ZIP gồm phiếu và đúng âm thanh được chọn, mở nhiệm vụ tổng hợp 50. Ảnh được chụp trước chỉnh nhãn và nhiệm vụ tổng hợp cuối đợt.
4. CHỜ chủ dự án làm [các bước này](OWNER_CHECKS.md). Không có thử mic vật lý, thời gian Whisper thật, cài PWA thật, đồng bộ hai máy hoặc API thật trong lượt này.
5. Còn rủi ro về ngữ liệu, tốc độ nói, phạm vi mẫu câu, dung lượng bộ nhớ và giọng tiếng Nhật của thiết bị. Vite hiện hữu khác yêu cầu Next.js. Tất cả lô chưa duyệt. Không thay khóa, không đưa mã ra GitHub hay Vercel.

## Kết quả chạy cuối

[Nhật ký](v3/p9-tests.txt) ghi lint 0 lỗi và 75 cảnh báo. TypeScript, build, validate:content và test:backup trả mã 0. Bộ kiểm cũ chỉ nhận 5 bài và 100 câu, còn bộ v3 nhận 50 bài và 1.000 câu. Lần đầu Vitest hết thời gian khởi động tiến trình. Chạy lại `npm.cmd test -- --maxWorkers=1` qua 65 ca trong 21 tệp.

Playwright qua 63 ca ở chế độ tương thích. tests/e2e/p0-matrix.spec.ts chỉ chạy ma trận trên Chromium nên bỏ qua lượt lặp trên cấu hình di động. [Kiểm tra bản build v3](v3/p9-flow.txt) trả mã 0 cho 50 bài. Buổi 30 phút sử dụng đồng hồ mô phỏng.

## Lịch sử P9 cũ · Tiến bộ và bằng chứng

Mở /progress → Hồ sơ, Bản đồ, Kiểm tra nói hoặc JLPT. src/app/evidence.jsx và src/lib/evidence.js đọc lịch sử sự kiện theo cấp độ. Độc thoại, tương tác, công sở, trôi chảy và JLPT cần người học ghi ngày và bằng chứng. Cổng nghe hiểu dành cho người nghe tự điền phiếu, ghi mức của năm tiêu chí, sáu câu hỏi, ngày và quyết định. Không có xác minh danh tính người điền. Có thể xuất Markdown trước hoặc sau khi lưu.

Bài N5 có 11 lượt, N4 có 13 lượt, cho phép tự xác nhận khi mic hỏng. Thời lượng chỉ tính lượt ghi được. Bản đồ tính từ lịch sử phản xạ và ngữ pháp, có ôn đến hạn và điểm hay nhầm. Chưa có ngữ pháp N4 đã được duyệt. Các lượt tự đánh giá không tự cấp cổng.

Đã kiểm bằng tests/evidence.test.js và tests/e2e/evidence.spec.ts, gồm đổi cấp, lưu và xuất phiếu, chạy hai bài nói không mic. Xem [hồi quy](REVIEW-P0-P11.md). CHƯA xác nhận với người nghe thật. Cần thử trên điện thoại và đối chiếu phiếu với người nghe độc lập.
