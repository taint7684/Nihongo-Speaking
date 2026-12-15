# Trạng thái FINAL v3 · 15/12/2026

Sau bản phát hành 9ae7333, bản làm việc giữ thanh điều hướng trên màn luyện và thêm /guide dưới Tiến bộ. Kiểm bằng node scripts/check-navigation.mjs sau build. Thay đổi điều hướng chưa phát hành.

[Bảng nghiệm thu](../audit/FINAL_CONFORMANCE.md) có 197/492 dòng đủ bằng chứng, 277 dòng còn thiếu hoặc chưa kiểm đủ và 18 dòng chờ người. Xem [thống kê theo phase](../audit/v3/coverage.json) và [việc cần thử](../audit/OWNER_CHECKS.md). Chưa nghiệm thu toàn bộ P0–P9.

[Kiểm tra âm thanh](../audit/AUDIO-2026-12-15.md) ghi kết quả 2.488 MP3 và phiên 30 phút. Người dùng đã thu được giọng của mình. Chưa xác nhận Whisper. Bản sửa ở máy, chưa phát hành.

P0–P9 đã được rà trong workspace. Không có ủy quyền commit, push hoặc deploy cho đợt này. Dùng docs/MASTER_PROMPT.md, trùng nội dung tệp FINAL ở gốc. Phần lịch sử bên dưới mô tả các phiên bản trước, không phải hướng dẫn triển khai.

Ứng dụng lấy 10 lô riêng từ content/v3/lot-*.json. 50 bài, 1.000 phản xạ, 250 đề và 25 tranh. Tất cả lô đều chờ duyệt. Giữ nguyên dữ liệu và SHA cũ. Không dùng dữ liệu cũ để suy ra phê duyệt. Xem [bảng nghiệm thu](../audit/FINAL_CONFORMANCE.md), [cổng P9](../audit/PHASE_REPORT_P9.md) và [kiểm thủ công](../audit/OWNER_CHECKS.md).

P9 đã kiểm luồng AI-off 50 bài và hai mốc 25/50 bằng mic giả. Chưa xác nhận thiết bị, đồng bộ thật hoặc dịch vụ thật. Xem [ADR](DECISIONS.md) và [câu hỏi mở](../audit/QUESTIONS.md). Dùng trình biên dịch một lô mỗi lần. Không thay đổi mã khóa đã chốt.

## Lịch sử 13/12/2026

Chủ dự án đã cho phép commit và push bản thử lên main. Bản sao từ Git index qua build và 47 kiểm thử Vitest. Đối chiếu HEAD với GitHub để xác nhận kết quả push. Chưa thực hiện triển khai Vercel. Các ghi chú về chưa được phép push ở dưới là lịch sử.

**Bản thử P0–P11, chưa nghiệm thu toàn khóa.** [Đối chiếu và kết quả](../audit/REVIEW-P0-P11.md) · [Vercel](VERCEL.md) · [Lô 1](../audit/LOT-1-REVIEW.md). 47 Vitest, 58 Playwright và 78 ảnh qua kiểm tự động. Hồ sơ 6 cổng, phiếu người nghe, kiểm tra nói N5/N4 và JLPT ở /progress. Cảnh SVG mới thay JPG chưa rõ quyền trong màn Tả tranh.

Sau thay đổi từ phiên khác, phát hiện 06–49 trùng một bộ câu, bài 50 thiếu và tệp SHA trùng mã nháp Lô 1 nhưng chưa có biên bản. Đã giữ nguyên mã, chặn nạp nhầm, lưu chương trình cũ trong audit/course-data-incomplete.js.txt. Chỉ dùng 5 bài thử. Chạy npm.cmd run coverage:course -- --details để xem lỗi. Chưa sinh Lô 2, chưa duyệt thay người thật. Xem [quy trình](../audit/PHASE_REPORT_P10.md).

## Lịch sử trước đợt rà soát

Chủ dự án xác nhận đã chạy hai SQL, bật Google, đăng nhập localhost, nhập hai biến VITE trên màn Import Vercel và tạo hai khóa Groq/Gemini. Chưa xác nhận cấu hình máy chủ hoặc đồng bộ hai thiết bị. GitHub main ở 8d13cba tại lần kiểm tra. Chưa commit, push hoặc deploy.

P3–P8 có bản cục bộ. Xem báo cáo từng phase trong audit, [gói duyệt](../audit/LOT-1-REVIEW.md) và [hướng dẫn](MUC-16.md). Đã đưa kiểm thử nháp vào tests và tests/e2e. Có 5 nhiệm vụ mỗi bài, PCM giới hạn 60 giây, lịch sử Free Talk, Tiến bộ → Tự kiểm JLPT và định tuyến Vercel. Lô 1 chưa duyệt, chưa khóa chính thức. Chưa kiểm quyền ảnh JPG. Trước khi phát hành cần xử lý các mục còn mở, xin phép rõ trước khi push và triển khai. Không đưa .env.local, log, test-results hoặc khóa vào Git.

# Trạng thái ngày 12/12/2026

**P2 chờ xác nhận đồng bộ thật.** Chủ dự án yêu cầu làm P2. P0 chờ thử âm thanh thật và P1 chờ duyệt điện thoại. Chưa sang P3.

- Xem [hướng dẫn P2](P2-SETUP.md), [báo cáo](../audit/PHASE_REPORT_P2.md) và [SQL](../supabase/migrations/20261212000000_nihongo_events.sql).
- Đã thử Dexie v3, chuyển dữ liệu cũ, reducer và FSRS, phục hồi tệp JSON và ZIP, đồng bộ mô phỏng và RLS trên PGlite. Cài đặt thật ở /settings. Code P1 vẫn là bản minh họa, chỉ ghi nhận bước xác nhận thủ công và thay đổi tùy chọn thật.
- Supabase MCP đọc bảng và lịch sử migration đều trả 28P01. Không áp SQL hay thay cấu hình dự án từ xa. Chưa xác nhận Google, PostgREST và mã trùng trên hai thiết bị thật. Việc tiếp theo là đối chiếu theo mục 5 của hướng dẫn P2 trước khi nghiệm thu.

- Mở /today, xem [thư viện 54 ảnh](../audit/p1/index.html) và [báo cáo P1](../audit/PHASE_REPORT_P1.md). Các mục ngoài phạm vi có thông báo chờ. Màn P1 nằm trong src/app, mã cũ giữ qua /?legacy.
- Đã xem Figma Make ở trang Hôm nay và các ảnh EnVi. Giữ Vite theo repo hiện tại. Không suy ra đã đạt đầy đủ Next.js hoặc TypeScript strict.
- [MOCK] chỉ nhớ giao diện, bài đang chọn, thời lượng và bước hội thoại mẫu. Các nội dung P1 vẫn chờ phản hồi thiết bị. Không ghi nhận dữ liệu mô phỏng vào tiến độ học thật.

- Repo đã có nhiều màn hình và 50 bài nháp từ các phiên cũ. Chưa nghiệm thu theo master prompt. Không lấy tên phase cũ làm bằng chứng.
- Trang Vite /mic-test cho khách đã có ghi/phát lại, TTS, Whisper Worker, SpeechRecognition riêng và nhập tay. Không cần cấu hình đám mây. Hướng dẫn trong README.
- Đã đo Whisper với audio tổng hợp trên Chromium. Kết quả và giới hạn xem [báo cáo](../audit/PHASE_REPORT_P0.md). Chưa kiểm micro vật lý, giọng Nhật hoặc tốc độ điện thoại của chủ dự án.
- Xem [quyết định](DECISIONS.md), [bảng nguồn](SOURCES.md) và [câu hỏi](../audit/QUESTIONS.md). Cần duyệt hướng kiến trúc trước khi mở rộng. Còn chờ kết quả thiết bị, đặc biệt lỗi nhận dạng và thời gian lần hai.
- Phiên sau ghi tên thiết bị, trình duyệt, giọng, thời gian vào báo cáo sau khi chủ dự án cung cấp. Không ghi âm cá nhân hoặc bí mật vào Git.

14/12/2026 · FINAL v3 P0 đã chạy lại trên Chromium mô phỏng. Xem audit/PHASE_REPORT_P0.md. CHỜ chủ dự án kiểm điện thoại. Không áp dụng kết luận P0–P11 cũ cho v3.

14/12/2026 · FINAL v3 P1 qua ma trận bản build. Xem audit/PHASE_REPORT_P1.md. CHỜ chủ dự án duyệt trên điện thoại.

14/12/2026 · FINAL v3 P2, Dexie/JSON v4 và đọc lại v3. Không hạ phiên bản. CHỜ kiểm đồng bộ thật hai thiết bị.

14/12/2026 · FINAL v3 P3 đã có khung 50 bài và Lô 1 auto_checked, CHỜ duyệt audit/v3/REVIEW-01.md. Không khóa bản này. Đọc audit/PHASE_REPORT_P3.md trước khi sửa.

14/12 · P4 v3 đã kiểm cổng tự động. 404 MP3. CHỜ thử điện thoại và duyệt Lô 1. Xem audit/PHASE_REPORT_P4.md. Sang P5.

14/12/2026 · FINAL v3 • P4 đã qua kiểm tự động, P5 đang dừng ở cổng Hôm nay sau 2 hướng. Xem audit/QUESTIONS.md và audit/PHASE_REPORT_P5.md. Chưa khóa Lô 1 v3, chưa duyệt bản xứ, chưa triển khai. Không thay đổi SHA cũ.

P5 · Đã sửa Hôm nay tra screens thay cho pages. Luồng build 6 bước AI-off qua đồng hồ mô phỏng.

P6 · Đã kiểm bản build 25 đề × 2 chế độ, AI-off, khách 403 giữ chữ. CHỜ Groq/Gemini thật và ngân sách ở Supabase.

P7 · 6 cổng trên build. CHỜ người nghe bài 25 và 50. Hai bài kiểm tra nói đi đến phần tự đánh giá bằng tự xác nhận.

P8 · 50 bài · 1.000 câu · 250 nhiệm vụ hai mẫu · 10 gói duyệt · 0 approved · 0 khóa v3. CHỜ người Nhật/giáo viên và chủ dự án.
