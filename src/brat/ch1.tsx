// «Погибший брат зовёт тебя из леса», глава 1. Камера статичная, приближение только в тревожные моменты.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Guy, GuyProps, EMO, Face, emoAt, walkState } from "../kepka/guy";
import { Ember, Staff } from "../kepka/props";
import { valAt } from "../anc/anim";
import { VOICE } from "./voice";
import { GAPS, SOUND } from "./config";
export const FPS = 30;
type W = { t: number; e: number; w: string };
const WORDS = VOICE.words as W[];
const norm = (w: string) => w.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}]/gu, "");
const idx = (w: string, n = 1) => { let c = 0; for (let i = 0; i < WORDS.length; i++) if (norm(WORDS[i].w) === w && ++c === n) return i; throw new Error("нет слова " + w + " " + n); };
// паузы, вставленные в озвучку после слова: здесь звучит зов
const CUTS = GAPS.map((g) => ({ i: idx(g.after, g.n), sec: g.sec })).sort((a, b) => a.i - b.i);
const shift = (i: number) => CUTS.reduce((a, c) => a + (i > c.i ? c.sec : 0), 0);
const at = (w: string, n = 1) => { const i = idx(w, n); return Math.round((WORDS[i].t + shift(i)) * FPS); };
const endOf = (w: string, n = 1) => { const i = idx(w, n); return Math.round((WORDS[i].e + shift(i)) * FPS); };
export const TOTAL = Math.round((VOICE.dur + shift(WORDS.length)) * FPS) + 75;
const talkAt = (f: number, a: number, b: number) => { // рот открывается на словах говорящего
  if (f < a || f > b) return 0; let v = 0;
  WORDS.forEach((w, i) => { const s = (w.t + shift(i)) * FPS, e = (w.e + shift(i)) * FPS; if (f >= s && f <= e) v = Math.abs(Math.sin((f - s) / (e - s) * Math.PI * Math.max(1, Math.round(w.w.length / 2.6)))) * 0.75; }); return v;
};
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const fade = (f: number, a: number, b: number) => ss((f - a) / (b - a));
// живой огонь: сумма медленных и быстрых колебаний
const flick = (f: number, k = 0) => 0.5 + 0.22 * Math.sin(f * 0.31 + k) + 0.16 * Math.sin(f * 0.73 + k * 2.1) + 0.12 * Math.sin(f * 1.37 + k * 0.7);

const LIFT: Record<string, number> = { edge: 1.42, forest: 1.22, river: 1.12, camp: 1.08 }; // чтобы ночь читалась на телефоне
const Bg: React.FC<{ n: string; blur?: number; z?: number; ox?: number; oy?: number; flip?: boolean; dim?: number; children?: React.ReactNode }> = ({ n, blur = 0, z = 1, ox = 50, oy = 50, flip, dim, children }) => {
  const st: React.CSSProperties = { position: "absolute", width: 1920, height: 1080, transform: flip ? "scaleX(-1)" : undefined, filter: LIFT[n] ? `brightness(${LIFT[n]})` : undefined };
  return <AbsoluteFill style={{ filter: blur ? `blur(${blur}px)` : undefined, transform: `scale(${z})`, transformOrigin: `${ox}% ${oy}%` }}><Img src={staticFile(`anc/brat/bg/${n}.jpg`)} style={st} />{dim !== undefined && <Img src={staticFile(`anc/brat/bg/${n}_dim.jpg`)} style={{ ...st, opacity: dim }} />}{children}</AbsoluteFill>;
};
const Fg: React.FC<{ n: string; o?: number }> = ({ n, o = 1 }) => <Img src={staticFile(`anc/brat/bg/${n}_fg.png`)} style={{ position: "absolute", width: 1920, height: 1080, opacity: o, filter: LIFT[n] ? `brightness(${LIFT[n]})` : undefined }} />;
const Svg: React.FC<{ children: React.ReactNode; blend?: boolean; z?: string }> = ({ children, blend, z }) => <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", mixBlendMode: blend ? "screen" : undefined, transform: z }}>{children}</svg>;
// пламя (x,y — основание), h — высота в пикселях
export const Flame: React.FC<{ x: number; y: number; h: number; f: number; k?: number; rot?: number; o?: number }> = ({ x, y, h, f, k = 0, rot = 0, o = 1 }) =>
  <Img src={staticFile(`anc/brat/flame/${String(Math.floor(f * 0.8 + k) % 72).padStart(3, "0")}.jpg`)} style={{ position: "absolute", left: x - h * 0.328, top: y - h, width: h * 0.656, height: h, opacity: o, mixBlendMode: "screen", transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%" }} />;
const Glow: React.FC<{ x: number; y: number; r: number; f: number; k?: number; o?: number }> = ({ x, y, r, f, k = 0, o = 1 }) =>
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, mixBlendMode: "screen", opacity: o * (0.72 + 0.28 * flick(f, k)), background: "radial-gradient(circle, rgba(255,146,54,.50) 0%, rgba(230,100,28,.22) 28%, rgba(150,50,10,.07) 58%, rgba(0,0,0,0) 72%)" }} />;
const Sparks: React.FC<{ x: number; y: number; f: number; n?: number; h?: number; w?: number }> = ({ x, y, f, n = 9, h = 330, w = 60 }) => <Svg blend>{Array.from({ length: n }, (_, i) => {
  const T = 62 + (i * 17) % 40, u = ((f + i * 23) % T) / T, c = Math.floor((f + i * 23) / T), r = Math.abs(Math.sin((c * 7 + i) * 12.9)) * 2 - 1;
  return <circle key={i} cx={x + r * w * (0.4 + u) + Math.sin(u * 7 + i) * 9} cy={y - u * h} r={2.6 * (1 - u * 0.6)} fill="#ffb45e" opacity={Math.sin(u * Math.PI) * 0.9} />; })}</Svg>;

// свет ночи: холодная луна + тёплый огонь с одной стороны
type LitP = { id: string; x: number; y: number; s: number; side?: 1 | -1; k?: number; cool?: number; flip?: boolean; sh?: number; children: (id: string) => React.ReactNode };
const Lit: React.FC<LitP> = ({ id, x, y, s, side = 1, k = 1, cool = 1.18, flip, sh = 1, children }) => {
  const q = flip ? -side : side, m = (id2: string) => <g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>{children(id2)}</g>;
  return <g>
    <defs>
      <filter id={id + "c"} filterUnits="userSpaceOnUse" x={-200} y={-300} width={2320} height={1700} colorInterpolationFilters="sRGB"><feColorMatrix values={`${.36 * cool} .05 .02 0 0  .04 ${.43 * cool} .03 0 .003  .05 .07 ${.45 * cool} 0 .012  0 0 0 1 0`} /></filter>
      <filter id={id + "w"} filterUnits="userSpaceOnUse" x={-200} y={-300} width={2320} height={1700} colorInterpolationFilters="sRGB"><feColorMatrix values=".98 .08 0 0 .01  .05 .66 0 0 0  .02 .05 .34 0 0  0 0 0 1 0" /></filter>
      <filter id={id + "s"} colorInterpolationFilters="sRGB" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation={`${30 * s} ${14 * s}`} /></filter>
      <linearGradient id={id + "g"} gradientUnits="userSpaceOnUse" x1={x - q * 330 * s} y1={y - 560 * s} x2={x + q * 330 * s} y2={y - 330 * s}><stop offset="0.14" stopColor="#000" /><stop offset="0.6" stopColor="#a8a8a8" /><stop offset="1" stopColor="#fff" /></linearGradient>
      <mask id={id + "m"} maskUnits="userSpaceOnUse" x={-200} y={-300} width={2320} height={1700}><rect x={-200} y={-300} width={2320} height={1700} fill={`url(#${id}g)`} opacity={cl(k)} /></mask>
    </defs>
    {sh > 0 && <><ellipse cx={x - q * 170 * s} cy={y + 6 * s} rx={300 * s} ry={28 * s} fill="#020305" opacity={0.55 * sh} filter={`url(#${id}s)`} />
      <ellipse cx={x} cy={y} rx={150 * s} ry={20 * s} fill="#020305" opacity={0.6 * sh} filter={`url(#${id}s)`} /></>}
    <g filter={`url(#${id}c)`}>{m(id + "1")}</g>
    {k > 0.01 && <g mask={`url(#${id}m)`}><g filter={`url(#${id}w)`}>{m(id + "2")}</g></g>}
  </g>;
};
type NP = Omit<GuyProps, "f" | "id"> & { id: string; f: number; side?: 1 | -1; k?: number; cool?: number; flip?: boolean; sh?: number };
const Man: React.FC<NP> = ({ id, side, k, cool, flip, sh, x, y, s = 0.6, ...g }) => <Lit {...{ id, x, y, s, side, k, cool, flip, sh }}>{(q) => <Guy outfit="ancient" shadow={false} {...g} id={q} x={x} y={y} s={s} />}</Lit>;
// день: тёплое солнце слева
const Day: React.FC<Omit<NP, "side" | "k" | "cool">> = ({ id, flip, sh = 1, x, y, s = 0.6, ...g }) => <g>
  <defs><filter id={id + "d"} filterUnits="userSpaceOnUse" x={-300} y={-300} width={2520} height={1700} colorInterpolationFilters="sRGB"><feColorMatrix values=".96 .03 0 0 0  .02 .89 0 0 0  .01 .03 .74 0 0  0 0 0 1 0" /></filter>
    <filter id={id + "s"} colorInterpolationFilters="sRGB" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation={`${24 * s} ${10 * s}`} /></filter></defs>
  <ellipse cx={x + 200 * s} cy={y + 10 * s} rx={330 * s} ry={26 * s} fill="#2a2412" opacity={0.6 * sh} filter={`url(#${id}s)`} /><ellipse cx={x} cy={y} rx={140 * s} ry={18 * s} fill="#1d190c" opacity={0.7 * sh} filter={`url(#${id}s)`} />
  <g filter={`url(#${id}d)`}><g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}><Guy outfit="ancient" shadow={false} {...g} id={id + "1"} x={x} y={y} s={s} /></g></g></g>;
const TorchStick: React.FC<{ rot?: number }> = ({ rot = 0 }) => <g transform={`rotate(${rot})`} strokeLinecap="round"><path d="M 6 120 Q -6 -60 0 -210" stroke="#161616" strokeWidth={36} fill="none" /><path d="M 6 120 Q -6 -60 0 -210" stroke="#6b4a2e" strokeWidth={20} fill="none" /><path d="M -24 -176 q 24 14 48 0 l 8 -92 q -32 -20 -64 0 Z" fill="#3a271a" stroke="#161616" strokeWidth={10} strokeLinejoin="round" /><path d="M -25 -206 q 26 14 52 2 M -28 -238 q 28 14 58 2" stroke="#7d5a3a" strokeWidth={8} fill="none" /></g>;
// огонь на конце факела, который держит герой (h — рука в единицах героя)
const TorchFire: React.FC<{ x: number; y: number; s: number; h: [number, number]; rot?: number; f: number; flip?: boolean; size?: number; len?: number; k?: number; o?: number; glow?: number; ember?: boolean }> = ({ x, y, s, h, rot = 0, f, flip, size = 400, len = 235, k = 0, o = 1, glow = 1, ember }) => {
  const a = rot * Math.PI / 180, q = flip ? -1 : 1, tx = x + q * s * (h[0] + Math.sin(a) * len), ty = y + s * (h[1] - 968 - Math.cos(a) * len);
  return <div style={{ opacity: o }}><Glow x={tx} y={ty} r={1150 * s * glow} f={f} k={k} o={0.9} />{!ember && <Flame x={tx} y={ty + 40 * s} h={size * s} f={f} k={k * 11} />}{ember && <Sparks x={tx} y={ty} f={f + 40} n={5} h={260 * s} w={34 * s} />}</div>;
};
// река в перспективе кадра
const riv = (d: number) => 0.3 + Math.sin(d * 0.11 + 0.4) * 2 * Math.min(1, d / 14);
const proj = (d: number, X = riv(d), z = -0.12) => ({ x: 960 + X / d * 1653, y: 540 + 1653 * Math.tan(Math.atan((1.75 - z) / d) - 4 * Math.PI / 180), k: 1653 / d });
const Water: React.FC<{ f: number }> = ({ f }) => <Img src={staticFile(`anc/brat/water/${String(f % 60).padStart(3, "0")}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, maskImage: `url(${staticFile("anc/brat/water/mask.png")})`, maskSize: "1920px 1080px", WebkitMaskImage: `url(${staticFile("anc/brat/water/mask.png")})` }} />;
const Foam: React.FC<{ x: number; y: number; r: number; f: number; o?: number; id?: string }> = ({ x, y, r, f, o = 1, id = "fm" }) => <g opacity={o}><filter id={id} x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation={`${r * 0.03} ${r * 0.012}`} /></filter><g filter={`url(#${id})`} stroke="#c4d8ea" fill="none" strokeLinecap="round">{Array.from({ length: 22 }, (_, i) => { const T = 22 + (i * 7) % 13, u = ((f + i * 9) % T) / T, a = i * 2.4, q = 0.45 + ((i * 37) % 60) / 100, cx = x + Math.cos(a) * r * q * (0.8 + u * 0.5), cy = y + Math.abs(Math.sin(a)) * r * 0.15 * (0.4 + u) - r * 0.02, w = r * (0.07 + ((i * 13) % 10) / 90); return <path key={i} d={`M ${cx - w} ${cy} q ${w} ${r * 0.022 * (i % 2 ? 1 : -1)} ${w * 2} ${r * 0.008}`} strokeWidth={r * 0.028 * (1 - u * 0.5)} opacity={Math.sin(u * Math.PI) * 0.85} />; })}</g></g>;

type S = React.FC<{ f: number; g: number; len: number }>; // f — кадр ролика, g — кадр плана
const River: S = ({ g, len }) => { // брата уносит вода
  const d = 6.2 + g * 0.042 + g * g * 0.00036, p = proj(d, riv(d) + Math.sin(g * 0.05) * 0.25), s = 2.55 / d, bobY = Math.sin(g * 0.17) * 26, sink = 330 + bobY + fade(g, len - 45, len) * 130, up = Math.sin(g * 0.23);
  return <AbsoluteFill><Bg n="river" /><Water f={g} /><Svg>
    <defs><linearGradient id="wlg" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={p.y - 70 * s} y2={p.y + 12 * s}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient><mask id="wl" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}><rect width={1920} height={p.y + 12 * s} fill="url(#wlg)" /></mask></defs>
    <g mask="url(#wl)"><Man id="rb" look="brother" x={p.x} y={p.y + (968 - 640) * s + sink * s * 0.5} s={s} f={g} sh={0} k={0} cool={1.25} necklace face={{ ...EMO.scared, ...(g % 36 < 20 ? { kb: 66, w: 46 } : {}) }} tilt={Math.sin(g * 0.12) * 9} />
      {[1, -1].map((q) => { const hx = p.x + q * s * (430 + up * 24), hy = p.y - s * (430 + q * up * 150), bx = p.x + q * s * 330; return <g key={q}>{["#3d5674", "#0c0d11"].map((c, i) => <g key={i} transform={i ? undefined : `translate(${-7 * s} ${-9 * s})`}><path d={`M ${bx} ${p.y + 30} Q ${bx + q * 95 * s} ${(hy + p.y) / 2} ${hx} ${hy}`} stroke={c} strokeWidth={36 * s} fill="none" strokeLinecap="round" /><ellipse cx={hx} cy={hy} rx={32 * s} ry={30 * s} fill={c} /></g>)}</g>; })}</g>
    <Foam x={p.x} y={p.y} r={400 * s} f={g} o={0.75} />
  </Svg></AbsoluteFill>;
};
const CampFire: React.FC<{ f: number }> = ({ f }) => <><Glow x={1560} y={800} r={620} f={f} o={0.55} /><Flame x={1560} y={862} h={262} f={f} /><Flame x={1546} y={862} h={190} f={f} k={31} /><Sparks x={1560} y={760} f={f} /></>;
const Camp: S = ({ g, f }) => <AbsoluteFill><Bg n="camp" dim={1 - flick(f)} />
  <Svg>
    <Man id="cw" look="woman" x={1345} y={872} s={0.27} f={g + 40} face={{ ...EMO.sad, up: -0.8 }} k={0.8 + flick(f) * 0.2} turn={0.5} tilt={3} />
    <Man id="ct" look="teen" x={1672} y={858} s={0.215} f={g + 63} side={-1} face={{ ...EMO.sad, up: -0.7 }} k={0.8 + flick(f) * 0.2} turn={-0.5} tilt={-3} />
    <Man id="ch" look="hunter" x={1800} y={905} s={0.3} f={g + 90} side={-1} face={{ ...EMO.sad, up: -0.6 }} k={0.8 + flick(f) * 0.2} turn={-0.6} tilt={-4} />
    <Man id="ce" look="elder" x={1090} y={918} s={0.32} f={g + 10} face={{ ...EMO.sad, lid: 0.25 }} k={0.75 + flick(f) * 0.2} turn={0.4} handR={[215, 560]} holdR={<Staff />} tilt={valAt(g, [[0, 0], [14, 5], [34, 0]], 9)} />
    <Man id="cc" look="hero" x={520} y={968} s={0.4} f={g} face={emoAt(g, [[0, "sad"]])} k={0.4 + flick(f) * 0.15} turn={-0.8} tilt={-3} /></Svg>
  <CampFire f={f} /></AbsoluteFill>;
const HeroClose: S = ({ f, g, len }) => { // слышит зов: резко поворачивает голову, медленное приближение
  const c = CALL1 - T.hear, z = 1 + g / len * 0.09, tn = valAt(g, [[0, 0.7], [c + 4, -1]], 6);
  return <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 46%" }}><Bg n="forest" blur={7} z={1.25} /><Svg>
    <Man id="hc" x={980} y={1590} s={1.36} f={g} side={1} k={0.62 + flick(f) * 0.25} sh={0} cool={1.1} turn={tn} tilt={valAt(g, [[0, 5], [c + 4, -7]], 7)} face={emoAt(g, [[0, "sad"], [c + 2, "scared"], [c + 40, "alert"]], 7)} /></Svg></AbsoluteFill>;
};
const Shape: React.FC<{ x: number; s: number; f: number; o: number }> = ({ x, s, f, o }) => { const w = walkState(f, { t0: -14, T: 13, n: 8, from: x / s, to: (x - 330) / s }); return <g opacity={o} filter="url(#shf)"><filter id="shf" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}><feColorMatrix values=".02 0 0 0 .012 0 .02 0 0 .018 0 0 .02 0 .03 0 0 0 1 0" /><feGaussianBlur stdDeviation={1.6} /></filter><Guy outfit="ancient" look="brother" id="shp" shadow={false} x={w.x * s} y={714} s={s} f={f} walk={w.walk} feet={w.feet} swing={w.swing} bob={w.bob} /></g>; };
const Forest: S = ({ g }) => <AbsoluteFill><Bg n="forest" /><Svg><Shape x={1290} s={0.19} f={g} o={0.92} /></Svg><Fg n="forest" /><Mist f={g} /></AbsoluteFill>;
const Mist: React.FC<{ f: number; o?: number }> = ({ f, o = 1 }) => <Svg>{[0, 1, 2].map((i) => <g key={i} opacity={0.17 * o}><defs><radialGradient id={"ms" + i}><stop offset="0" stopColor="#93aecb" /><stop offset="1" stopColor="#93aecb" stopOpacity={0} /></radialGradient></defs><ellipse cx={400 + i * 620 + f * (0.7 + i * 0.25)} cy={610 + i * 34} rx={760} ry={92} fill={`url(#ms${i})`} /></g>)}</Svg>;
const Listen: S = ({ f, g }) => <AbsoluteFill><Bg n="edge" dim={undefined} /><Svg>
  <Man id="ls" x={1180} y={1010} s={0.72} f={g} side={1} k={0.6 + flick(f) * 0.25} turn={-0.9} tilt={valAt(g, [[0, 0], [10, -9]], 10)} face={EMO.alert} handL={[lerpA(-168, -300, ss((g - 6) / 12)), lerpA(588, 70, ss((g - 6) / 12))]} /></Svg><Mist f={g} o={0.7} /></AbsoluteFill>;
const lerpA = (a: number, b: number, t: number) => a + (b - a) * t;
const callMouth = (q: number) => (q >= 0 && q < 11) || (q >= 19 && q < 30) || (q >= 40 && q < 84); // два коротких, один длинный
const Chase: S = ({ g }) => { // братья носятся по поляне
  const s1 = 0.5, s2 = 0.57, a = walkState(g, { t0: -20, T: 9, n: 18, from: 1690 / s1, to: -700 / s1 }), b = walkState(g, { t0: -14, T: 9, n: 18, from: 2230 / s2, to: -330 / s2 }), hop = (q: number) => Math.abs(Math.sin(q / 9 * Math.PI)) * 16;
  return <AbsoluteFill><Bg n="day" flip z={1.12} ox={70} oy={80} /><Svg>
    <Day id="ca" look="kidHero" x={a.x * s1} y={985 - hop(g)} s={s1} f={g + 20} walk={a.walk} feet={a.feet} swing={a.swing} bob={a.bob} turn={0.5} tilt={-5} face={EMO.happy} />
    <Day id="cb" look="kidBro" x={b.x * s2} y={1005 - hop(g + 5)} s={s2} f={g} walk={b.walk} feet={b.feet} swing={b.swing} bob={b.bob} tilt={-7} face={EMO.happy} handL={[-250, 250 + Math.sin(g * 0.4) * 24]} /></Svg></AbsoluteFill>;
};
const Leaves: React.FC<{ g: number; a: number; b: number }> = ({ g, a, b }) => <Svg>{Array.from({ length: 70 }, (_, i) => { // порыв ветра несёт листья
  const r = (k: number) => { const v = Math.sin((i + 1) * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); }, t0 = a + r(1) * (b - a), T = 26 + r(2) * 20, u = (g - t0) / T; if (u < 0 || u > 1) return null;
  const x = -80 + u * 2100, y = 180 + r(3) * 720 + Math.sin(u * 7 + i) * 46 + u * 60, z = 0.6 + r(4) * 1.5; return <path key={i} d="M -11 0 Q 0 -8 12 0 Q 0 7 -11 0 Z" fill={r(5) > 0.5 ? "#7d8f86" : "#a08a62"} transform={`translate(${x} ${y}) rotate(${g * (9 + r(6) * 12) + i * 40}) scale(${z} ${z * (0.35 + 0.65 * Math.abs(Math.sin(g * 0.3 + i)))})`} />; })}</Svg>;
const Kids: S = ({ g }) => { // братья придумывают сигнал
  const q = g - (CALL2 - T.sign), on = callMouth(q) ? 1 : 0, cup = valAt(g, [[0, 0], [CALL2 - T.sign - 26, 1], [CALL2 - T.sign + 92, 0]], 10);
  const fc = (a: Face): Face => on ? { ...EMO.shout, browY: 10, browA: 0 } : a;
  return <AbsoluteFill><Bg n="day" /><Svg>
    <Day id="kh" look="kidHero" x={1230} y={985} s={0.5} f={g + 20} turn={-0.9} face={emoAt(g, [[0, "happy"], [CALL2 - T.sign - 8, "calm"], [CALL2 - T.sign + 86, "happy"]])} tilt={valAt(g, [[0, -3], [30, 4], [60, -2], [CALL2 - T.sign + 88, 6]], 10)} />
    <Day id="kb" look="kidBro" x={720} y={990} s={0.57} f={g} flip turn={-0.7} face={fc(cup > 0.4 ? EMO.calm : EMO.happy)} tilt={cup * (on ? -8 : -2)} handL={cup > 0.01 ? [lerpA(-168, -176, cup), lerpA(588, 158, cup)] : undefined} handR={cup > 0.01 ? [lerpA(168, 60, cup), lerpA(588, 196, cup)] : undefined} /></Svg></AbsoluteFill>;
};
const Lost: S = ({ g, len }) => { // потерялся — и брат выбегает на зов
  const s = 0.6, w = walkState(g, { t0: 26, T: 10, n: 8, from: 2230 / s, to: 1240 / s }), seen = 44;
  return <AbsoluteFill><Bg n="day" flip z={1.3} ox={20} oy={78} /><Svg>
    <Day id="lh" look="kidHero" x={640} y={1010} s={0.54} f={g} flip={g >= seen} turn={g < seen ? valAt(g, [[0, -0.9], [16, 0.9]], 9) : -0.8} face={emoAt(g, [[0, "sad"], [seen - 4, "alert"], [seen + 14, "happy"]])} tilt={g < seen ? 3 : -3} handR={g > seen + 34 ? [lerpA(168, 270, ss((g - seen - 34) / 9)), lerpA(588, 90 + Math.sin(g * 0.45) * 26, ss((g - seen - 34) / 9))] : undefined} />
    <Day id="lb" look="kidBro" x={w.x * s} y={1015} s={s} f={g} walk={w.walk} feet={w.feet} swing={w.swing} bob={w.bob} face={EMO.happy} turn={-0.6} /></Svg></AbsoluteFill>;
};
const Grab: S = ({ f, g }) => { // старейшина удерживает героя
  const t = T.grab, gr = ss((g - 4) / 9), far = at("вода") - t, sad = at("его", 2) - t;
  const hx = 660, ex = 1205, S1 = 0.73, S2 = 0.75, wx: [number, number] = [936, 632];
  const toL = (x: number, s: number, p: [number, number]): [number, number] => [(p[0] - x) / s, (p[1] - 1030) / s + 968];
  const jerk = valAt(g, [[0, 0], [13, 1], [26, 0]], 6) * 16, grip: [number, number] = [wx[0] + jerk, wx[1]], pt = ss((g - far) / 12);
  const eh = toL(ex, S2, grip), hh = toL(hx, S1, [grip[0] + 16, grip[1] + 14]);
  return <AbsoluteFill><Bg n="edge" z={1.12} oy={70} /><Svg>
    <Man id="gh" x={hx + jerk * 0.4} y={1030} s={S1} f={g} side={1} k={0.65 + flick(f) * 0.25} turn={valAt(g, [[0, -1], [14, 0.95], [far + 6, -0.9]], 7)} tilt={valAt(g, [[0, -4], [14, 4], [far + 6, -2]], 8)} face={emoAt(g, [[0, "alert"], [12, "scared"], [32, "alert"], [far + 4, "sad"]], 7)} handR={[lerpA(190, hh[0], gr), lerpA(560, hh[1], gr)]} />
    <Man id="ge" look="elder" x={ex} y={1030} s={S2} f={g + 9} side={1} k={0.75 + flick(f) * 0.25} turn={-0.8} tilt={valAt(g, [[0, -5], [14, 0], [sad, -3]], 9)} face={emoAt(g, [[0, "alert"], [sad, "sad"]])} talk={talkAt(f, at("его", 2), endOf("нет")) || talkAt(f, at("вода"), endOf("его", 3))}
      handL={[lerpA(-150, eh[0], gr), lerpA(590, eh[1], gr)]} handR={[215 + pt * 0, 560]} holdR={<Staff />} /></Svg></AbsoluteFill>;
};
const Carried: S = ({ g }) => { // по реке уплывает копьё брата
  const d = 6 + g * 0.045, X = riv(d) - 0.5 + Math.sin(g * 0.04) * 0.15, a = proj(d - 0.1, X - 0.62), b = proj(d + 0.35, X + 0.62), y = Math.sin(g * 0.15) * 4;
  return <AbsoluteFill style={{ transform: "scaleX(-1) scale(1.35)", transformOrigin: "50% 88%" }}><Bg n="river" /><Water f={g + 20} /><Svg><g transform={`translate(0 ${y})`} strokeLinecap="round">
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#0b0c0f" strokeWidth={a.k * 0.055} /><line x1={a.x} y1={a.y - 2} x2={b.x} y2={b.y - 2} stroke="#4d4335" strokeWidth={a.k * 0.03} />
    <path d={`M ${b.x} ${b.y - b.k * 0.05} L ${b.x + b.k * 0.2} ${b.y - b.k * 0.05} L ${b.x} ${b.y + b.k * 0.05} Z`} fill="#8e9aa6" stroke="#0b0c0f" strokeWidth={b.k * 0.018} strokeLinejoin="round" /></g>
    <Foam x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 5} r={a.k * 0.55} f={g} o={0.7} /></Svg></AbsoluteFill>;
};
const Eyes: S = ({ g }) => { // чужой зверь: глаза в темноте
  const t = at("чужой") - T.beast, o = ss((g - t) / 16), b = Math.max(0, 1 - Math.abs(g - t - 40) / 4), h = 6.5 * o * (1 - b);
  return <AbsoluteFill><Bg n="forest" z={1.7} ox={86} oy={66} /><Svg blend><g style={{ filter: "drop-shadow(0 0 9px rgba(220,190,60,.9))" }} opacity={o}><ellipse cx={1172} cy={640} rx={12} ry={h} fill="#e8d468" transform="rotate(10 1172 640)" /><ellipse cx={1232} cy={642} rx={12} ry={h} fill="#e8d468" transform="rotate(-10 1232 642)" /></g></Svg><Mist f={g + 90} o={1.3} /><Leaves g={g} a={-28} b={t - 26} /></AbsoluteFill>;
};
const Knows: S = ({ f, g }) => <AbsoluteFill><Bg n="camp" blur={8} z={1.5} ox={78} oy={60} dim={1 - flick(f)}><Flame x={1560} y={862} h={262} f={f} /><Flame x={1546} y={862} h={190} f={f} k={31} /></Bg><Svg>
  <Man id="kn" x={840} y={1500} s={1.22} f={g} sh={0} k={0.8 + flick(f) * 0.2} turn={valAt(g, [[0, 0.3], [12, -0.9]], 9)} tilt={-3} face={emoAt(g, [[0, "sad"], [16, "brave"]], 9)} /></Svg></AbsoluteFill>;
const Light: S = ({ f, g, len }) => { // глазами героя: двумя руками подносит факел к костру
  const a = ss(g / 11), up = ss((g - 27) / 15), hx = 800 - a * 0 + up * 190, hy = 1090 - a * 190 - up * 110, rot = 34 - up * 26, r = rot * Math.PI / 180, L = 460, tx = hx + Math.sin(r) * L, ty = hy - Math.cos(r) * L, on = ss((g - 12) / 12);
  const arm = (x0: number, x: number, y: number) => <g><path d={`M ${x0} 1160 Q ${(x0 + x) / 2 + (x0 < x ? -40 : 60)} ${y + 120} ${x} ${y}`} stroke="#0d0d0f" strokeWidth={54} fill="none" strokeLinecap="round" /><ellipse cx={x} cy={y} rx={56} ry={46} fill="#0d0d0f" /><path d={`M ${x - 34} ${y - 22} q 20 -16 44 -10`} stroke="#c0602a" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} /></g>;
  return <AbsoluteFill><Bg n="fire" dim={1 - flick(f)} /><Glow x={1190} y={690} r={900} f={f} o={0.6} /><Flame x={1180} y={900} h={760} f={f} /><Flame x={1130} y={900} h={560} f={f} k={29} /><Sparks x={1180} y={620} f={f} h={560} w={150} n={14} />
    <Svg><g transform={`translate(${hx} ${hy}) rotate(${rot})`} strokeLinecap="round"><path d="M 6 190 Q -8 -120 0 -380" stroke="#100d0b" strokeWidth={50} fill="none" /><path d="M 6 190 Q -8 -120 0 -380" stroke="#7a4a28" strokeWidth={30} fill="none" /><path d="M -38 -330 q 38 22 76 0 l 12 -128 q -50 -30 -100 0 Z" fill="#2e1d12" stroke="#100d0b" strokeWidth={12} strokeLinejoin="round" /><path d="M -40 -372 q 42 22 82 2 M -44 -416 q 44 22 92 2" stroke="#8a5a34" strokeWidth={10} fill="none" /></g>{arm(420, hx + Math.sin(-r) * 110 + 10, hy + 100)}{arm(1160, hx + Math.sin(r) * 60, hy - 50)}</Svg>
    <Glow x={tx} y={ty} r={620} f={f} k={2} o={0.8 * on} /><Flame x={tx} y={ty + 50} h={470} f={f} k={17} rot={-rot * 0.2} o={on} /></AbsoluteFill>;
};
const Leave: S = ({ f, g }) => { // уходит, слышит шаги, его догоняет младший
  const s = 0.66, stop = at("шаги") - T.leave, n = Math.max(5, Math.round((stop + 8) / 14)), w = walkState(g, { t0: -14, T: 14, n, from: (640 + n * 168) / s, to: 640 / s }), hx = w.x * s;
  const s2 = 0.56, t2 = at("догоняет") - T.leave - 6, w2 = walkState(g, { t0: t2, T: 10, n: 8, from: 2150 / s2, to: 1230 / s2 }), tx = w2.x * s2, turned = g > stop + 12;
  const hand: [number, number] = [-250, 300], th: [number, number] = [-215, 330];
  return <AbsoluteFill><Bg n="edge" flip /><Svg>
    <Man id="lt" look="teen" x={tx} y={1000} s={s2} f={g} side={-1} k={0.7 + flick(f, 3) * 0.3} walk={w2.walk} feet={w2.feet} swing={w2.swing} bob={w2.bob} face={EMO.alert} turn={-0.6} handL={th} holdL={<Ember />} />
    <Man id="lv" x={hx} y={1015} s={s} f={g} side={turned ? 1 : -1} flip={turned} k={0.75 + flick(f) * 0.25} walk={w.walk} feet={w.feet} swing={w.swing} bob={w.bob} turn={turned ? -0.7 : -0.8} face={emoAt(g, [[0, "brave"], [stop + 4, "alert"]])} handL={hand} holdL={<TorchStick rot={-8} />} /></Svg>
    <TorchFire x={tx} y={1000} s={s2} h={th} rot={0} len={172} f={f} k={3} ember glow={0.5} /><TorchFire x={hx} y={1015} s={s} h={hand} rot={-8} f={f} flip={turned} /><Mist f={g} o={0.6} /></AbsoluteFill>;
};
const TeenClose: S = ({ f, g }) => { const h: [number, number] = [-262, 330];
  return <AbsoluteFill><Bg n="edge" flip blur={5} z={1.5} ox={30} oy={70} /><Svg><Man id="tc" look="teen" x={1060} y={1430} s={1.12} f={g} sh={0} side={-1} k={0.8 + flick(f, 3) * 0.2} turn={-0.7} tilt={valAt(g, [[0, -2], [10, 4], [40, -2]], 10)} face={{ ...EMO.brave, browA: -0.7 }} talk={talkAt(f, at("один", 2), endOf("пойдешь"))} handL={h} holdL={<Ember />} /></Svg><TorchFire x={1060} y={1430} s={1.12} h={h} rot={0} len={172} f={f} k={3} ember glow={0.43} /></AbsoluteFill>; };
const Silent: S = ({ f, g }) => { const h: [number, number] = [-262, 330], x = 900;
  return <AbsoluteFill><Bg n="forest" blur={5} z={1.3} /><Svg><Man id="sl" flip x={x} y={1500} s={1.2} f={g} sh={0} side={-1} k={0.8 + flick(f) * 0.2} turn={valAt(g, [[0, -0.7], [34, 0.8]], 10)} tilt={valAt(g, [[0, 0], [12, 7], [22, 0]], 6)} face={emoAt(g, [[0, "alert"], [12, "calm"], [32, "brave"]])} handL={h} holdL={<TorchStick rot={-8} />} /></Svg><TorchFire x={x} y={1500} s={1.2} h={h} rot={-8} f={f} flip size={330} glow={0.6} /></AbsoluteFill>; };
const Away: S = ({ f, g, len }) => { // два огонька уходят в темноту за деревьями, камера остаётся
  const go = (x0: number, x1: number, t0: number, s: number) => walkState(g, { t0, T: 15, n: Math.max(10, Math.round((len - t0 + 30) / 15)), from: x0 / s, to: x1 / s });
  const s1 = 0.19, s2 = 0.16, a = go(1520, 660, -20, s1), b = go(1690, 800, -14, s2), dk = fade(g, len - 62, len - 6), h: [number, number] = [-250, 300];
  return <AbsoluteFill><Bg n="forest" /><Svg>
    <Man id="ab" look="teen" x={b.x * s2} y={712} s={s2} f={g} side={-1} k={0.9} walk={b.walk} feet={b.feet} swing={b.swing} bob={b.bob} handL={h} holdL={<Ember />} face={EMO.alert} />
    <Man id="aa" x={a.x * s1} y={716} s={s1} f={g} side={-1} k={0.9} walk={a.walk} feet={a.feet} swing={a.swing} bob={a.bob} handL={h} holdL={<TorchStick rot={-8} />} face={EMO.brave} /></Svg>
    <TorchFire x={b.x * s2} y={712} s={s2} h={h} rot={0} len={172} f={f} k={3} ember glow={0.79} /><TorchFire x={a.x * s1} y={716} s={s1} h={h} rot={-8} f={f} glow={1.5} />
    <Fg n="forest" /><Mist f={g} /><AbsoluteFill style={{ background: "#000", opacity: dk }} /></AbsoluteFill>;
};
// склейки по словам
const T = { river: 0, camp: at("так") - 4, hear: at("но") - 5, forest: at("он") - 5, listen: at("это") - 6, kids: at("вы") - 5, sign: at("два") - 22, lost: at("так", 2) - 5, grab: at("старейшина") - 6, carried: at("вода") + 8, beast: at("это", 2) - 5, knows: at("но", 2) - 5, light: at("ты", 3) - 5, leave: at("темноту") - 4, teen: at("один", 2) - 5, silent: at("ты", 5) - 5, away: at("если") - 5 };
export const CALL1 = endOf("голос") + 9, CALL2 = endOf("длинный") + 6;
const PLAN: [number, S][] = [[T.river, River], [T.camp, Camp], [T.hear, HeroClose], [T.forest, Forest], [T.listen, Listen], [T.kids, Chase], [T.sign, Kids], [T.lost, Lost], [T.grab, Grab], [T.carried, Carried], [T.beast, Eyes], [T.knows, Knows], [T.light, Light], [T.leave, Leave], [T.teen, TeenClose], [T.silent, Silent], [T.away, Away]];
export const MARKS = { ...T, CALL1, CALL2, TOTAL, steps: at("шаги"), chase: at("догоняет"), beastEyes: at("чужой"),
  stepsHero: Array.from({ length: Math.ceil((at("шаги") - T.leave) / 14) }, (_, i) => T.leave + i * 14), stepsTeen: Array.from({ length: 8 }, (_, i) => at("догоняет") - 6 - 10 + i * 10), stepsAway: Array.from({ length: 11 }, (_, i) => T.away + 10 + i * 15) };
const Voice: React.FC = () => { // озвучка кусками, между ними паузы под зов
  const cuts = CUTS.map((c) => ({ src: WORDS[c.i].e + Math.min(0.12, ((WORDS[c.i + 1]?.t ?? 1e9) - WORDS[c.i].e) / 2), sec: c.sec })); let from = 0, add = 0; const parts = [...cuts, { src: VOICE.dur + 1, sec: 0 }];
  return <>{parts.map((p, i) => { const a = from, b = p.src, off = add; from = b; add += p.sec; return <Sequence key={i} from={Math.round((a + off) * FPS)} durationInFrames={Math.round((b - a) * FPS)}><Audio src={staticFile("anc/brat/voice.mp3")} startFrom={Math.round(a * FPS)} /></Sequence>; })}</>;
};
export const Ch1: React.FC = () => {
  const f = useCurrentFrame(); let i = 0; while (i + 1 < PLAN.length && f >= PLAN[i + 1][0]) i++;
  const [t0, C] = PLAN[i], len = (PLAN[i + 1]?.[0] ?? TOTAL) - t0;
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}><C f={f} g={f - t0} len={len} />
    {f < 24 && <AbsoluteFill style={{ background: "#000", opacity: 1 - fade(f, 4, 24) }} />}
    {SOUND.voice && <Voice />}{SOUND.mix && <Audio src={staticFile("anc/brat/mix.wav")} />}</AbsoluteFill>;
};
