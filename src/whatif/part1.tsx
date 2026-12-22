// «Что если…», часть 1 (0:00–1:04): кофейня → вопрос → ночной фонарь → «вчера/сегодня» → улица → магазин.
// Озвучка пользователя: public/whatif/full/voice.mp3, тайминги full.voice.ts. Проверка столкновений: node scripts/whatif_check.mjs
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Look, Pose, rbox, torsoPts } from "../rr/cast";
import * as T from "../timur/tex";
import { VOICE } from "./full.voice";
import { Actor, B, E, FPS, Key, M, Mv, Person, REST, Shot, V2, V3, View, cl, ease, face, fr, go, lerp, lerp3, mixP, stand, toLocal, toWorld, turn } from "./kit";
import { Box, CAFE_OBST, Cafe, HALL_OBST, Hall, PaperCup, SHOP_OBST, STREET_OBST, Shop, Street, Wall, calPos } from "./sets";

export const P1_END = 64.6;
const W = VOICE.words.filter((w) => w.t < P1_END);
export const nrm = (w: string) => w.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d]/gu, "");
const PI = Math.PI;

// ---------- люди (все взрослые) ----------
export const HERO: Look = { skin: "#e2ad86", hair: "#3a2a20", hairKind: "short", beard: "stubble", top: "#3d6fb8", top2: "#f2efe4", topKind: "hoodie", mouth: "smile", eyes: "dot" };
export const BARISTA: Look = { skin: "#f0c4a0", hair: "#6a3a22", hairKind: "pony", top: "#f1ebe1", top2: "#d9cbb6", topKind: "sweater", mouth: "smile", eyes: "dot" };
export const GIRL: Look = { skin: "#d9a07a", hair: "#1e1a1a", hairKind: "bob", top: "#c75b8a", top2: "#f6d36b", inner: "#ffffff", topKind: "denim", mouth: "flat", eyes: "dot" };
export const MAN: Look = { skin: "#e8b08a", hair: "#7a7470", hairKind: "short", beard: "mustache", top: "#5a6170", top2: "#c9ccd2", topKind: "sweater", mouth: "flat", eyes: "dot" };
export const RED: Look = { skin: "#f6d3b8", hair: "#c8552a", hairKind: "curly", top: "#3f8f7c", top2: "#f4efe6", topKind: "sweater", mouth: "flat", eyes: "dot" };
export const LENA: Look = { skin: "#f3cfae", hair: "#e3b45a", hairKind: "bob", top: "#8a4fa8", top2: "#f2dff5", topKind: "sweater", mouth: "smile", eyes: "dot" };
export const RUNNER: Look = { skin: "#c88b5e", hair: "#2b1d18", hairKind: "pony", top: "#f2663a", top2: "#ffffff", topKind: "bomber", mouth: "flat", eyes: "dot" };
export const UMBR: Look = { skin: "#f0c4a0", hair: "#5a3a6a", hairKind: "bob", top: "#d9b13e", top2: "#fff4d6", topKind: "sweater", glasses: "square", glassC: "#8a3a4a", mouth: "smile", eyes: "dot" };
export const CASH: Look = { skin: "#eab890", hair: "#d8a24a", hairKind: "pony", top: "#d8574a", top2: "#ffffff", topKind: "sweater", mouth: "smile", eyes: "dot" };
export const G2: Look = { skin: "#b57a52", hair: "#1e1a1a", hairKind: "pony", top: "#f0b43a", top2: "#ffffff", topKind: "hoodie", mouth: "flat", eyes: "dot" };
export const talk = (t: number, a: number, b: number, idle: Look["mouth"]): Look["mouth"] => (t > a && t < b ? (Math.floor(t * 7) % 2 ? "o" : "flat") : idle);
export const SCARE: Partial<Look> = { eyes: "wide", mouth: "o", gaze: [0, 0] };
// позы
export const HOLD: Pose = { ...REST, rh: [0.4, 0.28, 0.42] };
export const PHONE: Pose = { ...REST, rh: [0.2, 0.3, 0.52] };
export const HUG: Pose = { lh: [-0.17, -0.12, 0.46], rh: [0.17, -0.16, 0.46], lr: -0.5, rr: 0.5, lp: "rest", rp: "rest" };
export const SHRUG: Pose = { lh: [-0.7, 0.42, 0.3], rh: [0.7, 0.42, 0.3], lr: 0.95, rr: -0.95, lp: "wave", rp: "wave", headTilt: 0.16 };
export const HIDE: Pose = { lh: [-0.17, 1.1, 0.54], rh: [0.17, 1.1, 0.54], lr: -0.12, rr: 0.12, lp: "wave", rp: "wave" };
export const shiver = (t: number, a: number, b: number) => Math.sin((t - a) * 15) * 0.011 * E(t, a, a + 0.5) * (1 - E(t, b - 0.3, b)); // мягкая дрожь
export const Smart: React.FC<{ p: V3; off?: boolean }> = ({ p, off }) => <group position={[p[0], p[1] + 0.12, p[2] + 0.06]} rotation={[-0.5, 0, 0]}><mesh geometry={rbox(0.18, 0.34, 0.03, 0.03)}><M c="#16171b" r={0.3} /></mesh><mesh position={[0, 0, -0.017]} rotation={[0, PI, 0]}><planeGeometry args={[0.15, 0.3]} /><meshBasicMaterial color={off ? "#0b0d10" : "#b8d0ff"} /></mesh><mesh position={[0, 0, 0.017]}><planeGeometry args={[0.15, 0.3]} /><meshBasicMaterial color={off ? "#0b0d10" : "#b8d0ff"} /></mesh></group>;
const aproneGeo = (y0: number, y1: number, half: number) => { const pts = torsoPts.filter((p) => p.y >= y0 && p.y <= y1).map((p) => new THREE.Vector2(p.x + 0.035, p.y)); const g = new THREE.LatheGeometry(pts, 24, -half, half * 2); g.scale(1, 1, 0.76); return g; };
const AP1 = aproneGeo(-0.6, 0.02, 1.0), AP2 = aproneGeo(0.0, 0.36, 0.5), AP3 = aproneGeo(-0.04, 0.05, Math.PI);
const ApronC: React.FC<{ c?: string }> = ({ c = "#7a4b2e" }) => <group>{[AP1, AP2, AP3].map((g, i) => <mesh key={i} geometry={g}><M c={i === 2 ? "#5a3520" : c} two /></mesh>)}{[-1, 1].map((k) => <mesh key={k} position={[k * 0.13, 0.42, 0.27]} rotation={[-0.75, 0, k * -0.2]} geometry={rbox(0.05, 0.24, 0.02, 0.008)}><M c={c} /></mesh>)}</group>;
const Apron = <ApronC />;

export type Sc = { actors: Actor[]; node: React.ReactNode };
export type ShotDef = { a: number; b: number; place: string; clock: number; obst: Box[]; world: (t: number) => Sc; keys: Key[]; env: Omit<React.ComponentProps<typeof View>, "t" | "keys" | "children">; dir?: number };
const draw = (as: Actor[], t: number) => as.map((a) => <Person key={a.id} a={a} t={t} />);

// ================= кофейня =================
const HC: V2 = [0.1, -0.2], GQ: V2 = [0.95, 0.75], MQ: V2 = [1.75, 1.65];
export const ENV_IN = { sun: [-7, 5, 2.5] as V3, fog: ["#3a2a20", 10, 22] as [string, number, number] };
export const cafe = (t: number): Sc => {
  const hIn = go(t, [[4.9, 1.6], [3.4, 1.55], [1.2, 0.35], HC], -0.9, 2.35, -PI / 2, PI, 0, 0.45);
  const hm: Mv = t < 2.6 ? hIn : stand(HC, turn(t, PI, face(HC, GQ), 11.0, 11.75));
  if (t > 13.2) hm.ry = turn(t, face(HC, GQ), face(HC, MQ), 13.2, 13.9);
  if (t > 16.2) hm.ry = turn(t, face(HC, MQ), -0.35, 16.0, 17.2);
  const hero: Actor = { id: "hero", m: hm, P: t > 6.6 && t < 11 ? mixP(REST, { ...REST, rh: [0.4, 0.2, 0.45] }, E(t, 6.6, 7.2)) : t > 14 ? mixP(REST, { ...REST, lh: [-0.5, 0.15, 0.4], rh: [0.5, 0.15, 0.4], lp: "wave", rp: "wave", lr: 0.6, rr: -0.6 }, E(t, 16.6, 17.2)) : REST,
    L: { ...HERO, mouth: t < 3.6 ? talk(t, 2.4, 3.5, "smile") : t < 6.6 ? "smile" : t < 16 ? "o" : "flat", eyes: t > 6.8 && t < 16 ? "wide" : "dot" } };
  // бариста: машина → поворот → замерла → фартук → бегом в «Персонал» (в обход стойки)
  const BP: V2 = [-0.3, -1.95];
  const run = go(t, [BP, [1.0, -1.95], [2.1, -2.25], [2.6, -3.1], [2.6, -5.2]], 10.45, 12.5, 0, PI, 0.35, 0);
  const bm = t < 10.2 ? stand(BP, turn(t, PI, 0.18, 4.2, 5.15)) : run;
  const cupOn = t < 7.72;
  const bP = t < 4.2 ? mixP({ ...REST, lh: [-0.2, 0.2, 0.5], rh: [0.25, 0.25 + Math.sin(t * 3) * 0.03, 0.5] }, HOLD, E(t, 3.6, 4.2)) : mixP(mixP(HOLD, { ...REST, rh: [0.45, 0.2, 0.42] }, E(t, 7.6, 7.9)), HUG, E(t, 9.2, 9.95));
  const bar: Actor = { id: "barista", m: bm, P: bP, sway: shiver(t, 6.5, 9.4), L: { ...BARISTA, ...(t > 5.35 ? { eyes: "wide" as const } : {}), mouth: t < 5.35 ? "smile" : t < 6.45 ? "flat" : "o" },
    kids: <>{Apron}{cupOn && <group position={[bP.rh[0], bP.rh[1] + 0.13, bP.rh[2] + 0.07]} scale={1.25}><PaperCup /></group>}</> };
  // стакан: выскользнул → упал → покатился
  const h0 = toWorld({ m: stand(BP, 0.18) }, [0.4, 0.41, 0.49]), k = cl(t, 7.72, 8.3), roll = E(t, 8.3, 9.0);
  const cup: V3 = [lerp(h0[0], h0[0] + 0.12, k) + roll * 0.16, lerp(h0[1], 0.055, k * k) + Math.sin(PI * cl(t, 8.3, 8.55)) * 0.07, lerp(h0[2], h0[2] + 0.04, k)];
  const spl = cl(t, 8.3, 8.75), pud = ease(cl(t, 8.32, 9.1));
  // девушка входит следом, встаёт в очередь, видит его и уходит в обход мужчины
  const gm = t < 11 ? go(t, [[6.1, 1.6], [4.0, 1.6], [2.2, 1.35], GQ], -0.9, 3.4, -PI / 2, face(GQ, HC), 0, 0.4)
    : go(t, [GQ, [1.8, 0.75], [2.7, 1.05], [3.5, 1.6], [6.2, 1.6]], 12.75, 14.35, face(GQ, HC), PI / 2, 0.35, 0);
  const sees = t > 12.15;
  const gP = mixP(PHONE, HUG, E(t, 12.3, 12.75));
  const girl: Actor = { id: "girl", m: gm, P: gP, sway: shiver(t, 12.2, 12.9), L: { ...GIRL, ...(sees ? SCARE : {}) }, kids: t < 12.3 ? <Smart p={gP.rh} /> : undefined };
  const mm = go(t, [[7.4, 1.6], [4.6, 1.6], [3.2, 1.6], MQ], -0.6, 4.6, -PI / 2, face(MQ, HC), 0, 0.4);
  const sh = E(t, 14.45, 15.0) * (1 - E(t, 15.7, 16.4));
  const man: Actor = { id: "man", m: mm, sc: 0.8, P: mixP(REST, SHRUG, sh), L: MAN };
  const actors = [hero, bar, girl, man].filter((a) => !(a.id === "barista" && t > 12.5) && !(a.id === "girl" && t > 14.35));
  const front = t < 9 ? 1 - E(t, 4.4, 5.4) : E(t, 12.9, 13.5) * (1 - E(t, 14.5, 15.4)), staff = E(t, 10.6, 11.2) * (1 - E(t, 12.5, 13.1));
  return { actors, node: <Cafe t={t} over={cl(t, 6.4, 8.2)} glug={cl(t, 12.2, 13.5)} front={front} staff={staff}>
    {draw(actors, t)}
    {!cupOn && t < 16 && <group position={cup} rotation={[k * 1.57, roll * 1.2, k * 0.5]} scale={1.05}><PaperCup /></group>}
    {pud > 0 && t < 16 && <mesh rotation={[-PI / 2, 0, 0]} position={[h0[0] + 0.05, 0.014, h0[2] + 0.02]} scale={[0.32 * pud, 0.2 * pud, 1]} userData={{ noShadow: true }}><circleGeometry args={[1, 30]} /><meshStandardMaterial color="#5a341c" roughness={0.12} /></mesh>}
    {spl > 0 && spl < 1 && Array.from({ length: 9 }, (_, i) => { const a = i * 0.7, r = 0.12 + T.rnd(i) * 0.22; return <mesh key={i} position={[h0[0] + 0.12 + Math.cos(a) * r * spl, 0.04 + Math.sin(PI * spl) * (0.12 + T.rnd(i + 9) * 0.2), h0[2] + Math.sin(a) * r * spl]}><sphereGeometry args={[0.018, 8, 6]} /><M c="#6b3e22" r={0.2} /></mesh>; })}
  </Cafe> };
};
// «Ты остался без кофе»: переворачивает пустой стакан, капает последняя капля
const cafeEmpty = (t: number): Sc => {
  const up = E(t, 37.9, 38.6), P = mixP(HOLD, { ...REST, rh: [0.34, 0.62, 0.62] }, up);
  const hero: Actor = { id: "hero", m: stand(HC, PI), P: { ...P, headTilt: 0.12 * up }, L: { ...HERO, mouth: "flat" },
    kids: <group position={[P.rh[0] - 0.02, P.rh[1] + 0.13, P.rh[2] + 0.07]} rotation={[0, 0, up * 2.9]} scale={1.25}><mesh><cylinderGeometry args={[0.055, 0.042, 0.14, 20]} /><M c="#f4efe6" /></mesh><mesh><cylinderGeometry args={[0.056, 0.05, 0.05, 20, 1, true]} /><M c="#7a4b2e" /></mesh></group> };
  const man: Actor = { id: "man", m: stand(MQ, face(MQ, HC)), sc: 0.8, P: REST, L: MAN };
  const c = toWorld(hero, [P.rh[0], P.rh[1] + 0.02, P.rh[2] + 0.07]), d = cl(t, 38.95, 39.35);
  const actors = [hero, man];
  return { actors, node: <Cafe t={t} over={1} glug={0} front={0} staff={0}>{draw(actors, t)}{d > 0 && d < 1 && <mesh position={[c[0], lerp(c[1], 0.66, d * d), c[2]]} scale={[1, 1.5, 1]}><sphereGeometry args={[0.022, 12, 10]} /><M c="#6b3e22" r={0.15} /></mesh>}</Cafe> };
};

// ================= коридор: не успевает добежать =================
const hall = (t: number): Sc => {
  const m = go(t, [[0.1, 1.6], [-0.05, -1.5], [-0.15, -5.0]], 18.9, 20.95, PI, 0, 0.15, 0.3);
  if (t > 20.95) m.ry = turn(t, PI, 0.12, 21.0, 21.8); else m.ry = t < 20.4 ? m.ry : PI;
  const bar: Actor = { id: "barista", m, P: HUG, sway: shiver(t, 21.0, 22.6), L: { ...BARISTA, ...SCARE }, kids: Apron };
  return { actors: [bar], node: <Hall glug={cl(t, 20.9, 22.3)}>{draw([bar], t)}</Hall> };
};

// ================= «не от страха, не от смеха» =================
const A1: V2 = [-0.75, 0.1], A2: V2 = [0.75, 0.1];
const trio = (mode: 0 | 1 | 2) => (t: number): Sc => {
  const BOO: Pose = { lh: [-0.72, 0.85, 0.3], rh: [0.72, 0.85 + Math.sin(t * 6) * 0.04, 0.4], lr: 0.25, rr: -0.25, lp: "wave", rp: "wave", headTilt: Math.sin(t * 4) * 0.06 };
  const hero: Actor = { id: "hero", m: stand(A1, PI / 2 - 0.3), P: mode === 0 ? mixP(REST, BOO, E(t, 21.8, 22.25)) : mode === 1 ? { ...REST, lh: [-0.58, 0.35 + Math.sin(t * 7) * 0.12, 0.35], rh: [0.58, 0.35 - Math.sin(t * 7) * 0.12, 0.35], lp: "wave", rp: "wave", headTilt: Math.sin(t * 5) * 0.12 } : REST,
    L: { ...HERO, mouth: mode === 0 ? "open" : mode === 1 ? "grin" : "smile", eyes: mode === 0 ? "wide" : mode === 1 ? "happy" : "dot" },
    kids: mode === 1 ? <group position={[0, 1.08, 0.02]} rotation={[0, 0, Math.sin(t * 5) * 0.12]}><mesh position={[0, -0.01, 0.47]}><sphereGeometry args={[0.1, 18, 14]} /><M c="#e8302a" r={0.3} /></mesh><mesh position={[0, 0.66, 0]}><coneGeometry args={[0.2, 0.48, 24]} /><M c="#f2c43a" /></mesh><mesh position={[0, 0.92, 0]}><icosahedronGeometry args={[0.07, 1]} /><M c="#ff6f91" /></mesh></group> : undefined };
  const gm = mode === 2 ? go(t, [A2, [1.6, 0.35], [4, 0.2], [9, 0.1]], 25.15, 27.6, -PI / 2 + 0.3, PI / 2, 0.3, 0) : stand(A2, -PI / 2 + 0.3);
  const sees = mode === 2 && t > 24.55;
  const g: Actor = { id: "g2", m: gm, P: mode === 2 ? mixP(REST, HUG, E(t, 24.7, 25.2)) : REST, sway: mode === 2 ? shiver(t, 24.6, 25.4) : 0,
    L: { ...G2, ...(sees ? SCARE : mode === 1 ? { eyes: "happy" as const, mouth: "open" as const } : mode === 0 ? { eyes: "dot" as const, mouth: "flat" as const } : { mouth: "smile" as const }) } };
  return { actors: [hero, g], node: <Street t={t} night={mode === 0}>{draw([hero, g], t)}{mode === 0 && <pointLight position={[-0.45, 0.75, 0.75]} color="#8affc0" intensity={2.2} distance={3} decay={1.6} />}{mode === 0 && <pointLight position={[0.8, 2.3, 1.3]} color="#ffd9a0" intensity={3} distance={4} decay={1.6} />}</Street> };
};
export const ENV_DAY = { sun: [5, 9, 7] as V3, sunC: "#fff0cf", sunI: 2.3, sky: "#dff0ff", ground: "#a08a70", amb: 1.15, bg: "#9ccbea", fog: ["#dfe6ea", 22, 62] as [string, number, number] };
export const ENV_NIGHT = { sun: [-4, 8, 6] as V3, sunC: "#7f98d8", sunI: 0.5, sky: "#5a6c9c", ground: "#2a2430", amb: 0.65, bg: "#0b1024", fog: ["#141a34", 14, 48] as [string, number, number] };

// ================= календарь =================
const calendar = (t: number): Sc => {
  const days = t < 28.2 ? E(t, 27.7, 28.25) : 1 + 6 * cl(t, 28.65, 29.25);
  const d = Math.min(6, Math.max(0, days - 0.5)), cp = calPos(0);
  const x = lerp(-0.95, -0.5, E(t, 28.5, 29.3));
  const m: Mv = { p: [x, -0.28], ry: PI - 0.45, amt: 0.35 * Math.sin(PI * cl(t, 28.5, 29.3)), ph: (t - 28.5) * 7 };
  const base = { m };
  const tip: V3 = [cp[0] + d * 0.12, cp[1] - 0.13 + Math.sin(t * 22) * 0.012 * (t > 27.7 ? 1 : 0), -0.84];
  const lh = lerp3([-0.52, 0, 0.22], toLocal(base, tip), E(t, 26.3, 27.3));
  const hero: Actor = { id: "hero", m, P: { ...REST, lh, lr: 0, headTurn: 0 }, L: { ...HERO, mouth: "flat" }, kids: <mesh position={[lh[0], lh[1] + 0.14, lh[2] + 0.03]} rotation={[0.35, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.2, 10]} /><M c="#d81f1f" /></mesh> };
  // метка зеркально: в позе «к стене» левая кисть оказывается справа
  return { actors: [hero], node: <Wall days={days}>{draw([hero], t)}</Wall> };
};

// ================= ночь под фонарём (будущее) =================
const N1: V2 = [-3.65, -0.35], N2: V2 = [-2.2, -0.35];
export const WRAP = (() => { const w = 0.43, d = 0.45, q = 0.22, h = new THREE.Shape(); h.moveTo(-w + q, -d); h.lineTo(w - q, -d); h.quadraticCurveTo(w, -d, w, -d + q); h.lineTo(w, d - q); h.quadraticCurveTo(w, d, w - q, d); h.lineTo(-w + q, d); h.quadraticCurveTo(-w, d, -w, d - q); h.lineTo(-w, -d + q); h.quadraticCurveTo(-w, -d, -w + q, -d); const g = new THREE.ExtrudeGeometry(h, { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -0.05); g.rotateX(-PI / 2); return g; })();
export const WRAPS = [[0.03, 0.05, 0.94], [-0.03, -0.04, 1], [0.02, 0.05, 1.03], [-0.03, -0.05, 1.03], [0.03, 0.04, 1.01], [0, -0.03, 0.96]];
export const night = (t: number): Sc => {
  const up = E(t, 30.9, 31.9), slip = E(t, 35.4, 36.2);
  const P = mixP(REST, { lh: [-0.42, 0.92 - slip * 0.08, 0.36], rh: [0.42, 0.92 - slip * 0.08, 0.36], lr: -0.25, rr: 0.25, lp: "rest", rp: "rest" }, up);
  const hero: Actor = { id: "hero", m: stand(N1, PI / 2), P, L: { ...HERO, mouth: "flat", eyes: "closed" },
    kids: <group position={[0, 1.06 - slip * 0.1, 0.04]}>{WRAPS.map((w, i) => <mesh key={i} position={[0, -0.27 + i * 0.108, 0.01]} rotation={[w[0], 0, w[1]]} scale={[w[2], 1, w[2]]} geometry={WRAP}><M c={i % 2 ? "#fbf7ee" : "#e6ddcb"} r={1} /></mesh>)}<mesh position={[0.05, 0, -0.52]} rotation={[0, 0, 0.5]} geometry={rbox(0.34, 0.12, 0.1, 0.05)}><M c="#efe8da" /></mesh></group> };
  const lena: Actor = { id: "lena", m: stand(N2, -PI / 2), sc: 0.76, P: { ...REST, lh: [-0.18, 0.02, 0.42], rh: [0.18, 0.02, 0.42] }, L: LENA };
  return { actors: [hero, lena], node: <Street t={t} night>{draw([hero, lena], t)}<spotLight position={[-3, 2.6, -0.85]} target-position={[-3, 0, -0.3]} angle={1.15} penumbra={0.7} color="#ffd08a" intensity={14} distance={7} decay={1.4} /><pointLight position={[-2.6, 1.9, 1.0]} color="#ffc98a" intensity={2.6} distance={5} decay={1.5} /><pointLight position={[-2.9, 1.5, 1.6]} color="#ffdcb0" intensity={5} distance={5} decay={1.4} />
    <mesh position={[-3, 1.3, -0.9]} userData={{ noShadow: true }}><coneGeometry args={[1.25, 2.6, 32, 1, true]} /><meshBasicMaterial color="#ffd99a" transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} /></mesh></Street> };
};

// ================= вчера / сегодня =================
const HY: V2 = [0, -1.05];
const yesterday = (t: number): Sc => {
  const wv = E(t, 43.6, 44.1) * (1 - E(t, 45.7, 46.2));
  const hero: Actor = { id: "hero", m: stand(HY, 0.05), P: mixP(REST, { ...REST, rh: [0.62, 0.95, 0.28], rr: -0.25 + Math.sin(t * 7) * 0.22, rp: "wave" }, wv), L: { ...HERO, mouth: t > 45.6 ? "flat" : "smile" } };
  const w = (id: string, L: Look, from: number, to: number, z: number, a: number, b: number): Actor => { const m = go(t, [[from, z], [(from + to) / 2, z + 0.04], [to, z]], a, b, from < to ? PI / 2 : -PI / 2, from < to ? PI / 2 : -PI / 2, 0, 0); return { id, m, P: PHONE, L, kids: <Smart p={PHONE.rh} /> }; };
  const actors = [hero, w("girl", GIRL, -5.4, 6.6, 0.15, 40.6, 48.6), w("red", RED, 7.2, -6.2, 1.05, 41.2, 49.6), w("g2", G2, -7.6, 5.2, 0.15, 42.6, 51)];
  return { actors, node: <Street t={t}>{draw(actors, t)}</Street> };
};
const today = (pov: boolean) => (t: number): Sc => {
  const hero: Actor = { id: "hero", m: stand(HY, 0.05), P: mixP(REST, HIDE, E(t, 47.75, 48.35)), L: { ...HERO, mouth: "o", eyes: "wide" } };
  const w = (id: string, L: Look, p: V2, ry: number, d: number): Actor => ({ id, m: stand(p, turn(t, ry, face(p, HY), 46.4 + d, 46.95 + d)), P: PHONE, L: { ...L, ...(t > 46.85 + d ? { eyes: "wide" as const, mouth: "o" as const } : {}) }, kids: <Smart p={PHONE.rh} /> });
  const actors = [...(pov ? [] : [hero]), w("girl", GIRL, [-1.55, 0.9], PI / 2, 0), w("red", RED, [0.05, 1.25], -PI / 2, 0.08), w("g2", G2, [1.6, 0.9], PI / 2, 0.04)];
  return { actors, node: <Street t={t}>{draw(actors, t)}</Street> };
};

// ================= бегунья =================
const runner = (t: number): Sc => {
  const hm = go(t, [[0, -3.4], [0, -1.5], [0.35, -0.35], [1.5, 0.05]], 48.9, 51.2, 0, PI / 2, 0.2, 0.4);
  const hero: Actor = { id: "hero", m: hm, P: REST, L: { ...HERO, mouth: t > 53.2 ? "o" : "smile", eyes: t > 53.2 ? "wide" : "dot" } };
  const S: V2 = [4.1, 0.15];
  const rm = t < 53 ? go(t, [[13, 0.4], [8, 0.3], S], 49.0, 52.3, -PI / 2, -PI / 2, 0, 0.35) : go(t, [S, [4.6, 0.3], [6.2, 0.3], [24, 0.3]], 53.35, 57.0, -PI / 2, PI / 2, 0.35, 0);
  const R: Pose = { ...REST, lh: [-0.45, 0.22, 0.3], rh: [0.45, 0.22, 0.3] };
  const run: Actor = { id: "runner", m: rm, P: R, sway: shiver(t, 52.7, 53.6), L: { ...RUNNER, ...(t > 52.6 ? SCARE : {}) }, kids: <mesh position={[0, 1.27, 0.02]} rotation={[-0.08, 0, 0]} geometry={rbox(0.86, 0.09, 0.84, 0.04)}><M c="#ffffff" /></mesh> };
  const actors = [hero, run];
  return { actors, node: <Street t={t} door={E(t, 48.7, 49.3) * (1 - E(t, 50.9, 51.8))}>{draw(actors, t)}
    {Array.from({ length: 10 }, (_, i) => { const t0 = 53.75 + i * 0.13, k = cl(t, t0, t0 + 0.8), x = go(t0, [S, [4.6, 0.3], [6.2, 0.3], [24, 0.3]], 53.35, 57.0, 0, 0, 0.35, 0).p; return k > 0 && k < 1 ? <mesh key={i} position={[x[0] - 0.3, 0.1 + k * 0.3, x[1] + (T.rnd(i) - 0.5) * 0.4]} scale={0.1 + k * 0.22} userData={{ noShadow: true }}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#efe6d6" transparent opacity={0.7 * (1 - k)} depthWrite={false} /></mesh> : null; })}
  </Street> };
};

// ================= женщина с зонтом =================
const umbrella = (t: number): Sc => {
  const palm = E(t, 58.3, 58.8);
  const hero: Actor = { id: "hero", m: stand([-0.85, 0.1], PI / 2 - 0.25), P: mixP(REST, { ...REST, rh: [0.5, 0.5, 0.6], rr: -1.35, rp: "wave", headTilt: 0.1 }, palm), L: { ...HERO, mouth: t > 57.6 ? "flat" : "smile" } };
  const m = go(t, [[4.6, 0.0], [2.6, 0.05], [1.35, 0.1]], 54.9, 57.0, -PI / 2, -PI / 2 + 0.2, 0, 0.45);
  const tilt = E(t, 57.15, 57.8), sl = E(t, 57.6, 58.05), h: V3 = lerp3([0.42, 0.42, 0.42], [0.12, 0.86, 0.58], E(t, 57.05, 57.6));
  const wom: Actor = { id: "umbr", m, P: { ...REST, rh: h, lh: lerp3([-0.52, 0, 0.22], [-0.12, 0.66, 0.52], tilt) }, L: { ...UMBR, ...(t > 56.85 ? SCARE : {}) },
    kids: <group position={[h[0], h[1], h[2] + 0.02]} rotation={[tilt * 1.42, 0, -0.12 * (1 - tilt)]}>
      <mesh position={[0, lerp(0.5, 0.0, sl), 0]}><cylinderGeometry args={[0.018, 0.018, 1.5, 10]} /><M c="#5a3a28" /></mesh>
      <group position={[0, lerp(1.2, 0.5, sl), 0]}>{Array.from({ length: 8 }, (_, i) => <mesh key={i}><coneGeometry args={[0.98, 0.42, 3, 1, true, (i * PI) / 4, PI / 4]} /><M c={i % 2 ? "#ffffff" : "#e8484a"} two /></mesh>)}<mesh position={[0, 0.26, 0]}><coneGeometry args={[0.025, 0.12, 10]} /><M c="#5a3a28" /></mesh></group>
    </group> };
  return { actors: [hero, wom], node: <Street t={t}>{draw([hero, wom], t)}</Street> };
};

// ================= магазин =================
const shop = (t: number): Sc => {
  const HS: V2 = [0.45, 0.05], CS: V2 = [0.2, -1.95];
  const run = go(t, [CS, [-0.9, -2.0], [-1.75, -2.5], [-1.9, -3.2], [-1.9, -4.7]], 62.0, 63.9, 0.1, PI, 0.3, 0);
  const flip = E(t, 61.35, 61.85);
  const arm = E(t, 60.95, 61.35) * (1 - E(t, 61.85, 62.15));
  const cm = t < 61.7 ? stand(CS, 0.1) : run;
  const sign = toLocal({ m: stand(CS, 0.1) }, [-0.22, 0.98, -1.02]);
  const cash: Actor = { id: "cash", m: cm, sway: shiver(t, 60.7, 62.1), P: mixP(mixP({ ...REST, lh: [-0.25, 0.25, 0.48], rh: [0.3, 0.25, 0.48] }, { ...REST, lh: [sign[0], sign[1], sign[2]], rh: [0.3, 0.25, 0.48] }, arm), HUG, E(t, 61.95, 62.35)),
    L: { ...CASH, ...(t > 60.6 ? SCARE : {}), mouth: t > 61.3 && t < 62.1 ? "open" : t > 60.6 ? "o" : "smile" }, kids: <ApronC c="#3f6f9a" /> };
  const hrs = ease(cl(t, 63.15, 64.45)) * 3;
  const sg = E(t, 63.2, 64.0);
  const hero: Actor = { id: "hero", m: stand(HS, PI + 0.06), P: mixP(REST, { ...REST, lh: [-0.3, 0.12, 0.46], rh: [0.3, 0.12, 0.46], headTilt: 0.12 }, sg), L: { ...HERO, mouth: t > 61 ? "flat" : "smile", eyes: t > 61.2 && t < 63 ? "wide" : "dot" } };
  const actors = [hero, cash].filter((a) => a.id !== "cash" || t < 63.9);
  return { actors, node: <Shop back={E(t, 62.1, 62.7) * (1 - E(t, 63.6, 64.1))} flip={flip} hour={9 + hrs} dusk={0}>{draw(actors, t)}<pointLight position={[0.3, 2.4, -0.6]} color="#ffffff" intensity={5} distance={6} decay={1.6} /></Shop> };
};
export const ENV_SHOP = { sun: [-3, 6, 5] as V3, sunC: "#ffffff", sunI: 1.3, sky: "#f4fbff", ground: "#9aa4a8", amb: 1.25, bg: "#dfe7e4" };
export const ENV_HOME = { sun: [-3, 5, 5] as V3, sunC: "#ffdca8", sunI: 1.9, sky: "#fff0dc", ground: "#6a5040", amb: 0.95, bg: "#33444e" };
const ENV_HALL = { sun: [1, 6, 5] as V3, sunC: "#ffffff", sunI: 0.5, sky: "#f0fff8", ground: "#5a6a60", amb: 0.8, bg: "#22302c" };

export const hm = (h: number, m: number) => h * 3600 + m * 60;
const CAF = { obst: CAFE_OBST, env: ENV_IN, place: "КОФЕЙНЯ «ЗЁРНЫШКО»", clock: hm(8, 0), world: cafe };
const ST = { obst: STREET_OBST, env: ENV_DAY };
export const SHOTS: ShotDef[] = [
  { ...CAF, a: 0, b: 2.35, keys: [{ t: 0, p: [-2.1, 1.75, 2.7], l: [2.2, 0.85, 0.5], fov: 46 }, { t: 2.35, p: [-1.7, 1.6, 2.1], l: [0.7, 0.95, -0.4], fov: 45 }] },
  { ...CAF, a: 2.35, b: 3.55, keys: [{ t: 2.3, p: [-0.95, 1.7, 0.75], l: [-0.2, 1.05, -1.95], fov: 42 }, { t: 3.6, p: [-0.88, 1.65, 0.5], l: [-0.25, 1.1, -1.95], fov: 40 }] },
  { ...CAF, a: 3.55, b: 7.5, dir: -1, keys: [{ t: 3.55, p: [-0.74, 1.35, -0.35], l: [-0.55, 1.1, -1.95], fov: 50 }, { t: 6.3, p: [-0.7, 1.33, -0.45], l: [-0.55, 1.13, -1.95], fov: 47 }, { t: 6.95, p: [-0.68, 1.3, -0.72], l: [-0.58, 1.16, -1.95], fov: 45 }, { t: 7.5, p: [-0.7, 1.29, -0.76], l: [-0.6, 1.15, -1.95], fov: 44 }] },
  { ...CAF, a: 7.5, b: 9.15, keys: [{ t: 7.45, p: [1.4, 0.85, -1.62], l: [-0.1, 0.78, -1.85], fov: 58 }, { t: 8.3, p: [1.25, 0.62, -1.6], l: [0.0, 0.3, -1.75], fov: 56 }, { t: 9.2, p: [1.15, 0.5, -1.58], l: [0.05, 0.02, -1.72], fov: 52 }] },
  { ...CAF, a: 9.15, b: 11.75, dir: -1, keys: [{ t: 9.15, p: [1.55, 1.5, -0.35], l: [-0.2, 0.95, -1.95], fov: 40 }, { t: 10.4, p: [1.75, 1.55, -0.2], l: [0.1, 0.95, -1.95], fov: 44 }, { t: 11.3, p: [1.85, 1.6, -0.1], l: [2.1, 0.95, -2.7], fov: 50 }, { t: 11.8, p: [1.85, 1.6, -0.1], l: [2.5, 0.95, -3.2], fov: 48 }] },
  { ...CAF, a: 11.75, b: 13.45, keys: [{ t: 11.7, p: [0.75, 1.4, -0.62], l: [1.05, 1.08, 0.8], fov: 50 }, { t: 12.6, p: [0.78, 1.38, -0.56], l: [1.05, 1.1, 0.8], fov: 47 }, { t: 13.05, p: [0.74, 1.82, -0.64], l: [1.55, 0.95, 0.85], fov: 52 }, { t: 13.45, p: [0.74, 1.85, -0.64], l: [2.3, 0.9, 1.1], fov: 52 }] },
  { ...CAF, a: 13.45, b: 16.2, dir: -1, keys: [{ t: 13.45, p: [0.55, 1.42, 0.45], l: [1.75, 1.0, 1.7], fov: 52 }, { t: 14.4, p: [0.62, 1.4, 0.5], l: [1.75, 1.02, 1.7], fov: 50 }, { t: 16.2, p: [0.7, 1.38, 0.6], l: [1.75, 1.05, 1.7], fov: 48 }] },
  { ...CAF, a: 16.2, b: 19.1, keys: [{ t: 16.2, p: [-0.55, 1.45, 1.5], l: [0.15, 1.35, -0.2], fov: 44 }, { t: 19.1, p: [-2.0, 2.0, 2.9], l: [0.25, 1.4, -0.5], fov: 47 }] },
  { a: 19.1, b: 21.95, place: "СЛУЖЕБНЫЙ КОРИДОР", clock: hm(8, 1), obst: HALL_OBST, env: ENV_HALL, world: hall, dir: -1, keys: [{ t: 19.05, p: [0.5, 1.5, 3.1], l: [-0.1, 1.0, -2.5], fov: 48 }, { t: 20.9, p: [0.4, 1.45, -2.4], l: [-0.05, 1.22, -5.2], fov: 50 }, { t: 22, p: [0.3, 1.4, -2.75], l: [0.1, 1.25, -5.2], fov: 46 }] },
  { ...ST, env: ENV_NIGHT, a: 21.95, b: 22.95, place: "НЕ ОТ СТРАХА", clock: hm(23, 40), world: trio(0), keys: [{ t: 21.9, p: [0.3, 1.35, 2.7], l: [0, 1.05, 0], fov: 38 }, { t: 23, p: [0.15, 1.3, 2.35], l: [0, 1.08, 0], fov: 38 }] },
  { ...ST, a: 22.95, b: 24.05, place: "НЕ ОТ СМЕХА", clock: hm(12, 20), world: trio(1), dir: -1, keys: [{ t: 22.9, p: [-0.3, 1.35, 2.7], l: [0, 1.15, 0], fov: 40 }, { t: 24.1, p: [-0.15, 1.35, 2.4], l: [0, 1.15, 0], fov: 40 }] },
  { ...ST, a: 24.05, b: 26.4, place: "ПРОСТО УВИДЕЛА", clock: hm(12, 21), world: trio(2), keys: [{ t: 24, p: [-0.95, 1.5, 1.9], l: [0.4, 1.12, 0.1], fov: 44 }, { t: 25.1, p: [-0.6, 1.45, 1.6], l: [0.6, 1.12, 0.1], fov: 42 }, { t: 26.4, p: [-0.4, 1.5, 1.8], l: [2.9, 0.95, 0.1], fov: 46 }] },
  { a: 26.4, b: 29.4, place: "ТВОЯ КВАРТИРА", clock: hm(9, 0), obst: [], env: ENV_HOME, world: calendar, dir: -1, keys: [{ t: 26.4, p: [0.75, 1.55, 1.5], l: [-0.35, 1.15, -0.8], fov: 44 }, { t: 28.1, p: [0.55, 1.5, 0.95], l: [-0.25, 1.22, -0.9], fov: 42 }, { t: 29.4, p: [0.5, 1.48, 0.8], l: [-0.1, 1.26, -0.95], fov: 42 }] },
  { ...ST, env: ENV_NIGHT, a: 29.4, b: 33.3, place: "ОДНАЖДЫ", clock: hm(23, 58), world: night, keys: [{ t: 29.4, p: [-3.5, 1.75, 3.2], l: [-2.9, 1.2, -0.4], fov: 44 }, { t: 33.3, p: [-3.6, 1.45, 1.75], l: [-2.85, 1.12, -0.4], fov: 42 }] },
  { ...ST, env: ENV_NIGHT, a: 33.3, b: 36.05, place: "ОДНАЖДЫ", clock: hm(23, 59), world: night, dir: -1, keys: [{ t: 33.3, p: [-2.5, 1.4, 1.15], l: [-3.25, 1.16, -0.35], fov: 44 }, { t: 36, p: [-2.65, 1.34, 0.8], l: [-3.25, 1.2, -0.35], fov: 42 }] },
  { ...CAF, a: 36.05, b: 40.05, clock: hm(8, 3), world: cafeEmpty, keys: [{ t: 36, p: [-0.75, 1.3, -1.75], l: [0.2, 1.02, -0.2], fov: 42 }, { t: 40, p: [-0.45, 1.25, -1.6], l: [0.1, 1.06, -0.25], fov: 40 }] },
  { ...ST, a: 40.05, b: 46.25, place: "ВЧЕРА", clock: hm(8, 0), world: yesterday, dir: -1, keys: [{ t: 40, p: [0.75, 1.45, 2.3], l: [0.0, 1.1, -1.05], fov: 34 }, { t: 41.6, p: [0.7, 1.5, 3.0], l: [0, 1.05, -0.9], fov: 40 }, { t: 46.3, p: [-0.6, 1.5, 3.3], l: [0, 1.05, -0.8], fov: 40 }] },
  { ...ST, a: 46.25, b: 47.6, place: "СЕГОДНЯ", clock: hm(8, 5), world: today(true), keys: [{ t: 46.2, p: [0.05, 1.42, -1.25], l: [0.0, 1.05, 1.0], fov: 62 }, { t: 47.7, p: [0.03, 1.4, -0.85], l: [0.0, 1.1, 1.0], fov: 62 }] },
  { ...ST, a: 47.6, b: 48.95, place: "СЕГОДНЯ", clock: hm(8, 5) + 2, world: today(false), dir: -1, keys: [{ t: 47.55, p: [0.3, 1.42, 0.5], l: [0, 1.12, -1.05], fov: 46 }, { t: 49, p: [0.2, 1.4, 0.25], l: [0, 1.15, -1.05], fov: 44 }] },
  { ...ST, a: 48.95, b: 51.0, place: "УЛИЦА", clock: hm(8, 10), world: runner, keys: [{ t: 48.9, p: [-1.6, 1.55, 2.6], l: [0.2, 1.0, -1.7], fov: 42 }, { t: 51, p: [-1.2, 1.6, 2.0], l: [1.9, 1.0, 0.0], fov: 46 }] },
  { ...ST, a: 51.0, b: 56.0, place: "УЛИЦА", clock: hm(8, 10) + 2, world: runner, dir: -1, keys: [{ t: 51, p: [0.75, 1.65, 1.25], l: [4.6, 0.95, 0.1], fov: 42 }, { t: 52.4, p: [1.9, 1.5, 1.2], l: [4.1, 1.08, 0.1], fov: 42 }, { t: 53.4, p: [2.3, 1.45, 1.1], l: [4.2, 1.1, 0.15], fov: 42 }, { t: 54.6, p: [2.3, 1.55, 1.15], l: [8, 0.95, 0.25], fov: 40 }, { t: 56, p: [2.4, 1.6, 1.15], l: [14, 0.9, 0.3], fov: 34 }] },
  { ...ST, a: 56.0, b: 59.7, place: "УЛИЦА", clock: hm(8, 14), world: umbrella, keys: [{ t: 56, p: [0.6, 1.5, 3.8], l: [0.6, 1.0, 0], fov: 42 }, { t: 57.7, p: [0.3, 1.45, 3.2], l: [0.3, 1.05, 0], fov: 42 }, { t: 59.7, p: [0.35, 1.45, 2.75], l: [0.1, 1.05, 0], fov: 42 }] },
  { a: 59.7, b: 62.05, place: "МАГАЗИН «ПРОДУКТЫ»", clock: hm(9, 0), obst: SHOP_OBST, env: ENV_SHOP, world: shop, dir: -1, keys: [{ t: 59.7, p: [-0.75, 1.65, 0.75], l: [0.2, 1.0, -1.7], fov: 46 }, { t: 61.2, p: [-0.42, 1.48, 0.1], l: [0.05, 0.78, -1.8], fov: 50 }, { t: 62.1, p: [-0.45, 1.46, 0.02], l: [0.02, 0.76, -1.8], fov: 50 }] },
  { a: 62.05, b: 63.15, place: "МАГАЗИН «ПРОДУКТЫ»", clock: hm(9, 0) + 2, obst: SHOP_OBST, env: ENV_SHOP, world: shop, keys: [{ t: 62, p: [1.35, 1.6, -0.35], l: [-0.6, 0.95, -2.2], fov: 48 }, { t: 63.2, p: [1.25, 1.6, -0.4], l: [-1.7, 0.95, -2.9], fov: 48 }] },
  { a: 63.15, b: P1_END, place: "МАГАЗИН «ПРОДУКТЫ»", clock: hm(9, 0), obst: SHOP_OBST, env: ENV_SHOP, world: shop, dir: -1, keys: [{ t: 63.1, p: [-0.35, 1.35, -1.85], l: [0.6, 1.2, 0.4], fov: 48 }, { t: 64.6, p: [-0.3, 1.33, -1.65], l: [0.62, 1.22, 0.4], fov: 46 }] },
];

// ---------- надписи ----------
const KEY = new Set(["кофейню", "капучино", "замирает", "пол", "убегает", "тоже", "плечами", "туалета", "страха", "смеха", "увидела", "неделю", "маску", "любишь", "секунды", "кофе", "двадцать", "пять", "вчера", "сегодня", "рекорд", "зонтом", "нет", "перерыв", "часа"]);
const PH = (() => { const o: { i0: number; i1: number }[] = []; let s = 0; W.forEach((w, i) => { if (w.end || w.pause || i - s >= 2) { o.push({ i0: s, i1: i }); s = i + 1; } }); return o; })();
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const ph = PH.find((p, k) => t >= W[p.i0].t - 0.05 && (k + 1 >= PH.length || t < W[PH[k + 1].i0].t - 0.05) && t < W[p.i1].e + 0.6);
  if (!ph) return null;
  return <div style={{ position: "absolute", left: 160, right: 160, top: 900, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 74, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: -1, whiteSpace: "nowrap" }}>
    {W.slice(ph.i0, ph.i1 + 1).map((w, i) => { const a = cl(t, w.t - 0.04, w.t + 0.08); return <span key={i} style={{ display: "inline-block", margin: "0 10px", opacity: a, transform: `translateY(${(1 - a) * 14}px)`, color: KEY.has(nrm(w.w)) ? "#6ff0c8" : "#fff", textShadow: "0 5px 0 rgba(0,0,0,0.6), 0 0 22px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.9)" }}>{w.w}</span>; })}
  </div>;
};
const FLEE = [10.7, 12.8, 53.7, 62.6];
export const PILL: React.CSSProperties = { background: "rgba(20,16,12,0.78)", borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff" };
const Counter: React.FC<{ t: number }> = ({ t }) => {
  const on = (t > 10.5 && t < 19.1) || (t > 36.1 && t < 40) || t > 49.1; if (!on) return null;
  const n = FLEE.filter((x) => t > x).length, bump = Math.max(...FLEE.map((x) => (t > x ? cl(t, x, x + 0.4, 1, 0) : 0)));
  return <div style={{ ...PILL, position: "absolute", right: 56, top: 50, transform: `scale(${1 + bump * 0.2})`, transformOrigin: "right top", border: "3px solid #6ff0c8", padding: "10px 26px", fontSize: 42 }}>СБЕЖАЛО: <span style={{ color: "#6ff0c8" }}>{n}</span></div>;
};
export const hms = (s: number) => [Math.floor(s / 3600) % 24, Math.floor((s % 3600) / 60), Math.floor(s) % 60].map((v) => String(v).padStart(2, "0")).join(":");
const Hud: React.FC<{ s: ShotDef; t: number }> = ({ s, t }) => {
  const add = s.world === shop ? ease(cl(t, 63.15, 64.45)) * 3 * 3600 : 0;
  return <div style={{ ...PILL, position: "absolute", left: 56, top: 50, padding: "10px 24px" }}><div style={{ fontSize: 27, letterSpacing: 1, color: "#f0b25e" }}>{s.place}</div><div style={{ fontSize: 40, fontFamily: "'DejaVu Sans Mono', monospace" }}>{hms(s.clock + add + (s.world === cafe ? t : t - s.a))}</div></div>;
};
const Big: React.FC<{ t: number }> = ({ t }) => {
  const st: React.CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textShadow: "0 10px 0 rgba(0,0,0,0.5), 0 0 40px rgba(0,0,0,0.8)" };
  const q = cl(t, 16.35, 16.75) * (1 - cl(t, 18.8, 19.1));
  const n = t >= 34.65 && t < 36 ? 3 - Math.floor((t - 34.65) / 0.45) : 0, nk = n ? ((t - 34.65) % 0.45) / 0.45 : 0;
  const rec = E(t, 54.3, 54.7) * (1 - cl(t, 55.7, 55.95));
  return <>
    {q > 0 && <div style={{ ...st, top: 150, fontSize: 150, opacity: q, transform: `scale(${1.15 - 0.15 * ease(q)})` }}>ЧТО, ЕСЛИ<span style={{ color: "#6ff0c8" }}>…</span></div>}
    {n > 0 && <div style={{ ...st, left: 1180, top: 250, fontSize: 380, color: "#6ff0c8", opacity: 1 - nk * nk * 0.6, transform: `scale(${1.12 - 0.12 * ease(cl(nk, 0, 0.5))})` }}>{n}</div>}
    {rec > 0 && <div style={{ ...PILL, position: "absolute", left: 1130, top: 250, padding: "22px 40px", border: "4px solid #f0b25e", opacity: rec, transform: `translateY(${(1 - rec) * 30}px)`, fontSize: 50, textAlign: "center" }}>ЛИЧНЫЙ РЕКОРД<div style={{ fontSize: 88, color: "#f0b25e", fontFamily: "'DejaVu Sans Mono', monospace" }}>{cl(t, 53.4, 55.1, 0, 9.58).toFixed(2)} с</div></div>}
  </>;
};

export const Part1: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const cur = SHOTS.find((s) => t < s.b) ?? SHOTS[SHOTS.length - 1];
  return (
    <AbsoluteFill style={{ background: "#120d0a" }}>
      <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
      {SHOTS.map((s, i) => <Shot key={i} a={s.a} b={s.b} first={i === 0} last={i === SHOTS.length - 1} dir={s.dir}>{(tt) => <View t={tt} keys={s.keys} {...s.env}>{s.world(tt).node}</View>}</Shot>)}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 240px 60px rgba(0,0,0,0.45)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.09, mixBlendMode: "overlay" }}><Img src={staticFile("towers/grain.png")} style={{ position: "absolute", width: 2800, height: 1600, left: -(T.rnd(f) * 860), top: -(T.rnd(f + 1) * 500) }} /></AbsoluteFill>
      <Hud s={cur} t={t} /><Counter t={t} /><Big t={t} /><Subs t={t} />
    </AbsoluteFill>
  );
};

// звук отдельно (быстро пересобирать): голос + редкие звуки заметных действий, без музыки
export const Part1Sound: React.FC = () => {
  const s = (file: string, t: number, v: number, dur = 3) => <Sequence key={file + t} from={fr(t)} durationInFrames={fr(dur)} layout="none"><Audio src={staticFile("salary/sfx/" + file)} volume={v} /></Sequence>;
  return <>
    <Audio src={staticFile("whatif/full/voice.mp3")} />
    {s("bell_01.ogg", 0.05, 0.16)}{s("splash_01.ogg", 8.28, 0.28)}{s("door_close_01.ogg", 12.95, 0.22)}{s("door_open.ogg", 49.0, 0.2)}{s("door_close_01.ogg", 63.95, 0.22, 0.65)}
  </>;
};
export { B };
