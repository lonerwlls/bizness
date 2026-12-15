// «Wie lange überlebst du auf Io?» — ЧАСТЬ 3 (190.2–289.4 с озвучки): лавовое озеро Локи, горы, без кратеров, извержение, «Вояджер». Рендер: --gl=swangle
import React, { useMemo } from "react";
import * as THREE from "three";
import { Boots, Cam, Gloves, Kick, Label3D, OnCam, Planet, Plume, Rocks, StarSky, V, c01, fbm, glowTex, ioH, lerp, onSphere, rnd, sm } from "./kit";
import { BIG, Everest, IR, IoSurface, JUP_DIR, Plane, eye } from "./part1";
import { FallSnow, Wrist, useCanvasTex } from "./part2";
import { Shot, Sfx, ipc, linc, makePart } from "./shell";

const START = 190.2, END = 289.4;
const dirYP = (yaw: number, pitch: number) => V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
const SpaceLight: React.FC<{ dir?: THREE.Vector3; k?: number; amb?: number }> = ({ dir = V(-5, 2, 6), k = 3, amb = 0.06 }) => (
  <>
    <color attach="background" args={["#000"]} />
    <directionalLight position={dir.toArray()} intensity={k} color="#fff7ea" />
    <ambientLight intensity={amb} />
  </>
);

// ---------- лавовое озеро: чёрная корка с трещинами (шейдер) ----------
const lavaMat = () => new THREE.ShaderMaterial({
  uniforms: { time: { value: 0 }, sc: { value: 0.02 }, crack: { value: 1 } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float time; uniform float sc; uniform float crack; varying vec3 vW;
    vec2 h2(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
    float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); float a=h2(i).x,b=h2(i+vec2(1,0)).x,c=h2(i+vec2(0,1)).x,d=h2(i+vec2(1,1)).x; return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
    void main(){
      vec2 p = vW.xz*sc + vec2(time*0.03, time*0.017);
      vec2 i = floor(p), f = fract(p); float F1=8.0, F2=8.0; vec2 id;
      for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 o=h2(i+g); o = 0.5+0.45*sin(time*0.25+6.2831*o); float d=length(g+o-f); if(d<F1){F2=F1;F1=d;id=i+g;} else if(d<F2){F2=d;} }
      float e = F2-F1;
      float open = 0.04 + 0.11*crack*(0.5+0.5*sin(time*0.7 + h2(id).x*20.0));
      float glow = 1.0 - smoothstep(0.0, open, e);
      float hot = pow(glow, 1.5);
      vec3 crust = vec3(0.06,0.05,0.05) + 0.06*n2(p*7.0);
      vec3 lava = mix(vec3(1.0,0.32,0.05), vec3(1.0,0.85,0.35), pow(glow,4.0));
      vec3 col = mix(crust, lava*1.6, hot);
      col += vec3(0.25,0.05,0.0)*smoothstep(0.3,0.0,e)*0.5;
      gl_FragColor = vec4(col,1.0);
    }`,
});
let LAVA: THREE.ShaderMaterial | null = null;
export const LavaLake: React.FC<{ c: THREE.Vector3; r: number; t: number; sc?: number; crack?: number }> = ({ c, r, t, sc = 0.02, crack = 1 }) => {
  if (!LAVA) LAVA = lavaMat();
  LAVA.uniforms.time.value = t; LAVA.uniforms.sc.value = sc; LAVA.uniforms.crack.value = crack;
  return (
    <>
      <mesh position={[c.x, c.y, c.z]} rotation={[-Math.PI / 2, 0, 0]} material={LAVA} frustumCulled={false}><circleGeometry args={[r, 128]} /></mesh>
      <mesh position={[c.x, c.y - 0.2, c.z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r * 0.98, r * 1.06, 128]} /><meshBasicMaterial color="#ff5a14" transparent opacity={0.35} /></mesh>
      <pointLight position={[c.x, c.y + r * 0.15, c.z]} intensity={1.6} distance={r * 1.6} color="#ff6a1a" />
    </>
  );
};
export const LK = V(0, 0, -420), LKR = 280;
export const lakeY = () => ioH(LK.x, LK.z) + 4;

// ---------- 1: большие медленные прыжки ----------
const ShotHop: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(60, 0, 2400);
  const T = 1.35, ph = (t % T) / T, n = Math.floor(t / T);
  const h = 0.55 * 4 * ph * (1 - ph);
  const gz = c.z - t * 1.9, gx = c.x;
  const p = V(gx, ioH(gx, gz) + 1.7 + h, gz);
  const pitch = lerp(-0.42, -0.25, h / 0.55);
  return (
    <>
      <IoSurface near={V(gx, 0, gz)} />
      <Rocks center={V(gx, 0, gz - 10)} R={50} n={220} seed={201} />
      <Rocks center={V(gx, 0, gz - 4)} R={10} n={260} seed={211} r0={0.6} sz={0.12} />
      <Boots pos={V(gx, ioH(gx, gz) + h, gz - 0.18)} yaw={0} lift={[0.04 * Math.sin(ph * Math.PI), 0.06 * Math.sin(ph * Math.PI)]} />
      {Array.from({ length: n + 1 }, (_, i) => <Kick key={i} c={V(gx, ioH(gx, c.z - i * T * 1.9), c.z - i * T * 1.9)} f={f} t0={Math.round((i * T) * 30) + f - Math.round(t * 30)} n={60} v={0.9} g={1.8} size={0.02} />)}
      <Cam pos={p} look={p.clone().add(dirYP(Math.sin(t * 0.5) * 0.06, pitch))} fov={62} roll={Math.sin(t * 2.3) * 0.03} />
      <Gloves f={f} l={V(-0.5, -0.6 + h * 0.15, -1.0)} r={V(0.5, -0.6 + h * 0.18, -1.02)} gl={0.2} gr={0.2} />
    </>
  );
};

// ---------- 2–3: свечение за горизонтом → озеро лавы ----------
const ShotGlow: React.FC<{ f: number; t: number; reveal?: boolean }> = ({ f, t, reveal }) => {
  const start = V(LK.x + 40, 0, LK.z + LKR + (reveal ? 60 : 260));
  const gz = start.z - t * (reveal ? 6 : 9);
  const p = V(start.x, ioH(start.x, gz) + 1.7 + (reveal ? 30 * sm(0, 3, t) : 0), gz);
  const pitch = reveal ? lerp(-0.02, -0.12, sm(0, 3, t)) : -0.03;
  return (
    <>
      <IoSurface near={V(start.x, 0, gz)} jupK={0.7} />
      <Rocks center={V(start.x, 0, gz)} R={60} n={200} seed={221} />
      <LavaLake c={V(LK.x, lakeY(), LK.z)} r={LKR} t={20 + t} />
      {!reveal && <sprite position={[LK.x, lakeY() + 60, LK.z]} scale={[2600, 500, 1]}><spriteMaterial map={glowTex()} color="#ff6a1a" transparent opacity={ipc(t, [0, 1.2], [0.25, 0.8])} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>}
      <Cam pos={p} look={p.clone().add(dirYP(-0.03, pitch))} fov={58} far={30000} />
      <Gloves f={f} l={V(-0.5, -0.6, -1.0)} r={V(0.5, -0.6, -1.02)} />
    </>
  );
};

// ---------- 4: Локи сверху ----------
const ShotLoki: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const alt = lerp(40, 420, sm(0, 4.6, t));
  const p = V(LK.x + lerp(60, 180, sm(0, 4.6, t)), lakeY() + alt, LK.z + LKR + lerp(60, 300, sm(0, 4.6, t)));
  return (
    <>
      <IoSurface near={LK} jupK={0.7} />
      <LavaLake c={V(LK.x, lakeY(), LK.z)} r={LKR} t={24 + t} />
      <Label3D pos={V(LK.x, lakeY() + 70, LK.z)} text="LOKI" sub="größter Lavasee im Sonnensystem" o={ipc(t, [0.6, 1.1], [0, 1])} h={0.13} color="#ff9a5a" />
      <Cam pos={p} look={V(LK.x, lakeY(), LK.z - 100)} fov={55} far={30000} />
    </>
  );
};

// ---------- 5–6: 200 км и «почти как Гессен» ----------
const LOKI_LAT = 14.4, LOKI_LON = -128;
// грубый контур Гессена (широта, долгота)
const HESSEN: [number, number][] = [[51.66, 9.42], [51.55, 9.65], [51.37, 9.9], [51.3, 10.2], [51.05, 10.05], [50.82, 10.05], [50.6, 10.08], [50.45, 9.95], [50.2, 9.73], [50.05, 9.55], [49.8, 9.1], [49.55, 9.0], [49.4, 8.88], [49.42, 8.6], [49.6, 8.42], [49.85, 8.35], [50.0, 8.15], [50.03, 7.82], [50.25, 7.86], [50.5, 8.02], [50.72, 8.12], [50.9, 8.25], [51.1, 8.5], [51.28, 8.62], [51.42, 8.85], [51.5, 9.1], [51.66, 9.42]];
const ShotLokiSize: React.FC<{ f: number; t: number; hessen?: boolean }> = ({ f, t, hessen }) => {
  const spin = 0;
  const c = onSphere(LOKI_LAT, LOKI_LON, 1);
  const nrm = c.clone().normalize();
  const east = V(0, 1, 0).cross(nrm).normalize(), north = nrm.clone().cross(east).normalize();
  const kmU = 1 / IR;
  const d = hessen ? lerp(1.42, 1.32, sm(0, 2, t)) : lerp(2.6, 1.42, sm(0, 2.6, t));
  const cam = c.clone().multiplyScalar(d).add(north.clone().multiplyScalar(-0.02));
  const ring = Array.from({ length: 64 }, (_, i) => { const a = i / 64 * Math.PI * 2; return c.clone().add(east.clone().multiplyScalar(Math.cos(a) * 100 * kmU)).add(north.clone().multiplyScalar(Math.sin(a) * 100 * kmU)).normalize().multiplyScalar(1.002); });
  const hk = sm(0.2, 1.2, t);
  const hp = HESSEN.map(([la, lo]) => {
    const dy = (la - 50.55) * 111, dx = (lo - 9.15) * 71;
    return c.clone().add(east.clone().multiplyScalar(dx * kmU)).add(north.clone().multiplyScalar(dy * kmU)).normalize().multiplyScalar(1.003);
  });
  return (
    <>
      <SpaceLight dir={nrm.clone().multiplyScalar(5).add(V(-2, 2, 1))} k={2.6} amb={0.12} />
      <StarSky r={4000} k={0.5} />
      <group rotation={[0, spin, 0]}>
        <Planet map="io.jpg" r={1} spin={0} seg={256} />
        {!hessen && ring.map((q, i) => <mesh key={i} position={q}><sphereGeometry args={[0.0028, 6, 4]} /><meshBasicMaterial color="#FFD60A" transparent opacity={ipc(t, [0.8, 1.4], [0, 1])} /></mesh>)}
        {hessen && hp.slice(0, Math.max(2, Math.ceil(hp.length * hk))).map((q, i, arr) => i === 0 ? null : (() => {
          const a = arr[i - 1], b = q, mid = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b);
          return <mesh key={i} position={mid} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())}><cylinderGeometry args={[0.0012, 0.0012, L, 5]} /><meshBasicMaterial color="#FFD60A" /></mesh>;
        })())}
      </group>
      {!hessen && <Label3D pos={c.clone().multiplyScalar(1.0).add(north.clone().multiplyScalar(140 * kmU))} text="über 200 km" o={ipc(t, [1.2, 1.6], [0, 1])} h={0.07} color="#FFD60A" />}
      {hessen && <Label3D pos={c.clone().add(north.clone().multiplyScalar(110 * kmU))} text="Hessen" o={ipc(t, [0.8, 1.2], [0, 1])} h={0.07} color="#FFD60A" />}
      <Cam pos={cam} look={c} fov={45} near={0.001} far={10000} roll={0} />
    </>
  );
};

// ---------- 7: корка трескается, под ней — оранжевая лава ----------
const ShotCrust: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const y0 = lakeY();
  const a = t * 0.05;
  const crack = 0.6 + 0.8 * sm(1.0, 3.5, t);
  return (
    <>
      <color attach="background" args={["#000"]} />
      <StarSky center={LK} />
      <ambientLight intensity={0.1} />
      <LavaLake c={V(LK.x, y0, LK.z)} r={LKR} t={40 + t * 1.6} sc={0.09} crack={crack} />
      {[0, 1, 2].map((i) => <Plume key={i} pos={V(LK.x - 30 + i * 28, y0, LK.z - 40 + i * 12)} time={t + i * 1.3} n={600} v={6} spread={0.35} g={1.8} size={1.4} col1="#ff7a2a" col2="#ffd27a" op={0.8 * sm(1.5, 2.5, t)} seed={40 + i} />)}
      <Cam pos={V(LK.x + Math.sin(a) * 60, y0 + lerp(20, 13, sm(0, 8, t)), LK.z + Math.cos(a) * 60)} look={V(LK.x, y0, LK.z - 20)} fov={50} far={30000} />
    </>
  );
};

// ---------- 8: 1600 °C на запястье ----------
const ShotHot: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const shore = V(LK.x + 20, 0, LK.z + LKR + 12);
  const p = eye(shore.x, shore.z).add(V(0, 7, 0));
  const look = p.clone().add(V(-0.1, -0.42, -1));
  const temp = linc(t, [0.2, 2.4], [-130, 1600]);
  return (
    <>
      <IoSurface near={shore} jupK={0.6} />
      <Rocks center={shore} R={40} n={160} seed={231} />
      <LavaLake c={V(LK.x, lakeY(), LK.z)} r={LKR} t={50 + t} sc={0.04} crack={1.2} />
      <Cam pos={p} look={look} fov={50} roll={-0.03} />
      <Gloves f={f} l={V(-0.18, -0.42, -0.85)} lr={[1.3, 0.2, 1.2]} r={V(0.32, -0.5, -0.95)} rr={[0.9, -0.3, -0.2]} gr={0.35} />
      <OnCam offset={V(-0.06, -0.33, -0.8)} rot={[0.95, 0.15, 0.2]}>
        <Wrist draw={(g, W) => {
          g.font = "800 30px IceMont, sans-serif"; g.fillStyle = "#ffb08a"; g.textAlign = "left"; g.fillText("LAVA", 24, 47);
          g.font = "900 78px IceMont, sans-serif"; g.fillStyle = temp > 1000 ? "#ff6a3a" : "#ffd0b0"; g.textAlign = "right"; g.fillText(Math.round(temp).toLocaleString("de-DE"), 240, 150);
          g.font = "800 40px IceMont, sans-serif"; g.fillText("°C", W - 18, 150);
        }} />
      </OnCam>
    </>
  );
};

// ---------- 9: Io против Земли — два столба жара ----------
const ShotCompare: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = sm(0.2, 2.2, t);
  const H = (c: number) => c / 1600 * 3 * k;
  return (
    <>
      <SpaceLight dir={V(-3, 4, 6)} k={1.6} amb={0.3} />
      <StarSky r={4000} k={0.4} />
      {[{ x: -1.1, c: 1600, col: "#ff6a1a", l: "Io", s: "1.600 °C" }, { x: 1.1, c: 1150, col: "#c0501a", l: "Erde", s: "≈ 1.150 °C" }].map((b, i) => (
        <group key={i}>
          <mesh position={[b.x, H(b.c) / 2 - 1.4, 0]}><boxGeometry args={[1.1, Math.max(0.001, H(b.c)), 1.1]} /><meshStandardMaterial color={b.col} emissive={b.col} emissiveIntensity={1.2} /></mesh>
          <sprite position={[b.x, H(b.c) - 1.4, 0]} scale={2.5}><spriteMaterial map={glowTex()} color={b.col} transparent opacity={0.6 * k} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
          <Label3D pos={V(b.x, -1.8, 0)} text={b.l} o={ipc(t, [0.1, 0.4], [0, 1])} h={0.07} color={i === 0 ? "#FFD60A" : "#7cc8f2"} />
          <Label3D pos={V(b.x, H(b.c) - 1.0, 0)} text={b.s} o={ipc(t, [1.6, 2.1], [0, 1])} h={0.06} />
        </group>
      ))}
      <Cam pos={V(Math.sin(-0.3 + t * 0.08) * 6.2, 0.4, Math.cos(-0.3 + t * 0.08) * 6.2)} look={V(0, 0, 0)} fov={45} near={0.01} />
    </>
  );
};

// ---------- 10: гора 17 км на горизонте ----------
const bigMountGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    g = new THREE.ConeGeometry(1, 1, 96, 48); g.translate(0, 0.5, 0);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
      const r = Math.hypot(x, z) * (1 + (fbm(a * 3 + 1, y * 3) - 0.5) * 0.5 + Math.sin(a * 4) * 0.08);
      const k = Math.hypot(x, z) > 1e-4 ? r / Math.hypot(x, z) : 1;
      p.setXYZ(i, x * k, y * (1 - 0.35 * sm(0.75, 1, y)) + (fbm(x * 4, z * 4) - 0.5) * 0.06, z * k);
    }
    g.computeVertexNormals();
    return g;
  };
})();
const BigMount: React.FC<{ pos: THREE.Vector3; h: number; w: number }> = ({ pos, h, w }) => (
  <mesh position={pos} scale={[w, h, w * 0.8]} geometry={bigMountGeo()}><meshStandardMaterial color="#c79a4a" roughness={0.95} flatShading /></mesh>
);
const ShotMount: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(1500, 0, 1500);
  const mp = c.clone().add(V(-1500, 0, -17000));
  const p = eye(c.x, c.z - t * 1.2).add(V(0, Math.abs(Math.sin(t * 2.1)) * 0.04, 0));
  const yaw = Math.atan2(mp.x - p.x, -(mp.z - p.z));
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={60} n={200} seed={241} />
      <BigMount pos={V(mp.x, -300, mp.z)} h={5600} w={8200} />
      <Cam pos={p} look={p.clone().add(dirYP(yaw + lerp(-0.35, 0.0, sm(0, 3, t)), lerp(0.0, 0.1, sm(0, 4.5, t))))} fov={58} far={150000} />
      <Gloves f={f} l={V(-0.5, -0.6, -1.0)} r={V(0.5, -0.6, -1.02)} />
      <Label3D pos={V(mp.x, 6000, mp.z)} text="17 km" o={ipc(t, [2.4, 2.9], [0, 1])} h={0.08} color="#FFD60A" />
    </>
  );
};
// 11: гора Io рядом с Эверестом и самолётом (в км)
const ShotMountVs: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = sm(0, 2.4, t);
  return (
    <>
      <SpaceLight dir={V(-30, 40, 60)} k={2.6} amb={0.12} />
      <StarSky r={4000} k={0.5} />
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#b88f45" roughness={1} /></mesh>
      <BigMount pos={V(-14, 0, 0)} h={17 * (0.4 + 0.6 * k)} w={24} />
      <Everest pos={V(16, 0, 0)} />
      <Plane pos={V(30, 11, 4)} s={4} />
      <Label3D pos={V(-14, 19.5, 0)} text="Io-Berg" sub="17 km" o={ipc(t, [0.4, 0.8], [0, 1])} h={0.09} color="#FFD60A" />
      <Label3D pos={V(16, 11, 0)} text="Everest" sub="8,8 km" o={ipc(t, [0.2, 0.6], [0, 1])} h={0.08} />
      <Cam pos={V(lerp(10, 4, k), lerp(9, 10, k), lerp(70, 62, k))} look={V(2, 8, 0)} fov={45} near={0.1} far={10000} />
    </>
  );
};

// ---------- 12: ни одного кратера / а на Луне — миллионы ----------
const ShotCraters: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const moon = sm(4.4, 5.2, t);
  return (
    <>
      <SpaceLight dir={V(-6, 2, 7)} k={2.6} amb={0.08} />
      <StarSky r={4000} k={0.5} />
      <Planet map="io.jpg" pos={V(lerp(0, -1.25, moon), 0, 0)} r={1} spin={0.4 + t * 0.08} seg={192} />
      <Planet map="moon.jpg" pos={V(lerp(4, 1.25, moon), 0, 0)} r={1} spin={0.4 + t * 0.06} seg={192} />
      <Label3D pos={V(lerp(0, -1.25, moon), 1.35, 0)} text="Io" sub="0 Krater" o={ipc(t, [0.8, 1.2], [0, 1])} h={0.09} color="#FFD60A" />
      <Label3D pos={V(1.25, 1.35, 0)} text="Mond" sub="Millionen" o={ipc(t, [5.0, 5.4], [0, 1])} h={0.09} color="#cfd4da" />
      <Cam pos={V(Math.sin(t * 0.05) * 0.5, 0.3, lerp(3.9, 5.8, moon))} look={V(0, 0.05, 0)} fov={45} near={0.01} />
    </>
  );
};

// ---------- 13: кратер засыпает лавой и пеплом ----------
const ShotFill: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(900, 0, 1500);
  const g0 = ioH(c.x, c.z);
  const fill = sm(0.4, 2.4, t);
  const a = 0.5 + t * 0.08;
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={80} n={160} seed={251} />
      <mesh position={[c.x, g0 + 0.6, c.z]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[18, 3, 10, 64]} /><meshStandardMaterial color="#a8823a" roughness={1} /></mesh>
      <mesh position={[c.x, g0 - 4 + fill * 4.6, c.z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[18.5, 64]} /><meshStandardMaterial color={fill < 0.6 ? "#3a2418" : "#c8a040"} emissive="#ff5a1a" emissiveIntensity={0.6 * (1 - fill)} roughness={0.9} /></mesh>
      <mesh position={[c.x, g0 - 4.2, c.z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[18.5, 64]} /><meshStandardMaterial color="#4a3a28" roughness={1} /></mesh>
      <Plume pos={V(c.x - 30, g0, c.z - 40)} time={t + 3} n={1500} v={9} spread={0.35} g={1.8} size={3} col1="#fff0b8" col2="#ffffff" op={0.4} seed={51} />
      <Cam pos={V(c.x + Math.sin(a) * 55, g0 + 32, c.z + Math.cos(a) * 55)} look={V(c.x, g0, c.z)} fov={45} />
    </>
  );
};

// ---------- 14: поверхность постоянно переписывается (таймлапс) ----------
const PATCH = Array.from({ length: 60 }, (_, i) => ({ lat: (rnd(i, 1) - 0.5) * 130, lon: rnd(i, 2) * 360 - 180, at: rnd(i, 3) * 4, s: 0.03 + rnd(i, 4) * 0.06 }));
const ShotResurface: React.FC<{ f: number; t: number }> = ({ f, t }) => (
  <>
    <SpaceLight dir={V(-6, 2, 7)} k={2.6} amb={0.1} />
    <StarSky r={4000} k={0.5} />
    <group rotation={[0, t * 0.5, 0]}>
      <Planet map="io.jpg" r={1} spin={0} seg={192} />
      {PATCH.map((q, i) => {
        const age = t - q.at; if (age < 0) return null;
        const col = new THREE.Color("#1a0e08").lerp(new THREE.Color("#d8b040"), c01(age / 2.5));
        const pos = onSphere(q.lat, q.lon, 1.003);
        return <mesh key={i} position={pos} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), pos.clone().normalize())}><circleGeometry args={[q.s * c01(age * 3), 24]} /><meshBasicMaterial color={col} transparent opacity={0.85 * (1 - c01((age - 2.5) / 1.5))} /></mesh>;
      })}
    </group>
    <Cam pos={V(0, 0.4, 3.2)} look={V(0, 0, 0)} fov={45} near={0.01} />
  </>
);

// ---------- 15: зонтик извержения на горизонте ----------
const VENT2 = V(300, 0, -2600);
const ShotUmbrella: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-200, 0, 1200);
  const p = eye(c.x, c.z);
  const yaw = Math.atan2(VENT2.x - c.x, -(VENT2.z - c.z));
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={60} n={200} seed={261} />
      <Rocks center={c} R={10} n={240} seed={271} r0={0.6} sz={0.12} />
      <Plume pos={V(VENT2.x, ioH(VENT2.x, VENT2.z), VENT2.z)} time={t * 3.2} start={0.4} n={9000} v={420} spread={0.32} g={18} size={1400} col1="#fff0c8" col2="#a9c2ff" op={0.13} seed={61} />
      <Plume pos={V(VENT2.x, ioH(VENT2.x, VENT2.z), VENT2.z)} time={t * 3.2} start={0.4} n={4000} v={400} spread={0.1} g={18} size={900} col1="#ffd27a" col2="#fff3d2" op={0.18} seed={62} />
      <Cam pos={p} look={p.clone().add(dirYP(yaw + lerp(0.15, 0, sm(0, 2, t)), lerp(0.1, 0.42, sm(0.5, 6.0, t))))} fov={62} far={80000} />
      <Gloves f={f} l={V(-0.5, -0.6, -1.0)} r={V(0.5, -0.6, -1.02)} gl={0.25} gr={0.25} />
    </>
  );
};

// ---------- 16: без воздуха — газ летит на сотни км (вид сбоку) ----------
const ShotBallistic: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const top = V(0, IR, 0);
  const k = sm(0, 6, t);
  const dist = lerp(700, 1500, k);
  return (
    <>
      <SpaceLight dir={V(-3000, 2500, 2600)} k={2.8} amb={0.05} />
      <StarSky r={9000} k={0.5} />
      <Planet map="io.jpg" r={IR} spin={2.6} seg={256} />
      <Plume pos={top} time={18 + t} n={7000} v={112} spread={0.6} g={18} size={260} col1="#fff0b8" col2="#a9c2ff" op={0.16} seed={63} />
      <Plume pos={top} time={18 + t} n={2500} v={104} spread={0.14} g={18} size={170} col1="#ffd27a" col2="#fff3d2" op={0.3} seed={64} />
      <mesh position={[60, IR + 150, 0]}><boxGeometry args={[3, 300, 3]} /><meshBasicMaterial color="#FFD60A" transparent opacity={ipc(t, [3.0, 3.6], [0, 0.9])} /></mesh>
      <Label3D pos={V(60, IR + 330, 0)} text="300 km" o={ipc(t, [3.2, 3.8], [0, 1])} h={0.08} color="#FFD60A" />
      <Cam pos={V(dist * 0.9, IR + lerp(120, 300, k), dist)} look={V(0, IR + lerp(120, 220, k), 0)} fov={50} near={0.5} far={40000} />
    </>
  );
};

// ---------- 17: сверху падает мелкий снег ----------
const ShotSnowfall: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = V(-260, 0, 900);
  const p = eye(c.x, c.z);
  const yaw = Math.atan2(VENT2.x - c.x, -(VENT2.z - c.z));
  return (
    <>
      <IoSurface near={c} />
      <Rocks center={c} R={50} n={200} seed={281} />
      <Plume pos={V(VENT2.x, ioH(VENT2.x, VENT2.z), VENT2.z)} time={30 + t} n={9000} v={420} spread={0.32} g={18} size={900} col1="#fff0c8" col2="#a9c2ff" op={0.06} seed={61} />
      <FallSnow c={p} f={f} k={sm(0, 1, t)} n={300} />
      <Cam pos={p} look={p.clone().add(dirYP(yaw - 0.35, lerp(0.75, 0.1, sm(0.5, 4, t))))} fov={64} far={80000} />
      <Gloves f={f} l={V(-0.5, -0.58, -1.0)} r={V(0.5, -0.58, -1.02)} gl={0.05} gr={0.05} />
    </>
  );
};

// ---------- 18: кольцо Пеле ----------
const PELE_LAT = -17.3, PELE_LON = -76;
const ShotPele: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const c = onSphere(PELE_LAT, PELE_LON, 1);
  const nrm = c.clone().normalize();
  const cam = nrm.clone().multiplyScalar(lerp(2.9, 1.85, sm(0, 4.4, t))).add(V(0, 0.15, 0));
  return (
    <>
      <SpaceLight dir={nrm.clone().multiplyScalar(5).add(V(-2, 2, 1))} k={2.4} amb={0.1} />
      <StarSky r={4000} k={0.5} />
      <Planet map="io.jpg" r={1} spin={0} seg={256} />
      <mesh position={c.clone().multiplyScalar(1.004)} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), nrm)}><ringGeometry args={[0.36, 0.375, 96]} /><meshBasicMaterial color="#FFD60A" transparent opacity={ipc(t, [1.4, 2.0], [0, 0.9])} /></mesh>
      <Label3D pos={c.clone().multiplyScalar(1.0).add(V(0, 0.48, 0))} text="Pele" sub="≈ 1.300 km" o={ipc(t, [1.8, 2.3], [0, 1])} h={0.09} color="#ff9a6a" />
      <Cam pos={cam} look={c} fov={45} near={0.01} />
    </>
  );
};

// ---------- 19: «Вояджер-1», 1979 ----------
const Voyager: React.FC<{ pos: THREE.Vector3; rot?: [number, number, number]; s?: number }> = ({ pos, rot = [0, 0, 0], s = 1 }) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh><cylinderGeometry args={[0.35, 0.35, 0.3, 10]} /><meshStandardMaterial color="#8a8a90" metalness={0.6} roughness={0.4} /></mesh>
    <mesh position={[0, 0.55, 0]} rotation={[Math.PI, 0, 0]}><sphereGeometry args={[1.1, 32, 12, 0, Math.PI * 2, 0, 0.55]} /><meshStandardMaterial color="#f2f2ee" metalness={0.2} roughness={0.5} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.75, 0]}><cylinderGeometry args={[0.03, 0.03, 0.5, 6]} /><meshStandardMaterial color="#cfcfcf" /></mesh>
    <mesh position={[2.2, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 4.2, 6]} /><meshStandardMaterial color="#d8d8d8" /></mesh>
    <mesh position={[-0.9, -0.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 1.5, 6]} /><meshStandardMaterial color="#d8d8d8" /></mesh>
    <mesh position={[-1.7, -0.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.12, 0.12, 0.6, 12]} /><meshStandardMaterial color="#555" metalness={0.5} /></mesh>
    <mesh position={[0.6, -0.45, 0.3]}><boxGeometry args={[0.3, 0.2, 0.25]} /><meshStandardMaterial color="#c8a040" metalness={0.5} /></mesh>
  </group>
);
const ShotVoyager: React.FC<{ f: number; t: number }> = ({ f, t }) => (
  <>
    <SpaceLight dir={V(-6, 3, 7)} k={2.8} amb={0.08} />
    <StarSky r={4000} k={0.5} />
    <Planet map="jupiter.jpg" pos={V(-60, 10, -160)} r={55} spin={1} glow="j" />
    <Planet map="io.jpg" pos={V(8, -2, -40)} r={6} spin={1.2} />
    <Voyager pos={V(lerp(-6, 4, t / 5), lerp(0.5, -0.3, t / 5), lerp(-2, -8, t / 5))} rot={[0.2, -0.6 + t * 0.06, 0.1]} s={1} />
    <Cam pos={V(lerp(-4, 2, t / 5), 1.2, 6)} look={V(lerp(-4, 3, t / 5), 0, -6)} fov={45} near={0.01} far={10000} />
  </>
);

// ---------- 20: старый монитор — снимок, странная дуга у края ----------
const Monitor: React.FC<{ t: number }> = ({ t }) => {
  const { g, t: tex } = useCanvasTex(640, 480);
  g.fillStyle = "#050505"; g.fillRect(0, 0, 640, 480);
  // серп Io
  g.save(); g.beginPath(); g.arc(300, 260, 170, 0, Math.PI * 2); g.clip();
  const gr = g.createRadialGradient(220, 200, 20, 300, 260, 190); gr.addColorStop(0, "#d8d2b8"); gr.addColorStop(0.6, "#8a8470"); gr.addColorStop(1, "#1a1a16");
  g.fillStyle = gr; g.fillRect(0, 0, 640, 480);
  g.fillStyle = "rgba(0,0,0,0.85)"; g.beginPath(); g.arc(390, 300, 200, 0, Math.PI * 2); g.fill(); g.restore();
  // дуга извержения у края
  g.strokeStyle = "rgba(220,225,210,0.75)"; g.lineWidth = 5; g.beginPath(); g.arc(150, 200, 48, Math.PI * 0.9, Math.PI * 1.75); g.stroke();
  // шум и строки
  for (let i = 0; i < 1400; i++) { const v = 40 + rnd(i + Math.floor(t * 12) * 13, 1) * 90; g.fillStyle = `rgba(${v},${v},${v},0.25)`; g.fillRect(rnd(i, 2) * 640, rnd(i, 3) * 480, 2, 2); }
  g.fillStyle = "rgba(255,255,255,0.04)"; for (let y = 0; y < 480; y += 4) g.fillRect(0, y, 640, 1);
  const hl = sm(3.2, 4.0, t);
  if (hl > 0) { g.strokeStyle = `rgba(255,214,10,${hl})`; g.lineWidth = 6; g.beginPath(); g.arc(150, 200, 78, 0, Math.PI * 2); g.stroke(); }
  g.font = "700 22px monospace"; g.fillStyle = "#9fd0a0"; g.fillText("VOYAGER 1  ·  09.03.1979", 20, 460);
  tex.needsUpdate = true;
  return (
    <group>
      <mesh><boxGeometry args={[2.2, 1.8, 1.6]} /><meshStandardMaterial color="#c9c2b0" roughness={0.7} /></mesh>
      <mesh position={[0, 0.05, 0.805]}><planeGeometry args={[1.8, 1.35]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[0, -1.0, 0.2]}><boxGeometry args={[1.0, 0.2, 0.8]} /><meshStandardMaterial color="#b0a998" /></mesh>
      <mesh position={[0, -1.15, 1.2]}><boxGeometry args={[2.0, 0.1, 0.7]} /><meshStandardMaterial color="#d4cdb8" /></mesh>
    </group>
  );
};
const ShotPhoto: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = sm(1.0, 4.5, t);
  return (
    <>
      <color attach="background" args={["#0b0d10"]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[2, 3, 4]} intensity={8} distance={12} color="#ffe2b8" />
      <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 6]} /><meshStandardMaterial color="#3a2e24" roughness={0.8} /></mesh>
      <Monitor t={t} />
      <Cam pos={V(lerp(1.4, -0.38, k), lerp(0.4, 0.15, k), lerp(4.2, 1.55, k))} look={V(lerp(0, -0.45, k), lerp(0, 0.2, k), 0.8)} fov={45} near={0.01} />
    </>
  );
};

// ---------- 21: первый извержение на другой планете — дуга на краю Io ----------
const ShotFirst: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const limb = onSphere(8, 95);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), limb.clone().normalize());
  return (
    <>
      <SpaceLight dir={V(-6, 2, 8)} k={3} amb={0.03} />
      <StarSky r={4000} k={0.6} />
      <Planet map="jupiter.jpg" pos={V(-9, 2.5, -26)} r={9} spin={1 + t * 0.01} tilt={0.05} glow="j" />
      <group rotation={[0, -1.2, 0]}>
        <Planet map="io.jpg" r={1} spin={1.0} />
        <group position={limb} quaternion={q}><Plume pos={V(0, 0, 0)} time={30 + t} n={3500} v={0.6} spread={0.6} g={0.82} size={0.1} col1="#fff0b8" col2="#a9c2ff" op={0.55} seed={71} /></group>
      </group>
      <Cam pos={V(Math.sin(0.35 + t * 0.03) * lerp(3.2, 2.6, sm(0, 5, t)), 0.35, Math.cos(0.35 + t * 0.03) * lerp(3.2, 2.6, sm(0, 5, t)))} look={V(-0.2, 0.1, 0)} fov={42} near={0.01} />
    </>
  );
};

// ---------- монтаж ----------
const tS = (at: number, R: React.FC<{ f: number; t: number }>, visor?: boolean): Shot => ({ at, visor, r: (f, vs) => <R f={f} t={vs - at} /> });
const SHOTS: Shot[] = [
  tS(190.2, ShotHop, true),
  tS(194.2, ShotGlow, true),
  { at: 196.6, visor: true, r: (f, vs) => <ShotGlow f={f} t={vs - 196.6} reveal /> },
  tS(199.95, ShotLoki),
  tS(204.65, ShotLokiSize),
  { at: 207.35, r: (f, vs) => <ShotLokiSize f={f} t={vs - 207.35} hessen /> },
  tS(209.15, ShotCrust),
  tS(217.1, ShotHot, true),
  tS(220.1, ShotCompare),
  tS(223.8, ShotMount, true),
  tS(228.85, ShotMountVs),
  tS(231.35, ShotCraters),
  tS(238.35, ShotFill),
  tS(241.05, ShotResurface),
  tS(245.85, ShotUmbrella, true),
  tS(252.55, ShotBallistic),
  tS(261.75, ShotSnowfall, true),
  tS(266.25, ShotPele),
  tS(271.0, ShotVoyager),
  tS(276.0, ShotPhoto),
  tS(284.3, ShotFirst),
];
const SFX: Sfx[] = [
  { at: 190.4, src: "ameise/sfx/steps_gravel.mp3", vol: 0.25, len: 110 },
  { at: 194.2, src: "ameise/sfx/rumble.mp3", vol: 0.25, len: 150 },
  { at: 199.2, src: "tiefsee/sfx/hiss.mp3", vol: 0.3, len: 120 },
  { at: 209.15, src: "ameise/sfx/thunder.mp3", vol: 0.25, len: 120 },
  { at: 212.4, src: "tiefsee/sfx/hiss.mp3", vol: 0.3, len: 120 },
  { at: 217.1, src: "io/sfx/beep.mp3", vol: 0.2, len: 60 },
  { at: 223.8, src: "ameise/sfx/wind.mp3", vol: 0.12, len: 140 },
  { at: 238.35, src: "ameise/sfx/rumble.mp3", vol: 0.25, len: 80 },
  { at: 245.85, src: "ameise/sfx/thunder.mp3", vol: 0.35, len: 120 },
  { at: 247.4, src: "ameise/sfx/rumble.mp3", vol: 0.35, len: 160 },
  { at: 252.55, src: "ameise/sfx/whoosh_deep.mp3", vol: 0.3, len: 90 },
  { at: 261.75, src: "ameise/sfx/wind_cold.mp3", vol: 0.15, len: 130 },
  { at: 271.0, src: "ameise/sfx/whoosh.mp3", vol: 0.2, len: 60 },
  { at: 276.0, src: "tiefsee/sfx/switch.mp3", vol: 0.25, len: 30 },
  { at: 279.5, src: "io/sfx/beep.mp3", vol: 0.15, len: 20 },
  { at: 284.3, src: "ameise/sfx/whoosh_deep.mp3", vol: 0.25, len: 90 },
];
const overlay = (f: number, vs: number) => (
  <>
    {vs >= 271.0 && vs < 276.0 && <div style={{ ...BIG, top: 80, fontSize: 130, opacity: ipc(vs, [273.6, 274.0, 275.6, 276.0], [0, 1, 1, 0]) }}>1979</div>}
  </>
);
const P = makePart({ start: START, end: END, shots: SHOTS, sfx: SFX, overlay });
export const IoPart3 = P.C;
export const P3_FRAMES = P.N;
void JUP_DIR; void useMemo;
