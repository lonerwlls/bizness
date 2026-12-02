// 3D-поверхность Венеры и предметы для частей 7–12: грунт, плиты лавы, Венера-13, свинец, пицца, подлодка, банка, вулкан, стрекоза.
import React, { useMemo } from "react";
import { interpolate } from "remotion";
import * as THREE from "three";
import { Cam, V, cl, fbm, hash, ip, tex } from "./kit3d";

export const groundH = (x: number, z: number) => {
  const r = Math.hypot(x, z);
  const flat = Math.min(1, Math.max(0, (r - 4) / 10));
  const near = Math.min(1, Math.max(0, (r - 2.4) / 2));
  return (fbm(x * 0.06, z * 0.06) - 0.5) * 6 * flat + (fbm(x * 0.4, z * 0.4) - 0.5) * 0.35 * near;
};

export const Ground: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(200, 200, 220, 220); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals(); return g;
  }, []);
  const t = tex("ground.jpg"); t.repeat.set(12, 12);
  return <mesh geometry={geo}><meshStandardMaterial map={t} roughness={0.95} /></mesh>;
};
export const Slabs: React.FC<{ glow?: number; avoid?: [number, number, number] }> = ({ glow = 0, avoid }) => {
  const items = useMemo(() => Array.from({ length: 90 }, (_, i) => {
    const a = hash(i, 21) * Math.PI * 2, r = 3.2 + hash(i, 22) * 40;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (avoid && Math.hypot(x - avoid[0], z - avoid[1]) < avoid[2]) return null;
    return { x, z, y: groundH(x, z), s: 0.4 + hash(i, 23) * 1.8, ry: hash(i, 24) * 6, tilt: (hash(i, 25) - 0.5) * 0.4 };
  }), [avoid]);
  return <>{items.map((s, i) => s && (
    <mesh key={i} position={[s.x, s.y + s.s * 0.12, s.z]} rotation={[s.tilt, s.ry, s.tilt * 0.5]} scale={[s.s * 1.6, s.s * 0.35, s.s]}>
      <dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#6e3e22" roughness={1} flatShading emissive="#ff3a00" emissiveIntensity={glow * 0.18} />
    </mesh>))}</>;
};
// Готовое «освещение и туман» поверхности
export const SurfaceEnv: React.FC<{ glow?: number }> = ({ glow = 0 }) => {
  const c = new THREE.Color().lerpColors(new THREE.Color("#8a3a12"), new THREE.Color("#b2501a"), glow * 0.6).getStyle();
  return (
    <>
      <color attach="background" args={[c]} />
      <fog attach="fog" args={[c, 6, 60]} />
      <hemisphereLight args={["#ffb36b", "#4a1e08", 1.3]} />
      <directionalLight position={[3, 12, 4]} intensity={1.2} color="#ffc27a" />
    </>
  );
};

const Metal: React.FC<{ c?: string; glow: number }> = ({ c = "#c9ced6", glow }) => <meshStandardMaterial color={c} metalness={0.6} roughness={0.35} emissive="#c2300a" emissiveIntensity={glow * 0.7} />;
export const Lander: React.FC<{ pos: THREE.Vector3; glow?: number; squash?: number; s?: number }> = ({ pos, glow = 0, squash = 0, s = 1 }) => (
  <group position={pos} scale={[s * (1 + squash * 0.25), s * (1 - squash * 0.45), s * (1 + squash * 0.25)]}>
    <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.25, 0.2, 16, 48]} /><Metal c="#8d959f" glow={glow * 0.6} /></mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const p1 = V(Math.cos(a) * 1.2, 0.3, Math.sin(a) * 1.2), p2 = V(Math.cos(a) * 0.45, 0.85, Math.sin(a) * 0.45);
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), p2.clone().sub(p1).normalize());
      return <mesh key={i} position={p1.clone().add(p2).multiplyScalar(0.5)} quaternion={q}><cylinderGeometry args={[0.05, 0.05, p1.distanceTo(p2), 8]} /><Metal c="#6f777f" glow={glow * 0.5} /></mesh>;
    })}
    <mesh position={[0, 1.55, 0]}><sphereGeometry args={[0.95, 48, 32]} /><Metal glow={glow} /></mesh>
    <mesh position={[0, 1.55, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.97, 0.05, 12, 48]} /><Metal c="#7b838b" glow={glow} /></mesh>
    <mesh position={[0, 2.35, 0]}><cylinderGeometry args={[1.55, 1.55, 0.09, 48]} /><Metal c="#e2e6ea" glow={glow * 0.8} /></mesh>
    <mesh position={[0, 2.75, 0]}><cylinderGeometry args={[0.18, 0.28, 0.7, 24]} /><Metal c="#d9dde2" glow={glow} /></mesh>
    <mesh position={[0, 3.25, 0]}><coneGeometry args={[0.32, 0.4, 24]} /><Metal c="#f0f2f4" glow={glow} /></mesh>
  </group>
);
export const Dust: React.FC<{ f: number; t0: number; c?: THREE.Vector3; r0?: number }> = ({ f, t0, c = V(0, 0, 0), r0 = 1.3 }) => {
  const t = f - t0;
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Array(1200).fill(0), 3)); return g; }, []);
  if (t < 0 || t > 90) return null;
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const a = hash(i, 31) * Math.PI * 2, v = 0.05 + hash(i, 32) * 0.12, up = hash(i, 33) * 0.05, r = r0 + v * t * (1 - t / 220); p.setXYZ(i, c.x + Math.cos(a) * r, c.y + 0.1 + up * t - 0.0004 * t * t, c.z + Math.sin(a) * r); }
  p.needsUpdate = true;
  return <points geometry={geo}><pointsMaterial color="#c98a4a" size={0.16} transparent opacity={interpolate(t, [0, 90], [0.9, 0], cl)} depthWrite={false} /></points>;
};
export const LeadBar: React.FC<{ pos: THREE.Vector3; m: number }> = ({ pos, m }) => (
  <group position={pos} rotation={[0, 0.5, 0]}>
    {m < 0.98 && <mesh position={[0, 0.18 * (1 - m), 0]} scale={[1 - m * 0.3, Math.max(0.02, 1 - m), 1 - m * 0.3]}><boxGeometry args={[0.9, 0.36, 0.45]} /><meshStandardMaterial color="#9aa3ae" metalness={0.35} roughness={0.3} emissive="#ff6a20" emissiveIntensity={m * 0.4} /></mesh>}
    {m > 0.05 && <mesh position={[0.1 * m, 0.02, 0]} scale={[0.4 + m * 1.1, 0.04 + 0.03 * (1 - m), 0.3 + m * 0.8]}><sphereGeometry args={[1, 40, 20]} /><meshStandardMaterial color="#e8edf2" metalness={0.5} roughness={0.08} emissive="#ff7a30" emissiveIntensity={0.25} /></mesh>}
  </group>
);
export const Pizza: React.FC<{ pos: THREE.Vector3; burn: number }> = ({ pos, burn }) => {
  const c = (a: string) => new THREE.Color().lerpColors(new THREE.Color(a), new THREE.Color("#1a1008"), burn);
  return (
    <group position={pos} rotation={[0, 0.4, 0]}>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.8, 0.8, 0.1, 48]} /><meshStandardMaterial color={c("#e0a050")} roughness={0.8} /></mesh>
      <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.72, 0.72, 0.03, 48]} /><meshStandardMaterial color={c("#d23a20")} roughness={0.6} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[Math.cos(i * 2.4) * 0.45 * (0.4 + (i % 3) * 0.3), 0.14, Math.sin(i * 2.4) * 0.45 * (0.4 + (i % 3) * 0.3)]}><cylinderGeometry args={[0.11, 0.11, 0.03, 20]} /><meshStandardMaterial color={c("#b02a1a")} /></mesh>)}
      {burn > 0.3 && Array.from({ length: 30 }, (_, i) => <mesh key={"s" + i} position={[(hash(i, 3) - 0.5), 0.3 + ((burn * 3 + hash(i, 4)) % 1) * 2, (hash(i, 5) - 0.5)]}><sphereGeometry args={[0.08 + hash(i, 6) * 0.1, 8, 6]} /><meshBasicMaterial color="#333" transparent opacity={0.4} depthWrite={false} /></mesh>)}
    </group>
  );
};
export const Submarine: React.FC<{ pos: THREE.Vector3; crush: number; f: number }> = ({ pos, crush, f }) => (
  <group position={pos} rotation={[0.05 + crush * 0.3, 0.6, Math.sin(f / 30) * 0.03 + crush * 0.4]} scale={[1, 1 - crush * 0.5, 1 - crush * 0.35]}>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.6, 3.6, 12, 32]} /><meshStandardMaterial color="#3d4650" metalness={0.6} roughness={0.5} /></mesh>
    <mesh position={[0.4, 0.75, 0]}><boxGeometry args={[1, 0.8, 0.4]} /><meshStandardMaterial color="#3d4650" metalness={0.6} roughness={0.5} /></mesh>
    <mesh position={[-2.6, 0, 0]} rotation={[Math.PI / 2, 0, 0]}><boxGeometry args={[0.5, 1.6, 0.06]} /><meshStandardMaterial color="#2c333a" /></mesh>
    {crush > 0.2 && Array.from({ length: 20 }, (_, i) => <mesh key={i} position={[(hash(i, 1) - 0.5) * 4, ((f * 0.03 + hash(i, 2) * 3) % 3), (hash(i, 3) - 0.5)]}><sphereGeometry args={[0.05 + hash(i, 4) * 0.08, 10, 8]} /><meshStandardMaterial color="#cfefff" transparent opacity={0.6} /></mesh>)}
  </group>
);
export const Can: React.FC<{ pos: THREE.Vector3; crush: number; f: number }> = ({ pos, crush, f }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(0.33, 0.33, 1.2, 40, 16), []);
  const g = useMemo(() => geo.clone(), [geo]);
  const p = g.attributes.position as THREE.BufferAttribute, p0 = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p0.getX(i), y = p0.getY(i), z = p0.getZ(i), a = Math.atan2(z, x);
    const k = crush * (0.5 + 0.5 * Math.sin(a * 5 + y * 9));
    p.setXYZ(i, x * (1 - k * 0.5), y * (1 - crush * 0.6), z * (1 - k * 0.5));
  }
  p.needsUpdate = true; g.computeVertexNormals();
  return <mesh geometry={g} position={pos} rotation={[0.2, f * 0.01, 0.1]}><meshStandardMaterial color="#e8343f" metalness={0.25} roughness={0.3} emissive="#5a0a0a" emissiveIntensity={0.4} /></mesh>;
};
export const Volcano: React.FC<{ pos: THREE.Vector3; h?: number; r?: number; erupt?: number; f: number }> = ({ pos, h = 6, r = 14, erupt = 0, f }) => {
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(r, h, 96, 24, true); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const top = (y + h / 2) / h; const n = (fbm(x * 0.3, z * 0.3) - 0.5) * 1.2; p.setXYZ(i, x * (1 + n * 0.15), y * (top > 0.92 ? 0.94 : 1) + n * 0.5 * (1 - top), z * (1 + n * 0.15)); }
    g.computeVertexNormals(); return g;
  }, [h, r]);
  return (
    <group position={pos}>
      <mesh geometry={geo} position={[0, h / 2, 0]}><meshStandardMaterial color="#5a2c14" roughness={1} flatShading /></mesh>
      <mesh position={[0, h * 0.97, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r * 0.09, 32]} /><meshStandardMaterial color="#ff5a10" emissive="#ff4a00" emissiveIntensity={0.6 + erupt * 2 + 0.3 * Math.sin(f / 5)} /></mesh>
      {erupt > 0 && Array.from({ length: 50 }, (_, i) => {
        const t = ((f * 0.02 + hash(i, 7)) % 1);
        const a = hash(i, 8) * Math.PI * 2, v = hash(i, 9) * 3;
        return <mesh key={i} position={[Math.cos(a) * v * t * 2, h + t * 8 - t * t * 6, Math.sin(a) * v * t * 2]}><sphereGeometry args={[0.25 * (1 - t) + 0.05, 10, 8]} /><meshStandardMaterial color="#ffb030" emissive="#ff5000" emissiveIntensity={2} /></mesh>;
      })}
      {erupt > 0 && Array.from({ length: 30 }, (_, i) => {
        const t = ((f * 0.008 + hash(i, 11)) % 1);
        return <mesh key={"s" + i} position={[(hash(i, 12) - 0.5) * 4 * t + t * 3, h + t * 18, (hash(i, 13) - 0.5) * 4 * t]}><sphereGeometry args={[1 + t * 3, 12, 8]} /><meshStandardMaterial color="#3a2a22" transparent opacity={0.45 * (1 - t) * erupt} depthWrite={false} /></mesh>;
      })}
      <pointLight position={[0, h + 1, 0]} intensity={20 + erupt * 200} distance={40} color="#ff5a10" />
    </group>
  );
};
export const Dragonfly: React.FC<{ pos: THREE.Vector3; f: number; s?: number; rot?: number }> = ({ pos, f, s = 1, rot = 0 }) => {
  const body = "#1f8a6a", dark = "#0e3f33";
  const flap = Math.sin(f * 1.3);
  return (
    <group position={pos} scale={s} rotation={[0, rot, 0]}>
      {/* голова и глаза */}
      <mesh position={[1.05, 0.05, 0]}><sphereGeometry args={[0.2, 24, 16]} /><meshStandardMaterial color={body} metalness={0.4} roughness={0.35} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[1.13, 0.12, sd * 0.17]}><sphereGeometry args={[0.17, 24, 16]} /><meshStandardMaterial color="#b0202a" roughness={0.15} metalness={0.2} /></mesh>)}
      {/* грудь */}
      <mesh position={[0.62, 0, 0]} scale={[1.4, 1, 1]}><sphereGeometry args={[0.24, 24, 16]} /><meshStandardMaterial color={body} metalness={0.4} roughness={0.35} /></mesh>
      {/* брюшко из сегментов */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = 0.3 - i * 0.26, r = 0.13 - i * 0.008;
        return <mesh key={i} position={[x, -0.01 * i * i * 0.3 + Math.sin(f / 6 + i * 0.5) * 0.01 * i, 0]} scale={[1.6, 1, 1]}><sphereGeometry args={[r, 16, 12]} /><meshStandardMaterial color={i % 2 ? dark : body} metalness={0.4} roughness={0.35} /></mesh>;
      })}
      {/* лапки */}
      {[0.75, 0.6, 0.45].map((x, i) => [-1, 1].map((sd) => (
        <mesh key={`l${i}${sd}`} position={[x, -0.22, sd * 0.14]} rotation={[sd * 0.5, 0, 0.3 - i * 0.3]}><cylinderGeometry args={[0.015, 0.012, 0.36, 6]} /><meshStandardMaterial color={dark} /></mesh>)))}
      {/* четыре крыла */}
      {[0.72, 0.5].map((x, i) => [-1, 1].map((sd) => (
        <group key={`w${i}${sd}`} position={[x, 0.16, sd * 0.1]} rotation={[sd * (0.15 + 0.55 * (i ? -flap : flap)), sd * (i ? 0.25 : -0.1), 0]}>
          <mesh position={[0, 0, sd * 1.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.24, 1.05, 1]}>
            <circleGeometry args={[1, 32]} />
            <meshStandardMaterial color="#d8f4ff" emissive="#6fb8d8" emissiveIntensity={0.25} transparent opacity={0.5} metalness={0.3} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.002, sd * 1.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.008, 0.01, 4]} /><meshBasicMaterial color={dark} /></mesh>
          <mesh position={[0.06, 0.003, sd * 1.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.01, 0.006, 2.0, 4]} /><meshBasicMaterial color={dark} transparent opacity={0.6} /></mesh>
        </group>)))}
    </group>
  );
};
// Изогнутая стрелка вокруг планеты (направление вращения)
export const SpinArrow: React.FC<{ pos: THREE.Vector3; r: number; dir: 1 | -1; color: string; f: number }> = ({ pos, r, dir, color, f }) => (
  <group position={pos} rotation={[0.3, f * 0.02 * dir, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.04, 8, 64, Math.PI * 1.3]} /><meshBasicMaterial color={color} /></mesh>
    <mesh position={[Math.cos(dir > 0 ? Math.PI * 1.3 : 0) * r, 0, Math.sin(dir > 0 ? Math.PI * 1.3 : 0) * r]} rotation={[0, dir > 0 ? -Math.PI * 1.3 : Math.PI, Math.PI / 2 * dir]}><coneGeometry args={[0.12, 0.3, 16]} /><meshBasicMaterial color={color} /></mesh>
  </group>
);

// Камера на поверхности: облёт точки
export const OrbitCam: React.FC<{ f: number; a0: number; a1: number; t0: number; t1: number; r?: number; h?: number; look?: THREE.Vector3; fov?: number }> = ({ f, a0, a1, t0, t1, r = 7, h = 2.2, look = V(0, 1.4, 0), fov = 45 }) => {
  const a = ip(f, [t0, t1], [a0, a1]);
  return <Cam pos={V(look.x + Math.cos(a) * r, h, look.z + Math.sin(a) * r)} look={look} fov={fov} />;
};
