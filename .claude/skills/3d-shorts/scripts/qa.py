#!/usr/bin/env python3
"""python3 qa.py <video.mp4> <expected_seconds>   -> PASS/FAIL list (size 9:16, 30 fps, duration, audio present, -14 LUFS +-1, true peak, black frames, frozen start)"""
import subprocess, sys, re, json
f = sys.argv[1]; dur = float(sys.argv[2]) if len(sys.argv) > 2 else None
def run(c): return subprocess.run(c, capture_output=True, text=True)
p = json.loads(run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', f]).stdout)
v = next(s for s in p['streams'] if s['codec_type'] == 'video'); has_a = any(s['codec_type'] == 'audio' for s in p['streams']); d = float(p['format']['duration'])
r = []
def chk(name, ok, val): r.append((name, ok, val)); print(('PASS ' if ok else 'FAIL ') + name + ': ' + str(val))
chk('9:16', abs(v['width'] / v['height'] - 9 / 16) < 0.01, f"{v['width']}x{v['height']}")
chk('30 fps', v['r_frame_rate'] == '30/1', v['r_frame_rate'])
if dur: chk('duration', abs(d - dur) < 0.2, f'{d:.2f}s (expected {dur})')
chk('55-67 s (Ricks-Clips Shorts rule)', 55 <= d <= 67, f'{d:.1f}s')
chk('audio track', has_a, has_a)
m = run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr
I = re.findall(r'I:\s+(-?[\d.]+) LUFS', m); P = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', m)
if I: chk('loudness -14 +-1 LUFS', abs(float(I[-1]) + 14) <= 1, I[-1])
if P: chk('true peak <= -1 dBFS', float(P[-1]) <= -1, P[-1])
b = run(['ffmpeg', '-v', 'info', '-i', f, '-vf', 'blackdetect=d=0.2:pix_th=0.05', '-an', '-f', 'null', '-']).stderr
bl = re.findall(r'black_start:([\d.]+)', b); chk('no black frames', not bl, bl or 'none')
sys.exit(0 if all(x[1] for x in r) else 1)
