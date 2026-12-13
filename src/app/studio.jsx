import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { speak } from "./kit";
import lot from "virtual:nihongo-course";
export { lot };
export const historyOf = (a) => a.info.study?.history || [];
export function HintText({ account, text, id }) {
  const [open, set] = useState(false);
  return (
    <button
      aria-expanded={open}
      onClick={() => {
        if (!open) account.save("lifeline_used", { id });
        set(!open);
      }}
    >
      {open ? text : "Xem nghĩa"}
    </button>
  );
}
export function Studio({
  line,
  account,
  lesson = 1,
  task = "practice",
  onText,
  onClip,
  onStart,
  onSilence,
}) {
  const [active, set] = useState(false),
    [clip, url] = useState(""),
    [status, show] = useState(""),
    [copy, setCopy] = useState(""),
    r = useRef({}),
    audio = useRef(null);
  function stop(cancel = false) {
    const v = r.current;
    clearTimeout(v.timer);
    clearInterval(v.monitor);
    v.ctx?.close().catch(() => {});
    v.ctx = null;
    v.cancel = cancel;
    if (v.rec?.state === "recording") v.rec.stop();
    v.stream?.getTracks().forEach((t) => t.stop());
    set(false);
  }
  async function start() {
    if (active) return stop();
    const v = r.current;
    if (v.busy) return;
    v.busy = true;
    try {
      show("Đang mở mic…");
      v.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (v.gone || document.hidden || !v.stream.active || v.cancelPending)
        return stop(true);
      const rec = (v.rec = new MediaRecorder(v.stream)),
        chunks = [],
        at = Date.now();
      v.cancel = false;
      set(true);
      show("Đang ghi · bấm để dừng");
      onStart?.();
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        if (v.gone || v.cancel) return;
        const blob = new Blob(chunks, { type: rec.mimeType });
        if (!blob.size) return show("Chưa có âm thanh. Hãy thử lại.");
        v.worker?.terminate();
        v.worker = null;
        v.blob = blob;
        setCopy("");
        if (v.url) URL.revokeObjectURL(v.url);
        url((v.url = URL.createObjectURL(blob)));
        show("Đã thu · nghe lại để so nhịp và độ dài âm.");
        onClip?.(blob, Date.now() - at);
        account.save("speaking_attempt", {
          taskType: task,
          topic: line || task,
          lesson,
          durationMs: Date.now() - at,
          onsetMs: null,
          pauses3s: 0,
          morasPerMin: null,
          engine: "recorder",
          criterion: "fluency",
          pausesMeasured: false,
        });
      };
      rec.start();
      if (onSilence) {
        try {
          const ctx = (v.ctx = new AudioContext()),
            meter = ctx.createAnalyser();
          ctx.createMediaStreamSource(v.stream).connect(meter);
          const samples = new Float32Array(meter.fftSize);
          let last = performance.now();
          v.monitor = setInterval(() => {
            meter.getFloatTimeDomainData(samples);
            if (samples.some((s) => Math.abs(s) > 0.035))
              last = performance.now();
            if (performance.now() - last >= 3000) {
              clearInterval(v.monitor);
              onSilence();
            }
          }, 150);
        } catch {
          onSilence();
        }
      }
      v.timer = setTimeout(
        () => stop(),
        ["speaking", "free-talk"].includes(task) ? 60000 : 240000,
      );
    } catch {
      stop(true);
      show(
        "Không mở được mic. Kiểm tra quyền mic hoặc nói ngoài và tự xác nhận.",
      );
    } finally {
      v.busy = false;
      v.cancelPending = false;
    }
  }
  async function transcribe() {
    const v = r.current,
      b = v.blob;
    try {
      show("Đang chuẩn bị Whisper. Lần đầu cần tải mô hình.");
      const ctx = new OfflineAudioContext(1, 1, 16000),
        buf = await ctx.decodeAudioData(await b.arrayBuffer());
      if (v.gone || v.blob !== b) return;
      v.worker?.terminate();
      const w = (v.worker = new Worker(
        new URL("../lib/whisper-worker.js", import.meta.url),
        { type: "module" },
      ));
      w.onerror = () => show("Không tải được Whisper. Hãy tự đối chiếu.");
      w.onmessage = ({ data: d }) => {
        if (d.status) return show(d.status);
        if (!d.text?.trim())
          return show("Chưa nghe rõ. Vẫn giữ bản ghi và bản chép.");
        setCopy(d.text);
        onText?.(d.text);
        show("Đã chép cục bộ.");
      };
      w.postMessage(buf.getChannelData(0));
    } catch {
      show("Không chép được. Bạn vẫn có thể nghe lại.");
    }
  }
  useEffect(() => {
    const v = r.current;
    v.gone = false;
    const hide = () => {
      if (document.hidden) {
        v.cancelPending = !!v.busy;
        stop();
        audio.current?.pause();
        window.speechSynthesis?.cancel();
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      v.gone = true;
      stop(true);
      v.worker?.terminate();
      if (v.url) URL.revokeObjectURL(v.url);
      window.speechSynthesis?.cancel();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  useEffect(() => {
    function key(e) {
      if (e.key === "Escape" && r.current.busy) {
        r.current.cancelPending = true;
        show("Đã hủy");
        return;
      }
      if (e.key === "Escape" && active) {
        stop(true);
        show("Đã hủy");
        return;
      }
      if (
        e.repeat ||
        e.target.closest("input,button,textarea,select,[contenteditable]")
      )
        return;
      if (task === "grammar" && !active) return;
      if (e.code === "Space" && task !== "reading") {
        e.preventDefault();
        start();
      }
      if (e.key === "Escape") {
        stop(true);
        show("Đã hủy");
      }
      if (e.key.toLowerCase() === "r" && line && task !== "reading")
        speak(line);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className="studio">
      <div className="row">
        <button
          onKeyDown={(e) => {
            if (e.key.toLowerCase() === "r" && line) speak(line);
          }}
          className="mic"
          aria-label={active ? "Dừng ghi" : "Bật mic"}
          onClick={start}
        >
          {active ? <Square /> : <Mic />}
        </button>
        <span role="status">{status || "Bấm mic để nói"}</span>
      </div>
      {clip && (
        <>
          <audio controls ref={audio} src={clip} />
          <div className="row">
            {line && (
              <button
                onClick={() =>
                  speak(line, 1, () =>
                    audio.current
                      ?.play()
                      .catch(() => show("Bấm phát để nghe bản ghi.")),
                  )
                }
              >
                So giọng · Mẫu → Bạn
              </button>
            )}
            <button onClick={transcribe}>Chép bằng Whisper trên máy</button>
          </div>
          {copy && <p lang="ja">{copy}</p>}
        </>
      )}
    </div>
  );
}
