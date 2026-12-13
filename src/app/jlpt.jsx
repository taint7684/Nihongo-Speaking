import { useState } from "react";
import { comparison } from "../lib/evidence";
import { Listen, Modes } from "./kit";
import { historyOf } from "./studio";
const groups = [
  [
    [
      "駅に八時に着きます。西口は工事中ですから、東口で会いましょう。",
      "どこで会いますか。",
      ["西口", "東口", "駅の中"],
      1,
      "西口 đang thi công nên hẹn ở 東口.",
    ],
    [
      "会議は三時からでしたが、三十分早くなりました。",
      "会議は何時からですか。",
      ["二時半", "三時", "三時半"],
      0,
      "早くなりました cho biết họp sớm hơn 30 phút.",
    ],
    [
      "牛乳はまだあります。卵とパンだけ買ってきてください。",
      "何を買いますか。",
      ["牛乳だけ", "牛乳と卵", "卵とパン"],
      2,
      "だけ giới hạn hai món cần mua.",
    ],
  ],
  [
    [
      "",
      "来週、姉が日本に【出発】します。",
      ["しゅっぱつ", "しゅぱつ", "しゅっばつ"],
      0,
      "出発 đọc là しゅっぱつ, có âm ngắt.",
    ],
    [
      "",
      "暗いので、電気を（　）ください。",
      ["消して", "つけて", "閉めて"],
      1,
      "電気をつける là bật đèn.",
    ],
    [
      "",
      "この荷物はとても（　）ので、一人では持てません。",
      ["軽い", "短い", "重い"],
      2,
      "重い chỉ vật nặng.",
    ],
  ],
  [
    [
      "",
      "日本へ行く（　）、少し日本語を勉強しました。",
      ["あとで", "前に", "ながら"],
      1,
      "Động từ thể từ điển + 前に chỉ việc làm trước.",
    ],
    [
      "",
      "風邪をひいたので、今日は早く（　）ほうがいいです。",
      ["寝た", "寝ると", "寝て"],
      0,
      "たほうがいい dùng khi khuyên làm gì.",
    ],
    [
      "",
      "駅まで歩かないで、バスに（　）ことにしました。",
      ["乗って", "乗った", "乗る"],
      2,
      "Thể từ điển + ことにする diễn tả quyết định.",
    ],
  ],
  [
    [
      "図書室は平日は午後六時までです。土曜日は四時に閉まります。日曜日は休みです。",
      "土曜日、何時まで本を借りられますか。",
      ["四時", "六時", "借りられない"],
      0,
      "土曜日は四時に閉まります cho biết giờ đóng cửa thứ Bảy.",
    ],
    [
      "山田さんへ。机の上の資料を二枚コピーしてください。一枚は田中さんに渡して、もう一枚は私の机に置いてください。森",
      "山田さんは田中さんに何枚渡しますか。",
      ["二枚", "一枚", "三枚"],
      1,
      "Chỉ bản thứ nhất được đưa cho Tanaka.",
    ],
    [
      "明日の遠足は雨でも行きます。ただし、雨の日は公園ではなく、駅の近くの博物館に行きます。",
      "雨のとき、どこに行きますか。",
      ["公園", "学校", "博物館"],
      2,
      "ただし mở đầu điều kiện thay đổi nơi đến.",
    ],
  ],
];
function Practice() {
  const [mode, set] = useState(0),
    [i, pick] = useState(0),
    [answer, mark] = useState(null);
  const [context, q, options, correct, why] = groups[mode][i];
  return (
    <section className="box">
      <h3>Luyện dạng đề N4 · Bài tự soạn</h3>
      <Modes
        items={["Nghe", "Từ vựng", "Ngữ pháp", "Đọc"]}
        index={mode}
        change={(j) => {
          set(j);
          pick(0);
          mark(null);
        }}
      />
      <p>
        Câu {i + 1}/{groups[mode].length}
      </p>
      {mode === 0 ? (
        <>
          <Listen line={context}>Nghe đề</Listen>
          <details>
            <summary>Bản chép khi cần</summary>
            <p lang="ja">{context}</p>
          </details>
        </>
      ) : (
        <p lang="ja">{context}</p>
      )}
      <h3 lang="ja">{q}</h3>
      <div className="row">
        {options.map((v, j) => (
          <button lang="ja" key={v} onClick={() => mark(j)}>
            {v}
          </button>
        ))}
      </div>
      {answer !== null && (
        <div className="tint" role="status">
          <strong>
            {answer === correct ? "✓ Đúng rồi" : "Cùng xem lại"} ·{" "}
            {options[correct]}
          </strong>
          <p>{why}</p>
          <button
            onClick={() => {
              pick((i + 1) % groups[mode].length);
              mark(null);
            }}
          >
            Câu kế tiếp
          </button>
        </div>
      )}
    </section>
  );
}
export function Jlpt({ account, level, practice }) {
  const [scaled, toggle] = useState(false);
  const entries = historyOf(account)
    .filter(
      (e) =>
        e.type === "jlpt_selftest" &&
        e.payload.level === level &&
        typeof e.payload.note === "string",
    )
    .reverse();
  return (
    <>
      {practice && level === "N4" && <Practice />}
      <section className="box">
        <h3>Tự kiểm JLPT · {level}</h3>
        <a
          href="https://www.jlpt.jp/e/samples/forlearners.html"
          target="_blank"
          rel="noreferrer"
        >
          Mở đề mẫu JLPT chính thức ↗
        </a>
        <p>
          Ghi tên đề, số đúng/tổng từng phần và dạng cần ôn. Số câu đúng không
          quy đổi trực tiếp sang điểm chuẩn hóa. JLPT không thi nói.
        </p>
        <form
          className="evidence-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              fd = new FormData(form),
              note = fd.get("note").trim();
            const scores = scaled
              ? {
                  language: Number(fd.get("language")),
                  listening: Number(fd.get("listening")),
                }
              : {};
            if (
              note &&
              (await account.save("jlpt_selftest", { level, note, ...scores }))
            ) {
              form.reset();
              toggle(false);
            }
          }}
        >
          <label>
            Ghi chú kết quả
            <textarea name="note" required maxLength={500} />
          </label>
          <label>
            <input
              type="checkbox"
              checked={scaled}
              onChange={(e) => toggle(e.target.checked)}
            />{" "}
            Tôi có điểm chuẩn hóa trên phiếu kết quả
          </label>
          {scaled && (
            <>
              <label>
                Kiến thức ngôn ngữ và đọc /120
                <input
                  required
                  type="number"
                  min="0"
                  max="120"
                  name="language"
                />
              </label>
              <label>
                Nghe /60
                <input
                  required
                  type="number"
                  min="0"
                  max="60"
                  name="listening"
                />
              </label>
            </>
          )}
          <button>Lưu lần tự kiểm</button>
        </form>
        {entries.map(({ id, ts, payload: p }) => {
          const reached = comparison(level, p.language, p.listening);
          return (
            <div key={id} className="tint">
              <b>
                {new Date(ts).toLocaleDateString("vi-VN")} · {level}
              </b>
              <p>{p.note}</p>
              {reached !== null && (
                <p>
                  {reached ? "Đủ các ngưỡng tham khảo" : "Có mục cần ôn thêm"} ·
                  Tổng {p.language + p.listening} (cần{" "}
                  {level === "N4" ? 90 : 80}), ngôn ngữ và đọc {p.language} (cần
                  38), nghe {p.listening} (cần 19). Đây là đối chiếu cá nhân.
                </p>
              )}
            </div>
          );
        })}
        <a
          href="https://www.jlpt.jp/reference/pdf/guide_2026.pdf"
          target="_blank"
          rel="noreferrer"
        >
          Nguồn ngưỡng JLPT 2026 ↗
        </a>
      </section>
    </>
  );
}
