// Granny: layered vector character with real shading (flat shapes, 3 tones per material, a rim-light side), no outlines-only look.
import React from 'react';

export const PAL = {
  skin: '#F1C6A4', skinSh: '#D9A07F', blush: '#E79A86', hair: '#D5D9E2', hairSh: '#AEB4C4', frame: '#D9A441', frameSh: '#A9761F',
  cardi: '#2E8D9B', cardiSh: '#1F6670', cardiHi: '#4DB3C0', blouse: '#F4EBD8', chair: '#C4513A', chairSh: '#8F3626', chairHi: '#E27158',
  ivory: '#F3E9D2', ivorySh: '#CDBE9F', ink: '#1A2342', navy: '#0B1F44', yarn: '#F0A65A',
};

export const Granny: React.FC<{ talk?: number; blink?: number; phone?: boolean; glasses?: boolean; tint?: string; hand?: number; w?: number }> = ({ talk = 0, blink = 0, phone = true, glasses = true, tint, hand = 0, w = 620 }) => {
  const P = tint ? { ...PAL, skin: tint, skinSh: tint, hair: tint, hairSh: tint, cardi: tint, cardiSh: tint, cardiHi: tint, blouse: tint, chair: tint, chairSh: tint, chairHi: tint, ivory: tint, ivorySh: tint, frame: tint, frameSh: tint, blush: tint, yarn: tint } : PAL;
  const mouthOpen = 6 + talk * 16;
  return (
    <svg width={w} height={w * 1.3} viewBox="0 0 620 806" style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id="bodyClip"><path d="M150 800 C130 600 170 500 250 470 L370 470 C450 500 490 600 470 800 Z" /></clipPath>
        <clipPath id="headClip"><ellipse cx="310" cy="300" rx="98" ry="112" /></clipPath>
      </defs>
      {/* chair */}
      <rect x="70" y="250" width="480" height="520" rx="120" fill={P.chair} />
      <rect x="70" y="250" width="480" height="520" rx="120" fill={P.chairSh} clipPath="inset(0 0 0 62%)" />
      <path d="M92 330 C92 270 150 240 210 240" fill="none" stroke={P.chairHi} strokeWidth="10" strokeLinecap="round" opacity=".7" />
      <rect x="30" y="520" width="150" height="270" rx="64" fill={P.chair} /><rect x="440" y="520" width="150" height="270" rx="64" fill={P.chairSh} />
      <rect x="40" y="520" width="40" height="20" rx="10" fill={P.chairHi} opacity=".7" />
      {/* body */}
      <path d="M150 800 C130 600 170 500 250 470 L370 470 C450 500 490 600 470 800 Z" fill={P.cardi} />
      <g clipPath="url(#bodyClip)"><rect x="360" y="440" width="140" height="380" fill={P.cardiSh} /><rect x="130" y="440" width="26" height="380" fill={P.cardiHi} opacity=".6" />
        {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${200 + i * 14} 500 L${196 + i * 14} 800`} stroke={P.cardiSh} strokeWidth="2" opacity=".35" />)}</g>
      <path d="M270 470 L310 560 L350 470 Z" fill={P.blouse} />
      <path d="M310 560 L310 800" stroke={P.cardiSh} strokeWidth="3" />
      {[610, 660, 710].map(y => <circle key={y} cx="296" cy={y} r="8" fill={P.blouse} />)}
      {/* neck + head */}
      <rect x="276" y="394" width="68" height="90" rx="24" fill={P.skinSh} />
      <ellipse cx="310" cy="300" rx="98" ry="112" fill={P.skin} />
      <g clipPath="url(#headClip)"><ellipse cx="372" cy="318" rx="70" ry="120" fill={P.skinSh} opacity=".35" /></g>
      <ellipse cx="212" cy="312" rx="16" ry="26" fill={P.skin} /><ellipse cx="408" cy="312" rx="16" ry="26" fill={P.skinSh} />
      <ellipse cx="256" cy="344" rx="24" ry="14" fill={P.blush} opacity=".45" /><ellipse cx="364" cy="344" rx="24" ry="14" fill={P.blush} opacity=".45" />
      {/* hair + bun */}
      <path d="M212 290 C204 190 270 170 310 172 C360 170 420 200 408 290 C392 236 340 222 310 224 C270 224 226 244 212 290 Z" fill={P.hair} />
      <path d="M330 182 C380 192 410 230 408 290 C396 244 366 224 330 224 Z" fill={P.hairSh} opacity=".7" />
      <circle cx="310" cy="150" r="46" fill={P.hair} /><path d="M310 106 C340 110 356 140 350 168 C340 146 324 138 310 136 Z" fill={P.hairSh} />
      <path d="M270 168 C290 150 330 150 350 168" fill="none" stroke="#fff" strokeWidth="5" opacity=".55" strokeLinecap="round" />
      {/* brows, eyes */}
      <path d="M252 276 q22 -12 44 0" fill="none" stroke={P.hairSh} strokeWidth="7" strokeLinecap="round" /><path d="M324 276 q22 -12 44 0" fill="none" stroke={P.hairSh} strokeWidth="7" strokeLinecap="round" />
      {[274, 346].map(x => <g key={x}><ellipse cx={x} cy="304" rx="14" ry={14 * (1 - blink)} fill="#fff" /><circle cx={x + 1} cy="304" r={7 * (1 - blink * .9)} fill={P.ink} /><circle cx={x + 4} cy="300" r="2.4" fill="#fff" opacity={1 - blink} /></g>)}
      {/* glasses */}
      {glasses && <g><circle cx="274" cy="304" r="34" fill="#fff" opacity=".13" /><circle cx="346" cy="304" r="34" fill="#fff" opacity=".13" />
        <circle cx="274" cy="304" r="34" fill="none" stroke={P.frame} strokeWidth="7" /><circle cx="346" cy="304" r="34" fill="none" stroke={P.frame} strokeWidth="7" />
        <path d="M308 300 q2 -8 4 0" fill="none" stroke={P.frame} strokeWidth="6" /><path d="M240 300 L214 296 M380 300 L406 296" stroke={P.frame} strokeWidth="6" strokeLinecap="round" />
        <path d="M254 286 q12 -12 28 -8" fill="none" stroke="#fff" strokeWidth="5" opacity=".7" strokeLinecap="round" /><path d="M326 286 q12 -12 28 -8" fill="none" stroke="#fff" strokeWidth="5" opacity=".7" strokeLinecap="round" /></g>}
      {/* nose, mouth */}
      <path d="M312 318 q-10 22 4 28" fill="none" stroke={P.skinSh} strokeWidth="5" strokeLinecap="round" />
      <path d={`M280 372 Q310 ${376 + mouthOpen} 340 372 Q310 ${372 + mouthOpen * .5} 280 372 Z`} fill={mouthOpen > 10 ? '#8F3A3A' : '#C96A5E'} stroke="#B35348" strokeWidth="3" strokeLinejoin="round" />
      <path d="M232 340 q6 8 4 18 M388 340 q-6 8 -4 18" fill="none" stroke={P.skinSh} strokeWidth="3" strokeLinecap="round" opacity=".6" />
      {/* arm + corded phone handset at the ear */}
      {phone && <g>
        <path d="M430 500 C500 520 520 430 478 340" fill="none" stroke={P.cardi} strokeWidth="64" strokeLinecap="round" />
        <path d="M430 500 C500 520 520 430 478 340" fill="none" stroke={P.cardiSh} strokeWidth="64" strokeLinecap="round" clipPath="inset(0 0 0 64%)" opacity=".6" />
        <ellipse cx="456" cy="318" rx="22" ry="26" fill={P.skin} />
        <rect x="428" y="236" width="44" height="176" rx="22" fill={P.ivory} /><rect x="458" y="236" width="14" height="176" rx="7" fill={P.ivorySh} />
        <rect x="410" y="214" width="72" height="50" rx="22" fill={P.ivory} /><rect x="410" y="384" width="72" height="50" rx="22" fill={P.ivory} />
        <path d="M446 432 C470 470 470 530 540 560 S560 700 500 740" fill="none" stroke={P.ivorySh} strokeWidth="8" strokeLinecap="round" strokeDasharray="2 12" />
      </g>}
      {!phone && <g><circle cx="230" cy="690" r="52" fill={P.yarn} /><path d="M190 670 q40 -30 80 0 M186 700 q44 -30 88 4" fill="none" stroke="#C97B2C" strokeWidth="4" />
        <path d="M250 660 L470 560 M262 690 L480 600" stroke={P.ivory} strokeWidth="8" strokeLinecap="round" /></g>}
    </svg>
  );
};

// Circuit overlay: traces + nodes clipped to the granny silhouette, drawn over a dark-blue tinted Granny.
export const CircuitLayer: React.FC<{ w?: number; draw?: number }> = ({ w = 620, draw = 1 }) => {
  const r = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const traces = Array.from({ length: 26 }).map((_, i) => { const x0 = 120 + r(i) * 380, y0 = 120 + r(i + 40) * 640, x1 = 120 + r(i + 80) * 380, y1 = 120 + r(i + 120) * 640; return { x0, y0, x1, y1, i }; });
  return (
    <svg width={w} height={w * 1.3} viewBox="0 0 620 806" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <defs><clipPath id="sil"><ellipse cx="310" cy="300" rx="98" ry="112" /><circle cx="310" cy="150" r="46" /><path d="M150 800 C130 600 170 500 250 470 L370 470 C450 500 490 600 470 800 Z" /><rect x="70" y="250" width="480" height="520" rx="120" /><rect x="30" y="520" width="150" height="270" rx="64" /><rect x="440" y="520" width="150" height="270" rx="64" /></clipPath></defs>
      <g clipPath="url(#sil)" opacity={draw}>
        {traces.map(t => <g key={t.i}><path d={`M${t.x0} ${t.y0} H${t.x1} V${t.y1}`} fill="none" stroke="#4DA3FF" strokeWidth="3.5" opacity=".75" /><circle cx={t.x1} cy={t.y1} r="7" fill="#9CCBFF" /><circle cx={t.x0} cy={t.y0} r="4" fill="#4DA3FF" /></g>)}
        <ellipse cx="310" cy="300" rx="98" ry="112" fill="none" stroke="#9CCBFF" strokeWidth="5" /><path d="M150 800 C130 600 170 500 250 470 L370 470 C450 500 490 600 470 800 Z" fill="none" stroke="#9CCBFF" strokeWidth="5" />
      </g>
    </svg>
  );
};
export const CircuitGranny: React.FC<{ w?: number; draw?: number; talk?: number }> = ({ w = 620, draw = 1, talk = 0 }) => (
  <div style={{ position: 'relative', width: w, height: w * 1.3 }}><Granny w={w} tint="#0F2C5C" talk={talk} /><CircuitLayer w={w} draw={draw} /></div>
);
