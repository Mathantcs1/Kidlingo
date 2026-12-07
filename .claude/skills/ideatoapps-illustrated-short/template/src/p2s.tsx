// Parts 2 and 3 (room ending) on illustrated plates.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { at, mix, ease, approach, settle, live, fonts, Words, softShadow } from '../../kit';
import { Viewport, Sprite, Full, SIZE } from './stage';
import { Puppet, Dust, LampGlow } from './rig';
import { Label } from './p1s';

const NAVY = '#0B1F44', INK = '#2B2622', PAPER = '#F4EBD8', BLUE = '#6C93BC', AMB = '#E0A94A', GRN = '#7DB394', RED = '#E2543C';
const sec = (f: number) => f / 24;
const T = (size: number, o: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: fonts.inter, fontWeight: 600, fontSize: size, color: '#fff', letterSpacing: '-0.015em', lineHeight: 1.12, textAlign: 'left', textShadow: '0 4px 0 rgba(7,21,48,.92), 0 0 22px rgba(7,21,48,.9)', ...o });
const Small: React.FC<{ text: string; x: number; y: number; a?: number }> = ({ text, x, y, a = 1 }) => <div style={{ position: 'absolute', left: x, top: y, ...T(28, { fontWeight: 500, color: '#B8C7E6', opacity: a }) }}>{text}</div>;
const ink = (extra: React.CSSProperties = {}): React.CSSProperties => ({ border: `6px solid ${INK}`, ...extra });

// 21: 33.00-39.40 Daisy: nametag + calendar flips to Nov 2024
export const Scene21: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f), d = live(f, { drift: 2, push: 0.006, seed: 4 });
  const tag = settle(f, 8, 8), flip = ease.inOut(at(f, 26, 22)) as number, front = flip < 0.5, ry = front ? mix(flip * 2, 0, 90) : mix((flip - 0.5) * 2, -90, 0);
  const push = ease.inOut(at(f, 0, 150)) as number;
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Full plate="plate_room" cam={{ x: mix(push, 590, 610), y: mix(push, 1120, 1100), z: mix(push, 0.98, 1.1) }} tint="rgba(8,22,52,.28)">
        <LampGlow f={f} />
        <Puppet name="granny_phone" x={560} y={1590} h={980} rot={Math.sin(f / 26)} breathe={0.012 * Math.sin(f / 11)} />
        <div style={{ position: 'absolute', left: 470, top: 1020 + mix(tag, -60, 0) + 6 * Math.sin(f / 9), opacity: tag, transformOrigin: '50% 0', transform: `rotate(${-7 + 4 * Math.sin(f / 14)}deg)` }}>
          <div style={{ padding: '8px 26px', background: PAPER, border: `5px solid ${INK}`, borderRadius: 12, fontFamily: fonts.inter, fontWeight: 700, fontSize: 46, color: INK, letterSpacing: '.04em', boxShadow: softShadow(2, NAVY) }}>Daisy</div>
        </div>
        <div style={{ position: 'absolute', left: 840, top: 700, width: 280, height: 306, transform: `rotateY(${ry}deg)`, transformStyle: 'preserve-3d' as any, opacity: at(f, 4, 10) }}>
          <Img src={staticFile('img/prop_calendar.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: '5%', textAlign: 'center', fontFamily: fonts.inter, fontWeight: 700, fontSize: 38, color: PAPER }}>{front ? 'Oct' : 'Nov'}</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: '36%', textAlign: 'center', fontFamily: fonts.inter, fontWeight: 800, fontSize: 84, color: INK }}>{front ? '2023' : '2024'}</div>
        </div>
      </Full>
      <div style={{ position: 'absolute', left: 60, top: 1160, width: 960, ...T(46) }}><Words text="Daisy · built by UK phone network O2" start={46} arrive="rise" by="word" gap={4} style={{ color: '#fff' }} /><div style={{ marginTop: 6 }}><Words text="Nov 2024" start={96} arrive="rise" by="word" gap={4} style={{ color: '#FFD27A' }} /></div></div>
      <Small text="O2 press release" x={60} y={1304} a={at(f, 120, 16)} />
    </AbsoluteFill>
  );
};

// 22: 39.40-46.50 the easy-targets list; one number slipped in; the list flies to the caller
export const Scene22: React.FC = () => {
  const f = useCurrentFrame(), scroll = (f * 3.0) % 100, slip = ease.out(at(f, 40, 40)) as number, fly = ease.inOut(at(f, 104, 46)) as number;
  const cx = mix(fly, 540, 800), cy = mix(fly, 800, 1190), sc = mix(fly, 1, .32), rot = mix(fly, -2, 12);
  const rows = ['07••  ••• •••', '••• ••• ••••', '+•• ••• ••• ••', '•••• ••• ••••'];
  return (
    <AbsoluteFill>
      <Full plate="plate_callcentre" cam={{ x: 576, y: 1060, z: mix(fly, 1.05, 1.18) }} tint="rgba(8,22,52,.4)">
        <Puppet name="caller_type" x={820} y={1780} h={780} cut={0.64} rot={1.4 * Math.sin(f * 0.8)} bob={2 * Math.max(0, Math.sin(f * 0.9))} breathe={0.01 * Math.sin(f / 9)} />
      </Full>
      <div style={{ position: 'absolute', left: cx - 290, top: cy - 520, width: 580, height: 1040, transform: `scale(${sc}) rotate(${rot}deg)`, borderRadius: 22, background: PAPER, ...ink({ boxShadow: softShadow(6, NAVY) }), overflow: 'hidden' }}>
        <div style={{ ...T(52, { color: INK, fontWeight: 700, textShadow: 'none' }), padding: '30px 38px 14px', borderBottom: `5px solid ${INK}` }}>Easy targets</div>
        <div style={{ position: 'relative', height: 900, overflow: 'hidden' }}>
          {Array.from({ length: 11 }).map((_, i) => { const y = 20 + i * 92 - scroll, isNew = i === 6, extra = i >= 6 ? 92 * slip : 0;
            return <div key={i} style={{ position: 'absolute', left: 30, right: 30, top: y + extra, padding: '10px 14px', borderRadius: 10, background: isNew ? 'rgba(224,169,74,.6)' : 'transparent', fontFamily: fonts.inter, fontWeight: 500, fontSize: 40, letterSpacing: '.05em', color: isNew ? '#6A3A00' : '#5A5149' }}>{isNew ? 'XXXXX XXXXXX' : rows[i % rows.length]}</div>; })}
        </div>
      </div>
      {slip > 0 && slip < 1 && <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: 1 - at(f, 70, 14) }}><path d="M110 1130 C160 990 180 910 240 840" fill="none" stroke={RED} strokeWidth="10" strokeLinecap="round" strokeDasharray="600" strokeDashoffset={600 * (1 - at(f, 28, 24))} /><path d="M240 840 l-6 46 M240 840 l42 24" stroke={RED} strokeWidth="10" strokeLinecap="round" /></svg>}
      <div style={{ position: 'absolute', left: 60, top: 1200, ...T(58) }}><Words text={'"mugs lists"'} start={118} arrive="rise" style={{ color: '#fff' }} /></div>
      <Small text="TechRadar" x={60} y={1286} a={at(f, 130, 14)} />
    </AbsoluteFill>
  );
};

// 23: 46.50-58.70 ear / brain / voice
const Blk: React.FC<{ x: number; col: string; name: string; on: boolean; sc: number; children?: React.ReactNode }> = ({ x, col, name, on, sc, children }) => (
  <div style={{ position: 'absolute', left: x, top: 440, width: 300, height: 540, borderRadius: 34, background: col, ...ink({ boxShadow: `0 14px 0 ${INK}, ${softShadow(4, NAVY)}` }), opacity: on ? 1 : .5, transform: `scale(${sc})`, transformOrigin: '50% 60%' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', ...T(52, { color: INK, fontWeight: 700, textShadow: 'none' }) }}>{name}</div>{children}
  </div>
);
export const Scene23: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f), d = live(f, { drift: 3, push: 0.005, seed: 5 });
  const step = s < 1.6 ? 0 : s < 4.2 ? 1 : s < 8.2 ? 2 : s < 10 ? 3 : 0, xs = [40, 390, 740], rib = 710;
  const sc = (i: number) => mix(ease.out(at(f, 6 + i * 6, 22)) as number, .6, step === i + 1 ? 1.08 : 1);
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Full plate="plate_callcentre" cam={{ x: 576, y: 1024, z: 1.0 }} tint="rgba(8,22,52,.72)" />
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
        <line x1="0" y1={rib} x2="1080" y2={rib} stroke={INK} strokeWidth="14" /><line x1="0" y1={rib} x2="1080" y2={rib} stroke="rgba(244,235,216,.7)" strokeWidth="6" />
        {Array.from({ length: 9 }).map((_, i) => { const px = ((f * 11 + i * 135) % 1300) - 100; const col = px < 340 ? BLUE : px < 690 ? AMB : GRN; return <circle key={i} cx={px} cy={rib} r="13" fill={col} stroke={INK} strokeWidth="4" />; })}
      </svg>
      <Blk x={xs[0]} col={BLUE} name="Ear" on={step === 1 || step === 0} sc={sc(0)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', justifyContent: 'center', gap: 16, alignItems: 'center', height: 160 }}>{[0, 1, 2, 3, 4].map(i => <div key={i} style={{ width: 18, borderRadius: 9, background: INK, height: 34 + 90 * Math.abs(Math.sin(f / 5 + i * 1.3)) }} />)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 52, textAlign: 'center', ...T(58, { color: INK, textShadow: 'none', letterSpacing: '.18em', fontWeight: 500 }) }}>A B C</div>
      </Blk>
      <Blk x={xs[1]} col={AMB} name="Brain" on={step === 2 || step === 0} sc={sc(1)}>
        <div style={{ position: 'absolute', left: 100, top: 170, width: 100, height: 100, borderRadius: 50, background: PAPER, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9 }}>{[0, 1, 2].map(i => <div key={i} style={{ width: 13, height: 13, borderRadius: 7, background: INK, opacity: .35 + .65 * (Math.sin(f / 4 - i) > 0 ? 1 : 0) }} />)}</div>
        <div style={{ position: 'absolute', left: 52, top: 320, width: 196, height: 96, borderRadius: 28, background: PAPER, border: `5px solid ${INK}` }}><div style={{ position: 'absolute', left: 26, right: 26, top: 44, height: 7, background: INK, transform: 'rotate(-12deg)', borderRadius: 3 }} /></div>
      </Blk>
      <Blk x={xs[2]} col={GRN} name="Voice" on={step === 3 || step === 0} sc={sc(2)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', ...T(58, { color: INK, textShadow: 'none', letterSpacing: '.12em', fontWeight: 500 }) }}>ABC</div>
        <svg width="300" height="260" style={{ position: 'absolute', left: 0, top: 270 }}>{[0, 1, 2].map(i => { const q = (f / 26 + i / 3) % 1, r = 30 + q * 90; return <path key={i} d={`M${80 + Math.cos(-.9) * r} ${110 + Math.sin(-.9) * r} A ${r} ${r} 0 0 1 ${80 + Math.cos(.9) * r} ${110 + Math.sin(.9) * r}`} fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" opacity={1 - q} />; })}</svg>
      </Blk>
      {s < 1.6 && <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', ...T(94, { textAlign: 'center' }) }}><Words text="Three steps" start={0} arrive="rise" style={{ color: '#fff' }} /></div>}
      <div style={{ position: 'absolute', left: 60, top: 1060, width: 960 }}>
        {s >= 1.6 && <div style={T(step === 1 ? 62 : 40, { color: step === 1 ? '#9ED0FF' : '#B8C7E6' })}><Words text="Ear = speech to text" start={40} arrive="rise" style={{ color: step === 1 ? '#9ED0FF' : '#B8C7E6' }} /></div>}
        {s >= 4.2 && <div style={{ ...T(step === 2 ? 62 : 40, { color: step === 2 ? '#FFD27A' : '#B8C7E6' }), marginTop: 18 }}><Words text="Brain = AI language model" start={102} arrive="rise" style={{ color: step === 2 ? '#FFD27A' : '#B8C7E6' }} /></div>}
        {s >= 5.2 && <div style={{ ...T(36, { color: step === 2 ? '#FFD27A' : '#B8C7E6', fontWeight: 500 }), marginTop: 6 }}><Words text={'told "you\'re a chatty grandma"'} start={126} arrive="rise" style={{ color: step === 2 ? '#FFD27A' : '#B8C7E6' }} /></div>}
        {s >= 8.2 && <div style={{ ...T(step === 3 ? 62 : 40, { color: step === 3 ? '#A8E8C8' : '#B8C7E6' }), marginTop: 18 }}><Words text="Voice = text to speech" start={198} arrive="rise" style={{ color: step === 3 ? '#A8E8C8' : '#B8C7E6' }} /></div>}
      </div>
    </AbsoluteFill>
  );
};

// 24: 58.70-67.50 the brain drawer; tangents tumble out; the call timer climbs to 40:00
const bounce = (t: number) => { t = Math.max(0, Math.min(1, t)); const b = (x: number) => (x < 0.36 ? 7.5625 * x * x : x < 0.72 ? 7.5625 * (x - 0.54) * (x - 0.54) + 0.75 : x < 0.9 ? 7.5625 * (x - 0.81) * (x - 0.81) + 0.94 : 7.5625 * (x - 0.95) * (x - 0.95) + 0.98); return b(t) - (t >= 1 ? 0 : 0); };
export const Scene24: React.FC = () => {
  const f = useCurrentFrame(), open = ease.inOut(at(f, 6, 22)) as number, d = live(f, { drift: 3, push: 0.005, seed: 6 });
  const items: [string, number, number, number, number][] = [['prop_wool', 20, 250, 880, 260], ['cat_glasses', 38, 540, 900, 250], ['prop_pie', 58, 830, 880, 260], ['prop_bat', 72, 330, 1070, 300], ['prop_card', 100, 700, 1050, 220]];
  const tm = ease.inOut(at(f, 148, 46)) as number, tp = at(f, 136, 12), mins = Math.round(40 * tm), out = at(f, 130, 12);
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Full plate="plate_callcentre" cam={{ x: 576, y: 1024, z: 1.0 }} tint="rgba(8,22,52,.72)" />
      <div style={{ position: 'absolute', left: 190, top: 330, width: 700, height: 330, borderRadius: 34, background: AMB, ...ink({ boxShadow: `0 14px 0 ${INK}, ${softShadow(5, NAVY)}` }) }}>
        <div style={{ ...T(52, { color: INK, fontWeight: 700, textShadow: 'none', textAlign: 'center' }), paddingTop: 20 }}>Brain</div>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 130, height: 150, borderRadius: 18, background: '#F4D58C', border: `5px solid ${INK}` }} />
      </div>
      <div style={{ position: 'absolute', left: 230, top: 640 + open * 4, width: 620, height: 40 + open * 440, borderRadius: '0 0 24px 24px', background: '#F4D58C', border: `6px solid ${INK}`, borderTop: 'none', opacity: 1 - out * .85 }} />
      {items.map(([n, at0, x, y, h], i) => { const p = at(f, at0, 26), by = mix(bounce(p), 560, y) + Math.sin(f / 9 + i) * 3; const [iw, ih] = SIZE[n]; const w = (h * iw) / ih;
        return <div key={i} style={{ position: 'absolute', left: x - w / 2, top: by - h / 2, width: w, height: h, opacity: at(f, at0, 5) * (1 - out), transform: `rotate(${mix(p, -40, i % 2 ? 8 : -6)}deg) scale(${mix(at(f, at0, 8), .4, 1)})` }}><Img src={staticFile(`img/${n}.png`)} style={{ width: '100%', height: '100%' }} /></div>; })}
      <div style={{ position: 'absolute', left: 60, top: 1180, opacity: 1 - out, ...T(50) }}>
        <Words text="knitting · her cat · lemon meringue pie" start={20} arrive="rise" by="word" gap={4} style={{ color: '#fff' }} />
        <div style={{ marginTop: 12 }}><Words text="cricket · fake bank details" start={72} arrive="rise" by="word" gap={4} style={{ color: '#fff' }} /></div>
      </div>
      {tp > 0 && <div style={{ position: 'absolute', left: 190, top: 700, width: 700, height: 340, borderRadius: 40, background: PAPER, ...ink({ boxShadow: softShadow(6, NAVY) }), opacity: tp, transform: `translateY(${mix(tp, 40, 0)}px)` }}>
        <div style={{ textAlign: 'center', paddingTop: 34, fontFamily: fonts.inter, fontWeight: 700, fontSize: 190, letterSpacing: '-.02em', color: INK, fontVariantNumeric: 'tabular-nums' }}>{String(mins).padStart(2, '0')}:00</div>
        <div style={{ textAlign: 'center', ...T(32, { color: '#5A5149', fontWeight: 500, textShadow: 'none' }) }}>call in progress</div>
      </div>}
      {tp > 0 && <div style={{ position: 'absolute', left: 60, top: 1180, ...T(62, { fontWeight: 620 }) }}><Words text="calls of up to 40 minutes" start={144} arrive="rise" style={{ color: '#fff' }} /></div>}
      {tp > 0 && <Small text="O2" x={60} y={1262} a={at(f, 164, 14)} />}
    </AbsoluteFill>
  );
};

// Room ending (94.90-108.60): phone rings, chair empty, Fluffy watches; Subscribe
export const SceneRoom2: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f), ring = s < 4.6, d = live(f, { drift: 2, push: 0.006, seed: 7 }), cta = settle(f, 6.0 * 24, 8);
  const push = ease.inOut(at(f, 0, 110)) as number;
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Full plate="plate_room" cam={{ x: mix(push, 576, 600), y: mix(push, 1060, 1050), z: mix(push, 1.0, 1.18) }}>
        <LampGlow f={f} />
        <Sprite name="prop_wool" x={470} y={1240} h={190} rot={Math.sin(f / 30) * 2} />
        <Sprite name="cat_glasses" x={320} y={1250} h={250} sy={1 + 0.03 * Math.sin(f / 15)} />
        {ring && [0, 1, 2].map(i => { const q = (s * 1.8 + i / 3) % 1; return <div key={i} style={{ position: 'absolute', left: 930 - (60 + q * 110), top: 1000 - (60 + q * 110), width: (60 + q * 110) * 2, height: (60 + q * 110) * 2, borderRadius: '50%', border: `7px solid rgba(244,235,216,${(1 - q) * .85})`, borderBottomColor: 'transparent', borderLeftColor: 'transparent', transform: 'rotate(-45deg)' }} />; })}
        <Dust f={f} box={[100, 800, 1000, 800]} />
      </Full>
      <div style={{ position: 'absolute', left: 60, top: 330, width: 960 }}>
        {s < 5.2 && <><div style={T(82, { fontWeight: 620 })}><Words text="Rushed? Hang up" start={10} arrive="rise" by="word" gap={4} style={{ color: '#fff' }} /></div>
          <div style={{ ...T(46, { color: '#FFD27A' }), marginTop: 10 }}><Words text="Call back on a number you trust" start={52} arrive="rise" by="word" gap={3} style={{ color: '#FFD27A' }} /></div></>}
      </div>
      {cta > 0 && <div style={{ position: 'absolute', left: 60, top: 340, transform: `scale(${mix(cta, .85, 1)})`, transformOrigin: '0 50%', opacity: cta }}>
        <div style={{ padding: '22px 58px', borderRadius: 999, background: RED, color: PAPER, fontFamily: fonts.inter, fontWeight: 700, fontSize: 58, border: `6px solid ${INK}`, boxShadow: `0 8px 0 ${INK}` }}>Subscribe</div></div>}
    </AbsoluteFill>
  );
};
