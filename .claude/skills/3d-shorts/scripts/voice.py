#!/usr/bin/env python3
"""3d-shorts voice-over: the VOICE comes from the channel, the DELIVERY (pace, pitch, loudness, pauses, falling/rising endings)
comes from the SCRIPT.  Run with the Lemo-Opuscar venv python:
  $LIB/.venv/bin/python voice.py <script.txt> <out_dir> [--channel channel.json] [--voice bm_george] [--lib $LIB] [--no-check]
Outputs in <out_dir>: voice.wav (whole narration, 24 kHz mono), words.json (flat [{w,s,e}], seconds, what film.json 'words' points to),
  line_NN.wav, lines.json, prosody_report.md (role, speed, pitch, pauses, words/s per line: read it).
script.txt: one narration line per paragraph (blank line or newline between). Optional leading tag, any subset:
  [role=hook|build|twist|moral|calm|excited|dread  speed=0.9  pitch=-1.0  gain=-1  pause=0.3]     (pitch in semitones, gain dB, pause = silence AFTER the line)
  inside a line:  `|` forces a pause (0.18 s), `*word*` stresses a word (slower, a touch higher, louder).
channel.json (optional): {"voice":"bm_george","base_speed":1.12,"pitch":0,"energy":1.0,"lang":"en-us"}  energy 0.5..1.5 scales how far the script moves pitch/pace/gain.
Rules baked in (Ricks-Clips style): about 2.8-3.7 words/s overall, no pause over 0.45 s, hook fast and bright, twist slower and lower after a beat,
moral slowest and lowest, questions rise, statements fall on the last clause."""
import sys, os, re, json, subprocess, argparse, tempfile, wave
import numpy as np, soundfile as sf

ROLES = {   # speed x, pitch semitones, gain dB, pause after line (s), final-clause slowdown
  'hook':    dict(speed=1.04, pitch=+0.6, gain=+1.0, pause=0.22, tail=0.97),
  'build':   dict(speed=1.00, pitch=0.0,  gain=0.0,  pause=0.22, tail=0.96),
  'excited': dict(speed=1.06, pitch=+0.9, gain=+1.5, pause=0.18, tail=0.98),
  'curious': dict(speed=0.98, pitch=+0.3, gain=0.0,  pause=0.25, tail=1.00),
  'calm':    dict(speed=0.95, pitch=-0.3, gain=-0.5, pause=0.28, tail=0.95),
  'twist':   dict(speed=0.93, pitch=-0.7, gain=+0.5, pause=0.30, tail=0.92),
  'dread':   dict(speed=0.88, pitch=-1.4, gain=-0.5, pause=0.35, tail=0.90),
  'moral':   dict(speed=0.88, pitch=-1.2, gain=-1.0, pause=0.40, tail=0.88),
}
TWIST = re.compile(r"\b(but|until|then|suddenly|however|instead|again|only|except|turns out|that was|too late|gone|never)\b", re.I)
DREAD = re.compile(r"\b(dead|died|death|blood|scream|alone|dark|dread|fear|trap|lost)\b", re.I)
COMMA_PAUSE, SENT_PAUSE, FORCED_PAUSE, MAX_PAUSE = 0.08, 0.20, 0.16, 0.45

def parse(path):
    lines = []
    for raw in open(path, encoding='utf-8').read().split('\n'):
        raw = raw.strip()
        if not raw or raw.startswith('#'): continue
        tag = {}
        m = re.match(r'^\[([^\]]+)\]\s*(.*)$', raw)
        if m:
            for kv in m.group(1).split():
                k, _, v = kv.partition('='); tag[k] = v
            raw = m.group(2)
        lines.append((raw, tag))
    return lines

def auto_role(i, n, text):
    if i == 0: return 'hook'
    if i == n - 1: return 'moral'
    if text.rstrip().endswith('?'): return 'curious'
    if text.rstrip().endswith('!'): return 'excited'
    if DREAD.search(text) and TWIST.search(text): return 'dread'
    if TWIST.search(text): return 'twist'
    return 'build'

def clauses(text):
    """-> [(clause_text, kind)] kind: 'comma' | 'sent' | 'forced' | 'end'; stress marks kept as *word*"""
    out = []; buf = ''
    toks = re.split(r'([,;:—]|\||[.!?]+(?=\s|$))', text)
    for t in toks:
        if t is None or t == '': continue
        if t in (',', ';', ':', '—'): out.append((buf.strip() + t, 'comma')); buf = ''
        elif t == '|': 
            if buf.strip(): out.append((buf.strip(), 'forced'))
            buf = ''
        elif re.fullmatch(r'[.!?]+', t): out.append((buf.strip() + t, 'sent')); buf = ''
        else: buf += t
    if buf.strip(): out.append((buf.strip(), 'sent'))
    out = [(c, k) for c, k in out if re.search(r'\w', c)]
    merged = []                                # Kokoro mangles 1-2 word clauses ("His pitch," -> "His pantry"): fold them into the next clause
    i = 0
    while i < len(out):
        c, k = out[i]
        if len(re.findall(r"\w+", c)) < 3 and i < len(out) - 1 and k != 'forced':
            out[i + 1] = (c + ' ' + out[i + 1][0], out[i + 1][1])
        else: merged.append((c, k))
        i += 1
    return merged

def pitch_shift(x, sr, st):
    if abs(st) < 0.05: return x
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav'); sf.write(a, x, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', f'rubberband=pitch={2 ** (st / 12):.5f}:formant=preserved', b], check=True)
        y, _ = sf.read(b); return y.astype(np.float32)

def silence(sec, sr): return np.zeros(int(sec * sr), np.float32)
def fade(x, sr, ms=8):
    n = int(sr * ms / 1000)
    if len(x) > 2 * n: x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    return x

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('script'); ap.add_argument('out')
    ap.add_argument('--channel'); ap.add_argument('--voice'); ap.add_argument('--lib', default=os.environ.get('LIB') or os.environ.get('LEMO_OPUSCAR_HOME') or os.path.expanduser('~/lemo-opuscar'))
    ap.add_argument('--no-check', action='store_true'); a = ap.parse_args()
    ch = json.load(open(a.channel)) if a.channel else {}
    voice = a.voice or ch.get('voice', 'bm_george'); base = float(ch.get('base_speed', 1.12)); cpitch = float(ch.get('pitch', 0)); en = float(ch.get('energy', 1.0)); lang = ch.get('lang', 'en-us')
    os.makedirs(a.out, exist_ok=True)
    L = parse(a.script); n = len(L)
    # 1. plan every clause
    plan = []; reqs = []
    for i, (text, tag) in enumerate(L):
        role = tag.get('role') or auto_role(i, n, text); R = dict(ROLES[role])
        for k in ('speed', 'pitch', 'gain', 'pause'):
            if k in tag: R[k if k != 'speed' else 'speed'] = float(tag[k])
        cl = clauses(text); items = []
        for j, (c, kind) in enumerate(cl):
            last = j == len(cl) - 1
            sp = base * (1 + (R['speed'] - 1) * en) * (R['tail'] if last else 1.0)
            plain = c.replace('*', '')
            st = cpitch + R['pitch'] * en
            if last: st += (+0.8 if plain.endswith('?') else -0.6 * en)          # question rises, statement falls
            elif kind == 'comma': st += 0.2
            cid = f'c{i:02d}_{j:02d}'
            items.append(dict(id=cid, text=plain, kind=kind, speed=round(sp, 3), pitch=round(st, 2), stress=re.findall(r'\*(\w+)\*', c)))
            reqs.append(dict(id=cid, text=plain, voice=voice, speed=round(sp, 3), lang=lang))
        plan.append(dict(i=i, text=text.replace('*', ''), role=role, R=R, items=items, asr=tag.get('asr')))
    cdir = os.path.join(a.out, '_clauses'); os.makedirs(cdir, exist_ok=True)
    rj = os.path.join(a.out, '_clauses.json'); json.dump(reqs, open(rj, 'w'), indent=1)
    py = os.path.join(a.lib, '.venv', 'bin', 'python'); py = py if os.path.exists(py) else sys.executable
    subprocess.run([py, os.path.join(a.lib, 'core', 'tts', 'tts.py'), rj, cdir], check=True, stdout=subprocess.DEVNULL)
    # 2. assemble lines (pscale scales the pitch moves: a line the speech check mishears is retried with less, then no, pitch shift)
    SR = 24000; lines_json = []; rep = {}
    def build(p, pscale):
        parts = []
        for j, it in enumerate(p['items']):
            x, sr = sf.read(os.path.join(cdir, it['id'] + '.wav')); x = x.astype(np.float32)
            assert sr == SR, sr
            x = fade(pitch_shift(x, SR, it['pitch'] * pscale), SR); parts.append(x)
            if j < len(p['items']) - 1:
                parts.append(silence({'comma': COMMA_PAUSE, 'sent': SENT_PAUSE, 'forced': FORCED_PAUSE}.get(it['kind'], COMMA_PAUSE) * (1.0 if en >= 1 else en + 0.2), SR))
        line = np.concatenate(parts) * 10 ** (p['R']['gain'] * en / 20)
        pk = np.max(np.abs(line)) or 1
        if pk > 0.89: line = line * (0.89 / pk)
        pause = min(MAX_PAUSE, max(0.0, p['R']['pause'])); line = np.concatenate([line, silence(pause, SR)])
        lid = f'line_{p["i"]:02d}'; sf.write(os.path.join(a.out, lid + '.wav'), line, SR)
        words = len(re.findall(r"[\w'’-]+", p['text'])); spoken = (len(line) / SR) - pause
        rep[p['i']] = f"| {p['i']+1} | {p['role']} | {p['items'][-1]['speed']} | {p['R']['pitch']*en*pscale:+.1f} | {p['R']['gain']*en:+.1f} | {pause:.2f} | {words/spoken:.2f} | {p['text'][:70]} |"
    for p in plan:
        build(p, 1.0); lines_json.append(dict(id=f'line_{p["i"]:02d}', text=p['text'], voice=voice, **({'asr': p['asr']} if p.get('asr') else {})))
    lj = os.path.join(a.out, 'lines.json'); json.dump(lines_json, open(lj, 'w'), indent=1)
    # 3. speech-to-text check + word times (with automatic less-pitch retries)
    if not a.no_check:
        for attempt, ps in enumerate((None, 0.5, 0.0)):
            if ps is not None:
                for i in bad: print(f'retry line {i}: pitch moves x{ps}'); build(plan[i], ps)
            r = subprocess.run([py, os.path.join(a.lib, 'core', 'tts', 'asr_check.py'), lj, a.out, '--lang', 'en'], capture_output=True, text=True); print(r.stdout)
            if r.returncode == 2: sys.exit('ASR could not run (model download blocked?). Fix, or pass --no-check and time words yourself.\n' + r.stderr[-400:])
            if r.returncode == 0: break
            bad = [int(m) for m in re.findall(r'DIFF\s+line_(\d+)', r.stdout)]
        else:
            sys.exit('ASR: lines still differ after retries: reword them (write numbers/years as words; avoid names Whisper mishears or give lines.json an "asr" field): ' + str(bad))
    report = ['# Prosody report', '', '| # | role | speed | pitch st | gain dB | pause after | words/s | text |', '|---|---|---|---|---|---|---|---|'] + [rep[i] for i in sorted(rep)]
    # 4. merge: voice.wav + flat words.json
    per = json.load(open(os.path.join(a.out, 'words.json'))) if os.path.exists(os.path.join(a.out, 'words.json')) else {}
    flat = []; off = 0.0; last = 0.0; whole = []
    for p in plan:
        lid = f'line_{p["i"]:02d}'; x, _ = sf.read(os.path.join(a.out, lid + '.wav')); whole.append(x.astype(np.float32))
        for w, s, e in per.get(lid, []):
            s2 = off + s; s2 = max(s2, last + 0.01) if s2 <= last else s2; e2 = max(off + e, s2 + 0.05)
            flat.append(dict(w=w, s=round(s2, 2), e=round(e2, 2))); last = e2
        off += len(x) / SR
    if not per: print('no word timings (--no-check): write words.json yourself')
    sf.write(os.path.join(a.out, 'voice.wav'), np.concatenate(whole), SR)
    json.dump(flat, open(os.path.join(a.out, 'words_flat.json'), 'w'), indent=0)
    if flat: json.dump(flat, open(os.path.join(a.out, 'words.json'), 'w'), indent=0)   # film.json reads this flat form
    tot = off; wc = len(flat) or sum(len(re.findall(r"[\w'’-]+", p['text'])) for p in plan)
    report += ['', f'Total {tot:.1f} s, {wc} words, {wc/tot:.2f} words/s overall (target 2.8-3.7 incl. pauses; a 55-67 s film is about 150-230 words).',
               'Channel voice: ' + voice + '. Change the voice in channel.json; the delivery above follows the script roles.']
    open(os.path.join(a.out, 'prosody_report.md'), 'w').write('\n'.join(report) + '\n'); print('\n'.join(report))

if __name__ == '__main__': main()
