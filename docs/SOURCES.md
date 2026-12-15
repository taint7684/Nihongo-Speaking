# Nguồn và quyền sử dụng P0

Tra ngày 12/12/2026 theo lịch phiên làm việc, áp dụng cho từng dòng. Cao = tổ chức ban hành hoặc tác giả công bố. Vừa = tài liệu kỹ thuật tổng hợp hoặc phân cấp cộng đồng. Chỉ dùng để đối chiếu. Viết mới toàn bộ nghĩa Việt, tình huống và ví dụ. Chưa nhập dữ liệu từ những nguồn này trong P0.

## Năng lực và học liệu

| Mục | Nguồn | Kết luận và giới hạn | Tin cậy |
|---|---|---|---|
| JF A2 | [Japan Foundation – Irodori](https://www.irodori.jpf.go.jp/en/about.html) | Elementary 1 và 2 hướng tới A2. Luyện hội thoại ngắn trong tình huống quen thuộc. Ví dụ kiểm tra tự soạn là hỏi giá, xác nhận số lượng rồi cảm ơn. Không sao chép giáo trình. | Cao |
| CEFR A2 | [Hội đồng châu Âu](https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale) | Trao đổi trực tiếp thông tin đơn giản trong sinh hoạt, mô tả ngắn hoàn cảnh và nhu cầu. Kiểm tra nói riêng với người nghe. | Cao |
| JLPT N4 | [Cấu trúc](https://www.jlpt.jp/e/guideline/testsections.html) · [thời lượng](https://www.jlpt.jp/sp/e/topics/202009091599642827.html) · [điểm](https://www.jlpt.jp/sp/e/guideline/results.html) | Từ vựng 25 phút, ngữ pháp và đọc 55, nghe 35. Không thi nói hay viết. Hai nhóm điểm quy đổi. Phải đồng thời đạt tổng ≥90/180, ngôn ngữ và đọc ≥38/120, nghe ≥19/60. Không suy ra số câu đúng hay khả năng nói. | Cao |
| Ngữ pháp và từ vựng N5/N4 | [OpenJLPT](https://github.com/wjdartmouth/JLPT) | Danh sách mở, không chính thức. Dữ liệu CC BY-SA 4.0. Chỉ tham khảo phạm vi, kiểm tra xuất xứ từng trường và phiên bản trước khi nhập. Phân cấp có thể lệch. | Vừa |
| Nghĩa | [EDRDG](https://www.edrdg.org/edrdg/licence.html) | JMdict CC BY-SA 4.0. Nếu tái sử dụng phải ghi công, liên kết giấy phép, nêu thay đổi và chia sẻ bản phái sinh theo điều kiện tương thích. | Cao |

## Âm thanh, chữ và hình

| Mục | Nguồn | Kết luận và giới hạn | Tin cậy |
|---|---|---|---|
| Whisper | [OpenAI](https://github.com/openai/whisper) · [Xenova ONNX](https://huggingface.co/Xenova/whisper-tiny/tree/main/onnx) · [encoder](https://huggingface.co/Xenova/whisper-tiny/blob/main/onnx/encoder_model_quantized.onnx) | Tiny đa ngôn ngữ 39 triệu tham số, MIT cho mã và trọng số gốc. Chọn bản lượng tử hóa, ép Japanese, transcribe. [API đúng bản đã ghim](https://huggingface.co/api/models/Xenova/whisper-tiny/tree/5332fcc35e32a33b86612b9a57a89be7906102b1/onnx) ghi encoder_model_quantized 10.124.910 byte và decoder_model_merged_quantized 30.727.765 byte, tổng 40.852.675 byte. Không lấy số tham số làm MB. Tổng tải còn có tokenizer và WASM, tùy bộ nhớ đệm. Kết quả đo xem báo cáo P0. | Cao cho bản gốc |
| Nhận dạng | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) | Hỗ trợ hạn chế, có thể chuyển giọng ra máy chủ. Thử riêng sau đồng ý. Có API chưa chứng minh nhận được ja-JP. | Vừa |
| Giọng đọc | [MDN getVoices](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices) | Đọc danh sách lúc mở và khi voiceschanged. Brave, Edge, Safari iOS đều CHƯA xác nhận giọng Nhật và nhận dạng thực tế. Không đóng gói lại giọng hệ thống. | Vừa |
| VOICEVOX | [Điều khoản](https://voicevox.hiroshiba.jp/term/) · [quy định hai giọng](https://www.zunko.jp/con_ongen_kiyaku.html) | Ghi rõ giọng tổng hợp và credit VOICEVOX:四国めたん, VOICEVOX:ずんだもん khi dùng. Không suy rộng quyền dùng hình nhân vật. public/audio hiện có 916 tệp, 12.357.360 byte đo tại repo, chưa kiểm quyền từng tệp. Trang thử không phân phối thêm audio. | Cao |
| Furigana | [kuroshiro](https://github.com/hexenq/kuroshiro) · [kuromoji.js](https://github.com/takuyaa/kuromoji.js/blob/master/LICENSE-2.0.txt) | MIT và Apache-2.0 tương ứng. Giữ thông báo giấy phép, kiểm riêng từ điển trước đóng gói. Độ chính xác CHƯA xác minh. Sinh trước, duyệt tay cách đọc đa nghĩa như 今日, 一人, lưu token. | Cao cho mã |
| Cao độ | [OJAD](https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/pages/home) | CHƯA xác minh quyền tái phân phối dữ liệu và âm thanh. Loại khỏi gói. | Thấp về quyền |
| Font | [Noto Sans JP](https://github.com/google/fonts/blob/main/ofl/notosansjp/OFL.txt) | SIL OFL 1.1. Giữ bản quyền và OFL khi đóng gói, kiểm tên dành riêng nếu sửa. P0 dùng font sẵn trên máy. | Cao |
| Ảnh | [Smithsonian](https://www.si.edu/openaccess/faq) | Chỉ chọn tài sản ghi CC0, lưu URL từng ảnh và tác giả nếu có, kiểm tra quyền riêng tư. Chưa kiểm kho ảnh cũ. | Cao |
| Bộ gõ | [WanaKana](https://github.com/WaniKani/WanaKana) | MIT, giữ thông báo bản quyền nếu tích hợp. | Cao |

## Hạn mức miễn phí và thư viện

Các hạn mức có thể đổi. Kiểm tra lại tài khoản trước khi bật. P0 không cần tài khoản, API key hay thanh toán.

| Mục | Tài liệu | Giá trị dùng để lập kế hoạch | Tin cậy |
|---|---|---|---|
| Vercel Hobby | [Limits](https://vercel.com/docs/limits) | Tệp nguồn tải qua CLI tối đa 100 MB cho một lần triển khai. Không đồng nhất với tổng băng thông. Không đưa trọng số vào repo. | Cao |
| Supabase Free | [Pricing](https://supabase.com/pricing) | DB 500 MB mỗi dự án, 50.000 người dùng hoạt động/tháng, 5 GB egress và 5 GB cached egress. Không đồng bộ audio P0. | Cao |
| Groq Free | [Rate limits](https://console.groq.com/docs/rate-limits) | whisper-large-v3-turbo 20 yêu cầu/phút, 2.000/ngày, 7.200 giây audio/giờ, 28.800/ngày. Chỉ xem xét qua máy chủ kiểm tra chủ sở hữu. | Cao |
| Gemini | [Google](https://ai.google.dev/gemini-api/docs/rate-limits) | RPM, TPM, RPD tùy model và dự án, xem AI Studio. Số thực của tài khoản CHƯA xác minh. Không áp quota Google Search cho hội thoại. Ngân sách P0 bằng 0. | Cao về cách tra |
| OpenRouter | [Limits](https://openrouter.ai/docs/api-reference/limits) | Model :free, tài khoản không nạp tiền tối đa 20 yêu cầu/phút và 50/ngày. | Cao |
| ts-fsrs | [Mã và tài liệu](https://github.com/open-spaced-repetition/ts-fsrs) | Repo khai báo ^5.4.2. Tạo thẻ bằng createEmptyCard, lập lịch bằng fsrs().repeat. Không thay thuật toán ở P0. | Vừa |
| Next.js | [App Router](https://nextjs.org/docs/app/getting-started/installation) | Tài liệu hiển thị 16.5.1, create-next-app với TypeScript, App Router, Tailwind. Xem ADR-001. | Cao |
| shadcn/ui | [CLI](https://ui.shadcn.com/docs/cli) · [Vite](https://ui.shadcn.com/docs/installation/vite) | CLI init và add theo cấu hình dự án. Repo đang dùng Tailwind ^3.4.19. Không chạy trình khởi tạo đè mã hiện có. | Cao |

## Bổ sung P1 · 12/12/2026

| Mục | Nguồn và quyền dùng | Tin cậy |
|---|---|---|
| UI | [Figma Make do chủ dự án cung cấp](https://www.figma.com/make/SoVukveqALC8rmN94vMLy6/) màn Hôm nay và ảnh EnVi trong yêu cầu. Vẽ lại minh họa bằng SVG riêng trong public/fuji.svg. | Trực tiếp |
| Chữ Việt | [Be Vietnam Pro](../public/licenses/be-vietnam-pro.txt) từ @fontsource/be-vietnam-pro 5.3.1, SIL OFL 1.1, kèm giấy phép trong bản dựng. | Cao |
| Chữ Nhật | [Noto Sans JP](../public/licenses/noto-sans-jp.txt) từ @fontsource-variable/noto-sans-jp 5.3.2, SIL OFL 1.1. Tự lưu hai font ở P1, thay quyết định dùng font hệ thống của P0. | Cao |

## Bổ sung P2 · 12/12/2026

| Nguồn | Cách áp dụng | Tin cậy |
|---|---|---|
| [Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [OAuth](https://supabase.com/docs/reference/javascript/auth-signinwithoauth) · [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow) · [chuyển hướng](https://supabase.com/docs/guides/auth/redirect-urls) | Đăng nhập trình duyệt và trả về /settings, hoàn thành trên cùng trình duyệt | Cao |
| [Changelog](https://supabase.com/changelog.md) · [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Data API](https://supabase.com/docs/guides/api/securing-your-api) | Grant rõ cho authenticated, giới hạn theo auth.uid(), chỉ đọc và thêm | Cao |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | Đã thử trực tiếp createEmptyCard, Rating và scheduler.next trên bản khóa trong repo. Ngưỡng thời gian là quy tắc nội bộ mục 5 | Cao với API được kiểm thử |

## Đối chiếu 13/12/2026
- [Supabase OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google), [khóa API](https://supabase.com/docs/guides/api/api-keys) và [Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables) là tài liệu chính thức cho mục 16.
- [Groq](https://console.groq.com/docs/rate-limits), [Gemini](https://ai.google.dev/gemini-api/docs/rate-limits), [OpenRouter](https://openrouter.ai/docs/api/reference/limits). Hạn mức thực tế của tài khoản, Vercel và Supabase Free CHƯA xác minh. SQL dự án tự giới hạn 6/phút và 50/ngày UTC theo người và IP.
- [JLPT](https://www.jlpt.jp/e/samples/forlearners.html) chuyển sang trang bảo trì khi tra. Chưa kiểm nội dung đề. Danh sách ngữ pháp trong dự án chưa được xác nhận là chuẩn chính thức.
- Nguồn, tác giả và quyền phát hành các tệp public/scenes/*.jpg CHƯA xác minh. Không dựa vào nhãn SVG để kết luận giấy phép.

## Bổ sung P9–P11 · 13/12/2026
- [JLPT 2026](https://www.jlpt.jp/reference/pdf/guide_2026.pdf#page=2) và [quy tắc điểm](https://www.jlpt.jp/sp/e/guideline/results.html), nguồn chính thức. N4 tổng 90/180, N5 tổng 80/180. Mỗi cấp cần ngôn ngữ và đọc 38/120, nghe 19/60. Không quy đổi câu đúng.
- src/app/scene.jsx là 5 minh họa SVG tự viết trong dự án, không lấy ảnh bên thứ ba. public/icon-192.png và icon-512.png kết xuất từ public/icon.svg của dự án. JPG ngoài luồng chính chưa xác minh quyền.
- [Vercel Git](https://vercel.com/docs/git), [Vite](https://vercel.com/docs/frameworks/frontend/vite), [biến môi trường](https://vercel.com/docs/environment-variables/managing-environment-variables) dùng cho docs/VERCEL.md.

## Đối chiếu FINAL v3 · 14/12/2026

Ngày trên áp dụng cho từng dòng. Cao là công bố gốc, vừa là phân loại cộng đồng hoặc chỉ mục trong khi bảo trì. Bảng này được ưu tiên so với ghi chú cũ.

| Mục | Kết luận và nguồn | Tin cậy |
|---|---|---|
| Năng lực | [JF](https://www.irodori.jpf.go.jp/en/about.html) và [CEFR](https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale) mô tả A2 qua trao đổi ngắn về sinh hoạt quen thuộc. Ngưỡng thời gian riêng của app không cấp chứng nhận. | Cao |
| Thứ tự | [Starter](https://www.irodori.jpf.go.jp/en/starter/pdf.html), [3A](https://www.3anet.co.jp/pdf/2026catalogue.pdf#page=12), [N5](https://jlptsensei.com/jlpt-n5-grammar-list/), [N4](https://jlptsensei.com/jlpt-n4-grammar-list/), [たら](https://jlptsensei.com/jlpt-n4-particles-list/), [ながら](https://jlptsensei.com/learn-japanese-grammar/ながら-nagara-meaning/). Chỉ tham khảo, chưa xác minh quyền phân phối lại. Xem ADR-008. | Cao về mục lục, vừa về cấp |
| JLPT N4 | [Thời lượng](https://pop.jlpt.jp/e/guideline/testsections.html) 25, 55 và 35 phút. [Điểm](https://www.jlpt.jp/e/guideline/results.html) tổng 90, ngôn ngữ và đọc 38, nghe 19. Dùng chỉ mục chính thức vì cả bản web và di động chuyển đến trang bảo trì. | Vừa |
| Tần suất | [NINJAL CEJC](https://www2.ninjal.ac.jp/conversation/cejc-monitor/data/0_CEJC%E8%AA%9E%E5%BD%99%E8%A1%A8%E3%81%A8%E8%AA%9E%E6%95%B0%E8%A1%A8%E3%81%AE%E8%A7%A3%E8%AA%AC_ver202201.pdf#page=6) cho phép tra cứu bảng từ phục vụ giáo dục và nghiên cứu. Chưa xác minh quyền phân phối lại hoặc xếp hạng tần suất câu. | Cao về phạm vi tra |
| MP3 | [VOICEVOX](https://voicevox.hiroshiba.jp/term/) và [điều khoản giọng](https://zunko.jp/con_ongen_kiyaku.html). Ghi VOICEVOX:四国めたん khi phát và tại Cài đặt. Get-ChildItem public/audio/speaking -File kết hợp Measure-Object Length -Sum đo 74 tệp, 755.136 byte. | Cao |
| Whisper | [Encoder](https://huggingface.co/Xenova/whisper-tiny/blob/main/onnx/encoder_model_quantized.onnx) 10,1 MB và [decoder merged quantized](https://huggingface.co/Xenova/whisper-tiny/tree/main/onnx) 30,7 MB trên main. Tổng tải revision ghim, tốc độ và RAM điện thoại CHƯA xác minh lại. | Cao cho main |
| Web Speech | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices) giọng phụ thuộc máy. Brave, Edge và Safari iOS với ja-JP CHƯA xác nhận trên thiết bị thật. | Cao về API |
| Tài nguyên | [Noto Sans JP](https://github.com/google/fonts/blob/main/ofl/notosansjp/OFL.txt) OFL, [kuroshiro](https://github.com/hexenq/kuroshiro) MIT, tên riêng cần duyệt. [OJAD](https://gavo.t.u-tokyo.ac.jp/ojad/) chưa rõ quyền phân phối, không nhập. Ảnh nội bộ src/app/scene.jsx, [Smithsonian](https://www.si.edu/openaccess) chưa truy cập được. | Cao về font và mã |
| Lưu trữ | [Vercel](https://vercel.com/docs/limits) Hobby nêu 100 MB tải tệp tĩnh. [Supabase](https://supabase.com/pricing) Free nêu 500 MB DB, 5 GB egress và 5 GB cached egress. | Cao |
| AI | [Groq](https://console.groq.com/docs/rate-limits) Whisper large v3 turbo Free 20 lượt/phút, 2.000/ngày, audio 7.200 giây/giờ và 28.800 giây/ngày. [Gemini](https://ai.google.dev/gemini-api/docs/rate-limits) theo dự án, CHƯA xác minh mức thực. [OpenRouter](https://openrouter.ai/collections/free-models/) miễn phí 20/phút, 50/ngày khi chưa mua tín dụng. | Cao về công bố |
| Công cụ | [shadcn Vite](https://ui.shadcn.com/docs/installation/vite), [Next App Router](https://nextjs.org/docs/app), [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs). Giữ Vite, kiểm hợp đồng hiện có qua tsc và test. | Vừa |

Ngày 14/12/2026 · tin cậy cao cho mục lục ấn bản 2 của 3A [phần I](https://www.3anet.co.jp/np/books/2352/) và [phần II](https://www.3anet.co.jp/np/books/2452/). Đối chiếu thêm [tổng hợp giáo viên](https://japanese-bank.com/nihongo-how-to-teach/nihongo-bunpou-japanese-grammar/) với độ tin cậy vừa. Không tái bản nội dung.
14/12/2026 · 25 cảnh SVG tự vẽ trong src/app/scene.jsx, picture-sets.js, picture-board.jsx. Nguồn nội bộ, không dùng ảnh bên thứ ba. Xác minh qua mã và audit/v3/scenes.png.
