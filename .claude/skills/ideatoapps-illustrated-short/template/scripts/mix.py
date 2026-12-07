"""Mix: voice (placed from timeline.json) + synthesized music bed + procedural foley. Output out/mix.wav (48 kHz stereo)."""
import json, sys, os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm
TL = json.load(open(os.path.join(HERE, 'data', 'timeline.json')))
DUR = TL['DUR']; N = int(DUR * SR)
rng = np.random.default_rng(5)
L = np.zeros(N, np.float32); R = np.zeros(N, np.float32)
VOX = np.zeros(N, np.float32)  # mono voice bus for ducking

def put(buf, x, at, g=1.0):
    i = int(at * SR);
    if i >= len(buf) or i < 0: return
    j = min(len(buf), i + len(x)); buf[i:j] += (x[:j - i] * g).astype(np.float32)
def stereo(x, at, g=1.0, pan=0.0):
    put(L, x, at, g * np.cos((pan + 1) * np.pi / 4)); put(R, x, at, g * np.sin((pan + 1) * np.pi / 4))

# ---------------- voice ----------------
def load(id):
    x, sr = sf.read(os.path.join(HERE, 'vo', id + '.wav')); x = x.mean(1) if x.ndim > 1 else x
    return resample_poly(x, SR, sr).astype(np.float32)
def room_ir():
    d = .22; n = int(d * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * .06)); ir[0] = 0; return (ir / np.abs(ir).sum() * 6).astype(np.float32)
IR = room_ir()
for l in TL['lines']:
    x = load(l['id']); who = l['id'].split('-')[1]
    x = x / (np.abs(x).max() + 1e-9) * .8
    if who == 'scammer':
        x = bp(x, 300, 3400); x = np.tanh(x * 1.5) / np.tanh(1.5) * .9
    elif who == 'granny':
        wet = fftconvolve(x, IR)[:len(x)]; x = x * .86 + wet * .35
    else:
        x = sfx.compress(x, .3, 2.5)
    x = x / (np.abs(x).max() + 1e-9) * .8
    pan = {'narr': 0.0, 'granny': -.1, 'scammer': .1}[who]
    stereo(x, l['t0'], 1.0, pan); put(VOX, np.abs(x), l['t0'])
# voice activity envelope (smoothed) for ducking
win = int(.25 * SR); k = np.ones(win) / win
act = np.convolve(VOX, k, mode='same'); act = np.clip(act / (np.percentile(act[act > 0], 80) + 1e-9), 0, 1)
act = np.convolve(act, np.ones(int(.35 * SR)) / int(.35 * SR), mode='same')
granny_act = np.zeros(N, np.float32)
for l in TL['lines']:
    if 'granny' in l['id']: granny_act[int(l['t0'] * SR):int(l['t1'] * SR)] = 1
granny_act = np.convolve(granny_act, np.ones(int(.3 * SR)) / int(.3 * SR), mode='same')

# ---------------- music (D major, 104 BPM) ----------------
BPM = 104; BEAT = 60 / BPM
def mf(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=.5, v=1.0):
    tt = t_(d); f = mf(m); e = np.exp(-tt / .11)
    x = (np.sin(2 * np.pi * f * tt) + .5 * np.sin(4 * np.pi * f * tt) * np.exp(-tt / .06) + .25 * np.sin(6 * np.pi * f * tt) * np.exp(-tt / .03)) * e
    x[:int(.002 * SR)] *= np.linspace(0, 1, int(.002 * SR)); return (x * v).astype(np.float32)
def reed(m, d=1.0, v=1.0):
    tt = t_(d); f = mf(m) * (1 + .004 * np.sin(2 * np.pi * 5.2 * tt)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + .38 * np.sin(3 * ph) + .17 * np.sin(5 * ph) + .06 * np.sin(7 * ph)
    a = np.minimum(1, tt / .08) * np.exp(-np.maximum(0, tt - d * .55) / .15); return (lp(x, 3200) * a * v).astype(np.float32)
CH = [[50, 54, 57], [47, 50, 54], [43, 47, 50], [45, 49, 52]]  # D, Bm, G, A (low voicings)
MEL = [69, 71, 74, 71, 69, 66, 69, 71, 74, 76, 74, 71, 69, 71, 66, 69]
M = np.zeros(N, np.float32)
def music(t0, t1, level=1.0, melody=True):
    b = 0; t = t0
    while t < t1 - .01:
        bar = int(b // 4) % 4; ch = CH[bar]; beat = b % 4
        # bass on 1 and 3, arp 8ths
        if beat in (0, 2): put(M, pluck(ch[0] - 12, .7, .9), t, level)
        for k2 in range(2):
            m = ch[(int(b * 2) + k2 + (b % 2 == 1)) % 3] + (12 if (k2 == 1) else 0)
            put(M, pluck(m + 12, .35, .45), t + k2 * BEAT / 2, level)
        if melody and beat == 0 and (bar % 2 == 0): put(M, reed(MEL[int(b // 4) % len(MEL)], BEAT * 3.4, .5), t, level)
        b += 1; t += BEAT
def seg_music(a, b, lv=1.0, mel=True): music(a, b, lv, mel)
# sections: off at the hard open; bed 3.75-12.95; near-silence 12.95-14.3 (before/after the reveal); back 14.3-32.7; cut at join
seg_music(3.75, 12.95, .9, False); seg_music(14.3, 32.7, 1.0, True)
seg_music(33.2, 66.9, .8, True)                       # P2 lighter
seg_music(67.5, 94.6, 1.0, True)                      # P3
seg_music(100.2, 107.5, .7, False)                    # soft return under the subscribe line
# pedal under map sections
tt = t_(DUR); ped = (np.sin(2 * np.pi * 73.4 * tt) + .35 * np.sin(2 * np.pi * 146.8 * tt) + .15 * np.sin(2 * np.pi * 220 * tt)) * .06
pm = np.zeros(N); pm[int(67.5 * SR):int(94 * SR)] = 1; pm = np.convolve(pm, np.ones(int(1.2 * SR)) / int(1.2 * SR), mode='same'); M += (ped * pm).astype(np.float32)
# 'near silence' fades: cut M to zero 12.95-14.3 and 94.6-99.9 already by construction; duck under voice
duck = 1 - .45 * act - .25 * granny_act
M = (M * np.clip(duck, .2, 1)).astype(np.float32)
M = M / (np.abs(M).max() + 1e-9) * .22     # music about -26 dB under voice peaks
L += M * .98; R += M * 1.02

# ---------------- foley (all procedural, licence-free) ----------------
F_ = np.zeros(N, np.float32); FL = []
def ev(x, at, g=.5, pan=0.0): stereo(x.astype(np.float32), at, g, pan)
def tick(f=2200, d=.03): tt = t_(d); return np.sin(2 * np.pi * f * tt) * np.exp(-tt / .006) + hp(noise(d), 3000) * np.exp(-tt / .003) * .5
def keyclick(): d = .035; return hp(noise(d), 1800) * np.exp(-t_(d) / .005) + np.sin(2 * np.pi * 900 * t_(d)) * np.exp(-t_(d) / .008) * .4
def meow(d=.45): tt = t_(d); f = 700 + 500 * np.sin(np.pi * tt / d) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph); return bp(x, 500, 3200) * np.sin(np.pi * tt / d) ** .7
def rip(d=.5): x = noise(d); sw = np.linspace(800, 5000, len(x)); y = bp(x, 900, 5200) * np.linspace(1, .3, len(x)); y *= (1 + .6 * np.sign(noise(d)) * (rng.random(len(x)) > .985)); return y
def glitch(d=.4): x = noise(d); y = np.round(x * 4) / 4; y = bp(y, 400, 6000); return y * (np.sin(2 * np.pi * 30 * t_(d)) > -.3) * np.exp(-t_(d) / .18)
def phone_ring(d=.8): tt = t_(d); x = (np.sin(2 * np.pi * 1360 * tt) + np.sin(2 * np.pi * 1640 * tt)) * (np.sin(2 * np.pi * 22 * tt) > 0) * np.minimum(1, tt / .01) * np.minimum(1, (d - tt) / .02); return x * .5
def tone(f, d=.35, v=1.0): tt = t_(d); return np.sin(2 * np.pi * f * tt) * np.exp(-tt / .18) * np.minimum(1, tt / .005) * v
def ping(f=1500, d=.3): tt = t_(d); return (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt / .09)
def brass_wah(d=.6): tt = t_(d); f = 233 * (1 + .12 * np.sin(np.pi * tt / d)); ph = 2 * np.pi * np.cumsum(f) / SR; x = lp(np.sign(np.sin(ph)) * .4 + np.sin(ph), 1400); return x * np.sin(np.pi * tt / d) ** .5
# P1
ev(sfx.click(.8, .8), 0.0, .6)                                  # phone pickup
ev(meow(), 8.28, .45, .3)                                        # cat after 'glasses'
t = 8.6
iv = .5
while t < 12.9: ev(tick(2600), t, .3); t += iv; iv = max(.07, iv * .86)   # tick counter speeds up
ev(rip(.55), 13.45, .55); ev(glitch(.5), 15.45, .5)             # paper rip, glitch on 'AI'
t = 16.6
while t < 22.1: ev(sfx.click(1.4, .4), t, .12, -.5); t += .38    # knitting clicks under her
t = 22.35
while t < 24.3: ev(keyclick(), t, .3, .4); t += .11 + (rng.random() * .05)
ev(sfx.whoosh(.5, .8), 32.55, .5)                                # whoosh into P2
# P2
ev(sfx.pop(1.0), 34.0, .5); ev(sfx.whoosh(.35, .6), 41.0, .3); ev(sfx.whoosh(.5, .8), 43.6, .4)
for t in np.arange(39.7, 40.6, .09): ev(hp(noise(.03), 2500) * np.exp(-t_(.03) / .01), t, .08)   # paper flutter
ev(tone(262, .5), 48.1, .4, -.6); ev(tone(392, .5), 50.9, .4, 0); ev(tone(587, .5), 54.8, .4, .6)
for at in (59.5, 60.3, 61.1, 61.8, 62.9): ev(sfx.pop(1.0 + rng.random() * .3), at, .4)
t = 64.7
while t < 66.9: ev(tick(2400), t, .25); t += .1
ev(brass_wah(.7), 66.45, .4)
# P3
hop_t = [67.5 + 1.5 + (i + 1) * (6.0 / 12) for i in range(12)]
for i, h in enumerate(hop_t): ev(ping(1400 + 90 * (i % 4)), h, .3, -.3 + .1 * (i % 6))
ev(sfx.whoosh(.9, .9), 76.4, .5); ev(sfx.whoosh(.9, .9), 79.1, .5)
t = 82.6
while t < 85.2: ev(tick(1900), t, .2); t += .08
for at in (89.4, 89.9, 90.4, 92.0): ev(sfx.pop(1.1), at, .35)
ev(sfx.whoosh(.7, .7), 86.3, .35)
t = 94.9
while t < 99.4: ev(phone_ring(.8), t, .3, .35); t += 1.4
ev(sfx.pop(.9), 101.2, .5)
# room tone bed
rt = lp(noise(DUR), 400) * .004; L += rt.astype(np.float32); R += rt.astype(np.float32)

# ---------------- master ----------------
mx = np.stack([L, R], 1)
pk = np.abs(mx).max(); mx = mx / pk * .85
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mx, SR, subtype='PCM_16')
print('mix.wav', DUR, 's, peak scale', round(float(pk), 3))
