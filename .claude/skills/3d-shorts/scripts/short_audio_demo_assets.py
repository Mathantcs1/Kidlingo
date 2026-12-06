#!/usr/bin/env python3
"""Writes synthesised placeholder sfx/{whoosh,thud,riser}.wav and bgm.mp3 so the sample script runs.
Replace them with real sound design for production."""
import subprocess, numpy as np, wave
from pathlib import Path
SR = 44100; rng = np.random.default_rng(7)
def save(name, x):
    x = x / (np.max(np.abs(x)) or 1) * 0.9
    with wave.open(str(Path('sfx') / name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
Path('sfx').mkdir(exist_ok=True)
t = np.arange(int(.7 * SR)) / SR
n = rng.standard_normal(len(t)); k = np.ones(40) / 40
save('whoosh.wav', (n - np.convolve(n, k, 'same')) * np.sin(np.pi * t / .7) ** 2)
t = np.arange(int(.6 * SR)) / SR
save('thud.wav', np.sin(2 * np.pi * (140 * np.exp(-t * 9) + 40) * t) * np.exp(-t * 7))
t = np.arange(int(1.6 * SR)) / SR
save('riser.wav', (np.sin(2 * np.pi * (200 + 900 * t ** 2) * t) + .3 * rng.standard_normal(len(t))) * (t / 1.6) ** 2)
t = np.arange(int(30 * SR)) / SR
beat = (np.sin(2 * np.pi * 55 * t) * np.exp(-(t * 2 % 1) * 8)) * .9
pad = sum(np.sin(2 * np.pi * f * t) for f in (110, 164.8, 220, 277.2)) * .12
raw = (beat + pad).astype('<f4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0',
                '-b:a', '128k', 'bgm.mp3'], input=raw.tobytes(), check=True)
print('wrote sfx/*.wav and bgm.mp3')
