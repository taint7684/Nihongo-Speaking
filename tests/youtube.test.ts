import { expect, test } from "vitest";
import { videoId } from "../src/lib/youtube";
const id = "abcdeFG_1-2";
test("nhận liên kết YouTube chuẩn và chia sẻ", () => {
  for (const path of [
    "youtu.be/" + id + "?si=tag",
    "www.youtube.com/watch?v=" + id + "&t=12",
    "m.youtube.com/shorts/" + id,
    "youtube.com/embed/" + id,
    "youtube.com/live/" + id + "?si=tag",
    "music.youtube.com/watch?v=" + id,
    "www.youtube-nocookie.com/embed/" + id,
  ]) {
    expect(videoId("https://" + path)).toBe(id);
  }
});
test("từ chối miền giả, đường dẫn sai hoặc mã thiếu", () => {
  for (const link of [
    "",
    "https://youtube.com.evil/watch?v=" + id,
    "https://youtu.be/abc",
    "https://youtube.com/other/" + id,
    "javascript:alert(1)",
  ])
    expect(videoId(link)).toBe("");
});
