// «Погибший брат зовёт тебя из леса», глава 2: лес, сломанная ветка, ожерелье, голос из расщелины.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { EMO, emoAt, walkState, wander } from "../kepka/guy";
import { Ember } from "../kepka/props";
import { valAt } from "../anc/anim";
import { VOICE } from "./voice2";
import { Bg, Day, Drift, EH, Fg, Flame, Glow, Man, Mist, Sparks, Svg, TH, TorchFire, TorchStick, cl, fade, flick, lerpA, ss } from "./ch1";
const FPS = 30, WORDS = VOICE.words as { t: number; e: number; w: string }[];
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}]/gu, "");
const idx = (w: string, n = 1) => { let c = 0; for (let i = 0; i < WORDS.length; i++) if (norm(WORDS[i].w) === w && ++c === n) return i; throw new Error("нет слова " + w + " " + n); };
const CUTS = [{ i: idx("ihn"), sec: 0.7 }, { i: idx("mir"), sec: 1.5 }]; // тишина перед голосом снизу и после него
const shift = (i: number) => CUTS.reduce((a, c) => a + (i > c.i ? c.sec : 0), 0);
const at = (w: string, n = 1) => { const i = idx(w, n); return Math.round((WORDS[i].t + shift(i)) * FPS); };
export const TOTAL2 = Math.round((VOICE.dur + shift(WORDS.length)) * FPS) + 50;
type S = React.FC<{ f: number; g: number; len: number }>;
export const rn = (i: number, k: number) => { const v = Math.sin((i + 1) * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); };
export const EMB = { rot: 0, len: 172, k: 3, ember: true } as const;
// рука от первого лица: из нижнего края к точке (x, y)
export const Arm: React.FC<{ x0: number; x: number; y: number; w?: number; bend?: number; y0?: number }> = ({ x0, x, y, w = 56, bend = 40, y0 = 1180 }) => <g><path d={`M ${x0} ${y0} Q ${(x0 + x) / 2 + bend} ${(y + y0) / 2 + 30} ${x} ${y}`} stroke="#0d0d0f" strokeWidth={w} fill="none" strokeLinecap="round" /><ellipse cx={x} cy={y} rx={w} ry={w * 0.84} fill="#0d0d0f" /><path d={`M ${x - w * 0.55} ${y - w * 0.42} q ${w * 0.4} ${-w * 0.3} ${w * 0.85} ${-w * 0.16}`} stroke="#c0602a" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.75} /></g>;
// костяное ожерелье: дуга шнура (q=1 — висит, меньше — лежит)
export const Bones: React.FC<{ x: number; y: number; s: number; q?: number; rot?: number; open?: number }> = ({ x, y, s, q = 1, rot = 0, open = 1 }) => {
  const p = (u: number): [number, number] => [Math.sin(u * 1.5) * 150 * open, 210 * q * Math.cos(u * 1.5) - 70 * q];
  const back = `M ${p(-1).join(" ")} Q ${-120 * open} ${-190 * q} 0 ${-200 * q} Q ${120 * open} ${-190 * q} ${p(1).join(" ")}`, front = Array.from({ length: 25 }, (_, i) => p(i / 12 - 1)).map((a, i) => (i ? "L" : "M") + a.join(" ")).join(" ");
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round"><path d={back} stroke="#17120e" strokeWidth={13} fill="none" /><path d={back} stroke="#5d3f28" strokeWidth={6} fill="none" /><path d={front} stroke="#17120e" strokeWidth={13} fill="none" /><path d={front} stroke="#5d3f28" strokeWidth={6} fill="none" />
    {[-0.86, -0.62, -0.4, -0.2, 0, 0.2, 0.4, 0.62, 0.86].map((u, i) => { const [a, b] = p(u), big = i === 4; return <g key={i} transform={`translate(${a} ${b}) rotate(${-u * 62}) scale(${big ? 1.35 : 1} ${(big ? 1.35 : 1) * (0.35 + 0.65 * q)})`}><path d="M -12 -8 Q 0 -20 12 -8 L 8 44 Q 1 66 -5 44 Z" fill="#e6d9b8" stroke="#17120e" strokeWidth={6} /><path d="M 3 -2 L 3 34" stroke="#a48f68" strokeWidth={4} opacity={0.7} /></g>; })}</g>;
};
// ——— 1. Лес проглатывает: двое уходят за стволы
const Swallow: S = ({ f, g, len }) => {
  const s1 = 0.27, s2 = 0.225, a = walkState(g, { t0: -26, T: 12, n: 14, from: 1420 / s1, to: 380 / s1 }), b = walkState(g, { t0: -20, T: 12, n: 14, from: 1640 / s2, to: 620 / s2 }), x1 = a.x * s1, x2 = b.x * s2;
  return <AbsoluteFill><AbsoluteFill style={{ transform: `scale(${1.3 - (g / len) * 0.12})`, transformOrigin: "52% 66%" }}><Bg n="deep" /><Svg>
    <Man id="wb" look="teen" x={x2} y={806} s={s2} f={g + 7} side={-1} k={0.85} walk={b.walk} feet={b.feet} swing={b.swing} bob={b.bob} handL={EH} holdL={<Ember />} face={EMO.alert} />
    <Man id="wa" x={x1} y={816} s={s1} f={g} side={-1} k={0.85} walk={a.walk} feet={a.feet} swing={a.swing} bob={a.bob} handL={TH} holdL={<TorchStick rot={-8} />} face={EMO.brave} /></Svg>
    <TorchFire x={x2} y={806} s={s2} h={EH} {...EMB} f={f} glow={0.7} /><TorchFire x={x1} y={816} s={s1} h={TH} rot={-8} f={f} glow={1.3} /><Fg n="deep" /></AbsoluteFill><Mist f={g * 4} o={1} /></AbsoluteFill>;
};
// ——— 2. За спиной гаснет свет лагеря
const CampLight: S = ({ f, g, len }) => {
  const o = 1 - fade(g, 22, len - 10), x = 1120, y = 640;
  return <AbsoluteFill><Bg n="forest" z={1.2} ox={60} oy={60} blur={2} /><Glow x={x} y={y} r={420} f={f} o={o} /><Flame x={x} y={y + 44} h={84} f={f} o={o * 0.95} /><Glow x={x} y={y} r={120} f={f} k={2} o={o} /><Mist f={g * 5 + 200} o={1 + 1.6 * (1 - o)} />
    <Svg><Man id="cl" flip x={430} y={1330} s={0.98} f={g} sh={0} side={-1} k={0.35 + flick(f) * 0.15} turn={valAt(g, [[0, 0.4], [4, -1]], 9)} tilt={valAt(g, [[0, -2], [30, 6]], 24)} face={emoAt(g, [[0, "alert"], [34, "sad"]], 16)} /></Svg><Drift g={g + 12} n={14} /></AbsoluteFill>;
};
// ——— 3. Глазами героя: идём сквозь ветки
const Pov: S = ({ f, g, len }) => {
  const st = g / 13 * Math.PI, bob = -Math.abs(Math.sin(st)) * 13, push = ss((g - 6) / 16), hx = 1330 + wander(g, 4, 20) * 14, hy = 800 + bob * 0.8, z = 1.12 + g / len * 0.42;
  const L = 330, rot = 7, tx = hx + Math.sin(rot / 57.3) * L, ty = hy - Math.cos(rot / 57.3) * L, bx = lerpA(560, 120, push), by = 640 + bob * 0.6;
  return <AbsoluteFill><AbsoluteFill style={{ transform: `translate(${lerpA(26, -40, g / len)}px, ${bob}px) scale(${z})`, transformOrigin: "46% 58%" }}><Bg n="deep" flip /></AbsoluteFill><Mist f={g * 6} o={0.8} /><Glow x={tx} y={ty} r={900} f={f} o={0.8} />
    <Svg><g transform={`rotate(${lerpA(0, -34, push)} -80 700)`}><Twig x={-60} y={560} s={1.5} rot={lerpA(6, 0, push)} n={9} L={720} /></g><Arm x0={240} x={bx + 60} y={by + 40} w={58} bend={-30} />
      <g transform={`translate(${hx} ${hy}) rotate(${rot}) scale(1.4)`}><TorchStick /></g><Arm x0={1560} x={hx} y={hy + 40} w={58} bend={60} /></Svg><Flame x={tx} y={ty + 40} h={430} f={f} rot={-2} /><Sparks x={tx} y={ty - 60} f={f} h={420} w={90} n={10} /></AbsoluteFill>;
};
// ветка с листьями; brk — доля длины, где она сломана, fall — насколько повис конец
export const Twig: React.FC<{ x: number; y: number; s: number; rot?: number; n?: number; L?: number; brk?: number; fall?: number }> = ({ x, y, s, rot = 0, n = 8, L = 640, brk, fall = 0 }) => {
  const leaf = (i: number, a: number) => { const u = a, sd = i % 2 ? 1 : -1, k = 0.8 + rn(i, 1) * 0.6; return <g key={i} transform={`translate(${u} ${-Math.sin(u / L * 2.2) * 26}) rotate(${sd * (48 + rn(i, 2) * 26) + 10}) scale(${k})`}><path d="M 0 0 Q 26 -22 74 -4 Q 30 20 0 0 Z" fill={["#5d7142", "#6d7d4a", "#4c6238"][i % 3]} stroke="#141611" strokeWidth={5} strokeLinejoin="round" /><path d="M 6 0 L 56 -3" stroke="#2e3a22" strokeWidth={3} /></g>; };
  const stem = (a: number, b: number, w: number) => { const pt = (u: number) => `${u} ${-Math.sin(u / L * 2.2) * 26}`; const d = `M ${pt(a)} Q ${pt((a + b) / 2)} ${pt(b)}`; return <><path d={d} stroke="#14100d" strokeWidth={w + 12} fill="none" strokeLinecap={brk ? "butt" : "round"} /><path d={d} stroke="#6b5039" strokeWidth={w} fill="none" strokeLinecap="butt" /><path d={d} stroke="#8a6b4c" strokeWidth={w * 0.25} fill="none" transform={`translate(0 ${-w * 0.2})`} /></>; };
  const B = (brk ?? 2) * L, by = -Math.sin(B / L * 2.2) * 26, li = Array.from({ length: n }, (_, i) => (i + 1.2) / (n + 0.6) * L);
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{brk ? <>{stem(0, B, 30)}{li.filter((u) => u < B - 90).map((u, i) => leaf(i, u))}
    <g transform={`translate(${B} ${by}) rotate(${fall})`}><g transform={`translate(${-B} ${-by})`}>{stem(B, L, 24)}{li.filter((u) => u > B + 50).map((u, i) => leaf(i + 3, u))}<path d={`M ${B + 2} ${by - 18} l -26 7 l 14 6 l -30 7 l 22 5 l -10 9 l 32 2 Z`} fill="#f0d9a4" stroke="#14100d" strokeWidth={5} strokeLinejoin="round" /></g></g>
    <path d={`M ${B - 3} ${by - 19} l 34 -6 l -14 11 l 36 1 l -24 9 l 22 8 l -36 1 l 6 12 l -26 -2 Z`} fill="#f6e3b4" stroke="#14100d" strokeWidth={5} strokeLinejoin="round" /></> : <>{stem(0, L, 26)}{li.map((u, i) => leaf(i, u))}</>}</g>;
};
// ——— 4. Свет скользит по камням
const Stones: S = ({ f, g, len }) => { const x = lerpA(1500, 820, ss(g / len)); return <AbsoluteFill><Bg n="gorge" z={2.3} ox={2} oy={64} /><AbsoluteFill style={{ background: `radial-gradient(circle 760px at ${x}px 330px, rgba(0,0,0,0) 0%, rgba(3,5,10,.62) 100%)` }} /><Glow x={x} y={330} r={820} f={f} o={1.1} /><Sparks x={x} y={300} f={f} h={260} w={80} n={8} /><Mist f={g * 6} o={0.8} /></AbsoluteFill>; };
// ——— 5. Тишина: младший замирает и прислушивается
const Hush: S = ({ f, g }) => <AbsoluteFill><Bg n="deep" blur={6} z={1.7} ox={30} oy={60} /><Svg><Man id="hu" look="teen" x={1010} y={1400} s={1.1} f={g + 31} sh={0} side={-1} k={0.75 + flick(f, 3) * 0.2} turn={valAt(g, [[0, -0.8], [8, 0.9]], 13)} tilt={valAt(g, [[0, 2], [8, -8]], 18)} face={emoAt(g, [[0, "alert"], [14, "scared"]], 14)} handL={EH} holdL={<Ember />} /></Svg><TorchFire x={1010} y={1400} s={1.1} h={EH} {...EMB} f={f} glow={0.42} /><Mist f={g * 4 + 60} o={0.7} /><Drift g={g + 80} n={10} /></AbsoluteFill>;
// ——— 6. Голос больше не зовёт: герой опускает факел
const NoCall: S = ({ f, g }) => { const h: [number, number] = [-250, lerpA(250, 430, ss((g - 16) / 22))], x = 760, s = 0.86;
  return <AbsoluteFill><Bg n="deep" z={1.5} ox={74} oy={72} blur={3} flip /><Drift g={g + 33} n={12} /><Svg><Man id="nc" x={x} y={1130} s={s} f={g + 5} side={-1} k={0.75 + flick(f) * 0.2} turn={valAt(g, [[0, -0.9], [10, 0.7]], 15)} tilt={valAt(g, [[0, -6], [18, 5]], 20)} face={emoAt(g, [[0, "hope"], [18, "sad"]], 16)} handL={h} holdL={<TorchStick rot={-8} />} /></Svg><TorchFire x={x} y={1130} s={s} h={h} rot={-8} f={f} glow={0.8} /><Mist f={g * 5} o={1} /></AbsoluteFill>; };
// ——— 7. Сломанная ветка: свет выхватывает её из темноты
const Branch: S = ({ f, g }) => {
  const s = 0.72, w = walkState(g, { t0: -22, T: 12, n: 6, from: 1960 / s, to: 1230 / s }), x = w.x * s, r = ss((g - 8) / 26), h: [number, number] = [lerpA(-250, -300, r), lerpA(300, 235, r)], a = -8, fx = x + s * h[0];
  return <AbsoluteFill><Bg n="deep" z={1.35} ox={20} oy={80} blur={2} /><Svg><g style={{ filter: `brightness(${0.32 + 0.62 * cl((1750 - fx) / 850)})` }}><Twig x={-70} y={430} s={1.15} rot={9} L={760} n={9} brk={0.6} fall={valAt(g, [[0, 58], [30, 66]], 26)} /></g>
    <Man id="br" x={x} y={1050} s={s} f={g} side={-1} k={0.75 + flick(f) * 0.25} walk={w.walk} feet={w.feet} swing={w.swing} bob={w.bob} turn={-0.9} tilt={valAt(g, [[0, 0], [36, -7]], 16)} face={emoAt(g, [[0, "brave"], [36, "alert"]], 12)} handL={h} holdL={<TorchStick rot={a} />} /></Svg><TorchFire x={x} y={1050} s={s} h={h} rot={a} f={f} glow={1.1} /><Mist f={g * 3} o={0.7} /></AbsoluteFill>;
};
// ——— 8. Свежий излом: двумя руками, капля сока набухает и падает
const Sap: S = ({ f, g, len }) => {
  const t = ss(g / 14), dx = 990, dy = 440, gr = ss((g - 8) / 20), dr = Math.max(0, g - 31), fall = dr * dr * 1.9, fy = dy + 92 + gr * 12 + fall;
  return <AbsoluteFill><Bg n="ground" blur={8} z={1.6} oy={90} /><Glow x={1500} y={220} r={1050} f={f} o={1} /><Svg>
    <Twig x={-160} y={lerpA(690, 600, t)} s={2.6} rot={-3} L={760} n={7} brk={0.58} fall={lerpA(64, 38, ss((g - 4) / 24))} />
    {fall < 700 && <g transform={`translate(${dx} ${fy}) scale(1.8)`} opacity={ss((g - 6) / 8)}><path d={`M 0 ${-34 * gr} Q ${20 * gr} ${6 * gr} 0 ${24 * gr} Q ${-20 * gr} ${6 * gr} 0 ${-34 * gr} Z`} fill="#ffdc9a" stroke="#6b4416" strokeWidth={4} /><circle cx={-4 * gr} cy={6 * gr} r={4.5 * gr} fill="#fff" /></g>}
    <Arm x0={330} x={lerpA(420, 560, t)} y={lerpA(900, 556, t)} w={74} bend={-90} /><Arm x0={1640} x={lerpA(1560, 1330, t)} y={lerpA(1060, 850 - ss((g - 4) / 24) * 70, t)} w={74} bend={90} /></Svg><Sparks x={1650} y={300} f={f} h={420} w={120} n={7} /></AbsoluteFill>;
};
// ——— следы босых ног на земле: перспектива камеры фона ground
export const PP = 24 / 57.2958, gp = (x: number, d: number) => { const z = d * Math.cos(PP) + 1.7 * Math.sin(PP), y = 1.7 * Math.cos(PP) - d * Math.sin(PP); return { x: 960 + 1653 * x / z, y: 540 + 1653 * y / z, k: 1653 / z, q: 1.7 / Math.hypot(d, 1.7) }; };
export const Prints: React.FC<{ show: (d: number, x: number) => number }> = ({ show }) => <Svg>{Array.from({ length: 13 }, (_, i) => { const d = 1.25 + i * 0.52, sd = i % 2 ? 1 : -1, x = 0.05 + sd * 0.12 + Math.sin(i * 0.5) * 0.1, p = gp(x, d), c = p.k * 0.0021, foot = <><path d="M -20 60 Q -34 20 -30 -30 Q -28 -62 2 -64 Q 34 -62 30 -26 Q 26 4 20 26 Q 26 62 4 70 Q -14 74 -20 60 Z" /><ellipse cx={-24} cy={-82} rx={13} ry={15} />{[0, 1, 2, 3].map((j) => <ellipse key={j} cx={-3 + j * 13} cy={-88 + j * 7} rx={7.5 - j * 0.6} ry={9} />)}</>;
  return <g key={i} opacity={show(d, p.x)} transform={`translate(${p.x} ${p.y}) scale(${c * sd} ${c * p.q * 1.05}) rotate(${6 + rn(i, 3) * 6})`}><g fill="#d9b68c" opacity={0.3} transform="translate(3 9)">{foot}</g><g fill="#070504" opacity={0.84}>{foot}</g></g>; })}</Svg>;
// ——— 9. Здесь только что кто-то был: свет ползёт по следам
const Tracks: S = ({ f, g, len }) => { const u = ss(g / (len * 0.8)), y = lerpA(1040, 250, u), x = lerpA(1240, 960, u);
  return <AbsoluteFill><Bg n="ground" /><Prints show={(d) => ss((u * 7.6 + 1.1 - d) / 0.7)} /><AbsoluteFill style={{ background: `radial-gradient(ellipse 900px 640px at ${x}px ${y}px, rgba(0,0,0,0) 20%, rgba(3,5,9,.66) 100%)` }} /><Glow x={x} y={y} r={780} f={f} o={1} /><Mist f={g * 4} o={0.4} /></AbsoluteFill>; };
// ——— 10. Не к лагерю: младший зовёт назад, герой смотрит на следы
const Which: S = ({ f, g }) => { const pt = ss((g - 6) / 12), xa = 700, xb = 1270;
  return <AbsoluteFill><Bg n="deep" z={1.2} ox={60} oy={80} blur={2} /><Drift g={g + 90} n={12} /><Svg>
    <Man id="wt" look="teen" x={xb} y={1050} s={0.68} f={g + 40} side={-1} k={0.7 + flick(f, 3) * 0.2} turn={valAt(g, [[0, -0.8], [6, 0.9]], 10)} tilt={valAt(g, [[0, 0], [6, 5]], 12)} face={emoAt(g, [[0, "alert"], [18, "sad"]], 10)} handL={EH} holdL={<Ember />} handR={[lerpA(168, 330, pt), lerpA(588, 250, pt)]} />
    <Man id="wh" x={xa} y={1060} s={0.76} f={g} side={-1} k={0.75 + flick(f) * 0.2} turn={-0.9} tilt={valAt(g, [[0, 4], [16, -9]], 16)} face={{ ...EMO.brave, up: -0.5 }} handL={TH} holdL={<TorchStick rot={-8} />} /></Svg><TorchFire x={xb} y={1050} s={0.68} h={EH} {...EMB} f={f} glow={0.5} /><TorchFire x={xa} y={1060} s={0.76} h={TH} rot={-8} f={f} /><Mist f={g * 3} o={0.6} /></AbsoluteFill>; };
// ——— 11. Глубже в лес: силуэты уходят по следам
const Deeper: S = ({ f, g }) => {
  const s1 = 0.62, s2 = 0.52, a = walkState(g, { t0: -30, T: 11, n: 12, from: 1500 / s1, to: 60 / s1 }), b = walkState(g, { t0: -25, T: 11, n: 12, from: 1850 / s2, to: 400 / s2 }), x1 = a.x * s1, x2 = b.x * s2;
  return <AbsoluteFill><Bg n="forest" z={1.7} ox={0} oy={78} flip /><Svg><Man id="db" look="teen" x={x2} y={1000} s={s2} f={g + 3} side={-1} k={0.5} walk={b.walk} feet={b.feet} swing={b.swing} bob={b.bob} face={EMO.scared} handL={EH} holdL={<Ember />} /><Man id="da" x={x1} y={1020} s={s1} f={g} side={-1} k={0.7 + flick(f) * 0.2} walk={a.walk} feet={a.feet} swing={a.swing} bob={a.bob} face={EMO.brave} tilt={-5} handL={[-290, 360]} holdL={<TorchStick rot={-24} />} /></Svg>
    <TorchFire x={x2} y={1000} s={s2} h={EH} {...EMB} f={f} glow={0.5} /><TorchFire x={x1} y={1020} s={s1} h={[-290, 360]} rot={-24} f={f} glow={1.1} /><Mist f={g * 5} o={1.7} /><Drift g={g + 140} n={16} /></AbsoluteFill>;
};
// ——— 12. Ущелье открывается
const Gorge: S = ({ g, len }) => <AbsoluteFill><AbsoluteFill style={{ transform: `scale(${1.22 - ss(g / len) * 0.2})`, transformOrigin: "50% 40%" }}><Bg n="gorge" /></AbsoluteFill><GMist g={g} /><Drift g={g + 60} n={18} /></AbsoluteFill>;
export const GMist: React.FC<{ g: number }> = ({ g }) => <Svg>{[0, 1, 2, 3].map((i) => <g key={i} opacity={0.3}><defs><radialGradient id={"gm" + i}><stop offset="0" stopColor="#8fabc8" /><stop offset="1" stopColor="#8fabc8" stopOpacity={0} /></radialGradient></defs><ellipse cx={-100 + i * 660 + g * (3 + i)} cy={590 + (i % 2) * 60} rx={720} ry={100} fill={`url(#gm${i})`} /></g>)}</Svg>;
// ——— 13. Подходят к краю
const Rim: S = ({ f, g }) => {
  const s1 = 0.5, s2 = 0.42, a = walkState(g, { t0: -46, T: 11, n: 6, from: 1640 / s1, to: 1130 / s1 }), b = walkState(g, { t0: -39, T: 11, n: 6, from: 1960 / s2, to: 1440 / s2 }), x1 = a.x * s1, x2 = b.x * s2;
  return <AbsoluteFill><Bg n="gorge" z={1.12} ox={30} oy={90} /><GMist g={g + 60} /><Svg><Man id="rb" look="teen" x={x2} y={985} s={s2} f={g + 9} side={-1} k={0.6} walk={b.walk} feet={b.feet} swing={b.swing} bob={b.bob} turn={-0.8} face={EMO.alert} handL={EH} holdL={<Ember />} /><Man id="ra" x={x1} y={1000} s={s1} f={g} side={-1} k={0.75 + flick(f) * 0.2} walk={a.walk} feet={a.feet} swing={a.swing} bob={a.bob} turn={-0.9} tilt={valAt(g, [[0, 0], [10, -9]], 12)} face={emoAt(g, [[0, "brave"], [8, "alert"]])} handL={TH} holdL={<TorchStick rot={-8} />} /></Svg><TorchFire x={x2} y={985} s={s2} h={EH} {...EMB} f={f} glow={0.5} /><TorchFire x={x1} y={1000} s={s1} h={TH} rot={-8} f={f} glow={1.1} /></AbsoluteFill>;
};
// ——— 14. На камне что-то лежит
const NX = 1330, NY = 706; // верх камня в кадре rock
const OnRock: S = ({ f, g, len }) => { const l = ss((g - 2) / 18), x = lerpA(2050, 1500, l);
  return <AbsoluteFill style={{ transform: `scale(${1.12 + g / len * 0.12})`, transformOrigin: `${NX}px ${NY}px` }}><Bg n="rock" /><Mist f={g * 6} o={1} /><Svg><g style={{ filter: `brightness(${0.35 + 0.6 * l})` }}><ellipse cx={NX} cy={NY + 12} rx={118} ry={30} fill="#000" opacity={0.45} /><Bones x={NX} y={NY} s={0.72} q={0.22} rot={-4} /></g></Svg><Glow x={x} y={420} r={860} f={f} o={0.9 * l} /><Sparks x={x - 60} y={420} f={f} h={280} w={80} n={7} /></AbsoluteFill>; };
// ——— 15. Берёт ожерелье двумя руками
const Lift: S = ({ f, g }) => { const u = ss((g - 6) / 22), y = lerpA(700, 430, u), q = lerpA(0.3, 1, u), w = lerpA(210, 262, u) , up = ss((g + 4) / 10);
  return <AbsoluteFill><Bg n="rock" blur={5} z={1.5} ox={70} oy={62} /><Glow x={1560} y={260} r={980} f={f} o={1} /><Svg><g><Bones x={960} y={y} s={1.75} q={q} rot={valAt(g, [[0, -6], [12, 5], [26, 0]], 14)} /></g>
    <Arm x0={420} x={960 - w} y={lerpA(1100, y - 30, up)} w={72} bend={-80} /><Arm x0={1500} x={960 + w} y={lerpA(1100, y - 30, up)} w={72} bend={80} /></Svg><Sparks x={1640} y={320} f={f} h={420} w={120} n={8} /></AbsoluteFill>; };
// ——— 16. Воспоминание: брат в этом ожерелье
const Memory: S = ({ g }) => <AbsoluteFill><Bg n="day" flip z={1.45} ox={72} oy={70} blur={4} /><Drift g={g + 20} n={8} day /><Svg><Day id="me" look="brother" x={960} y={1420} s={1.08} f={g + 12} sh={0} necklace turn={valAt(g, [[0, 0.8], [6, -0.5]], 13)} tilt={valAt(g, [[0, 5], [6, -5]], 18)} face={emoAt(g, [[0, "calm"], [10, "happy"]], 12)} handR={[lerpA(190, 40, ss((g - 4) / 14)), lerpA(588, 440, ss((g - 4) / 14))]} /></Svg></AbsoluteFill>;
// ——— 17. И пришла вода
const Flood: S = ({ g, len }) => { const u = (g + 6) / len, fx = lerpA(2050, -900, u * u * 0.45 + u * 0.55);
  const crest = (top: number, off: number, k: number) => { const P: [number, number][] = [[fx + off - 150, 1100], [fx + off - 30, 1080 - top * 0.34], [fx + off + 10, 1080 - top * 0.72], [fx + off + 60 - wander(g, k, 5) * 30, 1080 - top * 1.05]]; for (let i = 1; i < 26; i++) P.push([fx + off + 60 + i * 120, 1080 - top * (1.04 - Math.min(0.2, i * 0.035)) - wander(i * 6 - g * 0.9, k, 8) * 44]); return P; };
  const line = (P: [number, number][]) => P.slice(1, -1).reduce((d, p, i) => { const n = P[i + 2]; return d + ` Q ${p[0]} ${p[1]} ${(p[0] + n[0]) / 2} ${(p[1] + n[1]) / 2}`; }, `M ${P[0][0]} ${P[0][1]}`);
  const wave = (k: number, top: number, off: number, tint: string) => { const P = crest(top, off, k), d = line(P); return <g><clipPath id={"wv" + k}><path d={d + " L 5200 1100 Z"} /></clipPath><g clipPath={`url(#wv${k})`}><path d={d + " L 5200 1100 Z"} fill={tint} />
      <g opacity={0.95}>{[0, 1].map((q) => <svg key={q} x={fx + off - 120 + q * 3080} y={1080 - top * 1.25} width={3100} height={top * 1.3} viewBox="660 800 1180 262" preserveAspectRatio="none"><image href={staticFile(`anc/brat/water/${String((g * 2 + k * 17 + q * 20) % 60).padStart(3, "0")}.jpg`)} x={0} y={0} width={1920} height={1080} filter="url(#mud)" /></svg>)}</g>
      <path d={d} stroke="#2d2619" strokeWidth={90} fill="none" opacity={0.35} transform="translate(60 70)" filter="url(#foamb)" /></g>
      <g filter="url(#foamb)">{Array.from({ length: 620 }, (_, i) => { const v = i < 330 ? i / 330 * 5 : 5 + (i - 330) / 290 * 19, a = Math.floor(v), t = v - a, p = P[a], n = P[a + 1], r1 = rn(i, k), r2 = rn(i, k + 5), big = i < 330 ? 0.95 : 0.6, sw = wander(g + i * 5, i % 7, 4) * 14; return <ellipse key={i} cx={lerpA(p[0], n[0], t) + (rn(i, k + 9) - 0.3) * 150 + sw} cy={lerpA(p[1], n[1], t) + (rn(i, k + 11) - 0.3) * 80 + sw * 0.6} rx={(8 + r1 * 26) * big} ry={(7 + r2 * 18) * big} fill={r2 > 0.4 ? "#f1ede0" : "#cfc7ae"} opacity={0.2 + r1 * 0.55} />; })}</g></g>; };
  return <AbsoluteFill><Bg n="day" flip z={1.25} ox={60} oy={80} /><Svg><defs><filter id="mud" colorInterpolationFilters="sRGB"><feColorMatrix values=".34 .16 .1 0 .27  .32 .16 .1 0 .225  .28 .16 .1 0 .155  0 0 0 1 0" /></filter><filter id="foamb" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation={2.6} /></filter></defs>{wave(3, 700, 210, "#6d6248")}
    <Day id="fl" look="brother" x={760 - ss((g - 15) / 22) * 520} y={1010 + ss((g - 15) / 22) * 190} s={0.66} f={g + 40} necklace flip={g > 3} turn={-0.9} tilt={valAt(g, [[0, 0], [4, -10], [15, 16]], 9)} face={emoAt(g, [[0, "happy"], [2, "scared"]], 6)} handL={[lerpA(-168, -260, ss(g / 9)), lerpA(588, 150, ss(g / 9))]} handR={[lerpA(168, 250, ss(g / 11)), lerpA(588, 190, ss(g / 11))]} />
    {wave(1, 520, 0, "#544a36")}
    {Array.from({ length: 80 }, (_, i) => { const T = 9 + rn(i, 1) * 9, q = (g + rn(i, 2) * T) % T / T, x = fx + 40 + rn(i, 3) * 700; return <circle key={i} cx={x - q * 260} cy={1080 - 380 - rn(i, 4) * 300 - Math.sin(q * Math.PI) * 170 * rn(i, 5)} r={3 + rn(i, 6) * 12 * (1 - q)} fill="#efece0" opacity={0.8 * (1 - q)} />; })}</Svg></AbsoluteFill>; };
// ——— 18. Надевает ожерелье
const Wear: S = ({ f, g }) => { const s = 1.02, x = 960, y = 1330, u = ss((g - 3) / 26), hy = lerpA(-330, 300, u), dn = ss((g - 34) / 14);
  return <AbsoluteFill><Bg n="gorge" blur={6} z={1.6} ox={40} oy={40} /><Glow x={1720} y={520} r={900} f={f} o={0.9} /><Svg>
    <Man id="we" x={x} y={y} s={s} f={g + 22} sh={0} side={1} k={0.8 + flick(f) * 0.2} necklace={u >= 1} turn={valAt(g, [[0, 0], [30, -0.35]], 14)} tilt={valAt(g, [[0, 7], [32, -3]], 20)} face={emoAt(g, [[0, "sad"], [32, "brave"]], 14)} handL={[lerpA(-372, lerpA(-120, -168, dn), ss((u - 0.45) / 0.55)), lerpA(hy, 588, dn)]} handR={[lerpA(372, lerpA(120, 168, dn), ss((u - 0.45) / 0.55)), lerpA(hy, 588, dn)]} />
    {u < 1 && <g transform={`translate(${x} ${y}) scale(${s}) translate(0 -968)`}><g filter="url(#wew)"><Row w={lerpA(372, 96, ss((u - 0.45) / 0.55))} y={lerpA(-420, 318, u)} sag={lerpA(120, 134, u)} /></g></g>}</Svg><GMist g={g + 20} /></AbsoluteFill>; };
export const Row: React.FC<{ w: number; y: number; sag: number }> = ({ w, y, sag }) => <g stroke="#141414" strokeWidth={5} strokeLinejoin="round"><path d={`M ${-w} ${y} Q 0 ${y + sag} ${w} ${y}`} fill="none" strokeWidth={9} />{[-0.78, -0.5, -0.24, 0, 0.24, 0.5, 0.78].map((u, i) => <path key={i} transform={`translate(${u * lerpA(88, w * 0.62, cl((w - 96) / 200))} ${y + sag * 0.5 - u * u * 62}) rotate(${u * -34})`} d="M -7 -6 q 7 -8 14 0 l -3 34 q -4 9 -8 0 Z" fill="#ece2c8" />)}</g>;
// ——— 19. Вздрагивают: что-то слышно
const Heard: S = ({ f, g }) => { const xa = 720, xb = 1250;
  return <AbsoluteFill><Bg n="gorge" z={1.5} ox={82} oy={62} blur={3} /><Svg><Man id="hb" look="teen" x={xb} y={1230} s={0.86} f={g + 17} side={-1} k={0.65 + flick(f, 3) * 0.2} turn={valAt(g, [[0, 0.6], [22, -0.9]], 7)} tilt={valAt(g, [[0, 3], [22, -4]], 9)} face={emoAt(g, [[0, "alert"], [24, "scared"]], 8)} handL={EH} holdL={<Ember />} />
    <Man id="ha" necklace x={xa} y={1240} s={0.96} f={g} side={-1} k={0.75 + flick(f) * 0.2} turn={valAt(g, [[0, 0.7], [15, -1]], 6)} tilt={valAt(g, [[0, 4], [15, -9]], 8)} face={emoAt(g, [[0, "brave"], [15, "alert"]], 7)} handL={TH} holdL={<TorchStick rot={-8} />} /></Svg><TorchFire x={xb} y={1230} s={0.86} h={EH} {...EMB} f={f} glow={0.45} /><TorchFire x={xa} y={1240} s={0.96} h={TH} rot={-8} f={f} glow={0.8} /><GMist g={g + 90} /></AbsoluteFill>; };
// ——— 20. Расщелина: камешки срываются вниз, из глубины — голос
export const CMist: React.FC<{ g: number; o?: number }> = ({ g, o = 1 }) => <Svg>{[1, 2, 3].map((i) => <g key={i} opacity={0.26 * o}><defs><radialGradient id={"cm" + i}><stop offset="0" stopColor="#9db6d0" /><stop offset="1" stopColor="#9db6d0" stopOpacity={0} /></radialGradient></defs><ellipse cx={700 + i * 190 + g * (1.6 - i * 0.9)} cy={980 - i * 170 - g * (1.1 + i * 0.3)} rx={330 + g} ry={120} fill={`url(#cm${i})`} /></g>)}</Svg>;
export const Pit: React.FC = () => <><AbsoluteFill style={{ filter: "brightness(.72)" }}><Bg n="chasm" /></AbsoluteFill><Svg><defs><filter id="pitb" x="-60%" y="-40%" width="220%" height="180%"><feGaussianBlur stdDeviation={30} /></filter></defs><g filter="url(#pitb)" fill="#020306"><ellipse cx={1062} cy={620} rx={92} ry={300} opacity={0.97} /><ellipse cx={940} cy={800} rx={230} ry={170} opacity={0.75} /><ellipse cx={1500} cy={730} rx={120} ry={260} opacity={0.6} /></g></Svg>
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(1,2,5,0) 60%, rgba(1,2,5,.93) 84%, #010205 100%)" }} /><AbsoluteFill style={{ background: "radial-gradient(ellipse 1050px 720px at 55% 48%, rgba(1,2,5,0) 45%, rgba(1,2,5,.7) 100%)" }} /></>;
const Chasm: S = ({ g, len }) => <AbsoluteFill style={{ transform: `scale(${1.04 + ss(g / len) * 0.3})`, transformOrigin: "52% 66%" }}><Pit /><Svg>{Array.from({ length: 11 }, (_, i) => { const u = g - 2 - rn(i, 1) * 26, t = u / 24, x = 860 + rn(i, 2) * 250; return u > 0 && t < 1 ? <path key={i} d="M -12 3 Q -11 -8 -2 -9 Q 9 -10 12 -1 Q 12 8 3 9 Q -8 10 -12 3 Z" fill={i % 2 ? "#59616f" : "#474d5a"} stroke="#14161c" strokeWidth={1.5} transform={`translate(${lerpA(x, 985, t)} ${lerpA(860 - rn(i, 3) * 260, 700, t) - Math.sin(Math.min(1, t * 2.2) * Math.PI) * 40 + t * t * 120}) rotate(${u * (9 + i)}) scale(${(1.25 - t * 1.05) * (0.7 + rn(i, 4) * 0.7)})`} opacity={1 - ss((t - 0.55) / 0.45)} /> : null; })}</Svg><CMist g={g} /></AbsoluteFill>;
// ——— 21. Герой узнаёт голос
const Knows2: S = ({ f, g, len }) => <AbsoluteFill style={{ transform: `scale(${1 + g / len * 0.06})` }}><Bg n="gorge" blur={11} z={2} ox={50} oy={30} /><Svg><Man id="k2" necklace x={960} y={600 + 968 * 1.95} s={1.95} f={g + 60} sh={0} side={-1} k={0.65 + flick(f) * 0.25} turn={-0.75} tilt={valAt(g, [[0, 2], [6, -7]], 20)} face={emoAt(g, [[0, "scared"], [10, "hope"]], 16)} /></Svg><Drift g={g + 10} n={8} /></AbsoluteFill>;
// ——— 22. Наклоняются над краем
const Lean: S = ({ f, g }) => { const l = ss((g - 2) / 16), xa = 1000, xb = 1420, h: [number, number] = [lerpA(-240, -330, l), lerpA(300, 420, l)], r = lerpA(-8, -46, l);
  return <AbsoluteFill><Bg n="gorge" z={1.3} ox={10} oy={95} /><GMist g={g + 130} /><Svg><g transform={`rotate(${-l * 5} ${xb} 1030)`}><Man id="lb" look="teen" x={xb} y={1030} s={0.62} f={g + 25} side={-1} k={0.65} turn={-0.9} tilt={valAt(g, [[0, 0], [10, -9]], 14)} face={{ ...EMO.scared, up: -0.6 }} handL={EH} holdL={<Ember />} /></g><g transform={`rotate(${-l * 9} ${xa} 1040)`}><Man id="la" necklace x={xa} y={1040} s={0.74} f={g} side={-1} k={0.75 + flick(f) * 0.2} turn={-1} tilt={-l * 9} face={{ ...EMO.hope, up: -0.8 }} handL={h} holdL={<TorchStick rot={r} />} /></g></Svg>
    <div style={{ position: "absolute", inset: 0, transform: `rotate(${-l * 5}deg)`, transformOrigin: `${xb}px 1030px` }}><TorchFire x={xb} y={1030} s={0.62} h={EH} {...EMB} f={f} glow={0.5} /></div><div style={{ position: "absolute", inset: 0, transform: `rotate(${-l * 9}deg)`, transformOrigin: `${xa}px 1040px`, mixBlendMode: "screen" }}><TorchFire x={xa} y={1040} s={0.74} h={h} rot={r} f={f} /></div></AbsoluteFill>; };
// ——— 23. Горящий клочок летит в щель, освещает стены — и гаснет во тьме
const Drop: S = ({ f, g, len }) => { const t = cl((g - 4) / 62), d = t * t, x = lerpA(1130, 985, Math.sqrt(t)), y = lerpA(120, 735, d * 0.7 + t * 0.3), k = lerpA(1, 0.24, Math.sqrt(t)), o = 1 - ss((t - 0.78) / 0.22), dk = fade(g, len - 34, len - 4);
  return <AbsoluteFill><AbsoluteFill style={{ transform: `scale(${1.3 + ss(g / len) * 0.28})`, transformOrigin: "52% 66%" }}><Pit /><CMist g={g + 70} o={0.8} /><Glow x={x} y={y} r={lerpA(760, 230, t)} f={f} o={1.2 * o} /><Flame x={x} y={y + 30 * k} h={340 * k} f={f} rot={lerpA(-10, 24, t)} o={o} /><Sparks x={x} y={y} f={f} h={260 * k + 60} w={60 * k} n={o > 0.05 ? 8 : 0} /></AbsoluteFill><AbsoluteFill style={{ background: "#000", opacity: dk }} /></AbsoluteFill>; };

const T = { swallow: 0, camp: at("hinter") - 4, pov: at("vor") - 4, stones: at("steine") - 4, hush: at("stille") - 6, nocall: at("die") - 5, branch: at("dann") - 4, sap: at("die", 2) - 4, tracks: at("jemand") - 5, which: at("und", 2) - 4, deeper: at("sondern") - 4, gorge: at("zur") - 5, rim: at("am") - 5, rock: at("liegt") - 3, lift: at("die", 3) - 4, memory: at("er", 2) - 4, flood: at("als") - 4, wear: at("du", 2) - 5, heard: at("und", 3) - 5, chasm: at("hilf") - 12, knows: at("ganz") - 8, lean: at("die", 5) - 5, drop: at("aus") - 5 };
const PLAN: [number, S][] = [[T.swallow, Swallow], [T.camp, CampLight], [T.pov, Pov], [T.stones, Stones], [T.hush, Hush], [T.nocall, NoCall], [T.branch, Branch], [T.sap, Sap], [T.tracks, Tracks], [T.which, Which], [T.deeper, Deeper], [T.gorge, Gorge], [T.rim, Rim], [T.rock, OnRock], [T.lift, Lift], [T.memory, Memory], [T.flood, Flood], [T.wear, Wear], [T.heard, Heard], [T.chasm, Chasm], [T.knows, Knows2], [T.lean, Lean], [T.drop, Drop]];
export const MARKS2 = { ...T, help: at("hilf"), TOTAL: TOTAL2 };
const Voice: React.FC = () => { const cuts = [...CUTS.map((c) => ({ src: (WORDS[c.i].e + WORDS[c.i + 1].t) / 2, sec: c.sec })), { src: VOICE.dur, sec: 0 }]; let from = 0, add = 0;
  return <>{cuts.map((p, i) => { const a = from, off = add; from = p.src; add += p.sec; return <Sequence key={i} from={Math.round((a + off) * FPS)} durationInFrames={Math.round((p.src - a) * FPS)}><Audio src={staticFile("anc/brat/voice2.mp3")} startFrom={Math.round(a * FPS)} /></Sequence>; })}</>; };
export const Ch2: React.FC = () => {
  const f = useCurrentFrame(); let i = 0; while (i + 1 < PLAN.length && f >= PLAN[i + 1][0]) i++;
  const [t0, C] = PLAN[i], len = (PLAN[i + 1]?.[0] ?? TOTAL2) - t0;
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}><C f={f + 1578} g={f - t0} len={len} />{f < 14 && <AbsoluteFill style={{ background: "#000", opacity: 1 - fade(f, 0, 14) }} />}<Voice /><Audio src={staticFile("anc/brat/mix2.wav")} /></AbsoluteFill>;
};
