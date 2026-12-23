// «Остров с краш»: герои (со ступнями, лежат, сидят), позы, сборка кадров. База — набор «Что если…» (src/whatif/kit.tsx).
import React from "react";
import * as THREE from "three";
import { Avatar, Look, Pose, rbox } from "../rr/cast";
import { Actor, E, FOOT, Key, M, Mv, REST, SC, V2, V3, View, cl, mixP, stand } from "../whatif/kit";
import type { Box } from "../whatif/sets";
export * from "../whatif/kit";
export type { Box, Look, Pose };
export const PI = Math.PI;
export type Env = Omit<React.ComponentProps<typeof View>, "t" | "keys" | "children">;
export type Foot = 0 | 1 | 2; // босиком | кроссовок | нет ступни
export type An = Actor & { shoes?: [Foot, Foot]; sit?: boolean; lay?: boolean; side?: number; blush?: number; tears?: number; soot?: boolean; pale?: string; hk?: React.ReactNode; pitch?: number; noFeet?: boolean; air?: boolean; shoeC?: string };
export type Sc = { actors: An[]; node: React.ReactNode };
export const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o });
export const K = (a: number, b: number, p1: V3, l1: V3, p2: V3, l2: V3, f = 44): Key[] => [{ t: a, p: p1, l: l1, fov: f }, { t: b, p: p2, l: l2, fov: f }];
export const dist = (t: number, t0: number, v: number, r = 0.5) => { const x = t - t0; return x <= 0 ? 0 : x < r ? (v * x * x) / (2 * r) : v * (x - r / 2); };
export const tk = (t: number, a: number, b: number, x: Look["mouth"] = "smile"): Look["mouth"] => (t > a && t < b ? (Math.floor(t * 7) % 2 ? "o" : "flat") : x);
export const w2 = (t: number, a: number, b: number, r = 0.35) => E(t, a, a + r) * (1 - E(t, b - r, b)); // включить между a и b

// ---------- внешность (обоим по 20 лет) ----------
export const HERO: Look = { skin: "#e2ad86", hair: "#3a2a20", hairKind: "short", top: "#3d6fb8", top2: "#f2efe4", topKind: "hoodie", mouth: "smile", eyes: "dot" };
export const ALI: Look = { skin: "#f4cba8", hair: "#a8512c", hairKind: "pony", top: "#ffd166", top2: "#fff6e0", topKind: "sweater", mouth: "smile", eyes: "dot" };
export const MATES: Look[] = [
  { skin: "#c88b5e", hair: "#1c1a1a", hairKind: "short", top: "#2f8f5b", top2: "#f0e6c8", topKind: "bomber", mouth: "grin", eyes: "happy" },
  { skin: "#f3cfae", hair: "#e3b45a", hairKind: "bob", top: "#8a4fa8", top2: "#f2dff5", topKind: "sweater", mouth: "grin", eyes: "happy" },
  { skin: "#e8b08a", hair: "#5a3524", hairKind: "curly", top: "#f2663a", top2: "#ffffff", topKind: "hoodie", mouth: "open", eyes: "dot" },
  { skin: "#b57a52", hair: "#1e1a1a", hairKind: "pony", top: "#3fb0c0", top2: "#ffffff", topKind: "sweater", mouth: "smile", eyes: "dot" },
];
export const CAPT: Look = { skin: "#d99a70", hair: "#e6e6e2", hairKind: "short", beard: "mustache", hat: "capBack", hatC: "#f4f4f0", top: "#ffffff", top2: "#1d3f6a", topKind: "sweater", mouth: "flat", eyes: "dot" };
export const WAITR: Look = { skin: "#c98f63", hair: "#1e1a1a", hairKind: "short", glasses: "round", glassC: "#0c0d10", top: "#f4f6fa", top2: "#23262e", inner: "#23262e", topKind: "sweater", mouth: "smile", eyes: "dot" };
export const ADMIN: Look = { skin: "#eebf98", hair: "#4a2f20", hairKind: "short", top: "#fbfbf8", top2: "#c9ccd2", inner: "#fbfbf8", topKind: "denim", mouth: "smile", eyes: "dot" };
export const GRANNY: Look = { skin: "#f0c8a8", hair: "#dcdcd8", hairKind: "bob", glasses: "round", glassC: "#8a3a4a", top: "#9a7ab8", top2: "#f4ecff", topKind: "sweater", mouth: "flat", eyes: "wide", gaze: [0.5, -0.7] };

// ---------- тело ----------
const Shoe: React.FC<{ k: Foot; skin: string; c?: string }> = ({ k, skin, c = "#f4f4f0" }) => k === 2 ? null : k === 1 ? (
  <group><mesh position={[0, 0.03, 0.01]} geometry={rbox(0.205, 0.06, 0.4, 0.028)}><M c="#ffffff" /></mesh><mesh position={[0, 0.08, 0.06]} geometry={rbox(0.18, 0.1, 0.27, 0.045)}><M c={c} /></mesh><mesh position={[0, 0.125, -0.09]} geometry={rbox(0.18, 0.19, 0.19, 0.05)}><M c={c} /></mesh><mesh position={[0, 0.222, -0.09]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.062, 20]} /><M c="#33363f" /></mesh>
    <mesh position={[0, 0.07, 0.185]} geometry={rbox(0.17, 0.07, 0.06, 0.028)}><M c="#e0503a" /></mesh>{[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.142 + i * 0.012, 0.075 - i * 0.04]} rotation={[0.35, 0, 0]} geometry={rbox(0.11, 0.014, 0.018, 0.006)}><M c="#3a3f4a" /></mesh>)}{[-1, 1].map((k) => <mesh key={k} position={[k * 0.0915, 0.1, 0]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.006, 0.035, 0.16]} /><M c="#e0503a" /></mesh>)}</group>
) : (
  <group><mesh position={[0, 0.055, -0.03]} geometry={rbox(0.17, 0.11, 0.3, 0.05)}><M c={skin} r={0.6} /></mesh>{[-0.062, -0.022, 0.014, 0.046, 0.074].map((x, i) => <mesh key={i} position={[x, 0.045, 0.135 - i * 0.012]}><sphereGeometry args={[0.033 - i * 0.003, 12, 10]} /><M c={skin} r={0.6} /></mesh>)}</group>
);
export const Sneaker: React.FC<{ s?: number }> = ({ s = 1 }) => <group scale={s}><Shoe k={1} skin="#fff" /></group>;
export const OnHead: React.FC<{ P: Pose; children: React.ReactNode }> = ({ P: p, children }) => <group position={[0, 1.08, 0.02]} scale={1.3} rotation={[p.headPitch ?? 0, p.headTurn ?? 0, p.headTilt ?? 0, "YXZ"]}>{children}</group>;
const stub = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g; const o = rbox(0.62, 0.66, 0.6, 0.22), p = o.attributes.position, ix = o.index!, id: number[] = []; for (let i = 0; i < ix.count; i += 3) { const v = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (v.every((k) => p.getY(k) < -0.035)) id.push(...v); } g = o.clone(); g.setIndex(id); return g; }; })();
const AliHair: React.FC<{ L: Look }> = ({ L }) => <group>
  {[-1, 1].map((s) => <group key={s}><mesh position={[s * 0.315, -0.12, 0.05]} rotation={[0, 0, s * 0.06]} geometry={rbox(0.11, 0.62, 0.3, 0.05)}><M c={L.hair} /></mesh>
    {[0, 1].map((i) => <mesh key={i} position={[s * (0.175 + i * 0.025), 0.105 - i * 0.028, 0.315]} rotation={[0, 0, s * (-0.7 - i * 0.25)]} geometry={rbox(0.045, 0.014, 0.014, 0.006)}><M c="#1b1a22" /></mesh>)}</group>)}
  <mesh position={[0, -0.16, -0.24]} geometry={rbox(0.62, 0.7, 0.2, 0.09)}><M c={L.hair} /></mesh>
  <group position={[-0.36, 0.17, 0.16]} rotation={[0, -0.9, 0]}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.257) * 0.06, Math.sin(i * 1.257) * 0.06, 0]} scale={[1, 1, 0.4]}><sphereGeometry args={[0.046, 12, 8]} /><M c="#ff7fa8" /></mesh>)}<mesh position={[0, 0, 0.02]}><sphereGeometry args={[0.032, 10, 8]} /><M c="#ffe27a" /></mesh></group>
</group>;
// точка на скруглённой поверхности лица (голова 0.62×0.66×0.6, скругление 0.22) — пятна лежат на коже, а не висят перед ней
const onFace = (x: number, y: number, lift = 0): { p: V3; r: V3 } => { const ex = Math.sign(x) * Math.max(0, Math.abs(x) - 0.09), ey = Math.sign(y) * Math.max(0, Math.abs(y) - 0.11), ez = Math.sqrt(0.22 * 0.22 - ex * ex - ey * ey), k = lift / 0.22; return { p: [x + ex * k, y + ey * k, 0.08 + ez * (1 + k)], r: [-Math.asin(ey / 0.22), Math.atan2(ex, ez), 0] }; };
const SOOT: V3[] = [[-0.21, -0.08, 0.075], [0.2, -0.1, 0.08], [0.1, -0.21, 0.055], [-0.08, -0.22, 0.05], [0.25, 0.06, 0.045]];
export const Body: React.FC<{ a: An; t: number }> = ({ a, t }) => {
  const s = a.sc ?? SC, seed = a.id.length * 1.7 + a.id.charCodeAt(0) * 0.37, { amt, ph } = a.m, sw = Math.sin(ph) * amt, br = Math.sin(t * 1.9 + seed) * (1 - amt * 0.7);
  const blink = (t + seed) % 3.4 < 0.12 && a.L.eyes !== "happy" && a.L.eyes !== "wide", L = blink ? { ...a.L, eyes: "closed" as const } : a.L;
  const Q: Pose = { ...a.P, lh: [a.P.lh[0], a.P.lh[1] + br * 0.012, a.P.lh[2] + sw * 0.17], rh: [a.P.rh[0], a.P.rh[1] + br * 0.012, a.P.rh[2] - sw * 0.17] };
  const y = (a.y ?? 0) + (a.sit ? -0.1 : 0), isA = a.L.hair === ALI.hair, sh = a.shoes ?? [1, 1];
  const feet = !a.noFeet && [-1, 1].map((k, i) => { const st = Math.sin(ph + (k > 0 ? PI : 0)) * amt, up = Math.max(0, Math.cos(ph + (k > 0 ? PI : 0))) * amt * 0.09; return <group key={k} position={a.lay ? [k * 0.17, -0.66, 0.08] : [k * 0.17, a.sit ? 0.13 / s - FOOT : -FOOT + up / s, (a.sit ? 0.62 : 0.24) + st * 0.2]} rotation={a.sit ? [-1.0, 0, k * -0.12] : a.lay ? [-0.35, 0, k * -0.25] : [0, k * 0.12, 0]}><Shoe k={sh[i]} skin={a.L.skin} c={a.shoeC ?? (isA ? "#ff9ab0" : "#f4f4f0")} /></group>; });
  const fig = <group scale={[s, s * (1 + br * 0.004), s]}>
    <Avatar L={L} P={Q} t={0} still />{feet}{a.kids}
    <OnHead P={Q}>{a.L.hair === HERO.hair && <mesh geometry={stub()} scale={1.006}><meshStandardMaterial color="#3a2a20" transparent opacity={0.22} depthWrite={false} /></mesh>}{isA && <AliHair L={a.L} />}{a.hk}
      {(a.blush ?? 0) > 0 && [-1, 1].map((k) => <mesh key={k} position={[k * 0.19, -0.05, 0.292]} scale={[1.15, 0.75, 0.3]}><sphereGeometry args={[0.068, 16, 12]} /><meshStandardMaterial color="#ff4a58" transparent opacity={0.52 * (a.blush ?? 0)} depthWrite={false} /></mesh>)}
      {(a.tears ?? 0) > 0 && [-1, 1].map((k) => [0, 1].map((i) => { const u = (t * 0.7 + i * 0.5 + (k > 0 ? 0.2 : 0)) % 1; return <mesh key={k + "" + i} position={[k * 0.15, -0.02 - u * 0.22, 0.32]} scale={[1, 1.4, 0.6]}><sphereGeometry args={[0.022, 10, 8]} /><meshStandardMaterial color="#9fdcff" roughness={0.1} transparent opacity={(1 - u) * (a.tears ?? 0)} /></mesh>; }))}
      {a.soot && SOOT.map(([x, yy, r], i) => { const f = onFace(x, yy, -0.01); return <group key={i} position={f.p} rotation={f.r}><mesh scale={[1.25, 0.85, 0.34]}><sphereGeometry args={[r, 20, 14]} /><meshStandardMaterial color="#1a1614" transparent opacity={0.8} depthWrite={false} /></mesh></group>; })}
    </OnHead></group>;
  if (a.lay) return <group position={[a.m.p[0], y + 0.27, a.m.p[1]]} rotation={[0, a.m.ry, 0]}><group rotation={[-PI / 2, 0, 0]}><group rotation={[0, a.side ?? 0, 0]}>{fig}</group></group></group>;
  return <group position={[a.m.p[0], y, a.m.p[1]]} rotation={[0, a.m.ry, 0]}>
    {!a.air && <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.014 + (a.sit ? 0.1 : 0), 0]} userData={{ noShadow: true }}><circleGeometry args={[0.4, 28]} /><meshBasicMaterial color="#000" transparent opacity={0.24} depthWrite={false} /></mesh>}
    <group rotation={[amt * 0.05 + (a.pitch ?? 0), sw * 0.06, sw * 0.045 + (a.sway ?? 0)]}><group position={[0, FOOT * s, 0]}>{fig}</group></group>
  </group>;
};
export const ppl = (as: An[], t: number) => as.map((a) => <Body key={a.id} a={a} t={t} />);

// ---------- короткая запись актёра ----------
type O = Partial<Omit<An, "m" | "L" | "P">> & { p?: V2; ry?: number; m?: Mv; P?: Pose; mouth?: Look["mouth"]; eyes?: Look["eyes"]; gaze?: V2; L?: Look };
export const who = (id: string, L0: Look, o: O): An => { const { p = [0, 0], ry = 0, m, P: q = REST, mouth, eyes, gaze, L, ...r } = o; const l = { ...(L ?? L0) }; if (mouth) l.mouth = mouth; if (eyes) l.eyes = eyes; if (gaze) { l.gaze = gaze; l.eyes = "wide"; } return { id, m: m ?? stand(p, ry), P: q, L: l, ...r }; };
export const H = (o: O): An => who("hero", HERO, o);
export const A = (o: O): An => who("alisa", ALI, o);
// позы
export const SITP = P({ lh: [-0.42, -0.28, 0.42], rh: [0.42, -0.28, 0.42] });
export const HUGK = P({ lh: [-0.18, -0.12, 0.58], rh: [0.18, -0.12, 0.58], lr: -0.5, rr: 0.5 });
export const COLD = P({ lh: [-0.2, 0.12, 0.46], rh: [0.2, 0.16, 0.48], lr: -1.0, rr: 1.0 });
export const FACEP = P({ lh: [-0.17, 1.06, 0.56], rh: [0.17, 1.06, 0.56], lr: -0.12, rr: 0.12, lp: "wave", rp: "wave", headPitch: 0.15 });
export const GIGGLE = P({ lh: [-0.3, -0.1, 0.45], rh: [0.07, 0.86, 0.6], rr: 0.9, headTilt: -0.1 });
export const OPEN = P({ lh: [-0.62, 0.4, 0.38], rh: [0.62, 0.4, 0.38], lr: 0.6, rr: -0.6, lp: "wave", rp: "wave" });
export const HIPS = P({ lh: [-0.56, -0.2, 0.12], rh: [0.56, -0.2, 0.12], lr: 0.9, rr: -0.9 });
export const POINT = P({ rh: [0.55, 0.95, 0.4], rp: "point" });
export const HEARTP = P({ lh: [-0.1, 0.22, 0.46], rh: [0.12, 0.28, 0.47], lr: -0.7, rr: 0.7 });
export const SHRUG = P({ lh: [-0.7, 0.42, 0.3], rh: [0.7, 0.42, 0.3], lr: 0.95, rr: -0.95, lp: "wave", rp: "wave", headTilt: 0.16 });
export const LAYP = P({ lh: [-0.5, -0.1, 0.1], rh: [0.5, -0.1, 0.1] });
export const WAVE2 = (t: number, k = 1): Pose => P({ lh: [-0.6 - Math.sin(t * 9) * 0.12 * k, 1.25, 0.2], rh: [0.6 + Math.sin(t * 9 + 0.6) * 0.12 * k, 1.25, 0.2], lp: "wave", rp: "wave", lr: 0.2, rr: -0.2, headPitch: -0.12 });
export const PHN = P({ rh: [0.2, 0.3, 0.52], headPitch: 0.2 });
export { mixP, cl, stand };

// ---------- кадр ----------
export type Shot3 = { a: number; b: number; place: string; clock: number; obst: Box[]; world: (t: number) => Sc; keys: Key[]; env: Env; dir?: number; over?: (t: number) => React.ReactNode; flash?: boolean };
export const flatM = (c: string, two = false) => <meshStandardMaterial color={c} roughness={0.95} flatShading side={two ? THREE.DoubleSide : THREE.FrontSide} />;
