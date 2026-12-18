// Пещерные люди в стиле «рисунок от руки»: большая белая голова, глаза-точки, ручки-палочки, шкура.
// Начало координат — точка между ступнями на земле. Рост ≈ 330 px при s=1.
import React from "react";
import { FaceP, FACES, blinkAt, noise, lerp, ss } from "./anim";

export const INK = "#1d1b1a";
export type Expr = "neutral" | "happy" | "laugh" | "shock" | "scared" | "sad" | "sleep" | "angry" | "tired" | "think" | "chew";
export type Look = {
  hair: string; hair2: string; style: "messy" | "long" | "bun" | "bald";
  fur: string; fur2: string; skin?: string; beard?: boolean; kid?: boolean; dress?: boolean;
  eye?: string; brow?: string; lashes?: boolean;
};
export const HERO: Look = { hair: "#5b3a22", hair2: "#3e2716", style: "messy", fur: "#a8743f", fur2: "#7d5129" };
export const WOMAN: Look = { hair: "#7a4a26", hair2: "#53311a", style: "long", fur: "#c79a5c", fur2: "#946c3a", dress: true };
export const ELDER: Look = { hair: "#d8d4cc", hair2: "#a9a49a", style: "bald", fur: "#8a6a4a", fur2: "#5f4630", beard: true };
export const KID: Look = { hair: "#3c2a1c", hair2: "#241810", style: "bun", fur: "#b98b52", fur2: "#8a6235", kid: true };

export type Pose = {
  walk?: number;            // фаза шага (рад), undefined = стоит
  stride?: number;          // сила шага 0..1 (плавный старт/остановка)
  armL?: [number, number];  // [плечо, локоть] в радианах, 0 = рука вниз, + = вперёд/вверх
  armR?: [number, number];
  lean?: number; bob?: number; tilt?: number; sit?: boolean; crouch?: number;
  fs?: number;               // сидит на полу, ноги вперёд (0..1), для «лёжа → сел» вращать снаружи вокруг бедра
  handL?: [number, number]; handR?: [number, number]; // цель кисти (локальные коорд.) — руки тянутся сами
};

const H = { head: 62, neck: -192, hip: -112, thigh: 56, shin: 56, upper: 46, fore: 44 };

const Wobble: React.FC<{ f: number }> = ({ f }) => (
  <filter id={`wob${Math.floor(f / 4) % 3}`} x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={Math.floor(f / 4) % 3 + 1} />
    <feDisplacementMap in="SourceGraphic" scale={2.4} />
  </filter>
);
export const CaveDefs: React.FC<{ f: number }> = ({ f }) => <defs><Wobble f={f} /></defs>;
export const wobId = (f: number) => `url(#wob${Math.floor(f / 4) % 3})`;

// две кости руки к цели: локоть смотрит вниз
export const ikArm = (sx: number, sy: number, tx: number, ty: number, l1 = 46, l2 = 44): [number, number] => {
  const dx = tx - sx, dy = ty - sy; const d = Math.min(l1 + l2 - 0.5, Math.max(8, Math.hypot(dx, dy)));
  const phi = Math.atan2(dx, dy);
  const al = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const inner = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
  const sgn = dx >= 0 ? 1 : -1;
  return [phi - al * sgn, (Math.PI - inner) * sgn];
};
export const hipLocal = (fs = 0, crouch = 0) => lerp(-112 + crouch * 48, -10, fs);
const limb = (x0: number, y0: number, a1: number, l1: number, a2: number, l2: number) => {
  const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1;
  const x2 = x1 + Math.sin(a1 + a2) * l2, y2 = y1 + Math.cos(a1 + a2) * l2;
  return { x1, y1, x2, y2 };
};

const Face: React.FC<{ p: FaceP; blink: number; gaze: number; gy: number }> = ({ p, blink, gaze, gy }) => {
  const ey = 0, ex = 22, sw = 5.5;
  const open = Math.max(0, p.open * (1 - blink));
  const gx = gaze * 6, gyy = gy * 4;
  const eyes = [-1, 1].map(s => {
    const cx = s * ex;
    const dotA = (1 - p.arc) * (1 - p.big);
    const r = lerp(8, 13, p.big);
    return <g key={s}>
      {/* большие белые глаза */}
      {p.big > 0.01 && <g opacity={p.big}><ellipse cx={cx} cy={ey} rx={r} ry={r * Math.max(0.08, open)} fill="#fff" stroke={INK} strokeWidth={4.5} /><ellipse cx={cx + gx} cy={ey + 1 + gyy} rx={4.5} ry={4.5 * Math.min(1, open * 1.2)} fill={INK} /></g>}
      {/* глаза-точки */}
      {dotA > 0.01 && <ellipse cx={cx + gx} cy={ey + gyy + (1 - Math.min(1, open)) * 3} rx={6.5} ry={Math.max(1.6, 8 * Math.min(1.1, open))} fill={INK} opacity={dotA} />}
      {/* веко-линия, когда глаз прикрыт */}
      {open < 0.55 && p.arc < 0.5 && <path d={`M ${cx - 10} ${ey - 1} Q ${cx} ${ey + 5 - open * 6} ${cx + 10} ${ey - 1}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" opacity={ss((0.55 - open) / 0.3)} />}
      {/* глаза-дуги ^^ */}
      {p.arc > 0.01 && <path d={`M ${cx - 10} ${ey + 3} Q ${cx} ${ey - 9 * p.arc} ${cx + 10} ${ey + 3}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" opacity={p.arc} />}
    </g>;
  });
  const by = ey - 21 - p.browY * 8;
  const bl = Math.min(1, p.browV * 1.15); // длина брови вместо прозрачности — без «серых» бровей
  const brows = bl < 0.06 ? [] : [-1, 1].map(s => {
    const mid = s * (ex + 1), half = 10 * bl;
    const xi = mid - s * half, xo = mid + s * half;
    const yi = by + p.browA * 6 * bl, yo = by - p.browA * 5 * bl;
    return <path key={s} d={`M ${xo} ${yo} Q ${mid} ${Math.min(yi, yo) - 3 - Math.max(0, p.browY) * 3} ${xi} ${yi}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  });
  const my = 26, w = p.mW, c = p.curve * 9, o = p.mOpen;
  const wv = p.wavy;
  const top = `M ${-w} ${my - c * 0.5} Q ${-w / 2} ${my + c * 0.6 - wv * 5} 0 ${my + c * 0.7} Q ${w / 2} ${my + c * 0.6 + wv * 5} ${w} ${my - c * 0.5}`;
  const mouth = o > 0.04
    ? <path d={`${top} Q 0 ${my + c * 0.7 + o * 30} ${-w} ${my - c * 0.5} Z`} fill="#6b2420" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    : <path d={top} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  return <g>{brows}{eyes}{mouth}</g>;
};

const Hair: React.FC<{ look: Look; r: number }> = ({ look, r }) => {
  const { hair, hair2, style } = look;
  if (style === "bald") return <g>
    <path d={`M ${-r * 0.98} ${-4} Q ${-r * 1.08} ${-r * 0.5} ${-r * 0.7} ${-r * 0.62} Q ${-r * 0.92} ${-r * 0.2} ${-r * 0.98} ${-4} Z`} fill={hair} stroke={INK} strokeWidth={4.5} />
    <path d={`M ${r * 0.98} ${-4} Q ${r * 1.08} ${-r * 0.5} ${r * 0.7} ${-r * 0.62} Q ${r * 0.92} ${-r * 0.2} ${r * 0.98} ${-4} Z`} fill={hair} stroke={INK} strokeWidth={4.5} />
  </g>;
  // лохматые волосы: внешний край — зубцы по верху головы, внутренний — рваная чёлка
  const outer: string[] = [];
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (0.98 + 1.04 * i / n);
    const rr = r * (i % 2 ? 1.2 : 1.04) + ((i * 7) % 3) * 3;
    outer.push(`${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr - 2).toFixed(1)}`);
  }
  const fr = [[0.98, 0.0], [0.86, -0.42], [0.7, -0.3], [0.5, -0.66], [0.26, -0.54], [0.04, -0.72], [-0.2, -0.56], [-0.42, -0.74], [-0.62, -0.5], [-0.8, -0.62], [-0.98, 0.0]];
  const fringe = fr.map(([x, y]) => `${(x * r).toFixed(1)} ${(y * r).toFixed(1)}`).join(" L ");
  const front = `M ${outer.join(" L ")} L ${fringe} Z`;
  return <g>
    {style === "long" && <path d={`M ${-r * 0.98} ${-r * 0.3} Q ${-r * 1.35} ${r * 0.9} ${-r * 1.05} ${r * 1.9} L ${-r * 0.55} ${r * 1.5} Q ${-r * 0.8} ${r * 0.6} ${-r * 0.75} 0 Z M ${r * 0.98} ${-r * 0.3} Q ${r * 1.35} ${r * 0.9} ${r * 1.05} ${r * 1.9} L ${r * 0.55} ${r * 1.5} Q ${r * 0.8} ${r * 0.6} ${r * 0.75} 0 Z`} fill={hair} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />}
    <path d={front} fill={hair} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d={`M ${-r * 0.4} ${-r * 0.9} q 6 12 2 22 M ${r * 0.25} ${-r * 0.95} q 6 12 0 22`} stroke={hair2} strokeWidth={4} fill="none" strokeLinecap="round" />
    {style === "bun" && <circle cx={0} cy={-r * 1.3} r={r * 0.32} fill={hair} stroke={INK} strokeWidth={4.5} />}
  </g>;
};

// Борода: пушистая, зубчатая, как волосы; начинается у висков, рот остаётся открытым
const beardPath = (r: number) => {
  const pts: string[] = [];
  const n = 12;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (0.06 + 0.88 * i / n); // от правого виска вниз к левому
    const rr = r * (i % 2 ? 1.18 : 1.04) + (i === n / 2 ? 14 : 0);
    pts.push(`${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr * 1.05 + 4).toFixed(1)}`);
  }
  // верхний край бороды: под ртом и вокруг
  return `M ${pts.join(" L ")} L ${-r * 0.72} ${r * 0.05} Q ${-r * 0.55} ${r * 0.66} 0 ${r * 0.7} Q ${r * 0.55} ${r * 0.66} ${r * 0.72} ${r * 0.05} Z`;
};
const BeardBack: React.FC<{ look: Look; r: number }> = () => null;
const Beard: React.FC<{ look: Look; r: number }> = ({ look, r }) => <g>
  <path d={beardPath(r)} fill={look.hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  <path d={`M ${-r * 0.45} ${r * 0.9} q 5 9 0 16 M ${r * 0.1} ${r * 1.0} q 5 9 0 16 M ${r * 0.55} ${r * 0.78} q 4 8 0 14`} stroke={look.hair2} strokeWidth={4} fill="none" strokeLinecap="round" />
  {/* усы */}
  <path d={`M -3 ${r * 0.2} Q -18 ${r * 0.14} -30 ${r * 0.3} Q -14 ${r * 0.33} -3 ${r * 0.27} Z M 3 ${r * 0.2} Q 18 ${r * 0.14} 30 ${r * 0.3} Q 14 ${r * 0.33} 3 ${r * 0.27} Z`} fill={look.hair} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
</g>;

export const Caveman: React.FC<{
  x: number; y: number; s?: number; f: number; look: Look; expr?: Expr; pose?: Pose; gaze?: number; flip?: boolean;
  holdR?: React.ReactNode; holdL?: React.ReactNode; blinkOff?: number; shadow?: boolean; face?: FaceP; chew?: number; still?: boolean;
}> = ({ x, y, s = 1, f, look, expr = "neutral", pose = {}, gaze = 0, flip, holdR, holdL, blinkOff = 0, shadow = true, face, chew = 0, still }) => {
  const seed = blinkOff;
  // живые мелочи: взгляд блуждает, голова чуть покачивается, вес переносится с ноги на ногу
  const t = f / 30;
  const idle = still ? 0 : 1;
  const gazeN = gaze + noise(t * 0.6, seed) * 0.35 * idle;
  const gyN = noise(t * 0.5, seed + 9) * 0.3 * idle;
  const tiltN = noise(t * 0.4, seed + 4) * 0.035 * idle;
  const swayX = noise(t * 0.3, seed + 2) * 3 * idle;
  const k = look.kid ? 0.72 : 1;
  const w = pose.walk;
  const breath = Math.sin(f / 18) * 2;
  const st = w !== undefined ? (pose.stride ?? 1) : 0;
  const bob = (w !== undefined ? -Math.abs(Math.cos(w)) * 7 * st : 0) + (pose.bob ?? 0) + breath * 0.5;
  const sit = !!pose.sit, cr = pose.crouch ?? 0;
  const fsk = pose.fs ?? 0;
  const hipY = (sit ? -62 : lerp(H.hip + cr * 48, -10, fsk)) + bob;
  // ноги
  const leg = (side: number) => {
    let a1: number, a2: number;
    if (sit) { a1 = 1.5; a2 = -1.5; }
    else if (w !== undefined) { const p = w + (side > 0 ? Math.PI : 0); a1 = Math.sin(p) * 0.45 * st + side * 0.06 * (1 - st); a2 = -Math.max(0, Math.cos(p + 0.6)) * 0.7 * st; }
    else { a1 = side * 0.06 + cr * (1.1 + side * 0.12); a2 = -cr * 1.9; }
    if (fsk > 0) { a1 = lerp(a1, 1.5 + side * 0.04, fsk); a2 = lerp(a2, 0, fsk); }
    // a1>0 — нога вперёд (вправо по x)
    const L = limb(side * 10, hipY, a1, H.thigh, a2, H.shin);
    return <g key={side}>
      <path d={`M ${side * 10} ${hipY} L ${L.x1} ${L.y1} L ${L.x2} ${L.y2}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={L.x2 + 9} cy={L.y2 - 1} rx={14} ry={7} fill={INK} />
    </g>;
  };
  const neckY = hipY - 80 + breath * 0.3;
  const sh = { y: neckY + 8 };
  const arm = (side: number, ang?: [number, number], hold?: React.ReactNode) => {
    let a1: number, a2: number;
    const i1 = 0.12 + Math.sin(f / 18 + side) * 0.03, i2 = 0.15;
    if (w !== undefined) { const p = w + (side > 0 ? 0 : Math.PI); a1 = lerp(i1, Math.sin(p) * 0.5, st); a2 = lerp(i2, 0.35, st); } else { a1 = i1; a2 = i2; }
    if (ang) { a1 = ang[0]; a2 = ang[1]; }
    const tgt = side > 0 ? pose.handR : pose.handL;
    if (tgt) { const ik = ikArm(side * 22, sh.y, tgt[0], tgt[1]); a1 = ik[0]; a2 = ik[1]; }
    const L = limb(side * 22, sh.y, a1, H.upper, a2, H.fore);
    return <g key={side}>
      <path d={`M ${side * 22} ${sh.y} L ${L.x1} ${L.y1} L ${L.x2} ${L.y2}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={L.x2} cy={L.y2} r={8} fill="#fbfaf6" stroke={INK} strokeWidth={4.5} />
      {hold && <g transform={`translate(${L.x2} ${L.y2})`}>{hold}</g>}
    </g>;
  };
  // шкура: туника через одно плечо, рваный низ
  const top = neckY + 2, bot = hipY + (look.dress ? 34 : 20);
  const hem: string[] = [];
  for (let i = 0; i <= 8; i++) { const xx = 36 - i * 9; hem.push(`${xx} ${bot + (i % 2 ? 12 : 0)}`); }
  const tunic = `M -30 ${top + 14} Q -6 ${top - 4} 26 ${top - 4} L 34 ${top + 6} Q 40 ${(top + bot) / 2} 36 ${bot} L ${hem.join(" L ")} L -36 ${bot} Q -40 ${(top + bot) / 2} -30 ${top + 14} Z`;
  const r = H.head;
  const headY = neckY - r + 6;
  const fp0 = face ?? FACES[expr];
  const fp = chew ? { ...fp0, mOpen: fp0.mOpen * (1 - chew) + chew * (0.08 + 0.32 * (0.5 + 0.5 * Math.sin(f * 0.45))) , mW: fp0.mW - chew * 2 * Math.sin(f * 0.45) } : fp0;
  const blink = (fp.open < 0.2 ? 0 : blinkAt(f, seed));
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s * k} ${s * k})`}>
      {shadow && <ellipse cx={0} cy={2} rx={58} ry={10} fill="#000" opacity={0.16} />}
      <g filter={wobId(f)} transform={`translate(${swayX} 0) rotate(${(pose.lean ?? 0) * 57.3} 0 ${hipY})`}>
        {arm(-1, pose.armL, holdL)}
        {leg(-1)}{leg(1)}
        <path d={`M 0 ${hipY} L 0 ${neckY}`} stroke={INK} strokeWidth={7} />
        <path d={tunic} fill={look.fur} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M -14 ${top + 24} q 5 8 0 16 M 10 ${top + 30} q 5 8 0 16 M -4 ${bot - 22} q 5 8 0 14 M 22 ${bot - 30} q 4 7 0 13`} stroke={look.fur2} strokeWidth={4} fill="none" strokeLinecap="round" />
        <g transform={`rotate(${((pose.tilt ?? 0) + tiltN) * 57.3} 0 ${neckY}) translate(0 ${headY})`}>
          {look.style === "long" && <Hair look={{ ...look, style: "long" }} r={r} />}
          <circle cx={0} cy={0} r={r} fill={look.skin ?? "#fbfaf6"} stroke={INK} strokeWidth={6} />
          {look.beard && <BeardBack look={look} r={r} />}
          <Face p={fp} blink={blink} gaze={gazeN} gy={gyN} />
          {fp.open < 0.1 && fp.mOpen > 0.15 && <text x={46} y={-60 - (f % 70) * 0.5} fontFamily="Montserrat" fontWeight={900} fontSize={30} fill={INK} opacity={Math.sin((f % 70) / 70 * Math.PI) * 0.8}>z</text>}
          {look.beard && <Beard look={look} r={r} />}
          {look.style !== "long" && <Hair look={look} r={r} />}
          {look.style === "long" && <Hair look={{ ...look, style: "messy" }} r={r * 0.98} />}
        </g>
        {arm(1, pose.armR, holdR)}
      </g>
    </g>
  );
};

// Предметы в руку (рисуются от кисти)
export const Spear: React.FC = () => <g><path d="M 0 -150 L 0 105" stroke="#7a5230" strokeWidth={9} strokeLinecap="round" /><path d="M 0 -150 L 0 105" stroke={INK} strokeWidth={13} strokeLinecap="round" opacity={0} /><path d="M -12 -140 L 0 -190 L 12 -140 Z" fill="#9a9a96" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /></g>;
export const Meat: React.FC = () => <g><path d="M 0 0 L 0 -26" stroke="#efe9dc" strokeWidth={9} strokeLinecap="round" /><ellipse cx={0} cy={-46} rx={22} ry={28} fill="#b5482f" stroke={INK} strokeWidth={4.5} /><ellipse cx={-6} cy={-54} rx={7} ry={9} fill="#d9735a" /></g>;
