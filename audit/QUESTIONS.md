# audit/QUESTIONS.md — Câu hỏi, phương án đã chọn, lý do

| # | Câu hỏi (mơ hồ nghiệp vụ/nội dung) | Phương án đã chọn | Lý do (an toàn nhất) | Trạng thái |
|---|---|---|---|---|
| 1 | Stack Next.js (master prompt) vs Vite+React (code hiện tại) | Giữ Vite+React, bổ sung TS/Vitest/Playwright/ESLint | Tái dùng code, giảm rủi ro viết lại, chỉ dùng cho P0, chưa đạt toàn bộ mục 12 | Mở (chờ xác nhận) |
| 2 | Danh sách ngữ pháp/từ vựng N5/N4 chính thức không tồn tại | Ghi "danh sách không chính thức" + nguồn + độ tin cậy vào SOURCES.md | Không bịa số liệu, tra tài liệu chính xác | Đã chọn OpenJLPT để đối chiếu |
| 3 | Model Whisper ja nhỏ nhất đủ dùng, tốc độ điện thoại | Đo ở P0, chọn model nhỏ nhất, rơi về SpeechRecognition/nhập tay | Tránh nặng trên điện thoại | Mở (P0) |
| 4 | Giọng ja-JP có/không trên thiết bị chủ dự án | Báo rõ nếu không có, vẫn hiển thị chữ; cân nhắc VOICEVOX P10+ | Không bịa giọng bản xứ | Mở |
| 5 | Figma Make không tải qua công cụ web | Mở liên kết được chia sẻ bằng Chromium | Xem trực tiếp màn Hôm nay, các màn khác dựa ảnh EnVi | Đã xử lý cho P1 |
| 6 | Tiny nhận sai từ trên mẫu tổng hợp | Giữ bước soát, chưa chốt model cho luyện tập | Cần thêm bằng chứng từ người học | Mở |
| 7 | Thiếu hạn mức Gemini theo tài khoản và quyền dữ liệu pitch | Tắt dịch vụ, bỏ dữ liệu chưa rõ | Không phát sinh chi phí hay tái phân phối | Chờ khi cần dùng |
| 8 | Tiêu đề P1 ghi 8 màn nhưng liệt kê 9 | Dựng cả 9, chụp 54 ảnh | Bao phủ hết danh sách | Chờ duyệt điện thoại |
| 9 | P1 dùng micro thật hay mô phỏng | Chỉ mô phỏng, giữ /mic-test riêng | Không xin quyền khi xem giao diện | Đã ghi rõ [MOCK] |
| 10 | Dữ liệu P1 mô phỏng có được tính thật? | Chỉ ghi thao tác xác nhận tự luyện và tùy chọn, tách lịch sử v2 | Không ghi khống tiến độ | Đã chọn P2 |
| 11 | Kết nối Supabase chỉ đọc báo 28P01 | Kiểm migration và RLS bằng PGlite, cung cấp hướng dẫn SQL Editor | Không yêu cầu mật khẩu, không can thiệp máy chủ | Chờ xác nhận thật |
| 12 | Khôi phục có dùng lại cursor và hàng gửi của bản xuất? | Giữ cursor máy đích, xếp lại sự kiện mới theo UUID | Không bỏ lỡ phần thiếu hoặc nhân bản thiết bị | Đã chọn P2 |

## 13/12/2026
- Quyền ảnh JPG thuộc ai? Chờ xác nhận nguồn hoặc thay bằng tài sản có giấy phép trước khi công bố.
- Lô 1 đủ tự nhiên và đúng mức chưa? Giữ draft, chuyển gói LOT-1-REVIEW.md cho hai bên duyệt rồi mới khóa.
- Model nào còn miễn phí trên tài khoản chủ dự án? Giữ AI mặc định tắt, chưa chọn model khi chưa kiểm tra quyền sử dụng.

## Sau đợt rà soát P0–P11
- Đã chuyển sang SVG gốc cho Tả tranh. Không phát hành JPG cũ.
- Mã Lô 1 có sẵn nhưng thiếu chứng cứ phê duyệt. Giữ nguyên mã, không suy diễn đã duyệt. Xem PHASE_REPORT_P10.md.
- Bài 6–49 bị trùng mã và nội dung. Giữ tệp để đối chiếu, chỉ nạp Lô 1. Nếu từng học bằng bản lỗi cần đối chiếu tiến độ từ sao lưu trước khi quyết định xử lý.
