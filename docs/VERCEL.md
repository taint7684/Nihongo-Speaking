# Đưa bản thử Nihongo Speaking lên Vercel

**Phạm vi bản thử** — Bài 0 và Lô 1 dùng để học thử và duyệt. Chưa có bộ 50 bài đã được duyệt. Các thẻ cũ từ bài 6 được ghi rõ là bản nháp. AI mặc định tắt.

## 1. Trước khi bấm Create Project

Bạn đã có GitHub, Supabase, Google OAuth local và hai biến trên màn Import. Giữ các khóa trong trình quản lý mật khẩu. Không gửi qua chat, không chụp lại trường giá trị. Không cần tạo lại dự án hoặc chạy lại SQL chỉ để triển khai.

1. Vào Cài đặt ở địa chỉ localhost từng dùng, bấm Xuất sao lưu JSON. Giữ bản sao riêng. Dữ liệu khách ở localhost không tự xuất hiện ở tên miền khác.
2. Kiểm tra [nhánh main](https://github.com/taint7684/Nihongo-Speaking/tree/main). Không bấm Create Project khi main vẫn là bản cũ. Kiểm tra có `src/app/evidence.jsx`, `scripts/course-data.js` phiên bản chỉ đọc, `api/conversation.js`, `prompts/conversation.v1.js`, `vercel.json`, hai biểu tượng PNG và đủ dữ liệu Lô 1, gồm `config/lot-1.sha256`. Phải đưa code mới lên GitHub trước. Không dùng git add toàn bộ thư mục khi chưa soát các tệp cũ, file bị xóa và bản nháp.
3. Kiểm tra không đưa .env.local, thư mục .vercel, lịch sử cá nhân, báo cáo lỗi chứa dữ liệu thật hay ảnh JPG chưa xác minh vào Git. Các file tạm scripts/lot-full.txt, scripts/generated-data*.txt, bản sinh thử trong content/lessons/06–49 và bản lưu audit/course-data-incomplete.js.txt không cần cho bản thử. Giữ nguyên kho thẻ cũ data/sentences dùng cho học tự do.
4. Nếu đã tạo dự án Vercel trước đó, mở lại ở Dashboard. Kiểm tra Git → Connected Git Repository và nhánh Production. Đẩy lên nhánh đã kết nối có thể tự triển khai. Chỉ thực hiện khi chủ dự án đồng ý.

## 2. Tạo bản web AI tắt

1. Mở [New Project](https://vercel.com/new) → Import Git Repository → taint7684/Nihongo-Speaking → Import. Nếu vẫn ở tab đã nhập hai biến, kiểm tra đó là Importing from GitHub và đúng nhánh main. Không chọn tạo bản sao repo.
2. Chọn đội cá nhân Hobby, tên nihongo-speaking viết thường, Root Directory ./, Application Preset Vite. Build Command là npm run build, Output Directory là dist. Dùng Node 22.x tương thích với bản đã kiểm nếu tùy chọn có sẵn.
3. Environment Variables → kiểm tra đúng tên VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY. Lần lượt dùng Project URL và Publishable key của cùng dự án. Chỉ hai giá trị này dành cho trình duyệt. Chưa thêm bất kỳ khóa máy chủ nào.
4. Bấm Create Project hoặc Deploy. Chờ Ready. Đối chiếu commit trong Deployments với GitHub. Nếu lỗi, xem dòng lỗi đầu tiên trong Build Logs và che mọi dữ liệu nhạy cảm trước khi chia sẻ. Không bỏ qua cảnh báo hash.
5. Copy tên miền ổn định ở Project → Domains, gồm https://, không lấy URL bản xem trước riêng cho từng commit. Truy cập trực tiếp /settings rồi tải lại trang. Thử /progress, /reading, /mic-test. Nếu 404, kiểm tra đúng commit và vercel.json ở thư mục gốc. Không chuyển /api/conversation sang index.html.

## 3. Đăng nhập và kiểm tra đồng bộ

1. Supabase → Authentication → URL Configuration. Site URL là địa chỉ gốc HTTPS vừa copy. Thêm đúng địa chỉ đó nối /settings vào Redirect URLs. Giữ địa chỉ local để thử. Nhấn Save.
2. Nếu đã cấu hình Google Authorized JavaScript origins, thêm địa chỉ gốc HTTPS. Authorized redirect URIs của Google vẫn là URL callback Supabase kết thúc bằng /auth/v1/callback. Không đưa Google Client Secret lên Vercel.
3. Đăng nhập riêng trên laptop và điện thoại bằng cùng Gmail. A đổi thời lượng, B đổi giao diện. Bấm Đồng bộ ngay theo thứ tự A → B → A. Đợi 0 chờ gửi, cùng số sự kiện lớn hơn 0 rồi so toàn bộ State Hash. Tải lại và so lần nữa. Nếu lệch, sao lưu từng máy và giữ nguyên dữ liệu.
4. Trên iPhone dùng Safari → Chia sẻ → Thêm vào MH chính. Trên Android dùng Chrome → menu → Cài đặt ứng dụng hoặc Thêm vào màn hình chính. Mở từ biểu tượng, cấp quyền mic và thử một lượt ghi riêng. Bản PWA cần mạng cho lượt học đầy đủ.

## 4. Bật thử AI cho chủ tài khoản

Project Settings → Environment Variables → thêm các biến sau ở **Production**, chọn Sensitive cho bí mật khi có. Tên biến phải chính xác, không thêm tiền tố VITE_.

| Tên | Nơi lấy |
|---|---|
| SUPABASE_URL | Cùng URL công khai ở bước 2 |
| SUPABASE_SERVICE_ROLE_KEY | Secret key máy chủ của Supabase hoặc service_role cũ nếu dự án còn dùng. Không dùng Publishable key. Kiểm tra thực tế sau khi triển khai |
| NIHONGO_AI_USER_ID | Supabase Authentication → Users → đúng tài khoản Google → User UID |
| GROQ_API_KEY | Khóa Groq đã tạo |
| GROQ_MODEL | ID model chat đang khả dụng miễn phí trong tài khoản Groq |
| GEMINI_API_KEY | Khóa Gemini đã tạo |
| GEMINI_MODEL | ID model chat có Free Tier trên dự án Gemini không bật thanh toán |

Kiểm tra [Groq Models](https://console.groq.com/docs/models) và [Gemini Pricing](https://ai.google.dev/gemini-api/docs/pricing) trước khi chọn. Nếu không xác minh được gói miễn phí, để trống cả cặp biến của nhà cung cấp đó. OpenRouter tùy chọn, chỉ nhận ID kết thúc bằng :free. Không cần kích hoạt thanh toán.

1. Save → Deployments → chọn đúng bản Production → … → Redeploy. Chờ Ready và tải lại.
2. Bằng tài khoản chủ, chọn Nói theo chủ đề → Luyện với AI → gõ một câu tiếng Nhật → Nhận góp ý. Thử ghi âm và Chép qua Groq riêng. Chỉ thao tác khi đồng ý gửi dữ liệu. Máy chủ thử Groq trước, tiếp đó Gemini khi lỗi. Muốn kiểm riêng Gemini chỉ cấu hình cặp Gemini lúc thử văn bản, sau đó bổ sung Groq và redeploy.
3. Cửa sổ riêng tư ở chế độ khách phải hiện giới hạn chủ tài khoản, vẫn dùng được Whisper cục bộ và tự đối chiếu. Nếu chủ cũng bị 403, kiểm User UID, URL cùng dự án, biến Production và đăng nhập lại. Nếu 429, đợi qua hạn mức. Nếu 503, kiểm RPC reserve_nihongo, model, quyền và khóa máy chủ. Không tắt RLS để xử lý.
4. Kiểm ứng dụng khi AI tắt với DevTools → Network → lọc conversation. Không có yêu cầu gửi AI. Thử lại bài 1 và tầng 3 trên điện thoại. Xem [phiếu báo kết quả](MUC-16.md).

Tham khảo [Vercel Git](https://vercel.com/docs/git), [Vite](https://vercel.com/docs/frameworks/frontend/vite), [biến môi trường](https://vercel.com/docs/environment-variables/managing-environment-variables), [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) và [Supabase API keys](https://supabase.com/docs/guides/api/api-keys).
