// «Wie lange überlebst du auf Io?» — ЧАСТЬ 1 (0–93 с): тизер-извержение → полёт к Юпитеру → посадка → слабая тяжесть → телефон. Рендер: --gl=swangle
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BatteryHud, Grain } from "../eiszeit/kit";
import { HudTimer } from "../eiszeit/parts";
import { Visor } from "../sgr/space";
import { scr } from "../venus10/kit3d";
import { VOICE } from "./voice";
import { fbm } from "../venus10/kit3d";
import { Boots, Cam, Fissure, Gloves, IoGround, IoLight, Kick, Label3D, Lander, OnCam, Planet, Plume, Ready, Rocks, Scale, Ship, StarSky, SunDisc, V, c01, glowTex, ioH, lerp, onSphere, rnd, sm, tx , camPoint } from "./kit";

const AUDIO_ONLY = !!(getInputProps() as { audioOnly?: boolean }).audioOnly;
export const LEAD = 6;
export const P1_END = 93.2; // сек озвучки, где кончается часть 1
export const P1_FRAMES = Math.round((P1_END + 1.0) * 30) + LEAD;
export const s2f = (s: number) => Math.round(s * 30) + LEAD;
export const ip = (f: number, a: number[], b: number[]) => interpolate(f, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * (3 - 2 * t) });
export const lin = (f: number, a: number[], b: number[]) => interpolate(f, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
void VOICE;

// ---------- монтажные точки (сек) ----------
const S = { A: 0, B: 2.5, C: 9.1, D: 15.4, E: 20.5, F: 25.6, G: 29.8, H: 31.9, I: 34.7, J: 39.3, K: 41.8, L: 48.3, M: 49.9, N: 51.5, O: 56.0, P: 57.8, Q: 61.8, R: 64.1, Sx: 69.7, T: 73.3, U: 76.9, Vv: 79.4, W: 83.1, X: 87.9, Y: 90.8 };
const F = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, s2f(v)])) as Record<keyof typeof S, number>;
const STEP = s2f(62.6); // первый шаг: таймер «ÜBERLEBT» стартует
export const JUP_DIR = V(0.35, 0.5, -0.8).normalize();

// ---------- общие куски сцены ----------
export const IoSurface: React.FC<{ near: THREE.Vector3; jupK?: number; shadows?: boolean }> = ({ near, jupK = 1, shadows }) => (
  <>
    <IoLight center={near} shadows={shadows} jup={jupK} />
    <StarSky center={near} />
    <SunDisc pos={near.clone().add(V(-0.6, 0.45, 0.4).normalize().multiplyScalar(9000))} s={160} />
    <Planet map="jupiter.jpg" pos={near.clone().add(JUP_DIR.clone().multiplyScalar(9000))} r={2600} spin={0.4} tilt={0.05} emissive={0.04} />
    <IoGround near={near} />
  </>
);
export const eye = (x: number, z: number, h = 1.7) => V(x, ioH(x, z) + h, z);

// ---------- A–B: земля трясётся, трещина, извержение ----------
const VENT = V(0, 0, -150);
const plumeT = (f: number) => (f - F.B) / 30;
const NearPlume: React.FC<{ f: number; start: number }> = ({ f, start }) => {
  const t = plumeT(f), vb = V(VENT.x, ioH(VENT.x, VENT.z), VENT.z);
  return (
    <>
      <Plume pos={vb} time={t} start={start} n={7000} v={46} spread={0.09} g={0.55} size={150} col1="#ffcf6a" col2="#fff4d8" op={0.55} seed={1} />
      <Plume pos={vb} time={t} start={start} n={5000} v={40} spread={0.3} g={0.55} size={260} col1="#e8d9a8" col2="#9db6ff" op={0.3} seed={2} />
    </>
  );
};
const ShotAB: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.A) / 30;
  const shake = f < F.B + 45 ? ip(f, [0, 20, F.B + 20, F.B + 45], [0.2, 1, 1, 0.25]) : 0.25;
  const sx = Math.sin(f * 2.3) * 0.025 * shake + Math.sin(f * 1.1) * 0.015 * shake, sy = Math.sin(f * 2.9) * 0.02 * shake;
  const pitch = ip(f, [F.B + 30, F.C - 10], [-0.08, 0.95]);
  const back = ip(f, [F.B, F.C], [0, 6]);
  const p = eye(0, 8 + back).add(V(sx, sy, 0));
  const look = p.clone().add(V(Math.sin(t * 0.3) * 0.05, Math.sin(pitch), -Math.cos(pitch)));
  const glow = ip(f, [F.B + 6, F.B + 30], [0, 1]);
  const start = 1.1; // сек от B — момент выброса
  const arms = ip(f, [F.B + 30, F.B + 60], [0, 1]);
  return (
    <>
      <IoSurface near={V(0, 0, 0)} />
      <Rocks center={V(0, 0, 0)} R={60} n={220} jitter={shake * 3} f={f} />
      <Fissure a={V(-55, 0, -152)} b={V(55, 0, -146)} w={lerp(0.2, 3.2, glow)} glow={glow} f={f} />
      {f >= F.B && <NearPlume f={f} start={start} />}
      <Cam pos={p} look={look} fov={58} roll={Math.sin(f * 1.7) * 0.02 * shake} />
      <Gloves f={f} l={V(-0.62 + arms * 0.1, -0.42 - arms * 0.5, -1.05)} r={V(0.6 - arms * 0.1, -0.42 - arms * 0.5, -1.1)} lr={[0.5, 0.3, 0.45]} rr={[0.45, -0.3, -0.45]} gl={0.25} gr={0.25} />
    </>
  );
};

// ---------- C: масштаб — Эверест, самолёт, 400 км ----------
export const IR = 1821; // радиус Io, км
export const everestGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    g = new THREE.ConeGeometry(14, 8.85, 48, 24); g.translate(0, 4.425, 0);
    const p = g.getAttribute("position") as THREE.BufferAttribute, col: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
      const n = (fbm(a * 2 + 3, y / 3) - 0.5) * 2.6 * (1 - y / 8.85) + Math.sin(a * 5) * 0.8 * (1 - y / 8.85);
      const r = Math.hypot(x, z) + n; const k = Math.hypot(x, z) > 1e-4 ? r / Math.hypot(x, z) : 1;
      p.setXYZ(i, x * k, y + (fbm(x / 4, z / 4) - 0.5) * 0.6, z * k);
      const snow = y > 5.4 + Math.sin(a * 3) * 0.6;
      col.push(...(snow ? [0.95, 0.96, 0.98] : [0.42, 0.42, 0.45]));
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    return g;
  };
})();
export const Everest: React.FC<{ pos: THREE.Vector3 }> = ({ pos }) => (
  <mesh position={pos} geometry={everestGeo()}><meshStandardMaterial vertexColors roughness={0.9} flatShading /></mesh>
);
export const Plane: React.FC<{ pos: THREE.Vector3; s: number }> = ({ pos, s }) => (
  <group position={pos} scale={s} rotation={[0, 0.6, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.06, 0.6, 6, 12]} /><meshStandardMaterial color="#f4f6f8" roughness={0.4} /></mesh>
    <mesh><boxGeometry args={[0.18, 0.012, 0.75]} /><meshStandardMaterial color="#dfe3e8" /></mesh>
    <mesh position={[-0.32, 0.08, 0]}><boxGeometry args={[0.1, 0.14, 0.012]} /><meshStandardMaterial color="#d7263d" /></mesh>
  </group>
);
const ShotC: React.FC<{ f: number }> = ({ f }) => {
  const top = V(0, IR, 0);
  const t = (f - F.C) / 30;
  const k = ip(f, [F.C, s2f(10.9), s2f(11.3), s2f(12.9), s2f(13.3), F.D], [0, 0.05, 0.12, 0.2, 0.35, 1]);
  const dist = Math.exp(lerp(Math.log(55), Math.log(1400), k));
  const lookY = lerp(6, 230, sm(0.3, 1, k));
  const ang = 0.9 - t * 0.04;
  const pos = V(Math.sin(ang) * dist, IR + lerp(4, 260, sm(0.25, 1, k)), Math.cos(ang) * dist);
  const lk = V(18 * (1 - k), IR + lookY, 0);
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={9000} k={0.5} />
      <directionalLight position={[-3000, 3200, 2600]} intensity={2.8} color="#fff7ea" />
      <ambientLight intensity={0.06} />
      <Planet map="io.jpg" r={IR} spin={2.2} seg={256} />
      <Plume pos={top} time={18 + t} n={6000} v={126} spread={0.55} g={20} size={260} col1="#fff0b8" col2="#a9c2ff" op={0.13} seed={3} />
      <Plume pos={top} time={18 + t} n={2500} v={115} spread={0.12} g={20} size={170} col1="#ffd27a" col2="#fff3d2" op={0.3} seed={4} />
      <Everest pos={V(32, IR - 0.3, 6)} />
      <Plane pos={V(14, IR + 11, 22)} s={4} />
      <mesh position={[0, IR + 200, 0]}><cylinderGeometry args={[0.6 + k * 3, 0.6 + k * 3, 400, 8]} /><meshBasicMaterial color="#FFD60A" transparent opacity={ip(f, [s2f(13.1), s2f(13.6)], [0, 0.9])} /></mesh>
      <Label3D pos={V(32, IR + 12, 6)} text="Mount Everest" sub="8,8 km" o={ip(f, [F.C + 6, F.C + 16, s2f(13.2), s2f(13.6)], [0, 1, 1, 0])} h={0.07} />
      <Label3D pos={V(14, IR + 14, 22)} text="Flugzeug" sub="11 km" o={ip(f, [s2f(11.2), s2f(11.6), s2f(13.4), s2f(13.8)], [0, 1, 1, 0])} h={0.07} />
      <Label3D pos={V(0, IR + 420, 0)} text="400 km" o={ip(f, [s2f(13.2), s2f(13.7)], [0, 1])} h={0.11} color="#FFD60A" />
      <Cam pos={pos} look={lk} fov={50} near={0.5} far={40000} />
    </>
  );
};

// ---------- D: взгляд вверх — Юпитер на полнеба ----------
const ShotD: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.D) / 30;
  const p = eye(6, 4);
  const pitch = ip(f, [F.D, F.E], [0.25, 0.62]);
  const yaw = lerp(-0.35, 0.42, sm(0, 1, t / 4.9));
  const dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  return (
    <>
      <IoSurface near={V(0, 0, 0)} />
      <Rocks center={V(0, 0, 0)} R={60} n={220} />
      <NearPlume f={f} start={1.1} />
      <Cam pos={p} look={p.clone().add(dir)} fov={62} roll={Math.sin(t * 0.8) * 0.02} />
      <Gloves f={f} l={V(-0.5, ip(f, [F.D, F.D + 40], [-0.95, -0.6]), -1.05)} r={V(0.5, -0.85, -1.1)} lr={[0.55, 0.3, 0.35]} rr={[0.3, -0.25, -0.3]} />
    </>
  );
};

// ---------- E: невидимая опасность — дозиметр на руке ----------
export const Dosimeter: React.FC<{ v: number; f: number }> = ({ v, f }) => {
  const { c, t } = React.useMemo(() => { const c = document.createElement("canvas"); c.width = 320; c.height = 200; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, t }; }, []);
  const g = c.getContext("2d")!;
  g.fillStyle = "#0e1410"; g.fillRect(0, 0, 320, 200);
  const blink = Math.floor(f / 8) % 2 === 0;
  g.fillStyle = blink ? "#ff3b3b" : "#7a1a1a"; g.beginPath(); g.arc(34, 36, 14, 0, Math.PI * 2); g.fill();
  g.font = "800 30px IceMont, sans-serif"; g.fillStyle = "#ffb3b3"; g.textAlign = "left"; g.fillText("STRAHLUNG", 60, 47);
  g.font = "900 78px IceMont, sans-serif"; g.fillStyle = "#ff5050"; g.textAlign = "right"; g.fillText(v.toFixed(2).replace(".", ","), 230, 150);
  g.font = "800 32px IceMont, sans-serif"; g.fillText("Sv/h", 305, 150);
  t.needsUpdate = true;
  return (
    <group>
      <mesh><boxGeometry args={[0.22, 0.05, 0.15]} /><meshStandardMaterial color="#2a2e34" metalness={0.5} roughness={0.4} /></mesh>
      <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.19, 0.12]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>
    </group>
  );
};
export const Streaks: React.FC<{ f: number; c: THREE.Vector3; n?: number; k: number }> = ({ f, c, n = 70, k }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const L = 22 + rnd(i, 1) * 18, ph = ((f + rnd(i, 2) * L) % L) / L;
      const from = c.clone().add(V((rnd(i, 3) - 0.5) * 4, 2.5 + rnd(i, 4) * 2, -3 - rnd(i, 5) * 2));
      const dir = V(-0.25 + (rnd(i, 6) - 0.5) * 0.3, -0.8, 0.55).normalize();
      const p = from.clone().add(dir.clone().multiplyScalar(ph * 9));
      const a = Math.sin(ph * Math.PI) * k;
      return <mesh key={i} position={p} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)}><cylinderGeometry args={[0.004, 0.004, 0.6, 4]} /><meshBasicMaterial color="#bfe3ff" transparent opacity={0.7 * a} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>;
    })}
  </>
);
const ShotE: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.E) / 30;
  const p = eye(10, 6);
  const look = p.clone().add(V(-0.2 + t * 0.03, -0.55, -1));
  const v = lin(f, [F.E, F.F], [0.4, 1.52]);
  return (
    <>
      <IoSurface near={V(8, 0, 4)} />
      <Rocks center={V(8, 0, 4)} R={40} n={160} seed={3} />
      <NearPlume f={f} start={1.1} />
      <Cam pos={p} look={look} fov={50} roll={-0.04} />
      <Gloves f={f} l={V(-0.18, -0.42, -0.85)} lr={[1.3, 0.2, 1.2]} r={V(0.3, -0.5, -0.95)} rr={[0.9, -0.3, -0.2]} gr={0.35}>
        <></>
      </Gloves>
      <OnCam offset={V(-0.06, -0.33, -0.8)} rot={[0.95, 0.15, 0.2]}><Dosimeter v={v} f={f} /></OnCam>
      <Streaks f={f} c={p} k={ip(f, [F.E + 20, F.E + 60], [0, 1])} />
    </>
  );
};

// ---------- F–G: Io из космоса, название; перемотка назад ----------
export const IoOrbit: React.FC<{ f: number; time: number; ang: number; d: number; plumes?: number; hot?: number; psize?: number }> = ({ f, time, ang, d, plumes = 1, hot = 0, psize = 0.09 }) => {
  const limb = onSphere(8, 95);
  const vents = [limb, onSphere(-30, 60), onSphere(35, 130), onSphere(-12, 175), onSphere(50, 80), onSphere(-45, 110)].slice(0, plumes);
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={4000} k={0.6} />
      <directionalLight position={[-6, 2, 8]} intensity={3} color="#fff7ea" />
      <ambientLight intensity={0.04} />
      <Planet map="jupiter.jpg" pos={V(-9, 2.5, -26)} r={9} spin={f * 0.0008 + 1} tilt={0.05} glow="j" />
      <group rotation={[0, -1.2, 0]}>
        <Planet map="io.jpg" r={1} spin={1.0} />
        {vents.map((vp, i) => {
          const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), vp.clone().normalize());
          return (
            <group key={i} position={vp} quaternion={q}>
              <Plume pos={V(0, 0, 0)} time={time + i * 3.3} n={2600} v={0.6} spread={0.6} g={0.82} size={psize} col1="#fff0b8" col2="#a9c2ff" op={0.45} seed={5 + i} />
            </group>
          );
        })}
        {hot > 0 && Array.from({ length: 14 }, (_, i) => <sprite key={"h" + i} position={onSphere((rnd(i, 1) - 0.5) * 120, 60 + rnd(i, 2) * 160, 1.003)} scale={0.05 + rnd(i, 3) * 0.06}><spriteMaterial map={glowTex()} color="#ff6a1a" transparent opacity={hot * (0.6 + 0.4 * Math.sin(f * 0.2 + i))} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>)}
      </group>
      <Cam pos={V(Math.sin(ang) * d, 0.35, Math.cos(ang) * d)} look={V(0, 0, 0)} fov={42} near={0.01} far={10000} />
    </>
  );
};
const ShotFG: React.FC<{ f: number }> = ({ f }) => {
  const tF = (f - F.F) / 30;
  // в G время идёт назад (выброс «втягивается»), камера быстро облетает назад
  const back = f >= F.G ? ((f - F.G) / 30) ** 1.6 * 9 : 0;
  const time = 20 + tF - back;
  const ang = lerp(0.2, 0.55, sm(0, 1, tF / 4.2)) - (f >= F.G ? ((f - F.G) / 30) * 1.4 : 0);
  const d = lerp(4.2, 3.3, sm(0, 1, tF / 4.2));
  return <IoOrbit f={f} time={time} ang={ang} d={d} plumes={2} />;
};

// ---------- H: корабль летит к Юпитеру ----------
const ShotH: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.H) / 30;
  const sp = V(lerp(-30, 26, t / 2.8), lerp(-3, 2, t / 2.8), lerp(-10, -26, t / 2.8));
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={4000} k={0.6} />
      <directionalLight position={[-50, 20, 60]} intensity={2.8} color="#fff7ea" />
      <ambientLight intensity={0.08} />
      <Planet map="jupiter.jpg" pos={V(60, 10, -420)} r={190} spin={1.3 + f * 0.0005} tilt={0.05} glow="j" />
      <Planet map="io.jpg" pos={V(-80, -20, -320)} r={5} spin={1} />
      <Ship pos={sp} rot={[0.05, -1.3 + t * 0.06, 0.1]} s={1} f={f} />
      <Cam pos={V(lerp(-4, 6, t / 2.8), 1.5, 14)} look={sp.clone().lerp(V(60, 10, -420), 0.08)} fov={48} near={0.1} far={10000} />
    </>
  );
};

// ---------- I: в Юпитер влезает больше тысячи Земель ----------
const EARTH_R = 0.0911;
const earthSpots = (() => {
  const s: THREE.Vector3[] = [];
  const st = 0.155;
  for (let x = -1; x <= 1; x += st) for (let y = -1; y <= 1; y += st) for (let z = -1; z <= 1; z += st) { const p = V(x + (Math.round(y / st) % 2) * st * 0.5, y, z + (Math.round(x / st) % 2) * st * 0.5); if (p.length() < 1 - EARTH_R * 0.7) s.push(p); }
  return s.sort((a, b) => a.y - b.y + (rnd(Math.round(a.x * 99), Math.round(a.z * 99)) - 0.5) * 0.1);
})();
const Earths: React.FC<{ k: number }> = ({ k }) => {
  const mesh = React.useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ roughness: 0.8, map: tx("earth.jpg"), emissiveMap: tx("earth.jpg"), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.35 }), earthSpots.length);
    m.frustumCulled = false; return m;
  }, []);
  const o = new THREE.Object3D(), N = earthSpots.length;
  for (let i = 0; i < N; i++) {
    const a = c01((k * N * 1.15 - i) / (N * 0.06));
    o.position.copy(earthSpots[i]); o.scale.setScalar(EARTH_R * a + 1e-5); o.rotation.set(0, i, 0); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
const ShotI: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.I) / 30;
  const k = ip(f, [s2f(36.0), s2f(38.6)], [0, 1]);
  const ghost = ip(f, [s2f(35.2), s2f(36.0)], [1, 0.22]);
  const ang = 0.4 + t * 0.12;
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={4000} k={0.5} />
      <directionalLight position={[-5, 3, 6]} intensity={2.8} color="#fff7ea" />
      <ambientLight intensity={0.25} />
      <Planet map="jupiter.jpg" r={1} spin={1.3 + f * 0.001} opacity={ghost} glow="j" />
      <Earths k={k} />
      <Planet map="earth.jpg" pos={V(1.35, 0, 0.3)} r={EARTH_R} spin={f * 0.01} glow="e" opacity={1 - ip(f, [s2f(36.0), s2f(36.6)], [0, 1])} />
      <Label3D pos={V(1.35, 0.22, 0.3)} text="Erde" o={ip(f, [F.I + 4, F.I + 14, s2f(36.0), s2f(36.5)], [0, 1, 1, 0])} h={0.06} />
      <Cam pos={V(Math.sin(ang) * 3.6, 0.6, Math.cos(ang) * 3.6)} look={V(0.15, 0, 0)} fov={45} near={0.01} far={10000} />
    </>
  );
};

// ---------- J: почти сто лун ----------
const MOONS = Array.from({ length: 95 }, (_, i) => ({ r: 1.6 + (i < 4 ? [4.2, 6.7, 10.7, 18.8][i] : 2 + rnd(i, 1) ** 1.6 * 40), ph: rnd(i, 2) * 6.28, sp: 0, inc: (rnd(i, 3) - 0.5) * (i < 8 ? 0.05 : 0.9), big: i < 4 }));
const ShotJ: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.J) / 30;
  const d = lerp(9, 70, sm(0, 1, t / 2.4));
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={4000} k={0.5} />
      <directionalLight position={[-5, 3, 6]} intensity={2.8} color="#fff7ea" />
      <ambientLight intensity={0.15} />
      <Planet map="jupiter.jpg" r={1} spin={1.3 + f * 0.001} glow="j" />
      {MOONS.map((m, i) => {
        const a = c01((t * 1.25 - (m.r / 45)) * 3);
        const ang = m.ph + t * 2.4 / Math.sqrt(m.r);
        const p = V(Math.cos(ang) * m.r, Math.sin(ang) * m.r * Math.sin(m.inc), Math.sin(ang) * m.r * Math.cos(m.inc));
        return (
          <group key={i}>
            <mesh rotation={[Math.PI / 2 - m.inc, 0, 0]}><torusGeometry args={[m.r, m.big ? 0.02 : 0.012, 4, 128]} /><meshBasicMaterial color={m.big ? "#FFD60A" : "#8fb4ff"} transparent opacity={0.35 * a} depthWrite={false} /></mesh>
            {m.big ? <Planet map={i === 0 ? "io.jpg" : "moon.jpg"} pos={p} r={0.12 * a + 1e-4} /> : <mesh position={p} scale={0.05 * a + 1e-4}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#b8b0a4" /></mesh>}
          </group>
        );
      })}
      <Cam pos={V(d * 0.35, d * 0.42, d)} look={V(0, 0, 0)} fov={45} near={0.01} far={10000} />
    </>
  );
};

// ---------- K: «как пицца» — пицца рядом с Io, потом полёт над цветами ----------
const Pizza: React.FC<{ pos: THREE.Vector3; rot: number; s: number }> = ({ pos, rot, s }) => (
  <group position={pos} rotation={[Math.PI / 2 - 0.25, 0, rot]} scale={s}>
    <mesh><cylinderGeometry args={[1, 1, 0.08, 64]} /><meshStandardMaterial color="#d99a48" roughness={0.8} /></mesh>
    <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.9, 0.9, 0.02, 64]} /><meshStandardMaterial color="#e8c43a" roughness={0.6} /></mesh>
    {Array.from({ length: 22 }, (_, i) => {
      const a = rnd(i, 1) * 6.28, r = Math.sqrt(rnd(i, 2)) * 0.78, kind = i % 4;
      const col = ["#c8452a", "#1e1610", "#f4f0e6", "#e07a22"][kind];
      return <mesh key={i} position={[Math.cos(a) * r, 0.06, Math.sin(a) * r]} scale={[1, 1, 1]}><cylinderGeometry args={[kind === 1 ? 0.05 : 0.1 + rnd(i, 3) * 0.06, kind === 1 ? 0.05 : 0.1, 0.02, 20]} /><meshStandardMaterial color={col} roughness={0.5} /></mesh>;
    })}
  </group>
);
const ShotK: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.K) / 30;
  const fly = sm(3.0, 3.6, t);
  // часть 1: пицца и Io рядом; часть 2: облёт низко над поверхностью
  const camA = V(lerp(0.9, 1.2, t / 3), 0.25, lerp(4.0, 3.4, t / 3));
  const u = Math.max(0, t - 3.2);
  const lon = 40 + u * 9, lat = 5 + Math.sin(u * 0.5) * 6;
  const camB = onSphere(lat, lon, 2.05), lookB = onSphere(lat - 10, lon + 30, 1.0);
  const pos = camA.clone().lerp(camB, fly), look = V(0.6, 0, 0).lerp(lookB, fly);
  const pz = ip(f, [F.K, F.K + 15], [0, 1]) * (1 - sm(2.6, 3.2, t));
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={4000} k={0.55} />
      <directionalLight position={V(-3, 3, 8).lerp(camB.clone().multiplyScalar(6).add(V(0, 2.5, 0)), fly).toArray()} intensity={lerp(3, 1.7, fly)} color="#fff7ea" />
      <ambientLight intensity={0.12} />
      <Planet map="io.jpg" r={1} spin={0} />
      {pz > 0.001 && <Pizza pos={V(2.35 + (1 - pz) * 0.6, 0, 0.2)} rot={t * 0.25} s={0.95 * pz + 1e-4} />}
      <Cam pos={pos} look={look} fov={lerp(42, 55, fly)} near={0.005} far={10000} roll={fly * Math.sin(u * 0.6) * 0.05} />
    </>
  );
};

// ---------- L: «Das ist Io» ----------
const ShotL: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.L) / 30;
  return (
    <>
      <IoOrbit f={f} time={30 + t} ang={-0.35 + t * 0.12} d={lerp(3.0, 2.7, t / 1.6)} plumes={1} />
      <Label3D pos={V(0, 1.35, 0)} text="IO" sub="Mond des Jupiter" o={ip(f, [F.L + 3, F.L + 12], [0, 1])} h={0.13} color="#FFD60A" />
    </>
  );
};

// ---------- M: Io и наша Луна рядом ----------
const ShotM: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.M) / 30;
  const k = ip(f, [F.M, F.M + 30], [0, 1]);
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={4000} k={0.5} />
      <directionalLight position={[-3, 2, 8]} intensity={3} color="#fff7ea" />
      <ambientLight intensity={0.1} />
      <Planet map="io.jpg" pos={V(-lerp(1.6, 1.08, k), 0, 0)} r={1} spin={t * 0.1} />
      <Planet map="moon.jpg" pos={V(lerp(1.6, 1.08, k), 0, 0)} r={0.954} spin={t * 0.1 + 3} />
      <Label3D pos={V(-1.08, -1.25, 0)} text="Io" sub="3.643 km" o={ip(f, [F.M + 6, F.M + 14], [0, 1])} h={0.08} />
      <Label3D pos={V(1.08, -1.25, 0)} text="Mond" sub="3.474 km" o={ip(f, [F.M + 6, F.M + 14], [0, 1])} h={0.08} />
      <Cam pos={V(Math.sin(t * 0.1) * 0.3, 0.2, lerp(5.6, 5.1, t / 1.6))} look={V(0, -0.1, 0)} fov={45} near={0.01} far={10000} />
    </>
  );
};

// ---------- N: «самое дикое место»: много извержений и горячих точек ----------
const ShotN: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.N) / 30;
  return <IoOrbit f={f} time={40 + t} ang={lerp(0.7, 1.25, t / 4.5)} d={lerp(3.2, 2.7, t / 4.5)} plumes={6} hot={1} psize={0.05} />;
};

// ---------- O: посадка ----------
const LAND = V(40, 0, 20);
const ShotO: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.O) / 30;
  const td = 1.25; // касание, сек
  const y = t < td ? 18 * (1 - t / td) ** 2 : 0;
  const g = ioH(LAND.x, LAND.z);
  const lp = V(LAND.x, g + y, LAND.z);
  return (
    <>
      <IoSurface near={LAND} shadows />
      <Rocks center={LAND} R={50} n={180} seed={7} />
      <Rocks center={LAND} R={9} n={260} seed={57} r0={0.6} sz={0.12} />
      <Lander pos={lp} yaw={0.3} burn={t < td + 0.2 ? 1 : ip(f, [F.O + Math.round((td + 0.2) * 30), F.O + Math.round((td + 0.6) * 30)], [1, 0])} f={f} />
      <Kick c={V(LAND.x, g, LAND.z)} f={f} t0={F.O + Math.round(0.4 * 30)} n={260} v={9} size={0.12} />
      <Cam pos={V(LAND.x + 18 - t * 1.2, g + 3.5 + t * 0.3, LAND.z + 16 - t)} look={V(LAND.x, g + 3 + y * 0.5, LAND.z)} fov={50} />
    </>
  );
};

// ---------- P: ты в скафандре — смотришь на перчатки ----------
const DOOR = (() => { const p = V(LAND.x + Math.sin(0.3) * 1.9, 0, LAND.z + Math.cos(0.3) * 1.9); return V(p.x, ioH(LAND.x, LAND.z) + 2.55, p.z); })();
const OUT = V(Math.sin(0.3), 0, Math.cos(0.3));
const ShotP: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.P) / 30;
  const pitch = ip(f, [F.P, F.P + 40, s2f(60.0), F.Q], [-0.55, -0.45, -0.25, -0.15]);
  const p = DOOR.clone().add(OUT.clone().multiplyScalar(0.3));
  const look = p.clone().add(V(OUT.x * Math.cos(pitch) + Math.sin(t * 0.4) * 0.1, Math.sin(pitch), OUT.z * Math.cos(pitch)));
  const up = ip(f, [F.P + 5, F.P + 45], [0, 1]);
  const turn = Math.sin(t * 1.3) * 0.25 * up;
  return (
    <>
      <IoSurface near={LAND} shadows />
      <Rocks center={LAND} R={50} n={180} seed={7} />
      <Rocks center={LAND} R={9} n={260} seed={57} r0={0.6} sz={0.12} />
      <Lander pos={V(LAND.x, ioH(LAND.x, LAND.z), LAND.z)} yaw={0.3} f={f} door={1} />
      <Cam pos={p} look={look} fov={60} />
      <Gloves f={f} l={V(-0.34, lerp(-0.95, -0.4, up), -0.95)} r={V(0.34, lerp(-0.95, -0.4, up), -0.98)} lr={[0.35, 0.35 + turn, 0.45]} rr={[0.35, -0.35 - turn, -0.45]} gl={0.15 + turn * 0.4} gr={0.15} />
    </>
  );
};

// ---------- Q: первый шаг ----------
const ShotQ: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.Q) / 30;
  const base = DOOR.clone().add(OUT.clone().multiplyScalar(0.6));
  const gx = base.x + OUT.x * t * 0.7, gz = base.z + OUT.z * t * 0.7;
  const gy = ioH(gx, gz);
  // мягкое «падение» с порога (слабая тяжесть)
  const fallT = Math.max(0, t - 0.3);
  const eyeY = Math.max(gy + 1.7, DOOR.y + 0.0 - 0.5 * 1.8 * fallT * fallT);
  const land = eyeY <= gy + 1.7 + 0.001;
  const bob = land ? Math.sin((t - 1.4) * 4) * 0.04 * c01(t - 1.4) : 0;
  const p = V(gx, eyeY + bob, gz);
  const qp = ip(f, [F.Q, F.Q + 40, F.Q + 60], [-0.62, -0.62, -0.32]);
  const look = p.clone().add(V(OUT.x * 0.8, qp, OUT.z * 0.8));
  const lift: [number, number] = land ? [0, Math.max(0, Math.sin((t - 1.4) * 2.2)) * 0.12] : [0.15, 0.05];
  return (
    <>
      <IoSurface near={LAND} shadows />
      <Rocks center={LAND} R={50} n={180} seed={7} />
      <Rocks center={LAND} R={9} n={260} seed={57} r0={0.6} sz={0.12} />
      <Lander pos={V(LAND.x, ioH(LAND.x, LAND.z), LAND.z)} yaw={0.3} f={f} door={1} />
      <Boots pos={V(gx + OUT.x * 0.15, land ? gy : eyeY - 1.7, gz + OUT.z * 0.15)} yaw={Math.atan2(-OUT.x, -OUT.z)} lift={lift} />
      <Kick c={V(gx + OUT.x * 0.2, gy, gz + OUT.z * 0.2)} f={f} t0={F.Q + Math.round(1.35 * 30)} n={120} v={0.9} g={1.8} size={0.02} />
      <Cam pos={p} look={look} fov={62} />
      <Gloves f={f} l={V(-0.5, -0.62, -1.0)} r={V(0.5, -0.62, -1.02)} />
    </>
  );
};

// ---------- R: камень падает медленно (Io) рядом с «земным» камнем ----------
const SPOT = V(52, 0, 30);
export const Stone: React.FC<{ pos: THREE.Vector3; ghost?: boolean; s?: number }> = ({ pos, ghost, s = 0.09 }) => (
  <mesh position={pos} scale={s}><dodecahedronGeometry args={[1, 0]} />{ghost ? <meshBasicMaterial color="#7cc8f2" transparent opacity={0.45} wireframe /> : <meshStandardMaterial color="#6a5236" roughness={0.9} flatShading />}</mesh>
);
export const dropY = (t: number, g: number, h: number) => { if (t <= 0) return h; const tf = Math.sqrt(2 * h / g); if (t < tf) return h - 0.5 * g * t * t; const v = g * tf * 0.3, t2 = t - tf; const y = v * t2 - 0.5 * g * t2 * t2; return Math.max(0, y); };
const ShotR: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.R) / 30;
  const g0 = ioH(SPOT.x, SPOT.z);
  const p = V(SPOT.x - 0.1, g0 + 1.62, SPOT.z + 1.25);
  const look0 = V(SPOT.x, g0 + 0.55, SPOT.z - 1.4);
  const look = look0;
  const rel = 0.9;
  const open = ip(f, [F.R + Math.round(rel * 30) - 4, F.R + Math.round(rel * 30) + 2], [0.8, 0]);
  const lift = ip(f, [F.R + 30, F.R + 50], [0, 0.1]);
  const handW = camPoint(p, look, V(0.2, -0.17 + lift, -0.95));
  const ghostW = camPoint(p, look, V(-0.12, -0.17, -0.95));
  const hold = handW.clone();
  const gs = ghostW.clone();
  const h = hold.y - (g0 + 0.1);
  const yIo = dropY(t - rel, 1.8, h), yE = dropY(t - rel, 9.81, h);
  return (
    <>
      <IoSurface near={SPOT} shadows />
      <Rocks center={SPOT} R={40} n={140} seed={11} />
      <Rocks center={SPOT} R={9} n={260} seed={61} r0={0.6} sz={0.12} />
      <Cam pos={p.clone().lerp(V(hold.x - 0.45, g0 + 1.15, hold.z + 0.8), sm(2.3, 5.5, t))} look={look0.clone().lerp(V(hold.x - 0.12, g0, hold.z), ip(f, [F.R + 30, F.R + 60], [0, 0.85]))} fov={52} />
      <Gloves f={f} l={V(-0.45, -0.55, -0.95)} gl={0.3} r={V(0.3, -0.42 + lift, -1.0)} gr={open} />
      <Stone pos={t < rel ? hold : V(hold.x, g0 + 0.1 + yIo, hold.z)} s={0.08} />
      <Stone pos={V(gs.x, g0 + 0.1 + (t < rel ? h : yE), gs.z)} ghost s={0.08} />
      <Label3D pos={V(gs.x, g0 + 0.3 + (t < rel ? h : yE), gs.z)} text="Erde" sub="100 %" o={ip(f, [F.R + 10, F.R + 20], [0, 1])} h={0.1} color="#7cc8f2" />
      <Label3D pos={V(hold.x, g0 + 0.3 + (t < rel ? h : yIo), hold.z)} text="Io" sub="18 %" o={ip(f, [F.R + 10, F.R + 20], [0, 1])} h={0.1} color="#FFD60A" />
    </>
  );
};

// ---------- S: весы: 80 кг → 15 кг ----------
const SC = V(56, 0, 24);
const ShotS: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.Sx) / 30;
  const g0 = ioH(SC.x, SC.z);
  const kg = lin(f, [F.Sx, F.Sx + 20, s2f(71.4), s2f(72.4)], [0, 80, 80, 14.6]);
  const p = V(SC.x + 0.05, g0 + 1.72, SC.z + 0.75 - t * 0.04);
  const look = V(SC.x, g0, SC.z - 0.05);
  return (
    <>
      <IoSurface near={SC} shadows />
      <Rocks center={SC} R={40} n={140} seed={13} />
      <Rocks center={SC} R={9} n={260} seed={63} r0={0.6} sz={0.12} />
      <Scale pos={V(SC.x, g0, SC.z)} yaw={0} kg={kg} f={f} />
      <Boots pos={V(SC.x, g0 + 0.055, SC.z - 0.02)} yaw={0} spread={0.085} />
      <Cam pos={p} look={look} fov={ip(f, [F.Sx, F.Sx + 45], [48, 27])} roll={Math.sin(t) * 0.02} />

      <Label3D pos={V(SC.x, g0 + 0.5, SC.z - 0.05)} text="auf der Erde" o={ip(f, [F.Sx + 15, F.Sx + 25, s2f(71.3), s2f(71.8)], [0, 1, 1, 0])} h={0.075} color="#7cc8f2" />
      <Label3D pos={V(SC.x, g0 + 0.5, SC.z - 0.05)} text="auf Io" o={ip(f, [s2f(71.8), s2f(72.3)], [0, 1])} h={0.075} color="#FFD60A" />
    </>
  );
};

// ---------- T: прыжок почти на 3 м ----------
const JP = V(30, 0, 40);
const ShotT: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - F.T) / 30;
  const g0 = ioH(JP.x, JP.z);
  const t0 = 0.35, v0 = Math.sqrt(2 * 1.8 * 2.8);
  const tt = Math.max(0, t - t0);
  let h = v0 * tt - 0.9 * tt * tt; if (h < 0) h = 0;
  const crouch = t < t0 ? -0.25 * Math.sin((t / t0) * Math.PI / 2) : 0;
  const p = V(JP.x, g0 + 1.7 + h + crouch, JP.z - t * 0.6);
  const look = p.clone().add(V(0.1, lerp(-0.42, -0.95, c01(h / 2.8)), -1));
  return (
    <>
      <IoSurface near={JP} />
      <Rocks center={JP} R={50} n={170} seed={17} />
      <Boots pos={V(JP.x, g0 + h + 0.02, JP.z - t * 0.6 - 0.15)} yaw={0} lift={[h > 0 ? 0.08 : 0, h > 0 ? 0.03 : 0]} />
      <Kick c={V(JP.x, g0, JP.z)} f={f} t0={F.T + Math.round(t0 * 30)} n={90} v={1.2} g={1.8} size={0.025} />
      <Cam pos={p} look={look} fov={62} roll={Math.sin(t * 1.2) * 0.03} />
      <Gloves f={f} l={V(-0.52, -0.55 + c01(h) * 0.12, -1.0)} r={V(0.52, -0.55 + c01(h) * 0.12, -1.02)} gl={0.3} gr={0.3} />
      <Label3D pos={V(JP.x + 1.2, g0 + 1.4, JP.z - 2.2)} text={`${(h + 0.0).toFixed(1).replace(".", ",")} m`} o={ip(f, [F.T + 25, F.T + 35], [0, 1]) * (1 - ip(f, [F.U - 12, F.U - 2], [0, 1]))} h={0.07} color="#FFD60A" />
    </>
  );
};

// ---------- U, X, Y: телефон в руках ----------
const phoneDraw = (f: number, mode: "net" | "map" | "weather") => (ctx: CanvasRenderingContext2D, W: number, H: number) => {
  scr.text(ctx, mode === "net" ? "Kein Netz" : "✕ Netz", 26, 46, 22, "#fff", 700, "left");
  scr.text(ctx, "96 %", W - 26, 46, 22, "#fff", 800, "right");
  if (mode === "net") {
    const vib = f < F.U + 25 ? Math.sin(f * 3) * 4 : 0;
    scr.text(ctx, "Io", W / 2 + vib, 200, 90, "#fff", 900);
    scr.text(ctx, "Jupitersystem", W / 2, 250, 26, "#dfe8ff", 600);
    scr.notif(ctx, W, 320, "Kein Netz", "Keine Verbindung möglich", ip(f, [F.U + 30, F.U + 40], [0, 1]), "✕");
  } else if (mode === "map") {
    ctx.fillStyle = "#d9c25a"; ctx.fillRect(20, 80, W - 40, 470);
    for (let i = 0; i < 26; i++) { ctx.fillStyle = ["#b8452a", "#2a1e14", "#efe9d8", "#c8902f"][i % 4]; ctx.beginPath(); ctx.arc(30 + rnd(i, 1) * (W - 60), 95 + rnd(i, 2) * 440, 6 + rnd(i, 3) * 26, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#d7263d"; ctx.beginPath(); ctx.arc(W / 2, 320, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.96)"; ctx.beginPath(); ctx.roundRect(20, 580, W - 40, 130, 20); ctx.fill();
    scr.text(ctx, "Karten", W / 2, 625, 26, "#1e1b18", 900);
    scr.text(ctx, "Route nicht gefunden", W / 2, 675, 26, "#d7263d", 800);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3a3f55"); g.addColorStop(1, "#1a1c28"); ctx.fillStyle = g; ctx.fillRect(0, 60, W, H - 60);
    scr.text(ctx, "Wetter · Io", W / 2, 130, 28, "#dfe8ff", 700);
    for (let i = 0; i < 18; i++) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(W / 2 - 80 + rnd(i, 1) * 160, 190 + ((rnd(i, 2) * 140 + f * 1.2) % 140), 4 + rnd(i, 3) * 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#e8e8f0"; ctx.beginPath(); ctx.ellipse(W / 2, 200, 90, 40, 0, 0, Math.PI * 2); ctx.fill();
    scr.text(ctx, "Schwefelschnee", W / 2, 420, 38, "#FFD60A", 900);
  }
};
const PHONE_CFG = {
  net: { c: V(34, 0, 36), yaw: (t: number) => 0.1 + t * 0.05, pitch: () => -0.32, seed: 19 },
  map: { c: V(-70, 0, 90), yaw: (t: number) => 1.1 + Math.sin(t * 0.9) * 0.45, pitch: (t: number) => -0.28 + Math.sin(t * 0.7) * 0.05, seed: 23 },
  weather: { c: V(110, 0, -60), yaw: (t: number) => Math.atan2(-JUP_DIR.x, -JUP_DIR.z) + 0.25 - t * 0.04, pitch: (t: number) => ip(t, [0, 0.8, 2.2], [-0.3, -0.3, 0.05]), seed: 29 },
};
const PhoneShot: React.FC<{ f: number; mode: "net" | "map" | "weather"; t0: number; snow?: number }> = ({ f, mode, t0, snow = 0 }) => {
  const t = (f - t0) / 30;
  const cfg = PHONE_CFG[mode];
  const yaw = cfg.yaw(t), dir = V(-Math.sin(yaw), 0, -Math.cos(yaw)), side = V(Math.cos(yaw), 0, -Math.sin(yaw));
  const walk = t * 0.75;
  const gx = cfg.c.x + dir.x * walk + side.x * Math.sin(t * 2.1) * 0.03, gz = cfg.c.z + dir.z * walk + side.z * Math.sin(t * 2.1) * 0.03;
  const p = eye(gx, gz, 1.7 + Math.abs(Math.sin(t * 2.1)) * 0.045);
  const pt = cfg.pitch(t);
  const look = p.clone().add(V(dir.x, Math.tan(pt) + Math.sin(t * 4.2) * 0.012, dir.z));
  const lift = ip(f, [t0, t0 + 10], [0.15, 0]);
  const bob = Math.sin(t * 4.2) * 0.012;
  return (
    <>
      <IoSurface near={cfg.c} />
      <Rocks center={cfg.c} R={50} n={170} seed={cfg.seed} />
      <Rocks center={cfg.c} R={12} n={220} seed={cfg.seed + 50} r0={0.6} sz={0.12} />
      <Cam pos={p} look={look} fov={50} roll={Math.sin(t * 2.1) * 0.012} />
      <Gloves f={f} phone={phoneDraw(f, mode)} r={V(0.1, -0.43 - lift + bob, -0.95)} rr={[0.12, -0.15, -0.06]} l={V(-0.36, -0.5 - lift + bob, -0.92)} lr={[0.5, 0.3, 0.4]} gl={0.25 + Math.sin(t * 1.5) * 0.1} />
      {snow > 0 && Array.from({ length: 160 }, (_, i) => {
        const L = 90 + rnd(i, 1) * 60, ph = ((f + rnd(i, 2) * L) % L) / L;
        const q = camPoint(p, look, V((rnd(i, 3) - 0.5) * 6, 2.2 - ph * 4.4, -1.2 - rnd(i, 4) * 5)).add(V(Math.sin(f / 30 + i) * 0.1, 0, 0));
        return <mesh key={i} position={q}><sphereGeometry args={[0.012 + rnd(i, 5) * 0.01, 5, 4]} /><meshBasicMaterial color="#f6f6ff" transparent opacity={snow * Math.sin(ph * Math.PI)} /></mesh>;
      })}
    </>
  );
};

// ---------- V–W: расстояние до Земли и сообщение со скоростью света ----------
const ShotVW: React.FC<{ f: number }> = ({ f }) => {

  const k = ip(f, [F.Vv, F.Vv + 60], [0, 1]);
  const ioP = V(0, 0, 0), earthP = V(-600, 0, 40);
  const camP = V(lerp(8, -300, k), lerp(3, 160, k), lerp(14, 420, k));
  const look = V(lerp(0, -300, k), 0, lerp(0, 20, k));
  const msg = ip(f, [s2f(83.6), s2f(86.5)], [0, 1]);
  const mp = ioP.clone().lerp(earthP, msg);
  const dash = Array.from({ length: 60 }, (_, i) => ioP.clone().lerp(earthP, (i + 0.5) / 60));
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky r={4000} k={0.5} />
      <directionalLight position={[-600, 30, 60]} intensity={2.8} color="#fff7ea" />
      <ambientLight intensity={0.12} />
      <SunDisc pos={V(-640, 0, -80)} s={14} />
      <Planet map="jupiter.jpg" pos={V(8, 0, -30)} r={14} spin={1.2 + f * 0.0006} glow="j" />
      <Planet map="io.jpg" pos={ioP} r={0.6} spin={1} />
      <Planet map="earth.jpg" pos={earthP} r={1.2} glow="e" />
      {dash.map((d, i) => <mesh key={i} position={d}><sphereGeometry args={[0.35 + k * 1.2, 6, 4]} /><meshBasicMaterial color="#FFD60A" transparent opacity={0.5 * ip(f, [F.Vv + 5, F.Vv + 25], [0, 1])} /></mesh>)}
      {f >= s2f(83.4) && <>
        <sprite position={mp} scale={8 + k * 30}><spriteMaterial map={glowTex()} color="#9fd0ff" transparent blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
        <Label3D pos={mp.clone().add(V(0, 12 + k * 30, 0))} text="„Hallo, Mama!“" o={ip(f, [s2f(83.4), s2f(83.8)], [0, 1]) * (1 - ip(f, [s2f(86.4), s2f(86.8)], [0, 1]))} h={0.06} />
      </>}
      <Label3D pos={earthP.clone().add(V(0, 26, 0))} text="Erde" o={ip(f, [F.Vv + 40, F.Vv + 55], [0, 1])} h={0.06} color="#7cc8f2" />
      <Label3D pos={V(0, 24, 0)} text="Io" o={ip(f, [F.Vv + 40, F.Vv + 55], [0, 1])} h={0.06} color="#FFD60A" />
      <Cam pos={camP} look={look} fov={45} near={0.05} far={10000} />
    </>
  );
};
export const BIG: React.CSSProperties = { position: "absolute", left: 960, transform: "translateX(-50%)", fontFamily: "IceMont", fontWeight: 900, color: "white", textShadow: "0 8px 0 rgba(0,0,0,0.45), 0 0 30px rgba(0,0,0,0.5)", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", textAlign: "center" };

// ---------- сцены и оболочка ----------
const SHOTS: { from: number; r: (f: number) => React.ReactNode; visor?: boolean }[] = [
  { from: F.A, r: (f) => <ShotAB f={f} />, visor: true },
  { from: F.C, r: (f) => <ShotC f={f} /> },
  { from: F.D, r: (f) => <ShotD f={f} />, visor: true },
  { from: F.E, r: (f) => <ShotE f={f} />, visor: true },
  { from: F.F, r: (f) => <ShotFG f={f} /> },
  { from: F.H, r: (f) => <ShotH f={f} /> },
  { from: F.I, r: (f) => <ShotI f={f} /> },
  { from: F.J, r: (f) => <ShotJ f={f} /> },
  { from: F.K, r: (f) => <ShotK f={f} /> },
  { from: F.L, r: (f) => <ShotL f={f} /> },
  { from: F.M, r: (f) => <ShotM f={f} /> },
  { from: F.N, r: (f) => <ShotN f={f} /> },
  { from: F.O, r: (f) => <ShotO f={f} /> },
  { from: F.P, r: (f) => <ShotP f={f} />, visor: true },
  { from: F.Q, r: (f) => <ShotQ f={f} />, visor: true },
  { from: F.R, r: (f) => <ShotR f={f} />, visor: true },
  { from: F.Sx, r: (f) => <ShotS f={f} />, visor: true },
  { from: F.T, r: (f) => <ShotT f={f} />, visor: true },
  { from: F.U, r: (f) => <PhoneShot f={f} mode="net" t0={F.U} />, visor: true },
  { from: F.Vv, r: (f) => <ShotVW f={f} /> },
  { from: F.X, r: (f) => <PhoneShot f={f} mode="map" t0={F.X} />, visor: true },
  { from: F.Y, r: (f) => <PhoneShot f={f} mode="weather" t0={F.Y} snow={ip(f, [F.Y + 10, F.Y + 40], [0, 1])} />, visor: true },
];
const HOOK_SEC = 3 * 3600 + 51 * 60 + 20; // в тизере уже почти 4 часа
const timerSec = (f: number) => {
  if (f < F.G) return HOOK_SEC + (f / 30) * 6;
  if (f < F.H) return (HOOK_SEC + (F.G / 30) * 6) * (1 - ip(f, [F.G, F.H - 6], [0, 1]));
  return f < STEP ? 0 : (f - STEP) / 30 * 12;
};
const SFX: { at: number; src: string; vol?: number; len?: number }[] = [
  { at: 0, src: "ameise/sfx/rumble.mp3", vol: 0.45, len: 110 },
  { at: F.B + 30, src: "tiefsee/sfx/hiss.mp3", vol: 0.35, len: 120 },
  { at: F.B + 32, src: "ameise/sfx/thunder.mp3", vol: 0.35, len: 90 },
  { at: F.C, src: "ameise/sfx/whoosh_deep.mp3", vol: 0.25, len: 90 },
  { at: F.E, src: "io/sfx/geiger.mp3", vol: 0.3, len: F.F - F.E + 10 },
  { at: F.F, src: "ameise/sfx/whoosh.mp3", vol: 0.2, len: 40 },
  { at: F.G, src: "io/sfx/whoosh_rev.mp3", vol: 0.35, len: 60 },
  { at: F.H, src: "ameise/sfx/whoosh_deep.mp3", vol: 0.3, len: 80 },
  { at: F.O, src: "tiefsee/sfx/hiss.mp3", vol: 0.3, len: 50 },
  { at: F.O + 38, src: "tiefsee/sfx/rocks.mp3", vol: 0.3, len: 50 },
  { at: F.P, src: "ameise/sfx/breath.mp3", vol: 0.25, len: 110 },
  { at: F.Q + 42, src: "tiefsee/sfx/rocks.mp3", vol: 0.18, len: 40 },
  { at: F.R + 60, src: "tiefsee/sfx/rocks.mp3", vol: 0.15, len: 30 },
  { at: s2f(72.4), src: "io/sfx/beep.mp3", vol: 0.25, len: 10 },
  { at: F.Sx + 20, src: "io/sfx/beep.mp3", vol: 0.25, len: 10 },
  { at: F.T + 10, src: "ameise/sfx/whoosh.mp3", vol: 0.15, len: 40 },
  { at: F.U, src: "ameise/sfx/vibrate.mp3", vol: 0.4, len: 30 },
  { at: F.U + 30, src: "ameise/sfx/notif.mp3", vol: 0.3, len: 30 },
  { at: s2f(83.4), src: "tiefsee/sfx/sonar.mp3", vol: 0.2, len: 90 },
  { at: F.X + 4, src: "ameise/sfx/notif.mp3", vol: 0.3, len: 30 },
  { at: F.Y + 4, src: "ameise/sfx/notif.mp3", vol: 0.3, len: 30 },
];

export const IoPart1: React.FC = () => {
  const f = useCurrentFrame();
  const N = P1_FRAMES;
  let k = 0;
  while (k + 1 < SHOTS.length && f >= SHOTS[k + 1].from) k++;
  const shot = SHOTS[k];
  const cuts = SHOTS.slice(1).map((s) => s.from);
  const flash = Math.max(0, ...cuts.map((c) => interpolate(f, [c - 5, c, c + 5], [0, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const white = interpolate(f, [F.H - 8, F.H, F.H + 10], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rew = f >= F.G && f < F.H;
  const sec = timerSec(f);
  const showTimer = f < F.H || f >= STEP;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {!AUDIO_ONLY && (
        <ThreeCanvas shadows width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 50, near: 0.05, far: 30000 }}>
          <Ready f={f}>{shot.r(f)}</Ready>
        </ThreeCanvas>
      )}
      {rew && <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 7px)", mixBlendMode: "screen" }} />}
      {rew && <div style={{ ...BIG, top: 440, fontSize: 150, opacity: 0.85 }}>◀◀</div>}
      {f >= s2f(28.0) && f < F.G + 8 && <div style={{ ...BIG, top: 700, fontSize: 92, opacity: ip(f, [s2f(28.0), s2f(28.4), F.G, F.G + 8], [0, 1, 1, 0]) }}>WIE LANGE ÜBERLEBST DU<br /><span style={{ color: "#FFD60A", fontSize: 130 }}>AUF IO?</span></div>}
      {f >= F.I && f < F.J && <div style={{ ...BIG, top: 70, fontSize: 110, opacity: ip(f, [s2f(36.2), s2f(36.6), F.J - 8, F.J], [0, 1, 1, 0]) }}>{Math.round(lin(f, [s2f(36.0), s2f(38.6)], [0, 1321])).toLocaleString("de-DE")} <span style={{ fontSize: 70 }}>Erden</span></div>}
      {f >= F.J && f < F.K && <div style={{ ...BIG, top: 70, fontSize: 110, opacity: ip(f, [F.J + 10, F.J + 20, F.K - 8, F.K], [0, 1, 1, 0]) }}>{Math.round(lin(f, [F.J + 10, F.K - 10], [0, 95]))} <span style={{ fontSize: 70 }}>Monde</span></div>}
      {f >= F.Vv && f < F.X && <div style={{ ...BIG, top: 70, fontSize: 96, opacity: ip(f, [F.Vv + 30, F.Vv + 40, F.X - 8, F.X], [0, 1, 1, 0]) }}>{f < s2f(83.4) ? <>{Math.round(lin(f, [F.Vv + 30, s2f(82.6)], [0, 600])).toLocaleString("de-DE")} Mio. km</> : <>{Math.round(lin(f, [s2f(83.6), s2f(86.5)], [0, 33]))} Min. <span style={{ fontSize: 60, color: "#FFD60A" }}>{f > s2f(86.8) ? "· nur hin" : ""}</span></>}</div>}
      <AbsoluteFill style={{ background: "#000", opacity: flash }} />
      <AbsoluteFill style={{ background: "#fff6e0", opacity: white }} />
      {shot.visor && <Visor o2={`${Math.round(lin(f, [0, N], [99, 97]))} %`} />}
      {showTimer && <HudTimer sec={sec} />}
      {f >= F.U && <BatteryHud appear={F.U} pct={lin(f, [F.U, N], [97, 95])} />}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)" }} />
      <Grain />
      <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [N - 15, N], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
      <Sequence from={LEAD}><Audio src={staticFile("io/voice.mp3")} endAt={Math.round(P1_END * 30) + 10} /></Sequence>
      <Audio src={staticFile("ameise/music/Lightless_Dawn.mp3")} volume={(x) => 0.16 * interpolate(x, [0, 20, N - 30, N], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {SFX.map((s, j) => <Sequence key={j} from={s.at} durationInFrames={s.len ?? 45}><Audio src={staticFile(s.src)} volume={s.vol ?? 0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};
