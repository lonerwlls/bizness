// «Что если…», часть 7 (8:09–9:47): под фонарём, правда, трость, год спустя, новости, звонок Гоши, конец.
import React from "react";
import * as THREE from "three";
import { Look } from "../rr/cast";
import { Actor, B, E, M, Pic, REST, V2, V3, cl, ctex, face, lerp3, mixP, stand, toLocal, turn } from "./kit";
import { ENV_IN, ENV_NIGHT, PHONE, Smart, cafe, hm } from "./part1";
import { GOSHA, KITV } from "./part2";
import { ANCHOR, DAYIN, FEM, HERO, K, LENA, MEN, P, PI, REDL, dist, flat, ppl, trail } from "./lib";
import { FLAT_OBST, Helmet, Home, KIT_OBST, Kitchen } from "./sets2";
import { CAFE_OBST, STREET_OBST, Street } from "./sets";
import { Cane, LEN_OBST, LenaRoom, METRO_OBST, Metro, STUD_OBST, Studio, WAY_OBST } from "./sets3";
import { METV, metro } from "./part3";
import { LROOM, Rec, crooked } from "./part5";
import { Mask, way } from "./part6";
import { Env, FONT, PartSound, PartView, Sc2, Shot2, Tag } from "./ui";

export const P7_START = 489.0, P7_END = 587.0;
const EVE: Env = { ...DAYIN, sunI: 0.5, amb: 0.62, sky: "#c0c8e8", bg: "#12172a" };
// ================= подгорел десерт =================
const CHEF: Look = { ...MEN[1], top: "#f6f3ea", top2: "#d8574a", inner: "#ffffff" };
const Hat = <group position={[0, 1.72, 0]}><mesh><cylinderGeometry args={[0.36, 0.34, 0.24, 24]} /><M c="#fff" /></mesh><mesh position={[0, 0.2, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.44, 20, 14]} /><M c="#fff" /></mesh></group>;
const burnt = (t: number): Sc2 => {
  const w = Math.sin(t * 9) * 0.14, a: Actor = { id: "chef", m: stand([0, -0.4], 0.12), P: { ...P({ lh: [-0.34, 0.3, 0.6], rh: [0.55 + w, 0.8, 0.5], rp: "wave" }), headTilt: 0.08, headPitch: 0.14 }, L: { ...CHEF, mouth: "o", eyes: "wide" }, kids: <>{Hat}<group position={[-0.1, 0.42, 0.72]}><mesh><cylinderGeometry args={[0.34, 0.3, 0.07, 28]} /><M c="#8a94a0" r={0.3} /></mesh><mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.22, 0.24, 0.2, 22]} /><M c="#1d1714" r={1} /></mesh><mesh position={[0, 0.25, 0]}><sphereGeometry args={[0.055, 12, 10]} /><M c="#6a1a18" /></mesh>{[0, 1, 2, 3, 4].map((i) => { const k = (t * 0.5 + i / 5) % 1; return <mesh key={i} position={[Math.sin(k * 5 + i * 2) * 0.12, 0.3 + k * 1.1, -0.1]} scale={0.07 + k * 0.17} userData={{ noShadow: true }}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#5a5458" transparent opacity={0.5 * (1 - k)} depthWrite={false} /></mesh>; })}</group></> };
  return { actors: [a], node: <Kitchen t={t}>{ppl([a], t)}</Kitchen> };
};
// ================= под фонарём =================
const N1: V2 = [-3.55, -0.3], N2: V2 = [-2.4, -0.3];
const lamp = <><spotLight position={[-3, 2.6, -0.85]} angle={1.15} penumbra={0.7} color="#ffd08a" intensity={14} distance={7} decay={1.4} /><pointLight position={[-2.6, 1.9, 1.0]} color="#ffc98a" intensity={2.8} distance={5} decay={1.5} /><pointLight position={[-2.9, 1.5, 1.6]} color="#ffdcb0" intensity={5} distance={5} decay={1.4} /><mesh position={[-3, 1.3, -0.9]} userData={{ noShadow: true }}><coneGeometry args={[1.25, 2.6, 32, 1, true]} /><meshBasicMaterial color="#ffd99a" transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} /></mesh></>;
const duo = (t: number): Sc2 => {
  const un = E(t, 506.8, 508.4), n = 6 * (1 - un), tell = E(t, 498.3, 498.9) * (1 - E(t, 503.4, 504)), up = E(t, 506.4, 506.9) * (1 - E(t, 508.4, 509)), an = (t - 506.8) * 6;
  let hP = mixP(P({ lh: [-0.24, 0.08, 0.46], rh: [0.24, 0.08, 0.46] }), P({ lh: [-0.5, 0.4 + Math.sin(t * 5) * 0.1, 0.45], rh: [0.5, 0.4 - Math.sin(t * 5) * 0.1, 0.45], lp: "wave", rp: "wave", lr: 0.4, rr: -0.4 }), tell);
  hP = mixP(hP, P({ lh: [-0.5, 1.2 - un * 0.4, 0.2 + Math.sin(an) * 0.3], rh: [0.5, 1.2 - un * 0.4, 0.2 - Math.sin(an) * 0.3] }), up);
  const wait = E(t, 509.6, 510.4) * (1 - E(t, 513.2, 514.6)), happy = t > 536.4, real = t > 520.6 && t < 536.4;
  hP = mixP(hP, P({ lh: [-0.4, 0.62, 0.42], rh: [0.4, 0.62, 0.42] }), wait);
  const h: Actor = { id: "hero", m: stand(N1, PI / 2 - 0.3), P: { ...hP, headPitch: 0.16 * E(t, 497, 497.6) * (1 - E(t, 498.2, 498.8)) }, L: { ...HERO, mouth: happy ? "smile" : real ? "o" : tell > 0.5 ? flat(t, 498.3, 503.6, "flat") : "flat", eyes: n > 2.4 ? "closed" : t < 512.9 && t > 509.8 ? "closed" : t < 519 || real ? "wide" : "dot" }, kids: n > 0.02 ? <Mask n={n} slip={(1 - n / 6) * 0.04} /> : un < 1 ? undefined : undefined };
  const get = E(t, 517.4, 518.3), kk = cl(t, 518.95, 520.2), away = 0.75 * (1 - E(t, 508.8, 509.7));
  let lP = P({ lh: [-0.24, 0.06, 0.44], rh: [0.24, 0.06, 0.44] }); lP = mixP(lP, P({ lh: [-0.24, 0.06, 0.44], rh: [0.5, 0.56, 0.44] }), get);
  const l: Actor = { id: "lena", sc: 0.76, m: stand(N2, -PI / 2 + 0.55 + away * 0.5), P: { ...lP, headTilt: 0.08 * E(t, 503.8, 504.4) }, L: { ...LENA, mouth: (t > 495.5 && t < 496.8) || (t > 506 && t < 506.7) || (t > 520.9 && t < 526.9) ? flat(t, 0, 999) : "smile" }, kids: get > 0.35 ? <group position={[0.5, 0.56 + 0.02, 0.44]} scale={[1, 0.98, 1]}><Cane k={kk} /></group> : undefined };
  const hold = E(t, 535.9, 536.8); if (hold > 0) { const p: V3 = [(N1[0] + N2[0]) / 2, 0.62, -0.02]; h.P = { ...h.P, rh: lerp3(h.P.rh, toLocal(h, [p[0] - 0.05, p[1], p[2]]), hold) }; const q = toLocal(l, [p[0] + 0.05, p[1] + 0.03, p[2]]); void q; h.P.rh = lerp3(REST.rh, toLocal(h, [p[0] - 0.05, p[1], -0.5]), hold); l.P.lh = lerp3(l.P.lh, toLocal(l, [p[0] + 0.05, p[1] + 0.02, -0.5]), hold); }
  return { actors: [h, l], node: <Street t={t} night>{ppl([h, l], t)}{lamp}{un > 0.05 && <group position={[-3.18, 0.02, 0.15]} rotation={[0, 0.5, 0]} scale={un}><B p={[0, 0.02, 0]} s={[0.4, 0.04, 0.26]} c="#efe8da" /><B p={[0.06, 0.05, 0.03]} s={[0.26, 0.04, 0.2]} c="#fbf7ee" /></group>}</Street> };
};
const Nums: React.FC<{ t: number }> = ({ t }) => { const at = [510.65, 511.45, 512.35, 513.95, 514.95], w = ["1", "2", "3", "4", "5"], i = at.filter((x) => t >= x).length - 1; if (i < 0) return null; const no = t > 513.05 && t < 513.95, k = cl(t, no ? 513.05 : at[i], (no ? 513.05 : at[i]) + 0.2); return <div style={{ position: "absolute", left: 130, top: 170, fontFamily: FONT, fontWeight: 900, fontSize: no ? 120 : 320, lineHeight: 1, color: no || i > 2 ? "#6ff0c8" : "#fff", textShadow: "0 0 26px #000, 0 10px 0 rgba(0,0,0,0.75), 0 0 60px #000", transform: `scale(${1.3 - 0.3 * k})`, opacity: k }}>{no ? "НИЧЕГО" : w[i]}</div>; };
// ================= вспоминает =================
const remember = (t: number): Sc2 => { const x = Math.sin(t * 2.6) * 0.16, l: Actor = { id: "lena", m: stand([0.1, -0.9], 0.15), P: { ...P({ lh: [-0.28, 0.24, 0.52], rh: [0.1 + x, 0.32, 0.6] }), headPitch: -0.06, headTilt: 0.1 }, L: { ...LENA, mouth: flat(t, 528.4, 530.8), eyes: "closed" }, kids: <group position={[0, 0.2, 0.58]} rotation={[-0.75, 0, 0]}><B p={[0, 0, 0]} s={[0.72, 0.5, 0.05]} c="#8a5a3a" />{[-0.175, 0.175].map((u) => <group key={u}><B p={[u, 0, 0.03]} s={[0.33, 0.46, 0.03]} c="#fbf8f0" />{Array.from({ length: 24 }, (_, i) => (i * 7) % 5 < 3 ? <mesh key={i} position={[u - 0.12 + (i % 6) * 0.048, 0.15 - Math.floor(i / 6) * 0.1, 0.05]}><sphereGeometry args={[0.012, 8, 6]} /><M c="#8a8090" /></mesh> : null)}</group>)}</group> }; return { actors: [l], node: <LenaRoom t={t}>{ppl([l], t)}</LenaRoom> }; };
// ================= год спустя: метро =================
// настоящий шрифт Брайля: «осторожно, скользко»
const BR: Record<string, string> = { о: "135", с: "234", т: "2345", р: "1235", ж: "245", н: "1345", к: "13", л: "123", ь: "23456", з: "1356" };
const brTex = () => ctex("braille", 720, 300, (x) => { x.fillStyle = "#ffd94a"; x.fillRect(0, 0, 720, 300); x.strokeStyle = "#23262c"; x.lineWidth = 12; x.strokeRect(8, 8, 704, 284); x.fillStyle = "#23262c"; ["осторожно", "скользко"].forEach((w, r) => [...w].forEach((c, i) => { for (const d of BR[c]) { const n = Number(d) - 1; x.beginPath(); x.arc(56 + i * 72 + Math.floor(n / 3) * 26, 48 + r * 122 + (n % 3) * 32, 10, 0, 7); x.fill(); } })); });
const HelmS = <group position={[0, 1.08, 0.02]}><Helmet /><Pic p={[-0.497, 0.0, -0.06]} w={0.62} h={0.26} ry={-PI / 2} map={brTex()} /></group>;
const year = (t: number): Sc2 => {
  const h: Actor = { id: "hero", m: stand([0.5, 0.1], PI / 2 + 0.0), sway: Math.sin(t * 2.1) * 0.012, P: { ...P({ rh: [0.55, 0.1, 0.3], lh: [-0.5, 0.05, 0.3] }) }, L: { ...HERO, bald: true }, kids: HelmS };
  const tp = E(t, 543.2, 543.9) * (1 - E(t, 546.6, 547.2)), l: Actor = { id: "lena", sc: 0.76, m: stand([-0.42, 0.15], PI / 2 - 0.25), sway: Math.sin(t * 2.1 + 0.4) * 0.012, P: REST, L: LENA };
  const q = toLocal(l, [0.28, 1.36, 0.6]); l.P = mixP(P({ rh: [0.5, 0.56, 0.4] }), P({ rh: [0.5, 0.56, 0.4], lh: [q[0] + Math.sin(t * 5) * 0.05, q[1] - 0.1, q[2]] }), tp); l.kids = <group position={[0.5, 0.58, 0.4]}><Cane k={1} /></group>;
  const o: Actor[] = ([[-1.7, 0.2, 0.5], [1.7, -0.3, -0.9], [2.6, 0.3, -1.2], [-2.7, -0.2, 0.9], [-1.3, -0.62, 0.3]] as const).map(([x, z, r], i): Actor => ({ id: "yr" + i, m: stand([x, z], r), sway: Math.sin(t * 2.1 + i) * 0.012, P: i % 2 ? REST : { ...PHONE, headPitch: 0.2 }, L: i === 1 || i === 4 ? MEN[i % 5] : { ...FEM[(i * 2 + 1) % 9], mouth: "smile" }, kids: i % 2 ? undefined : <Smart p={PHONE.rh} /> }));
  return { actors: [h, l, ...o], node: <Metro t={t} open={0} st={0}>{ppl([h, l, ...o], t)}</Metro> };
};
// ================= что там написано =================
const askL = (t: number): Sc2 => {
  const H: V2 = [-0.55, 0.0], L: V2 = [0.55, 0.05], pt = E(t, 547.6, 548.2) * (1 - E(t, 549.6, 550.1)), la = t > 550.6, h: Actor = { id: "hero", m: stand(H, PI / 2 - 0.45), P: { ...P({ lh: [-0.42, 0.16, 0.6], rh: [0.42, 0.16, 0.6] }), headPitch: 0.2 * pt }, L: { ...HERO, mouth: t < 549.6 ? flat(t, 547.2, 549.4, "flat") : t > 551.4 ? "open" : "o", eyes: t > 551.6 ? "happy" : "dot" }, kids: <group position={[0, 0.2, 0.68]} rotation={[0, 0.9, 0]} scale={0.8}><Helmet /><Pic p={[-0.497, 0, -0.06]} w={0.62} h={0.26} ry={-PI / 2} map={brTex()} /></group> };
  const l: Actor = { id: "lena", sc: 0.76, m: stand(L, -PI / 2 + 0.45), sway: la ? Math.sin(t * 9) * 0.015 : 0, P: { ...P({ lh: [-0.24, 0.12, 0.46], rh: [0.24, 0.12, 0.46] }), headTilt: la ? 0.1 : 0 }, L: { ...LENA, mouth: t > 550.8 && t < 552 ? flat(t, 0, 999) : la ? "open" : "smile", eyes: la ? "happy" : "dot" } };
  return { actors: [h, l], node: <Home>{ppl([h, l], t)}</Home> };
};
const TvPic = <Pic p={[1.95, 1.0, -2.155]} w={0.74} h={0.46} glow map={ctex("tvn", 512, 318, (x) => { x.fillStyle = "#17364a"; x.fillRect(0, 0, 512, 318); x.fillStyle = "#2f5d50"; x.fillRect(200, 40, 290, 200); x.fillStyle = "#f0cf98"; x.fillRect(220, 90, 90, 90); x.fillRect(390, 90, 80, 90); x.fillStyle = "#4a2f20"; x.fillRect(60, 80, 92, 40); x.fillStyle = "#eebf98"; x.fillRect(64, 112, 84, 74); x.fillStyle = "#2f4a7a"; x.fillRect(46, 188, 120, 80); x.fillStyle = "#d8342c"; x.fillRect(0, 258, 512, 60); x.fillStyle = "#fff"; x.font = "bold 36px 'DejaVu Sans'"; x.fillText("СРОЧНО: КОФЕЙНЯ", 24, 301); })} />;
const tv = (t: number): Sc2 => {
  const A: V2 = [0.55, -0.35], C: V2 = [-0.3, -0.55], TVP: V2 = [1.95, -2.1], h: Actor = { id: "hero", m: stand(A, face(A, TVP)), P: REST, L: HERO }, l: Actor = { id: "lena", sc: 0.76, m: stand(C, face(C, TVP)), P: REST, L: LENA };
  return { actors: [h, l], node: <Home night lamp={2.6}>{ppl([h, l], t)}{TvPic}<pointLight position={[1.9, 1.0, -1.7]} color="#8fc4ff" intensity={3} distance={3.4} decay={1.4} /></Home> };
};
const news2 = (t: number): Sc2 => { const a: Actor = { id: "anchor", m: stand([-1.25, -1.0], turn(t, 0.05, 0.4, 555.6, 556.3)), P: mixP(P({ lh: [-0.3, 0.3, 0.42], rh: [0.3, 0.3, 0.42] }), P({ lh: [-0.3, 0.3, 0.42], rh: [0.72, 0.75, 0.2], rp: "wave" }), E(t, 556, 556.6)), L: { ...ANCHOR, mouth: flat(t, 554.6, 557.8, "flat"), eyes: t > 556.8 ? "wide" : "dot" } }; return { actors: [a], node: <Studio t={t} mode="cafe">{ppl([a], t)}</Studio> }; };
// ================= мужчины бегут, а она стоит спиной =================
const WHO: Look = { skin: "#efc09a", hair: "#241a2c", hairKind: "bob", top: "#d8342c", top2: "#fff", topKind: "sweater", mouth: "smile", eyes: "dot" };
const WP: V2 = [-0.55, 0.45];
const mystery = (t: number): Sc2 => {
  const g: Actor = { id: "who", m: stand(WP, PI + (t > 578 ? 0 : 0.1) - 1.35 * E(t, 582.4, 586.6)), P: REST, L: WHO };
  const ms: Actor[] = [0, 1, 2, 3, 4].map((i): Actor => { const s = dist(t, 557.6, 2.5, 0.35) - i * 1.9; return { id: "run" + i, m: trail([[0, -4.4], [0, -2.0], [0.55, -1.1], [2.2, -0.55], [5, -0.3], [11, -0.2]], s, 2.6, i), P: { ...P({ lh: [-0.5, 0.75 + Math.sin(t * 9 + i) * 0.1, 0.35], rh: [0.5, 0.75 - Math.sin(t * 9 + i) * 0.1, 0.35], lp: "wave", rp: "wave" }) }, L: { ...MEN[i % 5], mouth: "o", eyes: "wide" } }; }).filter((a) => a.m.p[1] > -4.3 && a.m.p[0] < 10.5);
  const as = t < 566 ? [g, ...ms] : [g];
  return { actors: as, node: <Street t={t} door={1}>{ppl(as, t)}</Street> };
};
const goshaCall = (t: number): Sc2 => { const lv = E(t, 568.9, 569.5), hy = 0.9 + 0.02 * Math.sin(t * 6), a: Actor = { id: "gosha", m: stand([0, -0.2], 0.05), P: { ...P({ lh: [-0.3, t < 568.6 ? 0.74 : 0.3, 0.6], rh: [0.3, 0.1, 0.46], lp: "wave", lr: -0.3 }), headTilt: 0.12 * lv }, L: { ...GOSHA, skin: lv > 0.5 ? "#f2b49a" : GOSHA.skin, mouth: t < 572.6 && t > 566.8 ? flat(t, 0, 999) : "flat", eyes: t < 568.8 ? "wide" : t < 570.6 ? "happy" : "dot" } }; void hy; return { actors: [a], node: <Kitchen t={t}>{ppl([a], t)}</Kitchen> }; };
const heroCall = (t: number): Sc2 => { const h: Actor = { id: "hero", m: stand([0, -1.3], 0), P: REST, L: { ...HERO, mouth: t > 570.6 ? "o" : "flat", eyes: t > 569.6 ? "wide" : "dot" } }; return { actors: [h], node: <Home night>{ppl([h], t)}</Home> }; };
const Hearts: React.FC<{ t: number }> = ({ t }) => <>{[0, 1, 2, 3, 4].map((i) => { const k = cl(t, 568.9 + i * 0.3, 570.6 + i * 0.3); return k > 0 && k < 1 ? <div key={i} style={{ position: "absolute", left: 220 + ((i * 173) % 560), top: 640 - k * 440, fontSize: 84, color: "#ff5f86", opacity: Math.min(1, (1 - k) * 2.5), fontFamily: "'DejaVu Sans'", textShadow: "0 4px 16px rgba(0,0,0,0.5)" }}>♥</div> : null; })}</>;
const final = (t: number): Sc2 => { const a = E(t, 573.2, 573.7) * (1 - E(t, 574.6, 575)), b = E(t, 575, 575.5) * (1 - E(t, 576.8, 577.2)), h: Actor = { id: "hero", m: stand([0, -0.3], 0), P: mixP(mixP(P({ lh: [-0.3, 0.1, 0.44], rh: [0.3, 0.1, 0.44] }), P({ lh: [-0.7, 0.55, 0.4], rh: [0.3, 0.1, 0.44], lp: "wave", lr: 0.6 }), a), P({ lh: [-0.3, 0.1, 0.44], rh: [0.7, 0.55, 0.4], rp: "wave", rr: -0.6 }), b), L: { ...HERO, mouth: flat(t, 572.9, 578.0, "smile") } }; h.P = { ...h.P, headTilt: 0.08 * a - 0.08 * b }; return { actors: [h], node: <Home>{ppl([h], t)}</Home> }; };
const Opt: React.FC<{ t: number }> = ({ t }) => { const box = (txt: string, left: number, a: number, c: string) => { const k = E(t, a, a + 0.4); return <div style={{ position: "absolute", left, width: 520, top: 300, textAlign: "center", opacity: k, transform: `scale(${0.85 + 0.15 * k})`, background: "rgba(20,16,12,0.85)", border: `6px solid ${c}`, borderRadius: 34, padding: "26px 10px", fontFamily: FONT, fontWeight: 900, fontSize: 56, lineHeight: 1.15, color: "#fff" }}>{txt}</div>; }; return <>{box("ПРИЗНАЛСЯ БЫ СРАЗУ", 90, 573.5, "#6ff0c8")}{box("МОЛЧАЛ БЫ ДО КОНЦА", 1310, 575.0, "#ff9a4a")}<Tag t={t} a={577.0} b={578.35} top={690} fs={60}>НАПИШИ В КОММЕНТАРИЯХ</Tag></>; };
const End: React.FC<{ t: number }> = ({ t }) => { const k = E(t, 578.3, 578.8), c = Math.sin(PI * cl(t, 580.9, 581.3)), done = t > 581.1, bl = E(t, 585.0, 585.9); return <><div style={{ position: "absolute", left: 1090, top: 380, opacity: k, transform: `scale(${(0.8 + 0.2 * k) * (1 - 0.08 * c)})`, background: done ? "#3a3f48" : "#e0302a", borderRadius: 60, padding: "26px 60px", fontFamily: FONT, fontWeight: 900, fontSize: 66, color: "#fff", boxShadow: "0 14px 40px rgba(0,0,0,0.5)" }}>{done ? "✓ ТЫ С НАМИ" : "ПОДПИСАТЬСЯ"}</div><Tag t={t} a={581.6} b={600} left={1090} top={560} fs={72} c="#6ff0c8">КТО ОНА?</Tag><div style={{ position: "absolute", inset: 0, background: "#000", opacity: bl }} /></>; };

const NS = { place: "УЛИЦА", obst: STREET_OBST, env: ENV_NIGHT, world: duo };
const HM = { place: "ТВОЯ КВАРТИРА", obst: FLAT_OBST };
const DAY: Env = { sun: [5, 9, 7], sunC: "#fff0cf", sunI: 2.1, sky: "#dff0ff", ground: "#a08a70", amb: 1.1, bg: "#9ccbea" };
const k = K, HF: V3 = [-3.5, 1.15, -0.3], LF: V3 = [-2.42, 1.15, -0.3];
export const SHOTS: Shot2[] = [
  { place: "КУХНЯ РЕСТОРАНА", obst: KIT_OBST, env: KITV, a: 489.0, b: 492.95, clock: hm(21, 58), world: burnt, keys: k(489, 493, [0.5, 1.6, 2.7], [0, 1.15, -0.4], [0.25, 1.45, 1.9], [0, 1.15, -0.3]), over: (t) => <Tag t={t} a={489.3} b={491.2} left={1130} top={190} fs={54} c="#6ff0c8">ТРЕВОГА ЛОЖНАЯ</Tag> },
  { ...NS, a: 492.95, b: 496.9, clock: hm(22, 5), dir: -1, keys: k(492.9, 496.9, [-1.6, 1.8, 3.6], [-2.9, 1.1, -0.3], [-2.4, 1.6, 2.4], [-2.95, 1.1, -0.3]) },
  { ...NS, a: 496.9, b: 500.0, clock: hm(22, 5) + 5, keys: k(496.9, 500, [-2.6, 1.5, 1.5], HF, [-2.65, 1.45, 1.2], HF) },
  { place: "ОН РАССКАЗЫВАЕТ: КОФЕЙНЯ", clock: -1, obst: CAFE_OBST, env: ENV_IN, a: 500.0, b: 500.85, world: (t) => cafe(t - 500 + 9.5), dir: -1, keys: k(500, 500.9, [1.55, 1.5, -0.35], [-0.2, 0.95, -1.95], [1.7, 1.55, -0.25], [0.1, 0.95, -1.95], 42) },
  { place: "МЕТРО", clock: -1, obst: METRO_OBST, env: METV, a: 500.85, b: 501.65, world: (t) => metro(t - 500.85 + 201.7), keys: k(500.8, 501.7, [0.3, 1.75, 2.7], [-1.0, 1.1, -0.4], [0.4, 1.7, 2.5], [-1.3, 1.12, -0.4], 52) },
  { place: "ШЛЕМ", clock: -1, obst: METRO_OBST, env: METV, a: 501.65, b: 502.4, world: (t) => { const r = year(t), h = { ...r.actors[0], kids: <group position={[0, 1.08, 0.02]}><Helmet /></group> }; return { actors: [h], node: <Metro t={t} open={0} st={0}>{ppl([h], t)}</Metro> }; }, dir: -1, keys: k(501.6, 502.4, [1.7, 1.5, 1.7], [0.5, 1.2, 0.1], [1.5, 1.45, 1.5], [0.5, 1.22, 0.1]) },
  { ...HM, place: "ПОЛГОДА ОДИН", clock: -1, env: EVE, a: 502.4, b: 503.6, world: (t) => { const h: Actor = { id: "hero", m: stand([0, -1.2], PI), P: REST, L: HERO }; return { actors: [h], node: <Home night lamp={1.2}>{ppl([h], t)}</Home> }; }, keys: k(502.4, 503.6, [0.5, 1.7, 2.4], [0, 1.2, -1.2], [0.6, 1.8, 2.9], [0, 1.2, -1.2]) },
  { ...NS, a: 503.6, b: 506.65, clock: hm(22, 20), dir: -1, keys: k(503.6, 506.7, [-3.1, 1.5, 1.4], LF, [-3.0, 1.45, 1.1], LF) },
  { ...NS, a: 506.65, b: 510.4, clock: hm(22, 20) + 4, keys: k(506.6, 510.4, [-2.5, 1.55, 1.9], [-3.3, 1.1, -0.3], [-2.75, 1.5, 2.0], [-2.95, 1.12, -0.3]) },
  { ...NS, a: 510.4, b: 512.95, clock: hm(22, 20) + 8, dir: -1, keys: k(510.4, 513, [-2.6, 1.45, 1.3], [-3.3, 1.15, -0.3], [-2.65, 1.42, 1.0], [-3.35, 1.17, -0.3]), over: (t) => <Nums t={t} /> },
  { ...NS, a: 512.95, b: 515.15, clock: hm(22, 20) + 11, keys: k(512.9, 515.2, [-3.1, 1.45, 1.3], [-2.3, 1.15, -0.3], [-3.05, 1.42, 1.0], [-2.25, 1.17, -0.3]), over: (t) => <Nums t={t} /> },
  { ...NS, a: 515.15, b: 520.9, clock: hm(22, 20) + 13, dir: -1, keys: k(515.1, 520.9, [-3.0, 1.55, 1.9], [-2.4, 1.0, -0.2], [-2.95, 1.35, 1.95], [-2.55, 0.85, 0]) },
  { ...NS, a: 520.9, b: 523.6, clock: hm(22, 20) + 19, keys: k(520.9, 523.6, [-3.1, 1.5, 1.4], LF, [-3.0, 1.42, 1.0], LF) },
  { ...NS, a: 523.6, b: 526.95, clock: hm(22, 20) + 22, dir: -1, keys: k(523.6, 527, [-2.8, 1.6, 2.5], [-2.95, 1.1, -0.3], [-2.95, 1.5, 1.95], [-2.95, 1.12, -0.3]) },
  { ...NS, a: 526.95, b: 528.6, clock: hm(22, 20) + 25, keys: k(526.9, 528.6, [-2.6, 1.45, 1.3], HF, [-2.7, 1.42, 0.85], HF) },
  { place: "ГОЛОСОВЫЕ", clock: -1, obst: LEN_OBST, env: LROOM, a: 528.6, b: 530.65, world: remember, dir: -1, keys: k(528.6, 530.7, [0.6, 1.6, 0.9], [0.1, 1.0, -0.8], [0.45, 1.55, 0.6], [0.1, 0.92, -0.75]) },
  { place: "КРИВАЯ КАМЕРА", clock: -1, obst: LEN_OBST, env: LROOM, a: 530.65, b: 531.9, world: (t) => crooked(t - 530.65 + 339), keys: k(530.6, 531.9, [0.5, 0.65, 1.1], [0.1, 1.9, 0], [0.45, 0.8, 1.2], [0.0, 2.45, 0.2], 50), over: (t) => <Rec t={t} /> },
  { place: "ДВЕНАДЦАТЬ ШАГОВ", clock: -1, obst: WAY_OBST, env: { ...REDL, amb: 1.0, sunI: 1.1 }, a: 531.9, b: 533.7, world: (t) => way(t - 531.9 + 479), dir: -1, keys: k(531.9, 533.7, [0.35, 1.7, -1.5], [0, 1.0, 2.5], [0.3, 1.7, -3.6], [0, 1.0, 0], 50) },
  { ...NS, a: 533.7, b: 535.8, clock: hm(22, 21), keys: k(533.7, 535.8, [-2.7, 1.45, 1.2], HF, [-2.75, 1.42, 0.9], HF) },
  { ...NS, a: 535.8, b: 539.2, clock: hm(22, 21) + 4, dir: -1, keys: k(535.8, 539.2, [-2.9, 1.5, 2.1], [-2.95, 1.12, -0.3], [-2.4, 1.9, 4.0], [-2.95, 1.2, -0.4]) },
  { place: "ГОД СПУСТЯ", obst: METRO_OBST, env: METV, a: 539.2, b: 543.1, clock: hm(8, 41), world: year, keys: k(539.2, 543.1, [1.9, 1.8, 3.4], [0.2, 1.05, 0], [0.9, 1.65, 2.5], [0.1, 1.1, 0.1], 48) },
  { place: "ГОД СПУСТЯ", obst: METRO_OBST, env: METV, a: 543.1, b: 546.95, clock: hm(8, 41) + 4, world: year, dir: -1, keys: k(543.1, 547, [0.5, 1.5, 1.75], [0.35, 1.32, 0.1], [0.42, 1.42, 1.35], [0.4, 1.4, 0.1], 42), over: (t) => <Tag t={t} a={545.0} b={546.9} left={1240} top={150} fs={46} c="#6ff0c8">ШРИФТ БРАЙЛЯ</Tag> },
  { ...HM, env: DAYIN, a: 546.95, b: 552.6, clock: hm(18, 30), world: askL, keys: k(546.9, 552.6, [0.2, 1.7, 2.9], [0, 1.1, 0], [0.1, 1.6, 2.5], [0, 1.2, 0]), over: (t) => <Tag t={t} a={551.0} b={552.6} top={90} fs={62} c="#6ff0c8">«ОСТОРОЖНО, СКОЛЬЗКО»</Tag> },
  { ...HM, env: EVE, a: 552.6, b: 554.75, clock: hm(21, 0), world: tv, dir: -1, keys: k(552.6, 554.8, [1.5, 1.7, 1.9], [1.0, 1.05, -1.6], [1.65, 1.55, 0.9], [1.45, 1.0, -2.0]) },
  { place: "НОВОСТИ", obst: STUD_OBST, env: { ...DAYIN, sunI: 0.9, amb: 0.8 }, a: 554.75, b: 558.0, clock: hm(21, 0) + 30, world: news2, keys: k(554.7, 558, [-0.6, 1.6, 2.8], [-0.4, 1.4, -1.2], [-0.2, 1.65, 2.3], [0.0, 1.5, -1.6], 48) },
  { place: "СЪЁМКА ОЧЕВИДЦА", obst: STREET_OBST, env: DAY, a: 558.0, b: 561.1, clock: hm(8, 0), world: mystery, dir: -1, keys: k(558, 561.1, [2.6, 1.8, 3.4], [0.9, 1.05, -0.9], [3.3, 1.7, 3.0], [1.6, 1.05, -0.7], 48) },
  { place: "СЪЁМКА ОЧЕВИДЦА", obst: STREET_OBST, env: DAY, a: 561.1, b: 565.5, clock: hm(8, 0) + 4, world: mystery, keys: k(561.1, 565.5, [-0.9, 1.75, 3.6], [0, 1.2, -1.2], [-0.75, 1.6, 2.2], [-0.4, 1.2, -0.6], 46) },
  { place: "ЗВОНИТ ГОША", obst: KIT_OBST, env: { ...KITV, amb: 0.8, sunI: 0.7 }, a: 565.5, b: 572.85, clock: hm(21, 3), world: goshaCall, dir: -1, keys: k(565.5, 572.9, [0, 1.3, 2.0], [0, 1.02, -0.2], [0.05, 1.28, 1.6], [0, 1.06, -0.2], 42), split: { env: EVE, world: heroCall, names: ["ГОША", "ТЫ"], keys: k(565.5, 572.9, [0, 1.3, 0.9], [0, 1.0, -1.3], [0, 1.28, 0.5], [0, 1.05, -1.3], 42) }, over: (t) => <Hearts t={t} /> },
  { place: "А ТЫ?", clock: -1, obst: FLAT_OBST, env: DAYIN, a: 572.85, b: 578.25, world: final, keys: k(572.8, 578.3, [0, 1.55, 2.5], [0, 1.1, -0.3], [0, 1.45, 1.9], [0, 1.1, -0.3]), over: (t) => <Opt t={t} /> },
  { place: "КТО ОНА?", clock: -1, obst: STREET_OBST, env: DAY, a: 578.25, b: P7_END, world: mystery, dir: -1, keys: k(578.2, 587, [0.2, 1.7, 3.4], [0.35, 1.2, 0], [0.0, 1.5, 2.3], [0.15, 1.2, 0.3], 42), over: (t) => <End t={t} /> },
];
const KEYS = new Set("ложная десерт сними рассказываешь кофейню метро шлем один слушает салфетку раз два три ничего четыре пять трость щелк вижу рождения люстра голосовые камеру двенадцать темноте лицо настоящего год наклейка брайля осторожно скользко новости странный мужчины девушку шепотом влюбился штаны признался молчал честно подпишись она".split(" "));
export const Part7: React.FC = () => <PartView shots={SHOTS} t0={P7_START} t1={P7_END} keys={KEYS} fled0={86} fled={[]} counter={() => false} />;
export const Part7Sound: React.FC = () => <PartSound t0={P7_START} sfx={[["ring.wav", 564.6, 0.12, 1.4], ["switch_01.ogg", 519.0, 0.16], ["door_open.ogg", 557.7, 0.14]]} />;
