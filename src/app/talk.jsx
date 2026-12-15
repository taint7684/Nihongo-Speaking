import { useState, useRef, useEffect } from "react";
import { getSupabaseClient, syncConfigured } from "../data/supabaseClient";
import { prepareSpeech } from "../lib/speech-pcm";
import { moraRate } from "../lib/voice";
import { parseFeedback } from "../lib/course";
import { Studio, lot, HintText } from "./studio";
import { Action, Listen, Modes } from "./kit";
export function FreeTalk(props) {
  return <Speaking {...props} free />;
}
export function Speaking({ lesson, account, free = false }) {
  const tasks = lot[lesson - 1].speaking;
  const [i, set] = useState(0),
    [ai, enable] = useState(0),
    [turns, add] = useState([]),
    [mode, choose] = useState(0);
  const task = tasks[i % tasks.length];
  const prompt = (free && turns.at(-1)?.reply?.slice(0, 300)) || task.prompt;
  if (!free && i === tasks.length)
    return (
      <section className="box">
        <h2>Đã đi qua 5 câu</h2>
        {turns.map((t, j) => (
          <p key={j}>
            {t.prompt} · {t.text || "Chưa có bản chép"}
          </p>
        ))}
        <Action
          onClick={() => {
            add([]);
            set(0);
          }}
        >
          Luyện lại {tasks.length} câu
        </Action>
      </section>
    );
  return (
    <div className="study">
      {!free && (
        <label>
          Câu {i + 1}/{tasks.length} <progress max={tasks.length} value={i + 1} />
        </label>
      )}
      <Modes
        items={["Luyện thường", "Luyện với AI"]}
        index={ai}
        change={enable}
      />
      {ai === 1 && (
        <p>
          Chỉ chủ tài khoản đã cấu hình mới gửi được bản chép để nhận góp ý.{" "}
          {free && "Kèm tối đa 4 lượt gần nhất."} Âm thanh chỉ gửi khi bấm Chép
          qua Groq.
        </p>
      )}
      {free && (
        <>
          <Modes
            items={["Trò chuyện", "Huấn luyện", "Nhiệm vụ"]}
            index={mode}
            change={choose}
          />
          <div className="row">
            {["ええと…", "そうですね。", "もう一度お願いします。"].map((s) => (
              <Listen key={s} line={s}>
                {s}
              </Listen>
            ))}
          </div>
          {turns.map((t, j) => (
            <div className="box" key={j}>
              <p lang="ja">{t.prompt}</p>
              <p className="tint" lang="ja">
                {t.text}
              </p>
              {t.reply && <p lang="ja">{t.reply}</p>}
            </div>
          ))}
        </>
      )}
      <Attempt
        key={i}
        history={turns.slice(-4)}
        {...{ ai, free, account, task, prompt, lesson, mode }}
        next={(text, reply) => {
          add([...turns, { prompt, text, reply }]);
          set(i + 1);
        }}
      />
    </div>
  );
}
function Attempt({
  history,
  ai,
  free,
  account,
  task,
  prompt,
  lesson,
  mode,
  next,
}) {
  const [text, edit] = useState(""),
    [shown, reveal] = useState(false),
    [info, show] = useState(""),
    [feedback, result] = useState(null),
    [busy, wait] = useState(false),
    [clip, store] = useState(null),
    [manual, paste] = useState("");
  const controller = useRef(null);
  const [recordings, updateRecordings] = useState([]);
  const [linked, linkText] = useState(false);
  const newest = useRef(null);
  function attachText(value) {
    edit(value);
    result(null);
    if (newest.current) {
      linkText(true);
      const blob = newest.current;
      updateRecordings((rows) =>
        rows.map((r) =>
          r.blob === blob ? { ...r, rate: moraRate(value, r.duration) } : r,
        ),
      );
    }
  }
  const cache = useRef(null);
  useEffect(() => {
    controller.current?.abort();
    return () => controller.current?.abort();
  }, [ai]);
  function models(before) {
    reveal(true);
    account.save("model_viewed", { taskId: task.id, before });
  }
  async function request(audio = false) {
    if (busy) return;
    if (!audio) {
      models(!text.trim() && !clip);
      result(null);
    }
    if (!ai) return show("Tự đối chiếu · nghe mẫu rồi thử lại.");
    if (!syncConfigured || !account.user)
      return show(
        "403 · Chỉ chủ dự án dùng được AI. Bạn có thể chép bằng Whisper trên máy và tự đối chiếu.",
      );
    const cacheKey = JSON.stringify([account.user.id, mode, text, prompt]);
    if (!audio && cache.current?.key === cacheKey) {
      result(cache.current.value);
      return show("Đã dùng lại góp ý cho cùng bản chép.");
    }
    wait(true);
    show("");
    const abort = (controller.current = new AbortController()),
      timer = setTimeout(() => abort.abort(), free ? 8000 : 12000);
    try {
      const { data } = await getSupabaseClient().auth.getSession();
      if (!data.session) throw Error("403");
      const body = audio
        ? await prepareSpeech(clip)
        : JSON.stringify({
            lesson,
            history: free
              ? history.map((t) => ({ ...t, reply: t.reply?.slice(0, 300) }))
              : [],
            text,
            prompt,
            mode: free ? ["free", "coach", "mission"][mode] : "coach",
          });
      const response = await fetch("/api/conversation", {
        method: "POST",
        body,
        headers: {
          "Content-Type": audio ? "application/octet-stream" : "application/json",
          Authorization: "Bearer " + data.session.access_token,
        },
        signal: abort.signal,
      });
      if (!response.ok) throw Error(String(response.status));
      const payload = await response.json();
      if (abort.signal.aborted) return;
      if (audio) {
        if (payload.text?.trim()) {
          attachText(payload.text);
          result(null);
        } else throw Error("empty");
      } else {
        const parsed = parseFeedback(payload.reply);
        if (!parsed) throw Error("json");
        cache.current = { key: cacheKey, value: parsed };
        result(parsed);
      }
    } catch (e) {
      show(
        (e.message === "403"
          ? "403 · Chỉ dành cho chủ dự án."
          : e.message === "429"
            ? "Đã chạm hạn mức."
            : e.name==="AbortError" || e.name==="TimeoutError"
              ? "Đã hết thời gian chờ."
              : e.message==="400" && audio
                ? "Máy chủ chưa đọc được định dạng bản ghi."
                : "Dịch vụ chưa phản hồi hợp lệ.") +
          " Bản ghi và bản chép vẫn còn. Dùng Whisper trên máy hoặc tự đối chiếu.",
      );
    } finally {
      clearTimeout(timer);
      wait(false);
    }
  }
  return (
    <div className="split">
      <section className="box">
        <small>Mẫu soạn sẵn · Chưa duyệt bản xứ</small>
        {ai === 1 && <p>AI chỉ góp ý theo bản chép, không đánh giá phát âm.</p>}
        <h2 className="jp" lang="ja">
          {prompt}
        </h2>
        <div className="row">
          <Listen line={prompt}>Nghe câu hỏi</Listen>
          {prompt === task.prompt && (
            <HintText account={account} text={task.vi} id={task.id} />
          )}
        </div>
        {!shown ? (
          <button onClick={() => models(true)}>Xem mẫu trước</button>
        ) : (
          <>
            <h3>Câu trả lời mẫu</h3>
            {prompt !== task.prompt && (
              <p>Tham khảo theo câu trong bài · {task.prompt}</p>
            )}
            {[task.easy, task.natural].map((s, j) => (
              <div className="tint" key={j}>
                <b>{j ? "Tự nhiên nhất" : "Vừa sức"}</b>
                <p lang="ja">{s}</p>
                <Listen line={s} />
                <button
                  onClick={() =>
                    account.save("phrase_add", { id: task.id + j, text: s })
                  }
                >
                  Lưu cụm
                </button>
              </div>
            ))}
            <HintText
              account={account}
              id={task.id}
              text={task.why.join(" ")}
            />
            <button onClick={() => reveal(false)}>Ẩn mẫu để nói lại</button>
          </>
        )}
      </section>
      <section className="box">
        <Studio
          task={free ? "free-talk" : "speaking"}
          lesson={lesson}
          account={account}
          line={shown ? task.easy : null}
          onText={attachText}
          onClip={(blob, duration, measured) => {
            controller.current?.abort();
            result(null);
            newest.current = blob;
            linkText(false);
            updateRecordings((rows) => [...rows.slice(-1), { blob, duration }]);
            measured.then((metrics) =>
              updateRecordings((rows) =>
                rows.map((r) => (r.blob === blob ? { ...r, metrics } : r)),
              ),
            );
            store(blob);
            models(false);
          }}
        />
        {recordings.length > 0 && (
          <details open={recordings.length === 2}>
            <summary>So nhịp hai lần gần nhất · ước tính</summary>
            {recordings.map(({ duration, metrics, rate }, i) => (
              <p key={i}>
                Lần {i + 1} · {(duration / 1000).toFixed(1)} giây
                {metrics && (
                  <>
                    {" "}
                    · Có âm sau {(metrics.onsetMs / 1000).toFixed(1)} giây ·{" "}
                    {metrics.pauses3s} khoảng nghỉ trên 3 giây
                  </>
                )}
                {rate != null && <> · Khoảng {rate} mora/phút</>}
              </p>
            ))}
            <small>
              Tính từ lúc bắt đầu ghi. Tiếng nền có thể ảnh hưởng. Tốc độ chỉ
              ước tính khi bản chép toàn kana.
            </small>
          </details>
        )}
        {clip && text && !linked && (
          <button onClick={() => attachText(text)}>
            Dùng bản chép này cho lần ghi mới
          </button>
        )}
        {ai === 1 && clip && (
          <button disabled={busy} onClick={() => request(true)}>
            Chép qua Groq
          </button>
        )}
        <label>
          Bạn đã nói
          <textarea
            maxLength={400}
            readOnly={busy}
            placeholder="Nhập hoặc chỉnh lời nói tại đây"
            value={text}
            onChange={(e) => {
              attachText(e.target.value);
            }}
          />
        </label>
        <div className="row">
          <Action
            disabled={
              busy ||
              (!text.trim() && (!clip || !!ai)) ||
              (!!ai && !!clip && !linked)
            }
            onClick={() => request()}
          >
            Nhận góp ý
          </Action>
          <button disabled={busy} onClick={() => next(text, feedback?.reply)}>
            Câu tiếp
          </button>
        </div>
        <p role="status">{busy ? "Đang xử lý…" : info}</p>
        {feedback && (
          <div className="tint">
            {(!free || mode !== 0) && (
              <>
                <p style={{ background: "#fff2b0", color: "#362d13" }}>
                  ✎ Bản gốc · <u>{text}</u>
                </p>
                <b>✓ Gợi ý sửa</b>
                <p>{feedback.corrected_text}</p>
                {feedback.errors?.map((s) => (
                  <p key={JSON.stringify(s)}>
                    {typeof s === "string" ? (
                      s
                    ) : (
                      <>
                        {s.span} → {s.ja} · {s.vi}
                      </>
                    )}
                  </p>
                ))}
                <p>{feedback.natural_version}</p>
              </>
            )}
            {feedback.model_answers && (
              <>
                <h3>AI viết, chưa người Nhật duyệt</h3>
                {feedback.model_answers.map((s, j) => (
                  <p key={j}>
                    {j ? "Tự nhiên nhất" : "Vừa sức"} · {s} <Listen line={s} />
                  </p>
                ))}
              </>
            )}
            <p>{feedback.reply}</p>
          </div>
        )}
        {ai === 1 && (
          <details>
            <summary>Tự dán kết quả JSON</summary>
            <button
              onClick={() =>
                navigator.clipboard
                  .writeText(
                    "Correct Japanese, return JSON with corrected_text and natural_version. " +
                      text,
                  )
                  .catch(() => show("Không thể sao chép."))
              }
            >
              Sao chép yêu cầu
            </button>
            <input
              aria-label="Dán JSON"
              value={manual}
              onChange={(e) => paste(e.target.value)}
            />
            <button
              onClick={() => {
                const parsed = parseFeedback(manual);
                if (parsed) result(parsed);
                else show("Chưa đọc được JSON.");
              }}
            >
              Đọc kết quả
            </button>
          </details>
        )}
      </section>
    </div>
  );
}
