# Việc cần chủ dự án kiểm · 15/12/2026

## 1. Mở bản đang làm trên laptop

Trong PowerShell, chạy từng dòng. Nếu đã có node_modules thì không cần cài lại.

```powershell
Set-Location -LiteralPath 'C:\Users\LENOVO\Desktop\Nihongo-Speaking'
if (-not (Test-Path -LiteralPath '.\node_modules')) { npm.cmd ci }
npm.cmd run dev -- --host localhost --port 3000 --strictPort
```

Mở http://localhost:3000/today rồi chọn Bài 1. Trên trang Nói theo chủ đề, thử Nghe câu hỏi và cả hai nút Nghe mẫu. Trong Cài đặt, chọn Tự động và mở Thử loa bằng MP3 tiếng Nhật. Có 2.488 MP3 được kiểm trên máy. Trình duyệt cần có giọng Nhật cho nội dung động. Khi âm thanh không phát, ghi lại tên nút, câu tiếng Nhật và thông báo. Không gửi tệp .env.local.

## 2. Bảo toàn dữ liệu và kiểm đồng bộ

1. Ở từng trình duyệt có tiến độ, vào Cài đặt, xuất JSON và ZIP âm ghi. Cất riêng tư trước khi thử. Không xóa hồ sơ. Dữ liệu khách của localhost khác dữ liệu khách của tên miền Vercel.
2. Kiểm cùng một phiên bản ứng dụng trên hai thiết bị, cùng tài khoản Google. Tạo một lượt học và chờ cả hai báo 0 chờ gửi. Vào Cài đặt, so Mã kiểm tra dữ liệu. Thử chiều ngược lại. Âm thanh lưu riêng trên từng máy. Không gửi toàn bộ tệp sao lưu vào chat.
3. Nếu khác, ghi thiết bị, giờ thử, số sự kiện, số chờ gửi và có/không khớp. Không tự xóa hoặc nhập đè.

## 3. Thiết bị thật

Bản mới chưa được đưa lên Vercel. Trên điện thoại cần URL HTTPS của bản mới khi đã được chủ dự án cho phép triển khai. localhost trên điện thoại trỏ vào chính điện thoại. Không dùng HTTP qua địa chỉ LAN để kết luận mic hỏng.

| Môi trường | Thao tác | Kết quả |
|---|---|---|
| Windows Brave, Edge | /mic-test, cấp rồi từ chối mic, thu và phát lại, chọn ja-JP, đo thời gian Whisper tải lần đầu và lần sau, thử SpeechRecognition | CHƯA xác nhận |
| iPhone Safari | Mở HTTPS, cài màn hình chính, mở từ biểu tượng, ghi/dừng/phát lại, chuyển ứng dụng, quay lại, kiểm giọng Nhật và âm lượng | CHƯA xác nhận |
| Android Chrome | Cài PWA, mở lại, thử mic, chuyển tab, nghe mẫu, từ chối quyền, nhập tay, dùng nút Thoát | CHƯA xác nhận |
| Hai máy | Kiểm đồng bộ, không gửi tệp âm thanh qua Supabase | CHƯA xác nhận |
| Buổi Chuẩn | 30 phút thật tắt AI, đến hết tóm tắt. Đo riêng phút thực nói, không tính khoảng im lặng. Thử vai 3 không gợi ý, nghe lại và xác nhận từng ý | CHƯA xác nhận |

## 4. AI tùy chọn

Đã có thông tin từ chủ dự án rằng đăng nhập Google hoạt động trên bản cũ. Không cần tạo lại tài khoản. Xem [hướng dẫn môi trường](../docs/VERCEL.md) và [SQL](../docs/P2-SETUP.md). Không đặt khóa bí mật vào biến VITE_.

1. Dùng bản có API và cấu hình chủ sở hữu. Tắt AI, mở Network, lọc /api/conversation. Thử luyện và xem mẫu, kỳ vọng 0 request.
2. Bật AI, ghi một câu không chứa thông tin riêng. Chỉ bấm Chép qua Groq khi đồng ý gửi âm thanh. So bản chép với bản ghi, sửa rồi bấm Nhận góp ý. Xác nhận dữ liệu không bị mất. Chỉ kết luận provider cụ thể hoạt động khi có bằng chứng provider đó đã xử lý.
3. Kiểm ngân sách bằng số lượt trước và sau trong Supabase. Không cố dùng cạn hạn mức miễn phí. Nếu gặp 429 hoặc timeout, kiểm tra có thông báo và có thể nghe lại, sửa chữ, tự đối chiếu. Ghi mã lỗi và thời gian, không gửi token, log chứa header hay khóa.
4. Khách chỉ được dùng tính năng cục bộ. Chưa có bằng chứng dịch vụ thật cho bản này.

## 5. Duyệt nội dung và phiếu người nghe

Mở gói theo thứ tự, mỗi gói 5 bài. Người Nhật hoặc giáo viên rà từng mã, mức lịch sự, tần suất sử dụng, độ tự nhiên, cách đọc và các câu cần sửa. Chủ dự án ghi quyết định riêng sau khi nghe thử. Mọi gói vẫn là auto_checked. Chưa có phê duyệt và chưa tạo SHA v3.

- [Lô 1 · Bài 1–5](v3/REVIEW-01.md)
- [Lô 2 · Bài 6–10](v3/REVIEW-02.md)
- [Lô 3 · Bài 11–15](v3/REVIEW-03.md)
- [Lô 4 · Bài 16–20](v3/REVIEW-04.md)
- [Lô 5 · Bài 21–25](v3/REVIEW-05.md)
- [Lô 6 · Bài 26–30](v3/REVIEW-06.md)
- [Lô 7 · Bài 31–35](v3/REVIEW-07.md)
- [Lô 8 · Bài 36–40](v3/REVIEW-08.md)
- [Lô 9 · Bài 41–45](v3/REVIEW-09.md)
- [Lô 10 · Bài 46–50](v3/REVIEW-10.md)

Ở bài 25 và 50, ghi âm rồi vào Tiến bộ → Hồ sơ → N5 hoặc N4 → Người nghe hiểu. Người thật chọn bản ghi tương ứng, nhập phiếu đủ 5 tiêu chí, nhận xét và quyết định. Có thể dùng bí danh. Mỗi mốc 10 bài có gói ZIP để người học tự chia sẻ. Không gửi ghi âm ra ngoài khi chưa đồng ý. Ứng dụng không cấp chứng nhận.

## 6. Chạy lại kiểm tra

Mở PowerShell thứ hai. Mỗi dòng chạy riêng. Nếu một dòng báo lỗi, giữ lại lỗi trước khi chạy tiếp.

```powershell
Set-Location -LiteralPath 'C:\Users\LENOVO\Desktop\Nihongo-Speaking'
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd test
npm.cmd run build
npx.cmd playwright test --workers=1
npm.cmd run validate:content
npm.cmd run test:backup
node .\scripts\audit-v3.mjs
node .\scripts\test-speaking-build.mjs
node .\scripts\check-scenes.mjs
node .\scripts\check-p9.mjs
npm.cmd run audit:release
```

Playwright mặc định có hỗ trợ các màn cũ trong môi trường kiểm thử. Các script kiểm bản build chạy giao diện v3. Không cần chạy lại SQL, đổi khóa hoặc triển khai để kiểm tra cục bộ.
