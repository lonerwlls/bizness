// Предметы и звери для «Древних людей»: огонь, дым, мамонт, птицы, куст с ягодами. Всё живое.
import React from "react";
import { INK, wobId } from "./caveman";
import { noise, ss, lerp } from "./anim";

// Огонь: k — размер (0 — нет, 1 — костёр). Языки пламени колышутся, искры летят вверх.
export const Fire: React.FC<{ x: number; y: number; k: number; f: number; s?: number; glow?: boolean }> = ({ x, y, k, f, s = 1, glow = true }) => {
  if (k <= 0.001) return null;
  const t = f / 30;
  const flame = (w: number, h: number, c: string, seed: number, dx: number) => {
    const sway = noise(t * 3, seed) * 10 * k, hh = h * (0.85 + 0.15 * noise(t * 5, seed + 3));
    return <path d={`M ${dx - w} 0 Q ${dx - w * 1.05} ${-hh * 0.45} ${dx + sway * 0.4} ${-hh * 0.7} Q ${dx + sway} ${-hh * 0.85} ${dx + sway * 1.3} ${-hh} Q ${dx + w * 0.4 + sway * 0.5} ${-hh * 0.6} ${dx + w} ${-hh * 0.35} Q ${dx + w * 1.05} ${-hh * 0.1} ${dx + w} 0 Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
  };
  const sparks = Array.from({ length: 6 }, (_, i) => {
    const life = ((f * 0.9 + i * 17) % 50) / 50;
    const sx = noise(i * 3.1 + life * 2, i) * 30 + Math.sin(i) * 20, sy = -60 - life * 160;
    return <circle key={i} cx={sx} cy={sy} r={3.5 * (1 - life)} fill="#ffd34d" opacity={(1 - life) * k} />;
  });
  return <g transform={`translate(${x} ${y}) scale(${s * k})`}>
    {glow && <ellipse cx={0} cy={-40} rx={260} ry={190} fill="url(#fireGlow)" opacity={0.85} />}
    <g filter={wobId(f)}>
      {flame(46, 120, "#e8452c", 1, 0)}
      {flame(34, 92, "#f78a2a", 2, -8)}
      {flame(30, 70, "#ffcf3a", 3, 10)}
      {flame(14, 36, "#fff3b0", 4, 2)}
    </g>
    {sparks}
  </g>;
};
export const FireDefs: React.FC = () => <defs>
  <filter id="smokeBlur" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={9} /></filter>
  <radialGradient id="fireGlow"><stop offset="0" stopColor="#ffb347" stopOpacity={0.55} /><stop offset="0.5" stopColor="#ff8a2a" stopOpacity={0.18} /><stop offset="1" stopColor="#ff8a2a" stopOpacity={0} /></radialGradient>
  <radialGradient id="sunGlow"><stop offset="0" stopColor="#fff4c2" stopOpacity={0.95} /><stop offset="0.3" stopColor="#ffcf6b" stopOpacity={0.5} /><stop offset="1" stopColor="#ff9a4a" stopOpacity={0} /></radialGradient>
</defs>;

// Дым: мягкие клубы без контура, поднимаются, растут и плавно растворяются
export const Smoke: React.FC<{ x: number; y: number; f: number; k?: number; n?: number; c?: string; h?: number }> = ({ x, y, f, k = 1, n = 6, c = "#ece8e1", h = 260 }) => <g transform={`translate(${x} ${y})`} filter="url(#smokeBlur)">
  {Array.from({ length: n }, (_, i) => {
    const life = ((f * 0.6 + i * (90 / n)) % 90) / 90;
    const yy = -life * h, xx = noise(life * 3 + i, i) * 26 + life * 50;
    const r = 12 + life * 44;
    return <circle key={i} cx={xx} cy={yy} r={r} fill={c} opacity={k * Math.sin(Math.min(1, life * 1.2) * Math.PI) * 0.55} />;
  })}
</g>;

// Мамонт сбоку, идёт вправо. s — масштаб (рост ≈ 300*s), phase — шаг
export const Mammoth: React.FC<{ x: number; y: number; s: number; phase: number; f: number; flip?: boolean }> = ({ x, y, s, phase, f, flip }) => {
  const leg = (lx: number, ph: number, back: boolean) => {
    const sw = Math.sin(phase + ph) * 14, lift = Math.max(0, Math.cos(phase + ph)) * 8;
    return <path key={lx + "" + ph} d={`M ${lx - 22} -110 L ${lx - 20 + sw} ${-lift - 2} L ${lx + 20 + sw} ${-lift - 2} L ${lx + 24} -110 Z`} fill={back ? "#6e4a2c" : "#8a5d36"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
  };
  const bob = Math.abs(Math.sin(phase)) * 4;
  const trunk = Math.sin(f / 14) * 0.25;
  return <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <ellipse cx={0} cy={2} rx={150} ry={16} fill="#000" opacity={0.15} />
    <g filter={wobId(f)} transform={`translate(0 ${-bob})`}>
      {leg(-80, Math.PI, true)}{leg(70, 0, true)}
      {/* туловище с горбом и шерстью */}
      <path d="M -150 -120 Q -170 -230 -60 -260 Q 30 -300 110 -250 Q 160 -220 160 -150 Q 150 -100 90 -96 L -110 -96 Q -150 -96 -150 -120 Z" fill="#9a6a3e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -150 -120 L -140 -88 L -125 -110 L -110 -86 L -95 -108 L -80 -86 L -60 -106 L -40 -86 L -20 -106 L 0 -86 L 20 -106 L 40 -86 L 60 -104 L 80 -88 L 100 -104 L 120 -92" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -90 -200 q 10 14 0 28 M -20 -230 q 10 14 0 28 M 50 -220 q 10 14 0 28 M 0 -160 q 8 12 0 24" stroke="#6e4a2c" strokeWidth={5} fill="none" strokeLinecap="round" />
      {leg(-60, 0, false)}{leg(95, Math.PI, false)}
      {/* голова и хобот */}
      <g transform={`translate(150 -200)`}>
        <path d="M -40 -40 Q 0 -90 50 -50 Q 80 -20 60 30 L 20 40 Q -30 30 -40 -40 Z" fill="#9a6a3e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g transform={`rotate(${trunk * 57} 50 20)`}>
          <path d="M 40 20 Q 75 60 66 120 Q 62 150 80 158 Q 70 168 52 156 Q 40 130 46 90 Q 46 60 20 40 Z" fill="#9a6a3e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <path d="M 30 30 Q 70 90 120 70 Q 130 64 118 60 Q 80 70 48 22 Z" fill="#f5efe0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={28} cy={-14} r={6} fill={INK} />
        <path d="M -30 -30 Q -60 0 -36 30 Q -20 20 -18 -6 Z" fill="#83562f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
      {/* хвост */}
      <path d={`M -150 -180 q -30 ${20 + Math.sin(f / 9) * 10} -26 50`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  </g>;
};

// Птица-галочка, машет крыльями
export const Bird: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number }> = ({ x, y, s = 1, f, seed = 0 }) => {
  const w = Math.sin(f * 0.45 + seed) * 12;
  return <path transform={`translate(${x} ${y}) scale(${s})`} d={`M -22 ${-w} Q -10 ${-6 - w * 0.4} 0 2 Q 10 ${-6 - w * 0.4} 22 ${-w}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};

// Куст с ягодами (передний план). shake — шелест, berries — сколько ягод осталось (0..1)
export const BerryBush: React.FC<{ x: number; y: number; s?: number; f: number; shake?: number; berries?: number }> = ({ x, y, s = 1, f, shake = 0, berries = 1 }) => {
  const sh = Math.sin(f * 1.3) * 6 * shake;
  const blobs = [[-150, -70, 95], [-60, -130, 110], [60, -125, 105], [150, -60, 95], [0, -50, 120]];
  const bs = [[-170, -90], [-120, -150], [-60, -190], [-10, -120], [40, -180], [90, -140], [150, -100], [170, -50], [-90, -60], [20, -60], [110, -70], [-30, -170], [70, -90], [-140, -40]];
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g filter={wobId(f)} transform={`translate(${sh} 0) rotate(${sh * 0.3} 0 0)`}>
      {blobs.map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r} fill={i % 2 ? "#4fae3c" : "#5cbf45"} stroke={INK} strokeWidth={6} />)}
      {blobs.map(([bx, by, r], i) => <circle key={"i" + i} cx={bx} cy={by} r={r - 4} fill={i % 2 ? "#4fae3c" : "#5cbf45"} />)}
      {bs.map(([bx, by], i) => { const a = ss((berries * bs.length - i) * 1.0); return a > 0.01 ? <g key={i} opacity={a} transform={`translate(${bx} ${by}) scale(${0.6 + 0.4 * a})`}><circle r={13} fill="#d8282f" stroke={INK} strokeWidth={4} /><circle cx={-4} cy={-4} r={3.5} fill="#ff8a8a" /></g> : null; })}
    </g>
  </g>;
};

// Палочка для добывания огня (вертикальная), вращается — полоски бегут
export const DrillStick: React.FC<{ x: number; y: number; h: number; f: number; spin: number }> = ({ x, y, h, f, spin }) => <g transform={`translate(${x} ${y})`}>
  <rect x={-7} y={-h} width={14} height={h} rx={6} fill="#a8743f" stroke={INK} strokeWidth={4} />
  {[0, 1, 2, 3].map(i => { const yy = -((i * h / 4 + f * spin * 9) % h); return <path key={i} d={`M -6 ${yy} L 6 ${yy - 6}`} stroke="#7a5230" strokeWidth={3} />; })}
  <path d="M -60 4 L 60 4 L 54 -10 L -54 -10 Z" fill="#8a5d36" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
</g>;

// Небо: время суток k (0 ночь → 1 утро), солнце поднимается
export const SkyDawn: React.FC<{ k: number; f: number; sunX: number; sunY0: number; sunY1: number; horizon: number }> = ({ k, f, sunX, sunY0, sunY1, horizon }) => {
  const top = mixC("#1d1640", "#5fb6f0", k), mid = mixC("#5a2f6e", "#ffc48a", Math.min(1, k * 1.6)), low = mixC("#c2567a", "#ffe2a8", k);
  const sy = lerp(sunY0, sunY1, ss(k));
  return <g>
    <defs><linearGradient id="dawnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="0.65" stopColor={mid} /><stop offset="1" stopColor={low} /></linearGradient></defs>
    <rect x={-200} y={-200} width={2320} height={horizon + 200} fill="url(#dawnG)" />
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 977) % 1920} cy={(i * 523) % (horizon * 0.8)} r={i % 3 ? 2 : 3} fill="#fff" opacity={(1 - ss(k * 1.8)) * (0.6 + 0.4 * Math.sin(f / 7 + i))} />)}
    <circle cx={sunX} cy={sy} r={260} fill="url(#sunGlow)" opacity={ss(k * 1.3)} />
    <circle cx={sunX} cy={sy} r={70} fill="#ffe27a" stroke={INK} strokeWidth={5} />
  </g>;
};
export const mixC = (a: string, b: string, t: number) => {
  const p = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], Math.min(1, Math.max(0, t)))).toString(16).padStart(2, "0")).join("");
};
