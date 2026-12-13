import assets from "./voicevox-assets.json" with { type: "json" };

const files = new Set(assets);
export const VOICEVOX_CREDIT = "VOICEVOX:四国めたん · VOICEVOX:ずんだもん";

export function getSentenceAudio(sentence) {
  return sentence.audio.url;
}

export function getReferenceAudio(reference) {
  return reference.script.flatMap((line, lineIndex) => {
    const parts = (line.ja.match(/[^。！？!?]+[。！？!?]*/gu) ?? []).map((text) => text.trim()).filter(Boolean);
    return parts.flatMap((text, partIndex) => {
      const number = (index) => String(index + 1).padStart(2, "0");
      const file = `${reference.id}-${number(lineIndex)}-${number(partIndex)}.mp3`;
      return files.has(file) ? [{ text, url: `/audio/${file}` }] : [];
    });
  });
}
