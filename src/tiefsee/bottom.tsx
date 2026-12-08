// 8000 м и дно: липарис, рачки-бокоплавы, муть, стаканчик из пенопласта, пакет, «машина на ногте»
import React, { useMemo } from "react";
import * as THREE from "three";
import { V, hash } from "../venus10/kit3d";
import { ctex, glowTex } from "./tex";
import { RI } from "./sea";
import { fbm, sm } from "./deep";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// ---------- липарис (s — длина в метрах; голова к +x) ----------
export const Snailfish: React.FC<{ pos: THREE.Vector3; yaw?: number; pitch?: number; f: number; s?: number; speed?: number }> = ({ pos, yaw = 0, pitch = 0, f, s = 0.25, speed = 1 }) => {
  const NX = 60, NA = 24;
  const rad = (u: number) => 0.17 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 1.5))), 0.75) + 0.004;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const idx: number[] = [];
    for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + ((j + 1) % NA), c = (i + 1) * NA + j, d = (i + 1) * NA + ((j + 1) % NA); idx.push(a, c, b, b, c, d); }
    g.setIndex(idx); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(NX * NA * 3), 3));
    return g;
  }, []);
  const fin = useMemo(() => {
    const g = new THREE.BufferGeometry(); const idx: number[] = [];
    for (let i = 0; i < NX - 1; i++) for (const side of [0, 1]) { const o = side * NX * 2; const a = o + i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
    g.setIndex(idx); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(NX * 4 * 3), 3));
    return g;
  }, []);
  const ph = f * 0.16 * speed;
  const wave = (u: number) => Math.sin(u * 7 - ph) * 0.06 * Math.pow(1 - u, 1.6);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < NX; i++) {
    const u = i / (NX - 1), x = u - 0.62, r = rad(u), zc = wave(u);
    for (let j = 0; j < NA; j++) { const a = (j / NA) * Math.PI * 2; p.setXYZ(i * NA + j, x, Math.sin(a) * r * 0.95, zc + Math.cos(a) * r * 0.8); }
  }
  p.needsUpdate = true; geo.computeVertexNormals();
  const q = fin.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < NX; i++) {
    const u = i / (NX - 1), x = u - 0.62, r = rad(u), zc = wave(u), h = 0.07 * sm(0.0, 0.15, u) * (1 - sm(0.45, 0.7, u)) + 0.01 * (1 - sm(0.6, 0.75, u));
    q.setXYZ(i * 2, x, r * 0.9, zc); q.setXYZ(i * 2 + 1, x, r * 0.9 + h + Math.sin(u * 30 - ph * 2) * 0.004, zc);
    q.setXYZ(NX * 2 + i * 2, x, -r * 0.9, zc); q.setXYZ(NX * 2 + i * 2 + 1, x, -r * 0.9 - h - Math.sin(u * 30 - ph * 2) * 0.004, zc);
  }
  q.needsUpdate = true; fin.computeVertexNormals();
  return (
    <group position={pos} rotation={[0, yaw, pitch, "YZX"]} scale={s}>
      <mesh geometry={geo} frustumCulled={false}><meshPhysicalMaterial color="#efb9b0" transparent opacity={0.5} roughness={0.25} clearcoat={0.8} emissive="#3a2624" emissiveIntensity={0.35} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={fin} frustumCulled={false}><meshStandardMaterial color="#f7ddd8" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      {/* внутренности просвечивают: печень, позвоночник */}
      <mesh position={[0.12, -0.03, 0]} scale={[0.09, 0.06, 0.06]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#8c3a34" roughness={0.6} /></mesh>
      <mesh position={[-0.12, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.004, 0.75, 6]} /><meshStandardMaterial color="#d8b0a8" /></mesh>
      {/* маленькие глаза */}
      {[-1, 1].map((k) => <mesh key={k} position={[0.3, 0.045, 0.085 * k]}><sphereGeometry args={[0.016, 12, 10]} /><meshStandardMaterial color="#1c2430" roughness={0.1} /></mesh>)}
      {/* присоска-«диск» на брюхе */}
      <mesh position={[0.2, -0.13, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.035, 0.008, 8, 24]} /><meshStandardMaterial color="#f0c0b8" transparent opacity={0.8} /></mesh>
      {/* грудные плавники-веера */}
      {[-1, 1].map((k) => <mesh key={"p" + k} position={[0.18, -0.02, 0.12 * k]} rotation={[0.3 * k, 0.5 * k + Math.sin(ph * 1.3) * 0.25 * k, -0.4]}><circleGeometry args={[0.08, 14, 0, Math.PI]} /><meshStandardMaterial color="#f7ddd8" transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} /></mesh>)}
    </group>
  );
};

// ---------- бокоплав (одна геометрия для множества): изогнутое тельце ----------
const amphiGeo = () => {
  const curve = new THREE.QuadraticBezierCurve3(V(-0.5, -0.1, 0), V(0, 0.35, 0), V(0.5, -0.05, 0));
  const g = new THREE.TubeGeometry(curve, 10, 0.16, 8, false);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const k = 1 - Math.abs(x) * 0.7; p.setY(i, p.getY(i) * (0.8 + k * 0.2)); p.setZ(i, p.getZ(i) * k); }
  g.computeVertexNormals();
  const parts: THREE.BufferGeometry[] = [g.toNonIndexed()];
  const leg = (a: THREE.Vector3, b: THREE.Vector3, r: number) => { const c = new THREE.CylinderGeometry(r, r * 0.6, a.distanceTo(b), 4, 1); c.translate(0, a.distanceTo(b) / 2, 0); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); c.translate(a.x, a.y, a.z); parts.push(c.toNonIndexed()); };
  for (let i = 0; i < 6; i++) { const x = -0.35 + i * 0.14; for (const z of [-1, 1]) leg(V(x, 0.05, z * 0.08), V(x + 0.05, -0.28, z * 0.25), 0.03); }
  for (const z of [-1, 1]) { leg(V(0.48, 0.0, z * 0.05), V(0.85, 0.25, z * 0.2), 0.02); leg(V(0.45, -0.05, z * 0.05), V(0.75, -0.15, z * 0.25), 0.018); }
  for (const z of [-1, 1]) leg(V(-0.48, -0.08, z * 0.04), V(-0.7, -0.3, z * 0.12), 0.025);
  for (const p2 of parts) { p2.deleteAttribute("uv"); }
  const m = mergeGeometries(parts)!; m.computeVertexNormals();
  return m;
};
const amphiMat = () => new THREE.MeshPhysicalMaterial({ color: "#f6eee2", roughness: 0.3, clearcoat: 0.6, emissive: "#3a3026", emissiveIntensity: 0.4, transparent: true, opacity: 0.88 });
// по стеклу иллюминатора (вид изнутри): ползут из-за края, пересекают окно и уходят
export const AmphiWindow: React.FC<{ f: number; t0: number; n?: number; loop?: boolean }> = ({ f, t0, n = 70, loop = false }) => {
  const hz = RI * Math.cos(0.2);
  const geo = useMemo(amphiGeo, []);
  const mesh = useMemo(() => new THREE.InstancedMesh(geo, amphiMat(), n), [geo, n]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const st = t0 + hash(i, 1) * 90, a = (f - st) / 30;
    const sp = 0.08 + hash(i, 4) * 0.1;
    // loop: дойдя до края, рачок разворачивается и ползёт дальше по новой хорде (без скачков)
    let a0 = hash(i, 2) * Math.PI * 2, a1 = a0 + Math.PI + (hash(i, 3) - 0.5) * 1.6, rest = a * sp;
    let P0 = V(Math.cos(a0) * 0.75, Math.sin(a0) * 0.75, 0), P1 = V(Math.cos(a1) * 0.75, Math.sin(a1) * 0.75, 0);
    for (let k = 1; loop && k < 40 && rest > P0.distanceTo(P1); k++) {
      rest -= P0.distanceTo(P1); a0 = a1; a1 = a0 + Math.PI + (hash(i, 3 + k * 11) - 0.5) * 1.6;
      P0 = P1; P1 = V(Math.cos(a1) * 0.75, Math.sin(a1) * 0.75, 0);
    }
    const L = P0.distanceTo(P1), u = Math.max(0, Math.min(1, (loop ? rest : a * sp) / L));
    const dir = P1.clone().sub(P0).normalize(), nrm = V(-dir.y, dir.x, 0);
    const wig = Math.sin(a * 5 + i) * 0.03;
    const pp = P0.clone().lerp(P1, u).add(nrm.multiplyScalar(wig));
    e.set(0, 0, Math.atan2(dir.y, dir.x) + Math.cos(a * 5 + i) * 0.3); q.setFromEuler(e);
    const sc = 0.055 + hash(i, 5) * 0.035;
    m.compose(V(pp.x, pp.y, hz + 0.56), q, V(sc, sc, sc * (0.7 + Math.sin(f * 0.9 + i) * 0.08))); mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false;
  return <primitive object={mesh} />;
};
// снаружи: рой сходится к капсуле по дну (c — центр, y — уровень дна)
export const AmphiSwarm: React.FC<{ c: THREE.Vector3; y: number; f: number; t0: number; n?: number }> = ({ c, y, f, t0, n = 400 }) => {
  const geo = useMemo(amphiGeo, []);
  const mesh = useMemo(() => new THREE.InstancedMesh(geo, amphiMat(), n), [geo, n]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, (f - t0) / 30), ang = hash(i, 1) * Math.PI * 2 + Math.sin(a * 0.7 + i) * 0.2;
    const r0 = 3 + hash(i, 2) * 9, r = Math.max(1.15 + hash(i, 6) * 0.6, r0 - a * (0.6 + hash(i, 3) * 0.8));
    const hop = Math.abs(Math.sin(a * 6 + i)) * 0.05 + (hash(i, 7) < 0.3 ? 0.3 + Math.sin(a * 2 + i) * 0.2 : 0);
    e.set(0, -ang + Math.PI / 2, 0); q.setFromEuler(e);
    const sc = 0.025 + hash(i, 5) * 0.02;
    m.compose(V(c.x + Math.cos(ang) * r, y + 0.03 + hop, c.z + Math.sin(ang) * r), q, V(sc, sc, sc)); mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false;
  return <primitive object={mesh} />;
};

// ---------- облако ила при посадке ----------
export const SiltCloud: React.FC<{ c: THREE.Vector3; f: number; t0: number; n?: number }> = ({ c, f, t0, n = 90 }) => {
  const a = (f - t0) / 30;
  if (a <= 0) return null;
  return (<>{Array.from({ length: n }, (_, i) => {
    const ang = hash(i, 1) * Math.PI * 2, sp = 0.8 + hash(i, 2) * 2.2;
    const r = sp * (1 - Math.exp(-a * 1.2)) + 0.6;
    const up = (0.2 + hash(i, 3) * 1.4) * (1 - Math.exp(-a * 0.8));
    const sc = (0.4 + hash(i, 4) * 0.9) * (1 + a * 0.45);
    const o = Math.min(1, a * 4) * (0.1 + hash(i, 5) * 0.12) * Math.max(0.4, 1 - a / 12);
    return <sprite key={i} position={[c.x + Math.cos(ang) * r, c.y + up, c.z + Math.sin(ang) * r]} scale={sc}><spriteMaterial map={glowTex()} color="#a89c84" transparent opacity={o} depthWrite={false} /></sprite>;
  })}</>);
};

// ---------- стаканчик из пенопласта: давление сжимает его (k 0..1) ----------
const cupTex = () => ctex("cup", 512, 256, (g, w, h) => {
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(200,195,185,${hash(i, 1) * 0.35})`; g.beginPath(); g.arc(hash(i, 2) * w, hash(i, 3) * h, 1 + hash(i, 4) * 2.5, 0, 7); g.fill(); }
  g.strokeStyle = "#1d4fb8"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.arc(130, 120, 46, 0, 7); g.stroke();
  g.beginPath(); g.arc(114, 108, 5, 0, 7); g.stroke(); g.beginPath(); g.arc(146, 108, 5, 0, 7); g.stroke();
  g.beginPath(); g.arc(130, 128, 24, 0.3, Math.PI - 0.3); g.stroke();
  g.fillStyle = "#d21f3c"; g.font = "900 54px IceMont, sans-serif"; g.fillText("11 km!", 250, 140);
});
export const Cup: React.FC<{ pos: THREE.Vector3; rot?: [number, number, number]; k: number; s?: number }> = ({ pos, rot = [0, 0, 0], k, s = 1 }) => {
  const geo = useMemo(() => { const pts = [V(0, 0, 0), V(0.028, 0, 0), V(0.03, 0.002, 0), V(0.045, 0.095, 0), V(0.048, 0.1, 0), V(0.044, 0.1, 0), V(0.041, 0.096, 0)].map((v) => new THREE.Vector2(v.x, v.y)); return new THREE.LatheGeometry(pts, 40); }, []);
  const sc = 1 - k * 0.55;
  return (
    <group position={pos} rotation={rot} scale={s * sc}>
      <mesh geometry={geo} scale={[1 + k * 0.08 * Math.sin(3), 1 - k * 0.05, 1 - k * 0.06]}><meshStandardMaterial map={cupTex()} roughness={0.9} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

// ---------- пластиковый пакет на дне ----------
const bagTex = () => ctex("bag", 512, 512, (g, w, h) => {
  g.fillStyle = "rgba(240,240,236,0.9)"; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(205,40,50,0.55)"; g.beginPath(); g.arc(w / 2, h * 0.45, 70, 0, 7); g.fill();
  g.fillStyle = "rgba(205,40,50,0.6)"; g.font = "900 64px IceMont, sans-serif"; g.textAlign = "center"; g.fillText("DANKE!", w / 2, h * 0.72);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(120,110,90,${0.1 + hash(i, 1) * 0.2})`; g.lineWidth = 2; g.beginPath(); g.moveTo(hash(i, 2) * w, hash(i, 3) * h); g.lineTo(hash(i, 4) * w, hash(i, 5) * h); g.stroke(); }
}, [1, 1], true);
export const Bag: React.FC<{ pos: THREE.Vector3; rotY?: number; f: number }> = ({ pos, rotY = 0, f }) => {
  const base = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.42, 0.55, 40, 50); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const fold = Math.max(0, Math.abs(x) - 0.12) * 0.6;
      const crump = (fbm(x * 9, z * 9, 7, 3) - 0.5) * 0.07 + (fbm(x * 30, z * 30, 3, 2) - 0.5) * 0.015;
      p.setY(i, 0.03 + crump + fold * 0.4);
      // ручки-«уши» сверху
      if (z < -0.22 && Math.abs(Math.abs(x) - 0.13) < 0.06) p.setY(i, p.getY(i) + 0.05);
    }
    g.computeVertexNormals(); return g;
  }, []);
  const geo = useMemo(() => base.clone(), [base]);
  const bp = base.attributes.position as THREE.BufferAttribute, p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), z = bp.getZ(i), edge = Math.max(0, -z - 0.1) * 3;
    p.setXYZ(i, x, bp.getY(i) + Math.sin(f * 0.06 + x * 8 + z * 5) * 0.012 * edge, z);
  }
  p.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} position={pos} rotation={[0, rotY, 0]} frustumCulled={false}><meshPhysicalMaterial map={bagTex()} transparent opacity={0.78} roughness={0.35} clearcoat={0.5} side={THREE.DoubleSide} depthWrite={false} /></mesh>;
};

// ---------- «машина на ногте» (метры) ----------
export const Thumb: React.FC<{ squash: number }> = ({ squash }) => (
  <group scale={[1 + squash * 0.12, 1 - squash * 0.18, 1 + squash * 0.12]}>
    <mesh position={[0, -0.09, 0]}><capsuleGeometry args={[0.011, 0.16, 10, 20]} /><meshStandardMaterial color="#e0a98a" roughness={0.55} /></mesh>
    <mesh position={[0, -0.006, 0.004]} rotation={[-0.25, 0, 0]} scale={[0.0095, 0.004, 0.012]}><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#f2c8bd" roughness={0.15} metalness={0.05} /></mesh>
    <mesh position={[0, -0.04, 0.0105]} rotation={[0, 0, 0]}><torusGeometry args={[0.006, 0.0012, 6, 16, Math.PI]} /><meshStandardMaterial color="#c88c70" /></mesh>
  </group>
);
export const Car: React.FC<{ pos: THREE.Vector3; rot?: [number, number, number] }> = ({ pos, rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <mesh position={[0, 0.55, 0]}><boxGeometry args={[4.2, 0.65, 1.75]} /><meshStandardMaterial color="#c0303a" metalness={0.1} roughness={0.4} /></mesh>
    <mesh position={[-0.2, 1.1, 0]}><boxGeometry args={[2.2, 0.55, 1.6]} /><meshStandardMaterial color="#c0303a" metalness={0.1} roughness={0.4} /></mesh>
    {[-1, 1].map((k) => <mesh key={"w" + k} position={[-0.2, 1.1, 0.805 * k]}><planeGeometry args={[2.0, 0.45]} /><meshStandardMaterial color="#1b2733" metalness={0.6} roughness={0.1} side={THREE.DoubleSide} /></mesh>)}
    {[[-1.35, -1], [1.35, -1], [-1.35, 1], [1.35, 1]].map(([x, z], i) => <mesh key={i} position={[x, 0.33, z * 0.82]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.33, 0.33, 0.24, 20]} /><meshStandardMaterial color="#151515" roughness={0.8} /></mesh>)}
    {[-1, 1].map((k) => <mesh key={"l" + k} position={[2.11, 0.62, 0.6 * k]}><boxGeometry args={[0.02, 0.14, 0.3]} /><meshBasicMaterial color="#fff6d8" /></mesh>)}
  </group>
);

// ---------- светлый ил на дне ----------
const siltTex = () => ctex("silt2", 512, 512, (g, w, h) => {
  g.fillStyle = "#8c8475"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3000; i++) { const l = hash(i, 41); g.fillStyle = `rgba(${110 + l * 60},${104 + l * 56},${92 + l * 50},${0.2 + hash(i, 42) * 0.3})`; g.beginPath(); g.arc(hash(i, 43) * w, hash(i, 44) * h, 1 + hash(i, 45) * 6, 0, 7); g.fill(); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(40,34,28,${0.3 + hash(i, 46) * 0.3})`; g.beginPath(); g.arc(hash(i, 47) * w, hash(i, 48) * h, 2 + hash(i, 49) * 4, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { g.strokeStyle = "rgba(60,52,44,0.25)"; g.lineWidth = 3; g.beginPath(); let x = hash(i, 50) * w, y = hash(i, 51) * h; g.moveTo(x, y); for (let k = 0; k < 20; k++) { x += Math.cos(i + k * 0.4) * 9; y += Math.sin(i * 2 + k * 0.3) * 9; g.lineTo(x, y); } g.stroke(); }
}, [60, 60]);
export const SiltFloor: React.FC<{ y: number; R?: number }> = ({ y, R = 200 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(R * 2, R * 2, 200, 200); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, (fbm(x * 0.05, z * 0.05, 4) - 0.5) * 1.2 * Math.min(1, r / 8) + (fbm(x * 0.6, z * 0.6, 9, 2) - 0.5) * 0.06); }
    g.computeVertexNormals(); return g;
  }, [R]);
  return <mesh geometry={geo} position={[0, y, 0]}><meshStandardMaterial map={siltTex()} roughness={1} /></mesh>;
};

// ---------- батискаф «Триест» (1960): поплавок, рубка, бункеры с дробью, гондола ----------
export const Trieste: React.FC<{ pos: THREE.Vector3; rotY?: number; f: number; t0?: number; rise?: (f: number) => number }> = ({ pos, rotY = 0, f, t0 = 1e9, rise = () => 0 }) => {
  const hull = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) { const y = -7.5 + (i / 40) * 15; const k = Math.abs(y) / 7.5; pts.push(new THREE.Vector2(1.8 * Math.pow(Math.max(0, 1 - Math.pow(k, 3)), 0.5) + 0.02, y)); }
    const g = new THREE.LatheGeometry(pts, 40); g.rotateZ(Math.PI / 2); return g;
  }, []);
  const paint = <meshStandardMaterial color="#d8d3c6" roughness={0.6} metalness={0.2} />;
  const dark = <meshStandardMaterial color="#3d4246" roughness={0.5} metalness={0.6} />;
  const hop = [V(-2.6, -1.9, 0), V(2.6, -1.9, 0)];
  const y = rise(f);
  const shot: React.ReactNode[] = [];
  for (let i = 0; i < 160; i++) {
    const te = t0 + (i / 160) * 70; if (f < te) continue;
    const h = hop[i % 2], fall = ((f - te) / 30) * 3, yy = rise(te);
    // дробь падает и остаётся лежать на дне (ничего не исчезает)
    const sy = Math.max(pos.y - 4.5, pos.y + yy + h.y - 0.7 - fall);
    shot.push(<mesh key={i} position={[pos.x + h.x + (hash(i, 1) - 0.5) * 0.4, sy, pos.z + (hash(i, 2) - 0.5) * 0.4]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color="#b9b3a6" roughness={0.4} metalness={0.5} /></mesh>);
  }
  return (
    <>
      <group position={[pos.x, pos.y + y, pos.z]} rotation={[0, rotY, 0]}>
        <mesh geometry={hull}>{paint}</mesh>
        <mesh position={[0, 1.6, 0]}><boxGeometry args={[10, 0.12, 1.2]} />{dark}</mesh>
        <mesh position={[0.8, 2.3, 0]}><boxGeometry args={[1.4, 1.4, 1.0]} />{paint}</mesh>
        {hop.map((h, i) => <mesh key={i} position={h}><cylinderGeometry args={[0.55, 0.35, 1.3, 16]} />{dark}</mesh>)}
        <mesh position={[0, -2.2, 0]}><cylinderGeometry args={[0.45, 0.45, 1.2, 16]} />{dark}</mesh>
        <mesh position={[0, -3.4, 0]}><sphereGeometry args={[1.1, 32, 24]} />{dark}</mesh>
        <mesh position={[0, -3.4, 1.08]}><circleGeometry args={[0.12, 16]} /><meshBasicMaterial color="#ffcf8a" toneMapped={false} /></mesh>
        <pointLight position={[0, -3.6, 1.6]} intensity={4} distance={8} color="#ffe0b0" />
        <pointLight position={[0, 3, 4]} intensity={6} distance={14} color="#e8e0d0" />
      </group>
      {shot}
    </>
  );
};
