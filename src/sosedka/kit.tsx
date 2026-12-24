// Движок «Соседки»: персонажи, предметы, места, камера. Координаты: x вправо, y вверх, z к зрителю (в Blender y = −z).
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { createPortal, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
export type V3 = [number, number, number]; export type V2 = [number, number];
export const cl = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const ss = (t: number, a: number, b: number) => { const u = cl(t, a, b); return u * u * u * (u * (u * 6 - 15) + 10); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const m3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const win = (t: number, a: number, b: number, e = 0.25) => ss(t, a, a + e) * (1 - ss(t, b - e, b));
export const PI = Math.PI;
const MT = "metel/3d/", DIR: Record<string, string> = Object.fromEntries(["cabin", "mount", "canteen", "bus", "herow", "alisaw", "mih", "zina", "ma", "mb", "fa", "fb"].map((k) => [k, MT])); // «Метель» — своя папка
const D = "sosedka/3d/", dl = <T,>(p: () => Promise<T>) => { let c: Promise<T> | null = null; return () => (c ??= p()); };
const gltf = (n: string) => new GLTFLoader().loadAsync(staticFile((n.includes("/") ? n : DIR[n] ? DIR[n] + n : D + n) + ".glb")).then((g) => { { const M = new Map<any, any>(); g.scene.traverse((o) => { const m = o as THREE.Mesh, x = m.material as any; if (m.isMesh && x?.isMeshPhysicalMaterial) { if (!M.has(x)) { const y = new THREE.MeshStandardMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(y, x); y.defines = { STANDARD: "" }; if (x.clearcoat > 0) y.roughness = Math.max(0.12, x.roughness * (1 - 0.45 * x.clearcoat)); M.set(x, y); } m.material = M.get(x); } }); } return g.scene as THREE.Object3D; });
const cache = new Map<string, () => Promise<any>>(), get = <T,>(k: string, f: () => Promise<T>): Promise<T> => { if (!cache.has(k)) cache.set(k, dl(f)); return cache.get(k)!(); };
const tex = (f: string, flip: boolean) => get("t:" + f, async () => { const t = await new THREE.TextureLoader().loadAsync(staticFile(f)); t.flipY = flip; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; return t; });

// ---------- персонажи ----------
export type Char = "hero" | "alisa" | "agent" | "baba" | "mama" | "sad" | "herow" | "alisaw" | "mih" | "zina" | "ma" | "mb" | "fa" | "fb";
const PRE: Record<Char, string> = { hero: "h_", alisa: "a_", agent: "g_", baba: "b_", mama: "m_", sad: "s_", herow: "hw_", alisaw: "aw_", mih: "k_", zina: "z_", ma: "ma_", mb: "mb_", fa: "fa_", fb: "fb_" };
export type Hand = { p?: V3; r?: V3; g?: boolean };
export type Act = {
  c: Char; id?: string; p: V2; y?: number; ry?: number; lie?: 1 | -1; lr?: number; no?: string[]; seat?: number; // seat — высота сиденья: низ тела уходит в сиденье и отрезается
  lean?: V3; head?: V3; gaze?: V2; eye?: number; shut?: number; brow?: number; browIn?: number; mouth?: string; hl?: Hand; hr?: Hand; ph?: number; st?: number; sq?: number; blush?: number; s?: number;
  fit?: "tee" | "fur" | "pj"; col?: Record<string, string>; L?: React.ReactNode; R?: React.ReactNode; on?: React.ReactNode; onHead?: React.ReactNode; ghost?: boolean;
};
export const RL: V3 = [-0.45, 0.6, 0.1], RR: V3 = [0.45, 0.6, 0.1];
const W = (c: Char) => (c === "baba" ? 1.12 : c === "agent" ? 1.08 : c === "mih" || c === "zina" ? 1.13 : c === "hero" || c === "sad" || c === "herow" || c === "ma" || c === "mb" ? 1 : 0.9);
const Actor: React.FC<{ a: Act; t: number; src: THREE.Object3D }> = ({ a, t, src }) => {
  const N = PRE[a.c], colK = JSON.stringify(a.col ?? 0) + a.fit;
  const o = useMemo(() => {
    const r = src.clone(true), n: Record<string, THREE.Object3D> = {}, plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 99), ms = new Map<string, THREE.Material>();
    const PJ: Record<string, string> = { "#ffcb1f": "#8fd8e8", "#3566ad": "#8fd8e8" }, col = { ...(a.fit === "pj" ? PJ : {}), ...(a.fit === "tee" ? { "#2f5fa9": "#e9e4da" } : {}), ...(a.fit === "fur" ? { "#2f5fa9": "#7a4a2e" } : {}), ...a.col };
    r.traverse((q) => {
      if (q.name) { n[q.name] = q; q.userData = { p: q.position.clone(), r: q.rotation.clone(), s: q.scale.clone() }; }
      const m = q as THREE.Mesh; if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      const mm = m.material as THREE.MeshStandardMaterial; if (!ms.has(mm.uuid)) { const c = mm.clone() as THREE.MeshStandardMaterial; c.clippingPlanes = [plane]; c.clipShadows = true; const h = Object.keys(col).find((k) => mm.name.startsWith(k)); if (h) c.color.set((col as any)[h]); ms.set(mm.uuid, c); } m.material = ms.get(mm.uuid)!;
    });
    return { r, n, plane };
  }, [src, colK]);
  const g = (k: string) => o.n[N + k];
  const hp = (q: "L" | "R") => { const H = (q === "L" ? a.hl : a.hr) ?? {}, d = q === "L" ? RL : RR, w = W(a.c); return H.p ?? ([d[0] * w, d[1], d[2]] as V3); };
  useLayoutEffect(() => {
    const st = a.st ?? 0, ph = a.ph ?? 0, bob = Math.abs(Math.sin(ph)) * 0.032 * st, br = Math.sin(t * 2.1 + N.charCodeAt(0)) * 0.006, sq = a.sq ?? 0, r = g("root"), sink = a.seat === undefined ? 0 : 0.3;
    r.position.set(a.p[0], (a.seat ?? a.y ?? 0) - sink, a.p[1]); r.scale.setScalar(a.s ?? 1);
    if (a.lie) r.rotation.set(-PI / 2, a.lr ?? (-a.lie * PI) / 2, 0, "YXZ"); else r.rotation.set(0, a.ry ?? 0, 0, "YXZ");
    o.plane.constant = a.seat === undefined ? 99 : -a.seat;
    const b = g("body"); b.position.set(0, bob, 0); b.rotation.set(a.lean?.[0] ?? 0, a.lean?.[1] ?? 0, (a.lean?.[2] ?? 0) + Math.sin(ph) * 0.045 * st); b.scale.set(1 + sq * 0.5, 1 + br - sq, 1 + sq * 0.5);
    g("head").rotation.set(...(a.head ?? [0, 0, 0]));
    for (const s of ["L", "R"] as const) {
      const e = g("eye" + s), z = g("shut" + s), sh = a.shut ?? 0, w = a.eye ?? 1; e.visible = sh < 0.75; z.visible = !e.visible; e.scale.set(w, w * (1 - sh * 0.7), w);
      g("pup" + s).position.set((a.gaze?.[0] ?? 0) * 0.036, (a.gaze?.[1] ?? 0) * 0.036, 0);
      const bw = g("brow" + s), u = bw.userData as any; bw.position.y = u.p.y + (a.brow ?? 0) * 0.04; bw.rotation.z = (s === "L" ? 1 : -1) * (a.browIn ?? 0);
      const h = g("hand" + s), H = (s === "L" ? a.hl : a.hr) ?? {}, p = hp(s); h.position.set(p[0], p[1] + bob + br * 0.5, p[2]); h.rotation.set(...(H.r ?? [0, 0, 0]));
      g("hand" + s + "_o").visible = !H.g; g("hand" + s + "_g").visible = !!H.g;
    }
    const mo = a.mouth ?? "smile"; for (const m of ["smile", "smirk", "flat", "o", "open", "sad"]) g("m_" + m).visible = m === mo;
    for (const q of ["hat", "scarf", "specs"]) { const e = o.n[N + q]; if (e) e.visible = !a.no?.includes(q); }
    if (a.c === "hero") { g("jacket").visible = !a.fit; g("fur").visible = a.fit === "fur"; }
  });
  return <><primitive object={o.r} />
    {a.L && createPortal(a.L, g("handL"))}{a.R && createPortal(a.R, g("handR"))}{a.on && createPortal(a.on, g("body"))}
    {createPortal(<>{a.onHead}{(a.blush ?? 0) > 0.02 && [-1, 1].map((s) => <mesh key={s} position={[s * 0.205, 0.225, 0.262]} rotation={[0, s * 0.42, 0]} scale={[1.25, 0.8, 0.3]}><sphereGeometry args={[0.055, 18, 12]} /><meshStandardMaterial color="#ff5f78" transparent opacity={0.62 * a.blush!} roughness={0.7} depthWrite={false} /></mesh>)}</>, g("head"))}</>;
};
const blobTex = dl(async () => { const n = 64, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const x = ((i % n) + 0.5) / n * 2 - 1, y = (Math.floor(i / n) + 0.5) / n * 2 - 1, k = Math.max(0, 1 - Math.hypot(x, y)); d[i * 4 + 3] = 255 * k * k * (3 - 2 * k); } const t = new THREE.DataTexture(d, n, n); t.needsUpdate = true; t.magFilter = THREE.LinearFilter; return t; });

// ---------- предметы ----------
const PropCtx = React.createContext<{ props: THREE.Object3D; props2?: THREE.Object3D | null; blob: THREE.Texture; actors: Record<string, THREE.Object3D> } | null>(null);
export const Pr: React.FC<{ n: string; p?: V3; r?: V3; s?: number | V3; col?: Record<string, string> }> = ({ n, p = [0, 0, 0], r = [0, 0, 0], s = 1, col }) => {
  const k = React.useContext(PropCtx)!, o = useMemo(() => { const c = (k.props2?.getObjectByName("p_" + n) ?? k.props.getObjectByName("p_" + n))!.clone(true); c.position.set(0, 0, 0); c.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (col) { const h = Object.keys(col).find((x) => (m.material as any).name.startsWith(x)); if (h) { m.material = (m.material as THREE.MeshStandardMaterial).clone(); (m.material as any).color.set(col[h]); } } } }); return c; }, [k, n]);
  return <group position={p} rotation={r} scale={s as any}><primitive object={o} /></group>;
};
export const GR: V3 = [0, 0.035, 0.07]; // место хвата в кулаке
const PH: Record<string, THREE.Texture> = {}; // фото грузятся вместе с местом, поэтому видны с первого кадра
export const Pic: React.FC<{ f: string; w: number; h: number; p?: V3; r?: V3; k?: number }> = ({ f, w, h, p = [0, 0, 0], r = [0, 0, 0], k = 1 }) => <mesh position={p} rotation={r}><planeGeometry args={[w, h]} /><meshBasicMaterial map={PH[f]} toneMapped={false} color={new THREE.Color(k, k, k)} /></mesh>;
// листок с текстом (рисуется на холсте)
export const Sheet: React.FC<{ w: number; h: number; p?: V3; r?: V3; k: string; draw: (c: CanvasRenderingContext2D, W: number, H: number) => void; dim?: number }> = ({ w, h, p = [0, 0, 0], r = [0, 0, 0], k, draw, dim = 1 }) => {
  const t = useMemo(() => { const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round((1024 * h) / w); draw(c.getContext("2d")!, c.width, c.height); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; }, [k]);
  return <mesh position={p} rotation={r} castShadow><planeGeometry args={[w, h]} /><meshBasicMaterial map={t} side={THREE.DoubleSide} toneMapped={false} color={new THREE.Color(dim, dim, dim)} /></mesh>;
};
export const Ball: React.FC<{ p: V3; r: number; c: string; e?: number; o?: number; s?: V3 }> = ({ p, r, c, e = 0, o = 1, s }) => <mesh position={p} scale={s}><sphereGeometry args={[r, 20, 14]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} transparent={o < 1} opacity={o} roughness={0.4} /></mesh>;
export const Bx: React.FC<{ p: V3; s: V3; c: string; r?: V3; o?: number }> = ({ p, s, c, r, o = 1 }) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.6} transparent={o < 1} opacity={o} /></mesh>;

// ---------- места ----------
export type Lt = { sun: V3; sc: string; si: number; rim?: V3; rc?: string; ri?: number; env: number; amb?: string; ai?: number; bg: string; ex?: number; pl?: { p: V3; c: string; i: number }[] };
type Def = { glb: string; tx: Record<string, string>; piv?: Record<string, V2>; lt: Record<string, Lt>; floor: number; sh?: number; p2?: boolean };
const DAY: Lt = { sun: [1.6, 3.2, 3.0], sc: "#ffecd2", si: 2.1, rim: [-1.5, 2.4, -3.4], rc: "#ffd9a0", ri: 1.3, env: 1, bg: "#8fd0ff" };
const AB = (n: string) => ({ shell: n + "_A", "*": n + "_B" });
export const SETS: Record<string, Def> = {
  kitchen: { glb: "kitchen", tx: { shell: "shell", furn: "furn", props: "props" }, floor: 0, lt: { day: { ...DAY, sun: [2.2, 3.4, 1.6], si: 2.3, rim: [1.6, 2.2, -4], ri: 1.9 } } },
  eve: { glb: "kitchen_eve", tx: { shell: "kitchen_eve_A_night", furn: "kitchen_eve_B_night", props: "kitchen_eve_C_night" }, floor: 0, lt: { night: { ...DAY, sun: [0.9, 3.4, 2.2], sc: "#ffcf94", si: 2.0, rim: [1.8, 2.0, -4], rc: "#ff9a6a", ri: 1.2, env: 0.55, bg: "#4a3f78" } } },
  hall: { glb: "hall", tx: AB("hall"), floor: 0, piv: { doorL: [-2.93, -1.03], doorR: [2.93, -1.03] }, lt: { day: DAY, night: { sun: [0.2, 2.6, 3.2], sc: "#c4ccff", si: 0.6, env: 0.32, bg: "#0a0c1c" } } },
  rooms: { glb: "rooms", tx: AB("rooms"), floor: 0, piv: { doorL: [-4.24, 0.31], doorR: [4.24, 0.31], wdL: [-4.1, -1.14], wdR: [-2.88, -1.14] }, lt: { day: { ...DAY, env: 0.95 }, night: { sun: [-1.2, 2.6, 2.6], sc: "#ffe2c4", si: 1.25, rim: [1.2, 2.6, -3], rc: "#8fb0ff", ri: 1.4, env: 0.48, bg: "#141c48" }, dark: { sun: [0.6, 2.8, 2.8], sc: "#b4c4ff", si: 0.62, rim: [1.2, 2.6, -3], rc: "#8fb0ff", ri: 1.3, env: 0.2, bg: "#0c1230" } } },
  bath: { glb: "bath", tx: AB("bath"), floor: 0, lt: { day: { ...DAY, sun: [0.8, 3.2, 3.0], sc: "#fff6ea", rim: [-1, 2.6, -2], rc: "#d8f4ff", ri: 1 } } },
  stairs: { glb: "stairs", tx: AB("stairs"), floor: 0, piv: { doorL: [1.53, -1.13] }, lt: { day: { ...DAY, bg: "#86bfa0", sun: [-1.4, 3.6, 2.8], rim: [-2.4, 2.6, -3], ri: 1.5 } } },
  uni: { glb: "uni", tx: AB("uni"), floor: 0, lt: { day: { ...DAY, sun: [-2.6, 3.0, 2.2], sc: "#ffe6bc", si: 2.4 } } },
  shop: { glb: "shop", tx: AB("shop"), floor: 0, lt: { day: { ...DAY, sun: [0.6, 3.4, 2.8], sc: "#ffffff" } } },
  office: { glb: "office", tx: AB("office"), floor: 0, lt: { day: { ...DAY, sun: [-1.4, 2.8, 3.0] } } },
  street: { glb: "street", tx: AB("street"), floor: 0.08, sh: 9, lt: { day: { ...DAY, sun: [-2.6, 4.4, 5.0], bg: "#a8dcff", si: 2.6, ri: 0.8 }, night: { ...DAY, sun: [-2, 4, 4], sc: "#8fa8ff", si: 0.6, env: 0.15, bg: "#141a4a" } } },
  // ---- «Метель»
  cabin: { glb: "cabin", tx: AB("cabin"), floor: 0, p2: true, piv: { door: [1.87, -1.96], sash: [-3.0, -1.92] }, lt: {
    day: { ...DAY, sun: [-1.6, 3.2, 3.0], sc: "#fff1de", si: 1.9, rim: [-2.6, 2.0, -3.2], rc: "#cfe4ff", ri: 1.5, env: 0.85, bg: "#cfe2ff" },
    night: { ...DAY, sun: [1.6, 2.8, 3.0], sc: "#ffd6a4", si: 1.35, rim: [-2.4, 2.2, -3.0], rc: "#8fb0ff", ri: 1.2, env: 0.5, bg: "#141c48" },
    dark: { sun: [-1.4, 2.8, 2.6], sc: "#b8c8ff", si: 0.8, rim: [-2.6, 2.2, -3], rc: "#a8c4ff", ri: 1.5, env: 0.26, bg: "#101a40" } } },
  mount: { glb: "mount", tx: AB("mount"), floor: -50, sh: 7, p2: true, lt: { day: { ...DAY, sun: [4.0, 5.2, 5.4], sc: "#fff3e0", si: 2.6, rc: "#dbeaff", ri: 1.0, bg: "#a9cbf5" }, night: { ...DAY, sun: [3, 5, 5], sc: "#a4baff", si: 1.0, rim: [-1.5, 2.4, -3.4], rc: "#7f9cff", ri: 0.9, env: 0.26, bg: "#17235c" } } },
  canteen: { glb: "canteen", tx: AB("canteen"), floor: 0, p2: true, lt: { night: { ...DAY, sun: [0.8, 3.6, 3.0], sc: "#ffe0b4", si: 1.7, rim: [-1.5, 2.6, -3], rc: "#ffcf9a", ri: 1.1, env: 0.65, bg: "#1a2350" } } },
  bus: { glb: "bus", tx: AB("bus"), floor: 0, p2: true, lt: { day: { ...DAY, sun: [-0.8, 3.0, 3.0], rim: [0.6, 1.8, -3], rc: "#eaf4ff", ri: 1.8, bg: "#a9d6ff" } } },
  fridge: { glb: "fridge", tx: AB("fridge"), floor: 0, lt: { day: { ...DAY, sun: [0.8, 2.6, 3.0] } } },
};
export type SetP = { hide?: string[]; open?: Record<string, number>; tint?: Record<string, string> };
const ISO = new Set(["kitchen", "kitchen_eve"]);
type Kit = { room: THREE.Object3D | null; def: Def | null; props: THREE.Object3D; props2: THREE.Object3D | null; env: THREE.DataTexture; blob: THREE.Texture; actors: Record<string, THREE.Object3D> };
// Отражения окружения: заранее разложены в одну маленькую карту (6 степеней размытия), поэтому каждый пиксель считается в разы быстрее. Вид тот же.
const OCT: { value: THREE.Texture | null } = { value: null }, OL = [0.05, 0.2, 0.35, 0.5, 0.75, 1.0], OS = 128;
{ const C = THREE.ShaderChunk as any, src = C.envmap_physical_pars_fragment as string;
  C.envmap_physical_pars_fragment = src.replace("#ifdef USE_ENVMAP", `#ifdef USE_ENVMAP
  uniform sampler2D octA;
  vec3 octT(vec2 u, float a) { return texture2D(octA, vec2((u.x + a) / 6.0, u.y)).rgb; }
  vec2 octU(vec3 d) { d /= abs(d.x) + abs(d.y) + abs(d.z); vec2 o = d.y >= 0.0 ? d.xz : (1.0 - abs(d.zx)) * vec2(d.x >= 0.0 ? 1.0 : -1.0, d.z >= 0.0 ? 1.0 : -1.0); return clamp(o * 0.5 + 0.5, 0.5 / ${OS}.0, 1.0 - 0.5 / ${OS}.0); }
  vec4 octC(vec3 d, float r) { vec2 u = octU(d); float l = r < 0.5 ? clamp((r - 0.05) / 0.15, 0.0, 3.0) : 3.0 + min((r - 0.5) * 4.0, 2.0), a = min(floor(l), 4.0); return vec4(mix(octT(u, a), octT(u, a + 1.0), l - a), 1.0); }`)
    .replace("textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 )", "vec4( octT( octU( envMapRotation * worldNormal ), 5.0 ), 1.0 )").replace("textureCubeUV( envMap, envMapRotation * reflectVec, roughness )", "octC( envMapRotation * reflectVec, roughness )");
  THREE.MeshStandardMaterial.prototype.onBeforeCompile = (q) => { q.uniforms.octA = OCT; }; }
const bakeOct = (gl: THREE.WebGLRenderer, pm: THREE.Texture) => { if (OCT.value) return;
  const h = (pm.image as any).height as number, mip = Math.log2(h) - 2, rt = new THREE.WebGLRenderTarget(OS * 6, OS, { type: THREE.FloatType, depthBuffer: false });
  const m = new THREE.ShaderMaterial({ uniforms: { e: { value: pm } }, toneMapped: false, depthTest: false, defines: { ENVMAP_TYPE_CUBE_UV: "", CUBEUV_TEXEL_WIDTH: String(1 / (3 * Math.max(2 ** mip, 112))), CUBEUV_TEXEL_HEIGHT: String(1 / h), CUBEUV_MAX_MIP: `${mip}.0` }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `#include <common>
#include <cube_uv_reflection_fragment>
uniform sampler2D e; varying vec2 u; void main(){ float a = floor(u.x * 6.0); vec2 o = vec2(fract(u.x * 6.0), u.y) * 2.0 - 1.0; vec3 d = vec3(o.x, 1.0 - abs(o.x) - abs(o.y), o.y); if (d.y < 0.0) { vec2 s = vec2(d.x >= 0.0 ? 1.0 : -1.0, d.z >= 0.0 ? 1.0 : -1.0); d.xz = (1.0 - abs(d.zx)) * s; }
float r = ${OL.slice(0, 5).map((x, i) => `a < ${i}.5 ? ${x.toFixed(2)} : `).join("")}1.0; gl_FragColor = vec4(textureCubeUV(e, normalize(d), r).rgb, 1.0); }` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(); q.frustumCulled = false; sc.add(q); gl.setRenderTarget(rt); gl.render(sc, new THREE.Camera()); const d = new Float32Array(OS * 6 * OS * 4); gl.readRenderTargetPixels(rt, 0, 0, OS * 6, OS, d); gl.setRenderTarget(null); rt.dispose(); m.dispose();
  const hd = new Uint16Array(d.length); for (let i = 0; i < d.length; i++) hd[i] = THREE.DataUtils.toHalfFloat(Math.min(d[i], 60000)); const t = new THREE.DataTexture(hd, OS * 6, OS, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; OCT.value = t; };
// дешёвый блеск вместо второго прохода с отражениями
const sheen = (m: THREE.MeshBasicMaterial, k: number) => { if (!k) return m; m.onBeforeCompile = (q) => { q.uniforms.uK = { value: k };
  q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vN; varying vec3 vV;").replace("#include <project_vertex>", "#include <project_vertex>\nvN = normalMatrix * normal; vV = -mvPosition.xyz;");
  q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uK; varying vec3 vN; varying vec3 vV;").replace("#include <opaque_fragment>", "vec3 nn = normalize(vN), vv = normalize(vV); if (dot(nn, vv) < 0.0) nn = -nn; float fr = pow(1.0 - max(dot(nn, vv), 0.0), 4.0), hl = pow(max(dot(nn, normalize(vv + vec3(0.42, 0.72, 0.62))), 0.0), 70.0);\noutgoingLight += uK * (outgoingLight * 0.40 + vec3(1.0, 0.97, 0.93) * (0.012 + 0.24 * fr + 0.30 * hl));\n#include <opaque_fragment>"); }; m.customProgramCacheKey = () => "sheen"; return m; };
// сглаживание краёв одним проходом (вместо медленного 4-кратного)
const FXAA: React.FC = () => {
  const { gl, scene, camera } = useThree(), o = useMemo(() => { const s = new THREE.Vector2(); gl.getDrawingBufferSize(s); const t = new THREE.FramebufferTexture(s.x, s.y); t.minFilter = t.magFilter = THREE.LinearFilter;
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: t }, px: { value: new THREE.Vector2(1 / s.x, 1 / s.y) } }, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader: `uniform sampler2D t; uniform vec2 px; varying vec2 u; float L(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
vec4 G(vec3 c){ float y = dot(c, vec3(0.213, 0.715, 0.072)); return vec4((mix(vec3(y), c, 1.12) - 0.5) * 1.03 + 0.5, 1.0); }
void main(){ vec3 M = texture2D(t, u).rgb; float m = L(M), a = L(texture2D(t, u + vec2(-1.,-1.)*px).rgb), b = L(texture2D(t, u + vec2(1.,-1.)*px).rgb), c = L(texture2D(t, u + vec2(-1.,1.)*px).rgb), d = L(texture2D(t, u + vec2(1.,1.)*px).rgb); float lo = min(m, min(min(a,b),min(c,d))), hi = max(m, max(max(a,b),max(c,d)));
if (hi - lo < max(0.03, hi * 0.08)) { gl_FragColor = G(M); return; }
vec2 g = vec2(-((a+b)-(c+d)), (a+c)-(b+d)); float r = max((a+b+c+d)*0.03125, 0.0078125), k = 1.0/(min(abs(g.x),abs(g.y))+r); g = clamp(g*k, vec2(-8.0), vec2(8.0))*px;
vec3 A = 0.5*(texture2D(t, u+g*(1./3.-.5)).rgb + texture2D(t, u+g*(2./3.-.5)).rgb), B = A*0.5 + 0.25*(texture2D(t, u-g*0.5).rgb + texture2D(t, u+g*0.5).rgb); float l = L(B); gl_FragColor = G(l < lo || l > hi ? A : B); }` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; const sc = new THREE.Scene(); sc.add(q); return { t, sc, cam: new THREE.Camera() }; }, [gl]);
  useFrame(() => { gl.render(scene, camera); gl.copyFramebufferToTexture(o.t); const au = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; gl.render(o.sc, o.cam); gl.shadowMap.autoUpdate = au; }, 1);
  return null;
};
const loadKit = async (set: string, lt: string, cs: Char[]): Promise<Kit> => {
  const def = SETS[set] ?? null; await get("font", async () => { for (const [n, f] of [["Caveat", "sosedka/caveat.woff2"], ["Montserrat", "towers/fonts/Montserrat-cyrillic.woff2"]]) { const x = await new FontFace(n, `url(${staticFile(f)})`, { weight: n === "Caveat" ? "700" : "900", ...(n === "Montserrat" ? { unicodeRange: "U+0400-04FF" } : {}) }).load(); (document.fonts as any).add(x); } return 1; });
  if (set === "hall") await Promise.all([0, 1, 2, 3, 4, 5].map(async (i) => { const f = `sosedka/photo${i}.jpg`; PH[f] = await tex(f, true); }));
  const props2 = def?.p2 ? await get("props2", () => gltf(MT + "props")) : null;
  const [env, props, blob, ...as] = await Promise.all([get("env", async () => { const e = await new RGBELoader().loadAsync(staticFile(D + "env.hdr")); e.mapping = THREE.EquirectangularReflectionMapping; return e; }), get("props", () => gltf("props")), blobTex(), ...cs.map((c) => get("c:" + c, () => gltf(c)))]);
  const room = def && (await get("r:" + set + lt, async () => {
    const r = (await get("g:" + def.glb, () => gltf(def.glb))).clone(true), ms: THREE.Mesh[] = []; r.traverse((q) => { if ((q as THREE.Mesh).isMesh) ms.push(q as THREE.Mesh); });
    for (const m of ms) { const b = def.tx[m.name] ?? def.tx["*"], t = await tex((DIR[def.glb] ?? D) + b + (ISO.has(def.glb) ? "" : "_" + lt) + ".jpg", false); m.material = sheen(new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), m.name === "shell" || m.name === "win" ? 0 : lt === "day" ? 1 : 0.22); }
    return r; }));
  return { def, room, env, props, props2, blob, actors: Object.fromEntries(cs.map((c, i) => [c, as[i]])) as any };
};
// ---------- кадр ----------
export type Key = { t: number; p: V3; l: V3; f?: number };
export type Shot = { a: number; b: number; set: string; lt?: string; cam: Key[]; w: (t: number) => { as: Act[]; x?: React.ReactNode }; S?: (t: number) => SetP; ov?: (t: number) => React.ReactNode; place?: string; clock?: number; L?: Partial<Lt> | ((t: number) => Partial<Lt>); dim?: (t: number) => string; noBlob?: boolean; shake?: number };
export const camAt = (C: Key[], t: number) => {
  let i = 0; while (i < C.length - 2 && t > C[i + 1].t) i++; const a = C[i], b = C[Math.min(i + 1, C.length - 1)], dt = b.t - a.t, fast = dt < 0.85, u = dt <= 0 ? 0 : cl(t, a.t, b.t), k = fast ? ss(t, a.t, b.t) : mix(u, u * u * (3 - 2 * u), 0.6);
  return { p: m3(a.p, b.p, k), l: m3(a.l, b.l, k), f: mix(a.f ?? 36, b.f ?? 36, k), blur: fast && dt > 0 ? Math.sin(u * PI) : 0 };
};
const Inner: React.FC<{ s: Shot; t: number; k: Kit }> = ({ s, t, k }) => {
  const { scene, camera, gl } = useThree(), lt = s.lt ?? "day", L = { ...(k.def?.lt[lt] ?? DAY), ...(typeof s.L === "function" ? s.L(t) : s.L) }, w = actsAt(s, t), sp = s.S?.(t) ?? {};
  const pm = useMemo(() => { const g = new THREE.PMREMGenerator(gl), r = g.fromEquirectangular(k.env).texture; g.dispose(); bakeOct(gl, r); return r; }, [gl]);
  const dim = s.dim?.(t);
  useLayoutEffect(() => {
    gl.localClippingEnabled = true; scene.environment = pm; scene.environmentRotation.set(0, PI / 2, 0); scene.environmentIntensity = L.env; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = L.ex ?? 0.95;
    const c = camAt(s.cam, t), p = camera as THREE.PerspectiveCamera, q = s.shake ?? 0; p.position.set(c.p[0] + Math.sin(t * 0.9) * 0.008 + Math.sin(t * 41) * q, c.p[1] + Math.sin(t * 1.3) * 0.006 + Math.cos(t * 37) * q, c.p[2]); p.lookAt(...c.l); p.fov = c.f; p.near = 0.05; p.far = 90; p.updateProjectionMatrix();
    k.room?.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || o.userData.gloss) return; const n = m.name; m.visible = !(sp.hide ?? []).includes(n); (m.material as THREE.MeshBasicMaterial).color.set(sp.tint?.[n] ?? dim ?? "#ffffff");
      const v = k.def!.piv?.[n]; if (v) { const an = sp.open?.[n] ?? 0; m.rotation.set(0, an, 0); const co = Math.cos(an), si = Math.sin(an); m.position.set(v[0] - (v[0] * co + v[1] * si), 0, v[1] - (-v[0] * si + v[1] * co)); } });
  });
  const H = k.def?.sh ?? 3.4, fl = k.def?.floor ?? 0;
  return <PropCtx.Provider value={{ props: k.props, props2: k.props2, blob: k.blob, actors: k.actors }}>
    <color attach="background" args={[L.bg]} />
    <directionalLight position={L.sun} intensity={L.si} color={L.sc} castShadow shadow-mapSize={[1536, 1536]} shadow-bias={-0.0005} shadow-normalBias={0.02} shadow-radius={5} shadow-camera-left={-H - 1} shadow-camera-right={H + 1} shadow-camera-top={H} shadow-camera-bottom={-H} />
    {L.rim && <directionalLight position={L.rim} intensity={L.ri} color={L.rc} />}{(L.pl ?? []).map((q, i) => <pointLight key={i} position={q.p} color={q.c} intensity={q.i} decay={1.6} />)}
    {k.room && <primitive object={k.room} />}
    {w.as.filter((a) => !a.ghost).map((a) => <Actor key={a.id ?? a.c} a={a} t={t} src={k.actors[a.c]} />)}
    {!s.noBlob && w.as.filter((a) => !a.lie && !a.ghost && a.seat === undefined).map((a) => <mesh key={"b" + (a.id ?? a.c)} rotation={[-PI / 2, 0, 0]} position={[a.p[0], (a.y ?? 0) + 0.006 + (fl === 0 && !a.y ? 0.004 : 0), a.p[1]]}><planeGeometry args={[1.05 * W(a.c), 0.92 * W(a.c)]} /><meshBasicMaterial map={k.blob} transparent opacity={0.55} depthWrite={false} toneMapped={false} /></mesh>)}
    {w.x}
    {k.def && <mesh rotation={[-PI / 2, 0, 0]} position={[0, fl + 0.045, 0.2]} receiveShadow><planeGeometry args={[14, 9]} /><shadowMaterial transparent opacity={lt === "day" ? 0.26 : 0.34} color="#3a1838" depthWrite={false} /></mesh>}
  </PropCtx.Provider>;
};
export const View: React.FC<{ s: Shot; t: number; dpr?: number; aa?: boolean; onKit?: () => void }> = ({ s, t, dpr = 1, aa = false }) => {
  const { width, height } = useVideoConfig(), [k, setK] = useState<Kit | null>(null), [h] = useState(() => delayRender("место " + s.set, { timeoutInMilliseconds: 230000 }));
  const cs = useMemo(() => { const S = new Set<Char>(); for (let u = s.a - 0.1; u <= s.b + 0.1; u += 0.2) s.w(u).as.forEach((a) => S.add(a.c)); return [...S]; }, [s]);
  useEffect(() => { loadKit(s.set, s.lt ?? "day", cs).then(setK).catch(cancelRender); }, []);
  useEffect(() => { if (k) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [k, h]);
  const b = camAt(s.cam, t).blur;
  return <AbsoluteFill style={{ filter: b > 0.05 ? `blur(${(b * 5).toFixed(1)}px)` : undefined }}>{k && <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFShadowMap }} dpr={dpr} gl={{ antialias: aa }} camera={{ fov: 38, near: 0.05, far: 90 }}><Inner s={s} t={t} k={k} /><FXAA /></ThreeCanvas>}</AbsoluteFill>;
};

// ---------- движение ----------
export const go = (t: number, pts: V2[], a: number, b: number, r0?: number, r1?: number, step = 0.5) => {
  const d = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), S = d.reduce((x, y) => x + y, 0), u = cl(t, a, b), e = Math.min(0.28, 0.5), v = 1 / (1 - e), s = S * (u < e ? (v * u * u) / (2 * e) : u > 1 - e ? 1 - (v * (1 - u) * (1 - u)) / (2 * e) : v * (u - e / 2));
  const at = (q: number): V2 => { let i = 0, r = Math.max(0, Math.min(S, q)); while (i < d.length - 1 && r > d[i]) { r -= d[i]; i++; } const k = d[i] ? r / d[i] : 0; return [mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)]; };
  let x = 0, z = 0; for (let i = -3; i <= 3; i++) { const q = at(s + i * 0.09); x += q[0] / 7; z += q[1] / 7; }
  if (s < 0.27 || s > S - 0.27) { const q = at(s), k = Math.min(1, Math.min(s, S - s) / 0.27); x = mix(q[0], x, k); z = mix(q[1], z, k); }
  const A = at(s - 0.18), B = at(s + 0.18), dir = Math.atan2(B[0] - A[0], B[1] - A[1]), near = (r: number, to: number) => r + Math.round((to - r) / (2 * PI)) * 2 * PI;
  const h0 = r0 === undefined ? 1 : ss(t, a - 0.35, a + 0.3), h1 = r1 === undefined ? 0 : ss(t, b - 0.35, b + 0.4); let ry = h0 < 1 ? mix(near(r0!, dir), dir, h0) : dir; if (h1 > 0) ry = mix(ry, near(r1!, ry), h1);
  const mv = ss(t, a, a + 0.25) * (1 - ss(t, b - 0.3, b)); return { p: [x, z] as V2, ry, ph: (s / step) * PI, st: mv };
};
export const turn = (t: number, r0: number, r1: number, a: number, b: number) => mix(r0, r1, ss(t, a, b));
export const blink = (t: number, k = 0) => { const T = 2.7 + (k % 3) * 0.5, u = (t + k * 0.9) % T; return u < 0.18 ? 1 - Math.abs(u - 0.09) / 0.09 : 0; };
// рот во время реплики; rest — в паузе
export const say = (t: number, sp: [number, number][], rest = "smile") => { for (const [a, b] of sp) if (t >= a && t < b) { const u = Math.floor((t - a) * 7.5); return ["open", "o", "open", "flat", "open", "smile", "o", "open", "flat"][(u * 5 + Math.floor(a)) % 9]; } return rest; };
export const swing = (t: number, m: { ph: number; st: number }, w = 1): { hl: Hand; hr: Hand } => { const s = Math.sin(m.ph) * 0.12 * m.st; return { hl: { p: [-0.45 * w, 0.6, 0.08 + s] }, hr: { p: [0.45 * w, 0.6, 0.08 - s] } }; };
export const H = (o: Partial<Act> & { t: number }): Act => ({ c: "hero", p: [0, 0], shut: blink(o.t, 1), ...o });
export const A = (o: Partial<Act> & { t: number }): Act => ({ c: "alisa", p: [0, 0], shut: blink(o.t, 2), mouth: "smile", ...o });
export const who = (c: Char, k: number, o: Partial<Act> & { t: number }): Act => ({ c, p: [0, 0], shut: blink(o.t, k), ...o });
// плавность: руки, повороты и высота усредняются по соседним мгновениям, поэтому ничего не «прыгает»
const SM = [-0.1, -0.05, 0, 0.05, 0.1], SW = [0.12, 0.22, 0.32, 0.22, 0.12];
export const actsAt = (s: Shot, t: number) => {
  const w = s.w(t), n = SM.map((d) => (d === 0 ? w.as : s.w(Math.min(s.b - 1e-3, Math.max(s.a, t + d))).as));
  const as = w.as.map((a) => { const q = n.map((l) => l.find((b) => (b.id ?? b.c) === (a.id ?? a.c)) ?? a); if (q.some((b) => (b.seat === undefined) !== (a.seat === undefined) || b.lie !== a.lie)) return a;
    const avg = (f: (b: Act) => number) => q.reduce((v, b, i) => v + f(b) * SW[i], 0), av = (f: (b: Act) => V3 | undefined): V3 | undefined => { const c = f(a); return c && ([0, 1, 2].map((k) => avg((b) => (f(b) ?? c)[k])) as V3); };
    const o: Act = { ...a, ry: avg((b) => b.ry ?? 0) }; for (const h of ["hl", "hr"] as const) { const x = a[h] as Hand | undefined; if (x?.p) (o as any)[h] = { ...x, p: av((b) => (b[h] as Hand | undefined)?.p), r: av((b) => ((b[h] as Hand | undefined)?.r ?? [0, 0, 0]) as V3) }; }
    if (a.head) o.head = av((b) => b.head as V3); return o; });
  return { ...w, as };
};
export const hx = (a: Hand | V3, b: Hand | V3, k: number): Hand => { const A = Array.isArray(a) ? { p: a } : a, B = Array.isArray(b) ? { p: b } : b; return { p: m3(A.p!, B.p!, k), r: m3(A.r ?? [0, 0, 0], B.r ?? [0, 0, 0], k), g: k > 0.5 ? B.g : A.g }; };
// мировая точка → положение кисти в осях персонажа
export const loc = (a: { p: V2; ry?: number; y?: number }, w: V3): V3 => { const c = Math.cos(a.ry ?? 0), s = Math.sin(a.ry ?? 0), dx = w[0] - a.p[0], dz = w[2] - a.p[1]; return [dx * c - dz * s, w[1] - (a.y ?? 0), dx * s + dz * c]; };
