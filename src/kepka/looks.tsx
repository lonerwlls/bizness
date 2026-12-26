// Четыре человека одной группы: волосы прядями, бороды, шрам, накидка. Центр головы (0,0), R = 300.
import React from "react";
type P = [number, number];
const INK = "#161616";
const rnd = (n: number) => { const v = Math.sin(n * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v); };
export type Lock = { b: P; t: P; w: number; k: number };
const lockD = ({ b, t, w, k }: Lock) => {
  const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.max(1, Math.hypot(dx, dy)), nx = -dy / L, ny = dx / L;
  const c1: P = [b[0] + dx * 0.35 + nx * k * 0.7, b[1] + dy * 0.35 + ny * k * 0.7], c2: P = [b[0] + dx * 0.75 + nx * k, b[1] + dy * 0.75 + ny * k];
  return `M ${b[0] - nx * w} ${b[1] - ny * w} C ${c1[0] - nx * w} ${c1[1] - ny * w} ${c2[0] - nx * w * 0.6} ${c2[1] - ny * w * 0.6} ${t[0]} ${t[1]} C ${c2[0] + nx * w * 0.6} ${c2[1] + ny * w * 0.6} ${c1[0] + nx * w} ${c1[1] + ny * w} ${b[0] + nx * w} ${b[1] + ny * w} Z`;
};
// контур общий: сначала все пряди чернилами, потом заливка — внутри линий нет
export const Mass: React.FC<{ locks: Lock[]; base?: string; fill: string; hi: string; lo: string; seed?: number }> = ({ locks, base = "", fill, hi, lo, seed = 0 }) => {
  const d = base + locks.map(lockD).join(" ");
  const line = (l: Lock, o: number) => { const dx = l.t[0] - l.b[0], dy = l.t[1] - l.b[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, q = o * l.w * 0.5; const p = (u: number, k: number): P => [l.b[0] + dx * u + nx * (k + q * (1 - u)), l.b[1] + dy * u + ny * (k + q * (1 - u))]; const a = p(0.15, l.k * 0.35), m = p(0.5, l.k * 0.9), e = p(0.84, l.k * 0.6); return `M ${a[0]} ${a[1]} Q ${m[0]} ${m[1]} ${e[0]} ${e[1]}`; };
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d={d} fill={INK} stroke={INK} strokeWidth={17} />
    <path d={d} fill={fill} />
    <path d={locks.filter((_, i) => rnd(i + seed) > 0.35).map((l) => line(l, 0.9)).join(" ")} stroke={lo} strokeWidth={8} fill="none" />
    <path d={locks.filter((_, i) => rnd(i + seed + 0.5) > 0.5).map((l) => line(l, -0.7)).join(" ")} stroke={hi} strokeWidth={6} fill="none" opacity={0.8} />
  </g>;
};
export type LookId = "hero" | "brother" | "teen" | "elder" | "kidHero" | "kidBro" | "woman" | "hunter" | "runa" | "nayra" | "stille" | "alte" | "neo";
type Look = { fill: [string, string, string]; hi: string; lo: string; brow: string; browW: number; back: number; side: number; vol: number; bang: number; seed: number; body: number; fur: [string, string, string]; patch: boolean; beard?: { len: number; full: boolean }; scar?: boolean; mantle?: boolean; wrinkles?: boolean; lash?: boolean; plain?: boolean };
export const LOOKS: Record<LookId, Look> = {
  hero: { fill: ["#6f472c", "#4f311e", "#352012"], hi: "#8d6041", lo: "#2f1b0e", brow: "#2c1a0e", browW: 16, back: 430, side: 215, vol: 58, bang: -84, seed: 3, body: 1, fur: ["#a8784a", "#8c5f38", "#573619"], patch: true },
  brother: { fill: ["#40302a", "#2a1e1a", "#18100d"], hi: "#65493c", lo: "#0f0907", brow: "#1a100b", browW: 21, back: 590, side: 330, vol: 40, bang: -100, seed: 21, body: 1.2, fur: ["#7d6a58", "#5f4d3e", "#372b21"], patch: false, beard: { len: 34, full: false }, scar: true },
  teen: { fill: ["#3f2c22", "#2b1c14", "#1b110b"], hi: "#64463a", lo: "#120a06", brow: "#20130c", browW: 12, back: 0, side: 40, vol: 34, bang: -78, seed: 47, body: 0.84, fur: ["#c29a66", "#a67d4c", "#6e4e2a"], patch: false },
  elder: { fill: ["#dcdad3", "#b9b6ae", "#85827b"], hi: "#f4f2ec", lo: "#77746d", brow: "#a5a29a", browW: 20, back: 480, side: 260, vol: 26, bang: -175, seed: 63, body: 1.05, fur: ["#8b8076", "#6b6159", "#40382f"], patch: false, beard: { len: 95, full: true }, mantle: true, wrinkles: true },
  // братья в детстве и ещё двое из группы
  kidHero: { fill: ["#7b5033", "#583723", "#3b2415"], hi: "#9a6b49", lo: "#341f11", brow: "#2c1a0e", browW: 12, back: 0, side: 60, vol: 50, bang: -92, seed: 8, body: 0.84, fur: ["#b98a58", "#9a6d42", "#64421f"], patch: false },
  kidBro: { fill: ["#40302a", "#2a1e1a", "#18100d"], hi: "#65493c", lo: "#0f0907", brow: "#1a100b", browW: 14, back: 390, side: 170, vol: 40, bang: -100, seed: 21, body: 0.9, fur: ["#7d6a58", "#5f4d3e", "#372b21"], patch: false },
  woman: { fill: ["#7a3f22", "#5a2b17", "#3a1a0d"], hi: "#a05a34", lo: "#2e140a", brow: "#38190c", browW: 12, back: 640, side: 400, vol: 22, bang: -120, seed: 34, body: 0.92, fur: ["#b0916c", "#8f7250", "#5a4630"], patch: false },
  // Руна, мастерица из истории «Что под шкурой»
  runa: { fill: ["#a4552c", "#7f3b1c", "#55230f"], hi: "#cf7f4b", lo: "#421a0a", brow: "#4d210f", browW: 13, back: 0, side: 120, vol: 14, bang: -138, seed: 82, body: 0.94, fur: ["#b0916c", "#8f7250", "#5a4630"], patch: false, lash: true },
  // Найра из «Охотника в маске» и она же под капюшоном
  nayra: { fill: ["#33303a", "#1f1c25", "#100e14"], hi: "#5b5668", lo: "#08070a", brow: "#17141b", browW: 15, back: 640, side: 330, vol: 8, bang: -128, seed: 91, body: 0.94, fur: ["#b0916c", "#8f7250", "#5a4630"], patch: false, lash: true, plain: true },
  stille: { fill: ["#33303a", "#1f1c25", "#100e14"], hi: "#5b5668", lo: "#08070a", brow: "#17141b", browW: 15, back: 0, side: -40, vol: 0, bang: -150, seed: 91, body: 0.94, fur: ["#b0916c", "#8f7250", "#5a4630"], patch: false, plain: true },
  // герой канала «Was steckt da drin?»: то же лицо, короткая стрижка
  neo: { fill: ["#7b5033", "#583723", "#3b2415"], hi: "#9a6b49", lo: "#341f11", brow: "#2c1a0e", browW: 16, back: 0, side: -10, vol: 46, bang: -118, seed: 3, body: 1, fur: ["#a8784a", "#8c5f38", "#573619"], patch: false },
  // старейшая племени
  alte: { fill: ["#dcdad3", "#b9b6ae", "#85827b"], hi: "#f4f2ec", lo: "#77746d", brow: "#a5a29a", browW: 14, back: 610, side: 380, vol: 14, bang: -128, seed: 71, body: 0.92, fur: ["#8b8076", "#6b6159", "#40382f"], patch: false, mantle: true, wrinkles: true, lash: true, plain: true },
  hunter: { fill: ["#4a4038", "#332b26", "#1d1815"], hi: "#6d6056", lo: "#141010", brow: "#1c1613", browW: 20, back: 0, side: 90, vol: 26, bang: -140, seed: 55, body: 1.12, fur: ["#6f5a48", "#54432f", "#30251a"], patch: true, beard: { len: 52, full: true } },
};
export const HairBack: React.FC<{ look: LookId; id: string; raise?: number }> = ({ look, id, raise = 0 }) => {
  const o = LOOKS[look]; if (!o.back) return null;
  const locks: Lock[] = Array.from({ length: 15 }, (_, i) => {
    const u = i / 14 * 2 - 1, r = rnd(i + o.seed), r2 = rnd(i + o.seed + 0.4);
    return { b: [u * 262, 40], t: [u * (290 + (o.back - 400) * 0.1) + (r - 0.5) * 60, o.back - Math.abs(u) * 40 + (r2 - 0.5) * 90], w: 40, k: u * -34 + (r - 0.5) * 30 };
  });
  if (raise > 0) locks.forEach((l, i) => { const u = i / 7 - 1, r = rnd(i + 3.3); l.t = [l.t[0] + (u * 560 - l.t[0]) * raise, l.t[1] + (-430 + Math.abs(u) * 230 - r * 90 - l.t[1]) * raise]; });
  return <Mass locks={locks} fill={o.fill[2]} hi={o.lo} lo={o.lo} />;
};
export const HairFront: React.FC<{ look: LookId; id: string; raise?: number }> = ({ look, id, raise = 0 }) => {
  const o = LOOKS[look], s = o.seed, L: Lock[] = [];
  const top = -330 - o.vol * 0.7, crown = `M -300 30 C -345 -120 -330 ${top + 40} 0 ${top} C 330 ${top + 40} 345 -120 300 30 C 292 -60 262 -140 170 -205 Q 0 ${o.bang - 120} -170 -205 C -262 -140 -292 -60 -300 30 Z `;
  // торчащие пряди по кругу
  for (let i = 0; i < 17; i++) {
    const a = (-176 + i * 10.75) * Math.PI / 180, r = rnd(i + s), q = Math.cos(a) >= 0 ? 1 : -1, ex = o.vol * (0.5 + r * 1.3), da = q * (0.16 + r * 0.2);
    L.push({ b: [Math.cos(a) * 255, Math.sin(a) * 268], t: [Math.cos(a + da) * (318 + ex), Math.sin(a + da) * (322 + ex)], w: 46, k: q * -14 });
  }
  // чёлка: неровная, из пробора справа
  const n = 11;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) * 2 - 1, r = rnd(i + s + 9), r2 = rnd(i + s + 9.6);
    if (o.bang < -150 && Math.abs(u) < 0.55) continue; // залысина старика
    L.push({ b: [u * 205 + 34, -240 + Math.abs(u) * 40], t: [u * 262 - 26 + (r - 0.5) * 34, o.bang + u * u * 62 + (r2 - 0.5) * 48], w: 37, k: (u - 0.25) * -26 });
  }
  // пряди по бокам лица
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) {
    const r = rnd(i * 3 + s + q * 5 + 20), len = o.side * (1 - i * 0.17) + (r - 0.5) * 50;
    L.push({ b: [q * (284 - i * 7), -110 + i * 6], t: [q * (322 - i * 24 + (r - 0.5) * 26), len], w: 32, k: q * -(22 + r * 14) });
  }
  if (raise > 0) L.forEach((l, i) => { const r = rnd(i + 5.5), k = raise * (0.8 + rnd(i + 9.1) * 0.2), a = Math.atan2(Math.min(l.b[1], -60) - 150, l.b[0] * 1.15), R = 520 + r * 150; l.t = [l.t[0] + (Math.cos(a) * R + (r - 0.5) * 40 - l.t[0]) * k, l.t[1] + (Math.sin(a) * R + 90 - l.t[1]) * k]; l.w *= 1 - 0.35 * k; l.k *= 1 - k; });
  return <Mass locks={L} base={crown} fill={`url(#${id}hair)`} hi={o.hi} lo={o.lo} seed={s} />;
};
export const Beard: React.FC<{ look: LookId; id: string; tn: number }> = ({ look, id, tn }) => {
  const o = LOOKS[look], b = o.beard; if (!b) return null;
  const L: Lock[] = Array.from({ length: 15 }, (_, i) => {
    const a = (14 + i * 152 / 14) * Math.PI / 180, r = rnd(i + o.seed + 70), m = Math.sin(a), R = 250;
    return { b: [Math.cos(a) * R, m * R], t: [Math.cos(a) * (304 + b.len * 0.2) + (r - 0.5) * 24, m * 300 + b.len * (0.15 + m * 0.75) * (0.75 + r * 0.5)], w: 36, k: (r - 0.5) * 24 };
  });
  const x = tn * 50, base = `M -292 60 C -250 118 ${-160 + x} 176 ${-66 + x} 128 Q ${x} 112 ${66 + x} 128 C ${160 + x} 176 250 118 292 60 C 296 220 170 308 0 308 C -170 308 -296 220 -292 60 Z `;
  return b.full
    ? <g><Mass locks={L} base={base} fill={`url(#${id}hair)`} hi={o.hi} lo={o.lo} seed={5} /></g>
    : <g>{/* короткая щетина */}
      <path d={base} fill={o.fill[1]} opacity={0.26} />
      <path d={Array.from({ length: 150 }, (_, i) => { const a = (6 + rnd(i + 200) * 168) * Math.PI / 180, R = 205 + rnd(i + 400) * 82, px = Math.cos(a) * R, py = Math.sin(a) * R; return py < 128 + (1 - Math.abs(px) / 290) * 42 || (Math.abs(px - x) < 76 && py < 196) ? "" : `M ${px} ${py} l ${px * 0.02} 13`; }).join(" ")} stroke={o.fill[1]} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
    </g>;
};
export const FaceMarks: React.FC<{ look: LookId }> = ({ look }) => {
  const o = LOOKS[look];
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {o.scar && <g><path d="M 126 -98 Q 108 -58 116 -32 M 112 52 Q 116 74 106 92" stroke="#b98a86" strokeWidth={15} /><path d="M 126 -98 Q 108 -58 116 -32 M 112 52 Q 116 74 106 92" stroke="#7d4a47" strokeWidth={5} /></g>}
    {o.lash && <><path d="M -138 -22 l -22 -13 M -143 -6 l -25 -5 M -128 -35 l -15 -18 M 138 -22 l 22 -13 M 143 -6 l 25 -5 M 128 -35 l 15 -18" stroke={INK} strokeWidth={7} />{!o.plain && <path d="M -112 86 h .1 M -84 98 h .1 M -132 106 h .1 M -100 116 h .1 M 112 86 h .1 M 84 98 h .1 M 132 106 h .1 M 100 116 h .1" stroke="#b9805f" strokeWidth={11} opacity={0.65} />}</>}
    {o.wrinkles && <path d="M -96 -128 Q 0 -146 98 -126 M -76 -160 Q 4 -174 82 -158 M -158 4 l -30 -12 M -158 20 l -32 6 M 158 4 l 30 -12 M 158 20 l 32 6 M -124 62 Q -92 74 -58 62 M 124 62 Q 92 74 58 62" stroke="#77777c" strokeWidth={6} opacity={0.75} />}
  </g>;
};
// накидка старейшины на оба плеча
export const Mantle: React.FC<{ look: LookId }> = ({ look }) => {
  const o = LOOKS[look]; if (!o.mantle) return null;
  const L: Lock[] = []; for (let row = 0; row < 3; row++) for (let i = 0; i < 11 - row; i++) {
    const u = i / (10 - row) * 2 - 1, r = rnd(i + row * 20 + 300);
    L.push({ b: [u * (112 + (2 - row) * 16), 262 + (2 - row) * 44], t: [u * (142 + (2 - row) * 28) + (r - 0.5) * 24, 352 + (2 - row) * 50 - Math.abs(u) * 14 + r * 28], w: 25, k: u * -10 });
  }
  return <Mass locks={L} base="M -110 240 L 110 240 L 150 370 L -150 370 Z " fill="#5a5048" hi="#8f8375" lo="#2f2822" />;
};
export const Ornament: React.FC = () => <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
  <path d="M -96 318 Q 0 452 96 318" fill="none" strokeWidth={9} />
  {[-0.78, -0.5, -0.24, 0, 0.24, 0.5, 0.78].map((u, i) => <path key={i} transform={`translate(${u * 88} ${385 - u * u * 62}) rotate(${u * -34})`} d="M -7 -6 q 7 -8 14 0 l -3 34 q -4 9 -8 0 Z" fill="#ece2c8" />)}
</g>;

// затылок: вид со спины — волосы закрывают всё лицо
export const HairRear: React.FC<{ look: LookId; id: string }> = ({ look, id }) => {
  const o = LOOKS[look], end = o.back ? Math.min(o.back, 470) : 250, row = (n: number, y0: number, y1: number, k: number): Lock[] => Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1, r = rnd(i * 1.7 + o.seed + k), r2 = rnd(i + o.seed + k * 3); return { b: [u * 225, y0 + u * u * 70], t: [u * 292 + (r - 0.5) * 60, y1 - Math.abs(u) * 50 + (r2 - 0.5) * 80], w: 48, k: u * -30 + (r - 0.5) * 30 }; });
  return <><circle r={299} fill={o.fill[1]} /><Mass locks={row(13, 20, end, 1)} fill={o.fill[1]} hi={o.lo} lo={o.lo} /><Mass locks={row(11, -170, 130, 2)} fill={`url(#${id}hair)`} hi={o.hi} lo={o.lo} /></>;
};
