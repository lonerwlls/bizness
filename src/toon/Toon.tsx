// Персонажи «как у Люстига»: голова-круг с жёсткой тенью, тело-капсула, руки-ноги палочки, толстый контур.
// Локальные координаты: ступни в (0,0), бедро ≈ −62, плечи ≈ −154, центр головы ≈ −230, радиус головы 74.
// Лицо смотрит в +x; facing=-1 зеркалит персонажа.
import React from "react";

export const INK = "#1d1a1f";
export const mixHex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join("");
};
export const darker = (h: string, k = 0.22) => mixHex(h, "#1a1020", k);
export const lighter = (h: string, k = 0.25) => mixHex(h, "#ffffff", k);

export type Recipe = {
  skin: string;
  hair?: "crew" | "slick" | "side" | "bald" | "bun" | "curly" | "none";
  hairColor?: string;
  body: string; // куртка / кофта
  outfit?: "jacket" | "puffer" | "coat" | "tank" | "apron";
  pants?: string;
  shoes?: string;
  skirt?: string;
  apron?: string;
  hat?: "flatcap" | "beanie" | "scarf" | "none";
  hatColor?: string;
  pom?: string; // помпон шапки
  lashes?: boolean;
  mustache?: string;
  beard?: string;
  girth?: number;
  height?: number;
  arm?: number; // толщина рук
  backpack?: string;
  cheeks?: boolean;
  seed?: number;
};

export type Pose = {
  hand?: [number, number]; // передняя рука (точка кисти)
  handB?: [number, number]; // задняя рука
  step?: number; // -1..1
  lean?: number; // градусы
  head?: number; // наклон головы
  sit?: number; // 0..1
  feet?: [number, number]; // ширина постановки ступней (перед, зад)
};
export type Mouth = "closed" | "smile" | "smirk" | "frown" | "open" | "wide" | "o" | "grin" | "chew" | "puff";
export type Face = {
  look?: [number, number];
  mouth?: Mouth;
  brows?: "flat" | "up" | "down" | "worried" | "sly";
  lids?: "sly" | "sleepy" | "wide" | "closed";
  sweat?: number; // 0..1
  talk?: number; // 0..1
  blink?: boolean;
  flush?: number; // покраснение 0..1
  chew?: number; // фаза жевания (0..1 открытие)
};

const DEF_POSE: Required<Omit<Pose, "feet">> & { feet: [number, number] } = { hand: [38, -58], handB: [-34, -58], step: 0, lean: 0, head: 0, sit: 0, feet: [16, -16] };

/** двухзвенная рука/нога: от a к c, длины l1,l2; bend — сторона сгиба */
export const ik = (ax: number, ay: number, cx: number, cy: number, l1: number, l2: number, bend: number): [number, number] => {
  let dx = cx - ax, dy = cy - ay;
  let d = Math.hypot(dx, dy);
  const max = l1 + l2 - 0.5;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const mx = ax + (dx * a) / d, my = ay + (dy * a) / d;
  return [mx - (dy / d) * h * bend, my + (dx / d) * h * bend];
};

/** точка кисти в координатах кадра */
export const hp = (x: number, y: number, hand: [number, number], facing: number, s: number, r?: Recipe): [number, number] => {
  const hh = r?.height ?? 1;
  return [x + hand[0] * facing * s * hh, y + hand[1] * s * hh];
};

/** блинк по сиду */
const blinkK = (t: number, seed: number) => {
  const per = 95 + (seed % 40);
  const k = (t + seed * 7) % per;
  return k < 2 ? 1 : k < 4 ? 0.5 : 0;
};

const Limb: React.FC<{ pts: [number, number][]; w: number; c: string }> = ({ pts, w, c }) => {
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + 10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};

export const Toon: React.FC<{
  id: string; r: Recipe; x: number; y: number; s?: number; facing?: number; t: number;
  pose?: Pose; face?: Face; front?: React.ReactNode; back?: React.ReactNode; opacity?: number;
}> = ({ id, r, x, y, s = 1, facing = 1, t, pose = {}, face = {}, front, back, opacity = 1 }) => {
  const P = { ...DEF_POSE, ...pose };
  const g = r.girth ?? 1, hh = r.height ?? 1, seed = r.seed ?? 1;
  const sit = P.sit;
  const breathe = Math.sin((t + seed * 13) / 22) * 1.6;
  // бедро опускается при посадке
  const hipY = -62 + sit * 34;
  const shY = -154 + sit * 34 + breathe * 0.4;
  const headY = -232 + sit * 34 + breathe * 0.6;
  const bw = 40 * g; // полуширина тела
  const skin = mixHex(r.skin, "#e0463a", (face.flush ?? 0) * 0.55);
  const sleeve = r.outfit === "tank" ? skin : r.body;
  const armW = r.arm ?? (r.outfit === "tank" ? 22 : 17);
  const pants = r.pants ?? "#3a3f52";
  const shoes = r.shoes ?? "#2a2428";

  // ноги
  const st = P.step;
  const legs = [0, 1].map((i) => {
    const sgn = i === 0 ? 1 : -1;
    const hx = sgn * 14 * g;
    if (sit > 0.5) {
      const kx = hx + 58, ky = hipY + 4;
      return { hip: [hx, hipY] as [number, number], knee: [kx, ky] as [number, number], foot: [kx + 6, 40] as [number, number] };
    }
    const fx = P.feet[i] + sgn * st * 26;
    const lift = Math.max(0, sgn * st) * 0; // ступни не отрываются: ходьба «ножницами»
    const foot: [number, number] = [fx, -lift];
    const knee = ik(hx, hipY, foot[0], foot[1], 34, 34, -1);
    return { hip: [hx, hipY] as [number, number], knee, foot };
  });

  // руки
  const shF: [number, number] = [bw * 0.55, shY + 10];
  const shB: [number, number] = [-bw * 0.55, shY + 10];
  const hF = P.hand, hB = P.handB;
  const elF = ik(shF[0], shF[1], hF[0], hF[1], 52, 52, 1);
  const elB = ik(shB[0], shB[1], hB[0], hB[1], 52, 52, -1);

  const lk = face.look ?? [0.3, 0];
  const bl = face.blink === false ? 0 : blinkK(t, seed);
  const lids = face.lids;
  const eyeY = headY - 8;
  const ex1 = 14, ex2 = 46;
  const eyeH = lids === "closed" ? 0.1 : lids === "wide" ? 1.25 : 1;
  const open = Math.max(0.08, eyeH * (1 - bl));
  const talkA = Math.max(face.talk ?? 0, face.chew ?? 0);

  const mouthPath = () => {
    const mx = 34, my = headY + 34;
    const m = face.mouth ?? "closed";
    if (talkA > 0.12 && (m === "closed" || m === "smile" || m === "frown" || m === "smirk" || m === "chew")) {
      const hgt = 4 + talkA * 20;
      return <ellipse cx={mx} cy={my + 2} rx={11 + talkA * 3} ry={hgt / 2} fill="#5a1a22" stroke={INK} strokeWidth={4} />;
    }
    switch (m) {
      case "smile": return <path d={`M${mx - 16},${my - 4} Q${mx},${my + 12} ${mx + 16},${my - 4}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "smirk": return <path d={`M${mx - 12},${my + 2} Q${mx + 6},${my + 6} ${mx + 16},${my - 6}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "frown": return <path d={`M${mx - 14},${my + 6} Q${mx},${my - 6} ${mx + 14},${my + 6}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "open": return <ellipse cx={mx} cy={my + 2} rx={12} ry={10} fill="#5a1a22" stroke={INK} strokeWidth={4} />;
      case "o": return <ellipse cx={mx + 2} cy={my + 2} rx={8} ry={10} fill="#5a1a22" stroke={INK} strokeWidth={4} />;
      case "puff": return <><circle cx={mx - 8} cy={my - 4} r={12} fill={darker(skin, 0.08)} /><path d={`M${mx - 6},${my + 2} L${mx + 10},${my + 2}`} stroke={INK} strokeWidth={5} strokeLinecap="round" /></>;
      case "wide": return <path d={`M${mx - 20},${my - 6} L${mx + 20},${my - 6} Q${mx + 18},${my + 22} ${mx},${my + 22} Q${mx - 18},${my + 22} ${mx - 20},${my - 6} Z`} fill="#5a1a22" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      case "grin": return <path d={`M${mx - 20},${my - 6} L${mx + 20},${my - 6} Q${mx + 16},${my + 16} ${mx},${my + 16} Q${mx - 16},${my + 16} ${mx - 20},${my - 6} Z`} fill="#fbf7ee" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      default: return <path d={`M${mx - 11},${my} L${mx + 11},${my}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
    }
  };

  const brow = face.brows ?? "flat";
  const browY = headY - 34 - (brow === "up" ? 8 : 0);
  const brows = [ex1, ex2].map((ex, i) => {
    let a = 0;
    if (brow === "down") a = i === 0 ? 14 : -14;
    if (brow === "worried") a = i === 0 ? -14 : 14;
    if (brow === "sly") a = i === 0 ? 10 : -4;
    const dx = 11, dy = Math.tan((a * Math.PI) / 180) * dx;
    return <path key={i} d={`M${ex - dx},${browY - dy} L${ex + dx},${browY + dy}`} stroke={r.hairColor && r.hair !== "bald" ? darker(r.hairColor, 0.3) : INK} strokeWidth={6} strokeLinecap="round" />;
  });

  const hc = r.hairColor ?? "#2b2026";
  const R = 74;
  const hair = () => {
    switch (r.hair) {
      case "crew": return <path d={`M${-R - 2},${headY - 4} Q${-R},${headY - R - 12} ${0},${headY - R - 6} Q${R - 4},${headY - R + 2} ${R - 6},${headY - 30} Q${30},${headY - 48} ${-10},${headY - 40} Q${-30},${headY - 30} ${-R + 18},${headY + 8} Z`} fill={hc} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
      case "slick": return <path d={`M${-R - 2},${headY + 4} Q${-R - 6},${headY - R - 6} ${10},${headY - R - 8} Q${R},${headY - R + 10} ${R - 2},${headY - 22} Q${20},${headY - 60} ${-20},${headY - 44} Q${-46},${headY - 30} ${-R + 14},${headY + 12} Z`} fill={hc} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
      case "side": return <><path d={`M${-R - 2},${headY + 10} Q${-R - 6},${headY - 40} ${-40},${headY - 58} L${-34},${headY - 30} Q${-50},${headY - 10} ${-R + 12},${headY + 22} Z`} fill={hc} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></>;
      case "bun": return <><circle cx={-50} cy={headY - 56} r={30} fill={hc} stroke={INK} strokeWidth={5} /><path d={`M${-R - 2},${headY + 10} Q${-R - 4},${headY - R - 10} ${10},${headY - R - 6} Q${R},${headY - R + 10} ${R - 4},${headY - 24} Q${20},${headY - 56} ${-14},${headY - 46} Q${-40},${headY - 30} ${-R + 16},${headY + 18} Z`} fill={hc} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></>;
      case "curly": return <g>{Array.from({ length: 9 }).map((_, i) => { const a = Math.PI * (0.95 + (i / 8) * 1.15); return <circle key={i} cx={Math.cos(a) * (R - 6)} cy={headY + Math.sin(a) * (R - 6)} r={20} fill={hc} stroke={INK} strokeWidth={4} />; })}</g>;
      default: return null;
    }
  };
  const hat = () => {
    const hcol = r.hatColor ?? "#4a4a58";
    switch (r.hat) {
      case "flatcap": return <g>
        <path d={`M${-R - 4},${headY - 22} Q${-R + 4},${headY - R - 18} ${10},${headY - R - 12} Q${R - 6},${headY - R} ${R + 2},${headY - 36} Z`} fill={hcol} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M${R - 30},${headY - 40} Q${R + 30},${headY - 42} ${R + 40},${headY - 28} Q${R + 10},${headY - 22} ${R - 20},${headY - 26} Z`} fill={darker(hcol, 0.2)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M${-R + 8},${headY - 34} Q${0},${headY - 52} ${R - 10},${headY - 38}`} stroke={darker(hcol, 0.25)} strokeWidth={4} fill="none" />
      </g>;
      case "beanie": return <g>
        <path d={`M${-R - 6},${headY - 6} Q${-R - 6},${headY - R - 20} ${0},${headY - R - 22} Q${R + 6},${headY - R - 20} ${R + 6},${headY - 6} Z`} fill={hcol} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-R - 10} y={headY - 26} width={2 * R + 20} height={30} rx={12} fill={darker(hcol, 0.18)} stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={headY - R - 26} r={20} fill={r.pom ?? "#f4f0e6"} stroke={INK} strokeWidth={5} />
      </g>;
      case "scarf": return <g>
        {/* платок: закрывает голову, узел под подбородком */}
        <path d={`M${-R - 10},${headY + 30} Q${-R - 16},${headY - R - 18} ${0},${headY - R - 14} Q${R + 14},${headY - R - 14} ${R + 8},${headY - 12} L${R - 6},${headY - 18} Q${R - 10},${headY - 52} ${20},${headY - 54} Q${-30},${headY - 52} ${-36},${headY - 10} Q${-40},${headY + 30} ${-20},${headY + 56} Z`} fill={hcol} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[[-40, headY - 40], [-10, headY - 74], [-56, headY + 2], [30, headY - 64]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={6} fill={lighter(hcol, 0.5)} />)}
        <path d={`M${-24},${headY + 56} L${-6},${headY + 84} L${-30},${headY + 92} Z`} fill={darker(hcol, 0.15)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>;
      default: return null;
    }
  };

  const torso = () => {
    const top = shY - 6, bot = hipY + 14;
    const longCoat = r.outfit === "coat";
    const bot2 = longCoat ? -18 + sit * 10 : bot;
    const tank = r.outfit === "tank";
    const w0 = tank ? bw * 1.08 : bw, w1 = longCoat ? bw + 12 : tank ? bw * 0.7 : bw - 2;
    const d = `M${-w0 + 6},${top} Q${0},${top - 12} ${w0 - 6},${top} Q${w0 + 4},${top + 10} ${w0},${top + 40} L${w1},${bot2} Q${0},${bot2 + 10} ${-w1},${bot2} L${-w0},${top + 40} Q${-w0 - 4},${top + 10} ${-w0 + 6},${top} Z`;
    return (
      <g>
        <defs><clipPath id={`${id}-tc`}><path d={d} /></clipPath></defs>
        <path d={d} fill={r.body} />
        <g clipPath={`url(#${id}-tc)`}>
          <rect x={-w1 - 20} y={top - 20} width={w1 * 0.55} height={bot2 - top + 40} fill={darker(r.body, 0.2)} />
          {r.outfit === "puffer" && [0, 1, 2, 3].map((i) => <path key={i} d={`M${-w1},${top + 18 + i * 22} Q0,${top + 26 + i * 22} ${w1},${top + 18 + i * 22}`} stroke={darker(r.body, 0.3)} strokeWidth={3} fill="none" />)}
          {(r.outfit === "jacket" || r.outfit === "puffer") && <path d={`M${10},${top - 4} L${10},${bot2}`} stroke={darker(r.body, 0.4)} strokeWidth={3} />}
          {r.outfit === "tank" && <path d={`M${-w0 + 18},${top - 6} Q0,${top + 34} ${w0 - 18},${top - 6} L${w0 + 10},${top - 30} L${-w0 - 10},${top - 30} Z`} fill={skin} />}
          {r.outfit === "tank" && <path d={`M${-w0 + 18},${top - 6} Q0,${top + 34} ${w0 - 18},${top - 6}`} stroke={INK} strokeWidth={4} fill="none" />}
          {r.outfit === "tank" && <path d={`M${-w0 * 0.55},${top + 58} Q${-w0 * 0.25},${top + 70} 0,${top + 58} Q${w0 * 0.25},${top + 70} ${w0 * 0.55},${top + 58}`} stroke={lighter(r.body, 0.25)} strokeWidth={4} fill="none" />}
          {r.apron && <path d={`M${-w1 * 0.55},${top + 34} L${w1 * 0.75},${top + 34} L${w1 * 0.85},${bot2 + 8} L${-w1 * 0.5},${bot2 + 8} Z`} fill={r.apron} stroke={INK} strokeWidth={4} />}
          {r.apron && <rect x={-w1 * 0.1} y={top + 66} width={w1 * 0.7} height={26} rx={6} fill={darker(r.apron, 0.12)} stroke={INK} strokeWidth={3} />}
        </g>
        <path d={d} fill="none" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
        {/* воротник/шарф */}
        {r.outfit !== "tank" && <path d={`M${-24 * g},${top + 2} Q0,${top + 16} ${24 * g},${top + 2}`} stroke={darker(r.body, 0.35)} strokeWidth={5} fill="none" strokeLinecap="round" />}
      </g>
    );
  };

  const shoe = (p: [number, number], k: number) => (
    <path key={k} d={`M${p[0] - 12},${p[1] + 2} Q${p[0] - 12},${p[1] - 14} ${p[0] + 4},${p[1] - 14} Q${p[0] + 24},${p[1] - 12} ${p[0] + 26},${p[1] + 2} Z`} fill={shoes} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
  );
  const handDot = (p: [number, number], k: string) => (
    <circle key={k} cx={p[0]} cy={p[1]} r={r.outfit === "tank" ? 15 : 12} fill={skin} stroke={INK} strokeWidth={4.5} />
  );

  const skirtEl = r.skirt ? (
    <path d={`M${-bw - 4},${hipY - 6} L${bw + 4},${hipY - 6} L${bw + 20},${sit > 0.5 ? hipY + 30 : -24} L${-bw - 20},${sit > 0.5 ? hipY + 30 : -24} Z`} fill={r.skirt} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  ) : null;

  return (
    <g transform={`translate(${x},${y}) scale(${s * facing * hh},${s * hh})`} opacity={opacity}>
      {/* тень на полу — статичная */}
      {sit < 0.5 && <ellipse cx={0} cy={4} rx={52 * g} ry={11} fill="rgba(20,14,30,0.22)" />}
      <g transform={`rotate(${P.lean},0,${hipY})`}>
        {back}
        {/* задняя рука */}
        <Limb pts={[shB, elB, hB]} w={armW} c={darker(sleeve, 0.12)} />
        {handDot(hB, "hb")}
        {r.backpack && <rect x={-bw - 34} y={shY + 4} width={40} height={78} rx={14} fill={r.backpack} stroke={INK} strokeWidth={5} />}
      </g>
      {/* ноги */}
      {legs.map((L, i) => <g key={i}><Limb pts={[L.hip, L.knee, L.foot]} w={17} c={i ? darker(pants, 0.12) : pants} /></g>)}
      {legs.map((L, i) => shoe(L.foot, i))}
      <g transform={`rotate(${P.lean},0,${hipY})`}>
        {skirtEl}
        {torso()}
        {/* голова */}
        <g transform={`rotate(${P.head + Math.sin((t + seed) / 9) * (face.talk ?? 0) * 3},0,${headY + 50})`}>
          <rect x={-14} y={headY + 50} width={28} height={30} fill={darker(skin, 0.1)} stroke={INK} strokeWidth={4} />
          <defs><clipPath id={`${id}-hc`}><circle cx={0} cy={headY} r={R} /></clipPath></defs>
          <circle cx={0} cy={headY} r={R} fill={darker(skin, 0.16)} />
          <g clipPath={`url(#${id}-hc)`}>
            <circle cx={16} cy={headY - 8} r={R - 2} fill={skin} />
            {r.cheeks !== false && <ellipse cx={40} cy={headY + 18} rx={14} ry={8} fill="#e98a7a" opacity={0.45 + (face.flush ?? 0) * 0.5} />}
          </g>
          <circle cx={0} cy={headY} r={R} fill="none" stroke={INK} strokeWidth={5.5} />
          {/* ухо */}
          <ellipse cx={-26} cy={headY + 4} rx={11} ry={15} fill={darker(skin, 0.06)} stroke={INK} strokeWidth={4} />
          {hair()}
          {/* глаза */}
          {[ex1, ex2].map((ex, i) => (
            <g key={i}>
              <ellipse cx={ex + lk[0] * 4} cy={eyeY + lk[1] * 4} rx={lids === "wide" ? 9 : 7} ry={9 * open} fill={INK} />
              {lids === "wide" && <circle cx={ex + lk[0] * 4 + 3} cy={eyeY + lk[1] * 4 - 3} r={2.5} fill="#fff" />}
              {lids === "sly" && <path d={`M${ex - 12},${eyeY - 4} L${ex + 12},${eyeY - 2}`} stroke={darker(skin, 0.3)} strokeWidth={8} strokeLinecap="round" />}
              {lids === "sleepy" && <path d={`M${ex - 11},${eyeY - 2} L${ex + 11},${eyeY - 2}`} stroke={darker(skin, 0.25)} strokeWidth={9} strokeLinecap="round" />}
              {r.lashes && <path d={`M${ex + 6},${eyeY - 8} L${ex + 13},${eyeY - 14}`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />}
            </g>
          ))}
          {face.mouth !== "puff" && brows}
          {/* нос */}
          <path d={`M${58},${headY + 2} Q${74},${headY + 10} ${60},${headY + 18}`} fill={darker(skin, 0.06)} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          {r.mustache && <path d={`M${22},${headY + 24} Q${40},${headY + 16} ${64},${headY + 24} Q${60},${headY + 36} ${44},${headY + 30} Q${30},${headY + 36} ${22},${headY + 24} Z`} fill={r.mustache} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
          {mouthPath()}
          {hat()}
          {(face.sweat ?? 0) > 0.05 && (
            <path d={`M${-30},${headY - 46 + (face.sweat ?? 0) * 24} q8,14 0,20 q-8,-6 0,-20 Z`} fill="#8fd0f4" stroke={INK} strokeWidth={3} opacity={Math.min(1, (face.sweat ?? 0) * 2)} />
          )}
        </g>
        {/* передняя рука */}
        <Limb pts={[shF, elF, hF]} w={armW} c={sleeve} />
        {r.outfit === "tank" && <>
          <circle cx={shF[0]} cy={shF[1] + 4} r={armW * 0.85} fill={skin} stroke={INK} strokeWidth={4.5} />
          <ellipse cx={(shF[0] + elF[0]) / 2} cy={(shF[1] + elF[1]) / 2} rx={armW * 0.78} ry={armW * 0.62} transform={`rotate(${Math.atan2(elF[1] - shF[1], elF[0] - shF[0]) * 57.3},${(shF[0] + elF[0]) / 2},${(shF[1] + elF[1]) / 2})`} fill={skin} stroke={INK} strokeWidth={4.5} />
        </>}
        {handDot(hF, "hf")}
        {front}
      </g>
    </g>
  );
};
