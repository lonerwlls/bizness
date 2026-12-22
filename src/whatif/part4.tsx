// «Что если…», часть 4 (3:44–5:17): человек-потоп, комментарий, работа, друзья, мама, полгода один, Гоша ставит приложение.
import React from "react";
import { Actor, B, E, M, Pic, REST, V2, cl, face, go, label, lerp3, mixP, stand, turn } from "./kit";
import { ENV_DAY, HIDE, HUG, PHONE, SHRUG, Smart, hm } from "./part1";
import { GOSHA, KITV } from "./part2";
import { ANCHOR, BOSS, DAYIN, FEM, HERO, INTV, K, Laptop, MEN, MOM, NIGHT, P, PI, flat, ppl } from "./lib";
import { FLAT_OBST, Helmet, Home, KIT_OBST, Kitchen } from "./sets2";
import { Plant, STREET_OBST, Street } from "./sets";
import { OFF_OBST, Office, STUD_OBST, Studio } from "./sets3";
import { Env, FONT, PartSound, PartView, Phone, Row, Sc2, Shot2, Tag } from "./ui";

export const P4_START = 223.95, P4_END = 316.55;
const news = (t: number): Sc2 => {
  const an: Actor = { id: "anchor", m: stand([-1.25, -1.0], turn(t, 0.05, 0.5, 227.4, 228.2)), P: mixP(P({ lh: [-0.3, 0.3, 0.42], rh: [0.3, 0.3, 0.42] }), P({ lh: [-0.62, 0.7, 0.3], rh: [0.3, 0.3, 0.42], lp: "point" }), 0), L: { ...ANCHOR, mouth: flat(t, 224.2, 230.6, "flat") } };
  an.P = mixP(an.P, P({ lh: [-0.3, 0.3, 0.42], rh: [0.72, 0.75, 0.2], rp: "wave" }), E(t, 227.6, 228.2));
  return { actors: [an], node: <Studio t={t} mode="map" k={cl(t, 228, 230.4, 0.02, 1)}>{ppl([an], t)}</Studio> };
};
const Flood: React.FC<{ t: number }> = ({ t }) => { const k = E(t, 224.9, 225.3) * (1 - E(t, 226.2, 226.5)); return k > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 640, opacity: k, textAlign: "center" }}><span style={{ background: "#d8342c", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 104, padding: "10px 50px" }}>ЧЕЛОВЕК-ПОТОП</span></div> : null; };
const Umb: React.FC<{ c: string }> = ({ c }) => <group><mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.018, 0.018, 1.15, 10]} /><M c="#5a3a28" /></mesh><mesh position={[0, 0.98, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.72, 8, 8, 0, PI * 2, 0, PI / 2]} /><M c={c} two /></mesh></group>;
const S0: V2 = [2.6, 0.1];
const offers = (t: number): Sc2 => {
  const no = E(t, 236.2, 236.6), hero: Actor = { id: "hero", m: stand(S0, turn(t, -PI / 2 + 0.5, -PI / 2 + 0.2, 231, 231.6)), P: mixP(REST, P({ lh: [-0.42, 0.5, 0.6], rh: [0.42 + Math.sin(t * 8) * 0.08 * no, 0.5, 0.6], lp: "wave", rp: "wave", headTurn: Math.sin(t * 7) * 0.22 * no }), no), L: { ...HERO, mouth: "flat" } };
  const mk = (id: string, i: number, z: number, x: number, t0: number, c: string, look: typeof MEN[0]): Actor => ({ id, m: go(t, [[x - 5, z], [x - 2, z], [x, z]], t0, t0 + 1.7, PI / 2, face([x, z], S0), 0, 0.4), P: P({ rh: [0.5, 0.35, 0.42] }), L: { ...look, mouth: "grin" }, kids: <group position={[0.5, 0.42, 0.48]} rotation={[0.15, 0, -0.1]}><Umb c={c} /></group> });
  const nap: Actor = { id: "nap", m: go(t, [[-4, 0.55], [-1, 0.5], [1.5, 0.45]], 232.0, 234.0, PI / 2, face([1.5, 0.45], S0), 0, 0.4), P: P({ lh: [-0.28, 0.12, 0.62], rh: [0.28, 0.12, 0.62] }), L: { ...BOSS, mouth: flat(t, 233.6, 235.8, "grin") }, kids: <group position={[0, 0.26, 0.72]}><B p={[0, 0, 0]} s={[0.62, 0.5, 0.44]} c="#8fd0ef" /><Pic p={[-0.32, 0.02, 0]} w={0.4} h={0.2} ry={-PI / 2} map={label("0–99 лет", "#ffffff", "#24506a", 256, 128, 46)} /><B p={[0, 0.02, 0.155]} s={[0.5, 0.24, 0.01]} c="#fff" /><B p={[0, 0.02, -0.155]} s={[0.5, 0.24, 0.01]} c="#fff" /></group> };
  const as = t < 233.4 ? [hero, mk("u1", 0, -0.75, 1.6, 229.8, "#d8574a", MEN[0]), mk("u2", 1, 0.3, 0.5, 230.1, "#4a8fe0", MEN[4])] : [hero, nap];
  return { actors: as, node: <Street t={t}>{ppl(as, t)}</Street> };
};
const Cheque: React.FC<{ t: number }> = ({ t }) => <><Tag t={t} a={231.9} b={233.35} left={1130} top={200} fs={58}>ЗОНТЫ: 50 000 ₽</Tag><Tag t={t} a={234.6} b={236.6} left={1010} top={170} fs={48} c="#6ff0c8">ПОДГУЗНИКИ: 500 000 ₽</Tag></>;
const readC = (t: number): Sc2 => { const h: Actor = { id: "hero", m: stand([-0.6, -0.35], 0.35), P: { ...PHONE, headPitch: 0.24 }, L: { ...HERO, mouth: "flat", eyes: t > 243 && t < 246 ? "wide" : "dot" }, kids: <Smart p={PHONE.rh} /> }; if (t > 246.5) { const k = E(t, 246.6, 247.4); h.P = mixP(h.P, P({ rh: [0.36, 0.0, 0.4], headPitch: 0.32, headTilt: 0.08 }), k); h.kids = <Smart p={h.P.rh} />; } return { actors: [h], node: <Home night lamp={3}>{ppl([h], t)}</Home> }; };
const Comment: React.FC<{ t: number }> = ({ t }) => <Phone t={t} a={237.2} b={246.4} left={1170}><div style={{ position: "absolute", left: 30, top: 60, fontSize: 32 }}>Комментарии</div>{["ахаха", "человек-потоп 😂", "фейк"].map((s, i) => <Row key={s} y={120 + i * 74 - 230 * E(t, 238.6, 239.2)} w={385} c="#1f2a34" fs={26}>{s}</Row>)}<Row y={130} w={396} k={E(t, 240.0, 240.4)} c="#2f5d50" fs={36}><div style={{ fontSize: 24, color: "#6ff0c8", marginBottom: 8 }}>девушка из того вагона</div><span style={{ opacity: cl(t, 242.7, 243) }}>Я ехала на собеседование. </span><span style={{ opacity: cl(t, 244.6, 244.9) }}>Готовилась два месяца. </span><span style={{ opacity: cl(t, 246.0, 246.2) }}>Не дошла.</span></Row></Phone>;
// она: папка, закрытая дверь, время 9:00
const interview = (t: number): Sc2 => {
  const go1 = 246.6, m = t < 245.6 ? stand([5.4, -0.9], turn(t, PI - 0.4, PI - 0.2, 243, 244)) : go(t, [[5.4, -0.9], [4.6, -0.4], [2.6, -0.2], [-2, -0.2]], go1, go1 + 4, turn(t, PI - 0.2, 0.2, 245.7, 246.5), -PI / 2, 0.35, 0);
  const g: Actor = { id: "intv", m, P: { ...P({ lh: [-0.16, 0.06, 0.5], rh: [0.18, 0.0, 0.5] }), headPitch: 0.28 * E(t, 245.4, 246.2) }, L: { ...INTV, mouth: "flat" }, kids: <group position={[0, 0.12, 0.5]} rotation={[-0.15, 0, 0]}><B p={[0, 0, 0]} s={[0.44, 0.56, 0.04]} c="#e0b03e" /></group> };
  return { actors: [g], node: <Street t={t}>{ppl([g], t)}<B p={[5.4, 1.1, -1.86]} s={[1.15, 2.2, 0.1]} c="#e8dcc4" /><B p={[5.4, 1.05, -1.8]} s={[0.98, 2.05, 0.06]} c="#3a4a6a" /><B p={[5.4, 1.5, -1.76]} s={[0.66, 0.3, 0.02]} c="#fff" /></Street> };
};
const Late: React.FC<{ t: number }> = ({ t }) => <Tag t={t} a={244.7} b={247.4} left={90} top={600} fs={46} c="#ff6a5e">СОБЕСЕДОВАНИЕ 9:00<br />СЕЙЧАС 9:47</Tag>;
// каждая третья
const three = (t: number): Sc2 => {
  const on = E(t, 255.1, 255.6), bl = E(t, 259.7, 260.4);
  const as: Actor[] = [-1, 0, 1].map((i): Actor => ({ id: "t" + i, m: stand([i * 1.05, -0.3], turn(t, 0, i === 0 ? 0 : -i * 0.12, 256, 257)), P: i === 0 ? { ...mixP(REST, HIDE, bl * 0), headPitch: 0.24 * E(t, 258.9, 259.7), headTurn: 0.3 * E(t, 259, 259.8), lh: lerp3([-0.52, 0, 0.22], [-0.16, 0.05, 0.46], E(t, 259, 259.6)), rh: lerp3([0.52, 0, 0.22], [0.16, 0.0, 0.46], E(t, 259, 259.6)) } : REST, L: { ...[FEM[2], INTV, FEM[1]][i + 1], mouth: "flat", ...(i === 0 && bl > 0.3 ? { skin: "#f9b8a0" } : {}) } }));
  return { actors: as, node: <group><mesh rotation={[-PI / 2, 0, 0]}><planeGeometry args={[40, 30]} /><M c="#3a4a6a" /></mesh><mesh position={[0, 4, -5]} userData={{ noShadow: true }}><planeGeometry args={[40, 12]} /><meshBasicMaterial color="#22304c" /></mesh><mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, -0.3]} userData={{ noShadow: true }}><circleGeometry args={[0.62, 40]} /><meshBasicMaterial color="#6ff0c8" transparent opacity={0.55 * on} /></mesh><spotLight position={[0, 5, 1]} angle={0.2} penumbra={0.6} intensity={60 * on} color="#fff0d0" />{ppl(as, t)}</group> };
};
const guilt = (t: number): Sc2 => {
  const h: Actor = { id: "hero", m: go(t, [[1.6, 0.2], [0, 0.2], [-4, 0.2]], 259.5, 265.5, -PI / 2, -PI / 2, 0.1, 0), P: { ...REST, headPitch: 0.35 }, L: { ...HERO, mouth: "flat" } };
  return { actors: [h], node: <Street t={t}>{ppl([h], t)}</Street> };
};
// ================= работа =================
const BO: V2 = [0.55, 0.75], HO: V2 = [-0.55, 0.85];
const office = (t: number): Sc2 => {
  const hm1 = go(t, [[-0.9, 3.2], [-0.8, 2.2], HO], 263.6, 265.9, PI, face(HO, BO), 0, 0.4), pt = E(t, 268.6, 269) * (1 - E(t, 273.4, 273.9)), sh = E(t, 277.2, 277.6) * (1 - E(t, 278.2, 278.6)), fi = E(t, 279.7, 280.1);
  const boss: Actor = { id: "boss", m: stand(BO, t < 274 ? turn(t, face(BO, HO), 0.2 + PI * 0.75, 268.3, 268.9) : t < 279.4 ? turn(t, 0.2 + PI * 0.75, face(BO, HO), 273.9, 274.5) : turn(t, face(BO, HO), 1.2, 279.5, 280.1)), P: mixP(mixP(REST, P({ rh: [0.62, 0.6, 0.45], rp: "wave" }), Math.max(pt, fi)), SHRUG, sh), L: { ...BOSS, mouth: t > 264 && (t < 280.6) && !(t > 266 && t < 268) ? flat(t, 268.2, 280.6, "flat") : "flat" } };
  const hero: Actor = { id: "hero", m: { ...hm1, ry: t > 266.4 ? turn(t, face(HO, BO), t < 274 ? PI - 0.4 : face(HO, BO), 269, 269.8) : hm1.ry }, P: { ...REST, headPitch: 0.12 }, L: { ...HERO, mouth: "flat" } };
  if (t > 274) hero.m.ry = turn(t, PI - 0.4, face(HO, BO), 274, 274.7);
  return { actors: [boss, hero], node: <Office on={Math.min(5, Math.max(0, Math.floor((t - 268.6) / 0.55)))}>{ppl([boss, hero], t)}<Plant p={[1.75, 0, 0.9]} s={1.25} /></Office> };
};
// ================= друзья: пары за столом, приглашение без него =================
const friends = (t: number): Sc2 => {
  const look = E(t, 283.4, 284), W = [[-1.35, -0.35, 1, MEN[1]], [1.35, -0.35, -1, MEN[2]], [-0.75, -1.2, 0.5, FEM[0]], [0.75, -1.2, -0.5, FEM[1]]] as const;
  const as: Actor[] = W.map(([x, z, d, L], i): Actor => ({ id: "fr" + i, m: stand([x, z], Math.abs(d) === 1 ? (d * PI) / 2 : d * 0.5), P: i === 0 ? mixP(P({ rh: [0.3, 0.3, 0.5] }), P({ ...HUG, rh: [0.3, 0.2, 0.6] }), look) : { ...P({ rh: [0.35, 0.3 + Math.max(0, Math.sin(t * 2 + i)) * 0.12, 0.5] }), headTurn: i > 1 ? 0 : 0.1 }, L: { ...L, mouth: t > 285.4 && i > 1 ? "grin" : "smile" } }));
  const ring = t > 281.8 && t < 285 ? Math.sin(t * 40) * 0.006 : 0;
  return { actors: as, node: <Home night>{ppl(as, t)}<mesh position={[0, 0.5, -0.3]}><cylinderGeometry args={[0.62, 0.62, 0.05, 36]} /><M c="#a8713f" /></mesh><mesh position={[0, 0.25, -0.3]}><cylinderGeometry args={[0.07, 0.2, 0.5, 14]} /><M c="#5a3a28" /></mesh><mesh position={[0, 0.555, -0.45]}><cylinderGeometry args={[0.26, 0.26, 0.04, 30]} /><M c="#f2b63a" /></mesh>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.26) * 0.15, 0.58, -0.45 + Math.sin(i * 1.26) * 0.15]}><cylinderGeometry args={[0.035, 0.035, 0.02, 12]} /><M c="#c8302a" /></mesh>)}<group position={[ring, 0.54, 0.02]} rotation={[0, 0.2, 0]}><B p={[0, 0, 0]} s={[0.17, 0.02, 0.32]} c="#16171b" /><mesh position={[0, 0.012, 0]} rotation={[-PI / 2, 0, 0]} userData={{ noShadow: true }}><planeGeometry args={[0.15, 0.29]} /><meshBasicMaterial color={ring ? "#7fe0a8" : "#1f2a34"} /></mesh></group></Home> };
};
const Miss: React.FC<{ t: number }> = ({ t }) => <Phone t={t} a={281.4} b={285.2} left={1290} bg="#17364a"><div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontSize: 54 }}>{t < 283.3 ? "Ты звонишь…" : "Перезвоню"}</div><div style={{ position: "absolute", left: 145, top: 290, width: 150, height: 150, borderRadius: 75, background: "#e2ad86", overflow: "hidden" }}><div style={{ height: 46, background: "#3a2a20" }} /><div style={{ margin: "18px 0 0 38px", display: "flex", gap: 44 }}><i style={{ width: 14, height: 22, borderRadius: 9, background: "#1b1a22" }} /><i style={{ width: 14, height: 22, borderRadius: 9, background: "#1b1a22" }} /></div></div><div style={{ position: "absolute", left: 160, top: 560, width: 120, height: 120, borderRadius: 60, background: t < 283.3 ? "#3fb87a" : "#d8342c" }} /></Phone>;
// ================= мама =================
const momSelf = (t: number): Sc2 => { const a: Actor = { id: "mom", m: stand([0, -0.2], 0.05), P: { ...P({ rh: [0.3, 0.3, 0.45] }), headTilt: 0.12 * E(t, 289.8, 290.4) }, L: { ...MOM, mouth: flat(t, 289.9, 291.0, "smile") } }; return { actors: [a], node: <Kitchen t={t}>{ppl([a], t)}</Kitchen> }; };
const heroMom = (t: number): Sc2 => { const h: Actor = { id: "hero", m: stand([0, -1.3], 0), P: { ...REST, headPitch: 0.18 * E(t, 291.1, 291.6) }, L: { ...HERO, mouth: t < 290.8 ? "smile" : flat(t, 292.0, 292.8, "flat") } }; return { actors: [h], node: <Home night>{ppl([h], t)}</Home> }; };
const off = (t: number): Sc2 => { const k = E(t, 293.5, 294.1), L = { ...PHONE, headPitch: 0.25 }, h: Actor = { id: "hero", m: stand([-0.2, -0.3], 0.15), P: mixP(L, P({ rh: [0.4, 0.0, 0.42], headPitch: 0.3 }), k), L: { ...HERO, mouth: "flat" } }; h.kids = <Smart p={h.P.rh} off={t > 293.6} />; return { actors: [h], node: <Home night lamp={0.5 + 2.5 * (1 - k)}>{ppl([h], t)}{k < 0.9 && <pointLight position={[-0.05, 1.1, 0.45]} color="#a8c8ff" intensity={2.2 * (1 - k)} distance={2} decay={1.4} />}</Home> }; };
const ask = (t: number): Sc2 => { const w = E(t, 297.7, 298.1), h: Actor = { id: "hero", m: stand([-0.45, -0.3], 0.12), P: mixP(P({ lh: [-0.5, 0.3, 0.42], rh: [0.5, 0.3 + Math.sin(t * 4) * 0.05, 0.42], lp: "wave", rp: "wave", lr: 0.5, rr: -0.5 }), P({ rh: [0.72, 0.62, 0.42], rp: "point", rr: -1.2 }), w), L: { ...HERO, mouth: flat(t, 295.1, 300.6, "smile") } }; return { actors: [h], node: <Home>{ppl([h], t)}</Home> }; };
const SubBtn: React.FC<{ t: number }> = ({ t }) => { const k = E(t, 297.7, 298.1), pr = t > 298.6 ? 1 : 0; return k > 0 ? <div style={{ position: "absolute", left: 1130, top: 400, opacity: k, transform: `scale(${(0.8 + 0.2 * k) * (1 - 0.08 * Math.sin(PI * cl(t, 298.45, 298.8)))})`, background: pr ? "#3a3f48" : "#e0302a", borderRadius: 60, padding: "26px 60px", fontFamily: FONT, fontWeight: 900, fontSize: 66, color: "#fff", boxShadow: "0 14px 40px rgba(0,0,0,0.5)" }}>{pr ? "✓ ТЫ С НАМИ" : "ПОДПИСАТЬСЯ"}</div> : null; };
// ================= полгода спустя =================
const Desk: React.FC<{ children?: React.ReactNode }> = ({ children }) => <group position={[-0.1, 0, 0.25]}><B p={[0, 0.5, 0]} s={[1.4, 0.05, 0.6]} c="#a8713f" />{[-0.62, 0.62].map((x) => <B key={x} p={[x, 0.25, 0]} s={[0.06, 0.5, 0.5]} c="#7a4b2e" />)}{children}</group>;
const Hook = <group position={[2.72, 1.3, 1.75]} rotation={[0, -PI / 2, 0]}><B p={[0, 0.52, -0.24]} s={[0.4, 0.09, 0.05]} c="#5a3a28" /><mesh position={[0, 0.46, -0.16]}><torusGeometry args={[0.07, 0.016, 8, 18]} /><M c="#c4c8ce" r={0.3} /></mesh><group scale={0.7} position={[0, 0.06, 0]}><Helmet /></group></group>;
const alone = (t: number): Sc2 => {
  const gin = go(t, [[5, 0.66], [2.9, 0.66], [1.6, 0.4], [1.05, 0.15]], 306.4, 308.6, -PI / 2, -PI / 2 - 0.1, 0, 0.4), g2 = t > 306.2, face2: V2 = [1.05, 0.15];
  const h: Actor = { id: "hero", m: stand([-0.1, -0.45], t < 307 ? 0 : turn(t, 0, 0.9, 307.4, 308.1)), P: mixP(P({ lh: [-0.22, 0.12, 0.5 + Math.sin(t * 9) * 0.02], rh: [0.22, 0.12, 0.5 - Math.sin(t * 9) * 0.02], headPitch: 0.18 }), mixP(REST, SHRUG, E(t, 310.6, 311) * (1 - E(t, 311.8, 312.3))), E(t, 307.3, 308)), L: { ...HERO, mouth: t > 309 && t < 312 ? "o" : "flat" } };
  const ph = E(t, 308.4, 308.9), pt = E(t, 311.4, 311.8), P0 = mixP(REST, PHONE, ph), g: Actor = { id: "gosha", m: { ...gin, ry: t > 309 ? turn(t, -PI / 2 - 0.1, face(face2, [-0.1, -0.45]) + 0.55, 309, 310) : gin.ry }, P: mixP(P0, P({ lh: [-0.5, 0.9, 0.35], rh: [0.2, 0.3, 0.52], lp: "point" }), pt), L: { ...GOSHA, mouth: flat(t, 311.4, 316.3, "grin") }, kids: ph > 0.05 ? <Smart p={mixP(P0, PHONE, pt).rh} /> : undefined };
  const as = g2 ? [h, g] : [h];
  return { actors: as, node: <Home night door={E(t, 306.3, 306.9) * (1 - E(t, 308.4, 309.1))} lamp={2.6}>{ppl(as, t)}<Desk><Laptop p={[0, 0.53, 0.02]} ry={PI} /><mesh position={[0.5, 0.6, 0.05]}><cylinderGeometry args={[0.05, 0.04, 0.14, 16]} /><M c="#d8574a" /></mesh></Desk>{Hook}<pointLight position={[-0.1, 1.0, -0.02]} color="#a8c8ff" intensity={0.7} distance={2} decay={1.4} /></Home> };
};
const AppIn: React.FC<{ t: number }> = ({ t }) => { const p = cl(t, 309.2, 310.6); return <Phone t={t} a={308.9} b={314.4} left={120} bg="linear-gradient(#5a2a5c,#1c1428)"><div style={{ position: "absolute", left: 135, top: 130, width: 170, height: 170, borderRadius: 44, background: "#ff5f86", fontSize: 110, textAlign: "center", lineHeight: "170px" }}>♥</div><div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontSize: 46 }}>Знакомства</div>{p < 1 ? <div style={{ position: "absolute", left: 60, top: 440, width: 300, height: 26, borderRadius: 13, background: "#3a2a48" }}><div style={{ width: `${p * 100}%`, height: 26, borderRadius: 13, background: "#6ff0c8" }} /></div> : <><Row y={430} w={390} k={E(t, 311.5, 311.8)} c="#3a2a48" fs={31}>фото <span style={{ color: "#6ff0c8" }}>✓ безопасно</span></Row><Row y={530} w={390} k={E(t, 312.1, 312.4)} c="#3a2a48" fs={31}>видео <span style={{ color: "#6ff0c8" }}>✓ безопасно</span></Row></>}</Phone>; };

const FLX = { obst: FLAT_OBST }, EVE: Env = { ...DAYIN, sunI: 0.5, amb: 0.62, sky: "#c0c8e8", bg: "#12172a" };
const OF = { place: "ОФИС", obst: OFF_OBST, env: DAYIN, world: office };
const ST = { place: "УЛИЦА", obst: STREET_OBST, env: ENV_DAY };
const HN = { place: "ПОЛГОДА СПУСТЯ", ...FLX, env: { ...NIGHT, amb: 0.75, sunI: 0.8 }, world: alone };
const k = K;
export const SHOTS: Shot2[] = [
  { a: 223.95, b: 226.55, place: "НОВОСТИ", clock: hm(21, 0), obst: STUD_OBST, env: { ...DAYIN, sunI: 0.9, amb: 0.8 }, world: news, keys: k(223.9, 226.6, [-0.6, 1.6, 3.6], [-0.4, 1.3, -1], [-1.0, 1.55, 2.4], [-0.9, 1.2, -1]), over: (t) => <Flood t={t} /> },
  { a: 226.55, b: 230.75, place: "НОВОСТИ", clock: hm(21, 1), obst: STUD_OBST, env: { ...DAYIN, sunI: 0.9, amb: 0.8 }, world: news, dir: -1, keys: k(226.5, 230.8, [-0.3, 1.7, 2.9], [0.1, 1.45, -1.5], [0.5, 1.75, 1.6], [0.6, 1.72, -2.4], 48), over: (t) => <Tag t={t} a={229.8} b={230.75} left={960} top={690} fs={56}>ЦИКЛОН «ТЫ»</Tag> },
  { ...ST, a: 230.75, b: 233.4, clock: hm(12, 0), world: offers, keys: k(230.7, 233.4, [2.2, 1.8, 3.6], [1.6, 1.15, 0], [2.0, 1.65, 3.0], [1.75, 1.2, 0], 46), over: (t) => <Cheque t={t} /> },
  { ...ST, a: 233.4, b: 237.5, clock: hm(12, 5), world: offers, dir: -1, keys: k(233.4, 237.5, [2.6, 1.7, 3.0], [1.9, 1.05, 0.2], [2.35, 1.55, 2.3], [2.1, 1.1, 0.2]), over: (t) => <Cheque t={t} /> },
  { place: "ТВОЯ КВАРТИРА", ...FLX, env: EVE, a: 237.5, b: 244.5, clock: hm(23, 40), world: readC, keys: k(237.5, 244.5, [0.2, 1.6, 2.1], [-0.05, 1.1, -0.35], [0.1, 1.5, 1.6], [-0.05, 1.12, -0.35]), over: (t) => <Comment t={t} /> },
  { ...ST, place: "В ТО ЖЕ УТРО", a: 244.5, b: 247.6, clock: hm(9, 47), world: interview, dir: -1, keys: k(244.5, 247.6, [4.2, 1.7, 2.2], [5.5, 1.1, -1.2], [4.3, 1.55, 1.9], [4.7, 1.05, -0.6]), over: (t) => <Late t={t} /> },
  { place: "ТВОЯ КВАРТИРА", ...FLX, env: EVE, a: 247.6, b: 250.4, clock: hm(23, 44), world: readC, keys: k(247.6, 250.4, [-0.1, 1.45, 1.6], [-0.5, 1.12, -0.35], [-0.2, 1.4, 1.15], [-0.55, 1.12, -0.35]) },
  { place: "ИССЛЕДОВАНИЯ", clock: -1, obst: [], env: { ...DAYIN, bg: "#22304c", amb: 0.8 }, a: 250.4, b: 257.4, world: three, dir: -1, keys: k(250.4, 257.4, [0, 1.65, 3.6], [0, 1.15, -0.3], [0, 1.5, 2.5], [0, 1.15, -0.3]), over: (t) => <Tag t={t} a={254.9} b={257.4} top={130} fs={74} c="#6ff0c8">КАЖДАЯ ТРЕТЬЯ</Tag> },
  { place: "ОБ ЭТОМ МОЛЧАТ", clock: -1, obst: [], env: { ...DAYIN, bg: "#22304c", amb: 0.8 }, a: 257.4, b: 260.65, world: three, keys: k(257.4, 260.7, [0.35, 1.5, 1.7], [0, 1.12, -0.3], [0.2, 1.4, 1.2], [0, 1.15, -0.3]) },
  { ...ST, place: "ТВОЙ ГОРОД", a: 260.65, b: 263.8, clock: hm(20, 10), world: guilt, dir: -1, env: { ...ENV_DAY, sunC: "#ff9a70", sky: "#ffb8a0", bg: "#e8806a", sun: [9, 4, 6], fog: ["#e88a70", 8, 46] }, keys: k(260.6, 263.8, [-1.0, 1.7, 3.4], [0.6, 1.2, 0], [-2.2, 1.6, 2.9], [-0.7, 1.15, 0], 46) },
  { ...OF, a: 263.8, b: 268.0, clock: hm(9, 5), keys: k(263.8, 268, [-1.8, 1.8, 3.5], [0.1, 1.05, 0.6], [-0.2, 1.65, 3.2], [0.1, 1.1, 0.7], 46) },
  { ...OF, a: 268.0, b: 274.1, clock: hm(9, 6), dir: -1, keys: k(268, 274.1, [0.1, 2.1, 3.7], [0, 0.95, -0.6], [0.1, 1.95, 2.7], [0, 0.9, -1.4], 56), over: (t) => <><Tag t={t} a={268.9} b={274} left={620} top={130} fs={46}>БУХГАЛТЕРИЯ {t > 269.7 && "· КАДРЫ "}{t > 270.7 && "· ПРОДАЖИ"}</Tag></> },
  { ...OF, a: 274.1, b: 277.0, clock: hm(9, 8), keys: k(274.1, 277, [-0.95, 1.55, -0.4], [-0.05, 1.12, 0.9], [-0.7, 1.5, -0.35], [0.1, 1.15, 0.85], 46) },
  { ...OF, a: 277.0, b: 280.95, clock: hm(9, 8) + 4, dir: -1, keys: k(277, 281, [0.3, 1.8, 3.1], [0.4, 1.0, 0.8], [0.75, 1.5, 2.5], [0.75, 0.95, 0.8], 48) },
  { place: "У ДРУЗЕЙ", ...FLX, a: 280.95, b: 286.55, clock: hm(20, 30), env: EVE, world: friends, keys: k(280.9, 286.5, [-0.5, 1.9, 2.6], [0.1, 0.95, -0.5], [0.0, 1.65, 1.7], [0, 1.0, -0.6], 48), over: (t) => <Miss t={t} /> },
  { place: "ВИДЕОЗВОНОК", a: 286.55, b: 292.95, clock: hm(21, 15), obst: KIT_OBST, env: KITV, world: momSelf, dir: -1, keys: k(286.5, 293, [0, 1.3, 2.0], [0, 1.0, -0.2], [0.05, 1.28, 1.7], [0, 1.05, -0.2], 42), split: { env: EVE, world: heroMom, names: ["МАМА", "ТЫ"], keys: k(286.5, 293, [0, 1.3, 0.9], [0, 1.0, -1.3], [0, 1.28, 0.55], [0, 1.05, -1.3], 42) } },
  { place: "ТВОЯ КВАРТИРА", ...FLX, env: { ...NIGHT, amb: 0.6 }, a: 292.95, b: 294.95, clock: hm(21, 20), world: off, keys: k(292.9, 295, [0.5, 1.5, 1.7], [-0.15, 1.05, -0.3], [0.7, 1.6, 2.2], [-0.1, 1.05, -0.3]) },
  { place: "СТОЙКИМ", clock: -1, ...FLX, env: DAYIN, a: 294.95, b: 301.2, world: ask, dir: -1, keys: k(294.9, 301.2, [0.15, 1.5, 1.9], [0.1, 1.1, -0.3], [0.05, 1.45, 1.6], [0.05, 1.12, -0.3]), over: (t) => <SubBtn t={t} /> },
  { ...HN, a: 301.2, b: 305.25, clock: hm(2, 40), keys: k(301.2, 305.3, [1.8, 1.9, 2.9], [0, 0.95, -0.3], [0.9, 1.6, 1.9], [-0.05, 1.0, -0.3], 46) },
  { ...HN, a: 305.25, b: 306.7, clock: hm(2, 41), dir: -1, keys: k(305.2, 306.7, [1.5, 1.5, 2.2], [2.7, 1.3, 1.7], [1.7, 1.45, 2.05], [2.72, 1.3, 1.72], 42) },
  { ...HN, place: "ВЕЧЕР, ПРИШЁЛ ГОША", a: 306.7, b: 311.3, clock: hm(20, 0), keys: k(306.7, 311.3, [-0.6, 1.75, 2.9], [1.3, 1.05, 0.2], [0.35, 1.6, 2.4], [0.45, 1.08, -0.1], 48), over: (t) => <AppIn t={t} /> },
  { ...HN, place: "ВЕЧЕР, ПРИШЁЛ ГОША", a: 311.3, b: P4_END, clock: hm(20, 1), dir: -1, keys: k(311.3, 316.6, [0.0, 1.6, 1.9], [0.45, 1.12, 0], [0.3, 1.5, 1.75], [0.75, 1.15, 0.1]), over: (t) => <><AppIn t={t} /><Tag t={t} a={313.9} b={316.5} top={680} fs={50} c="#6ff0c8">ПРАВИЛО №1<br />ДЕЙСТВУЕТ ТОЛЬКО ВЖИВУЮ</Tag></> },
];
const KEYS = new Set("человек-потоп циклон зонтов подгузников отказываешься девушка собеседование дошла впервые третья краснеет мужчина бухгалтерия дома фикус друзья жены мамой скоро подпишись стойких полгода шлем гоша знакомств безопасны первое".split(" "));
export const Part4: React.FC = () => <PartView shots={SHOTS} t0={P4_START} t1={P4_END} keys={KEYS} fled0={86} fled={[]} counter={(t) => t < 243} />;
export const Part4Sound: React.FC = () => <PartSound t0={P4_START} sfx={[["ring.wav", 281.6, 0.12, 1.5], ["door_open.ogg", 306.3, 0.18], ["door_close_01.ogg", 308.9, 0.16]]} />;
