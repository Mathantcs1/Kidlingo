# Asset plan and providers (provider-agnostic)

## Asset spec (write this first, one row per asset)
| name | kind | size | transparent | notes |
|---|---|---|---|---|
| plate_room | plate (scene, no people) | 1152x2048 (9:16) | no | leave empty floor for characters |
| plate_callcentre | plate | 1152x2048 | no | |
| granny_phone | sprite (full body, one pose) | 9:16 canvas, cropped after | yes | identity pose, front view |
| granny_pat, granny_peer, granny_circuit | sprite variants | same | yes | pass granny_phone as reference |
| caller_type, caller_face | sprite (faceless: plain dark round head, headset) | same | yes | no skin colour/accent/flag: a type of crime, not a person |
| cat_glasses | sprite | same | yes | |
| props sheet (5 items in a grid) | sheet -> split by `clean_assets.py` | same | yes | no text/numbers in the art; add text in code |
| clock, crt | prop | same | yes | draw hands in code if they must move |
Rules: no text, no logos, no real brands in any image; all words and numbers are added in code. Name recurring characters the same way in every prompt.

## Style lock
- Pass a style reference image on every call (the B2 board from `kaomei/stickman-video-director`: `skills/directing-stickman-videos/assets/b2/approved-style-board.jpg`, public MIT; or the owner's own board). Pass the first approved character image as reference for later poses.
- Prompt skeleton (plate): "Hand-drawn illustration of <scene>, straight-on view, no people: <objects>. Same drawing style as the reference image: uniform fine dark ink contours, flat muted colours, simple graphic depth, matte paper texture. <palette>. Empty <area> for characters. No text, no logos."
- Prompt skeleton (sprite): "<character> full body, front view, <pose/expression>. Same drawing style as the reference: uniform fine dark ink contours, flat muted colours, matte texture. Single character only, no background, no text."
- Ask for several images in ONE call (sets run in parallel). Transparent background applies to the whole call, so batch plates and sprites in separate calls.

## Providers (choose with the owner; ask before spending)
- vidIQ MCP: `vidiq_upload_image` (free; public HTTPS URL of the reference -> imageId), `vidiq_image_generate` (`model: gpt_image_2_6` 12 credits, supports `background: transparent`; nano_banana_2_1 18; nano_banana_pro 28; `referenceImages` takes imageIds or hosted imageUrls), `vidiq_job_poll` (free). Check `vidiq_balance` first. Poll returns images inline (heavy on context); poll once when done.
- Other image tools (Higgsfield, Kling, Gemini/OpenAI APIs, the owner's own app): follow `directing-stickman-videos` references/autopilot.md "Selected-provider execution": inspect the host's real tools, build the smallest project-local adapter, disclose cost, no pasted secrets, no automatic paid retries.
- Code-drawn: no credits; use `template/fallback-code-art` and add light, depth, secondary motion.
- After download: `template/scripts/clean_assets.py` removes the soft halo some transparent outputs carry, crops to the subject and splits sprite sheets (needs numpy, scipy, Pillow).
