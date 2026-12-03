// Аниме-персонаж по образцу ролика пользователя (26.11.2026): плоская заливка + тень (cel-shading),
// тёмный контур, белая светящаяся обводка (rim). Вид спереди, по пояс. Координаты: центр лица = (0,0).
import React from "react";

export type Expr = "neutral" | "sad" | "hurt" | "angry" | "stern" | "laugh" | "shocked" | "focus" | "sneak" | "smirk" | "joy" | "cry" | "smile" | "determined" | "sleep" | "tired";
export type Hair = "spiky" | "short" | "long" | "messy" | "emo";
export type Pose = "down" | "desk" | "cord" | "crossed" | "point" | "belly" | "phone" | "trophy" | "fist" | "run" | "give" | "rifle" | "salute" | "reach" | "paper" | "crumple" | "carry" | "stir" | "lips" | "wag" | "pat" | "spray" | "gel" | "wave2" | "eat";

export type Look = {
  skin: string; skinSh: string;
  hair: string; hairSh: string; hairStyle: Hair;
  top: string; topSh: string; hood?: boolean;
  iris: string; adult?: boolean; stubble?: boolean;
  pants?: string; pantsSh?: string; shoe?: string; beard?: boolean; uniform?: boolean; glasses?: boolean; mustache?: boolean; bags?: boolean;
};

export const INK = "#1b1222";

type P = {
  look: Look; x: number; y: number; s?: number; t: number;
  expr?: Expr; pose?: Pose; gaze?: [number, number]; tilt?: number; headDown?: number;
  blink?: boolean; rim?: string; rimW?: number; mirror?: boolean; id: string;
  hoodUp?: boolean; phones?: boolean; eyeGlow?: string; cordLift?: number; mouthAmt?: number; side?: number; tears?: number; phase?: number;
  legs?: { ph: number; mode: "walk" | "run" | "stand" | "sit" }; cap?: boolean; rifle?: boolean; talk?: boolean; children?: React.ReactNode;
};

const sw = 5;

// --- волосы ---
const SPIKY = [
  [-118, 20], [-150, -40], [-128, -72], [-205, -118], [-132, -136], [-172, -212], [-92, -186], [-84, -272], [-30, -204], [8, -292],
  [42, -206], [112, -266], [104, -182], [188, -200], [136, -126], [208, -98], [140, -62], [152, -8], [118, 20],
  [102, -40], [82, -14], [62, -62], [36, -22], [14, -70], [-10, -26], [-32, -72], [-56, -24], [-76, -66], [-96, -16], [-106, -56],
];
const BANGS = [[-96, -128], [96, -128], [102, -40], [82, -14], [62, -62], [36, -22], [14, -70], [-10, -26], [-32, -72], [-56, -24], [-76, -66], [-96, -16], [-106, -56]];
const pts = (a: number[][], k = 1, dy = 0) => a.map(([x, y]) => `${x * k},${(y + dy) * k - dy}`).join(" ");

const HairBack: React.FC<{ look: Look }> = ({ look }) => {
  if (look.hairStyle === "long")
    return (
      <g>
        <path d="M -138,-90 C -150,-210 150,-210 138,-90 C 150,40 160,170 150,250 L 120,230 L 100,262 L 70,236 L -70,236 L -100,262 L -120,230 L -150,250 C -160,170 -150,40 -138,-90 Z" fill={look.hair} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M 60,-120 C 130,-40 140,120 130,240 L 112,236 C 120,120 110,-20 60,-120 Z" fill={look.hairSh} opacity={0.7} />
      </g>
    );
  if (look.hairStyle === "emo")
    return <path d="M -150,40 C -175,-120 -120,-215 0,-218 C 120,-215 175,-120 150,40 L 140,110 L 118,70 L 100,120 L 80,60 L -80,60 L -100,120 L -118,70 L -140,110 Z" fill={look.hairSh} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
  if (look.hairStyle === "spiky" || look.hairStyle === "messy")
    return <polygon points={pts(SPIKY, 1.07, 100)} fill={look.hairSh} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
  return null;
};

const HairFront: React.FC<{ look: Look; bangsOnly?: boolean }> = ({ look, bangsOnly }) => {
  const st = { stroke: INK, strokeWidth: sw, strokeLinejoin: "round" as const };
  if (bangsOnly) return <polygon points={pts(BANGS)} fill={look.hair} {...st} />;
  if (look.hairStyle === "emo") {
    // густая чёлка до бровей и прядями на глаза
    const tips = [[-130, 40], [-114, -30], [-100, 0], [-78, -36], [-56, -6], [-32, -40], [-10, -2], [12, -38], [34, -4], [58, -36], [80, -2], [102, -32], [122, 10], [134, -30]];
    const d = "M -142,-40 C -150,-170 -80,-210 0,-210 C 80,-210 150,-170 142,-40 " + tips.slice().reverse().map(([x, y]) => `L ${x},${y}`).join(" ") + " Z";
    return (
      <g>
        <path d={d} fill={look.hair} {...st} />
        {[-100, -60, -20, 20, 60, 100].map((x) => <path key={x} d={`M ${x},-170 C ${x - 6},-120 ${x + 4},-80 ${x - 2},-40`} stroke={look.hairSh} strokeWidth={4} fill="none" strokeLinecap="round" />)}
      </g>
    );
  }
  if (look.hairStyle === "spiky" || look.hairStyle === "messy")
    return (
      <g>
        <polygon points={pts(SPIKY)} fill={look.hair} {...st} />
        <path d="M 30,-200 L 104,-182 L 136,-126 L 140,-62 L 152,-8 L 118,20 L 102,-40 L 110,-120 Z" fill={look.hairSh} opacity={0.6} />
        <path d="M -70,-160 C -30,-185 30,-185 70,-165 L 62,-150 C 30,-168 -24,-168 -62,-148 Z" fill="#ffffff" opacity={0.22} />
        <path d="M -150,-118 L -100,-110 M -120,-190 L -70,-160 M 0,-250 L 10,-200 M 90,-230 L 70,-180" stroke={look.hairSh} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      </g>
    );
  if (look.hairStyle === "short")
    return (
      <g>
        <path d="M -118,-20 C -130,-150 -60,-190 0,-188 C 70,-190 132,-150 118,-20 L 108,-70 C 80,-100 40,-112 -20,-108 C -60,-104 -95,-90 -108,-60 Z" fill={look.hair} {...st} />
        <path d="M 20,-180 C 60,-178 100,-150 112,-90 L 100,-80 C 90,-130 60,-160 20,-168 Z" fill={look.hairSh} opacity={0.6} />
      </g>
    );
  // long: пробор сбоку, чёлка на одну сторону, лоб открыт
  return (
    <g>
      <path d="M -124,10 C -140,-150 -60,-196 10,-192 C 90,-188 146,-130 124,10 L 112,-60 C 100,-100 70,-118 30,-122 C 0,-90 -50,-70 -104,-66 Z" fill={look.hair} {...st} />
      <path d="M -60,-168 C -20,-184 40,-182 80,-160 L 72,-148 C 30,-168 -20,-170 -52,-156 Z" fill="#fff" opacity={0.22} />
      <path d="M 30,-180 C 20,-140 0,-110 -30,-90 M 70,-170 C 70,-140 60,-120 40,-110" stroke={look.hairSh} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};

// --- глаза ---
const Eye: React.FC<{ look: Look; expr: Expr; gaze: [number, number]; open: number; glow?: string; flip?: boolean; cid: string }> = ({ look, expr, gaze, open, glow, flip, cid }) => {
  const white = "M -36,-4 Q -4,-30 36,-12 Q 30,22 0,24 Q -30,20 -36,-4 Z";
  const ir = look.adult ? 16 : 21;
  let o = open;
  if (expr === "laugh") o = Math.min(o, 0.14);
  if (expr === "sleep") o = 0;
  if (expr === "tired") o *= 0.55;
  if (expr === "focus" || expr === "sneak" || expr === "determined") o *= 0.72;
  if (expr === "smirk" || expr === "smile") o *= 0.85;
  if (expr === "cry") o *= 0.6;
  if (expr === "stern" || expr === "angry") o *= 0.8;
  if (expr === "shocked") o *= 1.1;
  const [gx, gy] = gaze;
  return (
    <g transform={flip ? "scale(-1,1)" : undefined}>
      <defs><clipPath id={cid}><path d={white} /></clipPath></defs>
      {o > 0.2 ? (
        <g transform={`scale(1,${o})`}>
          <path d={white} fill="#fbf7f2" />
          <g clipPath={`url(#${cid})`}>
            <ellipse cx={(flip ? -gx : gx) * 12 + 2} cy={4 + gy * 8} rx={ir} ry={ir * 1.25} fill={look.iris} stroke={INK} strokeWidth={3} />
            <ellipse cx={(flip ? -gx : gx) * 12 + 2} cy={-6 + gy * 8} rx={ir} ry={ir * 0.55} fill={INK} opacity={0.35} />
            <ellipse cx={(flip ? -gx : gx) * 12 + 2} cy={6 + gy * 8} rx={ir * 0.45} ry={ir * 0.6} fill={INK} />
            {glow ? <ellipse cx={(flip ? -gx : gx) * 12 + 2} cy={14 + gy * 8} rx={ir * 0.8} ry={ir * 0.5} fill={glow} opacity={0.75} /> : null}
            <circle cx={(flip ? -gx : gx) * 12 + 10} cy={-4 + gy * 8} r={ir * 0.32} fill="#fff" />
            <circle cx={(flip ? -gx : gx) * 12 - 6} cy={16 + gy * 8} r={ir * 0.14} fill="#fff" />
            <path d="M -40,-30 Q 0,-30 40,-30 L 40,-2 Q 0,-24 -40,0 Z" fill={INK} opacity={0.18} />
          </g>
          <path d="M -40,-2 Q -4,-34 38,-14 L 46,-20" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -26,20 Q 0,26 26,16" fill="none" stroke={INK} strokeWidth={2.5} opacity={0.7} />
        </g>
      ) : (
        <path d={expr === "laugh" ? "M -34,6 Q 0,-20 34,4" : "M -36,2 Q 0,14 36,0"} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      )}
    </g>
  );
};

const Brow: React.FC<{ expr: Expr; flip?: boolean; look: Look }> = ({ expr, flip, look }) => {
  // внутренний край = x>0 для левого глаза (смотрим на лицо): угол
  const m: Record<Expr, [number, number]> = {
    neutral: [-46, -46], sleep: [-44, -44], tired: [-40, -56], sad: [-40, -60], hurt: [-38, -62], angry: [-56, -32], stern: [-52, -38], laugh: [-56, -52],
    shocked: [-60, -64], focus: [-48, -40], sneak: [-48, -44], smirk: [-50, -42], joy: [-60, -58], cry: [-40, -62], smile: [-50, -50], determined: [-54, -34],
  };
  const [outer, inner] = m[expr];
  const d = `M -38,${outer} Q 0,${(outer + inner) / 2 - 8} 34,${inner}`;
  return <path d={d} transform={flip ? "scale(-1,1)" : undefined} fill="none" stroke={look.hairSh} strokeWidth={9} strokeLinecap="round" />;
};

const Mouth: React.FC<{ expr: Expr; amt: number }> = ({ expr, amt }) => {
  const st = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (expr) {
    case "laugh":
      return (
        <g>
          <path d={`M -34,86 Q 0,${92 + 46 * amt} 34,86 Z`} fill="#6b1d2a" {...st} />
          <path d={`M -16,${100 + 28 * amt} Q 0,${108 + 20 * amt} 16,${100 + 28 * amt} Q 0,${92 + 30 * amt} -16,${100 + 28 * amt}`} fill="#e0707c" />
          <path d="M -28,88 L 28,88 L 24,95 L -24,95 Z" fill="#fff" />
        </g>
      );
    case "joy":
      return (
        <g>
          <path d={`M -38,84 Q 0,${96 + 56 * amt} 38,84 Z`} fill="#6b1d2a" {...st} />
          <path d="M -30,86 L 30,86 L 26,94 L -26,94 Z" fill="#fff" />
          <ellipse cx={0} cy={104 + 30 * amt} rx={14} ry={8} fill="#e0707c" />
        </g>
      );
    case "smirk":
      return <path d="M -22,98 Q 6,104 26,88" fill="none" {...st} />;
    case "smile":
      return <path d="M -22,94 Q 0,110 22,94" fill="none" {...st} />;
    case "determined":
      return <path d="M -20,98 L 20,96" fill="none" {...st} />;
    case "cry":
      return <path d={`M -22,104 Q 0,${88 - 6 * amt} 22,104`} fill="#5a1a26" {...st} />;
    case "shocked":
      return <ellipse cx={0} cy={98} rx={12} ry={10 + 10 * amt} fill="#5a1a26" {...st} />;
    case "angry":
      return (
        <g>
          <path d={`M -30,90 L 30,90 L 26,${102 + 10 * amt} L -26,${102 + 10 * amt} Z`} fill="#fff" {...st} />
          <line x1={-28} y1={96 + 5 * amt} x2={28} y2={96 + 5 * amt} stroke={INK} strokeWidth={2} />
        </g>
      );
    case "tired":
      return <ellipse cx={0} cy={100} rx={14} ry={9} fill="#5a1a26" stroke={INK} strokeWidth={4} />;
    case "sad":
    case "hurt":
      return <path d="M -20,102 Q 0,90 20,102" fill="none" {...st} />;
    case "stern":
      return <path d="M -24,96 L 24,98" fill="none" {...st} />;
    case "focus":
    case "sneak":
      return <path d="M -16,98 Q 0,100 18,96" fill="none" {...st} />;
    default:
      return <path d="M -16,96 Q 0,104 16,96" fill="none" {...st} />;
  }
};

// --- руки ---
const Arm: React.FC<{ pts: number[][]; look: Look; hand?: boolean; fist?: boolean }> = ({ pts, look, hand = true }) => {
  const d = "M " + pts.map((p) => p.join(",")).join(" L ");
  const end = pts[pts.length - 1];
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={98} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={look.top} strokeWidth={88} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={look.topSh} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" transform="translate(18,6)" opacity={0.7} />
      {hand ? (
        <g transform={`translate(${end[0]},${end[1]})`}>
          <ellipse cx={0} cy={22} rx={32} ry={36} fill={look.skin} stroke={INK} strokeWidth={sw} />
          <path d="M -14,30 L -14,48 M 0,32 L 0,52 M 14,30 L 14,48" stroke={look.skinSh} strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

export const AnimeChar: React.FC<P> = (p) => {
  const { look, t } = p;
  const s = p.s ?? 1;
  const expr = p.expr ?? "neutral";
  const pose = p.pose ?? "down";
  const gaze = p.gaze ?? [0, 0];
  const side = p.side ?? 0;
  // моргание
  const bl = (t + (p.id.length * 37) % 90) % 110;
  const open = p.blink === false ? 1 : bl < 3 ? [0.05, 0.1, 0.5][bl] : 1;
  const breath = Math.sin(t / 22) * 0.008;
  const amt = p.mouthAmt ?? (expr === "laugh" ? 0.6 + 0.4 * Math.abs(Math.sin(t / 3)) : 0.6);
  const headY = (p.headDown ?? 0) * 26 + Math.sin(t / 22) * 2;
  const tilt = (p.tilt ?? 0) + (expr === "laugh" ? Math.sin(t / 3) * 2.5 : 0);
  const rim = p.rim ?? "#ffffff";
  const fid = `rim-${p.id}`;
  const cord = p.cordLift ?? 0;

  const shoulderL = [-232, 290], shoulderR = [232, 290];
  let armL: number[][] = [shoulderL, [-262, 560], [-268, 760]];
  let armR: number[][] = [shoulderR, [262, 560], [268, 760]];
  if (pose === "desk") { armL = [shoulderL, [-270, 560], [-150, 690]]; armR = [shoulderR, [270, 560], [150, 690]]; }
  if (pose === "crossed") { armL = [shoulderL, [-250, 540], [90, 520]]; armR = [shoulderR, [250, 500], [-90, 480]]; }
  if (pose === "belly") { armL = [shoulderL, [-262, 520], [-90, 600]]; armR = [shoulderR, [262, 520], [90, 600]]; }
  if (pose === "phone") { armL = [shoulderL, [-250, 560], [-60, 560]]; armR = [shoulderR, [250, 560], [60, 560]]; }
  if (pose === "trophy") { armL = [shoulderL, [-300, 60], [-120, -230]]; armR = [shoulderR, [300, 60], [120, -230]]; }
  if (pose === "fist") armR = [shoulderR, [330, 60], [300, -200 + 10 * Math.sin(t / 3)]];
  if (pose === "give") armR = [shoulderR, [360, 420], [470, 440]];
  if (pose === "run") {
    const ph = Math.sin((p.phase ?? t) / 3.2);
    armL = [shoulderL, [-300, 470 + 60 * ph], [-200, 420 - 160 * ph]];
    armR = [shoulderR, [300, 470 - 60 * ph], [200, 420 + 160 * ph]];
  }
  if (pose === "rifle") { armL = [shoulderL, [-240, 560], [-120, 640]]; armR = [shoulderR, [250, 500], [130, 430]]; }
  if (pose === "salute") armR = [shoulderR, [330, 220], [140, -60]];
  if (pose === "reach") armR = [shoulderR, [380, 300], [500, 260]];
  if (pose === "paper") { armL = [shoulderL, [-250, 520], [-110, 470]]; armR = [shoulderR, [250, 520], [110, 470]]; }
  if (pose === "crumple") { armL = [shoulderL, [-262, 560], [-268, 760]]; armR = [shoulderR, [280, 460], [120, 380]]; }
  if (pose === "carry") { armL = [shoulderL, [-230, 520], [-80, 560]]; armR = [shoulderR, [230, 520], [80, 560]]; }
  if (pose === "stir") { armL = [shoulderL, [-262, 560], [-268, 760]]; armR = [shoulderR, [300, 520], [200 + 30 * Math.sin(t / 3), 640 + 14 * Math.cos(t / 3)]]; }
  if (pose === "lips") armR = [shoulderR, [250, 330], [95, 175]];
  if (pose === "wag") armR = [shoulderR, [330, 260], [300 + 25 * Math.sin(t / 2.5), 40]];
  if (pose === "pat") armR = [shoulderR, [380, 560], [470 + 14 * Math.sin(t / 4), 880]];
  if (pose === "spray") armR = [shoulderR, [380, 430], [190, 260 + 6 * Math.sin(t / 1.5)]];
  if (pose === "gel") armR = [shoulderR, [360, 60], [110 + 30 * Math.sin(t / 3), -250]];
  if (pose === "wave2") { armL = [shoulderL, [-340, 80], [-300 - 40 * Math.sin(t / 2.2), -230]]; armR = [shoulderR, [340, 80], [300 + 40 * Math.sin(t / 2.2), -230]]; }
  if (pose === "eat") armR = [shoulderR, [260, 420], [70, 190]];
  if (pose === "point") armR = [shoulderR, [330, 470], [430 + 10 * Math.sin(t / 4), 380]];
  if (pose === "cord") armR = [shoulderR, [270, 520 - cord * 60], [150, 420 - cord * 120]];
  const handR = armR[armR.length - 1];
  const LG = p.legs ? 1 : 0;
  const Bt = p.legs ? 880 : 1100;
  const legEl = p.legs ? (() => {
    const { ph, mode } = p.legs!;
    const A = mode === "run" ? 140 : mode === "walk" ? 70 : 0;
    const pants = look.pants ?? look.topSh, pSh = look.pantsSh ?? INK;
    return [-1, 1].map((sd) => {
      const up = Math.max(0, Math.sin(ph / 3.2 + (sd > 0 ? Math.PI : 0))) * A;
      const sit = mode === "sit";
      const hip = [sd * 100, 840], knee = sit ? [sd * 135, 1000] : [sd * (112 + up * 0.25), 1250 - up * 0.9], foot = sit ? [sd * 130, 1360] : [sd * 108, 1660 - up * 1.3];
      const d = `M ${hip.join(",")} L ${knee.join(",")} L ${foot.join(",")}`;
      return (
        <g key={sd}>
          <path d={d} fill="none" stroke={INK} strokeWidth={118} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={pants} strokeWidth={106} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={pSh} strokeWidth={26} opacity={0.35} strokeLinecap="round" transform={`translate(${sd * 24},0)`} />
          <ellipse cx={foot[0] + sd * 6} cy={foot[1] + 60} rx={74} ry={44 - up * 0.08} fill={look.shoe ?? "#2a2018"} stroke={INK} strokeWidth={sw} />
          {sit ? <ellipse cx={knee[0]} cy={knee[1] - 10} rx={64} ry={58} fill={pants} stroke={INK} strokeWidth={sw} /> : null}
        </g>
      );
    });
  })() : null;

  return (
    <g transform={`translate(${p.x},${p.y}) scale(${(p.mirror ? -1 : 1) * s},${s})`}>
      <defs>
        <filter id={fid} x="-30%" y="-30%" width="160%" height="160%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={p.rimW ?? 6} result="d" />
          <feGaussianBlur in="d" stdDeviation={7} result="b" />
          <feFlood floodColor={rim} floodOpacity={0.95} />
          <feComposite in2="b" operator="in" result="g" />
          <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <clipPath id={`face-${p.id}`}>
          <path d="M -110,-30 C -112,-120 -60,-165 0,-165 C 60,-165 112,-120 110,-30 L 104,40 C 96,95 50,140 0,152 C -50,140 -96,95 -104,40 Z" />
        </clipPath>
        <clipPath id={`body-${p.id}`}>
          <path d={`M -50,170 C -150,185 -232,215 -248,310 L ${-262 + 40 * LG},${Bt} L ${262 - 40 * LG},${Bt} L 248,310 C 232,215 150,185 50,170 Z`} />
        </clipPath>
      </defs>
      <g filter={`url(#${fid})`}>
        {p.legs?.mode !== "sit" ? legEl : null}
        {/* тело */}
        <g transform={`translate(0,180) scale(1,${1 + breath}) translate(0,-180)`}>
          {p.hoodUp ? null : <path d="M -120,190 C -150,120 150,120 120,190 L 90,230 L -90,230 Z" fill={look.topSh} stroke={INK} strokeWidth={sw} />}
          <path d={`M -50,170 C -150,185 -232,215 -248,310 L ${-262 + 40 * LG},${Bt} L ${262 - 40 * LG},${Bt} L 248,310 C 232,215 150,185 50,170 Z`} fill={look.top} stroke={INK} strokeWidth={sw} />
          <g clipPath={`url(#body-${p.id})`}>
            <path d={`M 90,170 C 200,200 250,260 262,400 L 262,${Bt} L 150,${Bt} C 170,700 160,400 90,170 Z`} fill={look.topSh} opacity={0.85} />
            <path d={`M -40,180 L -20,${Bt}`} stroke={INK} strokeWidth={3} opacity={0.5} />
            <path d="M -230,320 C -150,300 -100,240 -60,190" stroke="#fff" strokeWidth={6} opacity={0.15} fill="none" />
          </g>
          {look.hood ? (
            <g>
              <path d="M -70,200 L -55,330" stroke="#e9e3da" strokeWidth={6} strokeLinecap="round" />
              <path d="M 50,200 L 40,330" stroke="#e9e3da" strokeWidth={6} strokeLinecap="round" />
            </g>
          ) : null}
          {p.legs || look.uniform ? <rect x={-232} y={Bt - 70} width={464} height={44} fill="#5a3d22" stroke={INK} strokeWidth={4} opacity={p.legs ? 1 : 0} /> : null}
          {look.uniform ? (
            <g>
              <path d="M -60,175 L 0,300 L 60,175" fill="none" stroke={INK} strokeWidth={5} />
              <rect x={-130} y={360} width={90} height={70} rx={6} fill={look.topSh} stroke={INK} strokeWidth={4} />
              <rect x={40} y={360} width={90} height={70} rx={6} fill={look.topSh} stroke={INK} strokeWidth={4} />
              {[0, 1, 2, 3].map((i) => <circle key={i} cx={0} cy={330 + i * 120} r={9} fill="#c9a24a" stroke={INK} strokeWidth={3} />)}
            </g>
          ) : null}
          {p.rifle ? (
            <g transform="rotate(-38 0 520)">
              <rect x={-420} y={505} width={760} height={26} rx={8} fill="#3a2a1c" stroke={INK} strokeWidth={5} />
              <path d="M -420,505 L -560,500 L -580,560 L -420,540 Z" fill="#6a4426" stroke={INK} strokeWidth={5} />
              <rect x={-200} y={498} width={300} height={40} rx={10} fill="#7a5030" stroke={INK} strokeWidth={5} />
              <rect x={-40} y={530} width={20} height={40} fill={INK} />
            </g>
          ) : null}
          {p.children}
          <Arm pts={armL} look={look} />
          {pose !== "cord" && pose !== "lips" && pose !== "spray" && pose !== "gel" && pose !== "eat" ? <Arm pts={armR} look={look} /> : null}
        </g>
        {p.legs?.mode === "sit" ? legEl : null}
        {/* шея */}
        <path d="M -40,100 L -42,200 C -20,215 20,215 42,200 L 40,100 Z" fill={look.skin} stroke={INK} strokeWidth={sw} />
        <path d="M -40,120 C -10,165 20,165 40,130 L 40,100 L -40,100 Z" fill={look.skinSh} />
        {/* голова */}
        <g transform={`translate(${side * 14},${headY}) rotate(${tilt})`}>
          {p.hoodUp ? <path d="M -175,40 C -200,-250 200,-250 175,40 L 150,200 L -150,200 Z" fill={look.topSh} stroke={INK} strokeWidth={sw} /> : <HairBack look={look} />}
          <ellipse cx={-108} cy={12} rx={17} ry={28} fill={look.skin} stroke={INK} strokeWidth={sw} />
          <ellipse cx={108} cy={12} rx={17} ry={28} fill={look.skinSh} stroke={INK} strokeWidth={sw} />
          <path d="M -110,-30 C -112,-120 -60,-165 0,-165 C 60,-165 112,-120 110,-30 L 104,40 C 96,95 50,140 0,152 C -50,140 -96,95 -104,40 Z" fill={look.skin} stroke={INK} strokeWidth={sw} />
          <g clipPath={`url(#face-${p.id})`}>
            <path d={`M ${40 + side * 30},-170 C ${120},-60 ${110},60 ${30 + side * 20},170 L 140,170 L 140,-170 Z`} fill={look.skinSh} opacity={0.9} />
            <path d="M -120,-90 L 120,-90 L 120,-40 C 40,-60 -40,-60 -120,-40 Z" fill={look.skinSh} opacity={0.75} />
            {look.bags ? (
              <g opacity={0.55}>
                <path d="M -84,50 Q -48,66 -14,50" stroke="#6a5a8a" strokeWidth={7} fill="none" strokeLinecap="round" />
                <path d="M 14,50 Q 48,66 84,50" stroke="#6a5a8a" strokeWidth={7} fill="none" strokeLinecap="round" />
                <ellipse cx={-48} cy={52} rx={36} ry={9} fill="#8a7aaa" opacity={0.45} />
                <ellipse cx={48} cy={52} rx={36} ry={9} fill="#8a7aaa" opacity={0.45} />
              </g>
            ) : null}
            {look.stubble ? <path d="M -100,60 C -70,150 70,150 100,60 L 100,170 L -100,170 Z" fill="#5b4a46" opacity={0.25} /> : null}
          </g>
          {/* лицо */}
          <g transform={`translate(${side * 22},0)`}>
            <g transform="translate(-48,6)">
              <Eye look={look} expr={expr} gaze={gaze} open={open} glow={p.eyeGlow} cid={`el-${p.id}`} />
              <Brow expr={expr} look={look} />
            </g>
            <g transform="translate(48,6)">
              <Eye look={look} expr={expr} gaze={gaze} open={open} glow={p.eyeGlow} flip cid={`er-${p.id}`} />
              <Brow expr={expr} look={look} flip />
            </g>
            <path d="M 4,40 L -4,62 L 6,64" fill="none" stroke={look.skinSh} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            {expr === "hurt" || expr === "shocked" ? <path d="M -78,48 L -62,58 M -70,44 L -54,54" stroke="#e07a7a" strokeWidth={3} opacity={0.7} /> : null}
            {p.talk && Math.floor(t / 3) % 3 !== 0 ? <ellipse cx={0} cy={98} rx={16} ry={6 + 6 * Math.abs(Math.sin(t * 1.7))} fill="#5a1a26" stroke={INK} strokeWidth={4} /> : <Mouth expr={expr} amt={amt} />}
            {p.tears ? (
              <g opacity={p.tears}>
                <path d={`M -62,26 C -66,60 -60,${70 + 30 * p.tears} -64,${90 + 50 * p.tears}`} stroke="#9fe0ff" strokeWidth={9} fill="none" strokeLinecap="round" />
                <path d={`M 62,26 C 66,60 60,${70 + 30 * p.tears} 64,${90 + 50 * p.tears}`} stroke="#9fe0ff" strokeWidth={9} fill="none" strokeLinecap="round" />
                <ellipse cx={-48} cy={30} rx={30} ry={8} fill="#bfefff" opacity={0.7} />
                <ellipse cx={48} cy={30} rx={30} ry={8} fill="#bfefff" opacity={0.7} />
              </g>
            ) : null}
          </g>
          {p.hoodUp ? <HairFront look={look} bangsOnly /> : null}
          {p.hoodUp ? <path d="M -140,-40 C -150,-200 150,-200 140,-40 C 120,-120 60,-140 0,-142 C -60,-140 -120,-120 -140,-40 Z" fill={look.top} stroke={INK} strokeWidth={sw} /> : <HairFront look={look} />}
          {look.beard ? <path d="M -104,40 C -96,95 -50,150 0,160 C 50,150 96,95 104,40 C 90,110 60,128 30,120 C 10,112 -10,112 -30,120 C -60,128 -90,110 -104,40 Z" fill={look.hairSh} opacity={0.85} /> : null}
          {look.mustache ? <path d="M -46,78 C -30,66 -8,70 0,76 C 8,70 30,66 46,78 C 30,84 10,82 0,80 C -10,82 -30,84 -46,78 Z" fill={look.hairSh} stroke={INK} strokeWidth={3} /> : null}
          {look.glasses ? (
            <g fill="none" stroke={INK} strokeWidth={6}>
              <circle cx={-48} cy={8} r={34} fill="#ffffff22" /><circle cx={48} cy={8} r={34} fill="#ffffff22" />
              <path d="M -14,4 Q 0,-4 14,4 M -82,4 L -108,0 M 82,4 L 108,0" />
            </g>
          ) : null}
          {p.cap ? (
            <g>
              <path d="M -142,-60 C -150,-230 150,-230 142,-60 Z" fill={look.top} stroke={INK} strokeWidth={sw} />
              <path d="M -142,-60 C -60,-90 60,-90 142,-60 L 142,-40 C 60,-70 -60,-70 -142,-40 Z" fill={look.topSh} stroke={INK} strokeWidth={4} />
              <path d="M -120,-56 C -60,-20 60,-20 120,-56 C 60,-40 -60,-40 -120,-56 Z" fill="#3a3020" stroke={INK} strokeWidth={4} />
              <polygon points="0,-150 8,-132 28,-132 12,-120 18,-100 0,-112 -18,-100 -12,-120 -28,-132 -8,-132" fill="#e6c84a" stroke={INK} strokeWidth={3} />
            </g>
          ) : null}
          {p.phones ? (
            <g>
              <path d="M -150,10 C -175,-250 175,-250 150,10" fill="none" stroke={INK} strokeWidth={26} />
              <path d="M -150,10 C -175,-250 175,-250 150,10" fill="none" stroke="#3a3f4f" strokeWidth={16} />
              <rect x={-170} y={-40} width={50} height={100} rx={22} fill="#2a2e3a" stroke={INK} strokeWidth={sw} />
              <rect x={120} y={-40} width={50} height={100} rx={22} fill="#2a2e3a" stroke={INK} strokeWidth={sw} />
              <rect x={-166} y={-20} width={10} height={60} rx={5} fill="#5ee6ff" opacity={0.9} />
              <rect x={156} y={-20} width={10} height={60} rx={5} fill="#5ee6ff" opacity={0.9} />
            </g>
          ) : null}
        </g>
        {pose === "spray" ? (
          <g>
            <Arm pts={armR} look={look} />
            {/* флакон одеколона в кулаке, распылитель смотрит на шею */}
            <g transform={`translate(${handR[0] + 4},${handR[1] - 20}) rotate(-20)`}>
              <rect x={-30} y={-70} width={60} height={110} rx={14} fill="#5aa0c8" stroke={INK} strokeWidth={4} opacity={0.95} />
              <rect x={-14} y={-96} width={28} height={28} rx={4} fill="#c8c8d0" stroke={INK} strokeWidth={4} />
              <rect x={-30} y={-90} width={18} height={10} rx={3} fill="#c8c8d0" stroke={INK} strokeWidth={3} />
              <rect x={-20} y={-40} width={40} height={40} rx={6} fill="#f0f0f0" opacity={0.7} />
            </g>
          </g>
        ) : null}
        {pose === "gel" || pose === "eat" ? <Arm pts={armR} look={look} /> : null}
        {pose === "lips" ? (
          <g>
            <Arm pts={armR} look={look} />
            <g transform={`translate(${handR[0] - 30},${handR[1] - 4}) rotate(-35)`}>
              <rect x={-12} y={-60} width={24} height={70} rx={6} fill="#c8a84a" stroke={INK} strokeWidth={4} />
              <path d="M -10,-60 L -10,-84 L 10,-72 L 10,-60 Z" fill="#d83a5a" stroke={INK} strokeWidth={4} />
            </g>
          </g>
        ) : null}
        {pose === "cord" ? (
          <g>
            <Arm pts={armR} look={look} />
            {/* вилка в руке и шнур вниз */}
            <g transform={`translate(${handR[0] - 10},${handR[1] + 6})`}>
              <rect x={-22} y={-40} width={44} height={50} rx={8} fill="#2a2a32" stroke={INK} strokeWidth={4} />
              <rect x={-14} y={-62} width={8} height={24} fill="#c9c9cf" stroke={INK} strokeWidth={3} />
              <rect x={6} y={-62} width={8} height={24} fill="#c9c9cf" stroke={INK} strokeWidth={3} />
            </g>
            <path d={`M ${handR[0] - 10},${handR[1] + 16} C ${handR[0] + 40},${handR[1] + 260} ${handR[0] - 160},${handR[1] + 420} ${handR[0] - 260},${handR[1] + 800}`} fill="none" stroke="#1d1d24" strokeWidth={12} />
          </g>
        ) : null}
      </g>
    </g>
  );
};
