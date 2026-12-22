// Четыре своих героя: парящий торс, крупная голова, кисти-«варежки» отдельно от тела.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

// ---------- геометрия ----------
// скруглённый ящик: вершины прижимаем к внутреннему ящику и выталкиваем по нормали
const rboxCache = new Map<string, THREE.BufferGeometry>();
export const rbox = (w: number, h: number, d: number, r: number) => {
  const key = [w, h, d, r].join("|");
  if (rboxCache.has(key)) return rboxCache.get(key)!;
  const g = new THREE.BoxGeometry(w, h, d, 12, 12, 12);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3(), c = new THREE.Vector3();
  const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(THREE.MathUtils.clamp(v.x, -ix, ix), THREE.MathUtils.clamp(v.y, -iy, iy), THREE.MathUtils.clamp(v.z, -iz, iz));
    const n = v.clone().sub(c).normalize().multiplyScalar(r);
    p.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z);
  }
  g.computeVertexNormals();
  rboxCache.set(key, g);
  return g;
};
// торс: тело вращения (плечи шире, низ уже, снизу ровный срез), слегка сплющен спереди-назад
const TORSO_PROF: [number, number][] = [[0, -0.62], [0.36, -0.62], [0.4, -0.56], [0.42, -0.3], [0.45, 0.05], [0.5, 0.3], [0.5, 0.42], [0.44, 0.52], [0.3, 0.6], [0.14, 0.63], [0, 0.63]];
export const torsoPts = new THREE.SplineCurve(TORSO_PROF.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40);
const torsoGeo = (() => {
  const g = new THREE.LatheGeometry(torsoPts, 48);
  g.scale(1, 1, 0.72);
  return g;
})();

const M: React.FC<{ c: string; r?: number; e?: number }> = ({ c, r = 0.7, e = 0 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0} emissive={c} emissiveIntensity={e} />
);

// ---------- внешность ----------
export type Look = {
  skin: string; hair: string; top: string; top2: string; inner?: string;
  topKind: "hoodie" | "bomber" | "denim" | "sweater";
  hairKind: "pony" | "bob" | "short" | "curly";
  hat?: "beanie" | "capBack" | "none"; hatC?: string;
  glasses?: "round" | "square"; glassC?: string;
  beard?: "mustache" | "stubble"; phones?: string;
  mouth?: "grin" | "open" | "smile" | "o" | "flat"; eyes?: "dot" | "happy" | "closed" | "wide";
  bald?: boolean; // волосы спрятаны под шлемом
  gaze?: [number, number]; // куда смотрят зрачки при eyes="wide" (-1..1)
};

const Eye: React.FC<{ x: number; kind: "dot" | "happy" | "closed" | "wide"; gaze?: [number, number] }> = ({ x, kind, gaze = [0, 0] }) =>
  kind === "wide" ? (
    <group position={[x, 0.06, 0]}>
      <mesh position={[0, 0, 0.29]} scale={[1, 1.25, 0.35]}><sphereGeometry args={[0.068, 20, 14]} /><M c="#f7f4ee" r={0.35} /></mesh>
      <mesh position={[gaze[0] * 0.03, gaze[1] * 0.04, 0.312]} scale={[1, 1.2, 0.5]}><sphereGeometry args={[0.032, 16, 12]} /><M c="#14131a" r={0.2} /></mesh>
      <mesh position={[gaze[0] * 0.03 + 0.012, gaze[1] * 0.04 + 0.016, 0.322]}><sphereGeometry args={[0.009, 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>
    </group>
  ) : kind === "closed" ? (
    <mesh position={[x, 0.035, 0.305]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.045, 0.012, 8, 20, Math.PI]} /><M c="#1b1a22" /></mesh>
  ) : kind === "dot" ? (
    <mesh position={[x, 0.06, 0.3]} scale={[1, 1.35, 0.5]}><sphereGeometry args={[0.042, 16, 12]} /><M c="#1b1a22" r={0.3} /></mesh>
  ) : (
    <mesh position={[x, 0.05, 0.305]} rotation={[0, 0, 0]}><torusGeometry args={[0.045, 0.013, 8, 20, Math.PI]} /><M c="#1b1a22" /></mesh>
  );

const Mouth: React.FC<{ kind: "grin" | "open" | "smile" | "o" | "flat" }> = ({ kind }) => {
  if (kind === "o") return <mesh position={[0, -0.11, 0.302]} scale={[0.8, 1.1, 1]}><circleGeometry args={[0.045, 20]} /><M c="#3a1c24" r={0.5} /></mesh>;
  if (kind === "flat") return <mesh position={[0, -0.1, 0.305]} geometry={rbox(0.1, 0.022, 0.02, 0.01)}><M c="#1b1a22" /></mesh>;
  if (kind === "smile") return <mesh position={[0, -0.1, 0.3]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.09, 0.015, 8, 24, Math.PI]} /><M c="#1b1a22" /></mesh>;
  // открытая улыбка: полукруг тёмный + язык
  const shape = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.12, 0); s.lineTo(0.12, 0); s.absarc(0, 0, 0.12, 0, -Math.PI, true); return s; }, []);
  const k = kind === "open" ? 1 : 0.75;
  return (
    <group position={[0, -0.08, 0.302]} scale={[k, kind === "open" ? 1 : 0.7, 1]}>
      <mesh><shapeGeometry args={[shape]} /><M c="#3a1c24" r={0.5} /></mesh>
      <mesh position={[0, -0.075, 0.002]} scale={[1, 0.5, 1]}><circleGeometry args={[0.06, 20]} /><M c="#e06a7a" /></mesh>
      <mesh position={[0, -0.012, 0.003]} scale={[1, 1, 1]}><planeGeometry args={[0.2, 0.025]} /><M c="#ffffff" /></mesh>
    </group>
  );
};

const Hair: React.FC<{ L: Look }> = ({ L }) => {
  const c = L.hair;
  switch (L.hairKind) {
    case "pony": return (
      <group>
        <mesh position={[0, 0.17, -0.02]} geometry={rbox(0.66, 0.3, 0.66, 0.14)}><M c={c} /></mesh>
        <mesh position={[0, 0.0, -0.12]} geometry={rbox(0.66, 0.5, 0.42, 0.16)}><M c={c} /></mesh>
        <mesh position={[0, 0.05, -0.42]} rotation={[0.5, 0, 0]} scale={[0.8, 1.6, 0.8]}><sphereGeometry args={[0.11, 16, 12]} /><M c={c} /></mesh>
        <mesh position={[0.17, 0.22, 0.27]} rotation={[0, 0, -0.5]} geometry={rbox(0.32, 0.12, 0.1, 0.05)}><M c={c} /></mesh>
      </group>);
    case "bob": return (
      <group>
        <mesh position={[0, 0.16, -0.02]} geometry={rbox(0.7, 0.32, 0.68, 0.15)}><M c={c} /></mesh>
        <mesh position={[-0.31, -0.05, 0.0]} geometry={rbox(0.12, 0.5, 0.6, 0.06)}><M c={c} /></mesh>
        <mesh position={[0.31, -0.05, 0.0]} geometry={rbox(0.12, 0.5, 0.6, 0.06)}><M c={c} /></mesh>
        <mesh position={[0, -0.02, -0.25]} geometry={rbox(0.7, 0.55, 0.2, 0.09)}><M c={c} /></mesh>
        <mesh position={[0.06, 0.22, 0.28]} geometry={rbox(0.56, 0.12, 0.1, 0.05)}><M c={c} /></mesh>
      </group>);
    case "short": return (
      <group>
        <mesh position={[0, 0.2, -0.03]} geometry={rbox(0.64, 0.22, 0.64, 0.1)}><M c={c} /></mesh>
        <mesh position={[0, 0.03, -0.2]} geometry={rbox(0.64, 0.35, 0.28, 0.12)}><M c={c} /></mesh>
      </group>);
    case "curly": return (
      <group>
        {Array.from({ length: 22 }, (_, i) => {
          const a = (i / 22) * Math.PI * 2, ring = i % 2;
          const x = Math.cos(a) * (0.3 - ring * 0.08), z = Math.sin(a) * (0.3 - ring * 0.08) - 0.04;
          if (z > 0.18 && Math.abs(x) < 0.25 && ring === 0) return null;
          return <mesh key={i} position={[x, 0.22 + ring * 0.08, z]}><icosahedronGeometry args={[0.11, 1]} /><M c={c} /></mesh>;
        })}
        <mesh position={[0, 0.3, -0.04]}><icosahedronGeometry args={[0.2, 1]} /><M c={c} /></mesh>
      </group>);
  }
};

const Hat: React.FC<{ L: Look }> = ({ L }) => {
  const c = L.hatC ?? "#333";
  if (L.hat === "beanie") return (
    <group position={[0, 0.25, -0.02]}>
      <mesh scale={[1, 0.75, 1]}><sphereGeometry args={[0.36, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={c} r={0.95} /></mesh>
      <mesh position={[0, 0.0, 0]} geometry={rbox(0.74, 0.13, 0.72, 0.06)}><M c={L.hatC ? shade(c, -0.15) : c} r={0.95} /></mesh>
      <mesh position={[0, 0.3, 0]}><icosahedronGeometry args={[0.08, 1]} /><M c="#f4efe6" r={1} /></mesh>
    </group>);
  if (L.hat === "capBack") return (
    <group position={[0, 0.26, -0.02]}>
      <mesh scale={[1, 0.62, 1]}><sphereGeometry args={[0.35, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={c} /></mesh>
      <mesh position={[0, 0.01, -0.4]} rotation={[-0.15, 0, 0]} geometry={rbox(0.42, 0.03, 0.26, 0.012)}><M c={shade(c, -0.2)} /></mesh>
      <mesh position={[0, 0.0, -0.22]}><torusGeometry args={[0.06, 0.02, 8, 16]} /><M c={shade(c, -0.2)} /></mesh>
    </group>);
  return null;
};

const Glasses: React.FC<{ L: Look }> = ({ L }) => {
  if (!L.glasses) return null;
  const c = L.glassC ?? "#222";
  const lens = (x: number) => L.glasses === "round"
    ? <mesh key={x} position={[x, 0.06, 0.32]}><torusGeometry args={[0.085, 0.014, 8, 28]} /><M c={c} /></mesh>
    : <mesh key={x} position={[x, 0.06, 0.32]} geometry={rbox(0.19, 0.13, 0.025, 0.012)}><meshStandardMaterial color={c} transparent opacity={0.85} /></mesh>;
  return (
    <group>
      {lens(-0.12)}{lens(0.12)}
      <mesh position={[0, 0.07, 0.325]}><boxGeometry args={[0.06, 0.016, 0.016]} /><M c={c} /></mesh>
    </group>);
};

const Phones: React.FC<{ c?: string }> = ({ c }) => !c ? null : (
  <group position={[0, 0.06, -0.01]}>
    <mesh rotation={[0, 0, 0]} position={[0, 0.17, 0]}><torusGeometry args={[0.36, 0.03, 8, 32, Math.PI]} /><M c="#2a2a33" /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.35, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.11, 0.11, 0.09, 24]} /><M c={c} /></mesh>)}
  </group>
);

const Beard: React.FC<{ L: Look }> = ({ L }) => {
  if (L.beard === "mustache") return (
    <group position={[0, -0.04, 0.31]}>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.06, 0, 0]} rotation={[0, 0, s * 0.35]} scale={[1.6, 0.6, 0.6]}><sphereGeometry args={[0.045, 14, 10]} /><M c={L.hair} /></mesh>)}
    </group>);
  if (L.beard === "stubble") return (
    <mesh position={[0, -0.17, 0.06]} geometry={rbox(0.6, 0.22, 0.5, 0.1)}><meshStandardMaterial color={L.hair} transparent opacity={0.35} /></mesh>);
  return null;
};

export const Head: React.FC<{ L: Look }> = ({ L }) => (
  <group>
    <mesh geometry={rbox(0.62, 0.66, 0.6, 0.22)}><M c={L.skin} r={0.6} /></mesh>
    {/* макушка закрыта волосами (иначе сверху видна кожа) */}
    {!L.bald && (!L.hat || L.hat === "none") && <mesh position={[0, 0.3, -0.02]} geometry={rbox(0.58, 0.12, 0.56, 0.055)}><M c={L.hair} /></mesh>}
    {/* уши */}
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.31, 0.0, 0]} scale={[0.5, 1, 0.8]}><sphereGeometry args={[0.07, 12, 10]} /><M c={shade(L.skin, -0.06)} /></mesh>)}
    {/* нос */}
    <mesh position={[0, -0.01, 0.31]} scale={[1, 1.1, 0.8]}><sphereGeometry args={[0.04, 12, 10]} /><M c={shade(L.skin, -0.05)} /></mesh>
    {/* щёки */}
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.2, -0.05, 0.285]} scale={[1, 0.6, 0.3]}><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial color="#ff7d7d" transparent opacity={0.35} /></mesh>)}
    <Eye key={"l" + L.eyes} x={-0.12} kind={L.eyes ?? "dot"} gaze={L.gaze} /><Eye key={"r" + L.eyes} x={0.12} kind={L.eyes ?? "dot"} gaze={L.gaze} />
    {/* брови (при испуге — выше и «домиком») */}
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.12, L.eyes === "wide" ? 0.2 : 0.16, 0.3]} rotation={[0, 0, L.eyes === "wide" ? s * -0.26 : s * -0.12]} geometry={rbox(0.11, 0.028, 0.02, 0.01)}><M c={shade(L.hair, -0.25)} /></mesh>)}
    <Mouth key={L.mouth ?? "grin"} kind={L.mouth ?? "grin"} />
    <Beard L={L} />
    {!L.bald && <Hair L={L} />}
    <Hat L={L} />
    <Glasses L={L} />
    <Phones c={L.phones} />
  </group>
);

// одежда
const Top: React.FC<{ L: Look }> = ({ L }) => {
  const zip = (
    <mesh position={[0, -0.02, 0.36]} geometry={rbox(0.03, 1.1, 0.02, 0.01)}><M c={L.top2} /></mesh>
  );
  return (
    <group>
      <mesh geometry={torsoGeo}><M c={L.top} r={0.85} /></mesh>
      {/* пояс внизу */}
      <mesh position={[0, -0.56, 0]} scale={[1, 1, 0.72]}><cylinderGeometry args={[0.39, 0.37, 0.12, 40]} /><M c={L.top2} r={0.9} /></mesh>
      {L.topKind === "hoodie" && <>
        {zip}
        {/* капюшон за шеей */}
        <mesh position={[0, 0.58, -0.2]} rotation={[0.3, 0, 0]}><torusGeometry args={[0.2, 0.08, 12, 28]} /><M c={shade(L.top, -0.08)} /></mesh>
        {/* шнурки */}
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.08, 0.3, 0.37]} rotation={[0.1, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.26, 8]} /><M c={L.top2} /></mesh>)}
        {/* карман-кенгуру */}
        <mesh position={[0, -0.32, 0.31]} rotation={[-0.06, 0, 0]} geometry={rbox(0.52, 0.22, 0.04, 0.02)}><M c={shade(L.top, -0.06)} /></mesh>
      </>}
      {L.topKind === "bomber" && <>
        {zip}
        <mesh position={[0, 0.56, 0]} scale={[1, 1, 0.8]}><torusGeometry args={[0.2, 0.05, 10, 28]} /><M c={L.top2} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.22, 0.15, 0.335]} rotation={[0, s * 0.35, 0]} geometry={rbox(0.12, 0.03, 0.02, 0.01)}><M c={L.top2} /></mesh>)}
        {/* нашивка */}
        <mesh position={[-0.2, 0.22, 0.33]} rotation={[0, -0.4, 0]}><circleGeometry args={[0.06, 20]} /><M c="#ffd23f" /></mesh>
      </>}
      {L.topKind === "denim" && <>
        {/* футболка в вырезе */}
        <mesh position={[0, 0.36, 0.335]} rotation={[-0.35, 0, Math.PI]}><circleGeometry args={[0.24, 3]} /><M c={L.inner ?? "#fff"} /></mesh>
        {/* лацканы */}
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.13, 0.32, 0.29]} rotation={[-0.3, s * 0.4, s * 0.5]} geometry={rbox(0.11, 0.3, 0.03, 0.012)}><M c={shade(L.top, -0.12)} /></mesh>)}
        {/* нагрудные карманы и швы */}
        {[-1, 1].map((s) => <mesh key={"p" + s} position={[s * 0.24, 0.03, 0.315]} rotation={[0, s * 0.42, 0]} geometry={rbox(0.15, 0.13, 0.02, 0.012)}><M c={shade(L.top, -0.12)} /></mesh>)}
        {[-1, 1].map((s) => <mesh key={"b" + s} position={[s * 0.1, -0.2, 0.33]} geometry={rbox(0.022, 0.06, 0.02, 0.008)}><M c={L.top2} /></mesh>)}
      </>}
      {L.topKind === "sweater" && <>
        {/* горло */}
        <mesh position={[0, 0.6, 0]} scale={[1, 1, 0.85]}><cylinderGeometry args={[0.2, 0.22, 0.12, 28]} /><M c={shade(L.top, -0.08)} /></mesh>
        {/* полосы-узор */}
        {[0.12, 0.02].map((y, i) => <mesh key={i} position={[0, y, 0]} scale={[1, 1, 0.72]}><cylinderGeometry args={[0.462 + y * 0.12, 0.458 + y * 0.12, 0.035, 48, 1, true]} /><M c={L.top2} /></mesh>)}
      </>}
    </group>
  );
};

// кисть-«варежка»
export const Hand: React.FC<{ L: Look; pose: "wave" | "thumb" | "point" | "rest" | "peace"; side: 1 | -1 }> = ({ L, pose, side }) => {
  const c = L.skin, cuff = L.topKind === "sweater" ? L.top : L.top2;
  return (
    <group scale={[side, 1, 1]}>
      <mesh geometry={rbox(0.17, 0.2, 0.09, 0.045)}><M c={c} r={0.6} /></mesh>
      {/* манжет */}
      <mesh position={[0, -0.13, 0]}><cylinderGeometry args={[0.08, 0.085, 0.07, 20]} /><M c={cuff} /></mesh>
      {/* большой палец */}
      <mesh position={[-0.1, pose === "thumb" ? 0.1 : 0.0, 0.01]} rotation={[0, 0, pose === "thumb" ? 0 : 0.6]} geometry={rbox(0.06, 0.13, 0.06, 0.028)}><M c={c} r={0.6} /></mesh>
      {/* пальцы */}
      {pose === "wave" && <mesh position={[0.01, 0.15, 0]} geometry={rbox(0.16, 0.14, 0.08, 0.04)}><M c={c} r={0.6} /></mesh>}
      {pose === "point" && <mesh position={[0.05, 0.16, 0]} geometry={rbox(0.05, 0.16, 0.05, 0.024)}><M c={c} r={0.6} /></mesh>}
      {pose === "peace" && [0.03, 0.08].map((x, i) => <mesh key={i} position={[x - 0.03, 0.17, 0]} rotation={[0, 0, (i - 0.5) * 0.35]} geometry={rbox(0.045, 0.17, 0.05, 0.022)}><M c={c} r={0.6} /></mesh>)}
    </group>
  );
};

export type Pose = {
  lh: [number, number, number]; rh: [number, number, number]; lr?: number; rr?: number;
  lp: "wave" | "thumb" | "point" | "rest" | "peace"; rp: "wave" | "thumb" | "point" | "rest" | "peace";
  headTilt?: number; headTurn?: number; headPitch?: number;
};

export const Avatar: React.FC<{ L: Look; P: Pose; t: number; ph?: number; still?: boolean }> = ({ L, P, t, ph = 0, still }) => {
  const bob = still ? 0 : Math.sin((t + ph) * 0.09) * 0.03;
  return (
    <group position={[0, bob, 0]}>
      <Top L={L} />
      <group position={[0, 1.08, 0.02]} scale={1.3} rotation={[P.headPitch ?? 0, P.headTurn ?? 0, P.headTilt ?? 0, "YXZ"]}><Head L={L} /></group>
      {/* шея */}
      <mesh position={[0, 0.66, 0]}><cylinderGeometry args={[0.11, 0.13, 0.12, 16]} /><M c={shade(L.skin, -0.08)} /></mesh>
      <group position={P.lh} rotation={[0, 0, P.lr ?? 0]}><Hand L={L} pose={P.lp} side={-1} /></group>
      <group position={P.rh} rotation={[0, 0, P.rr ?? 0]}><Hand L={L} pose={P.rp} side={1} /></group>
    </group>
  );
};

export function shade(hex: string, k: number) {
  const c = new THREE.Color(hex); const hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l + k, 0, 1)); return "#" + c.getHexString();
}

// ---------- наши четверо ----------
export const CAST: { L: Look; P: Pose }[] = [
  { // Мила: хвостик, жёлтая худи, наушники
    L: { skin: "#f3c9a4", hair: "#3b2a24", hairKind: "pony", top: "#f5b62a", top2: "#fff4d6", topKind: "hoodie", phones: "#3fc6c0", mouth: "open" },
    P: { lh: [-0.52, 0.0, 0.3], rh: [0.62, 1.15, 0.15], rr: -0.25, lp: "rest", rp: "wave" },
  },
  { // Тимур: шапка-бини, круглые очки, зелёный бомбер
    L: { skin: "#c88b5e", hair: "#1c1a1a", hairKind: "short", hat: "beanie", hatC: "#ef6b3a", glasses: "round", glassC: "#1c1c1c", top: "#2f8f5b", top2: "#f2efe4", topKind: "bomber", mouth: "grin", eyes: "happy" },
    P: { lh: [-0.55, 0.15, 0.35], rh: [0.52, 0.1, 0.38], lp: "rest", rp: "thumb", headTilt: -0.08 },
  },
  { // Ника: фиолетовое каре, джинсовка
    L: { skin: "#f6d3b8", hair: "#7b4fd6", hairKind: "bob", top: "#5d8fd6", top2: "#f2c14e", inner: "#ff6f91", topKind: "denim", glasses: "square", glassC: "#ff6f91", mouth: "smile" },
    P: { lh: [-0.5, 1.05, 0.3], rh: [0.55, -0.05, 0.3], lr: 0.2, lp: "peace", rp: "rest", headTilt: 0.1 },
  },
  { // Гоша: кепка задом, усы, красный свитер, кудри
    L: { skin: "#e8b08a", hair: "#a24b25", hairKind: "curly", hat: "none", beard: "mustache", top: "#d63f3f", top2: "#f6e7c8", topKind: "sweater", mouth: "open" },
    P: { lh: [-0.58, 0.1, 0.35], rh: [0.62, 0.55, 0.5], rr: -0.4, lp: "rest", rp: "point", headTurn: -0.15 },
  },
];

// ---------- комната ----------
const floorTex = () => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d")!;
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 4; j++) {
      const off = (i % 2) * 85, y = i * 64, sx = j * 170 + off - 85;
      const l = 58 + ((i * 7 + j * 13) % 5) * 2.5;
      x.fillStyle = `hsl(32, 55%, ${l}%)`; x.fillRect(sx, y, 170, 64);
      x.strokeStyle = "rgba(90,50,20,0.35)"; x.lineWidth = 3; x.strokeRect(sx, y, 170, 64);
      x.strokeStyle = "rgba(120,70,30,0.12)"; x.lineWidth = 2;
      for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(sx + 5, y + 14 + k * 16); x.bezierCurveTo(sx + 60, y + 10 + k * 16, sx + 110, y + 22 + k * 16, sx + 165, y + 14 + k * 16); x.stroke(); }
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

const Room: React.FC = () => {
  const tex = useMemo(floorTex, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]} receiveShadow><planeGeometry args={[30, 30]} /><meshStandardMaterial map={tex} roughness={0.55} /></mesh>
      {/* задняя стена */}
      <mesh position={[0, 3, -6]}><planeGeometry args={[30, 10]} /><M c="#f1e6d2" r={0.95} /></mesh>
      <mesh position={[0, -0.55, -5.95]}><boxGeometry args={[30, 0.7, 0.1]} /><M c="#3d8fd1" /></mesh>
      {/* большие окна */}
      {[-4.6, 4.6].map((x) => <group key={x} position={[x, 2.1, -5.9]}>
        <mesh><planeGeometry args={[3.6, 3.6]} /><meshStandardMaterial color="#bfe6f5" emissive="#bfe6f5" emissiveIntensity={0.6} /></mesh>
        {[-0.9, 0.9].map((xx) => <mesh key={xx} position={[xx, 0, 0.02]}><boxGeometry args={[0.08, 3.6, 0.05]} /><M c="#8a5a33" /></mesh>)}
        <mesh position={[0, 0, 0.02]}><boxGeometry args={[3.6, 0.08, 0.05]} /><M c="#8a5a33" /></mesh>
        {/* деревья за окном */}
        {[-1.1, 0.3, 1.3].map((xx, i) => <mesh key={i} position={[xx, -0.9 + i * 0.1, -0.05]}><circleGeometry args={[0.7, 20]} /><M c={["#7cc67a", "#5fb36b", "#8fd08a"][i]} e={0.2} /></mesh>)}
      </group>)}
      {/* балки */}
      {[-2.2, 2.2].map((x) => <mesh key={x} position={[x, 2, -5.7]}><boxGeometry args={[0.35, 8, 0.35]} /><M c="#7a4a2a" /></mesh>)}
      <mesh position={[0, 4.6, -5.6]}><boxGeometry args={[30, 0.35, 0.4]} /><M c="#7a4a2a" /></mesh>
      {/* наклонные балки потолка */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 6, 5.5, -3]} rotation={[0, 0, s * 0.5]}><boxGeometry args={[9, 0.35, 0.35]} /><M c="#7a4a2a" /></mesh>)}
      {/* стойка с неоновой фигурой (своё, не чужой логотип) */}
      <group position={[0, 1.6, -5.8]}>
        <mesh><boxGeometry args={[3.6, 2.4, 0.2]} /><M c="#2f7fc4" /></mesh>
        <mesh position={[0, 0.1, 0.12]}><torusGeometry args={[0.55, 0.1, 12, 40]} /><M c="#ffb347" e={0.6} /></mesh>
        <mesh position={[0, 0.1, 0.12]}><torusGeometry args={[0.25, 0.08, 12, 40]} /><M c="#ff6f91" e={0.6} /></mesh>
      </group>
      {/* боковые элементы: диван и растение */}
      <group position={[-5.4, -0.9, -3.6]}>
        <mesh position={[0, 0.35, 0]} geometry={rbox(2.6, 0.6, 1, 0.2)}><M c="#e8743b" /></mesh>
        <mesh position={[0, 0.85, -0.4]} geometry={rbox(2.6, 0.8, 0.3, 0.14)}><M c="#d9652e" /></mesh>
      </group>
      <group position={[5.2, -0.9, -3.8]}>
        <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.38, 0.3, 0.7, 20]} /><M c="#e9e1d2" /></mesh>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.3, 1.0 + (i % 2) * 0.35, Math.sin(i * 1.3) * 0.3]}><icosahedronGeometry args={[0.42, 0]} /><meshStandardMaterial color="#4faa5e" flatShading /></mesh>)}
      </group>
    </group>
  );
};

const Cam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0, 1.1, 4.7);
  camera.lookAt(0, 0.75, 0);
  return null;
};

export const Cast: React.FC = () => {
  const { width, height } = useVideoConfig();
  const t = useCurrentFrame();
  const spots: [number, number, number][] = [[-1.95, 0, -0.1], [-0.66, 0, 0.12], [0.66, 0, 0.12], [1.95, 0, -0.1]];
  return (
    <AbsoluteFill style={{ background: "#f1e6d2" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 52, near: 0.1, far: 100 }}>
        <Cam />
        <color attach="background" args={["#f1e6d2"]} />
        <fog attach="fog" args={["#f3e8d6", 8, 22]} />
        <hemisphereLight args={["#fff6e8", "#c89a6a", 1.4]} />
        <directionalLight position={[3, 6, 5]} intensity={1.8} color="#fff1dc" castShadow shadow-mapSize={[2048, 2048]} />
        <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#a8d4ff" />
        <Room />
        {CAST.map((c, i) => (
          <group key={i} position={spots[i]} rotation={[0, -spots[i][0] * 0.1, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.88, 0]}><circleGeometry args={[0.5, 32]} /><meshBasicMaterial color="#5a3414" transparent opacity={0.28} /></mesh>
            <Avatar L={c.L} P={c.P} t={t} ph={i * 17} />
          </group>
        ))}
      </ThreeCanvas>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 220px 40px rgba(60,30,10,0.35)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
