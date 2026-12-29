"""Finds when each word of a known script is spoken in a recording. Needs numpy, pocketsphinx and ffmpeg."""
import re, subprocess
import numpy as np
from pocketsphinx import Decoder

RATE = 16000
# How names are said, for words the dictionary does not know.
NAMES = {"wefik": "W IY F IH K", "riya": "R IY AH", "kolkata": "K OW L K AA T AH", "sharma": "SH AA R M AH"}


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def align(recording, texts):
    """Word times for each text, in seconds from the start of the recording."""
    audio = load(recording)
    decoder = Decoder(samprate=RATE, beam=1e-80, wbeam=1e-60, pbeam=1e-80, loglevel="FATAL")
    for name, sounds in NAMES.items():
        if decoder.lookup_word(name) is None:
            decoder.add_word(name, sounds, True)
    words = [(line, word, re.sub(r"[^a-z']", "", word.lower())) for line, text in enumerate(texts) for word in text.split()]
    unknown = sorted({plain for *_, plain in words if decoder.lookup_word(plain) is None})
    if unknown:
        raise SystemExit(f"Add these words to NAMES in engine/align.py: {', '.join(unknown)}")
    decoder.set_align_text(" ".join(plain for *_, plain in words))
    decoder.start_utt()
    decoder.process_raw((audio / np.abs(audio).max() * 29000).astype(np.int16).tobytes(), full_utt=True)
    decoder.end_utt()
    heard = [s for s in decoder.seg() if not s.word.startswith(("<", "["))]
    if len(heard) != len(words):
        raise SystemExit(f"Heard {len(heard)} of {len(words)} words. Does the recording match the script?")
    lines = [[] for _ in texts]
    for (line, word, _), s in zip(words, heard):
        lines[line].append({"text": word, "start": s.start_frame / 100, "end": (s.end_frame + 1) / 100})
    return lines
