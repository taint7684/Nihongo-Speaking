import { Studio, lot } from "./studio";
import { useState, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Play,
  Pause,
  AlertCircle,
  Coffee,
  Train,
  Store,
  Volume2,
} from "lucide-react";
import { Action, Stepper, Modes, Listen, MicButton, Hint, speak } from "./kit";
import { videoId } from "../lib/youtube";
import { VideoClip } from "./video-clip";

const questions = [
  [
    "お名前は何ですか。",
    "リンです。",
    "リンといいます。",
    "名前",
    "Bạn tên gì?",
  ],
  [
    "どこから来ましたか。",
    "ベトナムから来ました。",
    "ベトナムのハノイから来ました。",
    "ベトナム",
    "Bạn đến từ đâu?",
  ],
  [
    "お仕事は何ですか。",
    "会社員です。",
    "旅行会社で働いています。",
    "会社",
    "Bạn làm nghề gì?",
  ],
  [
    "趣味は何ですか。",
    "読書です。",
    "本を読むのが好きです。",
    "本",
    "Sở thích của bạn là gì?",
  ],
  [
    "休みの日は何をしますか。",
    "散歩します。",
    "よく近くの公園を散歩します。",
    "公園",
    "Ngày nghỉ bạn làm gì?",
  ],
];
export function Speaking() {
  const [i, pick] = useState(0),
    [text, edit] = useState(""),
    [feedback, set] = useState(false);
  const [question, answer, natural, word, hint] = questions[i];
  function move(next) {
    pick(next);
    edit("");
    set(false);
  }
  return (
    <>
      <p>
        Làm quen và giới thiệu bản thân · Nói theo ý bạn, từng câu ngắn thôi.
      </p>
      <Stepper step={i + 1} total={5} label="Câu" />
      <div className="split">
        <section className="box">
          <h2 className="cap">Câu hỏi</h2>
          <div className="jp" lang="ja">
            {question}
          </div>
          <Listen line={question}>Nghe câu hỏi</Listen>
          <Hint key={i}>
            <p>{hint}</p>
            <span className="pill" lang="ja">
              {word}
            </span>
            <p lang="ja">{answer}</p>
          </Hint>
        </section>
        <section className="box">
          <MicButton replay={question} done={() => edit((v) => v || answer)} />
          <label>
            Bạn đã nói
            <textarea
              lang="ja"
              value={text}
              onChange={(e) => {
                edit(e.target.value);
                set(false);
              }}
              placeholder="Nhập hoặc sửa bản chép tại đây"
            />
          </label>
          {feedback && (
            <div className="tint">
              <h2>Câu trả lời mẫu</h2>
              <small>Vừa sức</small>
              <b lang="ja">{answer}</b>
              <small>Tự nhiên nhất</small>
              <b lang="ja">{natural}</b>
            </div>
          )}
          <div className="row">
            <Action onClick={() => set(true)}>Nhận góp ý</Action>
            <button onClick={() => move(i)}>Nói lại</button>
          </div>
        </section>
      </div>
      <div className="between pager">
        <button disabled={!i} onClick={() => move(i - 1)}>
          <ArrowLeft />
          Câu trước
        </button>
        <button onClick={() => move((i + 1) % 5)}>
          {i === 4 ? "Luyện lại" : "Câu tiếp"}
          <ArrowRight />
        </button>
      </div>
    </>
  );
}
const pairs = [
  [
    "おばさん",
    "おばあさん",
    "おばあさんは元気です。",
    "Giữ âm あ thêm một nhịp. Mở miệng tự nhiên và giữ nguyên khẩu hình.",
  ],
  [
    "きて",
    "きって",
    "切手をください。",
    "Với っ, giữ hơi một nhịp trước khi bật âm て.",
  ],
  [
    "びよういん",
    "びょういん",
    "病院に行きます。",
    "Đọc びょ liền một nhịp, môi tròn nhẹ ở cuối.",
  ],
];
export function Sounds() {
  const [i, pick] = useState(0),
    [result, set] = useState("");
  const [a, b, line, tip] = pairs[i];
  return (
    <>
      <p>Nghe từng cặp âm rồi thử nói cả câu.</p>
      <Stepper step={i + 1} total={pairs.length} label="Cặp" />
      <div className="split">
        <section className="box">
          <h2 className="cap">Bước 1 · Nghe & nhìn khẩu hình</h2>
          <div className="pair">
            {[a, b].map((x) => (
              <div key={x}>
                <div className="jp" lang="ja">
                  {x}
                </div>
                <Listen line={x}>Nghe</Listen>
              </div>
            ))}
          </div>
          <div className="tint">
            <b>Mẹo</b> · {tip}
          </div>
        </section>
        <section className="box">
          <h2 className="cap">Bước 2 · Nói thành câu</h2>
          <div className="jp" lang="ja">
            {line}
          </div>
          <MicButton replay={line} done={() => set("Chọn cảm nhận của bạn")} />
          <h3>Tự đối chiếu</h3>
          <div className="row">
            <button onClick={() => set("Đã phân biệt được")}>
              <Check />
              Đã rõ
            </button>
            <button onClick={() => set("Thử chậm thêm một nhịp")}>
              <AlertCircle />
              Cần luyện thêm
            </button>
          </div>
          {result && (
            <div
              role="status"
              className={result.startsWith("Thử") ? "notice" : "tint"}
            >
              {result}
            </div>
          )}
          <div className="between">
            <button onClick={() => set("")}>Nói lại</button>
            <Action
              onClick={() => {
                pick((i + 1) % pairs.length);
                set("");
              }}
            >
              Bài kế tiếp
              <ArrowRight />
            </Action>
          </div>
        </section>
      </div>
    </>
  );
}
const cues = [
  ["何を飲みますか。", "お茶をお願いします。", "Gọi trà", Coffee],
  ["どこへ行きますか。", "京都へ行きます。", "Đi Kyoto", Train],
  ["いくつですか。", "二つください。", "Mua hai cái", Store],
  ["コーヒーはどうですか。", "はい、お願いします。", "Đồng ý", Coffee],
  ["何で行きますか。", "電車で行きます。", "Đi tàu", Train],
  ["袋は要りますか。", "いいえ、結構です。", "Từ chối", Store],
  ["ミルクは入れますか。", "少しお願いします。", "Một ít", Coffee],
  ["何時に出ますか。", "九時に出ます。", "Chín giờ", Train],
  ["これはいくらですか。", "五百円です。", "Năm trăm yên", Store],
  ["おかわりは。", "もう一杯お願いします。", "Thêm một cốc", Coffee],
];
export function Reflex({ lesson }) {
  const [i, pick] = useState(0),
    [mode, change] = useState(0),
    [flip, turn] = useState(false),
    [known, mark] = useState([]),
    [quiz, say] = useState("");
  const [q, a, vi, Icon] = cues[i];
  function jump(n) {
    pick(n);
    turn(false);
    say("");
  }
  return (
    <>
      <div className="between">
        <p>Nghe câu hỏi, đáp ngay bằng tiếng Nhật.</p>
        <Modes
          items={["Thẻ", "Danh sách", "Trắc nghiệm", "Kiểm tra mốc"]}
          index={mode}
          change={(m) => {
            change(m);
            jump(i);
          }}
        />
      </div>
      <div className="compact">
        <small>Bộ 1.000 câu · 10 thẻ minh họa</small>
        <button onClick={() => change(3)}>
          Đã biết {known.length}/10 · Kiểm tra 10 câu
        </button>
        <button onClick={() => change(3)}>
          {known.length}/50 · Bài kiểm 50
        </button>
      </div>
      {mode === 1 ? (
        <section className="box">
          {cues.map(([line], n) => (
            <button
              className="listline"
              key={line}
              onClick={() => {
                jump(n);
                change(0);
              }}
            >
              {n + 1} · {line}
            </button>
          ))}
        </section>
      ) : mode === 3 ? (
        <section className="box">
          <h2>Kiểm tra mốc</h2>
          <p>Thử một lượt 10 câu. Bài kiểm 50 câu sẽ có khi đủ dữ liệu.</p>
          <Action
            onClick={() => {
              jump(0);
              change(2);
            }}
          >
            Thử 10 câu
          </Action>
        </section>
      ) : (
        <div className="centered">
          <Stepper step={i + 1} total={10} label="Thẻ" />
          <section className="box flash">
            <Icon />
            <div className="jp" lang="ja">
              {flip ? a : q}
            </div>
            {lesson <= 10 ? <small>{vi}</small> : <Hint key={i}>{vi}</Hint>}
            <Listen line={flip ? a : q} auto>
              Nghe lại
            </Listen>
            {mode === 2 ? (
              <>
                <div className="row">
                  {[
                    ...new Set([
                      a,
                      cues[(i + 1) % 10][1],
                      cues[(i + 2) % 10][1],
                    ]),
                  ]
                    .sort()
                    .map((x) => (
                      <button
                        key={x}
                        onClick={() =>
                          say(x === a ? "Đã khớp câu mẫu" : "Thử nghe lại nhé")
                        }
                      >
                        {x}
                      </button>
                    ))}
                </div>
                <p role="status">{quiz}</p>
                <Action onClick={() => jump((i + 1) % 10)}>Câu tiếp</Action>
              </>
            ) : (
              <>
                <MicButton replay={q} done={() => turn(true)} />
                <Action onClick={() => turn(!flip)}>
                  {flip ? "Xem câu hỏi" : "Lật thẻ xem đáp án"}
                </Action>
              </>
            )}
          </section>
          {mode === 0 && (
            <section className="box">
              <h2 className="cap">Sau khi lật thẻ · Tự đánh giá</h2>
              <div className="grade">
                {["Chưa nhớ", "Còn chậm", "Bật ra"].map((x, n) => (
                  <button
                    key={x}
                    disabled={!flip}
                    onClick={() => {
                      mark((old) => [
                        ...old.filter((v) => v !== i),
                        ...(n === 2 ? [i] : []),
                      ]);
                      jump((i + 1) % 10);
                    }}
                  >
                    {x}
                    <small>
                      {["Ôn lại ngay", "Sau 1 ngày", "Sau 4 ngày"][n]}
                    </small>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}
export function FreeTalk() {
  const [mode, change] = useState(0),
    [messages, update] = useState([]),
    [draft, edit] = useState(""),
    [end, finish] = useState(false);
  function send() {
    if (draft.trim()) {
      update([...messages, draft]);
      edit("");
    }
  }
  return (
    <>
      <div className="between">
        <p>Chủ đề · Ngày nghỉ của bạn</p>
        <Modes
          items={["Trò chuyện", "Huấn luyện", "Nhiệm vụ"]}
          index={mode}
          change={change}
        />
      </div>
      <div className="split chat">
        <section className="box">
          <div className="between">
            <span className="pill">Hội thoại mẫu · AI tắt</span>
            <button
              onClick={() => {
                if (end) update([]);
                finish(!end);
              }}
            >
              {end ? "Bắt đầu lại" : "Kết thúc hội thoại"}
            </button>
          </div>
          {mode !== 0 && (
            <div className="tint">
              {mode === 1
                ? "Thêm thời gian và địa điểm vào lời kể."
                : "Kể hai việc đã làm rồi hỏi lại người đối diện."}
            </div>
          )}
          <div className="bubble" lang="ja">
            休みの日は何をしますか。
            <Listen line="休みの日は何をしますか。">Nghe lại</Listen>
          </div>
          {messages.map((m, i) => (
            <div key={i}>
              <div className="bubble mine">{m}</div>
              <div className="bubble" lang="ja">
                {
                  [
                    "そうですか。どこで？",
                    "いいですね。だれと？",
                    "それから？",
                  ][i % 3]
                }
              </div>
            </div>
          ))}
          {!end ? (
            <>
              <div className="row">
                {["Nói thêm chi tiết", "Nêu phương án khác", "Hỏi AI"].map(
                  (x, i) => (
                    <button
                      key={x}
                      onClick={() =>
                        edit(
                          draft + ["それから、", "ほかには、", "あなたは？"][i],
                        )
                      }
                    >
                      {x}
                    </button>
                  ),
                )}
              </div>
              <MicButton
                done={() => edit(draft || "よく散歩します。")}
                replay="休みの日は何をしますか。"
              />
              <div className="row">
                <input
                  aria-label="Lời của bạn"
                  placeholder="Nhập câu bạn muốn nói"
                  value={draft}
                  onChange={(e) => edit(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) send();
                  }}
                />
                <Action disabled={!draft.trim()} onClick={send}>
                  Gửi
                </Action>
              </div>
            </>
          ) : (
            <div className="tint">
              Đã khép lại buổi nói · {messages.length} lượt của bạn
            </div>
          )}
        </section>
        <div>
          <section className="box">
            <h2 className="cap">Cụm từ giữ nhịp</h2>
            <div className="row">
              {["ええと…", "そうですね。", "なるほど。", "それで？"].map(
                (x) => (
                  <button key={x} onClick={() => speak(x)}>
                    {x}
                  </button>
                ),
              )}
            </div>
          </section>
          <section className="box">
            <h2>Buổi này</h2>
            <p>Bạn đã nói {messages.length} lượt</p>
            <p>
              {messages.length
                ? "Bạn nói 68% · AI nói 32% [MOCK]"
                : "Tỉ lệ sẽ hiện sau lượt đầu."}
            </p>
            <small>Mục tiêu · Bạn nói ít nhất 65%</small>
          </section>
        </div>
      </div>
    </>
  );
}
import clips from "../data/speaking-audio.json";
export function Shadowing({ lesson, account }) {
  return <ShadowSession key={lesson} lesson={lesson} account={account} />;
}
function ShadowSession({ lesson, account }) {
  const data = lot[lesson - 1];
  const tracks = data.shadowing
    ? [...data.dialogues.D1, ...data.shadowing].map((t) => ({
        line: t.ja,
        kana: t.kana,
        src: clips[t.ja],
      }))
    : data.dialogues.D1.flatMap((t, j) =>
        t.ja
          .split("。")
          .filter(Boolean)
          .map((line, k) => ({
            line: line + "。",
            kana: t.kana.split("。")[k],
            src:
              "/audio/REF-L" +
              String(lesson).padStart(2, "0") +
              "-0" +
              (j + 1) +
              "-0" +
              (k + 1) +
              ".mp3",
          })),
      );
  const [step, next] = useState(0),
    [i, pick] = useState(0),
    [rate, speed] = useState(1),
    [ruby, toggle] = useState(true);
  const [link, edit] = useState(""),
    [playing, play] = useState(false),
    [a, start] = useState(0),
    [b, end] = useState(0),
    [loop, repeat] = useState(false);
  const audio = useRef(null);
  const video = videoId(link);
  const sample = tracks[i].line;
  function listen(n) {
    const player = audio.current;
    if (!player) return;
    if (n !== i) {
      start(0);
      end(0);
      repeat(false);
      pick(n);
    }
    player.src = tracks[n].src;
    player.defaultPlaybackRate = rate;
    player.playbackRate = rate;
    player.play().catch(() => {
      play(false);
      if (player.isConnected) speak(tracks[n].line, rate);
    });
  }
  const steps = ["Xem", "Nhại đồng thời", "Nhại trễ", "Kể lại"];
  return (
    <>
      <p>{data?.goal} · Nghe từng câu rồi nói theo.</p>
      <Modes items={steps} index={step} change={next} />
      <div className="split">
        <div>
          <section className="box">
            {!link ? (
              <>
                <div className="row">
                  <button
                    aria-label={playing ? "Tạm dừng" : "Phát"}
                    title={playing ? "Tạm dừng" : "Phát"}
                    onClick={() =>
                      playing
                        ? audio.current.pause()
                        : audio.current.play().catch(() => {
                            play(false);
                            if (audio.current) speak(sample, rate);
                          })
                    }
                  >
                    {playing ? <Pause /> : <Play />}
                  </button>
                  <audio
                    ref={audio}
                    controls
                    src={tracks[i].src}
                    onPlay={() => play(true)}
                    onLoadedMetadata={(e) => {
                      e.currentTarget.playbackRate = rate;
                    }}
                    onPause={() => play(false)}
                    onTimeUpdate={({ target }) => {
                      if (loop && target.currentTime >= b)
                        target.currentTime = a;
                    }}
                  />
                </div>
                <div className="row">
                  {[0.5, 0.75, 1, 1.25].map((r) => (
                    <button
                      key={r}
                      aria-pressed={r === rate}
                      onClick={() => {
                        speed(r);
                        audio.current.playbackRate = r;
                      }}
                    >
                      {r}×
                    </button>
                  ))}
                </div>
                <div className="row">
                  <button
                    onClick={() => {
                      start(audio.current.currentTime);
                      repeat(false);
                    }}
                  >
                    Đặt A · {a.toFixed(1)}
                  </button>
                  <button
                    onClick={() => {
                      end(audio.current.currentTime);
                      repeat(false);
                    }}
                  >
                    Đặt B · {b.toFixed(1)}
                  </button>
                  <button
                    disabled={b <= a}
                    aria-pressed={loop}
                    onClick={() => {
                      repeat(!loop);
                      if (!loop) {
                        audio.current.currentTime = a;
                        audio.current.play().catch(() => play(false));
                      }
                    }}
                  >
                    Lặp A–B
                  </button>
                </div>
                <small>
                  Giọng tổng hợp · VOICEVOX:四国めたん · VOICEVOX:ずんだもん
                </small>
              </>
            ) : video ? (
              <VideoClip key={video} id={video} account={account} />
            ) : (
              <div className="notice">Chưa nhận ra liên kết YouTube.</div>
            )}
            <details>
              <summary>Dùng video YouTube</summary>
              <label>
                Liên kết YouTube
                <input
                  type="url"
                  value={link}
                  onChange={(e) => {
                    edit(e.target.value);
                    play(false);
                    repeat(false);
                    speed(1);
                  }}
                />
              </label>
            </details>
            {link && (
              <>
                <p>Nếu video bị chặn, hãy chuyển sang bài audio.</p>
                <button onClick={() => edit("")}>
                  Dùng bài audio thay thế
                </button>
                {video && (
                  <button
                    onClick={() =>
                      account.save("youtube_clip_add", {
                        id: video,
                        url: "https://youtu.be/" + video,
                      })
                    }
                  >
                    Lưu video
                  </button>
                )}
              </>
            )}
          </section>
          <section className="box">
            <h2>
              {step + 1} · {steps[step]}
            </h2>
            <p>
              {
                [
                  "Nghe mẫu và để ý nhịp ngắt.",
                  "Nói cùng lúc với giọng mẫu.",
                  "Chờ một nhịp rồi nhắc lại.",
                  "Giới thiệu lại bằng lời của bạn.",
                ][step]
              }
            </p>
            <Studio
              key={sample}
              line={sample}
              lesson={lesson}
              task="shadow"
              account={account}
              onClip={() =>
                account.save("shadow_attempt", { lesson, step, phrase: i })
              }
            />
            <Action onClick={() => next((step + 1) % 4)}>
              {step === 3 ? "Luyện lại" : "Tiếp theo · " + steps[step + 1]}
              <ArrowRight />
            </Action>
          </section>
        </div>
        <section className="box">
          <div className="between">
            <h2>Lời mẫu</h2>
            <button aria-pressed={ruby} onClick={() => toggle(!ruby)}>
              Furigana
            </button>
          </div>
          {link ? (
            <p>
              Video dùng lời thoại riêng. Quay về bài audio để nghe từng câu.
            </p>
          ) : (
            tracks.map((t, j) => (
              <button
                className="listline"
                key={j}
                aria-pressed={j === i}
                onClick={() => listen(j)}
              >
                <span lang="ja">
                  {step >= 2 ? "Đoạn " + (j + 1) : t.line}
                  {step < 2 && ruby && t.kana !== t.line && (
                    <small> {t.kana}</small>
                  )}
                </span>
              </button>
            ))
          )}
        </section>
      </div>
    </>
  );
}
