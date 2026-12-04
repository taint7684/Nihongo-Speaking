import React, { useEffect, useState } from "react";
import { canStartAssessment, speakingAssessments } from "../data/speakingAssessments.js";
import VoiceComparison from "./VoiceComparison.jsx";

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function formatTarget([min, max]) {
  return min === max ? formatTime(min) : `${formatTime(min)}–${formatTime(max)}`;
}

function Prompt({ line, furigana }) {
  return <p className="p2-japanese-sentence" lang="ja">
    {furigana ? <ruby>{line.ja}<rp>(</rp><rt>{line.kana}</rt><rp>)</rp></ruby> : line.ja}
  </p>;
}

function AssessmentRun({ assessment, onExit }) {
  const [stage, setStage] = useState("reflex");
  const [index, setIndex] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [reflex, setReflex] = useState([]);
  const [durations, setDurations] = useState({});
  const [checked, setChecked] = useState([]);
  const [furigana, setFurigana] = useState(assessment.level === "N5");
  const timed = startedAt !== null;

  useEffect(() => {
    if (startedAt === null) return undefined;
    const timer = window.setInterval(() => setElapsed(Math.floor((performance.now() - startedAt) / 1000)), 250);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  function startTimer() {
    setElapsed(0);
    setStartedAt(performance.now());
  }

  function finishReflex(answered) {
    const seconds = (performance.now() - startedAt) / 1000;
    setReflex([...reflex, answered && seconds <= assessment.reflexSeconds]);
    setStartedAt(null);
    if (index + 1 === assessment.reflex.length) {
      setIndex(0);
      setStage("monologue");
    } else setIndex(index + 1);
  }

  function finishSpeaking() {
    setDurations({ ...durations, [stage]: Math.floor((performance.now() - startedAt) / 1000) });
    setStartedAt(null);
    setIndex(0);
    setStage(stage === "monologue" ? "dialogue" : "results");
  }

  return (
    <div>
      <h3>Bài kiểm tra nói {assessment.level}</h3>
      <button type="button" className="p5-furigana-toggle" aria-pressed={furigana} onClick={() => setFurigana(!furigana)}>
        Furigana {furigana ? "bật" : "tắt"}
      </button>
      {stage === "reflex" && (
        <div>
          <h4>Phản xạ · Câu {index + 1}/{assessment.reflex.length}</h4>
          <p>Nói thành tiếng rồi đánh dấu ngay khi bạn bắt đầu trả lời. Mục tiêu trong {assessment.reflexSeconds} giây.</p>
          {timed ? <>
            <Prompt line={assessment.reflex[index]} furigana={furigana} />
            <p><time>{elapsed} giây</time></p>
            <button type="button" className="p3-primary-button" onClick={() => finishReflex(true)}>Tôi đã bắt đầu trả lời</button>
            <button type="button" className="p3-secondary-button" onClick={() => finishReflex(false)}>Bỏ qua câu</button>
          </> : <button type="button" className="p3-primary-button" onClick={startTimer}>Hiện câu hỏi</button>}
        </div>
      )}
      {stage === "monologue" && (
        <div>
          <h4>Nói một mình</h4>
          <p>{assessment.monologue}</p>
          <p>Mục tiêu {formatTarget(assessment.monologueSeconds)}. Bạn có thể ghi âm để tự nghe lại trước khi sang phần hội thoại.</p>
          {timed ? <>
            <p>Đã nói <time>{formatTime(elapsed)}</time></p>
            <button type="button" className="p3-primary-button" onClick={finishSpeaking}>Sang hội thoại</button>
          </> : <button type="button" className="p3-primary-button" onClick={startTimer}>Bắt đầu tính giờ</button>}
          <VoiceComparison />
        </div>
      )}
      {stage === "dialogue" && (
        <div>
          <h4>Hội thoại</h4>
          <p>{assessment.dialogue.situation}</p>
          <p>{assessment.dialogue.goal} Mục tiêu {formatTarget(assessment.dialogueSeconds)}.</p>
          {timed ? <>
            <p>Lượt {index + 1}/{assessment.dialogue.turns.length} · <time>{formatTime(elapsed)}</time></p>
            <Prompt line={assessment.dialogue.turns[index]} furigana={furigana} />
            {index + 1 < assessment.dialogue.turns.length
              ? <button type="button" className="p3-primary-button" onClick={() => setIndex(index + 1)}>Lượt tiếp theo</button>
              : <button type="button" className="p3-primary-button" onClick={finishSpeaking}>Xem kết quả</button>}
          </> : <button type="button" className="p3-primary-button" onClick={startTimer}>Bắt đầu hội thoại</button>}
        </div>
      )}
      {stage === "results" && (
        <div>
          <h4>Kết quả tự đánh giá</h4>
          <ul>
            <li>Phản xạ {reflex.filter(Boolean).length}/{reflex.length} lượt tự báo bắt đầu đúng thời gian.</li>
            <li>Nói một mình {formatTime(durations.monologue)} · Mục tiêu {formatTarget(assessment.monologueSeconds)}.</li>
            <li>Hội thoại {formatTime(durations.dialogue)} · Mục tiêu {formatTarget(assessment.dialogueSeconds)}.</li>
          </ul>
          <fieldset>
            <legend>Đánh dấu những gì bạn làm được</legend>
            {assessment.checklist.map((item) => (
              <p key={item}><label>
                <input type="checkbox" checked={checked.includes(item)} onChange={(event) => {
                  setChecked(event.target.checked ? [...checked, item] : checked.filter((value) => value !== item));
                }} /> {item}
              </label></p>
            ))}
          </fieldset>
        </div>
      )}
      <p><button type="button" className="p3-secondary-button" onClick={onExit}>
        {stage === "results" ? "Về danh sách bài kiểm tra" : "Thoát lượt kiểm tra"}
      </button></p>
    </div>
  );
}

export default function SpeakingAssessment({ lessonStates }) {
  const [active, setActive] = useState(null);
  return (
    <section className="surface-card p3-card" aria-labelledby="speaking-assessment">
      <h2 id="speaking-assessment">Kiểm tra nói N5 và N4</h2>
      <p>Bài kiểm tra nội bộ gồm phản xạ, nói một mình và hội thoại. Kết quả dựa trên thời gian và tự đánh giá.</p>
      {active ? <AssessmentRun assessment={active} onExit={() => setActive(null)} /> :
        <div className="controls">{speakingAssessments.map((assessment) => (
          <div key={assessment.level}>
            <button type="button" className="p3-primary-button" disabled={!canStartAssessment(assessment, lessonStates)}
              onClick={() => setActive(assessment)}>
              Bắt đầu {assessment.level}
            </button>
            <p>Mở khi Bài {assessment.lesson} đạt “Đã qua”.</p>
          </div>
        ))}</div>}
    </section>
  );
}
