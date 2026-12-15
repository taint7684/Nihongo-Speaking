import { lot } from "./studio";
import {CanDo} from "./can-do";
import frames from "../../config/v3/curriculum.json";
import { legacyStudy } from "../lib/features";
import { LessonStep } from "./dialogues";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Route,
  RotateCcw,
} from "lucide-react";
import { Action, Modes, Stepper, MicButton, Listen, Empty } from "./kit";
import lessons from "../../content/references/all-50-references.json";

const points = [
  ["N は N です", "私は", "学生", "です。", "私は学生だ。", "です", "でした"],
  ["N を V ます", "水を", "飲み", "ます。", "水を飲む。", "飲む", "飲みます"],
  ["N に V ます", "駅に", "行き", "ます。", "駅に行く。", "行く", "行きます"],
];
export function Grammar() {
  const [index, select] = useState(0),
    [mode, setMode] = useState(0),
    [kind, choose] = useState(0),
    [parts, set] = useState([]),
    [answer, edit] = useState(""),
    [check, show] = useState(false);
  const [name, a, b, c, plain, verb, form] = points[index];
  const target = mode === 1 ? form : a + b + c;
  const correct =
    (mode === 0 && !kind
      ? parts.join("")
      : answer.trim().replace(/。?$/, target.endsWith("。") ? "。" : "")) ===
    target;
  function clear() {
    set([]);
    edit("");
    show(false);
  }
  function pick(n) {
    select(n);
    clear();
  }
  return (
    <>
      <div className="between">
        <p>Xây từng lớp rồi nói thành câu · 1/3 đã nắm</p>
        <Modes
          items={["Xây câu", "Chia thể nhanh", "Bản đồ ngữ pháp"]}
          index={mode}
          change={(n) => {
            setMode(n);
            clear();
          }}
        />
      </div>
      {mode === 2 ? (
        <section className="box">
          {points.map(([p], i) => (
            <button
              className="listline"
              key={p}
              onClick={() => {
                pick(i);
                setMode(0);
              }}
            >
              <Route />
              {p}
              <ChevronRight />
            </button>
          ))}
        </section>
      ) : (
        <div className="split narrow">
          <section className="box">
            <label>
              Bài ngữ pháp
              <select value={index} onChange={(e) => pick(+e.target.value)}>
                {points.map(([p], i) => (
                  <option key={p} value={i}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <div className="tint">
              <h2 className="cap">Công thức</h2>
              <strong lang="ja">{name}</strong>
            </div>
            <h3>Thêm từng lớp</h3>
            {[a, a + b, a + b + c].map((x) => (
              <p lang="ja" key={x}>
                {x}
              </p>
            ))}
          </section>
          <section className="box">
            <Stepper step={index + 1} total={3} label="Câu" />
            {mode === 0 && (
              <Modes
                items={["Xếp cụm", "Tìm lỗi", "Viết lại"]}
                index={kind}
                change={(n) => {
                  choose(n);
                  clear();
                }}
              />
            )}
            {!mode && !kind ? (
              <>
                <h2>Xếp các cụm theo thứ tự</h2>
                <div className="row">
                  {[0, 1, 2].map((n) => (
                    <span key={n} className="slot">
                      {parts[n]}
                    </span>
                  ))}
                </div>
                <div className="row">
                  {[c, a, b].map((x) => (
                    <button
                      lang="ja"
                      key={x}
                      disabled={parts.includes(x)}
                      onClick={() => {
                        set([...parts, x]);
                        show(false);
                      }}
                    >
                      {x}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <label>
                {mode === 1
                  ? index
                    ? "Chuyển sang thể lịch sự"
                    : "Chuyển sang quá khứ"
                  : kind === 1
                    ? "Sửa trợ từ"
                    : "Viết lại ở thể lịch sự"}
                <span lang="ja" className="jp">
                  {mode === 1
                    ? verb
                    : kind === 1
                      ? a.slice(0, -1) + (index ? "は" : "を") + b + c
                      : plain}
                </span>
                <input
                  lang="ja"
                  value={answer}
                  onChange={(e) => {
                    edit(e.target.value);
                    show(false);
                  }}
                />
              </label>
            )}
            <div className="between">
              <button onClick={clear}>
                <RotateCcw />
                Làm lại
              </button>
              {!(check && correct) && (
                <Action onClick={() => show(true)}>Kiểm tra câu này</Action>
              )}
            </div>
            {check &&
              (correct ? (
                <div className="tint">
                  <h3>
                    <Check /> Đã khớp · Nói to câu này nhé
                  </h3>
                  <MicButton replay={target} />
                  <div className="row">
                    <Listen line={target} />
                    <Action onClick={() => pick((index + 1) % 3)}>
                      Câu tiếp
                    </Action>
                  </div>
                </div>
              ) : (
                <div className="notice" role="status">
                  Thử nhìn lại công thức và làm thêm một lần nhé.
                </div>
              ))}
          </section>
        </div>
      )}
    </>
  );
}

const words = [
  ["学生", "がくせい", "Học sinh, sinh viên", 1, "Con người", "私は学生です。"],
  ["先生", "せんせい", "Giáo viên", 1, "Con người", "森さんは先生です。"],
  ["友達", "ともだち", "Bạn bè", 1, "Con người", "友達と話します。"],
  ["手帳", "てちょう", "Sổ tay", 2, "Đồ dùng", "これは私の手帳です。"],
  ["本", "ほん", "Sách", 2, "Đồ dùng", "本を読みます。"],
  ["駅", "えき", "Nhà ga", 5, "Đi lại", "駅まで歩きます。"],
];
export function Vocab() {
  const [search, find] = useState(""),
    [topic, filter] = useState(""),
    [status, limit] = useState(""),
    [mode, change] = useState(0),
    [selected, pick] = useState(0),
    [known, mark] = useState([1, 3]),
    [practice, train] = useState(false),
    [response, set] = useState("");
  const list = words
    .map((_, n) => n)
    .filter(
      (n) =>
        (!topic || words[n][4] === topic) &&
        (!status || (status === "Đã biết") === known.includes(n)) &&
        words[n].join(" ").toLowerCase().includes(search.trim().toLowerCase()),
    );
  const current = list.includes(selected) ? selected : (list[0] ?? 0);
  const [term, kana, meaning, , , example] = words[current];
  function jump(n) {
    pick(n);
    set("");
    train(false);
  }
  return (
    <>
      <div className="between">
        <p>
          {words.length} từ minh họa · {known.length} từ đã biết
        </p>
        <Modes
          items={["Danh sách", "Thẻ", "Trắc nghiệm"]}
          index={mode}
          change={(m) => {
            change(m);
            jump(current);
          }}
        />
      </div>
      <div className="box filters">
        <input
          aria-label="Tìm từ"
          type="search"
          placeholder="Tìm từ, cách đọc hoặc nghĩa…"
          value={search}
          onChange={(e) => {
            find(e.target.value);
            set("");
          }}
        />
        <select
          aria-label="Chủ đề"
          value={topic}
          onChange={(e) => {
            filter(e.target.value);
            set("");
          }}
        >
          <option value="">Mọi chủ đề</option>
          {[...new Set(words.map((x) => x[4]))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label="Trạng thái"
          value={status}
          onChange={(e) => {
            limit(e.target.value);
            set("");
          }}
        >
          <option value="">Mọi trạng thái</option>
          <option>Đã biết</option>
          <option>Chưa biết</option>
        </select>
      </div>
      {!list.length ? (
        <Empty />
      ) : (
        <div className={mode ? "centered" : "split table-layout"}>
          {!mode && (
            <div className="box wordlist">
              <div className="word">
                <b>Từ</b>
                <b>Nghĩa</b>
                <b>Bài</b>
                <b>Trạng thái</b>
              </div>
              {list.map((n) => (
                <button
                  key={n}
                  className="word"
                  aria-pressed={current === n}
                  onClick={() => jump(n)}
                >
                  <span lang="ja">
                    {words[n][0]}
                    <small>{words[n][1]}</small>
                  </span>
                  <span>{words[n][2]}</span>
                  <span>{words[n][3]}</span>
                  <span className="pill">
                    {known.includes(n) ? "Đã biết" : "Chưa biết"}
                  </span>
                </button>
              ))}
            </div>
          )}
          <section className="box">
            <h2 className="cap">{mode === 2 ? "Chọn nghĩa" : "Chi tiết từ"}</h2>
            <div className="jp" lang="ja">
              {term}
            </div>
            <p lang="ja">{kana}</p>
            <Listen line={term}>Nghe phát âm</Listen>
            {mode === 2 ? (
              <>
                <div className="row">
                  {[
                    meaning,
                    words[(current + 1) % 6][2],
                    words[(current + 2) % 6][2],
                  ]
                    .sort()
                    .map((x) => (
                      <button
                        key={x}
                        onClick={() =>
                          set(x === meaning ? "Đã khớp" : "Bạn thử lại nhé")
                        }
                      >
                        {x}
                      </button>
                    ))}
                </div>
                <p role="status">{response}</p>
              </>
            ) : (
              <>
                <h3>{meaning}</h3>
                <div className="tint" lang="ja">
                  {example}
                </div>
                {practice ? (
                  <MicButton replay={example} />
                ) : (
                  <Action onClick={() => train(true)}>Luyện nói từ này</Action>
                )}
                <button
                  onClick={() =>
                    mark(
                      known.includes(current)
                        ? known.filter((n) => n !== current)
                        : [...known, current],
                    )
                  }
                >
                  {known.includes(current)
                    ? "Đánh dấu cần ôn"
                    : "Đánh dấu đã biết"}
                </button>
              </>
            )}
            {mode !== 0 && (
              <button
                onClick={() =>
                  jump(list[(list.indexOf(current) + 1) % list.length])
                }
              >
                Từ tiếp
                <ArrowRight />
              </button>
            )}
          </section>
        </div>
      )}
    </>
  );
}

const goals =
  "Tự giới thiệu khi gặp lần đầu|Hỏi đồ dùng thuộc về ai|Hỏi vị trí quầy hàng|Hỏi giờ mở cửa thư viện|Nói về chuyến đi Kyoto|Rủ bạn ăn trưa|Kể chuyện tặng quà|Mô tả món ăn địa phương|Hẹn đi xem nhạc|Nói vị trí đồ trong văn phòng|Kể việc mua sắm và học tập|So sánh thời tiết các mùa|Kể kế hoạch cuối tuần|Nhờ gọi taxi|Xin phép chụp ảnh|Kể hành trình đi học|Hỏi cách uống thuốc|Chia sẻ sở thích|Kể chuyến đi Hokkaido|Hẹn bạn ngày Chủ nhật|Kể về trận đấu|Mô tả phòng muốn thuê|Chỉ đường đến ngân hàng|Nhờ giúp chuyển nhà|Đổi lịch khi trời mưa|Hỏi cách mở tài khoản|Đặt phòng gần biển|Kể thói quen tự học|Xác nhận đã khóa cửa|Phân công chuẩn bị họp|Bàn kế hoạch nghỉ hè|Hỏi thăm sức khỏe|Nhắn lại chỗ đỗ xe|Trao đổi việc nấu tối|Giải thích đường đến ga|Trao đổi qua điện thoại|Hỏi giấy tờ cần mang|Lập danh sách đi chợ|Báo thay đổi do bão|Xác nhận trước chuyến đi|Chúc mừng thầy cô|Hỏi thủ tục du học|Đề xuất nơi ăn trưa|Nhờ chuẩn bị phòng|Thông báo lịch họp|Đề nghị cách điều hành họp|Mô tả tình hình ở ga|Hỏi về buổi đào tạo|Đón khách tại công ty|Hướng dẫn khách ở lễ tân".split(
    "|",
  );
export function Lessons({ lesson, pick, go, account }) {
  const [stage, set] = useState(Math.floor((lesson - 1) / 10));
  return (
    <>
      <p>5 chặng · Mỗi bài một tình huống có thể nói được.</p>
      <label className="stage">
        Chặng
        <select value={stage} onChange={(e) => set(+e.target.value)}>
          {[0, 1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n + 1} · Bài {n * 10 + 1} – {n * 10 + 10}
            </option>
          ))}
        </select>
      </label>
      <div className="path">
        {lessons.references
          .slice(stage * 10, stage * 10 + 10)
          .map(({ lesson: n, situation_ja: title }) => (
            <button
              key={n}
              className="station"
              aria-current={lesson === n ? "step" : undefined}
              onClick={() => {
                pick(n);
                go("dialogue", true);
              }}
            >
              <span className="number">{String(n).padStart(2, "0")}</span>
              <span>
                <strong>
                  {legacyStudy ? goals[n - 1] : frames[n - 1].goal}
                </strong>
                {legacyStudy ? (
                  <small lang="ja">{title}</small>
                ) : (
                  <small>{frames[n - 1].canDo[0].action}</small>
                )}
              </span>
              <span>
                <small>
                  {account.info.progress?.[n]?.length === 5
                    ? "Đủ 5 bước"
                    : lesson === n || account.info.progress?.[n]?.length
                      ? "Đang học"
                      : "Chưa bắt đầu"}
                </small>
                <span className="dots">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <i
                      key={i}
                      className={
                        account.info.progress?.[n]?.includes(i) ? "filled" : ""
                      }
                    />
                  ))}
                </span>
              </span>
              <ChevronRight />
            </button>
          ))}
      </div>
      <button onClick={() => set((stage + 1) % 5)}>
        <BookOpen />
        {stage === 4 ? "Về chặng đầu" : "Chặng tiếp"}
      </button>
    </>
  );
}

function savedStep(n) {
  try {
    return Math.min(
      4,
      Math.max(0, Number(sessionStorage.getItem("mock.step." + n)) || 0),
    );
  } catch {
    return 0;
  }
}
export function LessonPlayer({ lesson, go, account }) {
  const [index, change] = useState(() =>
    savedStep(account.profile + "." + lesson),
  );
  const ref = lessons.references[lesson - 1];
  const line = ref.script[index === 3 ? 1 : 0].ja;
  const names = [
    "Nhại câu mẫu",
    "Thay một cụm",
    "Phản xạ",
    "Nhập vai",
    "Nói tự do",
  ];
  function advance(step) {
    change(step);
    try {
      sessionStorage.setItem(
        "mock.step." + account.profile + "." + lesson,
        step,
      );
    } catch {
      /* memory only */
    }
  }
  return (
    <section className="player">
      <p>
        Bài {lesson} ·{" "}
        {legacyStudy ? goals[lesson - 1] : frames[lesson - 1].goal}
      </p>
      <Stepper step={index + 1} total={5} />
      <CanDo lesson={lesson} account={account}/>
      {!legacyStudy && (
        <details className="box">
          <summary>Xong bài này, tôi nói được gì?</summary>
          <ul>
            {frames[lesson - 1].canDo.map((c) => (
              <li key={c.id}>{c.action}</li>
            ))}
          </ul>
          <p>Chưa duyệt bản xứ · {frames[lesson - 1].scope}</p>
        </details>
      )}
      <div className="box">
        <h2>{names[index]}</h2>
        {index === 3 && lesson <= lot.length && (
          <button onClick={() => go("stage")}>Mở sân khấu nhập vai</button>
        )}
        <p>
          {
            [
              "Nghe rồi nhắc lại câu mẫu.",
              "Thay một chi tiết bằng thông tin của bạn.",
              "Nghe và đáp ngay khi câu kết thúc.",
              "Bạn là người đối thoại. Hãy đáp lại theo cách của bạn.",
              "Tự kể lại tình huống trong hai câu ngắn.",
            ][index]
          }
        </p>
        {lesson <= lot.length ? (
          <LessonStep
            key={index}
            lesson={lesson}
            account={account}
            index={index}
          />
        ) : (
          <>
            <p>[MOCK] {line}</p>
            <Listen line={line} />
          </>
        )}
        <div className="row">
          <button
            disabled={
              !account.ready ||
              !account.info.hash ||
              account.info.progress?.[lesson]?.includes(index + 1)
            }
            onClick={() =>
              account.save("lesson_step_done", { lesson, step: index + 1 })
            }
          >
            {account.info.progress?.[lesson]?.includes(index + 1)
              ? "Đã lưu bước này"
              : "Xác nhận đã tự luyện bước này"}
          </button>
        </div>
        <div className="between">
          <button disabled={!index} onClick={() => advance(index - 1)}>
            Bước trước
          </button>
          <Action
            onClick={() => {
              if (index === 4) {
                advance(0);
                go("lessons");
              } else advance(index + 1);
            }}
          >
            {index === 4 ? "Về lộ trình" : "Bước tiếp"}
            <ArrowRight />
          </Action>
        </div>
      </div>
    </section>
  );
}
