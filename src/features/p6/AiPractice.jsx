import React, { useEffect, useRef, useState } from "react";
import { requestPracticeReply } from "./aiPractice.js";

export default function AiPractice({ reference, level, mission = false, consent, onConsent }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [turn, setTurn] = useState(0);
  const [conversationReply, setConversationReply] = useState("");
  const pending = useRef(null);
  const [busy, setBusy] = useState(false);
  const mode = mission ? "mission" : "freeTalk";
  const missionTurns = reference.roleplay.turns;
  const speakingLevels = reference.freeTalk.levels;
  const missionFinished = mission && turn >= missionTurns.length;
  const firstCue = mission ? missionTurns[0].npcJa : speakingLevels[level - 1].promptJa;
  const cue = conversationReply || firstCue;

  useEffect(() => () => pending.current?.abort(), []);

  async function submit(event) {
    event.preventDefault();
    const practiceMode = event.nativeEvent.submitter?.value || mode;
    const answer = text.trim();
    if (!answer || pending.current || missionFinished) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    const aiReply = await requestPracticeReply({
      consent, mode: practiceMode, lesson: reference.lesson, context: reference.situation_ja,
      cue: cue.slice(0, 600),
      text: answer,
    }, controller.signal);
    if (pending.current !== controller || controller.signal.aborted) return;

    let fallback;
    if (practiceMode === "coach") {
      fallback = reference.guide.tips;
    } else if (mission) {
      fallback = missionTurns[turn].branches.understood.nextNpcJa;
    } else {
      fallback = speakingLevels[(level + turn) % speakingLevels.length].promptJa;
    }
    setResult({ mode: practiceMode, reply: aiReply ?? fallback, ai: Boolean(aiReply), attempted: consent });
    if (practiceMode !== "coach") {
      setConversationReply(aiReply ?? fallback);
      setTurn(turn + 1);
      setText("");
    }
    pending.current = null;
    setBusy(false);
  }

  function changeConsent(event) {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    setResult(null);
    setConversationReply("");
    setTurn(0);
    onConsent(event.target.checked);
  }

  return (
    <section className="surface-card p5-heading-card p6-practice">
      <div>
        <h3>{mission ? "Mission" : "Free Talk và Coach"}</h3>
        <label>
          <input type="checkbox" checked={consent} onChange={changeConsent} />
          {" "}Tôi đồng ý bật AI
        </label>
        <p>Khi bật, câu bạn nhập và ngữ cảnh bài học được gửi đến Google Gemini. Google có thể dùng dữ liệu free tier để cải thiện sản phẩm. Đăng nhập Supabase trong mục Đồng bộ để dùng AI.</p>
        <p lang="ja" aria-live="polite">{cue}</p>
      </div>
      {missionFinished ? (
        <div>
          <p role="status">Đã hết lượt của nhiệm vụ.</p>
          <button className="p3-secondary-button" type="button" onClick={() => {
            setTurn(0);
            setResult(null);
            setConversationReply("");
          }}>Luyện lại</button>
        </div>
      ) : <form onSubmit={submit}>
        <label>
          Câu trả lời tiếng Nhật
          <textarea lang="ja" value={text} maxLength={400} required onChange={(event) => setText(event.target.value)} />
        </label>
        <div className="controls">
          <button className="p3-primary-button" disabled={busy || !text.trim()} type="submit" value={mode}>
            {mission ? "Đáp lời" : "Tiếp tục hội thoại"}
          </button>
          {!mission && <button className="p3-secondary-button" disabled={busy || !text.trim()} type="submit" value="coach">Coach · Sửa lỗi</button>}
        </div>
        <div aria-live="polite">
          {busy && <p>Đang chờ phản hồi…</p>}
          {result && <>
            <p>{result.ai ? "Phản hồi Gemini" : result.attempted ? "AI không khả dụng. Đang dùng nội dung có sẵn." : "Nội dung có sẵn"}</p>
            {result.mode === "coach" && <p lang="vi">{result.reply}</p>}
            {result.mode === "coach" && !result.ai && <p lang="ja">{reference.script[0].ja}</p>}
          </>}
        </div>
      </form>}
    </section>
  );
}
