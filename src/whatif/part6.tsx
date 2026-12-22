// «Что если…», часть 6 (6:31–8:09): свидание в темноте, тревога, отсчёт, «Не снимай, я выведу».
import React from "react";
import { rbox } from "../rr/cast";
import { Actor, B, E, M, REST, V2, V3, cl, face, go, lerp3, mixP, stand, toLocal, turn } from "./kit";
import { ENV_NIGHT, Smart, WRAP, WRAPS, hm, shiver } from "./part1";
import { HELM } from "./part2";
import { DARK, DAYIN, HERO, K, LENA, P, PI, REDL, WAITER, dist, flat, ppl, trail } from "./lib";
import { FLAT_OBST, Helmet, Home } from "./sets2";
import { STREET_OBST, Street } from "./sets";
import { LEN_OBST, LenaRoom, REST_OBST, Resto, WAY_OBST, Way, stepY } from "./sets3";
import { DarkFront, Fork, LROOM, guests } from "./part5";
import { Count, Env, PartSound, PartView, Phone, Row, Sc2, Shot2, Tag, Wave } from "./ui";

export const P6_START = 391.55, P6_END = 489.0;
// салфетка на лице: n — сколько витков уже намотано
export const Mask: React.FC<{ n?: number; slip?: number }> = ({ n = 6, slip = 0 }) => <group position={[0, 1.06 - slip, 0.04]}>{WRAPS.map((w, i) => { const k = cl(n, i, i + 1); return k > 0 ? <mesh key={i} position={[0, -0.27 + i * 0.108, 0.01]} rotation={[w[0], 0, w[1]]} scale={[w[2] * (1.12 - 0.12 * k), k, w[2] * (1.12 - 0.12 * k)]} geometry={WRAP}><M c={i % 2 ? "#fbf7ee" : "#e6ddcb"} r={1} /></mesh> : null; })}{n >= 6 && <mesh position={[0.05, 0, -0.52]} rotation={[0, 0, 0.5]} geometry={rbox(0.34, 0.12, 0.1, 0.05)}><M c="#efe8da" /></mesh>}</group>;
// ================= приглашение =================
const invite = (t: number): Sc2 => { const h: Actor = { id: "hero", m: stand([-0.55, -0.35], 0.3), P: P({ rh: [0.3, 0.7, 0.5] }), L: { ...HERO, mouth: flat(t, 391.6, 393.0, "smile") }, kids: <Smart p={[0.3, 0.64, 0.5]} /> }; return { actors: [h], node: <Home night lamp={3}>{ppl([h], t)}</Home> }; };
const Inv: React.FC<{ t: number }> = ({ t }) => <Phone t={t} a={391.3} left={1180} bg="linear-gradient(#3a2c58,#171226)"><div style={{ position: "absolute", left: 30, top: 60, fontSize: 38 }}>Лена</div><Row y={170} w={385} right k={E(t, 392.0, 392.4)} c="#2f5d50"><Wave p={cl(t, 392.2, 393.3)} seed={4} len="0:04" n={18} /></Row></Phone>;
const laugh = (t: number): Sc2 => { const la = t < 395.3, w = Math.sin(t * 8) * (la ? 1 : 0), l: Actor = { id: "lena", m: stand([0.1, -0.5], turn(t, 0.3, 0.1, 395.2, 396)), sway: w * 0.02, P: la ? { ...P({ lh: [-0.18, 0.12, 0.46], rh: [0.2, 0.66, 0.5] }), headPitch: -0.12 + w * 0.05, headTilt: 0.08 } : P({ lh: [-0.62, 0.3, 0.35], rh: [0.62, 0.3, 0.35], lp: "wave", rp: "wave", lr: 0.5, rr: -0.5 }), L: { ...LENA, mouth: la ? "open" : flat(t, 395.3, 398.2, "smile"), eyes: la ? "happy" : "dot" } }; l.P = mixP({ ...P({ lh: [-0.18, 0.12, 0.46], rh: [0.2, 0.66, 0.5] }), headPitch: -0.12 + w * 0.05, headTilt: 0.08 }, P({ lh: [-0.62, 0.3, 0.35], rh: [0.62, 0.3, 0.35], lp: "wave", rp: "wave", lr: 0.5, rr: -0.5 }), E(t, 397.0, 397.6)); return { actors: [l], node: <LenaRoom t={t}>{ppl([l], t)}</LenaRoom> }; };
// ================= приход =================
const W0: V2 = [-0.85, -0.95];
const arrive = (t: number): Sc2 => {
  const h: Actor = { id: "hero", m: go(t, [[4.2, 0.35], [1.6, 0.25], [0.2, -0.15]], 398.4, 401.7, -PI / 2, face([0.2, -0.15], W0), 0, 0.5), P: REST, L: { ...HERO, bald: true }, kids: HELM };
  const w: Actor = { id: "waiter", m: stand(W0, turn(t, 0.3, face(W0, [0.2, -0.15]), 400.0, 400.8)), P: mixP(P({ lh: [-0.2, 0.12, 0.46], rh: [0.2, 0.12, 0.46] }), P({ lh: [-0.2, 0.12, 0.46], rh: [0.62, 0.42, 0.42], rp: "wave", rr: -0.6 }), E(t, 401, 401.6)), L: WAITER };
  return { actors: [h, w], node: <Street t={t} night door={1}>{ppl([h, w], t)}<DarkFront /><pointLight position={[0, 2.2, 0.5]} color="#ffd9a0" intensity={8} distance={6} decay={1.4} /></Street> };
};
const lead = (t: number): Sc2 => {
  const s = 1.1 + dist(t, 401.7, 1.45, 0.3) - dist(t, 403.7, 1.45, 0.9), v = s > 0 && t < 404.4 ? 1.45 * (1 - cl(t, 403.7, 404.6)) : 0, way: V2[] = [[-1.2, 4.6], [-1.65, 3.0], [-1.6, 1.2], [-1.55, 0.6], [-1.45, -0.9]];
  const w: Actor = { id: "waiter", m: trail(way, s + 0.95, v), P: REST, L: WAITER }, h: Actor = { id: "hero", m: trail(way, s, v), P: REST, L: { ...HERO, bald: true }, kids: HELM };
  const p: V3 = [(w.m.p[0] + h.m.p[0]) / 2 + 0.38, 0.78, (w.m.p[1] + h.m.p[1]) / 2]; w.P = { ...REST, lh: toLocal(w, p) }; h.P = { ...REST, lh: toLocal(h, [p[0], 0.72, p[2] + 0.14]) };
  return { actors: [w, h], node: <Resto t={t} red={0}>{ppl([w, h, ...guests(t, "eat", false)], t)}<pointLight position={[-0.4, 1.9, -1.4]} color="#a8bcff" intensity={6} distance={6} decay={1.4} /></Resto> };
};
// ================= за столом =================
const HS: V2 = [-0.95, 0], LS: V2 = [0.95, 0], WS: V2 = [-0.95, 1.05];
const seatH = (o: Partial<Actor> & { L: Actor["L"]; P: Actor["P"] }): Actor => ({ id: "hero", y: 0.18, m: stand(HS, PI / 2), ...o });
const seatL = (o: Partial<Actor> & { L: Actor["L"]; P: Actor["P"] }): Actor => ({ id: "lena", y: 0.18, m: stand(LS, -PI / 2), sc: 0.76, ...o });
const giveHelm = (t: number): Sc2 => {
  const hx = { m: stand(HS, PI / 2) }, up = E(t, 404.8, 405.15), lift = 0.88 * E(t, 405.2, 405.55), out = E(t, 405.55, 406.3), mid: V3 = [-0.95, 0.95, 0.52], target = toLocal(hx, [mid[0], mid[1] - 0.18, mid[2]]), cx = lerp3([0, 0, 0.02], target, out), dy = E(out, 0.5, 1), c: V3 = [cx[0], (1.08 + lift) * (1 - dy) + target[1] * dy, cx[2]];
  const hands = P({ lh: [c[0] - 0.44, c[1], c[2] + 0.06], rh: [c[0] + 0.44 - 0.3 * out, c[1] - 0.2 * out, c[2] + 0.1] }), given = t > 406.35, back = E(t, 406.4, 406.9);
  const h = seatH({ P: given ? mixP(hands, P({ lh: [-0.26, 0.12, 0.48], rh: [0.26, 0.12, 0.48] }), back) : mixP(REST, hands, up), L: { ...HERO, bald: t < 405.36, mouth: "flat" }, kids: given ? undefined : <group position={c} rotation={[0, out * 0.6, 0]}><Helmet /></group> });
  h.P = { ...h.P, headTurn: 0.5 * out * (1 - back) };
  const w: Actor = { id: "waiter", m: stand(WS, turn(t, PI, PI - 0.5, 406.6, 407.2)), P: REST, L: WAITER }, wt = toLocal(w, mid), wc = lerp3(wt, [0, 0.34, 0.62], back); w.P = mixP(REST, P({ lh: [wc[0] - 0.38, wc[1], wc[2]], rh: [wc[0] + 0.38, wc[1], wc[2]] }), E(t, 405.6, 406.2)); w.kids = given ? <group position={wc} scale={0.95}><Helmet /></group> : undefined;
  return { actors: [w], node: <Resto t={t} red={0}>{ppl([h, w, ...guests(t, "eat", false)], t)}<pointLight position={[0.6, 1.8, 1.5]} color="#a8bcff" intensity={3.4} distance={4} decay={1.4} /></Resto> };
};
const Glass: React.FC<{ p: V3; tilt?: number; full?: boolean }> = ({ p, tilt = 0, full = true }) => <group position={p} rotation={[0, 0, tilt]}><mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.05, 0.042, 0.18, 18, 1, true]} /><M c="#e8f2f8" r={0.1} op={0.45} two /></mesh>{full && <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.044, 0.038, 0.12, 18]} /><M c="#f0963a" r={0.2} /></mesh>}</group>;
const Nap: React.FC<{ p: V3; k?: number; s?: number }> = ({ p, s = 1 }) => <group position={p} scale={s} rotation={[0, 0.3, 0]}><B p={[0, 0.012, 0]} s={[0.34, 0.024, 0.26]} c="#fbf7ee" /><B p={[0.02, 0.032, 0.01]} s={[0.3, 0.018, 0.22]} c="#efe8da" /></group>;
const talk = (t: number): Sc2 => {
  const miss = E(t, 418.3, 419.1) * (1 - E(t, 420.2, 420.8)), rh = lerp3([0.24, 0.26, 0.52], [0.36, 0.98, 0.5], miss), le = Math.max(0, Math.sin((t - 420.2) * 2.4)) * E(t, 420.4, 421), lh2 = lerp3([0.24, 0.26, 0.5], [0.1, 0.8, 0.5], le);
  const spill = E(t, 423.3, 423.65), wipe = E(t, 424.5, 425.1), nk: V3 = lerp3([0.1, 0.53, -0.3], [-0.13, 0.545, 0.2], wipe), rub = wipe * Math.sin(t * 9) * 0.05 * (1 - E(t, 426.8, 427.3));
  const dream = t > 427.5, hello = t > 410.0 && t < 417;
  const hP = mixP(P({ lh: [-0.26, 0.12, 0.48], rh }), P({ lh: [-0.4, 0.75, 0.42], rh: [0.4, 0.7, 0.42], lp: "wave", rp: "wave" }), spill * (1 - E(t, 426, 426.8)));
  const h = seatH({ P: { ...(dream ? mixP(P({ lh: [-0.26, 0.12, 0.48], rh: [0.26, 0.12, 0.48] }), P({ lh: [-0.2, 0.5, 0.5], rh: [0.2, 0.5, 0.5] }), E(t, 427.6, 428.4)) : hP), headTilt: dream ? 0.12 : 0 }, L: { ...HERO, mouth: miss > 0.8 || (spill > 0.5 && t < 426) ? "o" : hello && t > 412.6 && t < 413.6 ? "o" : flat(t, 416.9, 418.1, "smile"), eyes: spill > 0.5 && t < 425.4 ? "wide" : dream ? "happy" : "dot" }, kids: t > 417 && t < 423.2 ? <group position={[rh[0], rh[1] + 0.14, rh[2] + 0.03]} rotation={[-0.4, 0, 0]}><Fork /></group> : undefined });
  const l = seatL({ P: P({ lh: [-0.26, 0.14, 0.48], rh: lh2 }), L: { ...LENA, mouth: flat(t, 413.9, 414.6, le > 0.7 ? "o" : "smile") }, kids: t > 417 && t < 424 ? <group position={[lh2[0], lh2[1] + 0.14, lh2[2] + 0.03]} rotation={[-0.5, 0, 0]}><Fork /></group> : undefined });
  if (wipe > 0) { const w: V3 = [nk[0] + rub, 0.62, nk[2]], q = toLocal(l, [w[0], w[1] - 0.18, w[2]]); l.P = { ...l.P, lh: lerp3(l.P.lh, q, Math.min(1, wipe * 3) * (1 - E(t, 427, 427.5))) }; }
  return { actors: [], node: <Resto t={t} red={0}>{ppl([h, l, ...guests(t, "eat", false)], t)}
    <Glass p={[-0.12, 0.53, 0.22]} tilt={-spill * 1.5} full={spill < 0.4} /><Glass p={[0.16, 0.53, -0.22]} /><Nap p={[nk[0] + rub, nk[1], nk[2]]} s={0.75} />{spill > 0.5 && <mesh position={[0.06, 0.532, 0.22]} rotation={[-PI / 2, 0, 0]} scale={[cl(t, 423.5, 424.3, 0.1, 1) * (1 - wipe * 0.7), 0.62 * (1 - wipe * 0.7), 1]}><circleGeometry args={[0.17, 28]} /><M c="#f0963a" r={0.2} /></mesh>}
    <pointLight position={[0, 1.5, 1.3]} color="#9fb4ff" intensity={2.4} distance={3.4} decay={1.5} /></Resto> };
};
// тьма: только глаза
const Eyes: React.FC<{ t: number }> = ({ t }) => { const k = E(t, 407.6, 408.3) * (1 - E(t, 410.6, 411.6)), bl = (t % 1.7) < 0.12 ? 0.08 : 1, dx = Math.sin(t * 2.2) * 16; return <><div style={{ position: "absolute", inset: 0, background: "#000", opacity: k }} />{k > 0.2 && <div style={{ opacity: k }}>{[820, 990].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 420, width: 104, height: 128, borderRadius: 60, background: "#fff", transform: `scaleY(${bl})` }}><div style={{ position: "absolute", left: 30 + dx, top: 42, width: 46, height: 60, borderRadius: 30, background: "#14121c" }} /></div>)}</div>}</>; };
const dark2 = (t: number): Sc2 => { const w = Math.sin(t * 5) * 0.12, h = seatH({ P: P({ lh: [-0.26, 0.12, 0.48], rh: [0.1 + w * E(t, 408, 408.4), 0.9, 0.85], rp: "wave" }), L: { ...HERO, mouth: "flat", eyes: "wide" } }), l = seatL({ P: P({ lh: [-0.26, 0.14, 0.48], rh: [0.26, 0.14, 0.48] }), L: LENA }); return { actors: [], node: <Resto t={t} red={0}>{ppl([h, l], t)}</Resto> }; };
// ================= тревога =================
const CD = [445.7, 448.5, 451.1, 453.9, 457.6, 461.2, 463.7, 468.5, 471.8, 474.7];
const alarm = (t: number): Sc2 => {
  const st = E(t, 442.6, 443.5), fall = E(t, 443.3, 443.9), red = t > 475.25 ? E(t, 475.25, 475.6) : 0, wrapN = cl(t, 461.3, 463.5, 0, 6), pick = E(t, 458.6, 459.3), open = E(t, 459.5, 460.4), on = t > 461.2;
  // что делает герой
  const sh = shiver(t, 433.5, 476) * 0.5;
  let hP = P({ lh: [-0.3, 0.16, 0.46], rh: [0.3, 0.16, 0.46] }); if (st > 0) hP = mixP(hP, P({ lh: [-0.5, 0.35, 0.42], rh: [0.5, 0.35, 0.42], lp: "wave", rp: "wave" }), st);
  hP = { ...hP, headTurn: Math.sin((t - 445.7) * 2.2) * 0.5 * E(t, 445.7, 446.2) * (1 - E(t, 450.4, 451)), headPitch: 0.4 * E(t, 451.2, 451.8) * (1 - E(t, 453.2, 453.8)) + 0.3 * pick * (1 - open) };
  hP = mixP(hP, P({ lh: [-0.2, 0.16, 0.56], rh: [0.2, 0.16, 0.56] }), pick); hP = mixP(hP, P({ lh: [-0.4, 0.72, 0.6], rh: [0.4, 0.72, 0.6] }), open);
  const an = (t - 461.3) * 7; if (on) { const r = P({ lh: [-0.5, 0.95 + wrapN * 0.05, 0.25 + Math.sin(an) * 0.35], rh: [0.5, 0.95 + wrapN * 0.05, 0.25 - Math.sin(an) * 0.35] }); hP = mixP(mixP(P({ lh: [-0.4, 0.72, 0.6], rh: [0.4, 0.72, 0.6] }), r, E(t, 461.2, 461.5)), P({ lh: [-0.62, 0.42 + Math.sin(t * 2.4) * 0.12, 0.55], rh: [0.62, 0.42 - Math.sin(t * 2.4) * 0.12, 0.55], lp: "wave", rp: "wave" }), E(t, 463.6, 464.2)); }
  const hero: Actor = { id: "hero", y: 0.18 * (1 - st), m: stand(HS, turn(t, PI / 2, 0.35, 470.6, 471.6)), sway: sh, P: hP, L: { ...HERO, mouth: "o", eyes: on && wrapN > 3 ? "closed" : "wide" }, kids: on ? <Mask n={wrapN} /> : undefined };
  const L1: V2 = [-0.42, 0.98], lm = t < 467.6 ? stand(LS, -PI / 2) : go(t, [LS, [0.95, 0.75], [0.2, 1.15], L1], 467.9, 471.3, -PI / 2, face(L1, HS), 0.35, 0.45);
  const lena: Actor = { id: "lena", y: 0.18 * (1 - E(t, 467.3, 467.8)), sc: 0.76, m: lm, P: { ...P({ lh: [-0.26, 0.14, 0.46], rh: [0.26, 0.14, 0.46] }), headTilt: 0.1 * E(t, 433.6, 434.2) }, L: { ...LENA, mouth: t > 475.4 ? flat(t, 475.5, 478.1, "smile") : "flat" } };
  const grab = E(t, 472.0, 473.2) ; if (grab > 0) { const p: V3 = [-0.42, 0.62, 0.48]; hero.P = { ...hero.P, lh: hero.P.lh, rh: lerp3(hero.P.rh, toLocal(hero, p), 0) }; const side = toLocal(hero, p); if (side[0] < 0) hero.P.lh = lerp3(hero.P.lh, side, grab); else hero.P.rh = lerp3(hero.P.rh, side, grab); const q = toLocal(lena, [p[0] + 0.03, p[1] + 0.05, p[2] + 0.06]); if (q[0] < 0) lena.P.lh = lerp3(lena.P.lh, q, grab); else lena.P.rh = lerp3(lena.P.rh, q, grab); }
  const wt: Actor = { id: "waiter", m: stand([3.6, 0.2], -PI / 2), P: P({ lh: [-0.36, 0.34, 0.6], rh: [0.36, 0.34, 0.6] }), L: { ...WAITER, mouth: "flat" }, kids: <group position={[0, 0.34, 0.6]} scale={0.95}><Helmet /></group> };
  const cloth = pick > 0 && t < 461.6;
  const gs = guests(t, "scared", false).map((g, j) => t < 435 ? { ...g, m: stand(g.m.p, g.m.ry) } : g);
  return { actors: [hero, lena, wt].filter((a) => a.id !== "lena" || t > 467.8), node: <Resto t={t} red={red} fall={fall}>{ppl([hero, lena, wt, ...gs], t)}
    {pick < 0.5 && <Nap p={[-0.12, 0.53, 0.2]} />}{cloth && (() => { const c = lerp3([0, 0.2, 0.62], [0, 0.5, 0.66], open), q = { m: hero.m }; void q; return <group position={[hero.m.p[0], 0.62 * 0.78, hero.m.p[1]]} rotation={[0, hero.m.ry, 0]} scale={0.78}><mesh position={[c[0], c[1], c[2]]} scale={[0.35 + 0.65 * open, 0.3 + 0.7 * open, 1]}><boxGeometry args={[0.86, 0.8, 0.02]} /><M c="#fbf7ee" r={1} /></mesh></group>; })()}
    <pointLight position={[-0.6, 1.7, 1.5]} color={red ? "#ffb098" : "#9fb4ff"} intensity={red ? 3.4 : 2.6} distance={3.6} decay={1.5} /></Resto> };
};
const Alarm: React.FC<{ t: number }> = ({ t }) => { const p = Math.max(0, Math.sin((t - 433.2) * 6)); return <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 ${180 + p * 160}px rgba(255,60,40,${0.25 + 0.4 * p})` }} />; };
const White: React.FC<{ t: number }> = ({ t }) => <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(8deg,#efe6d2 0 150px,#d9ceb6 150px 156px),#efe6d2", opacity: 0.94, transform: `scale(1.3) translate(${Math.sin(t * 3) * 14}px,${Math.cos(t * 2.4) * 10}px)`, filter: "blur(3px) brightness(0.62)" }} />;
const Sees: React.FC<{ t: number }> = ({ t }) => <><White t={t} /><Tag t={t} a={466.1} b={468.4} top={430} fs={76}>А ВОТ ЧТО ВИДИШЬ ТЫ</Tag></>;
const CountO = (t: number) => <Count t={t} at={CD} end={475.3} />;
const Tables: React.FC<{ t: number }> = ({ t }) => { const n = Math.floor(cl(t, 439.0, 440.4, 1, 40)); return <Tag t={t} a={438.9} b={442.2} top={150} fs={80} c="#ff5a48">{n} {n === 40 ? "ГОСТЕЙ" : ""}</Tag>; };
// ================= путь =================
const WP: V2[] = [[0, 5.2], [0, 2], [0, -2.6], [-0.45, -3.95], [-1.4, -4.2], [-2.6, -4.2], [-5.6, -4.2]];
export const way = (t: number): Sc2 => {
  const s = 1.7 + dist(t, 477.6, 1.62, 0.5) - dist(t, 482.0, 0.62, 0.8), v = t < 482.4 ? 1.62 : 1.0;
  const l: Actor = { id: "lena", sc: 0.76, m: trail(WP, s + 0.92, v), P: REST, L: { ...LENA, mouth: "flat" } }, h: Actor = { id: "hero", m: trail(WP, s, v), P: REST, L: { ...HERO, mouth: "o", eyes: "closed" }, kids: <Mask /> };
  l.y = stepY(l.m.p[0]); h.y = stepY(h.m.p[0]);
  const rx = Math.cos(h.m.ry), rz = -Math.sin(h.m.ry), p: V3 = [(l.m.p[0] + h.m.p[0]) / 2 + rx * 0.2, 0.6, (l.m.p[1] + h.m.p[1]) / 2 + rz * 0.2], a = toLocal(l, p), b = toLocal(h, p);
  l.P = { ...REST, lh: a, rh: [0.5, 0.1, 0.4] }; h.P = { ...REST, rh: b, lh: [-0.62, 0.45 + Math.sin(t * 5) * 0.05, 0.5], lp: "wave" }; if (a[0] > 0) l.P = { ...REST, rh: a, lh: [-0.5, 0.1, 0.4] };
  return { actors: [l, h], node: <Way t={t} door={E(t, 485.4, 486.2)}>{ppl([l, h], t)}</Way> };
};
const Steps: React.FC<{ t: number }> = ({ t }) => { const n = Math.min(12, Math.max(1, Math.floor(cl(t, 478.6, 482.0, 1, 12.99)))), s3 = Math.min(3, Math.floor(cl(t, 483.3, 484.6, 1, 3.99))); return t < 482.3 ? <Tag t={t} a={478.5} b={482.3} left={120} top={200} fs={72} c="#6ff0c8">ШАГ {n} ИЗ 12</Tag> : t < 483.25 ? <Tag t={t} a={482.3} b={483.25} left={120} top={200} fs={84} c="#6ff0c8">← НАЛЕВО</Tag> : <Tag t={t} a={483.25} b={485.6} left={120} top={200} fs={72} c="#6ff0c8">СТУПЕНЬКА {s3}</Tag>; };
const out = (t: number): Sc2 => {
  const s = 0.5 + dist(t, 486.6, 1.5, 0.3), wp: V2[] = [[0, -4.4], [0, -2.2], [0, -0.9], [-0.5, -0.1], [-1.6, 0.1], [-3.5, 0.1]], l: Actor = { id: "lena", sc: 0.76, m: trail(wp, s + 0.95, 1.5), P: REST, L: LENA }, h: Actor = { id: "hero", m: trail(wp, s, 1.5), P: REST, L: { ...HERO, mouth: "o", eyes: "closed" }, kids: <Mask /> };
  const rx = Math.cos(h.m.ry), rz = -Math.sin(h.m.ry), p: V3 = [(l.m.p[0] + h.m.p[0]) / 2 + rx * 0.2, 0.6, (l.m.p[1] + h.m.p[1]) / 2 + rz * 0.2]; const a = toLocal(l, p), b = toLocal(h, p); l.P = a[0] > 0 ? { ...REST, rh: a } : { ...REST, lh: a }; h.P = b[0] > 0 ? { ...REST, rh: b } : { ...REST, lh: b };
  return { actors: [l, h], node: <Street t={t} night door={1}>{ppl([l, h], t)}<DarkFront /><pointLight position={[0, 2.2, 0.8]} color="#ffd9a0" intensity={7} distance={6} decay={1.4} /></Street> };
};

const BLUE: Env = { ...DARK, amb: 1.6, sunI: 1.7 }, RR: Env = { ...REDL, amb: 1.0, sunI: 1.1 };
const D = { place: "РЕСТОРАН В ТЕМНОТЕ", obst: REST_OBST, env: BLUE };
const T1 = { ...D, world: talk, obst: [] }, A1 = { ...D, world: alarm };
const k = K, V: V3 = [-0.95, 1.15, 0];
export const SHOTS: Shot2[] = [
  { place: "ТВОЯ КВАРТИРА", obst: FLAT_OBST, env: { ...DAYIN, sunI: 0.5, amb: 0.62, sky: "#c0c8e8", bg: "#12172a" }, a: 391.55, b: 393.25, clock: hm(21, 0), world: invite, keys: k(391.5, 393.3, [0.3, 1.55, 1.9], [0.0, 1.1, -0.35], [0.2, 1.5, 1.6], [0.0, 1.12, -0.35]), over: (t) => <Inv t={t} /> },
  { place: "У ЛЕНЫ", obst: LEN_OBST, env: LROOM, a: 393.25, b: 398.85, clock: hm(21, 2), world: laugh, dir: -1, keys: k(393.2, 398.9, [0.7, 1.6, 2.0], [0.15, 1.1, -0.5], [0.3, 1.45, 1.1], [0.1, 1.17, -0.5]) },
  { place: "ВЕЧЕР СВИДАНИЯ", obst: STREET_OBST, env: ENV_NIGHT, a: 398.85, b: 402.1, clock: hm(19, 45), world: arrive, keys: k(398.8, 402.1, [1.4, 1.9, 4.0], [0.6, 1.4, -0.6], [0.2, 1.65, 2.9], [-0.2, 1.3, -0.7], 48) },
  { ...D, a: 402.1, b: 404.9, clock: hm(19, 48), world: lead, dir: -1, keys: k(402.1, 404.9, [0.35, 1.8, -1.2], [-1.5, 1.05, 2.0], [0.5, 1.7, -1.7], [-1.4, 1.05, 0.4], 48) },
  { ...D, a: 404.9, b: 407.35, clock: hm(19, 49), world: giveHelm, keys: k(404.9, 407.4, [1.5, 1.75, 1.9], [-0.8, 1.05, 0.4], [1.1, 1.65, 1.7], [-0.85, 1.05, 0.5]) },
  { ...D, obst: [], a: 407.35, b: 411.7, clock: hm(19, 50), world: dark2, dir: -1, keys: k(407.3, 411.7, [0.75, 1.5, 0.9], V, [0.95, 1.55, 1.5], [-0.5, 1.15, 0]), over: (t) => <Eyes t={t} /> },
  { ...T1, a: 411.7, b: 416.6, clock: hm(20, 0), keys: k(411.7, 416.6, [-0.35, 1.6, 2.6], [0.1, 1.1, 0], [-0.5, 1.5, 1.6], [0.55, 1.15, 0], 44) },
  { ...T1, a: 416.6, b: 420.85, clock: hm(21, 40), dir: -1, keys: k(416.6, 420.9, [0.6, 1.7, 2.3], [-0.2, 1.05, 0], [0.35, 1.5, 1.3], [-0.75, 1.15, 0]), over: (t) => <Tag t={t} a={416.9} b={418.7} left={1130} top={190} fs={56} c="#6ff0c8">2 ЧАСА СПУСТЯ</Tag> },
  { ...T1, a: 420.85, b: 422.9, clock: hm(21, 50), keys: k(420.8, 422.9, [-0.3, 1.6, 1.5], [0.7, 1.12, 0], [-0.1, 1.5, 1.2], [0.8, 1.15, 0]) },
  { ...T1, a: 422.9, b: 427.45, clock: hm(21, 52), dir: -1, keys: k(422.9, 427.5, [0.05, 1.95, 1.7], [0, 0.8, 0], [0.15, 1.75, 1.45], [0.05, 0.75, 0.05], 46) },
  { ...T1, a: 427.45, b: 432.9, clock: hm(21, 55), keys: k(427.4, 432.9, [0.5, 1.55, 1.7], [-0.6, 1.12, 0], [0.2, 1.45, 1.1], [-0.85, 1.17, 0]) },
  { ...A1, a: 432.9, b: 438.6, clock: hm(21, 56), dir: -1, keys: k(432.9, 438.6, [0.1, 1.7, 2.9], [0, 1.05, 0], [0, 1.55, 2.0], [-0.2, 1.1, 0], 48), over: (t) => <><Alarm t={t} /><Tag t={t} a={434.6} b={436.2} top={150} fs={80} c="#ff5a48">ПОЖАРНАЯ ТРЕВОГА</Tag><Tag t={t} a={436.7} b={438.55} top={150} fs={66} c="#ffd36b">СВЕТ ВКЛЮЧИТСЯ ЧЕРЕЗ 10 СЕКУНД</Tag></> },
  { ...A1, a: 438.6, b: 442.3, clock: hm(21, 56) + 5, keys: k(438.6, 442.3, [-1.6, 2.45, 4.5], [0, 0.8, -0.6], [1.6, 2.3, 4.4], [0, 0.85, -0.6], 54), over: (t) => <><Alarm t={t} /><Tables t={t} /></> },
  { ...A1, a: 442.3, b: 445.7, clock: hm(21, 56) + 9, dir: -1, keys: k(442.3, 445.7, [0.3, 1.5, 2.6], [-0.9, 0.9, 0], [0.0, 1.45, 2.2], [-1.05, 0.9, 0], 48), over: (t) => <Alarm t={t} /> },
  { ...A1, a: 445.7, b: 448.45, clock: hm(21, 56) + 12, keys: k(445.7, 448.5, [2.0, 1.55, 1.5], [3.4, 1.05, 0.2], [2.2, 1.5, 1.2], [3.5, 0.98, 0.2]), over: (t) => <><Alarm t={t} />{CountO(t)}</> },
  { ...A1, a: 448.45, b: 451.05, clock: hm(21, 56) + 15, dir: -1, keys: k(448.4, 451.1, [0.5, 1.5, 1.4], V, [0.3, 1.45, 1.0], V), over: (t) => <><Alarm t={t} />{CountO(t)}</> },
  { ...A1, a: 451.05, b: 453.85, clock: hm(21, 56) + 17, keys: k(451, 453.9, [0.8, 1.2, 2.4], [-0.45, 0.85, 0], [0.75, 1.0, 2.15], [-0.4, 0.83, 0]), over: (t) => <><Alarm t={t} />{CountO(t)}</> },
  { ...A1, a: 453.85, b: 457.55, clock: hm(21, 56) + 20, dir: -1, keys: k(453.8, 457.6, [0.2, 1.55, 1.8], [-0.8, 1.12, 0], [-0.1, 1.4, 0.95], [-0.92, 1.18, 0]), over: (t) => <><Alarm t={t} />{CountO(t)}<Tag t={t} a={454.7} b={457.4} top={690} fs={58} c="#6ff0c8">ПРАВИЛО №3: ЛИЦА НЕ ВИДНО = БЕЗОПАСНО</Tag></> },
  { ...A1, a: 457.55, b: 461.15, clock: hm(21, 56) + 24, keys: k(457.5, 461.2, [0.3, 1.35, 1.0], [-0.2, 0.58, 0.15], [0.75, 1.6, 1.6], [-0.65, 1.0, 0]), over: (t) => <><Alarm t={t} />{CountO(t)}</> },
  { ...A1, a: 461.15, b: 465.95, clock: hm(21, 56) + 27, dir: -1, keys: k(461.1, 466, [0.4, 1.6, 1.7], [-0.8, 1.1, 0], [0.1, 1.5, 1.25], [-0.85, 1.12, 0]), over: (t) => <><Alarm t={t} />{CountO(t)}</> },
  { ...A1, a: 465.95, b: 468.45, clock: hm(21, 56) + 32, keys: k(465.9, 468.5, [0.4, 1.6, 1.7], [-0.8, 1.1, 0], [0.4, 1.5, 1.6], [-0.8, 1.12, 0]), over: (t) => <><Sees t={t} />{CountO(t)}</> },
  { ...A1, a: 468.45, b: 471.75, clock: hm(21, 56) + 34, dir: -1, keys: k(468.4, 471.8, [1.6, 2.1, 4.3], [-0.2, 0.9, -0.4], [0.9, 1.9, 3.7], [-0.5, 1.0, -0.1], 50), over: (t) => <><Alarm t={t} />{CountO(t)}</> },
  { ...A1, a: 471.75, b: 474.65, clock: hm(21, 56) + 38, keys: k(471.7, 474.7, [-2.0, 1.45, 1.35], [-0.6, 0.85, 0.45], [-1.85, 1.35, 1.3], [-0.55, 0.78, 0.5], 48), over: (t) => <><Alarm t={t} />{CountO(t)}</> },
  { ...A1, env: RR, a: 474.65, b: 478.35, clock: hm(21, 56) + 41, dir: -1, keys: k(474.6, 478.4, [-2.15, 1.55, 0.45], [-0.6, 1.08, 0.6], [-2.05, 1.5, 0.4], [-0.55, 1.12, 0.7], 50), over: (t) => CountO(t) },
  { place: "ВЫХОД", obst: WAY_OBST, env: RR, a: 478.35, b: 481.35, clock: hm(21, 57), world: way, keys: [{ t: 478.3, p: [0.35, 1.7, -0.7], l: [0, 1.0, 3], fov: 50 }, { t: 482.1, p: [0.2, 1.7, -4.7], l: [0, 1.0, -2], fov: 52 }], over: (t) => <Steps t={t} /> },
  { place: "ВЫХОД", obst: WAY_OBST, env: RR, a: 481.35, b: 484.25, clock: hm(21, 57) + 5, world: way, dir: -1, keys: [{ t: 481.3, p: [-3.5, 2.15, -3.75], l: [-0.4, 0.9, -4.1], fov: 52 }, { t: 485.6, p: [-3.65, 2.2, -3.7], l: [-1.9, 1.2, -4.2], fov: 56 }], over: (t) => <Steps t={t} /> },
  { place: "ВЫХОД", obst: WAY_OBST, env: RR, a: 484.25, b: 487.0, clock: hm(21, 57) + 8, world: way, keys: [{ t: 484.2, p: [0.6, 1.95, -4.3], l: [-3.6, 1.45, -4.2], fov: 46 }, { t: 487, p: [-0.4, 1.95, -4.3], l: [-3.9, 1.5, -4.2], fov: 42 }], over: (t) => <Steps t={t} /> },
  { place: "УЛИЦА", obst: STREET_OBST, env: ENV_NIGHT, a: 487.0, b: P6_END, clock: hm(21, 57) + 10, world: out, dir: -1, keys: k(487, 489, [1.0, 1.7, 3.0], [0, 1.2, -1.2], [0.2, 1.65, 3.3], [-0.6, 1.1, -0.4], 46) },
];
const KEYS = new Set("темноте дома шлеме локоть снимаешь темно руки голос привет два мимо разу сок салфетку свет сирена тревога аварийный сорок стул десять девять восемь семь шесть пять четыре три один лица салфетка руку снимай выведу двенадцать налево ступеньки споткнулась дверь улица".split(" "));
export const Part6: React.FC = () => <PartView shots={SHOTS} t0={P6_START} t1={P6_END} keys={KEYS} fled0={86} fled={[]} counter={() => false} />;
export const Part6Sound: React.FC = () => <PartSound t0={P6_START} sfx={[["door_open.ogg", 401.9, 0.14], ["door_close_01.ogg", 443.7, 0.22], ["door_open.ogg", 485.6, 0.2]]} />;
