# P2 · Dữ liệu, đồng bộ, sao lưu · 12/12/2026

## Kết quả rà soát bản cũ

Mã trước P2 lưu thẻ, bài và phiên trong Dexie, dùng magic link và upsert bản ghi theo thiết bị. Thiếu event/outbox/cursor theo mục 5. Hàm băm cũ chỉ đưa khóa cấp gốc vào JSON.stringify, có thể bỏ qua dữ liệu lồng nhau. Cài đặt P1 là hộp thoại minh họa. Đã giữ khung và màu của prototype Figma Hôm nay và ảnh EnVi đã xem ở P1. Cài đặt được thiết kế theo mục 9.3.

## Đã thay đổi

- src/lib/store.js, src/data/studyStore.js và src/lib/events.js thêm Dexie v3, chuyển dữ liệu cũ, tách hồ sơ, sự kiện bổ sung, bản dựng lại và State Hash chuẩn hóa. config/fsrs.json đặt các mốc 5.000, 4.000, 3.000 ms. Không chỉnh kho câu phản xạ.
- src/lib/sync.js, src/data/supabaseClient.js và [SQL](../supabase/migrations/20261212000000_nihongo_events.sql) thêm Google PKCE, hàng gửi, xác minh sau gửi, đọc phân trang theo tài khoản, RLS và trigger cursor.
- src/lib/backup.js thêm JSON có manifest, kiểm từng phần và toàn tệp, xem trước, nhập hợp nhất và ZIP riêng cho âm ghi. scripts/test-backup.js sửa băm dữ liệu cũ, scripts/backup-roundtrip.js thử tệp mới bằng DB dùng một lần. scripts/test-rls.js kiểm chính sách trên PostgreSQL cục bộ.
- src/app/account.jsx và account.css thêm /settings, ConnectionGate và gộp khách khi người học đồng ý. prototype.jsx, foundation.jsx và WhisperTest.jsx nối thao tác thật. Đã xem [desktop sáng](p2/settings-light.png) và [mobile tối mô phỏng](p2/settings-dark.png).
- tests/core.test.ts, tests/e2e/account.spec.ts, package.json, package-lock.json và eslint.config.js. Cập nhật README, AGENTS, STATE, DECISIONS, SOURCES, QUESTIONS và [hướng dẫn P2](../docs/P2-SETUP.md).

## Cổng

| Yêu cầu | Kết quả | Bằng chứng |
|---|---|---|
| Unit reducer và FSRS | Đạt | Đảo thứ tự, cùng thời điểm, trùng UUID, thay đổi lồng nhau, lịch cũ, biên 0,5T / T / 1,5T, dùng gợi ý, chưa nhớ |
| Xuất → xóa → nhập → cùng hash, nhập lần hai không nhân đôi | Đạt cục bộ | Chạy test:backup trên fake-indexeddb. DB v3 xóa thật trong môi trường thử, khôi phục đúng 5 sự kiện. Playwright tải JSON qua UI, nhập ở phiên Chromium khác, cùng mã và lần hai thêm 0 |
| Outbox, cursor, RLS | Đạt trong thử nghiệm | Hai DB với đường truyền [MOCK], thử lỗi mạng, khoảng trống cursor, không nhận nhầm hồ sơ. PGlite chạy migration hai lần, hai chủ sở hữu, chặn anon, chặn ghi chéo, sửa và xóa |
| Hai thiết bị Google thật cùng State Hash | **CHỜ chủ dự án kiểm** | Chưa xác nhận Google OAuth, PostgREST hoặc đồng bộ máy thật. Không dùng hai browser context thay bằng chứng này |

## Lệnh đã chạy

| Lệnh | Kết quả |
|---|---|
| npm.cmd run lint | 0 lỗi, 72 cảnh báo trong repo |
| npx.cmd tsc --noEmit | Qua theo tsconfig hiện tại. Chưa bao phủ JSX/JS đầy đủ |
| npm.cmd test | 25/25, 9 tệp |
| npm.cmd run build | Qua, Vite cảnh báo kích thước gói chính trên 500 kB |
| npx.cmd playwright test --workers=1 | 24/24 trên Chromium desktop và Pixel 5 mô phỏng. Có kiểm offline, xem trước, nhập trùng, bước xác nhận và axe trên Cài đặt 360 px |
| npm.cmd run validate:content | Qua theo script của repo, không thay duyệt học liệu |
| npm.cmd run test:backup | Qua cả bản cũ và v3 |
| npm.cmd run test:rls | Qua bằng PGlite với auth.uid() và vai trò [MOCK] |

## Hạn chế và việc cần làm tay

1. Supabase báo lỗi xác thực 28P01 với kết nối chỉ đọc khi liệt kê bảng và migration. Không xác nhận được cấu trúc từ xa hoặc kết quả Advisors. Không áp SQL vào dự án thật, không thay thiết lập đăng nhập. Dùng [hướng dẫn P2](../docs/P2-SETUP.md) mục 1–4 để sao lưu, chạy SQL, cấu hình Google và URL.
2. Làm mục 5 trên hai thiết bị thật. Hai máy cần có thay đổi riêng, cùng tài khoản, cùng số sự kiện khác 0 và 0 chờ gửi. So đủ 64 ký tự sau khi tải lại. Nếu khác, giữ hai JSON riêng trước khi thử lại, không xóa dữ liệu thật.
3. Tệp sao lưu không mã hóa. Âm ghi chỉ giữ lại nếu bấm lưu, chuyển ZIP thủ công. Hash không bao gồm Blob, hàng chờ, cursor hoặc trạng thái mô phỏng. Khôi phục chỉ hợp nhất với cùng hồ sơ. Khi dữ liệu lớn, replay toàn lịch sử có thể chậm. Kho workflows cũ chỉ chụp một lần, thay đổi phát sinh sau trong giao diện legacy không tự chuyển tiếp.
4. Các màn P1 vẫn minh họa. Chỉ xác nhận bước tự luyện và thao tác tùy chọn tạo tiến độ hoặc cấu hình thật trên các màn đó. Lõi hỗ trợ FSRS và các loại sự kiện cho phase sau. Không triển khai bài tập P3. Không commit, push hoặc deploy.

Dừng chờ duyệt để sang P3.

## FINAL v3 · 14/12/2026

1. src/lib/events.js, store.js, backup.js thêm Dexie v4, bảng myInfo và lessonGate, sự kiện theo mục 5. Nhận JSON v3, xuất v4 và tách ZIP như trước. Studio lưu bản ghi cùng sự kiện trong một giao dịch, dùng lại phép đo onset, dừng chờ mic sau 12 giây. Không chạy SQL từ xa.
2. Đạt unit FSRS và replay, nâng cấp v2/v3 và nhập lại hai lần. CHỜ chủ dự án đối chiếu mã hai thiết bị.
3. Laptop · lint 0 lỗi 75 cảnh báo, tsc qua, Vitest 51 qua, build qua, Playwright 63 qua 1 bỏ qua, validate:content qua 5 bài, test:backup qua. test:rls qua trên PGlite mô phỏng. Ma trận npm build và node scripts/phase-matrix.mjs p2 settings phát hiện một lỗi tương phản, đã bỏ chuyển màu nút đăng nhập và đo lại 0 lỗi. Đã xem audit/v3/p2-sheet.png. Kiểm lại lưu âm khi chạy hồi quy P3 sau khi dùng chung phép đo.
4. Chủ dự án xuất JSON và ZIP trước khi đổi phiên bản. Dùng cùng bản mới trên hai máy, đăng nhập cùng Gmail, nhấn Đồng bộ ngay, đợi 0 chờ gửi rồi so Mã kiểm tra dữ liệu.
5. CHƯA xác nhận thiết bị thật. Mã của v3 có thể khác v4 do bổ sung hai bảng. Không nhập v4 bằng ứng dụng cũ. Giới hạn ZIP hiện tại 128 MiB.
6. Tiếp tục P3.
