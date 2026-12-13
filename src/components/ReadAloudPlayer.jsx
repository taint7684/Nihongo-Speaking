import React, { useEffect, useRef, useState, useCallback } from "react";

export default function ReadAloudPlayer({
  sentences,
  onSentenceChange,
  initialSentenceIndex = 0,
  initialRate = 1,
  initialVoice = null,
  showFurigana = true,
  onFinish
}) {
  const [playing, setPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(initialSentenceIndex);
  const [rate, setRate] = useState(initialRate);
  const [voice, setVoice] = useState(initialVoice);
  const [voices, setVoices] = useState([]);
  const [charIndex, setCharIndex] = useState(0);
  const [error, setError] = useState("");
  const utteranceRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const voicesLoadedRef = useRef(false);
  const sentenceStartCharRef = useRef(0);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = synthRef.current.getVoices();
      const jaVoices = availableVoices.filter((v) => v.lang.startsWith("ja"));
      setVoices(jaVoices);
      if (!voice && jaVoices.length > 0) {
        setVoice(jaVoices[0]);
      }
      voicesLoadedRef.current = true;
    };

    if (synthRef.current.onvoiceschanged !== undefined) {
      synthRef.current.onvoiceschanged = loadVoices;
    }
    loadVoices();

    return () => {
      synthRef.current.onvoiceschanged = null;
    };
  }, []);

  useEffect(() => {
    if (voice) {
      synthRef.current.getVoices().forEach((v) => {
        if (v.name === voice.name && v.lang === voice.lang) {
          setVoice(v);
        }
      });
    }
  }, [voice]);

  const speakSentence = useCallback((index) => {
    if (index < 0 || index >= sentences.length) {
      onFinish?.();
      return;
    }

    const sentence = sentences[index];
    const text = sentence.ja;

    if (!text.trim()) {
      setCurrentIndex(index + 1);
      speakSentence(index + 1);
      return;
    }

    if (!voicesLoadedRef.current || voices.length === 0) {
      setError("Trình duyệt không có giọng tiếng Nhật. Vui lòng cài đặt giọng ja-JP.");
      setPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = rate;
    utterance.voice = voice;

    utterance.onstart = () => {
      setPlaying(true);
      setCharIndex(0);
      sentenceStartCharRef.current = 0;
      onSentenceChange?.(index);
    };

    utterance.onboundary = (event) => {
      if (event.name === "word" || event.name === "sentence") {
        setCharIndex(event.charIndex);
      }
    };

    utterance.onend = () => {
      setPlaying(false);
      setCurrentIndex(index + 1);
      speakSentence(index + 1);
    };

    utterance.onerror = (event) => {
      if (event.error !== "interrupted" && event.error !== "canceled") {
        setError(`Lỗi đọc: ${event.error}`);
        setPlaying(false);
      }
    };

    utteranceRef.current = utterance;
    synthRef.current.speak(utterance);
  }, [sentences, rate, voice, onSentenceChange, onFinish]);

  const play = useCallback(() => {
    if (synthRef.current.paused) {
      synthRef.current.resume();
      setPlaying(true);
    } else if (!playing) {
      speakSentence(currentIndex);
    }
  }, [currentIndex, speakSentence, playing]);

  const pause = useCallback(() => {
    if (synthRef.current.speaking && !synthRef.current.paused) {
      synthRef.current.pause();
      setPlaying(false);
    }
  }, []);

  const stop = useCallback(() => {
    synthRef.current.cancel();
    setPlaying(false);
    setCharIndex(0);
  }, []);

  const seekToSentence = useCallback((index) => {
    const wasPlaying = playing;
    stop();
    setCurrentIndex(index);
    if (wasPlaying) {
      setTimeout(() => speakSentence(index), 50);
    }
  }, [playing, stop, speakSentence]);

  const seekRelative = useCallback((seconds) => {
    if (!utteranceRef.current || !playing) return;

    const currentSentence = sentences[currentIndex];
    if (!currentSentence) return;

    const totalChars = currentSentence.ja.length;
    const charsPerSecond = rate * 10;
    const charOffset = Math.round(seconds * charsPerSecond);
    const newCharIndex = Math.max(0, Math.min(totalChars, charIndex + charOffset));

    const wasPlaying = playing;
    stop();
    setCharIndex(newCharIndex);

    const newUtterance = new SpeechSynthesisUtterance(currentSentence.ja.slice(newCharIndex));
    newUtterance.lang = "ja-JP";
    newUtterance.rate = rate;
    newUtterance.voice = voice;

    newUtterance.onstart = () => {
      setPlaying(true);
      onSentenceChange?.(currentIndex);
    };

    newUtterance.onboundary = (event) => {
      if (event.name === "word" || event.name === "sentence") {
        setCharIndex(newCharIndex + event.charIndex);
      }
    };

    newUtterance.onend = () => {
      setPlaying(false);
      setCurrentIndex(currentIndex + 1);
      speakSentence(currentIndex + 1);
    };

    utteranceRef.current = newUtterance;
    if (wasPlaying) {
      synthRef.current.speak(newUtterance);
    }
  }, [currentIndex, charIndex, rate, voice, playing, stop, speakSentence, onSentenceChange]);

  const replay = useCallback(() => {
    speakSentence(currentIndex);
  }, [currentIndex, speakSentence]);

  useEffect(() => {
    return () => {
      synthRef.current.cancel();
    };
  }, []);

  const currentSentence = sentences[currentIndex] || null;
  const progress = sentences.length > 0 ? ((currentIndex) / sentences.length) * 100 : 0;

  return (
    <div className="read-aloud-player">
      <div className="player-header">
        <h3>Trình đọc lớn (ReadAloudPlayer)</h3>
        <div className="player-progress" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <span className="progress-text">{currentIndex + 1}/{sentences.length}</span>
      </div>

      {error && <div className="player-error" role="alert">{error}</div>}

      {currentSentence && (
        <div className="player-sentence" lang="ja">
          <ruby>
            {currentSentence.ja.split("").map((char, idx) => (
              <React.Fragment key={idx}>
                {char}
                {currentSentence.kana && idx < currentSentence.kana.length && (
                  <rt style={{ opacity: showFurigana ? 1 : 0 }}>{currentSentence.kana[idx]}</rt>
                )}
              </React.Fragment>
            ))}
            <rp>(</rp><rp>)</rp>
          </ruby>
          <p className="sentence-vi">{currentSentence.vi}</p>
        </div>
      )}

      <div className="player-controls">
        <div className="control-group">
          <button className="control-btn" onClick={() => seekRelative(-5)} disabled={!playing && currentIndex === 0} title="Lùi 5 giây (ước tính)">
            ⏪ -5s
          </button>
          <button className="control-btn primary" onClick={playing ? pause : play} disabled={currentIndex >= sentences.length}>
            {playing ? "⏸ Tạm dừng" : "▶ Phát"}
          </button>
          <button className="control-btn" onClick={replay} disabled={currentIndex >= sentences.length} title="Nghe lại từ đầu câu này">
            ↻ Lại
          </button>
          <button className="control-btn" onClick={() => seekRelative(5)} disabled={!playing && currentIndex >= sentences.length - 1} title="Tiến 5 giây (ước tính)">
            +5s ⏩
          </button>
        </div>

        <div className="control-group settings">
          <label>
            Tốc độ:
            <select value={rate} onChange={(e) => setRate(Number(e.target.value))}>
              <option value={0.75}>0.75×</option>
              <option value={1}>1.0×</option>
              <option value={1.25}>1.25×</option>
            </select>
          </label>
          <label>
            Giọng:
            <select value={voice?.name || ""} onChange={(e) => {
              const selected = voices.find((v) => v.name === e.target.value);
              if (selected) setVoice(selected);
            }}>
              {voices.map((v) => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="player-shortcuts">
        <kbd>Space</kbd> Phát/Tạm dừng •
        <kbd>←/→</kbd> ±5s •
        <kbd>R</kbd> Nghe lại •
        <kbd>1/2/3</kbd> Tốc độ
      </div>
    </div>
  );
}