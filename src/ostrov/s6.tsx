// 6:29–7:50 — лодка, которую не позвали, исповедь крабу, подъём.
import { A, E, H, HEARTP, K, MATES, P, PI, PaperX, SITP, Sc, Shot3, V3, WAVE2, cl, face, go, lerp, mixP, ppl, stand, tk, toLocal, turn, w2, who } from "./kitx";
import { Boat, CRP, Crab, ENV, Fly, Stick } from "./sets";
import { climb } from "./s3";
import { crabRock } from "./s1";
import { Bub, Day, Hearts, Tag } from "./ui";
import { OB, S, beach, hm, rocks } from "./world";
const NO: [0, 0] = [0, 0], D6 = "ДЕНЬ 6 · БЕРЕГ", RK = "ЗА СКАЛАМИ";
const tour = (t: number, x: number, z: number, s = 1, ry = 0) => <Boat t={t} p={[x, 0.26, z]} ry={ry} s={s} wake={1}>{ppl([who("t1", MATES[3], { p: [-1.3, 0.2], ry: 0.2, y: 0.62 }), who("t2", { ...MATES[0], top: "#c84a6a", mouth: "flat" }, { p: [-0.3, -0.2], ry: 0, y: 0.62 }), who("t3", { ...MATES[2], top: "#6a8ac8", mouth: "smile", eyes: "dot" }, { p: [0.6, 0.2], ry: 0.3, y: 0.62 })], t)}</Boat>;
const FR = { ...ENV.day, sun: [3, 8, -7] as V3 }; // солнце в лицо, когда камера со стороны моря
const HB: [number, number] = [-0.65, -0.3], AB: [number, number] = [0.65, -0.3];
const bx = (t: number) => lerp(-9, 9, cl(t, 393.0, 414.5));
export const shore6 = (t: number, back = false): Sc => { const st = E(t, 395.2, 396.0), up = t > 395.25, wv = w2(t, 401.7, 406.6, 0.5), see = E(t, 393.3, 393.9), w = Math.sin(t * 2.3) * 0.12, lo = w2(t, 407.0, 410.0), look = cl(t, 393, 414.5, -0.35, 0.35), dy = up ? -0.02 : 0; void dy; void st;
  const h = H({ p: HB, ry: PI + 0.1 - look * 0.6, sit: !up, shoes: NO, P: mixP(up ? P({ headTilt: 0.05 }) : SITP, P({ rh: [0.5 + w, 0.52 + Math.abs(w) * 0.3, 0.42], rp: "wave", rr: -0.3 - w * 2.5, lh: back ? [-0.25, -0.05 + Math.sin(t * 8) * 0.05, -0.42] : [-0.52, 0, 0.2], lp: back ? "wave" : "rest", headTilt: 0.14 }), wv), mouth: see > 0.5 && t < 398.2 ? "o" : "flat", eyes: t < 398.2 && see > 0.5 ? "wide" : "dot" });
  const a = A({ p: AB, ry: PI - 0.1 - look * 0.6, sit: !up, P: mixP(up ? P({}) : SITP, P({ rh: [0.2, 0.88, 0.62], lh: [-0.2, 0.88, 0.62], lr: -0.5, rr: 0.5 }), lo), mouth: lo > 0.4 ? tk(t, 408.0, 409.0, "o") : see > 0.5 && t < 398.2 ? "o" : "flat", eyes: t < 398.2 && see > 0.5 ? "wide" : "dot" });
  return beach(t, "day", { sh: 2, x: <><group>{tour(t, bx(t), -12 + 2.5 * E(t, 393, 400))}</group>{wv > 0.4 && <Fly t={t} p={[HB[0] - 0.55 + Math.sin(t * 5) * 0.28, 1.2 + Math.sin(t * 7.3) * 0.18, HB[1] - 0.55 + Math.cos(t * 4) * 0.15]} />}</> }, [h, a]); };
const must = (t: number): Sc => { const j = (p: number) => Math.abs(Math.sin((t - 398.2) * 6 + p)) * 0.28; return beach(t, "day", { fire: 1.4, boom: 0.5, sh: 0, x: <group>{tour(t, lerp(-3, 1, cl(t, 398, 401.5)), -8.5)}</group> }, [H({ p: [-1.1, -0.7], ry: 0.5, y: j(0), shoes: NO, P: WAVE2(t * 1.3), mouth: "open", eyes: "wide" }), A({ p: [1.75, -0.7], ry: -0.5, y: j(1.2), P: WAVE2(t * 1.3 + 1), mouth: "open", eyes: "wide" })]); };
const pity = (t: number): Sc => { const tw = E(t, 419.0, 419.7); return beach(t, "gold", { sh: 2, x: <group>{tour(t, lerp(5.5, 9, cl(t, 413.5, 422.5)), -17, 0.9)}</group> }, [H({ p: [-0.6, 0.2], ry: turn(t, 0.2, -0.95, 419, 419.7), shoes: NO, P: mixP(P({ headPitch: 0.12 }), P({ lh: [-0.15, 0.0, 0.46], rh: [0.15, 0.0, 0.46], headPitch: -0.1 }), tw), mouth: tw > 0.5 ? "smile" : tk(t, 414.2, 415.7, "flat"), eyes: tw > 0.8 ? "happy" : "dot", blush: 0.4 + 0.4 * tw }), A({ p: [0.6, 0.2], ry: turn(t, -0.2, 0.95, 419, 419.7), P: mixP(P({ headPitch: 0.12 }), P({ lh: [-0.15, 0.0, 0.46], rh: [0.15, 0.0, 0.46], headPitch: -0.1 }), tw), mouth: tw > 0.5 ? "smile" : tk(t, 416.5, 418.3, "flat"), eyes: tw > 0.8 ? "happy" : "dot", blush: 0.3 + 0.4 * tw })]); };
const HC: [number, number] = [-0.35, 0.35], hc = face(HC, [CRP[0], CRP[2]]), AC: [number, number] = [-1.35, 1.6];
const confess = (t: number): Sc => {
  const q0 = P({ lh: [-0.2, 0, 0.45], rh: [0.2, 0, 0.45] }); let q = mixP(q0, HEARTP, w2(t, 429, 433.3)); q = mixP(q, P({ lh: [-0.55, 0.25, 0.4], rh: [0.55, 0.25, 0.4], lr: 0.7, rr: -0.7, lp: "wave", rp: "wave" }), w2(t, 433.5, 435.7)); q = mixP(q, HEARTP, E(t, 435.8, 436.3) * (1 - E(t, 446, 446.6)));
  const shoe = w2(t, 439.0, 440.7), froz = E(t, 446.0, 446.4);
  const h = H({ m: t < 426.6 ? go(t, [[-1.4, 3.2], [-1.0, 1.6], HC], 422.4, 425.8, 2.9, hc, 0.15, 0.3) : stand(HC, hc), shoes: NO, P: { ...q, headPitch: 0.35 * shoe + 0.05, headTilt: 0.05 }, mouth: t < 446 ? tk(t, 429.1, 433, tk(t, 433.5, 435.4, tk(t, 435.9, 440.5, tk(t, 440.7, 442.2, "smile")))) : t < 448.6 ? "o" : "smile", eyes: froz > 0.5 && t < 448.7 ? "wide" : t > 449.0 ? "closed" : "dot", gaze: froz > 0.5 && t < 448.7 ? [-0.9, 0] : undefined, blush: 0.4 + 0.6 * froz });
  const as = [h]; if (t > 441.0) as.push(A({ m: go(t, [[-2.0, 3.4], [-1.6, 2.4], AC], 441.0, 443.6, 2.8, face(AC, HC), 0.2, 0.3), P: P({ lh: [-0.4, -0.2, 0.3], rh: [0.13, 0.86, 0.6], rr: 0.8 }), mouth: "smile", gaze: [0, 0.2], tears: E(t, 443, 443.8), blush: 0.7 }));
  return rocks(t, "gold", as, crabRock(t, { look: [t > 443.6 && t < 446 ? 0.7 : -0.4, 0.5], claw: w2(t, 442.5, 444), blink: t > 443.0 && t < 443.25 }));
};
const aliS = (t: number): Sc => rocks(t, "gold", [A({ p: [-0.5, 0.7], ry: 0.35, P: { ...P({ rh: [0.24, 0.42, 0.54], lh: [-0.14, 0.82, 0.62], lr: -0.7 }), headTilt: 0.1 }, mouth: "smile", gaze: [0.2, 0.1], tears: 1, blush: 0.8, kids: <PaperX /> })]);
const HS: [number, number] = [-0.5, 0.9], AS: [number, number] = [0.55, 0.9];
const side = (t: number): Sc => { const sitA = t > 455.35, m = go(t, [[1.7, 3.0], [1.4, 1.9], AS], 453.0, 455.2, PI + 0.3, 0.3, 0.1, 0.3), tk1 = E(t, 458.0, 458.8); return rocks(t, "gold", [H({ p: HS, ry: 0.3, sit: true, shoes: NO, P: { ...SITP, headTurn: 0.45 }, mouth: "flat", gaze: [0.5, 0], blush: 1 }), A(sitA ? { p: AS, ry: 0.1, sit: true, P: mixP({ ...SITP, headTurn: 0.1 }, { ...HEARTP, headTurn: -0.5, headTilt: 0.05 }, tk1), mouth: tk(t, 458.2, 460.8, tk(t, 461.3, 462.0, "flat")), gaze: tk1 > 0.5 ? [-0.5, 0] : [0.2, -0.2], blush: 0.6 } : { m, P: P({}), mouth: "smile", blush: 0.6 })], <Crab t={t} p={CRP} ry={0.2} s={1.15} look={[0, 0.4]} />); };
export const hand2 = (t: number, a0: number): Sc => { const w: [number, number][] = [[0.3, -1.6], [0.1, 0.8], [-0.6, 4.4]], ma = go(t, w, a0 - 1.2, a0 + 3.4, 0, 0, 0.1, 0.05), c = Math.cos(ma.ry), n = Math.sin(ma.ry), mh = { ...ma, p: [ma.p[0] - 0.86 * c, ma.p[1] + 0.86 * n] as [number, number], ph: ma.ph + 0.5 }; const a = A({ m: ma, mouth: "smile", blush: 0.5 }), h = H({ m: mh, shoes: NO, mouth: "o", blush: 1, eyes: "wide" }); const mid: V3 = [(ma.p[0] + mh.p[0]) / 2, 0.58, (ma.p[1] + mh.p[1]) / 2]; const fix = (k: number, s: number) => (Math.sin(k) * s); void fix; h.P = P({ rh: toLocal(h, [mid[0], mid[1] - 0.03, mid[2]]), headTurn: 0.35 }); a.P = P({ lh: toLocal(a, [mid[0], mid[1] + 0.03, mid[2] + 0.06]), headTurn: 0.1 }); return beach(t, "gold", { sh: 2 }, [h, a]); };
void Stick; void Bub;
const c2 = (a: number, b: number, h: number, m: number, off: number, cam: ReturnType<typeof K>, s: string) => S(a, b, "ДЕНЬ 6 · СКАЛА", hm(h, m), "gold", [], (t) => climb(t, off, "gold", { v: 1.25, two: true }), cam, (t) => <Tag t={t} a={a + 0.1} b={b - 0.05} top={170} fs={70}>{s}</Tag>);
export const S6: Shot3[] = [
  S(389.3, 391.15, D6, hm(10, 0), "day", OB.sh, (t) => shore6(t), K(389.3, 391.2, [2.6, 2.3, 6.0], [0, 1.0, -1], [1.4, 1.9, 5.0], [0, 0.9, -1.4], 48), (t) => <Day t={t} a={389.4} n={6} />),
  S(391.15, 395.25, D6, hm(10, 1), "day", OB.sh, (t) => shore6(t), [{ t: 391.2, p: [0.1, 1.5, 3.4], l: [0, 0.9, -1.5], fov: 46 }, { t: 393.4, p: [-0.1, 1.5, 2.4], l: [-0.6, 1.0, -4], fov: 46 }, { t: 395.3, p: [0, 1.5, 1.7], l: [-2.6, 1.1, -9], fov: 42 }]),
  S(395.25, 398.25, D6, hm(10, 2), FR, [], (t) => shore6(t), K(395.3, 398.3, [0.5, 1.4, -3.3], [0.1, 1.1, -0.3], [0.1, 1.35, -2.6], [0, 1.15, -0.3], 46), (t) => <Tag t={t} a={397.1} b={398.2} top={170} fs={92} c="#6ff0c8">СПАСЕНИЕ!</Tag>),
  S(398.25, 401.45, "КАК НАДО", -1, "day", OB.palm, must, K(398.3, 401.5, [-1.6, 1.7, 4.4], [0.1, 1.2, -1], [1.6, 1.6, 4.6], [0.4, 1.2, -1], 48)),
  S(401.45, 407.0, "КАК БЫЛО", -1, FR, [], (t) => shore6(t), K(401.5, 407, [-0.2, 1.4, -3.4], [-0.35, 1.05, -0.3], [-0.75, 1.35, -2.4], [-0.7, 1.12, -0.3], 44)),
  S(407.0, 410.5, "КАК БЫЛО", -1, FR, [], (t) => shore6(t), K(407, 410.5, [0.8, 1.4, -2.9], [0.55, 1.1, -0.3], [0.7, 1.35, -2.2], [0.65, 1.15, -0.3], 42), (t) => <Bub t={t} a={408.1} b={410.3} x={560} y={560} fs={30}>помогите</Bub>),
  S(410.5, 413.75, D6, hm(10, 9), "day", [], (t) => shore6(t), K(410.5, 413.8, [0.2, 1.7, 2.8], [1.6, 1.0, -5], [0, 1.6, 2.4], [2.8, 1.1, -7], 46)),
  S(413.75, 418.85, D6, hm(18, 30), "gold", OB.sh, pity, K(413.8, 418.9, [0.5, 1.6, 3.6], [0, 1.05, 0.2], [0, 1.45, 2.8], [0, 1.1, 0.2])),
  S(418.85, 422.5, D6, hm(18, 30) + 5, "gold", OB.sh, pity, K(418.9, 422.5, [0, 1.45, 2.9], [0, 1.08, 0.2], [0, 1.55, 3.9], [0, 1.08, 0.2])),
  S(422.5, 428.9, RK, hm(19, 10), "gold", OB.rk, confess, K(422.5, 428.9, [2.0, 2.0, 4.6], [-0.5, 1.0, 0.8], [1.6, 1.5, 2.6], [0.1, 0.95, -0.05], 46), (t) => <Tag t={t} a={426.7} b={428.7} top={170} fs={80}>РЕПЕТИЦИЯ №101. ПОСЛЕДНЯЯ</Tag>),
  S(428.9, 433.3, RK, hm(19, 11), "gold", OB.rk, confess, K(428.9, 433.3, [1.7, 1.4, 0.55], [-0.2, 1.05, 0.3], [1.3, 1.32, 0.4], [-0.3, 1.12, 0.32], 44)),
  S(433.3, 435.7, RK, hm(19, 11) + 5, "gold", OB.rk, confess, K(433.3, 435.7, [1.5, 1.7, 2.6], [0.1, 0.95, 0], [1.1, 1.5, 2.2], [0.05, 1.0, 0.05], 44)),
  S(435.7, 442.45, RK, hm(19, 11) + 8, "gold", OB.rk, confess, K(435.7, 442.5, [1.45, 1.35, 0.6], [-0.3, 1.1, 0.33], [1.05, 1.32, 0.4], [-0.33, 1.15, 0.33], 42), (t) => <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 220px 70px rgba(255,190,140,${0.35 * w2(t, 436, 442.4)})` }} />),
  S(442.45, 444.0, RK, hm(19, 11) + 15, "gold", OB.none, confess, K(442.5, 444, [0.3, 1.05, 0.85], [0.75, 0.8, -0.55], [0.3, 1.0, 0.7], [0.75, 0.8, -0.55], 40)),
  S(444.0, 446.85, RK, hm(19, 12), "gold", OB.rk, confess, K(444, 446.9, [1.5, 1.5, -0.35], [-0.6, 1.05, 0.8], [1.3, 1.45, -0.4], [-0.7, 1.08, 0.85], 46)),
  S(446.85, 449.75, RK, hm(19, 12) + 3, "gold", OB.rk, confess, K(446.9, 449.8, [1.15, 1.35, -0.2], [-0.4, 1.12, 0.4], [0.95, 1.32, -0.15], [-0.4, 1.15, 0.4], 42)),
  S(449.75, 451.9, RK, hm(19, 12) + 6, "gold", OB.rk, aliS, K(449.8, 451.9, [0.4, 1.45, 2.8], [-0.45, 1.1, 0.7], [0.15, 1.4, 2.3], [-0.47, 1.15, 0.7], 42)),
  S(451.9, 453.55, RK, hm(19, 12) + 9, "gold", OB.rk, confess, K(451.9, 453.6, [1.9, 1.7, 3.6], [-0.5, 1.0, 0.7], [2.0, 1.8, 4.2], [-0.5, 1.0, 0.7], 46)),
  S(453.55, 455.35, RK, hm(19, 14), "gold", OB.rk, side, K(453.6, 455.4, [-0.9, 1.6, 4.9], [0.3, 0.8, 0.8], [-0.4, 1.5, 4.6], [0.2, 0.8, 0.8], 46)),
  S(455.35, 457.4, RK, hm(19, 14) + 2, "gold", OB.rk, side, K(455.4, 457.4, [0.6, 1.4, 4.4], [0.1, 0.75, 0.6], [0.3, 1.3, 4.0], [0.1, 0.75, 0.6], 46)),
  S(457.4, 462.2, RK, hm(19, 14) + 6, "gold", OB.rk, side, K(457.4, 462.2, [0, 1.3, 3.5], [0.3, 0.85, 0.8], [0.15, 1.2, 2.6], [0.45, 0.9, 0.85], 44)),
  S(462.2, 465.15, "ДЕНЬ 6 · ПЛЯЖ", hm(19, 20), "gold", OB.palm, (t) => hand2(t, 462.2), K(462.2, 465.2, [-0.2, 1.3, 4.6], [-0.2, 0.9, -0.5], [-0.8, 1.35, 6.0], [-0.5, 0.95, 1.5], 46), (t) => <Hearts t={t} a={462.8} b={464.6} n={8} />),
  c2(465.15, 466.95, 19, 40, 465.4, K(465.2, 467, [-1.8, 1.9, 5.4], [-1.2, 1.2, 0], [-1.2, 2.0, 5.0], [-0.4, 1.6, 0], 46), "ТА САМАЯ СКАЛА"),
  c2(466.95, 469.05, 19, 55, 466.3, K(467, 469.1, [0.2, 2.6, 4.8], [0.3, 2.2, 0], [1.2, 3.2, 4.4], [1.1, 2.8, -0.2], 46), "ЕЩЁ КАМЕНЬ"),
  c2(469.05, 470.4, 20, 10, 468.2, K(469.1, 470.4, [1.4, 3.6, 4.6], [1.0, 2.9, -0.2], [2.0, 3.9, 4.0], [1.5, 3.1, -0.3], 46), "ПОСЛЕДНИЙ ШАГ"),
];
