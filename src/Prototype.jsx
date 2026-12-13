import React, { useState } from "react";
import CourseScreen from "./components/CourseScreen.jsx";
import { ProgressScreen, ReflexScreen } from "./components/StudyScreens.jsx";
import { getActiveSession, getStudySnapshot, initializeStudyData } from "./data/studyStore.js";
import { lessonCatalog, sentences } from "./data/curriculum.js";
import P5Screens from "./features/p5/P5Screens.jsx";
import { getAllLessonWorkflows, isStepFiveComplete, isStepFourComplete } from "./features/p5/workflowStore.js";

const screens = [
  { id: "today", label: "Hôm nay", icon: "home" },
  { id: "lesson", label: "Bài học", icon: "book" },
  { id: "reflex", label: "Phản xạ", icon: "spark" },
  { id: "speaking", label: "Tự nói", icon: "mic" },
  { id: "conversation", label: "Hội thoại", icon: "chat" },
  { id: "progress", label: "Tiến bộ", icon: "chart" },
];

const screenTitles = {
  today: ["Hôm nay", "Bắt đầu bằng một câu tiếng Nhật."],
  lesson: ["Bài học", "Luyện từng bước, nói thành lời."],
  reflex: ["Phản xạ", "Nói câu trả lời, tự đánh giá và lưu lịch ôn offline."],
  speaking: ["Tự nói", "Bốn level nói theo 50 Reference của lộ trình."],
  conversation: ["Hội thoại", "Nhập vai theo kịch bản Reference hoặc luyện Mission với AI tùy chọn."],
  progress: ["Tiến bộ", "Theo dõi lịch ôn, tiến độ từng bài và kiểm tra nói N5/N4."],
};

function Icon({ name }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8" /></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
    mic: <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" /></>,
    chat: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3A7.5 7.5 0 1 1 20 11.5Z" /><path d="M8 11h.01M12 11h.01M16 11h.01" /></>,
    chart: <><path d="M4 19V5m0 14h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    play: <path d="m9 6 10 6-10 6z" />,
    chevron: <path d="m9 18 6-6-6-6" />,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function ScreenHeading({ screen }) {
  const [title, subtitle] = screenTitles[screen];
  const isP3 = screen === "reflex" || screen === "progress";
  const isP5 = screen === "speaking" || screen === "conversation";
  const phaseLabel = screen === "progress" ? "P3 + P5" : isP3 ? "P3" : isP5 ? "P5" : screen === "lesson" ? "P2" : "P1";
  return (
    <div className="screen-heading">
      <div>
        {screen !== "today" && <p className="screen-kicker">NIHONGO SPEAKING · {phaseLabel}</p>}
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {screen === "lesson"
        ? <span className="p2-draft-badge">NỘI DUNG DRAFT</span>
        : isP3
          ? <span className={screen === "progress" ? "p5-phase-badge" : "p3-phase-badge"}>{screen === "progress" ? "P3 + P5" : "LƯU CỤC BỘ"}</span>
          : isP5
            ? <span className="p5-phase-badge">REFERENCE THẬT · DRAFT</span>
          : null}
    </div>
  );
}

const dailySteps = [
  ["shadowing", "Shadowing 3 nấc"],
  ["substitution", "Thay thế mẫu"],
  ["reflex", "Phản xạ"],
  ["conversation", "Nhập vai"],
  ["speaking", "Nói tự do"],
];

function TodayScreen({ study, onStart }) {
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");

  React.useEffect(() => {
    if (!study.ready) return undefined;
    let active = true;
    Promise.all([getStudySnapshot(), getAllLessonWorkflows(), getActiveSession()])
      .then(([snapshot, workflows, session]) => {
        const states = new Map(snapshot.lessonStates.map((state) => [state.lesson, state.status]));
        const lessons = workflows.map((workflow) => ({
          lesson: workflow.lesson,
          completed: [
            Boolean(workflow.shadowingCompletedAt),
            Boolean(workflow.substitutionCompletedAt),
            ["passed", "mastered"].includes(states.get(workflow.lesson)),
            isStepFourComplete(workflow),
            isStepFiveComplete(workflow),
          ],
        }));
        const next = lessons.find((item) => item.completed.includes(false));
        if (active) setPlan({ next, session, dueCount: snapshot.dueCount });
      })
      .catch(() => { if (active) setError("Không đọc được tiến độ."); });
    return () => { active = false; };
  }, [study.ready]);

  if (!plan) return <p role="status">{error || study.error || "Đang đọc tiến độ…"}</p>;
  const lesson = plan.next && lessonCatalog[plan.next.lesson];
  const action = plan.session ? "reflex" : plan.next
    ? dailySteps[plan.next.completed.indexOf(false)][0] : plan.dueCount > 0 ? "review" : "progress";
  const sample = lesson && sentences.find((sentence) => sentence.lesson === lesson.lesson)?.ja;
  const title = plan.session ? "Tiếp tục lượt đang luyện" : lesson?.title ?? "Bạn đã hoàn thành 50 bài";

  return (
    <>
      <section className="today-hero">
        <div className="hero-copy">
          <h2>{title}</h2>
          {lesson && !plan.session && <p>Bài {lesson.lesson} · {lesson.lesson <= 25 ? "N5" : "N4"}</p>}
          <button className="button-light" onClick={() => onStart(action, plan.next?.lesson)} type="button">
            {plan.session ? "Tiếp tục" : action === "review" ? "Ôn tập" : action === "progress" ? "Xem tiến bộ" : "Bắt đầu"}
            <Icon name="arrow" />
          </button>
        </div>
        {sample && !plan.session && <div className="hero-japanese" lang="ja" aria-hidden="true">{sample}</div>}
      </section>
      {plan.next && <section className="surface-card today-plan">
        <div className="card-heading">
          <h2>Tiến độ Bài {plan.next.lesson}</h2>
          <span className="muted-pill">{plan.next.completed.filter(Boolean).length}/5 bước</span>
        </div>
        <ol className="step-list">
          {dailySteps.map(([screen, label], index) => (
            <li key={screen}>
              <span className="step-index">{plan.next.completed[index] ? "✓" : index + 1}</span>
              <button className="p3-secondary-button" type="button" onClick={() => onStart(screen, plan.next.lesson)}>{label}</button>
            </li>
          ))}
        </ol>
      </section>}
    </>
  );
}

function renderScreen(screen, setScreen, study, p5) {
  switch (screen) {
    case "lesson":
      return <CourseScreen lessonNumber={p5.lesson} onLessonChange={p5.setLesson} initialTab={p5.lessonTab} />;
    case "reflex": return (
      <ReflexScreen
        initialLesson={p5.lesson}
        initialMode={study.initialMode}
        studyError={study.error}
        studyReady={study.ready}
      />
    );
    case "speaking":
    case "conversation":
      return (
        <P5Screens
          lesson={p5.lesson}
          onLessonChange={p5.setLesson}
          onNavigate={setScreen}
          screen={screen}
        />
      );
    case "progress": return (
      <ProgressScreen
        onStartReview={study.startReview}
        studyError={study.error}
        studyReady={study.ready}
      />
    );
    default: return <TodayScreen study={study} onStart={study.startToday} />;
  }
}

export default function Prototype() {
  const [activeScreen, setActiveScreen] = useState("today");
  const [studyReady, setStudyReady] = useState(false);
  const [studyError, setStudyError] = useState("");
  const [initialStudyMode, setInitialStudyMode] = useState("lesson");
  const [p5Lesson, setP5Lesson] = useState(1);
  const [lessonTab, setLessonTab] = useState("sentences");

  React.useEffect(() => {
    let cancelled = false;
    initializeStudyData()
      .then(() => {
        if (!cancelled) setStudyReady(true);
      })
      .catch((error) => {
        console.error("Could not initialize local study storage.", error);
        if (!cancelled) setStudyError(error instanceof Error ? error.message : "Không thể khởi tạo IndexedDB.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function navigateTo(screen) {
    if (screen === "shadowing" || screen === "substitution") {
      setLessonTab(screen);
      setActiveScreen("lesson");
      return;
    }
    if (screen === "lesson") setLessonTab("sentences");
    if (screen === "reflex") setInitialStudyMode("lesson");
    if ((screen === "speaking" || screen === "conversation") && p5Lesson < 1) {
      setP5Lesson(1);
    }
    setActiveScreen(screen);
  }

  function startReview() {
    setInitialStudyMode("review");
    setActiveScreen("reflex");
  }

  function startToday(screen, lesson) {
    if (lesson) setP5Lesson(lesson);
    if (screen === "review") startReview();
    else navigateTo(screen);
  }

  return (
    <div className="learning-app">
      <aside className="app-sidebar">
        <a className="app-brand" href="/" aria-label="Nihongo Speaking">
          <span className="app-brand-mark">日</span>
          <span>Nihongo<br />Speaking</span>
        </a>
        <div className="sidebar-course"><span className="course-dot" /> LỘ TRÌNH N5–N4</div>
        <nav className="primary-nav" aria-label="Điều hướng chính">
          {screens.map((screen) => (
            <button
              aria-current={activeScreen === screen.id ? "page" : undefined}
              className={activeScreen === screen.id ? "nav-item active" : "nav-item"}
              key={screen.id}
              onClick={() => navigateTo(screen.id)}
              type="button"
            >
              <Icon name={screen.icon} /><span>{screen.label}</span>
              {screen.id === "today" && <i className="nav-indicator" />}
            </button>
          ))}
        </nav>
      </aside>

      <div className="app-workspace">
        <header className="app-topbar">
          <div className="breadcrumb">Không gian luyện nói <span>/</span> <b>{screenTitles[activeScreen][0]}</b></div>
          <div className="topbar-actions">
            {activeScreen === "lesson"
              ? <span className="p2-draft-badge">P2 · DRAFT</span>
              : activeScreen === "reflex"
                ? <span className="p3-phase-badge">P3</span>
                : activeScreen === "progress"
                  ? <span className="p5-phase-badge">P3 + P5</span>
                : activeScreen === "speaking" || activeScreen === "conversation"
                  ? <span className="p5-phase-badge">P5 · REAL REFERENCE</span>
                : null}
            <OfflineBadge />
            <a className="mic-test-link" href="/mic-test"><Icon name="mic" /><span>Thử micro</span></a>
          </div>
        </header>
        <main className="app-main-content">
          <ScreenHeading screen={activeScreen} />
          {renderScreen(activeScreen, navigateTo, {
            error: studyError,
            initialMode: initialStudyMode,
            ready: studyReady,
            startReview,
            startToday,
          }, {
            lesson: p5Lesson,
            setLesson: setP5Lesson,
            lessonTab,
          })}
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Điều hướng chính">
        {screens.map((screen) => (
          <button
            aria-current={activeScreen === screen.id ? "page" : undefined}
            className={activeScreen === screen.id ? "mobile-nav-item active" : "mobile-nav-item"}
            key={screen.id}
            onClick={() => navigateTo(screen.id)}
            type="button"
          >
            <Icon name={screen.icon} /><span>{screen.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function OfflineBadge() {
  const [online, setOnline] = useState(navigator.onLine);
  const [offlineReady, setOfflineReady] = useState(Boolean(navigator.serviceWorker?.controller));
  const [offlineError, setOfflineError] = useState(false);

  React.useEffect(() => {
    const updateOnline = () => setOnline(navigator.onLine);
    const markReady = () => setOfflineReady(true);
    const markError = () => setOfflineError(true);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    window.addEventListener("pwa-ready", markReady);
    window.addEventListener("pwa-error", markError);
    navigator.serviceWorker?.addEventListener("controllerchange", markReady);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      window.removeEventListener("pwa-ready", markReady);
      window.removeEventListener("pwa-error", markError);
      navigator.serviceWorker?.removeEventListener("controllerchange", markReady);
    };
  }, []);

  const label = !online
    ? "Ngoại tuyến"
    : offlineError
      ? "Offline chưa khả dụng"
      : import.meta.env.PROD
        ? offlineReady ? "Offline sẵn sàng" : "Đang chuẩn bị offline"
        : "Dữ liệu lưu cục bộ";

  return (
    <span
      className={`network-status${online ? "" : " offline"}`}
      role="status"
      title={!online ? "Tiến độ và lịch ôn đang được lưu trên thiết bị này." : label}
    >
      {label}
    </span>
  );
}
