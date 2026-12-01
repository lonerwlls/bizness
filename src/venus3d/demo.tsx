// 3D-проба нового уровня для «Venus»: полёт к планете → сквозь облака → посадка Венеры-13 → жар (464 °C), свинец плавится.
// Рендер: npx remotion render src/venus3d/index.tsx Ven3d-demo out/x.mp4 --gl=swangle
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Grain } from "../eiszeit/kit";
import { HeatHaze } from "../venus/kit";

export const DEMO_FRAMES = 780;
const A_END = 150, B_END = 330; // A — планета, B — облака, C — поверхность
const VOICE_AT = B_END; // голос части 4 («Dann landest du …»)
const sec = (s: number) => VOICE_AT + 6 + Math.round(s * 30);
const T_LAND = sec(0.3), T_464 = sec(5.9), T_PIZZA = sec(9.8), T_BLEI = sec(12.4);

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sm = (t: number) => t * t * (3 - 2 * t);
const ip = (f: number, a: number[], b: number[]) => interpolate(f, a, b, { ...cl, easing: sm });

// ---------- текстуры: грузим все заранее, сцену рисуем только когда готовы ----------
const TEX_FILES = ["venus_tex.jpg", "cloud.png", "ground.jpg"];
const TEX: Record<string, THREE.Texture> = {};
const texReady = Promise.all(TEX_FILES.map((file) => new Promise<void>((res) => {
  new THREE.TextureLoader().load(staticFile(`venus3d/${file}`), (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
    TEX[file] = t; res();
  }, undefined, () => res());
})));
const useTex = (file: string) => TEX[file];
const useTexReady = () => {
  const [ok, setOk] = useState(TEX_FILES.every((f) => TEX[f]));
  const [h] = useState(() => (ok ? null : delayRender("textures")));
  useEffect(() => { if (!ok) texReady.then(() => { setOk(true); }); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const t = setTimeout(() => continueRender(h), 50); return () => clearTimeout(t); } }, [ok, h]);
  return ok;
};

// простой value-noise для рельефа
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = sm(xf), v = sm(yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => { let s = 0, a = 0.5, k = 1; for (let i = 0; i < 5; i++) { s += a * vnoise(x * k, y * k); k *= 2; a *= 0.5; } return s; };
const groundH = (x: number, z: number) => {
  const r = Math.hypot(x, z);
  const flat = Math.min(1, Math.max(0, (r - 4) / 10)); // ровная площадка под аппаратом
  const near = Math.min(1, Math.max(0, (r - 2.4) / 2));
  return (fbm(x * 0.06, z * 0.06) - 0.5) * 6 * flat + (fbm(x * 0.4, z * 0.4) - 0.5) * 0.35 * near;
};

// ---------- камера ----------
const Cam: React.FC<{ pos: THREE.Vector3; look: THREE.Vector3; fov?: number }> = ({ pos, look, fov = 40 }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.copy(pos); c.lookAt(look);
  if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
  return null;
};

// ---------- сцена A: планета ----------
const atmoMat = () => new THREE.ShaderMaterial({
  transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false,
  uniforms: { c: { value: new THREE.Color("#ffd89a") } },
  vertexShader: "varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
  fragmentShader: "uniform vec3 c; varying vec3 n; varying vec3 v; void main(){ float k=pow(1.0-abs(dot(n,v)),3.0); gl_FragColor=vec4(c*k*1.6,k); }",
});
const Stars: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(); const p: number[] = [];
    for (let i = 0; i < 2500; i++) { const u = hash(i, 1) * 2 - 1, t = hash(i, 2) * Math.PI * 2, r = 300; const s = Math.sqrt(1 - u * u); p.push(r * s * Math.cos(t), r * u, r * s * Math.sin(t)); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#ffffff" size={1.2} sizeAttenuation={false} /></points>;
};
const ScenePlanet: React.FC<{ f: number }> = ({ f }) => {
  const tex = useTex("venus_tex.jpg");
  const atmo = useMemo(atmoMat, []);
  const d = ip(f, [0, A_END], [11, 3.3]);
  const ang = f * 0.004;
  return (
    <>
      <color attach="background" args={["#03040b"]} />
      <Stars />
      <ambientLight intensity={0.08} />
      <directionalLight position={[-6, 2, 4]} intensity={3.2} color="#fff4e0" />
      <mesh rotation={[0.15, ang, 0.05]}><sphereGeometry args={[1, 96, 64]} /><meshStandardMaterial map={tex} roughness={0.95} metalness={0} /></mesh>
      <mesh scale={1.012} material={atmo}><sphereGeometry args={[1, 64, 48]} /></mesh>
      <Cam pos={new THREE.Vector3(Math.sin(f * 0.003) * d * 0.25, 0.15 * d * 0.2, d)} look={new THREE.Vector3(0, ip(f, [0, A_END], [0, 0.55]), 0)} />
    </>
  );
};

// ---------- сцена B: облака ----------
const SceneClouds: React.FC<{ f: number }> = ({ f }) => {
  const tex = useTex("cloud.png");
  const t = (f - A_END) / (B_END - A_END);
  const camY = ip(f, [A_END, B_END], [60, 4]);
  const col = new THREE.Color().lerpColors(new THREE.Color("#c9a467"), new THREE.Color("#6a2a0c"), sm(t));
  const layers = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ y: 62 - i * 0.85, x: (hash(i, 7) - 0.5) * 40, z: (hash(i, 8) - 0.5) * 30 - 6, s: 18 + hash(i, 9) * 22, r: hash(i, 3) * Math.PI })), []);
  const landerY = ip(f, [B_END - 60, B_END + 15], [camY + 14, 0.2]);
  return (
    <>
      <color attach="background" args={[col.getStyle()]} />
      <fog attach="fog" args={[col.getStyle(), 12, 90]} />
      <ambientLight intensity={1.1} color="#ffe2b0" />
      <directionalLight position={[2, 10, 3]} intensity={1.4} color="#fff0d0" />
      {layers.map((L, i) => (
        <mesh key={i} position={[L.x, L.y, L.z]} rotation={[-Math.PI / 2, 0, L.r + f * 0.002 * (i % 2 ? 1 : -1)]}>
          <planeGeometry args={[L.s * 2, L.s]} />
          <meshBasicMaterial map={tex} transparent depthWrite={false} opacity={0.85} color={new THREE.Color().lerpColors(new THREE.Color("#fffaea"), new THREE.Color("#f0a35a"), Math.min(1, Math.max(0, (60 - L.y) / 60)))} side={THREE.DoubleSide} fog />
        </mesh>
      ))}
      {f > B_END - 70 && <Lander pos={new THREE.Vector3(1.2, landerY - 3, -2)} glow={0} brake />}
      <Cam pos={new THREE.Vector3(Math.sin(t * 2) * 2, camY, 8 - t * 6)} look={new THREE.Vector3(Math.sin(t * 2) * 1.2, camY - 6, -6)} fov={60} />
    </>
  );
};

// ---------- 3D Венера-13 ----------
const Metal: React.FC<{ c?: string; glow: number }> = ({ c = "#c9ced6", glow }) => (
  <meshStandardMaterial color={c} metalness={0.6} roughness={0.35} emissive="#c2300a" emissiveIntensity={glow * 0.7} />
);
const Lander: React.FC<{ pos: THREE.Vector3; glow: number; brake?: boolean; squash?: number }> = ({ pos, glow, brake = true, squash = 0 }) => (
  <group position={pos} scale={[1 + squash * 0.06, 1 - squash * 0.08, 1 + squash * 0.06]}>
    {/* посадочное кольцо */}
    <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.25, 0.2, 16, 48]} /><Metal c="#8d959f" glow={glow * 0.6} /></mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const p1 = new THREE.Vector3(Math.cos(a) * 1.2, 0.3, Math.sin(a) * 1.2), p2 = new THREE.Vector3(Math.cos(a) * 0.45, 0.85, Math.sin(a) * 0.45);
      const mid = p1.clone().add(p2).multiplyScalar(0.5), len = p1.distanceTo(p2);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      return <mesh key={i} position={mid} quaternion={q}><cylinderGeometry args={[0.05, 0.05, len, 8]} /><Metal c="#6f777f" glow={glow * 0.5} /></mesh>;
    })}
    {/* шар-отсек */}
    <mesh position={[0, 1.55, 0]}><sphereGeometry args={[0.95, 48, 32]} /><Metal glow={glow} /></mesh>
    <mesh position={[0, 1.55, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.97, 0.05, 12, 48]} /><Metal c="#7b838b" glow={glow} /></mesh>
    {/* тормозной диск */}
    {brake && <mesh position={[0, 2.35, 0]}><cylinderGeometry args={[1.55, 1.55, 0.09, 48]} /><Metal c="#e2e6ea" glow={glow * 0.8} /></mesh>}
    {/* антенна */}
    <mesh position={[0, 2.75, 0]}><cylinderGeometry args={[0.18, 0.28, 0.7, 24]} /><Metal c="#d9dde2" glow={glow} /></mesh>
    <mesh position={[0, 3.25, 0]}><coneGeometry args={[0.32, 0.4, 24]} /><Metal c="#f0f2f4" glow={glow} /></mesh>
    {/* камеры-иллюминаторы */}
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.75, 1.3, 0.5]}><cylinderGeometry args={[0.12, 0.12, 0.25, 16]} /><meshStandardMaterial color="#1a1d22" emissive="#ff6a20" emissiveIntensity={glow * 0.8} /></mesh>)}
  </group>
);

// ---------- сцена C: поверхность ----------
const Ground: React.FC = () => {
  const tex = useTex("ground.jpg");
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(160, 160, 220, 220); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals(); return g;
  }, []);
  tex.repeat.set(10, 10);
  return <mesh geometry={geo}><meshStandardMaterial map={tex} roughness={0.95} metalness={0} /></mesh>;
};
const Slabs: React.FC<{ glow: number }> = ({ glow }) => {
  const items = useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const a = hash(i, 21) * Math.PI * 2, r = 3.2 + hash(i, 22) * 30;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - 4.2, z - 3.8) < 3.2) return null;
    return { x, z, y: groundH(x, z), s: 0.4 + hash(i, 23) * 1.6, ry: hash(i, 24) * 6, tilt: (hash(i, 25) - 0.5) * 0.4 };
  }), []);
  return (
    <>
      {items.map((s, i) => s && (
        <mesh key={i} position={[s.x, s.y + s.s * 0.12, s.z]} rotation={[s.tilt, s.ry, s.tilt * 0.5]} scale={[s.s * 1.6, s.s * 0.35, s.s]}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#6e3e22" roughness={1} flatShading emissive="#ff3a00" emissiveIntensity={glow * 0.18} />
        </mesh>
      ))}
    </>
  );
};
const Dust: React.FC<{ f: number }> = ({ f }) => {
  const t = f - T_LAND;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(); const p: number[] = [];
    for (let i = 0; i < 400; i++) p.push(0, 0, 0);
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return g;
  }, []);
  if (t < 0 || t > 90) return null;
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const a = hash(i, 31) * Math.PI * 2, v = 0.05 + hash(i, 32) * 0.12, up = hash(i, 33) * 0.05;
    const r = 1.3 + v * t * (1 - t / 220);
    p.setXYZ(i, Math.cos(a) * r, 0.1 + up * t - 0.0004 * t * t, Math.sin(a) * r);
  }
  p.needsUpdate = true;
  return <points geometry={geo}><pointsMaterial color="#c98a4a" size={0.16} transparent opacity={interpolate(t, [0, 90], [0.9, 0], cl)} depthWrite={false} /></points>;
};
const LEAD = { x: 2.2, z: 1.6 };
const LeadBar: React.FC<{ f: number }> = ({ f }) => {
  const m = ip(f, [T_BLEI - 4, T_BLEI + 45], [0, 1]);
  if (f < T_PIZZA) return null;
  const y = groundH(LEAD.x, LEAD.z);
  return (
    <group position={[LEAD.x, y, LEAD.z]} rotation={[0, 0.5, 0]}>
      {m < 0.98 && (
        <mesh position={[0, 0.18 * (1 - m), 0]} scale={[1 - m * 0.3, Math.max(0.02, 1 - m), 1 - m * 0.3]}>
          <boxGeometry args={[0.9, 0.36, 0.45]} />
          <meshStandardMaterial color="#9aa3ae" metalness={0.35} roughness={0.3} emissive="#ff6a20" emissiveIntensity={m * 0.4} />
        </mesh>
      )}
      {m > 0.05 && (
        <mesh position={[0.1 * m, 0.02, 0]} scale={[0.4 + m * 1.1, 0.04 + 0.03 * (1 - m), 0.3 + m * 0.8]}>
          <sphereGeometry args={[1, 40, 20]} />
          <meshStandardMaterial color="#e8edf2" metalness={0.5} roughness={0.08} emissive="#ff7a30" emissiveIntensity={0.25} />
        </mesh>
      )}
    </group>
  );
};
const SceneSurface: React.FC<{ f: number }> = ({ f }) => {
  const land = ip(f, [B_END, T_LAND], [0, 1]);
  const landerY = interpolate(land, [0, 1], [3.2, 0.02]);
  const glow = ip(f, [T_464 - 10, T_464 + 60], [0, 1]) * (0.75 + 0.25 * Math.sin(f / 5));
  const squash = f >= T_LAND ? Math.max(0, Math.sin((f - T_LAND) / 3) * Math.exp(-(f - T_LAND) / 8)) : 0;
  const shake = f >= T_LAND && f < T_LAND + 14 ? (14 - (f - T_LAND)) * 0.012 : 0;
  const ang = ip(f, [B_END, DEMO_FRAMES], [0.4, 2.2]);
  const rad = ip(f, [B_END, T_LAND + 30, DEMO_FRAMES], [9, 7, 6]);
  const hgt = ip(f, [B_END, T_LAND, DEMO_FRAMES], [4.5, 2.4, 1.8]);
  const orbit = new THREE.Vector3(Math.cos(ang) * rad, hgt, Math.sin(ang) * rad);
  const L = new THREE.Vector3(LEAD.x, groundH(LEAD.x, LEAD.z) + 0.2, LEAD.z);
  const close = L.clone().add(new THREE.Vector3(1.6, 1.0, 1.9));
  const k = ip(f, [T_PIZZA, T_PIZZA + 40], [0, 1]);
  const camPos = orbit.clone().lerp(close, k);
  const look = new THREE.Vector3(0, 2.1, 0).lerp(L, k);
  const fogC = new THREE.Color().lerpColors(new THREE.Color("#8a3a12"), new THREE.Color("#b2501a"), glow * 0.6);
  return (
    <>
      <color attach="background" args={[fogC.getStyle()]} />
      <fog attach="fog" args={[fogC.getStyle(), 6, 55]} />
      <hemisphereLight args={["#ffb36b", "#4a1e08", 1.3]} />
      <directionalLight position={[3, 12, 4]} intensity={1.2} color="#ffc27a" />
      <pointLight position={[0, 1.5, 0]} intensity={glow * 30} distance={9} color="#ff5a1a" />
      <Ground />
      <Slabs glow={glow} />
      <Lander pos={new THREE.Vector3(0, landerY, 0)} glow={glow} squash={squash} />
      <Dust f={f} />
      <LeadBar f={f} />
      <Cam pos={camPos.add(new THREE.Vector3(shake, shake, 0))} look={look} fov={42} />
    </>
  );
};

const Scene: React.FC<{ f: number }> = ({ f }) => {
  const ok = useTexReady();
  const { advance } = useThree();
  useEffect(() => { if (ok) advance(performance.now()); }, [ok, advance, f]);
  if (!ok) return null;
  return f < A_END ? <ScenePlanet f={f} /> : f < B_END ? <SceneClouds f={f} /> : <SceneSurface f={f} />;
};

// 2D-счётчик температуры (минимум текста — цифры понятны без языка)
const TempHud: React.FC<{ f: number }> = ({ f }) => {
  if (f < T_464 - 6) return null;
  const v = Math.round(ip(f, [T_464 - 6, T_464 + 24], [20, 464]));
  return (
    <div style={{ position: "absolute", left: 960, top: 40, transform: "translateX(-50%)", fontFamily: "IceMont", fontWeight: 900, fontSize: 110, color: "#ffd166", textShadow: "0 8px 0 rgba(0,0,0,0.5), 0 0 40px rgba(255,90,20,0.8)", fontVariantNumeric: "tabular-nums" }}>{v} °C</div>
  );
};

export const Venus3dDemo: React.FC = () => {
  const f = useCurrentFrame();
  const flashAB = interpolate(f, [A_END - 12, A_END, A_END + 10], [0, 1, 0], cl);
  const fadeBC = interpolate(f, [B_END - 8, B_END, B_END + 10], [0, 1, 0], cl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 40, near: 0.05, far: 1000 }}>
        <Scene f={f} />
      </ThreeCanvas>
      {f >= B_END && <HeatHaze k={ip(f, [T_464 - 10, T_464 + 40], [0.3, 1])} />}
      <TempHud f={f} />
      <AbsoluteFill style={{ background: "#fbe9bd", opacity: flashAB }} />
      <AbsoluteFill style={{ background: "#5a2408", opacity: fadeBC }} />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <Grain />
      <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [DEMO_FRAMES - 12, DEMO_FRAMES], [0, 1], cl) }} />
      <Sequence from={VOICE_AT}><Audio src={staticFile("venus/p4/voice.mp3")} endAt={Math.round(13.6 * 30)} /></Sequence>
      <Audio src={staticFile("iceage/wind.mp3")} loop volume={(fr) => (fr < A_END ? 0.05 : fr < B_END ? 0.35 : 0.15)} />
      <Sequence from={A_END - 10} durationInFrames={40}><Audio src={staticFile("iceage/whoosh.mp3")} volume={0.35} /></Sequence>
      <Sequence from={T_LAND} durationInFrames={30}><Audio src={staticFile("sfx/vine-boom.wav")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};

