// 3D-набор для 10-минутного ролика «Venus»: текстуры, камера, планеты, облака, перчатки, 3D-телефон, молекулы, Венера-13.
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, interpolate, staticFile } from "remotion";
import * as THREE from "three";

export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const sm = (t: number) => t * t * (3 - 2 * t);
export const ip = (f: number, a: number[], b: number[]) => interpolate(f, a, b, { ...cl, easing: sm });
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- текстуры ----------
const TEX_FILES = ["venus_tex.jpg", "cloud.png", "ground.jpg", "earth.jpg", "venus_radar.jpg"];
const TEX: Record<string, THREE.Texture> = {};
const texReady = Promise.all(TEX_FILES.map((file) => new Promise<void>((res) => {
  new THREE.TextureLoader().load(staticFile(`venus10/tex/${file}`), (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
    TEX[file] = t; res();
  }, undefined, () => res());
})));
export const tex = (file: string) => TEX[file];
export const useTexReady = () => {
  const [ok, setOk] = useState(TEX_FILES.every((f) => TEX[f]));
  const [h] = useState(() => (ok ? null : delayRender("textures")));
  useEffect(() => { if (!ok) texReady.then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const t = setTimeout(() => continueRender(h), 50); return () => clearTimeout(t); } }, [ok, h]);
  return ok;
};
// Обёртка: ждёт текстуры и перерисовывает канвас на каждом кадре
export const Ready: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const ok = useTexReady();
  const { advance } = useThree();
  useEffect(() => { if (ok) advance(performance.now()); }, [ok, advance, f]);
  return ok ? <>{children}</> : null;
};

// ---------- шум ----------
export const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = sm(xf), v = sm(yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const fbm = (x: number, y: number) => { let s = 0, a = 0.5, k = 1; for (let i = 0; i < 5; i++) { s += a * vnoise(x * k, y * k); k *= 2; a *= 0.5; } return s; };

// ---------- камера ----------
export const Cam: React.FC<{ pos: THREE.Vector3; look: THREE.Vector3; fov?: number; roll?: number }> = ({ pos, look, fov = 45, roll = 0 }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.copy(pos); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(look);
  if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
  c.updateMatrixWorld(true);
  return null;
};
// Группа, «приклеенная» к камере (руки, телефон): offset — в координатах камеры
export const OnCam: React.FC<{ offset: THREE.Vector3; rot?: [number, number, number]; children: React.ReactNode }> = ({ offset, rot = [0, 0, 0], children }) => {
  const { camera } = useThree();
  const p = camera.localToWorld(offset.clone());
  const q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  return <group position={p} quaternion={q}>{children}</group>;
};

// ---------- космос ----------
export const Stars: React.FC<{ n?: number }> = ({ n = 3000 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(); const p: number[] = [];
    for (let i = 0; i < n; i++) { const u = hash(i, 1) * 2 - 1, t = hash(i, 2) * Math.PI * 2, r = 800; const s = Math.sqrt(1 - u * u); p.push(r * s * Math.cos(t), r * u, r * s * Math.sin(t)); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return g;
  }, [n]);
  return <points geometry={geo}><pointsMaterial color="#ffffff" size={1.3} sizeAttenuation={false} /></points>;
};
const atmoMat = (c: string, k = 1.6) => new THREE.ShaderMaterial({
  transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false,
  uniforms: { c: { value: new THREE.Color(c) }, k: { value: k } },
  vertexShader: "varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
  fragmentShader: "uniform vec3 c; uniform float k; varying vec3 n; varying vec3 v; void main(){ float a=pow(1.0-abs(dot(n,v)),2.5); gl_FragColor=vec4(c*a*k,a); }",
});
export const Planet: React.FC<{ map: string; pos?: THREE.Vector3; r?: number; spin?: number; atmo?: string; emissive?: string; ei?: number }> = ({ map, pos = V(0, 0, 0), r = 1, spin = 0, atmo, emissive = "#000000", ei = 0 }) => {
  const m = useMemo(() => (atmo ? atmoMat(atmo) : null), [atmo]);
  return (
    <group position={pos}>
      <mesh rotation={[0.2, spin, 0.05]}><sphereGeometry args={[r, 96, 64]} /><meshStandardMaterial map={tex(map)} roughness={0.9} metalness={0} emissive={emissive} emissiveIntensity={ei} /></mesh>
      {m && <mesh scale={r * 1.015} material={m}><sphereGeometry args={[1, 64, 48]} /></mesh>}
    </group>
  );
};
export const Sun: React.FC<{ pos: THREE.Vector3; r?: number }> = ({ pos, r = 4 }) => {
  const glow = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.25, "rgba(255,220,120,0.9)"); gr.addColorStop(0.6, "rgba(255,150,40,0.25)"); gr.addColorStop(1, "rgba(255,120,20,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (
    <group position={pos}>
      <mesh><sphereGeometry args={[r, 48, 32]} /><meshBasicMaterial color="#fff2c0" /></mesh>
      <sprite scale={[r * 7, r * 7, 1]}><spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    </group>
  );
};
export const Orbit: React.FC<{ r: number; color?: string; opacity?: number }> = ({ r, color = "#ffffff", opacity = 0.35 }) => (
  <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.04, 6, 160]} /><meshBasicMaterial color={color} transparent opacity={opacity} /></mesh>
);

// ---------- облака ----------
type CloudLayer = { x: number; y: number; z: number; s: number; r: number };
export const useCloudLayers = (n: number, y0: number, dy: number, spread = 40, seed = 0): CloudLayer[] =>
  useMemo(() => Array.from({ length: n }, (_, i) => ({ y: y0 - i * dy, x: (hash(i + seed, 7) - 0.5) * spread, z: (hash(i + seed, 8) - 0.5) * spread, s: 18 + hash(i + seed, 9) * 26, r: hash(i + seed, 3) * Math.PI })), [n, y0, dy, spread, seed]);
export const Clouds: React.FC<{ layers: CloudLayer[]; f: number; top?: string; bottom?: string; opacity?: number; vertical?: boolean }> = ({ layers, f, top = "#fffaea", bottom = "#f0a35a", opacity = 0.85, vertical }) => (
  <>
    {layers.map((L, i) => {
      const k = Math.min(1, Math.max(0, (layers[0].y - L.y) / Math.max(1, layers[0].y - layers[layers.length - 1].y)));
      return (
        <mesh key={i} position={[L.x, L.y, L.z]} rotation={vertical ? [0, L.r, 0] : [-Math.PI / 2, 0, L.r + f * 0.0015 * (i % 2 ? 1 : -1)]}>
          <planeGeometry args={[L.s * 2, L.s]} />
          <meshBasicMaterial map={tex("cloud.png")} transparent depthWrite={false} opacity={opacity} color={new THREE.Color().lerpColors(new THREE.Color(top), new THREE.Color(bottom), k)} side={THREE.DoubleSide} />
        </mesh>
      );
    })}
  </>
);

// Облачный «коридор» вокруг высоты y: снизу тёмные слои, сверху светлые, по бокам клочья
export const CloudRoom: React.FC<{ f: number; y: number; seed?: number; dark?: number; camZ?: number }> = ({ f, y, seed = 0, dark = 0, camZ = 0 }) => {
  const wz = (z: number) => camZ + 20 - ((((camZ + 20 - z) % 160) + 160) % 160);
  const below = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: (hash(i + seed, 11) - 0.5) * 90, y: y - 3 - i * 0.55, z: -hash(i + seed, 12) * 140 + 20, s: 24 + hash(i + seed, 13) * 30, r: hash(i + seed, 14) * 6 })), [seed, y]);
  const above = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ x: (hash(i + seed, 21) - 0.5) * 90, y: y + 4 + i * 0.6, z: -hash(i + seed, 22) * 140 + 20, s: 24 + hash(i + seed, 23) * 30, r: hash(i + seed, 24) * 6 })), [seed, y]);
  const wisps = useMemo(() => Array.from({ length: 30 }, (_, i) => ({ x: (hash(i + seed, 31) < 0.5 ? -1 : 1) * (7 + hash(i + seed, 36) * 18), y: y + (hash(i + seed, 32) - 0.5) * 6, z: -hash(i + seed, 33) * 140 + 10, s: 6 + hash(i + seed, 34) * 10, r: hash(i + seed, 35) * 6 })), [seed, y]);
  const lo = new THREE.Color().lerpColors(new THREE.Color("#b8742e"), new THREE.Color("#6a2a0c"), dark);
  const hi = new THREE.Color().lerpColors(new THREE.Color("#fff8e6"), new THREE.Color("#e8a060"), dark);
  const mid = new THREE.Color().lerpColors(new THREE.Color("#f6dcaa"), new THREE.Color("#c06a30"), dark);
  const plane = (L: { x: number; y: number; z: number; s: number; r: number }, i: number, col: THREE.Color, horiz: boolean, op: number) => (
    <mesh key={i} position={[L.x, L.y, wz(L.z)]} rotation={horiz ? [-Math.PI / 2, 0, L.r + f * 0.001 * (i % 2 ? 1 : -1)] : [0, (hash(i, 9) - 0.5) * 0.6, 0]}>
      <planeGeometry args={[L.s * 2, L.s]} />
      <meshBasicMaterial map={tex("cloud.png")} transparent depthWrite={false} opacity={op} color={col} side={THREE.DoubleSide} />
    </mesh>
  );
  return (
    <>
      {below.map((L, i) => plane(L, i, lo.clone().lerp(mid, i / below.length * 0.3), true, 0.95))}
      {above.map((L, i) => plane(L, 100 + i, hi, true, 0.9))}
      {wisps.map((L, i) => plane(L, 200 + i, mid, false, 0.7))}
    </>
  );
};

// ---------- руки в перчатках скафандра ----------
const SUIT = "#eef0f2", GLOVE = "#d9dde2";
const Glove: React.FC<{ side: 1 | -1; grip?: number }> = ({ side, grip = 0 }) => (
  <group scale={[side, 1, 1]}>
    <mesh position={[0, -0.55, 0.05]} rotation={[0.25, 0, 0]}><cylinderGeometry args={[0.13, 0.15, 0.9, 24]} /><meshStandardMaterial color={SUIT} roughness={0.7} /></mesh>
    <mesh position={[0, -0.12, 0]} rotation={[0.25, 0, 0]}><torusGeometry args={[0.135, 0.035, 12, 32]} /><meshStandardMaterial color="#9aa2ab" metalness={0.6} roughness={0.3} /></mesh>
    <mesh position={[0, 0.05, 0]} scale={[1, 1.15, 0.55]}><sphereGeometry args={[0.15, 24, 18]} /><meshStandardMaterial color={GLOVE} roughness={0.75} /></mesh>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} position={[-0.09 + i * 0.06, 0.2, 0]} rotation={[-0.5 - grip * 1.1, 0, (i - 1.5) * 0.06]}>
        <mesh position={[0, 0.07, 0]}><capsuleGeometry args={[0.028, 0.1, 6, 10]} /><meshStandardMaterial color={GLOVE} roughness={0.75} /></mesh>
      </group>
    ))}
    <group position={[0.13, 0.04, 0.03]} rotation={[0, 0, -0.9 + grip * 0.5]}>
      <mesh position={[0, 0.06, 0]}><capsuleGeometry args={[0.03, 0.08, 6, 10]} /><meshStandardMaterial color={GLOVE} roughness={0.75} /></mesh>
    </group>
  </group>
);
export const Hands: React.FC<{ up: number; f: number; phone?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; reach?: number }> = ({ up, f, phone, reach = 0 }) => {
  const bob = Math.sin(f / 20) * 0.01;
  const y = interpolate(up, [0, 1], [-1.4, -0.3]);
  return (
    <>
      <OnCam offset={V(-0.5 + reach * 0.1, y - 0.12 + bob, -1.05 - reach * 0.4)} rot={[0.5 + reach * 0.4, 0.3, 0.35]}><Glove side={1} grip={phone ? 0.2 : 0.05} /></OnCam>
      <OnCam offset={V(0.26, y - 0.08 + bob * 1.3, -1.15)} rot={[0.25, -0.2, -0.12]}>
        <Glove side={-1} grip={phone ? 0.75 : 0.1} />
        {phone && <group position={[-0.03, 0.26, 0.07]} rotation={[-0.1, 0.1, 0.06]} scale={0.62}><Phone3D draw={phone} f={f} /></group>}
      </OnCam>
    </>
  );
};

// ---------- 3D-телефон с живым экраном ----------
export const Phone3D: React.FC<{ draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; f: number; scale?: number }> = ({ draw, f, scale = 1 }) => {
  const W = 360, H = 760;
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { canvas: c, texture: t };
  }, []);
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#1b2a44"); g.addColorStop(1, "#33223f");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  draw(ctx, W, H);
  texture.needsUpdate = true;
  const pw = 0.36 * scale, ph = 0.76 * scale;
  return (
    <group>
      <mesh><boxGeometry args={[pw + 0.03, ph + 0.03, 0.035]} /><meshStandardMaterial color="#1a1a1e" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0, 0, 0.0185]}><planeGeometry args={[pw, ph]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
      {f < -1 && null}
    </group>
  );
};
// Рисовалки для экрана телефона
export const scr = {
  text: (ctx: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color = "#fff", weight = 800, align: CanvasTextAlign = "center") => {
    ctx.font = `${weight} ${size}px IceMont, sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(t, x, y);
  },
  notif: (ctx: CanvasRenderingContext2D, W: number, y: number, title: string, body: string, k: number, icon = "!") => {
    if (k <= 0) return;
    const yy = y - (1 - k) * 160;
    ctx.globalAlpha = Math.min(1, k * 1.5);
    ctx.fillStyle = "rgba(245,245,250,0.97)"; ctx.beginPath(); ctx.roundRect(16, yy, W - 32, 110, 22); ctx.fill();
    ctx.fillStyle = "#d7263d"; ctx.beginPath(); ctx.roundRect(30, yy + 24, 60, 60, 14); ctx.fill();
    scr.text(ctx, icon, 60, yy + 68, 36, "#fff", 900);
    scr.text(ctx, title, 104, yy + 46, 24, "#1e1b18", 900, "left");
    scr.text(ctx, body, 104, yy + 80, 20, "#1e1b18", 600, "left");
    ctx.globalAlpha = 1;
  },
  battery: (ctx: CanvasRenderingContext2D, W: number, y: number, pct: number) => {
    const col = pct <= 20 ? "#d7263d" : pct <= 50 ? "#f2c14e" : "#6fe38a";
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(W / 2 - 110, y, 210, 100, 18); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.fillRect(W / 2 + 104, y + 30, 12, 40);
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(W / 2 - 100, y + 10, Math.max(8, 190 * pct / 100), 80, 10); ctx.fill();
    scr.text(ctx, `${Math.round(pct)} %`, W / 2, y + 170, 56, col, 900);
  },
};

// ---------- молекулы ----------
export const Molecule: React.FC<{ co2: boolean; pos: THREE.Vector3; rot: number }> = ({ co2, pos, rot }) => co2 ? (
  <group position={pos} rotation={[rot, rot * 1.3, 0]}>
    <mesh><sphereGeometry args={[0.32, 24, 16]} /><meshStandardMaterial color="#2b2b30" roughness={0.4} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.5, 0, 0]}><sphereGeometry args={[0.26, 24, 16]} /><meshStandardMaterial color="#d7263d" roughness={0.4} /></mesh>)}
  </group>
) : (
  <group position={pos} rotation={[rot, rot * 0.7, 0]}>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.2, 0, 0]}><sphereGeometry args={[0.27, 24, 16]} /><meshStandardMaterial color="#3d7fd8" roughness={0.4} /></mesh>)}
  </group>
);

// ---------- шлем скафандра ----------
export const Helmet: React.FC<{ pos: THREE.Vector3; rot: number }> = ({ pos, rot }) => (
  <group position={pos} rotation={[0.1, rot, 0]}>
    <mesh><sphereGeometry args={[1, 48, 32]} /><meshStandardMaterial color={SUIT} roughness={0.55} /></mesh>
    <mesh position={[0, 0.05, 0.42]} scale={[0.8, 0.62, 0.62]}><sphereGeometry args={[1, 48, 32]} /><meshStandardMaterial color="#c88a2c" metalness={0.95} roughness={0.08} /></mesh>
    <mesh position={[0, -0.92, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.72, 0.12, 16, 48]} /><meshStandardMaterial color="#9aa2ab" metalness={0.7} roughness={0.3} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.92, 0.15, 0.1]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.1, 24]} /><meshStandardMaterial color="#8a929b" metalness={0.6} roughness={0.3} /></mesh>)}
  </group>
);
