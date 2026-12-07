import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { Ground, at, ease, mix } from '../../kit';
import { SceneA, SceneB, SceneC, SceneD, SceneE } from './p1s';
import { Scene21, Scene22, Scene23, Scene24, SceneRoom2 } from './p2s';
import { SceneMap } from './p3';
import { Captions } from './Captions';

const NAVY = '#0B1F44', fps = 24, F = (s: number) => Math.round(s * fps);
type Join = { kind: 'iris'; x: number; y: number } | { kind: 'push'; dir: 'left' | 'up' } | null;
const JoinIn: React.FC<{ join: Join; dur?: number; children: React.ReactNode }> = ({ join, dur = 12, children }) => {
  const f = useCurrentFrame(); if (!join) return <>{children}</>;
  const p = ease.inOut(at(f, 0, dur)) as number;
  if (p >= 1) return <>{children}</>;
  if (join.kind === 'iris') return <AbsoluteFill style={{ clipPath: `circle(${mix(p, 0, 1700)}px at ${join.x}px ${join.y}px)` }}>{children}</AbsoluteFill>;
  const tx = join.dir === 'left' ? `translateX(${mix(p, 1080, 0)}px)` : `translateY(${mix(p, 1920, 0)}px)`;
  return <AbsoluteFill style={{ transform: tx }}>{children}</AbsoluteFill>;
};

const SCENES: { a: number; b: number; C: React.FC; join: Join }[] = [
  { a: 0, b: 8.55, C: SceneA, join: null },
  { a: 8.55, b: 13.1, C: SceneB, join: { kind: 'iris', x: 850, y: 510 } },
  { a: 13.1, b: 16.6, C: SceneC, join: { kind: 'push', dir: 'left' } },
  { a: 16.6, b: 24.7, C: SceneD, join: { kind: 'iris', x: 540, y: 880 } },
  { a: 24.7, b: 33.0, C: SceneE, join: { kind: 'iris', x: 540, y: 1250 } },
  { a: 33.0, b: 39.4, C: Scene21, join: { kind: 'push', dir: 'up' } },
  { a: 39.4, b: 46.5, C: Scene22, join: { kind: 'push', dir: 'left' } },
  { a: 46.5, b: 58.7, C: Scene23, join: { kind: 'iris', x: 800, y: 760 } },
  { a: 58.7, b: 67.5, C: Scene24, join: { kind: 'iris', x: 540, y: 500 } },
  { a: 67.5, b: 94.9, C: SceneMap, join: { kind: 'iris', x: 540, y: 1000 } },
  { a: 94.9, b: 108.6, C: SceneRoom2, join: { kind: 'push', dir: 'left' } },
];
const J = 12;
export const Film: React.FC = () => (
  <AbsoluteFill>
    <Ground color={NAVY} />
    {SCENES.map((s, i) => (
      <Sequence key={i} from={F(s.a)} durationInFrames={F(s.b) - F(s.a) + (i < SCENES.length - 1 ? J : 0)}>
        <JoinIn join={s.join} dur={J}><AbsoluteFill><s.C /></AbsoluteFill></JoinIn>
      </Sequence>
    ))}
    <Captions />
  </AbsoluteFill>
);
export const duration = F(108.6);
export const JOINS = SCENES.slice(1).map(s => ({ at: F(s.a), len: J }));
