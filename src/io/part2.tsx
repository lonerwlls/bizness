// «Wie lange überlebst du auf Io?» — ЧАСТЬ 2 (92.6–190.2 с озвучки): Юпитер в небе, холод, сера, почему вулканы. Рендер: --gl=swangle
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { Boots, Cam, Glove, Gloves, IoGround, IoLight, Kick, Label3D, OnCam, Planet, Plume, Rocks, StarSky, SunDisc, V, c01, glowTex, ioH, lerp, onSphere, rnd, sm } from "./kit";
import { BIG, IoOrbit, IoSurface, JUP_DIR, eye } from "./part1";
import { Shot, Sfx, ipc, linc, makePart } from "./shell";

const START = 92.6, END = 190.2;

// ---------- общее ----------
// живая текстура-холст (перерисовывается каждый кадр)
export const useCanvasTex = (w: number, h: number) => useMemo(() => { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, t, g: c.getContext("2d")! }; }, [w, h]);
// прибор на запястье (как дозиметр) с любым содержимым
export const Wrist: React.FC<{ draw: (g: CanvasRenderingContext2D, w: number, h: number) => void }> = ({ draw }) => {
  const { g, t } = useCanvasTex(320, 200);
  g.fillStyle = "#0e1410"; g.fillRect(0, 0, 320, 200); draw(g, 320, 200); t.needsUpdate = true;
  return (
    <group>
      <mesh><boxGeometry args={[0.22, 0.05, 0.15]} /><meshStandardMaterial color="#2a2e34" metalness={0.5} roughness={0.4} /></mesh>
      <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.19, 0.12]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>
    </group>
  );
};
// направление взгляда по рысканию/тангажу
const dirYP = (yaw: number, pitch: number) => V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
const JUP_YAW = Math.atan2(JUP_DIR.x, -JUP_DIR.z), JUP_PITCH = Math.asin(JUP_DIR.y);
// шаг: покачивание головы
const stepBob = (t: number, k = 1) => V(Math.sin(t * 2.1) * 0.025 * k, Math.abs(Math.sin(t * 2.1)) * 0.045 * k, 0);
const SpaceLight: React.FC<{ dir?: THREE.Vector3; k?: number; amb?: number }> = ({ dir = V(-5, 2, 6), k = 3, amb = 0.06 }) => (
  <>
    <color attach="background" args={["#000"]} />
    <directionalLight position={dir.toArray()} intensity={k} color="#fff7ea" />
    <ambientLight intensity={amb} />
  </>
);

// ---------- A: взгляд вверх — Юпитер ----------
const ShotUp: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-40, 0, 60);
  const p = eye(c.x, c.z).add(stepBob(t, 1 - sm(0.3, 1.5, t)));
  const pitch = lerp(-0.45, JUP_PITCH - 0.05, sm(0.6, 3.0, t)), yaw = lerp(JUP_YAW - 0.5, JUP_YAW - 0.12, sm(0.4, 3.6, t));
  const shade = sm(1.8, 3.0, t);
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={180} seed={31} />
      <Rocks center={c} R={10} n={240} seed={81} r0={0.6} sz={0.12} />
      <Cam pos={p} look={p.clone().add(dirYP(yaw, pitch))} fov={64} roll={Math.sin(t * 0.7) * 0.02} />
      <Gloves f={f} l={V(-0.48, -0.58 + shade * 0.06, -1.0)} r={V(0.48, -0.58 + shade * 0.06, -1.02)} gl={0.15 + shade * 0.3} gr={0.15 + shade * 0.3} />
    </>
  );
};

// ---------- B: 40 полных лун поперёк Юпитера ----------
const ShotMoons: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-40, 0, 60);
  const p = eye(c.x, c.z);
  const jc = c.clone().add(JUP_DIR.clone().multiplyScalar(9000));
  const right = V(0, 1, 0).cross(JUP_DIR).normalize().negate(), up = JUP_DIR.clone().cross(right).normalize().negate();
  const n = Math.floor(linc(t, [0.6, 3.4], [1, 40]));
  const KK = (9000 - 2800) / 9000, mr = 2600 / 40 * KK;
  return (
    <>
      <IoSurface near={c} />
      <Cam pos={p} look={p.clone().add(JUP_DIR.clone().add(up.clone().multiplyScalar(-0.03)))} fov={lerp(52, 44, sm(0, 4, t))} />
      {Array.from({ length: 40 }, (_, i) => {
        if (i >= n + 1) return null;
        const a = i < n ? 1 : c01((linc(t, [0.6, 3.4], [1, 40]) - n));
        const q = jc.clone().add(right.clone().multiplyScalar(-2600 * KK + mr + i * mr * 2)).add(JUP_DIR.clone().multiplyScalar(-2800));
        return <Planet key={i} map="moon.jpg" pos={q} r={mr * (0.3 + 0.7 * a)} spin={i} emissive={0.25} />;
      })}
      <Label3D pos={jc.clone().add(right.clone().multiplyScalar(-2600 * KK + mr)).add(up.clone().multiplyScalar(170)).add(JUP_DIR.clone().multiplyScalar(-2800))} text="Vollmond" o={ipc(t, [0.3, 0.7, 3.2, 3.6], [0, 1, 1, 0])} h={0.05} />
    </>
  );
};

// ---------- C: полосы, бури, Большое красное пятно ----------
const GRS_LAT = -21, GRS_LON = -48;
const ShotBands: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const spin = 0.9 + t * 0.012;
  const lat = lerp(18, GRS_LAT, sm(1.0, 4.0, t)), lon = lerp(GRS_LON - 55, GRS_LON, sm(0, 4.2, t));
  const surf = onSphere(lat, lon, 1).applyAxisAngle(V(0, 1, 0), spin);
  const d = lerp(1.9, 1.32, sm(0, 4.5, t));
  const pos = surf.clone().multiplyScalar(d).add(V(0, 0.08, 0));
  return (
    <>
      <SpaceLight dir={pos.clone().multiplyScalar(5).add(V(-2, 2, 0))} k={2.6} amb={0.15} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" r={1} spin={spin} glow="j" seg={256} />
      <Cam pos={pos} look={surf} fov={50} near={0.005} far={10000} roll={-0.1 + t * 0.03} />
      <Label3D pos={onSphere(GRS_LAT + 3.2, GRS_LON, 1.02).applyAxisAngle(V(0, 1, 0), spin)} text="Großer Roter Fleck" o={ipc(t, [3.4, 3.9], [0, 1])} h={0.06} color="#ffb48a" />
    </>
  );
};

// ---------- D: Io всегда повёрнут к Юпитеру одной стороной ----------
const ShotLock: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const R = 4.2, a = 0.3 + t * 0.62;
  const io = V(Math.cos(a) * R, 0, -Math.sin(a) * R);
  const face = io.clone().normalize().negate();
  const pin = io.clone().add(face.clone().multiplyScalar(0.51));
  const cam = V(lerp(1.5, -1.0, sm(0, 5, t)), lerp(9.5, 8.5, sm(0, 5, t)), lerp(6.0, 5.5, sm(0, 5, t)));
  return (
    <>
      <SpaceLight dir={V(-6, 3, 7)} k={2.8} amb={0.12} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" r={1.6} spin={1 + t * 0.4} glow="j" />
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R, 0.012, 6, 160]} /><meshBasicMaterial color="#FFD60A" transparent opacity={0.35} /></mesh>
      <group position={io} rotation={[0, a + Math.PI, 0]}><Planet map="io.jpg" r={0.5} spin={0} /></group>
      <mesh position={pin.clone().add(face.clone().multiplyScalar(0.06))} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), face)}><coneGeometry args={[0.05, 0.14, 12]} /><meshBasicMaterial color="#FFD60A" /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={pin.clone().lerp(io.clone().normalize().multiplyScalar(1.65), (i + 0.5) / 14)}><sphereGeometry args={[0.018, 6, 4]} /><meshBasicMaterial color="#FFD60A" transparent opacity={0.8 * ipc(t, [0.8, 1.4], [0, 1])} /></mesh>)}
      <Label3D pos={io.clone().add(V(0, 0.6, 0))} text="Io" o={ipc(t, [0.2, 0.6], [0, 1])} h={0.05} color="#FFD60A" />
      <Cam pos={cam} look={V(0, -0.2, 0.3)} fov={50} near={0.01} far={10000} />
    </>
  );
};

// ---------- D2: Солнце бежит по небу, а Юпитер стоит на месте (таймлапс) ----------
const ShotNeverSets: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(150, 0, -90);
  const p = eye(c.x, c.z);
  const sa = -0.6 + t * 0.85;
  const sun = V(Math.cos(sa) * 0.9, Math.sin(sa * 0.9) * 0.5 + 0.25, -0.4).normalize();
  const yaw = lerp(JUP_YAW - 0.9, JUP_YAW - 0.2, sm(0, 3.6, t));
  return (
    <>
      <IoSurface near={c} />
      {/* дополнительный «бегущий» свет Солнца: тени ползут */}
      <directionalLight position={c.clone().add(sun.clone().multiplyScalar(300)).toArray()} intensity={1.6} color="#fff2d8" />
      <SunDisc pos={c.clone().add(sun.clone().multiplyScalar(9000))} s={150} />
      <Rocks center={c} R={50} n={200} seed={41} />
      <Rocks center={c} R={10} n={220} seed={91} r0={0.6} sz={0.12} />
      <Cam pos={p} look={p.clone().add(dirYP(yaw, 0.22))} fov={70} />
      <Gloves f={f} l={V(-0.5, -0.62, -1.0)} r={V(0.5, -0.62, -1.02)} />
    </>
  );
};

// ---------- E: холод — термометр на руке, иней на стекле ----------
const ShotCold: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-120, 0, -40);
  const p = eye(c.x, c.z).add(V(Math.sin(f * 0.9) * 0.004 * sm(1, 3, t), 0, 0)); // дрожь
  const look = p.clone().add(V(-0.15, -0.5, -1));
  const temp = linc(t, [0.3, 3.4], [-20, -130]);
  const rub = Math.sin(t * 9) * 0.05 * sm(3.4, 4.0, t);
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={180} seed={51} />
      <Rocks center={c} R={10} n={220} seed={101} r0={0.6} sz={0.12} />
      <Cam pos={p} look={look} fov={50} roll={-0.03} />
      <Gloves f={f} l={V(-0.18, -0.42, -0.85)} lr={[1.3, 0.2, 1.2]} r={V(0.3 + rub, -0.5, -0.95)} rr={[0.9, -0.3, -0.2]} gr={0.35} />
      <OnCam offset={V(-0.06, -0.33, -0.8)} rot={[0.95, 0.15, 0.2]}>
        <Wrist draw={(g, W) => {
          g.font = "800 30px IceMont, sans-serif"; g.fillStyle = "#a9dcff"; g.textAlign = "left"; g.fillText("TEMPERATUR", 24, 47);
          g.font = "900 82px IceMont, sans-serif"; g.fillStyle = temp < -100 ? "#7fd0ff" : "#d8f0ff"; g.textAlign = "right"; g.fillText(`${Math.round(temp)}`, 235, 150);
          g.font = "800 40px IceMont, sans-serif"; g.fillText("°C", W - 18, 150);
        }} />
      </OnCam>
    </>
  );
};
// иней по краям стекла шлема (поверх кадра)
const Frost: React.FC<{ k: number }> = ({ k }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: k }}>
    <svg width={1920} height={1080}>
      <defs>
        <radialGradient id="fr" cx="50%" cy="50%" r="70%"><stop offset="55%" stopColor="#dff4ff" stopOpacity="0" /><stop offset="100%" stopColor="#e8f8ff" stopOpacity="0.85" /></radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#fr)" />
      {Array.from({ length: 70 }, (_, i) => {
        const side = i % 4, u = rnd(i, 1);
        const x0 = side === 0 ? 0 : side === 1 ? 1920 : u * 1920, y0 = side === 2 ? 0 : side === 3 ? 1080 : u * 1080;
        const ang = Math.atan2(540 - y0, 960 - x0) + (rnd(i, 2) - 0.5) * 1.2, L = 60 + rnd(i, 3) * 200 * k;
        const x1 = x0 + Math.cos(ang) * L, y1 = y0 + Math.sin(ang) * L;
        return <g key={i} stroke="#f2fbff" strokeOpacity={0.75} strokeWidth={2 + rnd(i, 4) * 2}>
          <line x1={x0} y1={y0} x2={x1} y2={y1} />
          {[0.35, 0.6, 0.8].map((q) => { const xm = x0 + (x1 - x0) * q, ym = y0 + (y1 - y0) * q, b = L * 0.25 * (1 - q); return <React.Fragment key={q}><line x1={xm} y1={ym} x2={xm + Math.cos(ang + 0.7) * b} y2={ym + Math.sin(ang + 0.7) * b} /><line x1={xm} y1={ym} x2={xm + Math.cos(ang - 0.7) * b} y2={ym + Math.sin(ang - 0.7) * b} /></React.Fragment>; })}
        </g>;
      })}
    </svg>
  </AbsoluteFill>
);

// ---------- F: Солнце — крошечная точка (в 5 раз дальше) ----------
const ShotSun: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = sm(1.2, 3.0, t);
  const s = lerp(1, 0.2, k);
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={4000} k={0.6} />
      <SunDisc pos={V(0, 0, -100)} s={7 * s} />
      <mesh position={[0, 0, -100.5]}><circleGeometry args={[3.2 * s, 64]} /><meshBasicMaterial color="#fffaf0" toneMapped={false} /></mesh>
      <mesh position={[0, 0, -100.6]}><ringGeometry args={[3.2, 3.3, 96]} /><meshBasicMaterial color="#7cc8f2" transparent opacity={0.6 * k} /></mesh>
      <Label3D pos={V(0, 5.2, -100)} text="Erde" o={ipc(t, [0.2, 0.6, 1.2, 1.6], [0, 1, 1, 0])} h={0.06} color="#7cc8f2" />
      <Label3D pos={V(0, 5.2, -100)} text="Io" sub="5× weiter weg" o={ipc(t, [2.2, 2.8], [0, 1])} h={0.08} color="#FFD60A" />
      <Cam pos={V(Math.sin(t * 0.3) * 1.5, Math.cos(t * 0.25) * 0.8, 0)} look={V(0, 0, -100)} fov={22} far={10000} />
    </>
  );
};

// ---------- G: ботинки на жёлтом грунте, хруст ----------
const ShotBoots: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(70, 0, 120);
  const fw = V(0, 0, -1);
  const gx = c.x, gz = c.z - t * 0.55;
  const gy = ioH(gx, gz);
  const p = V(gx, gy + 1.7 + Math.abs(Math.sin(t * 2.2)) * 0.04, gz);
  const step = (k: number) => Math.max(0, Math.sin(t * 2.2 + k)) * 0.12;
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={40} n={160} seed={61} />
      <Rocks center={c} R={8} n={320} seed={111} r0={0.4} sz={0.1} />
      <Crystals c={V(gx, 0, gz - 0.9)} n={60} R={1.3} s={0.045} />
      <Boots pos={V(gx, gy, gz - 0.12)} yaw={0} lift={[step(0), step(Math.PI)]} />
      {[0, 1, 2, 3].map((i) => <Kick key={i} c={V(gx + (i % 2 ? 0.16 : -0.16), gy, c.z - (i * Math.PI / 2.2 + 0.7) * 0.55 - 0.15)} f={f} t0={0} n={40} v={0.5} g={1.8} size={0.015} color="#f0d050" />)}
      <Cam pos={p} look={p.clone().add(V(fw.x * 0.55, -1, fw.z * 0.55))} fov={62} />
      <Gloves f={f} l={V(-0.55, -0.62, -0.95)} r={V(0.55, -0.62, -0.98)} />
    </>
  );
};
// кристаллы серы (призмы)
const Crystals: React.FC<{ c: THREE.Vector3; n: number; R: number; s: number; glow?: number }> = ({ c, n, R, s, glow = 0 }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 2, 6), new THREE.MeshStandardMaterial({ color: "#f3d23a", roughness: 0.25, metalness: 0.1, emissive: "#6a5200", emissiveIntensity: 0.2, flatShading: true }), n);
    m.frustumCulled = false; return m;
  }, [n]);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const a = rnd(i, 1) * 6.28, r = Math.sqrt(rnd(i, 2)) * R, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
    const L = s * (0.6 + rnd(i, 3) * 1.6);
    o.position.set(x, ioH(x, z) + L * 0.5, z); o.rotation.set((rnd(i, 4) - 0.5) * 1.6, rnd(i, 5) * 6, (rnd(i, 6) - 0.5) * 1.6); o.scale.set(L * 0.35, L * 0.5, L * 0.35); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + glow;
  return <primitive object={mesh} />;
};
// G2: макро — кристаллы серы
const ShotMacro: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(0, 0, 0);
  const a = 0.4 + t * 0.35;
  const g0 = ioH(0, 0);
  return (
    <>
      <IoSurface near={c} />
      <Crystals c={V(0, 0, 0)} n={140} R={0.5} s={0.09} glow={0.1} />
      <Rocks center={c} R={4} n={200} seed={121} r0={0.3} sz={0.06} />
      <pointLight position={[0.4, g0 + 0.6, 0.6]} intensity={1.2} distance={3} color="#fff2c8" />
      <Cam pos={V(Math.sin(a) * 0.9, g0 + 0.32 - t * 0.03, Math.cos(a) * 0.9)} look={V(0, g0 + 0.06, 0)} fov={40} near={0.01} />
      <Label3D pos={V(0, g0 + 0.42, 0)} text="Schwefel" o={ipc(t, [0.2, 0.5], [0, 1])} h={0.08} color="#FFD60A" />
    </>
  );
};

// ---------- H: цвета Io — облёт шара ----------
const ShotColors: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const lon = 20 + t * 9, lat = 10 - t * 3;
  const pos = onSphere(lat, lon, 2.3);
  return (
    <>
      <SpaceLight dir={pos.clone().multiplyScalar(4).add(V(-4, 3, 0))} k={2.2} amb={0.05} />
      <StarSky r={4000} k={0.5} />
      <Planet map="io.jpg" r={1} spin={0} seg={256} />
      <Cam pos={pos} look={onSphere(lat - 5, lon + 12, 0.6)} fov={45} near={0.005} far={10000} roll={0.08} />
    </>
  );
};

// ---------- I: свежая сера: чёрная/красная → остывает в жёлтую ----------
const Flow: React.FC<{ c: THREE.Vector3; t: number; R: number }> = ({ c, t, R }) => {
  const { g, t: tex } = useCanvasTex(512, 512);
  g.clearRect(0, 0, 512, 512);
  const front = 0.25 + 0.75 * sm(0, 3.0, t); // фронт растекания
  for (let i = 0; i < 900; i++) {
    const a = rnd(i, 1) * 6.28, rr = Math.sqrt(rnd(i, 2)) * front;
    const age = (t - rr * 2.2) - rnd(i, 3) * 0.4; // чем дальше от центра, тем раньше вылилось → старше
    const cool = c01((rr / front) * 1.4 - 0.25 + (t - 3.6) * 0.4); // центр — свежая сера из жерла, к краю остывает
    const hot = 1 - cool;
    const col = hot > 0.66 ? `rgba(${200 + rnd(i, 4) * 55},${40 + rnd(i, 5) * 50},20,0.95)` : hot > 0.33 ? `rgba(${30 + rnd(i, 4) * 30},${20 + rnd(i, 5) * 20},16,0.95)` : `rgba(${215 + rnd(i, 4) * 30},${180 + rnd(i, 5) * 40},${50 + rnd(i, 6) * 40},0.95)`;
    void age;
    g.fillStyle = col; g.beginPath(); g.arc(256 + Math.cos(a) * rr * 240, 256 + Math.sin(a) * rr * 240, 10 + rnd(i, 7) * 22, 0, 6.28); g.fill();
  }
  tex.needsUpdate = true;
  return (
    <>
      <mesh position={V(c.x, ioH(c.x, c.z) + 0.03, c.z)} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[R * 2, R * 2]} /><meshStandardMaterial map={tex} transparent roughness={0.6} emissive="#ff5a1a" emissiveMap={tex} emissiveIntensity={0.35 * (1 - sm(3.5, 6.5, t))} /></mesh>
      <pointLight position={V(c.x, ioH(c.x, c.z) + 1.2, c.z).toArray()} intensity={2.5 * (1 - sm(3.5, 6.5, t))} distance={14} color="#ff6a2a" />
    </>
  );
};
const ShotFlow: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-30, 0, -60);
  const g0 = ioH(c.x, c.z);
  const a = 0.2 + t * 0.07;
  return (
    <>
      <IoSurface near={c} jupK={0.6} />
      <Rocks center={c} R={40} n={160} seed={71} />
      <Flow c={c} t={t} R={5} />
      <Plume pos={V(c.x, g0, c.z)} time={t} n={400} v={1.6} spread={0.5} g={1.8} size={0.5} col1="#ff9a4a" col2="#ffd27a" op={0.5 * (1 - sm(2.5, 4, t))} seed={9} />
      <Cam pos={V(c.x + Math.sin(a) * 7.5, g0 + lerp(5.5, 4.2, sm(0, 7, t)), c.z + Math.cos(a) * 7.5)} look={V(c.x, g0, c.z)} fov={45} />
      <Label3D pos={V(c.x, g0 + 1.6, c.z)} text="frisch: rot & schwarz" o={ipc(t, [1.0, 1.4, 4.8, 5.3], [0, 1, 1, 0])} h={0.055} color="#ff8a5a" />
      <Label3D pos={V(c.x + 3.4, g0 + 0.6, c.z + 1.6)} text="kalt: gelb" o={ipc(t, [0.2, 0.6, 4.8, 5.3], [0, 1, 1, 0])} h={0.055} color="#FFD60A" />
    </>
  );
};

// ---------- J: белый «снег» из SO₂ ----------
const FrostPatch: React.FC<{ c: THREE.Vector3; R: number; n: number }> = ({ c, R, n }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 10), new THREE.MeshStandardMaterial({ color: "#e8ebf0", roughness: 0.95, transparent: true, opacity: 0.85 }), n);
    m.frustumCulled = false; return m;
  }, [n]);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const a = rnd(i, 1) * 6.28, r = Math.sqrt(rnd(i, 2)) * R, x = c.x + Math.cos(a) * r * 1.4, z = c.z + Math.sin(a) * r;
    const s = (0.05 + rnd(i, 3) ** 2 * 0.3) * (1 - r / R * 0.5);
    o.position.set(x, ioH(x, z) + 0.04 + i * 0.0001, z); o.rotation.set(-Math.PI / 2, 0, rnd(i, 4) * 6); o.scale.set(s, s * (0.75 + rnd(i, 5) * 0.4), 1); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
const Sparkle: React.FC<{ c: THREE.Vector3; f: number; n: number; k: number; up?: number }> = ({ c, f, n, k, up = 0.4 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const L = 40 + rnd(i, 1) * 40, ph = ((f + rnd(i, 2) * L) % L) / L;
      const q = c.clone().add(V((rnd(i, 3) - 0.5) * 0.5 + Math.sin(ph * 3 + i) * 0.05, ph * up, (rnd(i, 4) - 0.5) * 0.4));
      return <sprite key={i} position={q} scale={0.03 + rnd(i, 5) * 0.03}><spriteMaterial map={glowTex()} color="#ffffff" transparent opacity={k * Math.sin(ph * Math.PI)} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>;
    })}
  </>
);
const ShotSO2: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(200, 0, 40);
  const patch = V(c.x, 0, c.z - 3.6);
  const walk = Math.min(t, 2.6) * 0.8;
  const p = eye(c.x, c.z - walk).add(stepBob(t, 1 - sm(2.2, 2.8, t)));
  const pitch = lerp(-0.3, -0.75, sm(1.4, 3.0, t));
  const look = p.clone().add(dirYP(Math.sin(t * 0.6) * 0.08, pitch));
  const reach = sm(2.8, 3.6, t);
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={40} n={160} seed={131} />
      <Rocks center={c} R={9} n={200} seed={141} r0={0.8} sz={0.1} />
      <FrostPatch c={patch} R={2.4} n={700} />
      <Sparkle c={V(patch.x, ioH(patch.x, patch.z) + 0.05, patch.z + 1.2)} f={f} n={50} k={sm(2.6, 3.4, t)} up={0.8} />
      <Cam pos={p} look={look} fov={58} />
      <Gloves f={f} l={V(-0.45 + reach * 0.1, -0.55 - reach * 0.05, -1.0)} r={V(0.45 - reach * 0.12, -0.55 - reach * 0.05, -1.02 - reach * 0.1)} gl={0.15} gr={0.15 + reach * 0.3} />
      <Label3D pos={V(patch.x + 1.4, ioH(patch.x, patch.z) + 0.5, patch.z)} text="SO₂-Eis" o={ipc(t, [0.6, 1.0, 3.6, 4.0], [0, 1, 1, 0])} h={0.06} />
    </>
  );
};
// J2: вулканический газ замерзает и падает снегом
const ShotGasSnow: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(200, 0, 40);
  const vent = V(c.x + 60, 0, c.z - 260);
  const p = eye(c.x, c.z - 2);
  const look = p.clone().add(dirYP(0.22 - t * 0.04, lerp(0.15, 0.32, sm(0, 2, t))));
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={160} seed={131} />
      <Plume pos={V(vent.x, ioH(vent.x, vent.z), vent.z)} time={20 + t} n={4000} v={22} spread={0.4} g={1.8} size={22} col1="#e8f0ff" col2="#ffffff" op={0.22} seed={12} />
      <FallSnow c={p} f={f} k={1} />
      <Cam pos={p} look={look} fov={60} />
      <Gloves f={f} l={V(-0.48, -0.6, -1.0)} r={V(0.48, -0.55, -1.02)} gr={0.3} />
    </>
  );
};
export const FallSnow: React.FC<{ c: THREE.Vector3; f: number; k: number; n?: number }> = ({ c, f, k, n = 220 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const L = 120 + rnd(i, 1) * 80, ph = ((f + rnd(i, 2) * L) % L) / L;
      const q = c.clone().add(V((rnd(i, 3) - 0.5) * 14 + Math.sin(f / 40 + i) * 0.2, 4 - ph * 6, -1.5 - rnd(i, 4) * 10));
      return <mesh key={i} position={q}><sphereGeometry args={[0.02 + rnd(i, 5) * 0.02, 5, 4]} /><meshBasicMaterial color="#f6f8ff" transparent opacity={k * Math.sin(ph * Math.PI)} /></mesh>;
    })}
  </>
);

// ---------- K: почему вулканы? Луна мёртвая, Io — 400 вулканов ----------
const ShotWhy: React.FC<{ f: number; t: number }> = ({ f, t }) => <IoOrbit f={f} time={30 + t} ang={0.9 - t * 0.12} d={lerp(2.6, 4.2, sm(0, 4.6, t))} plumes={3} />;
const ShotDeadMoon: React.FC<{ f: number; t: number }> = ({ f, t }) => (
  <>
    <SpaceLight dir={V(-6, 2, 7)} k={2.6} amb={0.05} />
    <StarSky r={4000} k={0.5} />
    <Planet map="moon.jpg" r={1} spin={0.5 + t * 0.05} seg={192} />
    <Label3D pos={V(0, 1.25, 0)} text="Mond" sub="0 aktive Vulkane" o={ipc(t, [0.3, 0.7], [0, 1])} h={0.1} color="#cfd4da" />
    <Cam pos={V(Math.sin(t * 0.1) * 3.4, 0.4, Math.cos(t * 0.1) * 3.4)} look={V(0, 0.25, 0)} fov={48} near={0.01} />
  </>
);
const VOLC = Array.from({ length: 420 }, (_, i) => ({ lat: Math.asin(rnd(i, 1) * 2 - 1) * 180 / Math.PI * 0.85, lon: rnd(i, 2) * 360 - 180, at: rnd(i, 3) }));
const ShotVolcanoes: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = linc(t, [0.2, 3.4], [0, 1]);
  const spin = -0.4 + t * 0.12;
  return (
    <>
      <SpaceLight dir={V(-6, 2, 7)} k={2.4} amb={0.1} />
      <StarSky r={4000} k={0.5} />
      <group rotation={[0, spin, 0]}>
        <Planet map="io.jpg" r={1} spin={0} seg={192} />
        {VOLC.map((v, i) => {
          const a = c01((k - v.at) * 12);
          if (a <= 0) return null;
          return <sprite key={i} position={onSphere(v.lat, v.lon, 1.01)} scale={(0.07 + rnd(i, 4) * 0.05) * a * (0.8 + 0.2 * Math.sin(f * 0.25 + i))}><spriteMaterial map={glowTex()} color="#ff6a1a" transparent blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>;
        })}
      </group>
      <Cam pos={V(Math.sin(t * 0.15) * 3.2, 0.5, Math.cos(t * 0.15) * 3.2)} look={V(0, 0, 0)} fov={45} near={0.01} />
    </>
  );
};

// ---------- L: Юпитер тянет Io — Io вытягивается ----------
const ShotPull: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const st = 1 + 0.35 * sm(0.4, 2.2, t) * (0.85 + 0.15 * Math.sin(t * 3));
  const ioP = V(3.2, 0, 0);
  return (
    <>
      <SpaceLight dir={V(-2, 3, 8)} k={2.6} amb={0.12} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" pos={V(-3.5, 0, -1)} r={3} spin={1 + t * 0.03} glow="j" />
      <group position={ioP} scale={[st, 1 / Math.sqrt(st), 1 / Math.sqrt(st)]}><Planet map="io.jpg" r={0.6} spin={0.5} /></group>
      {[-0.35, 0, 0.35].map((y, i) => {
        const ph = ((t * 0.9 + i * 0.33) % 1);
        return <mesh key={i} position={[lerp(2.2, 0.6, ph), y, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.1, 0.3, 12]} /><meshBasicMaterial color="#FFD60A" transparent opacity={Math.sin(ph * Math.PI) * ipc(t, [0.2, 0.6], [0, 1])} /></mesh>;
      })}
      <Cam pos={V(lerp(3.5, 2.2, sm(0, 4.6, t)), 0.9, lerp(5.5, 4.6, sm(0, 4.6, t)))} look={V(1.6, 0, 0)} fov={45} near={0.01} />
    </>
  );
};

// ---------- M: Европа и Ганимед тянут в другую сторону ----------
const ShotResonance: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const w = 1.6; // угловая скорость Io
  const aIo = t * w, aEu = t * w / 2 + 0.9, aGa = t * w / 4 + 1.7;
  const P = (r: number, a: number) => V(Math.cos(a) * r, 0, -Math.sin(a) * r);
  const io = P(3, aIo), eu = P(4.8, aEu), ga = P(7.6, aGa);
  const near = Math.max(0, Math.cos(aIo - aEu)) ** 8;
  const outward = io.clone().normalize();
  const st = 1 + 0.3 * near;
  const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), outward);
  return (
    <>
      <SpaceLight dir={V(-3, 6, 5)} k={2.6} amb={0.15} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" r={1.3} spin={t * 0.3} glow="j" />
      {[3, 4.8, 7.6].map((r, i) => <mesh key={i} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.012, 6, 200]} /><meshBasicMaterial color={i === 0 ? "#FFD60A" : "#9fb8ff"} transparent opacity={0.35} /></mesh>)}
      <group position={io} quaternion={q} scale={[st, 1 / Math.sqrt(st), 1 / Math.sqrt(st)]}><Planet map="io.jpg" r={0.28} spin={0} /></group>
      <Planet map="moon.jpg" pos={eu} r={0.25} spin={1} />
      <Planet map="moon.jpg" pos={ga} r={0.4} spin={2} />
      <mesh position={io.clone().add(outward.clone().multiplyScalar(0.55))} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), outward)}><coneGeometry args={[0.09, 0.26, 12]} /><meshBasicMaterial color="#9fb8ff" transparent opacity={near} /></mesh>
      <mesh position={io.clone().add(outward.clone().multiplyScalar(-0.55))} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), outward.clone().negate())}><coneGeometry args={[0.09, 0.26, 12]} /><meshBasicMaterial color="#FFD60A" transparent opacity={0.8} /></mesh>
      <Label3D pos={io.clone().add(V(0, 0.55, 0))} text="Io" h={0.045} color="#FFD60A" o={ipc(t, [0.1, 0.4], [0, 1])} />
      <Label3D pos={eu.clone().add(V(0, 0.55, 0))} text="Europa" h={0.045} color="#cfe0ff" o={ipc(t, [0.4, 0.8], [0, 1])} />
      <Label3D pos={ga.clone().add(V(0, 0.75, 0))} text="Ganymed" h={0.045} color="#cfe0ff" o={ipc(t, [0.9, 1.3], [0, 1])} />
      <Cam pos={V(lerp(1, -1, sm(0, 6.5, t)), lerp(13, 11, sm(0, 6.5, t)), lerp(7, 8.5, sm(0, 6.5, t)))} look={V(0, 0, 0.5)} fov={45} near={0.01} />
    </>
  );
};

// ---------- N: Io как мячик-антистресс в огромных перчатках ----------
const ShotSqueeze: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const sq = Math.max(0, Math.sin(t * 2.1)) ** 1.5 * sm(0.3, 1.0, t);
  const sx = 1 - 0.22 * sq, sy = 1 + 0.16 * sq;
  const press = 1.08 + 0.25 * (1 - sq);
  return (
    <>
      <SpaceLight dir={V(-3, 3, 8)} k={2.6} amb={0.15} />
      <StarSky r={4000} k={0.5} />
      <Planet map="jupiter.jpg" pos={V(-8, 2, -18)} r={7} spin={1 + t * 0.02} glow="j" />
      <group scale={[sx, sy, 1 / Math.sqrt(sx * sy)]}><Planet map="io.jpg" r={1} spin={0.6 + t * 0.05} /></group>
      {sq > 0.6 && <group position={[0, 1.0 * sy, 0]}><Plume pos={V(0, 0, 0)} time={t} start={t - 0.6} n={1500} v={0.7} spread={0.6} g={0.8} size={0.12} op={0.6} seed={21} /></group>}
      <group position={[-press, -0.1, 0]} rotation={[0, 0, -Math.PI / 2]} scale={3.2}><Glove side={1} grip={0.6 + sq * 0.3} /></group>
      <group position={[press, -0.1, 0]} rotation={[0, 0, Math.PI / 2]} scale={3.2}><Glove side={-1} grip={0.6 + sq * 0.3} /></group>
      <Cam pos={V(Math.sin(0.25 + t * 0.05) * 6.5, 0.8, Math.cos(0.25 + t * 0.05) * 6.5)} look={V(0, 0, 0)} fov={45} near={0.01} />
    </>
  );
};

// ---------- O: земля поднимается и опускается на 100 м ----------
const ShotTide: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-300, 0, 300);
  const h = (0.5 - 0.5 * Math.cos(t * 1.0)) * 100;
  const a = 0.6 + t * 0.05;
  const g0 = ioH(c.x, c.z);
  return (
    <>
      <IoLight center={c} />
      <StarSky center={c} />
      <SunDisc pos={c.clone().add(V(-0.6, 0.45, 0.4).normalize().multiplyScalar(9000))} s={160} />
      <Planet map="jupiter.jpg" pos={c.clone().add(JUP_DIR.clone().multiplyScalar(9000))} r={2600} spin={0.4} tilt={0.05} emissive={0.04} />
      <group position={[0, h, 0]}>
        <IoGroundOnly />
        <Rocks center={c} R={120} n={200} seed={151} />
      </group>
      {/* уровень покоя — пунктир, и линейка 100 м */}
      {Array.from({ length: 30 }, (_, i) => <mesh key={i} position={[c.x - 150 + i * 10, g0, c.z - 60]}><boxGeometry args={[6, 1.6, 1.6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8} /></mesh>)}
      <mesh position={[c.x + 40, g0 + 50, c.z - 60]}><boxGeometry args={[3, 100, 3]} /><meshBasicMaterial color="#FFD60A" /></mesh>
      {[0, 100].map((y) => <mesh key={y} position={[c.x + 40, g0 + y, c.z - 60]}><boxGeometry args={[14, 2.5, 3]} /><meshBasicMaterial color="#FFD60A" /></mesh>)}
      <Label3D pos={V(c.x + 62, g0 + 55, c.z - 60)} text="100 m" o={ipc(t, [0.3, 0.7], [0, 1])} h={0.09} color="#FFD60A" />
      <Cam pos={V(c.x + Math.sin(a) * 380, g0 + 190, c.z + Math.cos(a) * 380 - 60)} look={V(c.x + 20, g0 + 45, c.z - 60)} fov={40} near={1} far={30000} />
    </>
  );
};
const IoGroundOnly: React.FC = () => <IoGround />;

// ---------- P: стоишь — ничего не чувствуешь ----------
const ShotCalm: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(260, 0, -200);
  const p = eye(c.x, c.z);
  const yaw = lerp(JUP_YAW + 0.9, JUP_YAW + 0.25, sm(0, 3.2, t));
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={200} seed={161} />
      <Rocks center={c} R={10} n={240} seed={171} r0={0.6} sz={0.12} />
      <Cam pos={p.clone().add(V(0, Math.sin(t * 1.3) * 0.01, 0))} look={p.clone().add(dirYP(yaw, lerp(0.0, 0.3, sm(0, 3.2, t))))} fov={62} />
      <Gloves f={f} l={V(-0.5, -0.6, -1.0)} r={V(0.5, -0.6, -1.02)} gl={0.3} gr={0.3} />
    </>
  );
};

// ---------- Q: разрез — недра трутся, греются, плавятся ----------
const Layer: React.FC<{ r: number; color: string; em?: string; ei?: number }> = ({ r, color, em = "#000000", ei = 0 }) => (
  <mesh scale={r}><sphereGeometry args={[1, 96, 64, Math.PI * 0.5, Math.PI * 1.5]} /><meshStandardMaterial color={color} emissive={em} emissiveIntensity={ei} side={THREE.DoubleSide} roughness={0.8} /></mesh>
);
const ShotInside: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const sq = Math.max(0, Math.sin(t * 2.4)) * sm(0.2, 0.8, t);
  const heat = sm(0.5, 3.0, t);
  const sx = 1 - 0.06 * sq, sy = 1 + 0.05 * sq;
  return (
    <>
      <SpaceLight dir={V(-2, 3, 8)} k={2.2} amb={0.2} />
      <StarSky r={4000} k={0.5} />
      <group scale={[sx, sy, 1]} rotation={[0.25, 0.75 + t * 0.06, 0]}>
        <mesh scale={1}><sphereGeometry args={[1, 128, 64, Math.PI * 0.5, Math.PI * 1.5]} /><meshStandardMaterial map={null} color="#e0c050" side={THREE.FrontSide} roughness={0.9} /></mesh>
        <Layer r={0.985} color="#5a4a30" />
        <Layer r={0.93} color="#b0401a" em="#ff5a10" ei={0.4 + heat * 1.6 * (0.7 + 0.3 * sq)} />
        <Layer r={0.55} color="#3a3a40" em="#ff8a30" ei={0.05} />
        <pointLight position={[0.3, 0.2, 0.3]} intensity={heat * 2} distance={3} color="#ff6a1a" />
      </group>
      <Label3D pos={V(1.0, -0.5, 0.9)} text="Magma" o={ipc(t, [1.4, 1.8], [0, 1])} h={0.06} color="#ff8a4a" />
      <Cam pos={V(2.4, 1.0, 2.6)} look={V(0, 0, 0)} fov={lerp(48, 40, sm(0, 4.4, t))} near={0.01} />
    </>
  );
};

// ---------- монтаж ----------
const tS = (at: number, R: React.FC<{ f: number; t: number }>, visor?: boolean): Shot => ({ at, visor, r: (f, vs) => <R f={f} t={vs - at} /> });
const SHOTS: Shot[] = [
  tS(92.6, ShotUp, true),
  tS(96.8, ShotMoons, true),
  tS(100.8, ShotBands),
  tS(105.8, ShotLock),
  tS(111.1, ShotNeverSets, true),
  tS(114.85, ShotCold, true),
  tS(120.25, ShotSun),
  tS(125.4, ShotBoots, true),
  tS(128.3, ShotMacro),
  tS(129.55, ShotColors),
  tS(133.05, ShotFlow),
  tS(140.55, ShotSO2, true),
  tS(145.1, ShotGasSnow, true),
  tS(147.25, ShotWhy),
  tS(151.9, ShotDeadMoon),
  tS(154.85, ShotVolcanoes),
  tS(160.65, ShotPull),
  tS(165.3, ShotResonance),
  tS(171.8, ShotSqueeze),
  tS(178.5, ShotTide),
  tS(182.5, ShotCalm, true),
  tS(185.65, ShotInside),
];
const SFX: Sfx[] = [
  { at: 92.8, src: "ameise/sfx/breath.mp3", vol: 0.2, len: 120 },
  { at: 96.8, src: "io/sfx/beep.mp3", vol: 0.12, len: 90 },
  { at: 100.8, src: "ameise/sfx/whoosh_deep.mp3", vol: 0.25, len: 90 },
  { at: 105.8, src: "ameise/sfx/whoosh.mp3", vol: 0.15, len: 40 },
  { at: 111.1, src: "ameise/sfx/wind.mp3", vol: 0.12, len: 110 },
  { at: 114.85, src: "ameise/sfx/wind_cold.mp3", vol: 0.25, len: 160 },
  { at: 125.4, src: "ameise/sfx/steps_gravel.mp3", vol: 0.35, len: 90 },
  { at: 133.05, src: "tiefsee/sfx/hiss.mp3", vol: 0.3, len: 120 },
  { at: 133.3, src: "ameise/sfx/rumble.mp3", vol: 0.25, len: 120 },
  { at: 140.55, src: "ameise/sfx/steps_gravel.mp3", vol: 0.3, len: 70 },
  { at: 145.1, src: "tiefsee/sfx/hiss.mp3", vol: 0.25, len: 60 },
  { at: 147.25, src: "ameise/sfx/whoosh_deep.mp3", vol: 0.25, len: 80 },
  { at: 154.85, src: "io/sfx/beep.mp3", vol: 0.1, len: 100 },
  { at: 160.65, src: "ameise/sfx/rumble.mp3", vol: 0.3, len: 140 },
  { at: 171.8, src: "tiefsee/sfx/creak.mp3", vol: 0.3, len: 120 },
  { at: 178.5, src: "ameise/sfx/rumble.mp3", vol: 0.3, len: 120 },
  { at: 182.5, src: "ameise/sfx/breath.mp3", vol: 0.2, len: 90 },
  { at: 185.65, src: "ameise/sfx/thunder.mp3", vol: 0.25, len: 120 },
];
const overlay = (f: number, vs: number) => (
  <>
    {vs >= 114.85 && vs < 120.6 && <Frost k={ipc(vs, [115.5, 118.5, 120.0, 120.4], [0, 1, 1, 0])} />}
    {vs >= 96.8 && vs < 100.8 && <div style={{ ...BIG, top: 70, fontSize: 110, opacity: ipc(vs, [97.2, 97.5, 100.3, 100.7], [0, 1, 1, 0]) }}>× {Math.floor(linc(vs - 96.8, [0.6, 3.4], [1, 40]))}</div>}
    {vs >= 154.85 && vs < 160.65 && <div style={{ ...BIG, top: 70, fontSize: 110, opacity: ipc(vs, [155.0, 155.3, 160.2, 160.6], [0, 1, 1, 0]) }}>{Math.round(linc(vs - 154.85, [0.2, 3.4], [0, 400]))}+ <span style={{ fontSize: 66 }}>aktive Vulkane</span></div>}
    {vs >= 120.25 && vs < 125.4 && <div style={{ ...BIG, top: 920, fontSize: 64, opacity: ipc(vs, [123.4, 123.8, 125.0, 125.4], [0, 1, 1, 0]), color: "#FFD60A" }}>778 Mio. km</div>}
  </>
);
const P = makePart({ start: START, end: END, shots: SHOTS, sfx: SFX, overlay });
export const IoPart2 = P.C;
export const P2_FRAMES = P.N;
