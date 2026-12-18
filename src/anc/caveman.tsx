// Пещерные люди в стиле «рисунок от руки»: большая белая голова, глаза-точки, ручки-палочки, шкура.
// Начало координат — точка между ступнями на земле. Рост ≈ 330 px при s=1.
import React from "react";

export const INK = "#1d1b1a";
export type Expr = "neutral" | "happy" | "laugh" | "shock" | "scared" | "sad" | "sleep" | "angry" | "tired" | "think" | "chew";
export type Look = {
  hair: string; hair2: string; style: "messy" | "long" | "bun" | "bald";
  fur: string; fur2: string; skin?: string; beard?: boolean; kid?: boolean; dress?: boolean;
};
export const HERO: Look = { hair: "#5b3a22", hair2: "#3e2716", style: "messy", fur: "#a8743f", fur2: "#7d5129" };
export const WOMAN: Look = { hair: "#7a4a26", hair2: "#53311a", style: "long", fur: "#c79a5c", fur2: "#946c3a", dress: true };
export const ELDER: Look = { hair: "#d8d4cc", hair2: "#a9a49a", style: "bald", fur: "#8a6a4a", fur2: "#5f4630", beard: true };
export const KID: Look = { hair: "#3c2a1c", hair2: "#241810", style: "bun", fur: "#b98b52", fur2: "#8a6235", kid: true };

export type Pose = {
  walk?: number;            // фаза шага (рад), undefined = стоит
  armL?: [number, number];  // [плечо, локоть] в радианах, 0 = рука вниз, + = вперёд/вверх
  armR?: [number, number];
  lean?: number; bob?: number; tilt?: number; sit?: boolean; crouch?: number;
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

const limb = (x0: number, y0: number, a1: number, l1: number, a2: number, l2: number) => {
  const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1;
  const x2 = x1 + Math.sin(a1 + a2) * l2, y2 = y1 + Math.cos(a1 + a2) * l2;
  return { x1, y1, x2, y2 };
};

const Face: React.FC<{ expr: Expr; blink: boolean; gaze: number; f: number }> = ({ expr, blink, gaze, f }) => {
  const ey = -6, ex = 22, gx = gaze * 6;
  const sw = 5.5;
  const eyes = () => {
    if (expr === "sleep" || (blink && expr !== "shock" && expr !== "scared")) return [-1, 1].map(s => <path key={s} d={`M ${s * ex - 10} ${ey} Q ${s * ex} ${ey + 7} ${s * ex + 10} ${ey}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />);
    if (expr === "laugh") return [-1, 1].map(s => <path key={s} d={`M ${s * ex - 10} ${ey + 3} Q ${s * ex} ${ey - 9} ${s * ex + 10} ${ey + 3}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />);
    if (expr === "shock" || expr === "scared") return [-1, 1].map(s => <g key={s}><circle cx={s * ex} cy={ey} r={13} fill="#fff" stroke={INK} strokeWidth={4.5} /><circle cx={s * ex + gx} cy={ey + 1} r={4.5} fill={INK} /></g>);
    if (expr === "tired") return [-1, 1].map(s => <g key={s}><circle cx={s * ex + gx} cy={ey + 3} r={6} fill={INK} /><path d={`M ${s * ex - 11} ${ey - 1} L ${s * ex + 11} ${ey - 1}`} stroke={INK} strokeWidth={sw} strokeLinecap="round" /></g>);
    return [-1, 1].map(s => <ellipse key={s} cx={s * ex + gx} cy={ey} rx={6.5} ry={8} fill={INK} />);
  };
  const brows = () => {
    const by = ey - 22;
    if (expr === "angry") return [-1, 1].map(s => <path key={s} d={`M ${s * (ex + 12)} ${by - 6} L ${s * (ex - 8)} ${by + 4}`} stroke={INK} strokeWidth={sw} strokeLinecap="round" />);
    if (expr === "sad" || expr === "scared" || expr === "think") return [-1, 1].map(s => <path key={s} d={`M ${s * (ex + 12)} ${by + (expr === "think" && s > 0 ? -8 : 4)} L ${s * (ex - 8)} ${by - 5}`} stroke={INK} strokeWidth={sw} strokeLinecap="round" />);
    if (expr === "shock") return [-1, 1].map(s => <path key={s} d={`M ${s * (ex - 10)} ${by - 12} Q ${s * ex} ${by - 18} ${s * (ex + 10)} ${by - 12}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />);
    return null;
  };
  const my = 26;
  const mouth = () => {
    switch (expr) {
      case "happy": return <path d={`M -16 ${my - 4} Q 0 ${my + 12} 16 ${my - 4}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
      case "laugh": return <path d={`M -20 ${my - 6} Q 0 ${my + 26} 20 ${my - 6} Z`} fill="#6b2420" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />;
      case "shock": return <ellipse cx={0} cy={my + 4} rx={9} ry={13} fill="#6b2420" stroke={INK} strokeWidth={4.5} />;
      case "scared": return <path d={`M -16 ${my + 4} q 5 -7 10 0 t 10 0 t 10 0`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      case "sad": return <path d={`M -14 ${my + 6} Q 0 ${my - 6} 14 ${my + 6}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
      case "angry": return <path d={`M -14 ${my + 4} L 14 ${my + 2}`} stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
      case "sleep": return <circle cx={4} cy={my + 2} r={5} fill="none" stroke={INK} strokeWidth={4} />;
      case "think": return <path d={`M -6 ${my + 2} L 14 ${my - 2}`} stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
      case "tired": return <path d={`M -12 ${my + 3} Q 0 ${my} 12 ${my + 3}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
      case "chew": { const o = Math.abs(Math.sin(f * 0.5)); return <ellipse cx={0} cy={my + 2} rx={12 - o * 3} ry={3 + o * 6} fill="#6b2420" stroke={INK} strokeWidth={4} />; }
      default: return <path d={`M -10 ${my} Q 0 ${my + 5} 10 ${my}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
    }
  };
  return <g>{brows()}{eyes()}{mouth()}{(expr === "sleep") && <text x={46} y={-60 - (f % 60) * 0.4} fontFamily="Montserrat" fontWeight={900} fontSize={30} fill={INK} opacity={Math.sin((f % 60) / 60 * Math.PI)}>z</text>}</g>;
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
  const fr = [[0.98, 0.05], [0.8, -0.3], [0.62, -0.12], [0.42, -0.42], [0.2, -0.22], [0.0, -0.46], [-0.2, -0.26], [-0.4, -0.48], [-0.6, -0.2], [-0.78, -0.4], [-0.98, 0.05]];
  const fringe = fr.map(([x, y]) => `${(x * r).toFixed(1)} ${(y * r).toFixed(1)}`).join(" L ");
  const front = `M ${outer.join(" L ")} L ${fringe} Z`;
  return <g>
    {style === "long" && <path d={`M ${-r * 0.98} ${-r * 0.3} Q ${-r * 1.35} ${r * 0.9} ${-r * 1.05} ${r * 1.9} L ${-r * 0.55} ${r * 1.5} Q ${-r * 0.8} ${r * 0.6} ${-r * 0.75} 0 Z M ${r * 0.98} ${-r * 0.3} Q ${r * 1.35} ${r * 0.9} ${r * 1.05} ${r * 1.9} L ${r * 0.55} ${r * 1.5} Q ${r * 0.8} ${r * 0.6} ${r * 0.75} 0 Z`} fill={hair} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />}
    <path d={front} fill={hair} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d={`M ${-r * 0.4} ${-r * 0.9} q 6 12 2 22 M ${r * 0.25} ${-r * 0.95} q 6 12 0 22`} stroke={hair2} strokeWidth={4} fill="none" strokeLinecap="round" />
    {style === "bun" && <circle cx={0} cy={-r * 1.3} r={r * 0.32} fill={hair} stroke={INK} strokeWidth={4.5} />}
  </g>;
};

export const Caveman: React.FC<{
  x: number; y: number; s?: number; f: number; look: Look; expr?: Expr; pose?: Pose; gaze?: number; flip?: boolean;
  holdR?: React.ReactNode; holdL?: React.ReactNode; blinkOff?: number; shadow?: boolean;
}> = ({ x, y, s = 1, f, look, expr = "neutral", pose = {}, gaze = 0, flip, holdR, holdL, blinkOff = 0, shadow = true }) => {
  const k = look.kid ? 0.72 : 1;
  const w = pose.walk;
  const breath = Math.sin(f / 18) * 2;
  const bob = (w !== undefined ? -Math.abs(Math.cos(w)) * 7 : 0) + (pose.bob ?? 0) + breath * 0.5;
  const sit = !!pose.sit, cr = pose.crouch ?? 0;
  const hipY = (sit ? -62 : H.hip + cr * 40) + bob;
  // ноги
  const leg = (side: number) => {
    let a1: number, a2: number;
    if (sit) { a1 = 1.5; a2 = -1.5; }
    else if (w !== undefined) { const p = w + (side > 0 ? Math.PI : 0); a1 = Math.sin(p) * 0.45; a2 = -Math.max(0, Math.cos(p + 0.6)) * 0.7; }
    else { a1 = side * 0.06 - cr * 0.6; a2 = cr * 1.2; }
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
    if (ang) [a1, a2] = ang;
    else if (w !== undefined) { const p = w + (side > 0 ? 0 : Math.PI); a1 = Math.sin(p) * 0.5; a2 = 0.35; }
    else { a1 = 0.12 + Math.sin(f / 18 + side) * 0.03; a2 = 0.15; }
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
  const blink = ((f + blinkOff) % 105) < 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s * k} ${s * k})`}>
      {shadow && <ellipse cx={0} cy={2} rx={58} ry={10} fill="#000" opacity={0.16} />}
      <g filter={wobId(f)} transform={`rotate(${(pose.lean ?? 0) * 57.3} 0 ${hipY})`}>
        {arm(-1, pose.armL, holdL)}
        {leg(-1)}{leg(1)}
        <path d={`M 0 ${hipY} L 0 ${neckY}`} stroke={INK} strokeWidth={7} />
        <path d={tunic} fill={look.fur} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M -14 ${top + 24} q 5 8 0 16 M 10 ${top + 30} q 5 8 0 16 M -4 ${bot - 22} q 5 8 0 14 M 22 ${bot - 30} q 4 7 0 13`} stroke={look.fur2} strokeWidth={4} fill="none" strokeLinecap="round" />
        <g transform={`rotate(${(pose.tilt ?? 0) * 57.3} 0 ${neckY}) translate(0 ${headY})`}>
          {look.style === "long" && <Hair look={{ ...look, style: "long" }} r={r} />}
          <circle cx={0} cy={0} r={r} fill={look.skin ?? "#fbfaf6"} stroke={INK} strokeWidth={6} />
          <Face expr={expr} blink={blink} gaze={gaze} f={f} />
          {look.beard && <path d={`M -40 18 Q -46 70 0 84 Q 46 70 40 18 Q 20 40 0 38 Q -20 40 -40 18 Z`} fill={look.hair} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />}
          {look.beard && <path d={`M -12 30 Q 0 36 12 30`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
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
