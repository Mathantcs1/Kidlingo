// Part 1 on illustrated plates (stickman-director look): characters are cut-out sprites animated in the compositor.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { at, mix, ease, approach, settle, live, fonts, Words } from '../../kit';
import { Viewport, Sprite, Full, SIZE, K, Box } from './stage';
import { Puppet, Dust, LampGlow, Steam, ScreenTyping } from './rig';
import { lerpBox } from './ui';

const NAVY = '#0B1F44', INK = '#2B2622', PAPER = '#F4EBD8', RED = '#FF8A8A', YEL = '#FFD27A';
const sec = (f: number) => f / 24;
export const Label: React.FC<{ text: string; x: number; y: number; dot?: string; a?: number; size?: number }> = ({ text, x, y, dot, a = 1, size = 30 }) => (
  <div style={{ position: 'absolute', left: x, top: y, padding: '9px 22px 9px 18px', borderRadius: 14, background: PAPER, color: INK, fontFamily: fonts.inter, fontWeight: 600, fontSize: size, opacity: a, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 6px 16px rgba(3,10,30,.35)' }}>
    {dot && <span style={{ width: 14, height: 14, borderRadius: 7, background: dot }} />}{text}
  </div>
);
const speak = (s: number, a: number, b: number, f: number) => (s >= a && s <= b ? Math.abs(Math.sin(f * 0.5)) : 0);

// plate positions (plate px, 1152x2048)
const G = { x: 690, feet: 1450, h: 700 };

export const SceneA: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f), d = live(f, { drift: 2, push: 0.004, seed: 2 });
  const grow = ease.inOut(at(f, 90, 28)) as number;
  const top = lerpBox(grow, { x: 40, y: 330, w: 1000, h: 650 }, { x: 40, y: 330, w: 1000, h: 1070 });
  const cal = lerpBox(grow, { x: 40, y: 1010, w: 1000, h: 390 }, { x: 690, y: 360, w: 310, h: 300 });
  const gz = mix(grow, 1.0, 1.22), gcy = mix(grow, 1105, 1110), cz = Math.exp(mix(grow, Math.log(1.0), Math.log(0.3)));
  const pat = at(f, 100, 70), gl = s < 3.75, sw = Math.sin(f / 22) * .5;
  const gh = G.h * (1 + 0.01 * Math.sin(f / 11) + 0.012 * speak(s, 3.75, 8.34, f));
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Viewport box={top} plate="plate_room" cam={{ x: 620, y: gcy, z: gz }} radius={36} shadow="0 22px 60px rgba(3,10,30,.55)">
        <LampGlow f={f} />
        {!gl && <Sprite name="cat_glasses" x={330} y={1250} h={240} opacity={at(f, 92, 10)} sy={1 + 0.025 * Math.sin(f / 16)} />}
        <Puppet name="granny_phone" x={G.x} y={G.feet} h={G.h} rot={sw * 1.5 + 2.2 * speak(s, 3.75, 8.34, f) * Math.sin(f * 0.37)} bob={-4 * speak(s, 3.75, 8.34, f)} breathe={0.012 * Math.sin(f / 11)} opacity={gl ? 1 : 1 - at(f, 88, 6)} />
        <Puppet name="granny_pat" x={G.x} y={G.feet} h={G.h} rot={sw * 1.5 + 2.6 * speak(s, 3.75, 8.34, f) * Math.sin(f * 0.37)} bob={-5 * speak(s, 3.75, 8.34, f)} breathe={0.012 * Math.sin(f / 11)} opacity={gl ? 0 : at(f, 88, 6)} />
        <Dust f={f} box={[100, 700, 1000, 800]} />
      </Viewport>
      <Viewport box={cal} plate="plate_cubicle" cam={{ x: 576, y: 990, z: cz }} radius={mix(grow, 36, 28)} shadow="0 22px 60px rgba(3,10,30,.55)">
        <ScreenTyping f={f} rect={[350, 600, 465, 280]} seed={2} />
        <Steam f={f} x={282} y={900} />
        <Puppet name="caller_type" x={300} y={1195} h={430} cut={0.64} rot={1.4 * Math.sin(f * 0.8)} bob={1.8 * Math.max(0, Math.sin(f * 0.9))} breathe={0.01 * Math.sin(f / 9)} />
      </Viewport>
      <Label text="Reenactment" x={60} y={264} a={.75} size={26} />
      {s < 3.6 && <Label text="Scammer" dot="#E2543C" x={60} y={1022} a={at(f, 2, 6)} />}
      {s >= 3.8 && <Label text="Granny" dot={YEL} x={60} y={352} a={at(f, 92, 6)} />}
    </AbsoluteFill>
  );
};

const ClockHands: React.FC<{ sec: number }> = ({ sec: t }) => (
  <svg viewBox="0 0 1152 1170" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    <circle cx="575" cy="598" r="436" fill="#EFE4C8" />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1="575" y1="190" x2="575" y2={i % 3 ? 232 : 250} stroke="#3A2F26" strokeWidth={i % 3 ? 14 : 18} strokeLinecap="round" transform={`rotate(${i * 30} 575 598)`} />)}
    <line x1="575" y1="598" x2="575" y2="230" stroke="#4A5E78" strokeWidth="26" strokeLinecap="round" transform={`rotate(${t * 6} 575 598)`} />
    <line x1="575" y1="598" x2="575" y2="340" stroke="#4A5E78" strokeWidth="36" strokeLinecap="round" transform={`rotate(${t * 0.5} 575 598)`} />
    <circle cx="575" cy="598" r="30" fill="#C9A24E" stroke="#3A2F26" strokeWidth="8" />
  </svg>
);

export const SceneB: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f), push = ease.inOut(at(f, 40, 56)) as number;
  const z = Math.exp(mix(push, Math.log(1.0), Math.log(1.9))), cx = mix(push, 576, 850), cy = mix(push, 1024, 520);
  const hand = at(f, 6, 22);
  return (
    <AbsoluteFill>
      <Full plate="plate_cubicle" cam={{ x: cx, y: cy, z }}>
        <ScreenTyping f={f} rect={[350, 600, 465, 280]} seed={4} />
        <Steam f={f} x={282} y={900} />
        <Puppet name="caller_face" x={790} y={2010} h={1260} cut={0.62} rot={mix(hand, 8, 0) + 1.2 * Math.sin(f / 7) * (1 - hand)} bob={mix(hand, -30, 0)} breathe={0.01 * Math.sin(f / 10)} />
        <div style={{ position: 'absolute', left: 880 - 150, top: 520 - 300 - 50, width: 300, height: 305 }}>
          <Img src={staticFile('img/clock.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
          <ClockHands sec={s * s * 38} />
        </div>
      </Full>
    </AbsoluteFill>
  );
};

export const SceneC: React.FC = () => {
  const f = useCurrentFrame(), sp = approach(f, 12, 7), jag = 'polygon(50% 0%, 53% 7%, 47% 14%, 54% 22%, 46% 30%, 53% 38%, 47% 46%, 54% 54%, 46% 62%, 53% 70%, 47% 78%, 54% 86%, 49% 100%';
  const zoom = mix(settle(f, 0, 14), 1.1, 1.0);
  const H = 1500, W = (H * 706) / 1996, x0 = 540 - W / 2, y0 = 330 + 300;
  return (
    <AbsoluteFill>
      <Full plate="plate_room" cam={{ x: 576, y: 1024, z: 1.0 }} tint="rgba(8,22,52,.62)" />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 60%' }}>
        <div style={{ position: 'absolute', left: x0 - 4, top: y0, width: W, height: H, opacity: at(f, 10, 10), filter: 'drop-shadow(0 0 40px rgba(77,163,255,.8))' }}>
          <Img src={staticFile('img/granny_circuit.png')} style={{ width: '100%', height: '100%' }} />
        </div>
        {[0, 1].map(side => (
          <div key={side} style={{ position: 'absolute', left: x0, top: y0, width: W, height: H, clipPath: side ? `${jag}, 100% 100%, 100% 0%)` : `${jag}, 0% 100%, 0% 0%)`, transform: `translateX(${(side ? 1 : -1) * sp * 170}px) rotate(${(side ? 1 : -1) * sp * 3.5}deg)`, filter: 'drop-shadow(0 18px 30px rgba(3,10,30,.55))' }}>
            <Img src={staticFile('img/granny_phone.png')} style={{ width: '100%', height: '100%' }} />
          </div>
        ))}
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontFamily: fonts.inter, fontWeight: 600, fontSize: 150, letterSpacing: '-0.03em', color: '#FFFFFF', textShadow: '0 6px 0 rgba(7,21,48,.9), 0 0 30px rgba(7,21,48,.9)' }}>
        <Words text="She's not real" start={26} arrive="rise" gap={4} style={{ color: '#fff' }} />
      </div>
    </AbsoluteFill>
  );
};

const CRTDialog: React.FC<{ press: boolean }> = ({ press }) => (
  <div style={{ position: 'absolute', left: '18.2%', top: '9.7%', width: '63.6%', height: '43.3%', background: '#E9EEF8', borderRadius: 6, overflow: 'hidden', boxShadow: 'inset 0 0 0 3px #1B2E5C' }}>
    <div style={{ height: '22%', background: '#4DA3FF', display: 'flex', alignItems: 'center', paddingLeft: '5%', fontFamily: fonts.inter, fontWeight: 700, fontSize: 15, color: '#0B1F44' }}>Save As</div>
    <div style={{ position: 'absolute', left: '28%', right: '28%', bottom: '14%', height: '26%', borderRadius: 5, background: press ? '#2E7FDB' : '#D5DEEF', border: '2px solid #4DA3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.inter, fontWeight: 600, fontSize: 14, color: press ? '#fff' : '#0B1F44' }}>Save</div>
  </div>
);
export const SceneD: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f), d = live(f, { drift: 2, push: 0.004, seed: 3 }), press = s > 3.3 && s < 4.6;
  const sw = Math.sin(f / 22) * .6, jab = s > 5.7 ? Math.max(0, Math.sin(f * 0.95)) : Math.max(0, Math.sin(f * 0.4)) * .3;
  const crtH = 520, crtW = (crtH * 1094) / 1197;
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Viewport box={{ x: 40, y: 330, w: 1000, h: 740 }} plate="plate_room" cam={{ x: 620, y: 1150, z: 1.0 }} radius={36} shadow="0 22px 60px rgba(3,10,30,.55)">
        <LampGlow f={f} />
        <Sprite name="cat_glasses" x={330} y={1250} h={240} sy={1 + 0.025 * Math.sin(f / 16)} />
        <Puppet name="granny_peer" x={500} y={1540} h={760} cut={0.64} rot={sw + 2.4 * speak(s, 0, 5.5, f) * Math.sin(f * 0.37) + (s > 3.2 ? 1.5 * Math.sin(f / 5) * 0 : 0)} bob={-4 * speak(s, 0, 5.5, f)} breathe={0.012 * Math.sin(f / 11)} />
        <div style={{ position: 'absolute', left: 950 - crtW / 2, top: 1180 - crtH, width: crtW, height: crtH }}>
          <Img src={staticFile('img/crt.png')} style={{ width: '100%', height: '100%' }} /><CRTDialog press={press} />
        </div>
      </Viewport>
      <Viewport box={{ x: 40, y: 1100, w: 1000, h: 300 }} plate="plate_cubicle" cam={{ x: 576, y: 1000, z: 1.0 }} radius={30} shadow="0 22px 60px rgba(3,10,30,.55)">
        <ScreenTyping f={f * (s > 5.7 ? 3 : 1)} rect={[350, 600, 465, 280]} seed={7} />
        <Steam f={f} x={282} y={900} />
        <Puppet name="caller_type" x={300} y={1180} h={330} cut={0.64} rot={jab * 2.5 * Math.sin(f * 1.7)} bob={-jab * 6} breathe={0.01 * Math.sin(f / 9)} />
      </Viewport>
      <Label text="Reenactment" x={60} y={264} a={.75} size={26} />
      {s < 5.5 ? <Label text="Granny" dot={YEL} x={60} y={352} /> : <Label text="Scammer" dot="#E2543C" x={60} y={352} />}
    </AbsoluteFill>
  );
};

const MON: [number, number, number, number][] = [[345, 771, 83, 38], [747, 772, 87, 29], [195, 834, 144, 72], [832, 834, 144, 73], [3, 943, 118, 93], [1052, 943, 97, 93], [3, 1186, 43, 167], [1125, 1186, 24, 166]];
export const SceneE: React.FC = () => {
  const f = useCurrentFrame(), p = ease.inOut(at(f, 0, 170)) as number;
  const z = Math.exp(mix(p, Math.log(3.2), Math.log(1.0))), cx = mix(p, 576, 576), cy = mix(p, 880, 1024);
  return (
    <AbsoluteFill>
      <Full plate="plate_callcentre" cam={{ x: cx, y: cy, z }}>
        {MON.map(([x, y, w, h], i) => { const t0 = 70 + ((i * 53) % 90); const on = at(f, t0, 10); return <div key={i} style={{ position: 'absolute', left: x - 6, top: y - 6, width: w + 12, height: h + 12, background: '#0B1A3C', opacity: on * 0.92, borderRadius: 4 }} />; })}
      </Full>
    </AbsoluteFill>
  );
};
