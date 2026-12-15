# P1 · Khung giao diện và bản mẫu [MOCK] · 12/12/2026

## Đối chiếu và phạm vi

Bản cũ thiếu đường dẫn riêng cho Âm và Free Talk, một số mục dùng chung màn Nói theo chủ đề. Menu điện thoại, trạng thái, chủ đề tối và bằng chứng ảnh chưa đủ theo mục 9, 12 và 13. Đã xem được màn Hôm nay trên Figma Make trong Chromium sau khi chờ tải preview. Các màn học dựa trên ảnh EnVi trong yêu cầu và mục 9.2. Không đánh giá độ khớp từng pixel với toàn bộ Figma.

Danh sách P1 ghi 9 tên dù tiêu đề ghi 8. Dựng đủ cả 9.

| Đường dẫn | Thử trên bản mẫu |
|---|---|
| /today | Đổi thời lượng, sắp lại thứ tự, bỏ qua, vào chế độ luyện ẩn menu |
| /reflex | 10 thẻ minh họa, nghe và lật thẻ, tự đối chiếu, danh sách, trắc nghiệm và màn mốc. Từ bài 11 cần bấm gợi ý |
| /sounds | Cặp âm, mẹo khẩu hình, nói thành câu, tự đối chiếu bằng chữ và biểu tượng |
| /free-talk | 3 chế độ, cụm giữ nhịp và lượt chat kịch bản, AI tắt |
| /shadowing | 4 bước, audio cục bộ, tốc độ, A–B, furigana, iframe YouTube và cách quay lại audio |
| /speaking | 5 câu, gợi ý, bản chép sửa được, hai mẫu trả lời, nút câu trước và tiếp |
| /grammar | Xếp cụm, tìm lỗi, viết lại, chia thể và bản đồ minh họa |
| /vocab | 6 từ minh họa, lọc, tìm kiếm, chi tiết, thẻ, trắc nghiệm |
| /lessons | 5 chặng, mỗi chặng 10 bài, chọn tự do, mở mẫu 5 bước tại /dialogue và nhớ bước trong tab |

## Cổng P1

| Cổng | Kết quả | Bằng chứng |
|---|---|---|
| 390×844, 768×1024, 1366×768 × sáng/tối | Đạt trên Chromium | [Thư viện 54 ảnh](p1/index.html), đã xem ảnh tổng hợp, sửa mic, nền minh họa và khoảng cách. [Điện thoại](p1/today-light-390.png) · [Desktop tối](p1/today-dark-1366.png) |
| axe 0 serious | Đạt trên 54 trạng thái đầu | [Kết quả](p1/results.json) 0 serious và 0 critical. Chưa phải chứng nhận WCAG toàn bộ tương tác |
| Không tràn 360 | Đạt | Kiểm 360, 390, 720, 768, 1024, 1280, 1366, 1440 px, hai nền. Thử thêm CSS zoom 200% ở 1440×900 trên cổng 3000, chưa thử phím zoom thực của từng trình duyệt |
| Không đỏ, nút đủ lớn | Đạt trong ma trận | Đã xem ảnh, rà màu CSS hiển thị và đo nút ≥44 px, mic ≥72 px trong script. Sakura chỉ trang trí. Không có vùng xóa ở P1 |
| Chủ dự án duyệt điện thoại | **CHỜ chủ dự án kiểm** | Chưa xác nhận iPhone, Safari, Edge, Brave, thiết bị Android thật |

## Tệp và kiểm thử

- src/app chứa prototype, kit, practice, foundation, error.tsx và CSS. src/main.jsx, index.html, src/components/ui/button.jsx, public/fuji.svg và public/licenses cho khung, chủ đề, Radix và font. /?legacy giữ bản cũ. /mic-test giữ trang P0.
- src/lib/youtube.ts, tests/youtube.test.ts, tests/e2e/design.spec.ts, scripts/audit-p1.js. Điều chỉnh package.json và khóa gói, ESLint, Playwright, Vite. Cập nhật AGENTS.md, README, STATE, SOURCES, DECISIONS và QUESTIONS.
- Chạy trên Windows với npm.cmd và npx.cmd. npm ci kiểm bằng dry-run. Không ghi đè kho dữ liệu học.

| Lệnh | Kết quả |
|---|---|
| npm.cmd run lint | 0 lỗi, 72 cảnh báo trong repo |
| npx.cmd tsc --noEmit | Qua theo phạm vi tsconfig, JSX chưa được kiểm kiểu đầy đủ |
| npm.cmd test | 16/16, 8 tệp |
| npm.cmd run build | Qua |
| npx.cmd playwright test --workers=1 | 18/18 trên Chromium và Pixel 5 mô phỏng. Có kiểm 10 thẻ với 0 request /api, đổi nền sau tải lại, nhập và giữ bước, chặn YouTube để thử chuyển lại audio |
| npm.cmd run audit:p1 | Qua 54 tổ hợp trên bản build |
| npm.cmd run validate:content | Qua theo script sẵn có. Chưa duyệt học liệu |
| npm.cmd run test:backup | Qua trên cơ sở dữ liệu giả lập. Giới hạn hàm băm như báo cáo P0 |

## Giới hạn và việc cần duyệt

- Đây là bản mẫu. Mic không ghi âm thật, nhận xét và tiến độ chỉ minh họa. Không khởi chạy AI. Sự kiện lifeline_used chỉ phát trong giao diện. Chưa triển khai lưu sự kiện học, đồng bộ, kiểm tra mốc 50 thật hay toàn bộ nội dung. Tả tranh, Đọc, Sổ tay có trang chờ.
- Nhận dạng liên kết YouTube và tạo iframe đã được kiểm, chưa xác nhận video bên ngoài phát được. TTS phụ thuộc giọng cài trên máy. Trạng thái thử ở /today?state=loading, /today?state=empty, /today?state=error và /speaking?state=denied.
- Giữ Vite và Button theo cấu trúc shadcn/ui của repo với Radix Slot. Không chuyển toàn dự án sang Next.js. ESLint 9 đã hết hỗ trợ, dùng để tương thích bộ plugin hiện tại. Xem [ADR-005](../docs/DECISIONS.md) và [câu hỏi](QUESTIONS.md).
- Kiểm máy thật theo [README](../README.md). Mở /today, thử cả hai nền, vào Luyện nói và Bài học, kiểm chữ Nhật, thanh dưới, gõ bản chép khi bàn phím mở. Báo tên máy, trình duyệt, màn cần chỉnh và ảnh nếu có. Việc thử âm thanh P0 vẫn đang chờ riêng.
- Chưa commit, push hoặc deploy.

Dừng chờ duyệt để sang P2.

## FINAL v3 · 14/12/2026

1. Cờ legacyStudy trong src/lib/features.js chỉ cho phép mở lại màn cũ ở dev khi bật rõ. Bản build đưa liên kết cũ về lộ trình. Đã sửa prototype, evidence, foundation, dialogues, thêm /stage hai cột, bỏ luyện thi khỏi hồ sơ hiển thị. Giữ nguyên lịch sử.
2. Đạt kiểm giao diện ban đầu qua npm.cmd run audit:p1. Đã xem audit/v3/p1-sheet.png. 54 ảnh của 9 trang, 3 kích thước và 2 nền. Không phát hiện lỗi serious/critical, tràn ngang 360 hoặc nút nhỏ trong vùng script kiểm. Chưa kiểm mọi trạng thái mở rộng, zoom trình duyệt thật và độ dài chữ. CHỜ chủ dự án duyệt điện thoại.
3. Laptop · lint 0 lỗi 75 cảnh báo, tsc qua, Vitest 50 qua, build qua, validate:content qua trong phạm vi cũ, test:backup qua. Playwright lần đầu 60 qua 1 lỗi do đo sự kiện âm thanh cũ. Chuyển sang đợi đúng URL, sửa cách đọc JSON trong Node, 6 lượt liên tiếp qua, hồi quy 61 qua 1 bỏ qua ma trận lặp. Máy chủ Playwright bật VITE_LEGACY_STUDY cho hồi quy các màn cũ. Ma trận và điều hướng đã kiểm trên build không có cờ.
4. Chủ dự án kiểm màn hình thật ở Hôm nay, Nói theo chủ đề và bước Nhập vai. Thử bàn phím khi mở mic và quay dọc.
5. CHƯA xác nhận điện thoại. Cổng tự nhiên chưa thay thế JLPT cho đến P7. Vẫn cần kiểm khi nội dung dài.
6. Tiếp tục P2 theo chỉ thị chiến dịch.
