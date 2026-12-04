# Nihongo Speaking

## P7 · 1.000 câu và kiểm tra nói

**Bài học** và **Phản xạ** có nội dung cho cả 50 bài. Mỗi bài có 20 câu giao tiếp
và một Reference kèm hướng dẫn. Câu mới được lưu theo lô trong
[`data/sentences`](data/sentences/) và đang ở trạng thái `draft`. Bài 0 về âm
tiếng Nhật vẫn truy cập được trong **Bài học**.

Trong **Tiến bộ**, bài kiểm tra nói N5 mở khi Bài 25 đạt “Đã qua” và N4 mở
khi Bài 50 đạt “Đã qua”. Mỗi bài có phản xạ, nói độc thoại và hội thoại theo
tình huống. Đồng hồ và kết quả tự đánh giá chạy cục bộ.

```powershell
npm run check:p7
npm test
npm run build
```

## P6 · Free Talk, Coach và Mission

Free Talk và Coach nằm trong **Tự nói**. Mission nằm trong **Hội thoại**.
AI tắt khi vào nhóm màn luyện và chỉ gửi câu nhập sau khi người dùng đồng ý
và bấm gửi. Các màn dùng câu gợi ý, hướng dẫn hoặc lượt thoại có sẵn khi AI
tắt, lỗi hoặc quá thời gian chờ.

1. Dùng dự án Google AI Studio thuộc Free tier và lưu khóa trong Supabase
   Edge Function Secrets với tên `GEMINI_API_KEY`.
2. Triển khai `supabase functions deploy gemini-practice --project-ref <project-ref>`.
3. Cấu hình Supabase frontend như P4, đăng nhập qua **Đồng bộ**, rồi bật AI trong
   màn luyện để kiểm tra. Function xác thực access token qua Supabase Auth.

Lô câu mới dùng [phạm vi ngữ pháp](data/grammar-scope.json) từ bộ 50 Reference.
[L01–L05](data/sentences/L01-L05.json) gồm 100 câu ở trạng thái `draft`.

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

## P4: đồng bộ nhiều thiết bị (tùy chọn)

Ứng dụng tiếp tục lưu và chạy offline bằng IndexedDB. Đồng bộ dùng Supabase
Auth email magic link và bảng Postgres có RLS; không bắt buộc đăng nhập khi mở
app. Mỗi phiên học được lưu theo thiết bị, còn lịch FSRS trên máy nhận được
dựng lại từ lịch sử câu trả lời để không ghi đè các lượt học đồng thời.

1. Tạo dự án Supabase và chạy
   `supabase/migrations/20250616000000_create_study_sync_records.sql` trong SQL
   Editor hoặc qua Supabase CLI.
2. Trong Authentication > URL Configuration, thêm URL triển khai và
   `http://localhost:5173` vào Site URL/Redirect URLs để magic link quay về app.
3. Sao chép `.env.example` thành `.env.local`, rồi điền Project URL và anon
   (publishable) key từ Supabase. Không dùng `service_role` key trong frontend.
4. Chạy `npm run dev`, mở **Tiến bộ**, gửi magic link đến email và bấm
   **Đồng bộ ngay** sau khi đăng nhập.
5. Mở cùng tài khoản trên thiết bị thứ hai, đăng nhập và đồng bộ. Kiểm tra
   phiên, lịch ôn và trạng thái bài học trên cả hai thiết bị trước khi xác nhận
   cổng “hai thiết bị không mất dữ liệu”.

Kiểm thử tự động mô phỏng luồng xuất dữ liệu ở thiết bị này và nhập/ghép trên
thiết bị kia; xác nhận cloud thực tế cần cấu hình Supabase và thử trên hai
thiết bị. Kiểm tra offline 30 phút và mobile qua HTTPS vẫn đang chờ chủ dự án
kiểm tra.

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
đánh dấu `[MOCK]`. AI và chấm điểm chưa được triển khai.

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
