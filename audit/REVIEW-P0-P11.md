# Đối chiếu P0–P11 · 13/12/2026

Bản kiểm trên máy sau khi phát hiện nhiều thay đổi cùng thư mục. Báo cáo này cập nhật kết quả ở các biên bản cũ. Không có thao tác commit, push, deploy, sửa Supabase từ xa hay dùng khóa AI thật.

| Mục | Đã kiểm hoặc đã sửa | Còn mở |
|---|---|---|
| P0 | /mic-test, ghi âm mô phỏng, trình duyệt từ chối mic, xem [kết quả Whisper trước đây](PHASE_REPORT_P0.md) | Giọng Nhật, tốc độ Whisper và micro thật từng máy, hạn mức tài khoản thực tế |
| P1 | 54 ảnh chín màn, 24 ảnh bốn màn bổ sung. Gỡ nhãn nút phóng to không khớp chữ hiển thị | Người học duyệt điện thoại, zoom trình duyệt thật 200% |
| P2 | Sao lưu, trộn sự kiện, RLS PostgreSQL mô phỏng. Chủ dự án xác nhận SQL và Google localhost | Kiểm hai máy đã có sự kiện cùng State Hash |
| P3 | Khung 50 bài, 5 bài thử, kiểm token, kana, đồ thị, số lượng và mã. Có phương án TTS khi file mẫu lỗi | Chưa duyệt hai bên, chưa xác nhận hết phạm vi từ, độ tự nhiên, lỗi YouTube thực tế |
| P4 | Phản xạ, mốc 10 và 50, buổi 30 phút với đồng hồ mô phỏng. Bảo vệ mã R-0101 khỏi ghi đè | Chưa thử 30 phút thật. Kho 900 câu nháp chưa đủ chuẩn phân nhóm. Chưa duyệt SHA |
| P5 | Xen kẽ ưu tiên điểm đến hạn, cố định thứ tự trong buổi, bản đồ điểm hay nhầm, luyện nói có mic | Chưa có 24 mục được người duyệt xác nhận cho từng điểm. Chờ thử nhiều ngày |
| P6 | Tầng 3 AI tắt, tự xác nhận, kiểm tỷ lệ tái sử dụng với từng biến cố. Ôn chặng theo nhóm 5 bài | Chờ thử nói thật. D3 thân mật từ bài 20 chờ học liệu |
| P7 | Dùng 5 cảnh SVG nội bộ ở src/app/scene.jsx. Giữ JPG cũ trên máy, loại khỏi Git và Vercel. Đọc TTS giả lập, không có giọng, ẩn tab và tua | Kiểm giọng nói thực, loa và nhiễu nền. 45 cảnh sau chưa phát hành |
| P8 | So hai lần ghi, ước tính có âm và khoảng dừng, tốc độ khi chỉ có kana. Cache theo nhiệm vụ, prompt v1. Kiểm AI tắt, quyền, giới hạn và lỗi giả lập | Chưa đo thời lượng người học 65%, chưa xác nhận Groq, Gemini, 429, timeout thật, kiểm soát vốn từ và thử lại cùng provider |
| [P9](PHASE_REPORT_P9.md) | Sáu cổng, bản đồ, phiếu Markdown, hai bài nói | Cần một người nghe thật |
| [P10](PHASE_REPORT_P10.md) | Phát hiện và loại 44 bộ trùng khỏi ứng dụng. Giữ nguyên hash | Chờ Lô 1 được duyệt. Chưa hoàn tất Lô 2–10 |
| [P11](PHASE_REPORT_P11.md) | 12 câu luyện JLPT, ghi kết quả và đối chiếu điểm quy đổi, PWA | Cài đặt trên điện thoại thật, triển khai và kiểm OAuth production |

## Kết quả trên máy

- npm.cmd test đạt 47/47. npx.cmd playwright test --workers=1 đạt 58/58 trên Chromium và mô phỏng Pixel 5. Không suy rộng sang Safari, Edge, Brave hoặc thiết bị vật lý.
- npm.cmd run lint không có lỗi, 75 cảnh báo. npx.cmd tsc --noEmit qua phạm vi tsconfig hiện tại. noImplicitAny đang tắt, chưa kiểm tĩnh toàn bộ JSX.
- npm.cmd run build đạt. Còn cảnh báo gói lớn và eval của thư viện onnxruntime-web. npm.cmd run audit:p1 và npm.cmd run audit:release qua. Kiểm kích thước 360, 390, 768, 1024, 1280, 1366, 1440 và mô phỏng 720×450. 78 ảnh ở 390, 768, 1366, hai giao diện. Không phát hiện tràn ngang hoặc lỗi axe serious/critical trong phạm vi kiểm. Đã xem thủ công một số ảnh, không khẳng định đã xem toàn bộ bằng mắt.
- npm.cmd run test:backup, npm.cmd run test:rls và npm.cmd run validate:content qua phần đang dùng. npm.cmd run coverage:course -- --final trả 1 đúng với dữ liệu chưa hoàn tất.
- Lưu ý khi nhập dữ liệu cũ, tiến độ phát sinh ở bản thử có ID trùng cần đối chiếu bản sao lưu. Không tự xóa hay ánh xạ lại lịch sử.

## Kiểm thật tiếp theo

Dùng [hướng dẫn triển khai](../docs/VERCEL.md), [mẫu kiểm thiết bị](../docs/MUC-16.md) và [gói duyệt](LOT-1-REVIEW.md). Chưa xác nhận mic, giọng Nhật, Whisper, PWA iOS/Android, AI nhà cung cấp, người nghe, đồng bộ production hoặc nội dung đã duyệt.
