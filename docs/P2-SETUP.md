# P2 · Cài đồng bộ Google và kiểm tra sao lưu

Bạn có thể dùng hồ sơ khách mà không tạo tài khoản. Thao tác trên thiết bị thật bên dưới chỉ cần cho đồng bộ. Không cần mua gói, bật thanh toán hay bật AI. Không gửi khóa, mã xác thực, tệp .env.local hoặc liên kết trả về sau đăng nhập qua chat.

## 1. Mở ứng dụng và giữ dữ liệu cũ

1. Dùng đúng trình duyệt, hồ sơ và địa chỉ đã học trước đây. localhost, 127.0.0.1 và các cổng khác nhau có kho dữ liệu riêng. Nếu từng học ở localhost cổng 5173, hãy mở đúng địa chỉ đó để đọc dữ liệu cũ, xuất JSON trước khi đổi địa chỉ. Không xóa dữ liệu trang.
2. Đóng các tab ứng dụng cũ trước khi mở bản mới. Lần đầu cài trên máy, dùng PowerShell trong thư mục dự án.

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --port 3000 --strictPort
```

3. Mở [Cài đặt](http://127.0.0.1:3000/settings). Nếu máy chủ đã chạy ở cổng 3000, chỉ cần mở liên kết. Trên điện thoại có thể vào **Thêm → Cài đặt**.
4. Xem tên hồ sơ và đợi mã 64 ký tự xuất hiện. Nhấn **Xuất sao lưu JSON** và giữ tệp ở nơi riêng tư. Dữ liệu đời cũ gắn tài khoản nào chỉ xuất được khi dùng đúng tài khoản ấy. Kho quy trình bài cũ không có chủ tài khoản được sao chép một lần vào hồ sơ khách.
5. Không nhập tệp lạ. SHA-256 phát hiện sai khác nội dung, không xác nhận người tạo tệp. JSON và ZIP không mã hóa. Chỉ dùng trên thiết bị tin cậy. Đăng xuất vẫn giữ dữ liệu cục bộ của từng hồ sơ.

## 2. Chuẩn bị Supabase

1. Vào [Supabase Dashboard](https://supabase.com/dashboard). Mở đúng dự án đang dùng. Chỉ tạo dự án Free mới nếu chưa có. Không đổi dự án đã lưu tiến độ.
2. Vào **SQL Editor → New query**. Mở [migration P2](../supabase/migrations/20261212000000_nihongo_events.sql) trên máy, sao chép toàn bộ nội dung từ begin đến commit, dán vào khung SQL rồi nhấn **Run**. Không chạy lại tập lệnh của dự án khác.
3. Tập lệnh tạo bảng nihongo_events, hai chính sách riêng tư và trigger đánh số. Có thể chạy lại trên cùng phiên bản. Nó thay các policy và trigger P2 cùng tên, không xóa hàng dữ liệu hay bảng study_sync_records cũ.
4. Mở một truy vấn khác, kiểm tra bằng đoạn sau.

```sql
select relrowsecurity
from pg_class where oid='public.nihongo_events'::regclass;

select policyname, cmd, roles
from pg_policies
where schemaname='public' and tablename='nihongo_events';

select
  has_table_privilege('anon','public.nihongo_events','SELECT') as guest_read,
  has_table_privilege('authenticated','public.nihongo_events','UPDATE') as can_update,
  has_table_privilege('authenticated','public.nihongo_events','DELETE') as can_delete;
```

5. Kết quả mong đợi là true cho RLS, hai policy SELECT và INSERT của authenticated, ba giá trị cuối đều false. Nếu khác, dừng trước khi dùng dữ liệu thật. SQL Editor có quyền quản trị nên việc thấy dữ liệu trong đó không chứng minh RLS hoạt động cho người học.
6. Trong phần Data API của dự án, kiểm tra API đã bật và có schema public. Không mở quyền đọc cho anon. Xem [hướng dẫn quyền Data API](https://supabase.com/docs/guides/api/securing-your-api) và [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## 3. Bật Google OAuth

1. Trong Supabase, vào **Authentication → Providers → Google** hoặc **Sign In / Providers**. Sao chép địa chỉ Callback URL Supabase hiển thị. Đây là địa chỉ Google trả kết quả cho Supabase.
2. Mở [Google Cloud Console](https://console.cloud.google.com/), chọn dự án, vào **Google Auth Platform**. Thiết lập Branding, Audience và địa chỉ hỗ trợ. Nếu ứng dụng đang ở chế độ Testing, thêm tài khoản Google của bạn vào Test users.
3. Vào **Clients → Create client → Web application**. Thêm nguồn web của ứng dụng vào Authorized JavaScript origins nếu được yêu cầu, ví dụ `http://127.0.0.1:3000`. Thêm **Callback URL ở bước 1** vào Authorized redirect URIs. Không điền /settings ở ô này.
4. Đưa Client ID và Client Secret từ Google vào đúng trường của Google Provider trong Supabase. Bật Google và lưu. Không đưa Client Secret vào Vite.
5. Trong Supabase **Authentication → URL Configuration**, đặt Site URL là địa chỉ gốc đang sử dụng. Nếu đã có Site URL thật thì giữ nguyên. Trong Redirect URLs thêm chính xác `http://127.0.0.1:3000/settings`. Thêm cả `http://localhost:3000/settings` khi dùng localhost và đường dẫn HTTPS kết thúc bằng /settings cho địa chỉ thật nếu có. Đây là nơi Supabase trả người học về ứng dụng.
6. Tham khảo [đăng nhập Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) và [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow). Hoàn tất từng lượt đăng nhập trong cùng trình duyệt đã bắt đầu lượt đó.

## 4. Cấu hình ứng dụng

1. Ở Supabase vào **Connect** hoặc **Settings → API Keys**. Lấy Project URL và khóa **publishable** dành cho trình duyệt. Tên biến cũ có chữ ANON để tương thích repo. Không dùng secret hoặc service_role.
2. Trong PowerShell chạy lệnh sau để tạo tệp cục bộ nếu chưa có.

```powershell
if (-not (Test-Path -LiteralPath .env.local)) {
  Copy-Item -LiteralPath .env.example -Destination .env.local
}
```

3. Dùng VS Code mở .env.local trên máy. Điền Project URL vào VITE_SUPABASE_URL, khóa công khai vào VITE_SUPABASE_ANON_KEY. Biến có tiền tố VITE_ đọc được trong trình duyệt. Không điền bí mật vào đó.
4. Dừng máy chủ bằng Ctrl+C và chạy lại lệnh dev ở mục 1. Nếu sau này sử dụng Vercel, khai báo hai biến công khai trong Project Settings → Environment Variables, thêm URL trả về đúng tên miền ở bước 3.5, sau đó dựng lại bản web khi đã được phép triển khai. P2 không thực hiện triển khai.
5. Mở Cài đặt, chọn **Đăng nhập Google**. Khi quay về kiểm tra đúng tài khoản. Nếu có dữ liệu khách, đọc số lượng và nhấn **Gộp vào tài khoản** hoặc **Để sau**. Có thể mở lại bằng **Xem dữ liệu khách**. Thao tác gộp giữ nguyên UUID, không xóa bản khách. Tùy chọn được dựng theo thời điểm sự kiện. Không gộp hồ sơ của người khác trên máy dùng chung.

## 5. Kiểm hai thiết bị thật

1. Trên laptop và điện thoại, mở cùng bản web dùng cùng dự án Supabase. Cần HTTPS hoặc localhost tin cậy. HTTP qua IP Wi-Fi chỉ thích hợp duyệt giao diện. Android có thể chuyển tiếp cổng USB theo README, dùng localhost trên điện thoại và khai báo URL trả về tương ứng. iPhone cần địa chỉ HTTPS tin cậy. Không chuyển tiếp mã đăng nhập từ máy này sang máy kia.
2. Đăng nhập riêng trên từng máy bằng **cùng tài khoản Google**. Kiểm tra mỗi máy hiện tài khoản, không phải khách. Gộp dữ liệu khách nếu phù hợp. Chờ hàng đợi về 0.
3. Trên máy A đổi thời lượng buổi học ở Hôm nay. Mở Lộ trình, chọn bài và chỉ bấm **Xác nhận đã tự luyện bước này** nếu đã tự luyện. Trên máy B đổi lựa chọn nền. Các thao tác mic [MOCK] không tính là một lần ôn thật.
4. Khi cả hai đang online, bấm **Đồng bộ ngay** ở A, sau đó B, rồi A lần nữa để nhận sự kiện vừa gửi từ B. Đợi cả hai hiện **Đã đồng bộ**, cùng số sự kiện lớn hơn 0 và **0 chờ gửi**. Không thay đổi thêm trong lúc so.
5. So toàn bộ 64 ký tự trong **Mã kiểm tra dữ liệu** và kiểm lại thời lượng, giao diện, các bước đã xác nhận. Tải lại cả hai trang rồi kiểm lần nữa. Hai hồ sơ trống có thể cùng mã. Mã không bao gồm âm ghi, cursor, hàng đợi hoặc ID của thiết bị hiện tại.
6. Nếu khác, xuất riêng hai bản JSON, không xóa dữ liệu. Kiểm tra mạng, giờ hệ thống, tài khoản, URL dự án, bảng và quyền RLS rồi thử đồng bộ lại. Chỉ cần báo tên thiết bị, trình duyệt, số sự kiện, số chờ gửi và hai mã có bằng nhau không. Không gửi tệp riêng tư.

## 6. Khôi phục và âm ghi

1. Chọn đúng hồ sơ đã xuất. Trong **Nhập JSON để xem trước** chọn tệp. Kiểm số thêm, bỏ, trùng trước khi nhấn **Xác nhận nhập**. Nhập hợp nhất, không xóa dữ liệu mới. Tệp khách cần nhập lúc đang là khách rồi gộp sau. Bản sao của tài khoản cần đăng nhập lại đúng tài khoản.
2. Nhập lần hai cùng tệp phải báo thêm 0. Khi nhập vào kho có dữ liệu riêng, mã sau gộp có thể khác mã trên tệp gốc. Không dùng thao tác xóa dữ liệu trình duyệt thật để thử.
3. Tại **Thử micro**, ghi và dừng, chọn **Lưu bản ghi trên máy** nếu muốn giữ. Quay lại Cài đặt, chọn **Xuất ZIP**, chuyển tệp riêng sang máy kia, chọn **Nhập ZIP âm ghi** trong cùng hồ sơ. Chỉ nhận định dạng ZIP của ứng dụng. Giới hạn tổng âm thanh 128 MiB. Bản ghi không tự tải lên Supabase.
4. Để chạy kiểm thử mà không đụng dữ liệu thật, dùng PowerShell tại repo.

```powershell
npm.cmd test
npm.cmd run test:backup
npm.cmd run test:rls
npx.cmd playwright test tests/e2e/account.spec.ts --workers=1
```

PGlite chạy PostgreSQL cục bộ với auth.uid() và vai trò mô phỏng. Kết quả không thay thế Google OAuth, Data API và thử hai máy thật.
