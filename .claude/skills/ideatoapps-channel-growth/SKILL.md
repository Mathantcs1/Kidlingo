---
name: ideatoapps-channel-growth
description: Use when planning, scripting, titling, packaging, reviewing or retrofitting any Idea to Apps (ideatoapps) YouTube video or Short, or when the user shares channel analytics and asks how to make videos perform better. Applies the retention-first script blueprint, curiosity-vs-search title rules, Shorts rules, pre-voice checklist and 48-hour review loop built from the Nov 6 - Dec 4 2026 analytics. Use together with ideatoapps-reference-video and youtube-script-writer.
---
# Idea to Apps: channel growth rules

Built from the 6 Nov - 4 Dec 2026 Studio export plus a transcript-level review. Evidence and caveats: `references/analytics-2026-12-04.md`. Read it once. Targets below are hypotheses to test, not facts.

## What the data said (short)
- Two promoted videos gave 72% of views at 5-6% watched. Judge the channel on organic videos only; do not promote a video that loses most viewers in 30 s.
- Search CTR is strong (about 9.7%), Suggested is weak (about 1%) and is about 70% of impressions. Titles written like documentation ("The 3-Step Setup Explained", "4 Real Demos") fail in Suggested.
- 40-60% of viewers leave in the first 40-90 s when the video opens with an agenda, a poll, a disclaimer, or beginner metaphors before the payoff. Retention recovers when the real demo starts.
- Shorts ran 2:23-2:59, off-niche. Standing rule is 45-60 s.

## Hard rules (apply to every script before any voice credit is spent)
1. **Proof first (0:00-0:12).** Real evidence of what the title promises. Demo videos: the terminal result, failure or finished app. No-demo videos: the strongest real evidence from the table in "Videos without a demo" below. No logo, no "in this video", no channel intro.
2. **Stakes (0:12-0:30).** Two sentences about the problem or gap. Speak to the viewer ("you"). Open one loop and pay it off by name.
3. **Payoff first (0:30-3:30).** Demo videos: setup or live demo comes before theory. No-demo videos: the core answer or story turn comes before background. Define a term in ONE sentence, only when the screen needs it. Analogy cap: 10 s.
4. **Theory after proof (3:30+).** Benchmarks, licences, architecture, caveats come after the viewer saw it work. Benchmarks: at most 20 s of reading, the rest as a visual table.
5. **No spoken agenda or table of contents.** Chapters in the description do that job. No poll, "stay to the end" or housekeeping before the first payoff.
6. **Limits are premise, not confession.** Honest-demo rule stays: never fake output, never hide a failure. If something cannot be run, state it in the cold open as the design of the test ("free tier only, here is what that proves"), never as a mid-video "I could not run this".
7. **Listicles show live action.** About 15 s of real UI per item; licence or cost as an on-screen badge, not a lecture.
8. **Chapter-boundary mini-hook.** End each chapter with the question the next one answers.
9. **Close:** one comment question after a payoff, then the short subscribe/support line as the LAST voiced line before the end screen (`docs/video/VIDEO_END_CTA_RULE.md`). Subscribe line also in description and pinned comment. No countdown pressure.
10. One voiced line = one shot (<= ~10 s, <= 26 words, <= 17 in the first 2 min). Say AI as "ay-eye" in voice text.

## Long-form blueprint (8-12 min)
| Time | Job |
|---|---|
| 0:00-0:12 | Proof (demo clip, or real sourced evidence for no-demo videos) |
| 0:12-0:30 | Stakes + one open loop |
| 0:30-3:30 | Setup / live demo, or the main answer / story turn for no-demo videos |
| 3:30-end | Why it works, limits, benchmarks, caveats (each chapter ends in a hook) |
| last 40 s | Comment question, then subscribe line |
Stories and analysis (no setup): see "Videos without a demo" below; open on the single most surprising sourced fact, still no metaphors before minute 2.

## Videos without a demo (news, explainers, analysis, opinion, comparisons, stories)
Rule: **every claim gets evidence on screen, and the main answer comes before the background.** Never fake a demo to fill the gap. Never use stock footage as "proof". Demo-less is fine; unsupported is not.

Proof options for 0:00-0:12, strongest first (all must be real and in the facts block):
| Video type | Proof clip at 0:00 | Where the payoff goes |
|---|---|---|
| Story / case study (e.g. an API rebuild, a failed launch) | The most surprising real fact as a big on-screen number or quote from a read source page (e.g. "98% of tests passed, 24% worked") | The turn of the story by 2:30, not after the background |
| News / announcement | The primary source itself (changelog, post, doc line highlighted) + date read | What changes for the viewer and what to do, by 1:30 |
| Concept explainer | The one diagram or before/after that answers the title question, animated, in the first 12 s | The one-sentence answer by 0:30; examples after |
| Comparison / tool roundup | A single side-by-side result table (real numbers from real runs or the vendors' own published figures, labelled and dated) | Winner and why by 2:00; per-item detail after |
| Opinion / prediction | The claim stated as a testable sentence + the strongest data point (source on screen) | Evidence for, then evidence against, then verdict |
| Research / paper | The headline result figure from the paper, cropped and credited | Method after the viewer cares |

Substitutes for the live demo (use two or more per video): primary-source screenshots (real, via page grabs), animated diagrams and timelines, charts built from real numbers, side-by-side tables, on-screen quotes with source and date, kinetic-text key numbers, short real screen recordings of the actual doc or repo (no AI footage unless the owner approves a quoted cost).

Pacing for no-demo videos (the screen is the proof, so it must change):
- A new visual every 5-8 s; no talking-head-style static card longer than 8 s.
- Open loop in the first 30 s, payoff by name later, chapter-boundary mini-hooks as usual.
- Replace "show, don't tell" with "source, don't assert": every number appears on screen with its source label.
- Analogy cap stays 10 s; define a term in one sentence only when the screen needs it.
- Add one "what you can do with this" beat (a command, a checklist, a decision rule) so the viewer leaves with an action even without a demo.
- Keep the honesty rule: label "reported" vs "measured by us"; if something is opinion, say so.

Title style for no-demo videos: curiosity title built on the measured or sourced paradox (not a news headline). Use the search-phrase title only if people really search the topic.

### What the analytics say about no-demo videos (use this to decide, re-run on new data)
Organic long-form, 6 Nov - 4 Dec 2026 (Studio CSV; types assigned from titles/content; n is tiny, so these are leanings, not proof):
| Type | n | Impression-weighted CTR | Avg % viewed (simple mean) |
|---|---|---|---|
| Demo / setup-led (Ergo, MCP skills, 7 Skills, Cheated) | 4 | 3.39% | 21.1% |
| Listicle / roundup (SaaS, Build for $0) | 2 | 2.24% | 29.5% |
| Story / case study (Anthropic API) | 1 | 0.84% | 30.8% |
| News explainer (Workspace apps) | 1 | 2.32% | 32.8% |
| Shorts (3 organic) | 3 | n/a | 34.1% |

Reading: no-demo videos RETAIN better than demo/setup videos (about 30-33% vs 21%) but get CLICKED less (0.84-2.32% vs 3.39%). Demo/setup videos get clicks (search intent) and then leak early. So:
1. **No-demo videos: packaging is the first lever, structure second.** Fix title and thumbnail (curiosity title on the sourced paradox) before touching the cut. Google also reported the Anthropic story's Browse viewers watched about 98% while Suggested CTR was 0.53%: a strong story with a weak package.
2. **Do not over-restructure what already holds.** For story/news videos only remove what leaks: analogies over 10 s and any intro before the surprising fact. Keep the narrative order.
3. **Demo/setup videos: structure is the first lever** (payoff first, no agenda), because they already earn clicks.
4. **Listicles hold when each item shows real UI** (Google: retention held on the Excalidraw / Public APIs / Dify items, dropped on narrated licence lists). Keep real UI per item.
5. **Choose the format by the search intent behind the topic:** people searching "how to / setup / install / cost" want a demo or setup video; stories, news and opinion are browse/Suggested content and live or die on the title and thumbnail.
6. **Tag every new video with its type** in the script header (demo-setup / listicle / story / news / concept / opinion / research / Short) so the next analytics review can compare types with more than n=1. Re-run this table after every 5 uploads; change a rule only if two or more videos of that type point the same way.

## Shorts blueprint (45-60 s)
Visual hook at 0:00 (a real result, a sourced number on screen, or an animated diagram if there is no demo), first spoken line within 3 s, one idea, no statistics lecture, subscribe ask (about 3 s) last. On-niche only: Claude Code, MCP, AI coding agents, self-hosting, building apps. No general science/nature Shorts unless Studio's subscribers-by-content shows they bring subscribers.

## Five-job gate (run before approval)
Stop (title + thumbnail + first 2 s), Stay (no leak in first 90 s), Feel (a surprise or loss avoided about every 60 s), Finish (payoff earlier than the most patient viewer waits), Send (one sentence a viewer could tell a friend). REJECT the script if: no proof (real evidence on screen in the first 12 s), first payoff (demo or main answer) later than 3:30, agenda/poll before payoff, or analogy over 10 s.

## Titles and thumbnails
- Pick on purpose: **search title** (the exact phrase people type; for setup/how-to/cost) or **curiosity title** (a measured number, paradox or failure; for story/analysis/Suggested).
- Curiosity shape: concrete result + tension ("98% of Tests Passed, 24% Worked", "My Agent Cheated on the Test"). Never invent numbers; use only numbers from the script facts or real runs.
- Never append "| IdeaToApps"; no documentation-style suffixes ("Explained", "Real Demos").
- Thumbnail: one number or keyword, one colour pop, no real brands/logos or faces. Test two variants (YouTube Test & Compare) when available; ask before spending vidIQ credits.

## Description / pinned comment
Include "Subscribe for more". Chapters (first at 0:00, each >= 10 s), what was tested and date, links/commands, catches with sources, no angle brackets. Do NOT mention how the video was made (no tool or voice credits lines). The synthetic-voice toggle is the owner's decision.

## 48-hour and 7-day review loop
At 48 h and 7 d read: thumbnail CTR by source (Search / Suggested / Browse), average % viewed, retention at 0:00-0:45 and at the first drop, subscribers by content. Change ONE variable (thumbnail, then title, then a Studio trim) and log it in a changelog. If impressions flow but CTR is low: thumbnail first. If CTR is fine but the first 45 s leaks: trim or re-cut the intro.

## Targets to test (hypotheses)
First 30 s retention 65%+; long-form average viewed 35%+; Suggested CTR above 3%, Search 8%+; Shorts under 60 s with 70%+ stayed to watch. Baseline before this skill: long-form 17-31% viewed; first-30 s 28-56% on several videos.

## Retrofit order for existing videos
By impressions: Amazon Ergo (add Setup chapter near 7:10, pin timestamp, title test, optional setup-first re-cut) > 7 Claude Skills > Stop Paying for SaaS > Cheated on the Test > job-agent video (watch 0:35-2:25 for 48 h first). Use Studio trim; confirm a trim does not hurt watch time.

## Standing owner rules (unchanged)
Honest real demos only; owner approval before final renders; never push, deploy or publish without an explicit go-ahead; ask before spending ElevenLabs/vidIQ credits; voice Rudra EitqXD7jgIy0K5Z1zGGp; -14 LUFS; long-form 2560x1440 at 24 fps; no real brands in mockups; numbers on screen only from facts/real runs.
