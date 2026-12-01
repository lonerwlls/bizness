// Дополнительные 3D-предметы для частей 2–12 и общая «оболочка» части (голос, музыка, HUD).
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { BatteryHud, Grain } from "../eiszeit/kit";
import { HudTimer } from "../eiszeit/parts";
import { Visor } from "../sgr/space";
import { Cam, CloudRoom, Ready, V, cl, hash, tex } from "./kit3d";
import { FRAMES, LEAD, OFF, STORY, batteryAt } from "./timeline";

// ---------- оболочка части ----------
export type Shot = { from: number; render: (f: number) => React.ReactNode; visor?: boolean; flash?: "black" | "white" | "none" };
export const PartShell: React.FC<{ i: number; shots: Shot[]; fade?: boolean; o2?: [number, number]; overlay?: (f: number) => React.ReactNode; sfx?: { at: number; src: string; vol?: number }[]; wind?: number }> = ({ i, shots, fade, o2 = [99, 96], overlay, sfx = [], wind = 0.1 }) => {
  const f = useCurrentFrame();
  const N = FRAMES[i];
  let k = 0;
  while (k + 1 < shots.length && f >= shots[k + 1].from) k++;
  const shot = shots[k];
  const st = STORY[i];
  const cut = shots.slice(1).map((s) => ({ c: s.from, kind: s.flash ?? "black" }));
  const flashB = Math.max(0, ...cut.filter((x) => x.kind === "black").map((x) => interpolate(f, [x.c - 6, x.c, x.c + 6], [0, 0.85, 0], cl)));
  const flashW = Math.max(0, ...cut.filter((x) => x.kind === "white").map((x) => interpolate(f, [x.c - 8, x.c, x.c + 10], [0, 1, 0], cl)));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 45, near: 0.05, far: 3000 }}>
        <Ready f={f}>{shot.render(f)}</Ready>
      </ThreeCanvas>
      {overlay && overlay(f)}
      <AbsoluteFill style={{ background: "#000", opacity: flashB }} />
      <AbsoluteFill style={{ background: "#fdf0cf", opacity: flashW }} />
      {shot.visor && <Visor o2={`${Math.round(interpolate(f, [0, N], o2, cl))} %`} />}
      {st && <HudTimer sec={interpolate(f, [0, N], st, cl)} stopped={i >= 6 && i < 11} />}
      <BatteryHud appear={-100} pct={batteryAt(OFF[i] + f)} />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)" }} />
      <Grain />
      {fade && <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [N - 12, N], [0, 1], cl) }} />}
      <Sequence from={LEAD}><Audio src={staticFile(`venus10/p${i + 1}/voice.mp3`)} /></Sequence>
      <Audio src={staticFile("venus10/music.mp3")} loop volume={0.13} />
      <Audio src={staticFile("iceage/wind.mp3")} loop volume={wind} />
      {cut.map((x, j) => <Sequence key={"w" + j} from={x.c - 6} durationInFrames={40}><Audio src={staticFile("iceage/whoosh.mp3")} volume={0.15} /></Sequence>)}
      {sfx.map((s, j) => <Sequence key={"s" + j} from={s.at} durationInFrames={45}><Audio src={staticFile(s.src)} volume={s.vol ?? 0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};

// ---------- полёт в облаках (готовая сцена) ----------
export const CloudFly: React.FC<{ f: number; y?: number; dark?: number; speed?: number; seed?: number; look?: number; children?: React.ReactNode; fogFar?: number }> = ({ f, y = 15, dark = 0, speed = 1, seed = 5, look = -0.2, children, fogFar = 150 }) => {
  const bg = new THREE.Color().lerpColors(new THREE.Color("#f1d9a6"), new THREE.Color("#7a3410"), dark).getStyle();
  const z = -f * 0.05 * speed;
  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 25 - dark * 15, fogFar - dark * 80]} />
      <ambientLight intensity={1.15 - dark * 0.5} color={dark > 0.5 ? "#ffa860" : "#ffe6b8"} />
      <directionalLight position={[2, 8, 3]} intensity={1.3 - dark * 0.6} color="#fff2d6" />
      <CloudRoom f={f} y={y} seed={seed} dark={dark} camZ={z} />
      <Cam pos={V(Math.sin(f / 60) * 1.2, y, z)} look={V(Math.sin(f / 60) * 1.2 + Math.sin(f / 40) * 0.5, y + look, z - 10)} fov={56} roll={Math.sin(f / 45) * 0.05} />
      {children}
    </>
  );
};

// ---------- дирижабль ----------
export const Airship: React.FC<{ pos: THREE.Vector3; s?: number; rot?: number; lights?: number }> = ({ pos, s = 1, rot = 0, lights = 1 }) => (
  <group position={pos} scale={s} rotation={[0, rot, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[1, 3.4, 16, 32]} /><meshStandardMaterial color="#f4efe4" roughness={0.6} /></mesh>
    {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((a, i) => (
      <mesh key={i} position={[-2.4, Math.sin(a) * 0.9, Math.cos(a) * 0.9]} rotation={[a, 0, 0]}><boxGeometry args={[1, 0.06, 0.9]} /><meshStandardMaterial color="#d7263d" /></mesh>
    ))}
    {[-0.6, 0.9].map((x, i) => <mesh key={i} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.005, 0.03, 8, 48]} /><meshStandardMaterial color="#c9bfa8" /></mesh>)}
    <mesh position={[0.2, -1.2, 0]}><boxGeometry args={[1.8, 0.45, 0.6]} /><meshStandardMaterial color="#2f3b52" metalness={0.3} roughness={0.5} /></mesh>
    {Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[-0.5 + k * 0.28, -1.2, 0.305]}><planeGeometry args={[0.18, 0.18]} /><meshStandardMaterial color="#ffd166" emissive="#ffb030" emissiveIntensity={lights * 1.5} /></mesh>)}
    <mesh position={[1.25, -1.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.3, 8]} /><meshStandardMaterial color="#555" /></mesh>
  </group>
);

// ---------- воздушный шар ----------
export const Balloon: React.FC<{ pos: THREE.Vector3; s?: number }> = ({ pos, s = 1 }) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 1.2, 0]} scale={[1, 1.15, 1]}><sphereGeometry args={[1, 48, 32]} /><meshStandardMaterial color="#5cc8f0" roughness={0.35} transparent opacity={0.85} /></mesh>
    <mesh position={[0, 1.2, 0]} scale={[1.01, 1.16, 1.01]}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.25} /></mesh>
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * 0.25, -0.15, sz * 0.25]} rotation={[sz * 0.35, 0, -sx * 0.35]}><cylinderGeometry args={[0.01, 0.01, 0.9, 4]} /><meshBasicMaterial color="#444" /></mesh>))}
    <mesh position={[0, -0.65, 0]}><boxGeometry args={[0.45, 0.35, 0.45]} /><meshStandardMaterial color="#8a5a2c" roughness={0.9} /></mesh>
  </group>
);

// ---------- зонд Магеллан ----------
export const Magellan: React.FC<{ pos: THREE.Vector3; rot?: number; s?: number }> = ({ pos, rot = 0, s = 1 }) => (
  <group position={pos} rotation={[0.2, rot, 0]} scale={s}>
    <mesh><boxGeometry args={[0.6, 0.8, 0.6]} /><meshStandardMaterial color="#c9a227" metalness={0.8} roughness={0.3} /></mesh>
    <mesh position={[0, 0.75, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.9, 0.35, 48, 1, true]} /><meshStandardMaterial color="#e8eaee" side={THREE.DoubleSide} metalness={0.3} roughness={0.4} /></mesh>
    {[-1, 1].map((s2) => <mesh key={s2} position={[s2 * 1.3, 0, 0]}><boxGeometry args={[1.8, 0.04, 0.8]} /><meshStandardMaterial color="#1f3c7a" metalness={0.5} roughness={0.3} emissive="#0a1a40" emissiveIntensity={0.4} /></mesh>)}
    <mesh position={[0, -0.6, 0]}><cylinderGeometry args={[0.12, 0.2, 0.4, 16]} /><meshStandardMaterial color="#333" /></mesh>
  </group>
);

// ---------- телескоп ----------
export const Telescope: React.FC<{ pos: THREE.Vector3; aim?: number }> = ({ pos, aim = 0.7 }) => (
  <group position={pos}>
    {[0, 2.1, 4.2].map((a, i) => <mesh key={i} position={[Math.cos(a) * 0.35, 0.6, Math.sin(a) * 0.35]} rotation={[Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]}><cylinderGeometry args={[0.03, 0.03, 1.3, 8]} /><meshStandardMaterial color="#2a2a2e" /></mesh>)}
    <group position={[0, 1.25, 0]} rotation={[0, 0, aim]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.13, 1.6, 32]} /><meshStandardMaterial color="#f2f2f2" metalness={0.3} roughness={0.4} /></mesh>
      <mesh position={[0.82, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.12, 32]} /><meshStandardMaterial color="#1a1a1e" /></mesh>
    </group>
  </group>
);

// ---------- ночное небо с Земли ----------
export const NightHills: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(200, 60, 120, 1); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (p.getY(i) > 0) p.setY(i, 2 + Math.sin(x * 0.08) * 2 + Math.sin(x * 0.23 + 1) * 0.8); else p.setY(i, -30); }
    return g;
  }, []);
  return <mesh geometry={geo} position={[0, 0, -40]}><meshBasicMaterial color="#05070d" /></mesh>;
};

// ---------- микроб и фосфин ----------
export const Microbe: React.FC<{ pos: THREE.Vector3; f: number; seed: number; s?: number }> = ({ pos, f, seed, s = 1 }) => (
  <group position={pos} rotation={[Math.sin(f / 30 + seed) * 0.5, f * 0.02 + seed, 0]} scale={s}>
    <mesh scale={[1 + 0.08 * Math.sin(f / 6 + seed), 1, 1]}><capsuleGeometry args={[0.25, 0.7, 12, 24]} /><meshStandardMaterial color="#7fdc6a" transparent opacity={0.85} roughness={0.3} emissive="#2a7a1a" emissiveIntensity={0.4} /></mesh>
    <mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color="#2a6a1e" /></mesh>
  </group>
);
export const PH3: React.FC<{ pos: THREE.Vector3; rot: number; s?: number }> = ({ pos, rot, s = 1 }) => (
  <group position={pos} rotation={[rot, rot * 1.4, 0]} scale={s}>
    <mesh><sphereGeometry args={[0.38, 24, 16]} /><meshStandardMaterial color="#f28c28" roughness={0.4} /></mesh>
    {[0, 2.1, 4.2].map((a, i) => <mesh key={i} position={[Math.cos(a) * 0.45, -0.25, Math.sin(a) * 0.45]}><sphereGeometry args={[0.2, 20, 14]} /><meshStandardMaterial color="#f4f4f4" roughness={0.4} /></mesh>)}
  </group>
);

// ---------- плоскость с текстом (газета, табличка) ----------
export const TextPanel: React.FC<{ pos: THREE.Vector3; rot?: [number, number, number]; w?: number; h?: number; draw: (ctx: CanvasRenderingContext2D, W: number, H: number) => void; dep?: unknown; transparent?: boolean }> = ({ pos, rot = [0, 0, 0], w = 3, h = 2, draw, dep, transparent }) => {
  const t = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round(1024 * h / w); const ctx = c.getContext("2d")!;
    draw(ctx, c.width, c.height); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, dep]);
  return <mesh position={pos} rotation={rot}><planeGeometry args={[w, h]} /><meshStandardMaterial map={t} roughness={0.8} side={THREE.DoubleSide} transparent={transparent} alphaTest={transparent ? 0.05 : 0} /></mesh>;
};

// ---------- капли кислоты ----------
export const AcidRain: React.FC<{ f: number; n?: number; speed?: number; z0?: number; y0?: number }> = ({ f, n = 220, speed = 1, z0 = 0, y0 = 15 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = (hash(i, 61) - 0.5) * 16, z = z0 - 1.5 - hash(i, 62) * 18;
      const y = y0 + 6 - ((f * 0.22 * speed * (0.6 + hash(i, 63)) + hash(i, 64) * 12) % 12);
      return <mesh key={i} position={[x, y, z]}><capsuleGeometry args={[0.025 + hash(i, 65) * 0.02, 0.25, 4, 6]} /><meshStandardMaterial color="#e2ff5a" emissive="#9ab018" emissiveIntensity={0.7} transparent opacity={0.9} /></mesh>;
    })}
  </>
);

export const texOf = tex;
