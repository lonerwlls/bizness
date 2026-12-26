// Человечек в кепке по скиллу kepka-character. Единицы: радиус головы R = 300, центр головы (0,0), ступни y ≈ 960.
import React from "react";
import { lerp, ss } from "../anc/anim";
import { Fur } from "./fur";
import { LOOKS, LookId, HairBack, HairFront, HairRear, Beard, FaceMarks, Mantle, Ornament } from "./looks";

const INK = "#161616", LW = 9;
type P = [number, number];
export const FLOOR = 968;

// ── лицо: всё числами, поэтому выражения перетекают плавно
export type Face = {
  lid: number; up: number; side: number; browY: number; browA: number; wide: number;
  w: number; yl: number; yr: number; kt: number; kb: number; h: number; bite: number; pink: number;
};
const eye = { lid: 0.36, up: 0, side: 0, browY: 0, browA: 0, wide: 0 };
const M = {
  line: { w: 48, yl: 5, yr: 5, kt: -4, kb: -4, h: 0.5, bite: 0, pink: 0 },
  o: { w: 25, yl: 4, yr: 4, kt: -38, kb: 46, h: 1, bite: 0, pink: 0 },
  bite: { w: 42, yl: 2, yr: -2, kt: 2, kb: 2, h: 0.5, bite: 1, pink: 0 },
  smirk: { w: 54, yl: 2, yr: -20, kt: 16, kb: 16, h: 0.5, bite: 0, pink: 0 },
  pout: { w: 24, yl: 0, yr: 0, kt: -22, kb: 24, h: 1, bite: 0, pink: 1 },
  joy: { w: 78, yl: -16, yr: -16, kt: 4, kb: 92, h: 0.85, bite: 0, pink: 0 },
};
export const EMO: Record<string, Face> = {
  tired: { ...eye, ...M.line },
  joy: { ...eye, lid: 0.16, browY: 10, ...M.joy },
  shock: { ...eye, lid: 0, browY: 16, wide: 1, ...M.o },
  smirk: { ...eye, lid: 0.45, side: 0.7, ...M.smirk },
  worry: { ...eye, lid: 0.2, browY: 6, browA: 1, side: -0.6, ...M.bite },
  pout: { ...eye, lid: 0.2, up: 0.7, ...M.pout },
  angry: { ...eye, lid: 0.42, browY: -6, browA: -1, ...M.line, kt: -14, kb: -14 },
  sleep: { ...eye, lid: 1, ...M.line },
  // герой древних историй: живой, внимательный взгляд (без усталых век)
  calm: { ...eye, lid: 0.04, browY: 2, ...M.line, w: 44, kt: 7, kb: 7, yl: 1, yr: -3 },
  alert: { ...eye, lid: 0, wide: 0.45, browY: 9, side: -0.9, ...M.line, w: 32 },
  brave: { ...eye, lid: 0.14, browY: -9, browA: -1.25, ...M.line, w: 50, yl: 2, yr: -5, kt: -7, kb: -7 },
  scared: { ...eye, lid: 0, wide: 1, browY: 14, browA: 1.1, ...M.o, w: 34, kb: 52 },
  happy: { ...eye, lid: 0.04, browY: 10, ...M.joy },
  hope: { ...eye, lid: 0, wide: 0.6, browY: 12, browA: 0.8, side: -0.9, ...M.line, w: 34, kt: 1, kb: 13, yl: -1, yr: -2, h: 0.8 },
  sad: { ...eye, lid: 0.2, up: -0.5, browY: 3, browA: 1.4, ...M.line, kt: -17, kb: -17 },
  shout: { ...eye, lid: 0.05, browY: 4, browA: -0.7, ...M.o, w: 48, kt: -40, kb: 66 },
  rest: { ...eye, lid: 1, ...M.line, kt: 6, kb: 6 },
};
export const emoAt = (f: number, keys: [number, keyof typeof EMO][], dur = 9): Face => {
  let cur: any = EMO[keys[0][1]];
  for (const [k, e] of keys.slice(1)) {
    const t = ss((f - k) / dur); if (t <= 0) break;
    const to: any = EMO[e], o: any = {}; for (const q of Object.keys(to)) o[q] = lerp(cur[q], to[q], t); cur = o;
  }
  return cur;
};
// плавный шум без повторов: дыхание, лёгкие движения головы (не синус — ничего не ходит по кругу)
const hs = (n: number) => { const v = Math.sin(n * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
export const wander = (f: number, seed: number, step: number) => { const u = f / step + 1000, i = Math.floor(u), t = u - i, w = t * t * (3 - 2 * t); return (hs(i * 3.1 + seed * 57) * (1 - w) + hs((i + 1) * 3.1 + seed * 57) * w) * 2 - 1; };
// моргание через разные промежутки, иногда двойное
const blink = (f: number) => { const i = Math.floor(f / 86 + 50); let v = 0; for (const k of [i - 1, i]) { const c = (k - 50) * 86 + hs(k) * 74, d = hs(k + 0.5) > 0.78 ? [0, 9] : [0]; for (const q of d) v = Math.max(v, 1 - Math.abs(f - c - q) / 3); } return Math.max(0, v); };

const Eye: React.FC<{ s: number; fc: Face; bl: number; turn: number; id: string; fresh: boolean; brow: string; bwd: number }> = ({ s, fc, bl, turn, id, fresh, brow, bwd }) => {
  const pr = fresh ? 22 : 14, k = pr / 14;
  const rx = 52 * (1 - Math.max(0, s * turn) * 0.14) + fc.wide * 4, ry = 44 + fc.wide * 9;
  const lid = Math.max(fc.lid, bl), y = -ry - 4 + lid * (ry * 2 + 4);
  const tilt = 5 * s * (1 - lid * 0.6);
  return <g transform={`translate(${s * 92} 0)`}>
    {!fresh && <><ellipse cx={0} cy={30} rx={rx * 1.02} ry={34} fill="#9a9a9e" opacity={0.45} />
    <path d={`M ${-rx * 0.72} 56 Q 0 78 ${rx * 0.72} 56`} stroke="#77777c" strokeWidth={4} fill="none" strokeLinecap="round" /></>}
    <clipPath id={id}><ellipse rx={rx} ry={ry} /></clipPath>
    <g opacity={fresh ? 1 - ss((lid - 0.82) / 0.18) : 1}>
    <ellipse rx={rx} ry={ry} fill="#fff" />
    <g clipPath={`url(#${id})`}>
      <circle cx={fc.side * 24 + turn * 16} cy={6 - fc.up * 20} r={pr} fill={fresh ? "#2a1a10" : "#111"} />
      <circle cx={fc.side * 24 + turn * 16 - 5 * k} cy={6 - 5 * k - fc.up * 20} r={4.5 * k} fill="#fff" />
      <g transform={`rotate(${tilt})`}>
        <rect x={-80} y={-120} width={160} height={120 + y} fill={fresh ? "#dcdcda" : "#b9b9bd"} />
        <path d={`M -80 ${y} L 80 ${y}`} stroke={INK} strokeWidth={8} />
      </g>
    </g>
    <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={6} />
    </g>
    <path d={`M ${-rx} 0 A ${rx} ${ry} 0 0 0 ${rx} 0`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" opacity={ss((lid - 0.8) / 0.2)} />
    <path transform={`translate(0 ${-ry - 15 - fc.browY}) rotate(${fc.browA * s * 13})`} d={fresh ? `M -48 6 Q 0 -10 48 6` : `M ${-42} 6 Q 0 -9 42 6`} stroke={fresh ? brow : INK} strokeWidth={fresh ? bwd : 7} fill="none" strokeLinecap="round" />
  </g>;
};
const Mouth: React.FC<{ fc: Face; talk: number; id: string }> = ({ fc, talk, id }) => {
  const { w, yl, yr, h } = fc, kt = fc.kt - talk * 8, kb = fc.kb + talk * 44;
  const d = `M ${-w} ${yl} C ${-w * h} ${yl + kt}, ${w * h} ${yr + kt}, ${w} ${yr} C ${w * h} ${yr + kb}, ${-w * h} ${yl + kb}, ${-w} ${yl} Z`;
  const open = Math.min(1, (kb - kt) / 30);
  return <g>
    <clipPath id={id}><path d={d} /></clipPath>
    <path d={d} fill="#3a1518" opacity={open} />
    <g clipPath={`url(#${id})`}>
      <ellipse cx={0} cy={(yl + yr) / 2 + kb * 0.75} rx={w * 0.55} ry={Math.max(1, (kb - kt) * 0.24)} fill="#b8605f" opacity={open} />
      <path d={d} fill="#c98f8f" opacity={fc.pink} />
    </g>
    <path d={d} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
    {fc.pink > 0.02 && <path d={`M -13 1 Q 0 5 13 1`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={fc.pink} />}
    {fc.bite > 0.02 && <path d={`M -20 15 Q 0 27 20 14`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={fc.bite} />}
  </g>;
};

const Cap: React.FC<{ id: string; back: number }> = ({ id, back }) => <g transform="rotate(-10)">
  <path d="M -291 -104 C -306 -300 -176 -424 0 -424 C 176 -424 306 -300 291 -104 Q 0 -72 -291 -104 Z" fill={`url(#${id}cap)`} />
  <g stroke="#8a3c16" strokeWidth={6} fill="none" strokeLinecap="round">
    <path d="M -14 -416 C -120 -370 -178 -250 -184 -110" /><path d="M 4 -416 C 28 -330 34 -210 30 -96" /><path d="M 18 -415 C 140 -370 204 -250 212 -106" />
  </g>
  <path d="M 118 -410 C 230 -365 290 -260 286 -110 Q 262 -100 236 -99 C 246 -230 204 -340 118 -410 Z" fill="#8a3c16" opacity={0.28} />
  <path d="M -291 -104 C -306 -300 -176 -424 0 -424 C 176 -424 306 -300 291 -104 Q 0 -72 -291 -104 Z" fill="none" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
  <ellipse cx={2} cy={-424} rx={30} ry={13} fill="#c4622b" stroke={INK} strokeWidth={7} />
  {/* козырёк вперёд-влево: видна тёмная нижняя сторона и светлый край */}
  <g transform={`translate(0 ${back * 14})`}>
    <path d="M 96 -90 C -40 -78 -180 -88 -292 -106 C -370 -116 -440 -128 -474 -158 C -488 -188 -400 -214 -300 -212 C -150 -208 20 -170 96 -90 Z" fill="#dc7a3e" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    <path d="M 74 -93 C -40 -83 -180 -93 -292 -111 C -365 -121 -428 -132 -456 -154 C -440 -178 -380 -190 -300 -188 C -160 -184 0 -156 74 -93 Z" fill="#8a3c16" />
    <path d="M 30 -112 C -70 -146 -190 -164 -300 -167 C -350 -168 -395 -164 -424 -154" stroke="#6d2d0f" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
</g>;
// гнущаяся палочка: длина почти постоянная, локоть/колено уходит в сторону bend
const Stick: React.FC<{ a: P; b: P; L: number; bend: number }> = ({ a, b, L, bend }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.hypot(dx, dy));
  const off = Math.sqrt(Math.max(0, L * L - d * d)) / 2 * bend * 1.25;
  return <path d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2 - dy / d * off} ${(a[1] + b[1]) / 2 + dx / d * off} ${b[0]} ${b[1]}`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />;
};

const Sleeve: React.FC<{ a: P; b: P; L: number; bend: number; c: [string, string]; band?: number; plain?: boolean }> = ({ a, b, L, bend, c, band = 0, plain }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.hypot(dx, dy)), off = Math.sqrt(Math.max(0, L * L - d * d)) / 2 * bend * 1.25;
  const m: P = [(a[0] + b[0]) / 2 - dy / d * off, (a[1] + b[1]) / 2 + dx / d * off], q = (t: number): P => [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1]];
  const e = q(0.86), path = `M ${a[0]} ${a[1]} Q ${lerp(a[0], m[0], 0.86)} ${lerp(a[1], m[1], 0.86)} ${e[0]} ${e[1]}`, r = Math.atan2(b[1] - e[1], b[0] - e[0]) * 57.3 - 90;
  return <g fill="none" strokeLinecap="round"><path d={path} stroke={INK} strokeWidth={70} /><path d={path} stroke={c[0]} strokeWidth={52} />{band > 0 && band < 1 && <g stroke="#8f2a1c" strokeWidth={13}>{[0.44, 0.54, 0.64].map((t) => <path key={t} d={`M ${q(t)[0] - 20} ${q(t)[1] - 16} l 38 26`} />)}</g>}{band >= 1 && [0.4, 0.49, 0.58, 0.67].map((t) => { const u = q(t), v = q(t + 0.02), h = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, n: P = [-(v[1] - u[1]) / h * 31, (v[0] - u[0]) / h * 31]; return <g key={t}><path d={`M ${u[0] - n[0]} ${u[1] - n[1]} L ${u[0] + n[0]} ${u[1] + n[1]}`} stroke={INK} strokeWidth={34} strokeLinecap="butt" /><path d={`M ${u[0] - n[0]} ${u[1] - n[1]} L ${u[0] + n[0]} ${u[1] + n[1]}`} stroke="#efe3c8" strokeWidth={22} strokeLinecap="butt" /></g>; })}
    <g transform={`translate(${e[0]} ${e[1]}) rotate(${r})`}><path d={plain ? "M -36 -16 Q 0 -22 36 -16 L 38 10 Q 0 20 -38 10 Z" : "M -40 -18 L 40 -18 L 42 8 L 30 24 L 20 10 L 8 28 L -4 12 L -16 28 L -28 10 L -40 20 Z"} fill={c[1]} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g></g>;
};

export type GuyProps = {
  x: number; y: number; s?: number; f: number; face?: Face; outfit?: "kepka" | "ancient"; id?: string;
  feet?: { l: [number, number, number]; r: [number, number, number] }; // x, подъём, наклон — относительно героя
  walk?: number; swing?: number; bob?: number;      // walk 0..1 — насколько «в походке» (смотрит влево)
  handL?: P; handR?: P; tilt?: number; back?: number; turn?: number; talk?: number; still?: boolean;
  look?: LookId; necklace?: boolean; holdR?: React.ReactNode; holdL?: React.ReactNode; shadow?: boolean; rear?: boolean; wear?: React.ReactNode; over?: React.ReactNode; boots?: [string, string]; sleeve?: [string, string]; plain?: boolean; headOnly?: boolean; hairRot?: number; wind?: number; backR?: boolean; mask?: React.ReactNode; hat?: React.ReactNode; raise?: number; band?: number; pose?: { lean?: number; drop?: number; kl?: P; kr?: P }; // pose: наклон туловища от бёдер, присед, колени
  // предмет в руке рисуется от точки кисти
};
export const Guy: React.FC<GuyProps> = ({ x, y, s = 0.6, f, face: face0, outfit = "kepka", id = "g", feet, walk = 0, swing = 0, bob = 0, handL, handR, tilt = 0, back = 0, turn = 0, talk = 0, still, look = "hero", necklace, holdR, holdL, shadow = true, rear, wear, over, boots, sleeve, plain, headOnly, hairRot = 0, wind = 0, backR, mask, hat, raise = 0, band = 0, pose }) => {
  const drop = pose?.drop ?? 0, tt = pose ? `translate(0 ${drop}) rotate(${pose.lean ?? 0} 0 640)` : undefined;
  const face = face0 ?? (outfit === "ancient" ? EMO.calm : EMO.tired);
  const old = outfit === "ancient", lk = LOOKS[look], bw = old ? lk.body : 1;
  const br = still ? 0 : wander(f, 1, 41) * 5;
  const nod = still ? 0 : wander(f, 2, 53) * 1.6;
  const by = br + bob, tn = lerp(turn, -0.9, walk);
  const F = feet ?? { l: [-76, 0, 0], r: [76, 0, 0] };
  const rest = (sd: number): P => [lerp(sd * (168 + (bw - 1) * 130), sd * 20 + sd * swing * 175, walk), 588 + by * 0.6 - Math.abs(swing) * walk * 34];
  const hl = handL ?? rest(-1), hr = handR ?? rest(1);
  const leg = (sd: number, q: [number, number, number]) => {
    const ank: P = [q[0], FLOOR - 24 - q[1]];
    const bend = lerp(sd < 0 ? 0.55 : -0.55, 1, walk);
    return <g>
      {(sd < 0 ? pose?.kl : pose?.kr) ? <path d={`M ${lerp(sd * 55, sd * 16, walk)} ${640 + by + drop} L ${(sd < 0 ? pose!.kl! : pose!.kr!).join(" ")} L ${ank.join(" ")}`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <Stick a={[lerp(sd * 55, sd * 16, walk), 640 + by + drop]} b={ank} L={332} bend={bend} />}
      <ellipse opacity={boots ? 0 : 1} transform={`translate(${ank[0] + lerp(sd * 16, -20, walk)} ${ank[1] + 2}) rotate(${q[2]})`} rx={42} ry={22} fill={INK} />
      {boots && <g transform={`translate(${ank[0]} ${ank[1]}) rotate(${q[2]})`} strokeLinejoin="round"><path d={`M -34 -112 L 34 -112 L 36 -10 Q 38 24 10 24 L ${walk > 0.5 || sd < 0 ? -66 : -34} 24 Q ${walk > 0.5 || sd < 0 ? -80 : -40} 2 ${walk > 0.5 || sd < 0 ? -52 : -34} -12 L -34 -30 Z`} transform={walk <= 0.5 && sd > 0 ? "scale(-1 1) translate(0 0)" : undefined} fill={boots[0]} stroke={INK} strokeWidth={9} /><path d={plain ? "M -42 -124 Q 0 -134 42 -124 L 42 -98 Q 0 -90 -42 -98 Z" : "M -44 -128 L -30 -92 L -18 -104 L -6 -86 L 6 -102 L 18 -88 L 30 -102 L 44 -90 L 42 -130 Q 0 -142 -44 -128 Z"} fill={boots[1]} stroke={INK} strokeWidth={8} /><path d="M -30 -66 L 32 -54 M -30 -40 L 32 -28" stroke="#d9c79f" strokeWidth={7} /></g>}
    </g>;
  };
  // в походке герой вполоборота влево: плечи сближаются, дальняя рука (экранная левая) уходит за тело
  const arm = (sd: number, h: P) => <g>
    {(sd > 0 ? holdR : holdL) && <g transform={`translate(${h[0]} ${h[1]})`}>{sd > 0 ? holdR : holdL}</g>}
    <Stick a={[lerp(sd * 95, sd * 34, walk) * bw, 332 + by]} b={h} L={292} bend={lerp(-sd * 0.62 * Math.max(-1, Math.min(1, (h[1] - 332) / 120)), -0.55, walk)} />
    {sleeve && <Sleeve a={[lerp(sd * 95, sd * 34, walk) * bw, 332 + by]} b={h} L={292} bend={lerp(-sd * 0.62 * Math.max(-1, Math.min(1, (h[1] - 332) / 120)), -0.55, walk)} c={sleeve} plain={plain} band={sd > 0 ? band : 0} />}
    <ellipse cx={h[0]} cy={h[1]} rx={30} ry={26} fill={INK} transform={`rotate(${Math.atan2(h[1] - 332, h[0] - sd * 95) * 57.3 * 0.5} ${h[0]} ${h[1]})`} />
  </g>;
  const farL = !!feet && !handL; // герой пришёл сбоку: дальняя рука за телом, поднятые руки — перед головой
  const BODY = "M -100 200 C -104 330 -132 450 -134 585 C -135 655 -92 686 0 686 C 92 686 135 655 134 585 C 132 450 104 330 100 200 Z";
  const headT = `translate(0 ${by * 1.15}) rotate(${tilt + nod} 0 260)`;
  return <g transform={`translate(${x} ${y}) scale(${s}) translate(0 ${-FLOOR})`}>
    <defs>
      <radialGradient id={id + "hd"} cx={0.38} cy={0.35} r={0.75}><stop offset="0" stopColor="#f4f4f2" /><stop offset="0.6" stopColor="#e3e3e1" /><stop offset="1" stopColor="#a9a9ad" /></radialGradient>
      <linearGradient id={id + "bd"}><stop offset="0" stopColor="#eeeeec" /><stop offset="0.55" stopColor="#dededc" /><stop offset="1" stopColor="#a6a6aa" /></linearGradient>
      <linearGradient id={id + "cap"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dc7a3e" /><stop offset="0.5" stopColor="#c4622b" /><stop offset="1" stopColor="#8a3c16" /></linearGradient>
      <linearGradient id={id + "hair"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={lk.fill[0]} /><stop offset="0.6" stopColor={lk.fill[1]} /><stop offset="1" stopColor={lk.fill[2]} /></linearGradient>
      <filter id={id + "bl"} x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation={14} /></filter>
      <clipPath id={id + "hc"}><circle r={300} /></clipPath>
      <clipPath id={id + "bc"}><path d={BODY} /></clipPath>
    </defs>
    {shadow && <ellipse cx={0} cy={FLOOR + 2} rx={215} ry={28} fill="#1a1a1e" opacity={0.32} filter={`url(#${id}bl)`} />}
    <g transform={tt}>{old && <g transform={headT + (hairRot ? ` rotate(${hairRot})` : "")}><HairBack look={look} id={id} raise={raise} /></g>}
    {!headOnly && farL && arm(-1, hl)}</g>
    {!headOnly && <>{leg(-1, F.l)}{leg(1, F.r)}</>}
    <g transform={tt}>
    {!headOnly && <g transform={`translate(0 ${by}) scale(${bw} 1)`}>
      <path d={BODY} fill={`url(#${id}bd)`} stroke={INK} strokeWidth={LW} />
      {old && wear}{old && !wear && <Fur id={id} pal={lk.fur} patch={lk.patch} sway={swing * walk * 16 + (still ? 0 : wander(f, 3, 34) * 2.4) + wind} />}
      {old && <Mantle look={look} />}{necklace && <Ornament />}
      <g clipPath={`url(#${id}bc)`}><ellipse cx={8} cy={250} rx={170} ry={92} fill="#55555c" opacity={0.3} filter={`url(#${id}bl)`} /></g>
    </g>}
    {over}
    {!headOnly && (!handR || backR) && arm(1, hr)}{!headOnly && !farL && !handL && arm(-1, hl)}
    <g transform={headT}>
      <circle r={300} fill={`url(#${id}hd)`} stroke={INK} strokeWidth={LW} />
      <g clipPath={`url(#${id}hc)`}><ellipse cx={0} cy={-190} rx={320} ry={128} fill="#4a4a52" opacity={0.3} filter={`url(#${id}bl)`} transform="rotate(-10)" /></g>
      {old && !rear && <Beard look={look} id={id} tn={tn} />}
      {!rear && <g transform={`translate(${tn * 62} ${30 - back * 60})`}>
        <Eye s={-1} fc={face} bl={still ? 0 : blink(f)} turn={tn} id={id + "e1"} fresh={old} brow={lk.brow} bwd={lk.browW} />
        <Eye s={1} fc={face} bl={still ? 0 : blink(f)} turn={tn} id={id + "e2"} fresh={old} brow={lk.brow} bwd={lk.browW} />
        {old && <FaceMarks look={look} />}
        <path d={`M ${tn * 14 + 2} 44 Q ${tn * 14 - 20} 78 ${tn * 14 + 8} 80`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.55} />
        <g transform={`translate(${tn * 8} 128)`}><Mouth fc={face} talk={talk} id={id + "m"} /></g>{mask}
      </g>}
      {outfit === "kepka" ? <Cap id={id} back={back} /> : <><HairFront look={look} id={id} raise={raise} />{rear && <HairRear look={look} id={id} />}</>}{hat}
    </g>
    {!headOnly && handR && !backR && arm(1, hr)}{!headOnly && handL && arm(-1, hl)}</g>
  </g>;
};

// ── ходьба: каждая ступня стоит на своей точке земли и только потом шагает (без скольжения)
export const walkState = (f: number, o: { t0: number; T: number; n: number; from: number; to: number }) => {
  const { t0, T, n, from, to } = o, end = t0 + n * T;
  const xAt = (t: number) => { // разгон и торможение по одному шагу
    const u = Math.min(n, Math.max(0, (t - t0) / T)), v = 1 / (n - 1);
    const d = u < 1 ? u * u / 2 : u > n - 1 ? (n - 1) - (n - u) * (n - u) / 2 : u - 0.5;
    return from + (to - from) * d * v;
  };
  const bx = xAt(f);
  const foot = (sd: number): [number, number, number] => {
    let pos = from + sd * 76, lift = 0, rot = 0;
    for (let k = sd < 0 ? 0 : 1; k < n; k += 2) {
      const a = t0 + k * T, b = a + T; if (f <= a) break;
      const last = k >= n - 2, tgt = last ? to + sd * 76 : xAt(b + T / 2) + sd * 14;
      const q = Math.min(1, (f - a) / T);
      if (q < 1) { lift = Math.sin(q * Math.PI) * 58; rot = Math.sin(q * Math.PI * 2) * -16; }
      pos = lerp(pos, tgt, ss(q));
    }
    return [pos - bx, lift, rot];
  };
  const w = ss((f - t0) / T) * ss((end - f) / T), ph = (f - t0) / T;
  return { x: bx, walk: w, feet: { l: foot(-1), r: foot(1) }, swing: Math.cos(ph * Math.PI) * w, bob: (Math.abs(Math.cos(ph * Math.PI)) * 16 - 4) * w };
};
