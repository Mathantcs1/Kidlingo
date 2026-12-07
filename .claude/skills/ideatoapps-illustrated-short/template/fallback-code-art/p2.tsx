import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { at, mix, ease, approach, settle, live, fonts, Words, accel, softShadow } from '../../kit';
import { Granny } from './art/Granny';
import { Caller, IconWool, IconPie, IconBat, IconCard, Cat } from './art/Props';
import { Panel, NAVY, INK, BLUE, AMB, GRN, ACC } from './ui';

const sec = (f: number) => f / 24;
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`; };
const T = (s: string, size: number, o: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: fonts.inter, fontWeight: 560, fontSize: size, color: INK, letterSpacing: '-0.015em', lineHeight: 1.12, ...o });

// 21: 33.00-39.40  Daisy as a clean plate with a nametag; a calendar card flips to Nov 2024
export const Scene21: React.FC = () => {
  const f = useCurrentFrame(), d = live(f, { drift: 3, push: 0.005, seed: 4 });
  const tag = settle(f, 8, 8), flip = ease.inOut(at(f, 22, 22)) as number, rot = mix(flip, 0, 180);
  const front = rot < 90;
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Panel box={{ x: 40, y: 330, w: 1000, h: 800 }} bg="#16336B">
        <div style={{ position: 'absolute', left: 40, top: 70 }}><Granny w={560} phone={false} blink={f % 76 > 72 ? 1 : 0} /></div>
        <div style={{ position: 'absolute', left: 250, top: 560, transform: `translateY(${mix(tag, -60, 0)}px) rotate(-5deg)`, opacity: tag }}>
          <div style={{ padding: '10px 28px', background: '#fff', borderRadius: 12, fontFamily: fonts.inter, fontWeight: 700, fontSize: 38, color: '#1A2342', boxShadow: softShadow(2, '#16336B'), letterSpacing: '.06em' }}>Daisy</div>
        </div>
        <div style={{ position: 'absolute', left: 640, top: 120, width: 300, height: 340, perspective: 900 }}>
          <div style={{ width: 300, height: 340, transform: `rotateX(${front ? rot : 180 - rot}deg)`, transformStyle: 'preserve-3d' as any }}>
            <div style={{ width: 300, height: 340, borderRadius: 24, background: '#fff', boxShadow: softShadow(4, '#16336B'), overflow: 'hidden' }}>
              <div style={{ height: 84, background: ACC, color: '#fff', fontFamily: fonts.inter, fontWeight: 700, fontSize: 46, textAlign: 'center', lineHeight: '84px' }}>{front ? 'Oct' : 'Nov'}</div>
              <div style={{ fontFamily: fonts.inter, fontWeight: 700, fontSize: 104, color: '#1A2342', textAlign: 'center', marginTop: 44 }}>{front ? '2023' : '2024'}</div>
            </div>
          </div>
        </div>
      </Panel>
      <div style={{ position: 'absolute', left: 60, top: 1170, width: 940, ...T('', 46) }}>
        <Words text={'Daisy · built by UK phone network O2 · Nov 2024'} start={46} arrive="rise" by="word" gap={4} style={{ color: INK }} />
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1300, ...T('', 28, { color: '#9FB3D9', fontWeight: 500, opacity: at(f, 100, 16) }) }}>O2 press release</div>
    </AbsoluteFill>
  );
};

// 22: 39.40-46.50  the "easy targets" list, one new number slipped in, the list flies to the caller
export const Scene22: React.FC = () => {
  const f = useCurrentFrame(), scroll = f * 3.2 % 100, slip = ease.out(at(f, 40, 40)) as number, fly = ease.inOut(at(f, 104, 44)) as number;
  const cx = mix(fly, 540, 790), cy = mix(fly, 800, 930), sc = mix(fly, 1, .3), rot = mix(fly, 0, 10);
  const rows = ['07••  ••• •••', '••• ••• ••••', '+•• ••• ••• ••', '•••• ••• ••••', '07••  ••• •••', '••• ••• ••••', '+•• ••• ••• ••'];
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 560, top: 700, opacity: at(f, 0, 10) }}><Caller w={470} /></div>
      <div style={{ position: 'absolute', left: cx - 280, top: cy - 520, width: 560, height: 1040, transform: `scale(${sc}) rotate(${rot}deg)`, borderRadius: 26, background: '#F4EEDC', boxShadow: softShadow(6, NAVY), overflow: 'hidden' }}>
        <div style={{ ...T('', 48, { color: '#1A2342', fontWeight: 700 }), padding: '36px 40px 18px', borderBottom: '4px solid #1A2342' }}>Easy targets</div>
        <div style={{ position: 'relative', height: 900, overflow: 'hidden' }}>
          {Array.from({ length: 11 }).map((_, i) => {
            const y = 20 + i * 92 - scroll, isNew = i === 6, extra = i >= 6 ? 92 * slip : 0;
            return <div key={i} style={{ position: 'absolute', left: 30, right: 30, top: y + extra, padding: '10px 14px', borderRadius: 10, background: isNew ? 'rgba(245,181,68,.55)' : 'transparent', fontFamily: fonts.inter, fontWeight: 500, fontSize: 38, letterSpacing: '.05em', color: isNew ? '#6A3A00' : '#55608A' }}>{isNew ? 'XXXXX XXXXXX' : rows[i % rows.length]}</div>;
          })}
        </div>
      </div>
      {slip > 0 && slip < 1 && <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: 1 - at(f, 70, 14) }}><path d="M100 1120 C150 980 170 900 230 830" fill="none" stroke={ACC} strokeWidth="9" strokeLinecap="round" strokeDasharray="600" strokeDashoffset={600 * (1 - at(f, 28, 24))} /><path d="M230 830 l-6 44 M230 830 l40 22" stroke={ACC} strokeWidth="9" strokeLinecap="round" /></svg>}
      <div style={{ position: 'absolute', left: 60, top: 1210, ...T('', 56, { fontWeight: 600 }) }}><Words text={'"mugs lists"'} start={118} arrive="rise" style={{ color: INK }} /></div>
      <div style={{ position: 'absolute', left: 60, top: 1290, ...T('', 28, { color: '#9FB3D9', fontWeight: 500, opacity: at(f, 130, 14) }) }}>TechRadar</div>
    </AbsoluteFill>
  );
};

// 23: 46.50-58.70  ear / brain / voice
const Block: React.FC<{ x: number; col: string; name: string; on: boolean; children?: React.ReactNode; scale: number }> = ({ x, col, name, on, children, scale }) => (
  <div style={{ position: 'absolute', left: x, top: 420, width: 300, height: 540, borderRadius: 34, background: col, boxShadow: softShadow(on ? 5 : 3, NAVY), opacity: on ? 1 : .5, transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 34, background: shade(col, .72), clipPath: 'inset(0 0 0 68%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', ...T('', 50, { fontWeight: 700, color: '#0B1F44', letterSpacing: '.02em' }) }}>{name}</div>
    {children}
  </div>
);
export const Scene23: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f);
  const step = s < 1.6 ? 0 : s < 4.2 ? 1 : s < 8.2 ? 2 : s < 10 ? 3 : 0;
  const x = [40, 390, 740];
  const rib = 690;
  const sc = (i: number) => mix(ease.out(at(f, 6 + i * 6, 22)) as number, .6, step === i + 1 ? 1.08 : 1);
  const cam = step === 1 ? -20 : step === 2 ? 0 : step === 3 ? 20 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${cam}px)` }}>
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
        <line x1="0" y1={rib} x2="1080" y2={rib} stroke="rgba(234,240,250,.35)" strokeWidth="8" />
        {Array.from({ length: 9 }).map((_, i) => { const px = ((f * 11 + i * 135) % 1300) - 100; const col = px < 340 ? BLUE : px < 690 ? AMB : GRN; return <circle key={i} cx={px} cy={rib} r="11" fill={col} />; })}
      </svg>
      <Block x={x[0]} col={BLUE} name="Ear" on={step === 1 || step === 0} scale={sc(0)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', gap: 16, alignItems: 'center', height: 150 }}>{[0, 1, 2, 3, 4].map(i => <div key={i} style={{ width: 16, borderRadius: 8, background: '#0B3A7A', height: 30 + 80 * Math.abs(Math.sin(f / 5 + i * 1.3)) }} />)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center', ...T('', 56, { fontWeight: 500, color: '#0B3A7A', letterSpacing: '.18em' }) }}>A B C</div>
      </Block>
      <Block x={x[1]} col={AMB} name="Brain" on={step === 2 || step === 0} scale={sc(1)}>
        <div style={{ position: 'absolute', left: 100, top: 160, width: 100, height: 100, borderRadius: 50, background: '#FFE2A0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9 }}>{[0, 1, 2].map(i => <div key={i} style={{ width: 13, height: 13, borderRadius: 7, background: '#7A4E00', opacity: .45 + .55 * (Math.sin(f / 4 - i) > 0 ? 1 : 0) }} />)}</div>
        <div style={{ position: 'absolute', left: 56, top: 310, width: 186, height: 90, borderRadius: 26, background: '#fff' }}><div style={{ position: 'absolute', left: 24, right: 24, top: 38, height: 6, background: '#7A4E00', transform: 'rotate(-12deg)', borderRadius: 3 }} /></div>
      </Block>
      <Block x={x[2]} col={GRN} name="Voice" on={step === 3 || step === 0} scale={sc(2)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', ...T('', 56, { fontWeight: 500, color: '#0B4D3A', letterSpacing: '.12em' }) }}>ABC</div>
        <svg width="290" height="260" style={{ position: 'absolute', left: 0, top: 260 }}>{[0, 1, 2].map(i => { const q = (f / 26 + i / 3) % 1; return <path key={i} d={`M70 100 A ${30 + q * 90} ${30 + q * 90} 0 0 1 70 ${100 - 0.01}`} fill="none" />; })}{[0, 1, 2].map(i => { const q = (f / 26 + i / 3) % 1, r = 30 + q * 90; return <path key={'a' + i} d={`M${80 + Math.cos(-.9) * r} ${110 + Math.sin(-.9) * r} A ${r} ${r} 0 0 1 ${80 + Math.cos(.9) * r} ${110 + Math.sin(.9) * r}`} fill="none" stroke="#0B4D3A" strokeWidth="8" strokeLinecap="round" opacity={1 - q} />; })}</svg>
      </Block>
      {/* labels */}
      {s < 1.6 && <div style={{ position: 'absolute', left: 0, right: 0, top: 280, textAlign: 'center', ...T('', 90, { fontWeight: 600 }) }}><Words text="Three steps" start={0} arrive="rise" style={{ color: INK }} /></div>}
      <div style={{ position: 'absolute', left: 60, top: 1040, width: 960 }}>
        {s >= 1.6 && <div style={T('', step === 1 ? 62 : 40, { color: step === 1 ? BLUE : '#9FB3D9', fontWeight: 600 })}><Words text="Ear = speech to text" start={40} arrive="rise" style={{ color: step === 1 ? BLUE : '#9FB3D9' }} /></div>}
        {s >= 4.2 && <div style={{ ...T('', step === 2 ? 62 : 40, { color: step === 2 ? AMB : '#9FB3D9', fontWeight: 600 }), marginTop: 22 }}><Words text="Brain = AI language model" start={102} arrive="rise" style={{ color: step === 2 ? AMB : '#9FB3D9' }} /></div>}
        {s >= 5.2 && <div style={{ ...T('', 36, { color: step === 2 ? AMB : '#9FB3D9', fontWeight: 500 }), marginTop: 6 }}><Words text={'told "you\'re a chatty grandma"'} start={126} arrive="rise" style={{ color: step === 2 ? AMB : '#9FB3D9' }} /></div>}
        {s >= 8.2 && <div style={{ ...T('', step === 3 ? 62 : 40, { color: step === 3 ? GRN : '#9FB3D9', fontWeight: 600 }), marginTop: 22 }}><Words text="Voice = text to speech" start={198} arrive="rise" style={{ color: step === 3 ? GRN : '#9FB3D9' }} /></div>}
      </div>
    </AbsoluteFill>
  );
};

// 24: 58.70-67.50  the brain block opens like a drawer; tangents tumble out; the call timer climbs to 40:00
export const Scene24: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f), open = ease.inOut(at(f, 6, 22)) as number;
  const items: [React.ReactNode, number, number, number][] = [[<IconWool s={1.35} />, 20, 270, 800], [<Cat s={1.2} />, 38, 540, 810], [<IconPie s={1.35} />, 58, 810, 800], [<IconBat s={1.2} />, 72, 330, 960], [<IconCard s={1.3} />, 100, 700, 970]];
  const tm = ease.inOut(at(f, 148, 46)) as number, tp = at(f, 136, 12), mins = Math.round(40 * tm);
  const out = at(f, 130, 12);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 190, top: 330, width: 700, height: 330, borderRadius: 34, background: AMB, boxShadow: softShadow(5, NAVY) }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 34, background: shade(AMB, .72), clipPath: 'inset(0 0 0 68%)' }} />
        <div style={{ ...T('', 50, { fontWeight: 700, color: '#0B1F44', textAlign: 'center', paddingTop: 22 }) }}>Brain</div>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 130, height: 150, borderRadius: 18, background: '#FFE3A8' }} />
      </div>
      <div style={{ position: 'absolute', left: 230, top: 640 + open * 4, width: 620, height: 40 + open * 400, borderRadius: '0 0 24px 24px', background: '#FFE9BD', boxShadow: softShadow(3, NAVY), opacity: 1 - out * .85 }} />
      {items.map(([n, at0, x, y], i) => { const p = ease.out(at(f, at0, 22)) as number; return <div key={i} style={{ position: 'absolute', left: x - 60, top: mix(p, 560, y) - 60 + Math.sin(f / 9 + i) * 3, opacity: p * (1 - out), transform: `scale(${mix(p, .5, 1)})` }}>{n}</div>; })}
      <div style={{ position: 'absolute', left: 60, top: 1130, ...T('', 48, { opacity: 1 - out }) }}>
        <Words text="knitting · her cat · lemon meringue pie" start={20} arrive="rise" by="word" gap={4} style={{ color: INK }} />
        <div style={{ marginTop: 14 }}><Words text="cricket · fake bank details" start={72} arrive="rise" by="word" gap={4} style={{ color: INK }} /></div>
      </div>
      {tp > 0 && <div style={{ position: 'absolute', left: 230, top: 760, width: 620, height: 300, borderRadius: 40, background: '#0A1938', boxShadow: softShadow(6, NAVY), opacity: tp, transform: `translateY(${mix(tp, 40, 0)}px)`, border: '4px solid #1D3A7A' }}>
        <div style={{ textAlign: 'center', paddingTop: 38, fontFamily: fonts.inter, fontWeight: 600, fontSize: 170, letterSpacing: '-.02em', color: INK, fontVariantNumeric: 'tabular-nums' }}>{String(mins).padStart(2, '0')}:00</div>
        <div style={{ textAlign: 'center', ...T('', 30, { color: '#9FB3D9', fontWeight: 500 }) }}>call in progress</div>
      </div>}
      {tp > 0 && <div style={{ position: 'absolute', left: 60, top: 1150, ...T('', 62, { fontWeight: 620 }) }}><Words text="calls of up to 40 minutes" start={144} arrive="rise" style={{ color: INK }} /></div>}
      {tp > 0 && <div style={{ position: 'absolute', left: 60, top: 1236, ...T('', 28, { color: '#9FB3D9', fontWeight: 500, opacity: at(f, 164, 14) }) }}>O2</div>}
    </AbsoluteFill>
  );
};
