// Стальная капсула ⌀2 м: швы, болты, иллюминатор, прожекторы, баллоны с кислородом, полозья, люк
import React, { useMemo } from "react";
import * as THREE from "three";
import { capsuleTex, ctex } from "./tex";
import { Rod } from "./ship3d";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const steel = { color: "#5b646b", metalness: 0.85, roughness: 0.35 } as const;

// луч гаснет к дальнему концу (без видимого «донышка» конуса)
const beamFade = () => ctex("beamfade", 8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#fff"); gr.addColorStop(0.35, "#888"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [1, 1], false);
// прожектор с целью внутри группы капсулы (иначе цель «висит» в начале координат и свет уходит не туда)
const LampSpot: React.FC<{ lamp: number }> = ({ lamp }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  return (<><primitive object={tgt} position={[0, -2.5, 9]} /><spotLight position={[0, 0.8, 0.9]} target={tgt} angle={0.5} penumbra={0.7} intensity={80 * lamp} distance={45} color="#fff1d0" /></>);
};
export const Capsule: React.FC<{ pos?: THREE.Vector3; rotY?: number; rotX?: number; lamp?: number; cable?: number; beam?: number; o2?: number }> = ({ pos = V(0, 0, 0), rotY = 0, rotX = 0, lamp = 0, cable = 0, beam = 0, o2 = 0 }) => (
  <group position={pos} rotation={[rotX, rotY, 0]}>
    {/* корпус */}
    <mesh castShadow receiveShadow><sphereGeometry args={[1, 64, 48]} /><meshStandardMaterial map={capsuleTex()} metalness={0.6} roughness={0.42} /></mesh>
    {/* фланец по экватору с болтами */}
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[1.01, 0.055, 12, 96]} /><meshStandardMaterial {...steel} /></mesh>
    {Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 1.06, 0, Math.sin(a) * 1.06]} rotation={[0, -a, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.06, 6]} /><meshStandardMaterial color="#3a4045" metalness={0.9} roughness={0.3} /></mesh>; })}
    {/* иллюминатор: конусная рама + толстое стекло + болты */}
    <group position={[0, 0.18, 0.93]} rotation={[-0.18, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.27, 0.36, 0.2, 48]} /><meshStandardMaterial {...steel} /></mesh>
      <mesh position={[0, 0, 0.1]}><torusGeometry args={[0.24, 0.035, 10, 48]} /><meshStandardMaterial color="#2c3135" metalness={0.9} roughness={0.25} /></mesh>
      <mesh position={[0, 0, 0.105]}><circleGeometry args={[0.215, 48]} /><meshPhysicalMaterial color="#06121b" roughness={0.04} clearcoat={1} envMapIntensity={0.9} metalness={0.3} emissive="#ffb766" emissiveIntensity={0.02 + lamp * 0.06} /></mesh>
      <mesh position={[-0.07, 0.08, 0.11]} rotation={[0, 0, 0.7]}><planeGeometry args={[0.025, 0.16]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.1} depthWrite={false} /></mesh>
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0.07]}><sphereGeometry args={[0.022, 8, 6]} /><meshStandardMaterial color="#25292c" metalness={0.9} /></mesh>; })}
    </group>
    {/* два прожектора на кронштейнах */}
    {[-0.42, 0.42].map((x) => (
      <group key={x} position={[x, 0.72, 0.62]} rotation={[0.55, x * 0.4, 0]}>
        <Rod a={V(0, -0.05, -0.2)} b={V(0, 0, 0)} r={0.03} color="#3a4045" metal={0.8} seg={6} />
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.08, 0.1, 0.18, 20]} /><meshStandardMaterial color="#2a2f33" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0, 0, 0.092]}><circleGeometry args={[0.07, 20]} /><meshBasicMaterial color={new THREE.Color("#3b3b3b").lerp(new THREE.Color("#fff3d6"), lamp)} toneMapped={false} /></mesh>
        {beam > 0 && <mesh position={[0, 0, 4.1]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[2.0, 8, 32, 1, true]} /><meshBasicMaterial color="#ffe9bd" alphaMap={beamFade()} transparent opacity={0.09 * beam} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>}
      </group>
    ))}
    {lamp > 0.01 && <LampSpot lamp={lamp} />}
    {/* баллоны с кислородом сбоку, на хомутах, с манометром */}
    {[-0.16, 0.16].map((dz) => (
      <group key={dz} position={[-1.0, -0.1, -0.3 + dz]}>
        <mesh castShadow><capsuleGeometry args={[0.1, 0.75, 6, 16]} /><meshStandardMaterial color="#e8ecee" roughness={0.35} metalness={0.2} /></mesh>
        <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.07, 0.1, 0.12, 12]} /><meshStandardMaterial color="#1f8a3c" roughness={0.4} /></mesh>
      </group>
    ))}
    {[-0.25, 0.2].map((y) => <mesh key={y} position={[-1.0, y, -0.3]} rotation={[Math.PI / 2, 0, Math.PI]}><torusGeometry args={[0.24, 0.02, 6, 20, Math.PI]} /><meshStandardMaterial color="#2a2f33" metalness={0.8} /></mesh>)}
    <group position={[-1.13, 0.42, -0.3]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 0.04, 20]} /><meshStandardMaterial color="#d8dcde" metalness={0.6} /></mesh>
      <mesh position={[0, 0, 0.022]} rotation={[0, 0, -2.2 + o2 * 3.6]}><boxGeometry args={[0.012, 0.13, 0.005]} /><meshBasicMaterial color="#d21f1f" /></mesh>
    </group>
    {/* люк сверху: штурвал, петля, проушина */}
    <mesh position={[0, 0.97, 0]} castShadow><cylinderGeometry args={[0.36, 0.4, 0.14, 40]} /><meshStandardMaterial {...steel} /></mesh>
    <mesh position={[0, 1.07, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.025, 8, 30]} /><meshStandardMaterial color="#2c3135" metalness={0.9} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.07, 0]} rotation={[0, (i * Math.PI) / 3, 0]}><boxGeometry args={[0.4, 0.02, 0.025]} /><meshStandardMaterial color="#2c3135" metalness={0.9} /></mesh>)}
    <mesh position={[-0.38, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.25, 10]} /><meshStandardMaterial {...steel} /></mesh>
    <mesh position={[0, 1.2, 0]} castShadow><torusGeometry args={[0.13, 0.04, 10, 24]} /><meshStandardMaterial {...steel} /></mesh>
    {/* полозья и балластные грузы снизу */}
    {[-0.5, 0.5].map((z) => (
      <group key={z}>
        <Rod a={V(-0.6, -0.8, z)} b={V(-0.75, -1.25, z)} r={0.035} color="#2f3438" metal={0.7} seg={6} />
        <Rod a={V(0.6, -0.8, z)} b={V(0.75, -1.25, z)} r={0.035} color="#2f3438" metal={0.7} seg={6} />
        <Rod a={V(-0.95, -1.25, z)} b={V(0.95, -1.25, z)} r={0.045} color="#2f3438" metal={0.7} seg={8} />
      </group>
    ))}
    <mesh position={[0, -1.12, 0]} castShadow><boxGeometry args={[0.7, 0.2, 0.7]} /><meshStandardMaterial color="#1c1d1e" roughness={0.6} metalness={0.4} /></mesh>
    {cable > 0 && <Rod a={V(0, 1.24, 0)} b={V(0, 1.24 + cable, 0)} r={0.025} color="#151515" metal={0.6} seg={6} />}
  </group>
);
