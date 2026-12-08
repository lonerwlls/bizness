// «Wie lange überlebst du im Marianengraben?» — ПРОБА 24 с (подача «как документалка»: планы со стороны, без ходьбы от первого лица).
// Рендер: npx remotion render src/tiefsee/index.tsx TS-probe out.mp4 --gl=swangle
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Cam, Ready, V, cl, hash, ip } from "../venus10/kit3d";
import { HudTimer } from "../eiszeit/parts";
import { VOICE } from "./voice_probe";

export const LEAD = 6;
export const PROBE_FRAMES = 720;
const at = (w: string, n = 1) => {
  let k = 0;
  for (const x of VOICE.words) if (x.w.replace(/[^\wäöüÄÖÜß]/g, "") === w && ++k === n) return Math.round(x.t * 30) + LEAD;
  throw new Error("word " + w);
};
const lin = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);

// ---------- небо (градиент) ----------
const skyTex = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = 16; c.height = 512;
    const g = c.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#2f5d8c"); gr.addColorStop(0.42, "#86a9c6"); gr.addColorStop(0.5, "#f1c79b"); gr.addColorStop(0.53, "#d79b72"); gr.addColorStop(1, "#203448");
    g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
})();
const SkyEnv: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const sc = new THREE.Scene();
    sc.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide })));
    const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5, 4) }));
    sun.position.set(-50, 8, -80); sc.add(sun);
    (scene as unknown as { _sky?: THREE.Texture })._sky = pm.fromScene(sc, 0.02).texture;
  }, [gl, scene]);
  scene.environment = (scene as unknown as { _sky?: THREE.Texture })._sky ?? null;
  return null;
};
const NoEnv: React.FC = () => { const { scene } = useThree(); scene.environment = null; return null; };
const Sky: React.FC = () => (
  <>
  <SkyEnv />
  <>
    <mesh><sphereGeometry args={[900, 32, 16]} /><meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
    <mesh position={[-420, 60, -700]}><sphereGeometry args={[28, 24, 16]} /><meshBasicMaterial color="#fff1d6" fog={false} /></mesh>
  </>
  </>
);

// ---------- океан: волны считаются по кадру (детерминированно) ----------
const WAVES = [[0.045, 0.9, 0.6, 0.0], [0.07, 0.55, -0.4, 1.3], [0.12, 0.28, 1.2, 2.1], [0.2, 0.14, -1.0, 0.7]];
export const waveY = (x: number, z: number, t: number) => {
  let y = 0;
  for (const [k, a, d, p] of WAVES) y += a * Math.sin(k * (x * Math.cos(d) + z * Math.sin(d)) + t * Math.sqrt(9.8 * k) + p);
  return y;
};
const Ocean: React.FC<{ f: number }> = ({ f }) => {
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(700, 700, 220, 220); g.rotateX(-Math.PI / 2); return g; }, []);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const t = f / 30;
  for (let i = 0; i < p.count; i++) p.setY(i, waveY(p.getX(i), p.getZ(i), t));
  p.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo}><meshStandardMaterial color="#123f5a" roughness={0.16} metalness={0.35} envMapIntensity={1.1} /></mesh>;
};

// ---------- судно с А-рамой на корме ----------
const Ship: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30, roll = Math.sin(t * 0.8) * 0.02, heave = waveY(0, 0, t) * 0.3;
  return (
    <group position={[0, heave, 0]} rotation={[roll, 0, roll * 0.5]}>
      <mesh position={[0, 1.2, 0]}><boxGeometry args={[34, 3.4, 9]} /><meshStandardMaterial color="#1f2b3a" roughness={0.6} /></mesh>
      <mesh position={[0, 3.2, 0]}><boxGeometry args={[34, 0.6, 9]} /><meshStandardMaterial color="#e9edf0" roughness={0.5} /></mesh>
      <mesh position={[17.5, 1.6, 0]} rotation={[0, 0, 0]}><cylinderGeometry args={[4.5, 4.5, 4.2, 3, 1, false, Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#1f2b3a" roughness={0.6} /></mesh>
      <mesh position={[6, 6, 0]}><boxGeometry args={[12, 5, 7]} /><meshStandardMaterial color="#f2f4f5" roughness={0.45} /></mesh>
      <mesh position={[7, 9.4, 0]}><boxGeometry args={[8, 2, 6]} /><meshStandardMaterial color="#f2f4f5" roughness={0.45} /></mesh>
      <mesh position={[7, 9.4, 3.02]}><boxGeometry args={[7, 0.8, 0.05]} /><meshStandardMaterial color="#14202c" roughness={0.1} metalness={0.6} /></mesh>
      <mesh position={[8, 12.5, 0]}><cylinderGeometry args={[0.15, 0.15, 5]} /><meshStandardMaterial color="#d9dde0" /></mesh>
      {/* А-рама */}
      {[-2.8, 2.8].map((z) => <mesh key={z} position={[-17, 7, z]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.6, 8, 0.6]} /><meshStandardMaterial color="#e2701f" roughness={0.5} /></mesh>)}
      <mesh position={[-18.9, 10.5, 0]}><boxGeometry args={[0.7, 0.7, 6.2]} /><meshStandardMaterial color="#e2701f" roughness={0.5} /></mesh>
    </group>
  );
};

// ---------- стальная капсула 2 м ----------
const Sphere: React.FC<{ pos: THREE.Vector3; rotY?: number; lamp?: number; cable?: number }> = ({ pos, rotY = 0, lamp = 0, cable = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh><sphereGeometry args={[1, 48, 32]} /><meshStandardMaterial color="#7d868c" metalness={0.85} roughness={0.32} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.005, 0.045, 10, 64]} /><meshStandardMaterial color="#59626a" metalness={0.9} roughness={0.3} /></mesh>
    {Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 1.03, 0, Math.sin(a) * 1.03]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#454c52" metalness={0.9} roughness={0.3} /></mesh>; })}
    {/* иллюминатор */}
    <group position={[0, 0.12, 0.97]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.34, 0.16, 40]} /><meshStandardMaterial color="#4b5359" metalness={0.9} roughness={0.25} /></mesh>
      <mesh position={[0, 0, 0.085]}><circleGeometry args={[0.22, 40]} /><meshPhysicalMaterial color="#06121b" roughness={0.05} metalness={0} clearcoat={1} envMapIntensity={0.35} emissive="#2a6f8f" emissiveIntensity={0.15 + lamp * 0.1} /></mesh>
      {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.09]}><sphereGeometry args={[0.022, 8, 6]} /><meshStandardMaterial color="#2f353a" metalness={0.9} /></mesh>; })}
    </group>
    {/* лампа */}
    <group position={[0, 0.62, 0.8]} rotation={[0.6, 0, 0]} scale={0.7}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.12, 0.2, 20]} /><meshStandardMaterial color="#30363b" metalness={0.8} /></mesh>
      <mesh position={[0, 0, 0.105]}><circleGeometry args={[0.085, 20]} /><meshBasicMaterial color={new THREE.Color("#3a3a3a").lerp(new THREE.Color("#fff6dc"), lamp)} /></mesh>
    </group>
    {lamp > 0.01 && <spotLight position={[0, 0.7, 1]} target-position={[0, -2, 8]} angle={0.45} penumbra={0.6} intensity={60 * lamp} distance={40} color="#fff1d0" />}
    {/* люк и проушина */}
    <mesh position={[0, 0.98, 0]}><cylinderGeometry args={[0.34, 0.38, 0.12, 32]} /><meshStandardMaterial color="#59626a" metalness={0.9} roughness={0.3} /></mesh>
    <mesh position={[0, 1.16, 0]}><torusGeometry args={[0.12, 0.035, 8, 20]} /><meshStandardMaterial color="#59626a" metalness={0.9} /></mesh>
    {cable > 0 && <mesh position={[0, 1.2 + cable / 2, 0]}><cylinderGeometry args={[0.025, 0.025, cable, 6]} /><meshStandardMaterial color="#222" /></mesh>}
  </group>
);

// ---------- брызги ----------
const Splash: React.FC<{ f: number; t0: number; pos: THREE.Vector3 }> = ({ f, t0, pos }) => {
  const u = (f - t0) / 30;
  if (u < 0 || u > 1.6) return null;
  return (
    <group position={pos}>
      {Array.from({ length: 90 }, (_, i) => {
        const a = hash(i, 1) * Math.PI * 2, sp = 2 + hash(i, 2) * 5, up = 4 + hash(i, 3) * 7;
        const x = Math.cos(a) * sp * u, z = Math.sin(a) * sp * u, y = up * u - 4.9 * u * u;
        if (y < -0.3) return null;
        return <mesh key={i} position={[x, y, z]}><sphereGeometry args={[0.08 + hash(i, 4) * 0.14, 6, 5]} /><meshStandardMaterial color="#eaf4f8" roughness={0.2} transparent opacity={Math.max(0, 1 - u * 0.7)} /></mesh>;
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0]}><ringGeometry args={[0.5 + u * 5, 1 + u * 5.5, 48]} /><meshBasicMaterial color="#ffffff" transparent opacity={Math.max(0, 0.7 - u * 0.5)} /></mesh>
    </group>
  );
};

// ---------- под водой: «морской снег», лучи, цвет по глубине ----------
export const waterColor = (depth: number) => {
  const k = Math.min(1, Math.log10(1 + depth) / Math.log10(1200));
  return new THREE.Color("#1b7a96").lerp(new THREE.Color("#02060b"), k);
};
const Snow: React.FC<{ cam: THREE.Vector3; n?: number; size?: number; color?: string }> = ({ cam, n = 1800, size = 0.06, color = "#cfe6ee" }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr = new Float32Array(n * 3);
  const B = 30;
  for (let i = 0; i < n; i++) {
    const wrap = (v: number, c: number) => c + ((((v - c) % B) + B * 1.5) % B) - B / 2;
    arr[i * 3] = wrap(hash(i, 1) * 400, cam.x); arr[i * 3 + 1] = wrap(hash(i, 2) * 400, cam.y); arr[i * 3 + 2] = wrap(hash(i, 3) * 400, cam.z);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  return <points geometry={geo}><pointsMaterial color={color} size={size} transparent opacity={0.75} depthWrite={false} /></points>;
};
const Rays: React.FC<{ f: number; y0: number; k: number }> = ({ f, y0, k }) => (
  <group position={[0, y0, 0]}>
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[(hash(i, 1) - 0.5) * 30, -14, (hash(i, 2) - 0.5) * 30 - 10]} rotation={[0.15, hash(i, 3) * 3, 0.1 + Math.sin(f / 40 + i) * 0.05]}>
        <cylinderGeometry args={[0.6, 2.6, 30, 12, 1, true]} />
        <meshBasicMaterial color="#bfe9f5" transparent opacity={0.06 * k} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    ))}
  </group>
);
const Under: React.FC<{ depth: number; cam: THREE.Vector3; f: number; rays?: number }> = ({ depth, cam, f, rays = 0 }) => {
  const c = waterColor(depth);
  return (
    <>
      <NoEnv />
      <color attach="background" args={[c]} />
      <fog attach="fog" args={[c, 2, Math.max(14, 70 - depth / 30)]} />
      <ambientLight intensity={Math.max(0.05, 1 - depth / 400)} color="#9fd6e6" />
      <directionalLight position={[3, 20, 4]} intensity={Math.max(0, 2 - depth / 120)} color="#cdeef7" />
      <Snow cam={cam} />
      {depth > 250 && <Snow cam={cam} n={260} size={0.14} color={f % 20 < 10 ? "#5fe8ff" : "#7affd2"} />}
      {rays > 0 && <Rays f={f} y0={cam.y + 10} k={rays} />}
    </>
  );
};

// ---------- поперечный разрез впадины с Эверестом ----------
const TrenchCut: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const grow = ip(f, [t0 + 10, t0 + 45], [0, 1]);
  const prof = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-260, 5); s.lineTo(-260, -30); s.lineTo(-120, -45); s.lineTo(-50, -70); s.lineTo(-18, -106); s.lineTo(0, -109.35); s.lineTo(20, -104); s.lineTo(55, -66); s.lineTo(130, -48); s.lineTo(260, -40); s.lineTo(260, -140); s.lineTo(-260, -140); s.lineTo(-260, 5);
    return new THREE.ExtrudeGeometry(s, { depth: 40, bevelEnabled: false });
  }, []);
  const mtn = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector2(Math.max(0.01, 26 * Math.pow(1 - u, 1.4) * (0.85 + 0.15 * hash(i, 5))), u * 88.49)); }
    return new THREE.LatheGeometry(pts, 7);
  }, []);
  return (
    <>
      <NoEnv />
      <color attach="background" args={["#071521"]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[40, 120, 80]} intensity={2.2} />
      {/* водная толща: градиент */}
      <mesh position={[0, -55, -30]}><planeGeometry args={[600, 112]} /><meshBasicMaterial color="#0b2d44" /></mesh>
      <mesh position={[0, 0.3, -29]}><planeGeometry args={[600, 1.2]} /><meshBasicMaterial color="#9fd3e6" /></mesh>
      <mesh geometry={prof} position={[0, 0, -40]}><meshStandardMaterial color="#3a3029" roughness={0.95} /></mesh>
      <group position={[0, -109.35, -8]} scale={[1, grow, 1]}>
        <mesh geometry={mtn}><meshStandardMaterial color="#7d7a78" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 80, 0]} scale={[1, 1, 1]}><coneGeometry args={[6.2, 8.5, 7]} /><meshStandardMaterial color="#f4f7fa" roughness={0.7} flatShading /></mesh>
      </group>
    </>
  );
};

// ---------- HUD ----------
const fmtM = (m: number) => Math.round(m).toLocaleString("de-DE") + " m";
const Depth: React.FC<{ m: number; o: number }> = ({ m, o }) => (
  <div style={{ position: "absolute", right: 80, top: 380, opacity: o, textAlign: "right", fontFamily: "IceMont", color: "white", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
    <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#FFD60A" }}>TIEFE</div>
    <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1 }}>{fmtM(m)}</div>
  </div>
);
const Label: React.FC<{ x: number; y: number; o: number; children: React.ReactNode; color?: string; size?: number }> = ({ x, y, o, children, color = "white", size = 44 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: o, fontFamily: "IceMont", fontWeight: 900, fontSize: size, color, textShadow: "0 3px 14px rgba(0,0,0,0.75)", whiteSpace: "nowrap" }}>{children}</div>
);

// ---------- композиция ----------
export const Probe: React.FC = () => {
  const f = useCurrentFrame();
  const T = { dive: at("Unter") - 6, cut: at("Der") - 4, kugel: at("Du") - 4, fenster: at("Ein") - 4, lampe: at("Lampe") - 4, luft: at("Luft") - 6, seil: at("Dann") - 4, gekappt: at("gekappt"), unten: at("Wie") - 2, teaser: at("unten") + 14 };
  const ropeCut = T.gekappt + 2;
  const STOCK_END = T.gekappt - 4;
  const t = f / 30;
  let scene: React.ReactNode = null;
  let stock: { src: string; from: number; to: number; start: number; label?: string } | null = null;
  let depthM = -1;

  if (f < T.dive) {
    // 1. над океаном на рассвете, облёт судна
    const u = f / T.dive;
    const pos = V(-52 + u * 14, 5 + waveY(-52 + u * 14, 26, t) * 0.25, 30 - u * 6);
    scene = (<><Sky /><fog attach="fog" args={["#c9b39d", 120, 850]} /><ambientLight intensity={0.35} /><directionalLight position={[-400, 80, -700]} intensity={3} color="#ffd9b0" /><hemisphereLight args={["#9ec3e0", "#0b2233", 0.6]} />
      <Ocean f={f} /><Ship f={f} /><Sphere pos={V(-18.9, 6.2 + waveY(0, 0, t) * 0.3, 0)} cable={3.1} /><Cam pos={pos} look={V(-12, 5, 0)} fov={40} /></>);
  } else if (f < T.cut) {
    // 2. камера ныряет: 11 км за 3 секунды, цвет уходит в черноту
    const u = lin(f, [T.dive + 12, T.cut - 4], [0, 1]);
    depthM = 10935 * Math.pow(u, 2.2);
    const above = f < T.dive + 12;
    if (above) {
      const k = (f - T.dive) / 12;
      const pos = V(-32, 8 - k * 11, 10 - k * 4);
      scene = (<><Sky /><fog attach="fog" args={["#c9b39d", 120, 850]} /><ambientLight intensity={0.35} /><directionalLight position={[-400, 80, -700]} intensity={3} color="#ffd9b0" /><hemisphereLight args={["#9ec3e0", "#0b2233", 0.6]} />
        <Ocean f={f} /><Ship f={f} /><Cam pos={pos} look={pos.clone().add(V(0.5, -10, -1.5 + k))} fov={60} /></>);
    } else {
      const cam = V(0, -depthM * 0.05, 0);
      scene = (<><Under depth={depthM} cam={cam} f={f} rays={lin(depthM, [0, 150], [1, 0])} /><Cam pos={cam} look={cam.clone().add(V(0.3, -10, 1))} fov={70} roll={f * 0.01} /></>);
    }
  } else if (f < T.kugel) {
    // 3. разрез: Эверест целиком помещается во впадину — и сверху ещё 2 км воды
    const u = (f - T.cut) / (T.kugel - T.cut);
    scene = (<><TrenchCut f={f} t0={T.cut} /><Cam pos={V(-20 + u * 15, -58, 150 - u * 20)} look={V(0, -58, 0)} fov={55} /></>);
  } else if (f < T.seil) {
    // 4–7. капсула на тросе над палубой: облёт, иллюминатор, лампа, воздух
    const lamp = ip(f, [T.lampe + 4, T.lampe + 10], [0, 1]);
    const S = V(-18.9, 6.2 + waveY(0, 0, t) * 0.3, 0);
    let pos: THREE.Vector3, look = S.clone(), fov = 40;
    if (f < T.fenster) { const a = lin(f, [T.kugel, T.fenster], [-0.9, 0.1]); pos = S.clone().add(V(Math.sin(a) * 8, 1.2 - (f - T.kugel) * 0.004, Math.cos(a) * 8)); }
    else if (f < T.luft) { const u = lin(f, [T.fenster, T.luft], [0, 1]); pos = S.clone().add(V(0.6 - u * 0.4, 0.4, 3.6 - u * 1.3)); look = S.clone().add(V(0, 0.25, 0.9)); fov = 38; }
    else { const a = lin(f, [T.luft, T.seil], [-0.5, -1.3]); pos = S.clone().add(V(Math.sin(a) * 6, -0.4, Math.cos(a) * 6)); }
    scene = (<><Sky /><fog attach="fog" args={["#c9b39d", 120, 850]} /><ambientLight intensity={0.35} /><directionalLight position={[-400, 80, -700]} intensity={3} color="#ffd9b0" /><hemisphereLight args={["#9ec3e0", "#0b2233", 0.6]} />
      <Ocean f={f} /><Ship f={f} /><Sphere pos={S} rotY={0.2} lamp={lamp} cable={3.1} /><Cam pos={pos} look={look} fov={fov} /></>);
  } else if (f < T.unten) {
    // 8. настоящая съёмка спуска аппарата → трос рвётся, капсула падает в воду
    if (f < STOCK_END) stock = { src: "rov", from: T.seil, to: STOCK_END, start: 2, label: "ECHTE AUFNAHME · NOAA" };
    const drop = Math.max(0, f - ropeCut) / 30;
    const S = V(-18.9, 6.2 - 4.9 * drop * drop * 1.2, 0);
    const swing = f < ropeCut ? Math.sin(f / 3) * 0.05 : 0;
    scene = (<><Sky /><fog attach="fog" args={["#c9b39d", 120, 850]} /><ambientLight intensity={0.35} /><directionalLight position={[-400, 80, -700]} intensity={3} color="#ffd9b0" /><hemisphereLight args={["#9ec3e0", "#0b2233", 0.6]} />
      <Ocean f={f} /><Ship f={f} />{S.y > -1.5 && <Sphere pos={S} rotY={0.2 + swing} lamp={1} cable={f < ropeCut ? 4 : 0} />}
      {f >= ropeCut && <mesh position={[-18.9, 10.3 + Math.min(2, (f - ropeCut) * 0.3), 0]} rotation={[0, 0, Math.sin(f) * 0.6]}><cylinderGeometry args={[0.025, 0.025, 2.4, 6]} /><meshStandardMaterial color="#222" /></mesh>}
      <Splash f={f} t0={ropeCut + 18} pos={V(-18.9, 0, 0)} />
      <Cam pos={V(-30, 4.5, 12)} look={V(-19, 3.5, 0)} fov={46} /></>);
  } else {
    // 9. под водой: капсула с лампой уходит вниз, в темноту
    const u = (f - T.unten) / (PROBE_FRAMES - T.unten);
    const S = V(0, -2 - u * 16, 0);
    const cam = V(3.2, -1.2 - u * 11, 6.5);
    depthM = Math.max(0, -S.y - 1);
    scene = (<><Under depth={8 + u * 60} cam={cam} f={f} rays={1 - u} /><Sphere pos={S} rotY={0.5} lamp={1} />
      {Array.from({ length: 30 }, (_, i) => { const k = ((f * 0.04 + hash(i, 1)) % 1); return <mesh key={i} position={[S.x + (hash(i, 2) - 0.5) * 1.2, S.y + 1 + k * 6, S.z + (hash(i, 3) - 0.5) * 1.2]}><sphereGeometry args={[0.04 + hash(i, 4) * 0.06, 8, 6]} /><meshStandardMaterial color="#e8fbff" transparent opacity={0.7 * (1 - k)} /></mesh>; })}
      <Cam pos={cam} look={S.clone().add(V(0, -0.8, 0))} fov={50} /></>);
    if (f >= T.teaser) stock = { src: "angler_dark", from: T.teaser, to: PROBE_FRAMES, start: 0 };
  }

  const shake = f >= ropeCut && f < ropeCut + 24 ? Math.sin(f * 0.9) * (1 - (f - ropeCut) / 24) * 8 : 0;
  const flash = Math.max(...[T.dive + 12, T.cut, T.kugel, T.seil, STOCK_END, T.unten, T.teaser].map((c) => lin(f, [c - 4, c, c + 5], [0, 0.85, 0])));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
        <ThreeCanvas width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 45, near: 0.05, far: 3000 }}>
          <Ready f={f}>{scene}</Ready>
        </ThreeCanvas>
      </AbsoluteFill>
      {stock && (
        <Sequence from={stock.from} durationInFrames={stock.to - stock.from}>
          <AbsoluteFill style={{ transform: `scale(${lin(f, [stock.from, stock.to], [1.04, 1.14])})` }}>
            <OffthreadVideo src={staticFile(`tiefsee/stock/${stock.src}.mp4`)} startFrom={Math.round(stock.start * 30)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </AbsoluteFill>
          {stock.label && <div style={{ position: "absolute", left: 70, bottom: 60, fontFamily: "IceMont", fontWeight: 800, fontSize: 28, letterSpacing: 2, color: "white", background: "rgba(14,22,34,0.75)", padding: "10px 22px", borderRadius: 12, borderLeft: "6px solid #FFD60A" }}>{stock.label}</div>}
        </Sequence>
      )}
      {/* надписи — только цифры */}
      {f >= T.dive + 12 && f < T.cut && <Depth m={depthM} o={1} />}
      {f >= T.cut && f < T.kugel && (
        <>
          <Label x={1180} y={170} o={lin(f, [T.cut + 4, T.cut + 12], [0, 1])} color="#9fd3e6" size={40}>Meeresspiegel</Label>
          <Label x={1080} y={560} o={lin(f, [T.cut + 30, T.cut + 40], [0, 1])}>Mount Everest · 8.849 m</Label>
          <Label x={1080} y={300} o={lin(f, [T.cut + 44, T.cut + 52], [0, 1])} color="#FFD60A">+ 2.086 m Wasser darüber</Label>
          <Label x={720} y={950} o={lin(f, [T.cut + 4, T.cut + 12], [0, 1])} color="#FFD60A" size={40}>Challengertief · 10.935 m</Label>
        </>
      )}
      {f >= T.kugel + 10 && f < T.fenster && <Label x={1250} y={520} o={lin(f, [T.kugel + 10, T.kugel + 18], [0, 1])} color="#FFD60A" size={64}>⌀ 2 m</Label>}
      {f >= T.luft && f < T.seil && (
        <div style={{ position: "absolute", left: 80, top: 420, fontFamily: "IceMont", color: "white", opacity: lin(f, [T.luft, T.luft + 8], [0, 1]), textShadow: "0 3px 14px rgba(0,0,0,0.75)" }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#7fe3ff" }}>O2 · LUFT</div>
          <div style={{ fontSize: 96, fontWeight: 900 }}>12:00:00</div>
        </div>
      )}
      {f >= T.unten && f < T.teaser && <Depth m={depthM} o={lin(f, [T.unten, T.unten + 8], [0, 1])} />}
      {f >= T.unten + 6 && <HudTimer sec={Math.max(0, (f - T.unten - 6) / 30)} />}
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.6, pointerEvents: "none" }} />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "black", opacity: lin(f, [PROBE_FRAMES - 12, PROBE_FRAMES], [0, 1]) }} />
      <Sequence from={LEAD}><Audio src={staticFile("tiefsee/voice.mp3")} /></Sequence>
      <Audio src={staticFile("ameise/music/Lightless_Dawn.mp3")} volume={(x) => 0.22 * lin(x, [0, 20, PROBE_FRAMES - 20, PROBE_FRAMES], [0, 1, 1, 0])} />
      <Sequence from={0} durationInFrames={T.dive + 12}><Audio src={staticFile("ameise/sfx/wind.mp3")} volume={0.12} /></Sequence>
      <Sequence from={T.dive + 8} durationInFrames={40}><Audio src={staticFile("ameise/sfx/splash.mp3")} volume={0.25} /></Sequence>
      <Sequence from={T.dive + 12} durationInFrames={T.cut - T.dive - 12}><Audio src={staticFile("ameise/sfx/whoosh_deep.mp3")} volume={0.35} /></Sequence>
      <Sequence from={T.cut + 10} durationInFrames={60}><Audio src={staticFile("ameise/sfx/rumble.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.kugel} durationInFrames={T.seil - T.kugel}><Audio src={staticFile("ameise/sfx/wind.mp3")} volume={0.1} /></Sequence>
      <Sequence from={ropeCut} durationInFrames={20}><Audio src={staticFile("ameise/sfx/whoosh.mp3")} volume={0.35} /></Sequence>
      <Sequence from={ropeCut + 18} durationInFrames={50}><Audio src={staticFile("ameise/sfx/splash.mp3")} volume={0.45} /></Sequence>
      <Sequence from={T.unten} durationInFrames={PROBE_FRAMES - T.unten}><Audio src={staticFile("ameise/sfx/rumble.mp3")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};
