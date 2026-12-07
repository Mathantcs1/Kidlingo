import React from 'react';
import { useCurrentFrame } from 'remotion';
import { fonts } from '../../kit';
import TL from './data/timeline.json';
import WORDS from './data/words.json';

const SUB: Record<string, [string, string]> = {
  '01-scammer': ['s', "Ma'am, your bank account is hacked. Read me your card number. Now."],
  '02-granny': ['g', 'Ooh... one moment, dear. Fluffy is sitting on my glasses.'],
  '03-narr': ['n', 'This scammer is about to get stuck on the slowest call of his life.'],
  '04-narr': ['n', "Because grandma isn't a grandma. She's an AI."],
  '05-granny': ['g', 'Now, what do you want me to type, dear? I see a button that says... Save As.'],
  '05b-scammer': ['s', "No, ma'am. No."],
  '06-narr': ['n', "Every minute he spends on her, he isn't calling YOUR real grandma. But scammers talk to each other. So what happened when they worked her out?"],
  '07-narr': ['n', 'Her name is Daisy. A UK phone network, O2, switched her on in November 2024.'],
  '08-narr': ['n', 'The trick? They slipped her number onto the lists scammers use to find easy targets. So the scammers called HER.'],
  '09-narr': ['n', 'She works in three steps. An EAR turns his voice into text. An AI BRAIN, told to play a chatty grandma, writes her answer. Then a VOICE speaks it. Fast enough to keep the chat flowing.'],
  '10-narr': ['n', 'She rambles about knitting, her cat, and lemon meringue pie and hands out FAKE bank details. Some calls lasted 40 minutes.'],
  '11-narr': ['n', 'So what did they do? They recognised her voice and passed her number around their call centres. Grandma went viral. With criminals.'],
  '12-narr': ['n', "But Daisy was just ONE grandma. In Australia, a company called Apate now runs THOUSANDS of fake victims. It says they've wasted 17 YEARS of scammers' time."],
  '13-narr': ['n', "And the same three steps run every AI phone agent you'll talk to next. Free tools like Whisper, Kokoro and Pipecat let you build one yourself."],
  '14-narr': ['n', 'Till then, if a caller rushes you, hang up. And call back on a number you trust.'],
  '15-narr': ['n', "If this made you smile, like it, subscribe for more, and send it to someone who needs the warning. Tell me in the comments what you'd build."],
};
const COL: Record<string, string> = { n: '#FFFFFF', g: '#FFD27A', s: '#FF8A8A' };
type Cue = { a: number; b: number; rows: string[]; who: string };
const FPS = 24;
const cues: Cue[] = [];
(TL as any).lines.forEach((l: any) => {
  const [who, text] = SUB[l.id]; const words = text.split(/\s+/), asr: number[][] = (WORDS as any)[l.id] || [];
  const M = asr.length || 1, N = words.length;
  const tAt = (i: number) => { const j = Math.min(M - 1, Math.round((i / N) * M)); return Math.max(0, asr[j] ? asr[j][1] : 0); };
  const tEnd = (i: number) => { const j = Math.min(M - 1, Math.max(0, Math.round(((i + 1) / N) * M) - 1)); return asr[j] ? asr[j][2] : l.dur; };
  const nG = Math.ceil(N / 12), per = Math.ceil(N / nG);
  for (let g = 0; g < nG; g++) {
    const i0 = g * per, i1 = Math.min(N, (g + 1) * per), w = words.slice(i0, i1), h = Math.ceil(w.length / 2);
    const a = l.t0 + (g === 0 ? 0 : tAt(i0)), b = l.t0 + (g === nG - 1 ? l.dur : tEnd(i1 - 1));
    cues.push({ a, b: Math.max(b, a + .9), rows: [w.slice(0, h).join(' '), w.slice(h).join(' ')].filter(Boolean), who });
  }
});
cues.sort((x, y) => x.a - y.a); cues.forEach((c, i) => { const n = cues[i + 1]; if (n && c.b > n.a - .02) c.b = n.a - .02; });

export const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = cues.find(q => t >= q.a && t < q.b + .1); if (!c) return null;
  const dot = c.who === 's' ? '#E2543C' : c.who === 'g' ? '#F0B23C' : 'transparent';
  return (
    <div style={{ position: 'absolute', left: 50, top: 1368, width: 960, display: 'flex', justifyContent: 'center' }}>
      <div style={{ padding: '14px 30px', borderRadius: 18, background: '#F4EBD8', boxShadow: '0 8px 22px rgba(3,10,30,.4)', maxWidth: 940, display: 'flex', gap: 14, alignItems: 'center' }}>
        {c.who !== 'n' && <span style={{ width: 16, height: 16, borderRadius: 8, background: dot, flex: 'none' }} />}
        <div>
          {c.rows.map((r, i) => { let size = 44; const est = r.length * 24; if (est > 840) size = Math.max(30, Math.floor(44 * 840 / est)); return <div key={i} style={{ fontFamily: fonts.inter, fontWeight: 600, fontSize: size, lineHeight: '56px', color: '#2B2622', letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{r}</div>; })}
        </div>
      </div>
    </div>
  );
};
