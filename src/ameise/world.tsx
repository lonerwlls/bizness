// 3D-мир «Ameisengröße»: 1 единица = 1 мм. Трава, почва, песчинки, роса, линейка, небо, руки и ноги героя (вид от первого лица).
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Phone3D, V, cl, hash, fbm } from "../venus10/kit3d";
import { interpolate } from "remotion";

export { V, cl, hash };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rnd = (i: number, k: number) => hash(i * 1.37 + 0.11, k * 2.71 + 0.53);

// ---------- нарисованные текстуры (один раз) ----------
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const memo: Record<string, THREE.Texture> = {};
const once = (k: string, make: () => THREE.Texture) => memo[k] || (memo[k] = make());

export const soilTex = () => once("soil", () => canvasTex(1024, 1024, (g) => {
  const img = g.createImageData(1024, 1024);
  for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {
    const n = fbm(x / 90, y / 90), m = fbm(x / 14 + 9, y / 14 + 3);
    const v = 0.55 + n * 0.5 + (m - 0.5) * 0.35;
    const i = (y * 1024 + x) * 4;
    img.data[i] = 92 * v + 10; img.data[i + 1] = 66 * v + 8; img.data[i + 2] = 44 * v + 6; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < 1100; i++) { // камешки и комочки: крупнее и мягче, чтобы земля не «рябила» при движении
    const x = hash(i, 1) * 1024, y = hash(i, 2) * 1024, r = 3 + hash(i, 3) * 9, l = hash(i, 4);
    g.fillStyle = l > 0.6 ? `rgba(160,136,104,${0.22 + l * 0.18})` : `rgba(40,28,18,${0.2 + l * 0.3})`;
    g.beginPath(); g.ellipse(x, y, r, r * (0.6 + hash(i, 5) * 0.4), hash(i, 6) * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 70; i++) { // сухие травинки на земле
    g.strokeStyle = `rgba(${140 + hash(i, 7) * 40},${120 + hash(i, 8) * 40},70,0.35)`; g.lineWidth = 3 + hash(i, 9) * 4;
    const x = hash(i, 10) * 1024, y = hash(i, 11) * 1024, a = hash(i, 12) * 6.28, L = 60 + hash(i, 13) * 160;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + 20, y + Math.sin(a) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
  }
}));
export const lawnTex = () => once("lawn", () => canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#4f7a2a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) {
    const x = hash(i, 1) * 1024, y = hash(i, 2) * 1024, l = hash(i, 3);
    g.strokeStyle = `rgba(${60 + l * 90},${110 + l * 80},${30 + l * 30},0.7)`; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash(i, 4) - 0.5) * 10, y - 8 - l * 14); g.stroke();
  }
}));
export const bladeTex = () => once("blade", () => canvasTex(128, 1024, (g) => {
  const gr = g.createLinearGradient(0, 1024, 0, 0);
  gr.addColorStop(0, "#c9d27a"); gr.addColorStop(0.12, "#7fae3c"); gr.addColorStop(0.6, "#4f8f2a"); gr.addColorStop(1, "#6ea83a");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 1024);
  for (let i = 0; i < 9; i++) { // продольные жилки
    const x = 8 + i * 14 + hash(i, 1) * 4;
    g.strokeStyle = i === 4 ? "rgba(225,240,170,0.55)" : "rgba(40,80,20,0.35)"; g.lineWidth = i === 4 ? 4 : 2;
    g.beginPath(); g.moveTo(x, 1024); g.lineTo(64 + (x - 64) * 0.2, 0); g.stroke();
  }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,220,${hash(i, 3) * 0.12})`; g.fillRect(hash(i, 4) * 128, hash(i, 5) * 1024, 2, 6); }
}, false));
export const leafTex = () => once("leaf", () => canvasTex(1024, 1024, (g) => {
  const gr = g.createRadialGradient(512, 512, 50, 512, 512, 560); gr.addColorStop(0, "#9ccc4a"); gr.addColorStop(1, "#4d8a26");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(225,245,170,0.8)"; g.lineWidth = 14; g.beginPath(); g.moveTo(512, 1024); g.lineTo(512, 0); g.stroke();
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    const y = 960 - i * 110; g.lineWidth = 6; g.strokeStyle = "rgba(210,240,150,0.6)";
    g.beginPath(); g.moveTo(512, y); g.quadraticCurveTo(512 + s * 200, y - 60, 512 + s * 470, y - 170); g.stroke();
  }
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(30,70,10,${hash(i, 1) * 0.15})`; g.fillRect(hash(i, 2) * 1024, hash(i, 3) * 1024, 3, 3); }
}, false));
export const skyTex = (mood: "morning" | "grey" | "storm" | "dusk" = "morning") => once("sky" + mood, () => canvasTex(512, 1024, (g) => {
  const C = { morning: ["#7fb6ea", "#cfe6f5", "#ffe7c2"], grey: ["#8c99a6", "#b9c2c9", "#d9dcd6"], storm: ["#2c333d", "#4f5862", "#7d8478"], dusk: ["#1b2340", "#6a4a6e", "#f0a66a"] }[mood];
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, C[0]); gr.addColorStop(0.42, C[1]); gr.addColorStop(0.5, C[2]); gr.addColorStop(1, C[2]);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 40; i++) { // облака
    const x = hash(i, 1) * 512, y = 120 + hash(i, 2) * 300, r = 30 + hash(i, 3) * 70;
    const cg = g.createRadialGradient(x, y, 0, x, y, r); cg.addColorStop(0, `rgba(255,255,255,${mood === "storm" ? 0.12 : 0.35})`); cg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = cg; g.beginPath(); g.ellipse(x, y, r * 2.2, r * 0.6, 0, 0, Math.PI * 2); g.fill();
  }
}, false));
export const rulerTex = () => once("ruler", () => canvasTex(4096, 1024, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#f2d27a"); gr.addColorStop(1, "#d9b35a"); g.fillStyle = gr; g.fillRect(0, 0, 4096, 1024);
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(150,100,40,${hash(i, 1) * 0.2})`; g.fillRect(hash(i, 2) * 4096, hash(i, 3) * 1024, 40 + hash(i, 4) * 200, 2); }
  g.fillStyle = "#1e1b18";
  const pxmm = 4096 / 100; // 100 мм по длине
  for (let mm = 0; mm <= 100; mm++) {
    const x = 40 + mm * (4096 - 80) / 100, L = mm % 10 === 0 ? 300 : mm % 5 === 0 ? 210 : 140;
    g.fillRect(x - 3, 1024 - L, 6, L);
    if (mm % 10 === 0) { g.font = "900 150px IceMont, sans-serif"; g.textAlign = "center"; g.fillText(String(mm / 10), x, 1024 - 340); }
    if (mm === 5) { g.font = "800 90px IceMont, sans-serif"; g.textAlign = "center"; g.fillText("5 mm", x, 1024 - 250 - 20); }
  }
  void pxmm;
}, false));
let _glow2: THREE.Texture | null = null;
export const glowTex = () => {
  if (_glow2) return _glow2;
  _glow2 = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,250,230,0.5)"); gr.addColorStop(1, "rgba(255,250,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, false);
  return _glow2;
};

// ---------- окружение: отражения (для блеска росы и хитина) ----------
export const useEnv = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    if ((scene as unknown as { _amEnv?: boolean })._amEnv) return;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as unknown as { environmentIntensity: number }).environmentIntensity = 0.45;
    (scene as unknown as { _amEnv?: boolean })._amEnv = true;
  }, [gl, scene]);
};

// ---------- камера с подстройкой near/far под масштаб ----------
export const Eye: React.FC<{ pos: THREE.Vector3; look: THREE.Vector3; fov?: number; roll?: number }> = ({ pos, look, fov = 62, roll = 0 }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  const h = Math.max(1, pos.y);
  c.position.copy(pos);
  const fwd = look.clone().sub(pos).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  c.up.set(0, 1, 0).applyAxisAngle(fwd, roll); void right;
  c.lookAt(look);
  const near = Math.min(0.08, h * 0.01), far = Math.max(4000, h * 400);
  if (c.fov !== fov || c.near !== near || c.far !== far) { c.fov = fov; c.near = near; c.far = far; c.updateProjectionMatrix(); }
  c.updateMatrixWorld(true);
  return null;
};

// Камера «от первого лица»: ходьба с покачиванием шага. Возвращает позицию, направление взгляда и фазу шага.
export type Walk = { pos: THREE.Vector3; look: THREE.Vector3; phase: number; dir: THREE.Vector3 };
export const walkCam = (f: number, o: { from: THREE.Vector3; yaw: number; speed: number; eye?: number; pitch?: number; t0?: number; yawSway?: number; run?: number; lookYaw?: number }): Walk => {
  const eye = o.eye ?? 4.5, t = f - (o.t0 ?? 0), run = o.run ?? 0;
  const dir = V(Math.sin(o.yaw), 0, -Math.cos(o.yaw));
  const phase = t * (0.2 + run * 0.12); // ≈ 1 шаг в ~0.5 с
  const bob = Math.abs(Math.sin(phase)) * eye * (0.018 + run * 0.018);
  const side = Math.sin(phase) * eye * (0.012 + run * 0.01);
  const right = V(-dir.z, 0, dir.x);
  const pos = o.from.clone().add(dir.clone().multiplyScalar(t * o.speed)).add(right.clone().multiplyScalar(side));
  pos.y = eye - eye * 0.03 + bob;
  const ly = (o.lookYaw ?? 0) + Math.sin(t / 37) * (o.yawSway ?? 0.05);
  const ldir = V(Math.sin(o.yaw + ly), 0, -Math.cos(o.yaw + ly));
  const look = pos.clone().add(ldir.multiplyScalar(10)).add(V(0, (o.pitch ?? -0.08) * 10 + Math.sin(phase * 2) * 0.05 * (1 + run), 0));
  return { pos, look, phase, dir };
};

// ---------- небо, свет, туман ----------
export const SkyDome: React.FC<{ mood?: "morning" | "grey" | "storm" | "dusk"; r?: number; center?: THREE.Vector3 }> = ({ mood = "morning", r = 60000, center = V(0, 0, 0) }) => (
  <mesh position={center} rotation={[0, 0.6, 0]}>
    <sphereGeometry args={[r, 48, 24]} />
    <meshBasicMaterial map={skyTex(mood)} side={THREE.BackSide} fog={false} depthWrite={false} />
  </mesh>
);
export const Light: React.FC<{ eye: number; mood?: "morning" | "grey" | "storm" | "dusk"; dim?: number; fogNear?: number; fogFar?: number }> = ({ eye, mood = "morning", dim = 1, fogNear, fogFar }) => {
  const fogC = { morning: "#cfe3d2", grey: "#a9b3b4", storm: "#5d666a", dusk: "#3a3346" }[mood];
  const sunC = { morning: "#fff0d2", grey: "#e8eef2", storm: "#c6d0d8", dusk: "#ffb27a" }[mood];
  const k = { morning: 1, grey: 0.6, storm: 0.35, dusk: 0.4 }[mood] * dim;
  const fn = fogNear ?? Math.max(30, eye * 10), ff = fogFar ?? Math.max(420, eye * 80);
  return (
    <>
      <fog attach="fog" args={[fogC, fn, ff]} />
      <hemisphereLight args={["#cfe6ff", "#4a3a28", 0.75 * k]} />
      <directionalLight position={[300, 420, 260]} intensity={2.1 * k} color={sunC} />
      <ambientLight intensity={0.12 * k} />
    </>
  );
};

// ---------- земля ----------
export const Ground: React.FC<{ size?: number; wet?: number }> = ({ size = 30000, wet = 0 }) => {
  const t = soilTex(); t.repeat.set(size / 22, size / 22);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial map={t} roughness={1 - wet * 0.75} metalness={wet * 0.1} color={new THREE.Color().lerpColors(new THREE.Color("#ffffff"), new THREE.Color("#6e6a66"), wet)} />
      </mesh>
      {/* дальний «газон» на уровне верхушек травы — виден, когда мы большие */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 36, 0]}>
        <ringGeometry args={[1450, 60000, 64]} />
        <meshStandardMaterial map={((): THREE.Texture => { const l = lawnTex(); l.repeat.set(400, 400); return l; })()} color="#6f8f4c" roughness={1} />
      </mesh>
    </>
  );
};

// ---------- трава (инстансы) ----------
const bladeGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const seg = 6, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, w = (1 - Math.pow(t, 1.6)) * 0.5 + 0.02, z = 0.35 * t * t, y = t;
      pos.push(-w, y, z, w, y, z); uv.push(0, t, 1, t);
      // небольшой «желобок» по центру
      if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  };
})();
// Одна крупная травинка (для крупных планов) и точка на ней: t от 0 (корень) до 1 (кончик)
export const Blade: React.FC<{ pos: THREE.Vector3; h: number; w: number; rot?: number; color?: string; sway?: number }> = ({ pos, h, w, rot = 0, color = "#6c9a3a", sway = 0 }) => (
  <mesh geometry={bladeGeo()} position={pos} rotation={[sway, rot, 0]} scale={[w, h, h]}>
    <meshStandardMaterial map={bladeTex()} color={color} side={THREE.DoubleSide} roughness={0.5} emissive="#2f5a12" emissiveIntensity={0.12} />
  </mesh>
);
export const bladePoint = (pos: THREE.Vector3, h: number, rot: number, t: number, off = 0) => {
  const p = V(0, t * h, 0.35 * t * t * h).add(V(0, 0.7 * t, -1).normalize().multiplyScalar(off));
  return p.applyAxisAngle(V(0, 1, 0), rot).add(pos);
};
// Небо вокруг камеры (чтобы не обрезалось дальней плоскостью на любом масштабе)
export const Sky: React.FC<{ eye: THREE.Vector3; mood?: "morning" | "grey" | "storm" | "dusk" }> = ({ eye, mood = "morning" }) => {
  const fogC = { morning: "#cfe3d2", grey: "#a9b3b4", storm: "#5d666a", dusk: "#3a3346" }[mood];
  return (
    <>
      <color attach="background" args={[fogC]} />
      <SkyDome mood={mood} center={V(eye.x, 0, eye.z)} r={Math.max(1500, eye.y * 300)} />
    </>
  );
};
type BladeInfo = { x: number; z: number; h: number; w: number; rot: number; lean: number; ph: number; c: THREE.Color };
const grassCache: Record<string, BladeInfo[]> = {};
export const grassField = (seed: number, R: number, n: number, clear: (x: number, z: number) => boolean, ck = "c") => {
  const key = `${seed}_${R}_${n}_${ck}`;
  if (grassCache[key]) return grassCache[key];
  const out: BladeInfo[] = [];
  for (let i = 0; out.length < n && i < n * 3; i++) {
    // пучки: несколько травинок из одной точки
    const a = rnd(i, seed + 1) * Math.PI * 2, r = Math.sqrt(rnd(i, seed + 2)) * R;
    const cx = Math.cos(a) * r, cz = Math.sin(a) * r;
    const tuft = 1 + Math.floor(rnd(i, seed + 3) * 3);
    for (let k = 0; k < tuft; k++) {
      const x = cx + (rnd(i * 7 + k, seed + 4) - 0.5) * 2.2, z = cz + (rnd(i * 7 + k, seed + 5) - 0.5) * 2.2;
      if (clear(x, z)) continue;
      const l = rnd(i * 7 + k, seed + 6);
      out.push({ x, z, h: 45 + l * 80, w: 2.6 + rnd(i * 7 + k, seed + 7) * 2.2, rot: rnd(i * 7 + k, seed + 8) * Math.PI * 2, lean: (rnd(i * 7 + k, seed + 9) - 0.5) * 0.35, ph: rnd(i, seed + 10) * 6.28, c: new THREE.Color().setHSL(0.21 + l * 0.08, 0.4 + l * 0.25, 0.26 + rnd(i, seed + 11) * 0.2) });
    }
  }
  return (grassCache[key] = out);
};
export const Grass: React.FC<{ f: number; seed?: number; R?: number; n?: number; clear?: (x: number, z: number) => boolean; wind?: number; offset?: THREE.Vector3; hit?: (b: BladeInfo, f: number) => number; ck?: string; eye?: THREE.Vector3 }> = ({ f, seed = 1, R = 420, n = 9000, clear = () => false, wind = 1, offset = V(0, 0, 0), hit, ck, eye }) => {
  const blades = grassField(seed, R, n, clear, ck);
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(bladeGeo(), new THREE.MeshLambertMaterial({ map: bladeTex(), side: THREE.DoubleSide, emissive: new THREE.Color("#2f5a12"), emissiveIntensity: 0.14 }), blades.length);
    m.frustumCulled = false;
    return m;
  }, [blades]);
  // ближние травинки рисуем первыми: дальние за ними отбрасываются тестом глубины (в разы быстрее программного рендера)
  const order = blades.map((_, i) => i);
  if (eye) { const d = blades.map((b) => (b.x - eye.x) ** 2 + (b.z - eye.z) ** 2); order.sort((p, q) => d[p] - d[q]); }
  const o = new THREE.Object3D();
  order.forEach((bi, i) => {
    const b = blades[bi];
    mesh.setColorAt(i, b.c);
    const sway = Math.sin(f * 0.045 + b.ph + b.x * 0.01) * 0.05 * wind + (hit ? hit(b, f) : 0);
    o.position.set(b.x + offset.x, offset.y, b.z + offset.z);
    o.rotation.set(b.lean + sway, b.rot, sway * 0.4);
    o.scale.set(b.w, b.h, b.h);
    o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return <primitive object={mesh} />;
};

// ---------- песчинки, камешки, крошки ----------
const grainCache: Record<string, { p: THREE.Vector3; s: THREE.Vector3; r: THREE.Euler; c: THREE.Color }[]> = {};
export const Grains: React.FC<{ seed?: number; R?: number; n?: number; center?: THREE.Vector3; clear?: (x: number, z: number) => boolean; big?: number; ck?: string }> = ({ seed = 3, R = 160, n = 1400, center = V(0, 0, 0), clear = () => false, big = 1, ck = "c" }) => {
  const key = `${seed}_${R}_${n}_${center.x}_${center.z}_${big}_${ck}`;
  const list = grainCache[key] || (grainCache[key] = Array.from({ length: n }, (_, i) => {
    const a = rnd(i, seed) * 6.28, r = Math.sqrt(rnd(i, seed + 1)) * R, x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r;
    const s = (0.25 + Math.pow(rnd(i, seed + 2), 3) * 2.4) * big;
    const l = rnd(i, seed + 3);
    return { p: V(x, s * 0.35, z), s: V(s * (0.8 + rnd(i, 7) * 0.5), s * (0.55 + rnd(i, 8) * 0.4), s * (0.8 + rnd(i, 9) * 0.5)), r: new THREE.Euler(rnd(i, 10) * 3, rnd(i, 11) * 3, rnd(i, 12) * 3), c: new THREE.Color().setHSL(0.07 + l * 0.05, 0.18 + l * 0.2, 0.2 + rnd(i, 13) * 0.24) };
  }).filter((g) => !clear(g.p.x, g.p.z)));
  const mesh = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const k = 0.85 + hash(Math.round(p.getX(i) * 50) + Math.round(p.getZ(i) * 31) * 0.37, Math.round(p.getY(i) * 43)) * 0.3; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
    geo.computeVertexNormals();
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#8a7560", roughness: 0.92, metalness: 0, flatShading: true, envMapIntensity: 0.25 }), list.length);
    const o = new THREE.Object3D();
    list.forEach((g, i) => { o.position.copy(g.p); o.scale.copy(g.s); o.rotation.copy(g.r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, g.c); });
    m.frustumCulled = false;
    return m;
  }, [list]);
  return <primitive object={mesh} />;
};
export const Crumb: React.FC<{ pos: THREE.Vector3; s?: number; bite?: number }> = ({ pos, s = 3, bite = 0 }) => {
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 3); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const k = 0.75 + fbm(v.x * 2 + 5, v.y * 2 + v.z) * 0.5; p.setXYZ(i, v.x * k, v.y * k * 0.7, v.z * k); }
    g.computeVertexNormals(); return g;
  }, []);
  return (
    <group position={pos} scale={s}>
      <mesh geometry={geo}><meshStandardMaterial color="#e8c98a" roughness={0.9} /></mesh>
      <mesh geometry={geo} scale={[0.99, 0.99, 0.99]} position={[0.04, 0.05, 0]}><meshStandardMaterial color="#b0742e" roughness={0.85} transparent opacity={0.55} /></mesh>
      {bite > 0 && <mesh position={[0, 0.1, 0.8]} scale={0.4 * bite}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#f3dfb0" roughness={1} /></mesh>}
    </group>
  );
};
export const Twig: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r?: number }> = ({ a, b, r = 1.6 }) => <Bone a={a} b={b} r={r} color="#7a5a3a" rough={0.95} />;

// Палочка между двумя точками (для лап, веток)
export const Bone: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; r2?: number; color: string; rough?: number; metal?: number }> = ({ a, b, r, r2, color, rough = 0.4, metal = 0.1 }) => {
  const d = b.clone().sub(a); const L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q}>
      <cylinderGeometry args={[r2 ?? r, r, L, 10]} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
    </mesh>
  );
};

// ---------- роса ----------
export const Dew: React.FC<{ pos: THREE.Vector3; r: number; wob?: number; f?: number; squash?: number }> = ({ pos, r, wob = 0, f = 0, squash = 0.12 }) => {
  const w = Math.sin(f * 0.6) * wob;
  return (
    <group position={pos}>
      <mesh scale={[r * (1 + squash * 0.5 + w), r * (1 - squash - w), r * (1 + squash * 0.5 + w)]}>
        <sphereGeometry args={[1, 48, 32]} />
        <meshPhysicalMaterial color="#d8f0ff" transparent opacity={0.6} roughness={0.02} metalness={0.05} clearcoat={1} clearcoatRoughness={0} envMapIntensity={2.2} depthWrite={false} />
      </mesh>
      {/* преломлённое «перевёрнутое» небо и блик */}
      <mesh position={[0, -r * 0.35, 0]} scale={[r * 0.75, r * 0.4, r * 0.75]}><sphereGeometry args={[1, 24, 16]} /><meshBasicMaterial color="#6f9a3a" transparent opacity={0.45} depthWrite={false} /></mesh>
      <sprite position={[r * 0.35, r * 0.45, r * 0.6]} scale={[r * 0.5, r * 0.5, 1]}><spriteMaterial map={glowTex()} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    </group>
  );
};
// Пылинки в солнечном луче
export const Motes: React.FC<{ f: number; center: THREE.Vector3; n?: number; R?: number; size?: number }> = ({ f, center, n = 60, R = 30, size = 0.5 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const p = V(center.x + (hash(i, 1) - 0.5) * R + Math.sin(f / 50 + i) * 1.5, center.y + (hash(i, 2) - 0.2) * R * 0.6 + Math.sin(f / 70 + i * 2) * 1.2, center.z + (hash(i, 3) - 0.5) * R);
      const tw = 0.5 + 0.5 * Math.sin(f / 9 + i * 3);
      return <sprite key={i} position={p} scale={[size * (0.6 + hash(i, 4)), size * (0.6 + hash(i, 4)), 1]}><spriteMaterial map={glowTex()} transparent opacity={0.35 + tw * 0.5} depthWrite={false} blending={THREE.AdditiveBlending} color="#fff4d0" /></sprite>;
    })}
  </>
);
export const SunBeam: React.FC<{ from: THREE.Vector3; to: THREE.Vector3; w: number; o?: number }> = ({ from, to, w, o = 0.18 }) => {
  const tex = useMemo(() => canvasTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, "rgba(255,240,200,0)"); gr.addColorStop(0.5, "rgba(255,240,200,1)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); }, false), []);
  const d = to.clone().sub(from); const L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  return (
    <group position={from.clone().add(to).multiplyScalar(0.5)} quaternion={q}>
      {[0, 1, 2].map((k) => <mesh key={k} rotation={[0, (k * Math.PI) / 3, 0]}><planeGeometry args={[w, L]} /><meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} /></mesh>)}
    </group>
  );
};

// ---------- линейка (масштаб) ----------
export const Ruler: React.FC<{ pos: THREE.Vector3; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 12.5, 0]}><boxGeometry args={[102, 25, 1.6]} /><meshStandardMaterial color="#d9b35a" roughness={0.7} /></mesh>
    <mesh position={[0, 12.5, 0.81]}><planeGeometry args={[102, 25]} /><meshStandardMaterial map={rulerTex()} roughness={0.6} /></mesh>
  </group>
);

// ---------- руки героя (кожа, рукава худи) и телефон ----------
const SKIN = "#e7b896", SLEEVE = "#3c5a4a";
export const Hand: React.FC<{ side: 1 | -1; grip?: number; shiver?: number; f?: number }> = ({ side, grip = 0, shiver = 0, f = 0 }) => (
  <group scale={[side, 1, 1]} rotation={[Math.sin(f * 1.7) * 0.02 * shiver, 0, Math.sin(f * 2.3) * 0.03 * shiver]}>
    <mesh position={[0, -0.62, 0.05]} rotation={[0.25, 0, 0]}><cylinderGeometry args={[0.16, 0.19, 0.95, 24]} /><meshStandardMaterial color={SLEEVE} roughness={0.95} /></mesh>
    <mesh position={[0, -0.16, 0.02]} rotation={[0.25, 0, 0]}><torusGeometry args={[0.15, 0.04, 12, 32]} /><meshStandardMaterial color="#2f4a3c" roughness={1} /></mesh>
    <mesh position={[0, -0.1, 0.01]} rotation={[0.25, 0, 0]}><cylinderGeometry args={[0.085, 0.1, 0.2, 18]} /><meshStandardMaterial color={SKIN} roughness={0.6} /></mesh>
    <mesh position={[0, 0.05, 0]} scale={[1, 1.12, 0.48]}><sphereGeometry args={[0.13, 24, 18]} /><meshStandardMaterial color={SKIN} roughness={0.6} /></mesh>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} position={[-0.075 + i * 0.05, 0.17, 0]} rotation={[-0.4 - grip * 1.1, 0, (i - 1.5) * 0.07]}>
        <mesh position={[0, 0.06 + (i === 1 || i === 2 ? 0.01 : 0), 0]}><capsuleGeometry args={[0.022, 0.1 + (i === 1 || i === 2 ? 0.02 : 0), 6, 10]} /><meshStandardMaterial color={SKIN} roughness={0.6} /></mesh>
      </group>
    ))}
    <group position={[0.11, 0.03, 0.03]} rotation={[0, 0, -0.9 + grip * 0.5]}>
      <mesh position={[0, 0.055, 0]}><capsuleGeometry args={[0.026, 0.08, 6, 10]} /><meshStandardMaterial color={SKIN} roughness={0.6} /></mesh>
    </group>
  </group>
);
// Руки «приклеены» к камере; k — масштаб героя (1 = рост ~1.75 м в мм → 1000)
export const FPHands: React.FC<{ f: number; k: number; up?: number; phone?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; left?: number; reach?: number; shiver?: number; leftReach?: THREE.Vector3 }> = ({ f, k, up = 1, phone, left = 1, reach = 0, shiver = 0, leftReach }) => {
  const { camera } = useThree();
  const bob = Math.sin(f / 18) * 0.012 + Math.sin(f * 1.9) * 0.006 * shiver;
  const y = interpolate(up, [0, 1], [-1.5, -0.32]);
  const place = (off: THREE.Vector3, rot: [number, number, number]) => {
    const p = camera.localToWorld(off.clone().multiplyScalar(k));
    const q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    return { p, q };
  };
  const L = place(leftReach ?? V(-0.5 + reach * 0.15, interpolate(left, [0, 1], [-1.6, y - 0.12]) + bob, -1.05 - reach * 0.5), [0.5 + reach * 0.5, 0.3, 0.35]);
  const R = place(V(0.27, y - 0.08 + bob * 1.3, -1.12), [0.25, -0.2, -0.12]);
  return (
    <>
      {left > 0.01 && <group position={L.p} quaternion={L.q} scale={k}><Hand side={1} grip={0.1} shiver={shiver} f={f} /></group>}
      {phone && <group position={R.p} quaternion={R.q} scale={k}><Hand side={-1} grip={0.75} shiver={shiver} f={f} /><group position={[-0.03, 0.26, 0.07]} rotation={[-0.1, 0.1, 0.06]} scale={0.6}><Phone3D draw={phone} f={f} /></group></group>}
    </>
  );
};
// Кроссовки героя на земле под камерой (видны, когда смотришь вниз)
const Shoe: React.FC<{ pos: THREE.Vector3; yaw: number; lift: number; k: number }> = ({ pos, yaw, lift, k }) => (
  <group position={pos.clone().add(V(0, lift, 0))} rotation={[-lift / k * 0.6, yaw, 0]} scale={k}>
    <mesh position={[0, 0.02, 0]} scale={[0.055, 0.025, 0.14]}><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#f2f2ee" roughness={0.7} /></mesh>
    <mesh position={[0, 0.055, 0.01]} scale={[0.05, 0.045, 0.12]}><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#e8692a" roughness={0.65} /></mesh>
    <mesh position={[0, 0.09, 0.07]} rotation={[0.3, 0, 0]}><cylinderGeometry args={[0.035, 0.04, 0.12, 16]} /><meshStandardMaterial color="#2b2b2e" roughness={0.9} /></mesh>
  </group>
);
export const Feet: React.FC<{ w: Walk; k: number; stand?: boolean }> = ({ w, k, stand }) => {
  const right = V(-w.dir.z, 0, w.dir.x);
  const yaw = Math.atan2(-w.dir.x, -w.dir.z) + Math.PI;
  const base = V(w.pos.x, 0, w.pos.z);
  const s = stand ? 0 : Math.sin(w.phase);
  const off = (side: number) => base.clone().add(right.clone().multiplyScalar(side * 0.11 * k)).add(w.dir.clone().multiplyScalar((stand ? 0.12 : 0.1 + side * s * 0.22) * k));
  const lift = (side: number) => (stand ? 0 : Math.max(0, side * Math.cos(w.phase)) * 0.06 * k);
  return (
    <>
      <Shoe pos={off(1)} yaw={yaw} lift={lift(1)} k={k} />
      <Shoe pos={off(-1)} yaw={yaw} lift={lift(-1)} k={k} />
    </>
  );
};

// ---------- лист-укрытие ----------
export const Leaf: React.FC<{ pos: THREE.Vector3; s: number; rot?: [number, number, number]; curl?: number }> = ({ pos, s, rot = [0, 0, 0], curl = 0.25 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1.6, 24, 32); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i); const w = Math.sin(((y + 0.8) / 1.6) * Math.PI) * 0.5;
      const nx = x * 2 * w; p.setXYZ(i, nx, y, -curl * nx * nx * 2 + Math.sin(y * 3) * 0.03);
    }
    g.computeVertexNormals(); return g;
  }, [curl]);
  return <mesh geometry={geo} position={pos} rotation={rot} scale={s}><meshStandardMaterial map={leafTex()} side={THREE.DoubleSide} roughness={0.55} emissive="#3f7a1c" emissiveIntensity={0.25} /></mesh>;
};

// ---------- садовый мир в «большом» масштабе (забор, дом, кусты) ----------
export const GardenBig: React.FC = () => (
  <group>
    {Array.from({ length: 30 }, (_, i) => (
      <mesh key={i} position={[-3600 + i * 260, 700, -3800]}><boxGeometry args={[200, 1400, 40]} /><meshStandardMaterial color={i % 2 ? "#b98b5a" : "#c59a68"} roughness={0.9} /></mesh>
    ))}
    <mesh position={[2200, 2500, -7000]}><boxGeometry args={[6000, 5000, 3000]} /><meshStandardMaterial color="#e9e2d6" roughness={0.9} /></mesh>
    <mesh position={[2200, 5600, -7000]} rotation={[0, 0, 0]}><coneGeometry args={[4400, 2200, 4]} /><meshStandardMaterial color="#9b4a32" roughness={0.9} /></mesh>
    {[[-1800, -2600, 900], [2600, -2400, 1100], [-3000, -900, 700]].map(([x, z, r], i) => (
      <mesh key={i} position={[x, r * 0.7, z]}><sphereGeometry args={[r, 20, 14]} /><meshStandardMaterial color={i % 2 ? "#3f6e2a" : "#4b7d30"} roughness={1} /></mesh>
    ))}
    {[[-2300, -3200], [3000, -3300]].map(([x, z], i) => (
      <group key={"t" + i}>
        <mesh position={[x, 1500, z]}><cylinderGeometry args={[110, 160, 3000, 12]} /><meshStandardMaterial color="#6b4b32" roughness={1} /></mesh>
        <mesh position={[x, 3600, z]}><sphereGeometry args={[1500, 20, 14]} /><meshStandardMaterial color="#3d6b28" roughness={1} /></mesh>
      </group>
    ))}
  </group>
);
