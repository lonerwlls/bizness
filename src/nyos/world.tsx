// 3D-мир «Nyos-See» (1 единица = 1 м): рельеф с кратером и долиной, озеро, небо, хижины, люди, козы, коровы, трава, дым, дождь, газ.
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { V, fbm, hash } from "../venus10/kit3d";

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rnd = (i: number, k: number) => hash(i * 1.37 + 0.11, k * 2.71 + 0.53);

// ---------- рельеф ----------
export const LAKE_R = 430, RIM_R = 500;
export const valleyCx = (z: number) => 90 * Math.sin((z + 480) / 650);
const valleyFloor = (z: number) => lerp(14, -115, smooth(0, 1, (-z - 480) / 1300));
const smin = (a: number, b: number, k: number) => { const h = clamp01(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
const hRaw = (x: number, z: number) => {
  const r = Math.hypot(x, z);
  let rimH = 72 + (fbm(x / 300 + 11, z / 300 + 5) - 0.5) * 34;
  if (z < 0) rimH = lerp(13, rimH, smooth(40, 170, Math.abs(x)));
  if (r < LAKE_R) return -208 * (1 - (r / LAKE_R) ** 2) - 1.5;
  if (r < RIM_R) { const t = (r - LAKE_R) / (RIM_R - LAKE_R); return lerp(-1.5, rimH, 1 - (1 - t) ** 2.4); }
  const hills = (fbm(x / 700 + 3, z / 700 + 7) - 0.5) * 130 + (fbm(x / 160, z / 160) - 0.5) * 12;
  const base = rimH - (r - RIM_R) * 0.03 + hills * smooth(0, 450, r - RIM_R);
  if (z > -430) return base;
  const t = clamp01((-z - 480) / 1300);
  const w = lerp(80, 250, t);
  const cx = valleyCx(z);
  const dx = (x - cx) / w;
  const hv = valleyFloor(z) + dx * dx * 60 + (fbm(x / 90, z / 90) - 0.5) * 3;
  return lerp(base, smin(base, hv, 25), smooth(-430, -520, z));
};
export const GRID = { x0: -2000, z0: -2700, n: 340, size: 4000 };
const CELL = GRID.size / GRID.n;
let HG: Float32Array | null = null;
const grid = () => {
  if (HG) return HG;
  const n = GRID.n + 1; HG = new Float32Array(n * n);
  for (let iz = 0; iz < n; iz++) for (let ix = 0; ix < n; ix++) HG[iz * n + ix] = hRaw(GRID.x0 + ix * CELL, GRID.z0 + iz * CELL);
  return HG;
};
// высота ровно такая, как у нарисованной сетки (те же треугольники)
export const heightAt = (x: number, z: number) => {
  const g = grid(), n = GRID.n + 1;
  const gx = (x - GRID.x0) / CELL, gz = (z - GRID.z0) / CELL;
  const ix = Math.max(0, Math.min(GRID.n - 1, Math.floor(gx))), iz = Math.max(0, Math.min(GRID.n - 1, Math.floor(gz)));
  const fx = gx - ix, fz = gz - iz;
  const a = g[iz * n + ix], b = g[(iz + 1) * n + ix], c = g[(iz + 1) * n + ix + 1], d = g[iz * n + ix + 1];
  return fx + fz <= 1 ? a + (d - a) * fx + (b - a) * fz : c + (b - c) * (1 - fx) + (d - c) * (1 - fz);
};
export const G = (x: number, z: number, up = 0) => V(x, heightAt(x, z) + up, z);
// деревня
export const VZ = -1650, VX = valleyCx(VZ);
export const ROAD = (z: number) => valleyCx(z) + 6 * Math.sin(z / 60);

const terrainGeo = (() => {
  let geo: THREE.BufferGeometry | null = null;
  return () => {
    if (geo) return geo;
    const g = grid(), n = GRID.n + 1;
    const pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2);
    for (let iz = 0; iz < n; iz++) for (let ix = 0; ix < n; ix++) {
      const i = iz * n + ix; pos[i * 3] = GRID.x0 + ix * CELL; pos[i * 3 + 1] = g[i]; pos[i * 3 + 2] = GRID.z0 + iz * CELL;
      uv[i * 2] = ix / 6; uv[i * 2 + 1] = iz / 6;
    }
    const idx: number[] = [];
    for (let iz = 0; iz < GRID.n; iz++) for (let ix = 0; ix < GRID.n; ix++) {
      const a = iz * n + ix, b = (iz + 1) * n + ix, c = (iz + 1) * n + ix + 1, d = iz * n + ix + 1;
      idx.push(a, b, d, b, c, d);
    }
    geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const nrm = geo.getAttribute("normal") as THREE.BufferAttribute;
    const cG = new THREE.Color(), tmp = new THREE.Color();
    for (let i = 0; i < n * n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ny = nrm.getY(i);
      const v = fbm(x / 70, z / 70);
      cG.set("#4f7f2c").lerp(tmp.set("#86a843"), v); // трава
      if (y < 2 && Math.hypot(x, z) < RIM_R + 5) cG.lerp(tmp.set("#5d5546"), 0.7); // берег
      const steep = smooth(0.86, 0.6, ny);
      cG.lerp(tmp.set(v > 0.5 ? "#6b6355" : "#58524a"), steep); // скалы
      if (z < -1200 && Math.abs(x - ROAD(z)) < 7) cG.lerp(tmp.set("#8a5c3a"), smooth(7, 3, Math.abs(x - ROAD(z)))); // дорога
      if (Math.abs(z - VZ) < 260 && Math.abs(x - VX) < 230) cG.lerp(tmp.set("#7d6a42"), 0.25 * fbm(x / 20, z / 20)); // вытоптано
      col[i * 3] = cG.r; col[i * 3 + 1] = cG.g; col[i * 3 + 2] = cG.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return geo;
  };
})();

// ---------- нарисованные текстуры ----------
const memo: Record<string, THREE.Texture> = {};
export const canvasTex = (k: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = true, srgb = true) => {
  if (memo[k]) return memo[k];
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return (memo[k] = t);
};
const detailTex = () => canvasTex("detail", 512, 512, (g) => {
  g.fillStyle = "#c8c8c8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) { const l = 150 + hash(i, 1) * 105; g.fillStyle = `rgb(${l},${l},${l})`; g.fillRect(hash(i, 2) * 512, hash(i, 3) * 512, 2, 2 + hash(i, 4) * 5); }
});
export const mudTex = () => canvasTex("mud", 512, 512, (g) => {
  g.fillStyle = "#9a6a45"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 7000; i++) { const l = hash(i, 1); g.fillStyle = `rgba(${90 + l * 90},${55 + l * 55},${30 + l * 30},0.5)`; g.fillRect(hash(i, 2) * 512, hash(i, 3) * 512, 3 + l * 6, 2 + l * 3); }
  g.strokeStyle = "rgba(60,35,20,0.35)"; g.lineWidth = 3;
  for (let y = 0; y < 512; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + 3); g.stroke(); for (let x = (y / 42) % 2 ? 40 : 0; x < 512; x += 84) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 42); g.stroke(); } }
  const gr = g.createLinearGradient(0, 420, 0, 512); gr.addColorStop(0, "rgba(60,40,25,0)"); gr.addColorStop(1, "rgba(60,40,25,0.55)"); g.fillStyle = gr; g.fillRect(0, 420, 512, 92);
});
export const tinTex = () => canvasTex("tin", 512, 512, (g) => {
  for (let x = 0; x < 512; x++) { const s = 0.5 + 0.5 * Math.sin(x / 512 * Math.PI * 2 * 18); const l = 120 + s * 90; g.fillStyle = `rgb(${l},${l + 4},${l + 8})`; g.fillRect(x, 0, 1, 512); }
  for (let i = 0; i < 60; i++) { const x = hash(i, 1) * 512, y = hash(i, 2) * 512, r = 20 + hash(i, 3) * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(140,70,30,0.75)"); gr.addColorStop(1, "rgba(140,70,30,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.fillStyle = "rgba(40,30,20,0.5)"; for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 3);
});
const tuftTex = () => canvasTex("tuft", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 22; i++) {
    const x = 40 + hash(i, 1) * 176, top = 10 + hash(i, 2) * 90, bend = (hash(i, 3) - 0.5) * 70, l = hash(i, 4);
    const gr = g.createLinearGradient(0, 256, 0, top); gr.addColorStop(0, "#35521c"); gr.addColorStop(1, `rgb(${110 + l * 60},${150 + l * 50},${60 + l * 20})`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - 5, 256); g.quadraticCurveTo(x + bend * 0.3, (256 + top) / 2, x + bend, top); g.quadraticCurveTo(x + bend * 0.3 + 3, (256 + top) / 2, x + 5, 256); g.fill();
  }
}, false);
export const printTex = (seed: number) => canvasTex("print" + seed, 256, 256, (g) => {
  const pal = [["#e0412a", "#f2c418", "#1d3f8f"], ["#1f7a4d", "#f28c18", "#2b1a4f"], ["#7a1f6e", "#f2d84a", "#0f8fa8"], ["#d9322c", "#1d1d1d", "#f0e6d0"], ["#2950a8", "#f6f0e0", "#e86f1a"]][seed % 5];
  g.fillStyle = pal[0]; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) {
    g.fillStyle = pal[1]; g.beginPath(); g.arc(x + 32, y + 32, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = pal[2]; g.beginPath(); g.arc(x + 32, y + 32, 11, 0, Math.PI * 2); g.fill();
    g.fillRect(x, y + 60, 64, 4);
  }
});
const waterNormal = () => canvasTex("wn", 256, 256, (g) => {
  const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const h = (X: number, Y: number) => Math.sin(X / 256 * Math.PI * 2 * 3 + Math.sin(Y / 256 * Math.PI * 2 * 2) * 1.5) * 0.5 + Math.sin(Y / 256 * Math.PI * 2 * 5 + X / 40) * 0.3;
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1);
    const i = (y * 256 + x) * 4; img.data[i] = 128 + dx * 60; img.data[i + 1] = 128 + dy * 60; img.data[i + 2] = 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}, true, false);
export const glowTex = () => canvasTex("glow", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
const smokeTex = () => canvasTex("smoke", 128, 128, (g) => {
  for (let i = 0; i < 26; i++) { const x = 30 + hash(i, 1) * 68, y = 30 + hash(i, 2) * 68, r = 14 + hash(i, 3) * 26; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
}, false);

// ---------- время суток ----------
export type Mood = { top: string; hor: string; sun: THREE.Vector3; sunCol: string; sunK: number; hemiS: string; hemiG: string; hemi: number; dirCol: string; dir: number; fog: string; near: number; far: number; stars: number };
export const MOODS: Record<string, Mood> = {
  night: { top: "#060c1c", hor: "#1d2a44", sun: V(-0.4, 0.45, -0.5).normalize(), sunCol: "#c8d4ff", sunK: 0.5, hemiS: "#5c74a8", hemiG: "#141820", hemi: 0.55, dirCol: "#a9bcff", dir: 0.75, fog: "#18233a", near: 120, far: 2600, stars: 1 },
  dawn: { top: "#3e5f96", hor: "#f0b98c", sun: V(0.9, 0.06, 0.25).normalize(), sunCol: "#ffcf8a", sunK: 1, hemiS: "#a8bde0", hemiG: "#3a3a28", hemi: 0.7, dirCol: "#ffc98f", dir: 1.6, fog: "#d8c3b0", near: 150, far: 2600, stars: 0.2 },
  morning: { top: "#5d93d6", hor: "#dde7e4", sun: V(0.8, 0.28, 0.35).normalize(), sunCol: "#fff1d0", sunK: 1, hemiS: "#cfe3ff", hemiG: "#4a5a30", hemi: 0.85, dirCol: "#ffeccc", dir: 2.3, fog: "#d3ddd8", near: 220, far: 3300, stars: 0 },
  day: { top: "#4a88d4", hor: "#cfe0ea", sun: V(0.35, 0.8, 0.3).normalize(), sunCol: "#fff8ea", sunK: 1, hemiS: "#d6e8ff", hemiG: "#4a5a30", hemi: 0.95, dirCol: "#fff6e6", dir: 2.5, fog: "#c9d8e0", near: 400, far: 3800, stars: 0 },
  rain: { top: "#5c666f", hor: "#9aa3a6", sun: V(0.3, 0.7, 0.2).normalize(), sunCol: "#d0d6da", sunK: 0, hemiS: "#b8c4cc", hemiG: "#3c4436", hemi: 0.9, dirCol: "#dfe6ea", dir: 0.7, fog: "#8f999c", near: 60, far: 1300, stars: 0 },
};
export const mix = (a: Mood, b: Mood, t: number): Mood => {
  const c = (x: string, y: string) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), t).getHexString();
  return { top: c(a.top, b.top), hor: c(a.hor, b.hor), sun: a.sun.clone().lerp(b.sun, t).normalize(), sunCol: c(a.sunCol, b.sunCol), sunK: lerp(a.sunK, b.sunK, t), hemiS: c(a.hemiS, b.hemiS), hemiG: c(a.hemiG, b.hemiG), hemi: lerp(a.hemi, b.hemi, t), dirCol: c(a.dirCol, b.dirCol), dir: lerp(a.dir, b.dir, t), fog: c(a.fog, b.fog), near: lerp(a.near, b.near, t), far: lerp(a.far, b.far, t), stars: lerp(a.stars, b.stars, t) };
};

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunK: { value: 1 } },
  vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunK; varying vec3 vD;
  void main(){ float h = clamp(vD.y,0.0,1.0); vec3 c = mix(hor, top, pow(h,0.55)); if (vD.y<0.0) c = hor*0.85;
  float d = max(dot(normalize(vD), sunDir),0.0); c += sunCol*sunK*(pow(d,900.0)*6.0 + pow(d,40.0)*0.35 + pow(d,6.0)*0.12);
  gl_FragColor = vec4(c,1.0);
  #include <colorspace_fragment>
  }`,
});
const StarField: React.FC<{ k: number; center: THREE.Vector3 }> = ({ k, center }) => {
  const geo = useMemo(() => {
    const n = 2500, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = hash(i, 7) * 2 - 1, a = hash(i, 8) * Math.PI * 2, y = Math.abs(u) * 0.95 + 0.03, r = Math.sqrt(1 - y * y); p[i * 3] = Math.cos(a) * r * 3000; p[i * 3 + 1] = y * 3000; p[i * 3 + 2] = Math.sin(a) * r * 3000; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
  }, []);
  if (k <= 0.01) return null;
  return <points geometry={geo} position={center} frustumCulled={false}><pointsMaterial size={2.2} sizeAttenuation={false} color="#dfe8ff" transparent opacity={k} fog={false} depthWrite={false} /></points>;
};
export const Sky: React.FC<{ m: Mood; center: THREE.Vector3; shadows?: boolean }> = ({ m, center, shadows }) => {
  skyMat.uniforms.top.value.set(m.top); skyMat.uniforms.hor.value.set(m.hor); skyMat.uniforms.sunDir.value.copy(m.sun); skyMat.uniforms.sunCol.value.set(m.sunCol); skyMat.uniforms.sunK.value = m.sunK;
  const sp = center.clone().add(m.sun.clone().multiplyScalar(800));
  return (
    <>
      <mesh position={center} material={skyMat} frustumCulled={false} renderOrder={-10}><sphereGeometry args={[3400, 40, 20]} /></mesh>
      <StarField k={m.stars} center={center} />
      <fog attach="fog" args={[m.fog, m.near, m.far]} />
      <hemisphereLight args={[m.hemiS, m.hemiG, m.hemi]} />
      <directionalLight position={sp} target-position={center} intensity={m.dir} color={m.dirCol} castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={2000} />
      <ambientLight intensity={0.08} />
    </>
  );
};
export const useEnv = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as unknown as { environmentIntensity: number }).environmentIntensity = 0.35;
  }, [gl, scene]);
};

// ---------- земля и озеро ----------
export const Terrain: React.FC = () => {
  const geo = terrainGeo();
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors map={detailTex()} roughness={1} metalness={0} /></mesh>;
};
export const Lake: React.FC<{ f: number; color?: string; level?: number }> = ({ f, color = "#123a6b", level = 0 }) => {
  const n = waterNormal(); n.repeat.set(40, 40); n.offset.set(f * 0.0007, f * 0.0004);
  return (
    <mesh position={[0, level, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[RIM_R - 20, 128]} />
      <meshStandardMaterial color={color} roughness={0.08} metalness={0.2} normalMap={n} normalScale={new THREE.Vector2(0.35, 0.35)} envMapIntensity={1.2} />
    </mesh>
  );
};

// ---------- трава (кустики) ----------
const tuftGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const a = new THREE.PlaneGeometry(1, 1); a.translate(0, 0.5, 0);
    const b = a.clone(); b.rotateY(Math.PI / 2);
    const c = a.clone(); c.rotateY(Math.PI / 4);
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    [a, b, c].forEach((p) => { const o = pos.length / 3; pos.push(...(p.getAttribute("position").array as Float32Array)); uv.push(...(p.getAttribute("uv").array as Float32Array)); idx.push(...Array.from(p.getIndex()!.array).map((i) => i + o)); });
    g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  };
})();
const tuftMat = (() => {
  let m: THREE.MeshStandardMaterial | null = null;
  const u = { time: { value: 0 }, wind: { value: 1 } };
  return (time: number, wind: number) => {
    u.time.value = time; u.wind.value = wind;
    if (m) return m;
    m = new THREE.MeshStandardMaterial({ map: tuftTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 });
    m.onBeforeCompile = (s) => {
      s.uniforms.time = u.time; s.uniforms.wind = u.wind;
      s.vertexShader = "uniform float time; uniform float wind;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        vec4 ip = instanceMatrix * vec4(0.0,0.0,0.0,1.0);
        float sw = sin(time*1.7 + ip.x*0.7 + ip.z*0.5) * 0.12 * wind * uv.y * uv.y;
        transformed.x += sw; transformed.z += sw*0.6;`);
      s.vertexShader = s.vertexShader.replace("#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0,1.0,0.0);");
    };
    return m;
  };
})();
export const Tufts: React.FC<{ center: THREE.Vector3; R: number; n: number; seed?: number; f: number; wind?: number; size?: number; avoid?: (x: number, z: number) => boolean }> = ({ center, R, n, seed = 1, f, wind = 1, size = 1, avoid }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(tuftGeo(), tuftMat(0, 1), n);
    const o = new THREE.Object3D(), c = new THREE.Color();
    let k = 0;
    for (let i = 0; i < n * 3 && k < n; i++) {
      const a = rnd(i + seed * 1000, 1) * Math.PI * 2, r = Math.sqrt(rnd(i + seed * 1000, 2)) * R;
      const x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r;
      if (avoid && avoid(x, z)) continue;
      const h = (0.25 + rnd(i, 3) * 0.45) * size;
      o.position.set(x, heightAt(x, z) - 0.03, z); o.rotation.set(0, rnd(i, 4) * 6.28, 0); o.scale.set(h * 1.3, h, h * 1.3); o.updateMatrix();
      m.setMatrixAt(k, o.matrix); m.setColorAt(k, c.setHSL(0.22 + rnd(i, 5) * 0.06, 0.5, 0.45 + rnd(i, 6) * 0.25)); k++;
    }
    m.count = k; m.frustumCulled = false; m.receiveShadow = true;
    return m;
  }, [center.x, center.z, R, n, seed, size, avoid]);
  tuftMat(f / 30, wind);
  return <primitive object={mesh} />;
};

// ---------- деревья ----------
const leafMat = new THREE.MeshStandardMaterial({ color: "#3d6a2a", roughness: 0.9, flatShading: true });
const barkMat = new THREE.MeshStandardMaterial({ color: "#5a4632", roughness: 1 });
export const Tree: React.FC<{ pos: THREE.Vector3; s?: number; seed?: number; kind?: "round" | "tall" }> = ({ pos, s = 1, seed = 0, kind = "round" }) => {
  const tall = kind === "tall";
  const H = (tall ? 16 : 6) * s;
  return (
    <group position={pos}>
      <mesh material={barkMat} position={[0, H * 0.45, 0]}><cylinderGeometry args={[0.12 * s * (tall ? 1.4 : 1), 0.25 * s * (tall ? 1.4 : 1), H * 0.9, 7]} /></mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} material={leafMat} position={[(rnd(seed, i) - 0.5) * 2.4 * s, H * (tall ? 0.7 + i * 0.09 : 0.85 + rnd(seed, i + 9) * 0.2), (rnd(seed, i + 4) - 0.5) * 2.4 * s]} scale={[1, tall ? 1.6 : 0.8, 1]}>
          <icosahedronGeometry args={[(tall ? 1.6 : 2.0) * s * (0.8 + rnd(seed, i + 7) * 0.4), 1]} />
        </mesh>
      ))}
    </group>
  );
};
export const Banana: React.FC<{ pos: THREE.Vector3; s?: number; seed?: number; f?: number }> = ({ pos, s = 1, seed = 0, f = 0 }) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.12, 0.18, 2.2, 8]} /><meshStandardMaterial color="#6f7d3a" roughness={0.9} /></mesh>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <group key={i} position={[0, 2.1, 0]} rotation={[0, i * 0.9 + seed, 0]}>
        <group rotation={[0.9 + rnd(seed, i) * 0.4 + Math.sin(f / 25 + i) * 0.04, 0, 0]}>
          <mesh position={[0, 0.9, 0]} rotation={[0, 0, 0]}><planeGeometry args={[0.55, 1.9, 1, 4]} /><meshStandardMaterial color={i % 3 ? "#4f8a2c" : "#6a9a34"} side={THREE.DoubleSide} roughness={0.8} /></mesh>
        </group>
      </group>
    ))}
  </group>
);

// ---------- хижина из глины с крышей из жести ----------
export const House: React.FC<{ pos: THREE.Vector3; yaw: number; w?: number; d?: number; h?: number; lit?: number; seed?: number }> = ({ pos, yaw, w = 6, d = 4.5, h = 2.6, lit = 0, seed = 0 }) => {
  const mt = mudTex(); const tin = tinTex();
  const ridge = 1.3, over = 0.45;
  const slope = Math.hypot(d / 2 + over, ridge);
  const ang = Math.atan2(ridge, d / 2 + over);
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <mesh position={[0, h / 2 - 0.3, 0]} castShadow receiveShadow><boxGeometry args={[w, h + 0.6, d]} /><meshStandardMaterial map={mt} color={seed % 3 === 0 ? "#c99c78" : seed % 3 === 1 ? "#b88a66" : "#d2a983"} roughness={1} /></mesh>
      {/* фронтоны */}
      {[1, -1].map((sd) => (
        <mesh key={sd} position={[sd * w / 2, h, 0]} rotation={[0, sd > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, ridge)])]} />
          <meshStandardMaterial map={mt} color="#b88a66" side={THREE.DoubleSide} roughness={1} />
        </mesh>
      ))}
      {[1, -1].map((sd) => (
        <mesh key={"r" + sd} position={[0, h + ridge / 2 - 0.02, sd * (d / 2 + over) / 2]} rotation={[sd * ang, 0, 0]} castShadow>
          <boxGeometry args={[w + 0.7, 0.04, slope]} />
          <meshStandardMaterial map={tin} color={seed % 4 === 2 ? "#c49a7a" : "#d6d8dc"} metalness={0.55} roughness={0.45} />
        </mesh>
      ))}
      {/* дверь и окна */}
      <mesh position={[-w * 0.18, 0.95, d / 2 + 0.01]}><planeGeometry args={[0.9, 1.9]} /><meshStandardMaterial color={lit > 0 ? "#3a2412" : "#2a1c12"} emissive="#ffae4a" emissiveIntensity={lit * 0.25} roughness={1} /></mesh>
      <mesh position={[w * 0.22, 1.35, d / 2 + 0.01]}><planeGeometry args={[0.8, 0.7]} /><meshStandardMaterial color="#1c140e" emissive="#ffb35a" emissiveIntensity={lit * 1.4} roughness={1} /></mesh>
      <mesh position={[w * 0.22, 1.35, d / 2 + 0.03]}><boxGeometry args={[0.9, 0.06, 0.04]} /><meshStandardMaterial color="#4a3020" /></mesh>
    </group>
  );
};

// ---------- люди ----------
export type Look = { skin: string; top: string; wrap?: number; pants?: string; scarf?: string; hair?: string };
const SKINS = ["#5a3a26", "#6b4430", "#4a2e1e", "#7a4e34"];
export const villager = (i: number, woman: boolean): Look => ({
  skin: SKINS[i % 4], top: ["#e8e2d2", "#d9483a", "#2f63b8", "#f0b52a", "#3c8a5a", "#8a3a8a"][i % 6], wrap: woman ? i : undefined,
  pants: woman ? undefined : ["#3a3a40", "#5a4a32", "#2a3a5a"][i % 3], scarf: woman ? ["#f2c418", "#d9322c", "#1f7a4d", "#2950a8"][i % 4] : undefined, hair: "#1a1410",
});
const M = (c: string, r = 0.85) => <meshStandardMaterial color={c} roughness={r} />;
export const Person: React.FC<{ pos: THREE.Vector3; yaw: number; phase?: number; walk?: number; look: Look; s?: number; load?: "canister" | "none"; stick?: boolean; wave?: number; headTurn?: number }> = ({ pos, yaw, phase = 0, walk = 0, look, s = 1, load = "none", stick, wave = 0, headTurn = 0 }) => {
  const sw = Math.sin(phase) * walk;
  const bob = Math.abs(Math.cos(phase)) * 0.03 * walk;
  const legC = look.pants ?? look.skin;
  const carry = load === "canister";
  return (
    <group position={pos} rotation={[0, yaw, 0]} scale={s}>
      <group position={[0, bob, 0]}>
        {[1, -1].map((sd) => (
          <group key={sd} position={[sd * 0.09, 0.9, 0]} rotation={[sd * sw * 0.55, 0, 0]}>
            <mesh position={[0, -0.42, 0]} castShadow><capsuleGeometry args={[0.065, 0.74, 4, 10]} />{M(legC)}</mesh>
            <mesh position={[0, -0.86, 0.06]}><boxGeometry args={[0.1, 0.06, 0.24]} />{M("#2a221c")}</mesh>
          </group>
        ))}
        {look.wrap !== undefined && <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.19, 0.27, 0.72, 16]} /><meshStandardMaterial map={printTex(look.wrap)} roughness={0.9} /></mesh>}
        <mesh position={[0, 1.2, 0]} scale={[1.15, 1, 0.75]} castShadow><capsuleGeometry args={[0.16, 0.36, 4, 12]} />{look.wrap !== undefined ? <meshStandardMaterial map={printTex(look.wrap + 1)} roughness={0.9} /> : M(look.top)}</mesh>
        {/* руки */}
        {[1, -1].map((sd) => {
          const up = carry && sd === 1;
          const st = stick && sd === -1;
          const wv = sd === 1 && wave > 0;
          const rx = up ? -2.9 : st ? -0.6 : wv ? -2.6 + Math.sin(phase * 3) * 0.2 * wave : -sd * sw * 0.45;
          const rz = up ? -0.25 : wv ? -0.3 : sd * 0.08;
          return (
            <group key={"a" + sd} position={[sd * 0.24, 1.42, 0]} rotation={[rx, 0, rz * sd]}>
              <mesh position={[0, -0.3, 0]} castShadow><capsuleGeometry args={[0.048, 0.52, 4, 8]} />{M(look.skin, 0.6)}</mesh>
              {st && <mesh position={[0, -0.6, 0.35]} rotation={[1.2, 0, 0]}><cylinderGeometry args={[0.018, 0.022, 1.6, 6]} />{M("#6a4a2a")}</mesh>}
            </group>
          );
        })}
        <group position={[0, 1.6, 0]} rotation={[0, headTurn, 0]}>
          <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.05, 0.06, 0.1, 8]} />{M(look.skin, 0.6)}</mesh>
          <mesh position={[0, 0.16, 0]} scale={[0.9, 1.08, 0.95]} castShadow><sphereGeometry args={[0.11, 18, 14]} />{M(look.skin, 0.55)}</mesh>
          {look.scarf ? <mesh position={[0, 0.2, -0.01]} scale={[1.02, 0.85, 1.05]}><sphereGeometry args={[0.12, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />{M(look.scarf)}</mesh>
            : <mesh position={[0, 0.2, -0.01]} scale={[0.95, 0.75, 1]}><sphereGeometry args={[0.112, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />{M(look.hair ?? "#1a1410", 1)}</mesh>}
          {carry && (
            <group position={[0, 0.36, 0]} rotation={[0, 0.3, Math.PI / 2]}>
              <mesh castShadow><boxGeometry args={[0.32, 0.26, 0.17]} /><meshStandardMaterial color="#f2c418" roughness={0.5} /></mesh>
              <mesh position={[0.17, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.05, 10]} /><meshStandardMaterial color="#d23a2a" roughness={0.5} /></mesh>
              <mesh position={[-0.02, 0.15, 0]}><boxGeometry args={[0.14, 0.04, 0.05]} /><meshStandardMaterial color="#e0b414" roughness={0.5} /></mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

// ---------- животные ----------
type Q = { kind: "cow" | "goat" | "dog"; c1: string; c2?: string };
export const Animal: React.FC<{ pos: THREE.Vector3; yaw: number; phase?: number; walk?: number; q: Q; graze?: number; lie?: number; s?: number; tail?: number }> = ({ pos, yaw, phase = 0, walk = 0, q, graze = 0, lie = 0, s = 1, tail = 0 }) => {
  const cow = q.kind === "cow", goat = q.kind === "goat";
  const L = cow ? 0.78 : goat ? 0.42 : 0.36;
  const by = cow ? 1.05 : goat ? 0.6 : 0.5;
  const br = cow ? [0.4, 0.44, 0.95] : goat ? [0.17, 0.2, 0.38] : [0.15, 0.16, 0.38];
  const y = lerp(by, br[1] * 0.9, lie);
  const legs: [number, number, number][] = [[1, 1, 0], [-1, 1, Math.PI], [1, -1, Math.PI], [-1, -1, 0]];
  const c2 = q.c2 ?? q.c1;
  return (
    <group position={pos} rotation={[0, yaw, 0]} scale={s}>
      <mesh position={[0, y, 0]} scale={br as [number, number, number]} castShadow><sphereGeometry args={[1, 20, 14]} />{M(q.c1, 0.9)}</mesh>
      {cow && <mesh position={[0, y + 0.36, br[2] * 0.55]} scale={[0.22, 0.24, 0.3]}><sphereGeometry args={[1, 14, 10]} />{M(c2, 0.9)}</mesh>}
      {legs.map(([sx, sz, ph], i) => (
        <group key={i} position={[sx * br[0] * 0.55, y - br[1] * 0.5, sz * br[2] * 0.62]} rotation={[lie > 0.5 ? Math.PI / 2 * sz : Math.sin(phase + ph) * 0.45 * walk, 0, 0]}>
          <mesh position={[0, -L / 2 * (1 - lie * 0.5), 0]} castShadow><cylinderGeometry args={[cow ? 0.07 : 0.035, cow ? 0.055 : 0.028, L * (1 - lie * 0.5), 8]} />{M(i % 2 ? q.c1 : c2, 0.9)}</mesh>
        </group>
      ))}
      <group position={[0, y + br[1] * 0.3, br[2] * 0.92]} rotation={[lerp(-0.35, 1.1, graze) + lie * 0.5, 0, 0]}>
        <mesh position={[0, 0.05, br[2] * 0.25]} scale={cow ? [0.17, 0.2, 0.34] : [0.08, 0.09, 0.17]}><sphereGeometry args={[1, 14, 10]} />{M(c2, 0.9)}</mesh>
        {cow && [1, -1].map((sd) => (
          <group key={sd} position={[sd * 0.12, 0.2, br[2] * 0.2]} rotation={[0.2, 0, -sd * 0.75]}>
            <mesh position={[0, 0.38, 0]} rotation={[0, 0, sd * 0.35]}><cylinderGeometry args={[0.018, 0.055, 0.8, 8]} /><meshStandardMaterial color="#e8dcc0" roughness={0.6} /></mesh>
          </group>
        ))}
        {goat && [1, -1].map((sd) => <mesh key={sd} position={[sd * 0.04, 0.14, 0.02]} rotation={[-0.7, 0, sd * 0.2]}><coneGeometry args={[0.02, 0.16, 6]} />{M("#5a5048", 0.7)}</mesh>)}
        {!cow && [1, -1].map((sd) => <mesh key={"e" + sd} position={[sd * 0.08, 0.06, -0.02]} rotation={[0, 0, sd * (q.kind === "dog" ? 0.3 : 1.2)]} scale={[0.03, 0.07, 0.015]}><sphereGeometry args={[1, 8, 6]} />{M(c2, 0.9)}</mesh>)}
      </group>
      <group position={[0, y + br[1] * 0.4, -br[2] * 0.95]} rotation={[goat ? -1.2 : 0.4 + Math.sin(phase * 0.7 + tail) * 0.25, Math.sin(phase * 0.5 + tail) * 0.3, 0]}>
        <mesh position={[0, -(cow ? 0.4 : 0.1), 0]}><cylinderGeometry args={[0.015, 0.02, cow ? 0.8 : 0.2, 6]} />{M(c2, 0.9)}</mesh>
      </group>
    </group>
  );
};
export const COW_COLS: Q[] = [{ kind: "cow", c1: "#8a3e22", c2: "#6e2e18" }, { kind: "cow", c1: "#a24a26" }, { kind: "cow", c1: "#e8e0d0", c2: "#8a3e22" }, { kind: "cow", c1: "#3a2a22" }, { kind: "cow", c1: "#b8603a", c2: "#e8e0d0" }];
export const GOAT_COLS: Q[] = [{ kind: "goat", c1: "#5a3e2a", c2: "#2a1e16" }, { kind: "goat", c1: "#e8e2d6", c2: "#8a6a4a" }, { kind: "goat", c1: "#2a2420" }, { kind: "goat", c1: "#9a6a42", c2: "#f0e8dc" }];

// стадо (много коров одним InstancedMesh на каждую часть тела)
export const Herd: React.FC<{ cows: { x: number; z: number; yaw: number; c: number; s: number }[] }> = ({ cows }) => {
  const parts = useMemo(() => {
    const body = new THREE.SphereGeometry(1, 12, 8); body.scale(0.4, 0.44, 0.95); body.translate(0, 1.05, 0);
    const hump = new THREE.SphereGeometry(1, 8, 6); hump.scale(0.22, 0.24, 0.3); hump.translate(0, 1.41, 0.52);
    const head = new THREE.SphereGeometry(1, 8, 6); head.scale(0.17, 0.2, 0.34); head.rotateX(0.9); head.translate(0, 0.85, 1.2);
    const legsG: THREE.BufferGeometry[] = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz]) => { const l = new THREE.CylinderGeometry(0.065, 0.05, 0.8, 6); l.translate(sx * 0.22, 0.42, sz * 0.59); return l; });
    const horns = [1, -1].map((sd) => { const h = new THREE.CylinderGeometry(0.018, 0.05, 0.75, 6); h.translate(0, 0.37, 0); h.rotateZ(-sd * 0.75); h.translate(sd * 0.1, 1.0, 1.25); return h; });
    return { body, hump, head, legsG, horns };
  }, []);
  const meshes = useMemo(() => {
    const mk = (g: THREE.BufferGeometry, color: string, tint: boolean) => {
      const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.9 }), cows.length);
      const o = new THREE.Object3D(); const c = new THREE.Color();
      cows.forEach((w, i) => {
        o.position.set(w.x, heightAt(w.x, w.z), w.z); o.rotation.set(0, w.yaw, 0); o.scale.setScalar(w.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
        if (tint) m.setColorAt(i, c.set(COW_COLS[w.c % COW_COLS.length].c1));
      });
      m.frustumCulled = false; m.castShadow = true; return m;
    };
    return [mk(parts.body, "#ffffff", true), mk(parts.hump, "#ffffff", true), mk(parts.head, "#ffffff", true), ...parts.legsG.map((g) => mk(g, "#ffffff", true)), ...parts.horns.map((g) => mk(g, "#e8dcc0", false))];
  }, [cows, parts]);
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ---------- дым от очагов ----------
export const Smoke: React.FC<{ pos: THREE.Vector3; f: number; n?: number; s?: number; color?: string; o?: number; wind?: THREE.Vector3 }> = ({ pos, f, n = 14, s = 1, color = "#cfcfcf", o = 0.5, wind = V(1.2, 0, 0.4) }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const L = 150, age = ((f + i * (L / n) + rnd(i, 1) * 10) % L) / L;
      const p = pos.clone().add(V(0, age * 14 * s, 0)).add(wind.clone().multiplyScalar(age * age * 10 * s)).add(V(Math.sin(i * 2.1 + f / 40) * 0.6 * age, 0, Math.cos(i * 1.7) * 0.6 * age));
      const a = Math.min(1, age * 6) * (1 - age) * o;
      return <sprite key={i} position={p} scale={(1 + age * 6) * s} frustumCulled={false}><spriteMaterial map={smokeTex()} color={color} transparent opacity={a} depthWrite={false} /></sprite>;
    })}
  </>
);

// ---------- дождь вокруг камеры ----------
export const Rain: React.FC<{ center: THREE.Vector3; f: number; k: number; n?: number }> = ({ center, f, k, n = 2200 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3)), [n]);
  const p = geo.getAttribute("position") as THREE.BufferAttribute;
  const H = 24;
  for (let i = 0; i < n; i++) {
    const x = center.x + (rnd(i, 1) - 0.5) * 40, z = center.z + (rnd(i, 2) - 0.5) * 40;
    const y = center.y + 12 - (((f * 0.55 + rnd(i, 3) * H) % H));
    p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + 0.05, y - 0.55, z + 0.02);
  }
  p.needsUpdate = true;
  if (k <= 0.01) return null;
  return <lineSegments geometry={geo} frustumCulled={false}><lineBasicMaterial color="#dfe8ef" transparent opacity={0.35 * k} depthWrite={false} /></lineSegments>;
};

// ---------- невидимая волна CO₂: слои над землёй ----------
const gasMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { time: { value: 0 }, front: { value: 0 }, alpha: { value: 0.3 }, col: { value: new THREE.Color("#cfe0ff") }, lift: { value: 5 } },
  vertexShader: `uniform float lift; varying vec3 vW; void main(){ vec3 p = position; p.y += lift; vec4 w = modelMatrix*vec4(p,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float time; uniform float front; uniform float alpha; uniform vec3 col; varying vec3 vW;
  float n2(vec2 p){ return sin(p.x)*sin(p.y*1.3+sin(p.x*0.7)); }
  void main(){ float r = length(vW.xz); float cx = 90.0*sin((vW.z+480.0)/650.0);
    float d = r < 500.0 ? 0.0 : max(0.0, -vW.z - 480.0) + abs(vW.x - cx)*0.6 + max(0.0, vW.z + 480.0)*3.0;
    float m = 1.0 - smoothstep(front - 140.0, front, d);
    vec2 q = vW.xz*0.012 + vec2(0.0, time*0.25);
    float nz = 0.55 + 0.25*n2(q*3.0) + 0.2*n2(q*7.0 + 1.3);
    gl_FragColor = vec4(col, alpha*m*nz); }`,
});
const GAS_MATS = [0, 1, 2, 3, 4, 5].map((i) => (i === 0 ? gasMat : gasMat.clone()));
const gasGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const n = 170, x0 = -700, z0 = -2300, sx = 1400, sz = 2900;
    const pos: number[] = [], idx: number[] = [];
    for (let iz = 0; iz <= n; iz++) for (let ix = 0; ix <= n; ix++) { const x = x0 + ix * sx / n, z = z0 + iz * sz / n; pos.push(x, Math.max(heightAt(x, z), Math.hypot(x, z) < LAKE_R ? 0 : -999), z); }
    for (let iz = 0; iz < n; iz++) for (let ix = 0; ix < n; ix++) { const a = iz * (n + 1) + ix, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  };
})();
export const Gas: React.FC<{ f: number; front: number; alpha?: number; layers?: number[] }> = ({ f, front, alpha = 0.16, layers = [3, 10, 22, 38] }) => {
  if (alpha <= 0.001) return null;
  return (
    <>
      {layers.map((h, i) => {
        const m = GAS_MATS[i % 6];
        m.uniforms.time.value = f / 30 + i * 3.1; m.uniforms.front.value = front - i * 25; m.uniforms.alpha.value = alpha * (1 - i * 0.18); m.uniforms.lift.value = h;
        return <mesh key={i} geometry={gasGeo()} material={m} frustumCulled={false} renderOrder={5 + i} />;
      })}
    </>
  );
};

// ---------- керосиновая лампа ----------
export const Lamp: React.FC<{ pos: THREE.Vector3; flame: number; f: number }> = ({ pos, flame, f }) => {
  const fl = flame * (0.85 + 0.15 * Math.sin(f * 1.3) * Math.sin(f * 0.71));
  return (
    <group position={pos}>
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.09, 0.1, 0.06, 20]} /><meshStandardMaterial color="#8a2a22" metalness={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.07, 0.09, 0.08, 20]} /><meshStandardMaterial color="#9a3026" metalness={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 0.25, 0]} scale={[1, 1.35, 1]}><sphereGeometry args={[0.075, 22, 16]} /><meshPhysicalMaterial color="#fff4e0" transparent opacity={0.28} roughness={0.05} transmission={0} emissive="#ffb050" emissiveIntensity={fl * 0.5} /></mesh>
      {[1, -1].map((s) => <mesh key={s} position={[s * 0.085, 0.25, 0]}><cylinderGeometry args={[0.006, 0.006, 0.26, 6]} /><meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} /></mesh>)}
      <mesh position={[0, 0.39, 0]}><cylinderGeometry args={[0.05, 0.07, 0.04, 16]} /><meshStandardMaterial color="#8a2a22" metalness={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.07, 0.006, 6, 24, Math.PI]} /><meshStandardMaterial color="#555" metalness={0.8} /></mesh>
      {fl > 0.02 && <mesh position={[0, 0.2 + 0.025 * fl, 0]} scale={[0.6 * fl + 0.2, fl, 0.6 * fl + 0.2]}><coneGeometry args={[0.02, 0.07, 12]} /><meshBasicMaterial color="#ffd27a" transparent opacity={Math.min(1, fl * 1.5)} /></mesh>}
      {fl > 0.02 && <sprite position={[0, 0.23, 0]} scale={0.5 * fl}><spriteMaterial map={glowTex()} color="#ffae50" transparent opacity={0.7 * fl} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>}
      <pointLight position={[0, 0.3, 0]} intensity={6 * fl} distance={7} decay={1.6} color="#ffb060" castShadow={fl > 0.05} shadow-mapSize={[1024, 1024]} />
    </group>
  );
};

// ---------- сверчок ----------
export const Cricket: React.FC<{ pos: THREE.Vector3; yaw: number; f: number; alive: number }> = ({ pos, yaw, f, alive }) => {
  const legTw = alive * Math.sin(f * 0.9) * 0.15;
  const wing = alive * (Math.sin(f * 3.1) > 0.6 ? 0.25 : 0);
  return (
    <group position={pos} rotation={[0, yaw, 0]} scale={0.02}>
      <mesh scale={[0.7, 0.6, 1.6]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#2a1e12" roughness={0.45} /></mesh>
      <mesh position={[0, 0.2, 1.6]} scale={[0.6, 0.6, 0.6]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#1e140c" roughness={0.4} /></mesh>
      {[1, -1].map((s) => <group key={s}>
        <mesh position={[s * 0.35, 0.4, -0.3]} rotation={[0.1 + wing, 0, s * 0.2]} scale={[0.5, 0.06, 1.5]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color="#3a2a18" roughness={0.3} /></mesh>
        <mesh position={[s * 0.6, 0.2, -0.6]} rotation={[0.9 + legTw, 0, s * 0.6]}><cylinderGeometry args={[0.12, 0.08, 2.2, 6]} /><meshStandardMaterial color="#2a1e12" /></mesh>
        <mesh position={[s * 0.6, -0.4, 0.6]} rotation={[0.3, 0, s * 0.9]}><cylinderGeometry args={[0.06, 0.05, 1.2, 6]} /><meshStandardMaterial color="#2a1e12" /></mesh>
        <mesh position={[s * 0.3, 0.6, 3.2]} rotation={[-1.1 + legTw, s * 0.3, 0]}><cylinderGeometry args={[0.02, 0.02, 3.4, 4]} /><meshStandardMaterial color="#1a1208" /></mesh>
      </group>)}
    </group>
  );
};
