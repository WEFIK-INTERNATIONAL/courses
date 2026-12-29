"""Cuts one long recording into a clip per line, at normal volume, with word times.

Usage: python engine/split.py <lessonDir> <recording> <lineId,lineId,...> [words.json]
words.json, when the voice service gives it, replaces the matched times.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from align import RATE, align, load


def quietest(audio, around, reach=0.08):
    """The quietest 20 ms near a boundary, so a cut never lands inside a word."""
    size = int(0.02 * RATE)
    starts = range(max(0, int((around - reach) * RATE)), min(len(audio) - size, int((around + reach) * RATE)), size // 2)
    return min(starts, key=lambda s: float((audio[s:s + size] ** 2).sum())) / RATE + 0.01


def main(folder, recording, ids, words_file=None):
    folder, ids = Path(folder), ids.split(",")
    lesson = json.loads((folder / "lesson.json").read_text())
    texts = {l["id"]: l["text"] for s in lesson["scenes"] for l in s["lines"]}
    lines = [texts[i] for i in ids]
    if words_file:
        words = iter(json.loads(Path(words_file).read_text()))
        times = [[{**next(words), "text": w} for w in line.split()] for line in lines]
    else:
        times = align(recording, lines)
    audio = load(recording)
    gain = 0.7 / np.abs(audio).max()
    cuts = [0.0] + [quietest(audio, (a[-1]["end"] + b[0]["start"]) / 2) for a, b in zip(times, times[1:])] + [len(audio) / RATE]
    for line_id, line, spoken, start, end in zip(ids, lines, times, cuts, cuts[1:]):
        out = folder / "audio" / f"{line_id}.mp3"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", recording, "-af", f"volume={gain},atrim={start}:{end},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={end - start - 0.008}:d=0.008", "-b:a", "128k", str(out)], check=True)
        length = end - start
        clip = [{"text": w["text"], "start": round(min(max(w["start"] - start, 0), length), 3), "end": round(min(max(w["end"] - start, 0), length), 3)} for w in spoken]
        out.with_suffix(".json").write_text(json.dumps(clip))
        print(f"{line_id:4} {start:6.2f}-{end:6.2f}  {len(line) / length:4.1f} letters/s  {line[:44]}")


main(*sys.argv[1:])
