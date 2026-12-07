// Puppet rig + ambient life for plate scenes (all free compositor animation, deterministic).
import React from 'react';
import { Img, staticFile } from 'remotion';
import { SIZE } from './stage';

// Two-layer puppet: upper body (head/arms/phone) rotates about the waist cut line; lower body stays; breathing from the feet.
export const Puppet: React.FC<{ name: string; x: number; y: number; h: number; cut?: number; rot?: number; bob?: number; flip?: boolean; opacity?: number; breathe?: number; style?: React.CSSProperties }> = ({ name, x, y, h, cut = 0.62, rot = 0, bob = 0, flip, opacity = 1, breathe = 0, style }) => {
  const [iw, ih] = SIZE[name], w = (h * iw) / ih, src = staticFile(`img/${name}.png`), fl = flip ? -1 : 1;
  const img: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: w, height: h };
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity, transformOrigin: '50% 100%', transform: `scale(${fl}, ${1 + breathe})`, ...style }}>
      <Img src={src} style={{ ...img, clipPath: `inset(${(cut - 0.025) * 100}% 0 0 0)` }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: `50% ${cut * 100}%`, transform: `rotate(${rot}deg) translateY(${bob}px)` }}>
        <Img src={src} style={{ ...img, clipPath: `inset(0 0 ${(1 - cut) * 100}% 0)` }} />
      </div>
    </div>
  );
};

export const Dust: React.FC<{ f: number; box: [number, number, number, number]; n?: number; a?: number }> = ({ f, box, n = 22, a = 0.35 }) => {
  const [x0, y0, w, h] = box, r = (k: number) => { const v = Math.sin(k * 91.7) * 43758.5; return v - Math.floor(v); };
  return <>{Array.from({ length: n }).map((_, i) => {
    const x = x0 + ((r(i) * w + f * (0.35 + r(i + 9) * 0.6) + Math.sin(f / 40 + i) * 18) % w), y = y0 + ((r(i + 30) * h - f * (0.25 + r(i + 5) * 0.5) + h * 4) % h), sz = 3 + r(i + 60) * 5;
    return <div key={i} style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: sz, background: '#FFE9B8', opacity: a * (0.4 + 0.6 * Math.abs(Math.sin(f / 30 + i))) }} />;
  })}</>;
};
export const LampGlow: React.FC<{ f: number; x?: number; y?: number; r?: number }> = ({ f, x = 1030, y = 860, r = 300 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, mixBlendMode: 'screen', opacity: 0.26 + 0.07 * Math.sin(f / 13) + 0.03 * Math.sin(f / 3.1), background: 'radial-gradient(circle, rgba(255,196,110,.9) 0%, rgba(255,160,70,.35) 38%, rgba(255,160,70,0) 70%)' }} />
);
export const Steam: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <svg width="140" height="220" viewBox="0 0 140 220" style={{ position: 'absolute', left: x - 70, top: y - 210, overflow: 'visible' }}>
    {[0, 1, 2].map(i => { const t = ((f / 60) + i / 3) % 1, wob = Math.sin(t * 9 + i * 2) * 10; return <path key={i} d={`M${40 + i * 30} ${210} q ${wob} -40 0 -70 q ${-wob} -40 0 -80`} transform={`translate(0 ${-t * 40})`} fill="none" stroke="#DCE6F5" strokeWidth="7" strokeLinecap="round" opacity={(1 - t) * 0.55} />; })}
  </svg>
);
// Animated "typing" text on a screen rectangle (plate px)
export const ScreenTyping: React.FC<{ f: number; rect: [number, number, number, number]; seed?: number }> = ({ f, rect: [x, y, w, h], seed = 1 }) => {
  const rows = 7, t = f / 3;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', borderRadius: 6 }}>
      {Array.from({ length: rows }).map((_, i) => { const len = (((t * 0.9 + i * 5 + seed * 3) % 22) / 22); const full = 0.35 + ((i * 37 + seed * 11) % 50) / 100; const wd = Math.min(1, full) * (i < Math.floor((t / 9) % rows) ? 1 : len); return <div key={i} style={{ position: 'absolute', left: 18, top: 18 + i * (h / rows - 2), width: (w - 60) * wd, height: 12, borderRadius: 6, background: i % 3 === 0 ? '#9ED0FF' : '#7FB6F0', opacity: .85 }} />; })}
      <div style={{ position: 'absolute', left: 18 + ((t * 13) % (w - 80)), top: h - 40, width: 10, height: 22, background: '#EAF6FF', opacity: Math.sin(f / 5) > 0 ? 1 : 0.1 }} />
    </div>
  );
};
