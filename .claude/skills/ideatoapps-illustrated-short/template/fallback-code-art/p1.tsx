import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { at, mix, ease, approach, settle, live, fonts, Words, accel, creep } from '../../kit';
import { Granny, CircuitGranny, PAL } from './art/Granny';
import { Cat, Caller, Clock, CRT, PhoneBase } from './art/Props';
import { Panel, Chip, lerpBox, RoomBack, SideTable, Glasses, NAVY, INK, BLUE, RED, YEL } from './ui';

const sec = (f: number) => f / 24;
const talkAt = (s: number, a: number, b: number) => (s >= a && s <= b ? Math.abs(Math.sin(s * 11)) * .9 : 0);
const blinkAt = (f: number) => (f % 74 > 70 ? 1 : 0);

// A: 0.00-8.55  split call -> room grows, caller becomes a picture-in-picture
export const SceneA: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f);
  const grow = ease.inOut(at(f, 90, 28)) as number;
  const top = lerpBox(grow, { x: 40, y: 330, w: 1000, h: 650 }, { x: 40, y: 330, w: 1000, h: 1070 });
  const cal = lerpBox(grow, { x: 40, y: 1010, w: 1000, h: 390 }, { x: 706, y: 360, w: 300, h: 300 });
  const gl = s < 3.75;
  const d = live(f, { drift: 3, push: 0.004, seed: 2 });
  const pat = at(f, 100, 70), patMove = Math.sin(pat * Math.PI * 6) * 8 * (pat > 0 && pat < 1 ? 1 : 0);
  const gs = mix(grow, .86, 1.1);
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Panel box={top}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1000, height: '100%' }}>
          <RoomBack H={1070} wall={at(f, 90, 24)}>
            <SideTable left={680} bottom={80} />
            <div style={{ position: 'absolute', left: 700, bottom: 246 }}><PhoneBase s={.9} /></div>
            {!gl && <div style={{ position: 'absolute', left: 770, bottom: 241, opacity: at(f, 92, 10) }}><Glasses s={.9} /></div>}
            {!gl && <div style={{ position: 'absolute', left: 718, bottom: 232 + 5, opacity: at(f, 92, 10) }}><Cat s={.75} ear={Math.sin(s * 6) > .6 ? 1 : 0} /></div>}
            <div style={{ position: 'absolute', left: 120, bottom: 28, transform: `scale(${gs})`, transformOrigin: '50% 100%' }}>
              <Granny w={560} glasses={gl} talk={talkAt(s, 3.75, 8.34)} blink={blinkAt(f)} />
              {!gl && <div style={{ position: 'absolute', left: 140, top: 70 + patMove, opacity: at(f, 98, 8), width: 60, height: 60, borderRadius: 30, background: PAL.skin }} />}
            </div>
          </RoomBack>
        </div>
      </Panel>
      <Panel box={cal} bg="#0A1634" r={mix(grow, 40, 30)} lvl={5}>
        <div style={{ position: 'absolute', left: '50%', top: '52%', transform: `translate(-50%,-50%) scale(${mix(grow, 1, .58)})` }}><Caller w={420} jab={Math.max(0, Math.sin(s * 14)) * (s < 3.6 ? .6 : .3)} /></div>
      </Panel>
      <Chip text="Reenactment" color="#9FB3D9" x={60} y={268} a={.7} />
      {s < 3.6 && <Chip text="Scammer" color={RED} x={60} y={mix(grow, 1030, 1030)} a={at(f, 2, 6)} />}
      {s >= 3.8 && <Chip text="Granny" color={YEL} x={60} y={350} a={at(f, 92, 6)} />}
    </AbsoluteFill>
  );
};

// B: 8.55-13.10  scammer face in hand, wall clock spins and the camera pushes into it
export const SceneB: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f);
  const hand = at(f, 5, 20), push = at(f, 56, 40, ease.inOut);
  const k = mix(push, 1, 1.45), sp = s * s * 40;
  return (
    <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: '50% 38%' }}>
      <div style={{ position: 'absolute', left: 90, top: 500 }}><Caller w={900} hand={hand} /></div>
      <div style={{ position: 'absolute', left: 700, top: 330, filter: 'drop-shadow(0 14px 22px rgba(3,10,30,.45))' }}><Clock size={230} sec={sp} /></div>
    </AbsoluteFill>
  );
};

// C: 13.10-16.60  the reveal: the drawing tears like paper, a circuit granny behind it
export const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const sp = approach(f, 11, 7), jag = 'polygon(50% 0%, 53% 7%, 47% 14%, 54% 22%, 46% 30%, 53% 38%, 47% 46%, 54% 54%, 46% 62%, 53% 70%, 47% 78%, 54% 86%, 49% 100%';
  const zoom = mix(settle(f, 0, 14), 1.12, 1);
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <div style={{ position: 'absolute', left: 200, top: 560, opacity: at(f, 10, 8) }}><CircuitGranny w={680} draw={at(f, 12, 20)} talk={.3} /></div>
      {[0, 1].map(side => (
        <div key={side} style={{ position: 'absolute', left: 200, top: 560, width: 680, height: 884, clipPath: side ? `${jag}, 100% 100%, 100% 0%)` : `${jag}, 0% 100%, 0% 0%)`, transform: `translateX(${(side ? 1 : -1) * sp * 150}px) rotate(${(side ? 1 : -1) * sp * 3.5}deg)`, filter: 'drop-shadow(0 18px 30px rgba(3,10,30,.5))' }}>
          <Granny w={680} talk={talkAt(sec(f), 0, .5)} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: fonts.inter, fontWeight: 580, fontSize: 150, letterSpacing: '-0.03em', color: INK }}>
        <Words text="She's not real" start={26} arrive="rise" gap={4} style={{ color: INK }} />
      </div>
    </AbsoluteFill>
  );
};

// D: 16.60-24.70  circuit folds back into her; old monitor; he jabs the keyboard
export const SceneD: React.FC = () => {
  const f = useCurrentFrame(), s = sec(f);
  const fold = ease.inOut(at(f, 0, 20)) as number, push = at(f, 100, 70);
  const press = s > 3.3 && s < 4.5 ? 1 : 0;
  const d = live(f, { drift: 3, push: 0.005, seed: 3 });
  return (
    <AbsoluteFill style={{ transform: d.transform }}>
      <Panel box={{ x: 40, y: 330, w: 1000, h: 740 }}>
        <RoomBack H={740}>
          <div style={{ position: 'absolute', left: 560, bottom: 250 }}><CRT w={380} press={press} /></div>
          <div style={{ position: 'absolute', left: 60, bottom: 28 }}>
            <Granny w={520} phone={false} talk={talkAt(s, 0, 5.49)} blink={blinkAt(f)} />
            {fold < 1 && <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - fold, transform: `scale(${mix(fold, 1.08, 1)})` }}><CircuitGranny w={520} draw={1 - fold} /></div>}
          </div>
        </RoomBack>
      </Panel>
      <Panel box={{ x: 40, y: 1100, w: 1000, h: 300 }} bg="#0A1634" lvl={5}>
        <div style={{ position: 'absolute', left: '50%', top: '66%', transform: 'translate(-50%,-50%) scale(.9)' }}><Caller w={420} jab={s > 5.7 ? Math.max(0, Math.sin(s * 24)) : Math.max(0, Math.sin(s * 9)) * .25} /></div>
      </Panel>
      <Chip text="Reenactment" color="#9FB3D9" x={60} y={268} a={.7} />
      {s < 5.5 ? <Chip text="Granny" color={YEL} x={60} y={350} /> : <Chip text="Scammer" color={RED} x={60} y={350} />}
    </AbsoluteFill>
  );
};

// E: 24.70-33.00  pull back from his cubicle into rows of call-centre desks (perspective), headsets lit, a few go dark
export const SceneE: React.FC = () => {
  const f = useCurrentFrame();
  const p = ease.inOut(at(f, 0, 160)) as number;
  const z = Math.exp(mix(p, Math.log(3.0), Math.log(1.0))), tilt = mix(p, 14, 56), dark = at(f, 70, 110);
  const rows = 9, cols = 5, cells: React.ReactNode[] = [];
  for (let r = rows - 1; r >= 0; r--) for (let c = 0; c < cols; c++) {
    const id = r * cols + c, hero = r === 3 && c === 2, thr = ((id * 37) % 23) / 23;
    const on = hero ? dark < .97 : thr > dark * .9;
    cells.push(<div key={id} style={{ position: 'absolute', left: 30 + c * 205 + (r % 2) * 50, top: 300 + r * 200, filter: on ? 'none' : 'brightness(.8)' }}>
      <Caller w={190} dim={!on} />
      <div style={{ position: 'absolute', left: 10, right: 10, bottom: -14, height: 14, borderRadius: 7, background: on ? 'rgba(79,138,255,.35)' : 'rgba(9,20,46,.8)' }} /></div>);
  }
  return (
    <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: '50% 38%' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '565px 1010px', transform: `rotateX(${tilt}deg) scale(${z}) translateY(${mix(p, 0, -140)}px)`, transformStyle: 'preserve-3d' as any }}>{cells}</div>
    </AbsoluteFill>
  );
};
