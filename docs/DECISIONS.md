# Quyết định P0 · 12/12/2026

## ADR-001 · Khung chạy thử

Dùng Vite 6 + React 18 và đường dẫn /mic-test của repo hiện có để đo ngay trên trình duyệt. Giữ kho học liệu, Dexie và mã cũ nguyên trạng. Chỉ chốt cho P0. Mục 4 yêu cầu Next.js App Router và TypeScript strict. Repo còn JSX và noImplicitAny đang tắt. Cần duyệt hướng chuyển trước P1.

## ADR-002 · Nhận dạng và quyền riêng tư

Không khởi tạo AI hội thoại hay gọi API máy chủ. Chỉ sau nút Chép mới tải Whisper Tiny đa ngôn ngữ lượng tử hóa trong Worker, một luồng WASM để không đòi cross-origin isolation. Ghim phiên bản ONNX trong mã. Thử mô hình nhỏ trước để giảm tải, đo lần đầu và khi đã khởi tạo. Tận dụng bộ nhớ đệm của thư viện khi khả dụng. Không dùng bản chép để chấm phát âm. Người học tự soát và có thể nhập tay.

Không tự chuyển audio sang dịch vụ khác khi lỗi. SpeechRecognition là lượt nói mới, cần đồng ý riêng vì trình duyệt có thể gửi âm thanh ra ngoài. Không bật Groq hoặc endpoint STT ở P0.

## ADR-003 · Đo và lưu tạm

MediaRecorder giữ bản gần nhất trong RAM để nghe lại, không ghi vào hồ sơ học. Hủy không thay bản cũ. Giới hạn 60 giây cho lần thử và 12 giây xin quyền. Dùng performance.now đo thời gian chờ TTS đến sự kiện start, thời gian nhận dạng trình duyệt gồm cả lượt nói, thời gian nạp model, suy luận và tổng từ lúc bấm. Đây là thời gian theo trình duyệt, không đo độ trễ loa vật lý. Chọn giọng theo danh sách thiết bị, giữ chữ nếu thiếu giọng.

## ADR-004 · Giao diện

Dùng bố cục ảnh EnVi nói theo chủ đề, câu tiếng Nhật bên trái và mic bên phải, thu thành một cột trên màn nhỏ. Không dùng điểm hay yêu cầu dịch. Khung chung dùng đúng RGB của token có sẵn. Ưu tiên font cài sẵn để trang thử không phát sinh yêu cầu Google Fonts. Chưa đóng gói Noto Sans JP.

## ADR-005 · P1 ngày 12/12/2026

Danh sách ở mục 13 có 9 tên dù tiêu đề ghi 8. Làm đủ cả 9 và mẫu mở bài 5 bước. Dùng màn Hôm nay trong Figma Make làm chuẩn, bốn thời lượng gồm cả 5 phút. Các màn học theo ảnh EnVi và mục 9. Không nhân đôi menu.

Tiếp tục Vite theo yêu cầu triển khai P1 trên repo này, chưa chuyển Next.js. Dùng Button theo cấu trúc shadcn/ui của dự án, Radix Slot cho asChild, biến CSS và phần tử HTML chuẩn. Dùng error.tsx qua ErrorBoundary của React. Các đường dẫn là client-side. Giữ mã trước P1 bằng cờ ?legacy. Không tạo tiến độ thật từ [MOCK].

Tách bộ nhớ đệm Vite của Playwright bằng mode e2e để tránh máy chủ dev tải hai bản React. Chọn ESLint 9.39.5 để khớp peer dependencies Babel, React và jsx-a11y, npm báo nhánh này đã hết hỗ trợ. Cần nâng cùng nhóm plugin khi có phiên bản tương thích. Không ép npm bỏ qua ràng buộc peer khi cài mới.

## ADR-006 · Nhật ký và chuyển dữ liệu P2 · 12/12/2026

Mở rộng nihongo-speaking v3, giữ các bảng v1/v2. Mỗi event có khóa ghép hồ sơ và UUID. Thứ tự replay theo ts rồi UUID. Giữ grade ngay lúc phát sinh để chỉnh ngưỡng ở config/fsrs.json không đổi lịch cũ. Tắt fuzz. Bước học được hợp nhất theo tập hợp. Lịch sử vẫn giữ các lần thay đổi trạng thái và tùy chọn. Snapshot thẻ v2 ưu tiên lịch có nhiều lần ôn hơn, nếu bằng nhau ưu tiên lần ôn gần hơn. Kho workflows cũ không có chủ tài khoản chỉ được sao chép một lần vào khách, cần đồng ý trước khi gộp.

## ADR-007 · Gửi nhận, khôi phục và âm thanh · 12/12/2026

Ghi event, bản dựng lại và outbox trong cùng giao dịch. Google PKCE xác định hồ sơ trên đám mây, RLS ràng buộc chủ sở hữu. Khi gửi trùng phải đọc lại đối chiếu trước khi xóa hàng chờ. PostgreSQL dùng khóa giao dịch theo tài khoản để đánh số liên tiếp, tránh bỏ qua giao dịch hoàn tất muộn. Nhận trang và cập nhật cursor trong cùng giao dịch Dexie. Tự gửi khi hàng đợi đổi, có mạng, cửa sổ được chọn lại và định kỳ 45 giây.

JSON theo hồ sơ có SHA-256 từng phần và toàn tệp trừ chính trường sha256. Kiểm tra trước, hợp nhất theo UUID. Không nhận dạng thiết bị bằng bản sao, không ghi đè cursor của máy đích, chỉ gửi lại event mới nhập. State Hash tính từ replay đầy đủ, gồm lịch sử và tùy chọn. ZIP riêng, không đưa Blob vào Supabase. Không biến thao tác mô phỏng thành thành tích học.

## 13/12/2026 · P3–P8
Chuẩn hóa riêng âm thanh gửi STT về WAV mono 16 kHz PCM16, giới hạn 960.000 mẫu. Máy chủ kiểm tra kích thước và toàn bộ header trước khi đặt chỗ ngân sách. Giữ Blob gốc trong giao diện để nghe và chép cục bộ khi mạng lỗi. Chỉ giữ 4 lượt hội thoại gần nhất trong yêu cầu Free Talk. Kết quả JLPT tự nhập dùng sự kiện jlpt_selftest có sẵn, giữ nguyên lịch sử.

## 13/12/2026 · Cổng nội dung và PWA
Dùng module Vite chỉ đọc, cho phép Lô 1 ở chế độ duyệt. Các lô sau cần mã và biên bản khớp cả bộ. Phát hiện tệp lặp lại sau phiên khác, tách chương trình ghi đè để bảo toàn dữ liệu. Hồ sơ và phiếu dựa trên sự kiện con người. So ngưỡng JLPT chỉ dùng điểm chuẩn hóa. Không cache API hoặc callback OAuth. Xem audit/REVIEW-P0-P11.md.

## ADR-008 · FINAL v3 · 14/12/2026

Bản gốc ở Nihongo-Speaking-Master-Prompt-FINAL.md, không có docs/MASTER_PROMPT.md. Dùng thứ tự kỹ năng mục 7. Đã tra hai mục lục 3A và Starter của JF trong SOURCES.md. Starter tách chào, báo chưa hiểu và tự giới thiệu ở ba bài đầu. V3 gộp cả ba trong lần gặp đầu, nên câu hỏi lại là cụm học nguyên khối. Mục lục 3A đi từ lượng từ bài 11 qua thể thường bài 20 tới điều kiện bài 25. Danh sách cộng đồng xếp たら ở N4. Giữ nó ở bài 25 làm cầu nối, tránh coi là điều kiện thi N5. Bài 28 luyện ながら. Bài 33 chỉ nhận biết lệnh và cấm, không luyện ra lệnh cho cấp trên. Bài 37 và 48–50 chỉ yêu cầu dùng cơ bản, mặc định 丁寧. Bài 40 ưu tiên xác nhận thông tin dù mục lục còn ôn lượng từ. Không suy diễn thứ tự này là danh mục JLPT chính thức.

Bản đang chạy dùng sinh viên Linh ở bài 1 và mục tiêu chung. Nội dung mới phải mở phiên bản riêng về nhân viên mới, giữ nguyên SHA nháp và dữ liệu ôn của người học. Vite hiện hữu khác yêu cầu Next App Router, giữ môi trường hoạt động đến khi có kiểm chứng di chuyển Auth, PWA và API. Đây là sai khác còn mở.

Giọng mẫu mặc định ưu tiên MP3 khớp nguyên câu. Câu khác chờ tải giọng Nhật rồi báo thiếu. Không gửi văn bản sang dịch vụ TTS do dự án vận hành.

## ADR-009 · 15/12/2026 · Vòng đời học liệu v3

Nguồn đặc tả chuẩn là docs/MASTER_PROMPT.md, cùng nội dung FINAL ở gốc lúc kiểm. Giữ kho cũ và dữ liệu ôn cũ để tương thích. Bản chạy lấy lô v3, không đưa các trang học cũ trở lại giao diện sản phẩm. Tách gói duyệt khỏi dữ liệu trình duyệt để tránh đóng gói lặp token. Đo kích thước JS chính trước nén từ khoảng 5,5 MB xuống khoảng 3,2 MB, vẫn cần theo dõi trên điện thoại.

Chủ dự án cho phép soạn lô tiếp theo khi chờ người duyệt. 10 lô hiện là bản nháp đã kiểm cấu trúc, không thay thế biên bản duyệt và khóa phát hành. Không dùng SHA của bản cũ để ký lô v3. Nếu được duyệt, cần lưu biên bản và bổ sung quy trình kiểm đúng phiên bản. Validator hiện dùng cho bản nháp, từ chối tự đặt approved.
