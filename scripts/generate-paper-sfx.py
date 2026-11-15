#!/usr/bin/env python3
"""
Original paper sound effects (synthesized from random noise; no samples, no
third-party sounds, so no third-party copyright).

  paper-slide.wav  0.45 s  a paper card sliding over a desk
  paper-flip.wav   0.35 s  crisp paper rustle / flip (crackle bursts)
  pin-tap.wav      0.12 s  soft tap of a push-pin

Usage:
  python3 scripts/generate-paper-sfx.py <output-folder>
  for f in <output-folder>/*.wav; do ffmpeg -i "$f" -b:a 192k public/audio/sfx/$(basename "${f%.wav}").mp3; done

Requires: numpy. Deterministic (fixed seed).
"""
import os
import sys
import wave

import numpy as np

SR = 44100
rng = np.random.default_rng(20261116)


def secs(n):
    return int(n * SR)


def band(x, lo, hi):
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1e-6)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(spec * g, len(x))


def norm_stereo(m, peak_db=-6.0, pan=0.0):
    m = m / np.max(np.abs(m)) * 10 ** (peak_db / 20)
    left = m * np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
    right = m * np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    return np.stack([left, right], axis=1)


def fade(x, a=0.004, b=0.04):
    x = x.copy()
    x[: secs(a)] *= np.linspace(0, 1, secs(a))
    x[-secs(b):] *= np.linspace(1, 0, secs(b))
    return x


def paper_slide():
    n = secs(0.45)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / 0.45, 0, 1)) ** 1.5
    grain = 1 + 0.6 * band(rng.standard_normal(n), 20, 60) / 0.05
    body = band(rng.standard_normal(n), 900, 5200) * env * np.clip(grain, 0.2, 2)
    return norm_stereo(fade(body), -7)


def paper_flip():
    n = secs(0.35)
    t = np.arange(n) / SR
    env = np.exp(-((t - 0.08) / 0.09) ** 2)
    crackle = np.zeros(n)
    for _ in range(70):
        i = rng.integers(0, n - 400)
        L = rng.integers(40, 300)
        crackle[i:i + L] += rng.standard_normal(L) * np.hanning(L) * rng.uniform(0.3, 1)
    body = band(crackle, 1500, 9000) * env + band(rng.standard_normal(n), 2500, 7000) * env * 0.25
    return norm_stereo(fade(body), -8, 0.2)


def pin_tap():
    n = secs(0.12)
    t = np.arange(n) / SR
    click = band(rng.standard_normal(n), 1800, 6000) * np.exp(-t / 0.006)
    thud = np.sin(2 * np.pi * 220 * t) * np.exp(-t / 0.03) * 0.5
    return norm_stereo(fade(click + thud, 0.001, 0.02), -9)


def write(path, stereo):
    data = (np.clip(stereo, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for name, fn in [("paper-slide", paper_slide), ("paper-flip", paper_flip), ("pin-tap", pin_tap)]:
        write(os.path.join(out, f"{name}.wav"), fn())
        print("wrote", name)
