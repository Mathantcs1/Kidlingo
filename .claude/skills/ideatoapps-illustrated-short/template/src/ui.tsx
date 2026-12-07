import React from 'react';
import { fonts, softShadow, mix } from '../../kit';
export const NAVY = '#0B1F44', INK = '#EAF0FA', BLUE = '#4DA3FF', AMB = '#F5B544', GRN = '#5FD0A0', ACC = '#FF6B4A', RED = '#FF8A8A', YEL = '#FFD27A';
export type Box4 = { x: number; y: number; w: number; h: number };
export const lerpBox = (p: number, a: Box4, b: Box4): Box4 => ({ x: mix(p, a.x, b.x), y: mix(p, a.y, b.y), w: mix(p, a.w, b.w), h: mix(p, a.h, b.h) });
export const Panel: React.FC<{ box: Box4; bg?: string; r?: number; children?: React.ReactNode; lvl?: number }> = ({ box, bg = '#183A73', r = 40, children, lvl = 4 }) => (
  <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: r, overflow: 'hidden', background: bg, boxShadow: softShadow(lvl, NAVY) }}>{children}</div>
);
export const Chip: React.FC<{ text: string; color: string; x: number; y: number; a?: number }> = ({ text, color, x, y, a = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, padding: '10px 22px', borderRadius: 999, background: 'rgba(7,21,48,.92)', border: `3px solid ${color}`, color, fontFamily: fonts.inter, fontWeight: 600, fontSize: 32, opacity: a, letterSpacing: '0.01em' }}>{text}</div>
);
// Room interior (design box 1000 x 1080, bottom aligned by the panel)
export const RoomBack: React.FC<{ children?: React.ReactNode; H?: number; wall?: number }> = ({ children, H = 1080, wall = 1 }) => (
  <div style={{ position: 'absolute', left: 0, bottom: 0, width: 1000, height: H }}>
    <div style={{ position: 'absolute', inset: 0, background: '#1B427E' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 260, background: '#10295A' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 258, height: 8, background: '#2C5CA6' }} />
    <div style={{ position: 'absolute', left: 90, top: H > 900 ? 150 : 44, width: 250, height: 320, opacity: wall, borderRadius: 18, background: '#0E2754', border: '12px solid #E9DFC6' }}>
      <div style={{ position: 'absolute', left: 150, top: 40, width: 70, height: 70, borderRadius: 40, background: '#F6E7B4' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, height: 10, background: '#E9DFC6' }} /><div style={{ position: 'absolute', top: 0, bottom: 0, left: 112, width: 10, background: '#E9DFC6' }} />
    </div>
    <div style={{ position: 'absolute', left: 560, top: H > 900 ? 200 : 70, width: 240, height: 170, borderRadius: 10, background: '#E9DFC6', opacity: wall }}><div style={{ position: 'absolute', inset: 14, background: '#2F6EA6' }}><div style={{ position: 'absolute', left: 30, bottom: 0, width: 80, height: 60, background: '#244F7E' }} /><div style={{ position: 'absolute', left: 100, bottom: 0, width: 110, height: 90, background: '#1D4270' }} /></div></div>
    <div style={{ position: 'absolute', left: 90, bottom: 70, width: 720, height: 90, borderRadius: '50%', background: '#7A3A52' }} />
    <div style={{ position: 'absolute', left: 140, bottom: 90, width: 620, height: 50, borderRadius: '50%', background: '#9B4A66' }} />
    {children}
  </div>
);
export const SideTable: React.FC<{ left: number; bottom: number }> = ({ left, bottom }) => (
  <>
    <div style={{ position: 'absolute', left, bottom: bottom + 125, width: 250, height: 22, borderRadius: 10, background: '#B98B5A' }} />
    <div style={{ position: 'absolute', left: left + 24, bottom, width: 16, height: 130, background: '#8A6238' }} /><div style={{ position: 'absolute', left: left + 210, bottom, width: 16, height: 130, background: '#8A6238' }} />
  </>
);
export const Glasses: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={110 * s} height={44 * s} viewBox="0 0 110 44"><circle cx="28" cy="22" r="17" fill="#fff" opacity=".13" stroke="#D9A441" strokeWidth="5" /><circle cx="82" cy="22" r="17" fill="#fff" opacity=".13" stroke="#D9A441" strokeWidth="5" /><path d="M45 20 q10 -8 20 0" fill="none" stroke="#D9A441" strokeWidth="5" /></svg>
);
