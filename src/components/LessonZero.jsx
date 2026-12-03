import React, { useState } from "react";
import VoiceComparison from "./VoiceComparison.jsx";
import {
  kanaRows,
  nasalKana,
  pitchExamples,
  soundLessons,
  voicedKanaRows,
  yoonKana,
} from "../data/phonetics.js";

const scripts = [
  { id: "hiragana", label: "Hiragana" },
  { id: "katakana", label: "Katakana" },
];

function KanaGrid({ script, selectedKana, onSelect }) {
  const rows = [...kanaRows, ...voicedKanaRows];

  return (
    <div className="kana-grid-wrap">
      {rows.map((row) => (
        <div className="kana-row" key={`${script}-${row.sound}-${row.hiragana[0]}`}>
          <span className="kana-row-label">{row.sound}</span>
          {row[script].map((kana, index) => (
            <button
              aria-pressed={selectedKana === kana}
              className={kana && selectedKana === kana ? "kana-cell selected" : "kana-cell"}
              disabled={!kana}
              key={`${row.sound}-${index}`}
              onClick={() => onSelect(kana, row.romaji[index])}
              type="button"
            >
              {kana}
            </button>
          ))}
        </div>
      ))}
      <div className="kana-row special-kana-row">
        <span className="kana-row-label">n</span>
        <button
          aria-pressed={selectedKana === nasalKana[script]}
          className={selectedKana === nasalKana[script] ? "kana-cell selected" : "kana-cell"}
          onClick={() => onSelect(nasalKana[script], "n")}
          type="button"
        >
          {nasalKana[script]}
        </button>
        <span className="kana-cell empty-cell" aria-hidden="true" />
        <span className="kana-cell empty-cell" aria-hidden="true" />
        <span className="kana-cell empty-cell" aria-hidden="true" />
        <span className="kana-cell empty-cell" aria-hidden="true" />
      </div>
    </div>
  );
}

function KanaPractice() {
  const [script, setScript] = useState("hiragana");
  const [selected, setSelected] = useState({ kana: "あ", romaji: "a" });

  function chooseScript(nextScript) {
    setScript(nextScript);
    setSelected({
      kana: nextScript === "hiragana" ? "あ" : "ア",
      romaji: "a",
    });
  }

  return (
    <>
      <div className="p2-segmented" role="tablist" aria-label="Chọn bảng chữ">
        {scripts.map((item) => (
          <button
            aria-selected={script === item.id}
            className={script === item.id ? "p2-segment active" : "p2-segment"}
            key={item.id}
            onClick={() => chooseScript(item.id)}
            role="tab"
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="kana-practice-layout">
        <div>
          <KanaGrid
            onSelect={(kana, romaji) => setSelected({ kana, romaji })}
            script={script}
            selectedKana={selected.kana}
          />
          <div className="yoon-strip">
            <strong>Âm ghép nhỏ</strong>
            <div className="yoon-list">
              {yoonKana.flat().map((hiragana) => {
                const kana = script === "hiragana"
                  ? hiragana
                  : [...hiragana].map((char) => String.fromCharCode(char.charCodeAt(0) + 0x60)).join("");
                return <span lang="ja" key={kana}>{kana}</span>;
              })}
            </div>
          </div>
        </div>
        <aside className="kana-focus" aria-live="polite">
          <span className="p2-kicker">ÂM ĐANG CHỌN</span>
          <strong lang="ja">{selected.kana}</strong>
          <span className="kana-romaji">{selected.romaji}</span>
          <p>Đọc chậm, giữ khẩu hình thoải mái và phát âm liền một nhịp.</p>
        </aside>
      </div>
    </>
  );
}

function SpecialSounds() {
  return (
    <div className="sound-topic-list">
      {soundLessons.map((lesson) => (
        <article className="sound-topic-card" key={lesson.id}>
          <div className="sound-topic-heading">
            <span className="sound-topic-icon" aria-hidden="true">{lesson.title === "Âm ngắt っ" ? "っ" : lesson.title === "Âm ん" ? "ん" : lesson.title === "Âm ghép" ? "ゃ" : "ー"}</span>
            <div><h3>{lesson.title}</h3><p>{lesson.summary}</p></div>
          </div>
          <div className="sound-example-list">
            {lesson.examples.map((example) => (
              <div className="sound-example" key={example.ja}>
                <ruby lang="ja">{example.ja}<rp>(</rp><rt>{example.kana}</rt><rp>)</rp></ruby>
                <span>{example.vi}</span>
                <small>{example.note}</small>
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function PitchPractice() {
  return (
    <div className="pitch-layout">
      <section className="pitch-intro">
        <span className="pitch-mark" aria-hidden="true">高 ↘ 低</span>
        <h3>Nghe đường cao độ, không nhấn như dấu tiếng Việt.</h3>
        <p>
          Pitch accent là độ cao của mora trong từ. Ví dụ dưới đây theo giọng Tokyo;
          giọng vùng miền có thể khác. Chưa dùng đường cao độ này để chấm điểm.
        </p>
      </section>
      <div className="pitch-examples">
        {pitchExamples.map((example) => (
          <article className="pitch-example" key={example.meaning}>
            <span className="pitch-pattern">{example.pattern}</span>
            <div>
              <ruby lang="ja">{example.ja}<rp>(</rp><rt>{example.kana}</rt><rp>)</rp></ruby>
              <span>{example.meaning}</span>
            </div>
            <small>{example.note}</small>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function LessonZero() {
  const [section, setSection] = useState("kana");
  const [warmupStarted, setWarmupStarted] = useState(false);

  return (
    <div className="lesson-zero">
      <section className="warmup-card">
        <div className="warmup-copy">
          <span className="p2-kicker">KHỞI ĐỘNG KHẨU HÌNH</span>
          <h2>Mở miệng vừa phải, đọc chậm.</h2>
          <p>Thả lỏng hàm; đọc あ・い・う・え・お rõ và đều, không cần nói to.</p>
          {warmupStarted && (
            <p className="warmup-sequence" lang="ja" aria-live="polite">あ ・ い ・ う ・ え ・ お</p>
          )}
        </div>
        <button className="p2-action-button" onClick={() => setWarmupStarted(!warmupStarted)} type="button">
          {warmupStarted ? "Ẩn chuỗi âm" : "Bắt đầu khởi động"}
        </button>
      </section>

      <div className="p2-tabs" role="tablist" aria-label="Nội dung Bài 0">
        <button aria-selected={section === "kana"} className={section === "kana" ? "p2-tab active" : "p2-tab"} onClick={() => setSection("kana")} role="tab" type="button">Hiragana & Katakana</button>
        <button aria-selected={section === "sounds"} className={section === "sounds" ? "p2-tab active" : "p2-tab"} onClick={() => setSection("sounds")} role="tab" type="button">Âm đặc biệt</button>
        <button aria-selected={section === "pitch"} className={section === "pitch" ? "p2-tab active" : "p2-tab"} onClick={() => setSection("pitch")} role="tab" type="button">Pitch accent</button>
      </div>

      <section className="surface-card p2-content-card">
        {section === "kana" && <KanaPractice />}
        {section === "sounds" && <SpecialSounds />}
        {section === "pitch" && <PitchPractice />}
      </section>

      <VoiceComparison />
    </div>
  );
}
