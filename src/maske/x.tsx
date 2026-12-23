// Набор для частей 2–8: короткая запись плана, туман, пар, град, скала с пумой, маска-предмет, лежащая Найра, спор у костра
import React from "react";
import { Face } from "../kepka/guy";
import { Flurry } from "../fell/w";
import { Hood, Mask, Neck, Poncho } from "./nayra";
import { Puma, PumaP } from "./puma";
import { AbsoluteFill, Act, ActP, Bg, Cam, E, Gust, Hand, Hearth, INK, K, P, Puff, S, SVG, Snowfall, Tone, Wind, cl, kv, lerp, near, rn, ss, valAt, wander } from "./w";
export type X = { f: number; g: number; len: number };
type N = React.ReactNode; type FN<T> = T | ((q: X) => T);
const ev = <T,>(v: FN<T> | undefined, q: X) => typeof v === "function" ? (v as (q: X) => T)(q) : v;
export const cam = (bg: string, z: number, px: number, py: number, blur = 0, sx = 960, sy = 540): Cam => ({ bg, blur, ...near(z, px, py, sx, sy) });
// план: фон, фигуры в SVG; back/front — слои до и после; w — травинки [число, скорость, размер]; zoom — медленный наезд
export type O = { back?: FN<N>; front?: FN<N>; w?: [number, number, number?]; gust?: [number, number, number, string?]; snow?: [number, number?, number?]; zoom?: number; fire?: boolean; fog?: number; dim?: string; org?: string };
export const Sc = (c: FN<Cam>, body: FN<N>, o: O = {}): S => ({ f, g, len }) => { const q = { f, g, len }, C = ev(c, q)!; return <AbsoluteFill style={o.zoom ? { transform: `scale(${1 + g / len * o.zoom})`, transformOrigin: o.org } : undefined}><Bg {...C} />{o.fire && <Hearth f={f} c={C} night={C.bg === "campnight"} />}{o.dim && <AbsoluteFill style={{ background: o.dim }} />}{o.fog && <Fog f={f} o={o.fog * 0.7} y={620} n={8} />}{ev(o.back, q)}{o.gust && <Gust f={f} n={o.gust[0]} v={o.gust[1]} o={o.gust[2]} c={o.gust[3]} />}<SVG>{ev(body, q)}</SVG>{ev(o.front, q)}{o.fog && <Fog f={f + 400} o={o.fog} y={900} n={7} />}{o.w && <Wind f={f} n={o.w[0]} v={o.w[1]} size={o.w[2]} />}{o.snow && <Snowfall f={f} n={o.snow[0]} size={o.snow[1]} wind={o.snow[2] ?? -2} />}</AbsoluteFill>; };
// крупный план одного: голова по центру
export const CU = (c: FN<Cam>, a: (q: X) => Partial<ActP>, o: O = {}): S => { let n = 0; const id = "cu" + (CU as any).n++; void n; return Sc(c, (q) => { const p = a(q), s = p.s ?? 1.18; return <Act id={id} g={q.g} x={960} y={(p.hy ?? 545) + 968 * s} s={s} sh={0} {...p as any} />; }, o); };
(CU as any).n = 0;
export const hk = (g: number, k: [number, number, number][], d = 11): P => [valAt(g, k.map((q): [number, number] => [q[0], q[1]]), d), valAt(g, k.map((q): [number, number] => [q[0], q[2]]), d)];
export const rest: P = [-168, 588], restR: P = [168, 588], SL = "#a86f40", CR = "#f1e4c8";
// масштаб всей сцены: точка фона px,py приходит в sx,sy
export const Z: React.FC<{ z: number; x: number; y: number; sx?: number; sy?: number; children: N }> = ({ z, x, y, sx = 960, sy = 540, children }) => <AbsoluteFill style={{ transform: `translate(${cl(sx - x * z, 1920 - 1920 * z, 0)}px, ${cl(sy - y * z, 1080 - 1080 * z, 0)}px) scale(${z})`, transformOrigin: "0 0" }}>{children}</AbsoluteFill>;
// туман и пар: мягкие облака медленно ползут
export const Fog: React.FC<{ f: number; o?: number; y?: number; h?: number; n?: number; v?: number; c?: string; seed?: number }> = ({ f, o = 0.5, y = 800, h = 300, n = 9, v = 1.6, c = "226,232,238", seed = 0 }) => <AbsoluteFill style={{ overflow: "hidden" }}>{Array.from({ length: n }, (_, i) => { const w = 900 + rn(i, seed) * 700, T = (1920 + w * 2) / (v * (0.6 + rn(i, seed + 1) * 0.8)), u = ((f + rn(i, seed + 2) * T) % T) / T; return <div key={i} style={{ position: "absolute", left: -w + u * (1920 + w), top: y - h / 2 + (rn(i, seed + 3) - 0.5) * h, width: w, height: h * (0.8 + rn(i, seed + 4) * 0.7), opacity: o * Math.min(1, Math.sin(u * Math.PI) * 2), background: `radial-gradient(ellipse at 50% 50%, rgba(${c},.85) 0%, rgba(${c},.45) 38%, rgba(${c},0) 70%)` }} />; })}</AbsoluteFill>;
// пар над водой: поднимается и тает
export const Steam: React.FC<{ f: number; x: number; y: number; w: number; n?: number; o?: number; s?: number }> = ({ f, x, y, w, n = 14, o = 0.5, s = 1 }) => <AbsoluteFill style={{ overflow: "hidden" }}>{Array.from({ length: n }, (_, i) => { const T = 110 + rn(i, 1) * 80, a = f + rn(i, 2) * T, k = Math.floor(a / T), u = a / T - k, r = (150 + rn(i, 3) * 160) * s * (0.6 + u * 1.1); return <div key={i} style={{ position: "absolute", left: x + (rn(i + k * 7, 4) - 0.5) * w - r + wander(f, i, 60) * 50 * s, top: y - u * 420 * s - r, width: r * 2, height: r * 2, opacity: Math.sin(u * Math.PI) * o, background: "radial-gradient(circle, rgba(206,226,236,.5) 0%, rgba(206,226,236,.2) 45%, rgba(206,226,236,0) 70%)" }} />; })}</AbsoluteFill>;
export const Hail: React.FC<{ f: number; n?: number; size?: number }> = ({ f, n = 60, size = 1 }) => <><Flurry f={f} n={n} wind={-5} fall={30} streak={0.8} size={1.1 * size} o={0.8} /><Flurry f={f + 77} n={Math.round(n * 0.2)} wind={-8} fall={42} streak={0.6} size={2.6 * size} o={0.6} seed={5} blur={2} /></>;
// скачущие градины на земле
export const Hops: React.FC<{ f: number; y0?: number; y1?: number; n?: number; s?: number }> = ({ f, y0 = 780, y1 = 1070, n = 40, s = 1 }) => <SVG>{Array.from({ length: n }, (_, i) => { const T = 16 + rn(i, 1) * 10, a = f + rn(i, 2) * T, k = Math.floor(a / T), u = a / T - k, q = i + k * 9, z = rn(q, 4), h = 34 + rn(q, 5) * 46; return <circle key={i} cx={rn(q, 3) * 1960 + (rn(q, 6) - 0.5) * 70 * u} cy={lerp(y0, y1, z) - 4 * h * u * (1 - u) * s} r={(3.5 + z * 5) * s} fill="#f4f9ff" stroke="#8fa5b8" strokeWidth={1.6} opacity={1 - ss((u - 0.75) / 0.25)} />; })}</SVG>;
// пума на скале (фон hail/hail_fog, координаты фона 1:1): лапы за краем камня
export const ROCK = "polygon(958px 700px, 975px 640px, 1000px 602px, 1070px 592px, 1130px 584px, 1190px 566px, 1290px 560px, 1390px 566px, 1432px 580px, 1450px 640px, 1500px 760px, 1520px 900px, 950px 900px)";
export const OnRock: React.FC<{ bg?: string; p?: Partial<PumaP>; f: number; m?: string; x?: number; dy?: number }> = ({ bg = "hail_fog", p, f, m = "snow", x = 1235, dy = 0 }) => <><SVG><Tone id={"or" + (p?.id ?? "")} m={m}><Puma id="orp" x={x} y={640 + dy} s={0.5} t={0} f={f} g={{ T: 1e5, D: 0, duty: 2, ph: [0, 0, 0, 0], lift: 0, k: 0 }} crouch={1} head={0.1} {...p} /></Tone></SVG><AbsoluteFill style={{ clipPath: ROCK }}><Bg bg={bg} /></AbsoluteFill></>;
// маска как вещь: x,y — центр
export const MaskIt: React.FC<{ x: number; y: number; s: number; r?: number; sq?: number; id: string; eyes?: boolean; back?: boolean }> = ({ x, y, s, r = 0, sq = 1, id, eyes, back }) => <g transform={`translate(${x} ${y}) scale(${s} ${s * sq}) rotate(${r})`}>{back ? <path d="M -252 -112 Q -262 70 -166 190 Q -76 256 0 258 Q 76 256 166 190 Q 262 70 252 -112 Q 120 -186 0 -178 Q -120 -186 -252 -112 Z M -150 4 Q -92 -44 -34 8 Q -92 44 -150 4 Z M 150 4 Q 92 -44 34 8 Q 92 44 150 4 Z" fillRule="evenodd" fill="#8d6b42" stroke={INK} strokeWidth={12} /> : <Mask id={id} claw={1} eyes={!!eyes} />}</g>;
// герой, наскоро переодетый в «Молчуна»: лохмы торчат из-под капюшона, накидка мала
export const Fake: React.FC<ActP & { bare?: boolean; hood?: boolean }> = ({ bare, hood, ...q }) => <Act {...q} w="hero" mask={bare ? undefined : <Mask id={q.id + "fm"} claw={1} tn={kv(q.tn, q.g, q.d ?? 10) * (1 - (q.walk ?? 0)) - 0.9 * (q.walk ?? 0)} />} hat={q.rear || (bare && !hood) ? undefined : <Hood />} over={<g><g transform="translate(0 26) scale(.88 .84)"><Poncho id={q.id + "fp"} w={wander(q.g, 6, 37) * 3 + (q.wind ?? 0) * 0.5} /></g><Neck /></g>} />;
// лежит на боку спиной к нам / лицом вниз: ноги вытянуты вправо
export const LyingN: React.FC<{ id: string; x: number; y: number; s: number; g: number; m?: string; ti?: number; k?: number; rear?: boolean; tn?: number; e?: E; fc?: Partial<Face> }> = ({ k = 1, ti = 34, rear = true, ...q }) => <Act {...q} w="N" sh={0} rear={rear} walk={1} pose={{ lean: -80 * k, drop: 262 * k, kl: [110, 936], kr: [130, 950] }} feet={{ l: [330, 10, -72], r: [300, 0, -76] }} handL={[-60, 120]} handR={[90, 210]} ti={ti} />;
// лежащее копьё/копьё в руке смотрит влево; Plume — дрожь после удара
export const quiver = (t: number, a = 10, d = 9) => t < 0 ? 0 : a * Math.exp(-t / d) * Math.cos(t * 1.9);
export const Flash: React.FC<{ g: number; a?: number; b?: number; len: number }> = ({ g, a = 6, b = 6, len }) => { const o = Math.max(1 - g / a, 1 - (len - g) / b); return o > 0 ? <AbsoluteFill style={{ background: "#fff4dc", opacity: cl(o) * 0.8 }} /> : null; };
// воспоминание: тёплая дымка по краям
export const Mem: React.FC = () => <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 90px rgba(255,240,208,.62)", background: "rgba(255,232,190,.10)" }} />;
export { Flurry, Hand, Puff };
export type { K, P, S, Cam };
