import React, { useEffect, useState } from "react";
import AiPractice from "../p6/AiPractice.jsx";
import { getP5Reference, p5References } from "./referenceSource.js";
import {
  getAllLessonWorkflows,
  getLessonWorkflow,
  isStepFiveComplete,
  isStepFourComplete,
  markRoleplayComplete,
  markSpeakingLevelComplete,
} from "./workflowStore.js";

const blankWorkflow = (lesson) => ({
  lesson,
  roleplayCompletedAt: null,
  completedSpeakingLevels: [],
  updatedAt: null,
});

function LessonSelector({ lesson, onChange }) {
  return (
    <label className="p5-lesson-selector">
      <span>Chọn bài luyện</span>
      <select onChange={(event) => onChange(Number(event.target.value))} value={lesson}>
        {p5References.map((reference) => (
          <option key={reference.lesson} value={reference.lesson}>
            {reference.displayTitle}
          </option>
        ))}
      </select>
    </label>
  );
}

function JapaneseLine({ ja, kana, lesson, showFurigana }) {
  if (lesson > 25 && !showFurigana) return <span lang="ja">{ja}</span>;
  return (
    <ruby lang="ja">
      {ja}<rp>(</rp><rt>{kana}</rt><rp>)</rp>
    </ruby>
  );
}

function FuriganaToggle({ showFurigana, onChange }) {
  return (
    <button
      aria-pressed={showFurigana}
      className="p5-furigana-toggle"
      onClick={() => onChange(!showFurigana)}
      type="button"
    >
      Furigana {showFurigana ? "bật" : "tắt"}
    </button>
  );
}

function WorkflowSteps({ roleplayComplete, completedLevels, onNavigate }) {
  const steps = [
    {
      number: 1,
      title: "Shadowing 3 nấc",
      screen: "lesson",
      status: "Mở Bài học",
    },
    {
      number: 2,
      title: "Thay thế mẫu",
      screen: "lesson",
      status: "Mở Bài học",
    },
    {
      number: 3,
      title: "Phản xạ",
      screen: "reflex",
      status: "Mở luyện tập",
    },
    {
      number: 4,
      title: "Nhập vai không gợi ý",
      screen: "conversation",
      status: roleplayComplete ? "Hoàn tất" : "Cần luyện",
    },
    {
      number: 5,
      title: "Nói tự do · 4 level",
      screen: "speaking",
      status: `${completedLevels.length}/4 level`,
    },
  ];

  return (
    <ol className="p5-workflow-steps" aria-label="Quy trình luyện nói 5 bước">
      {steps.map((step) => (
        <li className={step.number >= 4 ? "tracked" : ""} key={step.number}>
          <button onClick={() => onNavigate(step.screen)} type="button">
            <span className="p5-step-number">{String(step.number).padStart(2, "0")}</span>
            <span className="p5-step-copy">
              <b>{step.title}</b><small>{step.status}</small>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function SelfTalkScreen({ lesson, onLessonChange, onNavigate, consent, onConsent }) {
  const [level, setLevel] = useState(1);
  const [workflow, setWorkflow] = useState(() => blankWorkflow(lesson));
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showFurigana, setShowFurigana] = useState(lesson <= 25);
  const [showVietnamese, setShowVietnamese] = useState(lesson <= 10);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const reference = getP5Reference(lesson);
  const currentLevel = reference.freeTalk.levels[level - 1];
  const completedLevels = workflow.completedSpeakingLevels;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLevel(1);
    setShowFurigana(lesson <= 25);
    setShowVietnamese(lesson <= 10);
    setMessage("");
    setErrorMessage("");
    getLessonWorkflow(lesson)
      .then((data) => {
        if (active) setWorkflow(data);
      })
      .catch((error) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Không tải được tiến độ P5.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lesson]);

  async function completeLevel() {
    setBusy(true);
    setMessage("");
    setErrorMessage("");
    try {
      const updated = await markSpeakingLevelComplete(lesson, level);
      setWorkflow(updated);
      setMessage(`Đã lưu tự đánh giá hoàn thành level ${level} trên thiết bị này.`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Không lưu được tiến độ nói tự do.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="p5-screen-layout">
      <section className="surface-card p5-heading-card">
        <div>
          <p className="p3-kicker">F5 · BƯỚC 5 · {reference.id} · {reference.review_status.toUpperCase()} · {reference.register}</p>
          <h2>Nói tự do và mô tả khung cảnh</h2>
          <p>{reference.freeTalk.sceneDescription}</p>
        </div>
        <div className="p5-lesson-actions">
          <LessonSelector lesson={lesson} onChange={onLessonChange} />
          <FuriganaToggle
            onChange={setShowFurigana}
            showFurigana={showFurigana}
          />
          {lesson > 10 && (
            <button
              aria-pressed={showVietnamese}
              className="p5-furigana-toggle"
              onClick={() => setShowVietnamese(!showVietnamese)}
              type="button"
            >
              {showVietnamese ? "Ẩn" : "Hiện"} gợi ý tiếng Việt
            </button>
          )}
        </div>
      </section>

      <WorkflowSteps
        completedLevels={completedLevels}
        onNavigate={onNavigate}
        roleplayComplete={isStepFourComplete(workflow)}
      />

      <AiPractice key={`${lesson}-${level}`} {...{ reference, level, consent, onConsent }} />
      <div className="content-grid speaking-grid p5-speaking-grid">
        <section
          aria-label={`Minh họa tạm [MOCK]. Tình huống Reference: ${reference.freeTalk.sceneDescription}`}
          className="scene-card p5-scene-card"
          role="img"
        >
          <svg aria-hidden="true" className="p5-scene-illustration" viewBox="0 0 260 150">
            <rect fill="#f3f5f2" height="120" rx="14" width="224" x="18" y="15" />
            <circle cx="69" cy="61" fill="#e6c19a" r="17" />
            <path d="M36 119c3-24 15-38 33-38s30 14 33 38" fill="#78a28a" />
            <circle cx="190" cy="68" fill="#d9b48d" r="16" />
            <path d="M159 119c3-21 14-34 31-34s28 13 31 34" fill="#8b9db1" />
            <path d="M112 32h82a10 10 0 0 1 10 10v19a10 10 0 0 1-10 10h-34l-12 11V71h-36a10 10 0 0 1-10-10V42a10 10 0 0 1 10-10Z" fill="#fffefa" />
            <circle cx="139" cy="51" fill="#92aa91" r="4" />
            <circle cx="154" cy="51" fill="#92aa91" r="4" />
            <circle cx="169" cy="51" fill="#92aa91" r="4" />
          </svg>
          <b>{reference.displayTitle}</b>
          <p>{reference.freeTalk.sceneDescription}</p>
          <span className="scene-caption">[MOCK] Minh họa khung cảnh · dữ liệu Reference thật</span>
        </section>

        <section className="surface-card level-card p5-level-card">
          <p className="screen-kicker">BỐN CÁCH KỂ · REFERENCE THẬT</p>
          <div className="level-tabs" role="tablist" aria-label="Bốn level mô tả">
            {reference.freeTalk.levels.map((item, index) => {
              const levelNumber = index + 1;
              const isComplete = completedLevels.includes(levelNumber);
              return (
                <button
                  aria-selected={level === levelNumber}
                  className={level === levelNumber ? "level-tab selected" : "level-tab"}
                  key={item.title}
                  onClick={() => setLevel(levelNumber)}
                  role="tab"
                  type="button"
                >
                  <span>{isComplete ? "✓" : `0${levelNumber}`}</span>{item.title}
                </button>
              );
            })}
          </div>
          <div aria-live="polite" className="speaking-prompt p5-speaking-prompt">
            <span className="prompt-tag">GỢI Ý ĐỀ BÀI · {reference.id}</span>
            <p>
              <JapaneseLine
                ja={currentLevel.promptJa}
                kana={currentLevel.promptKana}
                lesson={lesson}
                showFurigana={showFurigana}
              />
            </p>
            {(lesson <= 10 || showVietnamese) && (
              <>
                <small>{currentLevel.promptVi}</small>
                <p className="p5-level-task">{currentLevel.task}</p>
              </>
            )}
          </div>
          <p className="p5-self-rating-note">
            Hãy nói thành tiếng rồi tự xác nhận; ứng dụng không ghi âm hay chấm phát âm ở bước này.
          </p>
          <button
            className="p3-primary-button"
            disabled={loading || busy || completedLevels.includes(level)}
            onClick={completeLevel}
            type="button"
          >
            {completedLevels.includes(level) ? "Level đã hoàn tất" : busy ? "Đang lưu…" : "Tôi đã nói xong level này"}
          </button>
          {isStepFiveComplete(workflow) && (
            <p className="p5-complete-status" role="status">Đã hoàn thành đủ bốn level cho Bài {lesson}.</p>
          )}
          {message && <p className="p3-inline-status" role="status">{message}</p>}
          {errorMessage && <p className="p3-inline-error" role="alert">{errorMessage}</p>}
        </section>
      </div>

      {(lesson <= 10 || showVietnamese) && (
        <section className="surface-card p5-guide-card">
          <p className="p3-kicker">LESSON COMMUNICATION GUIDE · {reference.review_status.toUpperCase()}</p>
          <h3>Gợi ý giao tiếp cho Bài {lesson}</h3>
          <p><b>Bài này học về gì?</b> {reference.guide.what_to_learn}</p>
          <p><b>Giao tiếp như thế nào?</b> {reference.guide.how_to_communicate}</p>
          <p><b>Mẹo thực tế:</b> {reference.guide.tips}</p>
        </section>
      )}
    </div>
  );
}

export function RoleplayScreen({ lesson, onLessonChange, onNavigate, consent, onConsent }) {
  const [workflow, setWorkflow] = useState(() => blankWorkflow(lesson));
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [spoken, setSpoken] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [turnIndex, setTurnIndex] = useState(0);
  const [branchReply, setBranchReply] = useState("");
  const [branchReplyKana, setBranchReplyKana] = useState("");
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showFurigana, setShowFurigana] = useState(lesson <= 25);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const reference = getP5Reference(lesson);
  const currentTurn = reference.roleplay.turns[turnIndex];

  useEffect(() => {
    let active = true;
    setLoading(true);
    setStarted(false);
    setSpoken(false);
    setHintShown(false);
    setUsedHint(false);
    setTurnIndex(0);
    setBranchReply("");
    setBranchReplyKana("");
    setShowFurigana(lesson <= 25);
    setFinished(false);
    setMessage("");
    setErrorMessage("");
    getLessonWorkflow(lesson)
      .then((data) => {
        if (active) setWorkflow(data);
      })
      .catch((error) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Không tải được tiến độ nhập vai.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lesson]);

  function startScenario() {
    setStarted(true);
    setSpoken(false);
    setHintShown(false);
    setUsedHint(false);
    setTurnIndex(0);
    setBranchReply("");
    setBranchReplyKana("");
    setFinished(false);
    setMessage("");
    setErrorMessage("");
  }

  function showHint() {
    setHintShown(true);
    setUsedHint(true);
  }

  async function chooseBranch(branch) {
    if (busy) return;
    setBusy(true);
    setBranchReply(branch.nextNpcJa);
    setBranchReplyKana(branch.nextNpcKana);
    setSpoken(false);
    setHintShown(false);
    if (turnIndex + 1 < reference.roleplay.turns.length) {
      setTurnIndex(turnIndex + 1);
      setBusy(false);
      return;
    }

    setFinished(true);
    if (usedHint) {
      setMessage("Đã xong lượt nhập vai có gợi ý; lượt này chưa được tính là hoàn thành không gợi ý.");
      setBusy(false);
      return;
    }
    try {
      const updated = await markRoleplayComplete(lesson);
      setWorkflow(updated);
      setMessage("Đã lưu tự đánh giá hoàn thành Bước 4 không xem gợi ý.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Không lưu được tiến độ nhập vai.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="p5-screen-layout">
      <section className="surface-card p5-heading-card">
        <div>
          <p className="p3-kicker">F6 · BƯỚC 4 · KỊCH BẢN RẼ NHÁNH · {reference.id} · {reference.review_status.toUpperCase()}</p>
          <h2>Nhập vai không cần gợi ý</h2>
          <p>{reference.roleplay.mission}</p>
        </div>
        <div className="p5-lesson-actions">
          <LessonSelector lesson={lesson} onChange={onLessonChange} />
          <FuriganaToggle
            onChange={setShowFurigana}
            showFurigana={showFurigana}
          />
        </div>
      </section>

      <WorkflowSteps
        completedLevels={workflow.completedSpeakingLevels}
        onNavigate={onNavigate}
        roleplayComplete={isStepFourComplete(workflow)}
      />

      <AiPractice key={lesson} mission {...{ reference, consent, onConsent }} />
      <div className="content-grid conversation-grid p5-conversation-grid">
        <section className="surface-card roleplay-card p5-roleplay-card">
          <div className="p3-card-heading">
            <div>
              <p className="p3-kicker">TÌNH HUỐNG · {reference.review_status.toUpperCase()}</p>
              <h3>{reference.situation_ja}</h3>
            </div>
            <span className="sync-local-pill">Bài {lesson}</span>
          </div>

          {!started ? (
            <div className="p5-roleplay-start">
              <p>Đọc tình huống tiếng Nhật, trả lời thành tiếng rồi chọn phản ứng của người đối diện.</p>
              <p>Mẫu trả lời được ẩn. Nếu mở gợi ý, lượt này sẽ không được tính là hoàn thành không gợi ý.</p>
              <button className="p3-primary-button" disabled={loading} onClick={startScenario} type="button">
                Bắt đầu nhập vai
              </button>
            </div>
          ) : finished ? (
            <div className="p5-roleplay-finished" role="status">
              {branchReply && (
                <p lang="ja">
                  <JapaneseLine ja={branchReply} kana={branchReplyKana} lesson={lesson} showFurigana={showFurigana} />
                </p>
              )}
              <h3>{usedHint ? "Lượt luyện đã kết thúc" : "Đã hoàn thành Bước 4"}</h3>
              <p>
                {usedHint
                  ? "Bạn đã mở gợi ý, nên cần thử lại nếu muốn ghi nhận lượt không gợi ý."
                  : "Đây là tự xác nhận của bạn; ứng dụng không ghi âm hay tự chấm câu trả lời."}
              </p>
              <button className="p3-secondary-button" onClick={startScenario} type="button">
                Luyện lại
              </button>
            </div>
          ) : (
            <div className="p5-roleplay-turn" aria-live="polite">
              {branchReply && (
                <div className="p5-branch-reply">
                  <span>Phản ứng của người đối diện</span>
                  <p lang="ja">
                    <JapaneseLine ja={branchReply} kana={branchReplyKana} lesson={lesson} showFurigana={showFurigana} />
                  </p>
                </div>
              )}
              <p className="p3-kicker">LƯỢT {turnIndex + 1}/{reference.roleplay.turns.length}</p>
              <div className="roleplay-context">
                <span aria-hidden="true" className="speaker speaker-alt">B</span>
                <div>
                  <small>Người đối diện</small>
                  <p lang="ja">
                    <JapaneseLine ja={currentTurn.npcJa} kana={currentTurn.npcKana} lesson={lesson} showFurigana={showFurigana} />
                  </p>
                </div>
              </div>
              {hintShown && (
                <div className="p5-hint" role="status">
                  <span>{reference.id} · GỢI Ý (lượt này không tính không gợi ý)</span>
                  <p lang="ja">
                    <JapaneseLine ja={currentTurn.hintJa} kana={currentTurn.hintKana} lesson={lesson} showFurigana={showFurigana} />
                  </p>
                </div>
              )}
              {!spoken ? (
                <div className="p5-roleplay-actions">
                  <button className="p3-primary-button" onClick={() => setSpoken(true)} type="button">
                    Tôi đã nói câu trả lời thành tiếng
                  </button>
                  {!hintShown && (
                    <button className="p3-secondary-button" onClick={showHint} type="button">
                      Mở gợi ý
                    </button>
                  )}
                </div>
              ) : (
                <div className="p5-branch-choices">
                  <p>Chọn nhánh phản ứng trong kịch bản:</p>
                  {Object.entries(currentTurn.branches).map(([id, branch]) => (
                    <button
                      className="choice-button"
                      disabled={busy}
                      key={id}
                      onClick={() => chooseBranch(branch)}
                      type="button"
                    >
                      <span>{branch.label}</span>
                      <small lang="ja">
                        <JapaneseLine ja={branch.nextNpcJa} kana={branch.nextNpcKana} lesson={lesson} showFurigana={showFurigana} />
                      </small>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {isStepFourComplete(workflow) && (
            <p className="p5-complete-status" role="status">Bước 4 đã được hoàn thành trước đó cho Bài {lesson}.</p>
          )}
          {message && <p className="p3-inline-status" role="status">{message}</p>}
          {errorMessage && <p className="p3-inline-error" role="alert">{errorMessage}</p>}
        </section>

        <HumanPracticeLadder />
      </div>
    </div>
  );
}

export function HumanPracticeLadder() {
  return (
    <aside className="surface-card people-card p5-people-card">
      <p className="p3-kicker">F8 · TỪ TỰ TẬP ĐẾN NGƯỜI THẬT</p>
      <h2>Tập an toàn, rồi kết nối.</h2>
      <ol className="people-ladder p5-people-ladder">
        <li className="ladder-current">
          <span>01</span>
          <div><b>Tự ghi âm</b><small>Thử giọng trước khi nói với người khác.</small></div>
          <a aria-label="Mở trang thử micro" href="/mic-test">Thử micro</a>
        </li>
        <li>
          <span>02</span>
          <div><b>HelloTalk</b><small>Bắt đầu bằng lời chào và trao đổi ngắn.</small></div>
          <a href="https://www.hellotalk.com/" rel="noopener noreferrer" target="_blank">Mở HelloTalk</a>
        </li>
        <li>
          <span>03</span>
          <div><b>italki</b><small>Luyện hội thoại có hướng dẫn khi bạn sẵn sàng.</small></div>
          <a href="https://www.italki.com/" rel="noopener noreferrer" target="_blank">Mở italki</a>
        </li>
      </ol>
      <p className="p5-safety-note">Chỉ chia sẻ thông tin cá nhân khi bạn thấy an toàn; hãy chọn người học/giáo viên phù hợp.</p>
    </aside>
  );
}

export function P5ProgressPanel() {
  const [workflows, setWorkflows] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    getAllLessonWorkflows()
      .then((data) => {
        if (active) setWorkflows(data);
      })
      .catch((error) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Không tải được tiến độ P5.");
      });
    return () => {
      active = false;
    };
  }, []);

  if (errorMessage) return <p className="p3-inline-error" role="alert">{errorMessage}</p>;
  if (workflows.length === 0) return <p className="p3-inline-status" role="status">Đang tải tiến độ P5…</p>;

  const completeLessons = workflows.filter(
    (workflow) => isStepFourComplete(workflow) && isStepFiveComplete(workflow),
  ).length;

  return (
    <section className="surface-card p5-progress-card">
      <div className="p3-card-heading">
        <div>
          <p className="p3-kicker">F9 · QUY TRÌNH NÓI · 50 REFERENCE</p>
          <h2>Bước 4–5 theo từng bài</h2>
        </div>
        <span className="sync-local-pill">{completeLessons}/{workflows.length} bài hoàn tất</span>
      </div>
      <div className="p5-progress-list">
        {workflows.map((workflow) => {
          const reference = getP5Reference(workflow.lesson);
          const stepFourComplete = isStepFourComplete(workflow);
          const stepFiveComplete = isStepFiveComplete(workflow);
          return (
            <article className="p5-progress-row" key={workflow.lesson}>
              <span className="p3-lesson-number">B{String(workflow.lesson).padStart(2, "0")}</span>
              <div>
                <b>{reference.displayTitle}</b>
                <small>
                  Bước 4: {stepFourComplete ? "hoàn tất không gợi ý" : "chưa hoàn tất"}
                  {" · "}
                  Bước 5: {workflow.completedSpeakingLevels.length}/4 level
                </small>
              </div>
              <span className={stepFourComplete && stepFiveComplete ? "p3-status-pill passed" : "p3-status-pill"}>
                {stepFourComplete && stepFiveComplete ? "Hoàn tất" : "Đang luyện"}
              </span>
            </article>
          );
        })}
      </div>
      <p className="p5-progress-disclaimer">Tiến độ lưu cục bộ; hoàn thành là tự xác nhận, chưa phải kết quả đánh giá nói. Hình minh họa khung cảnh còn là [MOCK].</p>
    </section>
  );
}

export default function P5Screens({ screen, lesson, onLessonChange, onNavigate }) {
  const [consent, setConsent] = useState(false);
  const props = { lesson, onLessonChange, onNavigate, consent, onConsent: setConsent };
  return screen === "speaking"
    ? <SelfTalkScreen {...props} />
    : <RoleplayScreen {...props} />;
}
