// «Wie lange überlebst du auf Io?» — общие 3D-вещи: текстуры NASA, планеты, звёзды, поверхность Io, извержение, перчатки, телефон, посадочный модуль, корабль.
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";
import { Phone3D, V, fbm, hash } from "../venus10/kit3d";

export { V, hash, fbm };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (a: number, b: number, x: number) => { const t = c01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rnd = (i: number, k: number) => hash(i * 1.37 + 0.11, k * 2.71 + 0.53);

// ---------- текстуры (NASA / Solar System Scope) ----------
const FILES = ["io.jpg", "jupiter.jpg", "moon.jpg", "earth.jpg", "stars.jpg"];
const TX: Record<string, THREE.Texture> = {};
const font = new FontFace("IceMont", `url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2")`, { weight: "100 900" });
const ready = Promise.all([...FILES.map((file) => new Promise<void>((res) => {
  new THREE.TextureLoader().load(staticFile(`io/tex/${file}`), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; TX[file] = t; res(); }, undefined, () => res());
})), font.load().then((ff) => { document.fonts.add(ff); })]);
let fontOk = false; ready.then(() => { fontOk = true; });
export const tx = (f: string) => TX[f];
export const Ready: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const [ok, setOk] = useState(fontOk && FILES.every((x) => TX[x]));
  const [h] = useState(() => (ok ? null : delayRender("io-tex")));
  useEffect(() => { if (!ok) ready.then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const t = setTimeout(() => continueRender(h), 50); return () => clearTimeout(t); } }, [ok, h]);
  const { advance } = useThree();
  useEffect(() => { if (ok) advance(performance.now()); }, [ok, advance, f]);
  return ok ? <>{children}</> : null;
};

// ---------- камера ----------
export const Cam: React.FC<{ pos: THREE.Vector3; look: THREE.Vector3; fov?: number; roll?: number; near?: number; far?: number }> = ({ pos, look, fov = 50, roll = 0, near = 0.05, far = 30000 }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.copy(pos);
  const fwd = look.clone().sub(pos).normalize();
  c.up.set(0, 1, 0).applyAxisAngle(fwd, roll);
  c.lookAt(look);
  if (c.fov !== fov || c.near !== near || c.far !== far) { c.fov = fov; c.near = near; c.far = far; c.updateProjectionMatrix(); }
  c.updateMatrixWorld(true);
  return null;
};
export const OnCam: React.FC<{ offset: THREE.Vector3; rot?: [number, number, number]; children: React.ReactNode }> = ({ offset, rot = [0, 0, 0], children }) => {
  const { camera } = useThree();
  const p = camera.localToWorld(offset.clone());
  const q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  return <group position={p} quaternion={q}>{children}</group>;
};

export const camPoint = (pos: THREE.Vector3, look: THREE.Vector3, off: THREE.Vector3) => {
  const m = new THREE.Matrix4().lookAt(pos, look, V(0, 1, 0));
  return off.clone().applyMatrix4(m).add(pos);
};
// ---------- космос ----------
export const StarSky: React.FC<{ r?: number; center?: THREE.Vector3; k?: number }> = ({ r = 20000, center = V(0, 0, 0), k = 0.55 }) => (
  <mesh position={center} frustumCulled={false} renderOrder={-10}>
    <sphereGeometry args={[r, 48, 24]} />
    <meshBasicMaterial map={tx("stars.jpg")} color={new THREE.Color(k, k, k)} side={THREE.BackSide} depthWrite={false} fog={false} />
  </mesh>
);
const atmo = (c: string, k: number) => new THREE.ShaderMaterial({
  transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false,
  uniforms: { c: { value: new THREE.Color(c) }, k: { value: k } },
  vertexShader: "varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
  fragmentShader: "uniform vec3 c; uniform float k; varying vec3 n; varying vec3 v; void main(){ float a=pow(1.0-abs(dot(n,v)),3.0); gl_FragColor=vec4(c*a*k,a); }",
});
const ATM_J = atmo("#e8c79a", 0.9), ATM_E = atmo("#7fb5ff", 1.6);
export const Planet: React.FC<{ map: string; pos?: THREE.Vector3; r?: number; spin?: number; tilt?: number; glow?: "j" | "e"; emissive?: number; seg?: number; opacity?: number }> = ({ map, pos = V(0, 0, 0), r = 1, spin = 0, tilt = 0, glow, emissive = 0, seg = 128, opacity = 1 }) => (
  <group position={pos}>
    <mesh rotation={[tilt, spin, 0]} scale={r}>
      <sphereGeometry args={[1, seg, seg / 2]} />
      <meshStandardMaterial key={opacity < 1 ? "t" : "o"} map={tx(map)} roughness={0.95} metalness={0} emissiveMap={tx(map)} emissive="#ffffff" emissiveIntensity={emissive} transparent={opacity < 1} opacity={opacity} depthWrite={opacity > 0.5} fog={false} />
    </mesh>
    {glow && <mesh scale={r * 1.035} material={glow === "j" ? ATM_J : ATM_E}><sphereGeometry args={[1, 64, 32]} /></mesh>}
  </group>
);
// длина/широта → точка на сфере (как в SphereGeometry three.js, долгота 0 = центр карты)
export const onSphere = (lat: number, lon: number, r = 1) => {
  const la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
  return V(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r);
};
export const SunDisc: React.FC<{ pos: THREE.Vector3; s?: number }> = ({ pos, s = 1 }) => (
  <>
    <sprite position={pos} scale={s * 6}><spriteMaterial map={glowTex()} color="#fff6e0" transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>
    <sprite position={pos} scale={s * 1.2}><spriteMaterial map={glowTex()} color="#ffffff" transparent depthWrite={false} fog={false} /></sprite>
  </>
);

// ---------- нарисованные текстуры ----------
const memo: Record<string, THREE.Texture> = {};
export const ctex = (k: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = true) => {
  if (memo[k]) return memo[k];
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return (memo[k] = t);
};
export const glowTex = () => ctex("glow", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
// крупная карта цветов поверхности: сера, иней SO₂, красные и чёрные пятна
const sulfurBig = () => ctex("sulfurBig", 1024, 1024, (g) => {
  const S = 1024, img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S * 6, v = y / S * 6;
    const a = fbm(u + 1, v + 2), b = fbm(u * 2.3 + 7, v * 2.3 + 3), c = fbm(u * 0.7 + 13, v * 0.7 + 9);
    let r = 214, gg = 190, bb = 86; // жёлтая сера
    const mixc = (t: number, R: number, G: number, B: number) => { r = r + (R - r) * t; gg = gg + (G - gg) * t; bb = bb + (B - bb) * t; };
    mixc(sm(0.45, 0.65, a) * 0.8, 196, 130, 52); // охра
    mixc(sm(0.58, 0.7, b) * 0.9, 232, 228, 214); // белый иней
    mixc(sm(0.62, 0.72, c) * 0.85, 160, 62, 38); // красная сера
    mixc(sm(0.74, 0.8, fbm(u * 3 + 31, v * 3 + 17)) * 0.95, 48, 36, 26); // тёмная лава
    const n = (hash(x, y) - 0.5) * 22;
    const i = (y * S + x) * 4; img.data[i] = r + n; img.data[i + 1] = gg + n; img.data[i + 2] = bb + n * 0.6; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
// мелкая «крошка» под ногами
const grit = () => ctex("grit", 1024, 1024, (g) => {
  g.fillStyle = "#d4bc5c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40000; i++) {
    const l = hash(i, 1); const x = hash(i, 2) * 1024, y = hash(i, 3) * 1024, s = 1 + hash(i, 4) * 4;
    g.fillStyle = l < 0.12 ? "rgba(90,70,40,0.35)" : l < 0.25 ? "rgba(240,236,220,0.35)" : l < 0.32 ? "rgba(180,90,40,0.3)" : `rgba(${190 + l * 50},${165 + l * 50},${60 + l * 40},0.35)`;
    g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill();
  }
});

// ---------- поверхность Io (1 единица = 1 м) ----------
export const ioH = (x: number, z: number) => {
  const r = Math.hypot(x, z);
  let h = (fbm(x / 120 + 4, z / 120 + 9) - 0.5) * 7 + (fbm(x / 25, z / 25) - 0.5) * 0.8;
  const m = fbm(x / 900 + 21, z / 900 + 5); // плато (столовые горы)
  h += sm(0.56, 0.6, m) * 160 * sm(700, 1300, r);
  return h;
};
const groundGeo = (() => {
  const cache: Record<string, THREE.BufferGeometry> = {};
  return (size: number, n: number, cx = 0, cz = 0) => {
    const k = `${size}_${n}_${cx}_${cz}`;
    if (cache[k]) return cache[k];
    const g = new THREE.PlaneGeometry(size, size, n, n); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, ioH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return (cache[k] = g);
  };
})();
let groundMat: THREE.MeshStandardMaterial | null = null;
export const IoGround: React.FC<{ near?: THREE.Vector3 }> = () => {
  if (!groundMat) {
    const big = sulfurBig(); big.repeat.set(3, 3);
    const det = grit();
    groundMat = new THREE.MeshStandardMaterial({ map: big, roughness: 0.95 });
    groundMat.onBeforeCompile = (sh) => {
      sh.uniforms.det = { value: det };
      sh.vertexShader = "varying vec3 vWp;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n vWp = (modelMatrix * vec4(transformed,1.0)).xyz;");
      sh.fragmentShader = "uniform sampler2D det; varying vec3 vWp;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
        vec3 d1 = texture2D(det, vWp.xz * 0.35).rgb; vec3 d2 = texture2D(det, vWp.xz * 0.045 + 0.3).rgb;
        float fade = 1.0 - smoothstep(30.0, 140.0, length(vWp - cameraPosition));
        diffuseColor.rgb *= mix(vec3(1.0), (d1 / vec3(0.80,0.72,0.42)) * 0.5 + 0.5, 0.55 * fade) * mix(vec3(1.0), (d2 / vec3(0.80,0.72,0.42)) * 0.5 + 0.5, 0.35);`);
    };
  }
  return <mesh geometry={groundGeo(6000, 300)} material={groundMat} receiveShadow />;
};
export const Rocks: React.FC<{ center: THREE.Vector3; R: number; n: number; seed?: number; jitter?: number; f?: number; r0?: number; sz?: number }> = ({ center, R, n, seed = 1, jitter = 0, f = 0, r0 = 3, sz = 1 }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), n);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) m.setColorAt(i, c.set(rnd(i + seed, 5) < 0.5 ? "#4a3a2a" : rnd(i + seed, 6) < 0.5 ? "#b89a48" : "#8a5a32"));
    m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
    return m;
  }, [n, seed]);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const a = rnd(i + seed, 1) * Math.PI * 2, r = r0 + Math.sqrt(rnd(i + seed, 2)) * R;
    const x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r;
    const s = (0.08 + rnd(i + seed, 3) ** 3 * 1.4) * sz;
    const jy = jitter * Math.abs(Math.sin(f * 0.9 + i)) * 0.05 * (1 + rnd(i, 9));
    o.position.set(x, ioH(x, z) + s * 0.25 + jy, z); o.rotation.set(rnd(i, 7) * 6, rnd(i, 8) * 6, 0); o.scale.set(s, s * 0.6, s * 0.9); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
// свет на Io: маленькое яркое Солнце + оранжевый отсвет Юпитера
export const IoLight: React.FC<{ sun?: THREE.Vector3; k?: number; jup?: number; center?: THREE.Vector3; shadows?: boolean }> = ({ sun = V(-0.6, 0.45, 0.4), k = 1, jup = 0.35, center = V(0, 0, 0), shadows }) => (
  <>
    <color attach="background" args={["#000000"]} />
    <directionalLight position={center.clone().add(sun.clone().normalize().multiplyScalar(300))} target-position={center} intensity={2.6 * k} color="#fff7ea" castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={800} />
    <hemisphereLight args={["#ffcf9a", "#3a2a18", 0.35 * jup + 0.08 * k]} />
    <ambientLight intensity={0.05} />
  </>
);

// ---------- извержение: частицы летят по параболе (вакуум, слабая тяжесть) ----------
const plumeMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { time: { value: 0 }, start: { value: -1e9 }, g: { value: 1 }, size: { value: 30 }, col1: { value: new THREE.Color("#fff2b0") }, col2: { value: new THREE.Color("#a9c4ff") }, op: { value: 1 }, scale: { value: 1 } },
  vertexShader: `attribute vec4 vel; uniform float time; uniform float start; uniform float g; uniform float size; uniform float scale; varying float vA; varying float vH;
    void main(){ float life = 2.0*vel.y/g; float t = time - vel.w; float k = floor(t/life); float age = t - k*life; float launch = time - age;
      vec3 p = position + vec3(vel.x, vel.y, vel.z)*age*scale + vec3(0.0, -0.5*g*age*age*scale, 0.0);
      float u = age/life; vA = smoothstep(0.0, 0.04, u) * (1.0 - smoothstep(0.72, 1.0, u)) * step(start, launch); vH = u;
      vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = size*(0.6 + u*1.6) * (300.0 / -mv.z); }`,
  fragmentShader: `uniform vec3 col1; uniform vec3 col2; uniform float op; varying float vA; varying float vH;
    void main(){ vec2 c = gl_PointCoord-0.5; float d = dot(c,c); if (d>0.25) discard; float a = (1.0-d*4.0); vec3 col = mix(col1, col2, smoothstep(0.1,0.6,vH)); gl_FragColor = vec4(col, a*a*vA*op*0.5); }`,
});
export const Plume: React.FC<{ pos: THREE.Vector3; time: number; start?: number; n?: number; v?: number; spread?: number; g?: number; size?: number; op?: number; col1?: string; col2?: string; seed?: number; scale?: number }> = ({ pos, time, start = -1e9, n = 4000, v = 30, spread = 0.45, g = 1, size = 30, op = 1, col1 = "#fff2b0", col2 = "#a9c4ff", seed = 1, scale = 1 }) => {
  const { geo, mat } = useMemo(() => {
    const p = new Float32Array(n * 3), vel = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const a = rnd(i + seed * 99, 1) * Math.PI * 2, th = Math.sqrt(rnd(i + seed * 99, 2)) * spread, sp = v * (0.75 + rnd(i + seed * 99, 3) * 0.3);
      vel[i * 4] = Math.cos(a) * Math.sin(th) * sp; vel[i * 4 + 1] = Math.cos(th) * sp; vel[i * 4 + 2] = Math.sin(a) * Math.sin(th) * sp;
      vel[i * 4 + 3] = -rnd(i + seed * 99, 4) * 4 * sp / g; // разброс по фазе
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(p, 3)); geo.setAttribute("vel", new THREE.BufferAttribute(vel, 4));
    return { geo, mat: plumeMat() };
  }, [n, v, spread, g, seed]);
  mat.uniforms.time.value = time; mat.uniforms.start.value = start; mat.uniforms.g.value = g; mat.uniforms.size.value = size; mat.uniforms.op.value = op; mat.uniforms.scale.value = scale;
  mat.uniforms.col1.value.set(col1); mat.uniforms.col2.value.set(col2);
  return <points geometry={geo} material={mat} position={pos} frustumCulled={false} />;
};
// светящаяся трещина
export const Fissure: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; w: number; glow: number; f: number }> = ({ a, b, w, glow, f }) => {
  const n = 24, pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n; const p = a.clone().lerp(b, t); p.x += Math.sin(t * 17 + 1) * 1.6; p.y = ioH(p.x, p.z) + 0.05; pts.push(p); }
  const len = a.distanceTo(b);
  if (glow <= 0.001) return null;
  return (
    <>
      {pts.slice(1).map((p, i) => {
        const q = pts[i], m = q.clone().add(p).multiplyScalar(0.5), d = p.clone().sub(q);
        const ww = w * (0.5 + 0.5 * Math.sin(i * 1.7 + 0.5)) * (1 - Math.abs(i / n - 0.5) * 1.2);
        return <mesh key={i} position={m} rotation={[0, Math.atan2(d.x, d.z), 0]}><boxGeometry args={[Math.max(0.05, ww), 0.12, d.length() * 1.05]} /><meshBasicMaterial color={new THREE.Color("#ff7a1a").multiplyScalar(0.6 + 0.4 * glow + 0.15 * Math.sin(f * 0.7 + i))} /></mesh>;
      })}
      <pointLight position={a.clone().lerp(b, 0.5).add(V(0, 4, 0))} intensity={glow * 40} distance={len * 1.6} decay={1.2} color="#ff8a3a" />
    </>
  );
};

// ---------- руки в перчатках скафандра (всегда обе) ----------
const SUIT = "#eef0f2", GLOVE = "#d9dde2";
export const Glove: React.FC<{ side: 1 | -1; grip?: number }> = ({ side, grip = 0 }) => (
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
// Две перчатки у камеры. l/r — смещение кисти в координатах камеры; phone — экран телефона в правой.
export const Gloves: React.FC<{ f: number; l?: THREE.Vector3; r?: THREE.Vector3; lr?: [number, number, number]; rr?: [number, number, number]; gl?: number; gr?: number; phone?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; children?: React.ReactNode }> = ({ f, l = V(-0.42, -0.52, -1.0), r = V(0.42, -0.52, -1.05), lr = [0.5, 0.3, 0.35], rr = [0.45, -0.3, -0.35], gl = 0.1, gr = 0.1, phone, children }) => {
  const bob = Math.sin(f / 20) * 0.01;
  return (
    <>
      <OnCam offset={l.clone().add(V(0, bob, 0))} rot={lr}><Glove side={1} grip={gl} /></OnCam>
      <OnCam offset={r.clone().add(V(0, bob * 1.3, 0))} rot={rr}>
        <Glove side={-1} grip={phone ? 0.75 : gr} />
        {phone && <group position={[-0.03, 0.27, 0.08]} rotation={[-0.1, 0.1, 0.06]} scale={0.62}><Phone3D draw={phone} f={f} /></group>}
        {children}
      </OnCam>
    </>
  );
};
// ботинки скафандра под камерой
export const Boots: React.FC<{ pos: THREE.Vector3; yaw: number; lift?: [number, number]; spread?: number }> = ({ pos, yaw, lift = [0, 0], spread = 0.16 }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    {[-1, 1].map((s, i) => (
      <group key={s} position={[s * spread, lift[i], 0]}>
        <mesh position={[0, 0.07, -0.04]} scale={[0.07, 0.065, 0.16]}><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#e6e8ea" roughness={0.7} /></mesh>
        <mesh position={[0, 0.03, -0.05]} scale={[0.075, 0.03, 0.17]}><boxGeometry args={[2, 2, 2]} /><meshStandardMaterial color="#5a5e64" roughness={0.9} /></mesh>
        <mesh position={[0, 0.25, 0.02]}><cylinderGeometry args={[0.08, 0.075, 0.3, 18]} /><meshStandardMaterial color={SUIT} roughness={0.7} /></mesh>
      </group>
    ))}
  </group>
);

// ---------- аппараты ----------
const metal = (c: string, m = 0.6, r = 0.35) => <meshStandardMaterial color={c} metalness={m} roughness={r} />;
export const Ship: React.FC<{ pos: THREE.Vector3; rot?: [number, number, number]; s?: number; burn?: number; f: number }> = ({ pos, rot = [0, 0, 0], s = 1, burn = 1, f }) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.2, 1.4, 9, 32]} />{metal("#d8dce2", 0.5, 0.4)}</mesh>
    <mesh position={[0, 0, -5.4]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[1.2, 2.2, 32]} />{metal("#e8ebef", 0.5, 0.3)}</mesh>
    <mesh position={[0, 0, -4.1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.22, 0.06, 8, 32]} />{metal("#c88a2c", 0.9, 0.2)}</mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(i * Math.PI / 2) * 1.35, Math.sin(i * Math.PI / 2) * 1.35, 0.5]} rotation={[0, 0, i * Math.PI / 2]}><boxGeometry args={[0.1, 0.4, 3]} />{metal("#8a929b")}</mesh>)}
    {[1, -1].map((sd) => <group key={sd} position={[sd * 4.6, 0, 1]}><mesh><boxGeometry args={[6, 0.06, 2.2]} /><meshStandardMaterial color="#1c2a55" metalness={0.7} roughness={0.25} emissive="#0a1230" /></mesh><mesh position={[-sd * 2.9, 0, 0]}><boxGeometry args={[0.6, 0.12, 0.3]} />{metal("#9aa2ab")}</mesh></group>)}
    <mesh position={[0, 0, 4.9]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.7, 1.1, 1.2, 24, 1, true]} />{metal("#4a4e54", 0.8, 0.3)}</mesh>
    {burn > 0 && <>
      <mesh position={[0, 0, 6.2 + burn * 1.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1 + 0.1 * Math.sin(f * 1.7), 1]}><coneGeometry args={[0.65, 3 * burn, 20, 1, true]} /><meshBasicMaterial color="#9fd0ff" transparent opacity={0.5 * burn} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <sprite position={[0, 0, 5.8]} scale={5 * burn}><spriteMaterial map={glowTex()} color="#8ec5ff" transparent blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
      <pointLight position={[0, 0, 7]} intensity={30 * burn} distance={30} color="#9fd0ff" />
    </>}
  </group>
);
export const Lander: React.FC<{ pos: THREE.Vector3; yaw?: number; burn?: number; f: number; door?: number }> = ({ pos, yaw = 0, burn = 0, f, door = 0 }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    <mesh position={[0, 2.6, 0]}><cylinderGeometry args={[1.5, 1.9, 2.2, 8]} />{metal("#d6d9de", 0.5, 0.45)}</mesh>
    <mesh position={[0, 4.0, 0]}><cylinderGeometry args={[0.9, 1.5, 0.8, 8]} />{metal("#e6e8ec", 0.5, 0.35)}</mesh>
    <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[2.1, 2.1, 0.35, 8]} />{metal("#c88a2c", 0.95, 0.25)}</mesh>
    {[0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + Math.PI / 4; return (
      <group key={i}>
        <mesh position={[Math.cos(a) * 2.3, 0.75, Math.sin(a) * 2.3]} rotation={[Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45]}><cylinderGeometry args={[0.08, 0.08, 1.8, 8]} />{metal("#9aa2ab")}</mesh>
        <mesh position={[Math.cos(a) * 2.7, 0.06, Math.sin(a) * 2.7]}><cylinderGeometry args={[0.35, 0.42, 0.1, 16]} />{metal("#8a929b")}</mesh>
      </group>
    ); })}
    <mesh position={[0, 2.5, 1.62 + door * 0.3]} rotation={[door * 1.2, 0, 0]}><boxGeometry args={[1.0, 1.6, 0.08]} />{metal("#bfc4ca")}</mesh>
    <mesh position={[0, 2.5, 1.6]}><planeGeometry args={[0.95, 1.55]} /><meshBasicMaterial color="#ffe9b8" /></mesh>
    {burn > 0 && <>
      <mesh position={[0, 0.6 - burn * 1.2, 0]} rotation={[Math.PI, 0, 0]} scale={[1, 1 + 0.15 * Math.sin(f * 2.1), 1]}><coneGeometry args={[0.8, 2.8 * burn, 20, 1, true]} /><meshBasicMaterial color="#ffd28a" transparent opacity={0.55 * burn} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <pointLight position={[0, 0.2, 0]} intensity={60 * burn} distance={40} color="#ffcf8a" />
    </>}
  </group>
);
// пыль/сера, поднятая двигателем или прыжком: частицы по параболе в стороны
export const Kick: React.FC<{ c: THREE.Vector3; f: number; t0: number; n?: number; v?: number; g?: number; size?: number; color?: string }> = ({ c, f, t0, n = 300, v = 6, g = 1.8, size = 0.08, color = "#d8c070" }) => {
  const t = (f - t0) / 30;
  if (t < 0 || t > 12) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i, 1) * Math.PI * 2, sp = v * (0.3 + rnd(i, 2)), up = sp * (0.2 + rnd(i, 3) * 0.6);
        const tt = Math.min(t, 2 * up / g);
        const p = c.clone().add(V(Math.cos(a) * sp * tt * 0.8, up * tt - 0.5 * g * tt * tt, Math.sin(a) * sp * tt * 0.8));
        p.y = Math.max(p.y, ioH(p.x, p.z) + 0.02);
        const o = (1 - sm(6, 12, t)) * 0.9;
        return <mesh key={i} position={p}><sphereGeometry args={[size * (0.5 + rnd(i, 4)), 5, 4]} /><meshStandardMaterial color={color} roughness={1} transparent opacity={o} /></mesh>;
      })}
    </>
  );
};
// напольные весы с цифровым экраном
export const Scale: React.FC<{ pos: THREE.Vector3; yaw: number; kg: number; f: number }> = ({ pos, yaw, kg, f }) => {
  const { c, t } = useMemo(() => { const c = document.createElement("canvas"); c.width = 256; c.height = 96; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, t }; }, []);
  const g = c.getContext("2d")!;
  g.fillStyle = "#0b1a10"; g.fillRect(0, 0, 256, 96);
  g.font = "900 70px IceMont, sans-serif"; g.fillStyle = "#7dff9a"; g.textAlign = "right"; g.fillText(kg.toFixed(1), 190, 74);
  g.font = "800 30px IceMont, sans-serif"; g.fillText("kg", 246, 74); t.needsUpdate = true; void f;
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.34, 0.05, 0.36]} /><meshStandardMaterial color="#f4f4f4" roughness={0.3} /></mesh>
      <mesh position={[0, 0.056, 0.13]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.15, 0.056]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>
    </group>
  );
};
// текст в 3D, всегда лицом к камере и одного размера на экране
export const Label3D: React.FC<{ pos: THREE.Vector3; text: string; o?: number; h?: number; color?: string; sub?: string }> = ({ pos, text, o = 1, h = 0.05, color = "#ffffff", sub }) => {
  const t = useMemo(() => {
    const c = document.createElement("canvas"); const g0 = c.getContext("2d")!;
    g0.font = "900 120px IceMont, sans-serif"; let W = g0.measureText(text).width + 60;
    if (sub) { g0.font = "800 70px IceMont, sans-serif"; W = Math.max(W, g0.measureText(sub).width + 60); }
    c.width = Math.max(1024, Math.ceil(W)); c.height = sub ? 280 : 180; const g = c.getContext("2d")!; const cx = c.width / 2;
    g.font = "900 120px IceMont, sans-serif"; g.textAlign = "center"; g.lineWidth = 16; g.strokeStyle = "rgba(0,0,0,0.75)"; g.strokeText(text, cx, 130); g.fillStyle = color; g.fillText(text, cx, 130);
    if (sub) { g.font = "800 70px IceMont, sans-serif"; g.lineWidth = 10; g.strokeText(sub, cx, 240); g.fillStyle = "#ffffff"; g.fillText(sub, cx, 240); }
    const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return tt;
  }, [text, color, sub]);
  if (o <= 0.001) return null;
  const asp = (t.image as HTMLCanvasElement).width / (sub ? 280 : 180);
  return <sprite position={pos} scale={[h * asp, h, 1]} renderOrder={20}><spriteMaterial map={t} transparent opacity={o} depthTest={false} depthWrite={false} sizeAttenuation={false} fog={false} /></sprite>;
};
