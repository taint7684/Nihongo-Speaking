import React, { useEffect, useRef, useState } from "react";
import Prototype from "./Prototype.jsx";

const VAD_THRESHOLD = 0.035;

function getRecordingType() {
  if (!window.MediaRecorder) return "";

  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

function getMicrophoneError(error) {
  if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
    return "Bạn chưa cấp quyền micro. Hãy cho phép quyền truy cập rồi thử lại.";
  }
  if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
    return "Không tìm thấy micro. Hãy kết nối micro và thử lại.";
  }
  if (error.name === "NotReadableError" || error.name === "TrackStartError") {
    return "Micro đang được ứng dụng khác sử dụng hoặc không thể khởi động.";
  }
  if (error.name === "SecurityError") {
    return "Trình duyệt chặn micro ở địa chỉ này. Hãy mở trang qua HTTPS hoặc localhost.";
  }
  return `Không thể mở micro: ${error.message || error.name}`;
}

function MicrophoneTest() {
  const [recording, setRecording] = useState(false);
  const [voiceDetected, setVoiceDetected] = useState(false);
  const [level, setLevel] = useState(0);
  const [recordingUrl, setRecordingUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("Micro chưa được bật.");
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const animationFrameRef = useRef(0);
  const recordingUrlRef = useRef("");

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        void audioContextRef.current.close();
      }
      if (recordingUrlRef.current) URL.revokeObjectURL(recordingUrlRef.current);
    };
  }, []);

  function monitorVoice(analyser) {
    const samples = new Float32Array(analyser.fftSize);
    const updateLevel = () => {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(
        samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length,
      );
      setLevel(Math.min(rms * 300, 100));
      setVoiceDetected(rms >= VAD_THRESHOLD);
      animationFrameRef.current = requestAnimationFrame(updateLevel);
    };
    updateLevel();
  }

  async function startRecording() {
    setErrorMessage("");
    setStatusMessage("Đang yêu cầu quyền micro…");

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Trình duyệt này không hỗ trợ truy cập micro.");
      }
      if (!window.MediaRecorder) {
        throw new Error("Trình duyệt này không hỗ trợ ghi âm.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      audioContext.createMediaStreamSource(stream).connect(analyser);
      monitorVoice(analyser);

      const mimeType = getRecordingType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks = [];
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          const url = URL.createObjectURL(blob);
          if (recordingUrlRef.current) URL.revokeObjectURL(recordingUrlRef.current);
          recordingUrlRef.current = url;
          setRecordingUrl(url);
          setStatusMessage("Bản ghi đã sẵn sàng để phát lại trên thiết bị này.");
        }
      };
      recorder.start();
      setRecording(true);
      setStatusMessage("Đang nghe. Hãy nói thử: こんにちは。");
    } catch (error) {
      cancelAnimationFrame(animationFrameRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        await audioContextRef.current.close();
      }
      audioContextRef.current = null;
      setStatusMessage("Chưa thể bắt đầu kiểm tra micro.");
      setErrorMessage(getMicrophoneError(error));
    }
  }

  async function stopRecording() {
    cancelAnimationFrame(animationFrameRef.current);
    setRecording(false);
    setVoiceDetected(false);
    setLevel(0);
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      await audioContextRef.current.close();
    }
    audioContextRef.current = null;
    setStatusMessage("Đã tắt micro.");
  }

  async function playTestTone() {
    setErrorMessage("");
    try {
      const audioContext = new AudioContext();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.frequency.value = 440;
      gain.gain.setValueAtTime(0.12, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.45);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.45);
      oscillator.onended = () => void audioContext.close();
    } catch (error) {
      setErrorMessage(`Không thể phát âm thanh thử: ${error.message || error.name}`);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Nihongo Speaking, trang chủ">
          <span className="brand-mark" aria-hidden="true">日</span>
          <span>Nihongo Speaking</span>
        </a>
        <span className="phase-label">P0 · THỬ THIẾT BỊ</span>
      </header>

      <section className="test-panel" aria-labelledby="page-title">
        <p className="eyebrow">MỘT BƯỚC NHỎ ĐỂ BẮT ĐẦU</p>
        <h1 id="page-title">Thử giọng nói</h1>
        <p className="intro">
          Kiểm tra micro, tín hiệu giọng nói và âm thanh ngay trên thiết bị.
          Bản ghi chỉ ở trong trình duyệt này, không được tải lên.
        </p>

        <div className="prompt-card">
          <span className="prompt-label">Nói thử câu này</span>
          <p lang="ja">こんにちは。</p>
          <span className="prompt-translation">Xin chào.</span>
        </div>

        <div className="mic-status" aria-live="polite">
          <div className="status-heading">
            <span className={`status-dot${recording ? " is-active" : ""}`} aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
          <div
            className="level-track"
            role="meter"
            aria-label="Mức tín hiệu micro"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={Math.round(level)}
          >
            <span style={{ width: `${level}%` }} />
          </div>
          <p className={`vad-result${voiceDetected ? " detected" : ""}`}>
            {!recording
              ? "Bắt đầu thử micro để kiểm tra giọng nói"
              : voiceDetected
                ? "Có tín hiệu giọng nói"
                : "Đang chờ giọng nói"}
          </p>
        </div>

        {errorMessage && (
          <p className="error-message" role="alert">{errorMessage}</p>
        )}

        <div className="controls">
          <button
            className={`primary-button${recording ? " recording" : ""}`}
            onClick={recording ? stopRecording : startRecording}
            type="button"
          >
            <span className="record-icon" aria-hidden="true" />
            {recording ? "Dừng ghi âm" : "Bắt đầu thử micro"}
          </button>
          <button className="secondary-button" onClick={playTestTone} type="button">
            Phát âm thanh thử
          </button>
        </div>

        {recordingUrl && (
          <section className="playback" aria-label="Phát lại bản ghi">
            <h2>Nghe lại bản ghi</h2>
            <audio controls src={recordingUrl}>
              Trình duyệt không hỗ trợ phát âm thanh.
            </audio>
          </section>
        )}

        <div className="note">
          <strong>Về phát hiện giọng nói</strong>
          <p>
            Đây là VAD thử nghiệm dựa trên độ lớn tín hiệu, không nhận dạng lời nói
            và không đánh giá phát âm. Ngưỡng có thể khác nhau tùy micro và môi trường.
          </p>
        </div>
        <p className="encouragement">Sai cũng được, cứ nói theo ý bạn.</p>
      </section>

      <footer>
        Quyền riêng tư: âm thanh được xử lý cục bộ và sẽ mất khi tải lại trang.
      </footer>
    </main>
  );
}

export default function App() {
  const isMicrophoneTest = window.location.pathname === "/mic-test";

  useEffect(() => {
    document.title = isMicrophoneTest
      ? "Thử giọng nói | Nihongo Speaking"
      : "Luyện nói tiếng Nhật | Nihongo Speaking";
  }, [isMicrophoneTest]);

  return isMicrophoneTest ? <MicrophoneTest /> : <Prototype />;
}
