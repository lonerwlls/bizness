// «Лето у бабушки» — ПРОБА нового вида (3.12.2026, по разбору docs/viral_ref_chlor.md):
// свет из источника, объём (градиенты, блики, тени), фактура, цветокоррекция, глубина,
// физика (тюль на пружинах, порыв ветра с дождём, пар, пламя), вид от первого лица, субтитры внизу.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { AnimeChar } from "../esport/anime";
import { Edit, Shot, clamp } from "../salary/kit";
import { Fonts } from "../alone/warm";
import { BOY, GRAN, Dots } from "./full";
import { VOICE } from "./voice_ru";

const W = 1080, H = 1920, FPS = 30;
export const T0 = 35.85; // с какой секунды озвучки начинается проба
export const WT = (i: number) => Math.round((VOICE.words[i].t - T0) * FPS);
export const LUX_END = Math.round((45.85 - T0) * FPS);
export const AUDIO_END = 45.5; // дальше начинается «Лето кончается»
export const A_AT = WT(80) - 1; // «Ночью» — окно
export const L = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
const R = (k: string) => random("lux" + k);
const INK = "#1a1018";
const Gran: React.FC<React.ComponentProps<typeof AnimeChar>> = (p) => (
  <g><AnimeChar {...p} /><Dots x={p.x} y={p.y} s={p.s ?? 1} /></g>
);

// ---------- события ----------
const ZAP = WT(81);          // «гроза» — молния
const GUST = ZAP + 34;       // порыв ветра доходит до окна (гром позже вспышки)
export const B_AT = WT(84) - 1;     // «грома» — мальчик
export const ZAP2 = B_AT + 3;       // молния прямо над домом
export const C_AT = WT(85) - 1;     // «Бабушка садится»
const ZAP3 = C_AT + 52;      // дальняя зарница
export const D_AT = WT(91) - 1;     // «пока ты не уснёшь»
const FL = [1, 0.25, 0.95, 0.15, 0.55, 0.1, 0.3, 0.06, 0.02, 0];
const flashAt = (f: number, z: number, a = 1) => (f >= z && f < z + FL.length ? FL[f - z] * a : 0);
export const lightning = (f: number) => Math.max(flashAt(f, ZAP), flashAt(f, ZAP2, 0.8), flashAt(f, ZAP3, 0.3));
const wind = (f: number) =>
  0.3 + 0.12 * Math.sin(f / 6.3) + 0.08 * Math.sin(f / 2.7 + 1) +
  (f >= GUST - 18 && f < GUST ? ((f - GUST + 18) / 18) * 0.5 : 0) +
  (f >= GUST ? 2.6 * Math.exp(-(f - GUST) / 11) : 0) +
  (f >= ZAP2 + 4 ? 1.2 * Math.exp(-(f - ZAP2 - 4) / 10) : 0);
/** пружина: отклонение тюля/листвы от ветра, с раскачкой и затуханием */
const spring = (f: number, seed: number, amp = 60, k = 0.06, c = 0.13) => {
  let x = 0, v = 0;
  for (let g = 0; g <= f; g++) {
    const F = wind(g) * (0.7 + 0.3 * Math.sin(seed * 1.7 + g / 9)) * amp;
    v += k * (F - x) - c * v;
    x += v;
  }
  return x;
};
export const flick = (f: number) => 1 + 0.07 * Math.sin(f * 1.9) + 0.05 * Math.sin(f * 4.3 + 1) + 0.04 * (R("fl" + f) - 0.5);

// ---------- общий «материал»: градиенты ----------
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="logG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7a5232" /><stop offset="0.35" stopColor="#5e3c22" /><stop offset="0.85" stopColor="#3a2414" /><stop offset="1" stopColor="#1e120a" />
    </linearGradient>
    <linearGradient id="frameG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#e8dcc4" /><stop offset="0.5" stopColor="#cfc2a8" /><stop offset="1" stopColor="#9a8c74" />
    </linearGradient>
    <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#060a18" /><stop offset="0.7" stopColor="#141c36" /><stop offset="1" stopColor="#262e4a" />
    </linearGradient>
    <linearGradient id="cloudG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#262d48" /><stop offset="1" stopColor="#10142a" />
    </linearGradient>
    <linearGradient id="roadG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1a1a22" /><stop offset="1" stopColor="#2a221a" />
    </linearGradient>
    <linearGradient id="sillG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#b8a688" /><stop offset="1" stopColor="#d8c8a8" />
    </linearGradient>
    <linearGradient id="mugG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#b8bcc8" /><stop offset="0.22" stopColor="#ffffff" /><stop offset="0.5" stopColor="#e4e6ee" /><stop offset="0.85" stopColor="#8a90a0" /><stop offset="1" stopColor="#5a6070" />
    </linearGradient>
    <linearGradient id="potG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#e08a5a" /><stop offset="0.3" stopColor="#c8683e" /><stop offset="1" stopColor="#6a2e1a" />
    </linearGradient>
    <radialGradient id="leafG" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stopColor="#7ab060" /><stop offset="0.55" stopColor="#4a8a3a" /><stop offset="0.62" stopColor="#3a5a28" /><stop offset="0.7" stopColor="#4a8a3a" /><stop offset="1" stopColor="#2a5a22" />
    </radialGradient>
    <radialGradient id="flameG" cx="0.5" cy="0.7" r="0.6">
      <stop offset="0" stopColor="#fffbe8" /><stop offset="0.4" stopColor="#ffd870" /><stop offset="1" stopColor="#ff8a20" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="glassG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" /><stop offset="0.2" stopColor="#ffffff" stopOpacity="0.08" /><stop offset="0.8" stopColor="#ffffff" stopOpacity="0.05" /><stop offset="1" stopColor="#ffffff" stopOpacity="0.35" />
    </linearGradient>
    <linearGradient id="brassG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#8a6a2a" /><stop offset="0.3" stopColor="#f0d080" /><stop offset="0.6" stopColor="#b89040" /><stop offset="1" stopColor="#5a4018" />
    </linearGradient>
    <linearGradient id="pillowG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#e8e2d8" /><stop offset="1" stopColor="#a8a098" />
    </linearGradient>
    <linearGradient id="skinG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#f6d2b0" /><stop offset="0.6" stopColor="#e0aa88" /><stop offset="1" stopColor="#a8705a" />
    </linearGradient>
    <linearGradient id="oldSkinG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#f0c8a8" /><stop offset="0.6" stopColor="#d4a084" /><stop offset="1" stopColor="#9a6a54" />
    </linearGradient>
    <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3a2616" /><stop offset="1" stopColor="#1e140c" />
    </linearGradient>
    <pattern id="lace" width="34" height="34" patternUnits="userSpaceOnUse">
      <circle cx="17" cy="17" r="9" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.55" />
      <circle cx="17" cy="17" r="3" fill="#ffffff" opacity="0.5" />
      <circle cx="0" cy="0" r="4" fill="#ffffff" opacity="0.4" /><circle cx="34" cy="34" r="4" fill="#ffffff" opacity="0.4" />
      <circle cx="34" cy="0" r="4" fill="#ffffff" opacity="0.4" /><circle cx="0" cy="34" r="4" fill="#ffffff" opacity="0.4" />
    </pattern>
    <pattern id="rug" width="120" height="120" patternUnits="userSpaceOnUse">
      <rect width="120" height="120" fill="#7a1a22" />
      <path d="M 60,8 L 112,60 L 60,112 L 8,60 Z" fill="#a8323a" stroke="#e8c070" strokeWidth="4" />
      <path d="M 60,34 L 86,60 L 60,86 L 34,60 Z" fill="#1e2a5a" />
      <circle cx="60" cy="60" r="7" fill="#e8c070" />
      <circle cx="0" cy="0" r="10" fill="#e8c070" opacity="0.8" /><circle cx="120" cy="120" r="10" fill="#e8c070" opacity="0.8" />
      <circle cx="120" cy="0" r="10" fill="#e8c070" opacity="0.8" /><circle cx="0" cy="120" r="10" fill="#e8c070" opacity="0.8" />
    </pattern>
    <pattern id="knit" width="22" height="22" patternUnits="userSpaceOnUse">
      <rect width="22" height="22" fill="#5a6a98" />
      <path d="M 0,0 L 11,11 L 22,0 M 0,11 L 11,22 L 22,11" fill="none" stroke="#3e4c78" strokeWidth="3" />
    </pattern>
    <filter id="soft"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="soft3"><feGaussianBlur stdDeviation="3" /></filter>
  </defs>
);
const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 0.4 }) => (
  <circle cx={x} cy={y} r={r} fill={c} opacity={o} style={{ filter: `blur(${r / 2.2}px)` }} />
);

// ---------- бревенчатая стена ----------
export const Logs: React.FC<{ x: number; y: number; w: number; h: number; k?: string }> = ({ x, y, w, h, k = "a" }) => {
  const n = Math.ceil(h / 96);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <g key={i}>
          <rect x={x} y={y + i * 96} width={w} height={98} fill="url(#logG)" />
          <rect x={x} y={y + i * 96 + 92} width={w} height={8} fill="#2a2a14" opacity={0.8} />
          {Array.from({ length: 4 }).map((_, j) => <path key={j} d={`M ${x + R(k + i + "g" + j) * w},${y + i * 96 + 30 + j * 12} q 120,${-6 + j * 3} 260,0`} stroke="#2a180c" strokeWidth={2} fill="none" opacity={0.35} />)}
          {R(k + "kn" + i) > 0.4 ? <ellipse cx={x + R(k + "kx" + i) * w} cy={y + i * 96 + 50} rx={16} ry={9} fill="#2a180c" opacity={0.5} /> : null}
        </g>
      ))}
    </g>
  );
};

// ---------- лампа-керосинка ----------
export const KLamp: React.FC<{ x: number; y: number; f: number; s?: number; dim?: number }> = ({ x, y, f, s = 1, dim = 1 }) => {
  const k = flick(f) * dim;
  const lean = Math.min(1, wind(f) * 0.25) * 10;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={30} cy={4} rx={90} ry={14} fill="#000" opacity={0.45} filter="url(#soft3)" />
      <path d="M -60,0 L 60,0 L 50,-20 L -50,-20 Z" fill="url(#brassG)" stroke={INK} strokeWidth={3} />
      <path d="M -46,-20 C -80,-60 -70,-110 -30,-120 L 30,-120 C 70,-110 80,-60 46,-20 Z" fill="#c87a2a" opacity={0.75} stroke={INK} strokeWidth={3} />
      <path d="M -50,-70 C -60,-60 -50,-30 -40,-24 L 40,-24 C 50,-30 60,-60 50,-70 Z" fill="#8a4a14" opacity={0.6} />
      <path d="M -36,-100 C -40,-80 -34,-50 -26,-40" stroke="#fff" strokeWidth={6} fill="none" opacity={0.45} strokeLinecap="round" />
      <rect x={-34} y={-140} width={68} height={22} rx={4} fill="url(#brassG)" stroke={INK} strokeWidth={3} />
      {/* пламя */}
      <g transform={`translate(0,-150) rotate(${lean * 0.5}) scale(${0.9 + 0.12 * k},${0.85 + 0.2 * k})`}>
        <path d="M 0,-70 C 16,-40 20,-14 0,0 C -20,-14 -16,-40 0,-70 Z" fill="url(#flameG)" />
        <path d="M 0,-40 C 7,-24 8,-10 0,-2 C -8,-10 -7,-24 0,-40 Z" fill="#fffdf2" />
      </g>
      {/* стеклянная колба */}
      <path d="M -26,-140 C -30,-170 -54,-200 -50,-240 C -46,-280 -28,-290 -22,-320 L 22,-320 C 28,-290 46,-280 50,-240 C 54,-200 30,-170 26,-140 Z" fill="url(#glassG)" stroke="#e8e0d0" strokeWidth={3} opacity={0.9} />
      <path d="M -36,-240 C -38,-210 -26,-180 -20,-160" stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
      <Glow x={0} y={-180} r={130} c="#ffd890" o={0.55 * k} />
    </g>
  );
};

// ---------- эмалированная кружка с молоком ----------
const EMug: React.FC<{ x: number; y: number; s?: number; f: number; steam?: number; light?: number }> = ({ x, y, s = 1, f, steam = 1, light = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={46} cy={4} rx={86} ry={14} fill="#000" opacity={0.45 * light} filter="url(#soft3)" />
    <path d="M 56,-104 C 110,-104 112,-30 56,-34" fill="none" stroke="#5a6070" strokeWidth={18} />
    <path d="M 56,-104 C 104,-102 104,-36 56,-38" fill="none" stroke="#e8eaf0" strokeWidth={10} />
    <path d="M -58,-120 L -54,-6 C -50,4 50,4 54,-6 L 58,-120 Z" fill="url(#mugG)" stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-120} rx={58} ry={13} fill="#2a4a8a" stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-118} rx={50} ry={9} fill="#f4efe4" />
    <ellipse cx={-10} cy={-120} rx={26} ry={4} fill="#ffffff" opacity={0.8} />
    <path d="M -55,-12 C -50,0 50,0 55,-12" stroke="#2a4a8a" strokeWidth={6} fill="none" />
    {/* сколы эмали */}
    <path d="M 30,-70 q 8,-6 12,4 q -6,8 -12,-4 Z" fill="#1a1a22" />
    <path d="M -40,-30 q 6,-4 9,3 q -4,6 -9,-3 Z" fill="#1a1a22" />
    {/* цветочек на боку */}
    <g transform="translate(-6,-62)">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-10} rx={6} ry={10} fill="#d8403a" transform={`rotate(${a})`} />)}<circle r={5} fill="#f0c040" /></g>
    <path d="M -44,-108 L -40,-20" stroke="#fff" strokeWidth={8} opacity={0.7} strokeLinecap="round" />
    {/* пар */}
    {steam > 0 ? [0, 1, 2].map((i) => {
      const ph = (f * 1.6 + i * 40) % 120;
      const pts = Array.from({ length: 12 }).map((_, j) => {
        const yy = -130 - j * 18 - ph * 0.6;
        const xx = -16 + i * 16 + Math.sin(j * 0.6 + f / 8 + i) * 10 + wind(f) * j * j * 1.2;
        return `${xx},${yy}`;
      });
      return <polyline key={i} points={pts.join(" ")} fill="none" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" opacity={0.22 * steam * (1 - ph / 120)} filter="url(#soft3)" />;
    }) : null}
  </g>
);

// ---------- герань в горшке ----------
const Geranium: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => {
  const sway = Math.sin(f / 11) * 2 + wind(f) * 3;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={40} cy={4} rx={100} ry={14} fill="#000" opacity={0.45} filter="url(#soft3)" />
      <g transform={`rotate(${sway},0,-120)`}>
        {[[-60, -200, 50], [50, -210, 48], [-10, -250, 54], [-80, -150, 40], [80, -160, 42], [10, -180, 46], [-40, -280, 38], [60, -270, 36]].map(([lx, ly, r], i) => (
          <g key={i}>
            <path d={`M 0,-110 Q ${lx * 0.4},${ly * 0.6} ${lx},${ly}`} stroke="#4a6a2a" strokeWidth={6} fill="none" />
            <circle cx={lx} cy={ly} r={r} fill="url(#leafG)" stroke="#1a3214" strokeWidth={3} />
            <path d={`M ${lx},${ly} l ${r * 0.6},${-r * 0.4} M ${lx},${ly} l ${-r * 0.6},${-r * 0.4} M ${lx},${ly} l 0,${-r * 0.8}`} stroke="#2a4a1a" strokeWidth={2} opacity={0.6} />
          </g>
        ))}
        {[[-30, -330], [50, -320], [-90, -260]].map(([fx, fy], i) => (
          <g key={i}>
            <path d={`M 0,-120 Q ${fx * 0.5},${fy * 0.8} ${fx},${fy + 20}`} stroke="#4a6a2a" strokeWidth={5} fill="none" />
            {Array.from({ length: 9 }).map((_, j) => {
              const a = (j / 9) * Math.PI * 2;
              return <g key={j}><circle cx={fx + Math.cos(a) * 20} cy={fy + Math.sin(a) * 16} r={13} fill="#d8303a" stroke="#6a1018" strokeWidth={2} /><circle cx={fx + Math.cos(a) * 20 - 3} cy={fy + Math.sin(a) * 16 - 4} r={4} fill="#ff8a8a" /></g>;
            })}
            <circle cx={fx} cy={fy} r={12} fill="#e84048" />
          </g>
        ))}
      </g>
      <path d="M -66,-110 L 66,-110 L 52,0 L -52,0 Z" fill="url(#potG)" stroke={INK} strokeWidth={3} />
      <rect x={-74} y={-126} width={148} height={24} rx={4} fill="url(#potG)" stroke={INK} strokeWidth={3} />
      <path d="M -50,-96 L -42,-10" stroke="#ffb890" strokeWidth={6} opacity={0.5} strokeLinecap="round" />
    </g>
  );
};

// ---------- тюль на пружинах ----------
const Tulle: React.FC<{ f: number; x0: number; x1: number; top: number; bot: number; side: 1 | -1; k?: string; amp?: number }> = ({ f, x0, x1, top, bot, side, k = "t", amp = 60 }) => {
  const n = 9, w = (x1 - x0) / n;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const d = spring(f, i + (side > 0 ? 0 : 20), amp * (0.7 + 0.5 * (side > 0 ? i / n : 1 - i / n))) * side;
        const lift = Math.abs(d) * 0.35;
        const xa = x0 + i * w, xb = xa + w + 6;
        const by = bot - lift;
        const left = `M ${xa},${top} C ${xa + d * 0.15},${top + (by - top) * 0.35} ${xa + d * 0.7},${top + (by - top) * 0.7} ${xa + d},${by}`;
        const right = `L ${xb + d * 1.1},${by} C ${xb + d * 0.75},${top + (by - top) * 0.7} ${xb + d * 0.15},${top + (by - top) * 0.35} ${xb},${top} Z`;
        const path = left + " " + right;
        return (
          <g key={i}>
            <path d={path} fill="#f4f0ff" opacity={i % 2 ? 0.16 : 0.26} />
            <path d={path} fill="url(#lace)" opacity={0.55} />
            <path d={`M ${xa + d},${by} ${Array.from({ length: 3 }).map((_, j) => `q ${(w + 6) / 6},14 ${(w + 6) / 3},0`).join(" ")}`} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.5} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- ночная деревня за окном (перспектива) ----------
const VPX = 560, HY = 900;
const persp = (nx: number, z: number, Y1: number) => [VPX + (nx - VPX) / z, HY + (Y1 - HY) / z] as const;
const Outside: React.FC<{ f: number; X0: number; Y0: number; X1: number; Y1: number }> = ({ f, X0, Y0, X1, Y1 }) => {
  const lit = lightning(f);
  const wv = wind(f);
  const q = L(f, GUST - 20, GUST, 0, 1, Easing.in(Easing.quad)); // волна порыва идёт от горизонта к окну
  const gz = 14 * (1 - q) + 1;
  const [, gy] = persp(VPX, gz, Y1);
  const bendTree = spring(f, 3, 9, 0.08, 0.14);
  return (
    <g>
      <rect x={X0} y={Y0} width={X1 - X0} height={HY - Y0 + 20} fill="url(#skyG)" />
      {/* облака */}
      {Array.from({ length: 9 }).map((_, i) => {
        const cx = X0 - 200 + ((i * 190 + f * 0.8) % (X1 - X0 + 400)), cy = Y0 + 60 + (i % 3) * 120;
        return (
          <g key={i}>
            {[0, 1, 2].map((j) => <ellipse key={j} cx={cx + j * 90 - 90} cy={cy - (j === 1 ? 40 : 0)} rx={140} ry={70} fill="url(#cloudG)" />)}
            {[0, 1, 2].map((j) => <ellipse key={"l" + j} cx={cx + j * 90 - 90} cy={cy - (j === 1 ? 40 : 0) - 20} rx={120} ry={40} fill="#c8d4ff" opacity={lit * 0.55} />)}
          </g>
        );
      })}
      {/* молния */}
      {flashAt(f, ZAP) > 0.1 ? (() => {
        let x = 700, y = Y0;
        const p: string[] = [`${x},${y}`];
        for (let i = 0; i < 9; i++) { x += (R("bx" + i) - 0.5) * 70; y += (HY - 40 - Y0) / 9; p.push(`${x},${y}`); }
        const b = [`${600 + 100},${Y0 + 160}`, `${640},${Y0 + 230}`, `${610},${Y0 + 320}`];
        return (
          <g>
            <polyline points={p.join(" ")} fill="none" stroke="#9fb4ff" strokeWidth={26} opacity={0.6} style={{ filter: "blur(10px)" }} />
            <polyline points={p.join(" ")} fill="none" stroke="#ffffff" strokeWidth={6} />
            <polyline points={b.join(" ")} fill="none" stroke="#ffffff" strokeWidth={3} />
          </g>
        );
      })() : null}
      {/* холмы и лес на горизонте */}
      <path d={`M ${X0},${HY - 30} Q ${X0 + 200},${HY - 90} ${X0 + 380},${HY - 40} T ${X1},${HY - 60} L ${X1},${HY + 10} L ${X0},${HY + 10} Z`} fill={lit > 0.3 ? "#2a3454" : "#0c1222"} />
      {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M ${X0 + i * 24},${HY - 20} l 12,${-30 - (i % 4) * 10} l 12,${30 + (i % 4) * 10} Z`} fill="#080c18" />)}
      {/* земля и дорога в перспективе */}
      <rect x={X0} y={HY} width={X1 - X0} height={Y1 - HY} fill="#0c0e12" />
      <polygon points={`${VPX - 6},${HY} ${VPX + 6},${HY} ${VPX + 260},${Y1} ${VPX - 260},${Y1}`} fill="url(#roadG)" />
      {/* лужи с отражением фонаря и неба */}
      {[[VPX - 40, 3], [VPX + 60, 1.8], [VPX - 90, 1.35]].map(([px, z], i) => {
        const [x, y] = persp(px, z, Y1);
        return (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={120 / z} ry={22 / z} fill="#2a3352" />
            <ellipse cx={x + 20 / z} cy={y} rx={50 / z} ry={8 / z} fill="#ffd890" opacity={0.35} />
            <ellipse cx={x} cy={y} rx={120 / z} ry={22 / z} fill="#ffffff" opacity={lit * 0.6} />
            {[0, 1].map((j) => { const r = ((f * 1.5 + j * 15 + i * 7) % 30) / 30; return <ellipse key={j} cx={x + (j * 40 - 20) / z} cy={y} rx={(10 + r * 40) / z} ry={(2 + r * 8) / z} fill="none" stroke="#c8d4ff" strokeWidth={2} opacity={(1 - r) * 0.5} />; })}
          </g>
        );
      })}
      {/* дома с тёплыми окнами */}
      {[[VPX - 520, 2.6], [VPX + 520, 3.2], [VPX - 520, 5.5], [VPX + 520, 7], [VPX - 520, 11]].map(([hx, z], i) => {
        const [x, y] = persp(hx, z, Y1);
        const s = 1 / z;
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
            <rect x={-200} y={-300} width={400} height={300} fill={lit > 0.3 ? "#3a3a4a" : "#16121a"} />
            <path d="M -240,-300 L 0,-480 L 240,-300 Z" fill={lit > 0.3 ? "#4a4a5a" : "#0e0c12"} />
            {[-110, 60].map((wx) => (
              <g key={wx}>
                <rect x={wx} y={-220} width={70} height={90} fill="#ffc870" />
                <rect x={wx + 32} y={-220} width={6} height={90} fill="#5a3a20" />
                <Glow x={wx + 35} y={-175} r={90} c="#ffb860" o={0.5} />
              </g>
            ))}
          </g>
        );
      })}
      {/* заборы вдоль дороги */}
      {[-1, 1].map((sd) => Array.from({ length: 26 }).map((_, j) => {
        const z = 1 + j * 0.45;
        const [x, y] = persp(VPX + sd * 330, z, Y1);
        const h = 130 / z, w = 18 / z;
        return <g key={sd + "f" + j}><rect x={x - w / 2} y={y - h} width={w} height={h} fill={lit > 0.3 ? "#5a5060" : "#1e1814"} /><path d={`M ${x - w / 2},${y - h} l ${w / 2},${-w * 0.8} l ${w / 2},${w * 0.8}`} fill={lit > 0.3 ? "#5a5060" : "#1e1814"} /></g>;
      }))}
      {/* фонарь на столбе со светом */}
      {(() => {
        const [x, y] = persp(VPX + 300, 1.9, Y1);
        const s = 1 / 1.9;
        const sw = Math.sin(f / 5) * 3 + wv * 4;
        return (
          <g>
            <polygon points={`${x - 40 * s},${y - 560 * s} ${x - 30 * s},${y - 560 * s} ${x - 220 * s + sw * 3},${y} ${x + 160 * s + sw * 3},${y}`} fill="#ffd890" opacity={0.12} />
            <rect x={x} y={y - 600 * s} width={14 * s} height={600 * s} fill="#1a1410" />
            <rect x={x - 60 * s} y={y - 600 * s} width={74 * s} height={8 * s} fill="#1a1410" />
            <g transform={`rotate(${sw},${x - 60 * s},${y - 596 * s})`}>
              <line x1={x - 60 * s} y1={y - 596 * s} x2={x - 60 * s} y2={y - 560 * s} stroke="#1a1410" strokeWidth={3} />
              <path d={`M ${x - 84 * s},${y - 560 * s} L ${x - 36 * s},${y - 560 * s} L ${x - 48 * s},${y - 576 * s} L ${x - 72 * s},${y - 576 * s} Z`} fill="#2a2420" />
              <circle cx={x - 60 * s} cy={y - 554 * s} r={8 * s} fill="#fff4d0" />
              <Glow x={x - 60 * s} y={y - 554 * s} r={70} c="#ffd890" o={0.7} />
            </g>
            <ellipse cx={x - 30 * s} cy={y} rx={140 * s} ry={24 * s} fill="#ffd890" opacity={0.25} />
          </g>
        );
      })()}
      {/* яблоня у окна: гнётся от ветра */}
      <g transform={`rotate(${4 + wv * 3 + bendTree},${X0 + 70},${Y1})`}>
        <path d={`M ${X0 + 40},${Y1} C ${X0 + 60},${Y1 - 200} ${X0 + 90},${Y1 - 300} ${X0 + 120},${Y0 + 320}`} stroke="#120c0a" strokeWidth={46} fill="none" />
        <path d={`M ${X0 + 100},${Y0 + 400} q 80,-40 160,-30`} stroke="#120c0a" strokeWidth={18} fill="none" />
        {Array.from({ length: 9 }).map((_, i) => (
          <circle key={i} cx={X0 + 60 + (i % 3) * 110 + Math.sin(f / 4 + i) * wv * 6} cy={Y0 + 160 + Math.floor(i / 3) * 90} r={110} fill={lit > 0.3 ? "#2a3a3a" : "#0a120e"} />
        ))}
        {Array.from({ length: 9 }).map((_, i) => <circle key={"a" + i} cx={X0 + 80 + (i % 3) * 100} cy={Y0 + 200 + Math.floor(i / 3) * 80} r={9} fill={lit > 0.3 ? "#9ac070" : "#2a3a1a"} />)}
      </g>
      {/* стена дождя от порыва: бежит от горизонта к окну */}
      {q > 0 && q < 1 ? (
        <g opacity={0.8}>
          <rect x={X0} y={gy - 260 / gz} width={X1 - X0} height={260 / gz + 30} fill="#8a96b8" opacity={0.35} style={{ filter: `blur(${10 / gz + 4}px)` }} />
          {Array.from({ length: 30 }).map((_, i) => <line key={i} x1={X0 + R("gl" + i) * (X1 - X0)} y1={gy - (R("gm" + i) * 260) / gz} x2={X0 + R("gl" + i) * (X1 - X0) + 30 / gz} y2={gy - (R("gm" + i) * 260) / gz + 60 / gz} stroke="#d8e0ff" strokeWidth={2} opacity={0.6} />)}
        </g>
      ) : null}
      {/* летящие листья в порыве */}
      {f > GUST - 8 && f < GUST + 30 ? Array.from({ length: 10 }).map((_, i) => {
        const t = (f - GUST + 8) / 38;
        const lx = X0 + R("lfx" + i) * (X1 - X0) + t * 400 * (R("lfd" + i) - 0.3);
        const ly = Y1 - 100 - t * 300 * R("lfy" + i) + Math.sin(f / 2 + i) * 20;
        return <ellipse key={i} cx={lx} cy={ly} rx={14 * (0.6 + t)} ry={7 * (0.6 + t)} fill="#3a5a2a" transform={`rotate(${f * 20 + i * 40},${lx},${ly})`} />;
      }) : null}
      {/* дождь: наклон от ветра */}
      {Array.from({ length: 110 }).map((_, i) => {
        const x = X0 + ((R("rx" + i) * (X1 - X0) + f * wv * 20) % (X1 - X0));
        const y = Y0 + ((R("ry" + i) * (Y1 - Y0) + f * 70) % (Y1 - Y0));
        return <line key={i} x1={x} y1={y} x2={x - wv * 14} y2={y + 44} stroke="#a8b8e0" strokeWidth={2} opacity={0.3 + lit * 0.4} />;
      })}
      {/* вспышка освещает всё за окном */}
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#dfe6ff" opacity={lit * 0.45} />
    </g>
  );
};

/** капли на стекле: часть стоит, часть стекает со следом */
const Drops: React.FC<{ f: number; X0: number; Y0: number; X1: number; Y1: number }> = ({ f, X0, Y0, X1, Y1 }) => (
  <g>
    {Array.from({ length: 46 }).map((_, i) => {
      const x = X0 + R("dx" + i) * (X1 - X0), y = Y0 + R("dy" + i) * (Y1 - Y0), r = 3 + R("dr" + i) * 6;
      return <g key={i}><circle cx={x} cy={y} r={r} fill="#8a9ac8" opacity={0.35} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#fff" opacity={0.7} /></g>;
    })}
    {Array.from({ length: 7 }).map((_, i) => {
      const x = X0 + R("tx" + i) * (X1 - X0), sp = 4 + R("ts" + i) * 5;
      const y = Y0 + ((R("ty" + i) * (Y1 - Y0) + f * sp) % (Y1 - Y0));
      return <g key={i}><line x1={x} y1={y - 120} x2={x} y2={y} stroke="#b8c4e8" strokeWidth={3} opacity={0.25} /><circle cx={x} cy={y} r={7} fill="#a8b8e0" opacity={0.6} /><circle cx={x - 2} cy={y - 2} r={2.5} fill="#fff" /></g>;
    })}
  </g>
);

// ---------- освещение кадра: тёмные края + тёплые/холодные пятна света ----------
export const LightRig: React.FC<{ id: string; lights: { x: number; y: number; r: number; o?: number }[]; dark?: number; warm?: { x: number; y: number; r: number; o: number }[]; cold?: { x: number; y: number; r: number; o: number }[] }> = ({ id, lights, dark = 0.72, warm = [], cold = [] }) => (
  <g style={{ pointerEvents: "none" }}>
    <defs>
      <mask id={id + "m"}>
        <rect x={-2000} y={-2000} width={6000} height={6000} fill="#fff" />
        {lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill="#000" opacity={l.o ?? 1} style={{ filter: `blur(${l.r / 2.5}px)` }} />)}
      </mask>
    </defs>
    <rect x={-2000} y={-2000} width={6000} height={6000} fill="#070914" opacity={dark} mask={`url(#${id}m)`} style={{ mixBlendMode: "multiply" }} />
    {warm.map((l, i) => <circle key={"w" + i} cx={l.x} cy={l.y} r={l.r} fill="#ff9a40" opacity={l.o} style={{ filter: `blur(${l.r / 2}px)`, mixBlendMode: "screen" }} />)}
    {cold.map((l, i) => <circle key={"c" + i} cx={l.x} cy={l.y} r={l.r} fill="#5a7ad8" opacity={l.o} style={{ filter: `blur(${l.r / 2}px)`, mixBlendMode: "screen" }} />)}
  </g>
);

export const Cam: React.FC<{ cx: number; cy: number; z: number; r?: number; sx?: number; sy?: number; children: React.ReactNode }> = ({ cx, cy, z, r = 0, sx = 0, sy = 0, children }) => (
  <g transform={`translate(${540 + sx},${960 + sy}) rotate(${r}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);
export const shake = (f: number, at: number, a = 16, len = 14): [number, number] => {
  const k = f - at;
  if (k < 0 || k > len) return [0, 0];
  const d = 1 - k / len;
  return [Math.sin(k * 2.7) * a * d, Math.cos(k * 3.3) * a * 0.6 * d];
};
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}><Defs />{children}</svg>
);

// ======================= ПЛАН A: окно, гроза, порыв ветра =======================
export const ShotWindow = (f0: number) => {
  const f = f0 + A_AT;
  const X0 = 190, Y0 = 360, X1 = 890, Y1 = 1250;
  const lit = lightning(f);
  const [sx, sy] = shake(f, GUST, 14);
  const rattle = f >= GUST && f < GUST + 10 ? Math.sin(f * 3) * 3 * (1 - (f - GUST) / 10) : 0;
  const z = interpolate(f, [A_AT, B_AT], [1.0, 1.1], clamp) + (f >= ZAP ? interpolate(f - ZAP, [0, 3, 20], [0, 0.03, 0], clamp) : 0);
  const kf = flick(f);
  return (
    <AbsoluteFill style={{ background: "#0a0806" }}>
      <Svg>
        <Cam cx={540} cy={900} z={z} sx={sx} sy={sy} r={Math.sin(f / 40) * 0.4}>
          <Logs x={-300} y={-200} w={1700} h={2600} k="wa" />
          {/* наличник и рама */}
          <rect x={150} y={320} width={780} height={960} fill="url(#frameG)" stroke={INK} strokeWidth={4} />
          <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#000" />
          <g transform={`translate(${rattle},0)`}>
            <svg x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} viewBox={`${X0} ${Y0} ${X1 - X0} ${Y1 - Y0}`} overflow="hidden">
              <Outside f={f} X0={X0} Y0={Y0} X1={X1} Y1={Y1} />
              <Drops f={f} X0={X0} Y0={Y0} X1={X1} Y1={Y1} />
              {/* блик на стекле и отражение лампы */}
              <polygon points={`${X0},${Y0 + 200} ${X0 + 260},${Y0} ${X0 + 340},${Y0} ${X0},${Y0 + 320}`} fill="#fff" opacity={0.05} />
              <ellipse cx={330} cy={1060} rx={30} ry={50} fill="#ffc870" opacity={0.25 * kf} style={{ filter: "blur(6px)" }} />
            </svg>
            {/* переплёт; форточка слева сверху приоткрыта */}
            <rect x={527} y={Y0} width={26} height={Y1 - Y0} fill="url(#frameG)" stroke={INK} strokeWidth={3} />
            <rect x={X0} y={748} width={X1 - X0} height={24} fill="url(#frameG)" stroke={INK} strokeWidth={3} />
            <g transform={`translate(${X0},${Y0}) skewY(${-2 - spring(f, 7, 1.2) * 2})`}>
              <rect x={0} y={0} width={337} height={388} fill="none" stroke="#e8dcc4" strokeWidth={16} />
              <rect x={0} y={0} width={337} height={388} fill="none" stroke={INK} strokeWidth={3} />
            </g>
            {/* облезлая краска */}
            {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${160 + R("pe" + i) * 760},${330 + R("pf" + i) * 930} l 10,4 l -4,9 l -9,-3 Z`} fill="#7a6a54" opacity={0.6} />)}
          </g>
          {/* карниз и тюль */}
          <rect x={110} y={300} width={860} height={14} rx={7} fill="url(#brassG)" stroke={INK} strokeWidth={3} />
          <Tulle f={f} x0={120} x1={370} top={306} bot={1236} side={1} amp={70} />
          <Tulle f={f} x0={720} x1={960} top={306} bot={1236} side={-1} amp={55} />
          {/* подоконник */}
          <polygon points="130,1250 950,1250 1000,1320 80,1320" fill="url(#sillG)" stroke={INK} strokeWidth={4} />
          <rect x={80} y={1320} width={920} height={40} fill="#8a7a60" stroke={INK} strokeWidth={4} />
          {/* свет молнии ложится на подоконник */}
          <polygon points="200,1252 880,1252 940,1318 140,1318" fill="#dfe6ff" opacity={lit * 0.5} />
          <KLamp x={300} y={1300} f={f} />
          <EMug x={560} y={1298} f={f} />
          <Geranium x={800} y={1300} f={f} s={0.9} />
          <LightRig id="la" dark={0.62 - lit * 0.4}
            lights={[{ x: 300, y: 1140, r: 520 }, { x: 540, y: 800, r: 520, o: 0.75 }]}
            warm={[{ x: 300, y: 1140, r: 380, o: 0.35 * kf }]}
            cold={[{ x: 540, y: 800, r: 500, o: 0.12 + lit * 0.5 }]} />
        </Cam>
        {/* передний план: край лоскутного одеяла, размыт */}
        <g style={{ filter: "blur(14px)" }}>
          <path d="M -40,1600 C 200,1500 500,1560 700,1620 C 900,1680 1100,1640 1140,1660 L 1140,2000 L -40,2000 Z" fill="#5a2a2a" />
          {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-40 + i * 200} y={1620 + (i % 2) * 40} width={190} height={400} fill={["#8a4a2a", "#3a4a7a", "#7a7a3a", "#6a2a4a", "#2a5a4a", "#8a6a2a"][i]} opacity={0.75} />)}
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// ======================= ПЛАН B: мальчик под одеялом боится грома =======================
export const Fist: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={-62 + i * 32} y={-36 + Math.abs(i - 1.5) * 6} width={34} height={56} rx={16} fill="url(#skinG)" stroke={INK} strokeWidth={3} />
        <path d={`M ${-52 + i * 32},${-14 + Math.abs(i - 1.5) * 6} q 7,-4 14,0`} stroke="#a8705a" strokeWidth={2} fill="none" />
        <ellipse cx={-45 + i * 32} cy={-28 + Math.abs(i - 1.5) * 6} rx={8} ry={5} fill="#ffe8d8" opacity={0.6} />
      </g>
    ))}
    <path d="M 60,-10 C 84,-14 92,12 72,24 L 40,20 Z" fill="url(#skinG)" stroke={INK} strokeWidth={3} />
  </g>
);
const ShotBoy = (f: number) => {
  const g = f + B_AT;
  const lit = lightning(g);
  const flinch = L(g, ZAP2 + 2, ZAP2 + 8) * (1 - L(g, ZAP2 + 26, ZAP2 + 40) * 0.6);
  const [sx, sy] = shake(g, ZAP2 + 3, 18, 16);
  const S = 1.55, hx = 540, hy = 820;
  const tremble = flinch > 0.2 ? Math.sin(g * 2.6) * 3 : 0;
  const blTop = hy + interpolate(flinch, [0, 1], [96, 34]) * S;
  const z = interpolate(f, [0, 40], [1.0, 1.07], clamp);
  return (
    <AbsoluteFill style={{ background: "#08070a" }}>
      <Svg>
        <Cam cx={540} cy={960} z={z} sx={sx} sy={sy}>
          {/* простыня и подушка, вид сверху */}
          <rect x={-200} y={-200} width={1500} height={2400} fill="#c8c0b4" />
          {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M ${-100 + i * 180},${-100} q 60,900 -20,2200`} stroke="#8a8278" strokeWidth={10} fill="none" opacity={0.25} filter="url(#soft3)" />)}
          <path d="M 120,360 C 80,560 100,1100 180,1240 L 900,1240 C 980,1100 1000,560 960,360 C 760,300 320,300 120,360 Z" fill="url(#pillowG)" stroke="#8a8278" strokeWidth={4} />
          {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M ${200 + i * 150},${400 + (i % 2) * 40} q 30,120 -10,220`} stroke="#b8b0a4" strokeWidth={6} fill="none" opacity={0.6} />)}
          {/* кружевная кромка наволочки */}
          {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={140 + i * 52} cy={352 - Math.sin((i / 15) * Math.PI) * 30} r={16} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} />)}
          <g transform={`translate(${tremble},0)`}>
            <AnimeChar id="lb" look={BOY} x={hx} y={hy} s={S} t={g} expr={flinch > 0.5 ? "hurt" : "shocked"} gaze={[0.7, -0.1]} side={0.2} rim="#9fb8ff" rimW={4} />
            {/* одеяло натянуто до носа */}
            <path d={`M -100,${blTop + 40} C 200,${blTop - 30} 880,${blTop - 30} 1180,${blTop + 40} L 1180,2200 L -100,2200 Z`} fill="#6a2a32" stroke={INK} strokeWidth={4} />
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x={-100 + (i % 4) * 330} y={blTop + 10 + Math.floor(i / 4) * 340} width={320} height={330} rx={10}
                fill={["#c8683a", "#3a5a9a", "#c8a83a", "#8a3a6a", "#3a8a6a", "#a84a3a"][(i * 5) % 6]} opacity={0.8} stroke="#2a1a14" strokeWidth={3} strokeDasharray="10 8" />
            ))}
            <path d={`M -100,${blTop + 40} C 200,${blTop - 30} 880,${blTop - 30} 1180,${blTop + 40}`} stroke="#f0e6d8" strokeWidth={22} fill="none" />
            <Fist x={410} y={blTop + 20} s={1.1} />
            <Fist x={680} y={blTop + 20} s={1.1} flip />
          </g>
          {/* тени струй дождя со стекла бегут по лицу */}
          <g opacity={0.18} style={{ mixBlendMode: "multiply" }}>
            {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${560 + i * 40},${-200 + ((g * (6 + (i % 3) * 2) + i * 140) % 2400)} q 10,80 0,200`} stroke="#10182a" strokeWidth={14} fill="none" filter="url(#soft3)" />)}
          </g>
          <LightRig id="lb" dark={0.66 - lit * 0.45}
            lights={[{ x: 1000, y: 700, r: 700 }]}
            cold={[{ x: 1050, y: 700, r: 600, o: 0.28 + lit * 0.6 }]}
            warm={[{ x: 100, y: 1500, r: 400, o: 0.12 }]} />
        </Cam>
      </Svg>
    </AbsoluteFill>
  );
};

// ======================= ПЛАН C: бабушка садится и рассказывает сказку =======================
const Clock: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => {
  const a = Math.sin(f / 9.5) * 16; // маятник
  return (
    <g transform={`translate(${x},${y})`}>
      <line x1={-30} y1={60} x2={-30} y2={360 + (f % 200) * 0.05} stroke="#c8a860" strokeWidth={3} />
      <line x1={30} y1={60} x2={30} y2={300} stroke="#c8a860" strokeWidth={3} />
      <path d={`M -44,${360} l 14,-46 l 14,46 q -14,22 -28,0 Z`} fill="url(#brassG)" stroke={INK} strokeWidth={2} />
      <path d="M 16,300 l 14,-46 l 14,46 q -14,22 -28,0 Z" fill="url(#brassG)" stroke={INK} strokeWidth={2} />
      <g transform={`rotate(${a},0,60)`}>
        <line x1={0} y1={60} x2={0} y2={240} stroke="#b89040" strokeWidth={4} />
        <circle cx={0} cy={250} r={20} fill="url(#brassG)" stroke={INK} strokeWidth={2} />
      </g>
      <path d="M -80,-60 L 0,-120 L 80,-60 L 80,70 L -80,70 Z" fill="#6a4020" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={0} r={56} fill="#f4ead4" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-46} x2={0} y2={-38} stroke={INK} strokeWidth={3} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={5} transform="rotate(-60)" />
      <line x1={0} y1={0} x2={0} y2={-44} stroke={INK} strokeWidth={3} transform={`rotate(${55 + f * 0.2})`} />
      <circle r={5} fill={INK} />
    </g>
  );
};
const ShotTale = (f: number) => {
  const g = f + C_AT;
  const lit = lightning(g);
  const GS = 0.5, seat = 1170, LX = 900, LY = 1290;
  const sit = L(f, 2, 16);
  const gx = interpolate(f, [0, 10], [760, 600], { ...clamp, easing: Easing.out(Easing.cubic) });
  const gy = interpolate(sit, [0, 1], [1440 - 1764 * GS, seat - 850 * GS]);
  const kf = flick(g);
  const z = interpolate(f, [0, D_AT - C_AT], [1.0, 1.18], clamp);
  const talking = g > WT(89) - 2;
  const shadowS = 1.6 + 0.04 * (kf - 1) * 10;
  return (
    <AbsoluteFill style={{ background: "#0a0806" }}>
      <Svg>
        <Cam cx={interpolate(f, [0, 80], [540, 470], clamp)} cy={980} z={z}>
          <Logs x={-300} y={-200} w={1700} h={1640} k="wc" />
          {/* окно слева: дождь и дальняя зарница */}
          <rect x={-60} y={380} width={200} height={420} fill="#141c36" stroke="url(#frameG)" strokeWidth={18} />
          <rect x={-60} y={380} width={200} height={420} fill="#dfe6ff" opacity={lit * 0.7} />
          {Array.from({ length: 20 }).map((_, i) => <line key={i} x1={-50 + R("cr" + i) * 180} y1={390 + ((R("cy" + i) * 400 + g * 40) % 400)} x2={-56 + R("cr" + i) * 180} y2={420 + ((R("cy" + i) * 400 + g * 40) % 400)} stroke="#8a9ac8" strokeWidth={2} opacity={0.5} />)}
          {/* ковёр на стене */}
          <rect x={200} y={360} width={620} height={560} fill="url(#rug)" stroke="#e8c070" strokeWidth={10} />
          {Array.from({ length: 31 }).map((_, i) => <line key={i} x1={210 + i * 20} y1={920} x2={210 + i * 20} y2={944} stroke="#e8c070" strokeWidth={4} />)}
          <Clock x={960} y={500} f={g} />
          {/* большая тень бабушки на стене от лампы */}
          <g opacity={0.75 * sit} style={{ filter: "brightness(0) blur(8px)" }} transform={`translate(${LX},${LY - 200}) scale(${shadowS}) translate(${-LX},${-(LY - 200)})`}>
            <AnimeChar id="gsh" look={GRAN} x={gx - 40} y={gy - 120} s={GS} t={g} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="smile" />
          </g>
          {/* пол */}
          <rect x={-300} y={1440} width={1700} height={800} fill="url(#floorG)" />
          {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={-300} y1={1460 + i * 70} x2={1400} y2={1460 + i * 70} stroke="#120a04" strokeWidth={4} />)}
          <ellipse cx={500} cy={1700} rx={520} ry={90} fill="#5a2a3a" opacity={0.8} />
          {/* кровать: подушки горкой, лоскутное одеяло */}
          <rect x={-120} y={seat + 60} width={900} height={70} fill="#5a3a20" stroke={INK} strokeWidth={4} />
          <rect x={-130} y={seat - 300} width={50} height={1440 - seat + 300} fill="#4a2e18" stroke={INK} strokeWidth={4} />
          <rect x={760} y={seat - 140} width={40} height={1440 - seat + 140} fill="#4a2e18" stroke={INK} strokeWidth={4} />
          <rect x={-100} y={seat - 20} width={880} height={84} rx={20} fill="#e8e0d4" stroke={INK} strokeWidth={4} />
          {[[-60, seat - 120, 230, 120], [-50, seat - 220, 200, 110], [-30, seat - 300, 160, 90]].map(([x, y, w, h], i) => (
            <g key={i}><rect x={x} y={y} width={w} height={h} rx={30} fill="url(#pillowG)" stroke="#6a6258" strokeWidth={3} />
              <path d={`M ${x + 10},${y + h} ${Array.from({ length: 6 }).map(() => `q ${w / 12},14 ${w / 6},0`).join(" ")}`} stroke="#fff" strokeWidth={4} fill="none" /></g>
          ))}
          {/* мальчик лежит, голова на подушке */}
          <g transform={`translate(190,${seat - 100}) rotate(-90)`}>
            <AnimeChar id="lyc" look={BOY} x={0} y={0} s={0.42} t={g} expr="neutral" gaze={[0.5, -0.8]} rim="#ffd8a0" rimW={2} />
          </g>
          <path d={`M 236,${seat - 250} C 360,${seat - 300} 640,${seat - 260} 780,${seat - 120} L 790,${seat + 40} L 236,${seat + 40} Z`} fill="#6a2a32" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={250 + (i % 4) * 132} y={seat - 210 + Math.floor(i / 4) * 120} width={124} height={112} rx={8} fill={["#c8683a", "#3a5a9a", "#c8a83a", "#8a3a6a", "#3a8a6a", "#a84a3a"][(i * 5) % 6]} opacity={0.8} stroke="#2a1a14" strokeWidth={2} strokeDasharray="8 6" />)}
          {/* бабушка подходит и садится на край кровати */}
          <Gran id="gc" look={GRAN} x={gx} y={gy} s={GS} t={g} legs={{ ph: sit < 0.3 ? f * 1.2 : 0, mode: sit > 0.5 ? "sit" : sit > 0 ? "stand" : "walk" }} pose="desk" expr="smile" talk={talking} gaze={[-0.9, 0.4]} side={-0.6} rim="#ffc890" rimW={3} />
          {/* табурет и лампа */}
          <rect x={LX - 90} y={LY + 10} width={180} height={24} fill="#6a4628" stroke={INK} strokeWidth={4} />
          <rect x={LX - 80} y={LY + 34} width={20} height={1440 - LY - 34} fill="#4a2e18" />
          <rect x={LX + 60} y={LY + 34} width={20} height={1440 - LY - 34} fill="#4a2e18" />
          <KLamp x={LX} y={LY + 10} f={g} s={0.8} />
          <LightRig id="lc" dark={0.68}
            lights={[{ x: LX, y: LY - 140, r: 760 }]}
            warm={[{ x: LX, y: LY - 140, r: 520, o: 0.32 * kf }]}
            cold={[{ x: 40, y: 600, r: 360, o: 0.1 + lit * 0.5 }]} />
        </Cam>
      </Svg>
    </AbsoluteFill>
  );
};

// ======================= ПЛАН D: засыпаешь, бабушка гладит по голове =======================
const ShotSleep = (f: number, d: number) => {
  const g = f + D_AT;
  const S = 1.3, hx = 520, hy = 840;
  const kf = flick(g) * interpolate(f, [d - 40, d - 8], [1, 0.35], clamp);
  const sleeping = g > WT(94) - 4;
  const strokeT = (f % 34) / 34;
  const hand = Math.sin(strokeT * Math.PI);
  const handX = interpolate(strokeT, [0, 1], [760, 470]);
  const handY = hy - 230 * S + hand * -20 + 30;
  const z = interpolate(f, [0, d], [1.05, 1.2], clamp);
  return (
    <AbsoluteFill style={{ background: "#060506" }}>
      <Svg>
        <Cam cx={540} cy={920} z={z}>
          <rect x={-200} y={-200} width={1500} height={2400} fill="#bcb2a4" />
          <path d="M 80,300 C 40,560 60,1120 160,1260 L 920,1260 C 1020,1120 1040,560 990,300 C 760,240 320,240 80,300 Z" fill="url(#pillowG)" stroke="#8a8278" strokeWidth={4} />
          {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={100 + i * 58} cy={292 - Math.sin((i / 15) * Math.PI) * 30} r={18} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} />)}
          <AnimeChar id="ld" look={BOY} x={hx} y={hy} s={S} t={g} expr={sleeping ? "sleep" : "tired"} gaze={[0.3, 0.2]} rim="#ffd8a0" rimW={3} />
          <path d={`M -100,${hy + 150 * S} C 200,${hy + 100 * S} 880,${hy + 110 * S} 1180,${hy + 170 * S} L 1180,2200 L -100,2200 Z`} fill="#6a2a32" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-100 + (i % 4) * 330} y={hy + 150 * S + Math.floor(i / 4) * 340} width={320} height={330} rx={10} fill={["#c8683a", "#3a5a9a", "#c8a83a", "#8a3a6a", "#3a8a6a", "#a84a3a"][(i * 5) % 6]} opacity={0.8} stroke="#2a1a14" strokeWidth={3} strokeDasharray="10 8" />)}
          <path d={`M -100,${hy + 150 * S} C 200,${hy + 100 * S} 880,${hy + 110 * S} 1180,${hy + 170 * S}`} stroke="#f0e6d8" strokeWidth={22} fill="none" />
          {/* рука бабушки гладит по волосам: рукав вязаной кофты из-за кадра справа */}
          <g transform={`translate(${handX},${handY}) rotate(${-10 + hand * 6})`}>
            <path d="M 60,-40 C 260,-80 520,-60 700,40 L 700,220 C 520,140 260,110 60,70 Z" fill="url(#knit)" stroke={INK} strokeWidth={4} />
            <path d="M 60,-40 L 90,-44 L 96,76 L 60,70 Z" fill="#4a5a86" stroke={INK} strokeWidth={3} />
            <path d="M 70,-30 C 20,-60 -60,-60 -120,-30 C -150,-14 -150,20 -120,30 C -60,56 20,60 70,50 Z" fill="url(#oldSkinG)" stroke={INK} strokeWidth={4} />
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M -40,${-26 + i * 18} C -90,${-34 + i * 18} -130,${-28 + i * 18} -150,${-14 + i * 14}`} stroke="#9a6a54" strokeWidth={2.5} fill="none" />)}
            <path d="M 30,-20 q 14,10 0,24 M 10,-10 q 10,8 0,16" stroke="#9a6a54" strokeWidth={2} fill="none" />
            <path d="M -60,-30 C -40,-40 0,-40 30,-30" stroke="#ffe2c8" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />
          </g>
          <LightRig id="ld" dark={interpolate(f, [d - 40, d - 8], [0.62, 0.85], clamp)}
            lights={[{ x: 1100, y: 600, r: 760 }]}
            warm={[{ x: 1100, y: 600, r: 560, o: 0.34 * kf }]}
            cold={[{ x: -60, y: 900, r: 420, o: 0.1 }]} />
        </Cam>
      </Svg>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [d - 14, d], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

// ---------- субтитры внизу ----------
const KEY = "#7CF5D0"; // мятный акцент
const OUT = Array.from({ length: 12 }).map((_, i) => `${(Math.cos((i / 12) * Math.PI * 2) * 4).toFixed(1)}px ${(Math.sin((i / 12) * Math.PI * 2) * 4).toFixed(1)}px 0 #120c14`).join(", ");
const GROUPS: { w: number[]; key: number[] }[] = [
  { w: [77, 78, 79], key: [78] },
  { w: [80, 81], key: [81] },
  { w: [82, 83, 84], key: [84] },
  { w: [85, 86, 87], key: [86] },
  { w: [88, 89, 90], key: [90] },
  { w: [91, 92, 93, 94], key: [94] },
];
export const Subs: React.FC<{ f: number }> = ({ f }) => {
  let gi = -1;
  GROUPS.forEach((gr, i) => { if (f >= WT(gr.w[0]) - 1) gi = i; });
  if (gi < 0) return null;
  const gr = GROUPS[gi];
  const endF = gi + 1 < GROUPS.length ? WT(GROUPS[gi + 1].w[0]) - 1 : LUX_END - 10;
  if (f >= endF) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300 }}>
      <div style={{ width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 30px" }}>
        {gr.w.map((i) => {
          const a = f - (WT(i) - 1);
          if (a < 0) return null;
          const sc = interpolate(a, [0, 3, 6], [0.6, 1.12, 1], clamp);
          const isKey = gr.key.includes(i);
          return (
            <span key={i} style={{
              display: "inline-block", transform: `scale(${sc}) translateY(${interpolate(a, [0, 4], [14, 0], clamp)}px)`,
              fontFamily: "Montserrat, Arial", fontWeight: 900, fontSize: 92, lineHeight: 1.05, textTransform: "uppercase",
              color: isKey ? KEY : "#fff6ea",
              textShadow: `${OUT}, 0 8px 0 rgba(10,6,12,0.6), 0 0 26px rgba(0,0,0,0.65)${isKey ? `, 0 0 34px ${KEY}66` : ""}`,
            }}>{VOICE.words[i].w.replace(/[«».,!?]/g, "")}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- своя строка времени + цветокоррекция ----------
export const Hud: React.FC<{ f: number }> = ({ f }) => {
  const sec = f < A_AT ? 19 * 3600 + 42 * 60 + 10 + Math.floor(f / FPS) : 23 * 3600 + 14 * 60 + 7 + Math.floor((f - A_AT) / FPS);
  const t = `${String(Math.floor(sec / 3600) % 24).padStart(2, "0")}:${String(Math.floor(sec / 60) % 60).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  const ch = f < A_AT ? "ВЕЧЕР" : f < C_AT ? "ГРОЗА" : "СКАЗКА";
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <circle cx={52} cy={76} r={8} fill={KEY} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 10))} />
      <text x={72} y={85} fontFamily="Menlo, monospace" fontSize={26} fill="#cfe8e0" letterSpacing={4} opacity={0.85}>2006 · ДЕРЕВНЯ · {ch}</text>
      <text x={1030} y={86} textAnchor="end" fontFamily="Menlo, monospace" fontSize={34} fill="#f4ece0" letterSpacing={3} opacity={0.9}>{t}</text>
    </svg>
  );
};
export const Grade: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {/* тени в холодный, свет в тёплый */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,70,120,0.35) 0%, rgba(30,40,80,0.1) 50%, rgba(120,70,30,0.25) 100%)", mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 46%, rgba(0,0,0,0) 45%, rgba(4,4,10,0.78) 100%)" }} />
    <AbsoluteFill style={{ opacity: 0.13, mixBlendMode: "overlay" }}>
      <svg width={W} height={H}><filter id="lgr"><feTurbulence type="fractalNoise" baseFrequency="0.9" seed={f % 12} numOctaves={2} /></filter><rect width={W} height={H} filter="url(#lgr)" /></svg>
    </AbsoluteFill>
    {/* пылинки в воздухе */}
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {Array.from({ length: 18 }).map((_, i) => {
        const x = (R("px" + i) * W + f * 0.4) % W, y = (R("py" + i) * H - f * (0.3 + R("pv" + i) * 0.5) + H * 9) % H;
        return <circle key={i} cx={x} cy={y} r={2 + R("pr" + i) * 2.5} fill="#ffe8c8" opacity={0.08 + 0.1 * R("po" + i)} />;
      })}
    </svg>
  </AbsoluteFill>
);

const SHOTS: Shot[] = [
  { at: 0, render: (f) => ShotWindow(f) },
  { at: B_AT, tr: "zoom", render: (f) => ShotBoy(f) },
  { at: C_AT, tr: "left", render: (f) => ShotTale(f) },
  { at: D_AT, tr: "down", render: (f, d) => ShotSleep(f, d) },
];

export const GrannyLux: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <AbsoluteFill style={{ filter: "contrast(1.08) saturate(0.9)" }}>
        <Edit f={f} shots={SHOTS} end={LUX_END} />
      </AbsoluteFill>
      <Grade f={f} />
      <Hud f={f} />
      <Subs f={f} />
      <Audio src={staticFile("granny/voice_ru.mp3")} startFrom={Math.round(T0 * FPS)} endAt={Math.round(AUDIO_END * FPS)} />
    </AbsoluteFill>
  );
};
