// Only canonical mono 16-bit PCM. Duration follows directly from the payload size.
function header(size) {
  const bytes = new Uint8Array(44),
    v = new DataView(bytes.buffer);
  bytes.set([
    82, 73, 70, 70, 0, 0, 0, 0, 87, 65, 86, 69, 102, 109, 116, 32, 16, 0, 0, 0,
    1, 0, 1, 0, 128, 62, 0, 0, 0, 125, 0, 0, 2, 0, 16, 0, 100, 97, 116, 97,
  ]);
  v.setUint32(4, size + 36, true);
  v.setUint32(40, size, true);
  return bytes;
}
export function validSpeech(bytes) {
  const n = bytes.length - 44;
  return (
    n > 0 &&
    n <= 1920000 &&
    n % 2 === 0 &&
    header(n).every((b, i) => b === bytes[i])
  );
}
export function encodeSpeech(samples) {
  if (!samples.length || samples.length > 960000) throw Error("duration");
  const bytes = new Uint8Array(44 + samples.length * 2),
    v = new DataView(bytes.buffer);
  bytes.set(header(samples.length * 2));
  samples.forEach((s, i) =>
    v.setInt16(
      44 + i * 2,
      Math.round(Math.max(-1, Math.min(1, s)) * 32767),
      true,
    ),
  );
  return bytes;
}
export async function prepareSpeech(blob) {
  const context = new OfflineAudioContext(1, 1, 16000);
  const buffer = await context.decodeAudioData(await blob.arrayBuffer());
  return encodeSpeech(buffer.getChannelData(0).subarray(0, 960000));
}
