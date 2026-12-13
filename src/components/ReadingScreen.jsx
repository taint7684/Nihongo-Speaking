import React, { useState, useMemo } from "react";
import ReadAloudPlayer from "./ReadAloudPlayer.jsx";
import { lessonCatalog, sentences as allSentences } from "../data/curriculum.js";
import { grammarPoints } from "../data/grammarPoints.js";

const readingTexts = {
  1: {
    title: "Lời chào đầu tiên",
    ja: "はじめまして。わたしはリンです。ベトナムのハノイだいがくのがくせいです。せんもんはコンピュータかがくです。にほんごをべんきょうしています。どうぞよろしくおねがいします。",
    kana: "はじめまして。わたしはリンです。ベトナムのハノイだいがくのがくせいです。せんもんはコンピュータかがくです。にほんごをべんきょうしています。どうぞよろしくおねがいします。",
    vi: "Rất vui được gặp bạn. Tôi là Linh. Tôi là sinh viên Đại học Hà Nội Việt Nam. Chuyên ngành là khoa học máy tính. Tôi đang học tiếng Nhật. Rất mong được làm quen với bạn.",
    grammar: ["Nです", "NのN", "NをVます"]
  },
  2: {
    title: "Đồ vật và địa điểm",
    ja: "これはわたしのてちょうです。あのうえのほんはともだちのです。トイレはあそこです。かいぎしつはにかいです。うけつけはこちらです。",
    kana: "これはわたしのてちょうです。あのうえのほんはともだちのです。トイレはあそこです。かいぎしつはにかいです。うけつけはこちらです。",
    vi: "Đây là sổ tay của tôi. Cuốn sách trên kia là của bạn. Nhà vệ sinh ở đằng kia. Phòng họp ở tầng hai. Quầy tiếp tân ở đây.",
    grammar: ["これ／それ／あれ", "この／その／あのN", "N1のN2", "Nはどこですか"]
  },
  3: {
    title: "Thời gian hằng ngày",
    ja: "まいあさろくじにおきます。あさごはんをたべます。はちじにいえをでます。バスでかいしゃへいきます。くじからごじまでしごとをします。",
    kana: "まいあさろくじにおきます。あさごはんをたべます。はちじにいえをでます。バスでかいしゃへいきます。くじからごじまでしごとをします。",
    vi: "Mỗi sáng thức dậy lúc 6 giờ. Ăn sáng. Rời nhà lúc 8 giờ. Đi xe buýt đến công ty. Làm việc từ 9 giờ đến 5 giờ.",
    grammar: ["時刻にVます", "NをVます", "場所へVます", "から～まで"]
  },
  4: {
    title: "Gia đình và xung quanh",
    ja: "かぞくはよにんです。ちちとははとあねがいます。あねはとうきょうにいます。へやにつくえがあります。つくえのうえにほんがあります。",
    kana: "かぞくはよにんです。ちちとははとあねがいます。あねはとうきょうにいます。へやにつくえがあります。つくえのうえにほんがあります。",
    vi: "Gia đình có 4 người. Có bố, mẹ, chị gái. Chị ở Tokyo. Trong phòng có bàn. Trên bàn có sách.",
    grammar: ["場所に人がいます", "場所に物があります", "Nの上／下／前", "何人ですか"]
  },
  5: {
    title: "Ở quán và cửa hàng",
    ja: "すみません、めにゅーをおねがいします。このけーきはいくらですか。さんびゃくえんです。では、けーきとあたたかいおちゃをください。かしこまりました。",
    kana: "すみません、めにゅーをおねがいします。このけーきはいくらですか。さんびゃくえんです。では、けーきとあたたかいおちゃをください。かしこまりました。",
    vi: "Xin lỗi, cho tôi xem thực đơn. Chiếc bánh này bao nhiêu? 300 yên. Vậy cho tôi bánh và trà nóng. Vâng, tôi đã rõ.",
    grammar: ["Nはいくらですか", "Nをください", "Nをお願いします", "Nが好きです"]
  }
};

function splitIntoSentences(text, kana, vi) {
  const jaParts = text.split(/[。！？]/).filter((s) => s.trim()).map((s) => s.trim() + "。");
  const kanaParts = kana.split(/[。！？]/).filter((s) => s.trim()).map((s) => s.trim() + "。");
  const viParts = vi.split(/[。！？]/).filter((s) => s.trim()).map((s) => s.trim() + "。");
  const maxLen = Math.max(jaParts.length, kanaParts.length, viParts.length);
  return Array.from({ length: maxLen }, (_, i) => ({
    ja: jaParts[i] || "",
    kana: kanaParts[i] || "",
    vi: viParts[i] || ""
  }));
}

function JapaneseRuby({ ja, kana, showFurigana = true, highlightGrammar = [] }) {
  if (!showFurigana) return <span lang="ja">{ja}</span>;

  const highlightedJa = highlightGrammar.reduce((acc, gram) => {
    const escaped = gram.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'g');
    return acc.replace(regex, '<mark class="grammar-highlight">$1</mark>');
  }, ja);

  return (
    <ruby lang="ja">
      {highlightedJa.split("").map((char, idx) => (
        <React.Fragment key={idx}>
          {char}
          {kana && idx < kana.length && <rt>{kana[idx]}</rt>}
        </React.Fragment>
      ))}
      <rp>(</rp><rp>)</rp>
    </ruby>
  );
}

export function ReadingScreen({ lesson, onLessonChange }) {
  const [showFurigana, setShowFurigana] = useState(lesson <= 25);
  const [showVietnamese, setShowVietnamese] = useState(lesson <= 10);
  const [showGrammar, setShowGrammar] = useState(true);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [comprehensionAnswers, setComprehensionAnswers] = useState({});

  const lessonData = readingTexts[lesson] || readingTexts[1];
  const lessonGrammar = grammarPoints.filter((gp) => gp.lesson === lesson);
  const readingSentences = useMemo(() => splitIntoSentences(lessonData.ja, lessonData.kana, lessonData.vi), [lessonData]);

  const handleAnswer = (questionId, answer) => {
    setComprehensionAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const checkComprehension = () => {
    const questions = comprehensionQuestions[lesson] || [];
    let correct = 0;
    questions.forEach((q) => {
      if (comprehensionAnswers[q.id] === q.correct) correct++;
    });
    alert(`Kết quả: ${correct}/${questions.length} đúng`);
  };

  return (
    <div className="reading-screen">
      <section className="reading-banner">
        <div>
          <span className="p2-kicker">READING · BÀI {lesson}</span>
          <h2>{lessonData.title}</h2>
          <p>Đọc to, nghe lại, kiểm tra hiểu bài</p>
        </div>
        <div className="reading-toggles">
          <button className="p5-furigana-toggle" onClick={() => setShowFurigana(!showFurigana)}>
            Furigana {showFurigana ? "bật" : "tắt"}
          </button>
          <button className="p5-furigana-toggle" onClick={() => setShowVietnamese(!showVietnamese)}>
            Tiếng Việt {showVietnamese ? "ẩn" : "hiện"}
          </button>
          <button className="p5-furigana-toggle" onClick={() => setShowGrammar(!showGrammar)}>
            Ngữ pháp {showGrammar ? "ẩn" : "hiện"}
          </button>
        </div>
      </section>

      <div className="reading-layout">
        <ReadAloudPlayer
          sentences={readingSentences}
          onSentenceChange={setCurrentSentenceIndex}
          showFurigana={showFurigana}
        />

        <div className="reading-content">
          <section className="surface-card reading-text-card">
            <h3>Bài đọc</h3>
            <div className="reading-full-text">
              {readingSentences.map((s, i) => (
                <p key={i} className={i === currentSentenceIndex ? "current" : ""}>
                  <JapaneseRuby
                    ja={s.ja}
                    kana={s.kana}
                    showFurigana={showFurigana}
                    highlightGrammar={showGrammar ? lessonGrammar.map((g) => g.title.split(" ").slice(-1)[0]) : []}
                  />
                  {showVietnamese && <span className="vi-translation">{s.vi}</span>}
                </p>
              ))}
            </div>
          </section>

          <section className="surface-card grammar-in-text">
            <h3>Ngữ pháp trong bài</h3>
            {lessonGrammar.map((gp) => (
              <div key={gp.id} className="grammar-point-mini">
                <span className="gp-title">{gp.title}</span>
                <span className="gp-formula">{gp.formula.split("\n")[0]}</span>
              </div>
            ))}
          </section>

          <section className="surface-card comprehension">
            <h3>Kiểm tra hiểu bài</h3>
            {(comprehensionQuestions[lesson] || []).map((q) => (
              <div key={q.id} className="comprehension-q">
                <p>{q.question}</p>
                <div className="comprehension-options">
                  {q.options.map((opt, i) => (
                    <label key={i}>
                      <input
                        type="radio"
                        name={`comp-${lesson}-${q.id}`}
                        value={opt}
                        checked={comprehensionAnswers[q.id] === opt}
                        onChange={() => handleAnswer(q.id, opt)}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button className="p3-primary-button" onClick={checkComprehension}>Kiểm tra</button>
          </section>

          <section className="surface-card retell">
            <h3>Nói lại ý chính (ghi âm)</h3>
            <p>Hãy tóm tắt bài đọc bằng tiếng Nhật 3-5 câu. Bấm ghi âm để bắt đầu.</p>
            <VoiceComparisonMini lesson={lesson} />
          </section>
        </div>
      </div>
    </div>
  );
}

const comprehensionQuestions = {
  1: [
    { id: "q1", question: "Linh là sinh viên trường nào?", options: ["Đại học Hà Nội", "Đại học Tokyo", "Đại học Osaka"], correct: "Đại học Hà Nội" },
    { id: "q2", question: "Chuyên ngành của Linh là gì?", options: ["Kinh tế", "Khoa học máy tính", "Y khoa"], correct: "Khoa học máy tính" }
  ],
  2: [
    { id: "q1", question: "Sổ tay là của ai?", options: ["Tôi", "Bạn", "Chị gái"], correct: "Tôi" },
    { id: "q2", question: "Phòng họp ở đâu?", options: ["Tầng 1", "Tầng 2", "Tầng 3"], correct: "Tầng 2" }
  ],
  3: [
    { id: "q1", question: "Mấy giờ thì thức dậy?", options: ["5 giờ", "6 giờ", "7 giờ"], correct: "6 giờ" },
    { id: "q2", question: "Đi làm bằng phương tiện gì?", options: ["Xe buýt", "Tàu điện", "Xe máy"], correct: "Xe buýt" }
  ],
  4: [
    { id: "q1", question: "Gia đình có mấy người?", options: ["3", "4", "5"], correct: "4" },
    { id: "q2", question: "Chị gái ở đâu?", options: ["Tokyo", "Osaka", "Kyoto"], correct: "Tokyo" }
  ],
  5: [
    { id: "q1", question: "Chiếc bánh giá bao nhiêu?", options: ["200 yên", "300 yên", "400 yên"], correct: "300 yên" },
    { id: "q2", question: "Đặt món gì?", options: ["Bánh và trà nóng", "Chỉ bánh", "Chỉ trà"], correct: "Bánh và trà nóng" }
  ]
};

function VoiceComparisonMini({ lesson }) {
  const [takes, setTakes] = useState([]);
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setTakes((prev) => [...prev, { id: Date.now(), url }]);
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch (e) {
      alert("Không thể truy cập micro: " + e.message);
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setRecording(false);
  };

  return (
    <section className="voice-compare-mini">
      <button className={recording ? "recording" : ""} onClick={recording ? stopRecording : startRecording}>
        {recording ? "⏹ Dừng ghi âm" : "🎤 Ghi âm tóm tắt"}
      </button>
      <div className="takes">
        {takes.map((take) => (
          <div key={take.id} className="take">
            <audio controls src={take.url} />
            <button onClick={() => setTakes((prev) => prev.filter((t) => t.id !== take.id))}>Xóa</button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ReadingScreen;