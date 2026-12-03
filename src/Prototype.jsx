import React, { useState } from "react";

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
  reflex: ["Phản xạ", "Nghe tình huống, đáp ngay bằng tiếng Nhật."],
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
  return (
    <div className="screen-heading">
      <div>
        <p className="screen-kicker">NIHONGO SPEAKING · P1</p>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <PrototypeBadge />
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
  return (
    <>
      <section className="lesson-overview surface-card">
        <div>
          <span className="muted-pill">[MOCK] BÀI 01 · N5</span>
          <h2>Lời chào đầu tiên</h2>
          <p>Chào hỏi khi gặp ai đó lần đầu và giới thiệu tên mình.</p>
        </div>
        <div className="lesson-steps" aria-label="Quy trình bài học mẫu">
          {["Nghe", "Nhại", "Thay", "Đáp", "Tự nói"].map((step, index) => (
            <div className={index === 0 ? "lesson-step current" : "lesson-step"} key={step}>
              <span>{index + 1}</span><small>{step}</small>
            </div>
          ))}
        </div>
      </section>
      <div className="content-grid lesson-grid">
        <section className="surface-card reference-card">
          <div className="card-heading">
            <div><p className="screen-kicker">REFERENCE · [MOCK]</p><h2>Một cuộc gặp ngắn</h2></div>
            <span className="type-pill">Đối thoại</span>
          </div>
          <div className="dialogue-line">
            <span className="speaker">A</span>
            <p lang="ja">はじめまして。マイです。</p>
            <small>Rất vui được gặp. Mình là Mai.</small>
          </div>
          <div className="dialogue-line">
            <span className="speaker speaker-alt">B</span>
            <p lang="ja">こちらこそ。ケンです。</p>
            <small>Mình cũng vậy. Mình là Ken.</small>
          </div>
          <div className="dialogue-line">
            <span className="speaker">A</span>
            <p lang="ja">よろしくお願いします。</p>
            <small>Mong được giúp đỡ nhé.</small>
          </div>
          <div className="guide-callout">
            <b>Gợi ý giao tiếp · [MOCK]</b>
            <p>Chào trước, nói tên, rồi kết bằng một lời lịch sự.</p>
          </div>
        </section>
        <section className="surface-card lesson-action">
          <div className="round-icon"><Icon name="play" /></div>
          <p className="screen-kicker">BƯỚC 1 TRONG 5</p>
          <h2>Nghe để bắt nhịp</h2>
          <p>Chú ý nhịp câu và ngữ điệu. Sau đó nhại lại bằng giọng thoải mái.</p>
          <a className="button-primary" href="/mic-test">Mở trang thử micro <Icon name="arrow" /></a>
          <span className="small-note">[MOCK] Nội dung tham khảo minh họa</span>
        </section>
      </div>
    </>
  );
}

function ReflexScreen() {
  const [showHint, setShowHint] = useState(false);
  const [responded, setResponded] = useState(false);

  return (
    <div className="focus-layout">
      <section className="surface-card reflex-card">
        <span className="muted-pill">[MOCK] TÌNH HUỐNG 01</span>
        <p className="screen-kicker">NGHE TÌNH HUỐNG · TRẢ LỜI TỰ NHIÊN</p>
        <h2 lang="ja">はじめまして。お名前は？</h2>
        <p className="translation">Rất vui được gặp. Bạn tên gì?</p>
        <div className="situation-chip"><span className="situation-dot" /> Hai người vừa được giới thiệu</div>
        <button className="record-button" onClick={() => setResponded(!responded)} type="button">
          <span className="record-button-icon" />
          {responded ? "Đã ghi nhận lượt thử · [MOCK]" : "Bấm để thử trả lời"}
        </button>
        <p className="supportive-line">Không có điểm số khi bạn đang nói.</p>
        <div className="hint-row">
          <button className="text-button" onClick={() => setShowHint(!showHint)} type="button">
            {showHint ? "Ẩn gợi ý" : "Xem gợi ý"}
          </button>
          <span>Gợi ý tiếng Việt chỉ mở khi bạn cần</span>
        </div>
        {showHint && <div className="hint-box">Bạn có thể nói tên mình sau 「わたしは…です」. <span>[MOCK]</span></div>}
        {responded && <p className="prototype-feedback" role="status">Lượt thử đã kết thúc. Đây chỉ là trạng thái mẫu của prototype.</p>}
      </section>
      <aside className="side-note">
        <div className="side-note-icon"><Icon name="spark" /></div>
        <p className="screen-kicker">MỤC TIÊU · [MOCK]</p>
        <h3>Nghe xong, đáp ngay.</h3>
        <p>Luyện câu quen thuộc đến khi bạn không cần dịch trong đầu.</p>
        <div className="response-window"><span>3 giây</span><small>ngưỡng mục tiêu mẫu</small></div>
      </aside>
    </div>
  );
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

function ProgressScreen() {
  const [showReviewNote, setShowReviewNote] = useState(false);

  return (
    <>
      <section className="progress-banner">
        <div><p className="screen-kicker">NHỊP HỌC · [MOCK]</p><h2>Chậm rãi mà đều đặn.</h2><p>Tiến bộ đến từ những lần bạn thật sự mở miệng.</p></div>
        <div className="week-dots" aria-label="Lịch luyện tập minh họa">
          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day, index) => (
            <div className={index < 3 ? "week-day practiced" : "week-day"} key={day}>
              <span>{day}</span><i>{index < 3 ? <Icon name="check" /> : "·"}</i>
            </div>
          ))}
        </div>
      </section>
      <div className="content-grid progress-grid">
        <section className="surface-card review-card">
          <p className="screen-kicker">ÔN TẬP HÔM NAY · [MOCK]</p>
          <h2>Giữ câu nói luôn sẵn sàng</h2>
          <p>Ôn ngắt quãng giúp gọi lại câu đã học đúng lúc.</p>
          <div className="review-summary"><strong>03</strong><span>câu mẫu đến hạn ôn<br /><small>Số liệu minh họa</small></span></div>
          <button
            className="button-primary"
            onClick={() => setShowReviewNote(!showReviewNote)}
            type="button"
          >
            {showReviewNote ? "Ẩn lượt ôn mẫu" : "Xem lượt ôn mẫu"} <Icon name="arrow" />
          </button>
          {showReviewNote && (
            <p className="prototype-feedback" role="status">
              Lượt ôn chỉ minh họa giao diện; lịch ôn thật chưa được triển khai.
            </p>
          )}
        </section>
        <section className="surface-card milestone-card">
          <p className="screen-kicker">CỘT MỐC NÓI · [MOCK]</p>
          <h2>Bước tiếp theo của bạn</h2>
          <div className="milestone"><span className="milestone-icon">N5</span><div><b>Thử thách nói N5</b><small>Mở sau bài 25 · Chưa mở</small></div><span className="lock-label">CHƯA MỞ</span></div>
          <div className="milestone"><span className="milestone-icon">N4</span><div><b>Thử thách nói N4</b><small>Mở sau bài 50 · Chưa mở</small></div><span className="lock-label">CHƯA MỞ</span></div>
        </section>
      </div>
      <p className="honesty-note">Các trạng thái và số liệu trên màn này đều là dữ liệu mẫu, chưa phản ánh tiến độ thật.</p>
    </>
  );
}

function renderScreen(screen, setScreen) {
  switch (screen) {
    case "lesson": return <LessonScreen />;
    case "reflex": return <ReflexScreen />;
    case "speaking": return <SpeakingScreen />;
    case "conversation": return <ConversationScreen />;
    case "progress": return <ProgressScreen />;
    default: return <TodayScreen onStart={() => setScreen("lesson")} />;
  }
}

export default function Prototype() {
  const [activeScreen, setActiveScreen] = useState("today");
  const [menuOpen, setMenuOpen] = useState(false);

  function navigateTo(screen) {
    setActiveScreen(screen);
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
            <PrototypeBadge />
            <a className="mic-test-link" href="/mic-test"><Icon name="mic" /><span>Thử micro</span></a>
          </div>
        </header>
        <main className="app-main-content">
          <ScreenHeading screen={activeScreen} />
          {renderScreen(activeScreen, navigateTo)}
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
