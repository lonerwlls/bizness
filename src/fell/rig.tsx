// Движение «как в жизни»: конечности с настоящими суставами, опорные точки прибиты к земле
import React from "react";
export type P = [number, number];
export const INK = "#161616";
export const rn = (n: number, k = 0) => { const v = Math.sin(n * 127.1 + k * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
export const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ss = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// сустав между a и b; sign — в какую сторону он сгибается
export const ik = (a: P, b: P, l1: number, l2: number, sign: number): P => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1, l1 + l2 - 0.5), D = Math.hypot(dx, dy) || 1;
  const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)) * sign, ux = dx / D, uy = dy / D;
  return [a[0] + ux * u - uy * h, a[1] + uy * u + ux * h];
};
// сужающаяся конечность одним контуром
export const shape = (p: P[], w: number[]) => {
  let d = "";
  for (let i = 0; i < p.length; i++) {
    const [x, y] = p[i], r = w[i]; d += `M ${x - r} ${y} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0 Z `;
    if (i) { const [a, b] = p[i - 1], q = w[i - 1], L = Math.hypot(x - a, y - b) || 1, nx = -(y - b) / L, ny = (x - a) / L; d += `M ${a + nx * q} ${b + ny * q} L ${x + nx * r} ${y + ny * r} L ${x - nx * r} ${y - ny * r} L ${a - nx * q} ${b - ny * q} Z `; }
  }
  return d;
};
export const Limb: React.FC<{ p: P[]; w: number[]; fill: string; ink?: number; hi?: string }> = ({ p, w, fill, ink = 16, hi }) => { const d = shape(p, w); return <g strokeLinejoin="round"><path d={d} fill={INK} stroke={INK} strokeWidth={ink} /><path d={d} fill={fill} />{hi && <path d={shape(p.map(([x, y], i): P => [x - w[i] * 0.35, y]), w.map((q) => q * 0.4))} fill={hi} opacity={0.35} />}</g>; };
// снежная равнина (временный фон для проб)
export const Snow: React.FC<{ gy: number; pan?: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ gy, pan = 0, children, front }) => <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7f9db8" /><stop offset="0.7" stopColor="#c9d3d9" /><stop offset="1" stopColor="#ead9c6" /></linearGradient>
    <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe6ec" /><stop offset="1" stopColor="#a9bccd" /></linearGradient>
    <filter id="b1"><feGaussianBlur stdDeviation={7} /></filter><filter id="b2"><feGaussianBlur stdDeviation={3} /></filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves={4} seed={4} /><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .47  0 0 0 0 .6  0 0 0 1.5 -.62" /></filter>
  </defs>
  <rect width={1920} height={1080} fill="url(#sky)" />
  <g filter="url(#b1)"><path d="M -100 640 Q 160 430 420 540 Q 640 380 900 520 Q 1180 400 1420 530 Q 1700 420 2050 600 L 2050 800 L -100 800 Z" fill="#9fb2c3" transform={`translate(${pan * 0.1} 0)`} /></g>
  <g filter="url(#b2)"><path d="M -200 690 Q 300 570 800 650 Q 1300 570 2200 680 L 2200 900 L -200 900 Z" fill="#c2cfda" transform={`translate(${pan * 0.3} 0)`} />
    {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M 0 0 l ${rn(i, 3) * 6 - 3} -${40 + rn(i, 2) * 60} M 0 -22 l 14 -20 M 0 -30 l -13 -16`} transform={`translate(${rn(i, 1) * 2100 - 80 + pan * 0.3} ${690 + rn(i, 4) * 20})`} stroke="#5b6672" strokeWidth={4} fill="none" />)}</g>
  <path d={`M 0 ${gy - 210} Q 500 ${gy - 260} 1000 ${gy - 215} T 1920 ${gy - 235} L 1920 1080 L 0 1080 Z`} fill="url(#gr)" />
  <rect y={gy - 240} width={1920} height={1320 - gy} filter="url(#grain)" opacity={0.5} />
  {children}{front}
</svg>;
// комья снега от копыта/руки
export const Kick: React.FC<{ x: number; y: number; t: number; dx?: number; s?: number; seed?: number; n?: number; c?: [string, string] }> = ({ x, y, t, dx = 1, s = 1, seed = 0, n = 9, c = ["#f7fafc", "#8fa5b8"] }) => t < 0 || t > 24 ? null : <g>{Array.from({ length: n }, (_, i) => { const u = t / (14 + rn(i, seed) * 10); if (u > 1) return null; const vx = (rn(i, seed + 1) * 1.3 - 0.35) * 90 * dx * s, h = (24 + rn(i, seed + 2) * 58) * s; return <circle key={i} cx={x + vx * u} cy={y - 4 * h * u * (1 - u)} r={(3 + rn(i, seed + 3) * 6) * s * (1 - u * 0.5)} fill={c[0]} stroke={c[1]} strokeWidth={1.5} />; })}</g>;
