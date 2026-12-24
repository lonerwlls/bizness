// «Метель»: общие части сцен — снег, огонь, рация, стена из подушек, люди в кровати и у печки, снегоход, посёлок.
import React, { useMemo } from "react";
import * as THREE from "three";
import { A, Act, Bx, GR, H, Hand, PI, Pr, Shot, V2, V3, Key, SetP, blink, cl, go, m3, mix, who } from "../sosedka/kit";
import { Hd } from "../sosedka/stuff";
export const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
let dot: THREE.Texture | null = null;
export const dotT = () => { if (dot) return dot; const n = 32, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const x = ((i % n) + 0.5) / n * 2 - 1, y = (Math.floor(i / n) + 0.5) / n * 2 - 1, k = Math.max(0, 1 - Math.hypot(x, y)); d.set([255, 255, 255, 255 * Math.min(1, k * 1.8)], i * 4); } dot = new THREE.DataTexture(d, n, n); dot.needsUpdate = true; dot.magFilter = THREE.LinearFilter; return dot; };
// падающий снег в коробке b=[x0,x1,y0,y1,z0,z1]
export const Snow: React.FC<{ t: number; b: number[]; n?: number; s?: number; v?: number; w?: number; o?: number; c?: string }> = ({ t, b, n = 260, s = 0.06, v = 0.9, w = 0.5, o = 0.9, c = "#ffffff" }) => {
  const P = useMemo(() => new Float32Array(n * 3), [n]), g = useMemo(() => { const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.BufferAttribute(P, 3)); return q; }, [P]), fr = (x: number) => x - Math.floor(x);
  for (let i = 0; i < n; i++) { const k = 0.7 + rnd(i * 3 + 1) * 0.6; P[i * 3] = b[0] + (b[1] - b[0]) * fr(rnd(i) + (t * w * k) / (b[1] - b[0])); P[i * 3 + 1] = b[3] - (b[3] - b[2]) * fr(rnd(i + 500) + (t * v * k) / (b[3] - b[2])); P[i * 3 + 2] = b[4] + (b[5] - b[4]) * rnd(i + 900) + Math.sin(t * 1.3 + i) * 0.08; }
  g.attributes.position.needsUpdate = true;
  return <points geometry={g} frustumCulled={false}><pointsMaterial size={s} map={dotT()} color={c} transparent opacity={o} depthWrite={false} sizeAttenuation toneMapped={false} /></points>;
};
export const FALLW = (t: number, k = 1) => <Snow t={t} b={[-3.4, -1.6, 0.8, 2.4, -2.75, -2.0]} n={Math.round(90 * k)} s={0.035} v={0.8} w={0.5} />;
// ---- печка
export const Fire: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => k <= 0 ? null : <>{Array.from({ length: 6 }, (_, i) => { const h = (0.09 + 0.05 * Math.sin(t * (7 + i) + i * 2) + 0.03 * Math.sin(t * 13 + i)) * k; return <mesh key={i} position={[2.752, 0.40 + h * 0.7, 0.18 + i * 0.068]} scale={[0.006, h, 0.040]}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color={i % 2 ? "#ffe27a" : "#ff8f2a"} toneMapped={false} /></mesh>; })}</>;
export const glowL = (t: number, k = 1) => ({ pl: [{ p: [2.35, 0.55, 0.30] as V3, c: "#ff9040", i: 3.0 * k * (1 + Math.sin(t * 11) * 0.06 + Math.sin(t * 6.7) * 0.07) }, { p: [0.6, 1.9, 2.0] as V3, c: "#ffc890", i: 1.4 * k }] });
// ---- рация на стене. led 0…1; снятая трубка рисуется в руке
export const RP: V3 = [1.46, 1.42, -1.855], LED: V3 = [RP[0] + 0.12, RP[1] + 0.112, RP[2] + 0.15], HK: V3 = [RP[0] - 0.232, RP[1] + 0.02, RP[2] + 0.075];
const cord = (a: V3, b: V3) => { const p: THREE.Vector3[] = []; const L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), sg = Math.max(0.05, 0.42 - L * 0.3); for (let i = 0; i <= 60; i++) { const u = i / 60, q = m3(a, b, u); p.push(new THREE.Vector3(q[0] + Math.cos(u * 75) * 0.013, q[1] - Math.sin(u * PI) * sg, q[2] + Math.sin(u * 75) * 0.013)); } return new THREE.CatmullRomCurve3(p); };
export const Cord: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => <mesh><tubeGeometry args={[cord(a, b), 150, 0.0055, 5]} /><meshStandardMaterial color="#26262e" roughness={0.5} /></mesh>;
export const Radio: React.FC<{ t: number; led?: number; hs?: V3 | null; hr?: V3; p?: V3 }> = ({ t, led = 0, hs, hr = [0, 0, 0.0], p = RP }) => { const h = hs === undefined ? HK : hs, b = led * (0.86 + 0.14 * Math.sin(t * 3)); return <><Pr n="radio" p={p} />
  <mesh position={LED}><sphereGeometry args={[0.018, 16, 12]} /><meshBasicMaterial color={led > 0.05 ? "#ff1414" : "#4a1414"} toneMapped={false} /></mesh>{led > 0.05 && <><mesh position={[LED[0], LED[1], LED[2] + 0.01]}><planeGeometry args={[0.34, 0.34]} /><meshBasicMaterial map={dotT()} color="#ff1c1c" transparent opacity={0.30 * b} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh><pointLight position={[LED[0], LED[1], LED[2] + 0.12]} color="#ff3030" intensity={0.16 * b} decay={1.7} /></>}
  {h && <><group position={h} rotation={hr}><Pr n="hset" /></group><Cord a={[RP[0] - 0.12, RP[1] - 0.13, RP[2] + 0.08]} b={[h[0], h[1] - 0.09, h[2]]} /></>}</>; };
// ---- подушки
const WZ = [-1.36, -0.88, -0.40], PY = 0.70;
export const PIL = (i: number): { p: V3; r: V3 } => ({ p: [i > 2 ? 0.012 : 0, PY + (i > 2 ? 0.31 : 0), WZ[i % 3] + (i > 2 ? 0.02 : 0)], r: [0, PI / 2 + (rnd(i) - 0.5) * 0.12, 0] });
const ORD: Record<number, number[]> = { 6: [0, 1, 2, 3, 4, 5], 5: [0, 1, 2, 3, 5], 4: [0, 1, 2, 3], 3: [0, 1, 2], 2: [0, 2], 1: [0], 0: [] };
export const Wall: React.FC<{ n: number }> = ({ n }) => <>{ORD[n].map((i) => <Pr key={i} n={"pil" + i} {...PIL(i)} />)}</>;
export const Pils: React.FC<{ s?: number }> = ({ s = 1 }) => <>{[0, 1, 2, 3, 4, 5].map((i) => <Pr key={i} n={"pil" + i} p={[-0.62 + (i % 3) * 0.62, 0.80 + Math.floor(i / 3) * 0.17, -1.40 + Math.floor(i / 3) * 0.10]} r={[-1.15, 0, (rnd(i) - 0.5) * 0.15]} s={s} />)}</>;
// найденные под кроватью: ровная стопка
export const Under: React.FC<{ n?: number }> = ({ n = 6 }) => <>{Array.from({ length: n }, (_, i) => <Pr key={i} n={"pil" + [4, 1, 3, 2, 0, 5][i]} p={[-0.30 + (i % 2) * 0.60, 0.075 + Math.floor(i / 2) * 0.105, -0.26]} r={[-PI / 2, 0, 0]} s={[1, 0.88, 0.52]} />)}</>;
export const Quilt: React.FC<{ on?: number }> = ({ on = 1 }) => <Pr n="quilt" p={[0, mix(0.672, 0.645, on), -0.37]} s={[1, mix(0.10, 1.36, on), 0.72]} />;
// ---- люди в кровати: головой к стене, ногами к зрителю
export const bH = (t: number, o: Partial<Act> = {}): Act => H({ t, p: [-0.53, 0.03], y: 0.93, lie: 1, lr: 0, mouth: "flat", head: [0.10, 0, 0], hl: { p: [-0.26, 0.86, 0.36] }, hr: { p: [0.22, 0.84, 0.37] }, ...o });
export const bA = (t: number, o: Partial<Act> = {}): Act => A({ t, p: [0.53, 0.03], y: 0.91, lie: 1, lr: 0, mouth: "smile", head: [0.10, 0, 0], shut: 1, hl: { p: [-0.20, 0.82, 0.34] }, hr: { p: [0.24, 0.82, 0.34] }, ...o });
type O = { n?: number; led?: number; q?: number; hs?: V3 | null; hr?: V3; fire?: number; pils?: boolean; under?: number; x?: React.ReactNode; fall?: number };
export const cab = (t: number, as: Act[], { n = 0, led = 1, q = 0, hs, hr, fire = 1, pils, under = 0, x, fall = 1 }: O = {}) => ({ as, x: <><Radio t={t} led={led} hs={hs} hr={hr} /><Quilt on={q} />{pils ? <Pils /> : <Wall n={n} />}{under > 0 && <Under n={under} />}<Fire t={t} k={fire} />{fall > 0 && FALLW(t, fall)}{x}</> });
// ---- сидят на ковре у печки (печка справа)
export const SH: V2 = [0.86, 0.86], SA: V2 = [1.70, 0.82];
export const rug = (t: number, h: Partial<Act> = {}, a: Partial<Act> = {}): Act[] => [H({ t, p: SH, seat: 0, ry: 0.28, mouth: "smile", hl: { p: [-0.36, 0.56, 0.30] }, hr: { p: [0.34, 0.56, 0.32] }, ...h }), A({ t, p: SA, seat: 0, ry: 0.0, mouth: "smile", hl: { p: [-0.32, 0.56, 0.30] }, hr: { p: [0.32, 0.56, 0.30] }, ...a })];
export const MUG = (r: V3 = [0, 0, 0]) => <group position={[0.0, -0.02, 0.095]} rotation={r}><Pr n="mug" /></group>;
export const Shawl = () => <Pr n="shawl" p={[1.25, 0.0, 0.80]} s={[1.0, 1.0, 1.06]} />;
export const cupH = (y = 0.74, z = 0.44): Partial<Act> => ({ hl: { p: [-0.12, y, z], r: [0, 0.5, 0], g: true }, hr: { p: [0.07, y, z], g: true }, R: MUG() });
export const Steam2: React.FC<{ t: number; p: V3; s?: number }> = ({ t, p, s = 1 }) => <group position={p} scale={s}>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const u = (t * 0.45 + i / 7) % 1; return <sprite key={i} position={[Math.sin(u * 5 + i) * 0.02, u * 0.22, 0]} scale={[0.07 + u * 0.13, 0.09 + u * 0.17, 1]}><spriteMaterial map={dotT()} color="#fff" transparent opacity={0.16 * Math.sin(u * PI)} depthWrite={false} rotation={i} /></sprite>; })}</group>;
// блины на потолке
export const CK: V3 = [0.90, 2.572, 0.86], CK2: V3 = [1.42, 2.572, 0.50];
export const Cake: React.FC<{ p: V3; peel?: number; r?: V3 }> = ({ p, peel = 0, r }) => <Pr n="pancake" p={p} r={r ?? [PI + peel * 0.5, 0, peel * 0.25]} s={1.12} />;
export const CakeHead = (k = 1) => <group position={[0.02, 0.80 + (1 - k) * 0.9, 0.13]} rotation={[0.42, 0, -0.12]}><Pr n="pancake" s={[2.2, 3, 2.2]} /></group>;
// ---- горы: высота снега (как в Blender)
export const roadx = (y: number) => 5 + 4.2 * Math.sin((y - 5) * 0.115);
export const gh = (x: number, z: number) => { const y = -z, p = 0.06 * Math.sin(x * 1.3) + 0.05 * Math.sin(y * 1.7 + x * 0.6); let h = 0; if (y > 5) h -= Math.pow(y - 5, 1.12) * 0.34; if (y > 5) h += 0.5 * Math.sin(x * 0.35) + 0.35 * Math.sin(y * 0.3 + x * 0.2) - 0.3; if (y > 4) h -= 0.35 * Math.min(1, Math.max(0, 1 - Math.abs(x - roadx(y)) / 2.6) * 1.6); return h + p * Math.min(1, Math.abs(Math.max(Math.abs(x) - 3, 0)) / 3 + (y > 4 ? 0.4 : 0)); };
export const G = (a: Act): Act => ({ ...a, y: gh(a.p[0], a.p[1]) + (a.y ?? 0) });
export const Smob: React.FC<{ p: V3; ry?: number; lamp?: number; tilt?: number }> = ({ p, ry = 0, lamp = 0, tilt = 0 }) => <group position={p} rotation={[tilt, ry, 0, "YXZ"]}><Pr n="smob" />{lamp > 0 && [-0.12, 0.12].map((x) => <group key={x} position={[x, 0.52, 0.935]}><mesh><sphereGeometry args={[0.055, 14, 10]} /><meshBasicMaterial color="#fff0b0" toneMapped={false} transparent opacity={lamp} /></mesh><mesh><planeGeometry args={[0.9, 0.9]} /><meshBasicMaterial map={dotT()} color="#ffd060" transparent opacity={0.6 * lamp} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh></group>)}</group>;
export const Glow: React.FC<{ p: V3; s: number; k: number; c?: string }> = ({ p, s, k, c = "#ffc030" }) => k <= 0 ? null : <group position={p}><mesh><sphereGeometry args={[s * 0.10, 14, 10]} /><meshBasicMaterial color="#fff0a0" toneMapped={false} transparent opacity={k} /></mesh><mesh><planeGeometry args={[s, s]} /><meshBasicMaterial map={dotT()} color={c} transparent opacity={0.8 * k} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh></group>;
// седоки на снегоходе: места вдоль сиденья
export const riders = (t: number, p: V2, ry: number, cs: [Parameters<typeof who>[0], Partial<Act>][]): Act[] => cs.map(([c, o], i) => { const d = -0.18 - i * 0.47; return who(c, i, { t, id: c, p: [p[0] + Math.sin(ry) * d, p[1] + Math.cos(ry) * d], seat: gh(...p) + 0.63, ry, hl: { p: [-0.33, 0.62, 0.36], g: true }, hr: { p: [0.33, 0.62, 0.36], g: true }, mouth: "smile", ...o }); });
// линии рисунка на стекле (по порядку) и точка, где сейчас палец
type PF = (u: number) => [number, number];
const oO = (cx: number, cy: number, rx: number, ry: number): PF => (u) => [cx + Math.sin(u * 6.4) * rx, cy - Math.cos(u * 6.4) * ry], oL = (...P: number[][]): PF => (u) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
const FST: PF[] = [oO(450, 290, 210, 190), oL([450, 480], [450, 660]), oL([330, 600], [450, 530], [570, 600]), oL([370, 750], [450, 660], [530, 750]), oO(370, 265, 46, 56), oO(530, 265, 46, 56), oO(450, 390, 26, 32)];
export const frostTip = (k: number): V3 => { let X = 0, Y = 0; for (let j = -3; j <= 3; j++) { const v = Math.min(6.999, Math.max(0, (k + j * 0.006) * 7)), i = Math.floor(v), p = FST[i](v - i); X += p[0] / 7; Y += p[1] / 7; } return [-2.5 + (X / 900 - 0.5) * 0.96, 1.47 - (Y / 800 - 0.5) * 0.86, -1.885]; };
// ---- замёрзшее окно: иней и рисунок пальцем (k 0…1)
export const Frost: React.FC<{ k: number; m?: number }> = ({ k, m = 1 }) => {
  const q = Math.round(k * 140) / 140, t = useMemo(() => { const c = document.createElement("canvas"); c.width = 900; c.height = 800; const x = c.getContext("2d")!; x.fillStyle = "rgba(226,240,255,.80)"; x.fillRect(0, 0, 900, 800); for (let i = 0; i < 260; i++) { const a = rnd(i) * 7, X = rnd(i + 50) * 900, Y = rnd(i + 90) * 800, L = 20 + rnd(i + 130) * 60; x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke(); }
    x.globalCompositeOperation = "destination-out"; x.lineCap = x.lineJoin = "round"; x.lineWidth = 24; x.strokeStyle = "rgba(0,0,0,.92)"; let left = q * 7; const S = (f: (u: number) => [number, number]) => { const u = Math.min(1, Math.max(0, left)); left -= 1; if (u <= 0) return; x.beginPath(); for (let i = 0; i <= 40 * u; i++) { const [X, Y] = f(i / 40); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); };
    FST.forEach((f, i) => { x.lineWidth = i > 3 ? 20 : 24; S(f); });
    const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; return T; }, [q]);
  return <mesh position={[-2.5, 1.47, -1.885]}><planeGeometry args={[0.96, 0.86]} /><meshBasicMaterial map={t} transparent opacity={m} toneMapped={false} depthWrite={false} color="#e8f2ff" /></mesh>;
};
// город за окном автобуса
export const City: React.FC<{ t: number }> = ({ t }) => <group>{Array.from({ length: 14 }, (_, i) => { const x = ((((i * 2.6 - t * 3.2) % 36.4) + 36.4) % 36.4) - 18, h = 3 + rnd(i) * 4; return <group key={i} position={[x, 0, -7]}><Bx p={[0, h / 2 - 1.2, 0]} s={[2.1, h, 1]} c={["#ff9d7a", "#ffd98a", "#8fc7ff", "#ff9fb6", "#b9a6f0"][i % 5]} />{[0, 1, 2, 3].map((k) => <Bx key={k} p={[-0.5 + (k % 2), 0.7 + Math.floor(k / 2) * 1.2, 0.52]} s={[0.5, 0.6, 0.05]} c="#eaf6ff" />)}</group>; })}<Bx p={[0, -0.8, -5]} s={[40, 0.4, 5]} c="#e8f0fa" /></group>;
export const night: Partial<Shot> = { lt: "night", L: (t: number) => glowL(t) };
export const DAY0: Partial<Shot> = { lt: "day", L: (t: number) => glowL(t, 0.4) };
export const DARK: Partial<Shot> = { lt: "dark" };
export const cam = (...k: [number, V3, V3, number?][]): Key[] => k.map(([t, p, l, f]) => ({ t, p, l, f }));
export const K = (a: number, b: number, set: string, base: Partial<Shot>, c: Key[], w: Shot["w"], o: Partial<Shot> = {}): Shot => ({ a, b, set, cam: c, w, ...base, ...o });
export const hide = (...h: string[]) => (): SetP => ({ hide: h });
export { Hd, GR, blink, cl, go };
export type { Hand };
// мягкий дым: много полупрозрачных пятен вместо шариков
export const Puff: React.FC<{ t: number; p: V3; w: number; h: number; r0: number; r1: number; n?: number; v?: number; o?: number; c?: string }> = ({ t, p, w, h, r0, r1, n = 26, v = 0.2, o = 0.3, c = "#e8eefc" }) => <>{Array.from({ length: n }, (_, i) => { const u = (t * v + i / n) % 1, r = r0 + (r1 - r0) * u; return <sprite key={i} position={[p[0] + u * w + Math.sin(i * 2.4 + t * 0.7) * r * 0.25, p[1] + u * h, p[2]]} scale={[r * 2.4, r * 2.4, 1]}><spriteMaterial map={dotT()} color={c} transparent opacity={o * Math.min(1, u * 8) * (1 - u)} depthWrite={false} rotation={i} /></sprite>; })}</>;
// лопата: ручка в точке a, лезвие смотрит на b
export const Dig: React.FC<{ a: V3; b: V3; s?: number }> = ({ a, b, s = 0.8 }) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); return <group position={[a[0] + d.x * 0.5 * s, a[1] + d.y * 0.5 * s, a[2] + d.z * 0.5 * s]} quaternion={q}><Pr n="shovel" s={s} /></group>; };
