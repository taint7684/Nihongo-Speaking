import React, { useEffect, useRef, useState } from "react";

function getRecordingMimeType() {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

export default function VoiceComparison() {
  const [recording, setRecording] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [status, setStatus] = useState("Bản ghi được giữ tạm trong trình duyệt này.");
  const [error, setError] = useState("");
  const [takes, setTakes] = useState([]);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const urlsRef = useRef(new Set());
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.onstop = null;
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  async function startRecording() {
    setRequesting(true);
    setError("");
    setStatus("Đang yêu cầu quyền micro…");

    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        throw new Error("Trình duyệt này chưa hỗ trợ ghi âm bằng micro.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const mimeType = getRecordingMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks = [];
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (chunks.length === 0) {
          setStatus("Không nhận được dữ liệu âm thanh; hãy thử ghi lại.");
          return;
        }
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        urlsRef.current.add(url);
        setTakes((previous) => [
          ...previous,
          { id: previous.length + 1, url },
        ]);
        setStatus("Đã lưu lượt ghi trong bộ nhớ của tab này.");
      };
      recorder.start();
      setRecording(true);
      setStatus("Đang ghi âm. Hãy nói câu mẫu một cách thoải mái.");
    } catch (recordingError) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setStatus("Chưa thể bắt đầu ghi âm.");
      setError(recordingError.message || recordingError.name);
    } finally {
      setRequesting(false);
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") {
      setRecording(false);
      return;
    }
    recorder.stop();
    setRecording(false);
  }

  function clearTakes() {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current.clear();
    setTakes([]);
    setStatus("Đã xóa các lượt ghi khỏi bộ nhớ của tab.");
  }

  return (
    <section className="voice-compare-card" aria-labelledby="voice-compare-title">
      <div className="voice-compare-heading">
        <div>
          <p className="p2-kicker">GHI ÂM & SO LƯỢT NÓI</p>
          <h3 id="voice-compare-title">Nghe lại giọng của bạn</h3>
        </div>
        <span className="local-audio-tag">Chỉ lưu trong tab</span>
      </div>
      <p className="voice-compare-description">
        Ghi vài lượt rồi phát lại để tự nghe nhịp và độ rõ. Không có điểm phát âm
        hay phân tích tự động.
      </p>
      <div className="voice-compare-controls">
        <button
          className={recording ? "p2-record-button is-recording" : "p2-record-button"}
          disabled={requesting}
          onClick={recording ? stopRecording : startRecording}
          type="button"
        >
          <span aria-hidden="true" />
          {requesting ? "Đang xin quyền…" : recording ? "Dừng ghi âm" : "Ghi một lượt"}
        </button>
        {takes.length > 0 && (
          <button className="p2-clear-button" onClick={clearTakes} type="button">
            Xóa lượt ghi
          </button>
        )}
      </div>
      <p className="voice-status" aria-live="polite">{status}</p>
      {error && <p className="voice-error" role="alert">{error}</p>}
      {takes.length > 0 && (
        <div className="voice-takes">
          {takes.map((take) => (
            <div className="voice-take" key={take.id}>
              <span>Lượt {take.id}</span>
              <audio controls src={take.url}>Trình duyệt không hỗ trợ phát âm thanh.</audio>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
