import { useState, useEffect } from "react";
import { nextSkill, skills } from "../lib/course";
import { historyOf, lot, Studio } from "./studio";
import { Listen, Modes } from "./kit";
const labels = [
  "Nghe và chêm",
  "Số chớp",
  "Đổi mức lịch sự",
  "Nói vòng",
  "Thay thế mẫu",
];
const prompts = [
  [
    ["きのう、はじめて、ひとりでやまにのぼったんです。", "そうなんですか。"],
    ["でも、とちゅうであめがふってきて。", "えっ、だいじょうぶでしたか。"],
    ["ちょうどバスがきたので、ぬれずにかえれました。", "よかったですね。"],
  ],
  [
    ["37", "さんじゅうなな"],
    ["680円", "ろっぴゃくはちじゅうえん"],
    ["7:04", "しちじよんぷん"],
    ["4月8日", "しがつようか"],
    ["090-0000-1234", "ぜろきゅうぜろ、ぜろぜろぜろぜろ、いちにさんよん"],
    ["3本", "さんぼん"],
  ],
  [
    ["友だち · ちょっと待つ", "ちょっとまって。"],
    ["同僚 · ちょっと待つ", "ちょっとまってください。"],
    ["上司 · ちょっと待つ", "すこしまっていただけますか。"],
    ["お客様 · ちょっと待つ", "しょうしょうおまちください。"],
  ],
  [
    ["☂️", "あめのひにつかうものです。"],
    ["✂️", "かみをきるときにつかいます。"],
    ["🕶️", "ひざしがつよいときにかけます。"],
  ],
];
function Round({ lesson, account, index, advance, i, turn, stats }) {
  const drill = lot[lesson - 1].patternCards.flatMap((p) =>
    p.drill.map((d) => [d.cue, d.ja, p.formula]),
  );
  const set = prompts[index] ?? drill;
  const [cue, line, formula] = set[i % set.length];
  const [seconds, tick] = useState(10),
    [sample, reveal] = useState(false),
    [ms, measure] = useState(null),
    [phrase, choose] = useState("");
  useEffect(() => {
    if (index !== 3 || !seconds || sample) return;
    const timer = setTimeout(() => tick(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [index, seconds, sample]);
  function finish(retry) {
    account.save("skill_gym_attempt", {
      lesson,
      kind: skills[index],
      cue,
      retry,
      onsetMs: ms,
      phrase,
      courseVersion: 3,
    });
    advance(phrase);
  }
  return (
    <section className="box">
      <p>
        {
          [
            "Nghe đến điểm ngắt, chêm một câu rồi chọn cụm vừa nói.",
            "Đọc ngay khi thấy số.",
            "Nói lời nhờ phù hợp với người nghe.",
            "Mô tả mà không gọi tên vật. Còn " + seconds + " giây.",
            formula,
          ][index]
        }
      </p>
      <h2 lang="ja">{cue}</h2>
      {(index === 0 || index === 4) && <Listen line={cue}>Nghe gợi ý</Listen>}
      <Studio
        account={account}
        lesson={lesson}
        task="skill_gym"
        onClip={async (_, d, m) => measure((await m)?.onsetMs ?? null)}
      />
      {ms != null && <p>Bắt đầu nói sau khi mở mic khoảng {ms} ms.</p>}
      {index === 0 && (
        <>
          <div className="row">
            {[
              "はい",
              "ええ",
              "そうですか",
              "なるほど",
              "本当ですか",
              "そうなんですね",
            ].map((p) => (
              <button
                key={p}
                aria-pressed={phrase === p}
                onClick={() => choose(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <p>
            {new Set(stats).size} cách chêm ·{" "}
            {Math.round(
              (stats.length * 60000) / Math.max(1000, Date.now() - turn),
            )}{" "}
            lần/phút ước tính theo lượt tự chọn đã lưu.
          </p>
        </>
      )}
      {sample ? (
        <div className="tint">
          <p lang="ja">{line}</p>
          <Listen line={line}>Nghe mẫu</Listen>
        </div>
      ) : (
        <button onClick={() => reveal(true)}>Đối chiếu mẫu</button>
      )}
      <div className="row">
        <button onClick={() => finish(true)}>Cần tập lại</button>
        <button onClick={() => finish(false)}>Đã nói · Tiếp</button>
      </div>
    </section>
  );
}
export default function Skills({ account, lesson }) {
  const [index, select] = useState(() =>
    skills.indexOf(nextSkill(historyOf(account))),
  );
  const [i, move] = useState(0),
    [turn, start] = useState(Date.now),
    [stats, save] = useState([]);
  return (
    <div className="study">
      <Modes
        items={labels}
        index={index}
        change={(v) => {
          select(v);
          move(0);
          save([]);
          start(Date.now());
        }}
      />
      <Round
        key={index + "-" + i}
        {...{ lesson, account, index, i, turn, stats }}
        advance={(phrase) => {
          if (phrase) save([...stats, phrase]);
          move(i + 1);
        }}
      />
    </div>
  );
}
