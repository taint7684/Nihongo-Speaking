import React, { useState } from "react";
import CourseScreen from "./components/CourseScreen.jsx";
import { ProgressScreen, ReflexScreen } from "./components/StudyScreens.jsx";
import { initializeStudyData } from "./data/studyStore.js";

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
  speaking: ["Tự nói", "Nói theo chủ đề, không cần dịch từng câu."],
  conversation: ["Hội thoại", "Tập tương tác trong tình huống quen thuộc."],
  progress: ["Tiến bộ", "Nhìn lại nhịp học và bước tiếp theo."],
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

function PrototypeBadge() {
  return <span className="prototype-badge">[MOCK] Giao diện mẫu</span>;
}

function ScreenHeading({ screen }) {
  const [title, subtitle] = screenTitles[screen];
  const isP3 = screen === "reflex" || screen === "progress";
  return (
    <div className="screen-heading">
      <div>
        <p className="screen-kicker">NIHONGO SPEAKING · {screen === "lesson" ? "P2" : isP3 ? "P3" : "P1"}</p>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {screen === "lesson"
        ? <span className="p2-draft-badge">NỘI DUNG DRAFT</span>
        : isP3
          ? <span className="p3-phase-badge">LƯU CỤC BỘ</span>
          : <PrototypeBadge />}
    </div>
  );
}

function TodayScreen({ onStart }) {
  return (
    <>
      <section className="welcome-strip">
        <div>
          <p className="screen-kicker">THỨ HAI · [MOCK]</p>
          <h2>Chào buổi sáng, Mai <span aria-hidden="true">🌿</span></h2>
          <p>Mình cùng luyện nói một chút nhé.</p>
        </div>
        <div className="daily-ring" aria-label="Mục tiêu hôm nay, dữ liệu mẫu">
          <span>10</span><small>PHÚT</small>
        </div>
      </section>

      <section className="today-hero">
        <div className="hero-copy">
          <span className="hero-label">BÀI TIẾP THEO · [MOCK]</span>
          <h2>Lời chào đầu tiên</h2>
          <p>Bài 01 <span>·</span> N5 <span>·</span> khoảng 10 phút</p>
          <button className="button-light" onClick={onStart} type="button">
            Bắt đầu bài hôm nay <Icon name="arrow" />
          </button>
        </div>
        <div className="hero-japanese" lang="ja" aria-hidden="true">こんにちは</div>
      </section>

      <div className="content-grid">
        <section className="surface-card today-plan">
          <div className="card-heading">
            <div><p className="screen-kicker">LỘ TRÌNH HÔM NAY</p><h2>Đi từng bước nhỏ</h2></div>
            <span className="muted-pill">[MOCK] 0/5</span>
          </div>
          <ol className="step-list">
            <li><span className="step-index">01</span><span><b>Shadowing mẫu</b><small>Nghe rồi nhại lại theo 3 nấc</small></span><Icon name="chevron" /></li>
            <li><span className="step-index">02</span><span><b>Thay thế mẫu</b><small>Đổi thông tin để câu là của bạn</small></span><Icon name="chevron" /></li>
            <li><span className="step-index">03</span><span><b>Phản xạ nhanh</b><small>Nghe tình huống và trả lời</small></span><Icon name="chevron" /></li>
          </ol>
        </section>
        <aside className="surface-card gentle-card">
          <div className="gentle-icon"><Icon name="spark" /></div>
          <p className="screen-kicker">NHẮC NHẸ</p>
          <h2>Không cần hoàn hảo.</h2>
          <p>Sai cũng được, cứ nói theo ý bạn. Mỗi câu nói là một lần tiến bộ.</p>
          <span className="small-note">[MOCK] Thông điệp mẫu</span>
        </aside>
      </div>
    </>
  );
}

function LessonScreen() {
  return <CourseScreen />;
}

function SpeakingScreen() {
  const [level, setLevel] = useState(1);
  const levels = [
    { title: "Tả", prompt: "何がありますか？", meaning: "Có những gì ở đây?" },
    { title: "Ý kiến", prompt: "どう思いますか？", meaning: "Bạn nghĩ thế nào?" },
    { title: "Kể chuyện", prompt: "何をしましたか？", meaning: "Chuyện gì đã xảy ra?" },
    { title: "Dạy lại", prompt: "友だちに説明してください。", meaning: "Hãy giải thích lại cho bạn." },
  ];

  return (
    <>
      <section className="surface-card topic-heading">
        <div><span className="muted-pill">[MOCK] CHỦ ĐỀ HÔM NAY</span><h2>Một buổi sáng ở quán cà phê</h2></div>
        <span className="time-pill">Tự nói · 1–2 phút</span>
      </section>
      <div className="content-grid speaking-grid">
        <section className="scene-card" aria-label="Minh họa quán cà phê, nội dung mẫu">
          <div className="scene-window"><span className="scene-sun" /><span className="scene-cloud" /></div>
          <div className="scene-shelf"><span className="scene-cup">☕</span><span className="scene-plant">♧</span></div>
          <span className="scene-caption">[MOCK] Khung cảnh quán cà phê</span>
        </section>
        <section className="surface-card level-card">
          <p className="screen-kicker">CHỌN MỘT CÁCH KỂ</p>
          <div className="level-tabs" role="tablist" aria-label="Bốn mức mô tả ảnh">
            {levels.map((item, index) => (
              <button
                aria-selected={level === index + 1}
                className={level === index + 1 ? "level-tab selected" : "level-tab"}
                key={item.title}
                onClick={() => setLevel(index + 1)}
                role="tab"
                type="button"
              >
                <span>0{index + 1}</span>{item.title}
              </button>
            ))}
          </div>
          <div className="speaking-prompt">
            <span className="prompt-tag">[MOCK] GỢI Ý TIẾNG NHẬT</span>
            <p lang="ja">{levels[level - 1].prompt}</p>
            <small>{levels[level - 1].meaning}</small>
          </div>
          <div className="speak-steps">
            <span className="active">Nghĩ ý</span><i /><span>Nói thành câu</span><i /><span>Thêm chi tiết</span>
          </div>
          <a className="button-primary full-button" href="/mic-test">Thử ghi âm trên thiết bị <Icon name="arrow" /></a>
        </section>
      </div>
    </>
  );
}

function ConversationScreen() {
  const [choice, setChoice] = useState("");
  const choices = [
    { id: "repeat", text: "もう一度お願いします。", meaning: "Xin nói lại một lần nữa." },
    { id: "slow", text: "ゆっくりお願いします。", meaning: "Xin nói chậm lại." },
  ];

  return (
    <div className="content-grid conversation-grid">
      <section className="surface-card roleplay-card">
        <div className="card-heading">
          <div><p className="screen-kicker">NHẬP VAI · [MOCK]</p><h2>Ở quầy thông tin</h2></div>
          <span className="type-pill">Kịch bản rẽ nhánh</span>
        </div>
        <div className="roleplay-context">
          <span className="speaker speaker-alt">B</span>
          <div><small>Nhân viên</small><p lang="ja">すみません、もう一度言ってください。</p><span>Xin lỗi, hãy nói lại lần nữa.</span></div>
        </div>
        <p className="choice-label">Bạn sẽ đáp thế nào? <span>[MOCK]</span></p>
        <div className="choice-list">
          {choices.map((item) => (
            <button
              aria-pressed={choice === item.id}
              className={choice === item.id ? "choice-button chosen" : "choice-button"}
              key={item.id}
              onClick={() => setChoice(item.id)}
              type="button"
            >
              <span lang="ja">{item.text}</span><small>{item.meaning}</small>
              {choice === item.id && <Icon name="check" />}
            </button>
          ))}
        </div>
        {choice && <p className="prototype-feedback" role="status">Lựa chọn đã ghi nhận trong prototype. Chưa có AI hoặc chấm điểm.</p>}
      </section>
      <aside className="surface-card people-card">
        <p className="screen-kicker">TỪ TỰ TẬP ĐẾN NGƯỜI THẬT · [MOCK]</p>
        <h2>Tập an toàn, rồi kết nối.</h2>
        <ol className="people-ladder">
          <li className="ladder-current"><span>01</span><div><b>Tự ghi âm</b><small>Luyện một mình trước</small></div><Icon name="check" /></li>
          <li><span>02</span><div><b>HelloTalk</b><small>Trao đổi ngắn với bạn học</small></div><Icon name="chevron" /></li>
          <li><span>03</span><div><b>italki</b><small>Luyện hội thoại có hướng dẫn</small></div><Icon name="chevron" /></li>
        </ol>
      </aside>
    </div>
  );
}

function renderScreen(screen, setScreen, study) {
  switch (screen) {
    case "lesson": return <LessonScreen />;
    case "reflex": return (
      <ReflexScreen
        initialMode={study.initialMode}
        studyError={study.error}
        studyReady={study.ready}
      />
    );
    case "speaking": return <SpeakingScreen />;
    case "conversation": return <ConversationScreen />;
    case "progress": return (
      <ProgressScreen
        onStartReview={study.startReview}
        studyError={study.error}
        studyReady={study.ready}
      />
    );
    default: return <TodayScreen onStart={() => setScreen("lesson")} />;
  }
}

export default function Prototype() {
  const [activeScreen, setActiveScreen] = useState("today");
  const [menuOpen, setMenuOpen] = useState(false);
  const [studyReady, setStudyReady] = useState(false);
  const [studyError, setStudyError] = useState("");
  const [initialStudyMode, setInitialStudyMode] = useState("lesson");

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
    if (screen === "reflex") setInitialStudyMode("lesson");
    setActiveScreen(screen);
    setMenuOpen(false);
  }

  function startReview() {
    setInitialStudyMode("review");
    setActiveScreen("reflex");
    setMenuOpen(false);
  }

  return (
    <div className="learning-app">
      <aside className="app-sidebar">
        <a className="app-brand" href="/" aria-label="Nihongo Speaking">
          <span className="app-brand-mark">日</span>
          <span>Nihongo<br />Speaking</span>
        </a>
        <div className="sidebar-course"><span className="course-dot" /> LỘ TRÌNH N5 <span className="mock-inline">[MOCK]</span></div>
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
        <div className="sidebar-footer">
          <div className="avatar">M</div>
          <div><b>Mai</b><small>[MOCK] Người học</small></div>
          <button className="dots-button" onClick={() => setMenuOpen(!menuOpen)} type="button" aria-label="Mở menu người học">···</button>
          {menuOpen && <div className="mini-menu">Prototype P1 · Chưa có tài khoản</div>}
        </div>
      </aside>

      <div className="app-workspace">
        <header className="app-topbar">
          <div className="breadcrumb">Không gian luyện nói <span>/</span> <b>{screenTitles[activeScreen][0]}</b></div>
          <div className="topbar-actions">
            {activeScreen === "lesson"
              ? <span className="p2-draft-badge">P2 · DRAFT</span>
              : activeScreen === "reflex" || activeScreen === "progress"
                ? <span className="p3-phase-badge">P3</span>
                : <PrototypeBadge />}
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
