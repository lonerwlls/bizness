// Грубая лохматая шкура для древних людей. Координаты тела Guy (R головы = 300).
import React from "react";
type P = [number, number];
const INK = "#161616";
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const tufts = (pts: P[], step: number, h: number, grav: number, seed: number, sway: number, first: boolean) => {
  let d = first ? `M ${pts[0][0]} ${pts[0][1]}` : "", k = seed;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step));
    const nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; // наружу при обходе по часовой
    let t0 = 0;
    for (let j = 0; j < n; j++) {
      const t1 = j === n - 1 ? 1 : (j + 1 + (rnd(k + 0.3) - 0.5) * 0.6) / n;
      const at = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const p = at(t0), q = at(t1), hh = h * (0.45 + rnd(k) * 1.0), m = at(t0 + (t1 - t0) * (0.3 + rnd(k + 0.7) * 0.5));
      const tip: P = [m[0] + nx * hh + (rnd(k + 0.5) - 0.5) * 16 + sway * Math.max(0, (m[1] - 380) / 300), m[1] + ny * hh + grav * (0.6 + rnd(k + 0.9) * 0.8)];
      d += ` Q ${(p[0] + tip[0]) / 2 + nx * hh * 0.22} ${(p[1] + tip[1]) / 2 + ny * hh * 0.22} ${tip[0]} ${tip[1]}`;
      d += ` Q ${(q[0] + tip[0]) / 2 - nx * hh * 0.12} ${(q[1] + tip[1]) / 2 - ny * hh * 0.12} ${q[0]} ${q[1]}`;
      t0 = t1; k++;
    }
  }
  return d;
};
const NECK: P[] = [[-114, 408], [-40, 378], [28, 326], [70, 256]];
const inside = (x: number, y: number) => {
  const half = 104 + (y - 260) * 0.115; if (Math.abs(x) > half - 6) return false;
  for (let i = 0; i < 3; i++) { const [a, b] = [NECK[i], NECK[i + 1]]; if (x >= a[0] && x <= b[0]) return y > a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) + 16; }
  return x > 70 ? y > 275 : y > 420;
};
// пряди шерсти: короткие мазки вниз, тёмные собраны в неровные пятна
const HAIRS = Array.from({ length: 370 }, (_, i) => {
  const x = -150 + rnd(i + 1.1) * 300, y = 270 + rnd(i + 5.7) * 440, l = 20 + rnd(i + 9.3) * 26, w = (rnd(i + 2.9) - 0.5) * 18;
  const blot = Math.sin(x * 0.031 + 1.3) + Math.sin(y * 0.027 + x * 0.012) + Math.sin((x + y) * 0.019 + 2);
  return { x, y, l, w, dark: blot > 0.55, r: rnd(i + 3.3) };
}).filter((q) => inside(q.x, q.y));

export const Fur: React.FC<{ id: string; sway?: number; pal?: [string, string, string]; patch?: boolean }> = ({ id, sway = 0, pal = ["#a8784a", "#8c5f38", "#573619"], patch = true }) => {
  const d = tufts(NECK, 30, 17, 5, 1, 0, true)
    + " L 114 256" + tufts([[114, 256], [126, 400], [146, 560], [154, 672]], 46, 20, 24, 40, sway, false)
    + tufts([[154, 672], [60, 700], [-30, 698], [-154, 668]], 33, 48, 22, 80, sway, false)
    + tufts([[-154, 668], [-144, 540], [-114, 408]], 44, 20, 24, 120, sway, false) + " Z";
  const hair = (dark: boolean) => HAIRS.filter((q) => dark ? q.dark : !q.dark && q.r > 0.45).map((q) => `M ${q.x} ${q.y} q ${q.w * 0.2} ${q.l * 0.6} ${q.w} ${q.l}`).join(" ");
  const light = HAIRS.filter((q) => !q.dark && q.r <= 0.45).map((q) => `M ${q.x} ${q.y} q ${q.w * 0.2} ${q.l * 0.6} ${q.w} ${q.l}`).join(" ");
  return <g>
    <defs>
      <linearGradient id={id + "fur"}><stop offset="0" stopColor={pal[0]} /><stop offset="0.5" stopColor={pal[1]} /><stop offset="1" stopColor={pal[2]} /></linearGradient>
      <clipPath id={id + "fc"}><path d={d} /></clipPath>
    </defs>
    <path d={d} fill={`url(#${id}fur)`} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <g clipPath={`url(#${id}fc)`} fill="none" strokeLinecap="round">
      <path d={hair(true)} stroke="#24160a" strokeWidth={8} opacity={0.5} />
      <path d={hair(false)} stroke="#3a2412" strokeWidth={5} opacity={0.42} />
      <path d={light} stroke="#f0d9b4" strokeWidth={4.5} opacity={0.38} />
    </g>
    {/* заплатка, сшитая жилой крупными стежками */}
    {patch && <g>
    <path d="M -84 452 L -22 436 L -8 500 L -52 520 L -92 498 Z" fill="#7b5a3e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -72 436 L -66 464 M -40 428 L -36 456 M -28 458 L 2 454 M -26 486 L 4 486 M -32 496 L -24 524 M -64 502 L -72 528 M -76 486 L -104 494" stroke="#e2d2ae" strokeWidth={6} strokeLinecap="round" />
    </g>}
    {/* верёвка-пояс с узлом */}
    <path d="M -142 556 Q 0 592 144 560" stroke={INK} strokeWidth={26} fill="none" />
    <path d="M -142 556 Q 0 592 144 560" stroke="#b79a6a" strokeWidth={13} fill="none" />
    <path d="M -142 556 Q 0 592 144 560" stroke="#6e5631" strokeWidth={13} fill="none" strokeDasharray="4 15" />
    <g stroke={INK} strokeWidth={6} strokeLinejoin="round" fill="#b79a6a">
      <path d={`M 42 578 q -14 40 ${-20 + sway * 0.5} 78 l 15 3 q 8 -42 18 -76 Z`} /><path d={`M 56 578 q 12 34 ${14 + sway * 0.6} 62 l 14 -6 q -4 -34 -14 -60 Z`} />
      <ellipse cx={52} cy={576} rx={20} ry={16} />
    </g>
  </g>;
};
