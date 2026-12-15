import { useEffect, useState, useRef, useCallback } from "react";
import { liveQuery } from "dexie";
import { legacyStudy } from "../lib/features";
import { MyInfo } from "./my-info";
import samples from "../data/speaking-audio.json";
import { stopSample } from "../lib/sample-audio";
function VoiceChoice() {
  const [voices, update] = useState([]);
  const [selected, select] = useState("");
  const [error, warn] = useState("");
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const refresh = () =>
      update(synth.getVoices().filter((v) => /^ja(?:[-_]|$)/i.test(v.lang)));
    refresh();
    try {
      select(localStorage.getItem("nihongo.voice") || "");
    } catch {
      warn("Trình duyệt đang chặn lưu lựa chọn.");
    }
    synth.addEventListener?.("voiceschanged", refresh);
    return () => synth.removeEventListener?.("voiceschanged", refresh);
  }, []);
  return (
    <>
      <h3>Giọng đọc tiếng Nhật</h3>
      <label>
        Giọng tổng hợp
        <select
          style={{ maxWidth: "100%", minHeight: 44 }}
          value={selected}
          onChange={(e) => {
            try {
              localStorage.setItem("nihongo.voice", e.target.value);
              select(e.target.value);
            } catch {
              warn("Trình duyệt đang chặn lưu lựa chọn.");
            }
          }}
        >
          <option value="">Tự động · ưu tiên MP3</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name}
              {v.localService ? "" : " (qua mạng)"}
            </option>
          ))}
        </select>
      </label>
      <p>{Object.keys(samples).length} MP3 · Giọng tổng hợp VOICEVOX:四国めたん</p>
      <details>
        <summary>Thử loa bằng MP3 tiếng Nhật</summary>
        <p>Nhấn phát để nghe 「こんにちは。」. Đoạn này không cần giọng Nhật của máy.</p>
        <audio controls preload="none" style={{maxWidth:"100%"}}
          src={samples["こんにちは。"]} onPlay={stopSample}
          onError={()=>warn("Không tải được MP3. Hãy kiểm tra mạng và tải lại trang.")}/>
        <p>Nếu thanh thời gian chạy mà vẫn im, hãy bật tiếng tab, kiểm tra loa hoặc tai nghe và âm lượng trình duyệt trong bộ trộn âm lượng.</p>
        <a href={samples["こんにちは。"]} target="_blank" rel="noreferrer">Mở MP3 ở tab mới</a>
      </details>
      {!voices.length && (
        <p>
          Chưa thấy giọng Nhật để đọc câu mới. Bạn vẫn nghe được các câu có MP3.
        </p>
      )}
      {error && <p role="status">{error}</p>}
    </>
  );
}
import { CloudOff, RefreshCw, Download, FileUp } from "lucide-react";
import { getSupabaseClient, syncConfigured } from "../data/supabaseClient";
import {
  studyDb as db,
  captureWorkflows,
  readEvents,
  scoped,
  append,
  saveRecording,
  mergeGuest,
} from "../lib/store";
import { digest, replay, guest } from "../lib/events";
import { synchronize, supabaseRemote } from "../lib/sync";
import { dump, restore, packAudio, unpackAudio } from "../lib/backup";
import { Action } from "./kit";
import "./account.css";

const secure = Boolean(
  globalThis.crypto?.subtle && globalThis.crypto?.randomUUID,
);
const client = () => (syncConfigured && secure ? getSupabaseClient() : null);
const snapshot = {
  preferences: {},
  hash: "",
  count: 0,
  pending: 0,
  recordings: [],
  lastSync: null,
};
export function useAccount() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!syncConfigured || !secure);
  const [online, network] = useState(navigator.onLine);
  const [data, update] = useState(snapshot);
  const [busy, setBusy] = useState(false),
    [error, fail] = useState("");
  const [proposal, ask] = useState(null);
  const profile = user?.id || guest;
  const active = useRef(profile);
  active.current = profile;
  const running = useRef(null);
  const info = data.profile === profile ? data : snapshot;
  useEffect(() => {
    const change = () => network(navigator.onLine);
    window.addEventListener("online", change);
    window.addEventListener("offline", change);
    let sub;
    try {
      sub = client()?.auth.onAuthStateChange((event, session) => {
        setUser(session?.user || null);
        setReady(true);
      }).data.subscription;
    } catch {
      fail("Chưa kết nối được tài khoản.");
      setReady(true);
    }
    return () => {
      sub?.unsubscribe();
      window.removeEventListener("online", change);
      window.removeEventListener("offline", change);
    };
  }, []);
  useEffect(() => {
    ask(null);
    setBusy(false);
    if (!ready || !secure) return;
    let alive = true,
      sequence = 0;
    const sub = liveQuery(() =>
      db.transaction("r", db.tables, async () => {
        const events = await readEvents(db, profile);
        const pending = await scoped(db, "outbox", profile).count();
        const recordings = await scoped(db, "recordings", profile).toArray();
        const lastSync = (await db.syncStates.get(profile))?.lastSync;
        return { events, pending, recordings, lastSync };
      }),
    ).subscribe({
      next: async ({ events, ...rest }) => {
        const rev = ++sequence;
        try {
          const state = replay(events);
          const hash = await digest(state);
          if (alive && rev === sequence)
            update({
              profile,
              hash,
              count: events.length,
              preferences: state.preferences,
              progress: legacyStudy
                ? state.lessonProgress
                : state.history.reduce((steps, e) => {
                    if (
                      e.type === "lesson_step_done" &&
                      e.payload.courseVersion === 3
                    ) {
                      const list = (steps[e.payload.lesson] ??= []);
                      if (!list.includes(e.payload.step))
                        list.push(e.payload.step);
                    }
                    return steps;
                  }, {}),
              study: state,
              ...rest,
            });
        } catch {
          if (alive)
            fail("Không thể dựng lại dữ liệu. Hãy giữ bản sao trên máy.");
        }
      },
      error: () => {
        if (alive)
          fail("Không thể mở dữ liệu trên máy. Kiểm tra quyền lưu trữ.");
      },
    });
    const capture = captureWorkflows(db).catch(() => {
      if (alive) fail("Chưa đọc được kho bài cũ. Dữ liệu gốc vẫn ở máy.");
    });
    if (profile !== guest) {
      capture
        .then(() => mergeGuest(db, profile, true))
        .then((diff) => {
          if (
            alive &&
            diff.added &&
            !sessionStorage.getItem("skipMerge." + profile)
          )
            ask({ ...diff, profile });
        })
        .catch(() => {
          if (alive) fail("Chưa đọc được dữ liệu khách.");
        });
    }
    return () => {
      alive = false;
      sub.unsubscribe();
    };
  }, [profile, ready]);
  const sync = useCallback(async () => {
    if (
      !ready ||
      !online ||
      profile === guest ||
      active.current !== profile ||
      running.current === profile
    )
      return;
    running.current = profile;
    setBusy(true);
    fail("");
    try {
      await synchronize(db, profile, supabaseRemote(client(), profile));
    } catch {
      if (active.current === profile)
        fail(
          "Chưa đồng bộ được. Kiểm tra mạng và cấu hình bảng rồi thử lại. Dữ liệu vẫn ở máy.",
        );
    } finally {
      if (running.current === profile) running.current = null;
      if (active.current === profile) setBusy(false);
    }
  }, [profile, online, ready]);
  useEffect(() => {
    if (profile === guest || !online) return;
    const timer = setTimeout(sync, 250),
      poll = setInterval(sync, 45000);
    window.addEventListener("focus", sync);
    return () => {
      clearTimeout(timer);
      clearInterval(poll);
      window.removeEventListener("focus", sync);
    };
  }, [profile, sync, online, info.pending]);
  function save(type, payload) {
    if (!ready || !secure || active.current !== profile) {
      fail(
        "Chưa lưu được. Hãy mở bằng HTTPS hoặc localhost và chờ hồ sơ sẵn sàng.",
      );
      return;
    }
    const versioned = [
      "lesson_step_done",
      "review_progress",
      "reflex_attempt",
      "reflex_check",
      "roleplay_attempt",
    ];
    return append(
      db,
      profile,
      type,
      !legacyStudy && versioned.includes(type)
        ? { ...payload, courseVersion: 3 }
        : payload,
    ).catch(() => fail("Không lưu được thay đổi trên máy."));
  }
  async function merge(accept) {
    try {
      if (accept) {
        await mergeGuest(db, profile);
        await sync();
      } else sessionStorage.setItem("skipMerge." + profile, "1");
      ask(null);
    } catch {
      fail("Chưa gộp được. Bản khách vẫn còn nguyên.");
    }
  }
  async function login() {
    try {
      const { error } = await client().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: location.origin + "/settings" },
      });
      if (error) throw error;
    } catch {
      fail("Chưa mở được đăng nhập Google. Kiểm tra cấu hình rồi thử lại.");
    }
  }
  async function logout() {
    try {
      const { error } = await client().auth.signOut({ scope: "local" });
      if (error) throw error;
      fail("");
    } catch {
      fail("Chưa đăng xuất được. Hãy thử lại.");
    }
  }
  const status = !secure
    ? "Cần HTTPS"
    : !ready
      ? "Đang mở…"
      : !online
        ? "Chờ mạng"
        : !user
          ? "Lưu trên máy"
          : busy
            ? "Đang đồng bộ"
            : error || info.pending || !info.lastSync
              ? "Chờ đồng bộ"
              : "Đã đồng bộ";
  return {
    profile,
    user,
    ready,
    online,
    status,
    info,
    error,
    login,
    logout,
    sync,
    busy,
    save,
    async saveClip(blob, payload) {
      if (!ready || !secure || active.current !== profile) return false;
      try {
        return await saveRecording(db, profile, blob, payload);
      } catch {
        fail("Chưa lưu được âm thanh. Kiểm tra dung lượng trên thiết bị.");
        return false;
      }
    },
    proposal: proposal?.profile === profile ? proposal : null,
    merge,
    preview: async () =>
      ask({ ...(await mergeGuest(db, profile, true)), profile }),
  };
}

export function ConnectionGate({ online, children }) {
  const [retry, check] = useState(false);
  if (online) return children;
  return (
    <section className="box">
      <CloudOff />
      <h2>Đang chờ mạng</h2>
      <p>
        Hãy kết nối lại để vào lượt học. Bạn vẫn có thể mở Cài đặt và sao lưu dữ
        liệu trên máy.
      </p>
      <button
        onClick={() => {
          check(true);
          if (navigator.onLine) location.reload();
        }}
      >
        Thử lại
      </button>
      {retry && (
        <p role="status">Chưa thấy kết nối. Trang sẽ tự mở khi có mạng.</p>
      )}{" "}
      <a href="/settings">Cài đặt</a>
    </section>
  );
}

function download(data, name, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function Recording({ item }) {
  const [src, set] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(item.blob);
    set(url);
    return () => URL.revokeObjectURL(url);
  }, [item.blob]);
  return (
    <audio aria-label="Bản ghi trên máy" controls src={src || undefined} />
  );
}
export function Settings({ account, theme, dark }) {
  const {
    profile: p,
    user,
    ready,
    online,
    status,
    info,
    error,
    login,
    logout,
    sync,
    busy,
    preview,
    merge,
    proposal,
  } = account;
  const [file, setFile] = useState(null),
    [message, show] = useState(""),
    [working, work] = useState(false);
  async function run(fn) {
    if (working) return;
    work(true);
    show("");
    try {
      await fn();
    } catch {
      show(
        "Không thể thực hiện. Kiểm tra định dạng, mã toàn vẹn và đúng hồ sơ đã xuất.",
      );
    } finally {
      work(false);
    }
  }
  async function load(e, audio) {
    const selected = e.target.files[0];
    e.target.value = "";
    if (!selected) return;
    setFile(null);
    await run(async () => {
      if (selected.size > 150 * 1024 * 1024) throw Error("size");
      if (audio) {
        const count = await unpackAudio(
          db,
          p,
          new Uint8Array(await selected.arrayBuffer()),
        );
        show("Đã thêm " + count + " bản ghi trên máy.");
      } else {
        const json = JSON.parse(await selected.text());
        const diff = await restore(db, p, json);
        setFile({ json, diff });
      }
    });
  }
  return (
    <div className="settings">
      <h1>Cài đặt</h1>
      <p>Tiến độ theo hồ sơ · AI đang tắt</p>
      {!secure && (
        <p className="notice">
          Mở bằng HTTPS hoặc localhost để dùng lưu trữ và SHA-256.
        </p>
      )}
      <div className="split">
        <section className="box">
          <h2>Tài khoản & đồng bộ</h2>
          <p>{user?.email || (user ? "Đã đăng nhập" : "Hồ sơ khách")}</p>
          <span className="pill" role="status">
            {status}
          </span>
          <p>
            {info.count} sự kiện · {info.pending} chờ gửi
          </p>
          {info.lastSync && (
            <small>
              Lần đồng bộ gần nhất ·{" "}
              {new Date(info.lastSync).toLocaleString("vi-VN")}
            </small>
          )}
          {error && (
            <div className="notice" role="alert">
              {error}
            </div>
          )}
          <div className="row">
            {user ? (
              <>
                <Action disabled={busy || !online} onClick={sync}>
                  <RefreshCw />
                  Đồng bộ ngay
                </Action>
                <button onClick={logout} disabled={busy}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <Action
                disabled={!ready || !online || !syncConfigured || !secure}
                onClick={login}
              >
                Đăng nhập Google
              </Action>
            )}
          </div>
          {!syncConfigured && (
            <p>Chưa cấu hình Supabase. Bạn vẫn có thể dùng hồ sơ khách.</p>
          )}
          {user && !proposal && (
            <button onClick={() => run(preview)}>Xem dữ liệu khách</button>
          )}
          {user && proposal && (
            <div className="tint">
              <h3>Gộp dữ liệu khách?</h3>
              <p>
                Thêm {proposal.added} sự kiện · {proposal.duplicate} trùng. Bản
                khách vẫn ở đây. Âm ghi không được gộp.
              </p>
              <div className="row">
                <button disabled={!proposal.added} onClick={() => merge(true)}>
                  Gộp vào tài khoản
                </button>
                <button onClick={() => merge(false)}>Để sau</button>
              </div>
            </div>
          )}
          <h3>Mã kiểm tra dữ liệu</h3>
          <small>State Hash · SHA-256</small>
          <output data-testid="hash">{info.hash || "Chưa có mã"}</output>
          <button
            disabled={!info.hash}
            onClick={() =>
              run(async () => {
                await navigator.clipboard.writeText(info.hash);
                show("Đã sao chép mã.");
              })
            }
          >
            Sao chép mã
          </button>
          <VoiceChoice />
          <MyInfo account={account} />
          <h3>Giao diện</h3>
          <button onClick={theme}>
            {dark ? "Bật nền sáng" : "Bật nền tối"}
          </button>
        </section>
        <div>
          <section className="box">
            <h2>Sao lưu dữ liệu</h2>
            <p>
              JSON chứa hồ sơ hiện tại, không kèm âm ghi. Chỉ nhập vào đúng hồ
              sơ. Giữ tệp ở nơi riêng tư.
            </p>
            <fieldset disabled={!ready || !info.hash || working}>
              <button
                onClick={() =>
                  run(async () =>
                    download(
                      JSON.stringify(await dump(db, p)),
                      "nihongo-" + Date.now() + ".json",
                      "application/json",
                    ),
                  )
                }
              >
                <Download />
                Xuất sao lưu JSON
              </button>
              <label>
                <FileUp /> Nhập JSON để xem trước
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => load(e, false)}
                />
              </label>
              {file && (
                <div className="tint">
                  <h3>Xem trước</h3>
                  <p>
                    Thêm {file.diff.added} · Bỏ {file.diff.removed} · Trùng{" "}
                    {file.diff.duplicate}
                  </p>
                  <small>
                    Dữ liệu cũ · Thêm {file.diff.legacyAdded}, giữ nguyên hoặc
                    bỏ qua {file.diff.legacySkipped}
                  </small>
                  <div className="row">
                    <button
                      onClick={() =>
                        run(async () => {
                          const result = await restore(db, p, file.json, true);
                          show(
                            "Đã nhập " +
                              result.added +
                              " sự kiện mới. Trùng " +
                              result.duplicate +
                              ".",
                          );
                          setFile(null);
                        })
                      }
                    >
                      Xác nhận nhập
                    </button>
                    <button onClick={() => setFile(null)}>Hủy</button>
                  </div>
                </div>
              )}
            </fieldset>
            <div role="status">{working ? "Đang xử lý…" : message}</div>
          </section>
          <section className="box">
            <h2>Âm ghi trên thiết bị</h2>
            <p>
              {info.recordings.length} bản ghi · Âm thanh không tự đồng bộ. ZIP
              chỉ dành cho hồ sơ hiện tại.
            </p>
            <fieldset disabled={!info.hash || working}>
              <div className="row">
                <a href="/mic-test">Thử micro</a>
                <button
                  disabled={!info.recordings.length}
                  onClick={() =>
                    run(async () =>
                      download(
                        await packAudio(db, p),
                        "ghi-am-" + Date.now() + ".zip",
                        "application/zip",
                      ),
                    )
                  }
                >
                  Xuất ZIP
                </button>
              </div>
              <label>
                Nhập ZIP âm ghi
                <input
                  type="file"
                  accept=".zip,application/zip"
                  onChange={(e) => load(e, true)}
                />
              </label>
            </fieldset>
            {info.recordings.map((item) => (
              <Recording key={item.id} item={item} />
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
