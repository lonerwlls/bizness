// Персонажи В ПОЛНЫЙ РОСТ в стиле «аэрограф» (3.12.2026).
// Голова и плечи — готовые портреты из Family.tsx, ниже дорисованы тело, руки, ноги.
// Единицы — как у портрета (лицо по центру x=540). Ступни: бабушка y=5960, мальчик y=4900.
// sit: 0 — стоит, 1 — сидит (вид спереди: верх опускается, колени выходят вперёд, голени вертикально).
import React from "react";
import { GrannyPortrait, BoyPortrait } from "./Family";
import { GrandpaPortrait } from "./Grandpa";

type P = [number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lp = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** гладкий замкнутый контур (Catmull-Rom) */
const smooth = (pts: P[], closed = true) => {
  const n = pts.length;
  const g = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return closed ? d + " Z" : d;
};

/** «колбаса» по точкам с толщинами: рука, нога */
const limb = (pts: [number, number, number][]) => {
  const L: P[] = [], R: P[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const w = p[2] / 2;
    L.push([p[0] - dy * w, p[1] + dx * w]);
    R.push([p[0] + dy * w, p[1] - dx * w]);
  });
  return smooth([...L, ...R.reverse()]);
};
/** сторона «тени» у конечности (смещённая полоса) */
const limbSide = (pts: [number, number, number][], side: number, k = 0.3) =>
  limb(pts.map(([x, y, w], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    return [x + dy * w * k * side * -1, y - dx * w * k * side * -1, w * 0.45] as [number, number, number];
  }));

/** двухзвенная рука: плечо S, кисть T, длины a,b, bend: +1/-1 куда гнётся локоть */
export const ik = (S: P, T: P, a: number, b: number, bend: number): P => {
  const dx = T[0] - S[0], dy = T[1] - S[1];
  const d = Math.min(a + b - 1, Math.max(Math.abs(a - b) + 1, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx);
  const al = Math.acos((a * a + d * d - b * b) / (2 * a * d));
  return [S[0] + a * Math.cos(base + bend * al), S[1] + a * Math.sin(base + bend * al)];
};

/** кисть руки: в локальных координатах смотрит вдоль +x (от запястья). grip — пальцы поджаты */
const Hand: React.FC<{ u: string; at: P; ang: number; s?: number; flip?: boolean; grip?: number; skin: [string, string, string]; old?: boolean }> = ({ u, at, ang, s = 1, flip, grip = 0, skin, old }) => {
  const fl = flip ? -1 : 1;
  const fingers = [-36, -12, 12, 34].map((y, i) => {
    const len = [92, 104, 98, 80][i] * (1 - grip * 0.45);
    return { y, len, w: [30, 32, 31, 27][i] };
  });
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${ang}) scale(${s} ${s * fl})`}>
      {/* ладонь */}
      <path d="M -6,-50 C 40,-60 96,-56 112,-40 C 122,-10 122,22 112,48 C 90,62 30,60 -6,48 Z" fill={`url(#${u}skin)`} stroke={skin[2]} strokeWidth={4} />
      {/* пальцы */}
      {fingers.map((g, i) => (
        <g key={i}>
          <path d={`M 104,${g.y} L ${104 + g.len},${g.y + grip * 18}`} stroke={skin[2]} strokeWidth={g.w + 7} strokeLinecap="round" />
          <path d={`M 104,${g.y} L ${104 + g.len},${g.y + grip * 18}`} stroke={skin[0]} strokeWidth={g.w} strokeLinecap="round" />
          <path d={`M 108,${g.y + g.w * 0.25} L ${100 + g.len},${g.y + g.w * 0.25 + grip * 18}`} stroke={skin[1]} strokeWidth={g.w * 0.4} strokeLinecap="round" opacity={0.7} />
          {/* суставы и ноготь */}
          {old && <path d={`M ${104 + g.len * 0.45},${g.y - g.w * 0.3} q 4,${g.w * 0.3} 0,${g.w * 0.6}`} stroke={skin[2]} strokeWidth={3} fill="none" opacity={0.7} />}
          <ellipse cx={104 + g.len - 6} cy={g.y - g.w * 0.18 + grip * 18} rx={11} ry={g.w * 0.26} fill="#f2d2c0" opacity={0.75} />
        </g>
      ))}
      {/* большой палец */}
      <path d="M 24,-40 C 50,-62 84,-66 112,-58" stroke={skin[2]} strokeWidth={38} strokeLinecap="round" fill="none" />
      <path d="M 24,-40 C 50,-62 84,-66 112,-58" stroke={skin[0]} strokeWidth={30} strokeLinecap="round" fill="none" />
      {/* вены и свет */}
      {old && <path d="M 4,-14 C 40,-20 70,-30 104,-34 M 10,10 C 50,6 80,4 104,-10" stroke="#7a6a9a" strokeWidth={5} fill="none" opacity={0.35} />}
      <ellipse cx={50} cy={-22} rx={40} ry={14} fill="#fff" opacity={0.18} filter={`url(#${u}b6)`} />
    </g>
  );
};

/** держатель: точка (540, footY) персонажа -> экран (x,y), масштаб s */
const W0 = -500, W1 = 1580, H0 = 190;
export const Figure: React.FC<{ x: number; y: number; s: number; footY: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, footY, style, children }) => (
  <div style={{ position: "absolute", left: x - (540 - W0) * s, top: y - (footY - H0) * s, width: (W1 - W0) * s, height: (footY + 200 - H0) * s, ...style }}>{children}</div>
);
/** экранная точка -> единицы персонажа */
export const toUnits = (X: number, Y: number, fx: number, fy: number, s: number, footY: number): P => [540 + (X - fx) / s, footY + (Y - fy) / s];

const Portrait: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  // портрет занимает x 70..1010, y 190..1861 внутри фигуры
  <div style={{ position: "absolute", left: `${((70 - W0) / (W1 - W0)) * 100}%`, width: `${(940 / (W1 - W0)) * 100}%`, top: 0, height: "100%" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: `${top}%`, aspectRatio: "940 / 1671" }}>{children}</div>
  </div>
);
const FigSvg: React.FC<{ footY: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ footY, children, style }) => (
  <svg viewBox={`${W0} ${H0} ${W1 - W0} ${footY + 200 - H0}`} width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>{children}</svg>
);
const Blurs: React.FC<{ u: string }> = ({ u }) => (
  <>
    {[6, 14, 28, 50].map((b) => <filter key={b} id={`${u}b${b}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={b} /></filter>)}
  </>
);

// ============================== БАБУШКА ==============================
export type GrannyBodyProps = {
  u: string; frame: number;
  sit?: number;           // 0..1
  handL?: P; handR?: P;   // цели кистей (единицы персонажа); L — левая на экране
  gripL?: number; gripR?: number;
  angL?: number; angR?: number; // поворот кисти (градусы) поверх направления предплечья
  apron?: boolean;
  blink?: number; mouth?: number; look?: number; smile?: number;
  holdL?: React.ReactNode; holdR?: React.ReactNode; // что в руке (рисуется в точке кисти)
  silhouette?: boolean;
};
const G_SKIN: [string, string, string] = ["#dcae92", "#b07a64", "#6a3c2e"];
export const GRANNY_FOOT = 5500;

export const GrannyBody: React.FC<GrannyBodyProps> = (p) => {
  const { u, frame, sit = 0, apron, silhouette } = p;
  const D = sit * 1080; // насколько опускается верх
  const SL: P = [226, 1890 + D], SR: P = [854, 1890 + D];
  const restL: P = [150, 3380 + D], restR: P = [930, 3380 + D];
  // на коленях руки лежат на подоле
  const lapL: P = [300, 4230], lapR: P = [780, 4230];
  const hL = p.handL ?? lp(restL, lapL, sit), hR = p.handR ?? lp(restR, lapR, sit);
  const UA = 760, FA = 700;
  const eL = ik(SL, hL, UA, FA, 1), eR = ik(SR, hR, UA, FA, -1);
  const ang = (e: P, h: P) => (Math.atan2(h[1] - e[1], h[0] - e[0]) * 180) / Math.PI;

  // ---- юбка (ситцевое платье) ----
  const sk = (st: P, se: P): P => lp(st, se, sit);
  const skirtL: P[] = [
    sk([300, 2760], [300, 2760 + D]),
    sk([140, 3240], [90, 4250]),
    sk([110, 4000], [70, 4420]),
    sk([90, 4700], [110, 4950]),
  ];
  const hemY = lerp(4720, 4960, sit);
  const skirt = smooth([...skirtL, [300, hemY + 30], [540, hemY + 50], [780, hemY + 30], ...skirtL.slice().reverse().map(([x, y]) => [1080 - x, y] as P)]);

  // ---- ноги (плотные чулки) ----
  const leg = (side: number): [number, number, number][] => {
    const X = (x: number) => (side < 0 ? x : 1080 - x);
    const st: [number, number, number][] = [[X(400), 3300, 320], [X(410), 4150, 240], [X(430), 4850, 190], [X(440), 5370, 130]];
    const se: [number, number, number][] = [[X(400), 4250, 340], [X(370), 4380, 320], [X(400), 4900, 200], [X(424), 5370, 134]];
    return st.map((a, i) => [lerp(a[0], se[i][0], sit), lerp(a[1], se[i][1], sit), lerp(a[2], se[i][2], sit)]);
  };
  const legs = [leg(-1), leg(1)];

  // ---- кофта (торс) ----
  const cardL: P[] = [[148, 1780 + D], [80, 2300 + D], [60, 2800 + D], [70, 3080 + D], [460, 3110 + D], [486, 1780 + D]];
  const cardR: P[] = cardL.map(([x, y]) => [1080 - x, y]);
  const panel = (pts: P[]) => `M${pts[0][0]} ${pts[0][1]} C${pts[0][0] - 8} ${pts[1][1] - 200} ${pts[1][0]} ${pts[1][1] - 120} ${pts[1][0]} ${pts[1][1]} C${pts[1][0]} ${pts[2][1] - 200} ${pts[2][0]} ${pts[2][1] - 200} ${pts[2][0]} ${pts[2][1]} L${pts[3][0]} ${pts[3][1]} Q${(pts[3][0] + pts[4][0]) / 2} ${pts[3][1] + 40} ${pts[4][0]} ${pts[4][1]} L${pts[5][0]} ${pts[5][1]} Z`;
  const bodice = `M330 ${1780 + D} L750 ${1780 + D} L790 ${2900 + D} L290 ${2900 + D} Z`;

  const sleeve = (S: P, E: P, H: P): [number, number, number][] => [[S[0], S[1], 190], [E[0], E[1], 160], [lerp(E[0], H[0], 0.84), lerp(E[1], H[1], 0.84), 140]];
  const sL = sleeve(SL, eL, hL), sR = sleeve(SR, eR, hR);

  const fill = (c: string) => (silhouette ? "#000" : c);
  const Arm = ({ s, side }: { s: [number, number, number][]; side: number }) => (
    <g>
      <path d={limb(s)} fill={fill(`url(#${u}knit)`)} stroke="#1d2228" strokeWidth={5} />
      {!silhouette && <path d={limbSide(s, side)} fill="#000" opacity={0.32} filter={`url(#${u}b14)`} />}
      {!silhouette && <path d={limbSide(s, -side, 0.35)} fill="#fff" opacity={0.08} filter={`url(#${u}b14)`} />}
      {/* манжета-резинка */}
      <path d={limb([s[2], [lerp(s[1][0], s[2][0], 0.86), lerp(s[1][1], s[2][1], 0.86), 150]])} fill={fill("#3e4a60")} />
    </g>
  );
  const handAng = (E: P, H: P, extra = 0) => ang(E, H) + extra;
  const skinFill = silhouette ? "#000" : undefined;

  return (
    <>
      <FigSvg footY={GRANNY_FOOT}>
        <defs>
          <Blurs u={u} />
          <pattern id={`${u}knit`} width="26" height="26" patternUnits="userSpaceOnUse">
            <rect width="26" height="26" fill="#5d6a80" />
            <path d="M0 0 L13 13 L26 0 M0 13 L13 26 L26 13" fill="none" stroke="#2c3444" strokeWidth={3} opacity={0.55} />
          </pattern>
          <pattern id={`${u}dress`} width="140" height="140" patternUnits="userSpaceOnUse">
            <rect width="140" height="140" fill="#c9b48a" />
            {[[30, 30], [100, 95]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-9} rx={6} ry={9} fill="#a8404a" transform={`rotate(${a})`} />)}<circle r={5} fill="#e8c860" /></g>
            ))}
            <path d="M60 70 q10 -8 20 0" stroke="#5a7a40" strokeWidth={4} fill="none" />
          </pattern>
          <linearGradient id={`${u}vol`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity={0.14} /><stop offset="0.4" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.5} />
          </linearGradient>
          <linearGradient id={`${u}stock`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5a4234" /><stop offset="0.35" stopColor="#8a6a54" /><stop offset="1" stopColor="#3a2a22" />
          </linearGradient>
          <radialGradient id={`${u}skin`} cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#ecc4a8" /><stop offset="0.6" stopColor={G_SKIN[0]} /><stop offset="1" stopColor={G_SKIN[1]} />
          </radialGradient>
          <linearGradient id={`${u}fade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#fff" stopOpacity={1} />
          </linearGradient>
          <mask id={`${u}seam`} maskUnits="userSpaceOnUse" x={W0} y={0} width={W1 - W0} height={9000}>
            <rect x={W0} y={1700 + D} width={W1 - W0} height={130} fill={`url(#${u}fade)`} />
            <rect x={W0} y={1829 + D} width={W1 - W0} height={9000} fill="#fff" />
          </mask>
        </defs>
        {/* ноги */}
        {legs.map((lg, i) => (
          <g key={i}>
            <path d={limb(lg)} fill={fill(`url(#${u}stock)`)} stroke="#1a120e" strokeWidth={5} />
            {!silhouette && <path d={limbSide(lg, i ? 1 : -1, 0.3)} fill="#000" opacity={0.35} filter={`url(#${u}b14)`} />}
            {/* колено при посадке */}
            {!silhouette && sit > 0.3 && <ellipse cx={lg[1][0]} cy={lg[1][1] - 40} rx={110} ry={70} fill="#fff" opacity={0.1 * sit} filter={`url(#${u}b28)`} />}
          </g>
        ))}
        {/* обувь: войлочные тапки */}
        {legs.map((lg, i) => {
          const x = lg[3][0];
          return (
            <g key={"sh" + i}>
              <path d={`M${x - 125} 5500 C${x - 135} 5420 ${x - 90} 5350 ${x} 5346 C${x + 90} 5350 ${x + 135} 5420 ${x + 125} 5500 Z`} fill={fill("#3a2e2a")} stroke="#120c0a" strokeWidth={5} />
              {!silhouette && <path d={`M${x - 80} 5390 C${x - 40} 5360 ${x + 40} 5360 ${x + 80} 5390`} stroke="#8a2a2a" strokeWidth={14} fill="none" />}
              {!silhouette && <ellipse cx={x - 30} cy={5390} rx={50} ry={16} fill="#fff" opacity={0.12} filter={`url(#${u}b6)`} />}
            </g>
          );
        })}
        {/* платье */}
        <path d={skirt} fill={fill(`url(#${u}dress)`)} stroke="#2a2018" strokeWidth={5} />
        {!silhouette && (
          <g>
            <path d={skirt} fill={`url(#${u}vol)`} />
            {/* складки: стоя — вертикальные, сидя — от колен вниз и по коленям */}
            {[330, 470, 610, 750].map((x, i) => <path key={i} d={`M${x} ${lerp(3400, 4420, sit)} q ${i % 2 ? 20 : -20} 500 ${i % 2 ? 40 : -40} ${hemY - lerp(3400, 4420, sit)}`} stroke="#000" strokeWidth={34} fill="none" opacity={0.2} filter={`url(#${u}b14)`} />)}
            <path d={`M540 ${lerp(3800, 4400, sit)} L540 ${hemY}`} stroke="#000" strokeWidth={50} opacity={0.15 + sit * 0.2} filter={`url(#${u}b28)`} />
            {sit > 0.2 && [-1, 1].map((k) => <g key={k} opacity={sit}>
              <ellipse cx={540 + k * 175} cy={4330} rx={170} ry={95} fill="#fff" opacity={0.2} filter={`url(#${u}b28)`} />
              <path d={`M${540 + k * 175 - 190} 4450 Q${540 + k * 175} 4520 ${540 + k * 175 + 190} 4450`} stroke="#000" strokeWidth={60} fill="none" opacity={0.3} filter={`url(#${u}b28)`} />
            </g>)}
            {sit > 0.2 && <path d={`M140 ${4260} Q540 ${4160} 940 ${4260}`} stroke="#fff" strokeWidth={120} fill="none" opacity={0.12 * sit} filter={`url(#${u}b28)`} />}
            <path d={`M100 ${hemY - 10} Q540 ${hemY + 70} 980 ${hemY - 10}`} stroke="#5a3a2a" strokeWidth={16} fill="none" opacity={0.5} />
          </g>
        )}
        {/* фартук */}
        {apron && !silhouette && (
          <g>
            <path d={`M330 ${2800 + D} L750 ${2800 + D} C760 ${3600 + D * 0.6} 800 ${lerp(4150, 4450, sit)} 790 ${lerp(4350, 4600, sit)} L290 ${lerp(4350, 4600, sit)} C280 ${lerp(4150, 4450, sit)} 320 ${3600 + D * 0.6} 340 ${2800 + D} Z`} fill="#d8d0bc" stroke="#4a4232" strokeWidth={5} />
            <path d={`M300 ${lerp(4300, 4550, sit)} L780 ${lerp(4300, 4550, sit)}`} stroke="#8a2a2a" strokeWidth={18} />
            <path d={`M440 ${3200 + D} q 20 600 -20 ${1300 - D * 0.3}`} stroke="#000" strokeWidth={30} opacity={0.12} fill="none" filter={`url(#${u}b14)`} />
            <rect x={290} y={2780 + D} width={480} height={40} fill="#c8c0aa" stroke="#4a4232" strokeWidth={4} />
          </g>
        )}
        {/* торс: лиф платья + кофта (под портретом) */}
        <path d={bodice} fill={fill(`url(#${u}dress)`)} />
        <path d={panel(cardL)} fill={fill(`url(#${u}knit)`)} stroke="#1d2228" strokeWidth={5} />
        <path d={panel(cardR)} fill={fill(`url(#${u}knit)`)} stroke="#1d2228" strokeWidth={5} />
        {/* задняя рука (если тянется за спину — нет; обе рисуем спереди) */}
      </FigSvg>
      <Portrait top={(D / (GRANNY_FOOT + 200 - H0)) * 100}>
        <div style={{ position: "absolute", inset: 0, filter: silhouette ? "brightness(0)" : undefined }}>
          <GrannyPortrait frame={frame} blink={p.blink} mouth={p.mouth} look={p.look} smile={p.smile} />
        </div>
      </Portrait>
      <FigSvg footY={GRANNY_FOOT}>
        {/* продолжение кофты поверх нижнего края портрета (мягкий шов) */}
        <g mask={`url(#${u}seam)`}>
          <path d={bodice} fill={fill(`url(#${u}dress)`)} />
          <path d={panel(cardL)} fill={fill(`url(#${u}knit)`)} stroke="#1d2228" strokeWidth={5} />
          <path d={panel(cardR)} fill={fill(`url(#${u}knit)`)} stroke="#1d2228" strokeWidth={5} />
          {!silhouette && <><path d={panel(cardL)} fill={`url(#${u}vol)`} /><path d={panel(cardR)} fill={`url(#${u}vol)`} /></>}
          {!silhouette && [2000, 2140, 2280, 2420, 2560, 2700].map((y) => <g key={y}><circle cx={488} cy={y + D} r={14} fill="#d8c8a8" stroke="#5a4a30" strokeWidth={2} /><circle cx={484} cy={y - 4 + D} r={4} fill="#fff" opacity={0.6} /></g>)}
          {!silhouette && <>
            <path d={`M486 ${1780 + D} L460 ${3110 + D}`} stroke="#3e4a60" strokeWidth={24} />
            <path d={`M594 ${1780 + D} L620 ${3110 + D}`} stroke="#3e4a60" strokeWidth={24} />
            <path d={`M100 ${3080 + D} Q290 ${3130 + D} 460 ${3110 + D} M620 ${3110 + D} Q790 ${3130 + D} 980 ${3080 + D}`} stroke="#3e4a60" strokeWidth={30} fill="none" />
            {/* карман кофты */}
            <rect x={190} y={2620 + D} width={170} height={190} rx={14} fill="none" stroke="#2c3444" strokeWidth={6} opacity={0.7} />
          </>}
        </g>
        {/* руки */}
        <Arm s={sL} side={-1} />
        <Arm s={sR} side={1} />
        {/* кисти + то, что в руках */}
        <g style={{ filter: skinFill ? "brightness(0)" : undefined }}>
          <Hand u={u} at={sL[2].slice(0, 2) as P} ang={handAng(eL, hL, p.angL ?? 0)} s={1.75} flip={false} grip={p.gripL ?? 0} skin={G_SKIN} old />
          <Hand u={u} at={sR[2].slice(0, 2) as P} ang={handAng(eR, hR, p.angR ?? 0)} s={1.75} flip grip={p.gripR ?? 0} skin={G_SKIN} old />
        </g>
        {p.holdL && <g transform={`translate(${hL[0]} ${hL[1]})`}>{p.holdL}</g>}
        {p.holdR && <g transform={`translate(${hR[0]} ${hR[1]})`}>{p.holdR}</g>}
      </FigSvg>
    </>
  );
};

// ============================== МАЛЬЧИК ==============================
export type BoyBodyProps = {
  u: string; frame: number; sit?: number;
  handL?: P; handR?: P; gripL?: number; gripR?: number;
  blink?: number; mouth?: number; look?: number; smile?: number; fear?: number;
  silhouette?: boolean;
  layer?: "all" | "arms"; // arms — только руки (поверх стола)
};
const B_SKIN: [string, string, string] = ["#ecbea2", "#d39c82", "#8a5440"];
export const BOY_FOOT = 4600;

export const BoyBody: React.FC<BoyBodyProps> = (p) => {
  const { u, frame, sit = 0, silhouette, layer = "all" } = p;
  const armsOnly = layer === "arms";
  const D = sit * 640;
  const SL: P = [236, 1880 + D], SR: P = [844, 1880 + D];
  const hL = p.handL ?? [176, 3080 + D], hR = p.handR ?? [904, 3080 + D];
  const UA = 620, FA = 560;
  const eL = ik(SL, hL, UA, FA, 1), eR = ik(SR, hR, UA, FA, -1);
  const ang = (e: P, h: P) => (Math.atan2(h[1] - e[1], h[0] - e[0]) * 180) / Math.PI;
  const fill = (c: string) => (silhouette ? "#000" : c);

  const leg = (side: number): [number, number, number][] => {
    const X = (x: number) => (side < 0 ? x : 1080 - x);
    const st: [number, number, number][] = [[X(410), 2950, 270], [X(418), 3700, 175], [X(428), 4150, 140], [X(432), 4480, 108]];
    const se: [number, number, number][] = [[X(400), 3560, 290], [X(372), 3700, 250], [X(395), 4150, 150], [X(420), 4480, 112]];
    return st.map((a, i) => [lerp(a[0], se[i][0], sit), lerp(a[1], se[i][1], sit), lerp(a[2], se[i][2], sit)]);
  };
  const legs = [leg(-1), leg(1)];
  const shirt = `M156 ${1780 + D} C200 ${2000 + D} 250 ${2200 + D} 244 ${2720 + D} Q540 ${2780 + D} 836 ${2720 + D} C830 ${2200 + D} 880 ${2000 + D} 924 ${1780 + D} Z`;
  const shortsTop = 2660 + D;
  const shorts = sit < 0.5
    ? `M200 ${shortsTop} L880 ${shortsTop} L900 3330 L580 3330 L540 3080 L500 3330 L180 3330 Z`
    : `M200 ${shortsTop} L880 ${shortsTop} C920 3560 900 3680 880 3760 L590 3780 L540 3560 L490 3780 L200 3760 C180 3680 160 3560 200 ${shortsTop} Z`;
  const arm = (S: P, E: P, H: P): [number, number, number][] => [[S[0], S[1], 150], [E[0], E[1], 120], [lerp(E[0], H[0], 0.86), lerp(E[1], H[1], 0.86), 105]];
  const aL = arm(SL, eL, hL), aR = arm(SR, eR, hR);
  const sleeve = (S: P, E: P): [number, number, number][] => [[S[0], S[1], 190], [lerp(S[0], E[0], 0.5), lerp(S[1], E[1], 0.5), 165]];

  return (
    <>
      {!armsOnly && <><FigSvg footY={BOY_FOOT}>
        <defs>
          <Blurs u={u} />
          <linearGradient id={`${u}vol`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity={0.12} /><stop offset="0.4" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} />
          </linearGradient>
          <radialGradient id={`${u}skin`} cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#f8dcc4" /><stop offset="0.6" stopColor={B_SKIN[0]} /><stop offset="1" stopColor={B_SKIN[1]} />
          </radialGradient>
          <linearGradient id={`${u}leg`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c8907a" /><stop offset="0.35" stopColor="#ecbea2" /><stop offset="1" stopColor="#a8705a" />
          </linearGradient>
          <linearGradient id={`${u}fade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#fff" stopOpacity={1} />
          </linearGradient>
          <mask id={`${u}seam`} maskUnits="userSpaceOnUse" x={W0} y={0} width={W1 - W0} height={9000}>
            <rect x={W0} y={1720 + D} width={W1 - W0} height={120} fill={`url(#${u}fade)`} />
            <rect x={W0} y={1839 + D} width={W1 - W0} height={9000} fill="#fff" />
          </mask>
          <clipPath id={`${u}shC`}><path d={shirt} /></clipPath>
        </defs>
        {legs.map((lg, i) => (
          <g key={i}>
            <path d={limb(lg)} fill={fill(`url(#${u}leg)`)} stroke="#6a3a2a" strokeWidth={4} />
            {!silhouette && <path d={limbSide(lg, i ? 1 : -1, 0.3)} fill="#5a2a1a" opacity={0.3} filter={`url(#${u}b14)`} />}
            {/* носок */}
            <path d={limb([[lg[3][0], 4300, 116], [lg[3][0], 4500, 112]])} fill={fill("#e8e4da")} stroke="#6a6458" strokeWidth={4} />
            {/* сандалия/кеда */}
            <path d={`M${lg[3][0] - 110} 4600 C${lg[3][0] - 120} 4530 ${lg[3][0] - 75} 4466 ${lg[3][0]} 4462 C${lg[3][0] + 75} 4466 ${lg[3][0] + 120} 4530 ${lg[3][0] + 110} 4600 Z`} fill={fill("#3a5a8a")} stroke="#101a2a" strokeWidth={5} />
            {!silhouette && <path d={`M${lg[3][0] - 106} 4586 L${lg[3][0] + 106} 4586`} stroke="#f0ece0" strokeWidth={18} />}
          </g>
        ))}
        <path d={shorts} fill={fill("#2e3a5a")} stroke="#0e1424" strokeWidth={5} />
        {!silhouette && <path d={shorts} fill={`url(#${u}vol)`} />}
        <path d={shirt} fill={fill("#4f8a54")} stroke="#1d2a20" strokeWidth={5} />
      </FigSvg>
      <Portrait top={(D / (BOY_FOOT + 200 - H0)) * 100}>
        <div style={{ position: "absolute", inset: 0, filter: silhouette ? "brightness(0)" : undefined }}>
          <BoyPortrait frame={frame} blink={p.blink} mouth={p.mouth} look={p.look} smile={p.smile} fear={p.fear} />
        </div>
      </Portrait></>}
      <FigSvg footY={BOY_FOOT}>
        {!armsOnly && <g mask={`url(#${u}seam)`}>
          <path d={shirt} fill={fill("#4f8a54")} stroke="#1d2a20" strokeWidth={5} />
          {!silhouette && <g clipPath={`url(#${u}shC)`}>
            {[1500, 1590, 1680, 1770, 1860, 1950, 2040, 2130, 2220, 2310, 2400, 2490, 2580, 2670].map((y) => <path key={y} d={`M100 ${y + 30 + D} Q540 ${y - 24 + D} 980 ${y + 30 + D}`} stroke="#e8e0c8" strokeWidth={26} fill="none" opacity={0.6} />)}
            <path d={shirt} fill={`url(#${u}vol)`} />
          </g>}
        </g>}
        {[{ a: aL, s: SL, e: eL, side: -1 }, { a: aR, s: SR, e: eR, side: 1 }].map(({ a, s, e, side }, i) => (
          <g key={i}>
            <path d={limb(a)} fill={fill(`url(#${u}leg)`)} stroke="#6a3a2a" strokeWidth={4} />
            {!silhouette && <path d={limbSide(a, side)} fill="#5a2a1a" opacity={0.28} filter={`url(#${u}b14)`} />}
            <path d={limb(sleeve(s, e))} fill={fill("#4f8a54")} stroke="#1d2a20" strokeWidth={5} />
            {!silhouette && <path d={limbSide(sleeve(s, e), side)} fill="#000" opacity={0.25} filter={`url(#${u}b14)`} />}
            {!silhouette && <path d={`M${lerp(s[0], e[0], 0.4) - 100} ${lerp(s[1], e[1], 0.42)} L${lerp(s[0], e[0], 0.4) + 100} ${lerp(s[1], e[1], 0.42)}`} stroke="#e8e0c8" strokeWidth={22} opacity={0.5} />}
          </g>
        ))}
        <g style={{ filter: silhouette ? "brightness(0)" : undefined }}>
          <Hand u={u} at={aL[2].slice(0, 2) as P} ang={ang(eL, hL)} s={1.2} grip={p.gripL ?? 0} skin={B_SKIN} />
          <Hand u={u} at={aR[2].slice(0, 2) as P} ang={ang(eR, hR)} s={1.2} flip grip={p.gripR ?? 0} skin={B_SKIN} />
        </g>
      </FigSvg>
    </>
  );
};

// ============================== ДЕД ==============================
export const GRANDPA_FOOT = 5800;
export type GrandpaBodyProps = Omit<GrannyBodyProps, "apron">;
const D_SKIN: [string, string, string] = ["#d4a086", "#a8705a", "#643a2c"];
export const GrandpaBody: React.FC<GrandpaBodyProps> = (p) => {
  const { u, frame, sit = 0, silhouette } = p;
  const F = GRANDPA_FOOT;
  const D = sit * 1100;
  const SL: P = [214, 1880 + D], SR: P = [866, 1880 + D];
  const restL: P = [140, 3420 + D], restR: P = [940, 3420 + D];
  const lapL: P = [330, 4300], lapR: P = [750, 4300];
  const hL = p.handL ?? lp(restL, lapL, sit), hR = p.handR ?? lp(restR, lapR, sit);
  const UA = 800, FA = 740;
  const eL = ik(SL, hL, UA, FA, 1), eR = ik(SR, hR, UA, FA, -1);
  const ang = (e: P, h: P) => (Math.atan2(h[1] - e[1], h[0] - e[0]) * 180) / Math.PI;
  const fill = (c: string) => (silhouette ? "#000" : c);
  // ноги в брюках
  const leg = (side: number): [number, number, number][] => {
    const X = (x: number) => (side < 0 ? x : 1080 - x);
    const st: [number, number, number][] = [[X(390), 3150, 330], [X(400), 4380, 250], [X(410), 5150, 215], [X(418), 5660, 200]];
    const se: [number, number, number][] = [[X(380), 4250, 360], [X(350), 4400, 330], [X(380), 5150, 225], [X(400), 5660, 205]];
    return st.map((a, i) => [lerp(a[0], se[i][0], sit), lerp(a[1], se[i][1], sit), lerp(a[2], se[i][2], sit)]);
  };
  const legs = [leg(-1), leg(1)];
  const hip = lerp(3060, 3060 + D, 1);
  const pelvis = `M250 ${hip - 120} L830 ${hip - 120} L850 ${hip + 200 + sit * 60} L540 ${hip + 260 + sit * 60} L230 ${hip + 200 + sit * 60} Z`;
  const jacketL: P[] = [[150, 1780 + D], [120, 2300 + D], [110, 2800 + D], [120, 3180 + D], [500, 3200 + D], [500, 1780 + D]];
  const jacketR: P[] = jacketL.map(([x, y]) => [1080 - x, y]);
  const panel = (pts: P[]) => `M${pts[0][0]} ${pts[0][1]} C${pts[0][0] - 8} ${pts[1][1] - 200} ${pts[1][0]} ${pts[1][1] - 120} ${pts[1][0]} ${pts[1][1]} C${pts[1][0]} ${pts[2][1] - 200} ${pts[2][0]} ${pts[2][1] - 200} ${pts[2][0]} ${pts[2][1]} L${pts[3][0]} ${pts[3][1]} Q${(pts[3][0] + pts[4][0]) / 2} ${pts[3][1] + 30} ${pts[4][0]} ${pts[4][1]} L${pts[5][0]} ${pts[5][1]} Z`;
  const shirt = `M380 ${1780 + D} L700 ${1780 + D} L720 ${3100 + D} L360 ${3100 + D} Z`;
  const sleeve = (S: P, E: P, H: P): [number, number, number][] => [[S[0], S[1], 220], [E[0], E[1], 185], [lerp(E[0], H[0], 0.84), lerp(E[1], H[1], 0.84), 160]];
  const sL = sleeve(SL, eL, hL), sR = sleeve(SR, eR, hR);
  const Arm = ({ s, side }: { s: [number, number, number][]; side: number }) => (
    <g>
      <path d={limb(s)} fill={fill(`url(#${u}jk)`)} stroke="#16140f" strokeWidth={5} />
      {!silhouette && <path d={limbSide(s, side)} fill="#000" opacity={0.35} filter={`url(#${u}b14)`} />}
      {!silhouette && <path d={limbSide(s, -side, 0.35)} fill="#fff" opacity={0.07} filter={`url(#${u}b14)`} />}
      {!silhouette && <path d={`M${lerp(s[1][0], s[2][0], 0.8) - 60} ${lerp(s[1][1], s[2][1], 0.8)} l 120 0`} stroke="#2a2820" strokeWidth={6} opacity={0.6} />}
    </g>
  );
  return (
    <>
      <FigSvg footY={F}>
        <defs>
          <Blurs u={u} />
          <pattern id={`${u}jk`} width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="#5a5642" />
            <path d="M0 6 L24 6 M0 18 L24 18" stroke="#46432f" strokeWidth={3} />
          </pattern>
          <pattern id={`${u}pl`} width="60" height="60" patternUnits="userSpaceOnUse">
            <rect width="60" height="60" fill="#7a3a34" />
            <rect x="0" y="22" width="60" height="14" fill="#2e3a5a" opacity={0.7} />
            <rect x="22" y="0" width="14" height="60" fill="#2e3a5a" opacity={0.7} />
          </pattern>
          <linearGradient id={`${u}tr`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2a2c34" /><stop offset="0.35" stopColor="#4a4e5a" /><stop offset="1" stopColor="#1a1c22" />
          </linearGradient>
          <linearGradient id={`${u}vol`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity={0.12} /><stop offset="0.4" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.5} />
          </linearGradient>
          <radialGradient id={`${u}skin`} cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#e6b89c" /><stop offset="0.6" stopColor={D_SKIN[0]} /><stop offset="1" stopColor={D_SKIN[1]} />
          </radialGradient>
          <linearGradient id={`${u}fade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#fff" stopOpacity={1} />
          </linearGradient>
          <mask id={`${u}seam`} maskUnits="userSpaceOnUse" x={W0} y={0} width={W1 - W0} height={9000}>
            <rect x={W0} y={1700 + D} width={W1 - W0} height={130} fill={`url(#${u}fade)`} />
            <rect x={W0} y={1829 + D} width={W1 - W0} height={9000} fill="#fff" />
          </mask>
        </defs>
        {legs.map((lg, i) => (
          <g key={i}>
            <path d={limb(lg)} fill={fill(`url(#${u}tr)`)} stroke="#0e0f12" strokeWidth={5} />
            {!silhouette && <path d={limbSide(lg, i ? 1 : -1, 0.3)} fill="#000" opacity={0.35} filter={`url(#${u}b14)`} />}
            {!silhouette && <path d={`M${lg[1][0]} ${lg[1][1] + 60} L${lg[2][0]} ${lg[2][1]}`} stroke="#6a6e7a" strokeWidth={6} opacity={0.4} />}
            {!silhouette && sit > 0.3 && <ellipse cx={lg[1][0]} cy={lg[1][1] - 30} rx={130} ry={80} fill="#fff" opacity={0.12 * sit} filter={`url(#${u}b28)`} />}
          </g>
        ))}
        {/* сапоги */}
        {legs.map((lg, i) => {
          const x = lg[3][0];
          return (
            <g key={"b" + i}>
              <path d={`M${x - 120} ${F} C${x - 130} ${F - 120} ${x - 110} ${F - 280} ${x - 100} ${F - 330} L${x + 100} ${F - 330} C${x + 110} ${F - 280} ${x + 130} ${F - 120} ${x + 120} ${F} Z`} fill={fill("#1e1a16")} stroke="#0a0806" strokeWidth={5} />
              {!silhouette && <path d={`M${x - 70} ${F - 300} C${x - 80} ${F - 200} ${x - 74} ${F - 100} ${x - 60} ${F - 30}`} stroke="#fff" strokeWidth={14} opacity={0.15} fill="none" filter={`url(#${u}b6)`} />}
              {!silhouette && <rect x={x - 124} y={F - 26} width={248} height={26} fill="#0a0806" />}
            </g>
          );
        })}
        <path d={pelvis} fill={fill(`url(#${u}tr)`)} stroke="#0e0f12" strokeWidth={5} />
        <path d={shirt} fill={fill(`url(#${u}pl)`)} />
        <path d={panel(jacketL)} fill={fill(`url(#${u}jk)`)} stroke="#16140f" strokeWidth={5} />
        <path d={panel(jacketR)} fill={fill(`url(#${u}jk)`)} stroke="#16140f" strokeWidth={5} />
      </FigSvg>
      <Portrait top={(D / (F + 200 - H0)) * 100}>
        <div style={{ position: "absolute", inset: 0, filter: silhouette ? "brightness(0)" : undefined }}>
          <GrandpaPortrait frame={frame} blink={p.blink} mouth={p.mouth} look={p.look} smile={p.smile} />
        </div>
      </Portrait>
      <FigSvg footY={F}>
        <g mask={`url(#${u}seam)`}>
          <path d={shirt} fill={fill(`url(#${u}pl)`)} />
          <path d={panel(jacketL)} fill={fill(`url(#${u}jk)`)} stroke="#16140f" strokeWidth={5} />
          <path d={panel(jacketR)} fill={fill(`url(#${u}jk)`)} stroke="#16140f" strokeWidth={5} />
          {!silhouette && <><path d={panel(jacketL)} fill={`url(#${u}vol)`} /><path d={panel(jacketR)} fill={`url(#${u}vol)`} />
            {[2100, 2400, 2700].map((y) => <circle key={y} cx={470} cy={y + D} r={16} fill="#2a2820" stroke="#0e0d0a" strokeWidth={3} />)}
            <rect x={200} y={2650 + D} width={200} height={230} rx={10} fill="none" stroke="#2a2820" strokeWidth={6} />
            <rect x={680} y={2650 + D} width={200} height={230} rx={10} fill="none" stroke="#2a2820" strokeWidth={6} />
            <path d={`M520 ${2300 + D} q 6 400 -10 800`} stroke="#000" strokeWidth={40} opacity={0.2} fill="none" filter={`url(#${u}b14)`} />
          </>}
        </g>
        <Arm s={sL} side={-1} />
        <Arm s={sR} side={1} />
        <g style={{ filter: silhouette ? "brightness(0)" : undefined }}>
          <Hand u={u} at={sL[2].slice(0, 2) as P} ang={ang(eL, hL) + (p.angL ?? 0)} s={1.85} grip={p.gripL ?? 0} skin={D_SKIN} old />
          <Hand u={u} at={sR[2].slice(0, 2) as P} ang={ang(eR, hR) + (p.angR ?? 0)} s={1.85} flip grip={p.gripR ?? 0} skin={D_SKIN} old />
        </g>
        {p.holdL && <g transform={`translate(${hL[0]} ${hL[1]})`}>{p.holdL}</g>}
        {p.holdR && <g transform={`translate(${hR[0]} ${hR[1]})`}>{p.holdR}</g>}
      </FigSvg>
    </>
  );
};
