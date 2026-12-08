// Морские 3D-объекты для «Marianengraben»: кашалот, косяк рыб, светящиеся рыбки, бутылка под давлением, интерьер капсулы, поверхность снизу
import React, { useMemo } from "react";
import * as THREE from "three";
import { hash } from "../venus10/kit3d";
import { ctex, glowTex } from "./tex";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- кожа кашалота: тёмно-серая, морщины, шрамы ----------
const whaleTex = () => ctex("whale", 1024, 512, (g, w, h) => {
  g.fillStyle = "#45484c"; g.fillRect(0, 0, w, h);
  // светлее на голове (u>0.6 — голова), темнее на хвосте
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(0,0,0,0.25)"); gr.addColorStop(0.6, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(255,255,255,0.08)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // морщины — волнистые полосы поперёк тела
  for (let i = 0; i < 260; i++) {
    const x = hash(i, 1) * w * 0.65, y0 = hash(i, 2) * h, L = 20 + hash(i, 3) * 90;
    g.strokeStyle = `rgba(${hash(i, 4) > 0.5 ? "0,0,0" : "120,125,130"},${0.12 + hash(i, 5) * 0.18})`; g.lineWidth = 1 + hash(i, 6) * 2;
    g.beginPath(); g.moveTo(x, y0); for (let k = 0; k < L; k += 6) g.lineTo(x + Math.sin(k / 9 + i) * 3, y0 + k); g.stroke();
  }
  // шрамы от кальмаров на голове (светлые круги и царапины)
  for (let i = 0; i < 90; i++) {
    const x = w * (0.62 + hash(i, 7) * 0.37), y = hash(i, 8) * h;
    g.strokeStyle = `rgba(200,200,205,${0.15 + hash(i, 9) * 0.25})`; g.lineWidth = 1.5;
    if (hash(i, 10) > 0.5) { g.beginPath(); g.arc(x, y, 3 + hash(i, 11) * 6, 0, 7); g.stroke(); }
    else { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + hash(i, 12) * 50, y + (hash(i, 13) - 0.5) * 20); g.stroke(); }
  }
});

// ---------- кашалот: тело считается каждый кадр (волна от хвоста), голова — квадратная ----------
// Локальные оси: +x — вперёд (голова), +y — вверх. Длина ~16 ед. (1 ед. = 1 м). swim — фаза взмахов.
const NX = 90, NA = 40, L = 16;
const prof = (s: number) => { // s: 0 — кончик хвоста, 1 — лоб
  let r: number;
  if (s < 0.12) r = 0.22 + (s / 0.12) * 0.28;
  else if (s < 0.55) r = 0.5 + Math.pow((s - 0.12) / 0.43, 0.8) * 1.15;
  else r = 1.65;
  if (s > 0.93) r *= Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.93) / 0.07, 2))) * 0.85 + 0.15 * (1 - (s - 0.93) / 0.07);
  return Math.max(0.02, r);
};
export const Whale: React.FC<{ pos: THREE.Vector3; yaw?: number; pitch?: number; swim: number; s?: number; amp?: number }> = ({ pos, yaw = 0, pitch = 0, swim, s: sc = 1, amp = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const idx: number[] = [], uv: number[] = [];
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NA; j++) uv.push(i / NX, j / NA);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    g.setIndex(idx); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((NX + 1) * (NA + 1) * 3), 3));
    return g;
  }, []);
  const wave = (s: number) => amp * 0.55 * Math.pow(1 - s, 2.2) * Math.sin(swim - (1 - s) * 3.2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= NX; i++) {
    const s = i / NX, r = prof(s), x = (s - 0.62) * L, dy = wave(s);
    const n = 2 + 2.2 * sm(0.5, 0.75, s); // квадратнее к голове
    const ry = r * (s < 0.15 ? 1.25 : 1.0), rz = r * (s < 0.15 ? 0.45 : s > 0.6 ? 0.82 : 0.9);
    const hump = s > 0.22 && s < 0.42 ? Math.sin(((s - 0.22) / 0.2) * Math.PI) * 0.25 : 0;
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const yy = Math.sign(sa) * Math.pow(Math.abs(sa), 2 / n) * ry, zz = Math.sign(ca) * Math.pow(Math.abs(ca), 2 / n) * rz;
      p.setXYZ(i * (NA + 1) + j, x, yy + dy + (sa > 0.7 ? hump * (sa - 0.7) / 0.3 : 0), zz);
    }
  }
  p.needsUpdate = true; geo.computeVertexNormals();
  // хвостовые лопасти: следуют за наклоном хвоста
  const ds = 0.02, slope = (wave(ds) - wave(0)) / (ds * L);
  const flukes = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0.2, 0); sh.bezierCurveTo(-0.6, 0.6, -1.6, 1.7, -1.3, 2.3); sh.bezierCurveTo(-0.9, 2.1, -0.5, 1.2, -0.25, 0.08);
    sh.lineTo(-0.25, -0.08); sh.bezierCurveTo(-0.5, -1.2, -0.9, -2.1, -1.3, -2.3); sh.bezierCurveTo(-1.6, -1.7, -0.6, -0.6, 0.2, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 2 });
    g.translate(0, 0, -0.06); g.rotateX(Math.PI / 2);
    return g;
  }, []);
  const mat = <meshStandardMaterial map={whaleTex()} roughness={0.75} metalness={0.05} />;
  const head = (sx: number) => (sx - 0.62) * L;
  return (
    <group position={pos} rotation={[0, yaw, pitch, "YZX"]} scale={sc}>
      <mesh geometry={geo} frustumCulled={false}>{mat}</mesh>
      <group position={[head(0) + 0.05, wave(0), 0]} rotation={[0, 0, Math.atan(slope) * 1.6]}>
        <mesh geometry={flukes}><meshStandardMaterial color="#3a3c3f" roughness={0.8} /></mesh>
      </group>
      {/* нижняя челюсть — узкая, под головой */}
      <mesh position={[head(0.82), -1.45 + wave(0.82), 0]} rotation={[0, 0, 0.04]} scale={[2.6, 0.18, 0.28]}><sphereGeometry args={[1, 24, 12]} /><meshStandardMaterial color="#5a5c60" roughness={0.7} /></mesh>
      {/* глаза и грудные плавники */}
      {[1, -1].map((sd) => (
        <group key={sd}>
          <mesh position={[head(0.66), -0.55 + wave(0.66), sd * 1.33]}><sphereGeometry args={[0.09, 12, 8]} /><meshStandardMaterial color="#0b0b0c" roughness={0.2} /></mesh>
          <mesh position={[head(0.6), -1.0 + wave(0.6), sd * 1.35]} rotation={[sd * 0.9, 0.3 * sd, -0.5 + Math.sin(swim * 0.5) * 0.08]} scale={[0.75, 0.06, 0.35]}><sphereGeometry args={[1, 16, 8]} /><meshStandardMaterial color="#3d3f42" roughness={0.8} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---------- косяк серебристых рыб (на мелководье) ----------
export const FishSchool: React.FC<{ center: THREE.Vector3; f: number; n?: number; R?: number; dir?: number; seed?: number; color?: string }> = ({ center, f, n = 160, R = 4, dir = 0, seed = 1, color = "#9fb7c4" }) => {
  const body = useMemo(() => { const g = new THREE.SphereGeometry(1, 10, 6); g.scale(0.22, 0.07, 0.035); return g; }, []);
  const tail = useMemo(() => { const g = new THREE.ConeGeometry(0.06, 0.12, 4); g.rotateZ(Math.PI / 2); g.scale(1, 1, 0.3); g.translate(-0.25, 0, 0); return g; }, []);
  const mb = useMemo(() => new THREE.InstancedMesh(body, new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.35 }), n), [body, n, color]);
  const mt = useMemo(() => new THREE.InstancedMesh(tail, new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.35 }), n), [tail, n, color]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed) * Math.PI * 2, rr = Math.sqrt(hash(i, seed + 1)) * R;
    const ph = f * 0.03 + hash(i, seed + 2) * 6;
    const p = V(Math.cos(a) * rr * 1.6 + Math.sin(ph) * 0.3, (hash(i, seed + 3) - 0.5) * R * 0.7 + Math.sin(ph * 1.3) * 0.15, Math.sin(a) * rr);
    p.applyAxisAngle(V(0, 1, 0), dir).add(center);
    e.set(0, dir + Math.sin(f * 0.25 + i) * 0.12, Math.sin(ph) * 0.05); q.setFromEuler(e);
    sc.setScalar(0.8 + hash(i, seed + 4) * 0.5);
    m.compose(p, q, sc); mb.setMatrixAt(i, m); mt.setMatrixAt(i, m);
  }
  mb.instanceMatrix.needsUpdate = true; mt.instanceMatrix.needsUpdate = true;
  mb.frustumCulled = false; mt.frustumCulled = false;
  return <><primitive object={mb} /><primitive object={mt} /></>;
};

// ---------- светящиеся рыбки-фонарики: тёмное тело и ряды светящихся точек ----------
export const LanternFish: React.FC<{ center: THREE.Vector3; f: number; n?: number; R?: number; dir?: number; seed?: number; on?: number }> = ({ center, f, n = 70, R = 5, dir = 0, seed = 3, on = 1 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed) * Math.PI * 2, rr = Math.sqrt(hash(i, seed + 1)) * R, ph = f * 0.02 + hash(i, seed + 2) * 6;
    const c = V(Math.cos(a) * rr * 1.5 + f * 0.01, (hash(i, seed + 3) - 0.5) * R * 0.8 + Math.sin(ph) * 0.2, Math.sin(a) * rr).applyAxisAngle(V(0, 1, 0), dir).add(center);
    const fwd = V(Math.cos(dir), 0, -Math.sin(dir));
    for (let k = 0; k < 4; k++) { const q = c.clone().add(fwd.clone().multiplyScalar(-k * 0.06)); arr.push(q.x, q.y - 0.03, q.z); }
  }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
  return <points geometry={geo} frustumCulled={false}><pointsMaterial map={glowTex()} color="#8ff3ff" size={0.12} transparent opacity={0.9 * on} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></points>;
};

// ---------- пластиковая бутылка: сминается давлением (crush 0..1) ----------
export const Bottle: React.FC<{ pos: THREE.Vector3; rot?: [number, number, number]; crush: number }> = ({ pos, rot = [0, 0, 0], crush }) => {
  const base = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const P: [number, number][] = [[0, 0], [0.1, 0], [0.12, 0.02], [0.12, 0.2], [0.115, 0.22], [0.12, 0.24], [0.12, 0.3], [0.08, 0.36], [0.03, 0.4], [0.03, 0.44]];
    for (const [r, y] of P) pts.push(new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 40);
    return g.toNonIndexed();
  }, []);
  const geo = useMemo(() => base.clone(), [base]);
  const src = base.attributes.position as THREE.BufferAttribute, p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = src.getX(i), y = src.getY(i), z = src.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
    if (y > 0.37) { p.setXYZ(i, x, y, z); continue; } // горлышко жёсткое
    const dent = 0.5 + 0.5 * Math.sin(a * 3 + y * 20 + hash(Math.round(a * 3), Math.round(y * 30)) * 2);
    const k = 1 - crush * (0.35 + 0.6 * dent) * Math.min(1, y / 0.05) * (y > 0.3 ? (0.37 - y) / 0.07 : 1);
    p.setXYZ(i, Math.cos(a) * r * k, y * (1 - crush * 0.12), Math.sin(a) * r * k * (1 - crush * 0.55));
  }
  p.needsUpdate = true; geo.computeVertexNormals();
  return (
    <group position={pos} rotation={rot}>
      <mesh geometry={geo} frustumCulled={false}><meshPhysicalMaterial color="#cfe9f2" transparent opacity={0.55} roughness={0.15} transmission={0} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0, 0.455 * (1 - crush * 0.12), 0]}><cylinderGeometry args={[0.04, 0.04, 0.04, 16]} /><meshStandardMaterial color="#1f6fd1" roughness={0.5} /></mesh>
      <mesh position={[0, 0.27 * (1 - crush * 0.12), 0]}><cylinderGeometry args={[0.122 * (1 - crush * 0.55), 0.122 * (1 - crush * 0.55), 0.08, 32, 1, true]} /><meshStandardMaterial color="#e2412d" roughness={0.6} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

// ---------- поверхность снизу: яркое «окно» неба ----------
export const SurfaceFromBelow: React.FC<{ y?: number; o?: number; t?: number }> = ({ y = 0, o = 1, t = 0 }) => (
  <group position={[0, y, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[1500, 64]} /><meshBasicMaterial color="#5fc4dd" transparent opacity={0.45 * o} fog={true} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, t * 0.05]} position={[0, -0.1, 0]}><circleGeometry args={[60, 64]} /><meshBasicMaterial map={glowTex()} color="#e9fbff" transparent opacity={0.9 * o} fog={false} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
  </group>
);

// ---------- «морской снег» вокруг точки, но не внутри радиуса minR (чтобы не попасть внутрь капсулы) ----------
export const SnowOut: React.FC<{ c: THREE.Vector3; f: number; n?: number; B?: number; minR?: number; color?: string; size?: number; drift?: number }> = ({ c, f, n = 1400, B = 26, minR = 3, color = "#cfe6ee", size = 0.12, drift = 0 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const w = (v: number, cc: number) => cc + ((((v - cc) % B) + B * 1.5) % B) - B / 2;
    const q = V(w(hash(i, 1) * 400, c.x), w(hash(i, 2) * 400 + f * drift, c.y), w(hash(i, 3) * 400, c.z));
    const d = q.clone().sub(c); if (d.length() < minR) q.copy(c).add(d.setLength(minR + d.length()));
    arr[i * 3] = q.x; arr[i * 3 + 1] = q.y; arr[i * 3 + 2] = q.z;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  return <points geometry={geo} frustumCulled={false}><pointsMaterial map={glowTex()} color={color} size={size} transparent opacity={0.8} depthWrite={false} /></points>;
};

// ---------- интерьер капсулы (масштаб ×2.6, чтобы руки из FPHands были в размер) ----------
export const RI = 2.4;
const interiorTex = () => ctex("intr", 1024, 512, (g, w, h) => {
  g.fillStyle = "#9aa39f"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${hash(i, 1) > 0.5 ? "255,255,255" : "0,0,0"},${0.03 + hash(i, 2) * 0.05})`; g.fillRect(hash(i, 3) * w, hash(i, 4) * h, 6 + hash(i, 5) * 40, 4 + hash(i, 6) * 20); }
  for (let x = 0; x < w; x += w / 12) { g.fillStyle = "rgba(30,30,30,0.35)"; g.fillRect(x, 0, 3, h); for (let y = 10; y < h; y += 24) { g.fillStyle = "#5a605c"; g.beginPath(); g.arc(x + 10, y, 3.5, 0, 7); g.fill(); } }
  for (const y of [h * 0.3, h * 0.7]) { g.fillStyle = "rgba(30,30,30,0.35)"; g.fillRect(0, y, w, 3); }
}, [1, 1]);
const dialTex = (label: string, key: string) => ctex("dial" + key, 256, 256, (g, w, h) => {
  g.fillStyle = "#f1efe8"; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill();
  g.strokeStyle = "#222"; g.lineWidth = 3;
  for (let i = 0; i <= 10; i++) { const a = -Math.PI * 1.25 + (i / 10) * Math.PI * 1.5; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 100, h / 2 + Math.sin(a) * 100); g.lineTo(w / 2 + Math.cos(a) * 84, h / 2 + Math.sin(a) * 84); g.stroke(); }
  g.fillStyle = "#c21d1d"; g.beginPath(); g.arc(w / 2, h / 2, 104, Math.PI * 0.05, Math.PI * 0.25); g.lineTo(w / 2, h / 2); g.fill();
  g.fillStyle = "#222"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText(label, w / 2, h * 0.78);
}, [1, 1]);
const Gauge: React.FC<{ pos: [number, number, number]; rot: [number, number, number]; label: string; v: number }> = ({ pos, rot, label, v }) => (
  <group position={pos} rotation={rot}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.06, 32]} /><meshStandardMaterial color="#2c2f31" metalness={0.7} roughness={0.35} /></mesh>
    <mesh position={[0, 0, 0.031]}><circleGeometry args={[0.17, 32]} /><meshStandardMaterial map={dialTex(label, label)} roughness={0.5} /></mesh>
    <mesh position={[0, 0, 0.04]} rotation={[0, 0, Math.PI * 0.75 - v * Math.PI * 1.5]}><boxGeometry args={[0.012, 0.28, 0.006]} /><meshStandardMaterial color="#111" /></mesh>
  </group>
);
// light — цвет света, попадающего через окно (уже «отфильтрованный» водой); depthV — 0..1 стрелка глубиномера
export const Interior: React.FC<{ light: THREE.Color; li: number; depthV: number; o2V?: number; lamp?: number; thermos?: boolean }> = ({ light, li, depthV, o2V = 1, lamp = 0, thermos = true }) => {
  const wall = useMemo(() => { const g = new THREE.SphereGeometry(RI, 72, 48, 0, Math.PI * 2, 0.2, Math.PI - 0.2); g.rotateX(Math.PI / 2); return g; }, []);
  const hz = RI * Math.cos(0.2), hr = RI * Math.sin(0.2);
  return (
    <group>
      <mesh geometry={wall}><meshStandardMaterial map={interiorTex()} side={THREE.BackSide} roughness={0.75} metalness={0.25} /></mesh>
      {/* иллюминатор: толстая труба-рама, кольцо, болты */}
      <mesh position={[0, 0, hz + 0.25]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[hr, hr * 1.12, 0.6, 40, 1, true]} /><meshStandardMaterial color="#4d5357" metalness={0.8} roughness={0.35} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0, hz - 0.02]}><torusGeometry args={[hr * 1.08, 0.08, 12, 48]} /><meshStandardMaterial color="#3a3f42" metalness={0.85} roughness={0.3} /></mesh>
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * hr * 1.32, Math.sin(a) * hr * 1.32, hz - 0.12]}><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color="#2a2e30" metalness={0.9} /></mesh>; })}
      <mesh position={[-0.1, 0.12, hz + 0.5]} rotation={[0, 0, 0.7]}><planeGeometry args={[0.04, 0.5]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.06} depthWrite={false} /></mesh>
      {/* приборная панель */}
      <group position={[-1.25, -0.75, 1.55]} rotation={[0, 2.46, 0]}>
        <mesh><boxGeometry args={[1.1, 0.6, 0.12]} /><meshStandardMaterial color="#2f3436" roughness={0.6} metalness={0.4} /></mesh>
        <Gauge pos={[-0.27, 0.02, 0.07]} rot={[0, 0, 0]} label="TIEFE" v={depthV} />
        <Gauge pos={[0.27, 0.02, 0.07]} rot={[0, 0, 0]} label="O2" v={o2V} />
      </group>
      {/* красный термос на ремне, красный вентиль, кабели */}
      {thermos && <group position={[1.45, -0.55, 1.45]} rotation={[0.1, -0.7, 0.15]}>
        <mesh><cylinderGeometry args={[0.16, 0.16, 0.7, 24]} /><meshStandardMaterial color="#d0182a" roughness={0.45} metalness={0.2} /></mesh>
        <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.13, 0.15, 0.14, 24]} /><meshStandardMaterial color="#b9bec1" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0, 0.05, 0]}><torusGeometry args={[0.175, 0.02, 6, 24]} /><meshStandardMaterial color="#1b1b1b" /></mesh>
      </group>}
      <group position={[0.75, 0.95, 1.95]} rotation={[0.4, -0.35, 0]}>
        <mesh><torusGeometry args={[0.16, 0.03, 8, 28]} /><meshStandardMaterial color="#d0182a" roughness={0.45} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, (i * Math.PI) / 3]}><boxGeometry args={[0.32, 0.025, 0.025]} /><meshStandardMaterial color="#d0182a" roughness={0.45} /></mesh>)}
      </group>
      {[[-0.4, 1.6], [0.2, 1.75]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.6]} rotation={[0.2, 0, 0.1 * i]}><torusGeometry args={[1.2, 0.03, 6, 40, Math.PI]} /><meshStandardMaterial color="#202326" roughness={0.6} /></mesh>)}
      {/* свет из окна (цвет воды) + чуть-чуть рассеянного */}
      <spotLight position={[0, 0, hz + 0.3]} target-position={[0, -0.4, -RI]} angle={1.0} penumbra={0.9} intensity={14 * li} distance={9} decay={1} color={light} />
      <ambientLight intensity={0.35 * li + 0.04} color={light} />
      {lamp > 0 && <pointLight position={[0, 1.7, 0.4]} intensity={6 * lamp} distance={6} color="#ffe2b0" />}
    </group>
  );
};

// цвет света на глубине d (м): красный уходит первым, потом жёлтый, остаётся синий
export const filterLight = (d: number) => {
  const r = Math.exp(-d / 5), g = Math.exp(-d / 38), b = Math.exp(-d / 140);
  const k = Math.exp(-d / 160);
  return { color: new THREE.Color(r * 0.95 + 0.05 * b, g, b), k };
};
