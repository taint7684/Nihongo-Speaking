import { batch } from "./validate-lot.js";
import { pathFor, fingerprints } from "./lot-state.js";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const digest = createHash("sha256");
const read = (p) => {
  const data = JSON.parse(readFileSync(p, "utf8"));
  digest.update(JSON.stringify(data));
  return data;
};
const frames = read("config/curriculum.json");
const lines = [
  "# Lô " + batch + " · Bản duyệt / 未承認",
  "Ghi bài, mã, tình huống, chỗ cần sửa, lý do và phương án. Đánh dấu riêng độ tự nhiên, lịch sự và phạm vi. Người soạn chưa xác nhận thay người duyệt.",
  "場面に合う自然な表現か、丁寧さは適切かをご確認ください。修正案と理由もお願いします。",
];
const add = (...s) => lines.push(...s);
for (let i = batch * 5 - 4; i <= batch * 5; i++) {
  const frame = frames[i - 1],
    file = (k) => read(pathFor(i, k));
  add(
    "## " + i + " · " + frame.goal,
    frame.register,
    frame.bridgeIn + " → " + frame.bridgeOut,
    "### D1",
  );
  const d = file("dialogues");
  for (const t of d.D1) add(t.ja + " / " + t.kana);
  const node = (t) =>
    add(
      t.target +
        " · " +
        t.partner +
        " → " +
        [...new Set(t.expects)].join(" / ") +
        " · " +
        t.onMiss,
    );
  add("### D2");
  d.D2.forEach(node);
  add("### D3 · Phản xạ");
  for (const t of file("reflex"))
    add(
      t.id +
        " " +
        t.group +
        " · " +
        t.cue +
        " → " +
        t.ja +
        " / " +
        t.variants.join(" / ") +
        " · " +
        t.vi,
    );
  add("### D4");
  d.D4.forEach(node);
  for (const r of file("roleplays")) {
    add("### " + r.scriptId);
    r.nodes.forEach(node);
    add("Biến cố");
    r.incidents.forEach(node);
  }
  add("### Từ và mẫu câu");
  for (const w of file("vocab"))
    add(
      w.id + " · " + w.ja + " / " + w.kana + " · " + w.vi + " · " + w.example,
    );
  for (const g of file("grammar"))
    add(
      g.id + " · " + g.label + " / " + g.trap + " · " + g.use,
      g.examples.join(" "),
    );
  const r = file("reading");
  add(
    "### Đọc và tả tranh",
    r.text,
    r.question + " → " + r.answer,
    file("pictures").tasks.join(" / "),
    "### Hai mẫu trả lời",
  );
  for (const t of file("speaking"))
    add(
      t.id + " · " + t.prompt,
      "1. " + t.easy + "\n2. " + t.natural,
      t.why.join(" "),
    );
  add(
    "- [ ] Giáo viên / người Nhật · ngày và nhận xét",
    "- [ ] Chủ dự án · ngày và nhận xét",
  );
}
const fp = fingerprints(batch);
add("SHA-256 bộ duyệt · " + fp.bundle, "SHA-256 phản xạ · " + fp.sha256);
writeFileSync("audit/LOT-" + batch + "-REVIEW.md", lines.join("\n\n") + "\n");
