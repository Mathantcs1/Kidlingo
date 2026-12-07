import React from 'react';
import { Img, staticFile } from 'remotion';
export const K = 1080 / 1152; // plate (1152x2048) -> canvas (1080x1920)
export const SIZE: Record<string, [number, number]> = {
  granny_phone: [706, 1996], granny_pat: [743, 2032], granny_peer: [899, 2038], granny_circuit: [726, 2004], caller_type: [1046, 1873], caller_face: [1044, 1718],
  cat_glasses: [1151, 928], clock: [1152, 1170], crt: [1094, 1197], prop_wool: [440, 623], prop_pie: [527, 423], prop_bat: [537, 623], prop_card: [482, 345], prop_calendar: [486, 531],
};
export type Box = { x: number; y: number; w: number; h: number };
export type Cam = { x: number; y: number; z: number };
// A plate (the background) shown through a viewport box, with a camera (centre in plate px, zoom 1 = plate width fills canvas).
export const Viewport: React.FC<{ box: Box; plate: string; cam: Cam; radius?: number; shadow?: string; children?: React.ReactNode; tint?: string }> = ({ box, plate, cam, radius = 0, shadow, children, tint }) => (
  <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, overflow: 'hidden', borderRadius: radius, boxShadow: shadow, background: '#0B1F44' }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1152, height: 2048, transformOrigin: '0 0', transform: `translate(${box.w / 2 - cam.x * K * cam.z}px, ${box.h / 2 - cam.y * K * cam.z}px) scale(${K * cam.z})` }}>
      <Img src={staticFile(`img/${plate}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: 1152, height: 2048 }} />
      {children}
      {tint && <div style={{ position: 'absolute', inset: 0, background: tint }} />}
    </div>
  </div>
);
// A cut-out sprite positioned in plate px by its feet (bottom-centre), height h, with optional lean/scale pulses.
export const Sprite: React.FC<{ name: string; x: number; y: number; h: number; rot?: number; sx?: number; sy?: number; flip?: boolean; opacity?: number; origin?: string; style?: React.CSSProperties }> = ({ name, x, y, h, rot = 0, sx = 1, sy = 1, flip, opacity = 1, origin = '50% 100%', style }) => {
  const [iw, ih] = SIZE[name], w = (h * iw) / ih;
  return <Img src={staticFile(`img/${name}.png`)} style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity, transformOrigin: origin, transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * sx}, ${sy})`, ...style }} />;
};
export const Full: React.FC<{ plate: string; cam: Cam; children?: React.ReactNode; tint?: string }> = ({ plate, cam, children, tint }) => <Viewport box={{ x: 0, y: 0, w: 1080, h: 1920 }} plate={plate} cam={cam} children={children} tint={tint} />;
