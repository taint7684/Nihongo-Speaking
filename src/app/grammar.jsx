import { useState, useRef } from "react";
import { toKana, toHiragana } from "wanakana";
import { master, conjugate, forms, table, mix, match } from "../lib/course";
import { lot, historyOf, Studio } from "./studio";
import { Listen, Modes, Action } from "./kit";
const points = lot.flatMap((d) => d.grammar);
const types = [
  "Chọn mẫu",
  "Điền chỗ trống",
  "Sửa lỗi",
  "Ghép câu",
  "Nghe và viết",
  "Chọn chức năng",
  "Phân biệt",
  "Hoàn tất câu",
  "Nói điều kiện",
  "Chọn câu đúng",
  "Nghe và chọn",
  "Gõ lại bằng romaji",
];
function Question({ account, lesson, point: p, index, n, round, done }) {
  const [value, edit] = useState(""),
    [result, set] = useState(null),
    [pieces, join] = useState([]),
    [spoken, say] = useState(false);
  const j = (index + round * 5) % types.length,
    ex =
      p.examples[
        (Math.floor(index / 12) + Math.floor(index / 3) + round * 3 + index) %
          p.examples.length
      ],
    gap = ex.replace(p.target, "＿"),
    wrong = ex.replace(p.target, p.trap);
  const [a, b] = gap.split("＿");
  const parts = [a, p.target, b].filter(Boolean).reverse();
  const answer = [0, 1, 6].includes(j)
    ? p.target
    : j === 5
      ? p.use
      : j === 7
        ? ex.slice(a.length)
        : ex;
  const other =
    j === 5
      ? points[(points.indexOf(p) + 1) % points.length].use
      : j === 0 || j === 6
        ? p.trap
        : wrong;
  function submit(v) {
    if (result !== null || !v.trim()) return;
    const ok =
      j === 5
        ? v === answer
        : j === 8
          ? spoken && toHiragana(v).includes(toHiragana(p.target))
          : match(v, [answer]);
    set(ok);
    done(p, ok, j === 8 && spoken);
  }
  return (
    <section className="box question" data-question={n}>
      <small>
        Câu {n} · {types[j]}
      </small>
      {![4, 5, 10, 11].includes(j) && <p>{p.use}</p>}
      {[0, 1, 6].includes(j) && <h3 lang="ja">{gap}</h3>}
      {j === 6 && (
        <small>
          Chọn giữa {p.target} và {p.trap}
        </small>
      )}
      {j === 2 && (
        <p lang="ja">
          Sửa phần gạch chân · {a}
          <u>{p.trap}</u>
          {b}
        </p>
      )}
      {j === 5 && <p lang="ja">{ex}</p>}
      {j === 7 && <p lang="ja">{a}＿</p>}
      {j === 8 && (
        <>
          <p>Hãy nói một câu của bạn có 「{p.target}」 rồi nhập câu vừa nói.</p>
          {result === null && (
            <Studio
              task="grammar"
              lesson={lesson}
              account={account}
              onText={edit}
            />
          )}
        </>
      )}
      {j === 11 && <p lang="ja">{ex}</p>}
      {[4, 10].includes(j) && <Listen line={ex}>Nghe đề</Listen>}
      {result === null ? (
        [0, 5, 6, 9, 10].includes(j) ? (
          <div className="row">
            {((index + round + Math.floor(index / 4)) % 2
              ? [answer, other]
              : [other, answer]
            ).map((v) => (
              <button key={v} onClick={() => submit(v)}>
                {v}
              </button>
            ))}
          </div>
        ) : j === 3 ? (
          <>
            <div className="row">
              {parts.map((v, i) => (
                <button
                  key={i}
                  disabled={pieces.includes(i)}
                  onClick={() => {
                    const next = [...pieces, i];
                    join(next);
                    if (next.length === parts.length)
                      submit(next.map((k) => parts[k]).join(""));
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
            <p>{pieces.map((k) => parts[k]).join("")}</p>
            <button onClick={() => join([])}>Ghép lại</button>
          </>
        ) : (
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              submit(toKana(value));
            }}
          >
            <input
              aria-label={"Trả lời câu " + n}
              value={value}
              onChange={(e) => edit(e.target.value)}
              placeholder="Kana hoặc romaji"
            />
            <span lang="ja">{toKana(value)}</span>
            {j === 8 && (
              <label>
                <input
                  type="checkbox"
                  checked={spoken}
                  onChange={() => say(!spoken)}
                />{" "}
                Đã nói
              </label>
            )}
            <button disabled={!value.trim() || (j === 8 && !spoken)}>
              Kiểm tra câu
            </button>
          </form>
        )
      ) : (
        <div className="tint" role="status">
          <b>{result ? "✓ Đúng mẫu" : "↻ Xem lại"}</b> · {p.use}
          <p lang="ja">{ex}</p>
          <small>
            Chú ý 「{p.target}」 và 「{p.trap}」 trong ngữ cảnh này.
          </small>
          <Listen line={ex} />
        </div>
      )}
    </section>
  );
}
function Drill({ account }) {
  const [i, set] = useState(0),
    [value, edit] = useState(""),
    [result, show] = useState(""),
    at = useRef(Date.now());
  const tasks = table.flatMap(([w, g]) =>
    conjugate(w, g).flatMap((a, j) => (a === "—" ? [] : [{ w, g, a, j }])),
  );
  const { w, g, a, j } = tasks[i % tasks.length];
  return (
    <section className="box">
      <h2>
        {w} · {forms[j]}
      </h2>
      <input
        aria-label="Dạng chia"
        value={value}
        onChange={(e) => edit(e.target.value)}
      />
      <span>{toKana(value)}</span>
      {result ? (
        <>
          <p>
            {result} · {a}
          </p>
          <button
            onClick={() => {
              edit("");
              show("");
              set(i + 1);
              at.current = Date.now();
            }}
          >
            Tiếp
          </button>
        </>
      ) : (
        <button
          disabled={!value}
          onClick={() => {
            const correct = match(value, [a]);
            show(correct ? "Đúng rồi" : "Cùng xem lại");
            account.save("conjugation_drill", {
              group: g,
              form: forms[j],
              latencyMs: Date.now() - at.current,
              correct,
            });
          }}
        >
          Kiểm tra
        </button>
      )}
      {table.map(([word, group]) => (
        <details key={word}>
          <summary>
            {word} · {group}
          </summary>
          {conjugate(word, group).map((f, k) => (
            <p key={k}>
              {forms[k]} · {f}
            </p>
          ))}
        </details>
      ))}
    </section>
  );
}
function Batch({ account, mode, lesson, point, round, next }) {
  const total = [15, 30, 30, 10][mode],
    pool = lot.slice(0, lesson).flatMap((l) => l.grammar),
    old = pool.filter((g) => g !== point);
  const [count, set] = useState(0);
  // Freeze the order until the next batch, even as answers update the review dates.
  const [sequence] = useState(() => {
    const today = Math.floor((Date.now() + 25200000) / 86400000);
    const due = (g) => progress(account, g)?.due ?? Infinity;
    const rotated = old
      .slice(round % old.length)
      .concat(old.slice(0, round % old.length));
    const prioritized = rotated
      .filter((g) => due(g) <= today)
      .sort((a, b) => due(a) - due(b));
    return mode === 0
      ? mix(
          point,
          prioritized.concat(rotated.filter((g) => !prioritized.includes(g))),
          total,
        )
      : Array.from(
          { length: total },
          (_, i) => pool[(Math.floor(i / 12) + i + round * 7) % pool.length],
        );
  });
  function done(p, correct, speech) {
    set((c) => c + 1);
    const day = Math.floor((Date.now() + 25200000) / 86400000);
    const event = {
      pointId: p.id,
      correct,
      speech,
      mixed: mode !== 0 || p !== point,
      day,
    };
    const state = progress(account, p);
    const updated = master(state, event);
    account.save("grammar_attempt", event);
    if ((state?.level || 1) !== updated.level)
      account.save("grammar_mastery_change", {
        pointId: p.id,
        from: state?.level || 1,
        to: updated.level,
      });
  }
  return (
    <>
      <div className="between">
        <strong>
          Bộ {round + 1} · Đã làm {count}/{total}
        </strong>
        <progress max={total} value={count} />
      </div>
      {sequence.map((p, i) => (
        <Question
          key={i}
          account={account}
          lesson={lesson}
          point={p}
          n={i + 1}
          index={i}
          round={round}
          done={done}
        />
      ))}
      {count === total && (
        <Action onClick={next}>Làm tiếp {total} câu mới</Action>
      )}
    </>
  );
}
function progress(account, p) {
  return historyOf(account)
    .filter((e) => e.type === "grammar_attempt" && e.payload.pointId === p.id)
    .reduce((s, e) => master(s, e.payload), undefined);
}
export function Grammar({ lesson, account }) {
  const [mode, set] = useState(0),
    [id, pick] = useState(0),
    [round, change] = useState(0),
    top = useRef(null);
  const data = lot[lesson - 1],
    p = data.grammar[id];
  return (
    <div className="study" ref={top}>
      <Modes
        items={[
          "Bài tập · 15 câu",
          "Tổng hợp · 30 câu",
          "Kiểm tra · 30 câu",
          "Mini-test · 10 câu",
          "Chia thể",
          "Bản đồ",
        ]}
        index={mode}
        change={(j) => {
          set(j);
          change(0);
        }}
      />
      {mode === 4 ? (
        <Drill account={account} />
      ) : mode === 5 ? (
        lot.map((l) => (
          <section key={l.lesson} className="box">
            <h2>{l.goal}</h2>
            <p>
              Đã nắm{" "}
              {l.grammar.filter((g) => progress(account, g)?.level >= 4).length}
              /{l.grammar.length} · Vững{" "}
              {
                l.grammar.filter((g) => progress(account, g)?.level === 5)
                  .length
              }
              /{l.grammar.length}
            </p>
            {l.grammar.map((g) => (
              <p key={g.id}>
                {g.label} · {g.use} · Dễ nhầm với {g.trap} · Bậc{" "}
                {progress(account, g)?.level || 1}/5
              </p>
            ))}
          </section>
        ))
      ) : (
        <>
          {mode === 0 && (
            <section className="box">
              <select
                aria-label="Điểm ngữ pháp"
                value={id}
                onChange={(e) => {
                  pick(+e.target.value);
                  change(0);
                }}
              >
                {data.grammar.map((g, i) => (
                  <option key={g.id} value={i}>
                    {g.label} · {g.use}
                  </option>
                ))}
              </select>
              <details>
                <summary>
                  Lý thuyết · Bậc {progress(account, p)?.level || 1}/5
                </summary>
                <p>
                  {p.use} · Dễ nhầm với {p.trap}
                </p>
                {p.examples.map((ex) => (
                  <Listen key={ex} line={ex}>
                    {ex}
                  </Listen>
                ))}
                <Studio
                  account={account}
                  lesson={lesson}
                  line={p.examples[0]}
                  task="grammar"
                />
              </details>
            </section>
          )}
          <Batch
            key={[mode, id, round].join("-")}
            mode={mode}
            lesson={lesson}
            point={p}
            account={account}
            round={round}
            next={() => {
              change(round + 1);
              top.current.scrollIntoView();
            }}
          />
        </>
      )}
    </div>
  );
}
