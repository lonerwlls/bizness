// Места частей 3–7: врач, кино, лифт, вагон метро, студия новостей, офис, комната Лены, ресторан в темноте, выход со ступеньками.
import React from "react";
import * as THREE from "three";
import { rbox } from "../rr/cast";
import * as T from "../timur/tex";
import { B, M, Pic, V3, cl, ctex, label } from "./kit";
import { Box, Cooler, Plant } from "./sets";
import { face2d } from "./sets2";
const NS = { noShadow: true }, PI = Math.PI;
type Ch = { children?: React.ReactNode };
const Glow: React.FC<{ p: V3; s: [number, number]; c: string; ry?: number; op?: number }> = ({ p, s, c, ry = 0, op }) => <mesh position={p} rotation={[0, ry, 0]} userData={NS}><planeGeometry args={s} /><meshBasicMaterial color={c} transparent={op !== undefined} opacity={op ?? 1} /></mesh>;
// комната: задняя стена z0, передняя z1, ширина ±w; справа — дверь наружу (z 0…1.3), если door задан
export const Room: React.FC<{ w: number; z0: number; z1: number; c: string; side: string; floor: string; map?: THREE.Texture; door?: number; doorC?: string; low?: string; h?: number }> = ({ w, z0, z1, c, side, floor, map, door, doorC = "#e9eef0", low, h = 3 }) => {
  const d = z1 - z0, zc = (z0 + z1) / 2;
  return <group>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, zc]}><planeGeometry args={[w * 2, d]} /><M c={floor} map={map} r={0.6} /></mesh>
    <B p={[0, h / 2, z0 - 0.05]} s={[w * 2 + 0.2, h, 0.1]} c={c} /><B p={[-w - 0.05, h / 2, zc]} s={[0.1, h, d]} c={side} /><B p={[0, h / 2, z1 + 0.05]} s={[w * 2 + 0.2, h, 0.1]} c={side} />
    {low && <><B p={[0, 0.45, z0 + 0.01]} s={[w * 2, 0.9, 0.03]} c={low} /><B p={[-w + 0.01, 0.45, zc]} s={[0.03, 0.9, d]} c={low} /></>}
    {door === undefined ? <B p={[w + 0.05, h / 2, zc]} s={[0.1, h, d]} c={side} /> : <>
      <B p={[w + 0.05, h / 2, z0 / 2]} s={[0.1, h, -z0]} c={side} /><B p={[w + 0.05, h / 2, (z1 + 1.3) / 2]} s={[0.1, h, z1 - 1.3]} c={side} /><B p={[w + 0.05, (h + 2.1) / 2, 0.65]} s={[0.1, h - 2.1, 1.3]} c={side} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[w + 1.6, -0.003, 0.65]}><planeGeometry args={[3.2, 5]} /><M c="#b9b7ac" /></mesh><B p={[w + 3.1, h / 2, 0.65]} s={[0.1, h, 5]} c="#c7d0c2" />
      <group position={[w + 0.08, 0, 0.02]} rotation={[0, door * 1.6, 0]}><B p={[0, 1.04, 0.63]} s={[0.06, 2.06, 1.25]} c={doorC} /><mesh position={[-0.06, 1, 1.13]}><sphereGeometry args={[0.045, 12, 8]} /><M c="#c4c8ce" r={0.3} /></mesh></group></>}
  </group>;
};
const roomObst = (w: number, z0: number, z1: number, door = false): Box[] => [[-w - 0.1, w + 0.1, z0 - 0.1, z0, 3], [-w - 0.1, -w, z0, z1, 3], [-w, w, z1, z1 + 0.1, 3], ...(door ? [[w, w + 0.1, z0, 0, 3], [w, w + 0.1, 1.3, z1, 3]] as Box[] : [[w, w + 0.1, z0, z1, 3]] as Box[])];
export const Chair: React.FC<{ p: V3; ry?: number; c?: string; rot?: V3 }> = ({ p, ry = 0, c = "#7a4b2e", rot }) => <group position={p} rotation={rot ?? [0, ry, 0]}><B p={[0, 0.17, 0]} s={[0.52, 0.05, 0.5]} c={c} /><B p={[0, 0.5, -0.4]} s={[0.52, 0.62, 0.05]} c={c} /><B p={[0, 0.17, -0.3]} s={[0.5, 0.05, 0.2]} c={c} />{[-0.22, 0.22].map((x) => [-0.38, 0.22].map((z) => <B key={`${x}${z}`} p={[x, 0.08, z]} s={[0.05, 0.17, 0.05]} c={c} />))}</group>;

// ---------- врач ----------
export const CLIN_OBST: Box[] = [...roomObst(3, -2.6, 3.4, true), [-2.9, -1.5, -1.9, -0.9, 0.9], [2.4, 2.9, -2.2, -1.6, 1.3]];
export const Clinic: React.FC<{ door: number; glug: number } & Ch> = ({ door, glug, children }) => <group>
  <Room w={3} z0={-2.6} z1={3.4} c="#d9ebe6" side="#e6f0ec" floor="#fff" map={T.tile([8, 8])} door={door} low="#8fc4b8" />
  <Pic p={[0.6, 1.9, -2.56]} w={0.9} h={1.25} map={ctex("eye", 360, 500, (x) => { x.fillStyle = "#fff"; x.fillRect(0, 0, 360, 500); x.fillStyle = "#1b1a22"; x.textAlign = "center"; ["Ш", "М Н", "К Ы Б", "Б Ш М К", "И Н Ш М К"].forEach((s, i) => { const f = 130 - i * 24; x.font = `bold ${f}px 'DejaVu Sans'`; x.fillText(s, 180, 125 + i * 86); }); })} />
  <group position={[-2.2, 0, -1.4]}><B p={[0, 0.5, 0]} s={[1.3, 0.06, 0.8]} c="#e8d9c0" /><B p={[-0.55, 0.25, 0]} s={[0.1, 0.5, 0.7]} c="#c9b89a" /><B p={[0.55, 0.25, 0]} s={[0.1, 0.5, 0.7]} c="#c9b89a" /><mesh position={[-0.3, 0.78, -0.15]} rotation={[0, 0.5, 0]} geometry={rbox(0.6, 0.4, 0.05, 0.02)}><M c="#23262c" /></mesh><B p={[0.3, 0.55, 0.1]} s={[0.35, 0.04, 0.45]} c="#fff" /></group>
  <B p={[-2.2, 1.7, -2.5]} s={[1.2, 0.05, 0.2]} c="#fff" />{[-2.6, -2.35, -2.1, -1.85].map((x, i) => <B key={x} p={[x, 1.88, -2.5]} s={[0.16, 0.3, 0.14]} c={["#d8574a", "#4a8fe0", "#3f9f78", "#e0b03e"][i]} />)}
  <Pic p={[1.75, 1.95, -2.56]} w={0.8} h={1.0} map={ctex("skel", 256, 320, (x) => { x.fillStyle = "#cfe3f4"; x.fillRect(0, 0, 256, 320); x.fillStyle = "#e2795a"; x.beginPath(); x.ellipse(128, 190, 62, 78, 0, 0, 7); x.fill(); x.fillStyle = "#e2ad86"; x.fillRect(92, 46, 72, 72); x.fillStyle = "#fff"; x.fillRect(120, 150, 16, 90); x.fillRect(96, 180, 64, 12); })} />
  <Cooler p={[2.62, 0, -1.9]} ry={-0.8} glug={glug} /><Plant p={[-2.6, 0, 1.6]} />
  <pointLight position={[0, 2.6, 0.8]} color="#ffffff" intensity={7} distance={8} decay={1.5} />{children}
</group>;

// ---------- касса в ТЦ (ставится внутрь Mall) ----------
export const Kiosk: React.FC = () => <group position={[0, 0, -9]}><B p={[0, 0.35, 0]} s={[2.6, 0.7, 0.6]} c="#3f7fb8" /><B p={[0, 0.72, 0]} s={[2.8, 0.06, 0.7]} c="#fff" />{[-1.25, 1.25].map((x) => <B key={x} p={[x, 1.35, -0.2]} s={[0.08, 2.7, 0.08]} c="#fff" />)}<B p={[0, 2.6, 0]} s={[2.9, 0.5, 0.5]} c="#24506a" /><Pic p={[0, 2.6, 0.26]} w={2.4} h={0.42} map={label("КАССА", "#24506a", "#ffd36b", 560, 98, 74)} /></group>;

// ---------- кино ----------
export const Cinema: React.FC<{ t: number } & Ch> = ({ t, children }) => <group>
  <Room w={5} z0={-4.2} z1={6} c="#4a2a3c" side="#3c2436" floor="#5a2f3a" h={4} />
  {[0, 1, 2].map((r) => <group key={r} position={[0, r * 0.32, -r * 1.35]}><B p={[0, -0.16, -0.1]} s={[9.6, 0.32, 1.34]} c="#6a3644" />{Array.from({ length: 9 }, (_, i) => <group key={i} position={[(i - 4) * 0.95, 0, 0]}><mesh position={[0, 0.16, 0]} geometry={rbox(0.78, 0.22, 0.62, 0.08)}><M c="#c23a44" /></mesh><mesh position={[0, 0.55, -0.4]} geometry={rbox(0.78, 0.85, 0.16, 0.07)}><M c="#b0323c" /></mesh>{[-0.44, 0.44].map((x) => <B key={x} p={[x, 0.36, -0.05]} s={[0.08, 0.08, 0.6]} c="#2a1a22" />)}</group>)}</group>)}
  {[-3, -2, -1, 1, 2, 3].map((i) => <group key={i} position={[i * 0.95, 0.38, 0.05]}><mesh><cylinderGeometry args={[0.15, 0.11, 0.26, 18]} /><M c={i % 2 ? "#fff" : "#e8483a"} /></mesh>{[0, 1, 2, 3, 4].map((j) => <mesh key={j} position={[Math.cos(j * 1.3) * 0.08, 0.15 + (j % 2) * 0.03, Math.sin(j * 1.3) * 0.08]}><icosahedronGeometry args={[0.055, 0]} /><M c="#ffe9a8" /></mesh>)}</group>)}
  <mesh position={[1.2, 3.2, -4.1]} userData={NS}><planeGeometry args={[0.7, 0.4]} /><meshBasicMaterial color="#fff6d8" /></mesh>
  <pointLight position={[0, 2.6, 4]} color={Math.sin(t * 2.3) > 0 ? "#bcd8ff" : "#e6e0ff"} intensity={16 + Math.sin(t * 5) * 2} distance={12} decay={1.3} />{children}
</group>;

// ---------- лифт ----------
export const LIFT_OBST: Box[] = [[-1.3, -1.15, -1.5, 0.7, 3], [1.15, 1.3, -1.5, 0.7, 3], [-1.2, 1.2, -1.6, -1.45, 3]];
export const Lift: React.FC<{ open: number; floor: number } & Ch> = ({ open, floor, children }) => <group>
  <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 2.6]}><planeGeometry args={[9, 7.6]} /><M c="#fff" map={T.tile([14, 12])} /></mesh>
  <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, -0.4]}><planeGeometry args={[2.4, 2.3]} /><M c="#6b5a4c" /></mesh>
  <B p={[0, 1.35, -1.5]} s={[2.5, 2.7, 0.08]} c="#b98a5a" /><B p={[-1.22, 1.35, -0.4]} s={[0.08, 2.7, 2.2]} c="#a87a4c" /><B p={[1.22, 1.35, -0.4]} s={[0.08, 2.7, 2.2]} c="#a87a4c" /><B p={[0, 2.7, -0.4]} s={[2.5, 0.06, 2.2]} c="#e8dcc4" />
  <mesh position={[0, 1.65, -1.45]} userData={NS}><planeGeometry args={[1.7, 1.2]} /><M c="#cfdde4" r={0.1} /></mesh><B p={[0, 0.95, -1.4]} s={[2.1, 0.05, 0.05]} c="#c4c8ce" />
  <B p={[-2.95, 1.5, 0.75]} s={[3.4, 3, 0.12]} c="#a8b59a" /><B p={[2.95, 1.5, 0.75]} s={[3.4, 3, 0.12]} c="#a8b59a" /><B p={[0, 2.75, 0.75]} s={[2.6, 0.5, 0.12]} c="#a8b59a" /><B p={[-2.95, 0.5, 0.82]} s={[3.4, 1, 0.03]} c="#5f8a7c" /><B p={[2.95, 0.5, 0.82]} s={[3.4, 1, 0.03]} c="#5f8a7c" />
  {[-1, 1].map((k) => <B key={k} p={[k * (0.62 + open * 1.2), 1.25, 0.66]} s={[1.24, 2.5, 0.05]} c="#9aa4ac" r={0.3} />)}
  <B p={[1.4, 1.5, 6.4]} s={[12, 3, 0.1]} c="#a8b59a" /><B p={[1.4, 0.5, 6.33]} s={[12, 1, 0.03]} c="#5f8a7c" /><B p={[-4.55, 1.5, 3.6]} s={[0.1, 3, 5.8]} c="#a8b59a" /><B p={[-4.48, 0.5, 3.6]} s={[0.03, 1, 5.8]} c="#5f8a7c" /><B p={[7.4, 1.5, 3.6]} s={[0.1, 3, 5.8]} c="#a8b59a" /><B p={[7.33, 0.5, 3.6]} s={[0.03, 1, 5.8]} c="#5f8a7c" /><B p={[6.0, 1.5, 0.75]} s={[2.8, 3, 0.12]} c="#a8b59a" /><B p={[6.0, 0.5, 0.82]} s={[2.8, 1, 0.03]} c="#5f8a7c" /><mesh rotation={[-PI / 2, 0, 0]} position={[6.0, 0, 2.6]}><planeGeometry args={[3, 7.6]} /><M c="#fff" map={T.tile([5, 12])} /></mesh><B p={[1.6, 1.0, 6.32]} s={[1.0, 2.0, 0.06]} c="#7a4b2e" /><Pic p={[0, 2.72, 0.82]} w={0.62} h={0.32} glow map={label(String(floor), "#1a0f0f", "#ff5a48", 256, 132, 110)} />
  <pointLight position={[0, 2.4, -0.3]} color="#fff0d0" intensity={5} distance={5} decay={1.4} /><pointLight position={[0, 2.6, 3]} color="#fff0d8" intensity={6} distance={7} decay={1.5} />{children}
</group>;
export const Drill: React.FC = () => <group><mesh geometry={rbox(0.14, 0.16, 0.34, 0.05)}><M c="#e8882a" r={0.4} /></mesh><mesh position={[0, -0.14, -0.08]} geometry={rbox(0.1, 0.24, 0.12, 0.04)}><M c="#23262c" /></mesh><mesh position={[0, 0.01, 0.26]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.015, 0.025, 0.26, 10]} /><M c="#c4c8ce" r={0.3} /></mesh></group>;

// ---------- вагон метро: вдоль x, двери сзади (z −1.5) в x = −5.4, −1.8, 1.8, 5.4 ----------
export const DOORX = [-5.4, -1.8, 1.8, 5.4];
const BENCH: [number, number][] = [[-3.6, 2.0], [0, 2.0], [3.6, 2.0]];
export const METRO_OBST: Box[] = [[-7.6, -6.1, -1.7, -1.5, 3], [-4.7, -2.5, -1.7, -1.5, 3], [-1.1, 1.1, -1.7, -1.5, 3], [2.5, 4.7, -1.7, -1.5, 3], [6.1, 7.6, -1.7, -1.5, 3], ...BENCH.map(([x, w]) => [x - w / 2, x + w / 2, -1.5, -1.0, 0.8] as Box)];
export const Cake: React.FC = () => <group><B p={[0, 0.11, 0]} s={[0.44, 0.22, 0.4]} c="#fbe9f0" /><B p={[0, 0.225, 0]} s={[0.46, 0.03, 0.42]} c="#f6c9d8" /><B p={[0, 0.12, 0]} s={[0.05, 0.25, 0.42]} c="#e0507a" /><B p={[0, 0.12, 0]} s={[0.46, 0.25, 0.05]} c="#e0507a" />{[-1, 1].map((k) => <mesh key={k} position={[k * 0.07, 0.28, 0]} rotation={[PI / 2, 0, k * 0.5]}><torusGeometry args={[0.06, 0.018, 8, 18]} /><M c="#e0507a" /></mesh>)}</group>;
export const Metro: React.FC<{ t: number; open: number; st: number; v?: number; near?: boolean } & Ch> = ({ t, open, st, v = 14, near, children }) => <group>
  <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[15.2, 3.1]} /><M c="#7a6a5c" r={0.5} /></mesh>
  {/* за окнами: тоннель → станция */}
  <mesh position={[0, 1.4, -6.2]} userData={NS}><planeGeometry args={[40, 5]} /><meshBasicMaterial color={st > 0.5 ? "#e9dfc8" : "#0d1018"} /></mesh>
  {st > 0.5 ? <><mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.01, -3.9]}><planeGeometry args={[40, 4.6]} /><M c="#b8ada0" /></mesh>{[-9, -5.4, -1.8, 1.8, 5.4, 9].map((x) => <B key={x} p={[x + 1.8, 1.5, -5.4]} s={[0.5, 3, 0.5]} c="#c9653a" />)}<Pic p={[0, 2.0, -6.1]} w={4} h={0.6} glow map={label("УНИВЕРСИТЕТСКАЯ", "#24506a", "#fff", 760, 114, 66)} /></> : Array.from({ length: 9 }, (_, i) => <Glow key={i} p={[((((i * 4 - t * v) % 36) + 36) % 36) - 18, 1.75, -3]} s={[0.9, 0.14]} c="#ffd98a" />)}
  {/* стена с окнами */}
  {[[-6.85, 1.5], [-3.6, 2.2], [0, 2.2], [3.6, 2.2], [6.85, 1.5]].map(([x, w]) => <group key={x}><B p={[x, 0.5, -1.58]} s={[w, 1.0, 0.12]} c="#5a86a8" /><B p={[x, 2.4, -1.58]} s={[w, 0.6, 0.12]} c="#e8e2d2" />{[-1, 1].map((k) => <B key={k} p={[x + k * (w / 2 - 0.12), 1.55, -1.58]} s={[0.24, 1.1, 0.12]} c="#e8e2d2" />)}</group>)}
  {DOORX.map((x) => <group key={x}><B p={[x, 2.45, -1.58]} s={[1.4, 0.5, 0.12]} c="#e8e2d2" />{[-1, 1].map((k) => <group key={k} position={[x + k * (0.34 + open * 0.64), 0, -1.66]}><B p={[0, 0.5, 0]} s={[0.67, 1.0, 0.05]} c="#e0b03e" /><B p={[0, 2.05, 0]} s={[0.67, 0.35, 0.05]} c="#e0b03e" />{[-0.29, 0.29].map((d) => <B key={d} p={[d, 1.45, 0]} s={[0.09, 0.9, 0.05]} c="#e0b03e" />)}</group>)}</group>)}
  {BENCH.map(([x, w]) => <group key={x}><B p={[x, 0.3, -1.26]} s={[w, 0.12, 0.5]} c="#a8483a" /><B p={[x, 0.62, -1.48]} s={[w, 0.5, 0.08]} c="#a8483a" /><B p={[x, 0.12, -1.26]} s={[w, 0.24, 0.3]} c="#3a3f48" /></group>)}
  {[-7, -4.7, -2.5, -1.1, 1.1, 2.5, 4.7, 7].map((x) => <mesh key={x} position={[x, 1.35, -0.98]}><cylinderGeometry args={[0.022, 0.022, 2.7, 10]} /><M c="#d8dde2" r={0.2} /></mesh>)}<mesh position={[0, 2.25, -0.6]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.022, 0.022, 14.8, 10]} /><M c="#d8dde2" r={0.2} /></mesh>
  <B p={[-7.6, 1.35, 0]} s={[0.1, 2.7, 3.2]} c="#e8e2d2" /><B p={[7.6, 1.35, 0]} s={[0.1, 2.7, 3.2]} c="#e8e2d2" /><mesh rotation={[PI / 2, 0, 0]} position={[0, 2.72, 0]} userData={NS}><planeGeometry args={[15.2, 3.2]} /><meshBasicMaterial color="#d6cfbd" /></mesh>
  {near && [[-6.85, 1.5], [-3.6, 2.2], [0, 2.2], [3.6, 2.2], [6.85, 1.5]].map(([x, w]) => <group key={x}><B p={[x, 0.5, 1.6]} s={[w + 1.4, 1.0, 0.1]} c="#5a86a8" /><B p={[x, 2.4, 1.6]} s={[w + 1.4, 0.6, 0.1]} c="#e8e2d2" /><Glow p={[x, 1.5, 1.62]} s={[w + 1.4, 1.1]} c="#141824" ry={PI} /></group>)}
  {[-6, -3, 0, 3, 6].map((x) => <mesh key={x} position={[x, 2.68, 0]} userData={NS}><boxGeometry args={[1.8, 0.04, 0.26]} /><meshBasicMaterial color="#fffbe8" /></mesh>)}{[-4, 0, 4].map((x) => <pointLight key={x} position={[x, 2.4, 0.4]} color="#fff2d8" intensity={5} distance={6} decay={1.4} />)}
  {children}
</group>;

// ---------- студия новостей ----------
const cityMap = (x: CanvasRenderingContext2D, W: number, H: number) => { x.fillStyle = "#17364a"; x.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { x.fillStyle = ["#234e66", "#2b5a72", "#1f4658"][(i * 3 + j) % 3]; x.fillRect(i * 88 + 8, j * 90 + 8, 76, 78); } x.fillStyle = "#3f8fb8"; x.beginPath(); x.moveTo(0, 470); x.bezierCurveTo(300, 380, 500, 640, W, 480); x.lineTo(W, 550); x.bezierCurveTo(500, 700, 300, 450, 0, 540); x.fill(); };
export const Studio: React.FC<{ t: number; mode: "map" | "cafe"; k?: number } & Ch> = ({ t, mode, k = 1, children }) => { const pts: [number, number][] = [[-1.5, -0.5], [-1.0, -0.1], [-0.6, -0.35], [-0.1, 0.05], [0.35, -0.2], [0.75, 0.25], [1.2, 0.1]], n = Math.floor(k * 24), at = (u: number) => { const s = Math.min(5.999, u * 6), i = Math.floor(s), f = s - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; }, [hx, hy] = at(k); return <group>
  <Room w={4} z0={-2.6} z1={5} c="#1c2c4a" side="#22345a" floor="#2a3a5c" h={3.6} />
  <B p={[0.9, 1.95, -2.5]} s={[4.0, 2.5, 0.1]} c="#0b0f18" />
  {mode === "map" ? <><Pic p={[0.9, 1.95, -2.43]} w={3.85} h={2.35} glow map={ctex("cmap", 1040, 635, (x) => cityMap(x, 1040, 635))} />{Array.from({ length: n }, (_, i) => { const [a, b] = at(i / 24); return <mesh key={i} position={[0.9 + a, 1.95 + b, -2.415]} userData={NS}><circleGeometry args={[0.035, 14]} /><meshBasicMaterial color="#ffd36b" /></mesh>; })}<group position={[0.9 + hx, 1.95 + hy, -2.40]} rotation={[0, 0, t * 3]}>{[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, (i * PI * 2) / 3]} userData={NS}><ringGeometry args={[0.16, 0.24, 26, 1, 0, 1.7]} /><meshBasicMaterial color="#8fdcff" /></mesh>)}<mesh userData={NS}><circleGeometry args={[0.1, 20]} /><meshBasicMaterial color="#e8483a" /></mesh></group></>
    : <Pic p={[0.9, 1.95, -2.43]} w={3.85} h={2.35} glow map={ctex("ncafe", 1040, 635, (x) => { x.fillStyle = "#8ccbf2"; x.fillRect(0, 0, 1040, 635); x.fillStyle = "#2f5d50"; x.fillRect(90, 100, 860, 535); x.fillStyle = "#f0cf98"; x.fillRect(150, 260, 260, 260); x.fillRect(640, 260, 260, 260); x.fillStyle = "#5a3a28"; x.fillRect(440, 260, 170, 375); x.fillStyle = "#f2c46b"; x.font = "bold 62px 'DejaVu Sans'"; x.textAlign = "center"; x.fillText("«ЗЁРНЫШКО»", 520, 190); [200, 340, 520, 700, 860].forEach((X, i) => face2d(x, X, 440, 0.9, ["#e2ad86", "#c98f63", "#efbd96"][i % 3], ["#3a2a20", "#7a7470", "#1e1a1a"][i % 3], ["#d8574a", "#5a6170", "#3f8f7c", "#e0b03e"][i % 4])); })} />}
  <B p={[-0.4, 0.36, -0.15]} s={[2.9, 0.72, 0.6]} c="#3f5f9a" /><B p={[-0.4, 0.74, -0.15]} s={[3.1, 0.05, 0.74]} c="#dfe8f4" r={0.3} /><Pic p={[-1.95, 2.3, -2.53]} w={1.4} h={0.37} glow map={label("НОВОСТИ 24", "#d8342c", "#fff", 560, 148, 80)} />
  <mesh position={[0.6, 0.83, -0.1]}><cylinderGeometry args={[0.06, 0.05, 0.16, 16]} /><M c="#fff" /></mesh><B p={[-0.9, 0.775, 0]} s={[0.4, 0.02, 0.3]} c="#fff" />
  <pointLight position={[-1, 2.8, 2.4]} color="#fff4e0" intensity={14} distance={8} decay={1.4} /><pointLight position={[2.6, 2.2, 0]} color="#6fa8ff" intensity={5} distance={6} decay={1.4} />{children}
</group>; };
export const STUD_OBST: Box[] = [...roomObst(4, -2.6, 5), [-1.95, 1.15, -0.5, 0.2, 0.8]];

// ---------- офис ----------
const DESKS: [number, number][] = [[-2.6, -1.6], [0, -1.6], [2.6, -1.6], [-2.6, 0.6], [2.6, 0.6]];
export const OFF_OBST: Box[] = [...roomObst(4.4, -3.4, 4), ...DESKS.map(([x, z]) => [x - 0.65, x + 0.65, z - 0.35, z + 0.35, 1.1] as Box)];
export const Office: React.FC<{ on: number } & Ch> = ({ on, children }) => <group>
  <Room w={4.4} z0={-3.4} z1={4} c="#c9d4dc" side="#d5dde2" floor="#8a94a0" low="#7f98a4" />
  {[-2.7, 0, 2.7].map((x) => <group key={x}><Glow p={[x, 1.8, -3.36]} s={[2, 1.4]} c="#dff0fb" /><B p={[x, 1.8, -3.34]} s={[0.05, 1.4, 0.04]} c="#fff" />{Array.from({ length: 7 }, (_, i) => <B key={i} p={[x, 2.42 - i * 0.08, -3.32]} s={[2, 0.03, 0.04]} c="#fff" />)}</group>)}
  {DESKS.map(([x, z], i) => <group key={i} position={[x, 0, z]}><B p={[0, 0.52, 0]} s={[1.3, 0.05, 0.7]} c="#e8d9c0" />{[-0.58, 0.58].map((a) => <B key={a} p={[a, 0.26, 0]} s={[0.05, 0.52, 0.6]} c="#8a94a0" />)}<B p={[0, 0.62, -0.12]} s={[0.1, 0.18, 0.05]} c="#23262c" /><mesh position={[0, 0.88, -0.12]} geometry={rbox(0.78, 0.48, 0.05, 0.02)}><M c="#23262c" /></mesh>{i < on && <Pic p={[0, 0.88, -0.09]} w={0.72} h={0.42} glow map={ctex("wfh" + i, 360, 210, (c) => { c.fillStyle = ["#8ec4b8", "#e8b7a0", "#b9b4cf", "#d9c08c", "#8fb7cf"][i]; c.fillRect(0, 0, 360, 210); face2d(c, 180, 118, 0.95, ["#f0c4a0", "#c98f63", "#f3c8a4"][i % 3], ["#6a3a22", "#1e1a1a", "#d8a24a"][i % 3], ["#d8574a", "#5a78c0", "#e0b03e"][i % 3]); })} />}<B p={[0, 0.56, 0.17]} s={[0.5, 0.02, 0.16]} c="#fff" /><group position={[0, 0, 0.75]}><Chair p={[0, 0, 0]} ry={PI} c="#4a5a6a" /></group></group>)}
  {[-2, 2].map((x) => <mesh key={x} position={[x, 2.95, 0]} userData={NS}><boxGeometry args={[1.4, 0.04, 0.4]} /><meshBasicMaterial color="#fff" /></mesh>)}<pointLight position={[0, 2.7, 1.4]} color="#ffffff" intensity={8} distance={8} decay={1.4} />{children}
</group>;

// ---------- комната Лены: свет не горит, на полке толстые белые книги, у двери трость ----------
export const LEN_OBST: Box[] = [...roomObst(2.8, -2.4, 3.2), [-2.8, -1.7, -1.6, 0.8, 0.8], [1.7, 2.8, -2.4, -1.9, 1.9]];
export const Cane: React.FC<{ k?: number }> = ({ k = 1 }) => <group>{[0, 1, 2, 3].map((i) => { const u = cl(k, i * 0.22, i * 0.22 + 0.34), fold = (1 - u) * (i % 2 ? 1 : -1); return i === 0 || u > 0.02 || k === 0 ? <group key={i} position={[(1 - u) * (i - 1.5) * 0.045, -0.17 - i * 0.31 * u, 0]} rotation={[0, 0, fold * 0.04]}><mesh><cylinderGeometry args={[0.022, 0.022, 0.31, 12]} /><M c={i === 3 ? "#e0302a" : "#fbfbf8"} r={0.3} /></mesh></group> : null; })}<mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.032, 0.032, 0.2, 12]} /><M c="#23262c" /></mesh></group>;
export const LenaRoom: React.FC<{ t: number; rain?: boolean } & Ch> = ({ t, rain = true, children }) => <group>
  <Room w={2.8} z0={-2.4} z1={3.2} c="#8a7fb0" side="#978cba" floor="#fff" map={T.parquet([3, 3])} />
  <Glow p={[-0.1, 1.65, -2.37]} s={[1.9, 1.5]} c="#3d4f7c" />{rain && Array.from({ length: 34 }, (_, i) => { const y = 1 - ((t * (0.8 + T.rnd(i) * 0.8) + T.rnd(i + 5)) % 1); return <Glow key={i} p={[-1.0 + T.rnd(i + 9) * 1.8, 0.95 + y * 1.35, -2.36]} s={[0.014, 0.12]} c="#a8c4f0" op={0.8} />; })}
  {[-1.05, -0.1, 0.85].map((x) => <B key={x} p={[x, 1.65, -2.33]} s={[0.07, 1.55, 0.07]} c="#fff" />)}{[0.88, 2.42].map((y) => <B key={y} p={[-0.1, y, -2.33]} s={[2.0, 0.07, 0.12]} c="#fff" />)}
  <group position={[-2.25, 0, -0.4]}><mesh position={[0, 0.25, 0]} geometry={rbox(1.0, 0.4, 2.3, 0.08)}><M c="#e8c0d0" /></mesh><mesh position={[0, 0.48, -0.75]} geometry={rbox(0.7, 0.16, 0.5, 0.07)}><M c="#fff" /></mesh><mesh position={[0, 0.42, 0.35]} geometry={rbox(1.04, 0.14, 1.5, 0.06)}><M c="#8a4fa8" /></mesh></group>
  <group position={[2.25, 0, -2.15]}>{[0.1, 0.6, 1.1, 1.6].map((y, j) => <group key={y}><B p={[0, y, 0]} s={[1.05, 0.05, 0.4]} c="#a8713f" />{j < 3 && [0, 1, 2, 3, 4].map((i) => <B key={i} p={[-0.38 + i * 0.19, y + 0.21, 0.02]} s={[0.15, 0.36, 0.3]} c={["#fbf8f0", "#efe6d6", "#f6efe2"][(i + j) % 3]} />)}</group>)}{[-0.53, 0.53].map((x) => <B key={x} p={[x, 0.85, 0]} s={[0.05, 1.6, 0.4]} c="#8a5a3a" />)}</group>
  <group position={[2.6, 1.32, 0.4]} rotation={[0, 0, -0.12]}><Cane /></group>
  <group position={[0, 2.55, 0.2]}><mesh position={[0, 0.25, 0]} userData={NS}><cylinderGeometry args={[0.012, 0.012, 0.4, 8]} /><M c="#c9a24a" /></mesh>{Array.from({ length: 6 }, (_, i) => { const a = (i * PI) / 3; return <group key={i} rotation={[0, a, 0]}><mesh position={[0.2, 0, 0]} rotation={[0, 0, PI / 2]} userData={NS}><cylinderGeometry args={[0.012, 0.012, 0.4, 8]} /><M c="#c9a24a" r={0.3} /></mesh><mesh position={[0.4, 0.06, 0]} userData={NS}><sphereGeometry args={[0.075, 14, 10]} /><M c="#f3ecdc" r={0.3} /></mesh></group>; })}<mesh userData={NS}><sphereGeometry args={[0.09, 16, 12]} /><M c="#c9a24a" r={0.3} /></mesh></group>
  <pointLight position={[1.2, 2.0, 2.2]} color="#c8c0ff" intensity={8} distance={7} decay={1.4} />{children}
</group>;
export const Trumpet: React.FC = () => <group rotation={[0, PI / 2, 0]}><mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.6, 12]} /><M c="#e2b23c" r={0.2} /></mesh><mesh position={[-0.36, 0, 0]} rotation={[0, 0, -PI / 2]}><coneGeometry args={[0.14, 0.2, 24, 1, true]} /><M c="#e2b23c" r={0.2} two /></mesh><mesh position={[0, -0.07, 0]}><torusGeometry args={[0.08, 0.016, 8, 24]} /><M c="#e2b23c" r={0.2} /></mesh>{[-0.05, 0, 0.05].map((x) => <mesh key={x} position={[x, 0.06, 0]}><cylinderGeometry args={[0.016, 0.016, 0.1, 10]} /><M c="#fff3c8" /></mesh>)}</group>;

// ---------- ресторан в темноте ----------
export const TBL: [number, number][] = [[0, 0], [-3.1, -2.4], [0, -2.9], [3.1, -2.4], [-3.1, 2.2], [3.1, 2.2]];
export const REST_OBST: Box[] = [...roomObst(4.8, -4.4, 5), ...TBL.map(([x, z]) => [x - 0.36, x + 0.36, z - 0.36, z + 0.36, 0.6] as Box)];
export const Resto: React.FC<{ red: number; t: number; fall?: number; lit?: boolean } & Ch> = ({ red, t, fall = 0, lit, children }) => <group>
  <Room w={4.8} z0={-4.4} z1={5} c="#4a4668" side="#524c70" floor="#5a4a58" low="#38324e" />
  {TBL.map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.44, 0.44, 0.05, 32]} /><M c="#e9e4ee" /></mesh><mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.445, 0.46, 0.2, 32, 1, true]} /><M c="#dcd4e6" two /></mesh><mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.05, 0.16, 0.4, 14]} /><M c="#2a2434" /></mesh>
    {[-1, 1].map((k) => <group key={k}><mesh position={[k * 0.25, 0.535, 0]}><cylinderGeometry args={[0.14, 0.12, 0.02, 24]} /><M c="#fff" r={0.3} /></mesh><mesh position={[k * 0.25, 0.555, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.06, 12, 8]} /><M c="#c9653a" /></mesh></group>)}
    {[-1, 1].map((k) => i === 0 && k < 0 ? <group key={k} position={[-0.95 - fall * 0.55, fall * 0.26, 0]} rotation={[0, 0, fall * 1.55]}><Chair p={[0, 0, 0]} ry={PI / 2} /></group> : <Chair key={k} p={[k * 0.95, 0, 0]} ry={-k * PI / 2} />)}</group>)}
  {[[-4.7, 0], [4.7, 0]].map(([x]) => <group key={x} position={[x, 2.4, -0.5]}><mesh userData={NS}><boxGeometry args={[0.16, 0.2, 0.5]} /><meshBasicMaterial color={red > 0 ? "#ff5a48" : "#241f30"} /></mesh></group>)}
  <Pic p={[2.6, 2.4, -4.36]} w={1.0} h={0.36} glow map={label("ВЫХОД", red > 0 ? "#1f9f5c" : "#161422", red > 0 ? "#fff" : "#1d1a2c", 360, 130, 78)} />
  {red > 0 && <><pointLight position={[-3.8, 2.4, 1.0]} color="#ff5a40" intensity={red * (13 + Math.sin(t * 7) * 6)} distance={9} decay={1.3} /><pointLight position={[3.8, 2.4, 1.0]} color="#ff7a50" intensity={red * (13 - Math.sin(t * 7) * 6)} distance={9} decay={1.3} /></>}
  {lit && <pointLight position={[0, 2.7, 1.2]} color="#ffe0b8" intensity={10} distance={8} decay={1.3} />}{children}
</group>;

// ---------- выход: прямо вдоль −z, налево, три ступеньки вверх, дверь ----------
export const STEP = 0.16;
export const stepY = (x: number) => { const s = (v: number, a: number) => { const k = cl(v, a, a + 0.22); return k * k * (3 - 2 * k); }; return STEP * (s(-x, 1.12) + s(-x, 1.62) + s(-x, 2.12)); };
export const WAY_OBST: Box[] = [[0.95, 1.05, -5.2, 6, 3], [-1.05, -0.95, -3.2, 6, 3], [-4.6, 1, -5.3, -5.1, 3], [-4.6, -1, -3.3, -3.15, 3]];
export const Way: React.FC<{ t: number; door: number } & Ch> = ({ t, door, children }) => <group>
  <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0.4]}><planeGeometry args={[2, 11.4]} /><M c="#6a5a68" /></mesh><mesh rotation={[-PI / 2, 0, 0]} position={[-1.2, 0.001, -4.2]}><planeGeometry args={[2.2, 2]} /><M c="#6a5a68" /></mesh>
  <B p={[1.05, 1.5, 0.4]} s={[0.1, 3, 11.4]} c="#5a5478" /><B p={[-1.05, 1.5, 1.45]} s={[0.1, 3, 9.2]} c="#5a5478" /><B p={[-1.7, 1.7, -5.25]} s={[5.7, 3.4, 0.1]} c="#5a5478" /><B p={[-2.8, 1.7, -3.2]} s={[3.6, 3.4, 0.1]} c="#5a5478" />
  {[0, 1, 2].map((i) => <B key={i} p={[-3.1 - i * 0.25, STEP * (i + 0.5), -4.2]} s={[3.6 - i * 0.5, STEP, 1.9]} c={["#8a7a88", "#978794", "#a494a0"][i]} />)}
  {[-0.62, 0.62].map((d) => <B key={d} p={[-3.95, STEP * 3 + 1.05, -4.2 + d]} s={[0.12, 2.1, 0.1]} c="#e8dcc4" />)}<group position={[-3.95, STEP * 3, -4.77]} rotation={[0, -door * 1.5, 0]}><B p={[0, 1.02, 0.57]} s={[0.06, 2.04, 1.14]} c="#3f6f5a" /></group><Glow p={[-5.6, 1.7, -4.2]} s={[4, 3.4]} c="#26345c" ry={PI / 2} />
  <Pic p={[-3.86, STEP * 3 + 2.35, -4.2]} w={0.9} h={0.32} ry={PI / 2} glow map={label("ВЫХОД", "#1f9f5c", "#fff", 360, 128, 78)} />
  {[4, 0.5, -3].map((z, i) => <group key={z}><mesh position={[0.96, 2.4, z]} userData={NS}><boxGeometry args={[0.1, 0.16, 0.4]} /><meshBasicMaterial color="#ff5a48" /></mesh><pointLight position={[0.5, 2.3, z]} color="#ff6a4c" intensity={7 + Math.sin(t * 7 + i * 2) * 2.5} distance={6} decay={1.3} /></group>)}<pointLight position={[-2.6, 2.6, -4.2]} color="#ff8a60" intensity={6} distance={5} decay={1.3} />
  {children}
</group>;
