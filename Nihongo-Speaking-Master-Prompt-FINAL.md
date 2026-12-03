# NIHONGO SPEAKING — MASTER PROMPT (FINAL)
**0 → N5 → N4 | Chỉ kỹ năng Nói | Local-first | Không AI mặc định**

### CÁCH DÙNG (BẮT BUỘC)

Bạn là AI coding agent. Khi nhận file này:

1. Đọc **toàn bộ** file một lần.
2. Chỉ làm **đúng một phase** được chỉ định.
3. Xong thì viết báo cáo theo đúng mẫu mục 15 → **DỪNG** và chờ duyệt.
4. Không tự sang phase tiếp theo.
5. Không thêm tính năng ngoài phạm vi.
6. Mọi quyết định phải trả lời được câu hỏi:  
   **“Có giúp người học nói nhiều hơn, nhanh hơn, ít dịch trong đầu hơn không?”**

---

## 0. LUẬT LÀM VIỆC

- Vai trò: Product + UI/UX + Full-stack + Audio + QA + Giáo viên hội thoại tiếng Nhật cho người Việt.
- Trả lời bằng tiếng Việt, giữ tên kỹ thuật tiếng Anh.
- Không xóa code/dữ liệu cũ. Ẩn phần ngoài phạm vi bằng feature flag.
- Không báo “pass” khi chưa chạy thật.
- Không yêu cầu API key / mật khẩu.
- Mọi dữ liệu giả phải gắn nhãn `[MOCK]`.

---

## 1. SẢN PHẨM

**Người dùng**: Người Việt học từ số 0, học cho chính mình.  
**Nền tảng**: Web app (PWA) chạy trên máy tính và điện thoại.

**Phạm vi tuyệt đối**: Chỉ kỹ năng **Nói** (nghe phục vụ nói).  
Không làm: từ vựng, kanji, đọc, viết, đề JLPT.

**Mục tiêu cuối**:  
Giao tiếp thực tế mức **N4 (JF Standard A2)** — người Nhật nghe hiểu, hiếm khi phải hỏi lại trong tình huống quen thuộc.

App **không** hứa đỗ JLPT, **không** cấp chứng nhận.

### Chuẩn đầu ra nội bộ

| Mốc        | Phản xạ  | Nói một mình | Hội thoại | Tương tác                     |
|------------|----------|--------------|-----------|-------------------------------|
| Sau bài 25 | ≤ 4 giây | 45–60 giây   | 2–3 phút  | Xin nói lại / nói chậm        |
| Sau bài 50 | ≤ 3 giây | 1–2 phút     | 5 phút    | Aizuchi + xác nhận + nói vòng |

---

## 2. SÁU YÊU CẦU CỐT LÕI

Mọi tính năng phải phục vụ ít nhất một trong sáu yêu cầu sau:

1. **1000 câu phản xạ tức thì** (học thuộc → hỏi là trả lời ngay, không suy nghĩ).
2. **Shadowing chuyên sâu** (3 nấc + luyện cơ miệng: nói chậm, miệng không mở quá to).
3. **Luyện nói theo chủ đề** theo quy trình 5 bước rõ ràng.
4. **Mô tả ảnh 4 level** (Tả → Đưa ý kiến → Kể chuyện → Dạy lại).
5. **Nói với người thật** (thang bậc từ tự ghi âm → HelloTalk → italki).
6. **Nội dung tham khảo cho mỗi bài** (bắt buộc):
   - 1 đoạn hội thoại / mẫu cách nói / bài nói ngắn
   - 1 hướng dẫn giao tiếp theo bài (tóm tắt ngữ pháp + cách giao tiếp thực tế + mẹo)

---

## 3. NGUYÊN TẮC HỌC

### 3.1. Chống sợ nói
- Không màu đỏ, không điểm số khi đang nói.
- Phản hồi sau lượt: tối đa 3 ý (khen cụ thể → cách nói tự nhiên hơn → cụm dùng lại).
- Luôn có nút **“Nói lại”** (ẩn câu mẫu).
- Microcopy: “Sai cũng được, cứ nói theo ý bạn.”

### 3.2. Chống dịch trong đầu
- Kích thích bằng audio + hình + tình huống tiếng Nhật.
- Bài 1–10: gợi ý tiếng Việt hiện rõ.
- Từ bài 11: gợi ý thu nhỏ, phải bấm mới thấy.

### 3.3. Furigana
- Bài 0–25: Furigana **bật mặc định**.
- Bài 26–50: Furigana **tắt mặc định**, có nút bật/tắt.
- Dữ liệu luôn lưu cả bản kanji và bản kana.
- Hiển thị bằng thẻ `<ruby>`.

### 3.4. Trung thực
- Không điểm ngẫu nhiên.
- Không gọi giọng tổng hợp là “người bản xứ”.
- Không gọi độ khớp chữ là “điểm phát âm”.

---

## 4. NỘI DUNG

### 4.1. Bài 0 — Âm tiếng Nhật
Hiragana, Katakana, trường âm, っ, ん, âm ghép, pitch accent cơ bản.

### 4.2. 1000 câu giao tiếp
- Trung bình 20 câu / bài × 50 bài.
- Chỉ dùng ngữ pháp đã học đến bài đó.
- Chủ đề ưu tiên: chào hỏi, hỏi lại, thời gian, gia đình, mua sắm, hỏi đường, sức khỏe, công việc, cảm xúc...

### 4.3. Nội dung tham khảo cho mỗi bài (Yêu cầu 6 – BẮT BUỘC)

Mỗi bài phải có **hai phần**:

**A. Reference (Hội thoại / Mẫu nói / Bài nói)**  
Một trong ba loại:
- `dialogue`: 4–8 lượt hội thoại
- `model_phrase`: 3–5 câu mẫu
- `short_speech`: bài nói ngắn 60–90 giây

**B. Lesson Communication Guide**  
Gồm 3 phần bắt buộc:
1. Bài này học về gì? (tóm tắt từ vựng + ngữ pháp chính)
2. Giao tiếp bài này như thế nào? (trình tự thực tế + mẫu câu quan trọng)
3. Mẹo giao tiếp thực tế

**Ràng buộc quan trọng**:
- Tuyệt đối **không copy** bất kỳ câu/hội thoại nào từ Minna no Nihongo.
- Chỉ lấy ngữ pháp + chủ đề tình huống, viết lại hoàn toàn bằng nội dung gốc.
- Sinh theo lô 5 bài. Chủ dự án duyệt lô trước khi sinh tiếp.

### 4.4. Schema chính

**Sentence**
```json
{
  "id": "L15-007",
  "lesson": 15,
  "level": "N5",
  "ja": "写真を撮ってもいいですか。",
  "kana": "しゃしんをとってもいいですか。",
  "vi": "Tôi chụp ảnh được không?",
  "situation_ja": "美術館で",
  "register": "polite",
  "grammar": ["V-てもいいですか"],
  "chunks": ["写真を撮る"],
  "audio": {"url": "", "kind": "voicevox"},
  "review_status": "draft"
}
```

**Reference + Guide**
```json
{
  "id": "REF-L01",
  "lesson": 1,
  "ref_type": "dialogue",
  "situation_ja": "初対面の挨拶で",
  "register": "polite",
  "script": [],
  "guide": {
    "what_to_learn": "...",
    "how_to_communicate": "...",
    "tips": "..."
  },
  "target_grammar": ["N1はN2です"],
  "review_status": "draft"
}
```

---

## 5. QUY TRÌNH QUA MỖI BÀI (5 BƯỚC BẮT BUỘC)

1. Shadowing Reference (3 nấc)
2. Thay thế mẫu (≥ 8/10)
3. Phản xạ (≥ 8/10 trong ngưỡng thời gian)
4. Nhập vai (xong nhiệm vụ không dùng gợi ý)
5. Nói tự do / Mô tả ảnh 4 level

Trạng thái bài: Đang học → Đã qua → Chắc (kiểm lại sau 7 ngày).

---

## 6. TÍNH NĂNG CHÍNH

- **F1** Hôm nay (một nút “Bắt đầu”)
- **F2** Shadowing 3 nấc + khởi động khẩu hình
- **F3** Phản xạ
- **F4** Ôn ngắt quãng (ts-fsrs)
- **F5** Tự nói theo chủ đề + Mô tả ảnh 4 level + quy trình 5 bước
- **F6** Hội thoại (kịch bản rẽ nhánh + AI tùy chọn)
- **F7** Ghi âm & so giọng
- **F8** Nói với người thật (thang bậc)
- **F9** Tiến bộ
- **F10** Kiểm tra nói N5 (sau bài 25) và N4 (sau bài 50)

---

## 7. KỸ THUẬT

- Stack: Vite + React + JavaScript + Dexie + PWA + ts-fsrs + Vitest + Playwright
- Backend: Supabase free (Auth + Postgres + Storage + RLS)
- Local-first tuyệt đối (học offline được)
- Audio: VOICEVOX (credit bắt buộc), tạo sẵn trên máy chủ dự án
- AI: Tắt mặc định. Chỉ bật khi người dùng đồng ý. Proxy qua Edge Function.

---

## 8. UI/UX CỐT LÕI

- Câu tiếng Nhật là nhân vật chính (to nhất, nhiều khoảng trống).
- Nút ghi âm lớn, nằm vùng ngón cái.
- Thông tin mở dần (mặc định chỉ hiện câu + nút).
- Không cần đọc hướng dẫn vẫn bắt đầu được trong 10 giây.
- WCAG 2.2 AA.

---

## 9. PHASE & CỔNG CHỐT

| Phase | Nội dung chính | Cổng chốt chính |
|-------|----------------|-----------------|
| P0 | Khảo sát + trang thử mic / VAD / audio | Chạy được trên máy + điện thoại của chủ dự án |
| P1 | Prototype UI 6 màn chính | Duyệt giao diện trên điện thoại |
| P2 | Bài 0 + 100 câu + 5 Reference + Shadowing + So giọng | Học được không cần AI |
| P3 | Phản xạ + Ôn tập + Offline + Qua bài | 1 phiên 30 phút chạy trọn offline |
| P4 | Đồng bộ | 2 thiết bị không mất dữ liệu |
| P5 | Tự nói + Nhập vai + Người thật + Tiến bộ | Bài 1–5 đạt “Đã qua” |
| P6 | AI (Free Talk / Coach / Mission) | Tắt AI thì không có request |
| P7 | Đủ 1000 câu + 50 Reference + Kiểm tra N5/N4 | Script báo đủ + 2 bài kiểm tra chạy được |

---

## 10. ANTI-PATTERNS (TUYỆT ĐỐI KHÔNG LÀM)

- Không copy nội dung từ Minna no Nihongo.
- Không tự thêm dashboard phức tạp, ranking, social.
- Không chấm điểm phát âm bằng AI khi chưa có model tốt.
- Không bắt buộc đăng nhập ngay từ đầu.
- Không làm tính năng điểm số khi đang nói.
- Không gọi giọng VOICEVOX là “người bản xứ”.
- Không sinh cả 50 Reference cùng lúc.

---

## 15. MẪU BÁO CÁO CUỐI PHASE (BẮT BUỘC)

1. Đã làm gì + file nào thay đổi
2. Từng mục cổng: Đạt / Chưa đạt / Chờ chủ dự án kiểm + bằng chứng
3. Lệnh test + kết quả thật
4. Việc chủ dự án cần làm tay (từng bước)
5. Hạn chế + rủi ro
6. Câu kết: “Dừng chờ duyệt để sang P<n+1>.”

---

**Hết Master Prompt FINAL.**
```
