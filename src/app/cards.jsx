import { useState, useEffect, useRef } from "react";
import { Action, Modes, Listen, speak } from "./kit";
import { Studio, historyOf, lot, HintText } from "./studio";
import { milestones } from "../lib/course";
import { ordinal } from "../lib/lot";
import { threshold } from "../lib/events";
import { legacyStudy } from "../lib/features";
import { stopSample } from "../lib/sample-audio";
const files = import.meta.glob("../../data/sentences/L*.json", {
  eager: true,
  import: "default",
});
const cards = [
  ...lot.flatMap((l) => l.reflex),
  ...(legacyStudy ? Object.values(files) : [])
    .flat()
    .filter((c) => c.lesson > lot.length)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((c) => ({
      ...c,
      id: ordinal(c.lesson, Number(c.id.split("-")[1])),
      cue: c.situation_ja + " · " + c.grammar.join(" / "),
      group: c.group || "Chờ phân nhóm",
      intent: "Bản nháp · Nói theo tình huống",
    })),
];
const words = lot.flatMap((l) => l.vocab ?? []);
const byId = new Map(cards.map((c) => [c.id, c]));
function shuffle(list, seed) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function Check({ state, account, close }) {
  const { kind, ids, results } = state,
    [show, flip] = useState(false),
    [pause, rest] = useState(false);
  const id = ids[results.length],
    card = byId.get(id),
    [at, start] = useState(Date.now);
  const timing = useRef(null);
  if (!card) return <button onClick={() => close(false)}>Quay lại thẻ</button>;
  async function answer(ok) {
    const ms = Date.now() - at;
    const sample = timing.current?.id === id ? timing.current : null;
    const latencyMs = sample ? ((await sample.measured)?.onsetMs ?? ms) : ms;
    const next = [
        ...results,
        {
          id,
          ok: ok && latencyMs <= threshold(card.lesson),
          ms,
          latencyMs,
          selfConfirmed: ok,
        },
      ],
      end = next.length === kind;
    const saved = await account.save(end ? "reflex_check" : "review_progress", {
      kind,
      ids,
      results: next,
      passed: end && next.filter((x) => x.ok).length >= kind * 0.8,
    });
    if (!saved) return;
    flip(false);
    start(Date.now());
    if (end) close(true);
    else if (next.length % 10 === 0) rest(true);
  }
  return (
    <section className="box">
      <h2>
        Kiểm tra {kind} câu · Vòng {1 + Math.floor(results.length / 10)}/
        {kind / 10}
      </h2>
      {pause ? (
        <Action
          onClick={() => {
            rest(false);
            start(Date.now());
          }}
        >
          Tiếp tục vòng sau
        </Action>
      ) : (
        <>
          <p>
            Câu {results.length + 1} · Hãy đáp trong{" "}
            {threshold(card.lesson) / 1000} giây
          </p>
          <h3 lang="ja">{card.cue}</h3>
          <Listen line={card.cue} auto>
            Nghe đề
          </Listen>
          <Studio
            key={id}
            account={account}
            lesson={card.lesson}
            task="check"
            onClip={(_blob, _duration, measured) => {
              timing.current = { id, measured };
            }}
          />
          {show ? (
            <>
              <p className="jp" lang="ja">
                {card.ja}
              </p>
              <button onClick={() => answer(false)}>Ôn lại</button>
              <button onClick={() => answer(true)}>Đúng và kịp nhịp</button>
            </>
          ) : (
            <Action onClick={() => flip(true)}>Đối chiếu đáp án</Action>
          )}
        </>
      )}
      <button onClick={() => close(false)}>Dừng và lưu</button>
    </section>
  );
}
function Burst({batch,close}){
  const [start]=useState(Date.now),[elapsed,tick]=useState(0);
  const current=Math.floor(elapsed/10000);
  const card=current<6?batch[current]:undefined;
  const [times,save]=useState({});
  useEffect(()=>{
    if(!card)return;
    const timer=setInterval(()=>tick(Date.now()-start),100);
    speak(card.cue);
    return ()=>{clearInterval(timer);stopSample()};
  },[start,card]);
  return <section className="box">
    <h2>Phản xạ chớp</h2>
    {card?<><p>{current+1}/6 · {Math.ceil((60000-elapsed)/1000)} giây còn lại</p>
    <p lang="ja" className="jp">{card.cue}</p>
    <button disabled={current in times} onClick={()=>save({...times,[current]:Date.now()-start-current*10000})}>Bấm khi bắt đầu đáp</button>
    {elapsed%10000>=7000&&<p lang="ja">{card.ja}</p>}</>:<>
    <p>Xong 60 giây. Thời gian ước tính từ lúc hiện câu đến lúc bạn bấm.</p>
    {batch.slice(0,6).map((c,j)=><p key={c.id}>{c.ja} · {j in times?times[j]+" ms":"Chưa đo"} · mục tiêu {Math.round(threshold(c.lesson))} ms</p>)}</>}
    <button onClick={close}>Về thẻ</button>
  </section>
}
function Flash({ card, account, grade, known, auto }) {
  const [step, set] = useState(0),
    [back, flip] = useState(false),
    ref = useRef({ at: Date.now() });
  function reveal() {
    ref.current.ms ??= Date.now() - ref.current.at;
    flip(true);
  }
  useEffect(() => {
    if (auto) {
      speak(card.cue);
      let second;
      const t = setTimeout(() => {
        reveal();
        speak(card.ja);
        second = setTimeout(() => grade(null), 4000);
      }, 5000);
      return () => {
        clearTimeout(t);
        clearTimeout(second);
        stopSample();
      };
    }
  }, [auto, card]);
  return (
    <section className="box">
      <small>
        {card.id} · {card.group} · {card.intent}
      </small>
      <h2 lang="ja" className="jp">
        {back ? card.ja : card.cue}
      </h2>
      {back ? (
        <p lang="ja">{card.kana}</p>
      ) : card.lesson <= 10 ? (
        <small>{card.vi}</small>
      ) : (
        <HintText account={account} text={card.vi} id={card.id} />
      )}
      <div className="row">
        <Listen line={back ? card.ja : card.cue}>Nghe</Listen>
        <button onClick={() => (back ? flip(false) : reveal())}>
          {back ? "Mặt trước" : "Lật thẻ xem đáp án"}
        </button>
      </div>
      <div className="row grades">
        {(legacyStudy?[false,true]:[false,"slow",true]).map((k) => (
          <button
            key={String(k)}
            aria-pressed={known === k}
            onClick={() =>
              grade(
                k===true,
                ref.current.ms ?? Date.now() - ref.current.at,
                !!ref.current.help,
                k==="slow",
              )
            }
          >
            {legacyStudy?(k?"Đã biết":"Chưa biết"):k==="slow"?"Còn chậm":k?"Bật ra":"Chưa nhớ"}
          </button>
        ))}
      </div>
      <Studio
        line={card.ja}
        lesson={card.lesson}
        task="reflex"
        account={account}
        onStart={() => {
          ref.current.ms ??= Date.now() - ref.current.at;
        }}
      />
      <p>
        Bước {step + 1}/6 ·{" "}
        {
          [
            "Nghe câu dẫn",
            "Nhại câu mẫu",
            "Đáp nhanh",
            "Thay một cụm",
            "Nói về bạn",
            "Tự đánh giá bằng các nút trên",
          ][step]
        }
      </p>
      <div className="row">
        <button
          onClick={() => {
            const n = (step + 1) % 6;
            set(n);
            flip(n === 1 || n === 3);
            if (n === 2)
              ref.current = { at: Date.now(), help: ref.current.help };
            speak(n === 1 ? card.ja : card.cue);
          }}
        >
          Bước tiếp
        </button>
        <button
          onClick={() => {
            ref.current.help = true;
            account.save("lifeline_used", { id: card.id });
            reveal();
          }}
        >
          Phao
        </button>
      </div>
    </section>
  );
}
export function Reflex({ lesson, account, session }) {
  const [part, choose] = useState(() => {
      try {
        return Number(
          sessionStorage.getItem("part." + account.profile + "." + lesson) ??
            (lesson - 1) * 2,
        );
      } catch {
        return (lesson - 1) * 2;
      }
    }),
    [mode, set] = useState(session ? 4 : 0),
    [i, pick] = useState(0),
    [filter, group] = useState(""),
    [tab, view] = useState(0),
    [testing, test] = useState(false),
    [burst,runBurst]=useState(false),
    [seed, random] = useState(7);
  useEffect(() => {
    try {
      sessionStorage.setItem(
        "part." + account.profile + "." + lesson,
        String(part),
      );
    } catch {
      /* tab only */
    }
  }, [part, account.profile, lesson]);
  const log = historyOf(account)
    .filter((e) => legacyStudy || e.payload.courseVersion === 3)
    .filter((x) =>
      ["reflex_attempt", "reflex_check", "review_progress"].includes(x.type),
    )
    .map((x) => x.payload);
  const state = milestones(log),
    { known, checked, kind } = state;
  const [shown,mark]=useState("");
  const notified=useRef("");
  const notify=state.notify||(!legacyStudy && shown===state.noticeId);
  useEffect(()=>{
    if(legacyStudy||!state.notify||notified.current===state.noticeId)return;
    notified.current=state.noticeId;
    mark(state.noticeId);
    account.save("review_progress",{notified:state.noticeId});
  },[account,state.notify,state.noticeId]);
  const due = cards.filter(
    (c) =>
      Date.parse(
        account.info.study?.sentences[(legacyStudy ? "" : "v3:") + c.id]?.due,
      ) <= Date.now(),
  );
  const batch = cards.slice(part * 10, part * 10 + 10);
  const deck =
    mode === 1
      ? shuffle(cards, seed)
      : mode === 2
        ? cards.filter((c) => c.lesson === lesson)
        : mode === 3
          ? cards.filter((c) => c.group === (filter || "A"))
          : mode === 4
            ? session && !due.length
              ? batch
              : due
            : batch;
  const card = deck[i % deck.length],
    last = log.filter((p) => p.kind && p.results?.length === p.kind).at(-1);
  const notice = useRef(null);
  useEffect(() => {
    if (notify) notice.current?.scrollIntoView({ block: "nearest" });
  }, [notify, kind]);
  function begin() {
    mark("");
    if (!state.results.length)
      account.save("review_progress", {
        kind,
        ids: shuffle(state.ids, Date.now() % 2147483647),
        results: [],
      });
    test(true);
  }
  if(burst)return <Burst batch={batch} close={()=>runBurst(false)}/>;
  if (testing && kind)
    return <Check account={account} state={state} close={() => test(false)} />;
  return (
    <div className="study">
      <Modes
        items={[
          "Thẻ",
          (legacyStudy?"Đã biết":"Đã bật ra")+" (" + known.size + ")",
          "Đã kiểm (" + checked.size + ")",
        ]}
        index={tab}
        change={view}
      />
      {!legacyStudy&&<button onClick={()=>runBurst(true)}>Phản xạ chớp · 60 giây</button>}
      {kind > 0 && (
        <aside
          ref={notice}
          role="status"
          className={notify ? "tint row" : "row"}
        >
          {notify
            ? kind === 50
              ? "Bạn đã tích lũy 50 câu. Ôn 5 vòng, mỗi vòng 10 câu."
              : legacyStudy?"Đã biết thêm 10 câu. Kiểm tra ngay nhé!":"Bạn đã bật ra 10 câu rồi. Kiểm tra nhanh nhé?"
            : ""}
          <Action onClick={begin}>
            {state.results.length ? "Tiếp tục" : "Kiểm tra ngay"} · {kind} câu
          </Action>
          {notify && (
            <button
              onClick={() => {mark("");account.save("review_progress", { later: kind })}}
            >
              Để sau
            </button>
          )}
        </aside>
      )}
      {last && (
        <small>
          {last.passed ? "Đã kiểm" : "Hãy luyện lại những câu chưa chắc"} ·{" "}
          {last.kind} câu
        </small>
      )}
      {tab ? (
        cards
          .filter((c) => (tab === 1 ? known : checked).has(c.id))
          .map((c) => (
            <div className="box" key={c.id}>
              <Listen line={c.ja}>{c.ja}</Listen> {c.vi}{" "}
              <button
                onClick={() =>
                  account.save("review_progress", { id: c.id, known: false })
                }
              >
                Chưa biết
              </button>
            </div>
          ))
      ) : (
        <>
          <div className="row">
            <select
              aria-label="Cách học"
              value={mode}
              onChange={(e) => {
                set(+e.target.value);
                pick(0);
                random(seed + 1);
              }}
            >
              {[
                "Theo phần",
                "Ngẫu nhiên",
                "Theo bài",
                "Theo nhóm",
                "Đến hạn",
                "Rảnh tay",
              ].map((s, j) => (
                <option value={j} key={s}>
                  {s}
                </option>
              ))}
            </select>
            {[0, 5].includes(mode) && (
              <select
                aria-label="Phần học"
                value={part}
                onChange={(e) => {
                  choose(+e.target.value);
                  pick(0);
                }}
              >
                {Array.from(
                  { length: Math.ceil(cards.length / 10) },
                  (_, j) => (
                    <option key={j} value={j}>
                      Phần {j + 1} · {j * 10 + 1}–{j * 10 + 10}
                    </option>
                  ),
                )}
              </select>
            )}
            {mode === 3 && (
              <Modes
                items={["A", "B", "C"]}
                index={["A", "B", "C"].indexOf(filter || "A")}
                change={(j) => {
                  group("ABC"[j]);
                  pick(0);
                }}
              />
            )}
            <span>
              {legacyStudy?"Đã biết":"Đã bật ra"} {deck.filter((c) => known.has(c.id)).length}/{deck.length}
            </span>
          </div>
          {card ? (
            <>
              <Flash
                key={card.id + ":" + mode}
                account={account}
                card={card}
                auto={mode === 5 && !notify}
                known={known.has(card.id)}
                grade={(k, ms, help, slow) => {
                  if (k !== null)
                    account.save("reflex_attempt", {
                      lesson: card.lesson,
                      sentenceId: card.id,
                      id: card.id,
                      known: k,
                      latencyMs: Math.max(0, ms),
                      fluent: k,
                      forgot: !k&&!slow,
                      ...(slow?{selfSlow:true}:{}),
                      lifeline: help,
                    });
                  if (mode !== 4 || (session && !due.length))
                    pick((i + 1) % deck.length);
                }}
              />
              <div className="between">
                <button
                  onClick={() => pick((i + deck.length - 1) % deck.length)}
                >
                  ← Trước
                </button>
                {(i % deck.length) + 1}/{deck.length}
                <button onClick={() => pick((i + 1) % deck.length)}>
                  Tiếp →
                </button>
                {mode === 0 && part < 99 && (
                  <button
                    onClick={() => {
                      choose(part + 1);
                      pick(0);
                    }}
                  >
                    Phần tiếp
                  </button>
                )}
              </div>
            </>
          ) : (
            <p>Chưa có câu đến hạn. Chọn Theo phần để học câu mới.</p>
          )}
        </>
      )}
    </div>
  );
}
export function Vocab({ lesson, account }) {
  const [q, search] = useState(""),
    [mode, set] = useState(0),
    [tab, filter] = useState(0),
    [i, pick] = useState(0),
    [back, flip] = useState(false),
    [spoken, say] = useState(false),
    [result, show] = useState("");
  const states = {};
  for (const e of historyOf(account))
    if (e.type === "vocab_state_change") states[e.payload.wordId] = e.payload;
  const list = words.filter((w) => {
    const p = states[w.id];
    return (
      (tab === 0
        ? w.id.startsWith("V" + lesson + "-")
        : tab === 1
          ? p?.state === "known"
          : tab === 2
            ? p?.state !== "known"
            : p?.hard) &&
      [w.vi, w.ja, w.kana].join(" ").toLowerCase().includes(q.toLowerCase())
    );
  });
  const word = list[i % list.length];
  function reset(j = 0) {
    pick(j);
    flip(false);
    say(false);
    show("");
  }
  function buttons(w) {
    const p = states[w.id],
      known = p?.state === "known";
    function save(k, hard = false) {
      account.save("vocab_state_change", {
        wordId: w.id,
        state: k ? "known" : "new",
        hard: hard ? !p?.hard : !!p?.hard,
        review: !hard,
        correct: k,
        spoken: (mode === 0 && word === w && spoken) || !!p?.spoken,
      });
      if (!hard && mode === 0) reset(tab ? i : (i + 1) % list.length);
    }
    return (
      <div className="row grades">
        <button aria-pressed={!known} onClick={() => save(false)}>
          Chưa biết
        </button>
        <button aria-pressed={known} onClick={() => save(true)}>
          Đã biết
        </button>
        <button aria-pressed={!!p?.hard} onClick={() => save(known, true)}>
          {p?.hard ? "★ Từ khó" : "☆ Từ khó"}
        </button>
      </div>
    );
  }
  return (
    <div className="study">
      <Modes
        items={["Thẻ", "Danh sách", "Trắc nghiệm"]}
        index={mode}
        change={(j) => {
          set(j);
          reset();
        }}
      />
      <div className="row">
        <input
          type="search"
          placeholder="Tìm từ…"
          aria-label="Tìm từ"
          value={q}
          onChange={(e) => {
            search(e.target.value);
            reset();
          }}
        />
        <Modes
          items={["Bài " + lesson, "Đã biết", "Chưa biết", "Từ khó"]}
          index={tab}
          change={(j) => {
            filter(j);
            reset();
          }}
        />
      </div>
      {!word ? (
        <p>Chưa tìm thấy từ</p>
      ) : mode === 1 ? (
        list.map((w) => (
          <section key={w.id} className="box">
            <Listen line={w.ja}>{w.ja}</Listen> {w.vi}
            {buttons(w)}
          </section>
        ))
      ) : (
        <section className="box" key={word.id}>
          <small>
            {(i % list.length) + 1} / {list.length}
          </small>
          <h2 className="jp">{back ? word.vi : word.ja}</h2>
          {mode === 2 ? (
            <div className="row">
              {shuffle(
                [word, ...words.filter((w) => w !== word).slice(0, 2)],
                i + 31,
              ).map((w) => (
                <button
                  key={w.id}
                  onClick={() => {
                    show(w === word ? "Đúng rồi" : "Thử lại nhé");
                    if (w === word) flip(true);
                  }}
                >
                  {w.vi}
                </button>
              ))}
              {result}
            </div>
          ) : (
            <button onClick={() => flip(!back)}>
              {back ? "Mặt trước" : "Lật thẻ"}
            </button>
          )}
          {back && <p lang="ja">{word.example}</p>}
          {buttons(word)}
          <Listen line={word.ja} />
          <label>
            <input
              type="checkbox"
              checked={spoken || !!states[word.id]?.spoken}
              onChange={() => {
                say(true);
                account.save("vocab_state_change", {
                  wordId: word.id,
                  state: states[word.id]?.state || "new",
                  hard: !!states[word.id]?.hard,
                  spoken: true,
                });
              }}
            />{" "}
            Đã nói một câu
          </label>
          <Studio
            lesson={lesson}
            task="vocab"
            line={word.example}
            account={account}
          />
          <div className="between">
            <button onClick={() => reset((i + list.length - 1) % list.length)}>
              Trước
            </button>
            <button onClick={() => reset((i + 1) % list.length)}>Tiếp →</button>
          </div>
        </section>
      )}
    </div>
  );
}
