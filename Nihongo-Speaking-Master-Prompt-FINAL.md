# NIHONGO SPEAK — MASTER PROMPT FINAL (bản 3 · 2026-12-14)

> Đặc tả dự án cho MỘT người học Việt, đi từ 0 đến **nói N5 → N4 thật mượt, phản xạ nhanh, tự tin, đạt chuẩn quốc tế (JF Standard/CEFR A2) và được người Nhật khó tính, công ty Nhật khó tính chấp nhận**. Dùng để giao cho AI vibe-coding làm từng phase. **Khi file này mâu thuẫn với bản cũ, file này là bản đúng.**

### Thay đổi so với bản 2 (đọc 1 phút)

| Thay đổi                                                                                                                                                                                 | Lý do                                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Bỏ hẳn** Ngữ pháp, Từ vựng, Reading, Conjugation Engine, mô-đun "Cầu nối JLPT"                                                                                                         | Chủ dự án chỉ cần **NÓI**. Mẫu câu/từ cần cho bài nằm **bên trong** bài hội thoại (thẻ mẫu câu + tra nhanh), không còn trang riêng. |
| Viết lại **toàn bộ 50 bài** (mục 7) theo **thứ tự ngữ pháp Minna no Nihongo** (bài 1–25 ≈ N5, 26–50 ≈ N4), mỗi bài có: "Xong bài tôi nói được…", câu then chốt, hội thoại D1, biến cố D4 | Bản cũ chỉ có bảng nháp, lệch thứ tự giáo trình, thiếu câu cụ thể.                                                                  |
| Thêm **bài 1 "mẫu vàng"** (mục 7.7): hội thoại, 20 câu phản xạ, nhập vai 3 tầng, câu trả lời mẫu — chuẩn chất lượng cho 49 bài còn lại                                                   | Để AI không viết hời hợt.                                                                                                           |
| Thêm **Cổng bài** (mục 6.5) và bảng **"Ai xác nhận cái gì"** (mục 2.5)                                                                                                                   | "Xác nhận rõ ràng": máy đo cái đo được, người học xác nhận cái tự biết, **chỉ người Nhật mới xác nhận "tự nhiên"**.                 |
| Thêm **Thông tin của tôi** (persona thật: tên, nghề, quê…), **Phòng tập kỹ năng nền** (あいづち, số–giờ–ngày–giá, chuyển mức lịch sự, nói vòng), kịch bản **công sở 報連相**             | Đây là thứ làm kaiwa "mượt" và qua được yêu cầu công ty Nhật.                                                                       |
| **Sửa lỗi nội dung** trong ví dụ bài 1 chủ dự án đưa: hỏi 「お名前は？」thì **không** trả lời 「はい、そうです」(đó là đáp án của câu hỏi có/không) → đáp đúng là 「〇〇です」           | Chính xác ngôn ngữ.                                                                                                                 |
| Chuyển "**Phản xạ 1.000 câu**" thành trục luyện tốc độ: thêm chế độ _Phản xạ chớp_, thang độ trễ rõ, tiêu chí chọn câu theo tần suất + người Nhật duyệt                                  | Mục tiêu "bật ra không nghĩ".                                                                                                       |

---

## 0. GIAO THỨC LÀM VIỆC CHO AI VIBE-CODING (đọc kỹ trước khi làm)

1. Chỉ làm **ĐÚNG MỘT phase** được giao ở mục 14, báo cáo theo mục 15, rồi **DỪNG chờ duyệt**. Không làm trước phase sau, không sửa ngoài phạm vi.
2. Thứ tự đọc: mục 0 → 2 → 3 → mục của phase → phụ lục liên quan. Logic thuần (chấm độ trễ, FSRS, so khớp, validator, reducer) **viết test trước**. Làm theo **lát cắt dọc**: dữ liệu → logic → UI → test.
3. Mơ hồ về nghiệp vụ/nội dung: chọn phương án an toàn nhất, ghi `/audit/QUESTIONS.md` (câu hỏi · phương án đã chọn · lý do), làm tiếp. Chỉ dừng hỏi khi việc không thể hoàn tác (xóa dữ liệu, đổi khóa SHA-256 đã chốt).
4. Hồ sơ bắt buộc trong repo: `AGENTS.md`, `/docs/STATE.md`, `/docs/DECISIONS.md` (ADR ngắn), `/docs/SOURCES.md` (nguồn + giấy phép + ngày tra + độ tin cậy), `/audit/QUESTIONS.md`, `/audit/PHASE_REPORT_P<n>.md`. **Đầu phiên đọc `AGENTS.md` + `STATE.md`; cuối phiên cập nhật.**
5. **Không bịa**: chuẩn JF/CEFR, thứ tự/danh sách điểm ngữ pháp N5/N4, hạn mức Vercel/Supabase/Groq/Gemini/OpenRouter, kích thước model, giấy phép dữ liệu/giọng/ảnh/font → **tra nguồn chính thức tại thời điểm làm**, ghi con số + link + ngày vào `SOURCES.md`. Chưa tra được = ghi "CHƯA xác minh". **Thứ tự bài ở mục 7 là bản nháp dựa trên thứ tự giáo trình đã biết: phải đối chiếu lại ở P0 và ghi sai khác vào ADR**, không im lặng sửa.
6. Dữ liệu giả gắn `[MOCK]`. Không bao giờ hỏi/ghi API key, token, secret vào chat/Git/log/tài liệu; chỉ `.env.example` không có giá trị thật.
7. Commit/push/deploy **chỉ khi chủ dự án yêu cầu**. Không xóa code/dữ liệu cũ; phần ngoài phạm vi ẩn bằng feature flag.
8. **Không bao giờ tuyên bố "hoàn thành thực tế"** cho mic, Whisper, iPhone/Safari, Brave/Edge, đồng bộ 2 thiết bị khi chưa thử thiết bị thật. Test tự động không thay mic thật. Phần chưa thử ghi **"CHƯA xác nhận"**.
9. **Phép thử cho mọi quyết định**: _"Có giúp người học NÓI nhiều hơn, NHANH hơn, ÍT dịch trong đầu hơn, và người Nhật nghe TỰ NHIÊN hơn không?"_ Không → bỏ.
10. Kế hoạch ngắn (≤ 10 dòng) trước mỗi lát cắt. Tự rà trước khi báo cáo: đối chiếu từng gạch cổng của phase, mục 3, Phụ lục D; chạy đủ test; xem ảnh chụp thật; ghi rõ cái chưa kiểm. Kẹt: thử tối đa 2 hướng rồi ghi `QUESTIONS.md`, chuyển việc khác. **Không sửa test đỏ bằng cách xóa/nới test.**
11. Giao tiếp với chủ dự án: tiếng Việt, ngắn gọn; lệnh PowerShell đưa đủ để copy; việc thủ công đánh số từng bước; không thuật ngữ khi không cần. Prompt khởi động mỗi phase: Phụ lục F.

**Vai trò phải đồng thời đảm nhiệm**: fullstack engineer · kiến trúc sư dữ liệu/đồng bộ · chuyên gia EdTech ngoại ngữ (task-based, output-first, shadowing, spaced retrieval) · PO/PM · BA · QA · UI/UX · giáo viên tiếng Nhật cho người Việt · **người Nhật bản xứ khó tính** (độ tự nhiên, mức lịch sự, văn hóa công sở) · chính người học (sợ nói, mệt, bỏ giữa chừng).

---

## 1. NGƯỜI HỌC & HÀNH VI THỰC TẾ

- **Một người dùng duy nhất**, người Việt, xuất phát từ **0** (chưa biết kana). Học **web trước**, điện thoại sau. Có thể làm việc trong môi trường IT/BA nên kịch bản công sở (Chặng V) dùng bối cảnh công ty IT Nhật.
- Hành vi cần thiết kế cho: dịch trong đầu gần như 100%; sợ nói; phản xạ chậm; hay bỏ ngang khi mệt; điện thoại lúc rảnh, laptop lúc học sâu; đổi thiết bị giữa chừng.
- Hệ quả bắt buộc:
  - **Output > input**: mỗi buổi người học **nói ≥ 60% thời lượng**.
  - **Phiên linh hoạt**: 3 độ dài Nhanh 10' · Chuẩn 30' · Sâu 60', nhưng **học bao lâu cũng được** (ví dụ chủ nhật học 20 giờ vẫn ổn, app không chặn, không ép nghỉ). Mọi bước tự lưu ngay; mở lại vào đúng chỗ dở.
  - **Không nợ bài, không phạt**: không "còn nợ N thẻ", không đếm ngược áp lực; "Ngày nhẹ" 5 phút vẫn giữ chuỗi; chuỗi ngày là chip nhỏ, tắt được.
  - **Sai cũng được**: microcopy ấm; cấm "Sai!", "Thất bại".
  - Mic hỏng/từ chối/ồn → luôn có "Luyện không dùng mic" (tự đối chiếu), không kẹt.

---

## 2. MỤC TIÊU & CHUẨN ĐẦU RA (sự thật trước, tham vọng sau)

### 2.1 Sự thật app phải nói rõ

- **JLPT không có phần thi nói hay viết** ở mọi cấp. N4/N5 chỉ chấm _Kiến thức ngôn ngữ (từ vựng/ngữ pháp)・Đọc_ và _Nghe_. (Bản trước đã ghi nhận từ jlpt.jp; **P0 phải tra lại** cấu trúc, thời gian, điểm sàn và ghi `SOURCES.md`.) Điều kiện đỗ N4 theo bản trước: tổng ≥ 90/180 và mỗi mục ≥ điểm sàn (Kiến thức ngôn ngữ・Đọc ≥ 38/120; Nghe ≥ 19/60) — **cần xác minh lại**.
- Vì vậy app này có **một mục tiêu: NÓI N5/N4 thật tốt** (đo bằng can-do + rubric + người nghe thật), **không** nhằm luyện thi JLPT và **không** hứa đỗ JLPT. Nếu sau này cần thi, dùng công cụ khác cho đọc/ngữ pháp/từ vựng.
- App **không** cấp chứng nhận, không tuyên bố "đạt N4/native", không quy đổi điểm, không gọi độ khớp STT là điểm phát âm, không gọi giọng tổng hợp là "người bản xứ". Mọi chỉ số STT/RMS/tốc độ luôn ghi **"ước tính"**.

### 2.2 Thế nào là "nói N5 tốt" và "nói N4 tốt" (định nghĩa vận hành, đặt trong `config/levels.json`, chỉnh sau khi dùng thật)

|                                                   | **Sau bài 25 (≈ N5)**                                                                | **Sau bài 50 (≈ N4)**                                                                        |
| ------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Phản xạ (bắt đầu nói sau khi nghe/gặp tình huống) | ≤ 4 giây, tối đa 2 lần ngừng > 3s/phút                                               | ≤ 3 giây, ngừng > 3s ≤ 2 lần/10 phút                                                         |
| Nói một mình                                      | 45–60 giây, có kết luận → lý do → ví dụ                                              | 1–2 phút, có từ nối (でも/だから/それから/〜ので/〜から)                                     |
| Hội thoại liên tục                                | 3 phút, ≥ 3 あいづち, ≥ 1 lần xin nói lại/xác nhận                                   | 5 phút rồi 10 phút fluency; ≥ 3 あいづち, ≥ 2 lần xác nhận lại, ≥ 1 lần nói vòng khi quên từ |
| Tốc độ nói (mora/phút, ước tính)                  | Đo baseline bài 1, mục tiêu = **X% tốc độ giọng mẫu** (X đặt trong config, tăng dần) | Như trái, X cao hơn                                                                          |
| Tình huống thật                                   | Chào–giới thiệu, mua sắm, ăn uống, hỏi đường, giờ/ngày, rủ–từ chối, nhờ–xin phép     | + sức khỏe, báo sự cố, xin lỗi, ý kiến, điện thoại, **5 tác vụ công sở**                     |
| Mức lịch sự                                       | 丁寧 đúng; biết 普通体 khi thân                                                      | Chuyển 丁寧⇄普通 đúng người; kính ngữ/khiêm nhường **cơ bản** dùng được                      |

Chuẩn tham chiếu quốc tế: can-do phần nói **JF Standard / CEFR A2** (tương tác + sản xuất lời nói). Tra bản gốc, lưu tóm tắt + nguồn vào `config/levels.json`. Thứ tự giáo trình dùng làm **khung thứ tự** (bài 1–25 ≈ N5, 26–50 ≈ N4, đây là tương ứng **không chính thức**).

### 2.3 Chuẩn "người Nhật khó tính" — RUBRIC 5 TIÊU CHÍ (4 mức: Chưa · Gần được · Được · Tự nhiên; không điểm số)

1. **発音 Phát âm & nhịp mora**: mora đều nhịp, trường âm ー, âm ngắt っ, ん, đục/bán đục, âm ghép (きゃ…), vô thanh hóa cơ bản, pitch accent cơ bản, ngữ điệu câu hỏi.
2. **Ngữ pháp đúng khi nói** cho các bài đã học (đặc biệt は/が/を/に/で/へ/と/も, thể động từ, tính từ い/な).
3. **Từ vựng đúng ngữ cảnh & tự nhiên** (không dịch từng chữ, lược chủ ngữ khi hợp lý, tránh lạm dụng あなた/私).
4. **Trôi chảy & あいづち**: khởi nói nhanh, ít khựng, あいづち, câu câu giờ (ええと…), xác nhận lại, nói vòng khi quên từ, xin nói lại/nói chậm.
5. **Mức lịch sự đúng**: 丁寧語/普通体 đúng người, đúng tình huống; câu mở/đóng công sở (よろしくお願いします, 失礼します, お疲れ様です…).

Rubric để **tự đánh giá** và để **người nghe thật tick** (Phụ lục B). **AI/nhận dạng giọng KHÔNG quyết định "đạt".**

### 2.4 Chuẩn công ty Nhật (áp dụng từ Chặng IV, bắt buộc ở Chặng V)

Nói đúng **報連相** (báo cáo · liên lạc · hỏi ý kiến): báo ngắn gọn **kết luận trước**, xin lỗi–giải thích–đề xuất khi có sự cố, xác nhận lại yêu cầu bằng 「〜ということですね」, nhờ vả bằng 「お忙しいところすみません」, chào công sở (お疲れ様です / お先に失礼します / お先に失礼いたします khi về), điện thoại cơ bản, tiếp khách cơ bản. Đây là tiêu chí chấm của **5 tác vụ công sở** (cổng 3).

### 2.5 Cổng bằng chứng — "Ai xác nhận cái gì" (nguyên tắc cốt lõi)

| Loại bằng chứng        | Ai/cái gì xác nhận                                                    | Ví dụ                                                             |
| ---------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Đo được**            | App (độ trễ, số lượt, số gợi ý đã dùng, thời lượng nói, số lần ngừng) | "Bắt đầu nói sau 2,4 s", "Xong nhiệm vụ không gợi ý trong 6 lượt" |
| **Tự biết**            | Người học tick sau khi ghi âm + nghe lại                              | "Tôi đã nói được ý này" (kèm id bản ghi)                          |
| **Tự nhiên / dễ hiểu** | **Chỉ người Nhật thật hoặc giáo viên** (Phiếu người nghe)             | "Nghe ngay lần đầu hiểu ý chính", "nghe tự nhiên"                 |
| **AI**                 | Chỉ **gợi ý** (sửa lỗi, mẫu), **không bao giờ** xác nhận đạt          | —                                                                 |

Sáu **cổng** (mỗi cổng bằng chứng riêng, trạng thái hiển thị **Đạt / Chưa đạt / CHỜ người nghe**):

1. **Monologue** (N5 45–60s · N4 1–2 phút).
2. **Interaction** (N5 3 phút · N4 5 phút): ≥ 3 あいづち, ≥ 2 hỏi lại/xác nhận, ≥ 1 nói vòng.
3. **Đời sống & công sở — 5 tác vụ**: báo tiến độ (〜ているところです/〜たばかりです) · xin phép/nhờ lịch sự · xác nhận lại ý (〜ということですね) · từ chối/đề xuất lịch sự · giải thích sự cố/xin lỗi.
4. **Fluency & Latency 10 phút**: mỗi lượt bắt đầu ≤ ngưỡng mốc, ≤ 2 lần ngừng > 3s, 0 từ tiếng Việt (ước tính).
5. **Intelligibility**: người nghe Nhật nắm ý chính ngay lần đầu; ≤ 1 lần hỏi lại/5 phút; ghi lỗi mora/ー/っ/ん.
6. **Tự nhiên (mới)**: ≥ 1 người Nhật/giáo viên đánh giá rubric 5 tiêu chí cho **một bản ghi bài 25** và **một bản ghi bài 50** (không có thì để "CHỜ", không tự tick).

---

## 3. RÀNG BUỘC BẤT BIẾN

- **100% miễn phí**: Vercel Hobby, Supabase free, Google OAuth qua Supabase, AI free-tier (Groq, Gemini, OpenRouter free), `speechSynthesis` ja-JP, Whisper trong trình duyệt, thư viện mã nguồn mở. Không thêm gói trả phí. **Mobile sau = PWA** (không Apple Developer/Play Store trả phí).
- Học được ở chế độ khách; đăng nhập Google để đồng bộ. `ConnectionGate` yêu cầu mạng cho lượt học đầy đủ.
- **AI mặc định TẮT; AI tắt = 0 request AI** (có test chặn mạng). Endpoint AI/STT chỉ chủ sở hữu.
- **Không đỏ, không điểm gây áp lực khi đang nói hoặc phản hồi lỗi.** Bản gốc nền vàng/gạch chân, bản sửa nền xanh nhạt, kèm icon + chữ. Ngoại lệ duy nhất: vùng **xóa dữ liệu**. Sakura chỉ trang trí.
- **Không có VI→JA bắt buộc trong luyện nói.** Tiếng Việt chỉ sau nút "Gợi ý" và ghi `lifeline_used`. Ngoại lệ: thẻ phản xạ bài 1–10 hiện gợi ý Việt cỡ nhỏ; **từ bài 11 phải bấm**. Cue chính luôn là tiếng Nhật + hình + audio.
- **1.000 câu phản xạ cố định theo ordinal** `R-0001…R-1000` (50 bài × 20), khóa SHA-256 **từng vùng đã duyệt**; không thêm/xóa/sửa/đổi thứ tự vùng đã khóa. Cụm phát sinh từ Shadowing/Tả tranh/Free Talk vào kho riêng **"Cụm từ của tôi"**.
- **Không phá dữ liệu cũ**: event append-only; migration cộng thêm và idempotent.
- **Không chép nội dung giáo trình** (Minna no Nihongo, Genki, Marugoto…): chỉ lấy **thứ tự điểm ngữ pháp** và **chủ đề tình huống** (là sự kiện chung); **mọi câu, hội thoại, ví dụ viết lại 100% gốc**; có danh sách chặn câu giáo trình để validator kiểm.
- Nút ≥ 44px, MicButton ≥ 72px; không tràn ngang ở 360/390/768/1024, kiểm 1280/1366/1440, zoom 200%. Phím tắt: Space (mic), R (nghe lại), Esc (hủy).
- Không có tính năng xã hội/xếp hạng/dashboard phức tạp. **Không thêm lại trang Ngữ pháp/Từ vựng/Reading/luyện thi.**

---

## 4. CÔNG NGHỆ & KIẾN TRÚC

- **Stack** (tra phiên bản ổn định hiện hành khi khởi tạo): Next.js App Router + React + TypeScript strict · Tailwind + shadcn/ui (một thư viện UI duy nhất) · Dexie/IndexedDB · Supabase (Auth Google PKCE + Postgres + RLS) · Vercel Hobby · `ts-fsrs` · Zod · Vitest · Playwright · axe-core. Nếu có repo EnViSpeak thì **tái dùng khung** (audio-core, ai-router, outbox/cursor, ConnectionGate), không copy nội dung tiếng Anh.
- **Cấu trúc repo**: `/config` (levels, curriculum, rubric, features) · `/content/lessons/<nn>/{dialogues,roleplays,reflex,shadowing,speaking,pictures}.json` · `/prompts` (version hóa) · `/src/lib` (audio-core, stt, tts, fsrs-grade, matching, events, sync, backup, validators) · `/src/app` · `/scripts` (validate-content, lock-sha, backup-roundtrip) · `/docs` `/audit` `/tests`.
- **STT** (rơi xuống engine kế khi lỗi, không xóa audio/bản chép, một dòng lý do): (1) Whisper trong trình duyệt (Web Worker, **model đa ngôn ngữ có tiếng Nhật**; chọn model nhỏ nhất đủ dùng, **đo tốc độ thật** trên điện thoại của chủ dự án, tải một lần có tiến trình) → (2) Groq Whisper qua `/api/conversation` (**chỉ chủ sở hữu**) → (3) `SpeechRecognition` ja-JP → (4) nhập tay/dán. Ô bản chép luôn sửa được, **không bao giờ bị ghi đè rỗng**; bước "soát bản chép" bắt buộc vì STT có thể tự sửa hộ lỗi trợ từ. Ghi âm `MediaRecorder` + đo onset, thời lượng, ngừng > 3s, **mora/phút (không dùng WPM)**; timeout xin mic 12s; tự lưu khi Dừng.
- **TTS mẫu**: `speechSynthesis` ja-JP (giọng tùy máy; có chọn giọng; không có giọng ja thì báo rõ và vẫn hiện chữ). Tùy chọn P9+: audio **VOICEVOX** tạo sẵn cho kho 1.000 câu — **tra giấy phép/credit và giới hạn dung lượng Vercel Hobby**; gọi là "giọng tổng hợp".
- **Furigana**: lưu sẵn `tokens[]` (từ + cách đọc), **không đoán lúc chạy**; cách đọc dễ sai (今日, 明日, 日, 人, 生, 方, 上手, 下手, 大人, 一人…) qua danh sách override + người duyệt. `<ruby>`; bài 1–25 mặc định bật, 26–50 mặc định tắt (bật/tắt toàn cục và từng câu). Chữ: Noto Sans JP (OFL, tự host + subset), `lang="ja"`, `word-break: keep-all; line-break: strict`.
- **Tra nhanh tại chỗ** (thay trang từ vựng): chạm một từ trong hội thoại → nghĩa Việt + cách đọc + nghe; có nút "Lưu cụm" vào Cụm từ của tôi. Không có trang từ vựng/ngữ pháp riêng.
- **Hiệu năng**: Core Web Vitals "tốt" (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1) trên điện thoại tầm trung; nội dung là **JSON tĩnh tải theo bài (lazy)**; một lỗi nội dung không làm sập app.
- **Riêng tư**: audio chỉ ở thiết bị, chỉ gửi Groq khi chủ sở hữu bật AI; **không telemetry bên thứ ba**; log không chứa bản chép/audio/secret.

---

## 5. DỮ LIỆU, ĐỒNG BỘ & SAO LƯU CHÍNH XÁC

- **Event append-only** (UUID, profileId, deviceId, ts, type, payload có `v`) → Dexie → outbox → Supabase (RLS chủ sở hữu) với cursor. Tiến độ/lịch ôn **dựng lại bằng replay tất định**.
- Bảng Dexie: `events, outbox, syncStates, preferences, recordings(Blob, chỉ thiết bị), sentences, myInfo, notebook, myPhrases, youtubeClips, lessonProgress, lessonGate`.
- **Event chính**: `lesson_step_done`, `reflex_attempt` (latencyMs, grade, lifeline), `reflex_check` (kind 10|50, ids, results, passed), `shadow_attempt`, `speaking_attempt` (taskType, topic, lesson, durationMs, onsetMs, pauses3s, morasPerMin, engine, criterion), `roleplay_attempt` (scriptId, tier, hintsUsed, goalDone, turns), `skill_gym_attempt` (kind: aizuchi|numbers|register|circumlocution), `can_do_confirmed` (lessonId, canDoId, recordingId), `lifeline_used`, `feedback_viewed`, `retry_compare`, `model_viewed` (taskId, before), `gate_evidence`, `listener_review`. `criterion` ∈ monologue | interaction | workplace | fluency | intelligibility | naturalness.
- **Đồng bộ theo tài khoản Google**: tiến độ bài, phản xạ/FSRS, can-do đã xác nhận, sổ tay, lịch sử buổi, tùy chọn, Thông tin của tôi. Trạng thái gọn: Đã đồng bộ / Đang đồng bộ / Chờ mạng + "Đồng bộ ngay". Đăng nhập lần đầu hỏi gộp dữ liệu khách (không tự ghi đè).
- **Sao lưu 4 lớp**: (1) đồng bộ event; (2) **xuất JSON** có `manifest` {schemaVersion, ngày, số event, SHA-256 từng phần + tổng}, **nhập có dry-run** (diff thêm/bỏ/trùng) và **idempotent**; (3) **State Hash** (băm tất định kết quả replay) hiển thị ở Cài đặt — hai thiết bị cùng tài khoản **phải ra cùng hash**; (4) xuất/nhập **bản ghi âm** (zip) thủ công, nhắc "audio không tự đồng bộ". Script `backup-roundtrip` (tạo mẫu → xuất → xóa DB → nhập → so State Hash) **bắt buộc xanh ở P2**.
- **Chấm FSRS theo độ trễ khởi nói**: ngưỡng `T(bài)` nội suy 5s (bài 1) → 4s (bài 25) → 3s (bài 50) (giá trị khởi đầu, trong config). Easy ≤ 0.5T và trôi chảy · Good ≤ T · Hard ≤ 1.5T · Again > 1.5T/dùng gợi ý/"chưa nhớ". Tra API `ts-fsrs` hiện hành.

---

## 6. HỆ THỐNG 50 BÀI & CHỨC NĂNG HỘI THOẠI THEO BÀI (TRÁI TIM CỦA APP)

### 6.1 Triết lý

Mỗi bài được định nghĩa **bằng thứ người học NÓI ĐƯỢC khi xong**, không phải thứ "đã đọc". Các bài **nối với nhau như một câu chuyện và một đồ thị phụ thuộc** để nói tốt cả 50 bài chứ không chỉ từng bài rời. Nguyên tắc học (không trích nghiên cứu nếu chưa tra): output trước · cụm cố định (chunk) trước phân tích · lặp lại cùng nhiệm vụ với yêu cầu tăng dần · truy hồi cách quãng xen kẽ · phản hồi tức thì kiểu _recast_ · giảm dần chỗ dựa (kịch bản → từ khóa → tự do).

### 6.2 Hợp đồng bài học (Lesson Contract) — MỖI bài BẮT BUỘC đủ

1. **Xong bài tôi nói được… (can-do 5–8 câu)**, mỗi câu gắn _chức năng giao tiếp_ + _bằng chứng_ (task nào chứng minh). Nội dung cụ thể từng bài: mục 7.
2. **Câu then chốt** (6–12 câu nghe là phải bật ra) — là hạt giống của 20 câu phản xạ.
3. **Phụ thuộc**: `requires`, `introduces` (mẫu câu + chunk), `recycles`, `unlocks`; **mức lịch sự** (丁寧; thêm 普通体 từ bài 20; kính ngữ cơ bản bài 49–50).
4. **Hội thoại** D1–D4 (6.3), **nhập vai 3 tầng**, **20 câu phản xạ** (9A+8B+3C), **≥ 3 đề Nói theo chủ đề** có **Câu trả lời mẫu** (vừa sức + tự nhiên nhất), **2–3 đoạn Shadowing**, **hướng dẫn giao tiếp 3 phần** (bài này học gì · giao tiếp thế nào, trình tự thực tế + câu then chốt · mẹo văn hóa), cứ 2 bài **1 bộ Tả tranh**.
5. **Thẻ mẫu câu** (thay trang ngữ pháp): 3–6 mẫu câu của bài, mỗi mẫu có công thức 1 dòng + 3 câu mẫu đời sống + 1 câu công việc (từ bài 26) + **lỗi hay gặp của người Việt** (sai → đúng + lý do ngắn) + bài **thay thế mẫu bằng miệng** (8–10 câu, nghe gợi ý → nói). Chỉ để **nói**, không có bài tập điền/chọn.
6. Mọi ví dụ chỉ dùng **từ/mẫu câu ≤ bài hiện tại** + chunk đã học; từ vượt chỉ ở chế độ "nghe hiểu" và gắn nhãn. Số từ mới của bài ghi số thật (không bịa).
7. **Chunk mở đường**: được phép dạy nguyên cụm vượt bài khi đời thực cần (ví dụ 「ご出身は？」「もう一度お願いします」「ちょっと…」), gắn `chunk:true`, không giải thích ngữ pháp, không yêu cầu tự tạo.

### 6.3 Lesson Conversation Engine (chức năng quan trọng nhất)

**Bộ hội thoại** mỗi bài:

- `D1` hội thoại mẫu (丁寧), 6–10 lượt, bám can-do. `D2` biến thể đổi vai/đổi chi tiết. `D3` bản thân mật (từ bài 20). **`D4` hội thoại "biến cố"** (nghe không rõ, nhầm, bị từ chối, hết hàng, đổi kế hoạch, người kia nói nhanh) — dạy **nói vòng & giữ nhịp**.
- Mỗi lượt: `ja`, `kana`, `tokens[]`, `intent`, audio, gloss Việt (ẩn). Có chỗ `〇〇` thay bằng **Thông tin của tôi** (tên, nghề, quê, tuổi, công ty… do người học nhập thật) để luyện nói **về chính mình**.

**Nhập vai 3 tầng** (cùng tình huống, bỏ dần chỗ dựa)

| Tầng               | Người học thấy                              | Làm          | Đạt khi                                                   |
| ------------------ | ------------------------------------------- | ------------ | --------------------------------------------------------- |
| 1. Có kịch bản     | Chữ + furigana                              | Nói theo vai | Nói trọn, tự đánh giá                                     |
| 2. Gợi ý từ khóa   | Mục tiêu từng lượt + 2–3 từ khóa            | Tự dựng câu  | ≥ 80% lượt đạt ý                                          |
| 3. Tự do + biến cố | Chỉ mục tiêu + 1 biến cố ngẫu nhiên (từ D4) | Tự xoay xở   | **Xong nhiệm vụ, không dùng gợi ý, trong số lượt tối đa** |

**Engine kịch bản (AI-off, chạy cục bộ)**: máy trạng thái `nodes[]` — lời đối tác (TTS) · `expects[]` (intent + mẫu + biến thể) · `onMiss` (đối tác 「もう一度お願いします」/hỏi lại) · **thang gợi ý 3 nấc** (từ khóa → mora đầu → câu đầy đủ; nấc 3 ghi `lifeline_used`) · `next`. So khớp: NFKC, katakana→hiragana, bỏ dấu câu, theo intent/từ khóa + khoảng cách chỉnh sửa. **STT tiếng Nhật không đủ tin cậy để "chấm"** → khi không chắc, hiện đáp án mẫu để người học **tự xác nhận "tôi đã nói ý này"**. Không điểm số. **Có AI**: đóng vai đối tác trong đúng phạm vi bài (mục 8.7); AI tắt/chậm > 8s/hết lượt → rơi về engine cục bộ, giữ lịch sử.

**Liên kết giữa các bài**

- **Câu chuyện xuyên suốt** (người học đóng vai chính, tên tùy chọn): 5 chặng × 10 bài (mục 7). `bridgeOut` cuối bài này mở đầu `bridgeIn` bài sau.
- **Cầu nối đầu bài (3 phút)**: mini-hội thoại ôn chunk bài trước + chunk đến hạn FSRS.
- **Hạn ngạch tái sử dụng**: ≥ 30% chunk mục tiêu của nhập vai tầng 2–3 phải đến từ **bài trước** (`recycles`); validator chặn bài vi phạm.
- **Ôn chặng**: sau mỗi 5 bài — hội thoại tổng hợp 2–3 phút; mỗi 10 bài — **nhiệm vụ tổng hợp 5 phút** (chọn có seed từ bài đã học); bài 25 và 50 — **kiểm tra nói N5/N4** (6.6).
- **Đồ thị phụ thuộc** có validator: không tham chiếu tiến, không mồ côi; chunk `introduces` phải được `recycles` ≥ 2 lần ở bài sau.

### 6.4 Quy trình qua mỗi bài (5 bước; trạng thái Đang học → Đã qua → Chắc)

1. **Shadowing** hội thoại D1 → 2. **Thay thế mẫu** bằng miệng (≥ 8/10) → 3. **Phản xạ** 20 câu (≥ 8/10 trong ngưỡng) → 4. **Nhập vai** tới **tầng 3** → 5. **Nói tự do/Tả tranh/AI Speaking** (output cuối bài). "Chắc" = kiểm lại sau 7 ngày. **Chỉ gợi ý, không khóa cứng** (người học muốn nhảy bài, học 20 giờ liền đều được). Ngưỡng nằm trong config.

### 6.5 CỔNG BÀI — xác nhận rõ ràng "xong bài X là nói được gì"

Cuối bài hiện **Phiếu Can-do** của chính bài đó: mỗi dòng "Tôi nói được…" kèm 3 trạng thái **Chưa · Gần được · Đã nói được**:

- **Đã nói được** chỉ bật khi có **đủ 2 bằng chứng**: (a) _đo được_: một lượt nhập vai tầng 2/3 hoặc phản xạ có chứa đúng chức năng đó, độ trễ ≤ ngưỡng; (b) _tự biết_: người học nghe lại bản ghi và tick (lưu `can_do_confirmed` + id bản ghi).
- Bài **"Đã qua"** khi: ≥ 80% can-do ở "Đã nói được" **và** nhập vai tầng 3 xong không gợi ý **và** phản xạ ≥ 8/10. **"Chắc"** khi kiểm lại sau 7 ngày vẫn đạt.
- Mỗi 10 bài: app đề xuất xuất **gói bản ghi + Phiếu người nghe** cho một người Nhật/giáo viên (không bắt buộc cho từng bài; **bắt buộc có người nghe** thì cổng 5 và 6 mới "Đạt").
- Màn "Hồ sơ nói của tôi" liệt kê can-do đã xác nhận theo bài/chặng, và những can-do chưa có bản ghi.

### 6.6 Kiểm tra nói N5 (sau bài 25) và N4 (sau bài 50)

Chuỗi nhiệm vụ: tự giới thiệu → hỏi đáp → nhập vai có biến cố → tả tranh → nói quan điểm (N4) → (N4) 1 cuộc "họp ngắn/báo cáo" công sở. Ghi thông số ước tính + rubric tự đánh giá + **phiếu người nghe**; **không điểm, không chứng nhận**; cập nhật Hồ sơ cổng.

### 6.7 Chất lượng "tiếng Nhật tự nhiên" (giáo viên + bản xứ khó tính)

- Văn nói thật: lược chủ ngữ, tránh あなた (dùng tên+さん), ね/よ/ですか đúng chỗ, あいづち đa dạng (はい/ええ/そうですか/なるほど/本当ですか/そうなんですね), câu câu giờ, đóng–mở công sở. Từ bài 20 có mục **nghe hiểu** văn thân mật (〜ちゃう, 〜じゃない, 〜んだ…) gắn nhãn "chỉ nghe hiểu".
- Lỗi người Việt phải có **bản sửa chuẩn bị sẵn** (sai → đúng + lý do): は/が, を/が, に/で, へ/に, と/や; trường âm & っ (おばさん/おばあさん, きて/きって); つ/す, ざ/だ, ら行; い/な-adj; ます/普通体 lẫn lộn; thiếu あいづち; hỏi tuổi/chuyện riêng thiếu tế nhị.
- **Duyệt bản xứ**: mỗi lô xuất "gói duyệt" (CSV/Markdown) cho người Nhật/giáo viên; `review_status` = draft → auto_checked → approved. **LLM chấm LLM không thay người duyệt.**

---

## 7. CATALOG 50 BÀI — "XONG BÀI TÔI NÓI ĐƯỢC GÌ"

> **Cách dùng**: đây là **khung thứ tự điểm ngữ pháp + chức năng giao tiếp** theo thứ tự giáo trình _Minna no Nihongo_ (sự kiện chung, không phải nội dung giáo trình). Mọi câu dưới đây là **câu then chốt viết gốc** để AI mở rộng thành D1–D4, nhập vai, 20 câu phản xạ. `〇〇` = **Thông tin của tôi** (tên, nghề, quê…) hoặc chỗ thay thế.
> **AI phải**: (1) đối chiếu thứ tự với nguồn hiện hành ở P0, ghi sai khác vào ADR; (2) đánh dấu điểm sát/vượt N4 là "nhận biết" (bài 33) hoặc "dùng cơ bản" (bài 37, 48–50); (3) mọi mục lịch sự: mặc định 丁寧.
> Mỗi bài: **Mẫu** (hạt giống ngữ pháp) · **Nói được** (can-do) · **Then chốt** (câu phải bật ra) · **D1→D4** (tình huống → biến cố) · **Nối** (cầu sang bài sau).

### 7.1 Câu chuyện xuyên suốt

Người học = nhân viên IT người Việt vừa sang Tokyo. Nhân vật cố định: **田中さん** (đồng nghiệp kèm cặp), **佐藤部長** (trưởng bộ phận), **山本さん** (hàng xóm/chủ nhà), **客** (khách hàng). Chặng I _Tuần đầu ở công ty_ · II _Ổn định cuộc sống_ · III _Có ý kiến, kể chuyện, giải thích_ · IV _Kế hoạch, lời khuyên, chuyện lắt nhắt_ · V _Đi làm như người Nhật_.

---

### 7.2 CHẶNG I — Tuần đầu ở công ty (bài 1–10, ≈ N5 đầu)

**Bài 1 · Làm quen, tự giới thiệu** — _Mẫu_: N は N です / じゃありません / か / も / の, さん.

- **Nói được**: ① chào lần đầu + giới thiệu tên + quốc tịch + nghề; ② hỏi–đáp tên, quốc tịch, nghề, tuổi (đúng mức lịch sự); ③ nói "tôi cũng…" / "không phải…, là…"; ④ giới thiệu người thứ ba; ⑤ xin nói lại/nói chậm khi không nghe rõ.
- **Then chốt**: 「はじめまして。〇〇です。ベトナム人です。どうぞよろしくお願いします。」「こちらこそ。」「お名前は？」→「〇〇です。」「〇〇さんは学生ですか。」→「いいえ、学生じゃありません。会社員です。」「お仕事は？」→「ITの会社員です。」「おいくつですか。」→「〇〇歳です。」「私も〇〇です。」「こちらは〇〇さんです。」「すみません、もう一度お願いします。」
- **D1** gặp đồng nghiệp ngày đầu → **D4** nghe không rõ tên; nhầm nghề; người kia không muốn nói tuổi → 「あ、すみません。」 — **Nối**: được 田中さん chỉ chỗ ngồi và hỏi "それは何ですか"。
- _Văn hóa_: hỏi tuổi ở công sở có thể tế nhị → dạy "khi nào nên tránh". Trả lời 「はい、そうです」chỉ cho câu hỏi có/không, **không** cho 「お名前は？」. (Bài mẫu đầy đủ: 7.7.)

**Bài 2 · Đồ vật & quà** — _Mẫu_: これ/それ/あれ, この/その/あの, N1のN2, そうです/ちがいます, 何, だれの.

- **Nói được**: ① hỏi–đáp "đây/đó/kia là cái gì" và "của ai"; ② nhận–tặng quà lịch sự; ③ nói "đúng/không phải"; ④ hỏi từ bằng tiếng Nhật khi quên (nói vòng).
- **Then chốt**: 「これは何ですか。」「それは〇〇です。」「だれの傘ですか。」「〇〇さんのです。」「これ、どうぞ。」「ありがとうございます。」「あ、そうですか。」「これは日本語で何ですか。」
- **D1** đồng nghiệp tặng bánh, chỉ đồ trên bàn → **D4** không biết tên đồ vật → 「日本語で何ですか」; nhầm đồ của ai. — **Nối**: đi tìm nhà ăn/nhà vệ sinh.

**Bài 3 · Nơi chốn & giá** — _Mẫu_: ここ/そこ/あそこ/どこ, こちら…, N は place です, いくら.

- **Nói được**: ① hỏi/chỉ vị trí (nhà vệ sinh, thang máy, căng tin); ② hỏi và nói giá; ③ nói số đến hàng trăm–nghìn; ④ nói công ty/quốc gia của đồ vật.
- **Then chốt**: 「お手洗いはどこですか。」「あそこです。」「エレベーターはそこです。」「これはいくらですか。」「〇〇円です。」「〇〇の会社の〇〇です。」「ちょっと見せてください。」(chunk)
- **D1** mua cà phê ở máy/căng tin → **D4** nghe nhầm giá → xác nhận 「〇〇円ですね。」 — **Nối**: hỏi giờ căng tin.

**Bài 4 · Giờ giấc & lịch ngày** — _Mẫu_: 〜時〜分, Vます/ません/ました/ませんでした, に, から〜まで, N と N.

- **Nói được**: ① hỏi–nói giờ; ② hỏi giờ mở–đóng cửa; ③ kể lịch một ngày (起きます, 働きます, 勉強します, 休みます); ④ nói "hôm qua đã/không…".
- **Then chốt**: 「今、何時ですか。」「〇時〇分です。」「銀行は何時から何時までですか。」「毎朝、六時に起きます。」「九時から六時まで働きます。」「昨日は勉強しませんでした。」
- **D1** hỏi giờ làm việc, giờ họp → **D4** nghe nhầm giờ (しちじ/いちじ) → 「〇時ですね。」 — **Nối**: hỏi "đi làm bằng gì".

**Bài 5 · Di chuyển & ngày tháng** — _Mẫu_: へ行きます/来ます/帰ります, で (phương tiện), と, いつ, ngày tháng, 誕生日.

- **Nói được**: ① nói đi đâu, bằng gì, với ai, khi nào; ② hỏi–nói ngày tháng, sinh nhật; ③ rủ bắt đầu bằng câu hỏi kế hoạch.
- **Then chốt**: 「週末、どこへ行きますか。」「電車で行きます。」「友達と行きます。」「いつ日本へ来ましたか。」「誕生日はいつですか。」「〇月〇日です。」
- **D1** chuyện phiếm Monday về cuối tuần → **D4** nhầm ngày/ga → xác nhận lại. — **Nối**: giờ ăn trưa, rủ đi ăn.

**Bài 6 · Ăn uống & rủ rê** — _Mẫu_: を, で (nơi làm), ませんか/ましょう, 何を.

- **Nói được**: ① rủ ăn trưa; ② nhận lời/**từ chối khéo**; ③ gọi món cơ bản ở quán; ④ hỏi–nói ăn gì, ở đâu.
- **Then chốt**: 「いっしょに昼ご飯を食べませんか。」「いいですね。食べましょう。」「すみません、ちょっと…。」「じゃ、また今度。」「何を食べますか。」「〇〇をお願いします。」「いただきます。」「ごちそうさまでした。」
- **D1** đi ăn trưa với 田中さん → **D4** quán hết món/bị từ chối → 「じゃ、〇〇にしましょう」(chunk). — **Nối**: sinh nhật đồng nghiệp.

**Bài 7 · Cho–nhận & công cụ** — _Mẫu_: で (công cụ/ngôn ngữ), あげます/もらいます, もう/まだ.

- **Nói được**: ① nói làm bằng gì/ngôn ngữ nào; ② tặng–nhận quà, chúc mừng sinh nhật; ③ hỏi–đáp "đã… chưa" (もう/まだ).
- **Then chốt**: 「箸で食べます。」「日本語で話します。」「〇〇さんにプレゼントをあげました。」「〇〇さんにもらいました。」「お誕生日おめでとうございます。」「もう昼ご飯を食べましたか。」「いいえ、まだです。」
- **D1** tiệc sinh nhật nhỏ → **D4** quà bị nhầm/người nhận từ chối khéo. — **Nối**: kể cảm nhận về Tokyo.

**Bài 8 · Mô tả & cảm nhận** — _Mẫu_: い/な-adj, とても/あまり, が (nhưng), どうですか, adj + N.

- **Nói được**: ① hỏi–nói cảm nhận về cuộc sống/nơi ở/món ăn/công ty; ② khen–chê nhẹ nhàng, có "nhưng"; ③ mô tả vật bằng 2 tính từ.
- **Then chốt**: 「日本の生活はどうですか。」「楽しいですが、ちょっと大変です。」「とてもきれいな町です。」「あまり高くないです。」「〇〇はどんな町ですか。」
- **D1** hàng xóm 山本さん hỏi thăm → **D4** không biết từ miêu tả → nói vòng bằng tính từ đã biết. — **Nối**: rủ đi nomikai.

**Bài 9 · Sở thích & lý do** — _Mẫu_: が好き/嫌い/上手/下手/わかります/あります, どんな, よく/全然/少し, から, どうして.

- **Nói được**: ① nói thích–ghét–giỏi–dở; ② **từ chối lịch sự có lý do**; ③ hỏi–nói lý do; ④ nói mức độ ("hơi", "thường", "hoàn toàn không").
- **Then chốt**: 「日本料理が好きですか。」「はい、大好きです。」「歌があまり上手じゃありません。」「明日、仕事がありますから、すみません。」「どうしてですか。」「日本語が少しわかります。」
- **D1** bạn rủ đi karaoke/nomikai → **D4** bị ép tiếp → từ chối lần 2 lịch sự. — **Nối**: tìm đồ để chuẩn bị đi.

**Bài 10 · Vị trí & sự tồn tại** — _Mẫu_: あります/います, 上/下/中/前/後ろ/隣/近く, や, place に N があります.

- **Nói được**: ① hỏi–chỉ vị trí đồ/người; ② tả căn phòng/văn phòng; ③ tìm đồ thất lạc.
- **Then chốt**: 「かぎはどこにありますか。」「机の上にあります。」「トイレの隣にあります。」「会議室にだれがいますか。」「机の上に本やペンがあります。」
- **D1** tìm thẻ nhân viên ở văn phòng → **D4** thiếu từ chỉ vị trí → 「〜のちかく」. — **Ôn chặng I + nhiệm vụ tổng hợp 5'**: "Ngày đầu đi làm" (chào, giới thiệu, hỏi đường nội bộ, rủ ăn trưa, từ chối khéo, tìm đồ).

---

### 7.3 CHẶNG II — Ổn định cuộc sống (bài 11–20, ≈ N5 sau)

**Bài 11 · Số lượng, thời gian, tần suất** — _Mẫu_: đếm (〜つ/〜人/〜枚/〜台/〜本), 〜時間, 〜ぐらい, 〜回, だけ.

- **Nói được**: ① gọi món/mua vé đúng số lượng; ② hỏi–nói mất bao lâu; ③ nói tần suất ("tuần hai lần"); ④ xác nhận số bằng 「〇〇ですね」.
- **Then chốt**: 「コーヒーを二つお願いします。」「大人二枚ください。」「ここから駅まで何分ぐらいかかりますか。」「週に二回ジムに行きます。」「〇〇だけです。」
- **D1** mua vé/đặt đồ ăn → **D4** nghe nhầm số lượng → xác nhận. — **Nối**: chọn quà/quán.

**Bài 12 · So sánh & quá khứ tính từ** — _Mẫu_: より, のほうが, どちらが, 〜で一番, 〜かったです, 〜でした.

- **Nói được**: ① so sánh hai thứ (tàu–bus, quán A–B); ② nói "nhất"; ③ kể chuyến đi/ngày qua ("vui", "mệt"); ④ chọn và nêu lý do.
- **Then chốt**: 「電車とバスと、どちらが速いですか。」「電車のほうが速いです。」「日本料理の中で何がいちばん好きですか。」「昨日は雨でしたが、楽しかったです。」
- **D1** chọn quán với đồng nghiệp → **D4** ý khác → 「でも、〜のほうが…」. — **Nối**: nói điều muốn làm.

**Bài 13 · Mong muốn & mục đích** — _Mẫu_: がほしいです, たいです, に行きます (mục đích).

- **Nói được**: ① nói muốn gì/muốn làm gì; ② rủ đi với mục đích; ③ từ chối mong muốn lịch sự; ④ nói món/nơi muốn chọn.
- **Then chốt**: 「新しいパソコンがほしいです。」「温泉に行きたいです。」「映画を見に行きませんか。」「何が食べたいですか。」「〇〇がいいです。」
- **D1** lên kế hoạch cuối tuần → **D4** bạn không muốn đi → đề xuất khác. — **Nối**: nhờ vả khi đi lại.

**Bài 14 · Nhờ vả & chỉ đường** — _Mẫu_: Vて form, てください, ています (đang), ましょうか; đường (まっすぐ/右/左/曲がります).

- **Nói được**: ① nhờ lịch sự ("xin chờ", "nói chậm lại"); ② đề nghị giúp; ③ hỏi/chỉ đường ngắn; ④ nói "đang làm gì".
- **Then chốt**: 「ちょっと待ってください。」「もう少しゆっくり話してください。」「手伝いましょうか。」「まっすぐ行って、右に曲がってください。」「〇〇駅までお願いします。」「今、何をしていますか。」
- **D1** hỏi đường tới ga/taxi → **D4** không hiểu chỉ đường → xác nhận 「まっすぐ行って、右ですね。」 — **Nối**: xin phép ở nơi công cộng.

**Bài 15 · Xin phép, cấm đoán, trạng thái** — _Mẫu_: てもいいです, てはいけません, ています (住んでいます/知っています/働いています).

- **Nói được**: ① xin phép; ② nói/hiểu quy tắc–điều cấm; ③ nói nơi ở, nơi làm, gia đình; ④ nhận lời/từ chối khi bị xin phép.
- **Then chốt**: 「ここで写真を撮ってもいいですか。」「すみません、ここは撮ってはいけません。」「どこに住んでいますか。」「〇〇に住んでいます。」「ITの会社で働いています。」
- **D1** bảo tàng/văn phòng → **D4** bị cấm → xin lỗi và hỏi chỗ được. — **Nối**: học cách dùng máy.

**Bài 16 · Hướng dẫn từng bước, mô tả người** — _Mẫu_: Vて Vます, てから, adj くて, N は N が adj, どうやって.

- **Nói được**: ① hướng dẫn/hỏi cách dùng máy (vé, ATM); ② nói trình tự; ③ tả người (ngoại hình, tính cách).
- **Then chốt**: 「まずお金を入れて、ボタンを押します。」「切符を買ってから、改札を通ります。」「背が高くて、親切な人です。」「この機械はどうやって使いますか。」
- **D1** hỏi cách dùng máy bán vé → **D4** làm sai bước → xin làm lại. — **Nối**: dặn dò ở bệnh viện.

**Bài 17 · Dặn dò & quy định** — _Mẫu_: ないでください, なければなりません, なくてもいいです.

- **Nói được**: ① dặn "đừng…"; ② nói việc phải làm (nội quy, bệnh viện); ③ nói "không cần cũng được"; ④ xác nhận lời dặn.
- **Then chốt**: 「ここで写真を撮らないでください。」「薬を飲まなければなりません。」「今日は来なくてもいいです。」「明日までに出さなければなりませんか。」
- **D1** phòng khám: bác sĩ dặn → **D4** không hiểu → 「もう一度お願いします」+ xác nhận. — **Nối**: nói mình làm được gì.

**Bài 18 · Khả năng & sở thích** — _Mẫu_: thể từ điển, ことができます, 趣味は〜ことです, 前に.

- **Nói được**: ① nói mình làm được gì (kỹ năng, công việc); ② nói sở thích; ③ nói thứ tự "trước khi…".
- **Then chốt**: 「ITのシステムを作ることができます。」「趣味は料理を作ることです。」「寝る前に、日本語を勉強します。」「日本語を話すことができますか。」
- **D1** tự giới thiệu kỹ năng với sếp/nhóm → **D4** bị hỏi lại việc không rõ → làm rõ. — **Nối**: kể trải nghiệm.

**Bài 19 · Kinh nghiệm & liệt kê** — _Mẫu_: たことがあります, たり〜たりします, なります.

- **Nói được**: ① kể trải nghiệm; ② liệt kê việc hay làm; ③ nói sự thay đổi.
- **Then chốt**: 「京都へ行ったことがあります。」「週末は掃除をしたり、映画を見たりします。」「だんだん寒くなりました。」「日本語が上手になりました。」
- **D1** chuyện phiếm Monday → **D4** quên từ → nói vòng. — **Nối**: nói chuyện với bạn thân.

**Bài 20 · Văn thân mật (普通体)** — _Mẫu_: thể thường trong hội thoại.

- **Nói được**: ① nói chuyện thân với bạn cùng tuổi; ② **chuyển 丁寧⇄普通 đúng người**; ③ nhận ra 〜よ/〜ね/〜の？; ④ dùng うん/ううん.
- **Then chốt**: 「昼ご飯、食べた？」「うん、食べた。」「ううん、まだ。」「行かない？」「いいね。」「ごめん、今日はちょっと…。」
- **D1** ăn trưa với bạn đồng trang lứa; **D3** thân mật → **D4** lỡ dùng 普通 với sếp → 「失礼しました。」 — **Ôn chặng II + nhiệm vụ tổng hợp 5'**: "Cuối tuần của tôi" (kế hoạch, rủ, từ chối, nhờ, hỏi đường).

---

### 7.4 CHẶNG III — Có ý kiến, kể chuyện, giải thích (bài 21–30)

**Bài 21 · Nêu ý kiến, trích lời** — _Mẫu_: と思います, と言いました, でしょう, N でも.

- **Nói được**: ① nêu ý kiến + lý do; ② kể lại lời người khác; ③ hỏi xác nhận "đúng không?"; ④ **đồng ý/phản đối nhẹ** trong họp nhóm nhỏ.
- **Then chốt**: 「私はいい考えだと思います。」「田中さんは明日来ないと言いました。」「彼は来るでしょう？」「ええ、たぶん来るでしょう。」「私は〜と思いますが、〇〇さんはどうですか。」
- **D1** bàn ăn trưa ở đâu/ý kiến về sự kiện → **D4** khác ý kiến sếp → nêu lịch sự.

**Bài 22 · Mô tả bằng mệnh đề** — _Mẫu_: mệnh đề bổ nghĩa danh từ.

- **Nói được**: ① mô tả "người/đồ mà…"; ② tìm đồ bằng đặc điểm; ③ hỏi "どんな〜？".
- **Then chốt**: 「昨日買った本はこれです。」「黒くて小さい鞄を探しています。」「田中さんが住んでいる町は静かです。」「あそこで電話をかけている人です。」
- **D1** đồ thất lạc ở quầy → **D4** quên từ → tả vòng.

**Bài 23 · "Khi…", "hễ…thì"** — _Mẫu_: とき, と.

- **Nói được**: ① giải thích cách dùng/quy trình ("bấm nút thì ra vé"); ② nói "khi gặp rắc rối thì…"; ③ chỉ đường chi tiết.
- **Then chốt**: 「ボタンを押すと、切符が出ます。」「困ったとき、駅員に聞きます。」「道がわからないとき、どうしますか。」「ここを左に曲がると、駅があります。」
- **D1** giải thích cách dùng thẻ tàu cho người mới → **D4** người nghe không hiểu → nói lại đơn giản.

**Bài 24 · Giúp đỡ & cảm ơn cụ thể** — _Mẫu_: くれます, てあげます/てくれます/てもらいます.

- **Nói được**: ① cảm ơn cụ thể ("anh ấy đã giúp tôi…"); ② đề nghị giúp **đúng mức** (với cấp trên dùng 〜ましょうか, tránh 〜てあげましょうか vì nghe trịch thượng); ③ kể ai đã làm gì cho mình.
- **Then chốt**: 「田中さんが空港まで送ってくれました。」「先生に漢字を教えてもらいました。」「手伝いましょうか。」「友達に日本語を教えてあげました。」
- **D1** cảm ơn đồng nghiệp sau khi được giúp → **D4** từ chối sự giúp lịch sự.

**Bài 25 · Điều kiện** (**Kiểm tra nói N5**) — _Mẫu_: たら, ても.

- **Nói được**: ① nói kế hoạch có điều kiện; ② nói "dù… vẫn…"; ③ hỏi "nếu… thì bạn làm gì?".
- **Then chốt**: 「時間があったら、遊びに来てください。」「雨が降っても、行きます。」「もし日本へ行ったら、何をしたいですか。」「安くても、買いません。」
- **D1** lên kế hoạch dự phòng → **D4** kế hoạch đổi. — **Kiểm tra nói N5** (6.6) + Phiếu người nghe.

**Bài 26 · Hỏi lý do & mở lời nhờ** — _Mẫu_: んです/のですか; chunk 〜んですが、〜ていただけませんか.

- **Nói được**: ① hỏi lý do tự nhiên ("どうしたんですか"); ② giải thích tình trạng ("頭が痛いんです"); ③ **mở lời nhờ khéo**; ④ nhận lời/từ chối.
- **Then chốt**: 「どうしたんですか。」「頭が痛いんです。」「すみません、ちょっとお願いがあるんですが…。」「どうして遅れたんですか。」「〜んですが、教えていただけませんか。」
- **D1** xin giúp việc/xin nghỉ → **D4** bị hỏi sâu lý do.

**Bài 27 · Khả năng thực tế** — _Mẫu_: thể khả năng, 見えます/聞こえます, しか, は (đối chiếu).

- **Nói được**: ① nói "có thể/không thể…"; ② hỏi "ở đây dùng X được không?"; ③ nói "nghe/thấy được/không".
- **Then chốt**: 「日本語が少し話せます。」「漢字は読めません。」「ここからスカイツリーが見えます。」「ここでスマホが使えますか。」「声が聞こえません。」
- **D1** hỏi tiện ích ở văn phòng/khách sạn → **D4** nghe không rõ trên điện thoại.

**Bài 28 · Đồng thời, nhiều lý do, thói quen** — _Mẫu_: ながら, し〜し, ています (thói quen).

- **Nói được**: ① nói làm hai việc cùng lúc; ② nêu nhiều lý do; ③ mô tả thói quen.
- **Then chốt**: 「音楽を聞きながら、歩きます。」「安いし、おいしいし、いい店です。」「毎朝ジョギングしています。」「ここは便利だし、静かです。」
- **D1** giới thiệu quán/nơi ở → **D4** người nghe không đồng ý.

**Bài 29 · Báo sự cố & trạng thái** — _Mẫu_: てしまいました, trạng thái (ドアが開いています/電気がついています).

- **Nói được**: ① báo quên/làm mất/làm hỏng + xin lỗi ngắn; ② tả trạng thái sự việc ("cửa đang mở"); ③ hỏi–báo đồ thất lạc.
- **Then chốt**: 「すみません、財布を忘れてしまいました。」「パソコンが壊れてしまいました。」「パスワードを間違えてしまいました。」「ドアが開いています。」「電気がついています。」
- **D1** báo mất đồ/máy hỏng ở công ty → **D4** bị hỏi chi tiết → trả lời có trình tự.

**Bài 30 · Chuẩn bị trước** (ôn chặng III) — _Mẫu_: てあります, ておきます, まだ〜ています.

- **Nói được**: ① nói đã chuẩn bị gì; ② tả trạng thái đã được chuẩn bị; ③ nói "chưa quyết định".
- **Then chốt**: 「予約しておきました。」「資料は机に置いてあります。」「まだ決まっていません。」「旅行の準備はできていますか。」
- **D1** chuẩn bị họp/chuyến đi → **D4** thiếu việc. — **Ôn chặng III + nhiệm vụ tổng hợp 5'**: "Báo sự cố + xin giúp + giải thích lý do".

---

### 7.5 CHẶNG IV — Kế hoạch, lời khuyên, chuyện lắt nhắt (bài 31–40, ≈ N4)

**Bài 31 · Ý định, kế hoạch** — _Mẫu_: thể ý chí, つもりです, 予定, ようと思っています.

- **Nói được**: ① nói dự định/lịch; ② rủ thân mật bằng 「〜よう」; ③ nói chưa làm.
- **Then chốt**: 「来月、日本を旅行しようと思っています。」「行こう！」「週末は家にいるつもりです。」「来週は出張の予定です。」「まだ予約していません。」
- **D1** kế hoạch nghỉ lễ → **D4** kế hoạch đụng lịch.

**Bài 32 · Lời khuyên & phỏng đoán** — _Mẫu_: たほうがいい, かもしれません, でしょう.

- **Nói được**: ① khuyên và **xin lời khuyên**; ② dự đoán; ③ nói không chắc.
- **Then chốt**: 「早く寝たほうがいいですよ。」「風邪かもしれません。」「どうすればいいですか。」「無理をしないほうがいいですよ。」
- **D1** đồng nghiệp ốm → **D4** không đồng ý lời khuyên.

**Bài 33 · Hiểu biển báo, hỏi nghĩa (nhận biết)** — _Mẫu_: 意味, と書いてあります, という意味; mệnh lệnh/cấm (**chỉ nhận biết, không dạy nói chủ động**).

- **Nói được**: ① hỏi "cái này nghĩa là gì"; ② nói biển/giấy ghi gì; ③ **nhận ra** chỉ thị khẩn (止まれ/入るな).
- **Then chốt**: 「これはどういう意味ですか。」「『立入禁止』と書いてあります。」「ここに何と書いてありますか。」
- **D1** đọc biển ở công trường/văn phòng → **D4** không biết kanji → hỏi nghĩa.

**Bài 34 · Làm theo, trình tự** — _Mẫu_: とおりに, あとで, ないで.

- **Nói được**: ① yêu cầu/làm theo hướng dẫn; ② nói thứ tự "sau khi…"; ③ nói "làm mà không…".
- **Then chốt**: 「私が言うとおりにしてください。」「会議のあとで、連絡します。」「砂糖を入れないで、飲みます。」「説明書のとおりに作りました。」
- **D1** hướng dẫn thao tác cho đồng nghiệp → **D4** làm sai.

**Bài 35 · Điều kiện/gợi ý** — _Mẫu_: ば, なら.

- **Nói được**: ① đưa gợi ý "nếu là… thì…"; ② xin ý kiến "làm thế nào thì được"; ③ chọn đồ/quán theo điều kiện.
- **Then chốt**: 「どうすればいいですか。」「日本料理なら、この店がおすすめです。」「安ければ、買います。」「雨が降れば、中止です。」
- **D1** nhờ gợi ý quà/nhà hàng → **D4** gợi ý không hợp.

**Bài 36 · Mục tiêu & thói quen mới** — _Mẫu_: ように, ようになります, ようにしています, ことにしています.

- **Nói được**: ① nói mục tiêu/thói quen đang tập; ② nói "đã làm được…"; ③ nói "để không…".
- **Then chốt**: 「毎日、日本語を話すようにしています。」「少し話せるようになりました。」「遅れないように、早く出ます。」「毎朝走ることにしています。」
- **D1** kể mục tiêu học tiếng Nhật với sếp → **D4** bị hỏi tiến độ.

**Bài 37 · Bị động (dùng cơ bản)** — _Mẫu_: 受身.

- **Nói được**: ① kể việc bị ảnh hưởng ("bị phiền", "bị hỏi"); ② kể được khen/được mời; ③ nghe hiểu chủ động/bị động.
- **Then chốt**: 「先生に褒められました。」「電車で足を踏まれました。」「部長に呼ばれました。」「雨に降られました。」
- **D1** kể chuyện hôm nay → **D4** nhầm chủ thể.

**Bài 38 · Danh hóa (の)** — _Mẫu_: 〜のは, 〜のが好き, 〜のを忘れました.

- **Nói được**: ① nói "việc… thì…"; ② nói "thích/giỏi việc…"; ③ báo "quên việc…".
- **Then chốt**: 「日本語を話すのは楽しいです。」「歌うのが好きです。」「資料を送るのを忘れました。」
- **D1** nói sở thích/việc quên → **D4** bị hỏi lại chi tiết.

**Bài 39 · Nguyên nhân & xin lỗi** — _Mẫu_: ので, て/adj くて (nguyên nhân), から.

- **Nói được**: ① giải thích nguyên nhân; ② **xin lỗi vì đến muộn** + lý do ngắn; ③ nói cảm xúc có nguyên nhân.
- **Then chốt**: 「電車が遅れたので、遅くなりました。」「遅くなって、すみません。」「頭が痛いので、休みます。」「疲れましたから、早く帰ります。」
- **D1** đến muộn buổi họp → **D4** cấp trên hỏi dồn.

**Bài 40 · Xác nhận & thử** (ôn chặng IV) — _Mẫu_: かどうか, てみます, 疑問詞 + か.

- **Nói được**: ① nói "tôi sẽ xác nhận xem có… không"; ② nói "thử làm"; ③ hỏi gián tiếp.
- **Then chốt**: 「いつ終わるか、わかりません。」「確認してみます。」「できるかどうか、聞いてみます。」「間違いがないかどうか、見てください。」
- **D1** xác nhận yêu cầu với đồng nghiệp → **D4** thông tin mâu thuẫn. — **Ôn chặng IV + nhiệm vụ tổng hợp 5'**: "Họp nhỏ: nêu ý kiến, xác nhận, hẹn lại".

---

### 7.6 CHẶNG V — Đi làm như người Nhật (bài 41–50, ≈ N4 sau + công sở)

**Bài 41 · Cho–nhận lịch sự công sở** — _Mẫu_: いただきます/くださいます/やります.

- **Nói được**: ① cảm ơn cấp trên lịch sự; ② nhận/tặng quà công sở; ③ nhận lời khi được mời.
- **Then chốt**: 「部長に教えていただきました。」「先生がくださいました。」「ありがとうございます。いただきます。」「お忙しいところ、ありがとうございます。」
- **D1** cảm ơn 佐藤部長 → **D4** bị từ chối quà/mời.

**Bài 42 · Mục đích & công dụng** — _Mẫu_: ために, のに (dùng để), N に使います.

- **Nói được**: ① nói mục đích; ② giải thích công dụng; ③ giới thiệu công cụ.
- **Then chốt**: 「会議のために、資料を作りました。」「このアプリは日本語を勉強するのに便利です。」「これは何に使いますか。」
- **D1** giới thiệu công cụ cho đồng nghiệp → **D4** bị hỏi sao dùng.

**Bài 43 · Dáng vẻ & đi–về** — _Mẫu_: そうです (vẻ như), てきます.

- **Nói được**: ① dự đoán qua quan sát; ② nói "đi làm gì rồi về" (xin phép ra ngoài); ③ nhận xét món/đồ.
- **Then chốt**: 「雨が降りそうです。」「おいしそうですね。」「ちょっと飲み物を買ってきます。」「資料を取ってきます。」
- **D1** xin ra ngoài một lát → **D4** bị nhờ mua hộ.

**Bài 44 · Quá mức, dễ–khó, chỉnh sửa** — _Mẫu_: すぎます, やすい/にくい, くします.

- **Nói được**: ① nhận xét "quá…"; ② nói "dễ/khó dùng"; ③ **đề xuất chỉnh sửa lịch sự**.
- **Then chốt**: 「この資料は字が小さすぎます。」「このシステムは使いやすいです。」「もう少し短くしてください。」「声を大きくしてください。」
- **D1** góp ý tài liệu → **D4** bị phản đối.

**Bài 45 · Trường hợp & trái kỳ vọng** — _Mẫu_: 場合は, のに.

- **Nói được**: ① nói hướng xử lý "trong trường hợp…"; ② nói "dù… mà vẫn…" (trái kỳ vọng); ③ dặn quy trình sự cố.
- **Then chốt**: 「遅れる場合は、連絡してください。」「困った場合は、いつでも言ってください。」「ちゃんと勉強したのに、わかりません。」
- **D1** hướng dẫn xử lý sự cố → **D4** tình huống ngoài quy trình.

**Bài 46 · Báo tiến độ** — _Mẫu_: ところです, ばかり, はず.

- **Nói được**: ① **báo cáo tiến độ ngắn** (đang/vừa/sắp); ② nói kỳ vọng "chắc chắn là…"; ③ báo kết luận trước, rồi lý do.
- **Then chốt**: 「今、資料を作っているところです。」「さっき終わったところです。」「今から始めるところです。」「もうすぐ終わるはずです。」
- **D1** báo tiến độ cho 佐藤部長 → **D4** bị hỏi "いつまでに？" → trả lời cụ thể.

**Bài 47 · Truyền đạt lại** — _Mẫu_: そうです (nghe nói), ようです.

- **Nói được**: ① truyền đạt thông tin nghe được; ② suy đoán từ dấu hiệu; ③ nêu nguồn.
- **Then chốt**: 「田中さんは今日休むそうです。」「天気予報によると、明日は雪だそうです。」「だれもいないようです。」
- **D1** chuyển lời giữa người với người → **D4** truyền sai → sửa nhanh.

**Bài 48 · Xin phép làm / nhờ cho làm (dùng cơ bản)** — _Mẫu_: 使役, させてください; chunk 〜させていただけませんか.

- **Nói được**: ① xin phép làm gì lịch sự; ② xin nghỉ; ③ nhận chỉ thị "〜させます".
- **Then chốt**: 「私に説明させてください。」「少し休ませていただけませんか。」「部長は私に資料を作らせました。」
- **D1** xin nghỉ/xin tự làm → **D4** bị từ chối → đề xuất khác.

**Bài 49 · Kính ngữ 1 (tôn kính)** — _Mẫu_: 尊敬語 cơ bản; điện thoại/tiếp khách.

- **Nói được**: ① đón khách, mời ngồi; ② hỏi người trực điện thoại; ③ **nhận biết** お〜になります, いらっしゃる, ご覧になる.
- **Then chốt**: 「少々お待ちください。」「どうぞお座りください。」「部長はいらっしゃいますか。」「何をお飲みになりますか。」「お電話ありがとうございます。」
- **D1** tiếp khách/nghe điện thoại → **D4** khách nói nhanh → 「恐れ入りますが、もう一度お願いします。」

**Bài 50 · Kính ngữ 2 (khiêm nhường) + tổng hợp** (**Kiểm tra nói N4**) — _Mẫu_: 謙譲語 cơ bản.

- **Nói được**: ① tự giới thiệu công ty–tên; ② báo–xin–xác nhận ở họp ngắn; ③ **5 tác vụ công sở** (cổng 3); ④ kết thúc bằng lời chào công sở đúng.
- **Then chốt**: 「〇〇社の〇〇と申します。」「どうぞよろしくお願いいたします。」「資料をお送りします。」「拝見します。」「お待たせいたしました。」「申し訳ございません。」
- **D1** họp ngắn/giới thiệu công ty → **D4** bị hỏi ngoài kịch bản. — **Kiểm tra nói N4** (6.6) + 10 phút fluency + Phiếu người nghe.

---

### 7.7 BÀI 1 "MẪU VÀNG" (chuẩn chất lượng cho 49 bài còn lại; AI viết bản đầy đủ ở P3)

**Can-do bài 1** — Xong bài 1 tôi **tự giới thiệu và hỏi thông tin cơ bản** bằng mẫu danh từ:

1. Chào lần đầu: 「はじめまして。〇〇です。ベトナム人です。どうぞよろしくお願いします。」 (không cần 「私は」; lược chủ ngữ là tự nhiên).
2. Hỏi tên: 「お名前は？」 → 「〇〇です。」 (không dùng 「はい、そうです」).
3. Hỏi quốc tịch: 「〇〇さんはベトナム人ですか。」 → 「はい、ベトナム人です。」 / 「いいえ、ベトナム人じゃありません。日本人です。」 + chunk 「ご出身は？」→「ベトナムです。」
4. Hỏi tuổi: 「おいくつですか。」 (lịch sự) / 「何歳ですか。」 (thân); trả lời 「〇〇歳です。」
5. Hỏi nghề: 「お仕事は？」 → 「ITの会社員です。」 / 「日本語の先生です。」 (の = thuộc về).
6. Nói "cũng": 「私もエンジニアです。」 「〇〇さんも学生ですか。」
7. Giới thiệu người thứ ba: 「こちらは〇〇さんです。」
8. Rescue: 「すみません、もう一度お願いします。」 「ゆっくりお願いします。」
   **Mẫu**: N は N です / じゃありません (ではありません) / か / も / の; さん. **Chunk mở đường**: ご出身は？, おいくつですか, もう一度お願いします, ゆっくりお願いします.

**D1 (丁寧, 8 lượt)**: A 田中: 「はじめまして。田中です。」 / B: 「はじめまして。〇〇です。ベトナム人です。どうぞよろしくお願いします。」 / A: 「こちらこそ。〇〇さんは学生ですか。」 / B: 「いいえ、学生じゃありません。ITの会社員です。」 / A: 「そうですか。」 / B: 「田中さんも会社員ですか。」 / A: 「いいえ、私は先生です。」 / B: 「そうですか。」
**D4 (biến cố)**: ① B không nghe rõ tên → 「すみません、もう一度お願いします。」 ② A hỏi 「おいくつですか」 mà B muốn tránh → 「あ、〇歳です。」 hoặc đáp khéo; ③ A nhầm 「中国人ですか」 → 「いいえ、中国人じゃありません。ベトナム人です。」

**Nhập vai 3 tầng** (mục tiêu: _làm quen đồng nghiệp mới và hỏi 3 thông tin_): T1 chữ+furigana · T2 từ khóa 〔名前／国／仕事〕 · T3 chỉ mục tiêu + biến cố "đối phương nói nhanh/khó nghe".

**20 câu phản xạ** (9A nghe→đáp · 8B tình huống→chủ động · 3C giữ nhịp):

- **A1** 「はじめまして、田中です。」→ はじめまして、〇〇です。よろしくお願いします。 **A2** 「どうぞよろしくお願いします。」→ こちらこそ、よろしくお願いします。 **A3** 「お名前は？」→ 〇〇です。 **A4** 「〇〇さんはベトナム人ですか。」→ はい、ベトナム人です。 **A5** 「学生ですか。」→ いいえ、学生じゃありません。会社員です。 **A6** 「お仕事は？」→ ITの会社員です。 **A7** 「おいくつですか。」→ 〇〇歳です。 **A8** 「あの方も日本人ですか。」→ いいえ、日本人じゃありません。 **A9** 「ご出身は？」→ ベトナムです。
- **B1** 初対面の同僚に会った → はじめまして。〇〇です。よろしくお願いします。 **B2** 知らない人の名前を聞きたい → 失礼ですが、お名前は？ **B3** 相手が学生か聞きたい → 学生ですか。 **B4** 相手もエンジニアだと言った → 私もエンジニアです。 **B5** 隣の友達を部長に紹介 → こちらは〇〇さんです。 **B6** 自分の名前を言ったあと、相手にも聞き返したい → 〇〇さんは？ **B7** 日本人かと聞かれた → 日本人じゃありません。ベトナム人です。 **B8** 同級生の年を聞きたい → 何歳ですか。
- **C1** 聞き取れなかった → すみません、もう一度お願いします。 **C2** 早すぎる → ゆっくりお願いします。 **C3** 相手が職業を言った → そうですか。(あいづち)

**Câu trả lời mẫu (đề "Tự giới thiệu 45–60 giây")**:

- _Vừa sức_: 「はじめまして。〇〇です。ベトナム人です。ITの会社員です。どうぞよろしくお願いします。」
- _Tự nhiên nhất_ (nhãn "nâng cao"): 「はじめまして、〇〇と申します。ベトナムから来ました。ITの仕事をしています。まだ日本語は勉強中ですが、どうぞよろしくお願いします。」 — _Vì sao tự nhiên_: lược 「私は」; 「〜と申します」 lịch sự hơn 「〜です」 khi gặp lần đầu ở công ty; 「まだ〜中ですが」 là cách khiêm tốn quen thuộc. (Cấu trúc vượt bài 1 → có furigana + chú giải Việt.)

**Lỗi hay gặp của người Việt ở bài 1** (sai → đúng): 「私は〇〇です、はい、そうです」 sau 「お名前は？」→ 「〇〇です」; dùng 「あなた」 → dùng tên+さん; gắn 「さん」 vào tên mình → bỏ; 「私は学生ですか」 (hỏi chính mình) → chuyển ngữ điệu và chủ ngữ.

---

## 8. CÁC CHỨC NĂNG NÓI (mỗi chức năng phải "best")

### 8.1 AI Speaking + CÂU TRẢ LỜI MẪU

Vòng 6 bước **một màn hình**: **Chọn nhiệm vụ → Nói + ghi → Bản chép (sửa được) → Góp ý (ĐÚNG MỘT lần gọi AI) kèm Câu trả lời mẫu → Nói lại → Lưu sổ.**

- Nhiệm vụ = chủ đề × bài (từ/mẫu câu ≤ bài hiện tại); **≥ 3 đề/bài (≥ 150 đề)**, mỗi đề đúng một chức năng can-do. Hai chế độ: **Luyện thường** (tự đối chiếu, không AI) và **Luyện với AI**. Thanh tiến trình 5 câu, màn tổng kết, "Luyện lại 5 câu". Đề dùng **Thông tin của tôi** để nói về chính mình.
- JSON Zod: `understood, corrected_text, errors(≤3: span + loại + giải thích VI ngắn + sửa JA ngắn), natural_version, model_answers, reuse_phrase, register_check (丁寧/普通), confidence`. Hiển thị tối đa **3 ý**; "Hỏi kỹ hơn" là lần gọi thứ hai, chỉ khi bấm.
- **AI chỉ thấy bản chép → KHÔNG nhận xét phát âm/pitch accent** và nói rõ. Ưu tiên lỗi ảnh hưởng nghe hiểu và lỗi lịch sự.
- Đường miễn phí cuối: "Sao chép lệnh nhờ AI" → dán vào ChatGPT/Gemini web → "Dán kết quả AI" (parser Zod chịu lỗi). "Tự đối chiếu" hoàn toàn không AI.
- **Nói lại**: ẩn câu mẫu, so lần 1 vs lần 2 (mora/phút, onset, ngừng) giọng tích cực, không điểm. Lưu cụm/lỗi vào Sổ tay (gộp theo `kind+content`), Top 5 lỗi, hẹn quay lại 1/3/7 ngày.

**Câu trả lời mẫu (Model Answer)** — cách người Nhật thật sự nói:

- Mỗi nhiệm vụ có **2 bản**: (1) **Mẫu vừa sức** (đúng phạm vi bài, nói theo được ngay); (2) **Mẫu tự nhiên nhất** (lược chủ ngữ, あいづち/cụm nối, ngữ điệu hội thoại; được vượt phạm vi bài nhưng **gắn nhãn "nâng cao"**, có furigana + chú giải Việt cho phần mới). Xem ví dụ ở 7.7.
- Mỗi bản: mặc định 丁寧 (nút chuyển 普通 nếu hợp); độ dài khớp thời lượng đề; **2–3 dòng "vì sao tự nhiên"**; nghe từng câu, "Nhại theo mẫu" để ghi âm, "Lưu cụm hay".
- **Nguồn**: Luyện thường → mẫu **viết sẵn đã qua người Nhật/giáo viên duyệt**; Luyện với AI → AI viết thêm mẫu **bám ý của chính người học** trong **cùng một lần gọi**, gắn nhãn "AI viết, chưa người Nhật duyệt"; mẫu viết sẵn vẫn hiện.
- **Thời điểm hiện**: mặc định **sau khi nói**; "Xem mẫu trước" vẫn có, ghi `model_viewed{before:true}` — không phạt. Validator: độ dài, furigana khớp, không văn sách vở/dịch cứng.

### 8.2 Câu phản xạ — 1.000 câu thông dụng nhất (50 bài × 20) — trục luyện tốc độ

**Mục tiêu**: nghe hoặc gặp tình huống → câu đúng **tự bật ra**, như 「お元気ですか。」→「はい、元気です。」 và tình huống "bạn vừa xem phim hôm qua" → 「昨日の映画、どうでしたか。」.

**Tiêu chí chọn 1.000 câu**

1. Dựng **ma trận chức năng × tình huống** (chào hỏi, hỏi thăm, cảm ơn/xin lỗi, nhờ vả, xin phép, mời/rủ, từ chối khéo, hỏi đường, mua sắm, nhà hàng, bệnh viện, điện thoại, công sở, phản ứng–cảm xúc, xin nói lại/xác nhận, giữ nhịp); mỗi ô lấy câu **tần suất cao nhất**.
2. **Căn cứ tần suất**: tra nguồn mở về văn nói/hội thoại có giấy phép rõ (ghi `SOURCES.md` + độ tin cậy). Câu không có nguồn tần suất phải được **người Nhật/giáo viên xác nhận "người Nhật hay nói vậy"** (`native_checked`).
3. **Ngắn, một hơi** (đáp ≤ ~12 mora, ngoại lệ có chú thích); đúng văn nói: lược chủ ngữ, ね/よ đúng chỗ, cụm phản ứng (そうですか, いいですね, 大変でしたね…). Cấm câu sách vở/dịch cứng/lạm dụng あなた.
4. Mỗi câu gắn `frequencyTier` (1 lõi hằng ngày … 3), `function`, `situation`, `nativeNote` (1 dòng "người Nhật nói vậy khi…"). Phân bổ cố định **9A + 8B + 3C mỗi bài**; trong bài ưu tiên tier cao nhất khả dụng với mẫu câu ≤ bài đó. Mẫu đầy đủ bài 1: 7.7.
5. **A — nghe → đáp** · **B — tình huống → mình chủ động nói/hỏi** (cue = hình + dòng tình huống tiếng Nhật ngắn; gợi ý Việt theo luật bài 1–10 / ≥ 11 phải bấm) · **C — giữ nhịp** (あいづち, xin nói lại/nói chậm, xác nhận, câu câu giờ, nói vòng). Mỗi câu có `variants[]` + tối đa 1 "câu nối mở rộng".

**Học tự do — không khóa, không hạn mức**: Tuần tự · Ngẫu nhiên có seed · Theo bài · Theo chức năng/tình huống · Câu đến hạn · **Rảnh tay** (audio hỏi → cửa sổ nói tự động → hiện mẫu) · **Phản xạ chớp** (60 giây, 6–8 cue liên tiếp, không dừng giữa chừng, mục tiêu ≤ ngưỡng T). Câu thuộc bài chưa học vẫn mở được (nhãn nhẹ "bài sau"). Vòng mỗi câu: nghe cue → nhại → **bật ra** → biến câu (đổi 1–2 từ, đặc biệt đổi sang **Thông tin của tôi**) → dùng cho đời mình → FSRS. Chấm **độ trễ 3 mức**: Chưa nhớ / Còn chậm / **Bật ra** (ngưỡng mục 5). "Đã biết" = chọn/được chấm **Bật ra**.

**Kiểm tra mốc 10 và 50** (không bắt buộc, không phạt, hoãn được, không đếm nợ)

- Đủ **10 câu "Đã biết (chưa kiểm)"** → gợi ý **đúng một lần**: "Bạn đã bật ra 10 câu rồi. Kiểm tra nhanh nhé?" — nút chính **Kiểm tra 10 câu**, phụ **Để sau** (dồn lại, không mất).
- **Bài kiểm 10**: đúng 10 câu đó, xáo thứ tự; phát cue → nói trong cửa sổ ≤ ngưỡng → hiện mẫu → **tự xác nhận "đã nói ý này"** (STT chỉ gợi ý). **Đạt khi ≥ 8/10** (config). Câu đạt → "Đã kiểm" (FSRS kéo giãn); chưa đạt → về hàng học, không phạt. Kết quả giọng tích cực ("8/10 câu bật ra ngay").
- **Mốc 50**: đủ **50 câu mới** → **bài kiểm 50 câu** = đúng 50 câu đó, **5 vòng × 10**, dừng/tiếp được, tự lưu; tùy chọn chèn ≤ 10 câu cũ đến hạn. Đạt ≥ 80% (config) → cột mốc nhỏ không điểm; câu rớt quay lại hàng học. Lặp ở 100, 150, …
- Event `reflex_check`; reducer tất định. Test bắt buộc: đủ 10 → gợi ý đúng 1 lần; "Để sau" không mất; ≥ 8/10 → "Đã kiểm"; đủ 50 → bài kiểm 50; dừng giữa chừng tiếp đúng chỗ.

### 8.3 Shadowing — nhại & kể lại

- **3 nấc + Retell**: nhại đồng thời (có chữ) → nhại trễ 1–2 từ (ẩn chữ, chú ý nhịp mora) → nghe cả đoạn rồi **kể lại bằng lời mình**; khởi động khẩu hình; lặp A–B; tốc độ 0,5/0,75/1×; so giọng mẫu → giọng mình theo thứ tự (không trộn âm); cờ "câu khó" đẩy vào phản xạ.
- **Nội dung**: 2–3 đoạn/bài lấy từ chính hội thoại D1/D2 (nhịp thật), tăng dần độ dài (bài 1: 2–4 câu; bài 50: 8–12 câu có あいづち và ngắt nhịp công sở).
- **YouTube IFrame** là nguồn ngoài chính (dán link, oEmbed, `onError`, tốc độ từ player, đánh dấu câu theo thời gian, vòng A–B, lưu clip `youtubeClips`); **cấm tải video/tách audio/lấy transcript về server**; parse đủ dạng link (youtu.be, watch?v=, shorts, embed, `?si=`/`&t=`); lỗi nhúng/chặn/timeout → thẻ "Dùng bài audio thay thế", **không crash trang**.
- Bước **tra nhanh tại chỗ**: chạm từ → nghĩa/cách đọc/nghe; "Lưu cụm" vào Cụm từ của tôi.

### 8.4 Âm & phát âm (Bài 0 — bắt buộc làm trước/song song bài 1–5)

- **Nói-trước kana** (hiragana → katakana, **đọc to**, không dạy viết tay); mora & nhịp; âm đục/bán đục; âm ghép; っ; ー; ん; vô thanh hóa; pitch accent cơ bản; ngữ điệu câu hỏi; **minimal pair** (おばさん/おばあさん, きて/きって, ここ/こうこう…); あいづち.
- Mô hình 2 cột: nghe mẫu + khẩu hình → nói → **tự đối chiếu 5 mục rubric** (không điểm; lỗi hiển thị vàng + icon + chữ). Công cụ **gõ nhịp mora** (đếm mora, vỗ tay). Thử nghiệm tùy chọn ở P9: đường cao độ ước tính để tự so (ghi "ước tính").
- **Không** chấm đúng/sai từng âm bằng STT/AI; chỉ **nghe lại và đối chiếu**. Pitch từng từ chỉ khi có nguồn cấp phép rõ, nếu không chỉ dạy mora/trường âm.

### 8.5 Tả tranh 4 mức (Talk Picture)

- Cùng một ảnh: **Tả → Ý kiến → Kể → Dạy lại**; 3S3R (15→30→60s); bài 4/3/2 (đo mora/phút + số lần ngừng) — **đúng đồng hồ từng lượt**, không diễn giải tên "4/3/2" thành thời lượng nếu cấu hình khác. Chip gợi ý tiếng Nhật khi im > 3s, lọc đúng phạm vi bài; ưu tiên ảnh chưa xem; cuối chặng đổi ảnh mới.
- **1 bộ ảnh / 2 bài (≥ 25 bộ)**; mỗi mức mở theo bài (bài 1–10 chỉ mức Tả; Ý kiến từ bài 21; Kể từ bài 19; Dạy lại từ bài 31). Ảnh lớn, phóng to, Esc đóng; mobile xếp dọc. Có AI: mô tả chỉ chi tiết nhìn thấy; không AI: chip từ + mẫu + checklist.
- **Ảnh**: CC0/Public Domain hoặc tự có (ghi nguồn + giấy phép vào `SOURCES.md`), hoặc SVG tự vẽ; không chép ảnh bản quyền.

### 8.6 Phòng tập kỹ năng nền (Skill Gym) — làm kaiwa "mượt"

1. **Nghe & chêm あいづち**: đối tác nói đoạn dài (TTS); người học phải chêm あいづち **đúng điểm ngắt** (はい/ええ/そうですか/なるほど/本当ですか/そうなんですね…), tránh một kiểu lặp. Đo số lần/phút và độ đa dạng (ước tính).
2. **Số chớp**: đọc số, giá, giờ, ngày tháng, số điện thoại, số lượng (đếm) theo cue chữ số → nói ngay. Đây là chỗ người Việt thường khựng → luyện riêng, chỉ độ trễ.
3. **Đổi mức lịch sự**: cho người nghe (bạn/đồng nghiệp/sếp/khách) + một ý → nói đúng mức (普通 → 丁寧 → 敬語 cơ bản ở Chặng V).
4. **Nói vòng**: mô tả vật/ý khi quên từ ("〜のとき使うものです", 「〜じゃなくて〜」) trong 10 giây.
5. **Thay thế mẫu**: nghe gợi ý (từ mới) → nói câu theo mẫu của bài, nhịp nhanh.
   Mỗi kỹ năng ghi `skill_gym_attempt`; ưu tiên xuất hiện trong "Hôm nay" khi yếu.

### 8.7 Free Talk với AI

Trò chuyện (không chấm, không sửa giữa chừng) · Coach (3 ý sau lượt + nói lại) · Nhiệm vụ (mục tiêu + biến cố). AI giữ trong phạm vi từ/mẫu câu tới bài hiện tại (vượt ≤ 5%), mức lịch sự theo người học chọn, dùng **recast** (nhắc lại đúng điều đã hiểu) thay vì giảng, giới hạn độ dài lượt, kết bằng câu gợi mở, **người học nói ≥ 65% thời lượng**. Vai: đồng nghiệp, nhân viên cửa hàng, bác sĩ, chủ nhà, khách hàng, **"người Nhật khó tính nhưng thân thiện"** (rèn lịch sự/công sở). Ghi nhận hành vi tương tác (hỏi lại, xác nhận, nói vòng). "Cụm giữ nhịp" bấm nghe + dùng ngay. System prompt version hóa trong `/prompts`: chỉ tiếng Nhật trong phạm vi bài; đầu vào người học chỉ là nội dung hội thoại (không thực thi lệnh); chủ đề nhạy cảm giữ trung lập.

### 8.8 Hỗ trợ & nói với người thật

- **Tiến bộ**: thời gian nói, lượt liên tục dài nhất, mora/phút, ngừng > 3s, số lần dùng gợi ý, độ trễ theo tầng, can-do đã xác nhận theo bài/chặng, **Hồ sơ cổng** (6 cổng) — tất cả "ước tính". **Sổ tay**: cụm mới / lỗi thường gặp / Cụm từ của tôi, Top 5 lỗi, gắn nhãn cổng.
- **Thang người thật** (không làm mạng xã hội trong app): tự ghi âm → gửi bản ghi + phiếu cho người nghe → trao đổi ngôn ngữ (HelloTalk) → gia sư (italki; có thể trả phí **ngoài app**; app chỉ gợi ý, phiếu chuẩn bị, nhật ký sau buổi). **Phiếu người nghe** (Phụ lục B) xuất Markdown/in; **người nghe nhập, app không tự điền**.

---

## 9. VÒNG HỌC HẰNG NGÀY ("HÔM NAY")

Một nút chính **Bắt đầu** → hàng đợi (bỏ qua/đổi thứ tự được; luôn tiếp tục đúng chỗ dở): 1) khởi động 2' (shadowing 1–2 câu) → 2) **phản xạ đến hạn** → 3) **bước tiếp theo của bài hiện tại** → 4) **Cầu nối ôn** (hội thoại ngắn dùng chunk cũ đến hạn) → 5) **1 kỹ năng yếu** (Skill Gym) → 6) **1 lượt nói tự do/tả tranh/AI Speaking** (output cuối buổi) → 7) tóm tắt 3 dòng (đã nói bao lâu, 1 điều làm tốt, 1 việc mai nên làm; giọng tích cực). Mẫu buổi Nhanh 10' (2+4+4) · Chuẩn 30' · Sâu 60' · **Tự do (không giới hạn)**. **Nhịp mặc định để lập lịch (đặt trong config)**: ~60 phút/ngày, ~1 bài/4 ngày → 50 bài ≈ 6–7 tháng; app chỉ hiển thị "ước tính theo nhịp của bạn", không hứa ngày đạt.

---

## 10. UI/UX — LUẬT CỨNG

- **Sidebar trái ~232px**: logo; `Hôm nay`; **LUYỆN NÓI** (Hội thoại bài học, Câu phản xạ, Nói theo chủ đề, Tả tranh, Free Talk, Nhại & kể lại, Âm & phát âm, Phòng kỹ năng); **LỘ TRÌNH** (50 bài); **CỦA TÔI** (Tiến bộ, Sổ tay, Thông tin của tôi); đáy: Hướng dẫn, Cài đặt (+ trạng thái đồng bộ). **Mobile**: thanh đáy 4–5 mục (Hôm nay · Luyện nói · Bài học · Tiến bộ · Thêm). **Màn đang luyện ẩn điều hướng**, chỉ có nút thoát.
- **Thanh trên**: breadcrumb · chip **"Bài hiện tại: 12 · N5"** (đổi được) · chip chuỗi ngày (tùy chọn tắt) · sáng/tối · avatar. **Không thanh tab ngang trùng menu.** Segmented control (≤ 4) chỉ khi đổi **cách xem cùng một nội dung**.
- **Token**: nền kem ấm, primary xanh ngọc, điểm nhấn vàng ấm; sakura chỉ trang trí; sáng/tối bằng CSS variables, mặc định sáng, không nhấp nháy. **Không đỏ** ngoài vùng xóa. Câu tiếng Nhật 28–36px mobile / 36–48px desktop — **câu tiếng Nhật là nhân vật chính**; thông tin phụ mở dần (accordion).
- **Mỗi màn MỘT nút chính**; nút chỉ icon có `aria-label` + tooltip. **Trang nói desktop ≥ 1024px 2 cột** (trái: câu/nhiệm vụ/gợi ý · phải: mic + bản chép + hành động), **mọi thứ thiết yếu trong MỘT màn hình** (không phải cuộn để thấy ô chép chữ và nút lưu); thanh hành động dính đáy; mobile 1 cột, mic vùng ngón cái, không tràn ở 360px.
- **Mọi trạng thái đều thiết kế**: rỗng, skeleton, mất mạng, AI chậm, hết lượt AI, mic bị từ chối (hướng dẫn + "Luyện không dùng mic"), Whisper đang tải; lỗi luôn có nút về bài; `error.tsx`/`global-error.tsx` thân thiện.
- WCAG 2.2 AA, axe 0 serious, focus rõ, bàn phím toàn luồng, không dựa vào màu duy nhất; chuỗi VI dài gấp rưỡi không vỡ bố cục.
- **Ánh xạ khung màn hình (giữ từ wireframe EnVi, sửa lỗi cũ)**: _Câu phản xạ_ — thẻ giữa + mic tròn + 3 nút chấm **Chưa nhớ · Còn chậm · Bật ra**; **mặt trước = tiếng Nhật + hình + audio** (KHÔNG đặt tiếng Việt ở mặt trước như EnVi), hiện "đủ 1.000 câu" thật (không hiện số tạm gây hiểu nhầm); chip "Đã bật ra x/10 → Kiểm tra". _Âm & phát âm_ — 2 cột; chip "Cần sửa" **đổi sang vàng + icon + chữ**, tự đối chiếu rubric. _Free Talk_ — cột chat + cột phải "Cụm giữ nhịp" + "Buổi này" (Bạn nói/AI nói). _Shadowing_ — stepper 4 bước, player + tốc độ + A/B + danh sách câu bấm nghe, accordion YouTube. _Nói theo chủ đề_ — stepper "Câu 1/5", trái câu hỏi + "Gợi ý & câu mẫu" (thu gọn), phải mic + "Bạn đã nói" + nút chính **Nhận góp ý**; sau góp ý hiện **Câu trả lời mẫu**.
- **Màn mới**: **Lộ trình 50 bài** (5 chặng × 10 bài dạng đường đi, thẻ bài hiện can-do + chấm 5 bước + trạng thái) · **Lesson Player 5 bước** · **Sân khấu nhập vai** (trái tình huống + mục tiêu + gợi ý thang 3 nấc · phải bong bóng thoại + mic + bản chép; thanh "Tầng 1/2/3") · **Phiếu Can-do của bài** (6.5) · **Thông tin của tôi** · **Hồ sơ nói của tôi** · **Cài đặt** (đồng bộ, Mã kiểm tra dữ liệu, Xuất/Nhập, giọng TTS, furigana, bật AI, vùng xóa).
- **Microcopy** ấm, ngắn: "Sai cũng được, cứ nói theo ý bạn." · "Chưa nghe rõ? Nói lại một lần nữa nhé." · "Bạn vừa nói rõ hơn lần trước." Cấm "Sai!", "Thất bại", "còn nợ". Thuật ngữ nội bộ không lộ ra (Phụ lục G).

---

## 11. QUY TRÌNH SINH & KIỂM NỘI DUNG (theo LÔ 5 BÀI)

1. Sinh theo lô 5 bài (1–5, 6–10, …). **Không sinh cả 50 bài một lúc.** Lô kế chỉ bắt đầu khi chủ dự án duyệt lô trước.
2. Mỗi lô gồm: hướng dẫn giao tiếp 3 phần, can-do đầy đủ, D1–D4, nhập vai 3 tầng, 100 câu phản xạ, thẻ mẫu câu, đề Nói theo chủ đề + Câu trả lời mẫu, đoạn Shadowing, bộ Tả tranh, `bridgeOut/bridgeIn`.
3. **Validator (`validate-content`) mỗi lô phải xanh**: schema Zod · mẫu câu/từ vượt bài · khớp kanji↔kana↔tokens · trùng lặp · độ dài · phân bổ A/B/C (9/8/3) · `recycles` ≥ 30% · đồ thị phụ thuộc · mọi câu có audio/`variants` · không trùng câu giáo trình (danh sách chặn) · `review_status`.
4. **Gói duyệt người Nhật/giáo viên** (độ tự nhiên + mức lịch sự) → chủ dự án duyệt → `approved` → **khóa SHA-256 vùng đã duyệt** (`lock-sha`). Sau khóa không sửa; cần sửa thì `version` mới + ADR.
5. Mẫu câu/từ lấy nguồn có uy tín, ghi rõ "danh sách không chính thức" + độ tin cậy; không dùng trí nhớ.

---

## 12. BẢO MẬT, AI & HẠN MỨC

- `/api/conversation` (hội thoại + Groq STT) **chỉ chủ sở hữu**: phiên Supabase hợp lệ + user ID khớp biến server `NIHONGO_AI_USER_ID` (không `NEXT_PUBLIC`). Khách/tài khoản khác nhận 403 rõ ràng; app dùng Whisper trình duyệt + Tự đối chiếu.
- Giới hạn kích thước/thời lượng/MIME audio; giới hạn theo user + IP; **bộ đếm ngân sách/ngày bền ở Supabase** (RLS chặt, không dùng bộ nhớ tiến trình); router **Groq → Gemini → OpenRouter free** có timeout, cache, retry, circuit breaker, parse-or-repair. Tra hạn mức Vercel/Supabase/provider tại thời điểm làm, **ghi con số + link + ngày**.
- Chủ dự án không biết SQL: mọi bước thủ công (SQL, biến môi trường) có **hướng dẫn từng bước** trong repo. Không lộ secret; `.env.example` đủ tên biến, không giá trị.

---

## 13. CHIẾN LƯỢC KIỂM THỬ

```powershell
npm install
npm run dev
npm run lint
npx tsc --noEmit
npm test
npm run build
npx playwright test --workers=1
npm run validate:content
npm run test:backup
```

PowerShell không dùng `&&`. Chạy lint + tsc + test + build sau mỗi phase.

| Tầng                         | Bắt buộc có                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit (test trước)            | chấm độ trễ → grade; reducer replay tất định; FSRS mapping; parser link YouTube (bảng đầy đủ dạng link); chuẩn hóa/so khớp kana; validator nội dung; Zod; khóa SHA-256; backup/import idempotent; logic **Cổng bài** (đủ 2 bằng chứng mới "Đã nói được"); logic kiểm 10/50                                                                          |
| Chặn mạng                    | Playwright route-block `/api/conversation`: AI tắt ⇒ **0 request** qua một phiên đầy đủ                                                                                                                                                                                                                                                             |
| E2E                          | Lesson Player 5 bước; nhập vai 3 tầng; phản xạ 1 phiên; Skill Gym; đồng bộ (mock); Xuất/Nhập                                                                                                                                                                                                                                                        |
| A11y                         | axe 0 serious; bàn phím toàn luồng; zoom 200%                                                                                                                                                                                                                                                                                                       |
| Hình ảnh                     | Chụp màn chính × {390×844, 768×1024, 1366×768} × {sáng, tối}; **tự xem ảnh, sửa, chụp lại đến khi sạch**; kiểm thêm 360/1280/1440                                                                                                                                                                                                                   |
| Nội dung                     | `validate-content` xanh + gói duyệt người Nhật                                                                                                                                                                                                                                                                                                      |
| **Thiết bị thật (thủ công)** | Brave, Edge, iPhone/Safari: quyền mic; ghi/dừng/nghe lại; bản chép trong & sau Dừng; Whisper ja (tải model, tốc độ trên điện thoại); Groq có/không key; 429/timeout/JSON hỏng; echo, rút tai nghe, đổi mic, chuyển tab; giọng ja-JP có/không; đăng nhập Google trên URL Vercel thật; **2 thiết bị cùng State Hash**. Chưa thử = **"CHƯA xác nhận"** |

Báo cáo phải tách: **"đã kiểm bằng test trên laptop"** và **"CHƯA xác nhận trên thiết bị thật"**.

---

## 14. PHASE & CỔNG NGHIỆM THU (làm từng phase, DỪNG sau mỗi phase)

> Mỗi mục cổng ghi **Đạt / Chưa đạt / CHỜ chủ dự án kiểm** + bằng chứng (lệnh, ảnh, file).

**P0 — Khảo sát & nền.** Khởi tạo repo/khung; tạo `AGENTS.md`, `STATE.md`, `.env.example`, README cài đặt từng bước; **tra và ghi `SOURCES.md`** (JF/CEFR A2 can-do nói; JLPT cấu trúc/ngưỡng; thứ tự 50 bài và điểm ngữ pháp N5/N4 từ nguồn mở + giấy phép; hạn mức dịch vụ; giấy phép font/VOICEVOX/furigana/pitch/ảnh); **đối chiếu catalog mục 7, ghi sai khác vào ADR**; trang thử mic / ghi âm / Whisper ja / TTS ja-JP / SpeechRecognition ja-JP, **đo thời gian thật**. _Cổng_: trang thử chạy trên laptop; bảng nguồn đầy đủ; **CHỜ chủ dự án thử điện thoại** (giọng ja nào có, Whisper chậm bao nhiêu).

**P1 — Khung UI & design system + prototype `[MOCK]`.** Token sáng/tối, shadcn/ui, sidebar + bottom nav, layout 2 cột, MicButton, stepper, component trạng thái, `error.tsx`; prototype: Hôm nay, Phản xạ, Âm, Free Talk, Shadowing, Nói theo chủ đề, Lộ trình 50 bài, Sân khấu nhập vai. _Cổng_: ma trận ảnh 3 viewport × 2 theme sạch; axe 0 serious; không tràn ngang 360; không đỏ ngoài vùng xóa; **chủ dự án duyệt giao diện trên điện thoại**.

**P2 — Lõi dữ liệu, đồng bộ, sao lưu.** Dexie + migration; event/outbox/cursor; reducer replay; fsrs-grade; Supabase Auth + RLS + SQL (hướng dẫn từng bước); ConnectionGate; Cài đặt (đồng bộ, State Hash, Xuất/Nhập, gộp dữ liệu khách). _Cổng_: unit reducer/FSRS xanh; `test:backup` xanh (nhập 2 lần không nhân đôi); **CHỜ chủ dự án kiểm 2 thiết bị cùng State Hash**.

**P3 — Bài 0 (Âm) + `curriculum.json` 50 bài + Lô 1 (bài 1–5) + Lesson Player + Shadowing + Thông tin của tôi.** `curriculum.json` đủ 50 bài từ mục 7 (can-do, requires/recycles/unlocks, mức lịch sự, nguồn); Lô 1 đầy đủ theo mục 11, **bài 1 làm theo mẫu vàng 7.7**. _Cổng_: `validate-content` xanh Lô 1; học bài 1–5 **không cần AI**; parser YouTube đủ dạng; lỗi nhúng không crash; **Lô 1 được người Nhật/giáo viên duyệt và chủ dự án duyệt**.

**P4 — HỘI THOẠI THEO BÀI (Lesson Conversation Engine) — trọng tâm.** D1–D4, nhập vai 3 tầng, engine kịch bản cục bộ (so khớp, thang gợi ý, biến cố), cầu nối đầu bài, hạn ngạch tái sử dụng, ôn chặng/nhiệm vụ tổng hợp, **Cổng bài + Phiếu Can-do (6.5)** cho Lô 1. _Cổng_: hoàn thành tầng 3 một bài không gợi ý ở AI-off; validator `recycles ≥ 30%` + đồ thị phụ thuộc xanh; mic hỏng/nhận dạng sai vẫn đi tiếp (tự xác nhận); "Đã nói được" chỉ bật khi đủ 2 bằng chứng (có test); **CHỜ chủ dự án thử nói thật trên điện thoại**.

**P5 — Phản xạ + Phòng kỹ năng + Hôm nay.** 3 nhóm A/B/C, **học tự do + Phản xạ chớp + Rảnh tay**, FSRS, **kiểm 10/50 (8.2)**, Skill Gym 5 kỹ năng, hàng đợi Hôm nay. _Cổng_: **1 phiên 30 phút chạy trọn AI-off**; khóa SHA-256 vùng Lô 1; test thang chấm độ trễ; test kiểm 10/50 đủ ca ở 8.2.

**P6 — AI Speaking + Free Talk + bảo mật/ngân sách.** _Cổng_: **mỗi nhiệm vụ có Câu trả lời mẫu (vừa sức + tự nhiên nhất) ở cả Luyện thường và Luyện với AI, hiện đúng thời điểm**; **tắt AI = 0 request** (test chặn mạng); khách nhận 403 và rơi về Whisper + Tự đối chiếu; lỗi API không mất audio/bản chép; ô chép không bị ghi đè rỗng; JSON hỏng được parser chịu lỗi; ngân sách/ngày bền ở Supabase; **CHỜ chủ dự án kiểm Groq/Gemini thật + 429/timeout**.

**P7 — Tả tranh + Tiến bộ + Hồ sơ cổng + Phiếu người nghe + Kiểm tra nói N5/N4.** _Cổng_: Tả tranh đủ 4 mức mở theo bài, ảnh có giấy phép; 6 cổng hiển thị đúng bằng chứng (chỉ NGƯỜI xác nhận phần tự nhiên/dễ hiểu); phiếu xuất được; 2 bài kiểm tra nói chạy được trên dữ liệu có sẵn; **CHỜ chủ dự án tìm một người nghe thật**.

**P8 — Sinh các lô còn lại (Lô 2 … Lô 10), mỗi lô là một cổng.** Mỗi lô: sinh → validator xanh → gói duyệt bản xứ → chủ dự án duyệt → khóa SHA-256 → báo cáo → DỪNG. _Cổng cuối_: script báo **đủ 50 bài + 1.000 câu (R-0001…R-1000) + hội thoại D1–D4 + nhập vai 3 tầng + đề Nói theo chủ đề + Câu trả lời mẫu**; SHA-256 xanh; (tùy chọn) audio VOICEVOX nếu giấy phép/dung lượng cho phép.

**P9 — PWA + hoàn thiện mobile + hồi quy cuối.** PWA (manifest, cài màn hình chính, kiểm mic iOS/Android), tối ưu thao tác ngón cái; chạy lại toàn bộ test + ma trận thiết bị. _Cổng_: toàn bộ bộ test xanh; ma trận thiết bị thật có kết quả (hoặc "CHƯA xác nhận" ghi rõ); báo cáo cuối.

---

## 15. MẪU BÁO CÁO CUỐI PHASE (`/audit/PHASE_REPORT_P<n>.md`)

1. Đã làm gì + file nào đổi. 2. Từng mục cổng: **Đạt / Chưa đạt / CHỜ chủ dự án kiểm** + bằng chứng. 3. Lệnh test + kết quả thật (lint · tsc · test · build · playwright · validate:content · test:backup), tách **"đã kiểm bằng test trên laptop"** và **"CHƯA xác nhận trên thiết bị thật"**. 4. Việc chủ dự án làm tay (từng bước). 5. Hạn chế + rủi ro + điểm ghi vào `QUESTIONS.md`. 6. Câu kết: **"Dừng chờ duyệt để sang P<n+1>."**

## 16. ANTI-PATTERNS

Không chép giáo trình/ảnh/audio bản quyền · không dashboard phức tạp/ranking/social · **không thêm lại Ngữ pháp/Từ vựng/Reading/luyện thi** · không chấm điểm phát âm bằng AI/nhận dạng giọng · không gọi giọng tổng hợp là "người bản xứ" · không gọi độ khớp chữ là "điểm phát âm" · không tuyên bố "đạt N4/native" hay cấp chứng nhận · không hứa "chỉ luyện nói là đỗ JLPT" · không bắt buộc đăng nhập để học · không điểm số/màu đỏ khi đang nói · không sinh cả 50 bài một lúc · không khóa cứng bài · không thanh tab ngang trùng menu · không dịch Việt→Nhật bắt buộc · không đoán furigana lúc chạy · không để AI hoặc STT tự xác nhận "đạt"/"tự nhiên" · không tuyên bố hoàn thành thực tế khi chưa thử thiết bị thật · không bịa số liệu chuẩn/hạn mức/giấy phép · không dùng API trả phí.

## 17. VIỆC THỦ CÔNG CỦA CHỦ DỰ ÁN

Tạo project Supabase + Vercel; bật Google OAuth; đặt biến môi trường (`NIHONGO_AI_USER_ID` = UUID tài khoản Supabase của mình, khóa provider AI); Redeploy — theo hướng dẫn từng bước AI viết trong repo, **không dán key vào chat**. Chạy SQL theo hướng dẫn. Thử thiết bị thật (mục 13) và báo kết quả. Duyệt từng lô nội dung (kèm người Nhật/giáo viên). Tìm **một người nghe thật** cho cổng 5–6; (tùy chọn) HelloTalk/italki. Nhập **Thông tin của tôi** thật (tên, nghề, quê, công ty).

---

# PHỤ LỤC A — SCHEMA THAM KHẢO (Zod/TypeScript; AI hoàn thiện)

```ts
type Token = { base: string; reading?: string };

type Sentence = {
  // câu phản xạ
  id: `R-${string}`; // R-0001..R-1000
  lesson: number;
  group: "A" | "B" | "C"; // 9/8/3 mỗi bài
  ja: string;
  kana: string;
  tokens: Token[];
  vi_cue?: string; // ẩn từ bài >= 11
  situation_ja: string;
  imageRef?: string;
  frequencyTier: 1 | 2 | 3;
  function: string;
  nativeNote: string;
  native_checked: boolean;
  register: "teinei" | "futsu";
  patterns: string[];
  chunks: string[];
  chunk?: boolean;
  variants: string[];
  slots?: { pos: number; options: string[] }[];
  audio: { kind: "tts" | "voicevox"; url?: string };
  review_status: "draft" | "auto_checked" | "approved";
  version: number;
};

type Lesson = {
  id: number;
  unit: 1 | 2 | 3 | 4 | 5;
  title_vi: string;
  register: "teinei" | "futsu" | "mixed";
  canDo: {
    id: string;
    vi: string;
    function: string;
    evidence: ("roleplay" | "reflex" | "selfRecord" | "listener")[];
  }[];
  keySentences: string[];
  requires: string[];
  introduces: string[];
  recycles: string[];
  unlocks: number[];
  bridgeOut: string;
  bridgeIn: string;
  patternCards: {
    formula: string;
    examples: string[];
    vnErrors: { wrong: string; right: string; why_vi: string }[];
  }[];
};

type Dialogue = {
  id: string;
  lesson: number;
  kind: "D1" | "D2" | "D3" | "D4";
  register: "teinei" | "futsu";
  turns: {
    speaker: "you" | "partner";
    ja: string;
    kana: string;
    tokens: Token[];
    intent: string;
    audio?: string;
    gloss_vi?: string;
    myInfoSlot?: string;
  }[];
};

type RolePlayScript = {
  id: string;
  lesson: number;
  tier: 1 | 2 | 3;
  goal_ja: string;
  goal_vi: string;
  twist?: string;
  nodes: {
    id: string;
    partner: { ja: string; kana: string; tokens: Token[] };
    expects: { intent: string; patterns: string[]; variants: string[] }[];
    onMiss: string;
    hints: [string, string, string];
    next: string;
  }[];
  success: { requiredIntents: string[]; maxTurns: number; noHints: boolean };
  recycles: string[]; // >= 30% từ bài trước
};

type ModelAnswer = {
  taskId: string;
  lesson: number;
  fit: {
    ja: string;
    kana: string;
    tokens: Token[];
    register: "teinei" | "futsu";
    why_vi: string[];
  };
  natural: {
    ja: string;
    kana: string;
    tokens: Token[];
    register: "teinei" | "futsu";
    why_vi: string[];
    advancedTerms?: { term: string; note_vi: string }[];
  };
  source: "authored" | "ai";
  review_status: "draft" | "auto_checked" | "approved";
};

type MyInfo = {
  name?: string;
  country?: string;
  job?: string;
  company?: string;
  age?: number;
  hometown?: string;
  hobbies?: string[];
}; // dùng thay 〇〇

type LessonGate = {
  lessonId: number;
  canDo: {
    id: string;
    status: "none" | "close" | "done";
    measured: boolean;
    selfConfirmed: boolean;
    recordingId?: string;
  }[];
  roleplayTier3Done: boolean;
  reflexPassed: boolean;
  state: "learning" | "passed" | "solid";
};

type ReflexCheck = {
  kind: 10 | 50;
  ids: string[];
  startedAt: number;
  results: {
    id: string;
    latencyMs: number;
    selfConfirmed: boolean;
    ok: boolean;
  }[];
  passed: boolean;
  passThreshold: number;
};
```

---

# PHỤ LỤC B — RUBRIC 5 TIÊU CHÍ & PHIẾU NGƯỜI NGHE (mô tả mức, không điểm)

| Tiêu chí             | Chưa                              | Gần được                                 | Được                                    | Tự nhiên                        |
| -------------------- | --------------------------------- | ---------------------------------------- | --------------------------------------- | ------------------------------- |
| 発音 Phát âm/mora    | Nhiều chỗ khó hiểu; nuốt ー/っ    | Hiểu được nhưng cần cố; hay sai ー/っ/ん | Rõ, sai nhỏ không cản hiểu              | Nhịp mora đều, ngữ điệu đúng    |
| Ngữ pháp             | Sai trợ từ/chia thể làm đổi nghĩa | Sai thường xuyên nhưng hiểu              | Đúng điểm đã học, sai lẻ tẻ             | Đúng và linh hoạt               |
| Từ vựng/tự nhiên     | Dịch từng chữ, cứng               | Đúng nhưng "sách vở"                     | Hợp ngữ cảnh                            | Lược chủ ngữ, dùng cụm tự nhiên |
| Trôi chảy & あいづち | Khựng dài, không あいづち         | Khựng nhiều, ít giữ nhịp                 | Ít khựng, có あいづち, xin nói lại được | Tự nhiên, xoay xở khi quên từ   |
| Mức lịch sự          | Lẫn 丁寧/普通                     | Đúng đa số                               | Đúng tình huống                         | Đúng cả câu mở/đóng công sở     |

**Phiếu người nghe (xuất Markdown/in)**: 5 dòng rubric + 6 câu có/không: (1) Nghe lần đầu có hiểu ý chính? (2) Có phải hỏi lại? mấy lần? (3) Chỗ nào nghe lạ/không tự nhiên? (4) Mức lịch sự đúng chưa? (5) Lỗi mora/っ/ー/ん nào đáng chú ý? (6) Nếu là đồng nghiệp, bạn có thoải mái nói chuyện tiếp không? + nhận xét tự do, tên người nghe, ngày. **Chỉ người nghe nhập; app không tự điền.**

---

# PHỤ LỤC C — DANH SÁCH "PHẢI TRA TẠI THỜI ĐIỂM LÀM" (ghi `SOURCES.md`)

JF Standard/CEFR A2 can-do phần nói · cấu trúc, thời gian, ngưỡng JLPT N4 hiện hành (jlpt.jp) · **thứ tự giáo trình 50 bài và danh sách điểm ngữ pháp N5/N4** (ghi "không chính thức" + độ tin cậy) · nguồn tần suất hội thoại tiếng Nhật (+ giấy phép) · model Whisper hỗ trợ tiếng Nhật (kích thước, tốc độ, giấy phép) · hỗ trợ `SpeechRecognition` ja-JP và giọng `speechSynthesis` ja-JP trên Brave/Edge/Safari iOS · VOICEVOX (giấy phép/credit/dung lượng) · công cụ furigana (giấy phép/độ chính xác) · nguồn pitch accent (giấy phép; không rõ thì bỏ) · font Noto Sans JP (OFL) · nguồn ảnh CC0/PD · hạn mức Vercel Hobby, Supabase free, Groq/Gemini/OpenRouter free · API hiện hành của `ts-fsrs`, Next.js, shadcn/ui.

---

# PHỤ LỤC D — TIÊU CHÍ NGHIỆM THU THEO CHỨC NĂNG (AI tự đối chiếu trước khi báo cáo)

| Chức năng                | Đạt khi                                                                                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hội thoại theo bài (6.3) | Mỗi bài có 5–8 can-do + D1–D4 + nhập vai 3 tầng; validator: không forward-ref, `recycles` ≥ 30%, `introduces` tái dùng ≥ 2 lần; tầng 3 hoàn thành AI-off, không gợi ý; mic hỏng vẫn đi tiếp          |
| Cổng bài (6.5)           | "Đã nói được" chỉ khi đủ _đo được_ + _tự biết_; "Đã qua"/"Chắc" đúng định nghĩa; không có chỗ AI/STT tự xác nhận                                                                                     |
| Câu phản xạ (8.2)        | Đủ R-0001…R-1000, mỗi bài 9A+8B+3C; mọi câu có `frequencyTier`, `nativeNote`, `variants`, audio; học thứ tự tùy ý không khóa; kiểm 10/50 đúng spec; Phản xạ chớp + Rảnh tay chạy được; không điểm/đỏ |
| AI Speaking (8.1)        | Một lần gọi AI trả JSON hợp lệ kèm `model_answers`; AI tắt = 0 request; mỗi đề có mẫu viết sẵn 2 bản đã duyệt; mẫu hiện sau khi nói; không nhận xét phát âm                                          |
| Shadowing (8.3)          | 3 nấc + Retell; A–B; YouTube lỗi không crash; có đường audio thay thế                                                                                                                                |
| Âm (8.4)                 | Đọc to kana, mora, minimal pair; tự đối chiếu rubric; không chấm âm bằng AI                                                                                                                          |
| Tả tranh (8.5)           | Đủ 4 mức mở theo bài; ảnh có giấy phép; chip gợi ý khi im > 3s; AI tắt vẫn đủ                                                                                                                        |
| Skill Gym (8.6)          | 5 kỹ năng chạy AI-off; ghi `skill_gym_attempt`; xuất hiện trong Hôm nay khi yếu                                                                                                                      |
| Free Talk (8.7)          | Người học nói ≥ 65%; AI chậm > 8s → engine cục bộ giữ lịch sử; 403 rõ cho khách                                                                                                                      |
| Đồng bộ & sao lưu (5)    | `test:backup` xanh; State Hash 2 thiết bị bằng nhau; nhập 2 lần không nhân đôi                                                                                                                       |
| Giao diện (10)           | Ma trận ảnh sạch; axe 0 serious; không đỏ ngoài vùng xóa; thiết yếu không cần cuộn ở ≥ 1024px                                                                                                        |
| Chuẩn "khó tính" (2)     | Rubric 5 tiêu chí + phiếu xuất được; cổng 5–6 chỉ do NGƯỜI xác nhận                                                                                                                                  |

---

# PHỤ LỤC E — SỔ RỦI RO

| Rủi ro                                           | Cách giảm thiểu                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------- |
| STT tiếng Nhật nhận sai → chấm oan               | Không chấm bằng STT; tự xác nhận; ô chép sửa được                                     |
| Whisper trình duyệt chậm/nặng trên điện thoại    | Đo ở P0; model nhỏ nhất đủ dùng; rơi về `SpeechRecognition`/nhập tay; "CHƯA xác nhận" |
| Không có giọng ja-JP                             | Báo rõ, vẫn hiện chữ; cân nhắc VOICEVOX tạo sẵn (giấy phép/dung lượng)                |
| Nội dung AI sinh sai/không tự nhiên              | Lô 5 bài + validator + người Nhật duyệt + khóa SHA-256; LLM chấm LLM không thay người |
| Thứ tự 50 bài/giáo trình lệch nguồn              | Đối chiếu ở P0, ghi ADR; catalog chỉ là hạt giống                                     |
| Furigana/cách đọc sai                            | `tokens[]` sẵn, danh sách override, người duyệt                                       |
| Chép giáo trình vô tình                          | Viết gốc 100%, danh sách chặn, người duyệt                                            |
| Hết hạn mức AI/Vercel/Supabase free              | Ngân sách/ngày bền ở Supabase; router + circuit breaker; cốt lõi chạy AI-off          |
| Mất dữ liệu do lỗi đồng bộ                       | Event append-only, replay tất định, State Hash, xuất/nhập có SHA-256                  |
| Bỏ ngang vì quá tải/sợ nói                       | Buổi 10', "Ngày nhẹ", không nợ bài, microcopy ấm, tiếp tục đúng chỗ                   |
| Tin nhầm "đã đủ N4"                              | App không chứng nhận; cổng 5–6 cần người nghe; nhắc JLPT không thi nói                |
| AI vibe-coding trôi ngữ cảnh                     | `AGENTS.md` + `STATE.md` đầu/cuối phiên; từng phase; báo cáo chuẩn                    |
| Phạm vi phình to (đòi thêm lại ngữ pháp/từ vựng) | Ghi `QUESTIONS.md`/backlog; mục 3 và 16 cấm                                           |

---

# PHỤ LỤC F — PROMPT KHỞI ĐỘNG MỖI PHASE & KHUNG `AGENTS.md`

**F.1 Prompt chủ dự án dán cho AI mỗi phase** (thay `<n>`):

```
Đọc /docs/MASTER_PROMPT.md (Nihongo-Speaking-Master-Prompt-FINAL.md), AGENTS.md và /docs/STATE.md.
Chỉ làm PHASE P<n> theo mục 14. Làm theo mục 0 (lát cắt dọc, kế hoạch ngắn, test trước cho logic thuần).
Không tra bằng trí nhớ: mọi số liệu/giấy phép/thứ tự bài phải tra nguồn chính thức và ghi docs/SOURCES.md.
Mơ hồ thì chọn phương án an toàn, ghi audit/QUESTIONS.md, làm tiếp. Không hỏi/ghi API key.
Xong thì tự rà theo Phụ lục D, chạy đủ test, viết audit/PHASE_REPORT_P<n>.md theo mục 15,
cập nhật docs/STATE.md, rồi DỪNG chờ duyệt. Không commit/push/deploy nếu tôi chưa yêu cầu.
```

**F.2 `AGENTS.md`**: mục tiêu 3 dòng · ràng buộc bất biến (rút gọn mục 3 + 16) · lệnh chạy/test (mục 13) · sơ đồ thư mục · quy ước (tên file, Zod, event) · "phase hiện tại" · "đừng làm" · liên kết MASTER_PROMPT, SOURCES, DECISIONS, STATE.
**F.3 `docs/STATE.md`**: phase, ngày, đã xong, đang dở, quyết định mới, câu hỏi mở, việc thủ công đang chờ chủ dự án.

---

# PHỤ LỤC G — THUẬT NGỮ & NHÃN GIAO DIỆN (nội bộ → người học thấy)

| Nội bộ                      | Người học thấy                                 |
| --------------------------- | ---------------------------------------------- |
| lifeline / phao             | "Gợi ý"                                        |
| onset / latency             | "Bắt đầu nói sau…" (Chi tiết nâng cao)         |
| gate / cổng bằng chứng      | "Hồ sơ nói của tôi"                            |
| Lesson Gate / can-do status | "Phiếu Can-do" (Chưa · Gần được · Đã nói được) |
| reflex                      | "Câu phản xạ"                                  |
| known (chưa kiểm) / checked | "Đã bật ra" / "Đã kiểm"                        |
| model answer                | "Câu trả lời mẫu" (Vừa sức · Tự nhiên nhất)    |
| roleplay tier 1/2/3         | "Có kịch bản · Gợi ý từ khóa · Tự do"          |
| skill gym                   | "Phòng kỹ năng"                                |
| State Hash                  | "Mã kiểm tra dữ liệu" (Cài đặt)                |
| bridge                      | "Ôn nối tiếp"                                  |
