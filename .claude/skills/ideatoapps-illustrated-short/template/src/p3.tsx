import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import topo from 'world-atlas/land-50m.json';
import auDots from './data/audots.json';
import { at, mix, ease, approach, settle, live, fonts, Words, softShadow } from '../../kit';
import { Granny } from './art/Granny';
import { Cat, PhoneBase, IconBook, IconHeadset, IconBell } from './art/Props';
import { Panel, RoomBack, SideTable, NAVY, INK, BLUE, AMB, GRN, ACC, YEL } from './ui';

const land: any = feature(topo as any, (topo as any).objects.land);
const SEA = '#0C2551', SAND = '#9A8764', COAST = '#D9C79B', DATA = '#FFA63D', CORE = '#FFC36B', TEAL = '#2FA3B0';
const CITIES: [number, number][] = [[-0.12, 51.5], [-1.9, 52.5], [-2.24, 53.48], [-1.55, 53.8], [-4.25, 55.86], [-3.19, 55.95], [-1.6, 54.98], [-2.6, 51.45], [-3.18, 51.48], [-2.98, 53.4], [-1.15, 52.95], [-1.47, 53.38], [0.12, 52.2], [-4.14, 50.37]];
const SEQ = [0, 2, 4, 6, 3, 1, 8, 7, 0, 9, 5, 12, 0];
const sec = (f: number) => f / 24;
const Tx = (size: number, o: React.CSSProperties = {}): React.CSSProperties => ({ textAlign: 'left', fontFamily: fonts.inter, fontWeight: 560, fontSize: size, color: INK, letterSpacing: '-0.015em', lineHeight: 1.12, ...o });
const stars = Array.from({ length: 80 }).map((_, i) => { const r = (n: number) => { const x = Math.sin(n * 91.7 + i) * 43758.5; return x - Math.floor(x); }; return [r(1) * 1080, 280 + r(2) * 1400, r(3)]; });

// the whole map story: Britain -> pull out -> turn -> dive to Australia -> pillars (67.50-94.90)
export const SceneMap: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f);
  // camera keys in seconds: lon, lat, scale (log), cy
  const K = [[0, -2.6, 54.2, 5200, 760], [8.7, -1.2, 54.2, 6400, 760], [11.3, -40, 30, 420, 700], [11.5, -40, 30, 420, 700], [14.1, 147, -28, 1900, 780], [27.4, 141, -28, 1500, 780]];
  let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], p0 = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))), p = ease.inOut(p0) as number;
  const lon = mix(p, a[1], b[1]), lat = mix(p, a[2], b[2]), k = Math.exp(mix(p, Math.log(a[3]), Math.log(b[3]))), cy = mix(p, a[4], b[4]);
  const proj = geoOrthographic().rotate([-lon, -lat]).scale(k).translate([540, cy]).clipAngle(90);
  const path = geoPath(proj);
  const dLand = path(land) || '', dSphere = path({ type: 'Sphere' } as any) || '';
  const pt = (c: [number, number]) => proj(c);
  const globe = k < 900, pill = at(f, 18.6 * 24, 40), mapDim = mix(pill, 0, .72);
  const hop = Math.max(0, Math.min(SEQ.length - 1, ((s - 1.5) / 6) * (SEQ.length - 1)));
  const hi = Math.floor(hop), hp = hop - hi;
  const dotsOn = at(f, 12.2 * 24, 70);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <clipPath id="disc"><path d={dSphere} /></clipPath>
          <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFDDA0" stopOpacity=".34" /><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#030A1E" stopOpacity=".55" /></linearGradient>
        </defs>
        {globe && stars.map((st, j) => <rect key={j} x={st[0]} y={st[1]} width="2.4" height="2.4" fill="#EAF0FA" opacity={(0.2 + .5 * st[2]) * Math.min(1, (900 - k) / 500)} />)}
        <g opacity={1 - mapDim * .6}>
          <path d={dSphere} fill={SEA} />
          <path d={dLand} fill="none" stroke="#1F5A7A" strokeWidth={k > 1500 ? 30 : 16} strokeLinejoin="round" opacity=".55" /><path d={dLand} fill="none" stroke="#2C7C94" strokeWidth={k > 1500 ? 14 : 7} strokeLinejoin="round" opacity=".5" />
          <path d={dLand} fill={SAND} stroke={COAST} strokeWidth={k > 1500 ? 2.4 : 1.4} strokeLinejoin="round" />
          <g clipPath="url(#disc)"><path d={dLand} fill="url(#sun)" /></g>
          {k < 1400 && <path d={dSphere} fill="none" stroke="rgba(120,170,255,.55)" strokeWidth="6" opacity={Math.min(1, (1400 - k) / 700)} />}
          {/* data layer: city lights, the number's route */}
          {s < 12 && CITIES.map((c, j) => { const q = pt(c); if (!q) return null; const fl = .5 + .5 * Math.sin(s * (3 + j % 3) + j * 2); return <g key={j}><circle cx={q[0]} cy={q[1]} r={20} fill={DATA} opacity={.12 + .1 * fl} /><circle cx={q[0]} cy={q[1]} r={7 + fl * 3} fill={DATA} /></g>; })}
          {s >= 1.5 && s < 12 && SEQ.slice(0, hi).map((c, j) => { const A = pt(CITIES[c]), B = pt(CITIES[SEQ[j + 1]]); if (!A || !B) return null; return <path key={j} d={`M${A[0]} ${A[1]} Q${(A[0] + B[0]) / 2 + 30} ${(A[1] + B[1]) / 2 - 40} ${B[0]} ${B[1]}`} fill="none" stroke={CORE} strokeWidth="3" opacity=".6" />; })}
          {s >= 1.5 && s < 9 && (() => { const A = pt(CITIES[SEQ[hi]]), B = pt(CITIES[SEQ[Math.min(hi + 1, SEQ.length - 1)]]); if (!A || !B) return null; const q = ease.inOut(hp) as number, x = mix(q, A[0], B[0]), y = mix(q, A[1], B[1]) - Math.sin(q * Math.PI) * 40; return <g><circle cx={x} cy={y} r={34} fill="#fff" opacity=".18" /><circle cx={x} cy={y} r={15} fill="#fff" /><circle cx={x} cy={y} r={26} fill="none" stroke={CORE} strokeWidth="4" /></g>; })()}
          {dotsOn > 0 && s < 18.6 + 2 && (auDots as number[][]).map((d, j) => { const on = Math.max(0, Math.min(1, (dotsOn * 1.4 - d[2] * .4) * 3)); if (on <= 0) return null; const q = pt([d[0], d[1]]); if (!q) return null; const r = 4 + 3 * Math.min(1, Math.max(0, (k - 400) / 1200)), col = j % 5 === 0 ? TEAL : d[3] ? CORE : DATA; return d[3] === 1 ? <rect key={j} x={q[0] - r} y={q[1] - r} width={r * 2} height={r * 2} fill={col} opacity={on} /> : d[3] === 2 ? <path key={j} d={`M${q[0]} ${q[1] - r * 1.3} L${q[0] + r} ${q[1] + r} L${q[0] - r} ${q[1] + r} Z`} fill={col} opacity={on} /> : <circle key={j} cx={q[0]} cy={q[1]} r={r} fill={col} opacity={on} />; })}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 880, height: 700, background: 'linear-gradient(to bottom, rgba(11,31,68,0), rgba(11,31,68,.82) 28%, rgba(11,31,68,.82))' }} />
      <div style={{ position: 'absolute', left: 60, top: 262, ...Tx(24, { color: '#9FB3D9', fontWeight: 500 }) }}>Natural Earth land · routes and dots schematic</div>
      {s < 8.5 && <div style={{ position: 'absolute', left: 700, top: 470, ...Tx(54, { fontWeight: 600, color: '#BCDBE6' }) }}>Britain</div>}
      {s >= 11.3 && s < 18.4 && <div style={{ position: 'absolute', left: 0, right: 0, top: 346, textAlign: 'center', ...Tx(60, { fontWeight: 600, color: '#BCDBE6', textShadow: '0 2px 10px rgba(11,31,68,.9)' }) }}>Australia</div>}
      {/* 3.1 label */}
      {s < 8.7 && <div style={{ position: 'absolute', left: 60, top: 1130, width: 940 }}><div style={Tx(46)}><Words text="scammers recognised her and shared her number" start={30} arrive="rise" by="word" gap={3} style={{ color: INK }} /></div><div style={{ ...Tx(26, { color: '#9FB3D9', fontWeight: 500, marginTop: 14, opacity: at(f, 90, 14) }) }}>O2 via ISPreview · TechRadar</div></div>}
      {/* 3.2 numbers */}
      {s >= 12.3 && s < 18.4 && <div style={{ position: 'absolute', left: 60, top: 970, width: 960 }}>
        <div style={Tx(40)}><Words text={'Apate · Australia · thousands of AI "victims"'} start={Math.round(12.3 * 24)} arrive="rise" by="word" gap={3} style={{ color: INK }} /></div>
        {s >= 14.7 && <div style={{ marginTop: 26, display: 'flex', alignItems: 'baseline', gap: 20 }}><span style={Tx(118, { fontWeight: 600, color: CORE, fontVariantNumeric: 'tabular-nums' })}>{(2.5 * (ease.inOut(at(f, 14.7 * 24, 26)) as number)).toFixed(1)}</span><span style={Tx(50, { fontWeight: 560 })}>million conversations</span></div>}
        {s >= 16.1 && <div style={{ marginTop: 6, display: 'flex', alignItems: 'baseline', gap: 20 }}><span style={Tx(118, { fontWeight: 600, color: '#7FD8E4', fontVariantNumeric: 'tabular-nums' })}>{Math.round(17 * (ease.inOut(at(f, 16.1 * 24, 26)) as number))}</span><span style={Tx(50, { fontWeight: 560 })}>years of scammer time</span></div>}
        {s >= 16.1 && <div style={{ ...Tx(26, { color: '#9FB3D9', fontWeight: 500, marginTop: 12, opacity: at(f, 16.6 * 24, 12) }) }}>company figures via TechCrunch, Oct 2026</div>}
      </div>}
      {/* 3.3 pillars */}
      {pill > 0 && <Pillars f={f - 18.6 * 24} />}
    </AbsoluteFill>
  );
};

const Pillars: React.FC<{ f: number }> = ({ f }) => {
  const s = sec(f), base = 1000;
  const cols = [[220, BLUE, 'Ear', 4], [540, AMB, 'Brain', 14], [860, GRN, 'Voice', 24]] as const;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 50, top: base - 20, width: 980, height: 120, borderRadius: '50%', background: 'rgba(8,23,52,.85)', border: '3px solid rgba(159,179,217,.5)' }} />
      {cols.map(([x, col, name, d0], ci) => {
        const g = ease.out(at(f, d0, 40)) as number, n = Math.max(1, Math.round(7 * g));
        return <React.Fragment key={name}>
          {Array.from({ length: n }).map((_, i) => <div key={i} style={{ position: 'absolute', left: x - 92, top: base - (i + 1) * 46, width: 184, height: 42, borderRadius: 10, background: col, boxShadow: `0 6px 0 ${shadeC(col)}`, }}><div style={{ height: 5, margin: '4px 8px', borderRadius: 3, background: 'rgba(255,255,255,.55)' }} /></div>)}
          {g > .6 && <div style={{ position: 'absolute', left: x - 120, width: 240, top: base - n * 46 - 76, textAlign: 'center', ...Tx(54, { fontWeight: 700, color: col }) }}>{name}</div>}
        </React.Fragment>;
      })}
      {[[260, IconBook, 'book', 96], [540, IconHeadset, 'head', 112], [820, IconBell, 'bell', 128]].map(([x, C, key, st], i) => { const p = ease.out(at(f, st as number, 20)) as number; const Cmp: any = C; return <div key={key as string} style={{ position: 'absolute', left: (x as number) - 70, top: 400 + mix(p, 40, 0), opacity: p, transform: `scale(${mix(p, .6, 1.3)})` }}><Cmp s={1.0} /></div>; })}
      <div style={{ position: 'absolute', left: 60, top: 1150, width: 960 }}>
        <div style={Tx(44)}><Words text="Ear + Brain + Voice = every AI phone agent" start={60} arrive="rise" by="word" gap={3} style={{ color: INK }} /></div>
        {s >= 5.0 && <div style={{ ...Tx(44, { color: CORE, marginTop: 16 }) }}><Words text="free to try: Whisper · Kokoro · Pipecat" start={120} arrive="rise" by="word" gap={4} style={{ color: CORE }} /></div>}
      </div>
    </AbsoluteFill>
  );
};
const shadeC = (hex: string) => { const n = parseInt(hex.slice(1), 16); return `rgb(${((n >> 16) & 255) * .6 | 0},${((n >> 8) & 255) * .6 | 0},${(n & 255) * .6 | 0})`; };

// 94.90-108.60  back to the drawn room: the phone rings, the chair is empty, Fluffy watches; Subscribe at the end
export const SceneRoom: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f), ring = s < 4.6 ? 1 : 0;
  const d = live(f, { drift: 3, push: 0.004, seed: 7 });
  const cta = settle(f, 6.0 * 24, 8);
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Panel box={{ x: 40, y: 330, w: 1000, h: 760 }}>
        <RoomBack H={760}>
          <SideTable left={620} bottom={80} />
          <div style={{ position: 'absolute', left: 640, bottom: 246 }}><PhoneBase s={1.0} ring={ring ? (s * 1.0) % 1 : 0} /></div>
          <div style={{ position: 'absolute', left: 60, bottom: 40 }}><EmptyChair /></div>
          <div style={{ position: 'absolute', left: 430, bottom: 70 }}><Cat s={1.15} ear={ring && Math.sin(s * 5) > .5 ? 1 : 0} /></div>
        </RoomBack>
      </Panel>
      <div style={{ position: 'absolute', left: 60, top: 1130, width: 960, textAlign: 'left' }}>
        {s < 5.2 && <>
          <div style={Tx(78, { fontWeight: 620 })}><Words text="Rushed? Hang up" start={10} arrive="rise" by="word" gap={4} style={{ color: INK }} /></div>
          <div style={{ ...Tx(44, { color: YEL, marginTop: 10 }) }}><Words text="Call back on a number you trust" start={52} arrive="rise" by="word" gap={3} style={{ color: YEL }} /></div></>}
      </div>
      {cta > 0 && <div style={{ position: 'absolute', left: 60, top: 1160, transform: `scale(${mix(cta, .85, 1)})`, transformOrigin: '0 50%', opacity: cta }}>
        <div style={{ padding: '22px 56px', borderRadius: 999, background: ACC, color: NAVY, fontFamily: fonts.inter, fontWeight: 700, fontSize: 56, boxShadow: softShadow(4, NAVY) }}>Subscribe</div></div>}
    </AbsoluteFill>
  );
};
const EmptyChair: React.FC = () => (
  <svg width="520" height="660" viewBox="0 0 620 806"><rect x="70" y="250" width="480" height="520" rx="120" fill="#C4513A" /><rect x="70" y="250" width="480" height="520" rx="120" fill="#8F3626" clipPath="inset(0 0 0 62%)" /><rect x="30" y="520" width="150" height="270" rx="64" fill="#C4513A" /><rect x="440" y="520" width="150" height="270" rx="64" fill="#8F3626" />
    <ellipse cx="310" cy="640" rx="170" ry="40" fill="#8F3626" opacity=".6" /><circle cx="210" cy="620" r="54" fill="#F0A65A" /><path d="M170 600 q40 -30 80 0 M164 632 q44 -30 88 4" fill="none" stroke="#C97B2C" strokeWidth="4" /><path d="M250 590 L430 500 M262 620 L440 540" stroke="#F3E9D2" strokeWidth="9" strokeLinecap="round" /></svg>
);
