import { useState } from "react";
import { Listen } from "./kit";

const fields = {
  name: "Tên",
  country: "Quốc gia",
  job: "Nghề nghiệp",
  company: "Công ty",
  hometown: "Quê quán",
  age: "Tuổi",
  hobbies: "Sở thích (ngăn bằng dấu phẩy)",
};
export function MyInfo({ account }) {
  const info = account.info.study?.myInfo ?? {};
  const [message, notify] = useState("");
  return (
    <details>
      <summary>Thông tin của tôi</summary>
      <p>
        Không bắt buộc. Nhập bằng tiếng Nhật, có thể dùng tên luyện tập. Khi
        đăng nhập, các thay đổi được lưu trong lịch sử đồng bộ. Không nhập thông
        tin nhạy cảm.
      </p>
      <form
        key={JSON.stringify(info)}
        onSubmit={async (e) => {
          e.preventDefault();
          const values = Object.fromEntries(new FormData(e.currentTarget));
          const patch = {};
          for (const k of Object.keys(fields)) {
            const raw = values[k].trim();
            const value =
              k === "age"
                ? raw
                  ? Number(raw)
                  : null
                : k === "hobbies"
                  ? raw
                      .split(/[,、]/)
                      .map((x) => x.trim())
                      .filter(Boolean)
                  : raw;
            if (
              JSON.stringify(value) !==
              JSON.stringify(
                info[k] ?? (k === "age" ? null : k === "hobbies" ? [] : ""),
              )
            )
              patch[k] = value;
          }
          if (!Object.keys(patch).length) return notify("Chưa có thay đổi.");
          notify(
            (await account.save("my_info_changed", { fields: patch }))
              ? "Đã lưu thông tin luyện nói."
              : "Chưa lưu được. Kiểm tra dữ liệu và hồ sơ.",
          );
        }}
      >
        {Object.entries(fields).map(([k, label]) => (
          <label key={k}>
            {label}
            <input
              name={k}
              style={{ display: "block", width: "100%", minHeight: 44 }}
              type={k === "age" ? "number" : "text"}
              min={0}
              max={130}
              maxLength={80}
              defaultValue={
                Array.isArray(info[k]) ? info[k].join("、") : (info[k] ?? "")
              }
            />
          </label>
        ))}
        <button disabled={!account.ready}>Lưu thông tin</button>
        <p role="status">{message}</p>
      </form>
    </details>
  );
}
export function PersonalizedIntro({ account }) {
  const info = account.info.study?.myInfo ?? {};
  if (!info.name)
    return (
      <p>Để luyện với tên của bạn, điền Thông tin của tôi trong Cài đặt.</p>
    );
  const line = [
    "はじめまして。",
    info.name + "です。",
    info.hometown || info.country
      ? "しゅっしんは" + (info.hometown || info.country) + "です。"
      : "",
    info.job ? info.job + "です。" : "",
    "どうぞよろしくおねがいします。",
  ].join("");
  return (
    <details>
      <summary>Tập giới thiệu về mình</summary>
      <p lang="ja">{line}</p>
      <Listen line={line} />
    </details>
  );
}
