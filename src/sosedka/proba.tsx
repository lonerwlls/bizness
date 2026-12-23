// Проба «Краш — соседка по квартире», 10 с: утро, кухня, чемодан. Свет кухни посчитан в Blender (src/blender/kitchen.py), герои — src/blender/people.py
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig, cancelRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
type V3 = [number, number, number];
const D = "sosedka/3d/";
const cl = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ss = (t: number, a: number, b: number) => { const u = cl(t, a, b); return u * u * u * (u * (u * 6 - 15) + 10); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const m3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// ---------- загрузка ----------
type Kit = { hero: THREE.Object3D; alisa: THREE.Object3D; box: THREE.Object3D; room: THREE.Object3D; env: THREE.DataTexture };
let kit: Promise<Kit> | null = null;
const load = () => (kit ??= (async () => {
  const g = new GLTFLoader(), f = async (n: string) => (await g.loadAsync(staticFile(D + n + ".glb"))).scene;
  const [hero, alisa, box, room, env] = await Promise.all([f("hero"), f("alisa"), f("case"), f("kitchen"), new RGBELoader().loadAsync(staticFile(D + "env.hdr"))]);
  env.mapping = THREE.EquirectangularReflectionMapping;
  for (const k of ["shell", "furn", "props"]) {
    const t = await new THREE.TextureLoader().loadAsync(staticFile(D + k + ".jpg")); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = room.getObjectByName(k) as THREE.Mesh; m.material = new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
    // тонкий живой блеск поверх запечённого света
    if (k !== "shell") { const s = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: "#000", roughness: 0.22, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, envMapIntensity: 0.12 })); m.add(s); }
  }
  for (const o of [hero, alisa, box]) o.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { hero, alisa, box, room, env };
})());

// ---------- герой: положение, руки, лицо ----------
type Hand = { p: V3; r?: V3 };
type Pose = { p: V3; ry: number; lean?: V3; head?: V3; gaze?: [number, number]; eye?: number; shut?: number; brow?: number; browIn?: number; mouth: string; hl: Hand; hr: Hand; step?: number; stride?: number; breath?: number; squash?: number };
const apply = (root: THREE.Object3D, N: string, q: Pose, t: number) => {
  const g = (n: string) => root.getObjectByName(N + n)!;
  const r = g("root"); r.position.set(...q.p); r.rotation.set(0, q.ry, 0);
  const st = q.stride ?? 0, ph = q.step ?? 0, bob = Math.abs(Math.sin(ph)) * 0.035 * st, br = Math.sin(t * 2.1 + (q.breath ?? 0)) * 0.006, sq = q.squash ?? 0;
  const b = g("body"); b.position.set(0, bob, 0); b.rotation.set(q.lean?.[0] ?? 0, q.lean?.[1] ?? 0, (q.lean?.[2] ?? 0) + Math.sin(ph) * 0.045 * st); b.scale.set(1 + sq * 0.5, 1 + br - sq, 1 + sq * 0.5);
  g("head").rotation.set(...(q.head ?? [0, 0, 0]));
  for (const [s, k] of [["L", 0], ["R", Math.PI]] as const) {
    const f = g("foot" + s), c = Math.cos(ph + k), l = Math.max(0, -Math.sin(ph + k));
    f.position.y = 0.05 + l * 0.09 * st; f.position.z = 0.2 + c * 0.13 * st + 0.07 * (1 - st); f.rotation.x = -l * 0.35 * st;
    const e = g("eye" + s), z = g("shut" + s), sh = q.shut ?? 0, w = q.eye ?? 1; e.visible = sh < 0.75; z.visible = !e.visible; e.scale.set(w, w * (1 - sh * 0.75), w);
    g("pup" + s).position.set((q.gaze?.[0] ?? 0) * 0.036, (q.gaze?.[1] ?? 0) * 0.036, 0);
    const bw = g("brow" + s); bw.position.y = 0.2 + (q.brow ?? 0) * 0.04; bw.rotation.z = (s === "L" ? 1 : -1) * (q.browIn ?? 0);
    const h = g("hand" + s), H = s === "L" ? q.hl : q.hr; h.position.set(H.p[0], H.p[1] + bob + br * 0.5, H.p[2]); h.rotation.set(...(H.r ?? [0, 0, 0]));
  }
  for (const n of ["smile", "smirk", "flat", "o", "open"]) g("m_" + n).visible = n === q.mouth;
};
const blink = (t: number, at: number[]) => Math.max(0, ...at.map((a) => 1 - Math.abs(t - a) / 0.09));

// ---------- режиссура ----------
export const DUR = 10;
const FL = 0.042; // верх ковра
const T = { walk: 2.35, see: 2.7, her: 3.2, him: 5.3, drop: 5.75, two: 7.1, look: 7.55, hide: 8.35 };
// путь героя: из ванной через дверь на ковёр
const PATH: [number, number][] = [[-2.13, -3.35], [-2.13, -2.2], [-1.12, -0.5]];
const heroPose = (t: number): Pose => {
  const L1 = 1.15, L2 = Math.hypot(1.01, 1.7), S = L1 + L2, u = cl(t, 0, T.walk), e = u < 0.75 ? u * 1.143 : 0.857 + (1 - Math.pow(1 - (u - 0.75) / 0.25, 2)) * 0.143, s = e * S;
  const k = cl(s, 0, L1), k2 = cl(s, L1, S), x = s < L1 ? PATH[0][0] : mix(PATH[1][0], PATH[2][0], k2), z = s < L1 ? mix(PATH[0][1], PATH[1][1], k) : mix(PATH[1][1], PATH[2][1], k2);
  const turn = ss(s, L1 - 0.35, L1 + 0.35) * 0.54, stop = ss(t, T.walk - 0.3, T.walk + 0.05), face = ss(t, T.see, T.see + 0.45);
  const wide = ss(t, T.him + 0.15, T.him + 0.35), low = ss(t, T.drop, T.drop + 0.4), hide = ss(t, T.hide, T.hide + 0.35), dn = ss(t, T.look + 0.35, T.look + 0.55) * (1 - ss(t, T.hide + 0.5, T.hide + 0.75));
  const scrub = Math.sin(t * 19) * 0.03 * (1 - ss(t, T.see + 0.1, T.see + 0.4)), jump = Math.sin(cl(t, T.him + 0.12, T.him + 0.5) * Math.PI);
  const sleepy = 0.42 * (1 - ss(t, T.see + 0.1, T.see + 0.3));
  let hr: V3 = m3([0.31 + scrub, 1.03, 0.47], [0.5, 0.62, 0.3], low), hl: V3 = m3([-0.4, 0.52 + Math.sin(s * 9) * 0.03 * (1 - stop), 0.12 + Math.sin(s * 9) * 0.1 * (1 - stop)], [-0.47, 0.6, 0.2], wide);
  hl = m3(hl, [-0.13, 0.5, 0.42], hide); hr = m3(hr, [0.17, 0.56, 0.45], hide);
  return {
    p: [x, FL * ss(z, -1.15, -0.8) + jump * 0.09, z], ry: mix(turn * (1), 1.02, face), lean: [mix(0.05, 0, stop) - wide * 0.05 + hide * 0.06, 0, 0], head: [0.05 - wide * 0.05 + dn * 0.2, face * 0.1, Math.sin(t * 2.4) * 0.03 * (1 - face)],
    gaze: [mix(0, 0.35, face), -dn * 0.9], eye: 1 + wide * 0.16, shut: Math.max(sleepy, blink(t, [1.1, 5.35, 6.9, 9.3])), brow: -0.4 * (sleepy / 0.42) + wide * 1.1 + 0.3 * face, browIn: wide * 0.25,
    mouth: t < T.see ? "flat" : t < T.him + 0.2 ? "o" : t < T.hide + 0.55 ? "open" : "smile", hl: { p: hl, r: [hide * -0.2, hide * 0.3, hide * -1.2] }, hr: { p: hr, r: [0, 0, mix(0.12, -0.3, low) + hide * 1.1] },
    step: (s / 0.52) * Math.PI, stride: 1 - stop, squash: Math.sin(cl(t, T.him + 0.5, T.him + 0.75) * Math.PI) * 0.05,
  };
};
const herPose = (t: number): Pose => {
  const dn = ss(t, T.look, T.look + 0.2) * (1 - ss(t, T.hide - 0.1, T.hide + 0.15)), gig = ss(t, T.hide, T.hide + 0.2), tilt = ss(t, T.her + 0.2, T.her + 0.7), up = ss(t, T.her + 0.1, T.her + 0.5);
  const lau = Math.sin(t * 15) * 0.012 * gig;
  return {
    p: [0.42, FL, -0.42], ry: -0.86, lean: [gig * 0.05, 0, tilt * -0.04], head: [dn * 0.16 - gig * 0.06 + lau, 0.12, tilt * 0.1], gaze: [-0.3, -dn * 0.95], eye: 1, shut: t > T.hide + 0.2 ? 1 : blink(t, [2.2, 4.35, 7.3]),
    brow: 0.25 + tilt * 0.45, browIn: 0.12, mouth: t > T.hide ? "open" : dn > 0.5 ? "o" : "smirk", hl: { p: [-0.46, mix(0.62, 0.86, up) + lau, 0.3], r: [0, 0.35, 0.08] }, hr: { p: [0.62, 0.945, -0.05], r: [0, 0, 0] }, breath: 2, squash: 0,
  };
};
type Key = { t: number; p: V3; l: V3; f: number };
const CAM: Key[] = [
  { t: 0, p: [-0.75, 1.3, 1.55], l: [-2.05, 1.05, -2.4], f: 35 }, { t: 2.45, p: [-0.25, 1.22, 1.5], l: [-1.3, 1.08, -0.8], f: 34 },
  { t: 3.05, p: [-0.3, 1.2, 1.75], l: [0.68, 1.02, -0.45], f: 38 }, { t: 4.95, p: [-0.2, 1.22, 1.35], l: [0.53, 1.12, -0.43], f: 37 },
  { t: 5.35, p: [0.1, 1.2, 0.95], l: [-1.09, 1.12, -0.49], f: 36 }, { t: 6.85, p: [-0.07, 1.2, 0.74], l: [-1.1, 1.15, -0.49], f: 36 },
  { t: 7.45, p: [-0.4, 1.32, 2.85], l: [-0.42, 0.92, -0.6], f: 40 }, { t: 10, p: [-0.4, 1.24, 2.45], l: [-0.42, 0.95, -0.6], f: 39 },
];
const camAt = (t: number) => {
  let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1], fast = b.t - a.t < 0.8, k = fast ? ss(t, a.t, b.t) : cl(t, a.t, b.t);
  return { p: m3(a.p, b.p, k), l: m3(a.l, b.l, k), f: mix(a.f, b.f, k), blur: fast ? Math.sin(cl(t, a.t, b.t) * Math.PI) : 0 };
};

const Scene: React.FC<{ k: Kit; t: number }> = ({ k, t }) => {
  const { scene, camera, gl } = useThree();
  const pm = useMemo(() => { const g = new THREE.PMREMGenerator(gl), r = g.fromEquirectangular(k.env).texture; g.dispose(); return r; }, [gl, k]);
  useLayoutEffect(() => {
    scene.environment = pm; scene.environmentRotation.set(0, Math.PI / 2, 0); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95;
    const c = camAt(t), p = camera as THREE.PerspectiveCamera; p.position.set(c.p[0] + Math.sin(t * 0.9) * 0.008, c.p[1] + Math.sin(t * 1.3) * 0.006, c.p[2]); p.lookAt(...c.l); p.fov = c.f; p.updateProjectionMatrix();
    k.hero.visible = t < 2.88 || t > 5.03; // в её крупном плане он за кадром
    apply(k.hero, "h_", heroPose(t), t); apply(k.alisa, "a_", herPose(t), t);
    const op = ss(t, T.him + 0.15, T.him + 0.3), fo = k.hero.getObjectByName("h_foam")!; fo.scale.setScalar(mix(1, 0.62, op)); fo.position.set(0.055 * op, -0.15 - 0.075 * op, 0.32);
    const spin = t < T.her + 0.4 ? Math.sin(t * 5) * 0.15 : 0, a = cl(t, T.her + 0.45, T.him - 0.1); k.alisa.getObjectByName("a_keys")!.rotation.z = spin + (a - Math.sin(a * Math.PI * 2) / (Math.PI * 4)) * Math.PI * 6 + (t > T.him ? Math.sin((t - T.him) * 8) * 0.35 * Math.exp(-(t - T.him) * 1.2) : 0);
  });
  const h = herPose(t), co = Math.cos(h.ry), si = Math.sin(h.ry), cx = 0.62, cz = 0;
  return <>
    <color attach="background" args={["#8fd0ff"]} />
    <directionalLight position={[2.2, 3.4, 1.6]} intensity={2.3} color="#ffe6c4" castShadow shadow-mapSize={[1536, 1536]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={5} shadow-camera-left={-3.2} shadow-camera-right={3.2} shadow-camera-top={3.2} shadow-camera-bottom={-3.2} />
    <directionalLight position={[1.6, 2.2, -4]} intensity={1.9} color="#ffd9a0" />
    <primitive object={k.room} /><primitive object={k.hero} /><primitive object={k.alisa} />
    <group position={[h.p[0] + cx * co + cz * si, h.p[1], h.p[2] - cx * si + cz * co]} rotation={[0, h.ry, 0]}><primitive object={k.box} /></group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FL + 0.002, 0.2]} receiveShadow><planeGeometry args={[6.2, 5.2]} /><shadowMaterial transparent opacity={0.3} color="#3a1838" depthWrite={false} /></mesh>
  </>;
};
export const Proba: React.FC = () => {
  const t = useCurrentFrame() / 30, { width, height } = useVideoConfig(), [k, setK] = useState<Kit | null>(null), [h] = useState(() => delayRender("модели", { timeoutInMilliseconds: 200000 }));
  useEffect(() => { load().then((x) => setK(x)).catch(cancelRender); }, []);
  useEffect(() => { if (k) { const id = requestAnimationFrame(() => continueRender(h)); return () => cancelAnimationFrame(id); } }, [k, h]);
  const b = camAt(t).blur;
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ filter: `saturate(1.12) contrast(1.03)${b > 0.05 ? ` blur(${(b * 5).toFixed(1)}px)` : ""}` }}>
      {k && <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFSoftShadowMap }} dpr={1} gl={{ antialias: true }} camera={{ fov: 38, near: 0.05, far: 60 }}><Scene k={k} t={t} /></ThreeCanvas>}
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 72% 8%, rgba(255,226,170,.20), transparent 55%)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 62%, rgba(50,15,60,.30))" }} />
  </AbsoluteFill>;
};
