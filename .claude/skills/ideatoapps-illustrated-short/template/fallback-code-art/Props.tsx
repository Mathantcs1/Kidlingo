import React from 'react';
import { PAL } from './Granny';

export const Cat: React.FC<{ s?: number; ear?: number }> = ({ s = 1, ear = 0 }) => (
  <svg width={210 * s} height={150 * s} viewBox="0 0 210 150" style={{ overflow: 'visible' }}>
    <ellipse cx="105" cy="104" rx="92" ry="42" fill="#E8964A" /><ellipse cx="150" cy="108" rx="48" ry="36" fill="#C97A33" opacity=".55" />
    <path d="M168 96 C214 90 214 40 176 30" fill="none" stroke="#E8964A" strokeWidth="18" strokeLinecap="round" />
    <circle cx="58" cy="68" r="42" fill="#F0A65A" /><path d={`M24 44 L28 ${4 - ear * 4} L58 30 Z M62 28 L90 6 L94 46 Z`} fill="#F0A65A" /><path d="M32 40 L34 14 L50 30 Z M70 30 L88 14 L88 40 Z" fill="#F3B9A0" />
    {[36, 52, 76].map(x => <path key={x} d={`M${x} 30 q4 -8 8 0`} stroke="#C97A33" strokeWidth="5" fill="none" />)}
    <ellipse cx="44" cy="68" rx="7" ry="9" fill="#1A2342" /><ellipse cx="72" cy="68" rx="7" ry="9" fill="#1A2342" /><circle cx="46" cy="64" r="2.4" fill="#fff" /><circle cx="74" cy="64" r="2.4" fill="#fff" />
    <path d="M54 82 l4 5 l4 -5 Z" fill="#E27F8A" /><path d="M58 88 q-8 10 -18 6 M58 88 q8 10 18 6" fill="none" stroke="#7A4A1C" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

// Faceless caller: dark silhouette lit by the monitor (rim light on the monitor side), headset with a status light.
export const Caller: React.FC<{ w?: number; hand?: number; jab?: number; dim?: boolean }> = ({ w = 520, hand = 0, jab = 0, dim = false }) => {
  const bob = jab * 6, hx = 300 - hand * 18, hy = 300 + hand * 60;
  return (
    <svg width={w} height={w * 1.05} viewBox="0 0 600 630" style={{ overflow: 'visible' }}>
      <rect x="100" y="20" width="400" height="260" rx="22" fill={dim ? '#0E1B3A' : '#16336B'} /><rect x="116" y="36" width="368" height="228" rx="10" fill={dim ? '#0A1530' : '#2A5CB8'} />
      {!dim && [0, 1, 2, 3, 4].map(i => <rect key={i} x="140" y={62 + i * 38} width={100 + (i * 57) % 190} height="12" rx="6" fill="#9CC0FF" opacity=".65" />)}
      <path d="M270 280 L250 330 L350 330 L330 280 Z" fill="#12306A" />
      <path d="M60 640 C60 450 140 400 220 396 L380 396 C460 400 540 450 540 640 Z" fill="#070E22" />
      <path d="M470 430 C520 470 540 540 540 640" fill="none" stroke="#6FA0FF" strokeWidth="5" opacity={dim ? .2 : .85} strokeLinecap="round" />
      <ellipse cx={300} cy={300 + bob} rx="98" ry="108" fill="#070E22" /><path d="M392 258 C402 310 380 380 330 400" fill="none" stroke="#6FA0FF" strokeWidth="5" opacity={dim ? .2 : .85} strokeLinecap="round" />
      <path d="M196 300 C196 190 400 190 404 300" fill="none" stroke="#C9D6F2" strokeWidth="12" strokeLinecap="round" />
      <rect x="170" y="280" width="42" height="84" rx="18" fill="#C9D6F2" /><path d="M190 360 C190 400 240 410 270 400" fill="none" stroke="#C9D6F2" strokeWidth="7" strokeLinecap="round" />
      <circle cx="276" cy="402" r="11" fill="#C9D6F2" /><circle cx="191" cy="286" r="5" fill={dim ? '#3a4a70' : '#FF6B4A'} />
      <rect x="40" y="520" width="520" height="40" rx="12" fill="#1B2E5C" /><rect x="150" y="488" width="300" height="36" rx="10" fill="#243C78" />
      {hand > 0 && <g transform={`translate(${hx} ${hy})`}><rect x="-52" y="-64" width="104" height="128" rx="44" fill="#0B1634" stroke="#6FA0FF" strokeWidth="4" opacity=".95" /></g>}
    </svg>
  );
};

export const Clock: React.FC<{ size?: number; sec?: number }> = ({ size = 200, sec = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="92" fill="#F4EBD8" stroke="#B98B5A" strokeWidth="10" />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1="100" y1="20" x2="100" y2={i % 3 ? 30 : 38} stroke="#1A2342" strokeWidth={i % 3 ? 4 : 6} transform={`rotate(${i * 30} 100 100)`} />)}
    <line x1="100" y1="100" x2="100" y2="34" stroke="#1A2342" strokeWidth="5" strokeLinecap="round" transform={`rotate(${sec * 6} 100 100)`} />
    <line x1="100" y1="100" x2="100" y2="58" stroke="#1A2342" strokeWidth="8" strokeLinecap="round" transform={`rotate(${sec / 2} 100 100)`} />
    <circle cx="100" cy="100" r="7" fill="#FF6B4A" />
  </svg>
);

export const CRT: React.FC<{ w?: number; press?: number }> = ({ w = 360, press = 0 }) => (
  <svg width={w} height={w * .95} viewBox="0 0 360 342" style={{ overflow: 'visible' }}>
    <rect x="10" y="10" width="340" height="250" rx="26" fill={PAL.ivory} /><rect x="10" y="10" width="340" height="250" rx="26" fill={PAL.ivorySh} clipPath="inset(0 0 0 66%)" />
    <rect x="34" y="34" width="292" height="200" rx="14" fill="#0F2A58" />
    <rect x="62" y="62" width="236" height="140" rx="8" fill="#E9EEF8" /><rect x="62" y="62" width="236" height="26" rx="8" fill="#4DA3FF" />
    <text x="74" y="82" fontFamily="Inter" fontWeight="600" fontSize="18" fill="#0B1F44">Save As</text>
    <rect x="96" y="140" width="168" height="40" rx="8" fill={press ? '#2E7FDB' : '#D5DEEF'} stroke="#4DA3FF" strokeWidth="3" /><text x="180" y="167" textAnchor="middle" fontFamily="Inter" fontWeight="600" fontSize="20" fill="#0B1F44">Save</text>
    <path d="M130 260 L110 320 L250 320 L230 260 Z" fill={PAL.ivorySh} /><rect x="90" y="316" width="180" height="22" rx="10" fill={PAL.ivory} />
  </svg>
);

export const PhoneBase: React.FC<{ s?: number; ring?: number }> = ({ s = 1, ring = 0 }) => (
  <svg width={240 * s} height={170 * s} viewBox="0 0 240 170" style={{ overflow: 'visible' }}>
    {ring > 0 && [0, 1, 2].map(i => { const q = (ring * 1.8 + i / 3) % 1; return <path key={i} d={`M${120 - (60 + q * 90)} ${30} A ${60 + q * 90} ${60 + q * 90} 0 0 1 ${120 + (60 + q * 90)} 30`} fill="none" stroke="#EAF0FA" strokeWidth="5" opacity={(1 - q) * .8} strokeLinecap="round" />; })}
    <rect x="10" y="84" width="220" height="76" rx="26" fill={PAL.ivory} /><rect x="10" y="84" width="220" height="76" rx="26" fill={PAL.ivorySh} clipPath="inset(0 0 0 66%)" />
    <circle cx="120" cy="118" r="26" fill="#2A3556" /><circle cx="120" cy="118" r="18" fill="none" stroke="#C9D2E8" strokeWidth="3" />
    <rect x="22" y="40" width="196" height="50" rx="24" fill={PAL.ivory} /><rect x="22" y="40" width="196" height="26" rx="13" fill="#FFF7E3" opacity=".8" />
  </svg>
);

export const IconWool: React.FC<{ s?: number }> = ({ s = 1 }) => <svg width={150 * s} height={150 * s} viewBox="0 0 150 150"><circle cx="70" cy="76" r="52" fill="#EE7E96" /><path d="M30 60 q40 -34 80 6 M24 86 q46 -36 92 4 M40 112 q36 -26 70 -8" fill="none" stroke="#B8506A" strokeWidth="5" /><path d="M100 110 q30 20 40 -6" fill="none" stroke="#EE7E96" strokeWidth="7" strokeLinecap="round" /></svg>;
export const IconPie: React.FC<{ s?: number }> = ({ s = 1 }) => <svg width={170 * s} height={140 * s} viewBox="0 0 170 140"><ellipse cx="85" cy="100" rx="76" ry="30" fill="#D9A84E" /><path d="M16 96 q0 -50 69 -50 q69 0 69 50 Z" fill="#F4E3B8" /><path d="M30 80 q10 -30 22 -4 q10 -34 24 -4 q12 -34 26 -2 q12 -30 24 0" fill="#FFFBEF" stroke="#E4C77E" strokeWidth="3" /><ellipse cx="85" cy="112" rx="76" ry="22" fill="#C28E37" opacity=".5" /></svg>;
export const IconBat: React.FC<{ s?: number }> = ({ s = 1 }) => <svg width={150 * s} height={170 * s} viewBox="0 0 150 170"><g transform="rotate(-32 75 85)"><rect x="52" y="6" width="48" height="104" rx="18" fill="#E9C27C" /><rect x="52" y="6" width="48" height="104" rx="18" fill="#C79A4B" clipPath="inset(0 0 0 64%)" /><rect x="66" y="108" width="20" height="54" rx="8" fill="#243A74" /></g><circle cx="122" cy="132" r="16" fill="#E2543C" /></svg>;
export const IconCard: React.FC<{ s?: number }> = ({ s = 1 }) => <svg width={190 * s} height={130 * s} viewBox="0 0 190 130"><rect x="6" y="6" width="178" height="118" rx="16" fill="#E9EEF8" /><rect x="6" y="30" width="178" height="24" fill="#243A74" /><rect x="22" y="84" width="60" height="12" rx="6" fill="#A9B6D6" /><g transform="rotate(-12 100 90)"><rect x="76" y="62" width="104" height="44" rx="8" fill="none" stroke="#E2543C" strokeWidth="5" /><text x="128" y="94" textAnchor="middle" fontFamily="Inter" fontWeight="800" fontSize="28" fill="#E2543C">FAKE</text></g></svg>;
export const IconBook: React.FC<{ s?: number; col?: string }> = ({ s = 1, col = '#4DA3FF' }) => <svg width={110 * s} height={110 * s} viewBox="0 0 110 110"><rect x="8" y="14" width="94" height="82" rx="12" fill="#13295A" stroke={col} strokeWidth="6" /><path d="M8 40 H102" stroke={col} strokeWidth="6" />{[0, 1, 2].map(i => <circle key={i} cx={30 + i * 26} cy="68" r="6" fill={col} />)}</svg>;
export const IconHeadset: React.FC<{ s?: number; col?: string }> = ({ s = 1, col = '#F5B544' }) => <svg width={110 * s} height={110 * s} viewBox="0 0 110 110"><path d="M20 66 V54 a35 35 0 0 1 70 0 V66" fill="none" stroke={col} strokeWidth="8" strokeLinecap="round" /><rect x="12" y="58" width="22" height="34" rx="10" fill="#13295A" stroke={col} strokeWidth="6" /><rect x="76" y="58" width="22" height="34" rx="10" fill="#13295A" stroke={col} strokeWidth="6" /><path d="M86 90 q0 14 -26 14" fill="none" stroke={col} strokeWidth="6" strokeLinecap="round" /></svg>;
export const IconBell: React.FC<{ s?: number; col?: string }> = ({ s = 1, col = '#5FD0A0' }) => <svg width={110 * s} height={110 * s} viewBox="0 0 110 110"><path d="M14 78 a41 38 0 0 1 82 0 Z" fill="#13295A" stroke={col} strokeWidth="6" /><rect x="8" y="78" width="94" height="14" rx="7" fill="#13295A" stroke={col} strokeWidth="6" /><circle cx="55" cy="26" r="8" fill={col} /><path d="M55 34 V40" stroke={col} strokeWidth="6" /></svg>;
