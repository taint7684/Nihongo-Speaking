import React, { useEffect, useRef, useState } from "react";
import { VOICEVOX_CREDIT } from "../data/voicevox.js";

export function VoiceCredit({ sentence = false }) {
  return <small className="voicevox-credit" lang="ja">
    {sentence ? "VOICEVOX:四国めたん" : VOICEVOX_CREDIT}
  </small>;
}

export default function ModelAudio({ urls, label = "Nghe mẫu", speed = 1, onFinished }) {
  const active = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState("");

  function stop() {
    const run = active.current;
    if (!run) return;
    active.current = null;
    run.controller.abort();
    run.audio.pause();
    if (run.url) URL.revokeObjectURL(run.url);
  }

  useEffect(() => () => stop(), []);

  async function play() {
    if (active.current) {
      stop();
      setPlaying(false);
      return;
    }
    const run = { controller: new AbortController(), audio: new Audio(), url: "" };
    active.current = run;
    setMessage("");
    setPlaying(true);

    async function playAt(index) {
      if (active.current !== run) return;
      if (run.url) URL.revokeObjectURL(run.url);
      if (index >= urls.length) {
        stop();
        setPlaying(false);
        onFinished?.();
        return;
      }
      try {
        const response = await fetch(urls[index], { signal: run.controller.signal });
        if (!response.ok || !response.headers.get("content-type")?.startsWith("audio/")) throw Error();
        const data = await response.blob();
        if (active.current !== run) return;
        run.url = URL.createObjectURL(data);
        run.audio.src = run.url;
        run.audio.playbackRate = speed;
        run.audio.onended = () => { void playAt(index + 1); };
        run.audio.onerror = handleError;
        await run.audio.play();
      } catch {
        handleError();
      }
    }

    function handleError() {
      if (active.current !== run) return;
      stop();
      setPlaying(false);
      setMessage("Chưa phát được audio. Nếu đang offline, hãy tải audio bài này trước.");
    }

    await playAt(0);
  }

  return <div className="model-audio">
    <button className="p3-secondary-button" type="button" disabled={urls.length === 0} onClick={play}>
      {playing ? "Dừng audio" : label}
    </button>
    {message && <p role="status">{message}</p>}
  </div>;
}
