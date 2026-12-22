// Места первой минуты: кофейня, служебный коридор, улица, магазин, стена с календарём. OBST — что нельзя проходить насквозь [x0,x1,z0,z1,высота].
import React from "react";
import * as THREE from "three";
import { rbox } from "../rr/cast";
import * as T from "../timur/tex";
import { B, M, Pic, V3, cl, ctex, label } from "./kit";

export type Box = [number, number, number, number, number];
const NS = { noShadow: true };

export const PaperCup: React.FC = () => (
  <group>
    <mesh><cylinderGeometry args={[0.055, 0.042, 0.14, 20]} /><M c="#f4efe6" r={0.5} /></mesh>
    <mesh><cylinderGeometry args={[0.056, 0.05, 0.05, 20, 1, true]} /><M c="#7a4b2e" /></mesh>
    <mesh position={[0, 0.077, 0]}><cylinderGeometry args={[0.059, 0.059, 0.016, 20]} /><M c="#2b3a33" /></mesh>
  </group>
);
const Table: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.42, 0.42, 0.04, 32]} /><M c="#e9e1d3" r={0.5} /></mesh>
    <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.04, 0.04, 0.5, 12]} /><M c="#2a2a2a" /></mesh>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.22, 0.24, 0.04, 24]} /><M c="#2a2a2a" /></mesh>
    {[-1, 1].map((k) => (
      <group key={k} position={[0, 0, k * 0.68]} rotation={[0, k > 0 ? 0 : Math.PI, 0]}>
        <B p={[0, 0.3, 0]} s={[0.4, 0.04, 0.4]} c="#7a4b2e" /><B p={[0, 0.54, 0.19]} s={[0.4, 0.44, 0.04]} c="#7a4b2e" />
        {[[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].map(([a, b], j) => <B key={j} p={[a, 0.15, b]} s={[0.03, 0.3, 0.03]} c="#2a2a2a" />)}
      </group>
    ))}
    <mesh position={[0.1, 0.56, 0.05]}><cylinderGeometry args={[0.045, 0.035, 0.08, 16]} /><M c="#f4efe6" /></mesh>
  </group>
);
export const Plant: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.2, 0.15, 0.36, 20]} /><M c="#c9653a" /></mesh>
    {[[0, 0.65, 0, 0.3], [0.15, 0.5, 0.08, 0.22], [-0.14, 0.52, -0.06, 0.22], [0.02, 0.92, 0.03, 0.2]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}><icosahedronGeometry args={[r, 1]} /><M c={i % 2 ? "#4f8a4a" : "#3f7a40"} /></mesh>
    ))}
  </group>
);
export const Cooler: React.FC<{ p: V3; ry?: number; glug: number }> = ({ p, ry = 0, glug }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.4, 0]} geometry={rbox(0.36, 0.8, 0.36, 0.04)}><M c="#eef0f2" r={0.5} /></mesh>
    <B p={[-0.06, 0.6, 0.19]} s={[0.06, 0.06, 0.05]} c="#4a8fe0" /><B p={[0.06, 0.6, 0.19]} s={[0.06, 0.06, 0.05]} c="#e0503a" />
    <mesh position={[0, 1.08, 0]} userData={NS}><cylinderGeometry args={[0.16, 0.16, 0.46, 24]} /><M c="#8fc6ff" op={0.5} r={0.1} /></mesh>
    <mesh position={[0, 0.83, 0]} userData={NS}><cylinderGeometry args={[0.12, 0.06, 0.06, 20]} /><M c="#8fc6ff" op={0.5} /></mesh>
    {[0, 0.22, 0.42].map((d, i) => { const k = cl(glug, d, d + 0.55); return k > 0 && k < 1 ? <mesh key={i} position={[Math.sin(i * 2) * 0.05, 0.9 + k * 0.36, 0.05]} scale={(1 - i * 0.2) * (0.6 + k * 0.5)} userData={NS}><sphereGeometry args={[0.075, 14, 10]} /><meshBasicMaterial color="#eef8ff" transparent opacity={0.85} /></mesh> : null; })}
  </group>
);
const Machine: React.FC<{ over: number; t: number }> = ({ over, t }) => {
  const foam = cl(over, 0, 0.35), spill = cl(over, 0.25, 1);
  return (
    <group position={[-1.15, 0.65, -2.92]}>
      <mesh position={[0, 0.3, -0.05]} geometry={rbox(0.78, 0.6, 0.36, 0.06)}><M c="#b9bcc2" r={0.3} /></mesh>
      <mesh position={[0, 0.62, -0.05]} geometry={rbox(0.8, 0.05, 0.38, 0.02)}><M c="#2a2a2a" r={0.4} /></mesh>
      <B p={[0, 0.5, 0.14]} s={[0.5, 0.08, 0.02]} c="#33363c" />
      {[-0.27, 0.27].map((x) => <mesh key={x} position={[x, 0.38, 0.14]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.03, 16]} /><M c="#e04a3a" e="#e04a3a" ei={0.6} /></mesh>)}
      <mesh position={[0, 0.39, 0.17]}><cylinderGeometry args={[0.05, 0.05, 0.08, 16]} /><M c="#2a2a2a" /></mesh>
      <mesh position={[0, 0.02, 0.14]} geometry={rbox(0.5, 0.04, 0.26, 0.01)}><M c="#3a3a3a" r={0.4} /></mesh>
      <mesh position={[0, 0.11, 0.17]}><cylinderGeometry args={[0.075, 0.055, 0.14, 20]} /><M c="#e0704a" r={0.4} /></mesh>
      {over > 0 && over < 1 && <mesh position={[0, 0.27, 0.17]}><cylinderGeometry args={[0.012, 0.012, 0.2, 8]} /><M c="#c99a6a" r={0.4} /></mesh>}
      {foam > 0 && <mesh position={[0, 0.17 + foam * 0.03, 0.17]} scale={[1 + spill * 0.12, 0.4 + foam * 0.35, 1 + spill * 0.12]}><sphereGeometry args={[0.078, 18, 12]} /><M c="#f7efe2" r={0.6} /></mesh>}
      {spill > 0 && [-1, 0.1, 1].map((k, i) => { const h = 0.13 * cl(spill, i * 0.12, 0.6 + i * 0.12); return <mesh key={i} position={[k * 0.062, 0.175 - h / 2, 0.17 + (i === 1 ? 0.072 : 0.03)]}><cylinderGeometry args={[0.017, 0.02 + Math.sin(t * 5 + i) * 0.002, h, 8]} /><M c="#f7efe2" r={0.6} /></mesh>; })}
      {spill > 0.4 && <mesh position={[0, 0.045, 0.16]} scale={[cl(spill, 0.4, 1), 1, cl(spill, 0.4, 1) * 0.5]}><cylinderGeometry args={[0.23, 0.23, 0.01, 24]} /><M c="#f3e8d6" r={0.4} /></mesh>}
    </group>
  );
};
const menuTex = () => ctex("menu", 512, 320, (x) => {
  x.fillStyle = "#23261f"; x.fillRect(0, 0, 512, 320); x.strokeStyle = "#8a6a44"; x.lineWidth = 14; x.strokeRect(7, 7, 498, 306);
  x.fillStyle = "#f3ead8"; x.font = "bold 46px 'DejaVu Serif', serif"; x.textAlign = "center"; x.fillText("МЕНЮ", 256, 64); x.font = "28px 'DejaVu Sans', sans-serif";
  [["Эспрессо", "120"], ["Капучино", "190"], ["Латте", "210"], ["Раф", "240"], ["Какао", "180"]].forEach(([n, p], i) => { x.textAlign = "left"; x.fillStyle = "#f3ead8"; x.fillText(n, 40, 112 + i * 42); x.textAlign = "right"; x.fillStyle = "#f2c46b"; x.fillText(p, 472, 112 + i * 42); });
});

// ---------- кофейня ----------
export const CAFE_OBST: Box[] = [
  [-2.2, 1.5, -1.25, -0.75, 0.66], [-2.2, 1.5, -3.2, -2.7, 0.66], [3.4, 3.8, -0.8, -0.4, 1.3], [-3.35, -2.45, 0.8, 3.0, 0.8], [3.3, 3.8, -2.4, -1.9, 0.9],
  [-4.1, 2.0, -3.5, -3.3, 3.2], [3.2, 4.1, -3.5, -3.3, 3.2], [3.95, 4.1, -3.4, 0.95, 3.2], [3.95, 4.1, 2.25, 4, 3.2], [-4.1, -3.95, -3.4, 4, 3.2],
];
export type CafeS = { t: number; over: number; glug: number; front: number; staff: number; children?: React.ReactNode };
export const Cafe: React.FC<CafeS> = ({ t, over, glug, front, staff, children }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.2]}><planeGeometry args={[8.1, 7.7]} /><M c="#ffffff" map={T.parquet([3, 3])} r={0.7} /></mesh>
    <B p={[-1.05, 1.6, -3.4]} s={[6.1, 3.2, 0.12]} c="#d9c7a8" /><B p={[3.6, 1.6, -3.4]} s={[0.9, 3.2, 0.12]} c="#d9c7a8" /><B p={[2.6, 2.6, -3.4]} s={[1.2, 1.2, 0.12]} c="#d9c7a8" />
    {/* за дверью «Персонал» — коридор */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.6, 0, -4.9]}><planeGeometry args={[2, 3]} /><M c="#8a7a68" /></mesh>
    <B p={[2.6, 1.3, -6.4]} s={[2, 2.6, 0.1]} c="#6a5a4c" /><B p={[1.6, 1.3, -4.9]} s={[0.1, 2.6, 3]} c="#75655a" /><B p={[3.6, 1.3, -4.9]} s={[0.1, 2.6, 3]} c="#75655a" />
    {[[2.0, 1.0], [3.2, 1.0]].map(([x, y]) => <B key={x} p={[x, y, -3.33]} s={[0.07, 2.0, 0.06]} c="#5a3a28" />)}<B p={[2.6, 2.02, -3.33]} s={[1.27, 0.07, 0.06]} c="#5a3a28" />
    <group position={[2.03, 0, -3.4]} rotation={[0, staff * 1.75, 0]}>
      <B p={[0.57, 1.0, 0]} s={[1.13, 1.98, 0.05]} c="#8a5a3a" /><Pic p={[0.57, 1.5, 0.03]} w={0.62} h={0.2} map={label("ПЕРСОНАЛ", "#e9e1d3", "#3a2a20", 384, 124, 54)} />
      <mesh position={[1.03, 0.9, 0.05]}><sphereGeometry args={[0.035, 10, 8]} /><M c="#c9a24a" r={0.3} /></mesh>
    </group>
    <B p={[-1.05, 0.45, -3.32]} s={[6.0, 0.9, 0.04]} c="#7a4b2e" />
    <B p={[-1.9, 1.75, -3.22]} s={[2.2, 0.05, 0.25]} c="#7a4b2e" />
    {[-2.7, -2.35, -2.0, -1.65, -1.3].map((x, i) => <mesh key={i} position={[x, 1.9, -3.2]}><cylinderGeometry args={[0.08, 0.08, 0.24, 16]} /><M c={["#c98a4a", "#e8d6b0", "#6a3e22", "#b8793e", "#e0c08a"][i]} r={0.4} /></mesh>)}
    <Pic p={[0.45, 2.05, -3.32]} w={1.7} h={1.06} map={menuTex()} /><Pic p={[-1.9, 2.5, -3.32]} w={1.7} h={0.42} map={label("ЗЁРНЫШКО", "#2b3a33", "#f2c46b")} />
    {/* окно слева */}
    <B p={[-4.0, 1.6, 0.3]} s={[0.1, 3.2, 7.5]} c="#cdb898" />
    <mesh position={[-3.94, 1.45, 0.3]} rotation={[0, Math.PI / 2, 0]} userData={NS}><planeGeometry args={[4.2, 2.0]} /><meshBasicMaterial color="#fff3dc" /></mesh>
    {[-1.75, -0.35, 1.0, 2.35].map((z) => <B key={z} p={[-3.92, 1.45, z]} s={[0.06, 2.1, 0.07]} c="#3a2a20" />)}<B p={[-3.92, 0.43, 0.3]} s={[0.1, 0.06, 4.3]} c="#3a2a20" /><B p={[-3.92, 2.47, 0.3]} s={[0.1, 0.06, 4.3]} c="#3a2a20" />
    {/* правая стена, входная дверь открывается наружу */}
    <B p={[4.02, 1.6, -1.25]} s={[0.12, 3.2, 4.4]} c="#cdb898" /><B p={[4.02, 1.6, 3.15]} s={[0.12, 3.2, 1.8]} c="#cdb898" /><B p={[4.02, 2.65, 1.6]} s={[0.12, 1.1, 1.3]} c="#cdb898" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6, -0.005, 1.6]} userData={NS}><planeGeometry args={[4, 5]} /><meshBasicMaterial color="#d8d2c6" /></mesh>
    <mesh position={[7.6, 1.6, 1.6]} rotation={[0, -Math.PI / 2, 0]} userData={NS}><planeGeometry args={[7, 5]} /><meshBasicMaterial color="#e9f2f6" /></mesh>
    <group position={[4.08, 0, 0.97]} rotation={[0, front * 1.55, 0]}>
      {[0.04, 1.2].map((z) => <B key={z} p={[0, 1.03, z]} s={[0.05, 2.04, 0.07]} c="#2b3a33" />)}<B p={[0, 2.04, 0.62]} s={[0.05, 0.07, 1.2]} c="#2b3a33" /><B p={[0, 0.06, 0.62]} s={[0.05, 0.1, 1.2]} c="#2b3a33" />
      <mesh position={[0, 1.03, 0.62]} userData={NS}><boxGeometry args={[0.015, 1.95, 1.1]} /><M c="#cfe6ff" op={0.22} r={0.1} /></mesh><B p={[-0.05, 1.0, 1.08]} s={[0.04, 0.3, 0.03]} c="#c9a24a" />
    </group>
    {/* передняя стена за спинами очереди */}
    <B p={[0, 1.6, 4.05]} s={[8.1, 3.2, 0.1]} c="#c98f62" /><Pic p={[1.6, 1.75, 3.98]} w={1.1} h={0.8} ry={Math.PI} map={label("ДОБРОЕ УТРО", "#f2e6d0", "#7a4b2e", 512, 360, 50)} /><Pic p={[0.1, 1.75, 3.98]} w={0.8} h={0.8} ry={Math.PI} map={label("☕", "#2b3a33", "#f2c46b", 256, 256, 150)} />
    <B p={[2.4, 0.45, 3.96]} s={[4, 0.9, 0.05]} c="#7a4b2e" />
    {/* стойки */}
    <B p={[-0.35, 0.3, -1.0]} s={[3.7, 0.6, 0.46]} c="#5a3a28" /><B p={[-0.35, 0.62, -1.0]} s={[3.8, 0.05, 0.56]} c="#e8e0d4" r={0.4} />
    {[-1.9, -1.1, -0.3, 0.5, 1.2].map((x) => <B key={x} p={[x, 0.3, -0.76]} s={[0.04, 0.56, 0.02]} c="#7a4b2e" />)}
    <group position={[1.0, 0.65, -1.0]}>
      <mesh position={[0, 0.13, 0]} userData={NS}><boxGeometry args={[0.8, 0.26, 0.42]} /><M c="#e8f4ff" op={0.2} r={0.05} /></mesh>
      {[-0.26, 0, 0.26].map((x, i) => <mesh key={i} position={[x, 0.05, 0]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.09, 14, 10]} /><M c={["#d89a4a", "#b8793e", "#e8b86a"][i]} /></mesh>)}
    </group>
    <B p={[-0.35, 0.3, -2.95]} s={[3.7, 0.6, 0.5]} c="#5a3a28" /><B p={[-0.35, 0.62, -2.95]} s={[3.8, 0.05, 0.54]} c="#e8e0d4" r={0.4} />
    <Machine over={over} t={t} />
    <group position={[-0.35, 0.65, -2.95]}><mesh position={[0, 0.18, 0]} geometry={rbox(0.22, 0.36, 0.26, 0.04)}><M c="#2a2a2a" r={0.4} /></mesh><mesh position={[0, 0.46, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.13, 0.2, 20]} /><M c="#c98a4a" op={0.8} /></mesh></group>
    {[0.3, 0.47, 0.64, 0.81].map((x) => <mesh key={x} position={[x, 0.72, -2.95]}><cylinderGeometry args={[0.055, 0.045, 0.14, 16]} /><M c="#f4efe6" /></mesh>)}
    {[-1.3, 0, 1.3].map((x) => <group key={x} position={[x, 0, -0.95]}><mesh position={[0, 2.85, 0]} userData={NS}><cylinderGeometry args={[0.006, 0.006, 0.6, 6]} /><M c="#222" /></mesh><mesh position={[0, 2.5, 0]} userData={NS}><coneGeometry args={[0.2, 0.22, 24, 1, true]} /><M c="#2b3a33" two /></mesh><mesh position={[0, 2.42, 0]} userData={NS}><sphereGeometry args={[0.06, 12, 8]} /><meshBasicMaterial color="#fff2cf" /></mesh></group>)}
    <pointLight position={[0, 2.2, -0.8]} color="#ffbe7a" intensity={6} distance={6} decay={1.6} />
    <Table p={[-2.9, 0, 1.9]} /><Plant p={[-3.5, 0, -2.8]} s={1.1} /><Plant p={[3.55, 0, -2.15]} s={0.9} />
    <Cooler p={[3.6, 0, -0.6]} ry={-Math.PI / 2} glug={glug} />
    {children}
  </group>
);

// ---------- служебный коридор с туалетом ----------
export const HALL_OBST: Box[] = [[-1.1, -0.95, -6, 4, 2.6], [0.95, 1.1, -6, 4, 2.6], [-1, 1, -6.1, -5.95, 2.6], [0.55, 0.95, -5.1, -4.7, 1.3]];
export const Hall: React.FC<{ glug: number; children?: React.ReactNode }> = ({ glug, children }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}><planeGeometry args={[2, 10]} /><M c="#ffffff" map={T.tile([4, 20])} r={0.5} /></mesh>
    {[-1, 1].map((k) => <group key={k}><B p={[k * 1.02, 1.3, -1]} s={[0.1, 2.6, 10]} c="#c7d0c2" /><B p={[k * 0.965, 0.45, -1]} s={[0.02, 0.9, 10]} c="#5f8a7c" /></group>)}
    <B p={[0, 1.3, -6.02]} s={[2, 2.6, 0.1]} c="#c7d0c2" />
    <B p={[-0.15, 1.0, -5.94]} s={[1.15, 2.0, 0.05]} c="#f0e6d2" /><B p={[-0.15, 0.96, -5.91]} s={[1.0, 1.88, 0.05]} c="#3f8fb8" />
    <Pic p={[-0.15, 1.5, -5.88]} w={0.62} h={0.24} map={label("ТУАЛЕТ", "#ffffff", "#24506a", 384, 148, 74)} />
    <Pic p={[-0.15, 2.22, -5.94]} w={1.06} h={0.24} glow map={label("ТУАЛЕТ ЗАНЯТ", "#d83a2e", "#ffffff", 512, 116, 56)} />
    <mesh position={[0.25, 0.9, -5.86]}><sphereGeometry args={[0.04, 12, 8]} /><M c="#c9a24a" r={0.3} /></mesh>
    {[1.5, -1.5, -4.5].map((z) => <mesh key={z} position={[0, 2.55, z]} userData={NS}><boxGeometry args={[0.3, 0.04, 1]} /><meshBasicMaterial color="#fffbe8" /></mesh>)}
    <pointLight position={[0, 2.2, -4.2]} color="#fff0d0" intensity={5} distance={7} decay={1.5} /><pointLight position={[0, 2.2, 1]} color="#fff0d0" intensity={4} distance={7} decay={1.5} />
    <Cooler p={[0.72, 0, -4.9]} ry={-0.9} glug={glug} />
    {children}
  </group>
);

// ---------- улица ----------
const bldTex = (seed: number, base: string, night: boolean) => ctex(`bld${seed}${night}`, 512, 512, (x) => {
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const X = 26 + i * 124, Y = 22 + j * 124, lit = T.rnd(seed * 31 + i * 7 + j * 3) > 0.55;
    x.fillStyle = "rgba(255,255,255,0.55)"; x.fillRect(X - 6, Y - 6, 86, 94);
    x.fillStyle = night ? (lit ? "#ffd98a" : "#26324a") : "#8fb7cf"; x.fillRect(X, Y, 74, 82);
    if (!night) { x.fillStyle = "rgba(255,255,255,0.35)"; x.beginPath(); x.moveTo(X, Y + 50); x.lineTo(X + 44, Y); x.lineTo(X + 66, Y); x.lineTo(X, Y + 76); x.fill(); }
    x.fillStyle = "rgba(255,255,255,0.8)"; x.fillRect(X + 35, Y, 4, 82); x.fillRect(X, Y + 30, 74, 4);
    x.fillStyle = "rgba(60,40,30,0.35)"; x.fillRect(X - 8, Y + 88, 90, 7);
  }
});
const skyTex = (night: boolean) => ctex("sky" + night, 16, 256, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 256); (night ? ["#070b1c", "#131c3c", "#2b2f58"] : ["#3f93dc", "#8ccbf2", "#cfe8f4"]).forEach((c, i) => g.addColorStop([0, 0.32, 0.52][i], c)); x.fillStyle = g; x.fillRect(0, 0, 16, 256);
});
const Car: React.FC<{ x: number; z: number; c: string }> = ({ x, z, c }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.48, 0]} geometry={rbox(3.1, 0.5, 1.4, 0.18)}><M c={c} r={0.35} /></mesh><mesh position={[-0.1, 0.9, 0]} geometry={rbox(1.7, 0.5, 1.2, 0.18)}><M c={c} r={0.35} /></mesh>
    <mesh position={[-0.1, 0.92, 0]} geometry={rbox(1.5, 0.34, 1.23, 0.1)}><M c="#27384a" r={0.15} /></mesh>
    {[-1, 1].map((i) => [-0.68, 0.68].map((w) => <mesh key={`${i}${w}`} position={[i * 0.95, 0.28, w]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.28, 0.28, 0.16, 20]} /><M c="#1a1a1c" /></mesh>))}
    {[-0.45, 0.45].map((w) => <mesh key={w} position={[1.54, 0.52, w]}><boxGeometry args={[0.05, 0.12, 0.22]} /><M c="#fff4cf" e="#fff0c0" ei={0.4} /></mesh>)}
  </group>
);
const Tree: React.FC<{ x: number; z: number; s?: number; t: number }> = ({ x, z, s = 1, t }) => (
  <group position={[x, 0, z]} scale={s}>
    <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.07, 0.11, 1.6, 10]} /><M c="#6a4630" /></mesh>
    <group rotation={[0, 0, Math.sin(t * 0.9 + x) * 0.015]}>{[[0, 2.2, 0, 0.75], [0.42, 1.85, 0.15, 0.5], [-0.42, 1.9, -0.1, 0.52], [0.05, 2.85, 0, 0.5]].map(([a, b, c, r], i) => <mesh key={i} position={[a, b, c]}><icosahedronGeometry args={[r, 1]} /><M c={["#5c9a4c", "#4d8a44", "#6aa856", "#74b25e"][i]} /></mesh>)}</group>
  </group>
);
const Lamp: React.FC<{ x: number; night: boolean }> = ({ x, night }) => (
  <group position={[x, 0, -1.35]}>
    <mesh position={[0, 1.35, 0]}><cylinderGeometry args={[0.035, 0.05, 2.7, 12]} /><M c="#2b2f36" /></mesh><mesh position={[0, 2.72, 0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.45, 10]} /><M c="#2b2f36" /></mesh>
    <mesh position={[0, 2.68, 0.45]} userData={NS}><coneGeometry args={[0.2, 0.18, 20, 1, true]} /><M c="#2b2f36" two /></mesh><mesh position={[0, 2.62, 0.45]} userData={NS}><sphereGeometry args={[0.09, 14, 10]} /><meshBasicMaterial color={night ? "#ffe9b0" : "#e8e4da"} /></mesh>
  </group>
);
const PAL = ["#e2a57e", "#d9c08c", "#a9c0a4", "#c98a7a", "#b9b4cf", "#e0b56e"];
const Row: React.FC<{ z: number; ry: number; night: boolean; seed: number; skip?: boolean; omit?: number }> = ({ z, ry, night, seed, skip, omit }) => (
  <group>{Array.from({ length: 12 }, (_, i) => {
    const x = (i - 5.5) * 6 + (skip ? 3 : 0), h = 6 + Math.floor(T.rnd(seed + i) * 3) * 1.6, c = PAL[(i + seed) % PAL.length], y0 = 2.7;
    if (omit !== undefined && Math.abs(x - omit) < 1) return null;
    return <group key={i}>
      <mesh position={[x, y0 + h / 2, z - Math.cos(ry) * 2]}><boxGeometry args={[5.98, h, 4]} /><M c={c} /></mesh>
      <mesh position={[x, y0 + h / 2, z + Math.cos(ry) * 0.012]} rotation={[0, ry, 0]} userData={NS}><planeGeometry args={[5.9, h]} />{night ? <meshBasicMaterial map={bldTex((i + seed) % 5, "#3a3f58", true)} /> : <meshStandardMaterial map={bldTex(((i + seed) % 6), c, false)} roughness={0.9} />}</mesh>
      {!(skip && Math.abs(x) < 1) && <group>
        <B p={[x, 1.35, z - Math.cos(ry) * 0.5]} s={[5.98, 2.7, 1]} c={["#8a5a46", "#5e6f7c", "#7a7a5c", "#74566a"][(i + seed) % 4]} />
        {[-1.5, 1.5].map((k) => <mesh key={k} position={[x + k, 1.25, z + Math.cos(ry) * 0.02]} rotation={[0, ry, 0]} userData={NS}><planeGeometry args={[2.2, 1.5]} />{night ? <meshBasicMaterial color={T.rnd(i + k + seed) > 0.4 ? "#c99350" : "#1f2a3e"} /> : <M c="#7fa8bd" r={0.2} />}</mesh>)}
        <B p={[x, 2.35, z + Math.cos(ry) * 0.25]} s={[5.4, 0.1, 0.6]} c={["#d8574a", "#3f8f7c", "#e0a83e", "#5a78c0"][(i + seed) % 4]} rot={[Math.cos(ry) * 0.25, 0, 0]} />
      </group>}
    </group>;
  })}</group>
);
// тротуар z −1.6…1.6, дома z = −1.9, дорога дальше; дверь кофейни в x = 0
export const STREET_OBST: Box[] = [[-36, -0.65, -2.1, -1.9, 3], [0.65, 36, -2.1, -1.9, 3], [-3.1, -2.9, -1.45, -1.25, 2.7], [6.9, 7.1, -1.45, -1.25, 2.7], [-8.6, -5.4, 2.2, 3.8, 1.2], [6.4, 9.6, 2.2, 3.8, 1.2], [-2.3, -1.0, -1.85, -1.35, 0.6]];
export const Street: React.FC<{ t: number; night?: boolean; door?: number; omit?: number; children?: React.ReactNode }> = ({ t, night = false, door = 0, omit, children }) => (
  <group>
    <mesh userData={NS} position={[0, 0, 0]}><sphereGeometry args={[70, 24, 16]} /><meshBasicMaterial map={skyTex(night)} side={THREE.BackSide} fog={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.2]}><planeGeometry args={[76, 3.6]} /><M c={night ? "#8a8894" : "#d2cabd"} /></mesh>
    {Array.from({ length: 44 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[(i - 22) * 1.2 + 0.6, 0.004, -0.2]} userData={NS}><planeGeometry args={[0.025, 3.5]} /><meshBasicMaterial color={night ? "#5a5866" : "#aaa294"} /></mesh>)}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -0.1]} userData={NS}><planeGeometry args={[76, 0.025]} /><meshBasicMaterial color={night ? "#5a5866" : "#aaa294"} /></mesh>
    <B p={[0, -0.03, 1.68]} s={[76, 0.1, 0.16]} c="#b3aca0" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 4.6]}><planeGeometry args={[76, 5.8]} /><M c={night ? "#2c2e38" : "#5b5d63"} /></mesh>
    {Array.from({ length: 24 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[(i - 12) * 3, -0.052, 4.7]} userData={NS}><planeGeometry args={[1.5, 0.12]} /><meshBasicMaterial color={night ? "#8a8a8a" : "#f0ece0"} /></mesh>)}
    <B p={[0, -0.02, 8.6]} s={[76, 0.1, 2.4]} c={night ? "#7a7884" : "#c8c0b2"} />
    <Row z={-1.9} ry={0} night={night} seed={0} skip omit={omit} /><Row z={9.8} ry={Math.PI} night={night} seed={3} />
    {/* фасад кофейни с проёмом двери */}
    <B p={[-1.82, 1.35, -2.0]} s={[2.36, 2.7, 0.18]} c="#2f5d50" /><B p={[1.82, 1.35, -2.0]} s={[2.36, 2.7, 0.18]} c="#2f5d50" /><B p={[0, 2.38, -2.0]} s={[1.3, 0.64, 0.18]} c="#2f5d50" />
    {[-1.85, 1.85].map((x) => <mesh key={x} position={[x, 1.3, -1.9]} userData={NS}><planeGeometry args={[1.8, 1.4]} /><meshBasicMaterial color={night ? "#e0a860" : "#f0cf98"} /></mesh>)}
    {[-1.85, 1.85].map((x) => <B key={x} p={[x, 1.3, -1.89]} s={[0.05, 1.4, 0.03]} c="#20362f" />)}
    <Pic p={[0, 2.42, -1.88]} w={2.6} h={0.44} map={label("КОФЕЙНЯ «ЗЁРНЫШКО»", "#20362f", "#f2c46b", 768, 130, 48)} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -3.4]}><planeGeometry args={[4, 2.8]} /><M c="#9a6a42" /></mesh><mesh position={[0, 1.3, -4.7]} userData={NS}><planeGeometry args={[4, 2.7]} /><meshBasicMaterial color="#c89a62" /></mesh>
    <group position={[-0.63, 0, -1.93]} rotation={[0, -door * 1.7, 0]}>
      {[0.04, 1.22].map((x) => <B key={x} p={[x, 1.02, 0]} s={[0.07, 2.02, 0.05]} c="#e8dcc4" />)}<B p={[0.63, 2.02, 0]} s={[1.24, 0.07, 0.05]} c="#e8dcc4" /><B p={[0.63, 0.08, 0]} s={[1.24, 0.14, 0.05]} c="#e8dcc4" /><mesh position={[0.63, 1.03, 0]} userData={NS}><boxGeometry args={[1.12, 1.9, 0.015]} /><M c="#cfe6ff" op={0.25} r={0.1} /></mesh>
    </group>
    {/* скамейка, деревья, фонари, машины */}
    <group position={[-1.65, 0, -1.6]}><B p={[0, 0.32, 0]} s={[1.3, 0.05, 0.4]} c="#a86a3a" /><B p={[0, 0.58, -0.18]} s={[1.3, 0.28, 0.04]} c="#a86a3a" />{[-0.55, 0.55].map((x) => <B key={x} p={[x, 0.16, 0]} s={[0.05, 0.32, 0.36]} c="#2b2f36" />)}</group>
    {[-15, -9, 11, 17, 23].map((x) => <Tree key={x} x={x} z={-1.2} s={0.85} t={t} />)}{[-13, -7, -1, 5, 11, 17].map((x) => <Tree key={"f" + x} x={x} z={8.2} t={t} />)}
    {[-13, -3, 7, 19].map((x) => <Lamp key={x} x={x} night={night} />)}
    <Car x={-7} z={3} c="#d8574a" /><Car x={8} z={3} c="#3f7fb8" /><Car x={-20 + ((t * 5) % 60)} z={6.2} c="#e0b03e" />
    {children}
  </group>
);

// ---------- магазин ----------
export const SHOP_OBST: Box[] = [[-0.9, 1.7, -1.2, -0.6, 0.66], [-3.1, -2.95, -3.2, 3.2, 3], [2.95, 3.1, -3.2, 3.2, 3], [-3, -2.5, -3.3, -3.1, 3], [-1.3, 3, -3.3, -3.1, 3], [2.4, 2.95, -3, 2.6, 1.9], [-2.95, -2.4, 0.2, 2.9, 1.9]];
const Shelf: React.FC<{ p: V3; ry: number; n: number; seed: number }> = ({ p, ry, n, seed }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.95, -0.22]} s={[n, 1.9, 0.05]} c="#e6e9ec" />
    {[0.12, 0.66, 1.2, 1.74].map((y, j) => <group key={y}><B p={[0, y, 0]} s={[n, 0.04, 0.46]} c="#f4f6f7" />{j < 3 && Array.from({ length: Math.floor(n / 0.26) }, (_, i) => { const r = T.rnd(seed + i * 5 + j * 17), h = 0.2 + r * 0.2; return <B key={i} p={[-n / 2 + 0.15 + i * 0.26, y + 0.02 + h / 2, 0.05]} s={[0.17, h, 0.2]} c={["#e0503a", "#f2b63a", "#3f9f78", "#4a8fe0", "#f4efe6", "#b85fa8"][Math.floor(r * 5.99)]} />; })}</group>)}
  </group>
);
export const Clock: React.FC<{ p: V3; ry: number; h: number }> = ({ p, ry, h }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.36, 0.36, 0.05, 40]} /><M c="#2b2f36" /></mesh><mesh position={[0, 0, 0.03]} userData={NS}><circleGeometry args={[0.32, 40]} /><meshBasicMaterial color="#fbf8f0" /></mesh>
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[Math.sin(i * 0.5236) * 0.27, Math.cos(i * 0.5236) * 0.27, 0.032]} rotation={[0, 0, -i * 0.5236]} userData={NS}><planeGeometry args={[0.018, i % 3 ? 0.035 : 0.06]} /><meshBasicMaterial color="#2b2f36" /></mesh>)}
    <group rotation={[0, 0, -h * 0.5236]}><mesh position={[0, 0.08, 0.036]} userData={NS}><planeGeometry args={[0.032, 0.18]} /><meshBasicMaterial color="#1b1a22" /></mesh></group>
    <group rotation={[0, 0, -h * Math.PI * 2]}><mesh position={[0, 0.11, 0.04]} userData={NS}><planeGeometry args={[0.02, 0.26]} /><meshBasicMaterial color="#d83a2e" /></mesh></group>
  </group>
);
export const Shop: React.FC<{ back: number; flip: number; hour: number; dusk: number; children?: React.ReactNode }> = ({ back, flip, hour, dusk, children }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[6.1, 6.6]} /><M c="#e9eef0" map={T.tile([10, 10])} r={0.4} /></mesh>
    <B p={[-2.8, 1.5, -3.25]} s={[0.6, 3, 0.1]} c="#dfe7e4" /><B p={[0.85, 1.5, -3.25]} s={[4.3, 3, 0.1]} c="#dfe7e4" /><B p={[-1.9, 2.55, -3.25]} s={[1.2, 0.9, 0.1]} c="#dfe7e4" />
    <B p={[-3.05, 1.5, 0]} s={[0.1, 3, 6.5]} c="#dfe7e4" /><B p={[3.05, 1.5, 0]} s={[0.1, 3, 6.5]} c="#dfe7e4" /><B p={[0, 1.5, 3.25]} s={[6.1, 3, 0.1]} c="#dfe7e4" />
    <Pic p={[0.6, 2.35, -3.19]} w={2.6} h={0.5} map={label("ПРОДУКТЫ", "#d8574a", "#ffffff", 640, 124, 80)} />
    <Shelf p={[1.3, 0, -2.9]} ry={0} n={2.6} seed={4} /><Shelf p={[2.7, 0, 0]} ry={-Math.PI / 2} n={5} seed={9} /><Shelf p={[-2.7, 0, 1.55]} ry={Math.PI / 2} n={2.6} seed={21} />
    {/* окно улицы и часы за спиной героя */}
    <mesh position={[-1.6, 1.5, 3.18]} rotation={[0, Math.PI, 0]} userData={NS}><planeGeometry args={[2.2, 1.7]} /><meshBasicMaterial color={new THREE.Color("#dff0fb").lerp(new THREE.Color("#e8925a"), dusk)} /></mesh>{[-2.7, -1.6, -0.5].map((x) => <B key={x} p={[x, 1.5, 3.16]} s={[0.06, 1.8, 0.05]} c="#5e6f7c" />)}
    <Clock p={[-0.08, 1.75, 3.17]} ry={Math.PI} h={hour} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.9, 0, -4.4]}><planeGeometry args={[2.4, 2.4]} /><M c="#6c6a66" /></mesh><B p={[-1.9, 1.3, -5.5]} s={[2.4, 2.6, 0.1]} c="#5a5854" />
    <B p={[-3.05, 1.3, -4.4]} s={[0.1, 2.6, 2.3]} c="#5a5854" /><B p={[-0.75, 1.3, -4.4]} s={[0.1, 2.6, 2.3]} c="#5a5854" />
    <group position={[-2.48, 0, -3.25]} rotation={[0, back * 1.75, 0]}><B p={[0.58, 1.03, 0]} s={[1.15, 2.05, 0.05]} c="#7f98a4" /><Pic p={[0.58, 1.5, 0.03]} w={0.5} h={0.18} map={label("СКЛАД", "#ffffff", "#2b2f36", 384, 138, 74)} /></group>
    {/* касса */}
    <B p={[0.4, 0.3, -0.9]} s={[2.5, 0.6, 0.5]} c="#4a6a7a" /><B p={[0.4, 0.62, -0.9]} s={[2.6, 0.05, 0.6]} c="#e8ecee" r={0.4} /><B p={[1.05, 0.652, -0.9]} s={[1.1, 0.012, 0.4]} c="#2b2f36" />
    <group position={[-0.45, 0.65, -0.95]}><mesh position={[0, 0.1, 0]} geometry={rbox(0.34, 0.2, 0.3, 0.03)}><M c="#2b2f36" /></mesh><mesh position={[0, 0.3, 0.02]} rotation={[0.2, Math.PI, 0]} geometry={rbox(0.3, 0.2, 0.03, 0.02)}><M c="#3a4048" /></mesh></group>
    <group position={[-0.02, 0.65, -0.75]} rotation={[0, flip * Math.PI, 0]}><B p={[0, 0.03, 0]} s={[0.12, 0.06, 0.08]} c="#2b2f36" /><B p={[0, 0.19, 0]} s={[0.46, 0.24, 0.025]} c="#ffffff" /><Pic p={[0, 0.19, 0.015]} w={0.44} h={0.22} map={label("КАССА 1", "#3f9f78", "#ffffff", 256, 128, 50)} /><Pic p={[0, 0.19, -0.015]} w={0.44} h={0.22} ry={Math.PI} map={label("ПЕРЕРЫВ", "#d83a2e", "#ffffff", 256, 128, 46)} /></group>
    {/* покупка героя */}
    <group position={[0.62, 0.66, -0.88]}><mesh position={[0, 0.13, 0]} geometry={rbox(0.16, 0.26, 0.16, 0.01)}><M c="#fdfdfd" /></mesh><mesh position={[0, 0.29, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.112, 0.09, 4]} /><M c="#4a8fe0" /></mesh><B p={[0, 0.12, 0]} s={[0.165, 0.09, 0.165]} c="#4a8fe0" /></group>
    {[-1, 1].map((x) => <mesh key={x} position={[x, 2.95, -0.4]} userData={NS}><boxGeometry args={[0.2, 0.04, 3]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
    {children}
  </group>
);

// ---------- стена с календарём ----------
export const calPos = (d: number): V3 => [-0.36 + (d % 7) * 0.12, 1.42 - Math.floor(d / 7) * 0.115, -0.96];
const calTex = () => ctex("cal", 640, 760, (x) => {
  x.fillStyle = "#fffdf6"; x.fillRect(0, 0, 640, 760); x.fillStyle = "#d8574a"; x.fillRect(0, 0, 640, 130); x.fillStyle = "#fff"; x.font = "bold 74px 'DejaVu Sans'"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("ИЮНЬ", 320, 68);
  for (let d = 0; d < 28; d++) { const X = 320 + (-0.36 + (d % 7) * 0.12) * 700, Y = 253 + Math.floor(d / 7) * 0.115 * 1100; x.strokeStyle = "#cfc8b8"; x.lineWidth = 3; x.strokeRect(X - 41, Y - 58, 82, 116); x.fillStyle = d % 7 > 4 ? "#d8574a" : "#2b2f36"; x.font = "bold 40px 'DejaVu Sans'"; x.fillText(String(d + 1), X, Y); }
});
export const Wall: React.FC<{ days: number; children?: React.ReactNode }> = ({ days, children }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}><planeGeometry args={[7, 4.2]} /><M c="#fff" map={T.parquet([3, 2])} /></mesh><B p={[0, 1.5, -1.05]} s={[7, 3, 0.1]} c="#7f9fae" /><B p={[0, 0.06, -0.98]} s={[7, 0.12, 0.04]} c="#f0e6d2" />
    <Pic p={[0, 1.305, -0.985]} w={0.92} h={0.7} map={calTex()} />
    {Array.from({ length: Math.ceil(days) }, (_, d) => { const [X, Y] = calPos(d), k = Math.min(1, days - d); return [0.75, -0.75].map((r, i) => { const q = cl(k, i * 0.5, i * 0.5 + 0.5); return q > 0 ? <mesh key={`${d}${i}`} position={[X, Y, -0.975]} rotation={[0, 0, r]} scale={[q, 1, 1]} userData={NS}><planeGeometry args={[0.13, 0.016]} /><meshBasicMaterial color="#d81f1f" /></mesh> : null; }); })}
    <Plant p={[1.5, 0, -0.55]} s={1.1} /><B p={[-1.9, 0.45, -0.7]} s={[0.9, 0.9, 0.5]} c="#a8713f" /><mesh position={[-1.9, 1.08, -0.7]}><coneGeometry args={[0.2, 0.26, 24, 1, true]} /><M c="#f2c46b" e="#f2a03a" ei={0.7} two /></mesh>
    {children}
  </group>
);
