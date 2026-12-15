# Nihongo Speaking

## Bản thử FINAL v3 · 15/12/2026

Mở PowerShell trong thư mục dự án với Node 22. Nếu máy đã có thư viện, bỏ qua dòng cài mới.

```powershell
if (-not (Test-Path -LiteralPath '.\node_modules')) { npm.cmd ci }
npm.cmd run dev -- --host localhost --port 3000 --strictPort
```

Mở [Hôm nay](http://localhost:3000/today). Có thể học khi AI tắt. Bài 1–50 vẫn là bản chờ duyệt. Tải dự phòng JSON và ZIP ở địa chỉ đang dùng trước khi đổi máy hoặc tên miền. [Kiểm thiết bị, câu mẫu và gói duyệt](audit/OWNER_CHECKS.md) · [Nghiệm thu](audit/FINAL_CONFORMANCE.md).

Các ghi chú từ 13/12 trở về trước mô tả bản cũ. V3 đã ẩn trang Ngữ pháp, Từ vựng, Đọc và luyện thi. Nội dung hoạt động nằm trong content/v3. Với `validate:content`, đọc cả kết quả kho cũ và kết quả v3. Chạy `node scripts/audit-v3.mjs` để kiểm kê bản đang dùng.

## Lịch sử bản thử · 13/12/2026

Dùng Node 22, chạy `npm.cmd ci` khi cài mới rồi `npm.cmd run dev -- --host localhost --port 3000 --strictPort`. Mở [Hôm nay](http://localhost:3000/today), [Tiến bộ và JLPT](http://localhost:3000/progress) hoặc [Cài đặt](http://localhost:3000/settings). Khách học được khi AI tắt. Nếu đã có dữ liệu ở địa chỉ khác, sao lưu ở đúng địa chỉ trước.

Xem [trạng thái P0–P11](audit/REVIEW-P0-P11.md), [hướng dẫn Vercel](docs/VERCEL.md), [mục 16](docs/MUC-16.md) và [gói duyệt](audit/LOT-1-REVIEW.md). Hiện có 5 bài thử. Kho 1.000 câu cũ không xác nhận đủ 50 bộ bài. Các phần dưới ghi lại những giai đoạn trước.

## P2 · Dữ liệu, tài khoản và sao lưu

- [Mở Cài đặt](http://127.0.0.1:3000/settings) để xem mã kiểm tra dữ liệu, đăng nhập Google, gộp hồ sơ khách hoặc xuất và nhập tệp.
- [Cài đặt từng bước](docs/P2-SETUP.md) · [SQL P2](supabase/migrations/20261212000000_nihongo_events.sql) · [Báo cáo kiểm thử](audit/PHASE_REPORT_P2.md).
- Dùng hồ sơ khách không cần cấu hình Supabase. Để chạy lần đầu xem mục 1 của hướng dẫn P2. Khi thử trên máy cũ cần mở đúng địa chỉ và cổng đã học.
- Thực hiện theo hướng dẫn P2 cho Google PKCE. Các mục P4 và magic link trong tài liệu cũ bên dưới chỉ mô tả phiên bản trước.
- Màn học [MOCK] chỉ ghi nhận lựa chọn thiết lập và bước học được người dùng xác nhận. Không có kết quả AI hoặc lượt nói giả được ghi tự động.

## P1 · Duyệt 9 màn [MOCK]

1. Mở PowerShell trong thư mục dự án. Cài Node.js 22.15.0 hoặc bản tương thích. Chạy các lệnh sau khi cài mới. Nếu đã có máy chủ chạy đúng phiên bản thì chuyển sang bước 2.

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --port 3000 --strictPort
```

2. Mở [Hôm nay](http://127.0.0.1:3000/today) hoặc [thư viện 54 ảnh](http://127.0.0.1:3000/audit/p1/index.html). Bấm biểu tượng trăng để đổi nền. Chọn bài trong thanh trên. Nhãn [MOCK] áp dụng cho toàn bộ dữ liệu và mic mô phỏng. Trang /mic-test vẫn là nơi thử mic thật.
3. Trên điện thoại, dùng cách chuyển tiếp USB hoặc HTTPS của P0 bên dưới và thay /mic-test bằng /today. Muốn chỉ duyệt giao diện trên Wi-Fi riêng tin cậy, có thể chạy hai lệnh dưới rồi mở địa chỉ Network in ra, thêm /today. Cách này phục vụ bản build cho các máy cùng mạng, không cần quyền micro và không triển khai công khai. Không dùng ở Wi-Fi công cộng. Ctrl+C để dừng.

```powershell
npm.cmd run build
npm.cmd run preview -- --port 4173 --strictPort
```

4. Bấm Luyện nói để chọn màn, Bài học để thử lộ trình, Thêm để vào Ngữ pháp và Từ vựng. Kiểm tra phần chữ Nhật, độ dễ chạm mic và vị trí thanh đáy trong cả hai giao diện. Gửi tên máy, trình duyệt, màn và ảnh nếu có chỗ cần sửa.
5. Chạy lại kiểm tra tại máy bằng các lệnh sau. Thư viện ảnh cũng mở trực tiếp bằng [tệp HTML](audit/p1/index.html). Bản cũ có thể xem qua /?legacy.

```powershell
npx.cmd playwright install chromium
npm.cmd run build
npm.cmd run audit:p1
npx.cmd playwright test --workers=1
```

Xem [báo cáo P1](audit/PHASE_REPORT_P1.md).

## P0 · Thử âm thanh trên laptop

1. Cài Node.js 22.15.0 (bản đã thử trên máy này) từ [Node.js](https://nodejs.org/). Mở PowerShell trong thư mục chứa package.json.
2. Kiểm tra phiên bản và cài theo tệp khóa nếu chưa có node_modules. Đuôi .cmd giúp chạy khi PowerShell chặn npm.ps1.

```powershell
node --version
npm.cmd --version
npm.cmd ci
```

3. Khởi động máy chủ cục bộ. Không cần tài khoản, SQL, API key hay .env.local. Không ghi đè .env.local đang có.

```powershell
npm.cmd run dev -- --host 127.0.0.1 --port 3000 --strictPort
```

4. Mở [Thử micro](http://127.0.0.1:3000/mic-test) trong Edge hoặc Brave. Nếu máy chủ đã chạy ở cổng này, mở trang luôn. Nhấn Ctrl+C trong cửa sổ chạy Vite khi thử xong.
5. Chọn từng giọng ja-JP, bấm **Nghe mẫu**. Nếu danh sách trống, ghi “không có”. Bấm mic, cho phép, nói おはようございます。 rồi bấm dừng. Nghe bằng thanh phát hoặc R. Space bật/tắt mic khi con trỏ ngoài ô nhập và nút. Esc hủy.
6. Bấm **Chép bằng Whisper**. Lần đầu cần mạng để tải mô hình từ Hugging Face và bộ chạy từ CDN. Chép lại thời gian khởi tạo, nhận dạng và tổng. Bấm lần hai trên cùng bản ghi, ghi tổng mới. Đối chiếu chữ và sửa trực tiếp. Tải lại trang sẽ mất bản ghi tạm nếu bạn chưa chọn Lưu bản ghi trên máy.
7. Nếu đồng ý cho trình duyệt xử lý giọng nói, mở **Thử SpeechRecognition** và nói lượt mới. Có thể bỏ qua. Kiểm tra cả tình huống từ chối quyền mic, nhập tay rồi bật lại quyền trong cài đặt trang.

### Thử trên điện thoại

Địa chỉ 127.0.0.1 trên điện thoại chỉ tới chính điện thoại. HTTP qua IP Wi-Fi thường không cho dùng mic. Chọn một trong các cách sau.

**Android có cáp USB**

1. Giữ Vite chạy như trên. Bật gỡ lỗi USB và kết nối điện thoại với máy tính cá nhân tin cậy. Xác nhận thiết bị trên điện thoại.
2. Trong Chrome máy tính mở chrome://inspect/#devices, chọn Port forwarding, chuyển cổng 3000 tới 127.0.0.1:3000 rồi bật chuyển tiếp theo [hướng dẫn Chrome](https://developer.chrome.com/docs/devtools/remote-debugging/local-server).
3. Mở http://localhost:3000/mic-test trong Chrome điện thoại. Lặp lại các bước 5–7. Tắt chuyển tiếp và gỡ lỗi USB sau khi thử.

**iPhone hoặc Android qua HTTPS**

1. Nếu đã có bản HTTPS tin cậy chứa đúng phiên bản này, mở đường dẫn /mic-test trên đó. P0 chưa triển khai lên mạng.
2. Để thử qua mạng riêng khi đã có chứng chỉ HTTPS được điện thoại tin cậy, đặt các tệp chứng chỉ và khóa ở ngoài repo. Dùng địa chỉ IP có trong chứng chỉ. Xem [mkcert](https://github.com/FiloSottile/mkcert) nếu cần tạo chứng chỉ phát triển. Không chia sẻ khóa riêng, không bỏ qua cảnh báo chứng chỉ.
3. Chạy bản build trên Wi-Fi riêng. Chỉ chia sẻ thư mục dist qua Vite preview. Nhập IPv4 của laptop và đường dẫn tệp khi được hỏi.

```powershell
npm.cmd run build
$env:LAN_IP = Read-Host "IPv4 Wi-Fi laptop"
$env:TLS_CERT = Read-Host "Duong dan tep chung chi PEM"
$env:TLS_KEY = Read-Host "Duong dan tep khoa PEM"
node --input-type=module -e "import {preview} from 'vite'; import {readFileSync as read} from 'node:fs'; const server=await preview({preview:{host:process.env.LAN_IP,port:4173,strictPort:true,https:{cert:read(process.env.TLS_CERT),key:read(process.env.TLS_KEY)}}}); server.printUrls()"
```

4. Mở địa chỉ HTTPS vừa in, thêm /mic-test trong Safari hoặc Chrome. Lặp lại bước 5–7 và dừng preview bằng Ctrl+C. Cách thử qua HTTPS này CHƯA xác nhận trên điện thoại.

**Mẫu phản hồi** · Máy và trình duyệt … | Giọng ja-JP … | Nghe lại … | Độ dài bản ghi … | Tải … | Nhận dạng … | Tổng lần 1 … | Tổng lần 2 … | Từ chép sai … | SpeechRecognition …

Xem [bảng nguồn](docs/SOURCES.md), [quyết định](docs/DECISIONS.md) và [báo cáo P0](audit/PHASE_REPORT_P0.md).

## Tài liệu cũ của các phiên trước

Các phần dưới mô tả mã đã có, chưa nghiệm thu theo master prompt. Không cần thực hiện cho P0.

## P7 · 1.000 câu và kiểm tra nói

**Bài học** và **Phản xạ** có nội dung cho cả 50 bài. Mỗi bài có 20 câu giao tiếp
và một Reference kèm hướng dẫn. Câu mới được lưu theo lô trong
[`data/sentences`](data/sentences/) và đang ở trạng thái `draft`. Bài 0 về âm
tiếng Nhật vẫn truy cập được trong **Bài học**.

Màn **Hôm nay** đọc tiến độ cục bộ để mở bước tiếp theo hoặc tiếp tục lượt đang
luyện. Trong **Bài học**, chọn **Thay thế mẫu** để nói lại 10 câu theo thông tin
mới, xem câu đối chiếu và tự đánh giá. Kết quả từ 8/10 có thể lưu để hoàn thành
bước này.

**Tự nói** dùng 50 cảnh minh họa dạng ảnh, tạo bằng ImageGen theo chủ đề từng
bài. Ảnh nằm trong [`public/scenes`](public/scenes/) và được tải cùng app offline.

Trong **Tiến bộ**, bài kiểm tra nói N5 mở khi Bài 25 đạt “Đã qua” và N4 mở
khi Bài 50 đạt “Đã qua”. Mỗi bài có phản xạ, nói độc thoại và hội thoại theo
tình huống. Đồng hồ và kết quả tự đánh giá chạy cục bộ.

```powershell
npm run check:p7 -- --media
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

Câu giao tiếp dùng [phạm vi ngữ pháp](data/grammar-scope.json) từ bộ 50 Reference.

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

## Bài 0, luyện nói và audio mẫu

Chọn **Bài 0** để luyện kana, âm đặc biệt và pitch accent. Trong Bài 1–50,
mỗi câu có nút **Nghe câu**. **Shadowing 3 nấc** gồm nghe toàn đoạn, nghe và
nhại theo cụm, rồi nói theo cả đoạn. Có thể tự ghi âm và nghe lại.

Audio tạo sẵn bằng VOICEVOX Core. Credit được hiển thị cạnh nút phát.
**VOICEVOX:四国めたん · VOICEVOX:ずんだもん**.
[Điều khoản sử dụng giọng](https://github.com/VOICEVOX/voicevox_vvm/blob/main/TERMS.txt)

Trong bản build PWA đang có mạng, bấm **Tải audio cho bài này để nghe offline**
ở bài muốn luyện. Sau khi báo tải xong, có thể mở và nghe lại bài đó offline.
Ghi âm cần quyền micro và HTTPS trên điện thoại.

Để tạo lại audio sau khi chỉnh câu tiếng Nhật, chuẩn bị VOICEVOX Core 0.16.3,
runtime CPU, từ điển Open JTalk, model `0.vvm` cùng phiên bản và gói Python
`lameenc==1.8.1`. Chạy
`python scripts/generate-voicevox.py <thư-mục-model> --lesson <số-bài> --force`.
