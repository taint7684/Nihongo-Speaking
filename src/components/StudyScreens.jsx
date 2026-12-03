import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Rating } from "ts-fsrs";
import { lessonCatalog, sentences } from "../data/courseContent.js";
import {
  answerQuestion,
  getActiveSession,
  getStudySnapshot,
  startSession,
} from "../data/studyStore.js";

const sentenceById = new Map(sentences.map((sentence) => [sentence.id, sentence]));
const SyncPanel = lazy(() => import("./SyncPanel.jsx"));
const P5ProgressPanel = lazy(() =>
  import("../features/p5/P5Screens.jsx").then((module) => ({
    default: module.P5ProgressPanel,
  })),
);

const ratings = [
  { value: Rating.Again, label: "Chưa nhớ", detail: "Cần học lại" },
  { value: Rating.Hard, label: "Khó", detail: "Nhớ nhưng chậm" },
  { value: Rating.Good, label: "Đúng", detail: "Nhớ được" },
  { value: Rating.Easy, label: "Dễ", detail: "Phản xạ tốt" },
];

const lessonStatusLabels = {
  learning: "Đang học",
  passed: "Đã qua",
  mastered: "Chắc",
};

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Đã xảy ra lỗi khi lưu tiến độ.";
}

function SessionModePicker({ mode, onChange, disabled }) {
  return (
    <div className="p3-mode-picker" aria-label="Chọn kiểu luyện tập">
      <button
        aria-pressed={mode === "lesson"}
        className={mode === "lesson" ? "p3-mode-button active" : "p3-mode-button"}
        disabled={disabled}
        onClick={() => onChange("lesson")}
        type="button"
      >
        Phản xạ theo bài
      </button>
      <button
        aria-pressed={mode === "review"}
        className={mode === "review" ? "p3-mode-button active" : "p3-mode-button"}
        disabled={disabled}
        onClick={() => onChange("review")}
        type="button"
      >
        Ôn câu đến hạn
      </button>
    </div>
  );
}

export function ReflexScreen({ studyReady, studyError, initialMode = "lesson" }) {
  const [mode, setMode] = useState(initialMode);
  const [lesson, setLesson] = useState(1);
  const [session, setSession] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [busy, setBusy] = useState(false);
  const [emptyMessage, setEmptyMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => setMode(initialMode), [initialMode]);

  useEffect(() => {
    if (!studyReady) return undefined;
    let cancelled = false;
    getActiveSession()
      .then((activeSession) => {
        if (cancelled || !activeSession) return;
        setSession(activeSession);
        setMode(activeSession.mode);
        if (activeSession.mode === "lesson") setLesson(activeSession.lesson);
      })
      .catch((error) => {
        if (!cancelled) setErrorMessage(getErrorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [studyReady]);

  useEffect(() => {
    if (!session || session.status !== "active" || revealed) return undefined;
    const timer = window.setTimeout(() => {
      if (countdown <= 1) {
        setCountdown(0);
        setRevealed(true);
      } else {
        setCountdown(countdown - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, revealed, session]);

  const currentSentence = useMemo(() => {
    if (!session || session.status !== "active") return null;
    return sentenceById.get(session.questionIds[session.currentIndex]) ?? null;
  }, [session]);

  async function beginSession() {
    setBusy(true);
    setErrorMessage("");
    setEmptyMessage("");
    try {
      const nextSession = await startSession(mode, Number(lesson));
      if (!nextSession) {
        setSession(null);
        setEmptyMessage("Hiện chưa có câu đến hạn. Tiến độ ôn tập đã được lưu trên thiết bị này.");
        return;
      }
      setSession(nextSession);
      setMode(nextSession.mode);
      if (nextSession.mode === "lesson") setLesson(nextSession.lesson);
      setRevealed(false);
      setCountdown(5);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function rateAnswer(rating) {
    if (!session || !currentSentence) return;
    setBusy(true);
    setErrorMessage("");
    try {
      const updatedSession = await answerQuestion(
        session.id,
        currentSentence.id,
        rating,
      );
      setSession(updatedSession);
      setRevealed(false);
      setCountdown(5);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  if (!studyReady) {
    return (
      <section className="surface-card p3-card">
        <p className="p3-kicker">DỮ LIỆU HỌC TẬP CỤC BỘ</p>
        <p role={studyError ? "alert" : "status"}>
          {studyError || "Đang khởi tạo IndexedDB…"}
        </p>
      </section>
    );
  }

  const active = session?.status === "active";
  const total = session?.questionIds.length ?? 0;

  return (
    <div className="p3-study-layout">
      <section className="surface-card p3-card">
        <div className="p3-card-heading">
          <div>
            <p className="p3-kicker">PHẢN XẠ · FSRS · LƯU TRÊN THIẾT BỊ</p>
            <h2>{active ? "Nói câu trả lời thành tiếng" : "Chọn một lượt luyện"}</h2>
          </div>
          {active && <span className="p3-count-pill">{session.currentIndex + 1}/{total}</span>}
        </div>

        <SessionModePicker mode={mode} onChange={setMode} disabled={active || busy} />
        {mode === "lesson" && (
          <label className="p3-lesson-select">
            <span>Bài muốn luyện</span>
            <select
              disabled={active || busy}
              onChange={(event) => setLesson(Number(event.target.value))}
              value={lesson}
            >
              {lessonCatalog.filter((item) => item.lesson > 0).map((item) => (
                <option key={item.lesson} value={item.lesson}>
                  Bài {item.lesson} · {item.title}
                </option>
              ))}
            </select>
          </label>
        )}

        {active && currentSentence && (
          <div className="p3-question" aria-live="polite">
            <span className="p3-kicker">
              {session.mode === "lesson" ? `BÀI ${session.lesson}` : "CÂU ĐẾN HẠN"}
              {" · "}CÂU {session.currentIndex + 1}/{total}
            </span>
            <p className="p3-situation" lang="ja">{currentSentence.situation_ja}</p>
            <p className="p3-cue">{currentSentence.vi}</p>
            {!revealed ? (
              <div className="p3-timer" role="status">
                <strong>{countdown}</strong>
                <span>giây để tự nói câu trả lời, rồi xem câu mẫu</span>
                <button className="p3-secondary-button" onClick={() => setRevealed(true)} type="button">
                  Hiện câu mẫu
                </button>
              </div>
            ) : (
              <div className="p3-answer">
                <p lang="ja">{currentSentence.ja}</p>
                <span lang="ja">{currentSentence.kana}</span>
              </div>
            )}
            {revealed && (
              <div className="p3-rating-section">
                <p>Tự đánh giá lượt nói của bạn:</p>
                <div className="p3-rating-grid">
                  {ratings.map((item) => (
                    <button
                      className="p3-rating-button"
                      disabled={busy}
                      key={item.value}
                      onClick={() => rateAnswer(item.value)}
                      type="button"
                    >
                      <b>{item.label}</b><small>{item.detail}</small>
                    </button>
                  ))}
                </div>
                <small className="p3-honesty-note">
                  Ứng dụng không thu âm hay tự chấm phát âm. “Khó”, “Đúng” và “Dễ” được tính là nhớ được.
                </small>
              </div>
            )}
          </div>
        )}

        {session?.status === "completed" && (
          <div className="p3-outcome" role="status">
            <p className="p3-kicker">ĐÃ LƯU PHIÊN HỌC</p>
            <h3>
              {session.outcome.score}/{session.outcome.total}
              {session.mode === "lesson" ? " lượt tự đánh giá nhớ được" : " câu đã ôn"}
            </h3>
            {session.mode === "lesson" && (
              <p>
                {session.outcome.passed
                  ? `Bài ${session.lesson}: ${lessonStatusLabels[session.outcome.lessonStatus]}.`
                  : `Chưa đạt ngưỡng 8/10 cho Bài ${session.lesson}. Bạn có thể luyện lại.`}
              </p>
            )}
            <button className="p3-primary-button" disabled={busy} onClick={beginSession} type="button">
              Bắt đầu lượt mới
            </button>
          </div>
        )}

        {!active && !session?.status && (
          <div className="p3-start-panel">
            <p>
              {mode === "lesson"
                ? "10 câu trong bài; đạt từ 8/10 lượt tự đánh giá nhớ được để qua bài."
                : "Ôn tối đa 10 câu đến hạn theo lịch FSRS."}
            </p>
            <button className="p3-primary-button" disabled={busy} onClick={beginSession} type="button">
              {busy ? "Đang lưu…" : mode === "lesson" ? "Bắt đầu phản xạ" : "Bắt đầu ôn tập"}
            </button>
          </div>
        )}

        {emptyMessage && <p className="p3-inline-status" role="status">{emptyMessage}</p>}
        {errorMessage && <p className="p3-inline-error" role="alert">{errorMessage}</p>}
      </section>

      <aside className="p3-side-note">
        <p className="p3-kicker">LUYỆN NÓI, KHÔNG CHẤM PHÁT ÂM</p>
        <h3>Sai cũng được, cứ nói theo ý bạn.</h3>
        <p>
          Tình huống và câu gợi nhớ hiện bằng chữ vì audio mẫu VOICEVOX chưa có.
          Dữ liệu phiên, lịch ôn và tiến độ được lưu trong IndexedDB trên thiết bị.
        </p>
        {active && (
          <p className="p3-save-state" role="status">
            Tiến độ lượt hiện tại được lưu sau mỗi câu; có thể tải lại để tiếp tục.
          </p>
        )}
      </aside>
    </div>
  );
}

export function ProgressScreen({ studyReady, studyError, onStartReview }) {
  const [snapshot, setSnapshot] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!studyReady) return undefined;
    let cancelled = false;
    getStudySnapshot()
      .then((data) => {
        if (!cancelled) setSnapshot(data);
      })
      .catch((error) => {
        if (!cancelled) setErrorMessage(getErrorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [studyReady]);

  if (!studyReady) {
    return (
      <section className="surface-card p3-card">
        <p role={studyError ? "alert" : "status"}>
          {studyError || "Đang tải tiến độ từ IndexedDB…"}
        </p>
      </section>
    );
  }
  if (errorMessage) return <p className="p3-inline-error" role="alert">{errorMessage}</p>;
  if (!snapshot) return <p className="p3-inline-status" role="status">Đang tải tiến độ…</p>;

  return (
    <div className="p3-progress-layout">
      <section className="progress-banner p3-progress-banner">
        <div>
          <p className="screen-kicker">TIẾN ĐỘ LƯU TRÊN THIẾT BỊ</p>
          <h2>Chậm rãi mà đều đặn.</h2>
          <p>{snapshot.completedSessions} phiên đã hoàn thành · {snapshot.totalCards} câu trong lịch ôn.</p>
        </div>
        <div className="p3-due-summary">
          <strong>{snapshot.dueCount}</strong>
          <span>câu đến hạn</span>
          <button className="p3-primary-button" onClick={onStartReview} type="button">
            Ôn tập ngay
          </button>
        </div>
      </section>

      <section className="surface-card p3-lessons-card">
        <div className="p3-card-heading">
          <div><p className="p3-kicker">TRẠNG THÁI BÀI HỌC</p><h2>Tiến độ 5 bài hiện có</h2></div>
        </div>
        <div className="p3-lesson-status-list">
          {snapshot.lessonStates.map((item) => {
            const lesson = lessonCatalog.find((entry) => entry.lesson === item.lesson);
            return (
              <article className="p3-lesson-status" key={item.lesson}>
                <span className="p3-lesson-number">B{String(item.lesson).padStart(2, "0")}</span>
                <div>
                  <b>{lesson?.title}</b>
                  <small>
                    {item.status === "passed" && item.masteryDueAt
                      ? `Kiểm tra lại từ ${new Intl.DateTimeFormat("vi-VN").format(item.masteryDueAt)}`
                      : item.status === "mastered"
                        ? "Đã kiểm tra lại sau 7 ngày"
                        : "Cần đạt ít nhất 8/10 lượt tự đánh giá nhớ được"}
                  </small>
                </div>
                <span className={`p3-status-pill ${item.status}`}>{lessonStatusLabels[item.status]}</span>
              </article>
            );
          })}
        </div>
      </section>

      {snapshot.recentSessions.length > 0 && (
        <section className="surface-card p3-history-card">
          <p className="p3-kicker">CÁC PHIÊN GẦN ĐÂY</p>
          <ul>
            {snapshot.recentSessions.map((item) => (
              <li key={item.id}>
                <span>
                  {item.mode === "lesson" ? `Phản xạ · Bài ${item.lesson}` : "Ôn tập"}
                  {" · "}{item.outcome.score}/{item.outcome.total}
                </span>
                <time dateTime={item.completedAt.toISOString()}>
                  {new Intl.DateTimeFormat("vi-VN").format(item.completedAt)}
                </time>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Suspense fallback={<p className="p3-inline-status" role="status">Đang tải tiến độ P5…</p>}>
        <P5ProgressPanel />
      </Suspense>
      <Suspense fallback={<p className="p3-inline-status" role="status">Đang tải phần đồng bộ…</p>}>
        <SyncPanel />
      </Suspense>
      <p className="honesty-note">
        Điểm là tự đánh giá khả năng nhớ câu; ứng dụng không nhận dạng lời nói hoặc chấm phát âm.
      </p>
    </div>
  );
}
