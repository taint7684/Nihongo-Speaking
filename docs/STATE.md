# Trạng thái 13/12/2026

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
