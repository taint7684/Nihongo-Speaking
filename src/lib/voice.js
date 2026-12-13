// Relative to recording start. Energy is a proxy for sound, never pronunciation.
export function timing(samples, rate) {
  const width = Math.max(1, Math.round(rate / 50));
  let first = null,
    last = null,
    pauses3s = 0;
  for (let i = 0; i < samples.length; i += width) {
    let power = 0;
    for (let j = i; j < Math.min(i + width, samples.length); j++)
      power += samples[j] ** 2;
    if (power / width < 0.0004) continue;
    if (first === null) first = i;
    if (last !== null && i - last - width > rate * 3) pauses3s++;
    last = i;
  }
  return first === null
    ? null
    : { onsetMs: Math.round((first * 1000) / rate), pauses3s };
}
export function moraRate(text, duration) {
  const kana = text.normalize("NFKC").replace(/[\p{P}\s]/gu, "");
  if (!duration || !kana || !/^[ぁ-ゖァ-ヺー]+$/u.test(kana)) return null;
  const count = kana.replace(/[ゃゅょャュョァィゥェォぁぃぅぇぉ]/gu, "").length;
  return count ? Math.round((count * 60000) / duration) : null;
}
export async function measureClip(blob) {
  try {
    const audio = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(
      await blob.arrayBuffer(),
    );
    return timing(audio.getChannelData(0), audio.sampleRate);
  } catch {
    return null;
  }
}
