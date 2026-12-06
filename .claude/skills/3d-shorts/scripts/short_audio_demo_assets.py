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
t = np.arange(int(.9 * SR)) / SR
save('heavy_impact.wav', (np.sin(2 * np.pi * (90 * np.exp(-t * 6) + 30) * t) + .4 * rng.standard_normal(len(t)) * np.exp(-t * 14)) * np.exp(-t * 4))
t = np.arange(int(.35 * SR)) / SR
save('hammer_nail.wav', (np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 60) + .5 * np.sin(2 * np.pi * 600 * t) * np.exp(-t * 30)) + .1 * rng.standard_normal(len(t)) * np.exp(-t * 80))
t = np.arange(int(.5 * SR)) / SR
save('whoosh_cut.wav', (rng.standard_normal(len(t)) - np.convolve(rng.standard_normal(len(t)), np.ones(25) / 25, 'same')) * np.exp(-t * 7))
t = np.arange(int(1.4 * SR)) / SR
save('tire_screech_crash.wav', np.where(t < .9, np.sin(2 * np.pi * (1500 + 400 * np.sin(2 * np.pi * 9 * t)) * t) * .5 + .3 * rng.standard_normal(len(t)), rng.standard_normal(len(t)) * np.exp(-(t - .9) * 8) * 2))
t = np.arange(int(.4 * SR)) / SR
save('train_clack.wav', (np.sin(2 * np.pi * 900 * t) * np.exp(-t * 45)) + np.roll(np.sin(2 * np.pi * 700 * t) * np.exp(-t * 45), int(.12 * SR)))
t = np.arange(int(1.5 * SR)) / SR
save('metal_groan.wav', np.sin(2 * np.pi * (180 + 40 * np.sin(2 * np.pi * 1.3 * t)) * t) * np.sin(np.pi * t / 1.5) ** 2)
n = rng.standard_normal(20 * SR); k = np.ones(600) / 600
wind = np.convolve(n, k, 'same') * (1 + .5 * np.sin(2 * np.pi * .15 * np.arange(len(n)) / SR))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0', '-b:a', '128k', 'ambience.mp3'],
               input=(wind / np.abs(wind).max() * .5).astype('<f4').tobytes(), check=True)
t = np.arange(int(30 * SR)) / SR
beat = (np.sin(2 * np.pi * 55 * t) * np.exp(-(t * 2 % 1) * 8)) * .9
pad = sum(np.sin(2 * np.pi * f * t) for f in (110, 164.8, 220, 277.2)) * .12
raw = (beat + pad).astype('<f4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0',
                '-b:a', '128k', 'bgm.mp3'], input=raw.tobytes(), check=True)
print('wrote sfx/*.wav, ambience.mp3 and bgm.mp3')
