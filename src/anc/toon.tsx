// Персонажи «в духе Луаны»: крупная голова телесного цвета, огромные глаза с радужкой и бликом,
// толстые брови, руки и ноги-«трубочки» с контуром, чистый вектор без дрожания.
// API тот же, что у Caveman (x, y, s, f, look, face, pose …) — можно подменять один на другой.
import React from "react";
import { FaceP, FACES, blinkAt, noise, lerp } from "./anim";
import { INK, Look, Pose, Expr, ikArm } from "./caveman";

export const SKIN = "#f7cba5", SKIN2 = "#e9a983";
const H = { neck: -192, hip: -112, thigh: 56, shin: 56, upper: 46, fore: 44 };
const limb = (x0: number, y0: number, a1: number, l1: number, a2: number, l2: number) => {
  const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1;
  const x2 = x1 + Math.sin(a1 + a2) * l2, y2 = y1 + Math.cos(a1 + a2) * l2;
  return { x1, y1, x2, y2 };
};
// «трубочка» с контуром
const Tube: React.FC<{ d: string; w: number; c: string }> = ({ d, w, c }) => <g>
  <path d={d} stroke={INK} strokeWidth={w + 9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
</g>;

const Face: React.FC<{ p: FaceP; blink: number; gaze: number; gy: number; uid: string; look: Look }> = ({ p, blink, gaze, gy, uid, look }) => {
  const ey = 2, ex = 31;
  const open = Math.max(0, p.open * (1 - blink));
  const gx = gaze * 6, gyy = gy * 4;
  const iris = look.eye ?? "#6a3f22";
  const lash = !!(look.dress || look.lashes);
  const eyes = [-1, 1].map(s => {
    const cx = s * ex;
    const rx = lerp(22, 25, p.big), ry = lerp(26, 30, p.big);
    const ryo = ry * Math.min(1.1, open);
    const ir = lerp(15, 9.5, p.big); // в шоке зрачок маленький
    const id = `ey${uid}${s > 0 ? "r" : "l"}`;
    const showEye = (1 - p.arc) > 0.02 && open > 0.06;
    return <g key={s}>
      {showEye && <g opacity={1 - p.arc}>
        <clipPath id={id}><ellipse cx={cx} cy={ey + (ry - ryo)} rx={rx} ry={ryo} /></clipPath>
        <ellipse cx={cx} cy={ey + (ry - ryo)} rx={rx} ry={ryo} fill="#fff" />
        <g clipPath={`url(#${id})`}>
          <circle cx={cx + gx * 1.3} cy={ey + 3 + gyy} r={ir} fill={iris} />
          <circle cx={cx + gx * 1.3} cy={ey + 3 + gyy} r={ir * 0.5} fill="#1a1110" />
          <circle cx={cx + gx * 1.3 - ir * 0.35} cy={ey + gyy - ir * 0.2} r={ir * 0.32} fill="#fff" />
          <circle cx={cx + gx * 1.3 + ir * 0.4} cy={ey + 6 + gyy} r={ir * 0.14} fill="#fff" />
        </g>
        <ellipse cx={cx} cy={ey + (ry - ryo)} rx={rx} ry={ryo} fill="none" stroke={INK} strokeWidth={4} />
        {/* толстое верхнее веко */}
        <path d={`M ${cx - rx - 2} ${ey + (ry - ryo) + 2} Q ${cx} ${ey + (ry - ryo) - ryo * 1.32} ${cx + rx + 2} ${ey + (ry - ryo) + 2}`} stroke={INK} strokeWidth={6.5} fill="none" strokeLinecap="round" />
        {lash && <path d={`M ${cx + s * (rx - 2)} ${ey + (ry - ryo) - ryo * 0.55} l ${s * 9} -6 M ${cx + s * (rx - 7)} ${ey + (ry - ryo) - ryo * 0.85} l ${s * 7} -8`} stroke={INK} strokeWidth={4} strokeLinecap="round" />}
      </g>}
      {/* закрытый глаз — дуга вниз */}
      {open <= 0.06 && p.arc < 0.5 && <path d={`M ${cx - 15} ${ey + 8} Q ${cx} ${ey + 16} ${cx + 15} ${ey + 8}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />}
      {/* смех ^^ */}
      {p.arc > 0.02 && <path d={`M ${cx - 15} ${ey + 8} Q ${cx} ${ey - 12 * p.arc} ${cx + 15} ${ey + 8}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={p.arc} />}
    </g>;
  });
  const by = ey - 38 - p.browY * 9;
  const bl = Math.min(1, 0.55 + p.browV * 0.6);
  const brows = [-1, 1].map(s => {
    const mid = s * (ex + 2), half = 13 * bl;
    const xi = mid - s * half, xo = mid + s * half;
    const yi = by + p.browA * 7, yo = by - p.browA * 5;
    return <path key={s} d={`M ${xo} ${yo} Q ${mid} ${Math.min(yi, yo) - 4 - Math.max(0, p.browY) * 3} ${xi} ${yi}`} stroke={look.brow ?? "#3a2414"} strokeWidth={8} fill="none" strokeLinecap="round" />;
  });
  const my = 46, w = p.mW * 1.25, c = p.curve * 10, o = p.mOpen;
  const wv = p.wavy;
  const top = `M ${-w} ${my - c * 0.5} Q ${-w / 2} ${my + c * 0.6 - wv * 5} 0 ${my + c * 0.7} Q ${w / 2} ${my + c * 0.6 + wv * 5} ${w} ${my - c * 0.5}`;
  const low = my + c * 0.7 + o * 34;
  const mouth = o > 0.04
    ? <g>
      <clipPath id={`mo${uid}`}><path d={`${top} Q 0 ${low} ${-w} ${my - c * 0.5} Z`} /></clipPath>
      <path d={`${top} Q 0 ${low} ${-w} ${my - c * 0.5} Z`} fill="#7a2626" />
      <g clipPath={`url(#mo${uid})`}>
        <ellipse cx={0} cy={low - 2} rx={w * 0.6} ry={o * 12 + 2} fill="#e4686b" />
        {o > 0.3 && <rect x={-w} y={my - 20} width={w * 2} height={20 + c * 0.3 + 7} fill="#fff" />}
      </g>
      <path d={`${top} Q 0 ${low} ${-w} ${my - c * 0.5} Z`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    </g>
    : <path d={top} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  return <g>
    {/* румянец */}
    <ellipse cx={-48} cy={34} rx={13} ry={7} fill="#f08c8c" opacity={0.45} />
    <ellipse cx={48} cy={34} rx={13} ry={7} fill="#f08c8c" opacity={0.45} />
    {brows}{eyes}
    <path d="M -4 27 Q 2 33 7 27" stroke={SKIN2} strokeWidth={4} fill="none" strokeLinecap="round" />
    {mouth}
  </g>;
};

const Hair: React.FC<{ look: Look; r: number; back?: boolean }> = ({ look, r, back }) => {
  const { hair, hair2, style } = look;
  const sw = 5;
  if (back) {
    if (style === "long") return <path d={`M ${-r * 0.95} ${-r * 0.2} Q ${-r * 1.3} ${r * 0.9} ${-r * 1.0} ${r * 1.7} Q ${-r * 0.4} ${r * 1.85} 0 ${r * 1.6} Q ${r * 0.4} ${r * 1.85} ${r * 1.0} ${r * 1.7} Q ${r * 1.3} ${r * 0.9} ${r * 0.95} ${-r * 0.2} Z`} fill={hair} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
    if (style === "bun") return <g><circle cx={0} cy={-r * 1.12} r={r * 0.38} fill={hair} stroke={INK} strokeWidth={sw} /><path d={`M ${-r * 0.16} ${-r * 1.28} q 8 -6 16 0`} stroke="#fff" strokeOpacity={0.35} strokeWidth={4} fill="none" strokeLinecap="round" /></g>;
    return null;
  }
  if (style === "bald") return <g>
    <path d={`M ${-r * 0.99} ${4} Q ${-r * 1.1} ${-r * 0.5} ${-r * 0.66} ${-r * 0.66} Q ${-r * 0.9} ${-r * 0.2} ${-r * 0.8} ${8} Z`} fill={hair} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    <path d={`M ${r * 0.99} ${4} Q ${r * 1.1} ${-r * 0.5} ${r * 0.66} ${-r * 0.66} Q ${r * 0.9} ${-r * 0.2} ${r * 0.8} ${8} Z`} fill={hair} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    <path d={`M ${-r * 0.3} ${-r * 0.72} q 14 -8 30 -6`} stroke="#fff" strokeOpacity={0.5} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>;
  // объёмная причёска: крупные пряди-«зубцы», чёлка закрывает лоб до бровей
  const outer: string[] = [];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (0.97 + 1.06 * i / n);
    const rr = r * (i % 2 ? 1.17 : 1.05);
    outer.push(`${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr - 4).toFixed(1)}`);
  }
  const fr = style === "messy"
    ? [[1.0, 0.05], [0.9, -0.5], [0.66, -0.5], [0.48, -0.74], [0.2, -0.64], [-0.02, -0.8], [-0.26, -0.66], [-0.5, -0.8], [-0.7, -0.56], [-0.9, -0.58], [-1.0, 0.05]]
    : [[1.0, 0.05], [0.84, -0.56], [0.4, -0.74], [0.0, -0.8], [-0.4, -0.74], [-0.84, -0.56], [-1.0, 0.05]];
  const fringe = fr.map(([x, y]) => `${(x * r).toFixed(1)} ${(y * r).toFixed(1)}`).join(" L ");
  return <g>
    <path d={`M ${outer.join(" L ")} L ${fringe} Z`} fill={hair} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    <path d={`M ${-r * 0.55} ${-r * 0.78} Q ${-r * 0.2} ${-r * 0.98} ${r * 0.2} ${-r * 0.92}`} stroke="#fff" strokeOpacity={0.32} strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d={`M ${-r * 0.3} ${-r * 0.86} l 4 12 M ${r * 0.34} ${-r * 0.84} l 3 10`} stroke={hair2} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>;
};

const Beard: React.FC<{ look: Look; r: number }> = ({ look, r }) => {
  const pts: string[] = [];
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (0.05 + 0.9 * i / n);
    const rr = r * (i % 2 ? 1.16 : 1.04) + (i === n / 2 ? 16 : 0);
    pts.push(`${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr * 1.05 + 6).toFixed(1)}`);
  }
  return <g>
    <path d={`M ${pts.join(" L ")} L ${-r * 0.74} ${r * 0.08} Q ${-r * 0.55} ${r * 0.82} 0 ${r * 0.84} Q ${r * 0.55} ${r * 0.82} ${r * 0.74} ${r * 0.08} Z`} fill={look.hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M -4 ${r * 0.44} Q -20 ${r * 0.36} -34 ${r * 0.52} Q -16 ${r * 0.56} -4 ${r * 0.5} Z M 4 ${r * 0.44} Q 20 ${r * 0.36} 34 ${r * 0.52} Q 16 ${r * 0.56} 4 ${r * 0.5} Z`} fill={look.hair} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>;
};

export const Toon: React.FC<{
  x: number; y: number; s?: number; f: number; look: Look; expr?: Expr; pose?: Pose; gaze?: number; flip?: boolean;
  holdR?: React.ReactNode; holdL?: React.ReactNode; blinkOff?: number; shadow?: boolean; face?: FaceP; chew?: number; still?: boolean;
}> = ({ x, y, s = 1, f, look, expr = "neutral", pose = {}, gaze = 0, flip, holdR, holdL, blinkOff = 0, shadow = true, face, chew = 0, still }) => {
  const seed = blinkOff;
  const uid = `${seed}_${Math.round(x)}_${Math.round(y)}`;
  const t = f / 30, idle = still ? 0 : 1;
  const gazeN = gaze + noise(t * 0.6, seed) * 0.35 * idle;
  const gyN = noise(t * 0.5, seed + 9) * 0.3 * idle;
  const tiltN = noise(t * 0.4, seed + 4) * 0.035 * idle;
  const swayX = noise(t * 0.3, seed + 2) * 3 * idle;
  const k = look.kid ? 0.74 : 1;
  const w = pose.walk;
  const breath = Math.sin(f / 18) * 2;
  const st = w !== undefined ? (pose.stride ?? 1) : 0;
  const bob = (w !== undefined ? -Math.abs(Math.cos(w)) * 7 * st : 0) + (pose.bob ?? 0) + breath * 0.5;
  const sit = !!pose.sit, cr = pose.crouch ?? 0, fsk = pose.fs ?? 0;
  const hipY = (sit ? -62 : lerp(H.hip + cr * 48, -10, fsk)) + bob;
  const skin = look.skin ?? SKIN;
  const leg = (side: number) => {
    let a1: number, a2: number;
    if (sit) { a1 = 1.5; a2 = -1.5; }
    else if (w !== undefined) { const p = w + (side > 0 ? Math.PI : 0); a1 = Math.sin(p) * 0.45 * st + side * 0.06 * (1 - st); a2 = -Math.max(0, Math.cos(p + 0.6)) * 0.7 * st; }
    else { a1 = side * 0.06 + cr * (1.1 + side * 0.12); a2 = -cr * 1.9; }
    if (fsk > 0) { a1 = lerp(a1, 1.5 + side * 0.04, fsk); a2 = lerp(a2, 0, fsk); }
    const L = limb(side * 13, hipY, a1, H.thigh, a2, H.shin);
    return <g key={side}>
      <Tube d={`M ${side * 13} ${hipY} L ${L.x1} ${L.y1} L ${L.x2} ${L.y2 - 6}`} w={14} c={skin} />
      {/* меховой ботинок */}
      <path d={`M ${L.x2 - 12} ${L.y2 + 3} Q ${L.x2 - 13} ${L.y2 - 14} ${L.x2} ${L.y2 - 14} Q ${L.x2 + 16} ${L.y2 - 12} ${L.x2 + 24} ${L.y2 - 2} Q ${L.x2 + 26} ${L.y2 + 4} ${L.x2 + 18} ${L.y2 + 4} Z`} fill={look.fur2} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    </g>;
  };
  const neckY = hipY - 80 + breath * 0.3;
  const shY = neckY + 10;
  const arm = (side: number, ang?: [number, number], hold?: React.ReactNode) => {
    let a1: number, a2: number;
    const i1 = side * 0.2 + Math.sin(f / 18 + side) * 0.03, i2 = side * 0.12;
    if (w !== undefined) { const p = w + (side > 0 ? 0 : Math.PI); a1 = lerp(i1, Math.sin(p) * 0.5 + side * 0.1, st); a2 = lerp(i2, 0.35, st); } else { a1 = i1; a2 = i2; }
    if (ang) { a1 = ang[0]; a2 = ang[1]; }
    const tgt = side > 0 ? pose.handR : pose.handL;
    if (tgt) { const ik = ikArm(side * 26, shY, tgt[0], tgt[1]); a1 = ik[0]; a2 = ik[1]; }
    const L = limb(side * 26, shY, a1, H.upper, a2, H.fore);
    const ha = Math.atan2(L.x2 - L.x1, L.y2 - L.y1);
    return <g key={side}>
      <Tube d={`M ${side * 26} ${shY} L ${L.x1} ${L.y1} L ${L.x2} ${L.y2}`} w={12} c={skin} />
      {/* кисть-варежка с большим пальцем */}
      <g transform={`translate(${L.x2} ${L.y2}) rotate(${-ha * 57.3})`}>
        <ellipse cx={0} cy={6} rx={11} ry={12} fill={skin} stroke={INK} strokeWidth={4.5} />
        <ellipse cx={side * 9} cy={0} rx={5} ry={7} fill={skin} stroke={INK} strokeWidth={4} transform={`rotate(${side * -30} ${side * 9} 0)`} />
        <ellipse cx={0} cy={6} rx={7} ry={8} fill={skin} />
      </g>
      {hold && <g transform={`translate(${L.x2} ${L.y2})`}>{hold}</g>}
    </g>;
  };
  // шкура с пятнами
  const top = neckY + 4, bot = hipY + (look.dress ? 36 : 22);
  const hem: string[] = [];
  for (let i = 0; i <= 8; i++) { const xx = 40 - i * 10; hem.push(`${xx} ${bot + (i % 2 ? 13 : 0)}`); }
  const tunic = `M -34 ${top + 14} Q -8 ${top - 6} 30 ${top - 4} L 38 ${top + 8} Q 46 ${(top + bot) / 2} 40 ${bot} L ${hem.join(" L ")} L -40 ${bot} Q -46 ${(top + bot) / 2} -34 ${top + 14} Z`;
  const r = 72;
  const headY = neckY - r + 12;
  const fp0 = face ?? FACES[expr];
  const fp = chew ? { ...fp0, mOpen: fp0.mOpen * (1 - chew) + chew * (0.08 + 0.32 * (0.5 + 0.5 * Math.sin(f * 0.45))), mW: fp0.mW - chew * 2 * Math.sin(f * 0.45) } : fp0;
  const blink = fp.open < 0.2 ? 0 : blinkAt(f, seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s * k} ${s * k})`}>
      {shadow && <ellipse cx={0} cy={3} rx={62} ry={11} fill="#000" opacity={0.18} />}
      <g transform={`translate(${swayX} 0) rotate(${(pose.lean ?? 0) * 57.3} 0 ${hipY})`}>
        {look.style === "long" && <g transform={`rotate(${((pose.tilt ?? 0) + tiltN) * 57.3} 0 ${neckY}) translate(0 ${headY})`}><Hair look={look} r={r} back /></g>}
        {arm(-1, pose.armL, holdL)}
        {leg(-1)}{leg(1)}
        <Tube d={`M 0 ${neckY + 10} L 0 ${neckY - 8}`} w={18} c={skin} />
        <path d={tunic} fill={look.fur} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* пятна на шкуре */}
        {[[-16, top + 26, 8], [14, top + 40, 6], [-4, bot - 20, 7], [24, bot - 32, 5], [-26, bot - 8, 5]].map(([cx, cy, rr], i) => <ellipse key={i} cx={cx} cy={cy} rx={rr} ry={rr * 0.8} fill={look.fur2} />)}
        <g transform={`rotate(${((pose.tilt ?? 0) + tiltN) * 57.3} 0 ${neckY}) translate(0 ${headY})`}>
          {look.style !== "long" && <Hair look={look} r={r} back />}
          {/* уши */}
          {[-1, 1].map(sd => <ellipse key={sd} cx={sd * r * 0.98} cy={10} rx={12} ry={16} fill={skin} stroke={INK} strokeWidth={4.5} />)}
          <ellipse cx={0} cy={0} rx={r} ry={r * 0.94} fill={skin} stroke={INK} strokeWidth={5.5} />
          <Face p={fp} blink={blink} gaze={gazeN} gy={gyN} uid={uid} look={look} />
          {fp.open < 0.1 && fp.mOpen > 0.15 && <text x={56} y={-70 - (f % 70) * 0.5} fontFamily="AncMont" fontWeight={900} fontSize={32} fill={INK} opacity={Math.sin((f % 70) / 70 * Math.PI) * 0.8}>z</text>}
          {look.beard && <Beard look={look} r={r} />}
          <Hair look={look} r={r} />
        </g>
        {arm(1, pose.armR, holdR)}
      </g>
    </g>
  );
};
