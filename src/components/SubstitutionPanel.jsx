import React, { useMemo, useState } from "react";
import { createSubstitutionQuestions, SUBSTITUTION_PASS_SCORE } from "../data/substitution.js";
import { markSubstitutionComplete } from "../features/p5/workflowStore.js";

export default function SubstitutionPanel({ lesson, sentences }) {
  const questions = useMemo(() => createSubstitutionQuestions(sentences), [sentences]);
  const [results, setResults] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const score = results.filter(Boolean).length;
  const passed = score >= SUBSTITUTION_PASS_SCORE;
  const current = questions[results.length];

  async function savePass() {
    setSaving(true);
    setError("");
    try {
      await markSubstitutionComplete(lesson, score);
      setSaved(true);
    } catch {
      setError("Chưa lưu được kết quả. Hãy thử lưu lại.");
    } finally {
      setSaving(false);
    }
  }

  function rate(correct) {
    setResults([...results, correct]);
    setRevealed(false);
  }

  return (
    <section className="surface-card p3-card">
      <h3>Thay thế mẫu</h3>
      <p>Nói thành tiếng theo mẫu với thông tin mới. Tự đối chiếu từng câu. Cần đúng {SUBSTITUTION_PASS_SCORE}/10 để hoàn thành bước này.</p>
      {questions.length !== 10 ? <p role="status">Bài này chưa đủ cặp câu để luyện.</p> : current ? (
        <div className="p3-question">
          <p>Câu {results.length + 1}/10</p>
          <p className="p2-japanese-sentence" lang="ja">
            {current.model.ja.slice(0, current.prefix)}
            <mark>{current.model.ja.slice(current.prefix, current.model.ja.length - current.suffix)}</mark>
            {current.model.ja.slice(current.model.ja.length - current.suffix)}
          </p>
          <b>Nói lại theo ý sau</b>
          <p>{current.answer.vi}</p>
          {revealed ? <>
            <p lang="ja" className="p2-japanese-sentence">{current.answer.ja}</p>
            <div className="controls">
              <button type="button" className="p3-primary-button" onClick={() => rate(true)}>Tôi nói đúng</button>
              <button type="button" className="p3-secondary-button" onClick={() => rate(false)}>Cần luyện lại</button>
            </div>
          </> : <button type="button" className="p3-secondary-button" onClick={() => setRevealed(true)}>Hiện câu đối chiếu</button>}
        </div>
      ) : (
        <div role="status">
          <p><strong>{score}/10</strong> · {passed ? "Đạt bước Thay thế mẫu" : "Cần luyện lại bước này"}</p>
          <div className="controls">
            {passed && <button type="button" className="p3-primary-button" disabled={saving || saved} onClick={savePass}>
              {saved ? "Đã lưu" : saving ? "Đang lưu…" : "Lưu kết quả"}
            </button>}
            <button type="button" className="p3-secondary-button" disabled={saving} onClick={() => {
              setResults([]); setSaved(false); setError("");
            }}>Luyện lại</button>
          </div>
          {error && <p role="alert">{error}</p>}
        </div>
      )}
    </section>
  );
}
