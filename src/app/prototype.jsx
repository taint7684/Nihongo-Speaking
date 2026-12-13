import { lot } from "./studio";
import { Progress } from "./evidence";
import {
  useAccount,
  Settings as DataSettings,
  ConnectionGate,
} from "./account";
import { useEffect, useState, useRef } from "react";
import {
  AudioLines,
  Sun,
  Moon,
  Mic,
  Map,
  TrendingUp,
  Ellipsis,
  BookOpen,
  MessageCircle,
  Layers,
  Headphones,
  Languages,
  BookText,
  X,
  ChevronRight,
  HelpCircle,
  Settings,
  ArrowLeft,
  Flame,
  ChevronDown,
  CalendarDays,
  ArrowRight,
  Clock,
  Play,
  ArrowUp,
  SkipForward,
  Check,
  BookMarked,
  Image,
  MessagesSquare,
  NotebookPen,
} from "lucide-react";
import { Action, Skeleton, Denied, Empty } from "./kit";
import ErrorPage from "./error";
import { Reflex, Vocab } from "./cards";
import { Grammar } from "./grammar";
import { Sounds } from "./dialogues";
import { ReadAloudPlayer, Pictures } from "./visual";
import { Speaking, FreeTalk } from "./talk";
import { Shadowing } from "./practice";
import { Lessons, LessonPlayer } from "./foundation";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource-variable/noto-sans-jp";
import "./prototype.css";
import "./course.css";

const pages = {
  today: ["Hôm nay", Sun, Today, ""],
  speaking: ["Nói theo chủ đề", Mic, Speaking, "Luyện nói"],
  reflex: ["Câu phản xạ", Layers, Reflex, "Luyện nói"],
  dialogue: ["Hội thoại bài học", MessagesSquare, LessonPlayer, "Luyện nói"],
  pictures: ["Tả tranh", Image, Pictures, "Luyện nói"],
  "free-talk": ["Free Talk", MessageCircle, FreeTalk, "Luyện nói"],
  shadowing: ["Nhại & kể lại", Headphones, Shadowing, "Luyện nói"],
  sounds: ["Âm & phát âm", AudioLines, Sounds, "Luyện nói"],
  lessons: ["Lộ trình 50 bài", Map, Lessons, "Nền tảng"],
  vocab: ["Từ vựng", Languages, Vocab, "Nền tảng"],
  grammar: ["Ngữ pháp", BookText, Grammar, "Nền tảng"],
  reading: ["Đọc", BookMarked, ReadAloudPlayer, "Nền tảng"],
  notebook: ["Sổ tay", NotebookPen, Later, "Của tôi"],
  settings: ["Cài đặt", Settings, DataSettings, "Tài khoản"],
  progress: ["Tiến bộ", TrendingUp, Progress, "Của tôi"],
};
function Later({ go, account }) {
  const phrases = Object.values(account.info.study?.myPhrases ?? {});
  if (phrases.length)
    return (
      <div className="study">
        {phrases.map((p, j) => (
          <div className="box" key={j}>
            <p lang="ja">{p.text}</p>
          </div>
        ))}
      </div>
    );
  return (
    <section className="box">
      <h2>Chưa có cụm từ đã lưu</h2>
      <p>Bạn có thể luyện nói theo chủ đề hoặc chọn bài trong lộ trình.</p>
      <Action onClick={() => go("speaking")}>Nói theo chủ đề</Action>
    </section>
  );
}
const path = () =>
  location.pathname === "/picture-talk"
    ? "pictures"
    : location.pathname.slice(1).split("/")[0] ||
      location.hash.slice(1) ||
      "today";
const pad = (n) => String(n).padStart(2, "0");
function readLesson(profile) {
  try {
    return Math.min(
      50,
      Math.max(
        1,
        parseInt(localStorage.getItem("mock.lesson." + profile)) || 1,
      ),
    );
  } catch {
    return 1;
  }
}
function Brand() {
  return (
    <div className="logo">
      <AudioLines />
      <div>
        Nihongo Speak<small>日本語 · Luyện nói mỗi ngày</small>
      </div>
    </div>
  );
}

export default function Prototype() {
  const account = useAccount();
  const [page, setPage] = useState(path);
  const [dark, setDark] = useState(
    document.documentElement.classList.contains("dark"),
  );
  const [menu, open] = useState("");
  const [lesson, select] = useState(() => readLesson(account.profile));
  const [focus, enter] = useState(path() === "dialogue");
  const dialog = useRef(null);
  const main = useRef(null);
  const [name, , Screen, group] = pages[page] || [
    "Không tìm thấy bài",
    null,
    ErrorPage,
    "",
  ];
  function go(key, practice = false) {
    open("");
    enter(practice === true || key === "dialogue");
    if (page !== key || location.search) history.pushState({}, "", "/" + key);
    setPage(key);
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
    window.scrollTo(0, 0);
  }
  function pick(n) {
    select(n);
    account.save("preference_change", { key: "currentLesson", value: n });
    try {
      localStorage.setItem("mock.lesson." + account.profile, n);
    } catch {
      /* memory only */
    }
  }
  function theme() {
    document.documentElement.classList.toggle("dark", !dark);
    try {
      localStorage.setItem("nihongo.theme", dark ? "light" : "dark");
    } catch {
      /* memory only */
    }
    setDark(!dark);
    account.save("preference_change", {
      key: "theme",
      value: dark ? "light" : "dark",
    });
  }
  useEffect(() => {
    const back = () => {
      open("");
      enter(path() === "dialogue");
      setPage(path());
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    document.title = name + " · Nihongo Speak";
  }, [name]);
  useEffect(() => {
    if (menu) dialog.current?.showModal();
    else dialog.current?.close();
  }, [menu]);
  const { theme: storedTheme, currentLesson } = account.info.preferences;
  useEffect(() => {
    select(currentLesson ?? readLesson(account.profile));
    if (storedTheme) {
      setDark(storedTheme === "dark");
      document.documentElement.classList.toggle("dark", storedTheme === "dark");
      try {
        localStorage.setItem("nihongo.theme", storedTheme);
      } catch {
        /* memory only */
      }
    }
  }, [storedTheme, currentLesson, account.profile]);
  function nav(onlyPractice = false) {
    return ["", "Luyện nói", "Nền tảng", "Của tôi"]
      .filter((g) => !onlyPractice || g === "Luyện nói")
      .map((g) => (
        <div key={g}>
          {g && <small className="cap">{g}</small>}
          {Object.entries(pages)
            .filter(([, v]) => v[3] === g)
            .map(([id, [label, Icon]]) => (
              <button
                key={id}
                aria-current={page === id ? "page" : undefined}
                onClick={() => go(id)}
              >
                <Icon />
                {label}
              </button>
            ))}
        </div>
      ));
  }
  const themeLabel = dark ? "Bật nền sáng" : "Bật nền tối";
  const state = new URLSearchParams(location.search).get("state");
  return (
    <div className={"ns shell" + (focus ? " focus" : "")}>
      {!focus && (
        <aside className="rail">
          <Brand />
          <nav aria-label="Thanh bên">{nav()}</nav>
          <div className="foot">
            <button
              title="Hướng dẫn"
              aria-label="Hướng dẫn"
              onClick={() => open("Hướng dẫn")}
            >
              <HelpCircle />
              Hướng dẫn
            </button>
            <button
              title="Cài đặt"
              aria-label="Cài đặt"
              onClick={() => go("settings")}
            >
              <Settings />
              Cài đặt
            </button>
            <small>{account.status}</small>
          </div>
        </aside>
      )}
      <div className="workspace">
        <header className="bar">
          {focus ? (
            <button
              onClick={() => go(page === "dialogue" ? "lessons" : "today")}
            >
              <ArrowLeft />
              Thoát
            </button>
          ) : (
            <>
              <Brand />
              <div className="crumb">
                {group && (
                  <>
                    {group}
                    <ChevronRight />
                  </>
                )}
                <b>{name}</b>
              </div>
            </>
          )}
          <small className="mock">
            {page === "settings"
              ? account.status
              : lesson > lot.length
                ? "Bản nháp"
                : "Lô 1 · Nháp"}
          </small>
          <button className="current" onClick={() => open("Chọn bài")}>
            <BookOpen />
            <span>
              <span className="wide">Bài hiện tại</span>
              <span className="short">Bài</span> {pad(lesson)} · N
              {lesson <= 25 ? 5 : 4}
            </span>
            <ChevronDown />
          </button>
          <button className="rhythm" onClick={() => open("Nhịp học")}>
            <Flame />
            Nhịp học
          </button>
          <button aria-label={themeLabel} title={themeLabel} onClick={theme}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            title="Cài đặt"
            aria-label="Mở cài đặt"
            className="avatar"
            onClick={() => go("settings")}
          >
            K
          </button>
        </header>
        <main
          data-screen={page}
          tabIndex={-1}
          ref={main}
          key={account.profile + page + lesson}
        >
          {page === "settings" ? (
            <DataSettings
              key={account.profile}
              account={account}
              theme={theme}
              dark={dark}
            />
          ) : state === "loading" ? (
            <Skeleton />
          ) : state === "error" ? (
            <ErrorPage reset={() => location.assign(location.pathname)} />
          ) : state === "empty" ? (
            <Empty />
          ) : state === "denied" ? (
            <Denied resume={() => location.assign("/speaking")} />
          ) : (
            <>
              <h1 className={["today","progress"].includes(page) ? "sr-only" : ""}>{name}</h1>
              <ConnectionGate
                online={
                  account.online ||
                  ![
                    "speaking",
                    "reflex",
                    "dialogue",
                    "sounds",
                    "shadowing",
                    "free-talk",
                    "grammar",
                    "vocab",
                  ].includes(page)
                }
              >
                {lesson > lot.length &&
                [
                  "grammar",
                  "vocab",
                  "reading",
                  "shadowing",
                  "speaking",
                  "free-talk",
                  "dialogue",
                ].includes(page) ? (
                  <div className="box">
                    Bài này đang soạn.{" "}
                    <button onClick={() => pick(1)}>Học bài 1</button>
                  </div>
                ) : (
                  <Screen
                    go={go}
                    lesson={lesson}
                    pick={pick}
                    account={account}
                  />
                )}
              </ConnectionGate>
            </>
          )}
        </main>
      </div>
      {!focus && (
        <nav className="bottom" aria-label="Điều hướng chính">
          {[
            ["today", "Hôm nay", Sun],
            ["practice", "Luyện nói", Mic],
            ["lessons", "Bài học", Map],
            ["progress", "Tiến bộ", TrendingUp],
            ["more", "Thêm", Ellipsis],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              aria-current={
                id === page ||
                (id === "practice" && group === "Luyện nói") ||
                (id === "more" &&
                  ["grammar", "vocab", "reading", "notebook"].includes(page))
                  ? "page"
                  : undefined
              }
              onClick={() => (pages[id] ? go(id) : open(label))}
            >
              <Icon />
              {label}
            </button>
          ))}
        </nav>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="dialog-title"
        onCancel={() => open("")}
        onClick={(e) => {
          if (e.target === dialog.current) open("");
        }}
      >
        <div className="sheet">
          <div className="between">
            <h2 id="dialog-title">{menu}</h2>
            <button title="Đóng" aria-label="Đóng" onClick={() => open("")}>
              <X />
            </button>
          </div>
          {menu === "Chọn bài" ? (
            <>
              <label>
                Bài hiện tại
                <select
                  value={lesson}
                  onChange={(e) => {
                    pick(Number(e.target.value));
                    open("");
                  }}
                >
                  {Array.from({ length: 50 }, (_, i) => (
                    <option key={i} value={i + 1}>
                      Bài {pad(i + 1)} · N{i < 25 ? 5 : 4}
                    </option>
                  ))}
                </select>
              </label>
              <button onClick={() => go("lessons")}>Xem lộ trình 50 bài</button>
            </>
          ) : menu === "Nhịp học" ? (
            <p>
              Chọn buổi 5, 10, 30 hoặc 60 phút ở Hôm nay. Bạn có thể đổi nhịp
              bất cứ lúc nào.
            </p>
          ) : menu === "Hướng dẫn" ? (
            <>
              <p>
                Học liệu đang chờ duyệt. AI mặc định tắt. Bấm Space để nói, R để
                nghe lại, Esc để hủy. Nút nghe dùng giọng Nhật của thiết bị.
              </p>
              <div className="row">
                <Action asChild>
                  <a href="/mic-test">Thử micro thật</a>
                </Action>
                <button onClick={theme}>{themeLabel}</button>
              </div>
            </>
          ) : (
            <nav>
              {nav(menu === "Luyện nói")}
              {menu === "Thêm" && (
                <>
                  <button onClick={() => open("Hướng dẫn")}>Hướng dẫn</button>
                  <button onClick={() => go("settings")}>Cài đặt</button>
                </>
              )}
            </nav>
          )}
        </div>
      </dialog>
    </div>
  );
}

const routine = ["shadowing", "reflex", "dialogue", "grammar", "free-talk"];
function Today({ go, lesson, account }) {
  const [time, setTime] = useState(() => {
    try {
      return (
        Number(sessionStorage.getItem("mock.duration." + account.profile)) || 30
      );
    } catch {
      return 30;
    }
  });
  const duration = account.info.preferences.dailyMinutes;
  useEffect(() => {
    if (duration) setTime(duration);
  }, [duration]);
  const [stage, move] = useState(-1),
    [started, begin] = useState(0);
  const [queue, update] = useState(routine);
  const items = queue.slice(0, time === 5 ? 2 : time === 10 ? 3 : 5);
  const recordedMs = (account.info.study?.history || [])
    .filter(
      (e) =>
        e.type === "speaking_attempt" &&
        e.ts >= started &&
        e.payload.lesson === lesson,
    )
    .reduce((total, e) => total + e.payload.durationMs, 0);
  if (stage >= 0) {
    const key = items[stage];
    if (!key)
      return (
        <div className="box">
          <h2>Đã đi hết buổi học</h2>
          <p>
            Bài {lesson} · {items.length} hoạt động
          </p>
          <p>
            Thời gian thực {Math.floor((Date.now() - started) / 60000)} phút
          </p>
          <p>
            Đã thu khoảng {Math.round(recordedMs / 1000)} giây, gồm cả khoảng
            nghỉ. Mục tiêu nói ít nhất {Math.ceil(time * 0.6)} phút.
          </p>
          <p>Ngày mai hãy thử kể lại một câu vừa học.</p>
          <button onClick={() => move(-1)}>Về hôm nay</button>
        </div>
      );
    const [label, , Activity] = pages[key];
    return (
      <ConnectionGate online={account.online}>
        <div className="study">
          <div className="between">
            <h2>
              {stage + 1}/{items.length} · {label} ·{" "}
              {Math.round(time / items.length)} phút
            </h2>
            <button onClick={() => move(-1)}>Thoát buổi</button>
            <Action
              onClick={() => {
                if (stage === items.length - 1)
                  account.save("session_done", {
                    lesson,
                    items,
                    durationMs: Date.now() - started,
                    recordedMs,
                  });
                move(stage + 1);
                window.scrollTo(0, 0);
              }}
            >
              Xong hoạt động
            </Action>
          </div>
          <Activity
            session
            key={key}
            lesson={lesson}
            account={account}
            go={go}
          />
        </div>
      </ConnectionGate>
    );
  }
  return (
    <>
      <section className="hero">
        <div className="row">
          <CalendarDays />
          {new Intl.DateTimeFormat("vi-VN", {
            weekday: "long",
            day: "numeric",
            month: "long",
          }).format(new Date())}
        </div>
        <div lang="ja">こんにちは！</div>
        <h2>
          Hôm nay, nói
          <br />
          một chút nhé.
        </h2>
        <p>
          Không cần nói hoàn hảo. Chỉ cần cất tiếng, bạn đã tiến thêm một bước.
        </p>
        <div className="row">
          <Action
            onClick={() => {
              if (lesson > lot.length) return go("lessons");
              begin(Date.now());
              move(0);
            }}
          >
            <Play />
            Bắt đầu luyện nói
            <ArrowRight />
          </Action>
          <span>
            <Clock /> {time} phút
          </span>
        </div>
      </section>
      <section className="box plan">
        <div className="between">
          <h2>Buổi luyện hôm nay</h2>
          <span className="pill">
            Bài {pad(lesson)} · N{lesson <= 25 ? 5 : 4}
          </span>
        </div>
        <p>Chọn thời lượng vừa với nhịp của bạn.</p>
        <div className="times">
          {[5, 10, 30, 60].map((n, i) => (
            <button
              key={n}
              aria-pressed={n === time}
              onClick={() => {
                setTime(n);
                account.save("preference_change", {
                  key: "dailyMinutes",
                  value: n,
                });
                try {
                  sessionStorage.setItem("mock.duration." + account.profile, n);
                } catch {
                  /* memory only */
                }
              }}
            >
              <b>{["Ngày nhẹ", "Nhanh", "Chuẩn", "Sâu"][i]}</b>
              <span>{n} phút</span>
              {n === time && <Check />}
            </button>
          ))}
        </div>
        {items.map((id, i) => {
          const [label, Icon] = pages[id];
          return (
            <div key={id} className="task">
              <button onClick={() => go(id, true)}>
                <Icon />
                {label}
              </button>
              {i > 0 && (
                <button
                  title="Đưa lên trước"
                  aria-label={"Đưa lên trước " + label}
                  onClick={() => {
                    const next = [...queue];
                    next.splice(i, 1);
                    next.splice(i - 1, 0, id);
                    update(next);
                  }}
                >
                  <ArrowUp />
                </button>
              )}
              {items.length > 1 && (
                <button
                  title="Bỏ qua"
                  aria-label={"Bỏ qua " + label}
                  onClick={() => update(queue.filter((x) => x !== id))}
                >
                  <SkipForward />
                </button>
              )}
            </div>
          );
        })}
        {queue.length < routine.length && (
          <button onClick={() => update(routine)}>Khôi phục danh sách</button>
        )}
      </section>
    </>
  );
}
