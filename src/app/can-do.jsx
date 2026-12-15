import { useState, useEffect } from "react";
import { lessonGate } from "../lib/lesson-gate";
import { lot, Studio, historyOf } from "./studio";
import { Listen } from "./kit";
import { listenerSheet } from "../lib/evidence";
import { strToU8, zipSync } from "fflate";
function ReviewPack({ lesson, account }) {
  const [message, set] = useState("");
  const clips = new Map(account.info.recordings.map((r) => [r.id, r.blob]));
  const events = historyOf(account).filter(
    ({ type, payload: p }) =>
      type === "speaking_attempt" &&
      p.lesson > lesson - 10 &&
      p.lesson <= lesson &&
      clips.has(p.recordingId),
  );
  const [selected, choose] = useState([]);
  async function save() {
    try {
      const files = {
        "phieu.md": strToU8(listenerSheet(lesson <= 25 ? "N5" : "N4")),
      };
      for (const [i, id] of selected.entries()) {
        const blob = clips.get(id);
        const ext = blob.type.includes("mp4")
          ? "m4a"
          : blob.type.includes("ogg")
            ? "ogg"
            : blob.type.includes("wav")
              ? "wav"
              : "webm";
        files[
          "bai-" +
            events.find((e) => e.payload.recordingId === id).payload.lesson +
            "-" +
            (i + 1) +
            "." +
            ext
        ] = new Uint8Array(await blob.arrayBuffer());
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([zipSync(files, { level: 0 })], { type: "application/zip" }),
      );
      a.download = "nghe-bai-" + (lesson - 9) + "-" + lesson + ".zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      set("Đã tạo gói trên máy.");
    } catch {
      set("Chưa tạo được gói. Kiểm tra lại các bản ghi trên máy.");
    }
  }
  return (
    <details>
      <summary>
        Gửi người nghe · Bài {lesson - 9}–{lesson}
      </summary>
      <p>
        Chọn bản ghi muốn chia sẻ. Gói ZIP có âm thanh và phiếu trống. Bạn tự
        gửi tệp cho người nghe.
      </p>
      {!events.length && <p>Chưa có bản ghi của chặng này trên máy.</p>}
      {events.map(({ ts, payload: p }) => (
        <label key={p.recordingId}>
          <input
            type="checkbox"
            checked={selected.includes(p.recordingId)}
            onChange={(e) =>
              choose(
                e.target.checked
                  ? [...selected, p.recordingId]
                  : selected.filter((id) => id !== p.recordingId),
              )
            }
          />
          Bài {p.lesson} · {new Date(ts).toLocaleString("vi-VN")} ·{" "}
          {Math.round(p.durationMs / 1000)} giây
        </label>
      ))}
      <button disabled={!selected.length} onClick={save}>
        Xuất gói nghe và phiếu
      </button>
      <p role="status">{message}</p>
    </details>
  );
}

const tasks = [
  [1, 3, 4, 7, 6, 13, 14, 18],
  [10, 9, 5, 12, 11, 2],
  [1, 4, 16, 7, 18, 15],
  [1, 11, 12, 8, 18, 5],
  [1, 16, 10, 19, 3],
];
function PlayEvidence({ item, account, lesson, blob }) {
  const [url, set] = useState(""),
    [heard, listen] = useState(false);
  useEffect(() => {
    const link = URL.createObjectURL(blob);
    set(link);
    return () => URL.revokeObjectURL(link);
  }, [blob]);
  return (
    <>
      <audio
        style={{ width: "100%" }}
        controls
        preload="metadata"
        src={url || undefined}
        onEnded={() => listen(true)}
        aria-label="Bản ghi minh chứng"
      />
      {item.record.eligible ? (
        <button
          disabled={!heard}
          onClick={() =>
            account.save("can_do_confirmed", {
              actor: "self",
              lessonId: lesson,
              canDoId: item.id,
              recordingId: item.record.id,
              selfConfirmed: true,
            })
          }
        >
          Tôi đã nghe lại và nói được ý này
        </button>
      ) : (
        <p>
          Chưa đo được tiếng nói trong khoảng đầu. Thử nói ngay sau khi bật mic.
        </p>
      )}
    </>
  );
}
export function CanDo({ lesson, account, summary = false }) {
  const data = lot[lesson - 1];
  const [current, select] = useState(-1);
  if (!data?.patternCards) return null;
  const gate = lessonGate(data, historyOf(account));
  return (
    <details className="box">
      <summary>
        Phiếu Can-do · Bài {lesson} · {gate.state}
      </summary>
      <p>
        Tự nghe và xác nhận từng ý. Máy chỉ ước tính thời điểm có âm thanh từ
        lúc bắt đầu ghi.
      </p>
      <p>
        {gate.done}/{gate.items.length} ý ·{" "}
        {gate.free ? "Đã tự nhập vai" : "Cần hoàn thành tầng 3 không gợi ý"} ·{" "}
        {gate.check ? "Đã kiểm phản xạ" : "Cần kiểm 10 câu trong bài"}
      </p>
      {gate.state === "Đã qua" && <p>Kiểm lại sau 7 ngày để củng cố bài.</p>}
      {lesson % 10 === 0 && <ReviewPack lesson={lesson} account={account} />}
      {gate.items.map((item, i) => {
        const task = data.reflex[(data.canDoMap ?? tasks[lesson - 1])[i] - 1];
        const blob = account.info.recordings.find(
          (r) => r.id === item.record?.id,
        )?.blob;
        return (
          <div key={item.id}>
            <p>
              <strong>{item.status}</strong> · {item.action}
              {!blob ? " · chưa có bản ghi trên máy" : ""}
            </p>
            {!summary && (
              <button
                aria-expanded={i === current}
                onClick={() => select(i === current ? -1 : i)}
              >
                {i === current ? "Đóng lượt" : "Luyện ý " + (i + 1)}
              </button>
            )}
            {i === current && (
              <>
                <p className="jp" lang="ja">
                  {task.cue}
                </p>
                <Listen line={task.cue}>Nghe tình huống</Listen>
                <Studio
                  task="reflex"
                  canDoId={item.id}
                  account={account}
                  lesson={lesson}
                />
                {blob && (
                  <PlayEvidence
                    key={item.record.id}
                    {...{ item, account, lesson, blob }}
                  />
                )}
                {item.status === "Đã nói được" && (
                  <button
                    onClick={() =>
                      account.save("can_do_confirmed", {
                        lessonId: lesson,
                        canDoId: item.id,
                        actor: "self",
                        selfConfirmed: false,
                      })
                    }
                  >
                    Tôi muốn luyện lại ý này
                  </button>
                )}
              </>
            )}
          </div>
        );
      })}
    </details>
  );
}
