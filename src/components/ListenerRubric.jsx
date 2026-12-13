import React, { useState } from "react";

const RUBRIC_CRITERIA = [
  {
    id: "pronunciation",
    title: "Phát âm (発音)",
    description: "Mora, trường âm, âm ngắt っ, âm ん, pitch accent cơ bản",
    details: [
      "Mỗi mora được phát rõ, độ dài đúng",
      "Trường âm (ā, ī, ū, ē, ō) kéo dài 2 mora",
      "Âm ngắt っ: dừng 1 mora trước phụ âm",
      "Âm ん: âm mũi rõ, 1 mora riêng",
      "Pitch accent: nhận dạng được mẫu cơ bản (heiban, atamadaka, nakadaka, odaka)"
    ]
  },
  {
    id: "grammar",
    title: "Ngữ pháp (文法)",
    description: "Đúng ngữ pháp cho bài đã học",
    details: [
      "Trợ từ (は/が/を/に/で/へ/と/も) dùng đúng",
      "Chia thể động từ (ます/ない/て/た/辞書形) đúng",
      "Tính từ い/な biến đổi đúng",
      "Cấu trúc câu (NはNです, Vます, 存在文) đúng",
      "Không lỗi ngữ pháp cơ bản N5/N4"
    ]
  },
  {
    id: "vocabulary",
    title: "Từ vựng (語彙)",
    description: "Đúng ngữ cảnh, trong phạm vi đã học",
    details: [
      "Từ vựng phù hợp tình huống giao tiếp",
      "Không dùng từ ngoài phạm vi bài đã học",
      "Phân biệt được từ tương đồng ( Meeting/Kaigi, Kaisha/Hōjin)",
      "Dùng đúng cấp độ lịch sự (動詞/形容詞/名詞)",
      "Kết hợp từ (collocation) tự nhiên"
    ]
  },
  {
    id: "fluency",
    title: "Trôi chảy & Aizuchi (流暢さ・相槌)",
    description: "Nhịp nói tự nhiên, có aizuchi",
    details: [
      "Nói liền mạch, không dừng dài giữa câu",
      "Tốc độ nói tự nhiên (không quá chậm/nhanh)",
      "Có あいづち: はい、そうですね、なるほど、本当ですか",
      "Xin nói lại/nói chậm: もう一度お願いします、ゆっくりお願いします",
      "Xác nhận: 〜ということですか"
    ]
  },
  {
    id: "politeness",
    title: "Mức lịch sự (丁寧語/普通体)",
    description: "Đúng register cho tình huống",
    details: [
      "Dùng 丁寧語 (です/ます) với người lạ/người lớn tuổi",
      "D용 普通体 (だ/る) với bạn bè thân thiết",
      "Chuyển đổi register phù hợp ngữ cảnh",
      "Keigo cơ bản (尊敬語/謙譲語) nếu cần",
      "Không hỗn độn register trong cùng một câu"
    ]
  }
];

export function ListenerRubric({ lesson, onSubmit, initialScores = {} }) {
  const [scores, setScores] = useState(initialScores);
  const [comments, setComments] = useState({});
  const [listenerInfo, setListenerInfo] = useState({ name: "", relation: "" });

  const handleScoreChange = (criterionId, score) => {
    setScores((prev) => ({ ...prev, [criterionId]: score }));
  };

  const handleCommentChange = (criterionId, comment) => {
    setComments((prev) => ({ ...prev, [criterionId]: comment }));
  };

  const handleListenerInfoChange = (field, value) => {
    setListenerInfo((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    const result = {
      lesson,
      timestamp: new Date().toISOString(),
      listener: listenerInfo,
      scores,
      comments,
      total: Object.values(scores).reduce((sum, s) => sum + (s || 0), 0),
      maxTotal: RUBRIC_CRITERIA.length * 5
    };
    onSubmit?.(result);
    return result;
  };

  const isComplete = RUBRIC_CRITERIA.every((c) => scores[c.id] !== undefined);

  return (
    <section className="surface-card listener-rubric">
      <h2>Phiếu người nghe (Listener Rubric)</h2>
      <p className="rubric-description">
        Bài {lesson} · 5 tiêu chí · Thang 1-5 điểm (1: Chưa đạt, 3: Đạt, 5: Xuất sắc)
        <br />Người nghe ghi điểm dựa trên cảm nhận tự nhiên, KHÔNG chấm phát âm bằng máy.
      </p>

      <div className="listener-info">
        <label>
          Tên người nghe:
          <input type="text" value={listenerInfo.name} onChange={(e) => handleListenerInfoChange("name", e.target.value)} placeholder="Ví dụ: Tanaka-san" />
        </label>
        <label>
          Mối quan hệ:
          <select value={listenerInfo.relation} onChange={(e) => handleListenerInfoChange("relation", e.target.value)}>
            <option value="">-- Chọn --</option>
            <option value="teacher">Giáo viên</option>
            <option value="tutor">Gia sư (italki)</option>
            <option value="language_partner">Bạn trao đổi ngôn ngữ (HelloTalk)</option>
            <option value="friend">Bạn người Nhật</option>
            <option value="colleague">Đồng nghiệp</option>
            <option value="other">Khác</option>
          </select>
        </label>
      </div>

      <div className="rubric-criteria">
        {RUBRIC_CRITERIA.map((criterion) => (
          <div key={criterion.id} className="criterion-card">
            <div className="criterion-header">
              <h4>{criterion.title}</h4>
              <p className="criterion-desc">{criterion.description}</p>
            </div>
            <details className="criterion-details">
              <summary>Chi tiết đánh giá</summary>
              <ul>
                {criterion.details.map((detail, i) => (
                  <li key={i}>{detail}</li>
                ))}
              </ul>
            </details>
            <div className="score-input">
              <label>
                Điểm (1-5):
                <select
                  value={scores[criterion.id] || ""}
                  onChange={(e) => handleScoreChange(criterion.id, Number(e.target.value))}
                >
                  <option value="">-- Chọn --</option>
                  <option value={1}>1 - Chưa đạt</option>
                  <option value={2}>2 - Gần đạt</option>
                  <option value={3}>3 - Đạt</option>
                  <option value={4}>4 - Tốt</option>
                  <option value={5}>5 - Xuất sắc</option>
                </select>
              </label>
              <label>
                Nhận xét:
                <textarea
                  value={comments[criterion.id] || ""}
                  onChange={(e) => handleCommentChange(criterion.id, e.target.value)}
                  placeholder="Ghi chú cụ thể (ví dụ: pitch accent tốt, nhưng thiếu aizuchi...)"
                  rows={2}
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      <div className="rubric-summary">
        <h3>Tóm tắt</h3>
        <p>Tổng điểm: <strong>{Object.values(scores).reduce((sum, s) => sum + (s || 0), 0)}</strong> / {RUBRIC_CRITERIA.length * 5}</p>
        <p>Trung bình: <strong>{Object.values(scores).length > 0 ? (Object.values(scores).reduce((sum, s) => sum + (s || 0), 0) / Object.values(scores).length).toFixed(1) : "—"}</strong> / 5</p>
      </div>

      <div className="rubric-actions">
        <button className="p3-primary-button" onClick={handleSubmit} disabled={!isComplete || !listenerInfo.name}>
          {isComplete ? "Lưu phiếu đánh giá" : "Điền đủ 5 tiêu chí và tên người nghe"}
        </button>
        <button className="p3-secondary-button" onClick={() => {
          const result = handleSubmit();
          if (result) downloadRubric(result);
        }} disabled={!isComplete}>
          Xuất PDF/JSON
        </button>
      </div>
    </section>
  );
}

function downloadRubric(data) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rubric-lesson-${data.lesson}-${data.timestamp.slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export default ListenerRubric;