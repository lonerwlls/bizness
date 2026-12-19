// Гоша, нарисованный вектором по картинке нейросети. Целые руки и ноги (трубки с контуром),
// колени и локти сгибаются, настоящий шаг (опорная нога стоит на месте), мимика плавная.
// Координаты — как у исходной картинки 768×1376, начало — середина между подошвами (384, 1290).
import React from "react";
import { FaceP, FACES, blinkAt, noise } from "./anim";

export const C = {
  ink: "#3b1d10", skin: "#f8bf96", skinS: "#e99b74", skinL: "#ffd8b8",
  hair: "#71421f", hairL: "#94592b", hairD: "#4e2b13",
  tun: "#b46c30", tunL: "#c9823f", tunD: "#93531f", spot: "#6b3818",
  boot: "#6b4a33", bootS: "#553826", fur: "#7d5c40", furL: "#9a7656",
  iris: "#8a4c20", irisD: "#5a2e10", pupil: "#26120a", white: "#ffffff", cheek: "#f2877d",
  mouth: "#6e2218", tongue: "#e8706a",
};
const OL = 9; // толщина контура

export type HeroPose = {
  walk?: number; stride?: number;          // фаза шага (рад) и сила шага 0..1
  dir?: number;                             // направление ходьбы: 1 вправо, -1 влево
  handL?: [number, number]; handR?: [number, number]; // цель кисти (px картинки от ступней)
  crouch?: number; lean?: number; tilt?: number; jump?: number; turn?: number;
};

const FOOT: [number, number] = [384, 1290];
const SH_L: [number, number] = [268, 716], SH_R: [number, number] = [500, 716];
const HIP_L: [number, number] = [330, 995], HIP_R: [number, number] = [438, 995];
const UP = 150, FORE = 132, THIGH = 80, SHIN = 80, ANKLE_H = 150;
export const HERO_H = 1205;
const BODY = "M 246 750 Q 244 692 300 680 Q 386 664 472 680 Q 526 692 524 750 L 514 1000 L 256 1000 Z";
const NECK = "M 340 590 L 432 590 L 440 690 L 332 690 Z";
// шаг: длина половины шага (px картинки) — по ней сцена двигает героя без скольжения
export const STEP = 70;
export const walkDist = (phase: number) => (phase / Math.PI) * 2 * STEP;

// двухзвенная цепь: от a к цели t, длины l1, l2; bend = +1/-1 — в какую сторону сгиб
const ik2 = (a: [number, number], t: [number, number], l1: number, l2: number, bend: number): [number, number] => {
  const dx = t[0] - a[0], dy = t[1] - a[1];
  const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 1, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx);
  const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const ang = base + al * bend;
  return [a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1];
};

// трубка руки/ноги; mode: "ink" — только контур, "fill" — только заливка (чтобы рука и плечо были одним целым)
const Tube: React.FC<{ pts: [number, number][]; w: number; w2?: number; c: string; mode?: "ink" | "fill" | "both" }> = ({ pts, w, w2, c, mode = "both" }) => {
  const d = (p: [number, number][]) => p.map((q, i) => `${i ? "L" : "M"} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
  const seg1 = [pts[0], pts[1]] as [number, number][], seg2 = pts.length > 2 ? [pts[1], pts[2]] as [number, number][] : null;
  const ww = w2 ?? w;
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {mode !== "fill" && <><path d={d(seg1)} stroke={C.ink} strokeWidth={w + OL * 2} />{seg2 && <path d={d(seg2)} stroke={C.ink} strokeWidth={ww + OL * 2} />}</>}
    {mode !== "ink" && <><path d={d(seg1)} stroke={c} strokeWidth={w} />{seg2 && <path d={d(seg2)} stroke={c} strokeWidth={ww} />}</>}
  </g>;
};

// кисть: начало — запястье, смотрит вдоль предплечья; side=-1 левая (большой палец к телу, +x)
const Hand: React.FC<{ at: [number, number]; ang: number; side: number; fist?: boolean }> = ({ at, ang, side, fist }) => {
  const t = -side;
  const palm = fist
    ? `M -34 -6 Q -46 40 -26 70 Q 0 86 26 70 Q 46 40 34 -6 Z`
    : `M -34 -6 Q -48 30 -44 60 Q -44 90 -32 96 Q -24 100 -20 88 Q -18 106 -6 106 Q 4 106 4 92 Q 10 106 20 102 Q 30 98 28 84 Q 38 90 42 78 Q 46 50 34 -6 Z`;
  return <g transform={`translate(${at[0]} ${at[1]}) rotate(${ang}) scale(${-t * 1.12} 1.12)`} strokeLinejoin="round" strokeLinecap="round">
    <path d="M -24 18 Q -62 20 -64 46 Q -64 64 -44 60 Q -36 58 -30 48" fill={C.skin} stroke={C.ink} strokeWidth={OL} />
    <path d={palm} fill={C.skin} stroke={C.ink} strokeWidth={OL} />
    <path d="M -30 46 Q -26 40 -18 44" stroke={C.ink} strokeWidth={0} />
    {!fist && <path d="M -20 70 L -20 86 M -4 74 L -4 92 M 14 72 L 16 88" stroke={C.skinS} strokeWidth={5} />}
  </g>;
};

// сапог из меха. front=1 — вид спереди (стоит), 0 — вид сбоку (идёт, носок в сторону toe)
const Boot: React.FC<{ at: [number, number]; toe: number; rot?: number; front?: number }> = ({ at, toe, rot = 0, front = 1 }) => {
  const fur = "M -74 -134 Q -92 -150 -80 -164 Q -70 -158 -66 -170 Q -70 -190 -50 -186 Q -46 -200 -30 -192 Q -20 -206 -6 -194 Q 6 -208 20 -194 Q 34 -204 42 -188 Q 62 -194 64 -174 Q 80 -172 80 -158 Q 92 -146 74 -134 Q 0 -120 -74 -134 Z";
    const sd = `M -54 -146 L 54 -146 Q 60 -100 58 -58 Q 106 -58 116 -26 Q 120 2 90 4 L -60 4 Q -74 2 -70 -40 Q -64 -100 -54 -146 Z`;
  return <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${front > 0.5 ? (toe < 0 ? -1 : 1) : toe} 1)`} strokeLinejoin="round">
    {front > 0.5 ? <g>
      <path d="M -56 -146 L 56 -146 L 62 -60 L -62 -60 Z" fill={C.ink} stroke={C.ink} strokeWidth={OL * 2} strokeLinejoin="round" />
      <ellipse cx={14} cy={-34} rx={92} ry={40} fill={C.ink} stroke={C.ink} strokeWidth={OL * 2} />
      <path d="M -56 -146 L 56 -146 L 62 -60 L -62 -60 Z" fill={C.boot} />
      <ellipse cx={14} cy={-34} rx={92} ry={40} fill={C.boot} />
      <ellipse cx={30} cy={-50} rx={40} ry={14} fill="#8a6a50" opacity={0.6} />
    </g> : <path d={sd} fill={C.boot} stroke={C.ink} strokeWidth={OL} />}
    {front > 0.5 ? <path d="M -70 -10 Q 14 8 100 -14" stroke={C.bootS} strokeWidth={9} fill="none" opacity={0.8} />
      : <path d="M -66 -12 L 110 -12" stroke={C.bootS} strokeWidth={10} />}
    <path d="M 44 -120 Q 50 -90 50 -64" stroke={C.bootS} strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d={fur} fill={C.fur} stroke={C.ink} strokeWidth={OL} />
    <path d="M -40 -146 L -38 -166 M -12 -146 L -10 -174 M 20 -146 L 24 -172 M 48 -144 L 50 -162" stroke={C.furL} strokeWidth={5} strokeLinecap="round" />
  </g>;
};

// волосы: изогнутые пряди. [основание x, y, кончик x, y, ширина, изгиб]
const CLUMPS: number[][] = [
  // макушка: пряди зачёсаны в стороны, разной длины
  [330, 250, 262, 112, 130, -46], [392, 236, 380, 86, 120, -30], [446, 244, 498, 104, 124, 40], [500, 262, 590, 150, 120, 46],
  [282, 268, 186, 168, 120, -48], [360, 240, 318, 132, 90, -26], [424, 240, 446, 140, 90, 24],
  // бока сверху
  [246, 316, 104, 232, 130, -40], [532, 312, 672, 236, 128, 42], [222, 370, 82, 330, 120, -30], [556, 366, 700, 334, 120, 30],
  // бока: торчат в стороны и вниз
  [212, 420, 96, 420, 116, -36], [566, 420, 690, 428, 116, 36], [212, 470, 108, 520, 110, -34], [566, 470, 672, 524, 110, 34],
  [218, 520, 150, 604, 104, -26], [558, 520, 626, 602, 104, 26], [236, 560, 206, 654, 84, -14], [540, 560, 576, 652, 84, 16],
  // короткие пучки между — «лохматость»
  [270, 290, 170, 230, 70, -20], [506, 288, 608, 224, 70, 22], [232, 444, 150, 470, 64, -14], [548, 446, 640, 470, 64, 14],
];
const clumpD = (c: number[]) => {
  const [bx, by, tx0, ty0, w, bend0] = c;
  const bend = bend0 * 1.25 + 22;
  const tx = bx + (tx0 - bx) * 0.9, ty = by + (ty0 - by) * 0.9;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L;
  const l = [bx + nx * w / 2, by + ny * w / 2], r = [bx - nx * w / 2, by - ny * w / 2];
  const m = [(bx + tx) / 2 + nx * bend, (by + ty) / 2 + ny * bend];
  const tip = 9; // скругление кончика
  const tl = [tx + nx * tip - ux * 4, ty + ny * tip - uy * 4], tr = [tx - nx * tip - ux * 4, ty - ny * tip - uy * 4];
  return `M ${l[0]} ${l[1]} Q ${m[0] + nx * w * 0.24} ${m[1] + ny * w * 0.24} ${tl[0]} ${tl[1]} Q ${tx + ux * 8} ${ty + uy * 8} ${tr[0]} ${tr[1]} Q ${m[0] - nx * w * 0.16} ${m[1] - ny * w * 0.16} ${r[0]} ${r[1]} Z`;
};
const HairBack: React.FC = () => {
  const ds = CLUMPS.map(clumpD);
  return <g strokeLinejoin="round">
    <ellipse cx={388} cy={410} rx={196} ry={206} fill={C.ink} stroke={C.ink} strokeWidth={OL * 2} />
    {ds.map((d, i) => <path key={"i" + i} d={d} fill={C.ink} stroke={C.ink} strokeWidth={OL * 2} />)}
    <ellipse cx={388} cy={410} rx={196} ry={206} fill={C.hair} />
    {ds.map((d, i) => <path key={"f" + i} d={d} fill={C.hair} />)}
    {CLUMPS.slice(0, 19).map((c, i) => { const [bx, by, tx, ty, , bend] = c; const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; return <path key={"h" + i} d={`M ${bx * 0.65 + tx * 0.35} ${by * 0.65 + ty * 0.35} Q ${(bx + tx) / 2 + nx * bend * 0.8} ${(by + ty) / 2 + ny * bend * 0.8} ${bx * 0.2 + tx * 0.8} ${by * 0.2 + ty * 0.8}`} stroke={i % 2 ? C.hairD : C.hairL} strokeWidth={i % 2 ? 6 : 9} strokeLinecap="round" fill="none" opacity={0.85} />; })}
  </g>;
};

const Eye: React.FC<{ c: [number, number]; fp: FaceP; open: number; gx: number; gy: number; side: number; id: string }> = ({ c, fp, open, gx, gy, side, id }) => {
  const rx = 49 * (1 + fp.big * 0.12), ry = 47 * (1 + fp.big * 0.18);
  const o = Math.max(0, Math.min(1.1, open));
  if (fp.arc > 0.5) {
    return <path d={`M ${c[0] - 40} ${c[1] + 12} Q ${c[0]} ${c[1] - 34} ${c[0] + 40} ${c[1] + 12}`} stroke={C.ink} strokeWidth={13} fill="none" strokeLinecap="round" />;
  }
  if (o < 0.12) {
    return <path d={`M ${c[0] - 42} ${c[1] + 4} Q ${c[0]} ${c[1] + 28} ${c[0] + 42} ${c[1] + 4}`} stroke={C.ink} strokeWidth={12} fill="none" strokeLinecap="round" />;
  }
  // веко: верх глаза опускается
  const top = c[1] - ry + (1 - Math.min(1, o)) * ry * 1.6;
  const pr = 17 * (1 - fp.big * 0.3), ir = 34 * (1 - fp.big * 0.2);
  const ix = c[0] + gx * 14 + side * 3, iy = c[1] - 4 + gy * 10 + fp.big * 6;
  return <g>
    <clipPath id={id}><rect x={c[0] - rx - 10} y={top} width={rx * 2 + 20} height={ry * 2 + 20} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <ellipse cx={c[0]} cy={c[1]} rx={rx} ry={ry} fill={C.white} />
      <clipPath id={id + "w"}><ellipse cx={c[0]} cy={c[1]} rx={rx} ry={ry} /></clipPath>
      <g clipPath={`url(#${id}w)`}>
        <circle cx={ix} cy={iy} r={ir} fill={C.iris} />
        <circle cx={ix} cy={iy + ir * 0.35} r={ir * 0.75} fill={C.irisD} opacity={0.35} />
        <circle cx={ix} cy={iy} r={pr} fill={C.pupil} />
        <circle cx={ix - side * 10 - 4} cy={iy - 12} r={10} fill="#fff" />
        <circle cx={ix + side * 8 + 6} cy={iy + 12} r={4.5} fill="#fff" />
      </g>
      <ellipse cx={c[0]} cy={c[1]} rx={rx} ry={ry} fill="none" stroke={C.ink} strokeWidth={7} />
    </g>
    {/* ресничная линия (веко) */}
    <path d={o >= 0.98 ? `M ${c[0] - side * (rx + 2)} ${c[1] + 2} Q ${c[0] - side * rx} ${c[1] - ry - 2} ${c[0]} ${c[1] - ry - 2} Q ${c[0] + side * rx} ${c[1] - ry - 2} ${c[0] + side * (rx + 4)} ${c[1] - 4} L ${c[0] + side * (rx + 14)} ${c[1] - ry * 0.45}` : `M ${c[0] - rx - 6} ${top + 10} Q ${c[0]} ${top - 8} ${c[0] + rx + 6} ${top + 10}`} stroke={C.ink} strokeWidth={15} fill="none" strokeLinecap="round" />
  </g>;
};

const Mouth: React.FC<{ fp: FaceP; mo: number; f: number }> = ({ fp, mo, f }) => {
  const cx = 386, cy = 560;
  const w = 52 + Math.max(0, fp.curve) * 14 + mo * 6;
  const cu = fp.curve * 26;
  const grit = fp.browA > 0.5 && fp.curve < 0;
  if (grit) {
    const h = 30 + mo * 20;
    return <g strokeLinejoin="round">
      <path d={`M ${cx - 50} ${cy - h / 2 + 4} Q ${cx} ${cy - h / 2 - 4} ${cx + 50} ${cy - h / 2 + 4} L ${cx + 48} ${cy + h / 2} Q ${cx} ${cy + h / 2 - 8} ${cx - 48} ${cy + h / 2} Z`} fill="#fff" stroke={C.ink} strokeWidth={8} />
      <path d={`M ${cx - 48} ${cy + 1} Q ${cx} ${cy - 5} ${cx + 48} ${cy + 1} M ${cx - 24} ${cy - h / 2} L ${cx - 24} ${cy + h / 2 - 3} M ${cx} ${cy - h / 2 - 2} L ${cx} ${cy + h / 2 - 4} M ${cx + 24} ${cy - h / 2} L ${cx + 24} ${cy + h / 2 - 3}`} stroke={C.ink} strokeWidth={4} fill="none" />
    </g>;
  }
  if (fp.wavy > 0.5 && mo < 0.3) {
    {
      const pts = Array.from({ length: 9 }, (_, i) => { const x = cx - 44 + i * 11; const y = cy + 4 + (i % 2 ? -7 : 7) + Math.sin(f * 0.9 + i) * 1.5; return `${i ? "L" : "M"} ${x} ${y}`; }).join(" ");
      return <path d={pts} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    }
  }
  if (mo < 0.06) {
    return <g>
      <path d={`M ${cx - w} ${cy - cu * 0.2} Q ${cx - 6} ${cy + cu * 1.5 + 6} ${cx + w + 4} ${cy - cu * 0.7 - 6}`} stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" />
      {fp.curve > 0.3 && <path d={`M ${cx - 16} ${cy + cu * 1.2 + 16} Q ${cx} ${cy + cu * 1.2 + 22} ${cx + 16} ${cy + cu * 1.2 + 16}`} stroke={C.skinS} strokeWidth={6} fill="none" strokeLinecap="round" />}
    </g>;
  }
  // открытый рот
  const h = 14 + mo * 70;
  const ww = w * (fp.curve > 0.3 ? 1 : 0.55 + mo * 0.25);
  const topY = cy - 8 - cu * 0.2;
  const botY = topY + h + Math.max(0, cu) * 0.6;
  const d = `M ${cx - ww} ${topY - cu * 0.25} Q ${cx} ${topY + cu * 0.45} ${cx + ww} ${topY - cu * 0.25} Q ${cx + ww * 0.95} ${botY} ${cx} ${botY} Q ${cx - ww * 0.95} ${botY} ${cx - ww} ${topY - cu * 0.25} Z`;
  return <g>
    <clipPath id="mclip"><path d={d} /></clipPath>
    <path d={d} fill={C.mouth} />
    <g clipPath="url(#mclip)">
      {mo > 0.25 && <rect x={cx - ww} y={topY - 30} width={ww * 2} height={30 + Math.min(16, h * 0.22) + cu * 0.3} fill="#fff" />}
      <ellipse cx={cx} cy={botY + 4} rx={ww * 0.62} ry={h * 0.38} fill={C.tongue} />
    </g>
    <path d={d} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
  </g>;
};

export const Hero: React.FC<{
  x: number; y: number; s?: number; f: number; face?: FaceP; pose?: HeroPose; gaze?: number; gazeY?: number; flip?: boolean;
  talk?: number; blinkOff?: number; shadow?: boolean; still?: boolean; holdR?: React.ReactNode; holdL?: React.ReactNode; uid?: string;
}> = ({ x, y, s = 1, f, face = FACES.neutral, pose = {}, gaze = 0, gazeY = 0, flip, talk = 0, blinkOff = 0, shadow = true, still, holdR, holdL, uid = "h" }) => {
  const K = (330 / HERO_H) * s;
  const t = f / 30, idle = still ? 0 : 1, seed = blinkOff;
  const w = pose.walk, st = w !== undefined ? (pose.stride ?? 1) : 0, dir = pose.dir ?? 1;
  const cr = pose.crouch ?? 0;
  const breath = Math.sin(f / 20) * 1;
  // корпус: при шаге чуть опускается в момент переноса ноги (два раза за цикл)
  const bob = w !== undefined ? -Math.abs(Math.sin(w)) * 14 * st + 7 * st : 0;
  const bodyY = bob + cr * 70 - (pose.jump ?? 0);
  const sway = noise(t * 0.3, seed + 2) * 4 * idle;
  const tilt = noise(t * 0.35, seed + 4) * 1.8 * idle + (pose.tilt ?? 0) * 57.3 + (w !== undefined ? Math.sin(w) * 1.5 * st : 0);
  const lean = (pose.lean ?? 0) * 57.3 + (w !== undefined ? dir * 2.5 * st : 0);

  // ── ноги
  const footPos = (side: number): [number, number, number] => {
    const base = side < 0 ? -84 : 84;
    if (w === undefined) return [FOOT[0] + base + side * cr * 22, FOOT[1] - (pose.jump ?? 0) * 0.85, 0];
    const p = (w + (side > 0 ? Math.PI : 0)) % (Math.PI * 2);
    const pp = p < 0 ? p + Math.PI * 2 : p;
    let fx: number, lift: number, rot: number;
    if (pp < Math.PI) { // опора: ступня едет назад относительно тела (а по земле стоит)
      fx = STEP - (pp / Math.PI) * 2 * STEP; lift = 0; rot = 0;
    } else { // перенос: вперёд и вверх
      const q = (pp - Math.PI) / Math.PI;
      const e = q * q * (3 - 2 * q);
      fx = -STEP + e * 2 * STEP; lift = Math.sin(q * Math.PI) * 46; rot = Math.sin(q * Math.PI) * -12;
    }
    return [FOOT[0] + base * (1 - 0.3 * st) + fx * dir * st, FOOT[1] - lift * st, rot * dir * st];
  };
  const leg = (side: number) => {
    const hip0 = side < 0 ? HIP_L : HIP_R;
    const hip: [number, number] = [hip0[0] + sway, hip0[1] + bodyY];
    const [fx, fy, rot] = footPos(side);
    const ank: [number, number] = [fx, fy - ANKLE_H + 20];
    const knee = ik2(hip, ank, THIGH + 14, SHIN, w !== undefined ? -dir * side * side : side > 0 ? -1 : 1);
    return <g key={"leg" + side}>
      <Tube pts={[hip, knee, ank]} w={68} c={C.skin} />
      <g transform={`translate(${fx} ${fy}) scale(${0.86 + 0.14 * st} 1) translate(${-fx} ${-fy})`}><Boot at={[fx, fy]} toe={w !== undefined ? dir : side} rot={rot} front={st > 0.3 ? 0 : 1} /></g>
    </g>;
  };

  // ── руки
  const arm = (side: number, hold?: React.ReactNode) => {
    const sh0 = side < 0 ? SH_L : SH_R;
    const sh: [number, number] = [sh0[0] + sway, sh0[1] + bodyY + breath];
    const tg0 = side < 0 ? pose.handL : pose.handR;
    let wr: [number, number];
    if (tg0) wr = [FOOT[0] + tg0[0], FOOT[1] + tg0[1]];
    else {
      const swing = w !== undefined ? Math.sin(w + (side > 0 ? 0 : Math.PI)) * 34 * st * dir : 0;
      wr = [sh[0] + side * (105 + 14 * st) + swing + Math.sin(f / 22 + side) * 3 * idle, sh[1] + 262 + Math.cos(f / 20) * 2 - Math.abs(swing) * 0.2];
    }
    const el = ik2(sh, wr, UP, FORE, side < 0 ? 1 : -1);
    const d = Math.hypot(wr[0] - sh[0], wr[1] - sh[1]);
    const wr2: [number, number] = d > UP + FORE ? [sh[0] + (wr[0] - sh[0]) / d * (UP + FORE - 1), sh[1] + (wr[1] - sh[1]) / d * (UP + FORE - 1)] : wr;
    const ang = (Math.atan2(wr2[1] - el[1], wr2[0] - el[0]) * 180) / Math.PI - 90;
    // кисть перед телом? тогда предплечье рисуем поверх туники
    const front = wr2[0] > 270 && wr2[0] < 500 && wr2[1] < 1020 + bodyY;
    return { sh, el, wr: wr2, ang, side, hold, front };
  };
  const A = [arm(-1, holdL), arm(1, holdR)];
  const handOf = (a: ReturnType<typeof arm>) => {
    const ux = (a.wr[0] - a.el[0]) / FORE, uy = (a.wr[1] - a.el[1]) / FORE;
    return <g key={"hd" + a.side}>
      <Hand at={a.wr} ang={a.ang} side={a.side} />
      <Tube pts={[[a.wr[0] - ux * 30, a.wr[1] - uy * 30], [a.wr[0] + ux * 4, a.wr[1] + uy * 4]]} w={62} c={C.skin} mode="fill" />
      {a.hold && <g transform={`translate(${a.wr[0]} ${a.wr[1]}) rotate(${a.ang}) translate(0 46)`}>{a.hold}</g>}
    </g>;
  };

  // ── лицо
  const fp = face;
  const turn = pose.turn ?? (w !== undefined ? dir * 0.7 * st : 0);
  const blink = fp.open < 0.2 ? 0 : blinkAt(f, seed);
  const open = Math.max(0, fp.open * (1 - blink));
  const gx = gaze + noise(t * 0.5, seed) * 0.25 * idle, gy = gazeY;
  const mo = Math.min(1, fp.mOpen + talk);
  const browDy = -fp.browY * 22 - fp.big * 6;
  const brow = (side: number) => {
    const cx = side < 0 ? 300 : 472, cy = 386 + browDy;
    const rot = fp.browA * 15 * (side < 0 ? 1 : -1);
    return <g key={"b" + side} transform={`rotate(${rot} ${cx} ${cy})`}>
      <path d={`M ${cx - 58 * side * -1} ${cy + 14} Q ${cx - 50 * side * -1} ${cy - 20} ${cx} ${cy - 19} Q ${cx + 52 * side * -1} ${cy - 18} ${cx + 60 * side * -1} ${cy + 4} Q ${cx + 50 * side * -1} ${cy + 15} ${cx} ${cy + 9} Q ${cx - 44 * side * -1} ${cy + 8} ${cx - 58 * side * -1} ${cy + 14} Z`} fill={C.ink} />
    </g>;
  };
  const head = <g transform={`rotate(${tilt} 386 640)`}>
    {/* задние волосы */}
    <HairBack />
    {/* уши */}
    {[-1, 1].map(sd => <g key={sd} transform={`translate(${-turn * 34 * (sd === Math.sign(turn) ? 1.3 : 0.6)} 0)`}>
      <ellipse cx={386 + sd * 176} cy={492} rx={40} ry={48} fill={C.skin} stroke={C.ink} strokeWidth={OL} />
      <path d={`M ${386 + sd * 186} ${468} Q ${386 + sd * 168} ${488} ${386 + sd * 184} ${508}`} stroke={C.skinS} strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>)}
    {/* лицо */}
    <path d="M 214 440 C 214 300 558 300 558 440 C 558 568 482 632 386 632 C 290 632 214 568 214 440 Z" fill={C.skin} stroke={C.ink} strokeWidth={OL} />
    <path d="M 236 520 C 250 590 320 622 386 622 C 452 622 522 590 536 520 C 520 600 450 628 386 628 C 322 628 252 600 236 520 Z" fill={C.skinS} opacity={0.35} />
    {/* чёлка */}
    <path d="M 204 440 Q 208 482 222 510 Q 236 430 258 382 Q 276 392 292 420 Q 302 368 324 340 Q 346 360 358 402 Q 372 360 394 336 Q 420 362 432 400 Q 448 360 468 342 Q 492 372 502 414 Q 510 394 522 382 Q 548 430 552 506 Q 566 474 570 440 L 574 330 Q 500 226 386 222 Q 272 226 200 330 Z" fill={C.hair} />
    <path d="M 204 440 Q 208 482 222 510 Q 236 430 258 382 Q 276 392 292 420 Q 302 368 324 340 Q 346 360 358 402 Q 372 360 394 336 Q 420 362 432 400 Q 448 360 468 342 Q 492 372 502 414 Q 510 394 522 382 Q 548 430 552 506 Q 566 474 570 440" fill="none" stroke={C.ink} strokeWidth={OL} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M 296 300 Q 310 330 318 352 M 380 268 Q 388 300 390 330 M 462 290 Q 456 320 462 350 M 232 380 Q 222 420 222 470 M 540 390 Q 548 430 550 470" stroke={C.hairL} strokeWidth={9} strokeLinecap="round" fill="none" />
    {/* румянец */}
    <g transform={`translate(${turn * 34} 0)`}>
    <ellipse cx={272} cy={520} rx={30} ry={17} fill={C.cheek} opacity={0.55} />
    <ellipse cx={500} cy={520} rx={30} ry={17} fill={C.cheek} opacity={0.55} />
    {/* глаза и брови */}
    <g transform={`translate(300 458) scale(${1 - Math.max(0, turn) * 0.16} 1) translate(-300 -458)`}><Eye c={[300, 458]} fp={fp} open={open} gx={gx + turn * 0.6} gy={gy} side={-1} id={uid + "eL"} /></g>
    <g transform={`translate(470 458) scale(${1 - Math.max(0, -turn) * 0.16} 1) translate(-470 -458)`}><Eye c={[470, 458]} fp={fp} open={open} gx={gx + turn * 0.6} gy={gy} side={1} id={uid + "eR"} /></g>
    {brow(-1)}{brow(1)}
    {/* нос */}
    <g transform={`translate(${turn * 14} 0)`}><path d="M 362 498 Q 358 528 386 530 Q 414 528 410 498" fill={C.skinS} opacity={0.45} />
    <path d="M 366 512 Q 362 494 386 490 Q 410 494 406 512 Q 404 526 386 526 Q 368 526 366 512 Z" fill={C.skin} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={378} cy={502} rx={6} ry={4} fill="#fff" opacity={0.6} /></g>
    <g transform={`translate(${turn * 12} 0)`}><Mouth fp={fp} mo={mo} f={f} /></g>
    </g>
  </g>;

  // ── тело
  const spots: [number, number, number, number, number][] = [
    [300, 840, 26, 20, 20], [356, 900, 16, 12, 0], [420, 820, 22, 30, -20], [460, 740, 15, 20, 10], [306, 960, 22, 16, -10],
    [400, 960, 28, 22, 15], [470, 900, 16, 26, 0], [380, 780, 12, 9, 0], [480, 980, 12, 16, 0], [345, 985, 14, 10, 0], [500, 820, 10, 14, 0],
  ];
  const torso = <g>
    {/* туника через левое плечо героя (справа на экране) */}
    <path d="M 246 800 L 268 790 L 262 776 L 300 770 L 312 752 L 360 738 L 372 722 L 420 700 L 432 676 L 470 664 L 488 652 L 526 662 L 512 684 L 530 712 L 524 740 L 536 1000 L 552 1020 L 520 1002 L 496 1040 L 470 1006 L 442 1046 L 414 1010 L 386 1048 L 358 1012 L 330 1044 L 306 1006 L 280 1034 L 260 1000 L 224 1018 L 240 1000 Z"
      fill={C.tun} stroke={C.ink} strokeWidth={OL} strokeLinejoin="round" />
    <path d="M 262 820 L 276 990 L 264 1000" stroke={C.tunL} strokeWidth={14} fill="none" opacity={0.7} strokeLinecap="round" />
    <path d="M 512 720 L 520 990 L 536 1010" stroke={C.tunD} strokeWidth={16} fill="none" opacity={0.6} strokeLinecap="round" />
    {spots.map(([sx, sy, rx, ry, r], i) => <ellipse key={i} cx={sx} cy={sy} rx={rx} ry={ry} transform={`rotate(${r} ${sx} ${sy})`} fill={C.spot} opacity={0.85} />)}
  </g>;

  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * K} ${K}) translate(${-FOOT[0]} ${-FOOT[1]})`}>
      {shadow && <ellipse cx={FOOT[0]} cy={FOOT[1] + 2} rx={200 - (pose.jump ?? 0) * 0.5} ry={30} fill="#000" opacity={0.18} />}
      {leg(-1)}{leg(1)}
      <g transform={`rotate(${lean} 386 1000)`}>
        {/* контур: тело + обе руки, потом заливка — плечо и рука одно целое */}
        <g transform={`translate(${sway} ${bodyY})`}>
          <path d={BODY} fill={C.ink} stroke={C.ink} strokeWidth={OL * 2} strokeLinejoin="round" />
          <path d={NECK} fill={C.ink} stroke={C.ink} strokeWidth={OL * 2} strokeLinejoin="round" />
        </g>
        {A.map(a => <Tube key={"ai" + a.side} pts={[a.sh, a.el, a.wr]} w={70} w2={62} c={C.skin} mode="ink" />)}
        <g transform={`translate(${sway} ${bodyY})`}>
          <path d={BODY} fill={C.skin} />
          <path d={NECK} fill={C.skin} />
          <path d="M 346 604 Q 386 652 426 604 L 428 640 Q 386 676 344 640 Z" fill={C.skinS} opacity={0.6} />
        </g>
        {A.map(a => <Tube key={"af" + a.side} pts={[a.sh, a.el, a.wr]} w={70} w2={62} c={C.skin} mode="fill" />)}
        {A.filter(a => !a.front).map(handOf)}
        <g transform={`translate(${sway} ${bodyY})`}>
          {torso}
          <g transform={`translate(0 ${breath * 0.6})`}>{head}</g>
        </g>
        {A.filter(a => a.front).map(a => <g key={"fr" + a.side}><Tube pts={[a.el, a.wr]} w={62} c={C.skin} />{handOf(a)}</g>)}
      </g>
    </g>
  );
};
