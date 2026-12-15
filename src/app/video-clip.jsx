import { useEffect, useRef, useState } from "react";

let pending;
function youtube() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!pending)
    pending = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const old = window.onYouTubeIframeAPIReady;
      const done = () => {
        clearTimeout(timeout);
        window.onYouTubeIframeAPIReady = old;
        if (window.YT?.Player) resolve(window.YT);
        else {
          pending = null;
          script.remove();
          reject(Error("iframe unavailable"));
        }
      };
      const timeout = setTimeout(done, 8000);
      window.onYouTubeIframeAPIReady = () => {
        done();
        old?.();
      };
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = done;
      document.head.append(script);
    });
  return pending;
}

export function VideoClip({ id, account }) {
  const host = useRef(null),
    player = useRef(null);
  const [title, name] = useState("Video YouTube"),
    [rates, options] = useState([]),
    [notice, show] = useState("Đang mở video…");
  const [a, start] = useState(0),
    [b, end] = useState(0),
    [loop, repeat] = useState(false);
  useEffect(() => {
    let closed = false;
    const fallback = () => {
      if (!closed) {
        show("Không mở được video. Hãy dùng bài audio thay thế.");
        options([]);
        repeat(false);
      }
    };
    const timer = setTimeout(fallback, 12000);
    const frame = document.createElement("iframe");
    frame.title = "Video YouTube";
    frame.allowFullscreen = true;
    frame.src =
      "https://www.youtube-nocookie.com/embed/" +
      id +
      "?enablejsapi=1&origin=" +
      encodeURIComponent(location.origin);
    host.current.replaceChildren(frame);
    const controller = new AbortController();
    const url = "https://www.youtube.com/watch?v=" + id;
    fetch(
      "https://www.youtube.com/oembed?format=json&url=" +
        encodeURIComponent(url),
      { signal: controller.signal, credentials: "omit" },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((meta) => {
        if (!closed && typeof meta?.title === "string") name(meta.title);
      })
      .catch(() => {});
    youtube()
      .then((YT) => {
        if (closed) return;
        player.current = new YT.Player(frame, {
          events: {
            onReady: ({ target }) => {
              if (!closed) {
                clearTimeout(timer);
                options(target.getAvailablePlaybackRates());
                show("");
              }
            },
            onError: fallback,
          },
        });
      })
      .catch(fallback);
    const hide = () => {
      if (document.hidden) player.current?.pauseVideo?.();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      closed = true;
      clearTimeout(timer);
      controller.abort();
      document.removeEventListener("visibilitychange", hide);
      player.current?.destroy?.();
      player.current = null;
      frame.remove();
    };
  }, [id]);
  useEffect(() => {
    if (!loop || b <= a) return;
    const token = setInterval(() => {
      const p = player.current;
      if (p?.getPlayerState?.() === 1 && p.getCurrentTime() >= b)
        p.seekTo(a, true);
    }, 150);
    return () => clearInterval(token);
  }, [loop, a, b]);
  return (
    <>
      <p>{title}</p>
      <div ref={host} />
      {notice && <p role="status">{notice}</p>}
      {rates.length > 0 && (
        <div className="row">
          <select
            aria-label="Tốc độ video"
            defaultValue={1}
            onChange={(e) =>
              player.current.setPlaybackRate(Number(e.target.value))
            }
          >
            {rates.map((r) => (
              <option key={r} value={r}>
                {r}×
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              start(player.current.getCurrentTime());
              repeat(false);
            }}
          >
            Mốc A · {a.toFixed(1)}
          </button>
          <button
            onClick={() => {
              end(player.current.getCurrentTime());
              repeat(false);
            }}
          >
            Mốc B · {b.toFixed(1)}
          </button>
          <button
            disabled={b <= a}
            aria-pressed={loop}
            onClick={() => {
              if (!loop) {
                player.current.seekTo(a, true);
                player.current.playVideo();
              }
              repeat(!loop);
            }}
          >
            Lặp video A–B
          </button>
          <button
            onClick={() =>
              account.save("youtube_clip_add", {
                id,
                url: "https://youtu.be/" + id,
                start: a,
                end: b > a ? b : null,
                title,
              })
            }
          >
            Lưu đoạn
          </button>
        </div>
      )}
    </>
  );
}
