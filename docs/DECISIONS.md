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
