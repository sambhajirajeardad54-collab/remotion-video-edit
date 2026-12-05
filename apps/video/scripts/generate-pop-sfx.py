#!/usr/bin/env python3
"""
Original "pop" sound effect for pop-up images (synthesized; no samples, so
no third-party copyright).

  pop.wav  0.22 s  bubbly cartoon pop: fast upward pitch sweep + click,
                   with a soft "whoomp" body (pairs with the spring pop-in)

Usage:
  python3 scripts/generate-pop-sfx.py <output-folder>
  ffmpeg -i <output-folder>/pop.wav -b:a 192k public/audio/sfx/pop.mp3

Requires: numpy. Deterministic (fixed seed).
"""
import os
import sys
import wave

import numpy as np

SR = 44100
rng = np.random.default_rng(20261205)


def pop():
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    # Pitch sweeps up fast (bubble pop), 380 Hz -> 1250 Hz in ~60 ms.
    f = 380 + 870 * (1 - np.exp(-t / 0.025))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) * np.exp(-t / 0.045)
    # Low body "whoomp".
    body = np.sin(2 * np.pi * 150 * t) * np.exp(-t / 0.03) * 0.5
    # Click transient at the start.
    click = rng.standard_normal(n) * np.exp(-t / 0.002) * 0.35
    attack = np.minimum(1, t / 0.002)
    return (tone + body + click) * attack


def write(path, m, peak_db=-4.0):
    m = m / np.max(np.abs(m)) * 10 ** (peak_db / 20)
    st = np.stack([m, m], axis=1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())


out = sys.argv[1]
os.makedirs(out, exist_ok=True)
write(os.path.join(out, "pop.wav"), pop())
print("pop.wav written")
