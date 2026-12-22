// Места второй минуты: квартира героя, кухня сестры, шиномонтаж, дом с окном на 2-м этаже, лаборатория, ТЦ, блокнот, секундомер.
import React from "react";
import * as THREE from "three";
import { Hand, Look, rbox } from "../rr/cast";
import * as T from "../timur/tex";
import { B, M, Pic, cl, ctex, ease, label, lerp } from "./kit";
import { Box, Clock, Plant, Street } from "./sets";
const NS = { noShadow: true };
type Ch = { children?: React.ReactNode };
const Flat2: React.FC<{ w: number; d: number; z?: number; map?: THREE.Texture; c?: string; r?: number }> = ({ w, d, z = 0, map, c = "#fff", r = 0.7 }) => <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, z]}><planeGeometry args={[w, d]} /><M c={c} map={map} r={r} /></mesh>;

// ---------- предметы ----------
export const Helmet: React.FC = () => ( // центр — центр головы, в координатах фигуры
  <group>
    <mesh geometry={rbox(0.98, 0.98, 1.0, 0.36)}><M c="#d8342c" r={0.25} /></mesh>
    <mesh position={[0, 0.06, 0.4]} geometry={rbox(0.8, 0.36, 0.26, 0.11)}><M c="#14181f" r={0.08} /></mesh>
    <mesh position={[-0.14, 0.13, 0.532]} rotation={[0, 0, 0.35]} userData={NS}><planeGeometry args={[0.3, 0.045]} /><meshBasicMaterial color="#cfe4ff" transparent opacity={0.75} /></mesh>
    <mesh position={[0, -0.3, 0.42]} geometry={rbox(0.62, 0.24, 0.24, 0.09)}><M c="#b52620" r={0.3} /></mesh>
    {[-0.1, 0, 0.1].map((x) => <B key={x} p={[x, -0.3, 0.545]} s={[0.05, 0.1, 0.01]} c="#14181f" />)}
    {[-0.12, 0.12].map((x) => <mesh key={x} position={[x, 0.485, 0]} userData={NS}><boxGeometry args={[0.09, 0.02, 0.5]} /><M c="#fff" /></mesh>)}
  </group>
);
// надпись без фона; k — сколько уже написано
const Ink: React.FC<{ p: [number, number, number]; w: number; h: number; map: THREE.Texture; k?: number }> = ({ p, w, h, map, k = 1 }) => {
  const g = React.useMemo(() => { const q = new THREE.PlaneGeometry(w * k, h), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * k); q.translate((w * (k - 1)) / 2, 0, 0); return q; }, [w, h, k]);
  return <mesh position={p} geometry={g} userData={NS}><meshBasicMaterial map={map} transparent toneMapped={false} /></mesh>;
};
export const Dial: React.FC<{ s: number; small?: number; big?: number }> = ({ s, small = 0, big = 0 }) => { // циферблат 10 секунд, s — секунды
  const sec = (k: number) => k * Math.PI * 0.2;
  return <group>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1, 1, 0.22, 56]} /><M c="#e2b23c" r={0.25} /></mesh>
    <mesh position={[0, 1.13, 0]}><cylinderGeometry args={[0.13, 0.13, 0.26, 20]} /><M c="#c9962a" r={0.25} /></mesh><mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.2, 0.2, 0.12, 24]} /><M c="#e2b23c" r={0.25} /></mesh>
    <mesh position={[0, 0, 0.115]} userData={NS}><circleGeometry args={[0.89, 56]} /><meshBasicMaterial color="#fbf8f0" /></mesh>
    {big > 0 && <mesh position={[0, 0, 0.12]} userData={NS}><circleGeometry args={[0.72, 48, Math.PI / 2 - sec(3 * big), Math.max(0.001, sec(3 * big))]} /><meshBasicMaterial color="#58d3a8" /></mesh>}
    {small > 0 && <mesh position={[0, 0, 0.125]} userData={NS}><circleGeometry args={[0.8, 12, Math.PI / 2 - sec(0.1), sec(0.1)]} /><meshBasicMaterial color="#e0302a" /></mesh>}
    {Array.from({ length: 50 }, (_, i) => { const a = i * Math.PI * 0.04, m = i % 5 === 0; return <mesh key={i} position={[Math.sin(a) * 0.82, Math.cos(a) * 0.82, 0.13]} rotation={[0, 0, -a]} userData={NS}><planeGeometry args={[m ? 0.035 : 0.014, m ? 0.12 : 0.06]} /><meshBasicMaterial color="#23262c" /></mesh>; })}
    {Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI * 0.2; return <Ink key={i} p={[Math.sin(a) * 0.63, Math.cos(a) * 0.63, 0.13]} w={0.17} h={0.17} map={ctex("dg" + i, 96, 96, (x) => { x.fillStyle = "#23262c"; x.font = "bold 78px 'DejaVu Sans'"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i), 48, 52); })} />; })}
    <group rotation={[0, 0, -sec(s)]}><mesh position={[0, 0.3, 0.145]} userData={NS}><planeGeometry args={[0.035, 0.95]} /><meshBasicMaterial color="#d8342c" /></mesh></group>
    <mesh position={[0, 0, 0.15]} userData={NS}><circleGeometry args={[0.07, 24]} /><meshBasicMaterial color="#d8342c" /></mesh>
  </group>;
};
export const face2d = (x: CanvasRenderingContext2D, X: number, Y: number, k: number, sk = "#e2ad86", hr = "#3a2a20", top = "#3d6fb8") => {
  x.save(); x.translate(X, Y); x.scale(k, k);
  const rr = (a: number, b: number, w: number, h: number, r: number, c: string) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  rr(-78, 78, 156, 130, 50, top); rr(-3, 100, 6, 100, 3, "#f2efe4"); rr(-70, -72, 140, 150, 48, sk); rr(-82, -10, 18, 34, 9, sk); rr(64, -10, 18, 34, 9, sk);
  rr(-76, -92, 152, 56, 24, hr); rr(-76, -70, 20, 60, 8, hr); rr(56, -70, 20, 60, 8, hr);
  x.fillStyle = "#1b1a22"; [-28, 28].forEach((e) => { x.beginPath(); x.ellipse(e, -10, 8, 12, 0, 0, 7); x.fill(); }); rr(-7, 0, 14, 16, 7, "#cf9468");
  x.strokeStyle = "#1b1a22"; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.arc(0, 26, 20, 0.15, Math.PI - 0.15); x.stroke(); x.restore();
};
export const photoTex = () => ctex("photo", 384, 480, (x) => { x.fillStyle = "#fff"; x.fillRect(0, 0, 384, 480); const g = x.createLinearGradient(0, 24, 0, 380); g.addColorStop(0, "#8fd0ef"); g.addColorStop(1, "#dff3c8"); x.fillStyle = g; x.fillRect(24, 24, 336, 360); x.save(); x.beginPath(); x.rect(24, 24, 336, 360); x.clip(); face2d(x, 192, 205, 1.35); x.restore(); x.fillStyle = "#23262c"; x.font = "italic bold 44px 'DejaVu Serif'"; x.textAlign = "center"; x.fillText("Анапа, июль", 192, 444); });
export const Photo: React.FC = () => <group><B p={[0, 0, 0]} s={[0.52, 0.65, 0.012]} c="#f4f0e6" /><Pic p={[0, 0, 0.008]} w={0.5} h={0.63} map={photoTex()} /></group>;

// ---------- квартира ----------
export const FLAT_OBST: Box[] = [[-3.1, -2.05, -1.35, 1.05, 0.9], [-3.1, 3.1, -2.7, -2.45, 3], [2.95, 3.1, -2.6, -0.02, 3], [2.95, 3.1, 1.32, 3, 3], [1.5, 2.6, -2.5, -1.9, 1], [-3.1, -2.95, -2.6, 3, 3]];
export const Home: React.FC<{ door?: number; night?: boolean; lamp?: number } & Ch> = ({ door = 0, night = false, lamp = 5, children }) => (
  <group>
    <Flat2 w={6.1} d={6} z={0.4} map={T.parquet([3, 3])} />
    {/* стена с окном */}
    <B p={[-2.05, 1.5, -2.55]} s={[2.1, 3, 0.1]} c="#7f9fae" /><B p={[2.05, 1.5, -2.55]} s={[2.1, 3, 0.1]} c="#7f9fae" /><B p={[0, 0.45, -2.55]} s={[2, 0.9, 0.1]} c="#7f9fae" /><B p={[0, 2.7, -2.55]} s={[2, 0.6, 0.1]} c="#7f9fae" />
    <mesh position={[0, 1.65, -3.4]} userData={NS}><planeGeometry args={[5, 3.2]} /><meshBasicMaterial color={night ? "#2b3868" : "#ffffff"} map={ctex("view", 512, 330, (x) => { const g = x.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, "#8ccbf2"); g.addColorStop(1, "#e8f3f4"); x.fillStyle = g; x.fillRect(0, 0, 512, 330); for (let i = 0; i < 9; i++) { const h = 110 + T.rnd(i) * 110; x.fillStyle = ["#d9c08c", "#c98a7a", "#a9c0a4", "#e2a57e"][i % 4]; x.fillRect(i * 58, 330 - h, 56, h); x.fillStyle = "#6f94a8"; for (let a = 0; a < 3; a++) for (let b = 0; b < 6; b++) x.fillRect(i * 58 + 7 + a * 16, 340 - h + b * 28, 10, 15); } })} /></mesh>
    {[-1, 0, 1].map((x) => <B key={x} p={[x, 1.65, -2.5]} s={[0.07, 1.5, 0.08]} c="#fff" />)}{[0.9, 2.4].map((y) => <B key={y} p={[0, y, -2.48]} s={[2.1, 0.07, 0.14]} c="#fff" />)}
    {[-1.25, 1.25].map((x) => <group key={x}>{[-0.13, 0, 0.13].map((d) => <mesh key={d} position={[x + d, 1.45, -2.38]}><cylinderGeometry args={[0.08, 0.09, 2.5, 12]} /><M c="#e0a63e" /></mesh>)}</group>)}
    <B p={[-3.05, 1.5, 0.4]} s={[0.1, 3, 6]} c="#8badba" /><B p={[3.05, 1.5, -1.3]} s={[0.1, 3, 2.6]} c="#8badba" /><B p={[3.05, 1.5, 2.35]} s={[0.1, 3, 2.1]} c="#8badba" /><B p={[3.05, 2.55, 0.65]} s={[0.1, 0.9, 1.34]} c="#8badba" /><B p={[0, 1.5, 3.45]} s={[6.1, 3, 0.1]} c="#8badba" />
    <B p={[0, 0.06, -2.48]} s={[6, 0.12, 0.05]} c="#f0e6d2" />
    {/* дверь в подъезд: открывается наружу */}
    <Flat2 w={0.01} d={0.01} /><mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.6, -0.002, 0.65]}><planeGeometry args={[3.2, 2.6]} /><M c="#8d8a80" /></mesh><B p={[6.1, 1.4, 0.65]} s={[0.1, 2.8, 2.6]} c="#a8b59a" /><B p={[4.6, 1.4, -0.68]} s={[3, 2.8, 0.1]} c="#9cab8f" />
    <group position={[3.08, 0, 0.02]} rotation={[0, door * 1.6, 0]}><B p={[0, 1.05, 0.62]} s={[0.06, 2.08, 1.24]} c="#7a4b2e" /><mesh position={[-0.06, 1, 1.12]}><sphereGeometry args={[0.045, 12, 8]} /><M c="#d9b13e" r={0.3} /></mesh></group>
    {/* мебель */}
    <group position={[-2.58, 0, -0.15]}><mesh position={[0, 0.26, 0]} geometry={rbox(0.9, 0.4, 2.2, 0.1)}><M c="#c9653a" /></mesh><mesh position={[-0.32, 0.6, 0]} geometry={rbox(0.26, 0.6, 2.2, 0.1)}><M c="#b8562e" /></mesh>{[-1.02, 1.02].map((z) => <mesh key={z} position={[0, 0.4, z]} geometry={rbox(0.9, 0.5, 0.2, 0.08)}><M c="#b8562e" /></mesh>)}<mesh position={[-0.05, 0.6, 0.6]} rotation={[0, 0, 0.5]} geometry={rbox(0.12, 0.42, 0.42, 0.05)}><M c="#f2c46b" /></mesh></group>
    <group position={[2.05, 0, -2.2]}><B p={[0, 0.35, 0]} s={[1.1, 0.7, 0.5]} c="#a8713f" /><B p={[0, 0.5, 0.26]} s={[0.9, 0.03, 0.02]} c="#5a3a28" /><mesh position={[-0.1, 1.0, 0]} geometry={rbox(0.8, 0.52, 0.06, 0.03)}><M c="#1c1f26" r={0.3} /></mesh><B p={[-0.1, 0.72, 0]} s={[0.3, 0.05, 0.2]} c="#1c1f26" /></group>
    <Plant p={[-2.6, 0, -2.0]} /><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.1]}><circleGeometry args={[1.5, 48]} /><M c="#e8d9b8" r={1} /></mesh><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.009, 0.1]} userData={NS}><ringGeometry args={[1.25, 1.35, 48]} /><M c="#c9653a" r={1} /></mesh>
    <Pic p={[-1.95, 1.75, -2.49]} w={0.6} h={0.75} map={ctex("poster", 256, 320, (x) => { x.fillStyle = "#23304a"; x.fillRect(0, 0, 256, 320); x.fillStyle = "#f2c46b"; x.beginPath(); x.arc(128, 130, 62, 0, 7); x.fill(); x.fillStyle = "#c9653a"; x.beginPath(); x.moveTo(0, 320); x.lineTo(90, 150); x.lineTo(170, 260); x.lineTo(215, 200); x.lineTo(256, 320); x.fill(); })} />
    <B p={[2.95, 1.45, -1.2]} s={[0.06, 0.9, 0.7]} c="#f0e6d2" />
    <pointLight position={[0.6, 2.4, 1.2]} color="#ffe2b8" intensity={lamp} distance={6} decay={1.5} />
    {children}
  </group>
);

// ---------- кухня сестры ----------
export const KIT_OBST: Box[] = [[-2.6, 2.6, -2.5, -1.45, 1], [2.45, 2.6, -2, 3, 3], [-2.6, -2.45, -2, 3, 3]];
export const Kitchen: React.FC<{ t: number } & Ch> = ({ t, children }) => (
  <group>
    <Flat2 w={5.2} d={5.5} z={0.7} map={T.tile([8, 8])} r={0.5} />
    <B p={[0, 1.5, -2.05]} s={[5.2, 3, 0.1]} c="#e8b7a0" /><B p={[-2.55, 1.5, 0.6]} s={[0.1, 3, 5.4]} c="#edc4ae" /><B p={[2.55, 1.5, 0.6]} s={[0.1, 3, 5.4]} c="#edc4ae" /><B p={[0, 1.5, 3.4]} s={[5.2, 3, 0.1]} c="#edc4ae" />
    <B p={[-0.4, 0.38, -1.72]} s={[3.2, 0.76, 0.52]} c="#f6f1e6" /><B p={[-0.4, 0.78, -1.72]} s={[3.3, 0.06, 0.58]} c="#7a5a44" />{[-1.6, -0.8, 0, 0.8].map((x) => <B key={x} p={[x, 0.62, -1.45]} s={[0.24, 0.03, 0.02]} c="#b98a4a" />)}
    <B p={[-0.4, 1.05, -1.99]} s={[3.3, 0.5, 0.02]} c="#8ec4b8" />{[-1.5, 0.7].map((x) => <B key={x} p={[x, 1.95, -1.85]} s={[1.05, 0.7, 0.32]} c="#f6f1e6" />)}
    <mesh position={[-0.4, 1.95, -1.98]} userData={NS}><planeGeometry args={[0.95, 0.95]} /><meshBasicMaterial color="#e6f4fb" /></mesh><B p={[-0.4, 1.95, -1.96]} s={[0.05, 0.95, 0.03]} c="#fff" /><B p={[-0.4, 1.95, -1.96]} s={[0.95, 0.05, 0.03]} c="#fff" />
    <mesh position={[1.85, 0.95, -1.68]} geometry={rbox(0.85, 1.9, 0.6, 0.08)}><M c="#7fc4c0" r={0.35} /></mesh><B p={[1.85, 1.25, -1.375]} s={[0.84, 0.02, 0.01]} c="#4a8a86" /><B p={[1.5, 1.5, -1.36]} s={[0.04, 0.3, 0.04]} c="#e8ecee" />{[[1.75, 1.6, "#e0503a"], [2.0, 1.5, "#f2c43a"], [1.95, 1.7, "#4a8fe0"]].map(([x, y, c], i) => <B key={i} p={[x as number, y as number, -1.37]} s={[0.09, 0.09, 0.02]} c={c as string} />)}
    <group position={[-1.3, 0.81, -1.7]}><mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.17, 0.17, 0.24, 24]} /><M c="#d8574a" r={0.3} /></mesh><mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.18, 0.18, 0.02, 24]} /><M c="#b8463a" r={0.3} /></mesh>{[0, 0.33, 0.66].map((d) => { const k = (t * 0.45 + d) % 1; return <mesh key={d} position={[Math.sin(k * 5 + d * 9) * 0.04, 0.32 + k * 0.45, 0]} scale={0.05 + k * 0.08} userData={NS}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#fff" transparent opacity={0.35 * Math.sin(Math.PI * k)} depthWrite={false} /></mesh>; })}</group>
    <pointLight position={[0.2, 2.5, 0.9]} color="#fff0d8" intensity={6} distance={6} decay={1.5} />
    {children}
  </group>
);

// ---------- шиномонтаж ----------
export const Tire: React.FC<{ roll?: number }> = ({ roll = 0 }) => <group rotation={[0, 0, -roll]}><mesh><torusGeometry args={[0.28, 0.12, 14, 36]} /><M c="#1d1e22" /></mesh><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.14, 24]} /><M c="#c4c8ce" r={0.3} /></mesh>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.sin(i * 1.257) * 0.12, Math.cos(i * 1.257) * 0.12, 0.075]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.02, 10]} /><M c="#33363c" /></mesh>)}</group>;
export const GAR_OBST: Box[] = [[-3.6, 3.6, -3.1, -2.8, 3], [-1.7, 1.9, -2.6, -0.95, 1.6], [2.3, 3.4, -2.6, -1.2, 1.3]];
export const Garage: React.FC<Ch> = ({ children }) => (
  <group>
    <Flat2 w={8} d={7} z={0.4} c="#8b8c8e" /><B p={[0, 1.6, -2.95]} s={[8, 3.2, 0.1]} c="#5f7f93" /><B p={[0, 0.5, -2.88]} s={[8, 1, 0.03]} c="#d8a83a" /><B p={[-3.7, 1.6, 0]} s={[0.1, 3.2, 6]} c="#6d8da0" /><B p={[3.7, 1.6, 0]} s={[0.1, 3.2, 6]} c="#6d8da0" />
    <Pic p={[0, 2.65, -2.88]} w={3} h={0.55} map={label("ШИНОМОНТАЖ", "#d83a2e", "#ffffff", 640, 118, 62)} />
    <group position={[0.1, 0.62, -1.75]}><mesh position={[0, 0.42, 0]} geometry={rbox(3.1, 0.5, 1.4, 0.18)}><M c="#e0b03e" r={0.35} /></mesh><mesh position={[-0.1, 0.84, 0]} geometry={rbox(1.7, 0.5, 1.2, 0.18)}><M c="#e0b03e" r={0.35} /></mesh><mesh position={[-0.1, 0.86, 0]} geometry={rbox(1.5, 0.34, 1.23, 0.1)}><M c="#27384a" r={0.15} /></mesh>
      <group position={[-0.95, 0.2, 0.68]}><Tire /></group><mesh position={[0.95, 0.2, 0.66]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.12, 20]} /><M c="#6b6e74" r={0.4} /></mesh></group>
    {[-0.75, 0.85].map((x) => <group key={x}><B p={[x, 0.36, -1.75]} s={[0.22, 0.72, 0.5]} c="#3f5f9a" /><B p={[x, 0.75, -1.75]} s={[0.5, 0.06, 1.2]} c="#33363c" /></group>)}
    {[0, 1, 2, 3].map((i) => <group key={i} position={[2.85, 0.13 + i * 0.25, -1.9]} rotation={[Math.PI / 2, 0, 0]}><Tire /></group>)}
    {[-3, -2.6, -2.2].map((x, i) => <B key={x} p={[x, 1.7, -2.85]} s={[0.07, 0.5 + i * 0.1, 0.04]} c="#c4c8ce" />)}
    <pointLight position={[0, 2.8, 1.4]} color="#fff2d8" intensity={8} distance={8} decay={1.5} />
    {children}
  </group>
);

// ---------- дом с окном на втором этаже (x = 6, окно x = 5) ----------
export const FY = 2.75;
export const HOUSE_OBST: Box[] = [[-36, 36, -2.1, -1.9, 3], [6.9, 7.1, -1.45, -1.25, 2.7], [-3.1, -2.9, -1.45, -1.25, 2.7], [6.4, 9.6, 2.2, 3.8, 1.2], [-8.6, -5.4, 2.2, 3.8, 1.2], [6.05, 6.35, 1.1, 1.4, 0.7]];
export const House: React.FC<{ t: number; gush: number } & Ch> = ({ t, gush, children }) => (
  <Street t={t} omit={6}>
    <B p={[6, 1.38, -2.4]} s={[5.98, 2.76, 0.95]} c="#8a5a46" />
    <B p={[8.1, 1.05, -1.9]} s={[0.95, 2.1, 0.06]} c="#e8dcc4" /><B p={[8.1, 1.0, -1.87]} s={[0.8, 1.95, 0.06]} c="#3f6f5a" /><mesh position={[8.4, 1.0, -1.82]}><sphereGeometry args={[0.04, 10, 8]} /><M c="#d9b13e" /></mesh>
    {[4.2, 6.2].map((x) => <group key={x}><B p={[x, 1.4, -1.9]} s={[1.4, 1.3, 0.05]} c="#e8dcc4" /><mesh position={[x, 1.4, -1.87]} userData={NS}><planeGeometry args={[1.25, 1.15]} /><M c="#7fa8bd" r={0.2} /></mesh><B p={[x, 1.4, -1.86]} s={[0.05, 1.15, 0.03]} c="#e8dcc4" /></group>)}
    <B p={[6, 2.72, -1.86]} s={[6, 0.12, 0.16]} c="#f0e6d2" />
    {/* второй этаж: проём x 4.25…5.75, y 3.3…4.75 */}
    <B p={[3.63, 4.4, -1.95]} s={[1.24, 3.3, 0.1]} c="#d9a06a" /><B p={[7.37, 4.4, -1.95]} s={[3.24, 3.3, 0.1]} c="#d9a06a" /><B p={[5, 3.02, -1.95]} s={[1.5, 0.56, 0.1]} c="#d9a06a" /><B p={[5, 5.4, -1.95]} s={[1.5, 1.3, 0.1]} c="#d9a06a" /><B p={[6, 8, -2.4]} s={[5.98, 4, 1]} c="#d9a06a" />
    {[4.0, 5.2, 7.4].map((x) => <group key={x}><B p={[x, 7.6, -1.88]} s={[1.0, 1.4, 0.05]} c="#fff" /><mesh position={[x, 7.6, -1.85]} userData={NS}><planeGeometry args={[0.85, 1.25]} /><M c="#8fb7cf" r={0.2} /></mesh></group>)}
    <group position={[7.6, 4.0, -1.88]}><B p={[0, 0, 0]} s={[1.3, 1.5, 0.05]} c="#fff" /><mesh position={[0, 0, 0.03]} userData={NS}><planeGeometry args={[1.15, 1.35]} /><M c="#8fb7cf" r={0.2} /></mesh><B p={[0, 0, 0.04]} s={[0.05, 1.35, 0.02]} c="#fff" /></group>
    {[4.22, 5.78].map((x) => <B key={x} p={[x, 4.03, -1.9]} s={[0.1, 1.5, 0.14]} c="#fff" />)}<B p={[5, 4.77, -1.9]} s={[1.66, 0.1, 0.14]} c="#fff" /><B p={[5, 3.28, -1.84]} s={[1.75, 0.08, 0.26]} c="#fff" />
    <B p={[5, FY - 0.03, -3.4]} s={[3.6, 0.06, 2.8]} c="#a8713f" /><B p={[5, 4.4, -4.8]} s={[3.6, 3.3, 0.1]} c="#7f9fae" /><B p={[3.15, 4.4, -3.4]} s={[0.1, 3.3, 2.8]} c="#8badba" /><B p={[6.85, 4.4, -3.4]} s={[0.1, 3.3, 2.8]} c="#8badba" />
    <pointLight position={[5, 5.3, -2.9]} color="#ffe0b0" intensity={5} distance={4} decay={1.5} />
    {/* пожарный гидрант: его прорывает вместо подробностей */}
    <group position={[6.2, 0, 1.25]}><mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.11, 0.13, 0.5, 20]} /><M c="#d8342c" r={0.4} /></mesh><mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.12, 18, 12]} /><M c="#d8342c" r={0.4} /></mesh><mesh position={[0, 0.34, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.055, 0.055, 0.34, 14]} /><M c="#e2b23c" r={0.4} /></mesh>
      {gush > 0 && Array.from({ length: 34 }, (_, i) => { const k = (gush * 3 + i / 34) % 1, a = i * 2.4, r = k * (0.25 + T.rnd(i) * 0.4), on = cl(gush, 0, 0.12); return <mesh key={i} position={[Math.cos(a) * r, 0.6 + (k * 3.4 - k * k * 4) * (0.7 + T.rnd(i + 3) * 0.4) * on, Math.sin(a) * r]} userData={NS}><sphereGeometry args={[0.045, 8, 6]} /><meshStandardMaterial color="#bfe6ff" roughness={0.1} transparent opacity={0.85} /></mesh>; })}</group>
    {children}
  </Street>
);

// ---------- лаборатория ----------
export const LAB_OBST: Box[] = [[-3.4, 3.4, -2.6, -2.4, 3], [-0.5, 0.5, -1.35, -0.75, 0.7]];
export const Lab: React.FC<{ flash: number; traits: number; res: number } & Ch> = ({ flash, traits, res, children }) => (
  <group>
    <Flat2 w={7} d={6.5} z={0.5} c="#9c7a58" map={T.parquet([3, 3])} /><B p={[0, 1.6, -2.5]} s={[7, 3.2, 0.1]} c="#7f8f7a" /><B p={[-3.45, 1.6, 0.4]} s={[0.1, 3.2, 6]} c="#7a573e" /><B p={[3.45, 1.6, 0.4]} s={[0.1, 3.2, 6]} c="#7a573e" /><B p={[0, 1.6, 3.6]} s={[7, 3.2, 0.1]} c="#7a573e" />
    <B p={[0, 1.75, -2.42]} s={[2.7, 1.7, 0.06]} c="#1c1f26" />
    <Pic p={[0, 1.75, -2.38]} w={2.55} h={1.55} glow map={res > 0 ? label("0,1 секунды", "#12303a", "#6ff0c8", 1024, 620, 130) : flash > 0 ? ctex("face", 1024, 620, (x) => { x.fillStyle = "#f4efe2"; x.fillRect(0, 0, 1024, 620); face2d(x, 512, 290, 2.6, "#d9a982", "#5a4a40", "#4a7a5c"); }) : label("+", "#e9eef0", "#7a8088", 1024, 620, 200)} />
    {["ДОБРЫЙ?", "УМНЫЙ?", "ОПАСНЫЙ?"].map((s, i) => { const k = ease(cl(traits, i * 0.28, i * 0.28 + 0.3)); return k > 0 ? <group key={s} position={[2.35, 2.62 - i * 0.43, -2.3]} scale={k}><B p={[0, 0, 0]} s={[1.3, 0.38, 0.05]} c="#f2c46b" /><Pic p={[0, 0, 0.03]} w={1.22} h={0.32} map={label(s, "#fff6dc", "#3a2a20", 420, 110, 60)} /></group> : null; })}
    <Pic p={[-2.35, 2.0, -2.42]} w={1.5} h={1.1} map={ctex("princ", 512, 376, (x) => { x.fillStyle = "#1f3b30"; x.fillRect(0, 0, 512, 376); x.strokeStyle = "#a87a44"; x.lineWidth = 16; x.strokeRect(8, 8, 496, 360); x.fillStyle = "#f3ead8"; x.textAlign = "center"; x.font = "bold 54px 'DejaVu Serif'"; x.fillText("ПРИНСТОН", 256, 130); x.fillStyle = "#f2c46b"; x.font = "bold 120px 'DejaVu Serif'"; x.fillText("2006", 256, 270); })} />
    <B p={[0, 0.3, -1.05]} s={[0.9, 0.6, 0.5]} c="#4a3226" /><mesh position={[0, 0.7, -1.05]} geometry={rbox(0.4, 0.2, 0.36, 0.04)}><M c="#2b2f36" /></mesh><mesh position={[0, 0.72, -1.25]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.06, 18]} /><meshBasicMaterial color="#fff6d8" /></mesh>
    <mesh position={[0, 1.2, -1.75]} rotation={[-1.17, 0, 0]} userData={NS}><coneGeometry args={[0.9, 1.6, 4, 1, true]} /><meshBasicMaterial color="#fff" transparent opacity={0} depthWrite={false} /></mesh>
    <pointLight position={[0, 2.7, 0.6]} color="#ffe6c0" intensity={12} distance={8} decay={1.4} /><pointLight position={[0, 1.7, -1.6]} color="#dff4ff" intensity={2.5} distance={4} decay={1.5} />
    {children}
  </group>
);

// ---------- торговый центр ----------
export const MALL_OBST: Box[] = [[-3.7, -3.4, -16, 5, 3], [3.4, 3.7, -16, 5, 3], [-3.4, 3.4, 5, 5.2, 3]];
const SHOPN: [string, string][] = [["ОБУВЬ", "#d8574a"], ["КНИГИ", "#3f7fb8"], ["ПОДАРКИ", "#b85fa8"], ["ТЕХНИКА", "#3f9f78"], ["МОДА", "#e0883a"], ["СПОРТ", "#4a5fc0"]];
export const Mall: React.FC<Ch> = ({ children }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -5.5]}><planeGeometry args={[7.2, 21.5]} /><M c="#f4f0e8" map={T.tile([7, 21])} r={0.25} /></mesh>
    {[-1, 1].map((k) => Array.from({ length: 6 }, (_, i) => { const z = 2.9 - i * 3.4, [n, c] = SHOPN[(i + (k > 0 ? 3 : 0)) % 6]; return <group key={`${k}${i}`} position={[k * 3.5, 0, z]} rotation={[0, -k * Math.PI / 2, 0]}>
      <B p={[0, 1.6, -0.12]} s={[3.4, 3.2, 0.1]} c="#e9e2d6" /><mesh position={[0, 1.15, -0.05]} userData={NS}><planeGeometry args={[2.8, 2.1]} /><meshBasicMaterial color="#ffe9c4" /></mesh>{[-0.95, -0.3, 0.35, 1.0].map((x, j) => <group key={x}><B p={[x, 0.35, 0.02]} s={[0.4, 0.7, 0.14]} c={["#c9b89a", "#a98a6a"][j % 2]} /><B p={[x, 0.86, 0.02]} s={[0.24, 0.3, 0.12]} c={["#e0503a", "#4a8fe0", "#f2b63a", "#3f9f78"][(i + j) % 4]} /></group>)}
      <B p={[0, 2.5, 0.02]} s={[3.0, 0.5, 0.14]} c={c} /><Pic p={[0, 2.5, 0.1]} w={2.4} h={0.44} map={label(n, c, "#ffffff", 560, 104, 74)} />{[-1.65, 1.65].map((x) => <B key={x} p={[x, 1.6, 0.03]} s={[0.14, 3.2, 0.16]} c="#fff" />)}
    </group>; }))}
    <B p={[0, 1.6, 5.1]} s={[7.2, 3.2, 0.1]} c="#cfe3ea" /><Pic p={[0, 2.3, 5.03]} w={3.4} h={0.6} ry={Math.PI} map={label("ТЦ «ГАЛАКТИКА»", "#24506a", "#ffffff", 720, 128, 60)} /><B p={[0, 1.6, -16.2]} s={[7.2, 3.2, 0.1]} c="#dfeaf0" /><Clock p={[0, 2.3, -16.1]} ry={0} h={13.2} />
    {Array.from({ length: 7 }, (_, i) => <group key={i}><mesh position={[0, 3.18, 3.5 - i * 3]} userData={NS}><boxGeometry args={[3.6, 0.05, 0.3]} /><meshBasicMaterial color="#ffffff" /></mesh></group>)}<mesh position={[0, 3.25, -5.5]} rotation={[Math.PI / 2, 0, 0]} userData={NS}><planeGeometry args={[7.2, 21.5]} /><meshBasicMaterial color="#c9d2d6" /></mesh>
    {children}
  </group>
);

// ---------- блокнот с правилами ----------
export type Line = { s: string; y: number; a: number; b: number; big?: boolean; c?: string; mark?: "ok" | "no"; x?: number };
const LW = 1.72;
export const NotePage: React.FC<{ t: number; L: Look; lines: Line[]; icon?: "photo" | "helmet" | "watch"; ia?: number; ring?: [number, number, number, number] }> = ({ t, L, lines, icon, ia = 0, ring }) => {
  const cur = lines.find((l) => t > l.a - 0.25 && t < l.b + 0.12), last = [...lines].reverse().find((l) => t >= l.b);
  const wd = (l: Line) => Math.min(LW, l.s.length * (l.big ? 0.092 : 0.072));
  const at = (l: Line, k: number): [number, number] => [(l.x ?? -0.88) + wd(l) * k, l.y - 0.02];
  let pos: [number, number] = [0.75, -0.45];
  if (cur) { const prev = lines[lines.indexOf(cur) - 1], from = prev ? at(prev, 1) : ([0.9, -0.5] as [number, number]), k = cl(t, cur.a, cur.b), w = ease(cl(t, cur.a - 0.25, cur.a)), q = at(cur, k); pos = [lerp(from[0], q[0], w), lerp(from[1], q[1], w) + Math.sin(t * 26) * 0.018 * (k > 0 && k < 1 ? 1 : 0)]; }
  else if (last) { const q = at(last, 1), w = ease(cl(t, last.b + 0.12, last.b + 0.7)); pos = [lerp(q[0], 1.15, w), lerp(q[1], -0.55, w)]; }
  const ik = ease(cl(t, ia, ia + 0.35));
  return <group>
    <Flat2 w={7} d={5} c="#a8713f" map={T.parquet([2, 1.4])} />
    <group position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0.03]}>
      <mesh position={[0.02, -0.02, -0.02]} geometry={rbox(2.2, 1.56, 0.05, 0.02)}><M c="#2f5d50" /></mesh><B p={[0, 0, 0.012]} s={[2.1, 1.46, 0.02]} c="#fbf7ea" />
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0, 0.5 - i * 0.125, 0.024]} userData={NS}><planeGeometry args={[2.08, 0.005]} /><meshBasicMaterial color="#b9d0e0" /></mesh>)}
      {Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-0.96 + i * 0.16, 0.73, 0.03]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.05, 0.011, 8, 18]} /><M c="#c4c8ce" r={0.3} /></mesh>)}
      {lines.map((l) => { const k = cl(t, l.a, l.b), h = l.big ? 0.2 : 0.16, w = wd(l), x0 = l.x ?? -0.88; if (k <= 0) return null; const tx = ctex(`n|${l.s}|${l.big}|${l.c}`, 1024, Math.round((1024 * h) / w), (x) => { const H = (1024 * h) / w; x.fillStyle = l.c ?? "#233a7a"; x.textBaseline = "middle"; let px = H * 0.8; x.font = `italic bold ${px}px 'DejaVu Sans'`; const m = x.measureText(l.s).width; if (m > 1010) { px *= 1010 / m; x.font = `italic bold ${px}px 'DejaVu Sans'`; } x.fillText(l.s, 4, H / 2); });
        return <group key={l.s}><Ink p={[x0 + w / 2, l.y, 0.028]} w={w} h={h} map={tx} k={k} />
          {l.mark && k >= 1 && <group position={[x0 + w + 0.12, l.y, 0.034]} scale={ease(cl(t, l.b, l.b + 0.2))}>{l.mark === "ok" ? <><mesh position={[-0.035, -0.02, 0]} rotation={[0, 0, -0.75]} userData={NS}><planeGeometry args={[0.09, 0.03]} /><meshBasicMaterial color="#1f9f5c" /></mesh><mesh position={[0.035, 0.015, 0]} rotation={[0, 0, 0.95]} userData={NS}><planeGeometry args={[0.17, 0.03]} /><meshBasicMaterial color="#1f9f5c" /></mesh></> : [0.78, -0.78].map((r) => <mesh key={r} rotation={[0, 0, r]} userData={NS}><planeGeometry args={[0.17, 0.03]} /><meshBasicMaterial color="#d8302a" /></mesh>)}</group>}</group>; })}
      {ring && (() => { const k = cl(t, ring[3], ring[3] + 0.5); return k > 0 ? <mesh position={[ring[0], ring[1], 0.036]} scale={[ring[2], 0.13, 1]} rotation={[0, 0, 0.02]} userData={NS}><ringGeometry args={[0.93, 1, 48, 1, 0.6, Math.PI * 2 * k]} /><meshBasicMaterial color="#d8302a" /></mesh> : null; })()}
      {icon && ik > 0 && <group position={[0.7, -0.3, 0.04]} scale={ik} rotation={[0, 0, -0.08]}>{icon === "photo" ? <group scale={0.95} position={[0, 0.02, 0.01]}><Photo /></group> : icon === "watch" ? <group scale={0.24} position={[0, 0, 0.03]}><Dial s={Math.max(0, Math.min(3, t - ia))} big={cl(t, ia, ia + 3)} /></group> : <group scale={0.42} position={[0, 0.02, 0.2]}><Helmet /></group>}</group>}
      <group position={[pos[0], pos[1], 0.05]}>
        <group rotation={[-0.2, 0.7, 0]}><mesh position={[0, 0, 0.37]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.028, 0.028, 0.64, 14]} /><M c="#d8342c" r={0.3} /></mesh><mesh position={[0, 0, 0.03]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.028, 0.08, 14]} /><M c="#23262c" /></mesh></group>
        <group position={[0.26, -0.13, 0.17]} rotation={[-0.3, 0.1, 0.75]} scale={1.3}><Hand L={L} pose="rest" side={1} /></group>
      </group>
    </group>
    <mesh position={[-1.5, 0.12, -0.7]}><cylinderGeometry args={[0.16, 0.13, 0.26, 28]} /><M c="#e0704a" r={0.4} /></mesh><mesh position={[-1.5, 0.252, -0.7]}><cylinderGeometry args={[0.14, 0.14, 0.01, 28]} /><M c="#4a2a18" r={0.2} /></mesh>
  </group>;
};
