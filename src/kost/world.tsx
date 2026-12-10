// «Костанай пробует» — фоны и предметы в стиле персонажей: плоский цвет, тень-полоса, толстый контур.
import React from "react";
import { Easing, interpolate } from "remotion";
import { INK, darker, lighter } from "../toon/Toon";
import { clamp, R } from "./common";

export const FLOOR = 1350;
const TXT = { fontFamily: "Montserrat, Arial", fontWeight: 900 } as const;

/** камера: ключи [кадр, cx, cy, zoom] */
export type Key = [number, number, number, number];
export const camAt = (g: number, keys: Key[]) => {
  if (g <= keys[0][0]) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (g <= b[0]) {
      const k = Easing.inOut(Easing.cubic)((g - a[0]) / Math.max(1, b[0] - a[0]));
      return [g, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k] as Key;
    }
  }
  return keys[keys.length - 1];
};
export const Cam: React.FC<{ g: number; keys: Key[]; shake?: number; children: React.ReactNode }> = ({ g, keys, shake = 0, children }) => {
  const [, cx, cy, z] = camAt(g, keys);
  const sx = shake ? Math.sin(g * 2.1) * shake : 0, sy = shake ? Math.cos(g * 2.7) * shake * 0.6 : 0;
  return <g transform={`translate(${540 + sx},${960 + sy}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>;
};
export const pop = (g: number, at: number, len = 8) => interpolate(g, [at, at + len * 0.6, at + len], [0, 1.15, 1], clamp);

// ---------- общие градиенты и фильтры (как в «Блинах») ----------
export const Defs: React.FC = () => (
  <defs>
    <filter id="kb3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
    <filter id="kb8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="kb18" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="18" /></filter>
    <filter id="kb40" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="40" /></filter>
    <filter id="kgrain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={3} /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.35 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
    <filter id="kwood"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.12" numOctaves={3} seed={7} /><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0.04  0 0 0 0.5 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
    <linearGradient id="kSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9aaccc" /><stop offset="0.35" stopColor="#c4d0e6" /><stop offset="1" stopColor="#7c8cb0" /></linearGradient>
    <linearGradient id="kWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a8703e" /><stop offset="1" stopColor="#5e3a1e" /></linearGradient>
    <linearGradient id="kChrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f4f6" /><stop offset="0.5" stopColor="#8a8c94" /><stop offset="1" stopColor="#dadce2" /></linearGradient>
    <linearGradient id="kTaxi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe070" /><stop offset="0.45" stopColor="#f2c230" /><stop offset="1" stopColor="#b8861a" /></linearGradient>
    <linearGradient id="kRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e84a3a" /><stop offset="1" stopColor="#8e1e1a" /></linearGradient>
    <linearGradient id="kGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cfe6f8" stopOpacity={0.55} /><stop offset="1" stopColor="#6a8ab0" stopOpacity={0.25} /></linearGradient>
    <radialGradient id="kWarm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd08a" stopOpacity={0.9} /><stop offset="0.4" stopColor="#ffb060" stopOpacity={0.35} /><stop offset="1" stopColor="#ff9a40" stopOpacity={0} /></radialGradient>
    <radialGradient id="kCold" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#bfe0ff" stopOpacity={0.8} /><stop offset="1" stopColor="#6aa0ff" stopOpacity={0} /></radialGradient>
  </defs>
);
/** свет в сцене: темнота вне источника (multiply) + тёплые/холодные пятна (screen). Большие поля, чтобы не было краёв. */
export const Light: React.FC<{ id: string; hole: [number, number, number]; dark: number; warm?: [number, number, number, number][]; cold?: [number, number, number, number][] }> = ({ id, hole, dark, warm = [], cold = [] }) => (
  <g style={{ pointerEvents: "none" }}>
    <defs>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={hole[0]} cy={hole[1]} r={hole[2]}>
        <stop offset="0" stopColor="#070914" stopOpacity={0} /><stop offset="0.55" stopColor="#070914" stopOpacity={dark * 0.45} /><stop offset="1" stopColor="#070914" stopOpacity={dark} />
      </radialGradient>
    </defs>
    <rect x={-3000} y={-3000} width={9000} height={9000} fill={`url(#${id})`} style={{ mixBlendMode: "multiply" }} />
    {warm.map(([x, y, r, o], i) => <circle key={"w" + i} cx={x} cy={y} r={r} fill="url(#kWarm)" opacity={o} style={{ mixBlendMode: "screen" }} />)}
    {cold.map(([x, y, r, o], i) => <circle key={"c" + i} cx={x} cy={y} r={r} fill="url(#kCold)" opacity={o} style={{ mixBlendMode: "screen" }} />)}
  </g>
);
/** светящаяся точка источника (лампа, окно) */
export const Glow: React.FC<{ x: number; y: number; r: number; c?: string; o?: number }> = ({ x, y, r, c = "#ffcf80", o = 0.8 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    <circle cx={x} cy={y} r={r} fill={c} opacity={o * 0.35} filter="url(#kb40)" />
    <circle cx={x} cy={y} r={r * 0.35} fill={c} opacity={o * 0.7} filter="url(#kb8)" />
  </g>
);

// ---------- небо, город, снег: сумерки, свет окон и фонарей ----------
export const Sky: React.FC<{ top?: string; bot?: string; id?: string }> = ({ top = "#16203c", bot = "#c88a72", id = "sky" }) => (
  <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="0.55" stopColor="#3e4c7a" /><stop offset="0.85" stopColor={bot} /><stop offset="1" stopColor="#f0b88a" /></linearGradient></defs>
    <rect x={-3000} y={-2000} width={9000} height={3100} fill={`url(#${id})`} />
  </>
);
/** панельки: объём (светлая/тёмная грань), снег на крышах, светящиеся окна; far — дальний размытый слой */
export const Blocks: React.FC<{ y: number; x0?: number; x1?: number; seed?: string; far?: boolean }> = ({ y, x0 = -600, x1 = 1700, seed = "b", far = false }) => {
  const out: React.ReactNode[] = [];
  let x = x0, i = 0;
  while (x < x1) {
    const w = (far ? 140 : 190) + R(seed + i) * 120, h = (far ? 300 : 240) + R(seed + "h" + i) * (far ? 300 : 260);
    const c = far ? ["#3a4468", "#44507a", "#384062"][i % 3] : ["#6a6478", "#5c6680", "#76687a", "#586078"][i % 4];
    const side = w * 0.22;
    out.push(
      <g key={i}>
        <rect x={x} y={y - h} width={w} height={h} fill={c} />
        <rect x={x + w - side} y={y - h} width={side} height={h} fill={darker(c, 0.35)} />
        <linearGradient id={`${seed}g${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.08} /><stop offset="1" stopColor="#000" stopOpacity={0.25} /></linearGradient>
        <rect x={x} y={y - h} width={w} height={h} fill={`url(#${seed}g${i})`} />
        <rect x={x - 4} y={y - h - 10} width={w + 8} height={14} rx={6} fill="#e8eef8" />
        {Array.from({ length: Math.floor((h - 30) / 46) }).map((_, r) => Array.from({ length: Math.floor((w - side) / 36) }).map((__, k) => {
          const lit = R(seed + i + "_" + r + "_" + k) > 0.55;
          return <rect key={r + "-" + k} x={x + 12 + k * 36} y={y - h + 22 + r * 46} width={20} height={26} fill={lit ? (R(seed + "c" + r + k) > 0.5 ? "#ffd27a" : "#ffb862") : darker(c, 0.4)} />;
        }))}
        {!far && <rect x={x} y={y - h} width={w} height={h} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />}
      </g>,
    );
    x += w + (far ? 6 : 22); i++;
  }
  return <g filter={far ? "url(#kb3)" : undefined}>{out}{!far && <g style={{ mixBlendMode: "screen" }} opacity={0.5} filter="url(#kb8)">{/* свечение окон */}</g>}</g>;
};
export const Snow: React.FC<{ y: number; x0?: number; x1?: number; h?: number }> = ({ y, x0 = -2000, x1 = 4000, h = 1800 }) => (
  <>
    <rect x={x0} y={y} width={x1 - x0} height={h} fill="url(#kSnow)" />
    {Array.from({ length: 22 }).map((_, i) => {
      const cx = x0 + R("sd" + i) * (x1 - x0), cy = y + 60 + R("sy" + i) * 700, rx = 80 + R("sr" + i) * 200;
      return <g key={i}><ellipse cx={cx} cy={cy} rx={rx} ry={16 + rx * 0.06} fill="#dbe4f4" opacity={0.7} /><ellipse cx={cx + rx * 0.2} cy={cy + 10} rx={rx * 0.8} ry={8} fill="#6a7aa0" opacity={0.25} /></g>;
    })}
    {Array.from({ length: 60 }).map((_, i) => <circle key={"sp" + i} cx={x0 + R("sp" + i) * (x1 - x0)} cy={y + 20 + R("sq" + i) * 900} r={1.6 + R("sz" + i) * 2} fill="#fff" opacity={0.7} />)}
    <rect x={x0} y={y} width={x1 - x0} height={40} fill="#c8d4ea" opacity={0.6} />
    <rect x={x0} y={y + h - 900} width={x1 - x0} height={900} fill="#000" opacity={0} />
  </>
);
/** уличный фонарь с тёплым светом */
export const Lamp: React.FC<{ x: number; y: number; h?: number; dir?: 1 | -1 }> = ({ x, y, h = 620, dir = 1 }) => (
  <g>
    <rect x={x - 7} y={y - h} width={14} height={h} fill="url(#kChrome)" stroke={INK} strokeWidth={3} />
    <path d={`M${x},${y - h} q${dir * 40},-30 ${dir * 90},-10`} stroke="#5a5e6a" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d={`M${x + dir * 70},${y - h - 14} l${dir * 44},0 l${dir * -8},22 l${dir * -28},0 Z`} fill="#3a3e4a" stroke={INK} strokeWidth={3} />
    <ellipse cx={x + dir * 92} cy={y - h + 10} rx={18} ry={7} fill="#fff4d0" />
    <path d={`M${x + dir * 78},${y - h + 10} L${x + dir * 106},${y - h + 10} L${x + dir * 260},${y} L${x + dir * -60},${y} Z`} fill="#ffd89a" opacity={0.1} filter="url(#kb18)" />
    <Glow x={x + dir * 92} y={y - h + 10} r={120} />
    <ellipse cx={x + dir * 100} cy={y + 10} rx={240} ry={44} fill="#ffcf8a" opacity={0.28} filter="url(#kb18)" />
  </g>
);
/** падающий снег; wind — снос вбок */
export const Flakes: React.FC<{ g: number; n?: number; wind?: number; area?: [number, number, number, number]; speed?: number }> = ({ g, n = 70, wind = 0.6, area = [-300, -300, 1700, 2300], speed = 1 }) => {
  const [x0, y0, x1, y1] = area;
  const w = x1 - x0, h = y1 - y0;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const sp = (2 + R("fs" + i) * 3) * speed;
        const near = R("fn" + i) > 0.85;
        const y = y0 + (((R("fy" + i) * h + g * sp * (near ? 1.8 : 1)) % h) + h) % h;
        const x = x0 + (((R("fx" + i) * w + g * sp * wind + Math.sin(g / 20 + i) * 10) % w) + w) % w;
        return <circle key={i} cx={x} cy={y} r={near ? 9 : 2.5 + R("fr" + i) * 4} fill="#fff" opacity={near ? 0.5 : 0.85} filter={near ? "url(#kb3)" : undefined} />;
      })}
    </g>
  );
};

// ---------- сладости ----------
/** латяо: красная пачка с огоньком */
export const LatiaoPack: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-40,-60 L40,-60 L44,60 L-44,60 Z" fill="#d8302a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-44} y={-60} width={22} height={120} fill={darker("#d8302a", 0.2)} />
    <path d="M-40,-60 L40,-60 L40,-48 L-40,-48 Z" fill="#a8201c" stroke={INK} strokeWidth={4} />
    <path d="M0,28 C-22,10 -14,-12 0,-26 C4,-10 18,-6 14,12 C12,24 6,28 0,28 Z" fill="#ffb02e" stroke={INK} strokeWidth={4} />
    <path d="M0,24 C-8,14 -4,4 2,-4 C6,6 10,12 6,18 Z" fill="#ffe27a" />
  </g>
);
/** палочка латяо */
export const LatiaoStick: React.FC<{ x: number; y: number; rot?: number; s?: number; bitten?: number }> = ({ x, y, rot = 0, s = 1, bitten = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-6} y={-48 + bitten * 40} width={12} height={58 - bitten * 40} rx={4} fill="#c8402a" stroke={INK} strokeWidth={3.5} />
    {[-30, -12, 4].filter((v) => v > -48 + bitten * 40).map((v, i) => <circle key={i} cx={i % 2 ? 2 : -2} cy={v} r={2} fill="#ff8a4a" />)}
  </g>
);
/** конфета «Белый кролик»: белый фантик с синим, хвостики */
export const RabbitCandy: React.FC<{ x: number; y: number; s?: number; rot?: number; open?: number }> = ({ x, y, s = 1, rot = 0, open = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {open < 0.5 ? (
      <>
        <path d="M-34,-12 L-50,-22 L-50,22 L-34,12 Z" fill="#f4f4f8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M34,-12 L50,-22 L50,22 L34,12 Z" fill="#f4f4f8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={-36} y={-16} width={72} height={32} rx={14} fill="#fbfbff" stroke={INK} strokeWidth={4.5} />
        <path d="M-36,4 L36,4" stroke="#2c5fc0" strokeWidth={6} />
        <ellipse cx={-6} cy={-4} rx={7} ry={5} fill="#2c5fc0" /><path d="M-10,-8 l-2,-8 M-4,-8 l1,-8" stroke="#2c5fc0" strokeWidth={3} strokeLinecap="round" />
      </>
    ) : (
      <>
        {/* без фантика: молочная конфета в рисовой плёнке (блик) */}
        <rect x={-30} y={-13} width={60} height={26} rx={12} fill="#f6efdf" stroke={INK} strokeWidth={4.5} />
        <path d="M-22,-6 L18,-6" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
        <rect x={-30} y={-13} width={60} height={26} rx={12} fill="rgba(220,235,255,0.25)" />
      </>
    )}
  </g>
);
/** желе в пакетике с носиком; squeeze 0..1 — пустеет */
export const Jelly: React.FC<{ x: number; y: number; s?: number; rot?: number; squeeze?: number; c?: string }> = ({ x, y, s = 1, rot = 0, squeeze = 0, c = "#ff7aa8" }) => {
  const w = 34 - squeeze * 16;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-9} y={-74} width={18} height={20} rx={4} fill="#f4f4f4" stroke={INK} strokeWidth={4} />
      <path d={`M-14,-56 L14,-56 Q${w},-40 ${w},10 Q${w},44 0,44 Q${-w},44 ${-w},10 Q${-w},-40 -14,-56 Z`} fill={squeeze > 0.95 ? "#d8d4dc" : c} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      {squeeze < 0.95 && <path d={`M${-w + 8},0 Q${-w + 10},-30 -6,-44`} stroke={lighter(c, 0.5)} strokeWidth={6} fill="none" strokeLinecap="round" />}
      <circle cx={6} cy={14} r={9} fill={squeeze > 0.95 ? "#bfbac4" : "#fff4a8"} stroke={INK} strokeWidth={3} />
    </g>
  );
};
/** моти: пастельный шарик; half — разломан пополам (показ начинки) */
export const Mochi: React.FC<{ x: number; y: number; s?: number; c?: string; half?: -1 | 0 | 1 }> = ({ x, y, s = 1, c = "#f6b8c8", half = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {half === 0 ? (
      <>
        <ellipse cx={0} cy={0} rx={22} ry={18} fill={c} stroke={INK} strokeWidth={4} />
        <ellipse cx={-6} cy={-6} rx={7} ry={4} fill="#fff" opacity={0.7} />
        <circle cx={10} cy={6} r={1.6} fill={darker(c, 0.2)} /><circle cx={2} cy={10} r={1.6} fill={darker(c, 0.2)} />
      </>
    ) : (
      <g transform={`scale(${half},1)`}>
        <path d="M2,-18 A22,18 0 0 0 2,18 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M2,-11 A12,11 0 0 0 2,11 Z" fill="#6e2a34" />
      </g>
    )}
  </g>
);
export const MOCHI_C = ["#f6b8c8", "#c8e6b0", "#f8f0dc", "#f6b8c8", "#c8e6b0", "#f8f0dc"];
/** коробка моти на 6 штук; left — сколько осталось */
export const MochiBox: React.FC<{ x: number; y: number; s?: number; left?: number; rot?: number }> = ({ x, y, s = 1, left = 6, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-82} y={-34} width={164} height={68} rx={8} fill="#fbe3ea" stroke={INK} strokeWidth={5} />
    <rect x={-82} y={-34} width={164} height={14} fill="#e28aa2" stroke={INK} strokeWidth={4} />
    {MOCHI_C.map((c, i) => {
      const cx = -54 + (i % 3) * 54, cy = -2 + Math.floor(i / 3) * 0 + (i >= 3 ? 14 : -6);
      return i < left ? <Mochi key={i} x={cx + (i >= 3 ? 8 : 0)} y={cy} s={0.8} c={c} /> : <ellipse key={i} cx={cx + (i >= 3 ? 8 : 0)} cy={cy} rx={17} ry={10} fill="#e8c4cf" />;
    })}
  </g>
);
/** коробка дуриановых конфет; open 0..1 — крышка поднята */
export const DurianBox: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-70} y={-40} width={140} height={60} rx={6} fill="#cfd65a" stroke={INK} strokeWidth={5} />
    <rect x={-70} y={-40} width={36} height={60} fill={darker("#cfd65a", 0.18)} />
    {open > 0.3 && [-40, 0, 40].map((cx, i) => <Durian key={i} x={cx} y={-40} s={0.42} />)}
    <g transform={`translate(${-70 + open * 170},${-40 - Math.sin(open * Math.PI) * 90 + open * 54}) rotate(${open * 20})`}>
      <rect x={0} y={-16} width={140} height={16} rx={4} fill="#b8c040" stroke={INK} strokeWidth={4.5} />
    </g>
    <Durian x={18} y={-6} s={0.34} />
  </g>
);
export const Durian: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <path key={i} d={`M${Math.cos(a - 0.2) * 40},${Math.sin(a - 0.2) * 34} L${Math.cos(a) * 58},${Math.sin(a) * 50} L${Math.cos(a + 0.2) * 40},${Math.sin(a + 0.2) * 34} Z`} fill="#9aa83a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
    })}
    <ellipse cx={0} cy={0} rx={44} ry={38} fill="#b4c246" stroke={INK} strokeWidth={5} />
    <ellipse cx={-12} cy={-12} rx={12} ry={7} fill="#dde68a" />
  </g>
);
/** запах: зелёные волнистые линии вверх */
export const Stink: React.FC<{ x: number; y: number; g: number; k: number }> = ({ x, y, g, k }) => (
  <g opacity={k}>
    {[-50, 0, 50].map((dx, i) => {
      const ph = (g / 3 + i * 7) % 30;
      const yy = y - ph * 6;
      return <path key={i} d={`M${x + dx},${yy} q20,-25 0,-50 q-20,-25 0,-50 q20,-25 0,-50`} stroke="#7cbf3a" strokeWidth={9} fill="none" strokeLinecap="round" opacity={1 - ph / 30} />;
    })}
  </g>
);
/** пар/дым — клубы */
export const Puff: React.FC<{ x: number; y: number; k: number; c?: string; s?: number }> = ({ x, y, k, c = "#ffffff", s = 1 }) => k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${x},${y - k * 70 * s}) scale(${s * (0.6 + k * 0.8)})`} opacity={1 - k}>
    <circle cx={0} cy={0} r={18} fill={c} stroke={INK} strokeWidth={3} /><circle cx={16} cy={-8} r={14} fill={c} stroke={INK} strokeWidth={3} /><circle cx={-14} cy={-10} r={12} fill={c} stroke={INK} strokeWidth={3} />
  </g>
);
/** значок над головой: «?», «!», «…», лампочка */
export const Icon: React.FC<{ x: number; y: number; k: number; kind: "?" | "!" | "..." | "x" }> = ({ x, y, k, kind }) => k <= 0 ? null : (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    {kind === "..." ? (
      <>
        <path d="M-70,-50 Q-70,-90 0,-90 Q70,-90 70,-50 Q70,-10 0,-10 L-20,10 L-16,-12 Q-70,-14 -70,-50 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[-30, 0, 30].map((dx) => <circle key={dx} cx={dx} cy={-50} r={9} fill={INK} />)}
      </>
    ) : (
      <text x={0} y={0} textAnchor="middle" style={TXT} fontSize={120} fill={kind === "!" ? "#e8402e" : "#ffd23a"} stroke={INK} strokeWidth={6} paintOrder="stroke">{kind === "x" ? "✕" : kind}</text>
    )}
  </g>
);

// ---------- места ----------
/** стела «КОСТАНАЙ» на въезде */
export const Stele: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const word = "КОСТАНАЙ";
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <defs><linearGradient id="kStele" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7ac0ff" /><stop offset="0.5" stopColor="#3a8ee0" /><stop offset="1" stopColor="#1e4c9a" /></linearGradient></defs>
      <g style={{ mixBlendMode: "screen" }}><ellipse cx={0} cy={-90} rx={420} ry={120} fill="#7ab8ff" opacity={0.35} filter="url(#kb40)" /></g>
      <path d="M-620,140 Q-420,-10 0,-14 Q420,-10 620,140 Z" fill="#eef2f7" />
      <path d="M-620,140 Q-420,-10 0,-14 Q420,-10 620,140" fill="none" stroke={INK} strokeWidth={4} />
      <ellipse cx={-180} cy={40} rx={160} ry={18} fill="#dde6f0" />
      <rect x={-330} y={-40} width={660} height={40} fill="#8a96a8" stroke={INK} strokeWidth={5} />
      <rect x={-330} y={-40} width={120} height={40} fill={darker("#8a96a8", 0.2)} />
      {word.split("").map((ch, i) => (
        <text key={i} x={-280 + i * 80} y={-52} textAnchor="middle" style={TXT} fontSize={110} fill="url(#kStele)" stroke={INK} strokeWidth={7} paintOrder="stroke">{ch}</text>
      ))}
      {/* шапки снега на буквах */}
      {word.split("").map((_, i) => <ellipse key={i} cx={-280 + i * 80} cy={-138} rx={30} ry={8} fill="#fff" stroke={INK} strokeWidth={3} />)}
    </g>
  );
};
/** раскладной стол со скатертью */
export const Table: React.FC<{ x0: number; x1: number; top: number; floor?: number; cloth?: string }> = ({ x0, x1, top, floor = FLOOR, cloth = "#c8352e" }) => (
  <g>
    <rect x={x0 + 20} y={top} width={14} height={floor - top} fill="#5a4a3a" stroke={INK} strokeWidth={4} />
    <rect x={x1 - 34} y={top} width={14} height={floor - top} fill="#5a4a3a" stroke={INK} strokeWidth={4} />
    <path d={`M${x0},${top} L${x1},${top} L${x1 + 10},${top + 110} L${x0 - 10},${top + 110} Z`} fill={cloth === "#c8352e" ? "url(#kRed)" : cloth} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {Array.from({ length: Math.floor((x1 - x0) / 70) }).map((_, i) => <path key={"f" + i} d={`M${x0 + 30 + i * 70},${top + 6} q6,50 -4,100`} stroke="#5a0e0c" strokeWidth={6} opacity={0.35} fill="none" />)}
    <rect x={x0} y={top} width={x1 - x0} height={18} fill="#fff" opacity={0.12} />
    <path d={`M${x0 - 10},${top + 110} L${x1 + 10},${top + 110}`} stroke="#f2c24a" strokeWidth={8} />
    {Array.from({ length: Math.floor((x1 - x0) / 90) }).map((_, i) => <circle key={i} cx={x0 + 50 + i * 90} cy={top + 55} r={14} fill="none" stroke="#f2c24a" strokeWidth={5} />)}
    <rect x={x0 - 6} y={top - 12} width={x1 - x0 + 12} height={14} rx={4} fill={darker(cloth, 0.15)} stroke={INK} strokeWidth={4} />
  </g>
);
/** китайский фонарик */
export const Lantern: React.FC<{ x: number; y: number; s?: number; g: number }> = ({ x, y, s = 1, g }) => (
  <g transform={`translate(${x},${y}) rotate(${Math.sin(g / 25) * 4}) scale(${s})`}>
    <line x1={0} y1={-60} x2={0} y2={-30} stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={38} ry={32} fill="#e0352a" stroke={INK} strokeWidth={5} />
    <path d="M-14,-30 Q-26,0 -14,30 M14,-30 Q26,0 14,30" stroke={darker("#e0352a", 0.3)} strokeWidth={3} fill="none" />
    <rect x={-16} y={-36} width={32} height={8} fill="#f2c24a" stroke={INK} strokeWidth={3} />
    <rect x={-16} y={28} width={32} height={8} fill="#f2c24a" stroke={INK} strokeWidth={3} />
    <path d="M0,36 L0,60" stroke="#f2c24a" strokeWidth={5} />
  </g>
);
export const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; rot?: number; anchor?: "middle" | "start" | "end" }> = ({ x, y, text, size = 60, fill = "#fff", rot = 0, anchor = "middle" }) => (
  <text x={x} y={y} transform={rot ? `rotate(${rot},${x},${y})` : undefined} textAnchor={anchor} style={TXT} fontSize={size} fill={fill} stroke={INK} strokeWidth={size / 9} paintOrder="stroke">{text}</text>
);
