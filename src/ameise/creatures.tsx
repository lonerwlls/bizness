// Существа и события в 3D: муравей (с походкой «тройками ног»), колонна муравьёв, паук-скакунчик, дрозд, дождь, огромная нога человека.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Bone, V, glowTex, hash, rnd } from "./world";

const CHITIN = { color: "#2a170e", roughness: 0.28, metalness: 0.25 };
const Ell: React.FC<{ p: [number, number, number]; r: [number, number, number]; rot?: [number, number, number]; color?: string; rough?: number; metal?: number; map?: THREE.Texture }> = ({ p, r, rot = [0, 0, 0], color = CHITIN.color, rough = CHITIN.roughness, metal = CHITIN.metalness, map }) => (
  <mesh position={p} rotation={rot} scale={r}><sphereGeometry args={[1, 28, 20]} /><meshStandardMaterial color={color} roughness={rough} metalness={metal} map={map} /></mesh>
);

// ---------- муравей ----------
// Длина тела ≈ 5·s мм, вперёд — +z. dist — пройденный путь (для шага), mand — раскрытие челюстей, spray — брюшко вперёд (кислота).
type AntP = { pos: THREE.Vector3; yaw?: number; f: number; dist?: number; s?: number; mand?: number; spray?: number; look?: number; color?: string };
const LEGS: { hip: [number, number, number]; rest: [number, number, number]; grp: number }[] = [
  { hip: [0.22, 0.42, 0.95], rest: [1.35, 0, 2.0], grp: 0 }, { hip: [0.25, 0.4, 0.6], rest: [1.7, 0, 0.55], grp: 1 }, { hip: [0.22, 0.42, 0.25], rest: [1.45, 0, -1.25], grp: 0 },
  { hip: [-0.22, 0.42, 0.95], rest: [-1.35, 0, 2.0], grp: 1 }, { hip: [-0.25, 0.4, 0.6], rest: [-1.7, 0, 0.55], grp: 0 }, { hip: [-0.22, 0.42, 0.25], rest: [-1.45, 0, -1.25], grp: 1 },
];
export const Ant: React.FC<AntP> = ({ pos, yaw = 0, f, dist = 0, s = 1, mand = 0.3, spray = 0, look = 0, color }) => {
  const c = color ?? CHITIN.color;
  const stride = 0.9, ph = (dist / stride) * Math.PI;
  const bob = Math.abs(Math.sin(ph)) * 0.04;
  const legs = LEGS.map((L, i) => {
    const cyc = (ph + L.grp * Math.PI) % (2 * Math.PI);
    const stance = cyc < Math.PI;
    const u = stance ? 0.5 - cyc / Math.PI : -0.5 + (cyc - Math.PI) / Math.PI;
    const lift = stance ? 0 : Math.sin(cyc - Math.PI) * 0.35;
    const foot = V(L.rest[0], lift, L.rest[2] + u * stride * (dist > 0 ? 1 : 0));
    const hip = V(...L.hip);
    const out = Math.sign(L.rest[0]);
    const knee = hip.clone().add(foot).multiplyScalar(0.5).add(V(out * 0.25, 0.75, 0));
    return { hip, knee, foot, i };
  });
  const ant = Math.sin(f * 0.25) * 0.25, ant2 = Math.sin(f * 0.21 + 1) * 0.25;
  const m = 0.15 + mand * 0.6;
  return (
    <group position={pos} rotation={[0, yaw, 0]} scale={s}>
      <group position={[0, bob, 0]}>
        {/* голова */}
        <group rotation={[look * 0.3, look * 0.2, 0]} position={[0, 0, 0]}>
          <Ell p={[0, 0.6, 1.72]} r={[0.56, 0.48, 0.6]} color={c} />
          {[-1, 1].map((sd) => <Ell key={"e" + sd} p={[sd * 0.47, 0.72, 1.86]} r={[0.13, 0.17, 0.14]} color="#050505" rough={0.08} metal={0.4} />)}
          {[-1, 1].map((sd) => (
            <group key={"m" + sd} position={[sd * 0.2, 0.4, 2.2]} rotation={[0.2, sd * (0.55 - m), 0]}>
              <mesh position={[sd * -0.08, 0, 0.22]} rotation={[Math.PI / 2, 0, sd * 0.4]} scale={[1, 1, 0.5]}><coneGeometry args={[0.12, 0.5, 10]} /><meshStandardMaterial color="#3a1f10" roughness={0.3} metalness={0.2} /></mesh>
            </group>
          ))}
          {[-1, 1].map((sd) => {
            const base = V(sd * 0.2, 0.9, 2.15);
            const elbow = base.clone().add(V(sd * 0.35, 0.6 + (sd > 0 ? ant : ant2) * 0.3, 0.35));
            const tip = elbow.clone().add(V(sd * (0.25 + (sd > 0 ? ant2 : ant) * 0.4), -0.25, 1.0));
            return <group key={"a" + sd}><Bone a={base} b={elbow} r={0.05} color={c} /><Bone a={elbow} b={tip} r={0.055} r2={0.035} color={c} /></group>;
          })}
        </group>
        <Bone a={V(0, 0.62, 1.25)} b={V(0, 0.62, 1.05)} r={0.12} color={c} />
        <Ell p={[0, 0.66, 0.6]} r={[0.36, 0.4, 0.72]} rot={[-0.15, 0, 0]} color={c} />
        <Ell p={[0, 0.64, -0.2]} r={[0.16, 0.26, 0.14]} color={c} />
        {/* брюшко: при «стрельбе» кислотой подгибается вперёд под тело */}
        <group position={[0, 0.62, -0.3]} rotation={[-spray * 1.9, 0, 0]}>
          <Ell p={[0, 0.12, -0.9]} r={[0.74, 0.66, 0.95]} color={c} />
          {[0, 1, 2].map((k) => <mesh key={k} position={[0, 0.12, -0.55 - k * 0.32]} rotation={[0, 0, 0]} scale={[0.745 - k * 0.03, 0.665 - k * 0.03, 0.06]}><sphereGeometry args={[1, 24, 8]} /><meshStandardMaterial color="#4a2c18" roughness={0.4} transparent opacity={0.5} /></mesh>)}
        </group>
        {legs.map((L) => <group key={L.i}><Bone a={L.hip} b={L.knee} r={0.075} r2={0.06} color={c} /><Bone a={L.knee} b={L.foot.clone().add(V(0, 0.02, 0))} r={0.055} r2={0.03} color={c} /></group>)}
      </group>
    </group>
  );
};
// Брызги кислоты из брюшка (частицы)
export const AcidSpray: React.FC<{ from: THREE.Vector3; dir: THREE.Vector3; f: number; t0: number; n?: number }> = ({ from, dir, f, t0, n = 40 }) => {
  if (f < t0) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t = ((f - t0) * 0.07 + hash(i, 1)) % 1;
        const p = from.clone().add(dir.clone().multiplyScalar(t * 9)).add(V((hash(i, 2) - 0.5) * t * 2.5, (hash(i, 3) - 0.5) * t * 2 - t * t * 1.5, (hash(i, 4) - 0.5) * t * 2.5));
        return <sprite key={i} position={p} scale={[0.35, 0.35, 1]}><spriteMaterial map={glowTex()} color="#f6f2b0" transparent opacity={(1 - t) * 0.9} depthWrite={false} /></sprite>;
      })}
    </>
  );
};
// Колонна/толпа муравьёв, бегущих по пути (несколько рядов)
export const AntArmy: React.FC<{ f: number; n: number; from: THREE.Vector3; to: THREE.Vector3; speed: number; t0: number; spread?: number }> = ({ f, n, from, to, speed, t0, spread = 10 }) => {
  const d = to.clone().sub(from); const L = d.length(); const dir = d.clone().normalize();
  const yaw = Math.atan2(dir.x, dir.z);
  const right = V(dir.z, 0, -dir.x);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const delay = hash(i, 1) * 90 + i * 4;
        const t = (f - t0 - delay) * speed;
        if (t < 0 || t > L) return null;
        const p = from.clone().add(dir.clone().multiplyScalar(t)).add(right.clone().multiplyScalar((hash(i, 2) - 0.5) * spread + Math.sin(t / 6 + i) * 0.8));
        return <Ant key={i} pos={p} yaw={yaw + Math.sin(t / 5 + i) * 0.15} f={f + i * 7} dist={t} s={0.9 + hash(i, 3) * 0.2} mand={0.5} />;
      })}
    </>
  );
};

// ---------- паук-скакунчик (Phidippus) ----------
const spiderAbdomen = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
    g.fillStyle = "#0e0d0d"; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(255,255,255,${hash(i, 1) * 0.12})`; g.fillRect(hash(i, 2) * 512, hash(i, 3) * 256, 1, 4); }
    g.fillStyle = "#f2efe6"; g.beginPath(); g.ellipse(256, 128, 52, 30, 0, 0, Math.PI * 2); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 120, 170, 24, 14, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(256 + s * 150, 90, 18, 12, 0, 0, Math.PI * 2); g.fill(); }
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
})();
export const Spider: React.FC<{ pos: THREE.Vector3; yaw?: number; f: number; s?: number; crouch?: number; walk?: number; pitch?: number }> = ({ pos, yaw = 0, f, s = 1, crouch = 0, walk = 0, pitch = 0 }) => {
  const black = "#121011";
  const hipsZ = [3.0, 2.0, 1.0, 0.0];
  const restZ = [6.4, 3.4, 0.2, -3.0];
  const restX = [3.4, 5.0, 5.4, 5.0];
  const body = 1 - crouch * 0.45;
  return (
    <group position={pos} rotation={[pitch, yaw, 0]} scale={s}>
      <group position={[0, (body - 1) * 1.6 + Math.sin(f * 0.12) * 0.05, 0]}>
        <Ell p={[0, 2.3, 1.5]} r={[2.1, 1.55, 2.6]} color={black} rough={0.55} metal={0.05} />
        {/* глаза: два огромных передних, боковые, задние */}
        {[-1, 1].map((sd) => <Ell key={"ame" + sd} p={[sd * 0.95, 2.55, 3.95]} r={[0.9, 0.9, 0.7]} color="#050506" rough={0.03} metal={0.6} />)}
        {[-1, 1].map((sd) => <Ell key={"ale" + sd} p={[sd * 1.85, 2.75, 3.45]} r={[0.38, 0.38, 0.32]} color="#050506" rough={0.03} metal={0.6} />)}
        {[-1, 1].map((sd) => <Ell key={"ple" + sd} p={[sd * 1.75, 3.45, 1.2]} r={[0.28, 0.28, 0.28]} color="#050506" rough={0.03} metal={0.6} />)}
        {/* блики в больших глазах */}
        {[-1, 1].map((sd) => <sprite key={"g" + sd} position={[sd * 0.75, 2.95, 4.62]} scale={[0.55, 0.55, 1]}><spriteMaterial map={glowTex()} transparent opacity={0.9} depthWrite={false} /></sprite>)}
        {/* хелицеры (переливаются зелёным) */}
        {[-1, 1].map((sd) => <Ell key={"ch" + sd} p={[sd * 0.6, 1.35, 3.85]} r={[0.5, 0.85, 0.45]} color="#1b8f86" rough={0.15} metal={0.85} />)}
        {[-1, 1].map((sd) => <Ell key={"pp" + sd} p={[sd * 1.25, 1.55, 4.15]} r={[0.32, 0.45, 0.5]} color="#e9e6da" rough={0.9} metal={0} />)}
        <Ell p={[0, 2.5, -3.1]} r={[2.4, 2.0, 3.2]} rot={[0.15, 0, 0]} color="#ffffff" rough={0.6} metal={0} map={spiderAbdomen()} />
        {[-1, 1].map((sd) => hipsZ.map((hz, i) => {
          const hip = V(sd * 1.55, 1.7, hz);
          const cyc = walk * 0.4 + (i % 2 === (sd > 0 ? 0 : 1) ? 0 : Math.PI);
          const fx = sd * restX[i] * (1 + crouch * 0.12), fz = restZ[i] + (walk ? Math.sin(cyc) * 0.8 : 0);
          const foot = V(fx, Math.max(0, Math.cos(cyc)) * (walk ? 0.6 : 0) - (body - 1) * 1.6, fz);
          const knee = hip.clone().add(foot).multiplyScalar(0.5).add(V(sd * 0.6, 2.6 - crouch * 0.8, 0));
          const thick = i === 0 ? 0.42 : 0.3;
          return (
            <group key={`${sd}_${i}`}>
              <Bone a={hip} b={knee} r={thick} r2={thick * 0.85} color={black} rough={0.7} metal={0} />
              <Bone a={knee} b={knee.clone().lerp(foot, 0.5)} r={thick * 0.8} color={i === 0 ? "#e9e6da" : black} rough={0.8} metal={0} />
              <Bone a={knee.clone().lerp(foot, 0.5)} b={foot} r={thick * 0.7} r2={thick * 0.35} color={black} rough={0.7} metal={0} />
            </group>
          );
        }))}
      </group>
    </group>
  );
};

// ---------- дрозд (Amsel) — огромный ----------
export const Blackbird: React.FC<{ pos: THREE.Vector3; yaw?: number; f: number; land?: number; peck?: number; flap?: number }> = ({ pos, yaw = 0, f, land = 1, peck = 0, flap = 0 }) => {
  const y = (1 - land) * 900;
  const black = "#141313";
  const wing = Math.sin(f * 0.9) * flap;
  return (
    <group position={[pos.x, pos.y + y, pos.z]} rotation={[0, yaw, 0]}>
      {/* лапы-колонны и пальцы */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Bone a={V(sd * 16, 0, 0)} b={V(sd * 14, 46, -6)} r={2.6} color="#3b2a22" rough={0.7} metal={0} />
          {[-0.4, 0, 0.4].map((a, k) => <Bone key={k} a={V(sd * 16, 1.5, 0)} b={V(sd * 16 + Math.sin(a) * 26, 1.5, Math.cos(a) * 26)} r={1.6} r2={1.0} color="#3b2a22" rough={0.7} metal={0} />)}
          <Bone a={V(sd * 16, 1.5, 0)} b={V(sd * 16, 1.5, -18)} r={1.5} r2={1.0} color="#3b2a22" rough={0.7} metal={0} />
        </group>
      ))}
      <group position={[0, 60, 0]} rotation={[peck * 0.95, 0, 0]}>
        <Ell p={[0, 40, -20]} r={[46, 44, 100]} rot={[0.35, 0, 0]} color={black} rough={0.45} metal={0.15} />
        <Ell p={[0, 40, -130]} r={[22, 8, 70]} rot={[0.5, 0, 0]} color={black} rough={0.5} metal={0.1} />
        {[-1, 1].map((sd) => (
          <group key={"w" + sd} position={[sd * 40, 62, -10]} rotation={[0, 0, sd * (0.2 + wing * 1.1)]}>
            <Ell p={[sd * 40, 0, -20]} r={[60, 6, 80]} color="#1b1a1a" rough={0.6} metal={0.05} />
          </group>
        ))}
        <group position={[0, 95, 80]}>
          <Ell p={[0, 0, 0]} r={[28, 27, 30]} color={black} rough={0.4} metal={0.15} />
          {[-1, 1].map((sd) => (
            <group key={"eye" + sd} position={[sd * 20, 6, 12]}>
              <mesh rotation={[0, sd * 1.2, 0]}><torusGeometry args={[5.2, 1.8, 12, 24]} /><meshStandardMaterial color="#f2b11b" roughness={0.4} /></mesh>
              <Ell p={[0, 0, 0]} r={[4.2, 4.2, 4.2]} color="#050505" rough={0.05} metal={0.5} />
            </group>
          ))}
          <mesh position={[0, -4, 38]} rotation={[Math.PI / 2 + 0.15, 0, 0]}><coneGeometry args={[7, 34, 16]} /><meshStandardMaterial color="#f2a71b" roughness={0.35} /></mesh>
        </group>
      </group>
    </group>
  );
};

// ---------- дождь: падающие капли, «короны» брызг, мокрые пятна ----------
type Impact = { t: number; x: number; z: number; r: number };
export const rainImpacts = (seed: number, t0: number, t1: number, perSec: number, center: THREE.Vector3, R: number, near = 0) => {
  const out: Impact[] = [];
  const n = Math.floor(((t1 - t0) / 30) * perSec);
  for (let i = 0; i < n; i++) {
    const a = rnd(i, seed) * 6.28, rr = near > 0 && i % 7 === 0 ? 4 + rnd(i, seed + 1) * near : 6 + Math.sqrt(rnd(i, seed + 2)) * R;
    out.push({ t: t0 + (i / n) * (t1 - t0) + rnd(i, seed + 3) * 10, x: center.x + Math.cos(a) * rr, z: center.z + Math.sin(a) * rr, r: 1.6 + rnd(i, seed + 4) * 1.2 });
  }
  return out;
};
export const Rain: React.FC<{ f: number; impacts: Impact[]; water?: number }> = ({ f, impacts, water = 0 }) => (
  <>
    {impacts.map((im, i) => {
      const dt = f - im.t;
      if (dt < -5 || dt > 400) return null;
      const items: React.ReactNode[] = [];
      if (dt < 0) { // капля летит (вытянутая)
        const y = -dt * 70;
        items.push(<mesh key="d" position={[im.x, y + im.r, im.z]} scale={[im.r, im.r * 3.2, im.r]}><sphereGeometry args={[1, 20, 14]} /><meshPhysicalMaterial color="#e6f4ff" transparent opacity={0.55} roughness={0.02} clearcoat={1} envMapIntensity={2} depthWrite={false} /></mesh>);
      } else if (dt < 16) { // корона брызг
        const k = dt / 16;
        items.push(<mesh key="ring" position={[im.x, water + 0.3 + k * im.r * 1.4, im.z]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[im.r * (0.8 + k * 2.6), im.r * 0.22 * (1 - k * 0.6), 8, 28]} /><meshPhysicalMaterial color="#e6f4ff" transparent opacity={0.6 * (1 - k)} roughness={0.05} clearcoat={1} depthWrite={false} /></mesh>);
        for (let j = 0; j < 12; j++) {
          const a = (j / 12) * 6.28 + i;
          const rr = im.r * (1 + k * 4.5), yy = water + im.r * (k * 5 - k * k * 4.2);
          items.push(<mesh key={"s" + j} position={[im.x + Math.cos(a) * rr, yy, im.z + Math.sin(a) * rr]} scale={im.r * 0.28 * (1 - k * 0.5)}><sphereGeometry args={[1, 10, 8]} /><meshPhysicalMaterial color="#e6f4ff" transparent opacity={0.8} roughness={0.05} clearcoat={1} depthWrite={false} /></mesh>);
        }
      }
      if (dt >= 0) items.push(<mesh key="wet" position={[im.x, 0.05 + (i % 5) * 0.002, im.z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[im.r * Math.min(3.5, 1 + dt * 0.25), 24]} /><meshStandardMaterial color="#2a1e16" transparent opacity={0.45} roughness={0.15} depthWrite={false} /></mesh>);
      return <group key={i}>{items}</group>;
    })}
  </>
);
// Падающие капли-«стрики» в воздухе (для ощущения ливня)
export const RainStreaks: React.FC<{ f: number; center: THREE.Vector3; n?: number; R?: number; H?: number }> = ({ f, center, n = 90, R = 140, H = 260 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const y = H - ((f * 40 + hash(i, 1) * H) % H);
      return <mesh key={i} position={[center.x + (hash(i, 2) - 0.5) * R * 2, y, center.z + (hash(i, 3) - 0.5) * R * 2]} scale={[0.6, 14, 0.6]}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#d8ecff" transparent opacity={0.35} depthWrite={false} /></mesh>;
    })}
  </>
);
// Вода, заливающая землю
export const Flood: React.FC<{ level: number; size?: number; f: number }> = ({ level, size = 3000, f }) => level <= 0.01 ? null : (
  <mesh position={[0, level, 0]} rotation={[-Math.PI / 2, 0, Math.sin(f / 90) * 0.01]}>
    <planeGeometry args={[size, size, 1, 1]} />
    <meshPhysicalMaterial color="#5c5a48" transparent opacity={0.78} roughness={0.08} metalness={0.2} clearcoat={1} envMapIntensity={1.6} />
  </mesh>
);

// ---------- огромная нога человека (кроссовок), шагающая мимо ----------
export const GiantShoe: React.FC<{ pos: THREE.Vector3; yaw?: number; lift: number }> = ({ pos, yaw = 0, lift }) => (
  <group position={[pos.x, pos.y + lift * 260, pos.z]} rotation={[lift * -0.4, yaw, 0]}>
    <mesh position={[0, 18, 0]} scale={[60, 18, 150]}><sphereGeometry args={[1, 32, 16]} /><meshStandardMaterial color="#f1f1ec" roughness={0.75} /></mesh>
    <mesh position={[0, 55, 10]} scale={[55, 45, 125]}><sphereGeometry args={[1, 32, 18]} /><meshStandardMaterial color="#2f4f7a" roughness={0.8} /></mesh>
    <mesh position={[0, 400, -40]}><cylinderGeometry args={[55, 62, 720, 24]} /><meshStandardMaterial color="#29364a" roughness={0.95} /></mesh>
  </group>
);
// Ударная волна пыли при шаге великана
export const DustPuff: React.FC<{ center: THREE.Vector3; f: number; t0: number; R?: number }> = ({ center, f, t0, R = 120 }) => {
  const dt = f - t0;
  if (dt < 0 || dt > 60) return null;
  const k = dt / 60;
  return (
    <>
      {Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * 6.28;
        const r = R * (0.6 + k * 1.6) * (0.8 + hash(i, 1) * 0.4);
        return <sprite key={i} position={[center.x + Math.cos(a) * r, 8 + k * 30 * hash(i, 2), center.z + Math.sin(a) * r]} scale={[60 + k * 80, 40 + k * 60, 1]}><spriteMaterial map={glowTex()} color="#b89a7a" transparent opacity={(1 - k) * 0.5} depthWrite={false} /></sprite>;
      })}
    </>
  );
};
export const useNoop = () => useMemo(() => null, []);

// ---------- мышь / землеройка (масштаб: длина тела ≈ 80·s мм, вперёд +z) ----------
export const Rodent: React.FC<{ pos: THREE.Vector3; yaw?: number; f: number; s?: number; snout?: number; fur?: string; walk?: number; curl?: number; spin?: [number, number, number]; sniff?: number }> = ({ pos, yaw = 0, f, s = 1, snout = 0, fur = "#8a7d70", walk = 0, curl = 0, spin = [0, 0, 0], sniff = 1 }) => {
  const ph = walk * 0.9;
  const sn = Math.sin(f * 0.9) * 0.04 * sniff;
  const legs: [number, number][] = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  return (
    <group position={pos} rotation={[spin[0], yaw + spin[1], spin[2]]} scale={s}>
      <group rotation={[curl * 0.4, 0, 0]}>
        <mesh position={[0, 20, 0]} scale={[22, 19 - curl * 3, 40 - curl * 8]}><sphereGeometry args={[1, 32, 20]} /><meshStandardMaterial color={fur} roughness={0.95} /></mesh>
        <mesh position={[0, 12, 6]} scale={[17, 9, 26]}><sphereGeometry args={[1, 24, 14]} /><meshStandardMaterial color="#d9cfc0" roughness={0.95} /></mesh>
        <group position={[0, 24, 36 - curl * 10]} rotation={[0.2 + curl * 0.6 + sn, 0, 0]}>
          <mesh scale={[14, 13, 17]}><sphereGeometry args={[1, 28, 18]} /><meshStandardMaterial color={fur} roughness={0.95} /></mesh>
          <mesh position={[0, -2, 15 + snout * 8]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1 + snout * 1.2, 1]}><coneGeometry args={[7, 16, 18]} /><meshStandardMaterial color={fur} roughness={0.95} /></mesh>
          <mesh position={[0, -2, 24 + snout * 18]}><sphereGeometry args={[2.6, 12, 10]} /><meshStandardMaterial color="#d98c8c" roughness={0.6} /></mesh>
          {[-1, 1].map((sd) => <mesh key={"e" + sd} position={[sd * 8, 4, 9]}><sphereGeometry args={[2.6, 14, 10]} /><meshStandardMaterial color="#0a0a0a" roughness={0.1} metalness={0.3} /></mesh>)}
          {[-1, 1].map((sd) => <mesh key={"r" + sd} position={[sd * 10, 12 - snout * 6, -2]} rotation={[0, sd * 0.4, 0]} scale={[1, 1 - snout * 0.6, 0.35]}><sphereGeometry args={[8, 18, 12]} /><meshStandardMaterial color="#c89a92" roughness={0.8} /></mesh>)}
          {[-1, 1].map((sd) => [0, 1, 2].map((k) => <Bone key={"w" + sd + k} a={V(sd * 3, -2, 20 + snout * 12)} b={V(sd * 22, -4 + k * 4, 18 + snout * 12)} r={0.25} color="#ddd" />))}
        </group>
        <Bone a={V(0, 16, -36)} b={V(Math.sin(f / 15) * 10, 8, -90)} r={3} r2={1.2} color="#c4a69a" rough={0.7} />
        {legs.map(([sd, fr], i) => {
          const sw = Math.sin(ph + i * 1.6) * 6 * Math.min(1, walk);
          return <mesh key={i} position={[sd * 13, 4 + Math.max(0, Math.cos(ph + i * 1.6)) * 3 * Math.min(1, walk), fr * 20 + sw]} scale={[4, 4, 7]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#d8b4a8" roughness={0.8} /></mesh>;
        })}
      </group>
    </group>
  );
};
