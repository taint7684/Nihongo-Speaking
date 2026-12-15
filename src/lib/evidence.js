export const rubric = [
  "Phát âm và nhịp mora",
  "Ngữ pháp",
  "Từ vựng và độ tự nhiên",
  "Trôi chảy và あいづち",
  "Mức lịch sự",
];
export const bands = ["Chưa", "Gần được", "Được", "Tự nhiên"];
export const pictureModes = n => ["Tả","Kể","Ý kiến","Dạy lại"].slice(0,n>=31?4:n>=21?3:n>=19?2:1);
export function naturalReviews(history){
  const clips=new Map(), records={};
  for(const {type,payload:p} of history){
    if(type==="speaking_attempt" && typeof p.recordingId==="string" && p.recordingId)
      clips.set(p.recordingId,p.lesson);
    if(type!=="listener_review" || p.actor!=="listener" || !["N5","N4"].includes(p.level))continue;
    const lesson=p.level==="N5"?25:50;
    if(clips.get(p.recordingId)!==lesson || typeof p.name!=="string" || !p.name.trim() ||
      !p.date || typeof p.naturalConfirmed!=="boolean" || !Array.isArray(p.ratings) ||
      p.ratings.length!==5 || !p.ratings.every(b=>bands.includes(b)))continue;
    records[lesson]=p;
  }
  return {records,confirmed:[25,50].every(n=>records[n]?.naturalConfirmed===true)};
}
export const questions = [
  "Lần đầu đã hiểu ý chính chưa?",
  "Phải hỏi lại bao nhiêu lần trong 5 phút?",
  "Chỗ nào nghe lạ?",
  "Mức lịch sự phù hợp chưa?",
  "Có lỗi mora, っ, ー hoặc ん nào?",
  "Nếu là đồng nghiệp, bạn muốn trò chuyện tiếp không?",
];
export function listenerSheet(level, record = {}) {
  return [
    "# Phiếu người nghe · " + level,
    "Người nghe tự điền · " + bands.join(" / "),
    "Tên người nghe · " + (record.name || "________"),
    "Ngày · " + (record.date || "________"),
    "Bản ghi · "+(record.recordingId || "________"),
    "Người nghe xác nhận độ tự nhiên · "+(record.recordingId?(record.naturalConfirmed?"Có":"Chưa"):"________"),
    ...rubric.map(
      (r, i) => "- " + r + " · " + (record.ratings?.[i] || "________"),
    ),
    ...questions.map(
      (q, i) => i + 1 + ". " + q + " " + (record.answers?.[i] ?? "________"),
    ),
    "Nhận xét · " + (record.note || "________"),
  ].join("\n\n");
}
export const gates = [
  [
    "talk",
    "Độc thoại",
    "N5 45–60 giây, N4 1–2 phút. Nêu kết luận, lý do và ví dụ có từ nối.",
  ],
  [
    "interaction",
    "Tương tác",
    "N5 3 phút, N4 5 phút với người hoặc AI. Đệm lời 3 lần, hỏi lại 2 lần, nói vòng 1 lần.",
  ],
  [
    "work",
    "Đời sống và công sở",
    "Đã báo tiến độ, xin phép, xác nhận ý, từ chối hoặc đề xuất và giải thích sự cố.",
  ],
  [
    "flow",
    "Trôi chảy",
    "Trong 10 phút, bắt đầu mỗi lượt trong 4 giây ở N5 hoặc 3 giây ở N4. Tối đa hai lần ngừng quá 3 giây, không dùng tiếng Việt.",
  ],
  [
    "listener",
    "Người nghe hiểu",
    "Người nghe Nhật hiểu ngay ý chính và hỏi lại tối đa một lần trong 5 phút. Chỉ người nghe xác nhận.",
  ],
  [
    "jlpt",
    "Đề mẫu JLPT",
    "Tự làm đề chính thức và lưu kết quả. JLPT không kiểm tra kỹ năng nói.",
  ],
];
export function evidence(history, level) {
  const result = {};
  for (const { type, payload: p } of history) {
    if (p.level !== level || typeof p.confirmed !== "boolean") continue;
    if (
      type === "listener_review" &&
      p.actor === "listener" &&
      p.name &&
      p.date &&
      Array.isArray(p.answers) && p.answers.length === 6 &&
      Array.isArray(p.ratings) && p.ratings.length === 5 &&
      p.ratings.every(b=>bands.includes(b)) &&
      (!p.confirmed || (p.answers[0]==="Có" && /^[01]$/.test(String(p.answers[1]))))
    )
      result.listener = p;
    if (
      type === "gate_evidence" &&
      p.actor === "learner" &&
      gates.some(([id]) => id === p.gate && id !== "listener") &&
      typeof p.note === "string" &&
      p.note.trim()
    )
      result[p.gate] = p;
  }
  return result;
}
export function comparison(level, language, listening) {
  if (
    !["N4", "N5"].includes(level) ||
    ![language, listening].every((n) => Number.isInteger(n) && n >= 0) ||
    language > 120 ||
    listening > 60
  )
    return null;
  return (
    language >= 38 &&
    listening >= 19 &&
    language + listening >= (level === "N4" ? 90 : 80)
  );
}
