// Набор для длинного «Что если…»: люди стоят на полу, ходят по маршрутам с разгоном, камера, склейки.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Sequence, getInputProps, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
// для черновика: --props='{"dpr":0.3,"aa":false,"sm":512}'
const DRAFT = getInputProps() as { dpr?: number; aa?: boolean; sm?: number };
import * as THREE from "three";
import { Avatar, Look, Pose } from "../rr/cast";

export const FPS = 30;
export type V3 = [number, number, number];
export type V2 = [number, number];
export const fr = (s: number) => Math.round(s * FPS);
export const cl = (v: number, a: number, b: number, x = 0, y = 1) => interpolate(v, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const ease = (x: number) => x * x * x * (x * (6 * x - 15) + 10); // мягкий разгон и торможение
export const E = (t: number, a: number, b: number) => ease(cl(t, a, b));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const angLerp = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

// ---------- маршруты ----------
export type Mv = { p: V2; ry: number; amt: number; ph: number };
const curves = new Map<string, THREE.CatmullRomCurve3>();
// идти по точкам pts с t0 до t1; r0/r1 — доля пути на разгон/торможение; ry0/ry1 — куда смотрит до и после
export const go = (t: number, pts: V2[], t0: number, t1: number, ry0: number, ry1: number, r0 = 0.3, r1 = 0.3): Mv => {
  const key = JSON.stringify(pts);
  let c = curves.get(key);
  if (!c) { c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal"); curves.set(key, c); }
  const len = c.getLength(), T = t1 - t0, u = cl(t, t0, t1), v = 1 / (1 - (r0 + r1) / 2);
  const s = r0 > 0 && u < r0 ? (v * u * u) / (2 * r0) : r1 > 0 && u > 1 - r1 ? 1 - (v * (1 - u) ** 2) / (2 * r1) : v * (u - r0 / 2);
  const vel = t <= t0 || t >= t1 ? 0 : v * Math.min(1, r0 > 0 ? u / r0 : 1, r1 > 0 ? (1 - u) / r1 : 1) * (len / T);
  const q = c.getPointAt(Math.min(1, Math.max(0, s))), tg = c.getTangentAt(Math.min(0.999, Math.max(0.001, s)));
  const head = Math.atan2(tg.x, tg.z);
  let ry = angLerp(ry0, head, E(t, t0 - 0.25, t0 + 0.35));
  ry = angLerp(ry, ry1, E(t, t1 - 0.4, t1 + 0.25));
  return { p: [q.x, q.z], ry, amt: Math.min(1, vel / 1.3), ph: (s * len * Math.PI * 2) / (0.95 * Math.max(1, len / T / 1.5)) };
};
export const stand = (p: V2, ry: number): Mv => ({ p, ry, amt: 0, ph: 0 });
export const turn = (t: number, a: number, b: number, t0: number, t1: number) => angLerp(a, b, E(t, t0, t1));
export const face = (from: V2, to: V2) => Math.atan2(to[0] - from[0], to[1] - from[1]);

// ---------- человек ----------
export type Actor = { id: string; m: Mv; L: Look; P: Pose; sc?: number; sway?: number; y?: number; kids?: React.ReactNode };
export const REST: Pose = { lh: [-0.52, 0.0, 0.22], rh: [0.52, 0.0, 0.22], lp: "rest", rp: "rest" };
export const mixP = (a: Pose, b: Pose, k: number): Pose => ({
  lh: lerp3(a.lh, b.lh, k), rh: lerp3(a.rh, b.rh, k), lr: lerp(a.lr ?? 0, b.lr ?? 0, k), rr: lerp(a.rr ?? 0, b.rr ?? 0, k),
  lp: k > 0.5 ? b.lp : a.lp, rp: k > 0.5 ? b.rp : a.rp, headTilt: lerp(a.headTilt ?? 0, b.headTilt ?? 0, k), headTurn: lerp(a.headTurn ?? 0, b.headTurn ?? 0, k), headPitch: lerp(a.headPitch ?? 0, b.headPitch ?? 0, k),
});
export const SC = 0.78, FOOT = 0.62; // низ туловища в координатах фигуры
// точка из координат фигуры → в мир
export const toWorld = (a: { m: Mv; sc?: number }, h: V3): V3 => {
  const s = a.sc ?? SC, x = h[0] * s, z = h[2] * s, c = Math.cos(a.m.ry), n = Math.sin(a.m.ry);
  return [a.m.p[0] + x * c + z * n, (h[1] + FOOT) * s, a.m.p[1] - x * n + z * c];
};
export const toLocal = (a: { m: Mv; sc?: number }, w: V3): V3 => {
  const s = a.sc ?? SC, dx = w[0] - a.m.p[0], dz = w[2] - a.m.p[1], c = Math.cos(a.m.ry), n = Math.sin(a.m.ry);
  return [(dx * c - dz * n) / s, w[1] / s - FOOT, (dx * n + dz * c) / s];
};
export const Person: React.FC<{ a: Actor; t: number }> = ({ a, t }) => {
  const s = a.sc ?? SC, seed = a.id.length * 1.7 + a.id.charCodeAt(0) * 0.37;
  const { amt, ph } = a.m;
  const sw = Math.sin(ph) * amt;
  const br = Math.sin(t * 1.9 + seed) * (1 - amt * 0.7);
  const blink = (t + seed) % 3.4 < 0.12 && a.L.eyes !== "happy" && a.L.eyes !== "wide";
  const P: Pose = { ...a.P, lh: [a.P.lh[0], a.P.lh[1] + br * 0.012, a.P.lh[2] + sw * 0.17], rh: [a.P.rh[0], a.P.rh[1] + br * 0.012, a.P.rh[2] - sw * 0.17] };
  return (
    <group position={[a.m.p[0], a.y ?? 0, a.m.p[1]]} rotation={[0, a.m.ry, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} userData={{ noShadow: true }}><circleGeometry args={[0.4 * s / SC, 28]} /><meshBasicMaterial color="#000" transparent opacity={0.28} depthWrite={false} /></mesh>
      <group rotation={[amt * 0.05, sw * 0.06, sw * 0.045 + (a.sway ?? 0)]}>
        <group position={[0, FOOT * s, 0]} scale={[s, s * (1 + br * 0.004), s]}>
          <Avatar L={blink ? { ...a.L, eyes: "closed" } : a.L} P={P} t={0} still />
          {a.kids}
        </group>
      </group>
    </group>
  );
};

// ---------- простые детали ----------
export const M: React.FC<{ c: string; r?: number; map?: THREE.Texture; e?: string; ei?: number; op?: number; two?: boolean }> = ({ c, r = 0.8, map, e, ei = 1, op, two }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0} map={map ?? null} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} transparent={op !== undefined} opacity={op ?? 1} side={two ? THREE.DoubleSide : THREE.FrontSide} />
);
export const B: React.FC<{ p: V3; s: V3; c: string; map?: THREE.Texture; r?: number; rot?: V3; e?: string; ei?: number }> = ({ p, s, c, map, r, rot, e, ei }) => (
  <mesh position={p} rotation={rot}><boxGeometry args={s} /><M c={c} map={map} r={r} e={e} ei={ei} /></mesh>
);
export const Pic: React.FC<{ p: V3; w: number; h: number; map: THREE.Texture; ry?: number; glow?: boolean }> = ({ p, w, h, map, ry = 0, glow }) => (
  <mesh position={p} rotation={[0, ry, 0]} userData={{ noShadow: true }}><planeGeometry args={[w, h]} />{glow ? <meshBasicMaterial map={map} toneMapped={false} /> : <meshStandardMaterial map={map} roughness={0.8} />}</mesh>
);
const Shadowed: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => { g.current?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !m.userData.noShadow) { m.castShadow = true; m.receiveShadow = true; } }); });
  return <group ref={g}>{children}</group>;
};
const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const hit = cache.get(key); if (hit) return hit;
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); return t;
};
export const label = (txt: string, bg: string, fg: string, w = 512, h = 128, px = 64) => ctex(`l|${txt}|${bg}|${fg}|${w}|${h}|${px}`, w, h, (x) => {
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = `bold ${px}px 'DejaVu Sans', sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, w / 2, h / 2 + 3);
});

// ---------- камера и сцена ----------
export type Key = { t: number; p: V3; l: V3; fov?: number };
export const camAt = (keys: Key[], t: number) => {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const u = b.t > a.t ? cl(t, a.t, b.t) : 0, k = 0.4 * u + 0.6 * (u * u * (3 - 2 * u));
  const p = lerp3(a.p, b.p, k), l = lerp3(a.l, b.l, k);
  return { p: [p[0] + Math.sin(t * 0.9) * 0.015, p[1] + Math.sin(t * 1.3 + 1) * 0.01, p[2]] as V3, l, fov: lerp(a.fov ?? 45, b.fov ?? 45, k) };
};
const Cam: React.FC<{ keys: Key[]; t: number }> = ({ keys, t }) => {
  const { camera } = useThree(); const c = camAt(keys, t), pc = camera as THREE.PerspectiveCamera;
  pc.position.set(...c.p); pc.lookAt(...c.l); pc.fov = c.fov; pc.updateProjectionMatrix();
  return null;
};
export const View: React.FC<{ t: number; keys: Key[]; sun: V3; sunC?: string; sunI?: number; sky?: string; ground?: string; amb?: number; bg?: string; fog?: [string, number, number]; children: React.ReactNode }> =
  ({ t, keys, sun, sunC = "#ffd59a", sunI = 2.2, sky = "#fff1dc", ground = "#5a3c28", amb = 1, bg = "#2a1f18", fog, children }) => {
    const { width, height } = useVideoConfig();
    return (
      <AbsoluteFill style={{ filter: "brightness(1.08) contrast(1.05) saturate(1.05)" }}>
        <ThreeCanvas width={width} height={height} shadows dpr={DRAFT.dpr ?? 1} gl={{ antialias: DRAFT.aa ?? true }} camera={{ fov: 45, near: 0.05, far: 90 }}>
          <Cam keys={keys} t={t} />
          <color attach="background" args={[bg]} />
          {fog && <fog attach="fog" args={fog} />}
          <hemisphereLight args={[sky, ground, amb]} />
          <directionalLight position={sun} color={sunC} intensity={sunI} castShadow shadow-mapSize={[DRAFT.sm ?? 1536, DRAFT.sm ?? 1536]} shadow-bias={-0.0005} shadow-normalBias={0.02}
            shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
          <Shadowed>{children}</Shadowed>
        </ThreeCanvas>
      </AbsoluteFill>
    );
  };

// ---------- склейка-пролёт ----------
const OV = 5;
export const Shot: React.FC<{ a: number; b: number; children: (t: number) => React.ReactNode; first?: boolean; last?: boolean; dir?: number; t0?: number }> = ({ a, b, children, first, last, dir = 1, t0 = 0 }) => {
  const from = Math.max(0, fr(a - t0) - (first ? 0 : OV)), to = fr(b - t0) + (last ? 0 : OV);
  return <Sequence from={from} durationInFrames={to - from} layout="none"><Inner t0={t0} from={from} len={to - from} first={first} last={last} dir={dir}>{children}</Inner></Sequence>;
};
const Inner: React.FC<{ t0: number; from: number; len: number; first?: boolean; last?: boolean; dir: number; children: (t: number) => React.ReactNode }> = ({ t0, from, len, first, last, dir, children }) => {
  const f = useCurrentFrame(), t = (f + from) / FPS + t0;
  const inK = first ? 1 : cl(f, 0, OV * 2), outK = last ? 0 : cl(f, len - OV * 2, len);
  const blur = (1 - inK) * 18 + outK * 18, dx = ((1 - ease(inK)) - ease(outK)) * 220 * dir;
  return <AbsoluteFill style={{ filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transform: `translateX(${dx}px) scale(${1 + blur * 0.014})`, opacity: first ? 1 : Math.min(1, inK * 1.6) }}>{children(t)}</AbsoluteFill>;
};
