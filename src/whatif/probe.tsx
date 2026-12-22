// «Что если…» — проба 20+ с (горизонталь 1920×1080). Кофейня, наши 3D-персонажи (src/rr/cast.tsx).
// Озвучка-заглушка (бесплатный голос): public/whatif/probe/voice.mp3, тайминги probe.voice.ts
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Avatar, Look, Pose, rbox } from "../rr/cast";
import * as T from "../timur/tex";
import { VOICE } from "./probe.voice";

export const FPS = 30;
const W = VOICE.words;
const nrm = (w: string) => w.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d]/gu, "");
const at = (w: string, n = 1) => { let k = 0; for (const x of W) if (nrm(x.w) === nrm(w) && ++k === n) return x.t; throw new Error("нет слова " + w); };
const fr = (s: number) => Math.round(s * FPS);
export const PROBE_END = VOICE.dur + 1.2;
const cl = (v: number, a: number, b: number, x: number, y: number) => interpolate(v, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const E = (t: number, a: number, b: number) => ease(cl(t, a, b, 0, 1));

// ---------- персонажи (все взрослые) ----------
const HERO: Look = { skin: "#e2ad86", hair: "#3a2a20", hairKind: "short", beard: "stubble", top: "#3d6fb8", top2: "#f2efe4", topKind: "hoodie", mouth: "smile", eyes: "dot" };
const BARISTA: Look = { skin: "#f0c4a0", hair: "#6a3a22", hairKind: "pony", top: "#f1ebe1", top2: "#d9cbb6", topKind: "sweater", mouth: "smile", eyes: "dot" };
const GIRL: Look = { skin: "#d9a07a", hair: "#1e1a1a", hairKind: "bob", top: "#c75b8a", top2: "#f6d36b", inner: "#ffffff", topKind: "denim", mouth: "flat", eyes: "dot" };
const MAN: Look = { skin: "#e8b08a", hair: "#7a7470", hairKind: "short", beard: "mustache", top: "#5a6170", top2: "#c9ccd2", topKind: "sweater", mouth: "flat", eyes: "dot" };
const SC = 0.6, Y = 0.92;
const P_REST: Pose = { lh: [-0.5, 0.05, 0.3], rh: [0.5, 0.05, 0.3], lp: "rest", rp: "rest" };
const talk = (t: number, a: number, b: number): Look["mouth"] => (t > a && t < b ? (Math.floor(t * 9) % 2 ? "o" : "flat") : "smile");

// ---------- база ----------
const M: React.FC<{ c: string; r?: number; map?: THREE.Texture; e?: string; ei?: number; op?: number }> = ({ c, r = 0.8, map, e, ei = 1, op }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0} map={map} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} transparent={op !== undefined} opacity={op ?? 1} />
);
const B: React.FC<{ p: V3; s: V3; c: string; map?: THREE.Texture; r?: number; rot?: V3; e?: string; ei?: number }> = ({ p, s, c, map, r, rot, e, ei }) => (
  <mesh position={p} rotation={rot}><boxGeometry args={s} /><M c={c} map={map} r={r} e={e} ei={ei} /></mesh>
);
const Shadowed: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => { g.current?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !m.userData.noShadow) { m.castShadow = true; m.receiveShadow = true; } }); });
  return <group ref={g}>{children}</group>;
};
const texCache = new Map<string, THREE.CanvasTexture>();
const ctex = (key: string, w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  if (texCache.has(key)) return texCache.get(key)!;
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t); return t;
};
const menuTex = () => ctex("menu", 512, 320, (x) => {
  x.fillStyle = "#23261f"; x.fillRect(0, 0, 512, 320);
  x.strokeStyle = "#8a6a44"; x.lineWidth = 14; x.strokeRect(7, 7, 498, 306);
  x.fillStyle = "#f3ead8"; x.font = "bold 46px 'DejaVu Serif', serif"; x.textAlign = "center"; x.fillText("МЕНЮ", 256, 64);
  x.font = "28px 'DejaVu Sans', sans-serif"; x.textAlign = "left";
  [["Эспрессо", "120"], ["Капучино", "190"], ["Латте", "210"], ["Раф", "240"], ["Какао", "180"]].forEach(([n, p], i) => {
    x.fillStyle = "#f3ead8"; x.fillText(n, 40, 112 + i * 42); x.textAlign = "right"; x.fillStyle = "#f2c46b"; x.fillText(p, 472, 112 + i * 42); x.textAlign = "left";
  });
});
const signTex = () => ctex("sign", 512, 128, (x) => {
  x.fillStyle = "#2b3a33"; x.fillRect(0, 0, 512, 128);
  x.fillStyle = "#f2c46b"; x.font = "bold 64px 'DejaVu Serif', serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("ЗЁРНЫШКО", 256, 66);
});
const staffTex = () => ctex("staff", 256, 96, (x) => {
  x.fillStyle = "#e9e1d3"; x.fillRect(0, 0, 256, 96);
  x.fillStyle = "#3a2a20"; x.font = "bold 30px 'DejaVu Sans', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("ПЕРСОНАЛ", 128, 50);
});

type Key = { t: number; p: V3; l: V3; fov?: number };
const camAt = (keys: Key[], t: number) => {
  if (keys.length === 1 || t <= keys[0].t) return { p: new THREE.Vector3(...keys[0].p), l: new THREE.Vector3(...keys[0].l), fov: keys[0].fov ?? 45 };
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1];
  const u = Math.min(1, (t - a.t) / (b.t - a.t)), k = 0.5 * u + 0.5 * ease(u);
  return { p: new THREE.Vector3(...a.p).lerp(new THREE.Vector3(...b.p), k), l: new THREE.Vector3(...a.l).lerp(new THREE.Vector3(...b.l), k), fov: (a.fov ?? 45) + ((b.fov ?? 45) - (a.fov ?? 45)) * k };
};
const Cam: React.FC<{ keys: Key[]; t: number }> = ({ keys, t }) => {
  const { camera } = useThree();
  const c = camAt(keys, t);
  // лёгкое «дыхание» ручной камеры — кадр никогда не стоит
  c.p.x += Math.sin(t * 0.9) * 0.025; c.p.y += Math.sin(t * 1.3 + 1) * 0.018;
  camera.position.copy(c.p); camera.lookAt(c.l);
  const pc = camera as THREE.PerspectiveCamera; pc.fov = c.fov; pc.updateProjectionMatrix();
  return null;
};

// ---------- сюжетное время ----------
const S = () => ({
  enter: at("ты") - 0.3, order: at("капучино"), eyes: at("глаза"), freeze: at("замирает"), cup: at("стакан"), floor: at("пол"),
  apron: at("прижимает"), run: at("убегает"), girl: at("девушка"), queue: at("очереди"), also: at("тоже"), man: at("мужик"), shrug: at("пожимает"),
  what: at("что"), hold: at("сдержаться"),
});

// ---------- кофейня ----------
const Pendant: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 2.9, 0]} userData={{ noShadow: true }}><cylinderGeometry args={[0.005, 0.005, 0.6, 6]} /><M c="#222" /></mesh>
    <mesh position={[0, 2.55, 0]} userData={{ noShadow: true }}><coneGeometry args={[0.2, 0.22, 24, 1, true]} /><meshStandardMaterial color="#2b3a33" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 2.47, 0]} userData={{ noShadow: true }}><sphereGeometry args={[0.06, 12, 8]} /><meshBasicMaterial color="#fff2cf" /></mesh>
    <pointLight position={[0, 2.35, 0]} color="#ffbe7a" intensity={3.2} distance={5} decay={1.6} />
  </group>
);
const Table: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.74, 0]}><cylinderGeometry args={[0.42, 0.42, 0.04, 32]} /><M c="#e9e1d3" r={0.5} /></mesh>
    <mesh position={[0, 0.37, 0]}><cylinderGeometry args={[0.04, 0.04, 0.72, 12]} /><M c="#2a2a2a" /></mesh>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.22, 0.24, 0.04, 24]} /><M c="#2a2a2a" /></mesh>
    {[0, Math.PI].map((a, i) => (
      <group key={i} position={[Math.sin(a) * 0.62, 0, Math.cos(a) * 0.62]} rotation={[0, a, 0]}>
        <B p={[0, 0.46, 0]} s={[0.4, 0.04, 0.4]} c="#7a4b2e" />
        <B p={[0, 0.72, 0.19]} s={[0.4, 0.5, 0.04]} c="#7a4b2e" />
        {[[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].map(([a2, b2], j) => <B key={j} p={[a2, 0.22, b2]} s={[0.03, 0.44, 0.03]} c="#2a2a2a" />)}
      </group>
    ))}
    <mesh position={[0.1, 0.8, 0.05]}><cylinderGeometry args={[0.045, 0.035, 0.08, 16]} /><M c="#f4efe6" /></mesh>
  </group>
);
const Plant: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.2, 0.15, 0.44, 20]} /><M c="#c9653a" /></mesh>
    {[[0, 0.75, 0, 0.3], [0.15, 0.6, 0.08, 0.22], [-0.14, 0.62, -0.06, 0.22], [0.02, 1.0, 0.03, 0.2]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}><icosahedronGeometry args={[r, 1]} /><M c={i % 2 ? "#4f8a4a" : "#3f7a40"} /></mesh>
    ))}
  </group>
);
// кофемашина + чашка под носиком; over — насколько «перелилось» (0..1)
const Machine: React.FC<{ over: number; t: number }> = ({ over, t }) => {
  const foam = cl(over, 0, 0.35, 0, 1), spill = cl(over, 0.25, 1, 0, 1);
  return (
    <group position={[-0.95, 1.05, -2.6]}>
      <mesh position={[0, 0.3, -0.05]} geometry={rbox(0.72, 0.6, 0.42, 0.06)}><M c="#b9bcc2" r={0.3} /></mesh>
      <mesh position={[0, 0.62, -0.05]} geometry={rbox(0.74, 0.05, 0.44, 0.02)}><M c="#2a2a2a" r={0.4} /></mesh>
      <mesh position={[0, 0.44, 0.17]}><cylinderGeometry args={[0.05, 0.05, 0.08, 16]} /><M c="#2a2a2a" /></mesh>
      <mesh position={[0, 0.02, 0.12]} geometry={rbox(0.5, 0.04, 0.26, 0.01)}><M c="#3a3a3a" r={0.4} /></mesh>
      {[-0.2, 0.2].map((x) => <mesh key={x} position={[x, 0.32, 0.17]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.03, 16]} /><M c="#e04a3a" e="#e04a3a" ei={0.6} /></mesh>)}
      {/* чашка */}
      <mesh position={[0, 0.11, 0.17]}><cylinderGeometry args={[0.07, 0.055, 0.14, 20]} /><M c="#f4efe6" r={0.4} /></mesh>
      {/* струя из носика */}
      {over > 0 && <mesh position={[0, 0.3, 0.17]}><cylinderGeometry args={[0.012, 0.012, 0.22, 8]} /><M c="#f1e3cf" r={0.5} /></mesh>}
      {/* пена лезет из чашки шапкой */}
      {foam > 0 && <mesh position={[0, 0.18 + foam * 0.05, 0.17]} scale={[1 + spill * 0.35, 0.5 + foam * 0.9, 1 + spill * 0.35]}><sphereGeometry args={[0.075, 18, 12]} /><M c="#f7efe2" r={0.6} /></mesh>}
      {/* молочные ручейки по стенкам и лужица на поддоне */}
      {spill > 0 && [-1, 0.2, 1].map((s, i) => (
        <mesh key={i} position={[s * 0.065, 0.11 - spill * 0.04, 0.17 + (i === 1 ? 0.07 : 0)]} scale={[1, 0.4 + spill * 1.2 + Math.sin(t * 6 + i) * 0.05, 1]}><cylinderGeometry args={[0.014, 0.018, 0.12, 8]} /><M c="#f7efe2" r={0.6} /></mesh>
      ))}
      {spill > 0 && <mesh position={[0, 0.045, 0.14]} scale={[spill, 1, spill]}><cylinderGeometry args={[0.24, 0.24, 0.01, 24]} /><M c="#f3e8d6" r={0.4} /></mesh>}
    </group>
  );
};
// кулер: пузырь «буль» поднимается в бутыли
const Cooler: React.FC<{ glug: number }> = ({ glug }) => (
  <group position={[2.55, 0, -0.3]}>
    <mesh position={[0, 0.5, 0]} geometry={rbox(0.38, 1.0, 0.38, 0.04)}><M c="#eef0f2" r={0.5} /></mesh>
    <B p={[0, 0.72, 0.2]} s={[0.16, 0.06, 0.04]} c="#4a8fe0" />
    <mesh position={[0, 1.25, 0]}><cylinderGeometry args={[0.16, 0.16, 0.48, 24]} /><meshStandardMaterial color="#8fc6ff" transparent opacity={0.55} roughness={0.1} /></mesh>
    <mesh position={[0, 1.02, 0]}><cylinderGeometry args={[0.06, 0.12, 0.06, 20]} /><meshStandardMaterial color="#8fc6ff" transparent opacity={0.55} /></mesh>
    {glug > 0 && glug < 1 && [0, 0.18, 0.33].map((d, i) => {
      const k = cl(glug, d, d + 0.6, 0, 1);
      return k > 0 && k < 1 ? <mesh key={i} position={[Math.sin(i * 2) * 0.04, 1.04 + k * 0.42, 0.02]} scale={1 - i * 0.25}><sphereGeometry args={[0.07, 14, 10]} /><meshStandardMaterial color="#dff0ff" transparent opacity={0.8} roughness={0.05} /></mesh> : null;
    })}
  </group>
);

type World = {
  t: number;
  hero: { p: V3; ry: number; L: Look; P?: Pose };
  barista?: { p: V3; ry: number; L: Look; P: Pose; cupInHand: boolean };
  girl?: { p: V3; ry: number; L: Look; P: Pose };
  man: { p: V3; ry: number; L: Look; P: Pose };
  cup?: { p: V3; rx: number } | null; splash: number;
  over: number; glug: number; front: number; staff: number;
};
const Person: React.FC<{ p: V3; ry: number; L: Look; P: Pose; t: number; ph?: number; children?: React.ReactNode }> = ({ p, ry, L, P, t, ph, children }) => (
  <group position={p} rotation={[0, ry, 0]} scale={SC}><Avatar L={L} P={P} t={t * FPS} ph={ph} />{children}</group>
);
const PaperCup: React.FC = () => (
  <group>
    <mesh><cylinderGeometry args={[0.07, 0.055, 0.17, 20]} /><M c="#f4efe6" r={0.5} /></mesh>
    <mesh position={[0, 0.0, 0]}><cylinderGeometry args={[0.073, 0.066, 0.06, 20, 1, true]} /><M c="#7a4b2e" /></mesh>
    <mesh position={[0, 0.095, 0]}><cylinderGeometry args={[0.075, 0.075, 0.02, 20]} /><M c="#2b3a33" /></mesh>
  </group>
);
const Cafe: React.FC<{ w: World }> = ({ w }) => {
  const wood = T.parquet([3, 3]);
  return (
    <group>
      {/* пол и стены */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}><planeGeometry args={[9, 8]} /><M c="#ffffff" map={wood} r={0.7} /></mesh>
      <B p={[-1.6, 1.6, -3.2]} s={[6.1, 3.2, 0.1]} c="#d9c7a8" />
      <B p={[3.18, 1.6, -3.2]} s={[1.65, 3.2, 0.1]} c="#d9c7a8" />
      <B p={[1.9, 2.67, -3.2]} s={[0.9, 1.06, 0.1]} c="#d9c7a8" />
      <B p={[1.9, 1.05, -3.6]} s={[1.2, 2.1, 0.05]} c="#3a3632" />
      {/* дверь «персонал» (петли слева) */}
      <group position={[1.45, 0, -3.15]} rotation={[0, -w.staff * 1.5, 0]}>
        <B p={[0.45, 1.05, 0]} s={[0.9, 2.1, 0.05]} c="#8a5a3a" />
        <mesh position={[0.45, 1.55, 0.03]}><planeGeometry args={[0.5, 0.19]} /><meshStandardMaterial map={staffTex()} /></mesh>
        <mesh position={[0.8, 1.0, 0.04]}><sphereGeometry args={[0.035, 10, 8]} /><M c="#c9a24a" r={0.3} /></mesh>
      </group>
      {/* нижняя панель-дерево и полка */}
      <B p={[0, 0.5, -3.13]} s={[8, 1.0, 0.04]} c="#7a4b2e" />
      <B p={[-1.6, 1.85, -3.05]} s={[2.2, 0.05, 0.25]} c="#7a4b2e" />
      {[-2.4, -2.05, -1.7, -1.35, -1.0].map((x, i) => <mesh key={i} position={[x, 2.0, -3.05]}><cylinderGeometry args={[0.08, 0.08, 0.24, 16]} /><M c={["#c98a4a", "#e8d6b0", "#6a3e22", "#b8793e", "#e0c08a"][i]} r={0.4} /></mesh>)}
      <mesh position={[0.2, 2.25, -3.13]}><planeGeometry args={[1.5, 0.94]} /><meshStandardMaterial map={menuTex()} roughness={0.9} /></mesh>
      <mesh position={[-1.6, 2.65, -3.13]}><planeGeometry args={[1.6, 0.4]} /><meshStandardMaterial map={signTex()} emissive="#f2c46b" emissiveIntensity={0.15} emissiveMap={signTex()} /></mesh>
      {/* левая стена с большим окном */}
      <B p={[-4.0, 1.6, 0.5]} s={[0.1, 3.2, 7.5]} c="#cdb898" />
      <mesh position={[-3.94, 1.55, 0.3]} rotation={[0, Math.PI / 2, 0]} userData={{ noShadow: true }}><planeGeometry args={[4.2, 2.1]} /><meshBasicMaterial color="#fff3dc" /></mesh>
      {[-1.7, -0.3, 1.1, 2.4].map((z) => <B key={z} p={[-3.92, 1.55, z]} s={[0.06, 2.2, 0.08]} c="#3a2a20" />)}
      <B p={[-3.92, 0.48, 0.3]} s={[0.1, 0.06, 4.3]} c="#3a2a20" /><B p={[-3.92, 2.62, 0.3]} s={[0.1, 0.06, 4.3]} c="#3a2a20" />
      {/* правая стена с входной дверью (стекло, петли сзади) */}
      <B p={[4.0, 1.6, -1.05]} s={[0.1, 3.2, 4.3]} c="#cdb898" />
      <B p={[4.0, 1.6, 3.6]} s={[0.1, 3.2, 3.1]} c="#cdb898" />
      <B p={[4.0, 2.67, 1.6]} s={[0.1, 1.06, 0.95]} c="#cdb898" />
      <mesh position={[4.08, 1.05, 1.6]} rotation={[0, -Math.PI / 2, 0]} userData={{ noShadow: true }}><planeGeometry args={[0.95, 2.1]} /><meshBasicMaterial color="#fff7e8" /></mesh>
      <group position={[3.97, 0, 1.15]} rotation={[0, w.front * 1.3, 0]}>
        <B p={[0, 1.05, 0.45]} s={[0.05, 2.1, 0.06]} c="#2b3a33" /><B p={[0, 1.05, 0.03]} s={[0.05, 2.1, 0.06]} c="#2b3a33" />
        <B p={[0, 2.07, 0.24]} s={[0.05, 0.06, 0.45]} c="#2b3a33" /><B p={[0, 0.03, 0.24]} s={[0.05, 0.06, 0.45]} c="#2b3a33" />
        <mesh position={[0, 1.05, 0.24]} rotation={[0, Math.PI / 2, 0]} userData={{ noShadow: true }}><planeGeometry args={[0.42, 2.0]} /><meshStandardMaterial color="#cfe6ff" transparent opacity={0.25} /></mesh>
        <B p={[-0.05, 1.05, 0.4]} s={[0.04, 0.3, 0.03]} c="#c9a24a" />
      </group>
      {/* стойка */}
      <B p={[0, 0.5, -1.0]} s={[3.4, 1.0, 0.5]} c="#5a3a28" />
      <B p={[0, 1.02, -1.0]} s={[3.5, 0.05, 0.6]} c="#e8e0d4" r={0.4} />
      {[-1.3, -0.5, 0.3, 1.1].map((x) => <B key={x} p={[x, 0.5, -0.74]} s={[0.04, 0.9, 0.02]} c="#7a4b2e" />)}
      {/* витрина с выпечкой */}
      <group position={[1.1, 1.05, -1.0]}>
        <mesh position={[0, 0.17, 0]}><boxGeometry args={[0.9, 0.34, 0.45]} /><meshStandardMaterial color="#e8f4ff" transparent opacity={0.22} roughness={0.05} /></mesh>
        {[-0.28, 0, 0.28].map((x, i) => <mesh key={i} position={[x, 0.07, 0]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.09, 14, 10]} /><M c={["#d89a4a", "#b8793e", "#e8b86a"][i]} /></mesh>)}
      </group>
      <group position={[-0.2, 1.05, -1.05]}><mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.06, 0.06, 0.16, 16]} /><M c="#2b3a33" /></mesh></group>
      {/* задняя стойка, кофемашина, кофемолка */}
      <B p={[0, 0.5, -2.6]} s={[4.2, 1.0, 0.5]} c="#5a3a28" />
      <B p={[0, 1.02, -2.6]} s={[4.3, 0.05, 0.55]} c="#e8e0d4" r={0.4} />
      <Machine over={w.over} t={w.t} />
      <group position={[-0.2, 1.05, -2.65]}>
        <mesh position={[0, 0.2, 0]} geometry={rbox(0.22, 0.4, 0.26, 0.04)}><M c="#2a2a2a" r={0.4} /></mesh>
        <mesh position={[0, 0.5, 0]}><coneGeometry args={[0.13, 0.22, 20]} /><meshStandardMaterial color="#c98a4a" transparent opacity={0.7} /></mesh>
      </group>
      {[0.5, 0.65, 0.8].map((x, i) => <group key={i} position={[x, 1.05 + i * 0.0, -2.62]}><mesh position={[0, 0.06 + 0.0, 0]}><cylinderGeometry args={[0.06, 0.05, 0.12, 16]} /><M c="#f4efe6" /></mesh></group>)}
      <Pendant x={-0.9} z={-1.3} /><Pendant x={0.3} z={-1.3} /><Pendant x={1.5} z={-1.3} />
      <Table p={[-2.7, 0, 1.3]} /><Table p={[-2.6, 0, -0.6]} />
      <Plant p={[-3.5, 0, -2.7]} s={1.2} /><Plant p={[3.5, 0, -2.6]} />
      <Cooler glug={w.glug} />
      {/* люди */}
      <Person {...w.hero} P={w.hero.P ?? P_REST} t={w.t} ph={0} />
      {w.barista && <Person {...w.barista} t={w.t} ph={11}>
        {/* фартук */}
        <mesh position={[0, -0.12, 0.33]} rotation={[-0.06, 0, 0]} geometry={rbox(0.62, 0.86, 0.03, 0.04)}><M c="#7a4b2e" /></mesh>
        <mesh position={[0, 0.34, 0.31]} geometry={rbox(0.36, 0.12, 0.03, 0.03)}><M c="#7a4b2e" /></mesh>
        <mesh position={[0.05, 0.02, 0.36]}><planeGeometry args={[0.2, 0.08]} /><meshStandardMaterial color="#f2c46b" /></mesh>
        {w.barista.cupInHand && <group position={[w.barista.P.rh[0], w.barista.P.rh[1] + 0.12, w.barista.P.rh[2] + 0.1]} scale={1 / SC * 0.6}><PaperCup /></group>}
      </Person>}
      {w.girl && <Person {...w.girl} t={w.t} ph={23}>
        <group position={[w.girl.P.rh[0], w.girl.P.rh[1] + 0.18, w.girl.P.rh[2] + 0.05]} rotation={[-0.5, 0, 0]}>
          <mesh geometry={rbox(0.2, 0.38, 0.03, 0.03)}><M c="#16171b" r={0.3} /></mesh>
          <mesh position={[0, 0, 0.017]}><planeGeometry args={[0.17, 0.34]} /><meshBasicMaterial color="#b8d0ff" /></mesh>
        </group>
      </Person>}
      <Person {...w.man} t={w.t} ph={37} />
      {/* стакан летит и разбивается */}
      {w.cup && <group position={w.cup.p} rotation={[w.cup.rx, 0, w.cup.rx * 0.4]}><PaperCup /></group>}
      {w.splash > 0 && <group position={[-0.2, 0.005, -1.6]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[0.4 + w.splash * 0.6, 0.3 + w.splash * 0.5, 1]} userData={{ noShadow: true }}><circleGeometry args={[0.35, 28]} /><meshStandardMaterial color="#6b3e22" roughness={0.15} /></mesh>
        {w.splash < 0.6 && [0, 1, 2, 3, 4].map((i) => {
          const a = i * 1.26, k = w.splash / 0.6;
          return <mesh key={i} position={[Math.cos(a) * 0.35 * k, 0.25 * Math.sin(k * Math.PI), Math.sin(a) * 0.25 * k]}><sphereGeometry args={[0.025, 8, 6]} /><M c="#6b3e22" r={0.2} /></mesh>;
        })}
        <group position={[0.25, 0.06, 0.1]} rotation={[0, 0.6, Math.PI / 2]}><PaperCup /></group>
      </group>}
    </group>
  );
};

const world = (t: number): World => {
  const x = S();
  // герой: входит справа, подлетает к стойке, после бегства бариста оборачивается в зал
  const kIn = E(t, x.enter, x.order - 0.3);
  const heroP = kIn < 1 ? lerp3([3.7, Y, 1.6], [0.15, Y, -0.35], kIn) : ([0.15, Y, -0.35] as V3);
  const turnBack = E(t, x.run + 0.5, x.girl - 0.05);
  let heroRy = kIn < 0.85 ? -Math.PI / 2 : lerp(-Math.PI / 2, -Math.PI, E(kIn, 0.75, 1));
  heroRy = lerp(heroRy, -Math.PI * 2 + 0.25, turnBack);
  const confused = t > x.freeze + 0.3;
  const hero = {
    p: heroP, ry: heroRy,
    L: { ...HERO, mouth: t < x.eyes ? talk(t, x.order - 0.05, x.order + 1.2) : confused ? (t > x.what ? "flat" : "o") : "smile", eyes: confused && t < x.what ? "wide" : "dot", gaze: [0, 0] } as Look,
    P: t > x.shrug && t < x.what ? { lh: [-0.42, 0.05, 0.35], rh: [0.42, 0.05, 0.35], lp: "rest", rp: "rest" } as Pose : P_REST,
  };
  // бариста
  const turn = E(t, x.eyes - 1.1, x.eyes - 0.1);
  const shake = t > x.freeze && t < x.apron ? Math.sin(t * 70) * 0.012 : 0;
  const runK = E(t, x.run - 0.15, x.run + 0.85);
  const bPos: V3 = runK <= 0 ? [-0.35 + shake, Y, -1.9] : runK < 0.55 ? lerp3([-0.35, Y, -1.9], [1.9, Y, -2.1], runK / 0.55) : lerp3([1.9, Y, -2.1], [1.9, Y, -4.2], (runK - 0.55) / 0.45);
  const bRy = runK > 0 ? lerp(0, runK < 0.55 ? Math.PI / 2 : Math.PI, E(runK, 0, 0.6)) : lerp(Math.PI, 0, turn);
  const toApron = E(t, x.apron - 0.1, x.apron + 0.35);
  const holding = t < x.cup + 0.1;
  const bP: Pose = t < x.eyes - 1.1 ? { lh: [-0.25, 0.4, 0.5], rh: [0.25, 0.4, 0.5], lp: "rest", rp: "rest" } // работает у машины
    : holding ? { lh: [-0.45, 0.1, 0.35], rh: [0.32, 0.35, 0.5], lp: "rest", rp: "rest" }
      : { lh: lerp3([-0.45, 0.1, 0.35], [-0.16, -0.28, 0.48], toApron), rh: lerp3([0.38, 0.1, 0.4], [0.16, -0.3, 0.48], toApron), lp: "rest", rp: "rest", headTilt: toApron * 0.08 };
  const barista = runK >= 1 ? undefined : {
    p: bPos, ry: bRy, P: bP, cupInHand: holding,
    L: { ...BARISTA, eyes: t < x.eyes ? "dot" : "wide", mouth: t < x.eyes ? "smile" : t < x.freeze ? "flat" : "o", gaze: [0, 0] } as Look,
  };
  // стакан летит из её руки на пол
  const fall = cl(t, x.cup + 0.1, x.floor + 0.1, 0, 1);
  const hand: V3 = [-0.35 + 0.32 * SC, Y + (0.35 + 0.12) * SC, -1.9 + (0.5 + 0.1) * SC];
  const cup = fall > 0 && fall < 1 ? { p: [lerp(hand[0], -0.2, fall), lerp(hand[1], 0.08, fall * fall), lerp(hand[2], -1.6, fall)] as V3, rx: fall * 2.2 } : null;
  const splash = t > x.floor + 0.1 ? cl(t, x.floor + 0.1, x.floor + 0.6, 0, 1) : 0;
  // девушка из очереди
  const sees = t > x.queue - 0.25;
  const gRun = E(t, x.also + 0.1, x.also + 1.0);
  const gP: V3 = lerp3([1.55, Y, 0.75], [4.4, Y, 1.6], gRun);
  const gRy = gRun > 0 ? Math.PI / 2 : lerp(-2.45, -2.25, E(t, x.girl - 0.2, x.girl + 0.3));
  const girl = gRun >= 1 ? undefined : {
    p: gP, ry: gRy,
    P: sees ? { lh: [-0.16, -0.28, 0.48], rh: [0.3, 0.2, 0.5], lp: "rest", rp: "rest" } as Pose : { lh: [-0.4, 0.05, 0.35], rh: [0.15, 0.35, 0.55], lp: "rest", rp: "rest" } as Pose,
    L: { ...GIRL, eyes: sees ? "wide" : "dot", mouth: sees ? "o" : "flat", gaze: [0, 0] } as Look,
  };
  // мужик пожимает плечами: ладони вверх по бокам
  const sh = E(t, x.shrug - 0.15, x.shrug + 0.3) * (1 - E(t, x.what + 0.4, x.what + 1.0));
  const man = {
    p: [0.75, Y, 1.55] as V3, ry: lerp(-Math.PI + 0.3, -Math.PI - 0.15, E(t, x.man - 0.3, x.man + 0.2)) + Math.PI * 2,
    P: { lh: lerp3([-0.5, 0.05, 0.3], [-0.72, 0.62, 0.32], sh), rh: lerp3([0.5, 0.05, 0.3], [0.72, 0.62, 0.32], sh), lr: 0.9 * sh, rr: -0.9 * sh, lp: sh > 0.4 ? "wave" : "rest", rp: sh > 0.4 ? "wave" : "rest", headTilt: 0.18 * sh } as Pose,
    L: { ...MAN, mouth: "flat", eyes: "dot" } as Look,
  };
  const front = Math.max(E(t, x.enter - 0.4, x.enter + 0.1) * (1 - E(t, x.enter + 1.0, x.enter + 1.6)), E(t, x.also + 0.4, x.also + 0.8) * (1 - E(t, x.also + 1.5, x.also + 2.1)));
  const staff = E(t, x.run + 0.2, x.run + 0.5) * (1 - E(t, x.run + 1.0, x.run + 1.15));
  return { t, hero, barista, girl, man, cup, splash, over: cl(t, x.freeze, x.freeze + 1.4, 0, 1), glug: cl(t, x.queue + 0.1, x.queue + 1.2, 0, 1), front, staff };
};

const Scene: React.FC<{ t: number; keys: Key[] }> = ({ t, keys }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ filter: "brightness(1.08) contrast(1.05) saturate(1.05)" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 45, near: 0.03, far: 60 }}>
        <Cam keys={keys} t={t} />
        <color attach="background" args={["#2a1f18"]} />
        <fog attach="fog" args={["#3a2a20", 9, 20]} />
        <hemisphereLight args={["#fff1dc", "#5a3c28", 1.0]} />
        <ambientLight color="#ffd9b0" intensity={0.25} />
        {/* утреннее солнце из окна */}
        <directionalLight position={[-7, 5, 1.5]} color="#ffd59a" intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
          shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
        <Shadowed><Cafe w={world(t)} /></Shadowed>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ---------- склейка-пролёт ----------
const OV = 6;
const Shot: React.FC<{ a: number; b: number; children: (t: number) => React.ReactNode; first?: boolean; last?: boolean; dir?: number }> = ({ a, b, children, first, last, dir = 1 }) => {
  const from = Math.max(0, fr(a) - (first ? 0 : OV)), to = fr(b) + (last ? 0 : OV);
  return <Sequence from={from} durationInFrames={to - from} layout="none"><ShotInner from={from} len={to - from} first={first} last={last} dir={dir}>{children}</ShotInner></Sequence>;
};
const ShotInner: React.FC<{ from: number; len: number; first?: boolean; last?: boolean; dir: number; children: (t: number) => React.ReactNode }> = ({ from, len, first, last, dir, children }) => {
  const f = useCurrentFrame();
  const t = (f + from) / FPS;
  const inK = first ? 1 : cl(f, 0, OV * 2, 0, 1), outK = last ? 0 : cl(f, len - OV * 2, len, 0, 1);
  const blur = (1 - inK) * 24 + outK * 24;
  const dx = (1 - ease(inK)) * 360 * dir - ease(outK) * 360 * dir;
  return <AbsoluteFill style={{ filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transform: `translateX(${dx}px) scale(${1 + blur * 0.004})`, opacity: first ? 1 : Math.min(1, inK * 1.6) }}>{children(t)}</AbsoluteFill>;
};

// ---------- надписи ----------
const KEY = new Set(["кофейню", "капучино", "замирает", "пол", "убегает", "тоже", "плечами", "каждая", "сдержаться"].map(nrm));
const PHRASES = (() => {
  const out: { i0: number; i1: number }[] = []; let s = 0;
  W.forEach((w, i) => { if (w.end || w.pause || i - s + 1 >= 3 || (i + 1 < W.length && W[i + 1].t - w.e > 0.45)) { out.push({ i0: s, i1: i }); s = i + 1; } });
  return out;
})();
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const ph = PHRASES.find((p, k) => t >= W[p.i0].t - 0.05 && (k + 1 >= PHRASES.length || t < W[PHRASES[k + 1].i0].t - 0.05) && t < W[p.i1].e + 0.6);
  if (!ph) return null;
  return (
    <div style={{ position: "absolute", left: 200, right: 200, top: 860, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 76, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: -1 }}>
      {W.slice(ph.i0, ph.i1 + 1).map((w, i) => {
        const a = cl(t, w.t - 0.04, w.t + 0.08, 0, 1);
        return <span key={i} style={{ display: "inline-block", marginRight: 20, opacity: a, transform: `translateY(${(1 - a) * 16}px) scale(${0.9 + 0.1 * a})`, color: KEY.has(nrm(w.w)) ? "#6ff0c8" : "#ffffff", textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 24px rgba(0,0,0,0.85)" }}>{w.w}</span>;
      })}
    </div>
  );
};
// счётчик сбежавших — фирменная табличка рубрики
const Counter: React.FC<{ t: number }> = ({ t }) => {
  const x = S();
  const n = (t > x.run ? 1 : 0) + (t > x.also + 0.1 ? 1 : 0);
  const bump = Math.max(cl(t, x.run, x.run + 0.3, 1, 0), cl(t, x.also + 0.1, x.also + 0.4, 1, 0)) * (n > 0 ? 1 : 0);
  const show = cl(t, x.run - 0.2, x.run + 0.1, 0, 1);
  if (show <= 0) return null;
  return (
    <div style={{ position: "absolute", right: 60, top: 54, opacity: show, transform: `scale(${1 + bump * 0.25})`, transformOrigin: "right top", background: "rgba(20,16,12,0.78)", border: "3px solid #6ff0c8", borderRadius: 18, padding: "10px 26px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: 1 }}>
      СБЕЖАЛО: <span style={{ color: "#6ff0c8" }}>{n}</span>
    </div>
  );
};
const Title: React.FC<{ t: number }> = ({ t }) => {
  const x = S();
  const k = cl(t, x.what - 0.1, x.what + 0.35, 0, 1);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 150, color: "#fff", opacity: k, transform: `scale(${1.25 - 0.25 * ease(k)})`, textShadow: "0 10px 0 rgba(0,0,0,0.5), 0 0 40px rgba(0,0,0,0.7)", letterSpacing: -2 }}>
      ЧТО, ЕСЛИ<span style={{ color: "#6ff0c8" }}>…</span>
    </div>
  );
};
const hms = (s: number) => [Math.floor(s / 3600) % 24, Math.floor((s % 3600) / 60), Math.floor(s) % 60].map((v) => String(v).padStart(2, "0")).join(":");
const Hud: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 60, top: 60, fontFamily: "'DejaVu Sans Mono', monospace", color: "#f3e2c4", textShadow: "0 0 10px rgba(0,0,0,0.8)" }}>
    <div style={{ fontSize: 24, letterSpacing: 3, color: "#e9a654" }}>КОФЕЙНЯ «ЗЁРНЫШКО»</div>
    <div style={{ fontSize: 44 }}>{hms(8 * 3600 + t)}</div>
  </div>
);

export const WhatIfProbe: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const x = S();
  const end = PROBE_END;
  const shots: { a: number; b: number; keys: Key[]; dir?: number }[] = [
    // 1. общий план: герой входит в кофейню
    { a: 0, b: x.order - 0.2, keys: [
      { t: 0, p: [-2.4, 2.3, 4.3], l: [1.2, 1.2, -0.4], fov: 46 },
      { t: x.order - 0.2, p: [-1.3, 1.95, 3.1], l: [0.6, 1.3, -0.8], fov: 44 },
    ] },
    // 2. через плечо героя: «Капучино, пожалуйста», бариста спиной у машины
    { a: x.order - 0.2, b: at("бариста") - 0.1, keys: [
      { t: x.order - 0.2, p: [1.25, 2.05, 0.55], l: [-0.5, 1.35, -2.1], fov: 40 },
      { t: at("бариста"), p: [1.1, 2.0, 0.3], l: [-0.5, 1.35, -2.1], fov: 38 },
    ] },
    // 3. бариста оборачивается, видит его — замирает; за ней переливается кофемашина
    { a: at("бариста") - 0.1, b: x.cup - 0.15, dir: -1, keys: [
      { t: at("бариста") - 0.1, p: [-0.15, 1.62, -0.25], l: [-0.55, 1.5, -2.0], fov: 40 },
      { t: x.freeze - 0.05, p: [-0.2, 1.6, -0.35], l: [-0.5, 1.5, -2.0], fov: 36 },
      { t: x.freeze + 0.25, p: [-0.28, 1.6, -0.6], l: [-0.55, 1.5, -2.0], fov: 28 },
      { t: x.cup, p: [-0.3, 1.58, -0.62], l: [-0.6, 1.45, -2.0], fov: 30 },
    ] },
    // 4. стакан летит на пол — низкий ракурс за стойкой
    { a: x.cup - 0.15, b: x.apron - 0.15, keys: [
      { t: x.cup - 0.15, p: [1.4, 0.8, -1.8], l: [-0.3, 1.05, -1.85], fov: 64 },
      { t: x.floor, p: [1.25, 0.65, -1.8], l: [-0.25, 0.5, -1.8], fov: 54 },
      { t: x.apron, p: [1.2, 0.62, -1.8], l: [-0.25, 0.45, -1.8], fov: 52 },
    ] },
    // 5. прижимает фартук и убегает в «Персонал»; герой оборачивается
    { a: x.apron - 0.15, b: x.girl - 0.1, dir: -1, keys: [
      { t: x.apron - 0.15, p: [1.6, 1.7, -0.3], l: [-0.35, 1.3, -1.9], fov: 42 },
      { t: x.run + 0.3, p: [2.95, 2.2, 1.0], l: [1.2, 1.3, -2.2], fov: 46 },
      { t: x.girl, p: [3.0, 2.15, 1.2], l: [0.5, 1.3, -1.0], fov: 48 },
    ] },
    // 6. девушка из очереди видит его — кулер «булькает» — она бежит к выходу
    { a: x.girl - 0.1, b: x.man - 0.15, keys: [
      { t: x.girl - 0.1, p: [0.55, 1.75, -0.5], l: [1.6, 1.5, 0.75], fov: 42 },
      { t: x.also, p: [0.5, 1.75, -0.55], l: [1.75, 1.45, 0.6], fov: 38 },
      { t: x.man, p: [0.6, 1.8, -0.45], l: [3.6, 1.35, 1.5], fov: 46 },
    ] },
    // 7. мужик за тобой пожимает плечами
    { a: x.man - 0.15, b: x.what - 0.1, dir: -1, keys: [
      { t: x.man - 0.15, p: [-0.3, 1.8, 0.1], l: [0.75, 1.45, 1.55], fov: 52 },
      { t: x.what, p: [-0.2, 1.78, 0.3], l: [0.75, 1.45, 1.55], fov: 46 },
    ] },
    // 8. отъезд: ты один посреди кофейни — «Что, если…»
    { a: x.what - 0.1, b: end, keys: [
      { t: x.what - 0.1, p: [-0.6, 1.75, 1.6], l: [0.15, 1.45, -0.35], fov: 40 },
      { t: end, p: [-2.4, 2.8, 4.4], l: [0.2, 1.2, -0.6], fov: 48 },
    ] },
  ];
  return (
    <AbsoluteFill style={{ background: "#120d0a" }}>
      <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
      {shots.map((s, i) => (
        <Shot key={i} a={s.a} b={s.b} first={i === 0} last={i === shots.length - 1} dir={s.dir}>{(tt) => <Scene t={tt} keys={s.keys} />}</Shot>
      ))}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 90px rgba(0,0,0,0.55)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.1, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <Img src={staticFile("towers/grain.png")} style={{ position: "absolute", width: 2800, height: 1600, left: -(T.rnd(f) * 860), top: -(T.rnd(f + 1) * 500) }} />
      </AbsoluteFill>
      <Hud t={t} />
      <Counter t={t} />
      <Title t={t} />
      <Subs t={t} />
      <Sounds />
    </AbsoluteFill>
  );
};

// звуки — только на заметные действия, редко; музыки нет
const Sounds: React.FC = () => {
  const x = S();
  const s = (file: string, t: number, v: number, key: string) => <Sequence key={key} from={Math.max(0, fr(t))} layout="none"><Audio src={staticFile("salary/sfx/" + file)} volume={v} /></Sequence>;
  return (
    <>
      <Audio src={staticFile("whatif/probe/voice.mp3")} />
      {s("bell_01.ogg", x.enter - 0.3, 0.22, "door")}
      {s("splash_01.ogg", x.floor + 0.08, 0.3, "cup")}
      {s("slam_01.ogg", x.run + 1.0, 0.25, "staff")}
      {s("bell_01.ogg", x.also + 0.45, 0.2, "door2")}
    </>
  );
};
