# Voice-over spec (the voice prompt this skill follows)

Tool: `scripts/generate_short_audio.py` (deps: `reference/short_audio_requirements.txt`, ffmpeg, espeak-ng; ElevenLabs key in `.env`, see `reference/short_audio.env.example`; demo SFX/BGM: `scripts/short_audio_demo_assets.py`).

- **Engines**: `--engine kokoro` (default, local pykokoro ONNX, CoreML on Apple via `KOKORO_PROVIDER=CoreMLExecutionProvider`) or `--engine elevenlabs` (`convert_with_timestamps`, character timings).
- **Voice**: Kokoro punchy authoritative male `am_adam` (or blend `am_adam:0.7,am_michael:0.3`) at 1.10x. ElevenLabs "Brian"/"Adam", stability 0.45, similarity 0.80, speed 1.10. Voice is a per-channel choice (`--voice`); pacing/pauses come from the script and the zero-dead-air rule below.
- **Pacing**: every pause > 0.15 s is cut to 0.15 s (lead/tail 0.05 s); word times are remapped so captions and SFX stay exact. Kokoro word times are shifted to the audible onset.
- **Mastering**: high-pass 80 Hz, +2.5 dB presence at 4 kHz, compressor, two-pass loudnorm to -14 LUFS (+-0.5).
- **Mix**: inline `[SFX: name.wav]` from `./sfx/` at the next word, gain -12 dB; optional `--bgm` looped/trimmed, 26 LU under the voice, sidechain-ducked by the narration; final -14 LUFS, MP3 44.1 kHz 192 kbps.
- **For the film**: add `--stems $WORK/episodes/<slug>/voice` to also write `voice.wav` (processed) + flat `words.json` `[{w,s,e}]`, the files the planner and captions read.

```sh
python $S3/scripts/generate_short_audio.py <script.txt> --engine kokoro --stems $WORK/episodes/<slug>/voice --out $WORK/episodes/<slug>/final/voiceover.mp3 [--bgm bgm.mp3]
```
