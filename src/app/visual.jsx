import { useState, useEffect, useRef } from "react";
import { Maximize2 } from "lucide-react";
import { Scene, descriptions } from "./scene";
import {pictureSets} from "./picture-sets";
import { Modes, Listen } from "./kit";
import {legacyStudy} from "../lib/features";
import {pictureModes} from "../lib/evidence";
import { Studio, lot, HintText } from "./studio";
import curriculum from "../../config/curriculum.json";
function Timer() {
  const [n, set] = useState(30),
    [left, tick] = useState(30),
    [run, start] = useState(false);
  useEffect(() => {
    if (!run || !left) return;
    const id = setTimeout(() => tick(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, run]);
  return (
    <div className="row scene-timer">
      <select
        aria-label="Thời gian"
        value={n}
        onChange={(e) => {
          start(false);
          set(+e.target.value);
          tick(+e.target.value);
        }}
      >
        {[15, 30, 60, 240, 180, 120].map((t) => (
          <option key={t} value={t}>
            {t >= 120 ? t / 60 + " phút" : t + " giây"}
          </option>
        ))}
      </select>
      <button
        onClick={() => {
          if (!left) tick(n);
          start(!run || !left);
        }}
      >
        {!left ? "Bấm giờ lại" : run ? "Tạm dừng" : "Bấm giờ"} · {left}s
      </button>
    </div>
  );
}
export function Pictures({ lesson, account }) {
  const count=legacyStudy?5:descriptions.length;
  const [n, pick] = useState(legacyStudy?(lesson<=5?lesson:1):lesson<=5?lesson:Math.max(6,Math.ceil(lesson/2))),
    [level, set] = useState(0),
    ref = useRef(null);
  const [hint, showHint] = useState("");
  const scene = { description: descriptions[n - 1] },
    data = lot[n - 1], extra=pictureSets[n-6];
  const picture = <Scene lesson={n} />;
  const prompt = [
    "だれがいますか。どこですか。",
    "そのあと、どうなりましたか。",
    "どうおもいますか。どうしてですか。",
    "ともだちにせつめいしてください。",
  ][level];
  return (
    <div className="study">
      <div className="scene-tools">
        <select
          aria-label="Bộ ảnh"
          value={n}
          onChange={(e) => pick(+e.target.value)}
        >
          {curriculum.slice(0, count).map((c) => (
            <option key={c.lesson} value={c.lesson}>
              {c.lesson} · {pictureSets[c.lesson-6]?.[0]??c.goal}
            </option>
          ))}
        </select>
        <button onClick={() => pick((n % count) + 1)}>
          Ảnh tiếp →
        </button>
      </div>
      <div className="scene-layout">
        <button className="scene-open" onClick={() => ref.current.showModal()}>
          <div aria-hidden="true">{picture}</div>
          <span>
            <Maximize2 /> Phóng to ảnh
          </span>
        </button>
        <dialog className="zoom-scene" ref={ref}>
          {picture}
          <button autoFocus onClick={() => ref.current.close()}>
            Đóng ảnh
          </button>
        </dialog>
        <section className="box" key={n}>
          <h2 lang="ja">{extra?.[0]??curriculum[n - 1].situation_ja}</h2>
          <Modes
            items={pictureModes(legacyStudy?50:lesson)}
            index={level}
            change={set}
          />
          <p lang="ja" className="jp">
            {prompt}
          </p>
          <div className="row">
            <Listen line={prompt}>Nghe câu hỏi</Listen>
            <HintText
              key={level}
              account={account}
              text={scene.description}
              id={"pic" + n}
            />
          </div>
          <Studio
            key={"pic" + level}
            task="picture"
            onStart={() => showHint("")}
            onSilence={() => showHint(n + "-" + level)}
            lesson={lesson}
            account={account}
          />
          <Timer />
          <p>Thử kể cùng một chuyện trong 4, 3 rồi 2 phút.</p>
          {data && hint !== n + "-" + level && (
            <button
              onClick={() => {
                account.save("lifeline_used", { id: "pic" + n });
                showHint(n + "-" + level);
              }}
            >
              Gợi ý từ
            </button>
          )}
          {data && hint === n + "-" + level && (
            <div className="row">
              {(extra?extra[2].split(" ").map(ja=>({id:ja,ja})):data.vocab.slice(0, 4)).map((w) => (
                <Listen key={w.id} line={w.ja}>
                  {w.ja}
                </Listen>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
export function ReadAloudPlayer({ lesson, account }) {
  const data = lot[lesson - 1],
    lines = data.reading.text.match(/[^。]+。/g);
  const [i, pick] = useState(0),
    [paused, pause] = useState(false),
    [playing, set] = useState(false),
    [rate, speed] = useState(1),
    [voices, list] = useState([]),
    [voice, select] = useState(""),
    [word, show] = useState("");
  const synth = window.speechSynthesis,
    token = useRef(0);
  function stop() {
    token.current++;
    synth?.cancel();
    set(false);
    pause(false);
  }
  function toggle() {
    if (playing) {
      synth.pause();
      pause(true);
      set(false);
    } else if (paused) {
      synth.resume();
      pause(false);
      set(true);
    } else play(i);
  }
  function play(j) {
    stop();
    pick(j);
    if (!synth || !voices.length) return;
    const id = token.current,
      u = new SpeechSynthesisUtterance(lines[j]);
    u.lang = "ja-JP";
    u.rate = rate;
    u.voice = voices.find((v) => v.name === voice) || voices[0];
    u.onend = () => {
      if (id === token.current) {
        if (j + 1 < lines.length) play(j + 1);
        else set(false);
      }
    };
    u.onerror = () => {
      if (id === token.current) set(false);
    };
    set(true);
    synth.speak(u);
  }
  function jump(dir) {
    let j = i,
      t = 0;
    do {
      t += lines[j].length / (6 * rate);
      j += dir;
    } while (j > 0 && j < lines.length - 1 && t < 5);
    j = Math.max(0, Math.min(lines.length - 1, j));
    if (playing) play(j);
    else {
      stop();
      pick(j);
    }
  }
  useEffect(() => {
    function refresh() {
      list(synth?.getVoices().filter((v) => v.lang.startsWith("ja")) || []);
    }
    refresh();
    synth?.addEventListener("voiceschanged", refresh);
    function hide() {
      if (document.hidden) stop();
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      stop();
      synth?.removeEventListener("voiceschanged", refresh);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  useEffect(() => {
    function key(e) {
      if (e.target.closest("input,textarea,button,select")) return;
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      }
      if (e.key === "ArrowLeft") jump(-1);
      if (e.key === "ArrowRight") jump(1);
      if (e.key.toLowerCase() === "r") play(0);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className="study">
      <section className="box">
        <div className="row">
          <button disabled={!voices.length} onClick={toggle}>
            {playing ? "Tạm dừng" : paused ? "Tiếp tục" : "Phát"}
          </button>
          <button onClick={() => play(0)}>Nghe lại</button>
          <button onClick={() => jump(-1)}>−5s</button>
          <button onClick={() => jump(1)}>+5s</button>
          <small>ước tính theo câu</small>
          <select
            aria-label="Giọng Nhật"
            onChange={(e) => {
              stop();
              select(e.target.value);
            }}
          >
            {voices.map((v) => (
              <option key={v.voiceURI}>{v.name}</option>
            ))}
          </select>
          <select
            aria-label="Tốc độ"
            value={rate}
            onChange={(e) => {
              stop();
              speed(+e.target.value);
            }}
          >
            {[0.75, 1, 1.25].map((v) => (
              <option key={v} value={v}>
                {v}×
              </option>
            ))}
          </select>
        </div>
        {!voices.length && (
          <p>Máy chưa có giọng Nhật. Chọn từng câu để đọc bằng mắt.</p>
        )}
        {lines.map((l, j) => (
          <button
            key={j}
            className={"listline jp " + (j === i ? "current-line" : "")}
            lang="ja"
            onClick={() => play(j)}
          >
            {l}
          </button>
        ))}
        <div className="row">
          {data.vocab
            .filter((w) => data.reading.text.includes(w.ja))
            .map((w) => (
              <button key={w.id} onClick={() => show(w.vi)}>
                {w.ja}
              </button>
            ))}
          {word}
        </div>
        <p>{data.grammar.map((g) => g.label).join(" · ")}</p>
      </section>
      <section className="box">
        <h2>Đọc hiểu & kể lại</h2>
        <p lang="ja">{data.reading.question}</p>
        <details>
          <summary>Xem đáp án</summary>
          {data.reading.answer}
        </details>
        <Studio
          account={account}
          task="reading"
          lesson={lesson}
          line={lines[i]}
        />
        <button
          onClick={() =>
            lines.slice(0, 2).forEach((text, j) =>
              account.save("phrase_add", {
                id: "reading" + lesson + j,
                text,
              }),
            )
          }
        >
          Lưu hai câu đầu
        </button>
      </section>
    </div>
  );
}
