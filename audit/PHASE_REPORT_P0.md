# P0 · Khảo sát và nền · 12/12/2026

## Kết quả rà soát

Bản có sẵn chưa đủ cổng P0. SOURCES còn chỗ trống, STATE mô tả việc đã lỗi thời, ADR chưa chốt và README nói tới nút 440 Hz không có trên trang đang chạy. Trang cũ tự nạp Whisper trong luồng giao diện, dùng sai dữ liệu tiến trình, thiếu phép thử giọng Nhật và nhận dạng trình duyệt riêng.

- Cập nhật AGENTS.md, README.md, .env.example, docs/{STATE,SOURCES,DECISIONS}.md và audit/QUESTIONS.md. Không đổi dữ liệu bài học, khóa SHA, cấu hình riêng hay triển khai.
- src/components/WhisperTest.jsx, probe.css và src/lib/whisper-worker.js cung cấp trang thử độc lập. Dùng ảnh EnVi để bố trí hai cột. Không truy cập được Figma Make nên chưa đối chiếu prototype động.
- src/components/layout/AppShell.jsx sửa nhóm menu vốn lọc sai khóa và thêm lối vào trang thử. src/index.css cùng tailwind.config.js đọc đúng giá trị RGB và bỏ tải font ngoài. tests/e2e/app.spec.ts kiểm đúng tiêu đề thay cho truy vấn trùng với nút điều hướng. tests/e2e/mic.spec.ts kiểm trang thử.

## Cổng

| Yêu cầu | Kết quả | Bằng chứng |
|---|---|---|
| Khung dự án, hướng dẫn và quyết định | Đạt cho P0 | Vite có sẵn, ADR-001 đến 004. Cần duyệt sai khác Next.js trước P1. |
| Trang thử chạy laptop | Đạt ở mức phần mềm | HTTP 200 tại /mic-test. [Desktop](p0-desktop.png) · [Mobile mô phỏng](p0-mobile.png). Đã xem cả hai ảnh. |
| Bảng nguồn | Đạt về phạm vi phụ lục D | [Nguồn](../docs/SOURCES.md) ghi rõ phần CHƯA xác minh, đặc biệt quota Gemini theo dự án, quyền pitch và giọng từng thiết bị. Không dùng các mục thiếu quyền. |
| Mic vật lý, TTS và nhận dạng thật | CHỜ chủ dự án kiểm | Chromium headless không liệt kê giọng Nhật. Không suy rộng sang Windows, Brave, Edge hoặc Safari iOS. |
| Thử điện thoại | CHỜ chủ dự án kiểm | Chưa có tên giọng và số đo điện thoại. P0 chưa nghiệm thu. |

## Đo thật trên laptop với nguồn âm tổng hợp

Dùng Playwright Chromium headless mở Vite, đưa MP3 L16-004.mp3 có sẵn (giọng tổng hợp, nguồn VOICEVOX:四国めたん và VOICEVOX:ずんだもん của kho) qua Web Audio vào MediaRecorder thay mic vật lý. Chép hai lần cùng bản ghi trên một trang. Chạy Worker thật, tải trọng số qua mạng. Thời gian giây theo performance.now, không đại diện mọi máy.

| Lần đo | Bản ghi | Tải và khởi tạo | Suy luận | Tổng lần đầu | Tổng lần hai |
|---|---:|---:|---:|---:|---:|
| Trước khi ghim phiên bản | 4,50 | 14,05 | 5,24 | 19,48 | 4,10 |
| Sau khi ghim phiên bản | 4,55 | 10,33 | 5,65 | 16,23 | 5,24 |

Tổng gồm giải mã và trao đổi với Worker. Lần hai dùng lại model trong RAM. Đây là hai lần đo độc lập, không kết luận ghim phiên bản làm tăng tốc.

- Câu gốc 「切符を買って、改札を通って、電車に乗ります。」
- Whisper trả 「キップを買って開発を通って練習に乗ります」
- Sai 改札 và 電車 làm đổi nghĩa. Không lấy bản chép tự động làm kết luận về phát âm. Cần thử thêm giọng người Việt trên điện thoại.

## Kiểm thử trên máy tính

| Lệnh PowerShell | Kết quả |
|---|---|
| npm.cmd run lint | 0 lỗi, 71 cảnh báo trên repo |
| npx.cmd tsc --noEmit | Qua trong phạm vi tsconfig hiện tại. Chưa bao phủ JSX, noImplicitAny tắt. |
| npm.cmd test | 14/14, 7 tệp |
| npm.cmd run build | Qua, có bundle Worker riêng |
| npx.cmd playwright test --workers=1 | 10/10 Chromium và Pixel 5 mô phỏng. [MOCK] mic, TTS và nhận dạng trình duyệt. Chặn mạng ngoài và /api, /models khi ghi/phát mặc định. |
| npm.cmd run validate:content | Qua theo script cũ. Chưa chứng minh nội dung đã được duyệt hoặc khóa từng vùng. |
| npm.cmd run test:backup | Qua trên fake-indexeddb. Chưa xác nhận hai thiết bị. Script cũ dùng danh sách khóa cấp đầu khi băm JSON nên có thể bỏ sót thay đổi lồng nhau. |

Kiểm chiều rộng 360, 390, 768, 1024, 1280, 1366, 1440 và 720 CSS px. Chưa kiểm zoom trình duyệt thực 200% hoặc axe. Không có chấm điểm, dịch bắt buộc hay API AI trên đường thử mặc định. Không đánh giá toàn bộ các phase cũ. Onset, ngừng nói, mora/phút và lưu lâu dài chưa được nghiệm thu ở trang thử này.

## Chủ dự án thực hiện

1. Mở /mic-test và làm theo [README](../README.md) trên laptop và điện thoại. Không cần SQL hoặc khóa dịch vụ.
2. Báo tên máy, trình duyệt, giọng ja-JP, nghe lại có rõ không, thời lượng bản ghi, thời gian tải, tổng lần đầu và lần hai, từ bị chép sai. Chỉ thử nhận dạng trình duyệt nếu đồng ý.
3. Xem [câu hỏi mở](QUESTIONS.md), đặc biệt quyết định kiến trúc trước P1. Chưa commit, push hoặc deploy.

Dừng chờ duyệt để sang P1.

## FINAL v3 · 14/12/2026

1. scripts/audit-content.mjs, audit/GAP_ANALYSIS.md và ADR-008. Sửa src/lib/sample-audio.js, kit.jsx, studio.jsx, account.jsx. Thêm 74 MP3 VOICEVOX:四国めたん và scripts/speaking-audio.py. Bổ sung nền tối /mic-test.
2. Đạt kiểm tra trang thử trên Chromium với mic mô phỏng, nguồn có bảng và đánh dấu phần chưa xác minh trong docs/SOURCES.md. CHỜ chủ dự án kiểm phần cứng. Vite còn khác stack mục 4.
3. Laptop · lint 0 lỗi 75 cảnh báo. TSC lỗi tuple ở p0-matrix rồi exit 0 sau khi khai báo as const. Vitest 50 qua. Build qua. Playwright 61 qua, 1 bỏ qua do ma trận chạy một lần trong dự án Chromium. validate:content qua phạm vi 5 bài, test:backup qua. Đã xem audit/v3/p0-sheet.png của 390×844, 768×1024 và 1366×768 cả hai nền. Chưa thử loa vật lý.
4. Chủ dự án mở /mic-test qua HTTPS, ghi một câu, nghe lại, bấm Chép bằng Whisper hai lần. Ghi giọng ja-JP, thời gian tải, thời gian suy luận và trình duyệt. Thử nghe đề và hai mẫu /speaking khi có bản mới.
5. CHƯA xác nhận Brave, Edge, iOS, thiết bị thật, dịch vụ thật hoặc đồng bộ hai máy. MP3 chỉ phủ câu có trong chỉ mục. Xem QUESTIONS.md.
6. Tiếp tục phần độc lập theo chỉ thị làm liên tục.
