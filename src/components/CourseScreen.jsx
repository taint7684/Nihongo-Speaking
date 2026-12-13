import React, { useMemo, useState } from "react";
import { lessonCatalog, references, sentences } from "../data/curriculum.js";
import LessonZero from "./LessonZero.jsx";
import VoiceComparison from "./VoiceComparison.jsx";
import ModelAudio, { VoiceCredit } from "./ModelAudio.jsx";
import SubstitutionPanel from "./SubstitutionPanel.jsx";
import { getReferenceAudio, getSentenceAudio } from "../data/voicevox.js";
import { markShadowingComplete } from "../features/p5/workflowStore.js";

const shadowingStages = [
  {
    id: 1,
    title: "Nghe toàn câu",
    instruction: "Nghe mẫu một lượt để nắm nhịp và ngữ điệu, chưa cần nhại theo.",
  },
  {
    id: 2,
    title: "Nghe cụm, nhại lại",
    instruction: "Nghe từng cụm ngắn rồi nhại lại ngay, giữ nhịp vừa phải.",
  },
  {
    id: 3,
    title: "Shadowing liền mạch",
    instruction: "Nói theo sát câu mẫu, không dừng để dịch trong đầu.",
  },
];

function JapaneseRuby({ ja, kana, showFurigana = true }) {
  if (!showFurigana) return <span lang="ja">{ja}</span>;
  return (
    <ruby lang="ja">
      {ja}<rp>(</rp><rt>{kana}</rt><rp>)</rp>
    </ruby>
  );
}

function LessonPicker({ selectedLesson, onSelect }) {
  return (
    <label className="p3-lesson-select">
      <span>Chọn bài học</span>
      <select value={selectedLesson} onChange={(event) => onSelect(Number(event.target.value))}>
      {lessonCatalog.map((lesson) => (
        <option key={lesson.lesson} value={lesson.lesson}>Bài {lesson.lesson} · {lesson.title}</option>
      ))}
      </select>
    </label>
  );
}

function Translation({ lesson, children }) {
  if (lesson <= 10) return <p className="p2-vietnamese">{children}</p>;
  return <details className="p2-vietnamese"><summary>Gợi ý tiếng Việt</summary>{children}</details>;
}

function SentenceCard({ sentence, showFurigana }) {
  const audioUrl = getSentenceAudio(sentence);
  return (
    <article className="p2-sentence-card">
      <div className="p2-sentence-meta">
        <span>{sentence.id}</span>
        <span>{sentence.situation_ja}</span>
      </div>
      <p className="p2-japanese-sentence">
        <JapaneseRuby ja={sentence.ja} kana={sentence.kana} showFurigana={showFurigana} />
      </p>
      <Translation lesson={sentence.lesson}>{sentence.vi}</Translation>
      <div className="p2-sentence-footer">
        <div className="p2-tags">
          {sentence.grammar.map((item) => <span key={item}>{item}</span>)}
        </div>
        {audioUrl && <div>
          <ModelAudio urls={[audioUrl]} label="Nghe câu" />
          <VoiceCredit sentence />
        </div>}
      </div>
    </article>
  );
}

function SentencesPanel({ lessonSentences, showFurigana }) {
  const [query, setQuery] = useState("");
  const filteredSentences = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) return lessonSentences;
    return lessonSentences.filter((sentence) =>
      [sentence.ja, sentence.kana, sentence.vi, sentence.situation_ja]
        .some((value) => value.toLocaleLowerCase().includes(normalizedQuery)),
    );
  }, [lessonSentences, query]);

  return (
    <section className="p2-sentences-panel" aria-label="Câu giao tiếp">
      <div className="p2-list-heading">
        <div>
          <span className="p2-kicker">CÂU GIAO TIẾP · {lessonSentences[0]?.level}</span>
          <h3>{lessonSentences.length} câu trong bài</h3>
        </div>
        <label className="p2-search">
          <span className="visually-hidden">Tìm câu</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm câu hoặc tình huống"
            type="search"
            value={query}
          />
        </label>
      </div>
      <div className="p2-sentence-list">
        {filteredSentences.map((sentence) => (
          <SentenceCard key={sentence.id} sentence={sentence} showFurigana={showFurigana} />
        ))}
        {filteredSentences.length === 0 && (
          <p className="p2-empty-state">Không tìm thấy câu phù hợp trong bài này.</p>
        )}
      </div>
    </section>
  );
}

function ReferencePanel({ reference, showFurigana }) {
  return (
    <div className="p2-reference-layout">
      <section className="surface-card p2-reference-card">
        <div className="p2-card-heading">
          <div>
            <span className="p2-kicker">REFERENCE · {reference.id} · DRAFT</span>
            <h3>{reference.situation_ja}</h3>
          </div>
          <span className="p2-content-type">{{ dialogue: "Hội thoại", model_phrase: "Câu mẫu", short_speech: "Bài nói ngắn" }[reference.ref_type]}</span>
        </div>
        <div className="p2-script">
          {reference.script.map((turn, index) => (
            <article className="p2-script-turn" key={`${reference.id}-${index}`}>
              <span className={turn.speaker === "A" ? "p2-speaker" : "p2-speaker alternate"}>
                {turn.speaker}
              </span>
              <div>
                <p className="p2-japanese-sentence"><JapaneseRuby ja={turn.ja} kana={turn.kana} showFurigana={showFurigana} /></p>
                <Translation lesson={reference.lesson}>{turn.vi}</Translation>
              </div>
            </article>
          ))}
        </div>
        <p className="p2-draft-note">Nội dung do dự án biên soạn, trạng thái DRAFT chờ rà soát.</p>
      </section>
      <section className="surface-card p2-guide-card" aria-label="Hướng dẫn giao tiếp">
        <span className="p2-kicker">LESSON COMMUNICATION GUIDE</span>
        <h3>Giao tiếp trong tình huống này</h3>
        <div className="p2-guide-section">
          <span>01</span><div><b>Bài này học về gì?</b><p>{reference.guide.what_to_learn}</p></div>
        </div>
        <div className="p2-guide-section">
          <span>02</span><div><b>Giao tiếp như thế nào?</b><p>{reference.guide.how_to_communicate}</p></div>
        </div>
        <div className="p2-guide-section tip">
          <span>03</span><div><b>Mẹo thực tế</b><p>{reference.guide.tips}</p></div>
        </div>
      </section>
    </div>
  );
}

function ShadowingPanel({ reference, lessonSentences, showFurigana }) {
  const [stage, setStage] = useState(1);
  const [part, setPart] = useState(0);
  const [listened, setListened] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const currentStage = shadowingStages.find((item) => item.id === stage);
  const supportingSentence = lessonSentences[0];
  const clips = getReferenceAudio(reference);
  const urls = clips.map(({ url }) => url);
  const stageReady = stage === 2 ? listened.filter((item) => item.startsWith("2:")).length === clips.length
    : listened.includes(String(stage));

  function markListened() {
    const key = stage === 2 ? `2:${part}` : String(stage);
    setListened((previous) => [...new Set([...previous, key])]);
  }

  async function completeStage() {
    const next = [...new Set([...completed, stage])];
    setSaving(true);
    setNotice("");
    try {
      if (next.length === shadowingStages.length) await markShadowingComplete(reference.lesson);
      setCompleted(next);
      if (next.length === shadowingStages.length) setNotice("Đã hoàn thành và lưu đủ ba nấc shadowing.");
      else if (stage < shadowingStages.length) setStage(stage + 1);
    } catch {
      setNotice("Chưa lưu được tiến độ. Hãy thử lại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p2-shadowing-layout">
      <section className="surface-card p2-shadowing-card">
        <div className="p2-card-heading">
          <div>
            <span className="p2-kicker">SHADOWING · 3 NẤC</span>
            <h3>{currentStage.title}</h3>
          </div>
          <span className="p2-content-type">Bài {reference.lesson}</span>
        </div>
        <div className="p2-stage-list" role="tablist" aria-label="Ba nấc shadowing">
          {shadowingStages.map((item) => (
            <button
              aria-selected={stage === item.id}
              className={stage === item.id ? "p2-stage active" : "p2-stage"}
              key={item.id}
              onClick={() => setStage(item.id)}
              role="tab"
              type="button"
            >
              <span>{completed.includes(item.id) ? "✓" : item.id}</span><b>{item.title}</b>
            </button>
          ))}
        </div>
        <div className="p2-stage-instruction">
          <p>{currentStage.instruction}</p>
          <div className="p2-model-line">
            <span className="p2-kicker">CÂU MẪU · DRAFT</span>
            <p className="p2-japanese-sentence">
              {stage === 2 && clips[part] ? <span lang="ja">{clips[part].text}</span>
                : reference.script.map((line, index) => (
                  <React.Fragment key={index}>
                    {index > 0 && <br />}
                    <JapaneseRuby ja={line.ja} kana={line.kana} showFurigana={showFurigana} />
                  </React.Fragment>
                ))}
            </p>
            <span>{supportingSentence.situation_ja}</span>
          </div>
        </div>
        <div className="p2-audio-block">
          {clips.length > 0 ? <>
            <ModelAudio key={`${stage}:${part}`} label={stage === 2 ? "Nghe cụm này" : "Nghe toàn đoạn"}
              urls={stage === 2 ? [clips[part].url] : urls} speed={stage === 2 ? 0.85 : 1}
              onFinished={markListened} />
            <VoiceCredit />
            {stage === 2 && <div className="controls">
              <button className="p3-secondary-button" disabled={part === 0} type="button" onClick={() => setPart(part - 1)}>Cụm trước</button>
              <span>{part + 1}/{clips.length}</span>
              <button className="p3-secondary-button" disabled={part + 1 === clips.length} type="button" onClick={() => setPart(part + 1)}>Cụm tiếp</button>
            </div>}
            <button className="p3-primary-button" type="button" disabled={!stageReady || saving || completed.includes(stage)} onClick={completeStage}>
              {completed.includes(stage) ? "Đã hoàn thành nấc" : "Hoàn thành nấc này"}
            </button>
          </> : <p role="status">Chưa có audio mẫu cho bài này.</p>}
          {notice && <p role="status">{notice}</p>}
        </div>
      </section>
      <div className="p2-warmup-and-record">
        <section className="p2-warmup-inline">
          <span className="p2-kicker">KHỞI ĐỘNG KHẨU HÌNH</span>
          <h3>Nói chậm, miệng không mở quá to.</h3>
          <p>Thả lỏng hàm; đọc あ・い・う・え・お trong một nhịp thoải mái.</p>
        </section>
        <VoiceComparison />
      </div>
    </div>
  );
}

function OfflineAudio({ reference, sentences }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const urls = [...getReferenceAudio(reference).map(({ url }) => url), ...sentences.map(getSentenceAudio).filter(Boolean)];

  async function download() {
    setBusy(true);
    try {
      const cache = await caches.open("nihongo-study-audio-v1");
      for (const url of urls) {
        if (await cache.match(url)) continue;
        const response = await fetch(url);
        if (!response.ok || !response.headers.get("content-type")?.startsWith("audio/")) throw Error();
        await cache.put(url, response);
      }
      setStatus("Đã lưu audio bài này trên thiết bị.");
    } catch {
      setStatus("Chưa tải đủ audio. Hãy kiểm tra kết nối rồi bấm lại.");
    } finally {
      setBusy(false);
    }
  }

  return urls.length > 0 && import.meta.env.PROD && "serviceWorker" in navigator && "caches" in window && (
    <div>
      <button className="p3-secondary-button" type="button" disabled={busy} onClick={download}>
        {busy ? "Đang tải audio…" : "Tải audio cho bài này để nghe offline"}
      </button>
      {status && <p role="status">{status}</p>}
    </div>
  );
}

export default function CourseScreen({ lessonNumber, onLessonChange, initialTab = "sentences" }) {
  const [localSelectedLesson, setLocalSelectedLesson] = useState(1);
  const selectedLesson = lessonNumber ?? localSelectedLesson;
  const [activeTab, setActiveTab] = useState(initialTab);
  const [furigana, setFurigana] = useState(null);
  const showFurigana = furigana?.lesson === selectedLesson ? furigana.show : selectedLesson <= 25;
  const lesson = lessonCatalog.find((item) => item.lesson === selectedLesson) ?? lessonCatalog[0];
  const lessonSentences = sentences.filter((sentence) => sentence.lesson === selectedLesson);
  const reference = references.find((item) => item.lesson === selectedLesson);

  function chooseLesson(lessonNumber) {
    if (onLessonChange) onLessonChange(lessonNumber);
    else setLocalSelectedLesson(lessonNumber);
    setActiveTab(lessonNumber === 0 ? "sounds" : "sentences");
  }

  return (
    <div className="p2-course">
      <section className="p2-course-banner">
        <div>
          <span className="p2-kicker">BÀI 0–50</span>
          <h2>Học bằng cách nói thành lời.</h2>
          <p>1.000 câu giao tiếp, Bài 0 về âm và 50 Reference kèm hướng dẫn.</p>
        </div>
        <span className="p2-draft-badge">NỘI DUNG DRAFT</span>
      </section>

      <LessonPicker onSelect={chooseLesson} selectedLesson={selectedLesson} />

      <section className="p2-current-lesson">
        <div>
          <span className="p2-kicker">{selectedLesson === 0 ? "BÀI NỀN TẢNG" : `BÀI ${String(selectedLesson).padStart(2, "0")} · ${lessonSentences[0]?.level}`}</span>
          <h2>{lesson.title}</h2>
          <p>{lesson.subtitle}</p>
        </div>
        <span className="p2-sentence-count">
          {selectedLesson === 0 ? "Âm & khẩu hình" : `${lessonSentences.length} câu giao tiếp`}
        </span>
      </section>

      {selectedLesson === 0 ? (
        <LessonZero />
      ) : (
        <>
          <button type="button" className="p5-furigana-toggle" aria-pressed={showFurigana}
            onClick={() => setFurigana({ lesson: selectedLesson, show: !showFurigana })}>
            Furigana {showFurigana ? "bật" : "tắt"}
          </button>
          <OfflineAudio key={selectedLesson} reference={reference} sentences={lessonSentences} />
          <div className="p2-tabs" role="tablist" aria-label={`Nội dung bài ${selectedLesson}`}>
            <button aria-selected={activeTab === "sentences"} className={activeTab === "sentences" ? "p2-tab active" : "p2-tab"} onClick={() => setActiveTab("sentences")} role="tab" type="button">Câu giao tiếp ({lessonSentences.length})</button>
            <button aria-selected={activeTab === "reference"} className={activeTab === "reference" ? "p2-tab active" : "p2-tab"} onClick={() => setActiveTab("reference")} role="tab" type="button">Reference & Guide</button>
            <button aria-selected={activeTab === "shadowing"} className={activeTab === "shadowing" ? "p2-tab active" : "p2-tab"} onClick={() => setActiveTab("shadowing")} role="tab" type="button">Shadowing 3 nấc</button>
            <button aria-selected={activeTab === "substitution"} className={activeTab === "substitution" ? "p2-tab active" : "p2-tab"} onClick={() => setActiveTab("substitution")} role="tab" type="button">Thay thế mẫu</button>
          </div>
          {activeTab === "sentences" && <SentencesPanel lessonSentences={lessonSentences} showFurigana={showFurigana} />}
          {activeTab === "reference" && <ReferencePanel reference={reference} showFurigana={showFurigana} />}
          {activeTab === "shadowing" && (
            <ShadowingPanel key={selectedLesson} lessonSentences={lessonSentences} reference={reference} showFurigana={showFurigana} />
          )}
          {activeTab === "substitution" && <SubstitutionPanel key={selectedLesson} lesson={selectedLesson} sentences={lessonSentences} />}
        </>
      )}
    </div>
  );
}
