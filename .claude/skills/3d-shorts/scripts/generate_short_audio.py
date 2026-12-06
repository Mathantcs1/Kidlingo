#!/usr/bin/env python3
"""Script file -> high-retention Shorts voice-over mix (output_mix.mp3).

Engines : --engine kokoro (local, pykokoro) | --engine elevenlabs (API)
Styles  : --style deadpan (default: brisk, matter-of-fact explainer, SFX-driven, no BGM)
          --style drive   (punchy authoritative narrator, optional BGM)
Pipeline: parse [SFX: x.wav] tags and | micro-beats -> TTS (+ timing) -> trim pauses ->
          voice chain (HPF, presence, compressor, -14 LUFS) -> SFX on the exact word ->
          optional --ambience bed / --bgm (ducked) -> final -14 LUFS -> 44.1 kHz / 192 kbps mp3.
Extras  : --style-guide prints the script-writing template; --generate-script "topic" writes a script.
"""
import argparse, base64, io, json, os, re, subprocess, sys, tempfile
from pathlib import Path

import numpy as np
from pydub import AudioSegment

SR = 44100
MAX_PAUSE = 0.15          # seconds of silence kept at most (overridden by the style preset)
BEAT = 0.10               # length of a `|` micro-beat
PRESETS = {
    'deadpan': dict(kokoro_voice='am_michael:0.65,am_adam:0.35', eleven_voice='Brian', speed=1.14, pause=0.10,
                    stability=0.55, similarity=0.80, style=0.25, hpf=85, eq='equalizer=f=3500:t=q:w=1.0:g=3',
                    comp='acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=3', sfx_db=-11.0,
                    words=(8, 14)),
    'drive': dict(kokoro_voice='am_adam', eleven_voice='Brian', speed=1.10, pause=0.15,
                  stability=0.45, similarity=0.80, style=0.0, hpf=80, eq='equalizer=f=4000:t=q:w=0.9:g=2.5',
                  comp='acompressor=threshold=-20dB:ratio=3.5:attack=5:release=90:makeup=3', sfx_db=-12.0,
                  words=(6, 18)),
}
STYLE_GUIDE = """STYLE GUIDE: deadpan-escalating storytelling (Zack D. Films style) - paste into an LLM, or use --generate-script
- Present tense. Short punchy sentences, 8-14 words each. One idea per sentence.
- Open on a calm, believable premise in plain words. Escalate one step at a time: each sentence makes it
  slightly more absurd, the narrator never reacts. Matter-of-fact, no exclamation marks, no hype words.
- Concrete nouns and numbers beat adjectives. Cause -> consequence. The punchline is the last 3-5 words.
- Put '|' before a punchline or turn word for a 0.1 s micro-beat (max 1 per 2 sentences).
- Literal foley only, on the trigger word: [SFX: tire_screech_crash.wav] [SFX: hammer_nail.wav]
  [SFX: whoosh_cut.wav] [SFX: heavy_impact.wav]. About 1 per 6-8 s. The tag goes right BEFORE the word.
- 55-65 s total (about 150-170 words). No intro, no outro, no call to action. End on the final consequence.
- True stories only for facts; keep names, numbers and dates accurate."""
SILENCE_DB = -52.0        # frame RMS below this (re peak-normalised voice) = silence
TAG_RE = re.compile(r"\[\s*SFX\s*:\s*([^\]]+?)\s*\]|(\|)", re.I)
ELEVEN_VOICES = {'brian': 'nPczCjzI2devNBz1zQrb', 'adam': 'pNInz6obpgDQGcFmaJgB', 'liam': 'TX3LPaxmHKxFdv7VOQHJ'}


def log(*a):
    print(*a, file=sys.stderr)


# ---------------------------------------------------------------- script parsing
def parse_script(path):
    """-> (clean_text, sfx[(char_idx, name)], beats[char_idx]). A tag/beat time = start of the next char."""
    raw = Path(path).read_text(encoding='utf-8')
    raw = '\n'.join(l for l in raw.splitlines() if not l.lstrip().startswith('#'))
    clean, tags, beats, pos = '', [], [], 0

    def add(txt):
        nonlocal clean
        txt = re.sub(r'\s+', ' ', txt)
        if clean.endswith(' ') or not clean:
            txt = txt.lstrip()
        clean += txt

    for m in TAG_RE.finditer(raw):
        add(raw[pos:m.start()])
        if m.group(2):
            beats.append(len(clean))
        else:
            tags.append((len(clean), m.group(1).strip()))
        pos = m.end()
    add(raw[pos:])
    stripped = clean.rstrip()
    if len(stripped) != len(clean):
        clean = stripped
    if not clean:
        sys.exit('script has no spoken text')
    return clean, tags, beats


def lint(text, lo, hi):
    """Warn about sentences outside the style's word range (never blocks)."""
    for sent in re.split(r'(?<=[.!?])\s+', text):
        n = len(sent.split())
        if n and not lo <= n <= hi:
            log(f'  ! {n} words (style wants {lo}-{hi}): {sent[:70]}')


def llm_script(topic, guide, words):
    """--generate-script: Anthropic API if ANTHROPIC_API_KEY is set, else print the filled prompt to paste."""
    prompt = f'{guide}\n\nWrite one {words}-word narration script about: {topic}\nOutput only the script text.'
    key = os.environ.get('ANTHROPIC_API_KEY')
    if key:
        try:
            import anthropic
            r = anthropic.Anthropic(api_key=key).messages.create(
                model=os.environ.get('SCRIPT_MODEL', 'claude-sonnet-5-5'), max_tokens=1500,
                messages=[{'role': 'user', 'content': prompt}])
            return r.content[0].text.strip()
        except Exception as e:                                   # noqa: BLE001
            log(f'  ! script API failed ({e}); printing the prompt instead')
    log('No ANTHROPIC_API_KEY (or `pip install anthropic`): paste this prompt into any LLM, save the result as script.txt:\n')
    print(prompt)
    return None


# ---------------------------------------------------------------- engines
def parse_blend(spec):
    """'am_adam' or 'am_adam:0.7,am_michael:0.3' (fractions or percents) -> str | VoiceBlend."""
    if ',' not in spec and ':' not in spec and '=' not in spec:
        return spec
    from pykokoro import VoiceBlend
    parts = []
    for p in spec.split(','):
        n, w = re.split(r'[:=]', p.strip(), maxsplit=1)
        parts.append((n.strip(), float(w)))
    tot = sum(w for _, w in parts)
    return VoiceBlend(voices=[(n, w / tot) for n, w in parts])


def tts_kokoro(text, voice, speed):
    """-> (audio float32 mono, sr, anchors[(char_idx, seconds)]) using Kokoro's own word timings."""
    from pykokoro import GenerationConfig, KokoroSynthesizer, SynthesisConfig
    kw = {}
    if os.environ.get('KOKORO_PROVIDER'):
        kw['provider'] = os.environ['KOKORO_PROVIDER']          # e.g. CoreMLExecutionProvider
    v = parse_blend(voice)
    cfg = SynthesisConfig(voice=v, generation=GenerationConfig(lang='en-us', speed=speed),
                          long_text_split='sentence', **kw)
    with KokoroSynthesizer(cfg) as s:
        r = s.synthesize_text(text, language='en-us', voice=v)
    anchors = []
    for w in r.word_timings:
        anchors += [(w.char_start, w.start_sample / r.sample_rate), (w.char_end, w.end_sample / r.sample_rate)]
    if not anchors:
        log('! Kokoro returned no word timings; SFX will be placed proportionally.')
    return r.audio.astype(np.float32), r.sample_rate, anchors


def tts_elevenlabs(text, voice, speed, model, stability, similarity, style=0.0):
    from dotenv import load_dotenv
    from elevenlabs.client import ElevenLabs
    from elevenlabs import VoiceSettings
    load_dotenv()
    key = os.environ.get('ELEVENLABS_API_KEY')
    if not key:
        sys.exit('ELEVENLABS_API_KEY missing (copy .env.example to .env)')
    client = ElevenLabs(api_key=key)
    vid = ELEVEN_VOICES.get(voice.lower(), voice)
    if vid == voice and not re.fullmatch(r'[A-Za-z0-9]{20}', voice):          # a name, look it up
        found = client.voices.search(search=voice).voices
        if not found:
            sys.exit(f'ElevenLabs voice not found: {voice}')
        vid = found[0].voice_id
    res = client.text_to_speech.convert_with_timestamps(
        voice_id=vid, text=text, model_id=model, output_format='mp3_44100_128',
        voice_settings=VoiceSettings(stability=stability, similarity_boost=similarity, style=style, speed=speed))
    g = (lambda o, k: o[k] if isinstance(o, dict) else getattr(o, k))
    audio_b64 = g(res, 'audio_base_64') if not isinstance(res, dict) else res.get('audio_base_64') or res['audio_base64']
    seg = AudioSegment.from_file(io.BytesIO(base64.b64decode(audio_b64)), format='mp3').set_channels(1)
    al = g(res, 'alignment')
    starts, ends = g(al, 'character_start_times_seconds'), g(al, 'character_end_times_seconds')
    anchors = []
    for i, (s, e) in enumerate(zip(starts, ends)):
        anchors += [(i, s), (i + 1, e)]
    a = np.array(seg.get_array_of_samples(), dtype=np.float32) / float(1 << (8 * seg.sample_width - 1))
    return a, seg.frame_rate, anchors


# ---------------------------------------------------------------- dead-air removal
def compress_silence(audio, sr, anchors, max_pause=MAX_PAUSE):
    """Cut every silent run to <= max_pause; leading/trailing silence to 0.05 s. Returns audio, remap(t)."""
    peak = float(np.max(np.abs(audio))) or 1.0
    x = audio / peak
    hop = int(sr * 0.01)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    quiet = 20 * np.log10(rms) < SILENCE_DB
    cuts, i = [], 0                                       # (cut_start_s, cut_end_s) in original time
    while i < n:
        if not quiet[i]:
            i += 1
            continue
        j = i
        while j < n and quiet[j]:
            j += 1
        keep = 0.05 if (i == 0 or j == n) else max_pause
        a, b = i * hop / sr, j * hop / sr
        if i == 0:
            if b - a > keep:
                cuts.append((a, b - keep))
        elif j == n:
            if b - a > keep:
                cuts.append((a + keep, b))
        elif b - a > keep:                               # keep 0.12 s tail + 0.03 s pre-roll before the next word
            cuts.append((a + keep - 0.03, b - 0.03))
        i = j
    mask = np.ones(len(audio), bool)
    for a, b in cuts:
        mask[int(a * sr):int(b * sr)] = False
    out = audio[mask]

    def remap(t):
        return t - sum(max(0.0, min(t, b) - a) for a, b in cuts)
    log(f'  dead air: removed {sum(b - a for a, b in cuts):.2f}s in {len(cuts)} cuts '
        f'({len(audio) / sr:.2f}s -> {len(out) / sr:.2f}s)')
    return out, remap


def align_to_onset(audio, sr, anchors):
    """Kokoro word times can lead the audible speech; shift them so word 1 starts where speech really starts."""
    if not anchors:
        return anchors
    x = audio / (float(np.max(np.abs(audio))) or 1.0)
    hop = sr // 100
    n = len(x) // hop
    db = 20 * np.log10(np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-9)
    hit = np.nonzero(db > -40)[0]
    if not len(hit):
        return anchors
    delta = hit[0] * hop / sr - min(t for _, t in anchors)
    if 0.02 < abs(delta) < 0.6:
        log(f'  timing: shifting word times {delta:+.2f}s to the audible onset')
        return [(c, t + delta) for c, t in anchors]
    return anchors


def char_time(anchors, idx, total_chars, dur):
    """Seconds (original timeline) at which char `idx` of the clean text starts."""
    if not anchors:
        return dur * idx / max(1, total_chars)
    xs, ys = zip(*sorted(anchors))
    ys = np.maximum.accumulate(np.array(ys))
    return float(np.interp(idx, xs, ys))


# ---------------------------------------------------------------- ffmpeg helpers
def ff(args):
    p = subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error'] + args, capture_output=True, text=True)
    if p.returncode:
        sys.exit('ffmpeg failed:\n' + p.stderr[-1500:])


def loudnorm_two_pass(src, dst, pre='', I=-14.0, tp=-1.0, lra=11.0, extra_in=None):
    """Two-pass EBU R128 normalisation of `src` (optionally after filter chain `pre`) -> wav `dst`."""
    pre = (pre + ',') if pre else ''
    base = f'loudnorm=I={I}:TP={tp}:LRA={lra}'
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(src), '-af', pre + base + ':print_format=json',
                        '-f', 'null', '-'], capture_output=True, text=True)
    m = json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}', p.stderr, re.S)[-1])
    meas = (f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
            f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    ff(['-i', str(src), '-af', pre + base + meas, '-ar', str(SR), '-ac', '1', str(dst)])


def measure_lufs(path):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', p.stderr)[-1])


def voice_chain(P):
    return f"highpass=f={P['hpf']},{P['eq']},{P['comp']}"


def insert_beats(audio, sr, times):
    """Insert BEAT seconds of silence at each (remapped) time; returns audio and t -> shifted t."""
    times = sorted(times)
    pieces, last = [], 0
    for t in times:
        i = int(t * sr)
        pieces += [audio[last:i], np.zeros(int(BEAT * sr), np.float32)]
        last = i
    pieces.append(audio[last:])
    return np.concatenate(pieces), (lambda t: t + BEAT * sum(1 for b in times if t >= b - 1e-6))


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('script', nargs='?', default='script.txt')
    ap.add_argument('--engine', choices=['kokoro', 'elevenlabs'], default='kokoro')
    ap.add_argument('--voice', help="kokoro: am_adam | am_adam:0.7,am_michael:0.3 (default am_adam); "
                                    "elevenlabs: Brian | Adam | <voice_id> (default Brian)")
    ap.add_argument('--style', choices=list(PRESETS), default='deadpan', help='delivery preset (default deadpan)')
    ap.add_argument('--speed', type=float)
    ap.add_argument('--bgm', help='background music file (looped/trimmed to the voice)')
    ap.add_argument('--sfx-dir', default='./sfx')
    ap.add_argument('--out', default='output_mix.mp3')
    ap.add_argument('--bgm-db', type=float, default=-26.0, help='BGM level relative to the voice (LUFS), default -26')
    ap.add_argument('--ambience', help='optional low room-tone/wind bed (looped), no ducking')
    ap.add_argument('--ambience-db', type=float, default=-34.0, help='ambience level relative to the voice, default -34')
    ap.add_argument('--style-guide', action='store_true', help='print the script-writing style guide and exit')
    ap.add_argument('--generate-script', metavar='TOPIC', help='write script.txt for TOPIC (needs ANTHROPIC_API_KEY, else prints the prompt)')
    ap.add_argument('--sfx-db', type=float, help='gain applied to each SFX file (deadpan -11, drive -12)')
    ap.add_argument('--eleven-model', default='eleven_multilingual_v2')
    ap.add_argument('--stability', type=float)
    ap.add_argument('--similarity', type=float)
    ap.add_argument('--eleven-style', type=float)
    ap.add_argument('--stems', help='dir: also write voice.wav (processed, -14 LUFS) + words.json [{w,s,e}] for the 3D film')
    ap.add_argument('--keep-temp', action='store_true')
    a = ap.parse_args()

    P = PRESETS[a.style]
    if a.style_guide:
        print(STYLE_GUIDE)
        return
    if a.generate_script:
        txt = llm_script(a.generate_script, STYLE_GUIDE, '150-170')
        if txt:
            Path(a.script).write_text(txt + '\n', encoding='utf-8')
            log(f'wrote {a.script}; review it, then run again without --generate-script')
        return
    speed = a.speed or P['speed']
    sfx_db = P['sfx_db'] if a.sfx_db is None else a.sfx_db
    text, tags, beats = parse_script(a.script)
    log(f"script: {len(text.split())} words, {len(tags)} SFX tags, {len(beats)} beats | engine {a.engine} | style {a.style} @ {speed}x")
    lint(text, *P['words'])
    if a.engine == 'kokoro':
        audio, sr, anchors = tts_kokoro(text, a.voice or P['kokoro_voice'], speed)
    else:
        audio, sr, anchors = tts_elevenlabs(text, a.voice or P['eleven_voice'], speed, a.eleven_model,
                                            P['stability'] if a.stability is None else a.stability,
                                            P['similarity'] if a.similarity is None else a.similarity,
                                            P['style'] if a.eleven_style is None else a.eleven_style)
    anchors = align_to_onset(audio, sr, anchors) if a.engine == 'kokoro' else anchors
    dur0 = len(audio) / sr
    sfx_t0 = [(char_time(anchors, i, len(text), dur0), name) for i, name in tags]
    beat_t0 = [char_time(anchors, i, len(text), dur0) for i in beats]
    audio, remap1 = compress_silence(audio, sr, anchors, P['pause'])
    audio, shift = insert_beats(audio, sr, [remap1(t) for t in beat_t0])
    remap = lambda t: shift(remap1(t))                                   # noqa: E731
    sfx_times = [(remap(t), name) for t, name in sfx_t0]

    tmp = Path(tempfile.mkdtemp(prefix='shortaudio_'))
    raw = tmp / 'voice_raw.wav'
    AudioSegment(np.clip(audio * 32767, -32768, 32767).astype(np.int16).tobytes(), frame_rate=sr, sample_width=2, channels=1).export(raw, format='wav')
    voice = tmp / 'voice.wav'
    loudnorm_two_pass(raw, voice, pre=voice_chain(P))                    # HPF + clarity + comp + -14 LUFS
    vseg = AudioSegment.from_wav(voice)
    total_ms = len(vseg) + 400                                           # tail so the last SFX can ring out
    log(f'  voice: {len(vseg) / 1000:.2f}s @ {measure_lufs(voice):.1f} LUFS')
    if a.stems:
        import shutil
        Path(a.stems).mkdir(parents=True, exist_ok=True)
        words = []
        for m in re.finditer(r"\S+", text):
            s0 = remap(char_time(anchors, m.start(), len(text), dur0))
            e0 = remap(char_time(anchors, m.end(), len(text), dur0))
            words.append(dict(w=m.group(0), s=round(s0, 3), e=round(max(e0, s0 + 0.04), 3)))
        shutil.copy(voice, Path(a.stems) / 'voice.wav')
        (Path(a.stems) / 'words.json').write_text(json.dumps(words, indent=1))
        log(f'  stems: {a.stems}/voice.wav + words.json ({len(words)} words)')

    sfx_track = AudioSegment.silent(duration=total_ms, frame_rate=SR).set_channels(1)
    sdir = Path(a.sfx_dir)
    for t, name in sfx_times:
        f = sdir / name
        if not f.exists():
            cand = list(sdir.glob(Path(name).stem + '.*'))
            f = cand[0] if cand else None
        if not f:
            log(f'  ! missing SFX {name} in {sdir} (skipped)')
            continue
        s = AudioSegment.from_file(f).set_frame_rate(SR).set_channels(1) + sfx_db
        sfx_track = sfx_track.overlay(s, position=int(t * 1000))
        log(f'  sfx {name} at {t:.2f}s')
    sfx_wav = tmp / 'sfx.wav'
    sfx_track.export(sfx_wav, format='wav')

    pad = tmp / 'voice_pad.wav'
    (vseg + AudioSegment.silent(duration=400, frame_rate=SR)).export(pad, format='wav')
    dur = total_ms / 1000
    inputs, graph = ['-i', str(pad)], []
    mix_in = ['[v1]']
    graph.append('[0:a]asplit=2[v1][v2]' if a.bgm else '[0:a]anull[v1]')
    vl = measure_lufs(voice)
    nxt = 1
    if a.bgm:
        gain = (vl + a.bgm_db) - measure_lufs(a.bgm)
        inputs += ['-stream_loop', '-1', '-i', a.bgm]
        graph += [f'[{nxt}:a]aresample={SR},aformat=channel_layouts=mono,atrim=0:{dur:.3f},volume={gain:.2f}dB,'
                  f'afade=t=out:st={dur - 1.2:.2f}:d=1.2[b]',
                  '[b][v2]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350:makeup=1[bd]']
        mix_in.append('[bd]')
        nxt += 1
        log(f'  bgm gain {gain:+.1f} dB (target {a.bgm_db} LU vs voice), ducked by sidechain')
    if a.ambience:
        gain = (vl + a.ambience_db) - measure_lufs(a.ambience)
        inputs += ['-stream_loop', '-1', '-i', a.ambience]
        graph.append(f'[{nxt}:a]aresample={SR},aformat=channel_layouts=mono,atrim=0:{dur:.3f},volume={gain:.2f}dB,'
                     f'afade=t=in:d=0.5,afade=t=out:st={dur - 1.0:.2f}:d=1.0[amb]')
        mix_in.append('[amb]')
        nxt += 1
        log(f'  ambience gain {gain:+.1f} dB ({a.ambience_db} LU vs voice)')
    inputs += ['-i', str(sfx_wav)]
    mix_in.append(f'[{nxt}:a]')
    graph.append(''.join(mix_in) + f'amix=inputs={len(mix_in)}:duration=first:normalize=0:dropout_transition=0[m]')
    premix = tmp / 'premix.wav'
    ff(inputs + ['-filter_complex', ';'.join(graph), '-map', '[m]', '-ar', str(SR), '-ac', '1', str(premix)])

    final = tmp / 'final.wav'
    loudnorm_two_pass(premix, final)
    ff(['-i', str(final), '-ar', str(SR), '-b:a', '192k', '-codec:a', 'libmp3lame', a.out])
    log(f'done: {a.out}  {dur:.2f}s  {measure_lufs(a.out):.1f} LUFS (target -14)')
    if a.keep_temp:
        log('temp files:', tmp)


if __name__ == '__main__':
    main()
