// «Wie lange überlebst du auf Io?» — ЧАСТЬ 4 (289.4–414.4 с озвучки): затмение, атмосфера падает снегом, полярное сияние, ток, тор, радиация, финал. Рендер: --gl=swangle
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { Cam, Glove, Gloves, IoLight, Label3D, OnCam, Planet, Plume, Rocks, StarSky, SunDisc, V, c01, glowTex, IoGround, ioH, lerp, onSphere, rnd, sm } from "./kit";
import { BIG, Dosimeter, IoSurface, JUP_DIR, Streaks, eye } from "./part1";
import { FallSnow, Wrist, useCanvasTex } from "./part2";
import { LK, LKR, LavaLake, lakeY } from "./part3";
import { DEATH, Shot, Sfx, ipc, linc, makePart } from "./shell";

const START = 289.4, END = 414.42;
const dirYP = (yaw: number, pitch: number) => V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
const JUP_YAW = Math.atan2(JUP_DIR.x, -JUP_DIR.z), JUP_PITCH = Math.asin(JUP_DIR.y);
const AUR = (jp: THREE.Vector3) => jp.clone().add(JUP_DIR.clone().multiplyScalar(-0.75).add(V(0, 0.66, 0)).normalize().multiplyScalar(2700));
const SUN_DIR = V(-0.6, 0.45, 0.4).normalize();
const SpaceLight: React.FC<{ dir?: THREE.Vector3; k?: number; amb?: number }> = ({ dir = V(-5, 2, 6), k = 3, amb = 0.06 }) => (
  <>
    <color attach="background" args={["#000"]} />
    <directionalLight position={dir.toArray()} intensity={k} color="#fff7ea" />
    <ambientLight intensity={amb} />
  </>
);
// поверхность Io при заданной яркости Солнца (затмение)
const DimSurface: React.FC<{ c: THREE.Vector3; k: number; jupDark?: number; aur?: number }> = ({ c, k, jupDark = 0, aur = 0 }) => {
  const jp = c.clone().add(JUP_DIR.clone().multiplyScalar(9000));
  return (
    <>
      <IoLight center={c} k={k} jup={0.35 * k + 0.05} />
      <StarSky center={c} k={0.55 + 0.3 * (1 - k)} />
      {k > 0.02 && <SunDisc pos={c.clone().add(SUN_DIR.clone().multiplyScalar(9000))} s={160 * (0.3 + 0.7 * k)} />}
      <Planet map="jupiter.jpg" pos={jp} r={2600} spin={0.4} tilt={0.05} emissive={0.04 * (1 - jupDark)} />
      {aur > 0 && <sprite position={AUR(jp)} scale={2600 * (0.85 + 0.15 * Math.sin(aur * 9))}><spriteMaterial map={glowTex()} color="#2bff95" transparent opacity={aur} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>}
      {aur > 0 && <sprite position={AUR(jp)} scale={900}><spriteMaterial map={glowTex()} color="#e8fff4" transparent opacity={aur} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>}
      <IoGround />
    </>
  );
};

// ---------- 1: вдруг темнеет ----------
const ShotDark: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-80, 0, 200);
  const p = eye(c.x, c.z);
  const k = 1 - sm(0.3, 2.2, t) * 0.92;
  return (
    <>
      <DimSurface c={c} k={k} />
      <Rocks center={c} R={50} n={200} seed={301} />
      <Rocks center={c} R={10} n={240} seed={311} r0={0.6} sz={0.12} />
      <Cam pos={p} look={p.clone().add(dirYP(lerp(-0.4, -0.1, sm(0, 2.3, t)), -0.15))} fov={62} />
      <Gloves f={f} l={V(-0.5, -0.6, -1.0)} r={V(0.5, -0.6, -1.02)} />
    </>
  );
};
// ---------- 2: Юпитер наползает на Солнце ----------
const ShotEclipse: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = sm(0.0, 2.0, t);
  const jx = lerp(-1.6, 0.0, k);
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={4000} k={0.6} />
      <SunDisc pos={V(0, 0, -100)} s={1.2} />
      <mesh position={[0, 0, -100.5]}><circleGeometry args={[0.55, 48]} /><meshBasicMaterial color="#fffaf0" toneMapped={false} /></mesh>
      <mesh position={[jx * 30, 0.3, -60]}><circleGeometry args={[14, 128]} /><meshBasicMaterial color="#060504" /></mesh>
      <mesh position={[jx * 30, 0.3, -60.1]}><ringGeometry args={[14, 14.35, 128]} /><meshBasicMaterial color="#ff8a3a" transparent opacity={0.9 * k} toneMapped={false} /></mesh>
      <sprite position={[jx * 30 + 0.0, 0.3, -60.2]} scale={31}><spriteMaterial map={glowTex()} color="#ff7a2a" transparent opacity={0.35 * k} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
      <Cam pos={V(0, 0, 0)} look={V(lerp(-8, 0, k), 0.2, -100)} fov={lerp(30, 70, sm(1.5, 2.2, t))} far={10000} />
    </>
  );
};
// ---------- 3: Io в тени Юпитера, 2 часа ----------
const ShotShadow: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const a = lerp(0.55, -0.55, t / 4.0);
  const io = V(Math.sin(a) * 4.5, 0, -Math.cos(a) * 4.5);
  const inSh = Math.abs(io.x) < 1.4 && io.z < 0;
  return (
    <>
      <SpaceLight dir={V(0, 0.5, 10)} k={2.6} amb={0.04} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" r={1.4} spin={1 + t * 0.1} glow="j" />
      <mesh position={[0, 0, -3.5]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.4, 1.35, 7, 48, 1, true]} /><meshBasicMaterial color="#000010" transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[4.5, 0.01, 6, 200]} /><meshBasicMaterial color="#FFD60A" transparent opacity={0.35} /></mesh>
      <group position={io}><Planet map="io.jpg" r={0.3} spin={a} /></group>
      <Label3D pos={io.clone().add(V(0, 0.55, 0))} text="Io" h={0.045} color="#FFD60A" />
      <Label3D pos={V(0, -0.9, 9)} text="☀ Sonne" o={0.85} h={0.04} color="#fff2c8" />
      <Cam pos={V(6.5, 7.5, 6)} look={V(0, 0, -2)} fov={45} near={0.01} />
      {inSh && null}
    </>
  );
};
// ---------- 4: ещё холоднее ----------
const ShotColder: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-80, 0, 200);
  const p = eye(c.x, c.z).add(V(Math.sin(f * 0.9) * 0.005, 0, 0));
  const temp = linc(t, [0.2, 2.0], [-130, -168]);
  return (
    <>
      <DimSurface c={c} k={0.06} jupDark={0.5} />
      <Rocks center={c} R={50} n={200} seed={301} />
      <Cam pos={p} look={p.clone().add(V(-0.15, -0.5, -1))} fov={50} roll={-0.03} />
      <Gloves f={f} l={V(-0.18, -0.42, -0.85)} lr={[1.3, 0.2, 1.2]} r={V(0.3, -0.5, -0.95)} rr={[0.9, -0.3, -0.2]} gr={0.35} />
      <OnCam offset={V(-0.08, -0.2, -0.78)} rot={[0.75, 0.15, 0.15]}>
        <Wrist draw={(g, W) => {
          g.font = "800 30px IceMont, sans-serif"; g.fillStyle = "#a9dcff"; g.textAlign = "left"; g.fillText("TEMPERATUR", 24, 47);
          g.font = "900 82px IceMont, sans-serif"; g.fillStyle = "#7fd0ff"; g.textAlign = "right"; g.fillText(`${Math.round(temp)}`, 235, 150);
          g.font = "800 40px IceMont, sans-serif"; g.fillText("°C", W - 18, 150);
        }} />
      </OnCam>
      <pointLight position={p.clone().add(V(0, -0.2, -0.6)).toArray()} intensity={0.6} distance={2} color="#9fd8ff" />
    </>
  );
};
// ---------- 5: воздух замерзает и падает снегом ----------
const Haze: React.FC<{ c: THREE.Vector3; k: number; h: number }> = ({ c, k, h }) => (
  <>
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[c.x, ioH(c.x, c.z) + 0.5 + i * h / 6, c.z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[400, 48]} /><meshBasicMaterial color="#9fc4ff" transparent opacity={0.035 * k} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
  </>
);
const ShotFreeze: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-120, 0, 120);
  const p = eye(c.x, c.z);
  const air = 1 - sm(3.2, 6.0, t);
  const snow = sm(3.5, 5.0, t);
  return (
    <>
      <DimSurface c={c} k={0.06} jupDark={0.5} />
      <Rocks center={c} R={50} n={200} seed={321} />
      <Haze c={c} k={air} h={lerp(25, 2, sm(3.2, 6.5, t))} />
      <FallSnow c={p} f={f} k={snow} n={300} />
      <Cam pos={p} look={p.clone().add(dirYP(0.3 - t * 0.03, lerp(0.25, -0.2, sm(2.5, 7, t))))} fov={62} />
      <Gloves f={f} l={V(-0.48, -0.6, -1.0)} r={V(0.45 - snow * 0.12, -0.6 + snow * 0.15, -1.0)} rr={[0.45 + snow * 0.5, -0.3, -0.35]} gl={0.2} gr={0.1} />
      <pointLight position={p.clone().add(V(0, 0, -1)).toArray()} intensity={0.5} distance={4} color="#a8d8ff" />
    </>
  );
};
// 5b: атмосфера Io оседает
const ShotCollapse: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = sm(0.2, 1.6, t);
  return (
    <>
      <SpaceLight dir={V(-6, 2, 7)} k={0.25} amb={0.05} />
      <StarSky r={4000} k={0.6} />
      <Planet map="io.jpg" r={1} spin={0.3 + t * 0.05} />
      <mesh scale={lerp(1.12, 1.005, k)}><sphereGeometry args={[1, 64, 32]} /><meshBasicMaterial color="#7fb0ff" transparent opacity={lerp(0.28, 0.05, k)} depthWrite={false} side={THREE.BackSide} /></mesh>
      <mesh scale={lerp(1.08, 1.003, k)}><sphereGeometry args={[1, 64, 32]} /><meshBasicMaterial color="#a8c8ff" transparent opacity={lerp(0.12, 0.02, k)} depthWrite={false} /></mesh>
      <Label3D pos={V(0, 1.35, 0)} text="Atmosphäre" o={ipc(t, [0.1, 0.4], [0, 1]) * (1 - ipc(t, [1.6, 1.9], [0, 1]))} h={0.07} color="#a8c8ff" />
      <Cam pos={V(0.4, 0.4, 3.2)} look={V(0, 0, 0)} fov={45} near={0.01} />
    </>
  );
};
// ---------- 6: полярное сияние на тёмном Юпитере ----------
const ShotAurora: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-160, 0, 60);
  const p = eye(c.x, c.z);
  return (
    <>
      <DimSurface c={c} k={0.05} jupDark={1} aur={sm(0.5, 2.0, t) * (0.75 + 0.25 * Math.sin(t * 4))} />
      <Rocks center={c} R={50} n={200} seed={331} />
      <Cam pos={p} look={p.clone().add(dirYP(JUP_YAW - 0.1, JUP_PITCH + lerp(-0.05, 0.12, sm(0, 5, t))))} fov={lerp(64, 46, sm(0, 5.5, t))} />
      <Gloves f={f} l={V(-0.5, -0.58, -1.0)} r={V(0.5, -0.58, -1.02)} gl={0.3} gr={0.3} />
    </>
  );
};
// ---------- 7: трубка тока Io–Юпитер ----------
const fieldArc = (from: THREE.Vector3, R: number, n = 40) => {
  // дуга силовой линии диполя от точки на экваторе (r=R) к полюсам Юпитера (r≈1)
  const pts: THREE.Vector3[] = [];
  const phi = Math.atan2(from.z, from.x);
  for (let i = 0; i <= n; i++) {
    const lat = lerp(-1, 1, i / n) * Math.acos(Math.sqrt(1.05 / R));
    const r = R * Math.cos(lat) ** 2;
    pts.push(V(Math.cos(phi) * r * Math.cos(lat), r * Math.sin(lat), Math.sin(phi) * r * Math.cos(lat)));
  }
  return pts;
};
const Tube: React.FC<{ pts: THREE.Vector3[]; color: string; op: number; w?: number }> = ({ pts, color, op, w = 0.02 }) => {
  const geo = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, w, 6, false), [pts, w]);
  return <mesh geometry={geo}><meshBasicMaterial color={color} transparent opacity={op} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>;
};
const IO_R = 5.9;
const ioPos = (a: number) => V(Math.cos(a) * IO_R, 0, Math.sin(a) * IO_R);
const ARC_IO = fieldArc(ioPos(0.4), IO_R);
const ShotCurrent: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const io = ioPos(0.4);
  const k = ipc(t, [0.3, 1.2], [0, 1]);
  return (
    <>
      <SpaceLight dir={V(4, 2, 8)} k={2.4} amb={0.06} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" r={1} spin={t * 0.2} glow="j" />
      <group position={io}><Planet map="io.jpg" r={0.18} spin={1} /></group>
      <Tube pts={ARC_IO} color="#7fe8ff" op={0.8 * k} w={0.03} />
      <Tube pts={ARC_IO} color="#ffffff" op={0.5 * k} w={0.008} />
      {Array.from({ length: 14 }, (_, i) => {
        const ph = ((t * 0.7 + i / 14) % 1);
        const idx = Math.floor(ph * (ARC_IO.length - 1));
        return <sprite key={i} position={ARC_IO[idx]} scale={0.25}><spriteMaterial map={glowTex()} color="#c8f6ff" transparent opacity={k} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>;
      })}
      {[ARC_IO[0], ARC_IO[ARC_IO.length - 1]].map((q, i) => <sprite key={i} position={q} scale={0.5 + 0.1 * Math.sin(t * 8)}><spriteMaterial map={glowTex()} color="#8affc8" transparent opacity={k} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>)}
      <Cam pos={V(lerp(3, 5, sm(0, 7, t)), lerp(3.5, 2.5, sm(0, 7, t)), lerp(9, 8, sm(0, 7, t)))} look={V(2.5, 0, 1)} fov={45} near={0.01} />
    </>
  );
};
// ---------- 8: ты в «цепи» — разряды вокруг ----------
const Bolts: React.FC<{ c: THREE.Vector3; f: number; k: number }> = ({ c, f, k }) => (
  <>
    {Array.from({ length: 10 }, (_, i) => {
      const L = 12 + Math.floor(rnd(i, 1) * 10), ph = ((f + rnd(i, 2) * L) % L) / L;
      const pts: THREE.Vector3[] = []; const x0 = (rnd(i + Math.floor(f / L), 3) - 0.5) * 30, z0 = -6 - rnd(i, 4) * 20;
      for (let j = 0; j < 10; j++) pts.push(c.clone().add(V(x0 + (rnd(i * 31 + j + Math.floor(f / 3), 5) - 0.5) * 1.4, 30 - j * 3.3, z0)));
      const op = k * Math.max(0, 1 - ph * 2.5);
      return op > 0.01 ? <Tube key={i + "_" + Math.floor(f / 3)} pts={pts} color="#9fe8ff" op={op} w={0.05} /> : null;
    })}
  </>
);
const ShotCircuit: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-160, 0, 60);
  const p = eye(c.x, c.z);
  return (
    <>
      <DimSurface c={c} k={0.05} jupDark={1} aur={0.7} />
      <Rocks center={c} R={50} n={200} seed={331} />
      <Bolts c={V(c.x, ioH(c.x, c.z), c.z)} f={f} k={sm(0.2, 0.8, t)} />
      <Cam pos={p} look={p.clone().add(dirYP(lerp(-0.5, 0.4, sm(0, 3.4, t)), 0.25))} fov={66} roll={Math.sin(t * 1.2) * 0.03} />
      <Gloves f={f} l={V(-0.48, -0.55, -1.0)} r={V(0.48, -0.55, -1.02)} gl={0.5} gr={0.5} />
    </>
  );
};
// ---------- 9: Io теряет тонну газа в секунду ----------
const ShotLoss: React.FC<{ f: number; t: number }> = ({ f, t }) => (
  <>
    <SpaceLight dir={V(-6, 2, 7)} k={2.6} amb={0.05} />
    <StarSky r={4000} k={0.5} />
    <Planet map="io.jpg" r={1} spin={0.5 + t * 0.05} />
    {Array.from({ length: 260 }, (_, i) => {
      const L = 70 + rnd(i, 1) * 40, ph = ((f + rnd(i, 2) * L) % L) / L;
      const d = onSphere((rnd(i, 3) - 0.5) * 140, rnd(i, 4) * 360, 1);
      const q = d.clone().multiplyScalar(1.02 + ph * 1.6).add(V(-ph * ph * 2.6, 0, 0));
      return <sprite key={i} position={q} scale={0.05 + ph * 0.08}><spriteMaterial map={glowTex()} color={i % 3 ? "#ffd27a" : "#ff9ad0"} transparent opacity={0.7 * Math.sin(ph * Math.PI) * sm(0, 1, t)} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>;
    })}
    <Cam pos={V(lerp(0.5, -0.4, sm(0, 5, t)), 0.6, lerp(3.4, 4.2, sm(0, 5, t)))} look={V(-0.4, 0, 0)} fov={45} near={0.01} />
  </>
);
// ---------- 10: светящийся тор вокруг Юпитера ----------
const ShotTorus: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = sm(0.2, 2.0, t);
  const d = lerp(10, 17, sm(0, 8, t));
  const a = 0.5 + t * 0.06;
  return (
    <>
      <SpaceLight dir={V(-6, 2, 7)} k={2.4} amb={0.05} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" r={1} spin={t * 0.15} glow="j" />
      {[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[IO_R, 0.35 + i * 0.28, 24, 200]} /><meshBasicMaterial color={i < 2 ? "#ff6ad0" : "#9a7aff"} transparent opacity={k * (0.075 - i * 0.015)} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
      <group position={ioPos(t * 0.3)}><Planet map="io.jpg" r={0.16} spin={1} /></group>
      <Label3D pos={V(0, 1.9, -IO_R)} text="Ring aus Schwefel & Sauerstoff" o={ipc(t, [2.0, 2.5], [0, 1])} h={0.055} color="#ffb0e4" />
      <Cam pos={V(Math.sin(a) * d, d * 0.42, Math.cos(a) * d)} look={V(0, -0.5, 0)} fov={45} near={0.01} />
    </>
  );
};
// ---------- 11: «настоящая опасность» — не лава, не холод ----------
const ShotDanger: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-60, 0, 180);
  const p = eye(c.x, c.z);
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={200} seed={341} />
      <Cam pos={p} look={p.clone().add(dirYP(JUP_YAW - 0.35, lerp(0.05, JUP_PITCH - 0.1, sm(0, 2.8, t))))} fov={lerp(60, 52, sm(0, 2.8, t))} />
      <Gloves f={f} l={V(-0.5, -0.6, -1.0)} r={V(0.5, -0.6, -1.02)} />
    </>
  );
};
const ShotNotLava: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const y0 = lakeY();
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky center={LK} />
      <LavaLake c={V(LK.x, y0, LK.z)} r={LKR} t={60 + t} sc={0.08} crack={1.3} />
      <Cam pos={V(LK.x + 20 - t * 6, y0 + 14, LK.z + 50)} look={V(LK.x, y0, LK.z)} fov={50} />
    </>
  );
};
const ShotNotCold: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(200, 0, 40);
  const p = eye(c.x, c.z - 1);
  return (
    <>
      <DimSurface c={c} k={0.15} />
      <FallSnow c={p} f={f} k={1} n={260} />
      <Cam pos={p} look={p.clone().add(dirYP(0.2 + t * 0.1, -0.3))} fov={60} />
      <Gloves f={f} l={V(-0.5, -0.6, -1.0)} r={V(0.5, -0.6, -1.02)} />
    </>
  );
};
const ShotInvisible: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-60, 0, 180);
  const p = eye(c.x, c.z);
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={200} seed={341} />
      <Streaks f={f} c={p} k={0.25 * sm(1.5, 3.0, t)} n={50} />
      <Cam pos={p} look={p.clone().add(dirYP(JUP_YAW + lerp(0.8, 0.5, sm(0, 3.7, t)), 0.05))} fov={60} />
      <Gloves f={f} l={V(-0.5, -0.6, -1.0)} r={V(0.5, -0.6, -1.02)} />
    </>
  );
};
// ---------- 12: магнитное поле, частицы на почти световой скорости ----------
const FIELD = [2.0, 3.0, 4.2, IO_R, 8, 11, 15].flatMap((R) => [0, 1, 2, 3, 4, 5].map((j) => fieldArc(V(Math.cos(j * Math.PI / 3), 0, Math.sin(j * Math.PI / 3)).multiplyScalar(R), R)));
const ShotField: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = ipc(t, [0.2, 1.5], [0, 1]);
  const fast = sm(3.0, 4.0, t);
  const d = lerp(22, 30, sm(0, 8, t));
  return (
    <>
      <SpaceLight dir={V(-6, 2, 7)} k={2.4} amb={0.05} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" r={1} spin={t * 0.15} glow="j" />
      {FIELD.map((pts, i) => <Tube key={i} pts={pts} color="#6fa8ff" op={0.28 * k} w={0.03} />)}
      {fast > 0 && FIELD.map((pts, i) => {
        const ph = ((t * (0.4 + 1.6 * fast) + rnd(i, 1)) % 1);
        const idx = Math.floor(ph * (pts.length - 1));
        return <sprite key={"p" + i} position={pts[idx]} scale={0.6}><spriteMaterial map={glowTex()} color="#ffffff" transparent opacity={fast} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>;
      })}
      <Cam pos={V(Math.sin(0.4 + t * 0.05) * d, d * 0.25, Math.cos(0.4 + t * 0.05) * d)} look={V(0, 0, 0)} fov={45} near={0.01} />
    </>
  );
};
// ---------- 13: Io — посреди пояса радиации ----------
const ShotBelt: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const io = ioPos(0.9);
  const k = sm(0, 3.2, t);
  const cam = V(9, 4, 12).lerp(io.clone().add(V(0.6, 0.25, 1.2)), k);
  return (
    <>
      <SpaceLight dir={V(-6, 2, 7)} k={2.4} amb={0.05} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" r={1} spin={t * 0.15} glow="j" />
      {[0, 1, 2].map((i) => <mesh key={i} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[IO_R, 1.6 + i * 0.8, 24, 200]} /><meshBasicMaterial color="#ff3b3b" transparent opacity={0.014} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
      <group position={io}><Planet map="io.jpg" r={0.18} spin={1} /></group>
      <Streaks f={f} c={io.clone().add(V(0, -2.5, 3))} k={k} n={60} />
      <Label3D pos={V(0, 3.4, -IO_R)} text="Strahlengürtel" o={ipc(t, [0.4, 0.9], [0, 1]) * (1 - k)} h={0.06} color="#ff6a6a" />
      <Cam pos={cam} look={V(0, 0, 0).lerp(io, k)} fov={45} near={0.01} />
    </>
  );
};
// ---------- 14: скафандр не спасает — частицы прошивают перчатку ----------
const ShotThrough: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-60, 0, 180);
  const p = eye(c.x, c.z);
  const look = p.clone().add(V(0, -0.35, -1));
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={200} seed={351} />
      <Cam pos={p} look={look} fov={50} />
      <Gloves f={f} l={V(-0.46, -0.52, -1.0)} r={V(0.46, -0.52, -1.02)} gl={0.15} gr={0.15} />
      <Streaks f={f} c={p.clone().add(V(0, -2.2, 2.6))} k={sm(2.8, 3.6, t)} n={90} />
    </>
  );
};
// ---------- 15: 15 000 рентгеновских снимков в час ----------
const XRay: React.FC<{ i: number }> = ({ i }) => {
  const { g, t } = useCanvasTex(256, 320);
  if (!(t as unknown as { _d?: boolean })._d) {
    g.fillStyle = "#0b1a2a"; g.fillRect(0, 0, 256, 320);
    g.strokeStyle = "rgba(200,230,255,0.85)"; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath(); g.moveTo(128, 40); g.lineTo(128, 290); g.stroke();
    for (let k = 0; k < 7; k++) { const y = 80 + k * 26; g.beginPath(); g.ellipse(128, y, 70 - k * 2, 16, 0, Math.PI * 0.05, Math.PI * 0.95); g.stroke(); }
    g.beginPath(); g.ellipse(128, 300, 60, 18, 0, Math.PI, 0); g.stroke();
    (t as unknown as { _d?: boolean })._d = true; t.needsUpdate = true;
  }
  void i;
  return <mesh><planeGeometry args={[0.8, 1.0]} /><meshBasicMaterial map={t} toneMapped={false} side={THREE.DoubleSide} /></mesh>;
};
const ShotXRay: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const n = Math.floor(linc(t, [0.2, 4.6], [1, 60]));
  return (
    <>
      <color attach="background" args={["#020408"]} />
      <ambientLight intensity={1} />
      {Array.from({ length: n }, (_, i) => {
        const age = t - (0.2 + i * 4.4 / 60); const fall = c01(age * 3);
        return <group key={i} position={[(rnd(i, 1) - 0.5) * 0.6, lerp(2.5, -0.9 + i * 0.012, sm(0, 1, fall)), (rnd(i, 2) - 0.5) * 0.3]} rotation={[-Math.PI / 2 + 0.05, 0, (rnd(i, 3) - 0.5) * 0.8]}><XRay i={i} /></group>;
      })}
      <pointLight position={[0, 2, 2]} intensity={2} distance={8} color="#9fd0ff" />
      <Cam pos={V(Math.sin(t * 0.1) * 0.6, 1.2, 2.4)} look={V(0, -0.6, 0)} fov={45} near={0.01} />
    </>
  );
};
// ---------- 17: дозиметр пищит всё чаще ----------
const ShotDosimeter: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-60, 0, 180);
  const p = eye(c.x, c.z);
  const v = lerp(4.8, 5.4, t / 2.6);
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={40} n={160} seed={361} />
      <Cam pos={p} look={p.clone().add(V(-0.2, -0.55, -1))} fov={44} roll={-0.04 + Math.sin(f * 0.7) * 0.004} />
      <Gloves f={f} l={V(-0.18, -0.42, -0.85)} lr={[1.3, 0.2, 1.2]} r={V(0.3, -0.5, -0.95)} rr={[0.9, -0.3, -0.2]} gr={0.35} />
      <OnCam offset={V(-0.08, -0.2, -0.78)} rot={[0.75, 0.15, 0.15]}><Dosimeter v={v} f={f * (1 + t)} /></OnCam>
      <Streaks f={f} c={p} k={0.8} n={70} />
    </>
  );
};
// ---------- 18: тошнит, кружится голова ----------
const ShotDizzy: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-30, 0, 160);
  const w = sm(0.3, 2.5, t);
  const p = eye(c.x, c.z).add(V(Math.sin(t * 1.3) * 0.12 * w, -0.1 * w, 0));
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={200} seed={371} />
      <Cam pos={p} look={p.clone().add(dirYP(JUP_YAW - 0.6 + Math.sin(t * 0.9) * 0.35 * w, -0.1 + Math.sin(t * 1.1) * 0.12 * w))} fov={62 + Math.sin(t * 1.7) * 4 * w} roll={Math.sin(t * 0.8) * 0.18 * w} />
      <Gloves f={f} l={V(-0.48, -0.58 - w * 0.06, -1.0)} r={V(0.48, -0.58 - w * 0.06, -1.02)} gl={0.4} gr={0.4} />
    </>
  );
};
// ---------- 19–20: 4 часа. Ещё идёшь, смотришь на Юпитер… ----------
const ShotLast: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(40, 0, 260);
  const walk = Math.min(t, 3.5);
  const p = eye(c.x, c.z - walk * 0.6).add(V(0, Math.abs(Math.sin(t * 1.6)) * 0.035 * (1 - sm(3.5, 4.2, t)), 0));
  const pitch = lerp(-0.15, JUP_PITCH - 0.02, sm(3.4, 6.0, t));
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={200} seed={381} />
      <Rocks center={c} R={10} n={240} seed={391} r0={0.6} sz={0.12} />
      <Cam pos={p} look={p.clone().add(dirYP(lerp(JUP_YAW - 0.6, JUP_YAW - 0.05, sm(3.0, 6.0, t)), pitch))} fov={lerp(62, 55, sm(3, 7, t))} roll={Math.sin(t * 0.7) * 0.03} />
      <Gloves f={f} l={V(-0.5, -0.6, -1.0)} r={V(0.5, -0.6, -1.02)} />
    </>
  );
};
// ---------- 21: Juno пролетает у Io; электроника в титановом сейфе ----------
const Juno: React.FC<{ pos: THREE.Vector3; rot?: [number, number, number]; s?: number; vault?: number }> = ({ pos, rot = [0, 0, 0], s = 1, vault = 0 }) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh><cylinderGeometry args={[0.6, 0.6, 0.5, 6]} /><meshStandardMaterial color="#b8b8be" metalness={0.6} roughness={0.35} transparent opacity={1 - 0.65 * vault} /></mesh>
    <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.55, 0.3, 0.2, 24]} /><meshStandardMaterial color="#efefe8" /></mesh>
    {[0, 1, 2].map((i) => (
      <group key={i} rotation={[0, i * Math.PI * 2 / 3, 0]}>
        <mesh position={[2.4, 0, 0]}><boxGeometry args={[4.0, 0.04, 0.9]} /><meshStandardMaterial color="#1a2a5a" metalness={0.4} roughness={0.3} emissive="#0a1430" /></mesh>
        {[0, 1, 2, 3].map((j) => <mesh key={j} position={[0.9 + j * 1.0, 0.025, 0]}><boxGeometry args={[0.02, 0.01, 0.92]} /><meshBasicMaterial color="#aab4c8" /></mesh>)}
      </group>
    ))}
    {vault > 0 && <>
      <mesh><boxGeometry args={[0.55, 0.36, 0.55]} /><meshStandardMaterial color="#9aa0a8" metalness={0.9} roughness={0.25} emissive="#FFD60A" emissiveIntensity={0.25 * vault} /></mesh>
      <mesh><boxGeometry args={[0.35, 0.2, 0.35]} /><meshStandardMaterial color="#2a8a4a" emissive="#1a5a2a" /></mesh>
    </>}
  </group>
);
const ShotJuno: React.FC<{ f: number; t: number }> = ({ f, t }) => (
  <>
    <SpaceLight dir={V(-6, 3, 7)} k={2.8} amb={0.08} />
    <StarSky r={4000} k={0.5} />
    <Planet map="jupiter.jpg" pos={V(-80, 10, -200)} r={70} spin={1} glow="j" />
    <Planet map="io.jpg" pos={V(6, -3, -30)} r={7} spin={1.2 + t * 0.02} />
    <Juno pos={V(lerp(-7, 3, t / 6), lerp(0.6, -0.2, t / 6), lerp(-4, -9, t / 6))} rot={[0.35, t * 0.5, 0.15]} s={0.55} />
    <Label3D pos={V(lerp(-7, 3, t / 6), lerp(2.0, 1.2, t / 6), lerp(-4, -9, t / 6))} text="Juno" o={ipc(t, [0.4, 0.8], [0, 1])} h={0.06} />
    <Cam pos={V(lerp(-4, 1, t / 6), 1.4, 5)} look={V(lerp(-4, 2, t / 6), 0, -7)} fov={45} near={0.01} far={10000} />
  </>
);
const ShotVault: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = sm(0.6, 2.0, t);
  const a = 0.6 + t * 0.25;
  return (
    <>
      <SpaceLight dir={V(-4, 5, 6)} k={2.6} amb={0.2} />
      <StarSky r={4000} k={0.5} />
      <Juno pos={V(0, 0, 0)} rot={[0.3, 0, 0.1]} s={1} vault={k} />
      <Streaks f={f} c={V(0, -2.5, 3)} k={0.6} n={50} />
      <Label3D pos={V(0, 1.0, 0)} text="Titan-Tresor" o={ipc(t, [1.4, 1.9], [0, 1])} h={0.065} color="#FFD60A" />
      <Cam pos={V(Math.sin(a) * lerp(6, 2.6, k), lerp(2.5, 1.2, k), Math.cos(a) * lerp(6, 2.6, k))} look={V(0, 0, 0)} fov={45} near={0.01} />
    </>
  );
};
// ---------- 22: финальное табло ----------
const ShotBoard: React.FC<{ f: number; t: number }> = ({ f, t }) => <IoSurfaceDusk t={t} />;
const IoSurfaceDusk: React.FC<{ t: number }> = ({ t }) => {
  const c = V(40, 0, 260);
  const p = eye(c.x, c.z - 2.1).add(V(0, 0.4 + t * 0.15, t * 0.3));
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={200} seed={381} />
      <Cam pos={p} look={p.clone().add(dirYP(JUP_YAW - 0.05, JUP_PITCH - 0.05))} fov={55} />
    </>
  );
};
const Board: React.FC<{ vs: number }> = ({ vs }) => {
  const o = ipc(vs, [394.8, 395.4], [0, 1]);
  const row = (k: number) => ipc(vs, [395.0 + k * 0.6, 395.5 + k * 0.6], [0, 1]);
  const card = (k: number, title: string, val: string, sub: string, col: string) => (
    <div style={{ opacity: row(k), transform: `translateY(${(1 - row(k)) * 30}px)`, background: "rgba(10,14,22,0.88)", border: `5px solid ${col}`, borderRadius: 26, padding: "26px 44px", width: 640, textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
      <div style={{ fontFamily: "IceMont", fontWeight: 800, fontSize: 40, letterSpacing: 6, color: col }}>{title}</div>
      <div style={{ fontFamily: "IceMont", fontWeight: 900, fontSize: 110, color: "white", fontVariantNumeric: "tabular-nums" }}>{val}</div>
      <div style={{ fontFamily: "IceMont", fontWeight: 700, fontSize: 34, color: "#cfd6e0" }}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: o, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", gap: 70, flexDirection: "row" }}>
      {card(0, "DU", "4:00:00", "dann tödliche Dosis", "#FFD60A")}
      <div style={{ fontFamily: "IceMont", fontWeight: 900, fontSize: 90, color: "white", opacity: row(1) }}>VS</div>
      {card(2, "RAUMSONDE JUNO", "Titan", "1 cm dicker Tresor", "#7cc8f2")}
    </AbsoluteFill>
  );
};

// ---------- монтаж ----------
const tS = (at: number, R: React.FC<{ f: number; t: number }>, visor?: boolean): Shot => ({ at, visor, r: (f, vs) => <R f={f} t={vs - at} /> });
const SHOTS: Shot[] = [
  tS(289.4, ShotDark, true),
  tS(291.75, ShotEclipse),
  tS(293.95, ShotShadow),
  tS(298.0, ShotColder, true),
  tS(300.35, ShotFreeze, true),
  tS(308.65, ShotCollapse),
  tS(310.55, ShotAurora, true),
  tS(316.2, ShotCurrent),
  tS(323.1, ShotCircuit, true),
  tS(326.45, ShotLoss),
  tS(331.35, ShotTorus),
  tS(339.5, ShotDanger, true),
  tS(342.4, ShotNotLava),
  tS(343.55, ShotNotCold, true),
  tS(344.6, ShotInvisible, true),
  tS(348.3, ShotField),
  tS(356.4, ShotBelt),
  tS(359.65, ShotThrough, true),
  tS(364.9, ShotXRay),
  tS(370.4, ShotDosimeterYear, true),
  tS(375.0, ShotDosimeter, true),
  tS(377.55, ShotDizzy, true),
  tS(381.2, ShotLast, true),
  tS(394.65, ShotBoard),
  tS(398.3, ShotJuno),
  tS(404.35, ShotVault),
  tS(410.0, ShotBoard),
];
function ShotDosimeterYear({ f, t }: { f: number; t: number }) {
  const c = V(-60, 0, 180);
  const p = eye(c.x, c.z);
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={40} n={160} seed={361} />
      <Cam pos={p} look={p.clone().add(V(-0.2, -0.55, -1))} fov={48} roll={-0.04} />
      <Gloves f={f} l={V(-0.18, -0.42, -0.85)} lr={[1.3, 0.2, 1.2]} r={V(0.3, -0.5, -0.95)} rr={[0.9, -0.3, -0.2]} gr={0.35} />
      <OnCam offset={V(-0.08, -0.2, -0.78)} rot={[0.75, 0.15, 0.15]}>
        <Wrist draw={(g, W) => {
          const s = Math.min(10, t * 2.3);
          g.font = "800 30px IceMont, sans-serif"; g.fillStyle = "#ffb3b3"; g.textAlign = "left"; g.fillText("DOSIS", 24, 47);
          g.font = "900 70px IceMont, sans-serif"; g.fillStyle = "#ff5050"; g.textAlign = "right"; g.fillText(`${s.toFixed(1).replace(".", ",")} s`, W - 20, 145);
        }} />
      </OnCam>
    </>
  );
}
const SFX: Sfx[] = [
  { at: 289.5, src: "ameise/sfx/whoosh_deep.mp3", vol: 0.25, len: 90 },
  { at: 298.0, src: "ameise/sfx/wind_cold.mp3", vol: 0.2, len: 300 },
  { at: 310.55, src: "ameise/sfx/breath.mp3", vol: 0.2, len: 120 },
  { at: 316.2, src: "tiefsee/sfx/hiss.mp3", vol: 0.15, len: 200 },
  { at: 323.1, src: "ameise/sfx/thunder.mp3", vol: 0.25, len: 100 },
  { at: 339.5, src: "ameise/sfx/heart.mp3", vol: 0.3, len: 250 },
  { at: 342.4, src: "tiefsee/sfx/hiss.mp3", vol: 0.2, len: 35 },
  { at: 348.3, src: "ameise/sfx/whoosh_deep.mp3", vol: 0.25, len: 90 },
  { at: 359.65, src: "io/sfx/geiger.mp3", vol: 0.15, len: 160 },
  { at: 364.9, src: "tiefsee/sfx/switch.mp3", vol: 0.2, len: 30 },
  { at: 370.4, src: "io/sfx/geiger.mp3", vol: 0.25, len: 140 },
  { at: 375.0, src: "io/sfx/geiger.mp3", vol: 0.4, len: 80 },
  { at: 375.0, src: "io/sfx/beep.mp3", vol: 0.3, len: 80 },
  { at: 377.55, src: "ameise/sfx/heart.mp3", vol: 0.35, len: 200 },
  { at: 384.3, src: "io/sfx/beep.mp3", vol: 0.35, len: 40 },
  { at: 394.65, src: "ameise/sfx/whoosh.mp3", vol: 0.2, len: 40 },
  { at: 398.3, src: "ameise/sfx/whoosh_deep.mp3", vol: 0.2, len: 90 },
  { at: 410.0, src: "ameise/sfx/whoosh.mp3", vol: 0.2, len: 40 },
];
const overlay = (f: number, vs: number) => (
  <>
    {vs >= 293.95 && vs < 298.0 && <div style={{ ...BIG, top: 70, fontSize: 110, opacity: ipc(vs, [295.0, 295.4, 297.6, 298.0], [0, 1, 1, 0]) }}>≈ 2 <span style={{ fontSize: 70 }}>Stunden</span></div>}
    {vs >= 316.2 && vs < 323.1 && <div style={{ ...BIG, top: 70, fontSize: 104, opacity: ipc(vs, [321.4, 321.8, 322.7, 323.1], [0, 1, 1, 0]) }}>{Math.round(linc(vs, [321.5, 322.6], [0, 3])).toLocaleString("de-DE")} <span style={{ fontSize: 70 }}>Mio. Ampere</span></div>}
    {vs >= 326.45 && vs < 331.35 && <div style={{ ...BIG, top: 70, fontSize: 104, opacity: ipc(vs, [327.5, 327.9, 330.9, 331.3], [0, 1, 1, 0]) }}>1 Tonne <span style={{ fontSize: 70 }}>/ Sekunde</span></div>}
    {vs >= 364.9 && vs < 370.4 && <div style={{ ...BIG, top: 150, fontSize: 90, opacity: ipc(vs, [365.0, 365.3, 370.0, 370.4], [0, 1, 1, 0]) }}>{Math.round(linc(vs, [365.1, 369.5], [0, 15000])).toLocaleString("de-DE")} <br /><span style={{ fontSize: 56 }}>Röntgenbilder pro Stunde</span></div>}
    {vs >= 370.4 && vs < 375.0 && <div style={{ ...BIG, top: 150, fontSize: 84, opacity: ipc(vs, [371.2, 371.6, 374.6, 375.0], [0, 1, 1, 0]) }}>10 Sekunden hier<br />= <span style={{ color: "#FFD60A" }}>1 Jahr</span> zu Hause</div>}
    {vs >= 377.55 && vs < 381.3 && <AbsoluteFill style={{ background: `rgba(120,140,60,${0.12 * ipc(vs, [377.6, 379, 380.8, 381.2], [0, 1, 1, 0])})`, mixBlendMode: "multiply" }} />}
    {vs >= 381.2 && vs < 384.4 && <div style={{ ...BIG, top: 700, fontSize: 92, opacity: ipc(vs, [381.3, 381.7, 384.0, 384.4], [0, 1, 1, 0]) }}>WIE LANGE ÜBERLEBST DU<br /><span style={{ color: "#FFD60A", fontSize: 130 }}>AUF IO?</span></div>}
    {vs >= DEATH && vs < 394.65 && <AbsoluteFill style={{ backdropFilter: `grayscale(${ipc(vs, [391.8, 393.6], [0, 1])})` }} />}
    {vs >= DEATH && vs < 394.65 && <AbsoluteFill style={{ background: "#000", opacity: 0.3 * ipc(vs, [392.4, 394.6], [0, 1]) }} />}
    {vs >= DEATH && vs < 388.0 && <div style={{ ...BIG, top: 380, fontSize: 200, color: "#ff4040", opacity: ipc(vs, [384.4, 384.8, 387.6, 388.0], [0, 1, 1, 0]) }}>4:00:00</div>}
    {vs >= 394.65 && vs < 398.3 && <Board vs={vs} />}
    {vs >= 410.0 && <Board vs={vs - 410.0 + 396.4} />}
    {vs >= 411.8 && <div style={{ ...BIG, top: 900, fontSize: 64, color: "#FFD60A", opacity: ipc(vs, [412.2, 412.6], [0, 1]) }}>Schreib deine Zeit in die Kommentare ↓</div>}
  </>
);
const music = (N: number) => (
  <>
    <Audio src={staticFile("ameise/music/Lightless_Dawn.mp3")} startFrom={Math.round(START * 30)} volume={(x) => 0.16 * interpolate(x, [0, 20, (376 - START) * 30, (380 - START) * 30], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    <SeqMusic N={N} />
  </>
);
import { Sequence } from "remotion";
const SeqMusic: React.FC<{ N: number }> = ({ N }) => {
  const from = Math.round((377 - START) * 30);
  return <Sequence from={from}><Audio src={staticFile("ameise/music/Floating_Cities.mp3")} volume={(x) => 0.14 * interpolate(x, [0, 90, N - from - 40, N - from], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>;
};
const P = makePart({ start: START, end: END, shots: SHOTS, sfx: SFX, overlay, music });
export const IoPart4 = P.C;
export const P4_FRAMES = P.N;
void Glove; void Plume; void SunDisc; void c01;
