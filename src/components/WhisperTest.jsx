import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import "./probe.css";

const sample = "おはようございます。";
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;
const elapsed = ms => (ms / 1000).toFixed(2) + " s";
const release = stream => stream?.getTracks().forEach(track => track.stop());

export function WhisperTest() {
  const [voices, setVoices] = useState([]);
  const [voice, choose] = useState("");
  const [mode, setMode] = useState("");
  const [message, show] = useState("Sẵn sàng");
  const [stored,setStored]=useState(false);
  const [clip, save] = useState(null);
  const [text, edit] = useState("");
  const [metrics, report] = useState({});
  const active = useRef(null);
  const worker = useRef(null);
  const player = useRef(null);
  const playing = useRef(null);


  function finish(job, note) {
    if (active.current !== job) return;
    active.current = null;
    clearTimeout(job.timer);
    release(job.stream);
    job.recognition?.abort();
    setMode("");
    show(note);
  }

  function cancel() {
    player.current?.pause();
    synth?.cancel();
    const job = active.current;
    if (!job) return;
    if (job.whisper) {
      worker.current?.terminate();
      worker.current = null;
    }
    finish(job, "Đã hủy");
  }

  useEffect(() => {
    const update = () => setVoices(synth?.getVoices().filter(v => /^ja(-|$)/i.test(v.lang)) ?? []);
    update();
    synth?.addEventListener("voiceschanged", update);
    window.addEventListener("pagehide", cancel);
    return () => {
      synth?.removeEventListener("voiceschanged", update);
      window.removeEventListener("pagehide", cancel);
      cancel();
      worker.current?.terminate();
    };
  }, []);

  useEffect(() => () => { if (clip) URL.revokeObjectURL(clip.url); }, [clip]);

  function begin(kind, note, limit = 60000) {
    cancel();
    const job = {start:performance.now()};
    active.current = job;
    setMode(kind);
    show(note);
    job.timer = setTimeout(() => {
      if (active.current !== job) return;
      cancel();
      show("Quá thời gian. Kiểm tra quyền micro hoặc kết nối rồi thử lại.");
    }, limit);
    return job;
  }

  function recordMetric(key, value) {
    report(old => ({...old, [key]:value}));
  }

  async function record() {
    const current = active.current;
    if (current?.recorder?.state === "recording") {
      current.recorder.stop();
      setMode("saving");
      return;
    }
    if (current) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      show("Cần HTTPS hoặc localhost và trình duyệt hỗ trợ ghi âm.");
      return;
    }
    const job = begin("permission","Đang xin quyền micro…",12000);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (active.current !== job) return release(stream);
      job.stream = stream;
      const recorder = job.recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = e => chunks.push(e.data);
      recorder.onerror = () => finish(job, "Không ghi được. Hãy thử lại hoặc nhập tay.");
      recorder.onstop = () => {
        if (active.current !== job) return;
        const blob = new Blob(chunks, {type:recorder.mimeType});
        if (!blob.size) return finish(job, "Bản ghi trống. Hãy thử lại.");
        setStored(false);
        save({blob, url:URL.createObjectURL(blob)});
        report({"Bản ghi": elapsed(performance.now()-job.started)});
        finish(job,"Đã ghi · Bấm R để nghe lại");
      };
      recorder.start();
      job.started = performance.now();
      clearTimeout(job.timer);
      job.timer = setTimeout(() => { if (recorder.state === "recording") recorder.stop(); },60000);
      setMode("record");
      show("Đang ghi · Bấm lần nữa để dừng");
    } catch {
      finish(job, "Kiểm tra quyền micro trong cài đặt trang rồi thử lại hoặc nhập tay.");
    }
  }

  function speak() {
    const job = begin("tts","Đang phát mẫu…");
    const utterance = playing.current = new SpeechSynthesisUtterance(sample);
    utterance.lang = "ja-JP";
    utterance.voice = voices.find(v => v.voiceURI === voice) ?? voices[0];
    utterance.onstart = () => {
      if (active.current === job) recordMetric("Chờ giọng đọc", elapsed(performance.now()-job.start));
    };
    utterance.onend = () => finish(job, "Đã phát mẫu");
    utterance.onerror = () => finish(job, "Không phát được. Thử giọng khác.");
    synth.speak(utterance);
  }

  function accept(job, result) {
    if (!result?.trim()) return finish(job,"Chưa nghe rõ. Bạn có thể nhập tay.");
    edit(old => old.trim() ? old + "\n" + result.trim() : result.trim());
    finish(job,"Hãy nghe lại và soát bản chép, nhất là trợ từ.");
  }

  function recognize() {
    const job = begin("browser","Hãy nói lại câu mẫu…");
    try {
      const engine = job.recognition = new Recognition();
      engine.lang = "ja-JP";
      engine.onresult = e => {
        if (active.current !== job) return;
        recordMetric("Trình duyệt (gồm lúc nói)",elapsed(performance.now()-job.start));
        accept(job,e.results[0][0].transcript);
      };
      engine.onerror = engine.onend = () => finish(job,"Không nhận được lời nói. Kiểm tra quyền, mạng hoặc nhập tay.");
      engine.start();
    } catch { finish(job,"Không mở được nhận dạng. Hãy nhập tay."); }
  }

  async function keepRecording(){
    try{
      const {studyDb}=await import("../lib/store");
      const {guest}=await import("../lib/events");
      const {getSupabaseClient,syncConfigured}=await import("../data/supabaseClient");
      const session=syncConfigured?await getSupabaseClient().auth.getSession():null;
      if(session?.error)throw session.error;
      const profileId=session?.data.session?.user?.id||guest;
      await studyDb.recordings.add({profileId,id:crypto.randomUUID(),blob:clip.blob});
      setStored(true);show("Đã lưu trên máy. Vào Cài đặt để xuất ZIP.");
    }catch{show("Chưa lưu được bản ghi trên máy.")}
  }
  async function transcribe() {
    const job = begin("worker","Đang chuẩn bị Whisper…",300000);
    job.whisper = true;
    const fail = () => {
      if (active.current !== job) return;
      cancel();
      show("Whisper chưa chạy được. Kiểm tra mạng, thử lại hoặc nhập tay.");
    };
    try {
      const context = new OfflineAudioContext(1,1,16000);
      const audio = await context.decodeAudioData(await clip.blob.arrayBuffer());
      if (active.current !== job) return;
      const pcm = audio.getChannelData(0).slice();
      const engine = worker.current ??= new Worker(new URL("../lib/whisper-worker.js", import.meta.url), {type:"module"});
      engine.onerror = fail;
      engine.onmessage = ({data}) => {
        if (active.current !== job) return;
        if (data.failed) return fail();
        if (data.status) return show(data.status);
        recordMetric("Tải và khởi tạo",data.load === null ? "Đã có sẵn" : elapsed(data.load));
        recordMetric("Whisper nhận dạng",elapsed(data.infer));
        recordMetric("Từ lúc bấm đến kết quả",elapsed(performance.now()-job.start));
        accept(job,data.text);
      };
      engine.postMessage(pcm,[pcm.buffer]);
    } catch { fail(); }
  }

  useEffect(() => {
    const shortcut = e => {
      if (e.key === "Escape") return cancel();
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.target.closest("input,textarea,select,audio")) return;
      if (e.code === "Space" && e.target.closest("button,a,summary")) return;
      if (e.code === "Space") { e.preventDefault(); record(); }
      if (!active.current && e.key.toLowerCase() === "r") player.current?.play().catch(() => show("Hãy bấm phát trên bản ghi."));
    };
    window.addEventListener("keydown",shortcut);
    return () => window.removeEventListener("keydown",shortcut);
  });

  const recording = mode === "record";
  return <main className="probe">
    <header><a href="/">‹ Hôm nay</a><span>Thử âm thanh · AI hội thoại tắt</span></header>
    <h1>Thử giọng tiếng Nhật</h1>
    <p>Nghe câu mẫu, ghi một lượt ngắn rồi kiểm tra bản chép.</p>
    <div className="probe-grid">
      <section>
        <h2>1 · Nghe mẫu</h2>
        <div lang="ja">{sample}</div>
        {voices.length ? <label>Giọng tiếng Nhật
          <select value={voice || voices[0].voiceURI} onChange={e => choose(e.target.value)}>
            {voices.map((v,i) => <option key={i} value={v.voiceURI}>{v.name} · {v.lang}{v.localService ? "" : " · trực tuyến"}</option>)}
          </select></label> : <p>Chưa có giọng ja-JP. Hãy cài giọng Nhật trên máy hoặc đọc theo chữ.</p>}
        <button disabled={!voices.length || !!mode} onClick={speak}><Volume2 size={18}/>Nghe mẫu</button>
        <aside><strong>Phím tắt</strong><br/>Space ghi hoặc dừng · R nghe lại · Esc hủy</aside>
        <p>Bản ghi tạm mất khi rời trang, trừ khi bạn bấm lưu trên máy. Tối đa 60 giây mỗi lượt.</p>
      </section>
      <section>
        <h2>2 · Ghi và nghe lại</h2>
        <div className="probe-row">
          <button className="probe-mic" aria-label={recording ? "Dừng ghi" : "Bắt đầu ghi"} title={recording ? "Dừng ghi" : "Bắt đầu ghi"} disabled={!!mode && !recording} onClick={record}>{recording ? <Square/> : <Mic size={30}/>}</button>
          <strong role="status">{message}</strong>
          {mode && <button onClick={cancel}>Hủy</button>}
        </div>
        {clip && <audio controls ref={player} src={clip.url} onPlay={() => {if(mode) player.current.pause();}}/>}
        <h2>3 · Soát bản chép</h2>
        <textarea aria-label="Bản chép" lang="ja" value={text} onChange={e => edit(e.target.value)} placeholder="Bạn có thể nhập tay tại đây" />
        {clip&&<button disabled={stored||!!mode} onClick={keepRecording}>{stored?"Đã lưu":"Lưu bản ghi trên máy"}</button>}
        <button disabled={!clip || !!mode} onClick={transcribe}>Chép bằng Whisper</button>
        <p>Tải khi bấm nếu chưa có trong bộ nhớ đệm (40,85 MB trọng số và các tệp hỗ trợ). Âm thanh được xử lý trên máy.</p>
        <details><summary>Thử SpeechRecognition · ja-JP</summary>
          {Recognition ? <><p>Trình duyệt có thể gửi âm thanh tới máy chủ của hãng. Chỉ bấm nếu bạn đồng ý.</p>
          <button disabled={!!mode} onClick={recognize}>Đồng ý và nói lượt mới</button></> : <p>Trình duyệt chưa hỗ trợ. Dùng Whisper hoặc nhập tay.</p>}
        </details>
        {Object.keys(metrics).length > 0 && <aside>{Object.entries(metrics).map(([k,v]) => <div key={k}>{k} · <strong>{v}</strong></div>)}</aside>}
      </section>
    </div>
  </main>;
}
