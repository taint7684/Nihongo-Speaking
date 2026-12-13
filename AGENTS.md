# AGENTS.md — Nihongo Speaking

## Mục tiêu (3 dòng)
Ứng dụng web học nói tiếng Nhật cho một người Việt xuất phát từ 0, mục tiêu nói N4 thật tốt và đỗ JLPT N4 (cần thêm nghe/từ vựng/ngữ pháp/đọc). Output > input: mỗi buổi người học nói ≥ 60% thời lượng. 100% miễn phí, AI mặc định tắt, không điểm số/màu đỏ gây áp lực.

## Ràng buộc bất biến (từ mục 3 + 15)
- 100% miễn phí: Vercel Hobby, Supabase free, Google OAuth qua Supabase, AI free-tier, speechSynthesis ja-JP, Whisper trong trình duyệt, thư viện mã nguồn mở. Không thêm dịch vụ/gói trả phí. PWA cài lên màn hình chính.
- Học chế độ khách, đồng bộ qua Google khi đăng nhập. ConnectionGate cần mạng cho lượt học đầy đủ.
- AI mặc định TẮT; AI tắt = 0 request AI (có test chặn mạng). Endpoint AI/STT chỉ chủ sở hữu.
- Không đỏ, không điểm số gây áp lực khi đang nói hoặc trong phản hồi lỗi. Bản gốc nền vàng/gạch chân, bản sửa nền xanh nhạt, kèm icon + chữ. Nút xóa dữ liệu là ngoại lệ màu.
- Không có VI→JA bắt buộc trong khu luyện nói. Tiếng Việt chỉ sau nút gợi ý/phao và ghi event `lifeline_used`. Thẻ phản xạ bài 1–10 hiện gợi ý Việt cỡ nhỏ; từ bài 11 phải bấm mới thấy.
- 1.000 câu phản xạ cố định ordinal R-0001…R-1000, khóa SHA-256 từng vùng đã duyệt.
- Event append-only; migration Dexie/Supabase cộng thêm và idempotent.
- Không chép nội dung giáo trình; mọi câu, hội thoại, bài đọc, ví dụ viết gốc 100%.
- Nút ≥ 44px, MicButton ≥ 72px, không tràn ngang 360/390/768/1024, kiểm 1280/1366/1440, zoom 200%. Phím tắt: Space (mic), R (nghe lại), Esc (hủy).
- Không tính năng xã hội/xếp hạng/dashboard phức tạp.

## Lệnh chạy/test
```
npm install
npm.cmd run dev -- --host 127.0.0.1 --port 3000 --strictPort  # /mic-test
npm run lint           # ESLint
npx tsc --noEmit       # TypeScript strict
npm test               # Vitest
npm run build          # Vite build
npm.cmd run audit:p1   # 54 ảnh và axe sau khi build
npx playwright test --workers=1
npm run validate:content
npm run test:backup    # v2 và v3 trên fake-indexeddb
npm.cmd run test:rls   # PostgreSQL cục bộ, auth giả lập
```

## Sơ đồ thư mục mục tiêu (repo hiện chạy src/App.jsx, src/components/WhisperTest.jsx và src/lib/whisper-worker.js)
```
/config        levels.json curriculum.json rubric.json features.json
/content       lessons/<nn>/{dialogues,roleplays,reflex,vocab,grammar,reading,pictures}.json
/prompts       ai-speaking.v1.md free-talk.v1.md roleplay-partner.v1.md
/src/lib       audio-core stt tts fsrs-grade matching events sync backup validators
/src/app       routes (theo mục 9)
/scripts       validate-content lock-sha backup-roundtrip stats
/docs  /audit  /tests
```

## Quy ước
- Tên file: kebab-case; component PascalCase; event type snake_case.
- Dữ liệu gắn `[MOCK]` nếu giả. Không hỏi/ghi API key, token, secret vào chat/Git/log/tài liệu; chỉ `.env.example` không có giá trị thật.
- Zod schema cho nội dung; event append-only với UUID, profileId, deviceId, ts, type, payload có `v`.
- Reducer thuần, tất định. Test viết trước cho logic thuần (chấm độ trễ, FSRS, parser, validator, reducer).

## Phase hiện tại
13/12/2026 · Đã rà P0–P11. Đọc docs/STATE.md, audit/REVIEW-P0-P11.md và docs/VERCEL.md. Chưa push hay deploy. Lô 1 có mã nhưng thiếu biên bản. Bộ 06–49 lặp lại dữ liệu, 50 thiếu. Không chạy lại trình sinh cả kho. scripts/course-data.js chỉ đọc và kiểm dữ liệu cho Vite. Chưa mở Lô 2.

Lịch sử P2

P2 — Đã triển khai lõi cục bộ, /settings, SQL và kiểm thử. Chờ bật Google, áp dụng SQL và thử cùng State Hash hai thiết bị. P0/P1 vẫn còn phần kiểm thủ công. Đọc docs/STATE.md trước và cập nhật cả hai cuối phiên.

P2 dùng src/lib/{events,store,sync,backup}.js, config/fsrs.json, src/app/account.jsx và docs/P2-SETUP.md. Không đẩy mock thành tiến độ thật. Không áp dụng migration lên dự án thật nếu chưa được yêu cầu.

## Không làm
- Không commit/push/deploy trừ khi chủ dự án yêu cầu rõ.
- Không sinh cả 50 bài một lúc; không khóa cứng bài; không thanh tab ngang trùng menu.
- Không tự proclaim "hoàn thành thực tế" mic/Whisper/iPhone/Safari/Brave/Edge/đồng bộ 2 thiết bị khi chưa thử thiết bị thật.
- Xem thêm: docs/STATE.md, docs/SOURCES.md, docs/DECISIONS.md, audit/QUESTIONS.md, Nihongo-Speaking-Master-Prompt-FINAL.md.
