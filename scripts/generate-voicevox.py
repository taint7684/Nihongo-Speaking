"""Generate local MP3 assets with VOICEVOX Core 0.16 and lameenc."""

import argparse
import io
import json
import os
from pathlib import Path
import re
import wave

import lameenc
from voicevox_core import StyleId
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile


ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "public" / "audio"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def reference_parts(line):
    return [part.strip() for part in re.findall(r"[^。！？!?]+[。！？!?]*", line) if part.strip()]


READING_OVERRIDES = (
    ("市場", "いちば"), ("辛そう", "からそう"), ("冷たそう", "つめたそう"),
    ("降りそう", "ふりそう"), ("開く", "あく"), ("開いて", "あいて"),
    ("描く", "かく"), ("何階", "なんがい"),
    ("日本で", "にほんで"), ("封筒", "ふうとう"),
    ("係の人", "かかりのひと"), ("並べて", "ならべて"),
)


def pronunciation_input(text, kana):
    for spelling, reading in READING_OVERRIDES:
        if reading in kana:
            text = text.replace(spelling, reading)
    return text


def encode(synthesizer, text, speaker, path, force):
    if not force and path.exists() and path.stat().st_size > 512:
        return
    wav = synthesizer.tts(text, StyleId(speaker))
    with wave.open(io.BytesIO(wav), "rb") as source:
        encoder = lameenc.Encoder()
        encoder.set_in_sample_rate(source.getframerate())
        encoder.set_channels(source.getnchannels())
        encoder.set_bit_rate(48)
        encoder.set_quality(3)
        data = encoder.encode(source.readframes(source.getnframes())) + encoder.flush()
    if len(data) <= 512:
        raise ValueError(f"Empty clip: {path.name}")
    temporary = path.with_suffix(f".{os.getpid()}.tmp")
    temporary.write_bytes(data)
    os.replace(temporary, path)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("model_root", type=Path)
    parser.add_argument("--lesson", type=int, choices=range(1, 51))
    parser.add_argument("--first", type=int, default=1)
    parser.add_argument("--last", type=int, default=50)
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 files.")
    parser.add_argument("--refresh-readings", action="store_true", help="Regenerate clips with explicit reading overrides.")
    args = parser.parse_args()
    first, last = (args.lesson, args.lesson) if args.lesson else (args.first, args.last)
    if not 1 <= first <= last <= 50:
        parser.error("lesson range must be between 1 and 50")
    runtime = next(args.model_root.rglob("voicevox_onnxruntime.dll"))
    dictionary = next(args.model_root.rglob("open_jtalk_dic_utf_8-*"))
    model = next(args.model_root.rglob("0.vvm"))
    synthesizer = Synthesizer(
        Onnxruntime.load_once(filename=str(runtime)),
        OpenJtalk(str(dictionary)),
        acceleration_mode="CPU",
        cpu_num_threads=2,
    )
    with VoiceModelFile.open(str(model)) as voice:
        synthesizer.load_voice_model(voice)

    AUDIO.mkdir(parents=True, exist_ok=True)
    references = read_json(ROOT / "content/references/all-50-references.json")["references"]
    for reference in references:
        lesson = reference["lesson"]
        if not first <= lesson <= last:
            continue
        for line_index, line in enumerate(reference["script"], start=1):
            speaker = 3 if line["speaker"] == "B" else 2
            for part_index, part in enumerate(reference_parts(line["ja"]), start=1):
                name = f'{reference["id"]}-{line_index:02}-{part_index:02}.mp3'
                spoken = pronunciation_input(part, line["furigana"])
                encode(synthesizer, spoken, speaker, AUDIO / name,
                       args.force or (args.refresh_readings and spoken != part))
        print(f"Reference {lesson:02} ready", flush=True)

    for batch in sorted((ROOT / "data/sentences").glob("*.json")):
        rows = read_json(batch)
        updated = False
        for row in rows:
            if first <= row["lesson"] <= last:
                file = f'{row["id"]}.mp3'
                spoken = pronunciation_input(row["ja"], row["kana"])
                encode(synthesizer, spoken, 2, AUDIO / file,
                       args.force or (args.refresh_readings and spoken != row["ja"]))
                url = f"/audio/{file}"
                if row["audio"]["url"] != url:
                    row["audio"]["url"] = url
                    updated = True
        if updated:
            batch.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{batch.stem} processed", flush=True)

    manifest = ROOT / "src/data/voicevox-assets.json"
    files = sorted(path.name for path in AUDIO.glob("REF-*.mp3") if path.stat().st_size > 512)
    manifest.write_text(json.dumps(files, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
