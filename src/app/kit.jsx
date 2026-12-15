import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2, MicOff, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { speak } from "../lib/sample-audio";
export { speak };
export function Action({ children, ...props }) {
  return (
    <Button size="lg" className="action" {...props}>
      {children}
    </Button>
  );
}
export function Modes({ items, index, change }) {
  return (
    <div className="modes">
      {items.map((item, i) => (
        <button key={item} aria-pressed={index === i} onClick={() => change(i)}>
          {item}
        </button>
      ))}
    </div>
  );
}
export function Stepper({ step, total, label = "Bước" }) {
  return (
    <div className="steps">
      <b>
        {label} {step}/{total}
      </b>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={i < step ? "filled" : ""} />
      ))}
    </div>
  );
}
export function Empty() {
  return (
    <div className="empty" role="status">
      <SearchX />
      Chưa tìm thấy từ
    </div>
  );
}
export function Skeleton() {
  return (
    <div className="box skeleton" role="status" aria-label="Đang tải">
      <i />
      <i />
      <i />
    </div>
  );
}
export function Denied({ resume }) {
  return (
    <div className="notice" role="status">
      <MicOff /> <b>Chưa có quyền dùng mic</b>
      <p>Cho phép micro trong cài đặt trang hoặc nhập câu của bạn.</p>
      <button onClick={resume}>Luyện không dùng mic</button>
    </div>
  );
}
export function Listen({ line, children = "Nghe mẫu", auto = false }) {
  const [message, report] = useState("");
  const cancel = useRef(null);
  useEffect(() => {
    if (auto) cancel.current = speak(line, 1, undefined, report);
    const hide = () => {
      if (document.hidden) cancel.current?.();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      cancel.current?.();
    };
  }, [line, auto]);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          cancel.current = speak(line, 1, undefined, report);
        }}
      >
        <Volume2 />
        {children}
      </button>
      {message && (
        <small
          role="status"
          style={{ display: "block", overflowWrap: "anywhere" }}
        >
          {message}
        </small>
      )}
    </>
  );
}
export function MicButton({ done, initialDenied = false, replay }) {
  const [record, toggle] = useState(false);
  const [denied, deny] = useState(initialDenied);
  const ref = useRef(null);
  function press() {
    if (record) done?.();
    toggle(!record);
  }
  useEffect(() => {
    function keys(e) {
      if (e.key === "Escape") {
        toggle(false);
        return;
      }
      if (
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.target.closest("input,textarea,select,[contenteditable],dialog")
      )
        return;
      if (e.code === "Space" && !e.target.closest("button,summary,a")) {
        e.preventDefault();
        ref.current?.click();
      }
      if (e.key.toLowerCase() === "r" && replay) speak(replay);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [replay]);
  if (denied) return <Denied resume={() => deny(false)} />;
  const label = record ? "Dừng nói" : "Bắt đầu nói";
  return (
    <div className="record">
      <button
        ref={ref}
        className="mic"
        onClick={press}
        title={label}
        aria-label={label}
        aria-pressed={record}
      >
        {record ? <Square /> : <Mic />}
      </button>
      <div>
        <strong aria-live="polite">
          {record ? "Đang mô phỏng…" : "Sẵn sàng"}
        </strong>
        <small>
          {record ? "Bấm để dừng · Esc để hủy" : "Chạm mic hoặc nhấn Space"}
        </small>
      </div>
    </div>
  );
}
export function Hint({ children }) {
  const used = useRef(false);
  return (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open && !used.current) {
          used.current = true;
          window.dispatchEvent(
            new CustomEvent("lifeline_used", { detail: { v: 1, mock: true } }),
          );
        }
      }}
    >
      <summary>Gợi ý & câu mẫu</summary>
      <div className="tint">{children}</div>
    </details>
  );
}
