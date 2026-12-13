import { env, pipeline } from "@xenova/transformers";

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
let model;

self.onmessage = async ({data}) => {
  try {
    const start = performance.now();
    const reused = Boolean(model);
    model ??= await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny", {
      quantized: true,
      revision: "5332fcc35e32a33b86612b9a57a89be7906102b1",
      progress_callback({status, file, progress}) {
        if (status === "progress") self.postMessage({status: file + (Number.isFinite(progress) ? " · " + Math.round(progress) + "%" : "")});
      },
    });
    const ready = performance.now();
    self.postMessage({status: "Đang chép tiếng Nhật…"});
    const result = await model(data, {language:"japanese", task:"transcribe", chunk_length_s:30, stride_length_s:5});
    self.postMessage({text:result.text, load: reused ? null : ready-start, infer:performance.now()-ready});
  } catch {
    self.postMessage({failed:true});
  }
};
