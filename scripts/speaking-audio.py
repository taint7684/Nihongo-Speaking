"""Render the pilot's fixed prompts locally with VOICEVOX:四国めたん."""
import hashlib
import json
from pathlib import Path
import runpy
import sys

lib = runpy.run_path(str(Path(__file__).with_name("generate-voicevox.py")))
root = lib["ROOT"]
models = Path(sys.argv[1])
synth = lib["Synthesizer"](
    lib["Onnxruntime"].load_once(filename=str(next(models.rglob("voicevox_onnxruntime.dll")))),
    lib["OpenJtalk"](str(next(models.rglob("open_jtalk_dic_utf_8-*")))),
    acceleration_mode="CPU", cpu_num_threads=2,
)
with lib["VoiceModelFile"].open(str(models / "0.vvm")) as voice:
    synth.load_voice_model(voice)

lines = {"ベトナムじんです。", "ベトナムから来ました。"}
lines.update(("おはようございます。", "こんにちは。", "こんばんは。"))
for pairs in lib["read_json"](root / "content/v3/partners-01.json"):
    for cue, reply, _ in pairs:
        lines.update((cue, reply))
for lesson in range(1, 6):
    for task in lib["read_json"](root / f"content/lessons/{lesson:02}/speaking.json"):
        lines.update(task[key] for key in ("prompt", "easy", "natural"))
for lesson in lib["read_json"](root / "content/v3/source-01.json"):
    for task in lesson["speaking"]:
        lines.update(task[:3])
    for cue, reply, *_ in lesson["reflex"] + lesson["incidents"]:
        lines.update((cue, reply))
    for line, _ in lesson["conversation"]:
        lines.add(line)
    lines.update(lesson["shadowing"])
out = lib["AUDIO"] / "speaking"
out.mkdir(exist_ok=True)
manifest = root / "src/data/speaking-audio.json"
index = lib["read_json"](manifest) if manifest.exists() else {}
queue = dict.fromkeys(sorted(lines))
for path in sorted((root / "content/v3").glob("lot-??.json")):
    for lesson in lib["read_json"](path):
        for task in lesson["speaking"]:
            queue.update(dict.fromkeys(task[k] for k in ("prompt", "easy", "natural")))
        for card in lesson["reflex"]:
            queue[card["cue"]] = queue[card["ja"]] = None
        for key in ("D1", "D2", "D3", "D4"):
            for turn in lesson["dialogues"].get(key) or []:
                queue[turn.get("ja") or turn["partner"]] = None
                queue.update(dict.fromkeys(turn.get("expects", [])))
        for segment in lesson["shadowing"]:
            queue[segment["ja"]] = None
        for role in lesson["roleplays"]:
            for node in role["nodes"]:
                queue[node["partner"]] = None
                queue.update(dict.fromkeys(node["expects"]))
print(len(queue), "lines", flush=True)
for line in queue:
    if line in index and (root / "public" / index[line].lstrip("/")).is_file():
        continue
    name = hashlib.sha256(line.encode()).hexdigest()[:16] + ".mp3"
    # Mark the directional particle explicitly in kana-only text.
    spoken = line.replace("へいき", "えいき").replace("へきま", "えきま").replace("へかえ", "えかえ")
    lib["encode"](synth, spoken, 2, out / name, False)
    index[line] = "/audio/speaking/" + name
    if len(index) % 50 == 0:
        print(len(index), flush=True)
        temp = manifest.with_suffix(".tmp")
        temp.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temp.replace(manifest)
(root / "src/data/speaking-audio.json").write_text(
    json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(len(index), "MP3")
