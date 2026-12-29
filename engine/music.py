"""Writes assets/music.wav: an original, soft background loop made from plain sound waves (so no licence is needed).

Usage: python engine/music.py <output.wav>
"""
import sys, wave
import numpy as np

RATE, BPM = 48000, 84
BEAT = 60 / BPM
note = lambda n: 440 * 2 ** ((n - 69) / 12)
CHORDS = [(48, [64, 67, 71, 74]), (45, [60, 64, 67, 71]), (41, [60, 64, 65, 69]), (43, [59, 62, 67, 69])]  # Cmaj9 Am9 Fmaj7 G6
total = int(len(CHORDS) * 2 * 4 * BEAT * RATE)
mix = np.zeros((total, 2))
rng = np.random.default_rng(5)


def add(sound, at, pan=0.0, level=1.0):
    where = (int(at * RATE) + np.arange(len(sound))) % total  # wraps, so the loop has no seam
    np.add.at(mix[:, 0], where, sound * level * np.sqrt((1 - pan) / 2))
    np.add.at(mix[:, 1], where, sound * level * np.sqrt((1 + pan) / 2))


def pad(freq, length):
    t = np.arange(int(length * RATE)) / RATE
    tone = sum(np.sin(2 * np.pi * freq * k * (1 + d) * t + p) / k ** 2.2 for k in (1, 2, 3) for d, p in ((-0.0016, 0), (0.0017, 1.3)))
    return tone * np.minimum(1, t / 1.1) * np.minimum(1, (length - t) / 1.3)


def pluck(freq):
    t = np.arange(int(1.5 * RATE)) / RATE
    return (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-6 * t)) * np.exp(-4.2 * t) * np.minimum(1, t / 0.004)


def thump():
    t = np.arange(int(0.35 * RATE)) / RATE
    return np.sin(2 * np.pi * (48 * t + 5 * (1 - np.exp(-24 * t)))) * np.exp(-11 * t)


def shaker():
    t = np.arange(int(0.07 * RATE)) / RATE
    return np.diff(rng.normal(size=len(t) + 1)) * np.exp(-60 * t)


for bar in range(8):
    root, tones = CHORDS[bar % 4]
    start = bar * 4 * BEAT
    for i, n in enumerate(tones):
        add(pad(note(n), 4 * BEAT + 1.2), start, (-0.5, 0.5, -0.2, 0.2)[i], 0.05)
    add(pad(note(root), 4 * BEAT + 0.8), start, 0, 0.11)
    for step, index in enumerate((0, 2, 1, 3, 2, 1, 3, 2)):
        if (step, bar % 2) not in ((3, 1), (6, 0)):
            add(pluck(note(tones[index] + 12)), start + step * BEAT / 2, (-0.4, 0.4)[step % 2], 0.055)
    for beat in (0, 2):
        add(thump(), start + beat * BEAT, 0, 0.2)
    for step in range(8):
        add(shaker(), start + (step + (0.08 if step % 2 else 0)) * BEAT / 2, 0.3, 0.008 if step % 2 else 0.004)

mix *= 0.5 / np.abs(mix).max()
with wave.open(sys.argv[1], "wb") as out:
    out.setnchannels(2), out.setsampwidth(2), out.setframerate(RATE)
    out.writeframes((mix * 32767).astype("<i2").tobytes())
