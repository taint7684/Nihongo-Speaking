# Nihongo Speaking

## P3: Phản xạ, ôn tập và offline

Màn **Phản xạ** lưu lịch FSRS, lượt đang làm và trạng thái từng bài trong
IndexedDB. Mỗi phiên phản xạ có 10 câu; người học tự đánh giá, từ 8/10 lượt
nhớ được thì bài chuyển sang **Đã qua**. Có thể kiểm tra lại sau 7 ngày để
chuyển sang **Chắc**. Màn **Tiến bộ** hiển thị số câu đến hạn và trạng thái
đã lưu trên thiết bị. Ứng dụng không tự nhận dạng lời nói hoặc chấm phát âm.

PWA cache app shell và các asset nội bộ khi mở lần đầu có mạng. Để kiểm tra:

```powershell
npm test
npm run build
npm run preview
```

Mở URL preview khi online, chờ trạng thái **Offline sẵn sàng**, rồi dùng
DevTools > Network > Offline và tải lại trang. Thực hiện một phiên phản xạ,
đổi sang **Tiến bộ**, rồi tải lại để xác nhận phiên và tiến độ vẫn còn. Cổng
P3 yêu cầu chủ dự án chạy trọn một phiên 30 phút offline; kiểm tra tự động
không thay thế bước xác nhận thời lượng này. Dữ liệu chỉ nằm trong trình duyệt
hiện tại; xóa dữ liệu trang sẽ xóa cả lịch học.

## P2: Bài 0, nội dung 1–5 và luyện nói

Trong màn hình **Bài học**, chọn Bài 0–5 để xem bảng kana, âm đặc biệt, pitch
accent, 100 câu và năm Reference/Communication Guide. Nội dung câu và hội thoại
đang ở trạng thái DRAFT. Luyện shadowing có ba nấc; bản ghi micro được so sánh
giữa các lượt của chính người học, không có điểm phát âm.

Audio tham chiếu VOICEVOX chưa được sinh/cài trong dự án. Vì vậy nút nghe mẫu
đang bị khóa cho tới khi có file audio và thông tin credit. Phần ghi âm yêu cầu
quyền micro và HTTPS trên điện thoại.

```powershell
npm test
npm run build
```

## P1: prototype UI

Mở `/` để xem sáu màn hình mẫu: Hôm nay, Bài học, Phản xạ, Tự nói, Hội thoại
và Tiến bộ. Điều hướng và các lựa chọn chính có thể bấm thử; nội dung mẫu được
đánh dấu `[MOCK]`. AI, đồng bộ, tài khoản và chấm điểm chưa được triển khai.

Trang kiểm tra P0 vẫn truy cập được tại `/mic-test`.

## P0: thử micro, VAD và audio

Yêu cầu: Node.js 20.19+ hoặc 22.12+.

```powershell
npm install
npm run dev
```

Mở địa chỉ localhost mà Vite hiển thị. Cho phép quyền micro, nói câu mẫu,
kiểm tra thanh tín hiệu và phát lại bản ghi; nút còn lại phát âm thử 440 Hz.

Để thử trên điện thoại, máy tính và điện thoại cần cùng mạng và trình duyệt
điện thoại phải truy cập trang qua HTTPS. `getUserMedia` thường bị chặn trên
địa chỉ HTTP dùng IP mạng nội bộ; localhost trên máy tính là ngoại lệ an toàn
của trình duyệt. Chưa cấu hình chứng chỉ HTTPS trong P0.

Phát hiện giọng nói hiện tại là ngưỡng RMS thử nghiệm, không phải mô hình VAD
hoàn chỉnh. Âm thanh không gửi lên máy chủ; bản ghi chỉ được giữ trong bộ nhớ
trình duyệt cho đến khi tải lại trang hoặc đóng tab.
