// «Что если…», часть 2 (1:04–2:24): Гоша, три опыта, три правила. Время — общее с озвучкой (full.voice.ts).
import React from "react";
import { Look, Pose } from "../rr/cast";
import { Actor, B, E, M, Mv, Person, REST, V2, V3, cl, ease, face, go, lerp, lerp3, mixP, stand, toLocal, turn } from "./kit";
import { CASH, ENV_DAY, ENV_HOME, G2, GIRL, HERO, HUG, MAN, PHONE, RED, SCARE, SHRUG, Smart, UMBR, hm, shiver } from "./part1";
import { Dial, FLAT_OBST, FY, GAR_OBST, Garage, HOUSE_OBST, Helmet, Home, House, KIT_OBST, Kitchen, LAB_OBST, Lab, Line, MALL_OBST, Mall, NotePage, Photo, Tire } from "./sets2";
import { BigNum, Env, ExpCard, FONT, PILL, PartSound, PartView, Sc2, Shot2 } from "./ui";

export const P2_START = 64.6, P2_END = 143.7;
const PI = Math.PI;
export const GOSHA: Look = { skin: "#efbd96", hair: "#a24f28", hairKind: "short", beard: "stubble", hat: "capBack", hatC: "#2f8f8a", top: "#e8823a", top2: "#2b2f36", topKind: "hoodie", mouth: "smile", eyes: "dot" };
export const COAT: Look = { ...GOSHA, top: "#f3f5f7", top2: "#d5dbe2", inner: "#e8823a", topKind: "denim" };
export const VIKA: Look = { skin: "#f3c8a4", hair: "#a24f28", hairKind: "pony", top: "#e0b13e", top2: "#f4efe6", topKind: "sweater", mouth: "smile", eyes: "dot" };
export const NURA: Look = { skin: "#c98f63", hair: "#3a2418", hairKind: "pony", top: "#e0604a", top2: "#fff0d8", topKind: "sweater", mouth: "smile", eyes: "dot" };
const talk = (t: number, a: number, b: number, idle: Look["mouth"]): Look["mouth"] => (t > a && t < b ? (Math.floor(t * 7) % 2 ? "o" : "flat") : idle);
export const draw = (as: Actor[], t: number) => as.map((a) => <Person key={a.id} a={a} t={t} />);
export const inHand = (h: V3, up = 0.12, fwd = 0.06): V3 => [h[0], h[1] + up, h[2] + fwd];
export const Watch: React.FC<{ h: V3; s: number; k?: number }> = ({ h, s, k = 0.15 }) => <group position={inHand(h, 0.2, 0.05)} scale={k}><Dial s={s} /></group>;
export const Pad: React.FC<{ h: V3 }> = ({ h }) => <group position={inHand(h, 0.16, 0.06)} rotation={[-0.35, 0, 0.05]}><mesh><boxGeometry args={[0.36, 0.46, 0.04]} /><M c="#2f5d50" /></mesh><mesh position={[0, 0, 0.022]}><boxGeometry args={[0.32, 0.42, 0.01]} /><M c="#fbf7ea" /></mesh></group>;
export const Specs: React.FC<{ y?: number }> = ({ y = 0 }) => <group position={[0, 1.16 + y, 0.45]}>{[-0.16, 0.16].map((x) => <mesh key={x} position={[x, 0, 0]}><torusGeometry args={[0.12, 0.018, 10, 28]} /><M c="#1c1f26" r={0.3} /></mesh>)}<mesh><boxGeometry args={[0.1, 0.02, 0.02]} /><M c="#1c1f26" /></mesh>{[-0.29, 0.29].map((x) => <mesh key={x} position={[x * 1.38, 0, -0.18]}><boxGeometry args={[0.02, 0.025, 0.4]} /><M c="#1c1f26" /></mesh>)}{[-0.34, 0.34].map((x) => <mesh key={x} position={[x, 0, 0]}><boxGeometry args={[0.14, 0.02, 0.02]} /><M c="#1c1f26" /></mesh>)}</group>;
export const SCI: Pose = { lh: [-0.36, 0.12, 0.42], rh: [0.42, 0.24, 0.42], lp: "rest", rp: "rest" };
export const HELM = <group position={[0, 1.08, 0.02]}><Helmet /></group>;

// ================= звонок Гоше =================
const EAR: Pose = { ...REST, rh: [0.55, 0.86, 0.1] };
const call = (t: number): Sc2 => {
  const m = go(t, [[-1.3, -0.9], [-0.7, -0.35], [0.0, -0.3]], 64.0, 65.9, PI / 2, 0.35, 0, 0.45);
  const hero: Actor = { id: "hero", m, P: { ...EAR, headTilt: -0.05 }, L: { ...HERO, mouth: talk(t, 65.6, 66.6, "flat") }, kids: <mesh position={[0.51, 1.02, 0.12]} rotation={[0.15, 0, 0.08]}><boxGeometry args={[0.035, 0.36, 0.19]} /><M c="#16171b" r={0.3} /></mesh> };
  return { actors: [hero], node: <Home>{draw([hero], t)}</Home> };
};
const HF: V2 = [-0.45, -0.2], GF: V2 = [0.8, 0.1];
const arrive = (t: number): Sc2 => {
  const m = go(t, [[5.2, 0.66], [3.0, 0.66], [1.8, 0.45], GF], 66.4, 69.0, -PI / 2, face(GF, HF) + 0.35, 0, 0.45);
  const a = E(t, 68.3, 68.9), b = E(t, 69.2, 69.7);
  const P: Pose = { ...REST, rh: lerp3([0.5, 0.05, 0.3], [0.52, 0.5, 0.5], a), lh: lerp3([-0.5, 0.0, 0.28], [-0.5, 0.42, 0.5], b) };
  const g: Actor = { id: "gosha", m, P, L: { ...GOSHA, mouth: t > 68.3 ? "grin" : "smile" }, kids: <><Watch h={P.rh} s={t - 66} /><Pad h={P.lh} /></> };
  const hero: Actor = { id: "hero", m: stand(HF, turn(t, 0.6, face(HF, GF), 66.6, 67.2)), P: REST, L: { ...HERO, mouth: t > 68.6 ? "o" : "flat" } };
  return { actors: [hero, g], node: <Home door={E(t, 66.35, 66.9) * (1 - E(t, 68.6, 69.4))}>{draw([hero, g], t)}</Home> };
};
const garage = (t: number): Sc2 => {
  const m = go(t, [[-2.0, 0.35], [1.6, 0.35]], 70.0, 72.8, PI / 2, PI / 2, 0, 0.2), x = m.p[0];
  const P: Pose = { ...REST, lh: [-0.14, 0.12, 0.72 + Math.sin(t * 6) * 0.05], rh: [0.14, 0.12, 0.72 - Math.sin(t * 6) * 0.05] };
  const g: Actor = { id: "gosha", m, P, L: { ...GOSHA, mouth: "grin" } };
  return { actors: [g], node: <Garage>{draw([g], t)}<group position={[x + 0.78, 0.4, 0.35]}><Tire roll={x / 0.4} /></group></Garage> };
};
const GS: V2 = [0.45, -0.3];
const scientist = (t: number): Sc2 => {
  const dn = E(t, 72.75, 73.45), up = E(t, 72.6, 73.2) * (1 - E(t, 73.9, 74.4)), pt = E(t, 74.6, 75.0);
  const P = mixP(mixP(SCI, { ...SCI, rh: [0.44, 1.02, 0.42] }, up), { ...SCI, rh: [0.5, 0.95, 0.35], rp: "point" }, pt);
  const g: Actor = { id: "gosha", m: stand(GS, -0.1), P, L: { ...COAT, mouth: t > 73.4 ? "grin" : "smile" }, kids: <><Specs y={(1 - dn) * 0.62} /><Pad h={P.lh} /></> };
  const hero: Actor = { id: "hero", m: stand([-0.75, -0.75], face([-0.75, -0.75], GS) - 0.5), P: t > 73.6 ? mixP(REST, SHRUG, E(t, 73.6, 74.2) * (1 - E(t, 75, 75.5))) : REST, L: { ...HERO, mouth: "flat" } };
  return { actors: [hero, g], node: <Home>{draw([hero, g], t)}</Home> };
};

// ================= опыт 1: фото и видео =================
const GK: V2 = [-0.72, 0], VK: V2 = [0.72, 0];
const photo = (t: number): Sc2 => {
  const out = E(t, 76.0, 76.6), rh = lerp3([0.42, 0.2, 0.42], [0.12, 0.42, 0.78], out);
  const g: Actor = { id: "gosha", m: stand(GK, PI / 2), P: { ...SCI, rh }, L: { ...COAT, mouth: t > 78.7 ? "o" : "smile" }, kids: <><Specs /><Pad h={SCI.lh} /><group position={[rh[0], rh[1] + 0.4, rh[2] + 0.05]} rotation={[0, -0.55, 0]}><Photo /></group></> };
  const sh = E(t, 78.45, 78.95);
  const v: Actor = { id: "vika", m: stand(VK, -PI / 2), P: { ...mixP(REST, SHRUG, sh), headPitch: 0.1 * E(t, 76.4, 77) * (1 - sh) }, L: { ...VIKA, mouth: t > 78.4 ? "flat" : "smile" } };
  return { actors: [g, v], node: <Kitchen t={t}>{draw([g, v], t)}</Kitchen> };
};
const PALE: Look = { ...HERO, skin: "#f1dfd0" };
const heroCall = (t: number): Sc2 => {
  const wv = E(t, 80.8, 81.2) * (1 - E(t, 82.6, 83.2)), P = mixP({ ...PHONE, lh: [-0.2, 0.38, 0.62], rh: [0.52, 0, 0.22] }, { ...REST, lh: [-0.2, 0.38, 0.62], rh: [0.64, 1.0, 0.3], rr: -0.2 + Math.sin(t * 8) * 0.24, rp: "wave" }, wv);
  const hero: Actor = { id: "hero", m: stand([0, -1.3], 0.1), P, L: { ...PALE, mouth: t > 84.2 ? "flat" : t > 80.8 ? "grin" : "smile" }, kids: <Smart p={P.lh} /> };
  return { actors: [hero], node: <Home>{draw([hero], t)}</Home> };
};
const heroSelf = (t: number): Sc2 => { const s = heroCall(t), h = { ...s.actors[0], kids: undefined }; h.P = { ...h.P, lh: [-0.62, 0.1, 0.5] }; if (t > 85) h.P = { ...mixP(h.P, { ...h.P, rh: [0.4, 0.86, 0.46], rp: "rest" }, E(t, 84.9, 85.4)) }; return { actors: [h], node: <Home>{draw([h], t)}</Home> }; };
const vikaSelf = (t: number): Sc2 => {
  const v: Actor = { id: "vika", m: stand([0, -0.2], 0.05), P: { ...mixP(REST, { ...REST, rh: [0.5, 0.45, 0.42], rp: "wave", rr: -0.5 }, E(t, 83.3, 83.8)), headTilt: 0.12 * E(t, 83.3, 84) }, L: { ...VIKA, mouth: t < 83.2 ? "smile" : talk(t, 83.2, 85.4, "flat") } };
  return { actors: [v], node: <Kitchen t={t}>{draw([v], t)}</Kitchen> };
};

// ================= опыт 2: окно =================
const HW: V2 = [5, -2.62], GW: V2 = [3.35, -1.15], ST: V2 = [5.6, 0.35];
const house = (t: number): Sc2 => {
  const wv = E(t, 101.6, 102.1) * (1 - E(t, 103.4, 103.9));
  const hero: Actor = { id: "hero", y: FY, m: stand(HW, t < 98.9 ? 0.15 : turn(t, 0.15, 0.2, 99, 100)), P: { ...mixP(REST, { ...REST, rh: [0.6, 0.95, 0.32], rr: -0.2 + Math.sin(t * 7) * 0.2, rp: "wave" }, wv), headPitch: 0.28 }, L: { ...HERO, mouth: t > 104 ? "o" : t > 100.6 ? "smile" : "flat" } };
  const run = t > 102 ? Math.min(3, t - 102.05) : t < 99 && t > 97.4 ? Math.min(0.6, t - 97.4) : 0;
  const wr = E(t, 104.3, 104.9), gP: Pose = { ...SCI, rh: [0.4, 0.42, 0.5], headPitch: -0.12 * (1 - wr) };
  const g: Actor = { id: "gosha", m: stand(GW, turn(t, 1.2, 0.95, 96, 97)), P: gP, L: { ...COAT, mouth: t > 103.6 ? "grin" : "flat" }, kids: <><Specs /><Pad h={gP.lh} /><Watch h={gP.rh} s={run} /></> };
  const as: Actor[] = [hero, g];
  if (t < 101) { const m = go(t, [[9.4, 0.35], [5, 0.35], [1.2, 0.25]], 94.9, 100.4, -PI / 2, -PI / 2, 0, 0), k = E(t, 97.2, 97.6) * (1 - E(t, 98.0, 98.4)); as.push({ id: "first", m, P: { ...PHONE, headTurn: -1.0 * k, headPitch: -0.45 * k }, L: NURA, kids: <Smart p={PHONE.rh} /> }); }
  if (t > 98.6) {
    const m = t < 103.75 ? go(t, [[11.5, 0.3], [8, 0.35], ST], 98.0, 100.6, -PI / 2, face(ST, HW), 0, 0.4) : go(t, [ST, [6.3, 0.05], [8.5, -0.1], [17, -0.1]], 104.05, 107.2, face(ST, HW), PI / 2, 0.3, 0);
    const look = E(t, 100.5, 101.0) * (1 - E(t, 103.9, 104.3)), sc = t > 103.0;
    as.push({ id: "second", m, sway: shiver(t, 103.1, 104.3), P: { ...mixP(REST, HUG, E(t, 103.4, 103.9)), headPitch: -0.42 * look }, L: { ...RED, mouth: "smile", ...(sc ? SCARE : {}) } });
  }
  return { actors: as, node: <House t={t} gush={cl(t, 103.7, 107.5)}>{draw(as, t)}</House> };
};

// ================= учёные из Принстона =================
const lab = (guest: boolean) => (t: number): Sc2 => {
  const S: Look = { skin: "#efc6a2", hair: "#54382a", hairKind: "bob", top: "#f3f5f7", top2: "#d5dbe2", inner: "#5a78c0", topKind: "denim", mouth: talk(t, 113, 116.8, "smile"), eyes: "dot" };
  const D: Look = { skin: "#e6b48c", hair: "#4a4442", hairKind: "short", top: "#f3f5f7", top2: "#d5dbe2", inner: "#6a3a3a", topKind: "denim", mouth: "smile", eyes: "dot" };
  const pt = E(t, 117.4, 118.1);
  const a: Actor = { id: "sci1", m: stand([-1.35, -1.3], turn(t, 0.55, 0.9, 117, 118)), P: SCI, L: S, kids: <Pad h={SCI.lh} /> };
  const b: Actor = { id: "sci2", m: stand([1.4, -1.3], turn(t, -0.5, -0.8, 117, 118)), P: mixP(SCI, { ...SCI, rh: [0.35, 0.5, 0.55], rp: "point" }, pt), L: D, kids: <Specs /> };
  const nod = E(t, 121.05, 121.3) * (1 - E(t, 121.5, 121.8));
  const c: Actor = { id: "man", m: stand([-0.55, 0.45], PI - 0.12), P: { ...mixP(REST, { ...REST, rh: [0.5, 0.75, 0.4], rp: "point" }, E(t, 120.7, 121.1)), headPitch: 0.18 * nod }, L: MAN };
  return { actors: guest ? [a, b, c] : [a, b], node: <Lab flash={t > 120.45 && t < 120.6 ? 1 : 0} res={t > 120.95 ? 1 : 0} traits={t - 118.5}>{draw(guest ? [a, b, c] : [a, b], t)}</Lab> };
};
const phew = (t: number): Sc2 => {
  const k = E(t, 122.3, 122.8), P = mixP(REST, { ...REST, rh: [0.2 + Math.sin((t - 122.8) * 3) * 0.1, 1.3, 0.5] }, k);
  const hero: Actor = { id: "hero", m: stand([-0.5, -0.4], 0.35), P: { ...P, headTilt: 0.08 * k }, L: { ...HERO, mouth: "smile", eyes: t > 122.6 && t < 123.6 ? "closed" : "dot" } };
  const gP: Pose = { ...SCI, rh: [0.36, 0.45, 0.5] };
  const g: Actor = { id: "gosha", m: stand([0.6, -0.3], -0.4), P: gP, L: { ...COAT, mouth: talk(t, 122.4, 123.8, "grin") }, kids: <><Specs /><Pad h={gP.lh} /><Watch h={gP.rh} s={3} /></> };
  return { actors: [hero, g], node: <Home>{draw([hero, g], t)}</Home> };
};
const dial = (mode: 0 | 1) => (t: number): Sc2 => ({ actors: [], node: <group>
  <mesh rotation={[-PI / 2, 0, 0]}><planeGeometry args={[9, 9]} /><M c="#a8713f" /></mesh><B p={[0, 2, -1.6]} s={[9, 4, 0.1]} c="#2f5d6a" />{[-2.6, -1.3, 1.5, 2.7].map((x, i) => <B key={x} p={[x, 0.45 + (i % 2) * 0.15, -1.2]} s={[0.9, 0.9 + (i % 2) * 0.3, 0.4]} c={["#c9653a", "#e0a63e", "#7f9fae", "#8a5a72"][i]} />)}
  <group position={[-0.1, 1.05, 0]} rotation={[-0.08, 0.12 + Math.sin(t * 0.8) * 0.05, 0]} scale={0.72}><Dial s={mode === 0 ? cl(t, 110.4, 112.2) * 3 : 3 * ease(cl(t, 124.2, 125.3)) + 0.1 * (1 - ease(cl(t, 124.2, 125.3)))} small={mode ? 1 : 0} big={mode ? ease(cl(t, 124.2, 125.3)) : cl(t, 110.4, 112.2)} /></group>
</group> });

// ================= опыт 3: шлем =================
const helmetOn = (t: number): Sc2 => {
  const G: V2 = [-0.88, -0.25], H: V2 = [0.56, -0.25], gm = stand(G, PI / 2), hmv = stand(H, turn(t, -PI / 2, 0.1, 129.3, 130.0));
  const k1 = E(t, 126.9, 127.8), kx = E(t, 127.65, 128.35), k2 = E(t, 128.3, 129.15), hx = lerp(-0.16, H[0] + 0.015, kx), hy = lerp(lerp(0.86, 2.12, k1), 1.33, k2), on = t >= 129.15;
  const w = (s: number): V3 => toLocal({ m: gm }, [hx, hy - 0.05, G[1] + s * 0.42]);
  const back = E(t, 129.15, 129.7), P: Pose = { lh: lerp3(w(-1), REST.lh, back), rh: lerp3(w(1), REST.rh, back), lp: "rest", rp: "rest" };
  // лево/право фигуры, смотрящей на +x: её левая рука — со стороны −z… берём ближайшую
  const flip = P.lh[0] > P.rh[0]; if (flip) { const q = P.lh; P.lh = P.rh; P.rh = q; }
  const g: Actor = { id: "gosha", m: { ...gm, ry: gm.ry - 0.6 * E(t, 129.4, 130) }, P, L: { ...COAT, mouth: "grin" }, kids: <Specs /> };
  const hero: Actor = { id: "hero", m: hmv, P: REST, L: { ...HERO, mouth: t > 127.6 ? "o" : "flat", eyes: t > 127.6 ? "wide" : "dot", bald: t > 129.0 }, kids: on ? HELM : undefined };
  return { actors: [g, hero], node: <Home>{draw([g, hero], t)}{!on && <group position={[hx, hy, G[1]]} rotation={[0, -PI / 2, 0]} scale={0.78}><Helmet /></group>}</Home> };
};
export const FOLK: Look[] = [GIRL, CASH, MAN, UMBR, G2, NURA, VIKA, RED, { ...GIRL, top: "#5aa06a", hair: "#7a4a2a" }, { ...MAN, beard: undefined, hair: "#2b1d18", top: "#8a4a3a" }, { ...CASH, top: "#7a6fc0" }, { ...G2, top: "#58b0c0" }];
export const crowd = (t: number, tb: number, lanes: [number, 1 | -1, number, number][]): Actor[] => lanes.flatMap(([x, d, z0, n], li) => Array.from({ length: n }, (_, i): Actor => {
  const L = FOLK[(li * 5 + i * 7) % FOLK.length], v = 1.05, z = z0 - d * i * 1.75 + d * v * (t - tb), ph = (v * (t - tb) * PI * 2) / 0.95 + i * 2.1 + li;
  return { id: `f${li}${i}`, m: { p: [x + Math.sin(i * 3.1 + li) * 0.12, z], ry: d > 0 ? 0 : PI, amt: 0.8, ph }, L, P: i % 3 === 0 ? PHONE : { ...REST, headTurn: Math.sin(t * 0.8 + i * 2 + li) * 0.25 }, kids: i % 3 === 0 ? <Smart p={PHONE.rh} /> : undefined };
}));
const mallWalk = (tb: number, z0: number, lanes: [number, 1 | -1, number, number][]) => (t: number): Sc2 => {
  const w = (x: number, dz: number, ph: number): Mv => ({ p: [x, z0 + dz + 1.05 * (t - tb)], ry: 0, amt: 0.8, ph: (1.05 * (t - tb) * PI * 2) / 0.95 + ph });
  const hero: Actor = { id: "hero", m: w(-0.45, 0, 0), P: REST, L: { ...HERO, bald: true }, kids: HELM };
  const gP: Pose = { ...SCI, rh: [0.4, 0.34, 0.48], headTurn: Math.sin(t * 1.5) * 0.35 };
  const g: Actor = { id: "gosha", m: w(0.5, -0.15, 2), P: gP, L: { ...COAT, mouth: "smile" }, kids: <><Specs /><Pad h={gP.lh} /><Watch h={gP.rh} s={t - tb} /></> };
  const as = [hero, g, ...crowd(t, tb, lanes)];
  return { actors: as, node: <Mall>{draw(as, t)}</Mall> };
};
// девушка смотрит прямо в шлем — и ничего
const mallTest = (t: number): Sc2 => {
  const H: V2 = [-0.6, -2], N: V2 = [0.55, -1.85];
  const hero: Actor = { id: "hero", m: stand(H, face(H, N) - 0.15), P: mixP(REST, { ...REST, rh: [0.6, 0.75, 0.35], rr: -0.2 + Math.sin(t * 7) * 0.2, rp: "wave" }, E(t, 137.9, 138.3) * (1 - E(t, 139.3, 139.8))), L: { ...HERO, bald: true }, kids: HELM };
  const nm = t < 138.4 ? go(t, [[2.4, -5.2], [1.7, -3.4], N], 134.6, 136.4, -0.2, face(N, H), 0, 0.4) : go(t, [N, [1.3, -1.0], [1.6, 0.8], [1.6, 3]], 138.7, 141.2, face(N, H), 0, 0.35, 0);
  const lean = E(t, 136.6, 137.2) * (1 - E(t, 138.2, 138.7));
  const n: Actor = { id: "nura", m: nm, sway: 0.05 * lean, P: { ...mixP(REST, SHRUG, E(t, 137.8, 138.2) * (1 - E(t, 138.5, 138.9))), headTilt: 0.2 * lean }, L: { ...NURA, mouth: "smile" } };
  const gP: Pose = { ...SCI, rh: [0.4, 0.4, 0.5] };
  const g: Actor = { id: "gosha", m: stand([-1.7, -3.1], 0.8), P: gP, L: { ...COAT, mouth: t > 138 ? "grin" : "flat" }, kids: <><Specs /><Pad h={gP.lh} /><Watch h={gP.rh} s={cl(t, 136.4, 139.4) * 3} /></> };
  const as = [hero, n, g, ...crowd(t, 135.5, [[2.75, -1, -1.2, 4], [-2.75, 1, -7, 4]])];
  return { actors: as, node: <Mall>{draw(as, t)}</Mall> };
};

// ================= блокнот =================
const note = (lines: Line[], icon?: "photo" | "helmet" | "watch", ia = 0, ring?: [number, number, number, number]) => (t: number): Sc2 => ({ actors: [], node: <NotePage t={t} L={COAT} lines={lines} icon={icon} ia={ia} ring={ring} /> });
const N1 = note([{ s: "Правило №1", y: 0.48, a: 86.25, b: 87.0, big: true, c: "#c9302a" }, { s: "действует только вживую", y: 0.2, a: 87.2, b: 88.7 }, { s: "фото", y: -0.1, a: 89.1, b: 89.4, mark: "ok" }, { s: "видео", y: -0.36, a: 89.65, b: 90.0, mark: "ok" }], "photo", 89.0);
const N2 = note([{ s: "Правило №2", y: 0.48, a: 105.55, b: 106.35, big: true, c: "#c9302a" }, { s: "нужно 3 секунды", y: 0.2, a: 106.6, b: 107.8 }, { s: "меньше", y: -0.1, a: 108.3, b: 108.8, mark: "no" }], "watch", 106.9);
const N3 = note([{ s: "1. Только вживую", y: 0.42, a: 139.9, b: 140.55, mark: "ok" }, { s: "2. Три секунды", y: 0.14, a: 140.7, b: 141.3, mark: "ok" }, { s: "3. Лица не видно", y: -0.14, a: 141.45, b: 142.1, mark: "ok" }], "helmet", 142.2, [-0.18, -0.15, 0.86, 142.5]);

// ================= свет =================
export const HOMEV: Env = { ...ENV_HOME, sun: [-1.5, 8, 3], sunI: 1.7, amb: 1.05 };
export const KITV: Env = { ...HOMEV, sky: "#fff4e8", bg: "#e8b7a0" };
const GARV: Env = { ...HOMEV, sun: [2, 8, 5], sky: "#eaf2ff", bg: "#5f7f93" };
const LABV: Env = { ...HOMEV, sunI: 1.4, amb: 1.1, bg: "#3a2a20" };
export const MALLV: Env = { sun: [1.2, 9, 2.5], sunC: "#ffffff", sunI: 1.3, sky: "#f6fbff", ground: "#b8b0a4", amb: 1.3, bg: "#dfeaf0" };
export const NOTEV: Env = { ...HOMEV, sun: [-2.5, 6, 2], sunI: 1.9 };
const FL = { place: "ТВОЯ КВАРТИРА", obst: FLAT_OBST, env: HOMEV };
const HO = { place: "ОПЫТ №2: ОКНО", obst: HOUSE_OBST, env: ENV_DAY, world: house };
const NO = { place: "БЛОКНОТ ГОШИ", clock: -1, obst: [], env: NOTEV };
const nk = (a: number, b: number): Shot2["keys"] => [{ t: a, p: [0.15, 2.15, 1.35], l: [0, 0, 0.16], fov: 45 }, { t: b, p: [-0.1, 1.95, 1.05], l: [0, 0, 0.14], fov: 45 }];
const W1 = mallWalk(130, -8, [[-2.6, 1, -4.6, 5], [-1.55, -1, -3, 4], [1.6, 1, -5.6, 5], [2.65, -1, -2, 4]]);
const W2 = mallWalk(133, -3.6, [[-2.6, -1, -0.9, 4], [-1.55, 1, 0.6, 2], [1.6, -1, -1.3, 4], [2.65, 1, 0.9, 2]]);
const Passed: React.FC<{ t: number }> = ({ t }) => { const n = t < 132 ? cl(t, 130.4, 132.4, 12, 100) : t < 133.2 ? cl(t, 132, 132.4, 82.4, 100) : cl(t, 133.2, 133.6, 100, 200), k = E(t, 130.3, 130.7) * (1 - E(t, 135.4, 135.7)); return k > 0 ? <div style={{ ...PILL, position: "absolute", left: 0, right: 0, margin: "0 auto", width: 760, top: 140, padding: "14px 0", textAlign: "center", border: "4px solid #f0b25e", opacity: k, fontSize: 60 }}>УВИДЕЛИ ТЕБЯ: <span style={{ color: "#f0b25e", display: "inline-block", minWidth: 140 }}>{Math.round(n)}</span></div> : null; };
const Rule3: React.FC<{ t: number }> = ({ t }) => { const k = ease(cl(t, 136.0, 136.4)) * (1 - ease(cl(t, 139.2, 139.5))); return k > 0 ? <div style={{ ...PILL, position: "absolute", left: 0, right: 0, margin: "0 auto", width: 1240, top: 140, padding: "16px 0", textAlign: "center", border: "4px solid #6ff0c8", opacity: k, transform: `translateY(${(1 - k) * -30}px)`, fontSize: 50, whiteSpace: "nowrap" }}><span style={{ color: "#6ff0c8" }}>ПРАВИЛО №3:</span> лица не видно — безопасно</div> : null; };
const X30: React.FC<{ t: number }> = ({ t }) => { const k = E(t, 124.0, 124.4), n = Math.max(1, Math.round(cl(t, 124.3, 125.4, 1, 30))); return <div style={{ position: "absolute", left: 1270, top: 270, opacity: k, fontFamily: FONT, fontWeight: 900, color: "#6ff0c8", fontSize: 300, textShadow: "0 12px 0 rgba(0,0,0,0.5), 0 0 40px rgba(0,0,0,0.6)" }}>×{n}<div style={{ fontSize: 64, color: "#fff", marginTop: -10 }}><span style={{ color: "#ff6a5e" }}>0,1 с</span> → <span style={{ color: "#6ff0c8" }}>3 с</span></div></div>; };
const Quick: React.FC<{ t: number }> = ({ t }) => { const k = E(t, 97.9, 98.15) * (1 - E(t, 99.0, 99.3)); return k > 0 ? <div style={{ ...PILL, position: "absolute", left: 330, top: 210, padding: "16px 40px", border: "4px solid #f0b25e", opacity: k, fontSize: 78 }}>0,6 с <span style={{ color: "#f0b25e", fontSize: 50 }}>мало</span></div> : null; };

export const SHOTS: Shot2[] = [
  { ...FL, a: 64.6, b: 66.45, clock: hm(12, 20), world: call, keys: [{ t: 64.6, p: [1.6, 1.6, 2.0], l: [-0.4, 1.1, -0.4], fov: 44 }, { t: 66.5, p: [0.9, 1.5, 1.35], l: [0.02, 1.15, -0.3], fov: 42 }] },
  { ...FL, a: 66.45, b: 70.35, clock: hm(12, 30), world: arrive, dir: -1, keys: [{ t: 66.4, p: [-1.5, 1.7, 1.6], l: [2.4, 1.0, 0.5], fov: 48 }, { t: 68.2, p: [-0.5, 1.55, 1.6], l: [1.3, 1.05, 0.25], fov: 46 }, { t: 70.4, p: [-0.15, 1.45, 1.35], l: [0.75, 1.05, 0.1], fov: 44 }] },
  { a: 70.35, b: 72.4, place: "ШИНОМОНТАЖ", clock: hm(9, 0), obst: GAR_OBST, env: GARV, world: garage, keys: [{ t: 70.3, p: [-0.3, 1.6, 3.8], l: [-0.6, 0.95, 0], fov: 44 }, { t: 72.5, p: [1.1, 1.45, 3.3], l: [0.95, 0.9, 0.1], fov: 42 }] },
  { ...FL, a: 72.4, b: 75.75, clock: hm(12, 40), world: scientist, dir: -1, keys: [{ t: 72.4, p: [0.45, 1.5, 1.35], l: [0.38, 1.15, -0.3], fov: 42 }, { t: 74, p: [0.3, 1.45, 1.25], l: [0.3, 1.15, -0.35], fov: 42 }, { t: 75.8, p: [0.0, 1.6, 2.3], l: [-0.05, 1.25, -0.4], fov: 44 }], over: (t) => <ExpCard t={t} a={74.45} n={1} /> },
  { a: 75.75, b: 77.75, place: "КУХНЯ СЕСТРЫ", clock: hm(13, 5), obst: KIT_OBST, env: KITV, world: photo, keys: [{ t: 75.7, p: [0.5, 1.55, 1.9], l: [-0.05, 1.05, 0], fov: 46 }, { t: 77.8, p: [0.4, 1.5, 1.3], l: [-0.12, 1.12, 0], fov: 42 }] },
  { a: 77.75, b: 79.65, place: "КУХНЯ СЕСТРЫ", clock: hm(13, 5) + 2, obst: KIT_OBST, env: KITV, world: photo, dir: -1, keys: [{ t: 77.7, p: [-0.75, 1.5, 1.45], l: [0.5, 1.08, 0], fov: 44 }, { t: 79.7, p: [-0.6, 1.45, 1.25], l: [0.6, 1.1, 0], fov: 42 }] },
  { ...FL, a: 79.65, b: 82.35, clock: hm(13, 10), world: heroCall, keys: [{ t: 79.6, p: [-1.5, 1.6, 1.2], l: [0, 1.05, -1.3], fov: 44 }, { t: 82.4, p: [-0.6, 1.5, 0.75], l: [0.05, 1.12, -1.3], fov: 42 }] },
  { a: 82.35, b: 86.0, place: "ВИДЕОЗВОНОК", clock: hm(13, 10) + 3, obst: KIT_OBST, env: KITV, world: vikaSelf, dir: -1, keys: [{ t: 82.3, p: [0, 1.3, 2.0], l: [0, 1.0, -0.2], fov: 42 }, { t: 86, p: [0.05, 1.28, 1.7], l: [0, 1.05, -0.2], fov: 42 }], split: { env: HOMEV, world: heroSelf, keys: [{ t: 82.3, p: [0, 1.3, 0.9], l: [0, 1.0, -1.3], fov: 42 }, { t: 86, p: [0, 1.28, 0.55], l: [0, 1.05, -1.3], fov: 42 }] } },
  { ...NO, a: 86.0, b: 91.55, world: N1, keys: nk(86, 91.6) },
  { ...HO, a: 91.55, b: 95.75, clock: hm(14, 0), dir: -1, keys: [{ t: 91.5, p: [1.6, 2.6, 6.4], l: [4.7, 2.7, -1.6], fov: 46 }, { t: 93.6, p: [2.4, 3.0, 4.4], l: [4.7, 3.4, -1.9], fov: 44 }, { t: 95.8, p: [2.1, 1.8, 2.7], l: [3.7, 1.4, -1.2], fov: 46 }], over: (t) => <ExpCard t={t} a={91.65} n={2} /> },
  { ...HO, a: 95.75, b: 99.45, clock: hm(14, 0) + 5, keys: [{ t: 95.7, p: [4.7, 1.6, -1.2], l: [8.0, 1.0, 0.3], fov: 48 }, { t: 97.6, p: [4.75, 1.55, -1.25], l: [5.8, 1.15, 0.3], fov: 48 }, { t: 99.5, p: [4.95, 1.6, -1.25], l: [3.3, 1.05, 0.05], fov: 50 }], over: (t) => <Quick t={t} /> },
  { ...HO, a: 99.45, b: 101.75, clock: hm(14, 2), dir: -1, keys: [{ t: 99.4, p: [4.3, 1.65, -1.2], l: [7.4, 1.05, 0.4], fov: 48 }, { t: 101.8, p: [4.6, 1.5, -1.2], l: [5.62, 1.2, 0.35], fov: 46 }] },
  { ...HO, a: 101.75, b: 103.25, clock: hm(14, 2) + 2, keys: [{ t: 101.7, p: [5.05, 1.5, 2.1], l: [5.15, 2.6, -1.9], fov: 56 }, { t: 103.3, p: [4.95, 1.5, 1.75], l: [5.1, 2.8, -1.9], fov: 54 }] },
  { ...HO, a: 103.25, b: 105.45, clock: hm(14, 2) + 4, dir: -1, keys: [{ t: 103.2, p: [4.7, 1.5, -1.2], l: [5.7, 1.18, 0.4], fov: 48 }, { t: 104.1, p: [4.6, 1.55, -1.2], l: [5.8, 1.1, 0.5], fov: 52 }, { t: 105.5, p: [4.5, 1.6, -1.2], l: [8.4, 0.95, 0.5], fov: 52 }] },
  { ...NO, a: 105.45, b: 110.15, world: N2, keys: nk(105.4, 110.2) },
  { a: 110.15, b: 112.25, place: "ТРИ СЕКУНДЫ", clock: -1, obst: [], env: NOTEV, world: dial(0), dir: -1, keys: [{ t: 110.1, p: [0.5, 1.4, 2.7], l: [-0.1, 0.98, 0], fov: 44 }, { t: 112.3, p: [0.1, 1.2, 2.1], l: [-0.08, 0.98, 0], fov: 44 }] },
  { a: 112.25, b: 117.7, place: "ПРИНСТОН, США", clock: -1, obst: LAB_OBST, env: LABV, world: lab(false), keys: [{ t: 112.2, p: [-1.6, 1.75, 1.5], l: [-2.2, 1.75, -2.4], fov: 46 }, { t: 113.9, p: [-1.0, 1.65, 1.6], l: [-1.7, 1.45, -1.9], fov: 46 }, { t: 115.6, p: [0.35, 1.55, 1.6], l: [0.55, 1.25, -1.5], fov: 46 }, { t: 117.8, p: [0.75, 1.65, 2.4], l: [0.0, 1.3, -1.5], fov: 48 }] },
  { a: 117.7, b: 121.95, place: "ПРИНСТОН, США", clock: -1, obst: LAB_OBST, env: LABV, world: lab(true), dir: -1, keys: [{ t: 117.6, p: [0.55, 1.8, 2.0], l: [0.35, 1.55, -2.4], fov: 48 }, { t: 122, p: [0.45, 1.75, 1.3], l: [0.4, 1.58, -2.4], fov: 48 }] },
  { ...FL, a: 121.95, b: 123.95, clock: hm(14, 20), world: phew, keys: [{ t: 121.9, p: [0.1, 1.55, 2.0], l: [0.05, 1.1, -0.35], fov: 44 }, { t: 124, p: [-0.1, 1.5, 1.55], l: [-0.05, 1.12, -0.35], fov: 44 }] },
  { a: 123.95, b: 126.4, place: "ТВОЙ ЗАПАС", clock: -1, obst: [], env: NOTEV, world: dial(1), dir: -1, keys: [{ t: 123.9, p: [0.55, 1.4, 2.5], l: [0.45, 1.0, 0], fov: 46 }, { t: 126.4, p: [0.7, 1.3, 2.3], l: [0.48, 1.0, 0], fov: 46 }], over: (t) => <X30 t={t} /> },
  { ...FL, a: 126.4, b: 130.2, clock: hm(15, 0), world: helmetOn, keys: [{ t: 126.4, p: [-0.35, 1.7, 2.4], l: [-0.2, 1.25, -0.25], fov: 46 }, { t: 128.4, p: [0.0, 1.7, 2.75], l: [-0.05, 1.5, -0.25], fov: 48 }, { t: 130.3, p: [0.45, 1.5, 1.6], l: [0.25, 1.2, -0.25], fov: 44 }], over: (t) => <ExpCard t={t} a={126.5} n={3} /> },
  { a: 130.2, b: 133.05, place: "ТОРГОВЫЙ ЦЕНТР", clock: hm(15, 40), obst: MALL_OBST, env: MALLV, world: W1, dir: -1, keys: [{ t: 130, p: [0.1, 1.95, -4.6], l: [0, 1.0, -8.5], fov: 50 }, { t: 133.1, p: [-0.1, 1.6, -2.7], l: [0, 1.1, -5.6], fov: 48 }], over: (t) => <Passed t={t} /> },
  { a: 133.05, b: 135.65, place: "ТОРГОВЫЙ ЦЕНТР", clock: hm(15, 43), obst: MALL_OBST, env: MALLV, world: W2, keys: [{ t: 133, p: [0.25, 1.9, -6.0], l: [0.1, 1.05, 0.5], fov: 50 }, { t: 135.7, p: [0.05, 1.8, -2.9], l: [0.1, 1.1, 3], fov: 50 }], over: (t) => <Passed t={t} /> },
  { a: 135.65, b: 139.65, place: "ТОРГОВЫЙ ЦЕНТР", clock: hm(15, 50), obst: MALL_OBST, env: MALLV, world: mallTest, dir: -1, keys: [{ t: 135.6, p: [-0.1, 1.65, 1.0], l: [0.15, 1.25, -2.3], fov: 46 }, { t: 137.4, p: [-0.35, 1.5, 0.25], l: [0.0, 1.36, -2.0], fov: 47 }, { t: 139.7, p: [-0.3, 1.5, 0.45], l: [-0.05, 1.36, -2.0], fov: 47 }], over: (t) => <Rule3 t={t} /> },
  { ...NO, a: 139.65, b: P2_END, world: N3, keys: nk(139.6, 143.7) },
];
const KEYS = new Set(["другу", "секундомером", "блокнотом", "учёный", "ученый", "ничего", "первое", "второе", "третье", "вживую", "безопасны", "бледный", "бежит", "секунды", "три", "принстона", "десятой", "тридцать", "повезло", "шлем", "сто", "двести", "никто", "безопасен", "спасут", "мельком"]);
export const Part2: React.FC = () => <PartView shots={SHOTS} t0={P2_START} t1={P2_END} keys={KEYS} fled0={4} fled={[104.4]} counter={(t) => t < 70.3 || (t > 91.6 && t < 105.4) || (t > 130.3 && t < 139.6)} extra={(t) => <BigNum t={t} at={[102.05, 102.75, 103.55]} left={t < 103.25 ? 900 : 1150} top={190} />} />;
export const Part2Sound: React.FC = () => <PartSound t0={P2_START} sfx={[["door_open.ogg", 66.4, 0.2], ["door_close_01.ogg", 69.25, 0.18], ["ring.wav", 79.6, 0.14, 1.3], ["splash_01.ogg", 103.75, 0.2], ["paper_01.ogg", 86.0, 0.2], ["paper_02.ogg", 139.65, 0.2]]} />;
