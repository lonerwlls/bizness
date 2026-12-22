// «Что если…», часть 3 (2:24–3:44): врач, первая неделя, метро.
import React from "react";
import { Pose } from "../rr/cast";
import { Actor, B, E, M, Mv, REST, V2, cl, face, go, lerp3, mixP, stand, turn } from "./kit";
import { ENV_HOME, HUG, PHONE, SCARE, Smart, hm, shiver } from "./part1";
import { HELM, MALLV } from "./part2";
import { DAYIN, DOC, FEM, GRAN, HERO, K, MEN, NURSE, P, PI, flat, ppl } from "./lib";
import { FLAT_OBST, Helmet, Home, MALL_OBST, Mall } from "./sets2";
import { CLIN_OBST, Cake, Cinema, Clinic, DOORX, Drill, Kiosk, LIFT_OBST, Lift, METRO_OBST, Metro } from "./sets3";
import { BigNum, Env, FONT, PartSound, PartView, Phone, Row, Sc2, Shot2, Tag } from "./ui";

export const P3_START = 143.7, P3_END = 223.95;
// ================= врач =================
const HD: V2 = [0.45, -0.5], DD: V2 = [-0.65, -0.35];
const clinic = (t: number): Sc2 => {
  const hIn = go(t, [[5, 0.66], [3, 0.66], [1.5, 0.2], HD], 143.2, 146.3, -PI / 2, face(HD, DD), 0, 0.45);
  const lift = 0.85 * E(t, 147.05, 147.4), off = E(t, 147.45, 147.9), down = E(t, 147.6, 148.0);
  const hP = mixP(mixP(REST, P({ lh: [-0.5, 1.0 + lift, 0.12], rh: [0.5, 1.0 + lift, 0.12] }), E(t, 146.6, 146.95)), P({ lh: [-0.78, 0.0, 0.42] }), off);
  const look = turn(t, face(HD, DD), 1.05, 157.1, 157.8), nIn = go(t, [[5.4, 1.2], [4.2, 0.75], [2.85, 0.65]], 155.7, 157.0, -PI / 2, -PI / 2 - 0.3, 0.1, 0.45);
  const hero: Actor = { id: "hero", m: t < 147 ? hIn : stand(HD, t < 161.8 ? look : turn(t, 1.05, face(HD, DD), 162.4, 163)), P: hP, L: { ...HERO, bald: t < 147.2, mouth: t > 157.6 && t < 163 ? "o" : "flat", eyes: t > 148.7 && t < 149.7 ? "wide" : "dot" },
    kids: <>{t < 147.05 && HELM}{t >= 147.05 && <group position={[-0.95 * E(t, 147.3, 147.75) + 0.11 * down, 0.12 + (1 - down) * 0.95 + 0.95 * E(t, 147.05, 147.4) * (1 - down), 0.05]} scale={0.8 + 0.2 * (1 - down)}><Helmet /></group>}</> };
  const lp = E(t, 148.2, 148.6) * (1 - E(t, 149.4, 149.7)), kn = E(t, 149.6, 149.9) * (1 - E(t, 150.7, 151)), pa = E(t, 150.9, 151.3), tap = Math.max(0, Math.sin((t - 149.9) * 9)) * kn;
  const wr = E(t, 163.6, 164);
  let dP: Pose = mixP(P({ rh: [0.45, 0.2, 0.4] }), P({ rh: [0.28, 1.0, 0.62] }), lp); dP = mixP(dP, P({ rh: [0.3, -0.12, 0.68 + tap * 0.12] }), kn);
  dP = mixP(dP, P({ lh: [-0.2, 0.42, 0.55], rh: [0.2, 0.3 + wr * (Math.sin(t * 14) * 0.02), 0.6] }), pa);
  const back: Mv = t < 162 ? stand(DD, turn(t, face(DD, HD), 1.35, 160.4, 160.9)) : stand(DD, turn(t, 1.35, face(DD, HD), 162.6, 163.1));
  const doc: Actor = { id: "doc", m: back, P: { ...dP, headPitch: 0.2 * kn + 0.22 * (E(t, 151, 151.4) * (1 - E(t, 153.2, 153.6)) + wr) }, L: { ...DOC, mouth: t > 152.6 && t < 155 ? flat(t, 152.7, 154.9, "flat") : flat(t, 165.3, 166.8, "flat") },
    kids: <><mesh position={[0, 1.42, 0.42]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.11, 0.11, 0.03, 24]} /><M c="#dfe6ec" r={0.1} /></mesh>
      {lp > 0.02 && <group position={[dP.rh[0], dP.rh[1] + 0.12, dP.rh[2] + 0.08]}><mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.22, 12]} /><M c="#23262c" /></mesh><mesh position={[0, 0, 0.12]} userData={{ noShadow: true }}><sphereGeometry args={[0.035, 12, 10]} /><meshBasicMaterial color="#fffbe0" /></mesh></group>}
      {kn > 0.02 && <group position={[dP.rh[0], dP.rh[1] + 0.12, dP.rh[2] + 0.06]}><mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.014, 0.014, 0.3, 8]} /><M c="#c4c8ce" r={0.3} /></mesh><mesh position={[0, 0, 0.16]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.045, 0.045, 0.16, 14]} /><M c="#e0503a" /></mesh></group>}
      {pa > 0.02 && <group position={[-0.05, 0.42, 0.68]} rotation={[-0.6, 0, 0]}><B p={[0, 0, 0]} s={[0.4, 0.5, 0.02]} c="#fbfbf8" />{[0.15, 0.08, 0.01, -0.06, -0.13].map((y, i) => <B key={y} p={[-0.04 + i * 0.01, y, -0.015]} s={[0.26 - i * 0.02, 0.018, 0.01]} c="#7a8a9a" />)}</group>}{wr > 0.02 && <mesh position={[0.2, 0.5, 0.64]} rotation={[0.5, 0, 0.3]}><cylinderGeometry args={[0.014, 0.014, 0.22, 8]} /><M c="#2f5fd0" /></mesh>}</> };
  const as = [hero, doc];
  if (t > 155.6 && t < 161.9) { const m = t < 159.6 ? nIn : go(t, [[2.85, 0.65], [4.2, 0.75], [5.3, 1.9], [5.3, 4.5]], 159.95, 161.7, -PI / 2 - 0.3, PI / 2, 0.3, 0); as.push({ id: "nurse", m, sway: shiver(t, 158.6, 160), P: mixP(P({ rh: [0.45, 0.25, 0.42] }), HUG, E(t, 158.9, 159.5)), L: { ...NURSE, ...(t > 158.3 ? SCARE : {}) } }); }
  const door = t < 150 ? 1 - E(t, 146.0, 146.9) : E(t, 155.6, 156.1);
  return { actors: as, node: <Clinic door={door} glug={cl(t, 159.2, 161)}>{ppl(as, t)}{lp > 0.5 && <pointLight position={[-0.1, 1.35, -0.4]} color="#fffbe0" intensity={2} distance={1.5} decay={1.5} />}</Clinic> };
};
// ================= весёлая неделя =================
const queue = (t: number): Sc2 => {
  const h: Actor = { id: "hero", m: go(t, [[0, -3.0], [0, -4.6], [0, -8.1]], 169.6, 171.7, PI, PI, 0.3, 0.4), P: REST, L: { ...HERO, mouth: "smile" } };
  const q: Actor[] = [0, 1, 2, 3].map((i): Actor => { const z = -8.1 + i * 1.05, sd = i % 2 ? 1 : -1, go1 = 169.45 + (3 - i) * 0.22, tr: V2[] = [[0, z], [sd * 0.9, z + 0.1], [sd * 2.2, z + 1.2], [sd * 2.3, z + 7], [sd * 2.3, z + 11.5]]; return { id: "q" + i, m: go(t, tr, go1, go1 + 3.4, turn(t, PI, 0.3 * sd, go1 - 0.95, go1 - 0.25), 0, 0.15, 0), P: mixP(REST, HUG, E(t, go1 - 0.3, go1 + 0.1)), L: { ...FEM[i + 1], ...(t > go1 - 0.3 ? SCARE : {}) } }; });
  const cash: Actor = { id: "cash", m: stand([0, -10], 0), P: P({ lh: [-0.3, 0.3, 0.42], rh: [0.3, 0.3, 0.42] }), L: { ...MEN[1], top: "#3f7fb8" } };
  return { actors: [h, ...q, cash], node: <Mall><Kiosk />{ppl([h, ...q, cash], t)}</Mall> };
};
const cinema = (t: number): Sc2 => {
  const e = Math.max(0, Math.sin(t * 4)), pp: Pose = P({ lh: [-0.22, 0.12, 0.5], rh: lerp3([0.12, 0.3, 0.5], [0.12, 0.86, 0.5], e) });
  const hero: Actor = { id: "hero", y: 0.27, m: stand([0, 0], 0), P: pp, L: { ...HERO, mouth: e > 0.6 ? "o" : "grin", eyes: "happy" }, kids: <group position={[0, 0.16, 0.55]}><mesh><cylinderGeometry args={[0.18, 0.13, 0.32, 18]} /><M c="#e8483a" /></mesh>{[0, 1, 2, 3, 4, 5].map((j) => <mesh key={j} position={[Math.cos(j) * 0.1, 0.18, Math.sin(j) * 0.1]}><icosahedronGeometry args={[0.065, 0]} /><M c="#ffe9a8" /></mesh>)}</group> };
  const o: Actor[] = [[-2, 1], [1, 1], [3, 1], [-3, 2], [-1, 2], [2, 2]].map(([i, r], k) => ({ id: "m" + k, y: 0.27 + r * 0.32, m: stand([i * 0.95, -r * 1.35], 0), P: REST, L: MEN[k % 5] }));
  return { actors: [hero], node: <Cinema t={t}>{ppl([hero, ...o], t)}</Cinema> };
};
const lift = (t: number): Sc2 => {
  const N0: V2 = [0.35, 1.85], H0: V2 = [-0.35, -0.55];
  const hero: Actor = { id: "hero", m: stand(H0, face(H0, N0)), P: mixP(REST, P({ rh: [0.6, 0.85, 0.35], rp: "wave", rr: -0.2 + Math.sin(t * 7) * 0.2 }), E(t, 176.6, 177) * (1 - E(t, 178.3, 178.8))), L: { ...HERO, mouth: t > 179 ? "smile" : "flat" } };
  const m = t < 178.0 ? go(t, [[3.2, 3.4], [1.6, 2.8], N0], 174.2, 176.2, -PI / 2, face(N0, H0), 0, 0.4) : go(t, [N0, [1.3, 2.3], [3.0, 2.6], [6, 2.6]], 178.3, 180.2, face(N0, H0), PI / 2, 0.3, 0);
  const drop = E(t, 177.75, 178.1), hug = E(t, 177.9, 178.3), nP = mixP(P({ rh: [0.42, 0.4, 0.5] }), HUG, hug), n: Actor = { id: "neigh", m, P: nP, sway: shiver(t, 177.5, 178.5), L: { ...FEM[2], top: "#7a9a5a", ...(t > 177.2 ? SCARE : {}) }, kids: drop < 0.01 ? <group position={[0.42, 0.56, 0.6]}><Drill /></group> : undefined };
  const as = t < 180.1 ? [hero, n] : [hero];
  return { actors: as, node: <Lift open={E(t, 175.6, 176.3)} floor={5}>{ppl(as, t)}{drop >= 0.01 && <group position={[0.72, 0.84 - drop * 0.74, 1.42]} rotation={[0, 2.4, drop * 1.4]} scale={0.8}><Drill /></group>}</Lift> };
};
const forget = (t: number): Sc2 => {
  const hero: Actor = { id: "hero", m: go(t, [[0.4, 0.2], [1.6, 0.6], [2.8, 0.66], [5.4, 0.9]], 180.6, 183.3, 0.4, PI / 2, 0.25, 0), P: P({ rh: [0.5, 0.1, 0.3] }), L: { ...HERO, mouth: "smile" } };
  const as = t < 183.2 ? [hero] : [];
  return { actors: as, node: <Home door={E(t, 181.2, 181.9) * (1 - E(t, 183.2, 183.8))}>{ppl(as, t)}<B p={[2.2, 0.36, 2.0]} s={[0.7, 0.72, 0.6]} c="#a8713f" /><group position={[2.2, 1.1, 2.0]} rotation={[0, -2.2, 0]} scale={0.78}><Helmet /></group></Home> };
};
// ================= метро =================
const HM: V2 = [0.25, 0.55];
type Rd = { d: number; k: number; from: V2; w: boolean; L: number };
const RIDERS: Rd[] = DOORX.flatMap((_, d) => [0, 1, 2, 3].map((k): Rd => ({ d, k, from: [[0.05, -0.55], [-0.78, -0.35], [0.72, 0.1], [-0.55, 0.55]][k] as V2, w: true, L: d * 4 + k }))).filter((r) => !(r.d === 3 && r.k === 2)).map((r, i) => ({ ...r, w: i % 4 !== 1 }));
export const metro = (t: number, near = false): Sc2 => {
  const jerk = Math.sin((t - 197.9) * 9) * 0.07 * E(t, 197.85, 197.95) * Math.exp(-Math.max(0, t - 197.95) * 2.2), op = t < 190 ? 1 - E(t, 188.3, 189.1) : E(t, 203.8, 204.5), hu = E(t, 198.9, 199.7), dn = E(t, 194, 195);
  const hero: Actor = { id: "hero", m: stand(HM, turn(t, PI - 0.25, PI, 199, 199.6)), sway: jerk + Math.sin(t * 2.1) * 0.012, P: { ...P({ rh: [0.68, 1.3, 0.05] }), headPitch: 0.42 * dn * (1 - hu) + 0.1 * E(t, 207.5, 208) }, L: { ...HERO, mouth: t > 200.5 && t < 208 ? "o" : "flat", eyes: t > 200.2 && t < 207.6 ? "wide" : "dot" }, kids: <><mesh position={[0.68, 2.05, 0.09]}><cylinderGeometry args={[0.022, 0.022, 1.2, 8]} /><M c="#e8dcc4" /></mesh><mesh position={[0.68, 1.4, 0.09]}><torusGeometry args={[0.1, 0.025, 10, 24]} /><M c="#e0b03e" /></mesh></> };
  const rs: Actor[] = RIDERS.map((r, i): Actor => { const dx = DOORX[r.d], p0: V2 = [dx + r.from[0], r.from[1]], t0 = 204.35 + r.k * 0.62, pts: V2[] = [p0, [dx + r.from[0] * 0.35, Math.min(-0.75, r.from[1] - 0.2)], [dx, -1.6], [dx, -2.6], [dx + (r.k % 2 ? -2 : 2) * 0.5, -4.6]], see = r.w && t > 200.3 + (i % 5) * 0.25, lk = E(t, 199.9 + (i % 4) * 0.15, 200.5 + (i % 4) * 0.15), a0 = PI + Math.sin(i * 2.3) * 0.9, a1 = a0 + Math.atan2(Math.sin(face(p0, HM) - a0), Math.cos(face(p0, HM) - a0)) * lk;
    const m = go(t, pts, t0, t0 + 1.75, a1, PI, 0.2, 0);
    return { id: "r" + i, m, sway: jerk * (0.8 + (i % 3) * 0.2) + Math.sin(t * 2.1 + i) * 0.01 + (see ? shiver(t, 201 + (i % 5) * 0.2, 204.4) : 0), P: see ? mixP(i % 3 ? REST : PHONE, HUG, E(t, 201.2 + (i % 5) * 0.2, 201.9 + (i % 5) * 0.2)) : i % 3 ? REST : PHONE, L: { ...(r.w ? FEM[(i * 5) % 9] : MEN[i % 3]), ...(see ? SCARE : {}) }, kids: i % 3 || see ? undefined : <Smart p={PHONE.rh} /> }; }).filter((a) => a.m.p[1] > -4.4);
  const tk = t > 212.4 && t < 220.9, gr: Actor = { id: "gran", y: 0.18, m: stand([-0.62, -1.16], turn(t, 0.1, 0.55, 212.2, 212.8)), P: { ...P({ lh: [-0.26, 0.24, 0.5], rh: [0.26, 0.24 + E(t, 219.4, 219.8) * Math.sin(t * 12) * 0.02, 0.5] }), headPitch: 0.25 * (1 - E(t, 212.2, 212.7)) + 0.25 * E(t, 218.9, 219.4) * (1 - E(t, 219.7, 220)) }, L: { ...GRAN, mouth: tk && (t < 216.8 || t > 219) ? flat(t, 213.4, 220.3, "flat") : "flat" }, kids: <group position={[0, 0.36, 0.6]} rotation={[-0.7, 0, 0]}><B p={[0, 0, 0]} s={[0.56, 0.42, 0.015]} c="#e9e4d6" />{Array.from({ length: 12 }, (_, i) => <B key={i} p={[-0.18 + (i % 4) * 0.12, 0.11 - Math.floor(i / 4) * 0.11, -0.012]} s={[0.1, 0.095, 0.006]} c={i % 5 === 1 ? "#23262c" : "#fff"} />)}</group> };
  if (t > 207.5) { hero.m = stand(HM, turn(t, PI, face(HM, [-0.62, -1.16]), 208.2, 209)); hero.L.mouth = flat(t, 217.6, 218.3, "flat"); }
  const as = [hero, ...rs, gr];
  return { actors: as, node: <Metro near={near} t={t} open={op} st={t < 189.6 || t > 203.1 ? 1 : 0}>{ppl(as, t)}<group position={[0.5, 0.36, -1.24]}><Cake /></group></Metro> };
};
const metroIn = (t: number): Sc2 => metro(t, true);
const Cross: React.FC<{ t: number }> = ({ t }) => { const k = E(t, 214.6, 215) * (1 - E(t, 220.7, 221)), n = [217.7, 217.85, 218.0].filter((x) => t > x).length; return k > 0 ? <div style={{ position: "absolute", left: 1230, top: 250, opacity: k, fontFamily: FONT, fontWeight: 900 }}><div style={{ fontSize: 44, color: "#fff", background: "rgba(20,16,12,0.8)", borderRadius: 14, padding: "6px 0", marginBottom: 14, textAlign: "center" }}>Река в Африке</div><div style={{ display: "flex", gap: 10 }}>{["Н", "И", "Л"].map((c, i) => <div key={c} style={{ width: 150, height: 150, background: "#fbf7ea", border: "6px solid #23262c", borderRadius: 12, fontSize: 116, lineHeight: "136px", textAlign: "center", color: t > 219.7 ? "#1f9f5c" : "#233a7a" }}>{i < n ? c : ""}</div>)}</div></div> : null; };
const viral = (t: number): Sc2 => { const h: Actor = { id: "hero", m: stand([-0.5, -0.3], 0.3), P: PHONE, L: { ...HERO, eyes: t > 222.4 ? "wide" : "dot", mouth: "o" }, kids: <Smart p={PHONE.rh} /> }; h.P = { ...PHONE, headPitch: 0.2 }; return { actors: [h], node: <Home night>{ppl([h], t)}</Home> }; };
const Viral: React.FC<{ t: number }> = ({ t }) => <Phone t={t} a={220.95} left={1160} bg="linear-gradient(#2a3f55,#101820)"><div style={{ position: "absolute", left: 22, right: 22, top: 70, height: 360, borderRadius: 26, background: "linear-gradient(#e8dcc4 0 40%,#a8483a 40% 60%,#7a6a5c 60%)", overflow: "hidden" }}>{[40, 120, 200, 280].map((x, i) => <div key={x} style={{ position: "absolute", left: x + (t - 221) * (i % 2 ? 40 : -34), top: 110 + (i % 2) * 30, width: 62, height: 150, borderRadius: 26, background: ["#d8574a", "#5aa06a", "#f0b43a", "#7a6fc0"][i] }}><div style={{ margin: "-20px 3px 0", height: 58, borderRadius: 20, background: "#e8b48c" }} /></div>)}<div style={{ position: "absolute", left: 150, top: 130, fontSize: 90 }}>▶</div></div><Row y={455} w={390} fs={28} c="transparent">Вагон опустел за 4 секунды</Row><div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontSize: 66, color: "#6ff0c8" }}>{Math.round(cl(t, 221.4, 223.2, 1200, 3000000)).toLocaleString("ru-RU")}</div><div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontSize: 32 }}>просмотров</div></Phone>;

const CL = { place: "КАБИНЕТ ВРАЧА", obst: CLIN_OBST, env: DAYIN, world: clinic };
const LF = { place: "ТВОЙ ПОДЪЕЗД", obst: LIFT_OBST, env: DAYIN, world: lift };
export const METV: Env = { ...ENV_HOME, sun: [1.5, 8, 4], sunC: "#fff4e0", sunI: 1.0, amb: 1.1, bg: "#1a1c24" };
const MT = { place: "МЕТРО, ВАГОН №4", obst: METRO_OBST, env: METV, world: (t: number) => metro(t) };
const k = K;
export const SHOTS: Shot2[] = [
  { ...CL, a: 143.7, b: 146.6, clock: hm(10, 0), keys: k(143.7, 146.6, [-0.9, 1.8, 2.6], [1.8, 1.0, 0], [-0.3, 1.6, 2.0], [0.3, 1.05, -0.4], 46) },
  { ...CL, a: 146.6, b: 149.6, clock: hm(10, 1), dir: -1, keys: k(146.6, 149.6, [0.3, 1.6, 2.1], [-0.05, 1.1, -0.45], [-0.1, 1.55, 1.35], [0.1, 1.15, -0.45]) },
  { ...CL, a: 149.6, b: 152.2, clock: hm(10, 4), keys: k(149.6, 152.2, [-0.1, 1.2, 1.9], [0.0, 0.7, -0.45], [-0.2, 1.5, 1.7], [-0.2, 1.0, -0.4]) },
  { ...CL, a: 152.2, b: 155.7, clock: hm(10, 9), dir: -1, keys: k(152.2, 155.7, [0.7, 1.55, 1.2], [-0.4, 1.12, -0.4], [0.5, 1.5, 0.95], [-0.5, 1.15, -0.4]), over: (t) => <Tag t={t} a={154.2} b={155.7} c="#6ff0c8">АНАЛИЗЫ: 10 ИЗ 10</Tag> },
  { ...CL, a: 155.7, b: 158.0, clock: hm(10, 11), keys: k(155.7, 158, [0.1, 1.7, 2.4], [2.5, 1.05, 0.4], [0.7, 1.55, 1.7], [2.7, 1.1, 0.6], 46) },
  { ...CL, a: 158.0, b: 159.0, clock: hm(10, 11) + 3, dir: -1, keys: k(158, 159, [1.6, 1.55, 1.15], [0.45, 1.12, -0.5], [1.45, 1.5, 0.9], [0.45, 1.15, -0.5]) },
  { ...CL, a: 159.0, b: 160.8, clock: hm(10, 11) + 4, keys: k(159, 160.8, [1.2, 1.55, 0.1], [2.85, 1.15, 0.6], [1.0, 1.6, 0.2], [3.3, 1.05, 0.7], 46) },
  { ...CL, a: 160.8, b: 163.6, clock: hm(10, 11) + 7, dir: -1, keys: k(160.8, 163.6, [-0.2, 1.75, 2.6], [0.4, 1.0, -0.3], [-0.2, 1.65, 2.1], [-0.1, 1.05, -0.4], 48) },
  { ...CL, a: 163.6, b: 167.4, clock: hm(10, 12), keys: k(163.6, 167.4, [0.9, 1.6, 1.0], [-0.55, 1.05, -0.35], [0.55, 1.55, 0.85], [-0.62, 1.12, -0.35]), over: (t) => <Tag t={t} a={165.4} b={167.4} c="#ff6a5e" left={60} top={330} fs={48}>«НЕ ПРИХОДИТЬ»</Tag> },
  { a: 167.4, b: 171.9, place: "ЛЮБАЯ ОЧЕРЕДЬ", clock: hm(12, 0), obst: [...MALL_OBST, [-1.4, 1.4, -9.35, -8.65, 1]], env: MALLV, world: queue, dir: -1, keys: k(167.4, 171.9, [1.4, 2.0, -2.0], [0, 1.0, -6.5], [1.1, 1.8, -4.6], [0, 1.05, -8.2], 48), over: (t) => <Tag t={t} a={170.7} b={171.9} c="#6ff0c8">ТЫ ПЕРВЫЙ</Tag> },
  { a: 171.9, b: 174.2, place: "КИНОТЕАТР", clock: hm(19, 30), obst: [], env: { ...DAYIN, sunI: 0.35, amb: 0.6, sky: "#a8b4e8", ground: "#5a2f3a", bg: "#1a0f18" }, world: cinema, keys: k(171.9, 174.2, [0.4, 1.7, 2.2], [0, 1.0, 0], [0.2, 2.1, 4.2], [0, 1.05, -0.6], 48) },
  { ...LF, a: 174.2, b: 177.0, clock: hm(8, 10), dir: -1, keys: k(174.2, 177, [-1.8, 1.8, 4.6], [0.3, 1.05, 1], [-1.0, 1.65, 3.9], [0.15, 1.1, 0.8], 46) },
  { ...LF, a: 177.0, b: 179.0, clock: hm(8, 10) + 4, keys: k(177, 179, [-0.95, 1.6, 0.35], [0.4, 1.12, 1.85], [-0.95, 1.6, 0.5], [0.8, 1.0, 2.0], 50) },
  { ...LF, a: 179.0, b: 180.7, clock: hm(8, 10) + 7, dir: -1, keys: k(179, 180.7, [1.0, 2.0, 4.0], [0.25, 0.7, 0.9], [0.9, 1.8, 3.6], [0.25, 0.65, 0.9], 44), over: (t) => <Tag t={t} a={179.2} b={180.7} left={230} top={300} c="#6ff0c8">ТИШИНА</Tag> },
  { a: 180.7, b: 184.55, place: "ПОНЕДЕЛЬНИК", clock: hm(8, 20), obst: FLAT_OBST, env: DAYIN, world: forget, keys: [{ t: 180.7, p: [-0.9, 1.7, 2.6], l: [1.3, 1.0, 0.6], fov: 46 }, { t: 182.8, p: [0.6, 1.55, 1.6], l: [2.6, 1.0, 1.0], fov: 46 }, { t: 184.6, p: [1.2, 1.4, 1.35], l: [2.2, 1.05, 2.0], fov: 46 }] },
  { ...MT, a: 184.55, b: 189.6, clock: hm(8, 40), dir: -1, keys: k(184.5, 189.6, [-3.2, 1.9, 2.3], [-1.8, 1.0, -0.8], [0.6, 1.75, 2.9], [-0.2, 1.05, -0.4], 50) },
  { ...MT, world: metroIn, a: 189.6, b: 193.9, clock: hm(8, 41), keys: k(189.6, 193.9, [3.9, 2.25, 1.2], [0.6, 0.85, -0.3], [2.9, 2.1, 1.25], [0.0, 0.95, -0.1], 58), over: (t) => <Tag t={t} a={190.4} b={193.9} top={150}>150 ЧЕЛОВЕК · <span style={{ color: "#ff9ac0" }}>75 ЖЕНЩИН</span></Tag> },
  { ...MT, world: metroIn, a: 193.9, b: 197.8, clock: hm(8, 42), dir: -1, keys: k(193.9, 197.8, [-0.4, 1.05, -0.65], [0.3, 1.15, 0.5], [-0.3, 0.9, -0.6], [0.25, 1.2, 0.5], 58), over: (t) => <Tag t={t} a={194.4} b={197.8} left={1120} top={190} fs={56}>ДО СТАНЦИИ <span style={{ color: "#f0b25e" }}>{t < 195.2 ? "2:00" : t < 196.2 ? "1:59" : t < 197.2 ? "1:58" : "1:57"}</span></Tag> },
  { ...MT, world: metroIn, a: 197.8, b: 200.4, clock: hm(8, 42) + 20, keys: k(197.8, 200.4, [0.1, 1.4, -0.85], [0.15, 1.15, 0.5], [0.05, 1.5, -0.65], [0.25, 1.25, 0.5], 58) },
  { ...MT, a: 200.4, b: 203.1, clock: hm(8, 42) + 24, dir: -1, keys: k(200.4, 203.1, [0.3, 1.75, 2.7], [-1.0, 1.1, -0.4], [0.5, 1.7, 2.4], [-1.5, 1.12, -0.4], 52) },
  { ...MT, a: 203.1, b: 207.7, clock: hm(8, 44), keys: k(203.1, 207.7, [2.6, 1.9, 2.8], [0.6, 1.0, -0.8], [1.6, 2.0, 3.4], [-0.2, 0.95, -0.7], 54), over: (t) => <Tag t={t} a={205.6} b={207.7} top={150} c="#ff6a5e">{Math.min(4, Math.max(1, Math.ceil((t - 204.4) / 0.62)))} СЕК</Tag> },
  { ...MT, a: 207.7, b: 212.0, clock: hm(8, 44) + 8, dir: -1, keys: k(207.7, 212, [-1.9, 1.75, 2.5], [-0.1, 0.9, -0.7], [-1.25, 1.45, 1.6], [0.1, 0.75, -1.1], 48) },
  { ...MT, a: 212.0, b: 217.0, clock: hm(8, 45), keys: k(212, 217, [-1.35, 1.5, 1.2], [-0.35, 1.05, -1.1], [-1.2, 1.4, 0.85], [-0.38, 1.1, -1.1], 44), over: (t) => <Cross t={t} /> },
  { ...MT, world: metroIn, a: 217.0, b: 218.65, clock: hm(8, 45) + 5, dir: -1, keys: k(217, 218.65, [0.45, 1.45, -0.95], [-0.12, 1.15, 0.55], [0.4, 1.42, -0.85], [-0.12, 1.17, 0.55], 54), over: (t) => <Cross t={t} /> },
  { ...MT, a: 218.65, b: 220.95, clock: hm(8, 45) + 7, keys: k(218.65, 220.95, [-1.3, 1.45, 1.0], [-0.35, 1.05, -1.1], [-1.15, 1.4, 0.75], [-0.38, 1.1, -1.1]), over: (t) => <Cross t={t} /> },
  { a: 220.95, b: P3_END, place: "ВЕЧЕР ТОГО ЖЕ ДНЯ", clock: hm(21, 0), obst: FLAT_OBST, env: { ...DAYIN, sunI: 0.5, amb: 0.6, bg: "#12172a" }, world: viral, keys: k(220.9, 224, [0.2, 1.6, 2.1], [0.0, 1.1, -0.3], [0.1, 1.5, 1.6], [0.05, 1.12, -0.3]), over: (t) => <Viral t={t} /> },
];
export const KEYS = new Set("врачу мужчина здоровы медсестра раз два три больше весело первый свободен лифте сверлит шлем метро пятьдесят женщины минуты пол голову пустеет четыре дедушка торт нил подходит миллиона".split(" "));
export const FLED = [160, 169.3, 169.6, 169.8, 170.0, 178.3, ...Array.from({ length: 75 }, (_, i) => 204.4 + i * 0.03)];
export const Part3: React.FC = () => <PartView shots={SHOTS} t0={P3_START} t1={P3_END} keys={KEYS} fled0={5} fled={FLED} counter={() => true} extra={(t) => <><BigNum t={t} at={[158.15, 158.85, 159.75]} left={t < 159 ? 1000 : -900} top={170} /><BigNum t={t} at={[200.6, 201.4, 202.05]} left={900} top={170} /></>} />;
export const Part3Sound: React.FC = () => <PartSound t0={P3_START} sfx={[["door_open.ogg", 155.6, 0.18], ["door_close_01.ogg", 183.6, 0.18], ["door_close_01.ogg", 188.9, 0.15], ["door_open.ogg", 203.9, 0.15]]} />;
