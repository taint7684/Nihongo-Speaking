import clips from "../data/speaking-audio.json";
const clean = (text) => text.normalize("NFKC").trim().replace(/[\s。？！!?]+$/gu,"");
const normalized = new Map(Object.entries(clips).map(([line,url])=>[clean(line),url]));

let active;
export function stopSample() {
  active?.();
}

function announce(message) {
  if (typeof window.dispatchEvent === "function")
    window.dispatchEvent(new CustomEvent("sample-failure",{detail:message}));
}
export function speak(line, rate = 1, onEnd, report) {
  stopSample();
  announce("");
  const synth = window.speechSynthesis;
  let preferred = "";
  try {
    preferred = window.localStorage?.getItem("nihongo.voice") || "";
    if (!synth?.getVoices().some((v) => v.voiceURI === preferred && /^ja(?:[-_]|$)/i.test(v.lang)))
      preferred = "";
  } catch {
    preferred = "";
  }
  let audio, utterance, timer;
  const current = () => active === stop;
  function stop() {
    if (!current()) return;
    active = undefined;
    clearTimeout(timer);
    if (audio) {
      audio.onended = audio.onerror = audio.onplaying = null;
      audio.pause();
    }
    if (utterance) synth?.cancel();
    report?.("");
  }
  function finish() {
    if (!current()) return;
    stop();
    onEnd?.();
  }
  function fail(message) {
    if (!current()) return;
    if (url && !triedClip) {
      clearTimeout(timer);
      if (utterance) {
        utterance.onend = utterance.onstart = utterance.onerror = null;
        utterance = null;
        synth.cancel();
      }
      return playClip();
    }
    stop();
    (report || announce)(message);
  }
  active = stop;
  const missing =
    "Chưa có giọng Nhật. Trên Windows, vào Cài đặt → Thời gian & ngôn ngữ → Giọng nói, thêm Japanese rồi mở lại trình duyệt.";
  const blocked =
    "Chưa phát được. Kiểm tra âm lượng, quyền âm thanh của trang rồi bấm nghe lại.";
  function speech(retries = 8) {
    if (!current()) return;
    triedVoice = true;
    if (!synth || !window.SpeechSynthesisUtterance) return fail(missing);
    try {
      const voices = synth
        .getVoices()
        .filter((v) => /^ja(?:[-_]|$)/i.test(v.lang));
      if (!voices.length) {
        if (!retries) return fail(missing);
        timer = setTimeout(() => speech(retries - 1), 150);
        return;
      }
      utterance = new window.SpeechSynthesisUtterance(line);
      utterance.lang = "ja-JP";
      utterance.voice =
        voices.find((v) => v.voiceURI === preferred) ||
        voices.find((v) => v.localService) ||
        voices[0];
      utterance.rate = rate;
      utterance.onstart = () => {
        if (!current()) return;
        clearTimeout(timer);
        report?.("Đang đọc · " + utterance.voice.name);
      };
      utterance.onend = finish;
      utterance.onerror = () => fail(blocked);
      timer = setTimeout(() => fail(blocked), 4000);
      if (synth.paused) synth.resume();
      synth.speak(utterance);
    } catch {
      fail(blocked);
    }
  }
  report?.("Đang chuẩn bị âm thanh…");
  const url = Object.hasOwn(clips, line) ? clips[line] : normalized.get(clean(String(line)));
  let triedClip = false, triedVoice = false;
  function playClip() {
    triedClip = true;
    function fallback() {
      if (!current() || !audio) return;
      clearTimeout(timer);
      audio.onended = audio.onerror = audio.onplaying = null;
      audio.pause();
      audio = null;
      if (triedVoice) fail(blocked);
      else speech();
    }
    try {
      audio = new Audio(url);
      audio.muted = false;
      audio.volume = 1;
      audio.playbackRate = rate;
      audio.onended = finish;
      audio.onerror = fallback;
      audio.onplaying = () => {
        clearTimeout(timer);
        report?.("Giọng tổng hợp · VOICEVOX:四国めたん");
      };
      timer = setTimeout(fallback, 5000);
      audio.play().catch(fallback);
    } catch {
      if (audio) fallback();
      else if (triedVoice) fail(blocked);
      else speech();
    }
  }
  if (url && !preferred) playClip();
  else speech();
  return stop;
}
