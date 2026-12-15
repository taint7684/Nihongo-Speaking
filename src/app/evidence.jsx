import { useState } from "react";
import {
  rubric,
  bands,
  questions,
  listenerSheet,
  naturalReviews,
  evidence,
  gates,
} from "../lib/evidence";
import { speakingAssessments } from "../data/speakingAssessments";
import { Studio, historyOf, lot } from "./studio";
import { Listen, Action, Modes } from "./kit";
import { milestones, master } from "../lib/course";
import { Scene } from "./scene";
import { Jlpt } from "./jlpt";
import {CanDo} from "./can-do";
import { legacyStudy } from "../lib/features";

function Ratings() {
  return rubric.map((r, i) => (
    <label key={r}>
      {r}
      <select name={"r" + i} required defaultValue="">
        <option value="">Chọn mức</option>
        {bands.map((b) => (
          <option key={b}>{b}</option>
        ))}
      </select>
    </label>
  ));
}
const ratings = (fd) => rubric.map((_, i) => fd.get("r" + i));
function download(level, record) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([listenerSheet(level, record)], {
      type: "text/markdown;charset=utf-8",
    }),
  );
  a.download = "phieu-nguoi-nghe-" + level + ".md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function Listener({ level, account, record }) {
  const target=level==="N5"?25:50;
  const clips=historyOf(account).filter(e=>e.type==="speaking_attempt" && e.payload.lesson===target && e.payload.recordingId);
  return (
    <div className="study">
      <p>
        Đưa máy cho người nghe. Chỉ lưu khi họ đồng ý đồng bộ tên và nhận xét.
        Có thể dùng bí danh.
      </p>
      <div className="row">
        <button onClick={() => download(level)}>Xuất phiếu trống</button>
        {record && (
          <button onClick={() => download(level, record)}>
            Xuất phiếu đã điền
          </button>
        )}
      </div>
      {record && (
        <p>
          {record.name} · {record.date} · {record.note}
        </p>
      )}
      <details>
        <summary>Người nghe điền phiếu</summary>
        <form
          className="evidence-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              fd = new FormData(form);
            const answers = questions.map((_, i) => fd.get("q" + i).trim());
            const confirmed = fd.has("confirm");
            if(fd.has("naturalConfirmed")&&!fd.get("recordingId")){
              form.querySelector("output").textContent="Chọn bản ghi đã nghe trước khi xác nhận độ tự nhiên.";
              return;
            }
            if (confirmed && (answers[0] !== "Có" || Number(answers[1]) > 1)) {
              form.querySelector("output").textContent =
                "Để xác nhận, người nghe cần hiểu ngay và chỉ hỏi lại tối đa một lần.";
              return;
            }
            if (
              await account.save("listener_review", {
                actor: "listener",
                ...(fd.get("recordingId")?{recordingId:fd.get("recordingId"),naturalConfirmed:fd.has("naturalConfirmed")}:{}),
                level,
                name: fd.get("name").trim(),
                date: fd.get("date"),
                note: fd.get("note").trim(),
                ratings: ratings(fd),
                answers,
                confirmed,
              })
            ) {
              form.reset();
              form.querySelector("output").textContent = "Đã lưu phiếu.";
            }
          }}
        >
          <label>
            Tên người nghe
            <input required pattern={".*\\S.*"} maxLength={60} name="name" />
          </label>
          <label>
            Ngày nghe
            <input required type="date" name="date" />
          </label>
          <Ratings />
          {!legacyStudy&&<>
            <label>Bản ghi bài {target} đã nghe
              <select name="recordingId" defaultValue="">
                <option value="">Chỉ đánh giá nghe hiểu</option>
                {clips.map(({ts,payload:p})=><option key={p.recordingId} value={p.recordingId}>{new Date(ts).toLocaleString("vi-VN")} · {p.recordingId}</option>)}
              </select>
            </label>
            <label><input type="checkbox" name="naturalConfirmed" disabled={!clips.length}/> Tôi là người Nhật hoặc giáo viên, đã nghe bản ghi đã chọn và xác nhận độ tự nhiên.</label>
          </>}
          {questions.map((q, i) => (
            <label key={q}>
              {q}
              {[0, 3, 5].includes(i) ? (
                <select required name={"q" + i} defaultValue="">
                  <option value="">Chọn</option>
                  <option>Có</option>
                  <option>Không</option>
                </select>
              ) : (
                <input
                  required
                  maxLength={250}
                  type={i === 1 ? "number" : "text"}
                  min="0"
                  name={"q" + i}
                />
              )}
            </label>
          ))}
          <label>
            Nhận xét thêm
            <textarea name="note" maxLength={500} />
          </label>
          <label>
            <input type="checkbox" required /> Tôi là người nghe và đồng ý lưu
            phiếu.
          </label>
          <label>
            <input type="checkbox" name="confirm" /> Tôi xác nhận đạt tiêu chí
            nghe hiểu.
          </label>
          <button>Lưu phiếu người nghe</button>
          <output />
        </form>
      </details>
    </div>
  );
}
function Dossier({ level, account }) {
  const natural=naturalReviews(historyOf(account));
  const history = historyOf(account),
    records = evidence(history, level);
  const latest = history
    .filter((e) => e.type === "jlpt_selftest" && e.payload.level === level)
    .at(-1);
  return (
    <section className="box">
      <h3>Hồ sơ nói của tôi · {level}</h3>
      <p>
        Chỉ xác nhận khi có bằng chứng. Bạn có thể cập nhật bằng một lần ghi
        mới.
      </p>
      {gates
        .filter(([id]) => legacyStudy || id !== "jlpt")
        .map(([id, name, desc]) => {
          const p = records[id];
          return (
            <details key={id}>
              <summary>
                {name} · {p?.confirmed ? "Đã xác nhận" : "Chờ xác nhận"}
              </summary>
              <p>{desc}</p>
              {id === "listener" ? (
                <Listener {...{ account, level }} record={p} />
              ) : (
                <>
                  {p && (
                    <p>
                      {p.date} · {p.note}
                    </p>
                  )}
                  {id === "jlpt" && (
                    <p>
                      {latest
                        ? "Lần tự kiểm gần nhất · " + latest.payload.note
                        : "Ghi kết quả ở mục JLPT trước."}
                    </p>
                  )}
                  <form
                    className="evidence-form"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget,
                        fd = new FormData(form),
                        note = fd.get("note").trim();
                      if (
                        note &&
                        (await account.save("gate_evidence", {
                          level,
                          gate: id,
                          actor: "learner",
                          note,
                          confirmed: fd.has("confirm"),
                          date: fd.get("date"),
                          sourceId: id === "jlpt" ? latest?.id || null : null,
                        }))
                      )
                        form.reset();
                    }}
                  >
                    <label>
                      Ngày thực hiện
                      <input name="date" type="date" required />
                    </label>
                    <label>
                      Bằng chứng cho {name}
                      <textarea maxLength={500} required name="note" />
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        name="confirm"
                        disabled={id === "jlpt" && !latest}
                      />{" "}
                      Tôi xác nhận đã đạt tiêu chí này
                    </label>
                    <button>Lưu bằng chứng</button>
                  </form>
                </>
              )}
            </details>
          );
        })}
      {!legacyStudy&&<details>
        <summary>Tự nhiên · {natural.confirmed?"Đạt":natural.records[25]&&natural.records[50]?"Chưa đạt":"CHỜ người nghe"}</summary>
        <p>Người Nhật hoặc giáo viên điền Phiếu người nghe, chọn bản ghi bài 25 ở N5 và bài 50 ở N4, đánh giá đủ 5 tiêu chí cho từng bản.</p>
        {[25,50].map(n=>{
          const p=natural.records[n];
          return <p key={n}>Bài {n} · {p?<>{p.name} · {p.date} · {p.naturalConfirmed?"Đã xác nhận":"Chưa đạt"} <button onClick={()=>download(p.level,p)}>Xuất phiếu bài {n}</button></>:"CHỜ người nghe"}</p>;
        })}
      </details>}
    </section>
  );
}
function Exam({ account, level }) {
  const test = speakingAssessments.find((t) => t.level === level);
  const [i, set] = useState(0),
    [elapsed, measure] = useState({}),
    [saved, finish] = useState(false);
  const steps = [
    ["Giới thiệu", "はじめまして。自己紹介をお願いします。"],
    ...test.reflex.map((t) => ["Hỏi đáp", t.ja]),
    ...test.dialogue.turns.map((t) => ["Nhập vai", t.ja]),
    ["Tả tranh", "どこですか。何をしていますか。"],
    ...(level === "N4"
      ? [
          [
            "Quan điểm",
            "会社で予定が変わったとき、何が大切だと思いますか。どうしてですか。",
          ],
        ]
      : []),
  ];
  const seconds = Object.values(elapsed).reduce((a, b) => a + b, 0);
  if (saved)
    return (
      <section className="box">
        <h3>Đã lưu tự đánh giá {level}</h3>
        <p>Ghi bằng chứng riêng ở Hồ sơ nếu bạn đã đạt tiêu chí.</p>
        <button
          onClick={() => {
            set(0);
            measure({});
            finish(false);
          }}
        >
          Làm lại
        </button>
      </section>
    );
  const step = steps[i];
  return (
    <section className="box">
      <h3>
        Kiểm tra nói {level} · Sau bài {test.lesson}
      </h3>
      {step ? (
        <>
          <p>
            {step[0]} · Lượt {i + 1}/{steps.length}
          </p>
          {step[0] === "Tả tranh" && <Scene lesson={level === "N4" ? 4 : 5} />}
          <h3 lang="ja">{step[1]}</h3>
          <Listen line={step[1]} />
          <Studio
            key={i}
            task="assessment"
            lesson={test.lesson}
            account={account}
            line={step[1]}
            onClip={(_, duration) =>
              measure((prev) => ({ ...prev, [i]: duration }))
            }
          />
          <p>
            {elapsed[i] !== undefined
              ? "Đã ghi khoảng " + Math.round(elapsed[i] / 1000) + " giây. "
              : ""}
            Nghe lại trước khi chuyển lượt. Âm thanh lưu trên thiết bị. Phiếu lưu thời lượng và nhận xét.
          </p>
          <Action onClick={() => set(i + 1)}>
            {elapsed[i] !== undefined ? "Lượt tiếp" : "Tự xác nhận đã nói"}
          </Action>
        </>
      ) : (
        <form
          className="evidence-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            if (
              await account.save("gate_evidence", {
                level,
                gate: "exam",
                actor: "learner",
                ratings: ratings(fd),
                durationMs: seconds,
                recorded: Object.keys(elapsed).length,
                turns: steps.length,
                note: fd.get("note"),
              })
            )
              finish(true);
          }}
        >
          <h3>Tự đánh giá</h3>
          <p>
            Thời lượng ghi ước tính {Math.round(seconds / 1000)} giây. Lượt tự
            xác nhận không có số đo.
          </p>
          <Ratings />
          <label>
            Điều muốn luyện thêm
            <textarea maxLength={500} name="note" />
          </label>
          <button>Lưu tự đánh giá</button>
        </form>
      )}
    </section>
  );
}
function MapView({ account }) {
  const hist = historyOf(account),
    states = Object.create(null),
    mistakes = Object.create(null);
  for (const { type, payload: p } of hist)
    if (
      type === "grammar_attempt" &&
      typeof p.pointId === "string" &&
      Number.isFinite(p.day)
    ) {
      states[p.pointId] = master(states[p.pointId], p);
      if (!p.correct) mistakes[p.pointId] = (mistakes[p.pointId] || 0) + 1;
    }
  const points = lot.flatMap((l) => l.grammar);
  const today = Math.floor((Date.now() + 25200000) / 86400000);
  const due = points
    .filter((g) => states[g.id]?.due <= today)
    .sort((a, b) => states[a.id].due - states[b.id].due)
    .slice(0, 3);
  const frequent = points
    .filter((g) => mistakes[g.id])
    .sort((a, b) => mistakes[b.id] - mistakes[a.id])
    .slice(0, 5);
  const cards = milestones(
    hist
      .filter((e) => legacyStudy || e.payload.courseVersion === 3)
      .filter((e) =>
        ["reflex_attempt", "reflex_check", "review_progress"].includes(e.type),
      )
      .map((e) => e.payload),
  );
  return (
    <section className="box">
      <h3>Phản xạ</h3>
      <p>
        {legacyStudy?"Đã biết":"Đã bật ra"} {cards.known.size} · Đã kiểm {cards.checked.size}
      </p>
      {legacyStudy && (
        <>
          <h3>Bản đồ ngữ pháp</h3>
          {due.length > 0 && (
            <div className="tint">
              Ôn hôm nay · {due.map((g) => g.label).join(" · ")}
            </div>
          )}
          {frequent.length > 0 && (
            <details>
              <summary>Điểm hay nhầm</summary>
              {frequent.map((g) => (
                <p key={g.id}>
                  {g.label} ↔ {g.trap} · {g.use}
                </p>
              ))}
            </details>
          )}
          {lot.map((l) => (
            <details key={l.lesson}>
              <summary>
                {l.lesson <= 25 ? "N5" : "N4"} · Bài {l.lesson} · Đã nắm{" "}
                {l.grammar.filter((g) => states[g.id]?.level >= 4).length}/
                {l.grammar.length} · Vững{" "}
                {l.grammar.filter((g) => states[g.id]?.level === 5).length}
              </summary>
              {l.grammar.map((g) => (
                <p key={g.id}>
                  {g.label} · {g.use} · Bậc {states[g.id]?.level || 1}/5
                </p>
              ))}
            </details>
          ))}
          {lot.length <= 25 && <p>N4 chờ học liệu được duyệt.</p>}
        </>
      )}
    </section>
  );
}
export function Progress({ account, go, lesson }) {
  const [tab, set] = useState(0),
    [level, choose] = useState("N4");
  const exam = historyOf(account)
    .filter(
      (e) =>
        e.type === "gate_evidence" &&
        e.payload.gate === "exam" &&
        e.payload.level === level &&
        Array.isArray(e.payload.ratings),
    )
    .at(-1);
  return (
    <div className="study evidence">
      <section className="box">
        <h2>Tiến bộ</h2>
        <p>
          Bài {lesson} · Bạn đã xác nhận{" "}
          {account.info.progress?.[lesson]?.length || 0}/5 bước của bài này.
        </p>
        <button onClick={() => go("lessons")}>Xem lộ trình</button>
      </section>
      <Modes
        items={[
          "Hồ sơ",
          "Bản đồ",
          "Kiểm tra nói",
          ...(legacyStudy ? ["JLPT"] : []),
        ]}
        index={tab}
        change={set}
      />
      {tab !== 1 && (
        <label>
          Cấp độ{" "}
          <select value={level} onChange={(e) => choose(e.target.value)}>
            <option>N4</option>
            <option>N5</option>
          </select>
        </label>
      )}
      <div key={level} className="study">
        {tab === 0 && (
          <>
            <Dossier {...{ account, level }} />
            {!legacyStudy&&<h2>Hồ sơ nói của tôi · {level}</h2>}
            {lot.filter(l=>(l.lesson<=25)===(level==="N5")).map(l=><CanDo key={l.lesson} lesson={l.lesson} account={account} summary/>)}
            {exam && (
              <section className="box">
                <h3>Tự đánh giá gần nhất</h3>
                <p>
                  {new Date(exam.ts).toLocaleDateString("vi-VN")} ·{" "}
                  {Math.round(exam.payload.durationMs / 1000)} giây ghi âm
                </p>
                {rubric.map((r, i) => (
                  <p key={r}>
                    {r} · {String(exam.payload.ratings[i])}
                  </p>
                ))}
                <p>{String(exam.payload.note)}</p>
              </section>
            )}
          </>
        )}
        {tab === 1 && <MapView account={account} />}
        {tab === 2 && <Exam {...{ account, level }} />}
        {legacyStudy && (tab === 0 || tab === 3) && (
          <Jlpt {...{ account, level }} practice={tab === 3} />
        )}
      </div>
    </div>
  );
}
