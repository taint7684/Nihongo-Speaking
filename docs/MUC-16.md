# Mục 16 · Hướng dẫn chủ dự án

Đã xong SQL và Google trên máy theo xác nhận của bạn. Chuyển tới [hướng dẫn Vercel cho bản thử](VERCEL.md) và [kết quả kiểm tra](../audit/REVIEW-P0-P11.md). Không cần tạo lại tài khoản.

Ngày kiểm tra 13/12/2026. Đánh dấu từng bước bằng cách đổi [ ] thành [x] trong bản riêng nếu muốn. Chỉ dùng gói miễn phí. Nếu được yêu cầu thanh toán, dừng cấu hình dịch vụ đó. Không gửi ảnh chứa bí mật, URL sau đăng nhập, khóa, mã xác thực, UUID hoặc tệp sao lưu.

## A. Làm ngay trên laptop

- [ ] Mở [GitHub](https://github.com/taint7684/Nihongo-Speaking). Repo đã tồn tại. Ngày kiểm tra, main ở 8d13cba chưa chứa trang tài khoản mới và API hội thoại. Không tạo repo trùng. Làm các bước sau bằng file trên máy.
- [ ] Nếu đã học, mở đúng địa chỉ và trình duyệt cũ, vào Cài đặt → Xuất sao lưu JSON. Giữ tệp riêng. Đổi cổng hoặc đổi localhost sang 127.0.0.1 sẽ mở kho dữ liệu khác.
- [ ] Đăng nhập [Supabase](https://supabase.com/dashboard). Nếu đã có dự án Nihongo, mở lại đúng dự án và kiểm tra trạng thái hoạt động. Nếu chưa có, chọn New project → tổ chức Free → đặt tên nihongo-speaking → tạo mật khẩu database mạnh, lưu trong trình quản lý mật khẩu → chọn vùng gần Việt Nam đang khả dụng → Create new project. Chờ khởi tạo. Mật khẩu này không dùng để đăng nhập ứng dụng.
- [ ] Nếu dự án có dữ liệu, sao lưu trước. Trong SQL Editor → New query, sao chép toàn bộ [SQL sự kiện](../supabase/migrations/20261212000000_nihongo_events.sql) từ máy → Run. Đợi thành công. Mở New query khác, chạy toàn bộ [SQL ngân sách](../supabase/migrations/20261213000000_ai_budget.sql). Nếu có lỗi, dừng tại file đó và ghi tên file, mã lỗi cùng thông báo đã che dữ liệu riêng. Không chạy file 2025 để thiết lập hai chức năng này.
- [ ] Chạy riêng từng truy vấn tại [P2 mục 2](P2-SETUP.md#2-chuẩn-bị-supabase) để kiểm tra bảng sự kiện. RLS phải bật, có hai policy SELECT và INSERT, ba quyền kiểm tra cuối đều false. Kiểm tra Data API đã bật với schema public. Tiếp tục kiểm tra ngân sách bằng truy vấn chỉ đọc sau.

```sql
select relrowsecurity as rls,
  has_table_privilege('anon',oid,'SELECT') as guest_read,
  has_table_privilege('authenticated',oid,'UPDATE') as member_update,
  has_function_privilege('authenticated','public.reserve_nihongo(uuid,text)','EXECUTE') as member_call,
  has_function_privilege('service_role','public.reserve_nihongo(uuid,text)','EXECUTE') as server_call
from pg_class where oid='public.nihongo_budget'::regclass;
```

Kết quả theo thứ tự phải là true, false, false, false, true. Bảng ngân sách không cần policy mở cho người học. Nếu khác, giữ AI tắt. Không tắt RLS để sửa lỗi.

### Google OAuth

1. Supabase → Authentication → Sign In / Providers → Google. Sao chép **Callback URL** hiển thị ở đây, thường kết thúc bằng `/auth/v1/callback`.
2. [Google Cloud](https://console.cloud.google.com/) → chọn dự án hoặc New Project → tạo dự án → chọn lại đúng dự án. Mở Google Auth Platform → Get started nếu chưa thiết lập. Branding dùng tên Nihongo Speaking và email hỗ trợ của bạn. Với Gmail cá nhân chọn Audience → External, điền email liên hệ rồi lưu. Khi ở Testing, vào Audience → Test users → Add users → thêm Gmail học của bạn → Save.
3. Clients → Create client → Web application. Đặt tên Nihongo Web. Authorized JavaScript origins dùng `http://localhost:3000` nếu cần. Authorized redirect URIs → Add URI → dán đúng Callback URL của Supabase. Create. Lưu Client ID và Client Secret riêng tư.
4. Quay lại Supabase → Google → bật Enable → nhập Client ID, Client Secret vào hai ô tương ứng → Save. Không đặt Google Client Secret trong Vite.
5. Supabase → Authentication → URL Configuration. Dự án mới dùng Site URL `http://localhost:3000` tạm thời. Giữ Site URL thật nếu đã có. Thêm `http://localhost:3000/settings` vào Redirect URLs → Save. Đây là địa chỉ ứng dụng nhận người học sau khi Supabase xác thực.
6. Xem [Google qua Supabase](https://supabase.com/docs/guides/auth/social-login/auth-google) và [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls). Lỗi redirect_uri_mismatch thường cần kiểm tra bước 3. Nếu Google báo access_denied, kiểm tra tài khoản thử ở bước 2.

### Kết nối bản trên máy

Mở VS Code tại thư mục dự án → Terminal → New Terminal → PowerShell. Chạy từng dòng.

```powershell
Set-Location -LiteralPath 'C:\Users\LENOVO\Desktop\Nihongo-Speaking'
if (-not (Test-Path -LiteralPath .env.local)) { Copy-Item -LiteralPath .env.example -Destination .env.local }
```

Mở .env.local bên cạnh package.json. Lấy Project URL trong Supabase → Connect và Publishable key trong Settings → API Keys. Điền sau dấu bằng của hai biến dưới đây, lưu Ctrl+S. Giữ nguyên các cấu hình khác nếu có. [Phân biệt các khóa Supabase](https://supabase.com/docs/guides/api/api-keys).

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Dừng dev server cũ bằng Ctrl+C. Nếu thiếu node_modules, chạy npm.cmd ci trước. Sau đó chạy

```powershell
npm.cmd run dev -- --host localhost --port 3000 --strictPort
```

Mở [Cài đặt](http://localhost:3000/settings) → Đăng nhập Google → chọn đúng Gmail → quay về cùng trình duyệt. Chỉ gộp dữ liệu khách nếu là của bạn. Bấm Đồng bộ ngay. Vào Supabase → Authentication → Users → chọn đúng email → sao chép User UID (UUID) lưu riêng cho NIHONGO_AI_USER_ID. Nếu chưa thấy người dùng, kiểm tra lại dự án, hai biến VITE và khởi động lại dev server.

**Điểm dừng an toàn** — Có thể báo đã chạy SQL, Google đã đăng nhập được hay chưa, đồng bộ còn bao nhiêu mục chờ. Đợi bản mới lên GitHub trước khi triển khai.

## B. Khi bản mới đã sẵn sàng

Nếu đã nhập hai biến VITE ở màn Import, bạn có thể giữ nguyên. Cất riêng hai khóa Groq và Gemini. Đừng đưa khóa vào biến VITE hoặc gửi qua chat. Tiếp theo, kiểm tra bạn đã lưu User UID của đúng tài khoản tại Supabase → Authentication → Users. Chỉ cấu hình khóa máy chủ trong Production sau khi kiểm tra đúng mã nguồn. Nút Create Project có thể bắt đầu triển khai ngay.

### Vercel

1. Kiểm tra GitHub main đã có src/app/account.jsx, api/conversation.js và bản đã kiểm tra truy cập trực tiếp /settings. Kiểm tra .env.local không có trong Git. Nếu dự án Vercel đã liên kết GitHub, push main có thể tự triển khai.
2. Vào [Vercel](https://vercel.com/dashboard) bằng GitHub. Mở dự án đã có hoặc Add New → Project → Import Git Repository → cấp quyền đúng repo → Import. Chọn Hobby cho dự án cá nhân, Framework Vite, thư mục gốc repo, Build Command npm run build, Output dist.
3. Environment Variables → thêm hai biến VITE ở phần A cho Production. Deploy khi đã sẵn sàng. Lấy tên miền Production ổn định có HTTPS. Mở thẳng /settings và tải lại. Nếu 404, báo lại để sửa định tuyến Vite trước khi thử OAuth.
4. Supabase → URL Configuration → Site URL là gốc HTTPS vừa nhận. Redirect URLs thêm đúng gốc đó nối /settings. Giữ địa chỉ local để thử trên máy. Nếu dùng JavaScript origins bên Google thì thêm gốc HTTPS. Callback của Google vẫn giữ URL Supabase.
5. Đăng nhập Google trên URL thật. Thử đồng bộ trước khi bật AI. Xem [Vercel GitHub](https://vercel.com/docs/git/vercel-for-github) và [biến môi trường](https://vercel.com/docs/environment-variables/managing-environment-variables).

### AI tùy chọn

Vercel → Project → Settings → Environment Variables → chọn Production. Đánh dấu Sensitive cho bí mật nếu có. Mỗi dòng trong bảng là một tên biến riêng. Chỉ hai biến VITE ở trên được công khai. Không cấp khóa quản trị cho môi trường Preview.

| Biến máy chủ | Giá trị lấy ở đâu |
|---|---|
| NIHONGO_AI_USER_ID | User UID của bạn ở Authentication → Users |
| SUPABASE_URL | Cùng Project URL với VITE_SUPABASE_URL |
| SUPABASE_SERVICE_ROLE_KEY | Supabase Settings → API Keys → khóa máy chủ service_role nếu dự án hỗ trợ. Quyền rất cao, chỉ đặt trên máy chủ. Nếu chỉ có khóa secret mới, kiểm tra tương thích trước khi bật |
| GROQ_API_KEY | [Groq Console](https://console.groq.com/keys) → Create API Key trên tài khoản Free |
| GROQ_MODEL | ID model chat miễn phí còn khả dụng ở [Groq](https://console.groq.com/docs/models). STT đã dùng whisper-large-v3-turbo riêng |
| GEMINI_API_KEY | [Google AI Studio](https://aistudio.google.com/apikey) → Create API key trên dự án không bật thanh toán |
| GEMINI_MODEL | ID model văn bản hỗ trợ Free Tier theo [bảng giá](https://ai.google.dev/gemini-api/docs/pricing) |
| OPENROUTER_API_KEY | Tùy chọn, [OpenRouter](https://openrouter.ai/settings/keys) |
| OPENROUTER_MODEL | Chỉ ID có đuôi `:free`, bỏ trống nếu chưa kiểm tra |

Bắt đầu với Groq, để trống cặp biến của provider chưa dùng. Không bật thanh toán. Kiểm tra [hạn mức Groq](https://console.groq.com/docs/rate-limits) và [Gemini](https://ai.google.dev/gemini-api/docs/rate-limits) trong tài khoản. SQL của app giới hạn 6 lượt/phút và 50 lượt/ngày UTC cho mỗi người và mỗi IP. Chép và góp ý là hai lượt riêng. Hạn mức nhà cung cấp có thể thấp hơn.

Sau mỗi đợt sửa biến, Save → Deployments → chọn bản Production đúng commit → … → Redeploy → chờ Ready. Tải lại trang. AI mặc định tắt. Chỉ bật khi đồng ý gửi bản chép. Nút Chép qua Groq gửi cả âm thanh.

## C. Thử thật

- [ ] Với Edge, Brave và Safari trên iPhone, ghi tên máy, phiên bản trình duyệt. Mở /mic-test bằng HTTPS. Cho phép mic, nói 10 giây, dừng, nghe lại. Kiểm tra chữ trong lúc nói và sau dừng riêng. Thử từ chối mic rồi nhập tay. Đo thời gian tải Whisper lần đầu và chép lần hai. Thử tai nghe, rút tai nghe, đổi mic, chuyển tab. Ghi tiếng vọng hoặc lỗi nếu có.
- [ ] /reading thử Phát, Tạm dừng, Tiếp tục, ±5s, Nghe lại, đổi tab. Kiểm tra máy có giọng Nhật và máy thiếu giọng nếu có. /dialogue thử tầng 3 không gợi ý. /grammar thử một phiên. /today thử đủ 30 phút AI tắt. Nếu biết dùng DevTools, Network → lọc conversation, phải không có yêu cầu AI.
- [ ] Hai máy đăng nhập cùng tài khoản trên HTTPS. A đổi thời lượng, B đổi giao diện. Bấm Đồng bộ ngay theo thứ tự A → B → A. Chờ 0 chờ gửi, cùng số sự kiện lớn hơn 0, so đủ 64 ký tự State Hash, tải lại và so lần nữa. Nếu lệch, xuất sao lưu riêng từng máy và giữ dữ liệu.
- [ ] Trong cửa sổ riêng tư, khách chọn Luyện với AI phải thấy lý do giới hạn và vẫn tự đối chiếu được. Tài khoản chủ thử góp ý và chép Groq riêng. Thử thiếu cấu hình trước khi đặt khóa. Nếu gặp 429, timeout hoặc JSON hỏng, kiểm tra bản chép và bản ghi còn nguyên. Không cố gọi dồn để tạo lỗi. Để kiểm thử tự động mô phỏng lỗi chưa gặp.

Mẫu báo lại

```text
Máy / trình duyệt / phiên bản …
SQL sự kiện và ngân sách …
Google local / HTTPS …
Đồng bộ A và B … sự kiện, … chờ, mã trùng hay khác …
Mic / nghe lại / giọng Nhật …
Whisper lần đầu … giây, lần hai … giây
Ngữ pháp / tầng 3 / buổi 30 phút …
AI tắt / khách / Groq / Gemini …
Lỗi và các bước lặp lại …
Chưa thử …
```

## D. Duyệt Lô 1 và người nghe

1. Mở [gói duyệt song ngữ](../audit/LOT-1-REVIEW.md) và ghi nhận xét vào bản riêng. Mở [thư mục Lô 1](../content/lessons/) trên máy, chỉ xét 01–05. Mỗi bài xem dialogues, roleplays, reflex, vocab, grammar, reading, pictures và speaking. Chỉ chia sẻ học liệu cần duyệt. Nhờ giáo viên hoặc người Nhật ghi theo bài, ID câu, tình huống, tự nhiên hay chưa, mức lịch sự, cách sửa và lý do.
2. Có thể nhắn “この場面で自然な日本語か、丁寧さが合っているか、確認していただけますか。気になるところがあれば、言い換えも教えてください。”
3. Sau sửa, nhờ duyệt lại đúng phiên bản. Bạn học thử từng bài và xác nhận riêng. Ghi ngày, phạm vi, phiên bản, ý kiến và hai quyết định. Giữ draft đến khi cả hai đồng ý. Không tự đổi tệp SHA để làm validator qua.
4. Nhờ một người đồng ý nghe một đoạn bạn nói, không đưa kịch bản hay phụ đề trước. Hỏi họ hiểu ai, làm gì, ở đâu, khi nào và chỗ nào phải nghe lại. Ghi ý nghe được và chỗ chưa rõ. Không tự xác nhận thay họ. Có thể nhờ bạn bè hoặc đối tác trao đổi miễn phí, không cần mua buổi học.

## E. JLPT

Vào [đề luyện chính thức](https://www.jlpt.jp/e/samples/forlearners.html). Nếu trang bảo trì, thử lại sau. Chọn N4, tải đề, audio và đáp án chính thức khi có. Tự làm theo thời gian của đề, không nhìn đáp án trước. Ghi ngày, tên bộ đề, số đúng/tổng từng phần từ vựng, ngữ pháp, đọc, nghe và dạng cần ôn. Không quy đổi số câu đúng thành điểm chuẩn hóa hoặc kết luận đỗ. Trên bản mới, mở Tiến bộ → Tự kiểm JLPT, chọn N4, nhập ghi chú rồi bấm Lưu lần tự kiểm. Tải lại để kiểm tra.
