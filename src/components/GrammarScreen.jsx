import React, { useState, useMemo } from "react";
import { grammarPoints } from "../data/grammarPoints.js";
import { generateExercisesForGrammarPoint } from "../data/grammarExercises.js";
import ModelAudio, { VoiceCredit } from "../components/ModelAudio.jsx";
import { getSupabaseClient, syncConfigured } from "../data/supabaseClient.js";

const MASTERY_THRESHOLD = 3;
const MASTERY_DAYS = [1, 3, 7];

function JapaneseRuby({ ja, kana, showFurigana = true }) {
  if (!showFurigana) return <span lang="ja">{ja}</span>;
  return (
    <ruby lang="ja">
      {ja}<rp>(</rp><rt>{kana}</rt><rp>)</rp>
    </ruby>
  );
}

function GrammarExplanation({ point, showFurigana, onMasteryChange }) {
  const [activeTab, setActiveTab] = useState("explanation");
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [mastery, setMastery] = useState(null);

  const exercises = useMemo(() => generateExercisesForGrammarPoint(point), [point.id]);
  const currentExercise = exercises[exerciseIndex];

  const loadMastery = async () => {
    if (!syncConfigured) return;
    try {
      const client = getSupabaseClient();
      const { data: session } = await client.auth.getSession();
      if (session?.session?.user) {
        const { data } = await client
          .from("grammar_mastery")
          .select("*")
          .eq("user_id", session.session.user.id)
          .eq("grammar_point_id", point.id)
          .single();
        if (data) setMastery(data);
      }
    } catch {}
  };

  React.useEffect(() => { loadMastery(); }, [point.id]);

  const handleAnswer = (selected) => {
    setAnswers((prev) => ({ ...prev, [exerciseIndex]: selected }));
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (exerciseIndex < exercises.length - 1) {
      setExerciseIndex(exerciseIndex + 1);
      setShowExplanation(false);
    }
  };

  const handleMasteryUpdate = async (correct) => {
    if (!syncConfigured || !onMasteryChange) return;
    try {
      const client = getSupabaseClient();
      const { data: session } = await client.auth.getSession();
      if (!session?.session?.user) return;

      const key = `${point.id}-${Date.now()}`;
      const { data: existing } = await client
        .from("grammar_mastery")
        .select("streak, last_correct_at")
        .eq("user_id", session.session.user.id)
        .eq("grammar_point_id", point.id)
        .single();

      let streak = existing?.streak ?? 0;
      let lastCorrect = existing?.last_correct_at ? new Date(existing.last_correct_at) : null;
      const now = new Date();

      if (correct) {
        if (lastCorrect) {
          const diffDays = Math.floor((now - lastCorrect) / (1000 * 60 * 60 * 24));
          if (diffDays >= 1 && diffDays <= 7) {
            streak = Math.min(streak + 1, MASTERY_THRESHOLD);
          } else if (diffDays > 7) {
            streak = 1;
          }
        } else {
          streak = 1;
        }
        lastCorrect = now;
      }

      await client.from("grammar_mastery").upsert({
        user_id: session.session.user.id,
        grammar_point_id: point.id,
        lesson: point.lesson,
        streak,
        last_correct_at: lastCorrect?.toISOString(),
        mastered: streak >= MASTERY_THRESHOLD,
        updated_at: now.toISOString()
      }, { onConflict: "user_id,grammar_point_id" });

      setMastery({ streak, mastered: streak >= MASTERY_THRESHOLD });
      onMasteryChange(point.id, streak >= MASTERY_THRESHOLD);
    } catch (e) {
      console.error("Mastery update failed:", e);
    }
  };

  const isMastered = mastery?.mastered ?? false;
  const streak = mastery?.streak ?? 0;

  return (
    <div className="grammar-explanation">
      <div className="grammar-header">
        <div>
          <span className="p2-kicker">{point.level} · BÀI {point.lesson}</span>
          <h2>{point.title}</h2>
        </div>
        <div className="grammar-mastery-badge">
          {isMastered ? (
            <span className="mastered">✓ Đã nắm ({streak}/{MASTERY_THRESHOLD})</span>
          ) : (
            <span className="learning">Đang học: {streak}/{MASTERY_THRESHOLD} đúng liên tiếp</span>
          )}
        </div>
      </div>

      <div className="grammar-tabs" role="tablist">
        <button role="tab" aria-selected={activeTab === "explanation"} className={activeTab === "explanation" ? "active" : ""} onClick={() => setActiveTab("explanation")}>Giải thích</button>
        <button role="tab" aria-selected={activeTab === "examples"} className={activeTab === "examples" ? "active" : ""} onClick={() => setActiveTab("examples")}>Ví dụ</button>
        <button role="tab" aria-selected={activeTab === "exercises"} className={activeTab === "exercises" ? "active" : ""} onClick={() => { setActiveTab("exercises"); setExerciseIndex(0); setAnswers({}); }}>Bài tập ({exercises.length})</button>
      </div>

      {activeTab === "explanation" && (
        <div className="grammar-content">
          <section className="surface-card">
            <h3>Công thức</h3>
            <pre className="grammar-formula">{point.formula}</pre>
          </section>

          <section className="surface-card">
            <h3>Giải thích</h3>
            <p>{point.explanation}</p>
          </section>

          <section className="surface-card">
            <h3>KHI NÀO dùng / KHI NÀO KHÔNG dùng</h3>
            <div className="usage-grid">
              <div className="usage-col when">
                <h4>✓ Dùng khi</h4>
                <ul>{point.usage.when.map((w, i) => <li key={i}>{w}</li>)}</ul>
              </div>
              <div className="usage-col when-not">
                <h4>✗ Không dùng khi</h4>
                <ul>{point.usage.whenNot.map((w, i) => <li key={i}>{w}</li>)}</ul>
              </div>
            </div>
          </section>

          <section className="surface-card">
            <h3>Lỗi hay gặp của người Việt</h3>
            {point.commonErrors.map((err, i) => (
              <div key={i} className="error-example">
                <div className="wrong">✗ {err.wrong}</div>
                <div className="correct">✓ {err.correct}</div>
                <div className="reason">→ {err.reason}</div>
              </div>
            ))}
          </section>
        </div>
      )}

      {activeTab === "examples" && (
        <div className="grammar-content">
          <section className="surface-card">
            <h3>Câu mẫu đời sống (3) + Công việc (1)</h3>
            {point.examples.map((ex, i) => (
              <div key={i} className="example-item">
                <p className="example-ja">
                  <JapaneseRuby ja={ex.ja} kana={ex.kana} showFurigana={showFurigana} />
                </p>
                <p className="example-vi">{ex.vi}</p>
                <p className="example-context">{ex.context}</p>
              </div>
            ))}
          </section>

          <section className="surface-card">
            <h3>Mini hội thoại</h3>
            {point.dialogue.map((turn, i) => (
              <div key={i} className="dialogue-turn">
                <span className="speaker">{turn.speaker}</span>
                <div>
                  <p className="dialogue-ja"><JapaneseRuby ja={turn.ja} kana={turn.kana} showFurigana={showFurigana} /></p>
                  <p className="dialogue-vi">{turn.vi}</p>
                </div>
              </div>
            ))}
          </section>

          <section className="surface-card speaking-task">
            <h3>Bài nói áp dụng</h3>
            <p>{point.speakingTask}</p>
            <VoiceComparison grammarPoint={point.id} />
          </section>
        </div>
      )}

      {activeTab === "exercises" && (
        <div className="grammar-content">
          {currentExercise && (
            <ExerciseCard
              exercise={currentExercise}
              index={exerciseIndex}
              total={exercises.length}
              answer={answers[exerciseIndex]}
              onAnswer={handleAnswer}
              onNext={handleNext}
              showExplanation={showExplanation}
              showFurigana={showFurigana}
              onMasteryUpdate={handleMasteryUpdate}
            />
          )}
          <div className="exercise-progress">
            {exercises.map((_, i) => (
              <span key={i} className={i === exerciseIndex ? "active" : i < exerciseIndex ? "done" : ""} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ExerciseCard({ exercise, index, total, answer, onAnswer, onNext, showExplanation, showFurigana, onMasteryUpdate }) {
  const isCorrect = answer === exercise.correct;
  const showResult = answer !== undefined;
  const [ordered, setOrdered] = useState(exercise.words ?? []);

  if (exercise.type === "multiple_choice") {
    return (
      <section className="surface-card exercise-card">
        <p className="exercise-meta">Câu {index + 1}/{total} · {exercise.grammarPoint}</p>
        <p className="exercise-question">{exercise.question}</p>
        <div className="mc-options">
          {exercise.options.map((opt, i) => (
            <button
              key={i}
              className={`mc-option ${showResult && opt === exercise.correct ? "correct" : showResult && opt === answer ? "wrong" : ""}`}
              disabled={showResult}
              onClick={() => !showResult && onAnswer(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
        {showResult && (
          <div className={`exercise-result ${isCorrect ? "correct" : "wrong"}`}>
            {isCorrect ? "✓ Đúng" : "✗ Sai"} - {exercise.explanation}
            <div className="exercise-actions">
              <button onClick={onNext} disabled={index === total - 1}>{index === total - 1 ? "Hoàn thành" : "Câu tiếp"}</button>
            </div>
          </div>
        )}
      </section>
    );
  }

  if (exercise.type === "fill_blank") {
    return (
      <section className="surface-card exercise-card">
        <p className="exercise-meta">Câu {index + 1}/{total} · {exercise.grammarPoint}</p>
        <p className="exercise-question">{exercise.question}</p>
        <div className="fill-sentence">
          {exercise.sentence.split("___").map((part, i) => (
            <React.Fragment key={i}>
              <span>{part}</span>
              {i < exercise.options.length && (
                <select
                  value={answer || ""}
                  onChange={(e) => !showResult && onAnswer(e.target.value)}
                  disabled={showResult}
                  className={showResult && answer === exercise.correct ? "correct" : showResult && answer !== exercise.correct ? "wrong" : ""}
                >
                  <option value="">— chọn —</option>
                  {exercise.options.map((opt, j) => <option key={j} value={opt}>{opt}</option>)}
                </select>
              )}
            </React.Fragment>
          ))}
        </div>
        {showResult && (
          <div className={`exercise-result ${isCorrect ? "correct" : "wrong"}`}>
            {isCorrect ? "✓ Đúng" : `✗ Sai. Đáp án: ${exercise.correct}`} - {exercise.explanation}
            <div className="exercise-actions"><button onClick={onNext} disabled={index === total - 1}>{index === total - 1 ? "Hoàn thành" : "Câu tiếp"}</button></div>
          </div>
        )}
      </section>
    );
  }

  if (exercise.type === "error_finding") {
    return (
      <section className="surface-card exercise-card">
        <p className="exercise-meta">Câu {index + 1}/{total} · {exercise.grammarPoint}</p>
        <p className="exercise-question">{exercise.question}</p>
        <p className="error-sentence">
          {exercise.sentence.split(exercise.errorPart).map((part, i) => (
            <React.Fragment key={i}>
              <span>{part}</span>
              {i < 1 && <span className="error-highlight">{exercise.errorPart}</span>}
            </React.Fragment>
          ))}
        </p>
        <div className="mc-options">
          {["Giữ nguyên", `Sửa: ${exercise.fix}`].map((opt, i) => (
            <button
              key={i}
              className={`mc-option ${showResult && i === 1 ? "correct" : showResult && i === 0 && answer === "Giữ nguyên" ? "wrong" : ""}`}
              disabled={showResult}
              onClick={() => !showResult && onAnswer(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
        {showResult && (
          <div className={`exercise-result ${isCorrect ? "correct" : "wrong"}`}>
            {isCorrect ? "✓ Đúng" : "✗ Sai"} - {exercise.explanation}
            <div className="exercise-actions"><button onClick={onNext} disabled={index === total - 1}>{index === total - 1 ? "Hoàn thành" : "Câu tiếp"}</button></div>
          </div>
        )}
      </section>
    );
  }

  if (exercise.type === "transformation") {
    return (
      <section className="surface-card exercise-card">
        <p className="exercise-meta">Câu {index + 1}/{total} · {exercise.grammarPoint}</p>
        <p className="exercise-question">{exercise.question}</p>
        <p className="original-sentence">Gốc: <JapaneseRuby ja={exercise.original} kana="" showFurigana={false} /></p>
        <input
          type="text"
          value={answer || ""}
          onChange={(e) => !showResult && onAnswer(e.target.value.trim())}
          disabled={showResult}
          placeholder="Nhập câu mới..."
          className={showResult && isCorrect ? "correct" : showResult && !isCorrect ? "wrong" : ""}
        />
        {showResult && (
          <div className={`exercise-result ${isCorrect ? "correct" : "wrong"}`}>
            {isCorrect ? "✓ Đúng" : `✗ Sai. Đáp án: ${exercise.correct}`} - {exercise.explanation}
            <div className="exercise-actions"><button onClick={onNext} disabled={index === total - 1}>{index === total - 1 ? "Hoàn thành" : "Câu tiếp"}</button></div>
          </div>
        )}
      </section>
    );
  }

  if (exercise.type === "sentence_order") {
    const currentAnswer = ordered.join("");

    return (
      <section className="surface-card exercise-card">
        <p className="exercise-meta">Câu {index + 1}/{total} · {exercise.grammarPoint}</p>
        <p className="exercise-question">{exercise.question}</p>
        <div className="word-bank">
          {ordered.map((word, i) => (
            <span key={i} className="word-token" onClick={() => !showResult && moveWord(i, i > 0 ? -1 : 1)}>{word}</span>
          ))}
        </div>
        <p className="current-order">Câu của bạn: <JapaneseRuby ja={currentAnswer} kana="" showFurigana={false} /></p>
        <div className="exercise-actions">
          <button onClick={() => !showResult && onAnswer(currentAnswer)} disabled={showResult || currentAnswer === exercise.correct}>
            Kiểm tra
          </button>
        </div>
        {showResult && (
          <div className={`exercise-result ${isCorrect ? "correct" : "wrong"}`}>
            {isCorrect ? "✓ Đúng" : `✗ Sai. Đáp án: ${exercise.correct}`} - {exercise.explanation}
            <div className="exercise-actions"><button onClick={onNext} disabled={index === total - 1}>{index === total - 1 ? "Hoàn thành" : "Câu tiếp"}</button></div>
          </div>
        )}
      </section>
    );
  }

  if (exercise.type === "situation_to_sentence") {
    return (
      <section className="surface-card exercise-card">
        <p className="exercise-meta">Câu {index + 1}/{total} · {exercise.grammarPoint}</p>
        <p className="exercise-question">{exercise.question}</p>
        <input
          type="text"
          value={answer || ""}
          onChange={(e) => !showResult && onAnswer(e.target.value.trim())}
          disabled={showResult}
          placeholder="Nhập câu tiếng Nhật..."
          className={showResult && isCorrect ? "correct" : showResult && !isCorrect ? "wrong" : ""}
        />
        {showExplanation && <p className="hint">Gợi ý: {exercise.hint}</p>}
        <button className="p3-secondary-button" onClick={() => setShowExplanation(true)} disabled={showExplanation}>Hiện gợi ý</button>
        {showResult && (
          <div className={`exercise-result ${isCorrect ? "correct" : "wrong"}`}>
            {isCorrect ? "✓ Đúng" : `✗ Sai. Đáp án mong đợi: ${exercise.expected}`} - {exercise.explanation}
            <div className="exercise-actions"><button onClick={onNext} disabled={index === total - 1}>{index === total - 1 ? "Hoàn thành" : "Câu tiếp"}</button></div>
          </div>
        )}
      </section>
    );
  }

  return <p>Loại bài tập chưa hỗ trợ: {exercise.type}</p>;
}

function VoiceComparison({ grammarPoint }) {
  const [takes, setTakes] = useState([]);
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setTakes((prev) => [...prev, { id: Date.now(), url }]);
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch (e) {
      alert("Không thể truy cập micro: " + e.message);
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setRecording(false);
  };

  return (
    <section className="surface-card voice-compare-mini">
      <h4>Ghi âm kiểm tra phát âm</h4>
      <button className={recording ? "recording" : ""} onClick={recording ? stopRecording : startRecording}>
        {recording ? "⏹ Dừng" : "🎤 Ghi âm"}
      </button>
      <div className="takes">
        {takes.map((take) => (
          <div key={take.id} className="take">
            <audio controls src={take.url} />
            <button onClick={() => setTakes((prev) => prev.filter((t) => t.id !== take.id))}>Xóa</button>
          </div>
        ))}
      </div>
    </section>
  );
}

export function GrammarScreen({ lesson, onLessonChange }) {
  const [showFurigana, setShowFurigana] = useState(lesson <= 25);
  const points = grammarPoints.filter((gp) => gp.lesson === lesson);
  const [selectedPointId, setSelectedPointId] = useState(points[0]?.id);

  const handleMasteryChange = (pointId, mastered) => {
    console.log("Mastery updated:", pointId, mastered);
  };

  return (
    <div className="grammar-screen">
      <section className="grammar-banner">
        <div>
          <span className="p2-kicker">NGỮ PHÁP N5–N4</span>
          <h2>Bài {lesson}: Nắm vững từng điểm, dùng được khi nói</h2>
        </div>
        <button className="p5-furigana-toggle" onClick={() => setShowFurigana(!showFurigana)}>
          Furigana {showFurigana ? "bật" : "tắt"}
        </button>
      </section>

      <div className="grammar-lesson-picker">
        <label>
          <span>Chọn bài</span>
          <select value={lesson} onChange={(e) => onLessonChange(Number(e.target.value))}>
            {Array.from({ length: 50 }, (_, i) => i + 1).map((l) => (
              <option key={l} value={l}>Bài {l}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grammar-points-list">
        {points.map((point) => (
          <button
            key={point.id}
            className={selectedPointId === point.id ? "active" : ""}
            onClick={() => setSelectedPointId(point.id)}
          >
            <span className="point-number">{point.id}</span>
            <span className="point-title">{point.title}</span>
          </button>
        ))}
      </div>

      {selectedPointId && (
        <GrammarExplanation
          point={grammarPoints.find((p) => p.id === selectedPointId)}
          showFurigana={showFurigana}
          onMasteryChange={handleMasteryChange}
        />
      )}
    </div>
  );
}

export default GrammarScreen;