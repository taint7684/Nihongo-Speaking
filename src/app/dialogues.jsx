import { useState } from "react";
import { Modes, Listen, Action, speak } from "./kit";
import { Studio, lot, HintText } from "./studio";
import { match } from "../lib/course";
import { soundLessons, kanaRows, voicedKanaRows } from "../data/phonetics";

export function Sounds({ account }) {
  const [i, set] = useState(0),
    [word, pick] = useState("");
  const sound = soundLessons[i],
    line = word || sound.examples[0].ja;
  return (
    <div className="study">
      <h2>Bài 0 · Nghe từng nhịp</h2>
      <Modes
        items={soundLessons.map((s) => s.title)}
        index={i}
        change={(n) => {
          set(n);
          pick("");
        }}
      />
      <div className="split">
        <section className="box">
          <p>{sound.summary}</p>
          {sound.examples.map((e) => (
            <button
              className="listline"
              key={e.ja}
              onClick={() => {
                pick(e.ja);
                speak(e.ja);
              }}
            >
              <b lang="ja">{e.ja}</b> {e.note}
            </button>
          ))}
        </section>
        <section className="box">
          <h2 lang="ja">{line}</h2>
          <Listen line={line} />
          <Studio task="sounds" key={line} account={account} line={line} />
        </section>
      </div>
      <details className="box">
        <summary>Bảng kana</summary>
        {[...kanaRows, ...voicedKanaRows].map((r, j) => (
          <div className="row" key={j}>
            {r.hiragana.map(
              (k, n) =>
                k && (
                  <button
                    key={k}
                    onClick={() => {
                      pick(k);
                      speak(k);
                    }}
                  >
                    {k} {r.katakana[n]} · {r.romaji[n]}
                  </button>
                ),
            )}
          </div>
        ))}
        <button onClick={() => pick("ん")}>ん ン</button>
      </details>
      {["こんにちは。", "もういちど、おねがいします。", "はい。"].map((l) => (
        <button
          key={l}
          onClick={() => {
            pick(l);
            speak(l);
          }}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
function Role({ data, account, tier, review }) {
  const script = data.roleplays[tier - 1];
  const [nodes] = useState(() =>
    review
      ? lot
          .slice(data.lesson - 5, data.lesson)
          .flatMap((l) => l.roleplays[2].nodes.slice(1, 3))
      : [
          ...script.nodes,
          ...(tier === 3
            ? [script.incidents[Math.floor(Math.random() * 2)]]
            : []),
        ],
  );
  const [turns, save] = useState([]),
    [hints, hint] = useState(0),
    [text, edit] = useState(""),
    [miss, retry] = useState(false);
  const node = nodes[turns.length];
  if (!node)
    return (
      <div className="tint">
        Đã hoàn thành {review ? "ôn chặng" : "tầng " + tier} · {turns.length}{" "}
        lượt.{" "}
        {turns.every((t) => !t.hints)
          ? "Bạn đã tự nói không cần gợi ý."
          : "Thử lại với ít gợi ý hơn."}
        <button onClick={() => save([])}>Luyện lại</button>
      </div>
    );
  function advance(self) {
    if (!self && !match(text, node.expects)) {
      retry(true);
      return;
    }
    const next = [...turns, { target: node.target, hints, self, text }];
    save(next);
    hint(0);
    edit("");
    retry(false);
    if (next.length === nodes.length)
      account.save("roleplay_attempt", {
        scriptId: review ? "review" + data.lesson : script.scriptId,
        tier,
        hintsUsed: next.reduce((a, t) => a + t.hints, 0),
        goalDone: true,
        turns: next,
      });
  }
  return (
    <section>
      <p>
        {review
          ? "Ôn chặng · 2–3 phút"
          : !turns.length
            ? "Cầu nối · " + data.bridgeIn
            : turns.length === script.nodes.length
              ? "Thay đổi bất ngờ"
              : "Lượt " + (turns.length + 1) + " / " + nodes.length}
      </p>
      <h3 className="jp" lang="ja">
        {node.partner}
      </h3>
      <Listen line={node.partner}>Nghe đối tác</Listen>
      {tier === 1 && <p lang="ja">{node.expects[0]}</p>}
      {tier === 2 && (
        <HintText
          key={node.target}
          account={account}
          text={node.vi}
          id={node.target}
        />
      )}
      <Studio
        key={turns.length}
        account={account}
        lesson={data.lesson}
        task="roleplay"
        onText={edit}
      />
      <textarea
        aria-label="Lời đáp"
        placeholder="Có thể nhập hoặc sửa lời đáp"
        value={text}
        onChange={(e) => edit(e.target.value)}
      />
      {miss && (
        <p className="notice">
          {node.onMiss} · Thử nói lại hoặc tự xác nhận nếu máy nghe chưa đúng.
        </p>
      )}
      {hints > 0 && <p lang="ja">{node.hints[hints - 1]}</p>}
      <div className="row">
        {tier < 3 && (
          <button
            disabled={hints === 3}
            onClick={() => {
              hint(hints + 1);
              account.save("lifeline_used", {
                tier,
                level: hints + 1,
                id: node.target,
              });
            }}
          >
            Gợi ý thêm
          </button>
        )}
        <button onClick={() => advance(false)}>Đối chiếu</button>
        <Action onClick={() => advance(true)}>Tự xác nhận đã nói</Action>
      </div>
    </section>
  );
}
export function LessonStep({ lesson, account, index }) {
  const data = lot[lesson - 1],
    d = data.dialogues;
  const [mode, set] = useState(0),
    [i, pick] = useState(0),
    [show, reveal] = useState(false);
  const card = data.reflex[i],
    line = index === 0 ? d.D1[i % d.D1.length].ja : card.ja;
  if (index === 3)
    return (
      <div className="study">
        <Modes
          items={[
            "Tầng 1 · Theo mẫu",
            "Tầng 2 · Theo ý",
            "Tầng 3 · Tự nói",
            ...(lesson % 5 === 0
              ? ["Ôn chặng " + (lesson - 4) + "–" + lesson]
              : []),
          ]}
          index={mode}
          change={set}
        />
        <Role
          key={mode}
          data={data}
          account={account}
          tier={Math.min(mode + 1, 3)}
          review={mode === 3}
        />
      </div>
    );
  return (
    <div className="study">
      {!index ? (
        <>
          <Modes
            items={[
              "D1 · Mẫu",
              "D2 · Biến thể",
              "D3 · Thân mật",
              "D4 · Hỏi lại",
            ]}
            index={mode}
            change={set}
          />
          {mode === 2 ? (
            <p>Bắt đầu từ bài 20.</p>
          ) : mode === 0 ? (
            d.D1.map((t, j) => (
              <div className="row" key={j}>
                <button
                  lang="ja"
                  aria-pressed={i === j}
                  onClick={() => {
                    pick(j);
                    speak(t.ja);
                  }}
                >
                  {t.speaker} · {t.ja}
                </button>
                <HintText account={account} text={t.vi} id={"D1-" + j} />
              </div>
            ))
          ) : (
            (mode === 1 ? d.D2 : d.D4).map((t, j) => (
              <div className="row" key={j}>
                <Listen line={t.partner}>{t.partner}</Listen>
                <Listen line={t.expects[0]}>{t.expects[0]}</Listen>
              </div>
            ))
          )}
          <details>
            <summary>Cách giao tiếp</summary>
            {Object.values(d.guide).map((v) => (
              <p key={v}>{v}</p>
            ))}
          </details>
        </>
      ) : index === 4 ? (
        <p className="jp" lang="ja">
          {data.situation_ja}
        </p>
      ) : (
        <>
          <h3 lang="ja">{card.cue}</h3>
          <Listen line={card.cue}>Nghe câu dẫn</Listen>
          {index === 1 || show ? (
            <p lang="ja" className="jp">
              {line}
            </p>
          ) : (
            <button onClick={() => reveal(true)}>Xem mẫu</button>
          )}
          <button
            onClick={() => {
              pick((i + 1) % 9);
              reveal(false);
            }}
          >
            Đổi câu
          </button>
        </>
      )}
      <Studio
        key={line}
        line={index === 4 ? null : line}
        lesson={lesson}
        account={account}
      />
    </div>
  );
}
