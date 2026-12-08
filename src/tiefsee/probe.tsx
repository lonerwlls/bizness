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
import { Ship, SHEAVE, Rod } from "./ship3d";
import { Capsule } from "./capsule3d";
import { glowTex, rippleTex, rockTex, waterGradTex } from "./tex";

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
export const SkyEnv: React.FC = () => {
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
export const NoEnv: React.FC = () => { const { scene } = useThree(); scene.environment = null; return null; };
export const Sky: React.FC = () => (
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
export const Ocean: React.FC<{ f: number }> = ({ f }) => {
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(700, 700, 220, 220); g.rotateX(-Math.PI / 2); return g; }, []);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const t = f / 30;
  for (let i = 0; i < p.count; i++) p.setY(i, waveY(p.getX(i), p.getZ(i), t));
  p.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} receiveShadow frustumCulled={false}><meshStandardMaterial color="#123f5a" roughness={0.14} metalness={0.35} envMapIntensity={1.1} normalMap={rippleTex()} normalScale={new THREE.Vector2(0.12, 0.12)} /></mesh>;
};

// ---------- свет «золотого часа» с тенями ----------
export const DayLights: React.FC = () => (
  <>
    <ambientLight intensity={0.18} />
    <hemisphereLight args={["#a9c8e6", "#0d2a3a", 0.55]} />
    <directionalLight castShadow position={[-60, 70, 80]} intensity={3.4} color="#ffd3a0"
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-42} shadow-camera-right={42} shadow-camera-top={42} shadow-camera-bottom={-42}
      shadow-camera-near={1} shadow-camera-far={300} shadow-bias={-0.0003} shadow-normalBias={0.04} />
    <directionalLight position={[-420, 60, -700]} intensity={1.8} color="#ffbf80" />
  </>
);
export const shipMotion = (t: number) => ({ heave: waveY(0, 0, t) * 0.3, roll: Math.sin(t * 0.8) * 0.02 });
export const CAP_Y = 6.2; // центр капсулы, когда висит (в координатах судна)
// судно + океан + небо; children — в координатах судна (качаются вместе с ним)
export const World: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => {
  const m = shipMotion(f / 30);
  return (<><Sky /><fog attach="fog" args={["#c9b39d", 140, 900]} /><DayLights /><Ocean f={f} /><Ship f={f} heave={m.heave} roll={m.roll}>{children}</Ship></>);
};

// искры: вылетают из точки p в кадр t0, гаснут за ~0,4 с
export const Sparks: React.FC<{ f: number; t0: number; p: THREE.Vector3; n?: number; seed?: number; power?: number }> = ({ f, t0, p, n = 14, seed = 1, power = 1 }) => {
  const u = (f - t0) / 30;
  if (u < 0 || u > 0.55) return null;
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => {
        const a = hash(i, seed) * Math.PI * 2, e = (hash(i, seed + 1) - 0.3) * 1.6, sp = (2 + hash(i, seed + 2) * 5) * power;
        const x = Math.cos(a) * Math.cos(e) * sp * u, z = Math.sin(a) * Math.cos(e) * sp * u, y = Math.sin(e) * sp * u - 4.9 * u * u;
        const k = 1 - u / 0.55;
        return (<group key={i} position={[x, y, z]}>
          <mesh><sphereGeometry args={[0.018, 6, 4]} /><meshBasicMaterial color="#fff2b0" toneMapped={false} /></mesh>
          <sprite scale={0.16 * k + 0.04}><spriteMaterial map={glowTex()} color="#ffb347" transparent opacity={k} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
        </group>);
      })}
    </group>
  );
};

// светящаяся медуза: пульсирующий купол + щупальца из светящихся бусин
export const Jelly: React.FC<{ p: THREE.Vector3; s?: number; f: number; hue?: number; ph?: number }> = ({ p, s = 1, f, hue = 0.52, ph = 0 }) => {
  const pulse = Math.sin(f * 0.16 + ph);
  const col = new THREE.Color().setHSL(hue, 0.85, 0.6);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr: number[] = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    for (let j = 0; j < 14; j++) {
      const d = j / 13, r = 0.75 * (1 + pulse * 0.08) * (1 - d * 0.5);
      arr.push(Math.cos(a) * r + Math.sin(f * 0.07 + j * 0.5 + k) * 0.18 * d, -0.1 - d * 3.2, Math.sin(a) * r + Math.cos(f * 0.06 + j * 0.45 + k) * 0.18 * d);
    }
  }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
  return (
    <group position={[p.x, p.y + Math.sin(f * 0.05 + ph) * 0.3, p.z]} scale={s} rotation={[0.2 * Math.sin(ph), ph, 0.15]}>
      <mesh scale={[1 + pulse * 0.12, 0.8 - pulse * 0.12, 1 + pulse * 0.12]}>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color={col} transparent opacity={0.28} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
      <mesh scale={[0.45, 0.4, 0.45]} position={[0, 0.15, 0]}><sphereGeometry args={[1, 20, 12]} /><meshBasicMaterial color={col.clone().lerp(new THREE.Color("#ffffff"), 0.5)} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={1 + pulse * 0.12}><torusGeometry args={[1, 0.04, 8, 48]} /><meshBasicMaterial color={col} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></mesh>
      <points geometry={geo} frustumCulled={false}><pointsMaterial map={glowTex()} color={col} size={0.22} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></points>
      <sprite scale={5.5}><spriteMaterial map={glowTex()} color={col} transparent opacity={0.35 + pulse * 0.08} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></sprite>
    </group>
  );
};
// короткие вспышки живого света в темноте вокруг камеры
export const Flashes: React.FC<{ cam: THREE.Vector3; f: number; n?: number; R?: number }> = ({ cam, f, n = 22, R = 14 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const per = 36 + Math.floor(hash(i, 7) * 30), ph = Math.floor(hash(i, 8) * per), cyc = Math.floor((f + ph) / per), age = (f + ph) % per;
      if (age > 14) return null;
      const k = age < 4 ? age / 4 : 1 - (age - 4) / 10;
      const o = V((hash(i, cyc) - 0.5) * R * 2, (hash(i, cyc + 50) - 0.5) * R * 2, (hash(i, cyc + 90) - 0.5) * R * 2);
      const col = hash(i, 3) > 0.5 ? "#59f2ff" : "#7dffb5";
      return (<group key={i} position={cam.clone().add(o)}>
        {Array.from({ length: 6 }, (_, j) => <sprite key={j} position={[(hash(i * 7 + j, cyc) - 0.5) * 1.4, (hash(i * 7 + j, cyc + 3) - 0.5) * 1.4, (hash(i * 7 + j, cyc + 5) - 0.5) * 1.4]} scale={0.35 + hash(j, i) * 0.5}><spriteMaterial map={glowTex()} color={col} transparent opacity={k} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></sprite>)}
      </group>);
    })}
  </>
);

// ---------- брызги: капли, корона, пена ----------
export const Splash: React.FC<{ f: number; t0: number; pos: THREE.Vector3 }> = ({ f, t0, pos }) => {
  const u = (f - t0) / 30;
  if (u < 0 || u > 2.2) return null;
  const cr = Math.sin(Math.min(1, u / 0.9) * Math.PI);
  return (
    <group position={pos}>
      {Array.from({ length: 220 }, (_, i) => {
        const a = hash(i, 1) * Math.PI * 2, sp = 1 + hash(i, 2) * 7, up = 2 + hash(i, 3) * 11;
        const x = Math.cos(a) * sp * u, z = Math.sin(a) * sp * u, y = up * u - 4.9 * u * u;
        if (y < -0.3) return null;
        return <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[0.025 + hash(i, 4) * 0.07, 6, 5]} /><meshStandardMaterial color="#eef7fa" roughness={0.15} transparent opacity={Math.max(0, 0.9 - u * 0.5)} /></mesh>;
      })}
      {u < 0.9 && <mesh position={[0, 1.6 * cr, 0]} scale={[1 + u * 2.2, 1, 1 + u * 2.2]}><cylinderGeometry args={[1.3, 1.0, 3.2 * cr + 0.01, 32, 1, true]} /><meshStandardMaterial color="#f3fbfd" roughness={0.3} transparent opacity={0.28 * (1 - u)} side={THREE.DoubleSide} depthWrite={false} /></mesh>}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.25, 0]}><circleGeometry args={[1.5 + u * 4, 48]} /><meshStandardMaterial color="#e6f2f5" roughness={0.6} transparent opacity={Math.max(0, 0.75 - u * 0.32)} depthWrite={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}><ringGeometry args={[1.4 + u * 6, 2 + u * 6.8, 64]} /><meshBasicMaterial color="#ffffff" transparent opacity={Math.max(0, 0.8 - u * 0.4)} depthWrite={false} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <sprite key={"m" + i} position={[(hash(i, 9) - 0.5) * 4 * (0.4 + u), 1 + hash(i, 10) * 3 * Math.min(1, u * 2), (hash(i, 11) - 0.5) * 4 * (0.4 + u)]} scale={2 + u * 3}><spriteMaterial map={glowTex()} color="#f4fbff" transparent opacity={Math.max(0, 0.35 - u * 0.17)} depthWrite={false} /></sprite>)}
    </group>
  );
};

// ---------- под водой: «морской снег», лучи, цвет по глубине ----------
export const waterColor = (depth: number) => {
  const k = Math.min(1, Math.log10(1 + depth) / Math.log10(1200));
  return new THREE.Color("#1b7a96").lerp(new THREE.Color("#02060b"), k);
};
export const Snow: React.FC<{ cam: THREE.Vector3; n?: number; size?: number; color?: string }> = ({ cam, n = 1800, size = 0.06, color = "#cfe6ee" }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr = new Float32Array(n * 3);
  const B = 30;
  for (let i = 0; i < n; i++) {
    const wrap = (v: number, c: number) => c + ((((v - c) % B) + B * 1.5) % B) - B / 2;
    arr[i * 3] = wrap(hash(i, 1) * 400, cam.x); arr[i * 3 + 1] = wrap(hash(i, 2) * 400, cam.y); arr[i * 3 + 2] = wrap(hash(i, 3) * 400, cam.z);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  return <points geometry={geo} frustumCulled={false}><pointsMaterial map={glowTex()} color={color} size={size * 2.2} transparent opacity={0.8} depthWrite={false} /></points>;
};
export const Rays: React.FC<{ f: number; y0: number; k: number }> = ({ f, y0, k }) => (
  <group position={[0, y0, 0]}>
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[(hash(i, 1) - 0.5) * 30, -14, (hash(i, 2) - 0.5) * 30 - 10]} rotation={[0.15, hash(i, 3) * 3, 0.1 + Math.sin(f / 40 + i) * 0.05]}>
        <cylinderGeometry args={[0.6, 2.6, 30, 12, 1, true]} />
        <meshBasicMaterial color="#bfe9f5" transparent opacity={0.06 * k} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    ))}
  </group>
);
export const Under: React.FC<{ depth: number; cam: THREE.Vector3; f: number; rays?: number }> = ({ depth, cam, f, rays = 0 }) => {
  const c = waterColor(depth);
  return (
    <>
      <NoEnv />
      <color attach="background" args={[c]} />
      <fog attach="fog" args={[c, 2, Math.max(14, 70 - depth / 30)]} />
      <ambientLight intensity={Math.max(0.05, 1 - depth / 400)} color="#9fd6e6" />
      <directionalLight position={[3, 20, 4]} intensity={Math.max(0, 2 - depth / 120)} color="#cdeef7" />
      <Snow cam={cam} />
      {depth > 250 && <><Snow cam={cam} n={260} size={0.12} color="#6ff0ff" /><Flashes cam={cam} f={f} n={40} /></>}
      {rays > 0 && <Rays f={f} y0={cam.y + 10} k={rays} />}
    </>
  );
};

// ---------- поперечный разрез впадины с Эверестом (1 ед. = 100 м) ----------
export const TrenchCut: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const grow = ip(f, [t0 + 10, t0 + 45], [0, 1]);
  const prof = useMemo(() => {
    const s = new THREE.Shape();
    const P: [number, number][] = [[-260, -30], [-180, -38], [-120, -45], [-80, -55], [-50, -70], [-32, -88], [-18, -106], [0, -109.35], [20, -104], [36, -84], [55, -66], [90, -55], [130, -48], [200, -44], [260, -40]];
    s.moveTo(-260, 5);
    for (const [x, y] of P) s.lineTo(x, y + (x > -255 && x < 255 ? (hash(x, 3) - 0.5) * 3 : 0));
    s.lineTo(260, -140); s.lineTo(-260, -140); s.lineTo(-260, 5);
    return new THREE.ExtrudeGeometry(s, { depth: 40, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 2, bevelSegments: 2 });
  }, []);
  const mtn = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector2(Math.max(0.01, 28 * Math.pow(1 - u, 1.35)), u * 88.49)); }
    const g = new THREE.LatheGeometry(pts, 14).toNonIndexed();
    const p = g.attributes.position as THREE.BufferAttribute, cols: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
      const n = 1 + (hash(Math.round(a * 4), Math.round(y / 6)) - 0.5) * 0.45;
      p.setXYZ(i, Math.cos(a) * r * n, y, Math.sin(a) * r * n);
      const snow = y > 62 + hash(Math.round(a * 4), 2) * 10;
      const c = snow ? new THREE.Color("#f2f6fa") : new THREE.Color("#5f5853").lerp(new THREE.Color("#8d867f"), hash(Math.round(a * 4), Math.round(y / 6) + 7));
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    return g;
  }, []);
  const dot = ip(f, [t0, t0 + 40], [0, 1]);
  return (
    <>
      <NoEnv />
      <color attach="background" args={["#8fbad6"]} />
      <hemisphereLight args={["#cfe6f5", "#1a120c", 0.7]} />
      <directionalLight position={[60, 120, 140]} intensity={2.6} color="#fff1dc" />
      <directionalLight position={[-120, 20, 60]} intensity={0.6} color="#7fb8ff" />
      {/* небо над водой и толща воды с градиентом */}
      <mesh position={[0, 30, -31]}><planeGeometry args={[700, 60]} /><meshBasicMaterial color="#9cc7e0" /></mesh>
      <mesh position={[0, -70, -30]}><planeGeometry args={[700, 140]} /><meshBasicMaterial map={waterGradTex()} /></mesh>
      <mesh position={[0, 0.3, -29]}><planeGeometry args={[700, 0.8]} /><meshBasicMaterial color="#e8f7ff" /></mesh>
      <mesh geometry={prof} position={[0, 0, -40]}><meshStandardMaterial map={rockTex([0.035, 0.035], "rockcut")} color="#ffffff" emissive="#2a2018" roughness={0.95} /></mesh>
      {/* путь вниз: жёлтая точка опускается к дну */}
      <mesh position={[0, -dot * 108, 6]}><sphereGeometry args={[1.2, 16, 12]} /><meshBasicMaterial color="#FFD60A" toneMapped={false} /></mesh>
      <mesh position={[0, -dot * 54, 5.5]}><boxGeometry args={[0.35, dot * 108 + 0.01, 0.1]} /><meshBasicMaterial color="#FFD60A" transparent opacity={0.6} /></mesh>
      <group position={[0, -109.35, -8]} scale={[1, grow, 1]}>
        <mesh geometry={mtn}><meshStandardMaterial vertexColors roughness={0.9} flatShading /></mesh>
      </group>
    </>
  );
};

// ---------- HUD ----------
export const fmtM = (m: number) => Math.round(m).toLocaleString("de-DE") + " m";
export const Depth: React.FC<{ m: number; o: number }> = ({ m, o }) => (
  <div style={{ position: "absolute", right: 80, top: 380, opacity: o, textAlign: "right", fontFamily: "IceMont", color: "white", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
    <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#FFD60A" }}>TIEFE</div>
    <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1 }}>{fmtM(m)}</div>
  </div>
);
export const Label: React.FC<{ x: number; y: number; o: number; children: React.ReactNode; color?: string; size?: number }> = ({ x, y, o, children, color = "white", size = 44 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: o, fontFamily: "IceMont", fontWeight: 900, fontSize: size, color, textShadow: "0 3px 14px rgba(0,0,0,0.75)", whiteSpace: "nowrap" }}>{children}</div>
);

// ---------- композиция ----------
export const Probe: React.FC = () => {
  const f = useCurrentFrame();
  const T = { dive: at("Unter") - 6, cut: at("Der") - 4, kugel: at("Du") - 4, fenster: at("Ein") - 4, lampe: at("Lampe") - 4, luft: at("Luft") - 6, seil: at("Dann") - 4, gekappt: at("gekappt"), unten: at("Wie") - 2, teaser: at("unten") + 14 };
  const ropeCut = T.gekappt + 2;
  const t = f / 30;
  let scene: React.ReactNode = null;
  let stock: { src: string; from: number; to: number; start: number; label?: string } | null = null;
  let depthM = -1;

  const m = shipMotion(t);
  const SX = SHEAVE.x;
  // мировая позиция висящей капсулы (качка учтена приблизительно)
  const capW = V(SX, CAP_Y + m.heave, 0);
  if (f < T.dive) {
    // 1. над океаном на рассвете: низкий проход камеры к корме судна
    const u = ip(f, [0, T.dive], [0, 1]);
    const pos = V(-62 + u * 16, 3.2 + u * 2.5 + waveY(-62 + u * 16, 30, t) * 0.15, 34 - u * 8);
    scene = (<><World f={f}><Capsule pos={V(SX, CAP_Y, 0)} rotY={0.2} cable={2.86} /></World><Cam pos={pos} look={V(-14, 6 - u, 0)} fov={38} /></>);
  } else if (f < T.cut) {
    // 2. камера ныряет: 11 км за 3 секунды; мимо — светящиеся медузы и вспышки
    const u = lin(f, [T.dive + 12, T.cut - 4], [0, 1]);
    depthM = 10935 * Math.pow(u, 2.2);
    if (f < T.dive + 12) {
      const k = (f - T.dive) / 12;
      const pos = V(-36, 8 - k * 11, 12 - k * 4);
      scene = (<><World f={f}><Capsule pos={V(SX, CAP_Y, 0)} rotY={0.2} cable={2.86} /></World><Cam pos={pos} look={pos.clone().add(V(0.5, -10, -1.5 + k))} fov={60} /></>);
    } else {
      const cam = V(0, -depthM * 0.05, 0);
      const J: [number, number, number, number, number][] = [[-4, -12, -3, 0.55, 1.1], [5, -26, 2, 0.48, 1.6], [-3.5, -44, 3, 0.8, 1.3], [4, -70, -2, 0.55, 1.8], [-5, -105, 1, 0.9, 1.5], [3, -150, -3, 0.5, 2], [-4, -200, 2, 0.78, 2.2], [5, -255, -1, 0.52, 2.4], [-5, -320, -2, 0.9, 2.6], [4, -400, 2, 0.6, 2.8], [-4, -480, 0, 0.82, 3]];
      scene = (<><Under depth={depthM} cam={cam} f={f} rays={lin(depthM, [0, 150], [1, 0])} />
        {J.map(([x, y, z, h, sc], i) => <Jelly key={i} p={V(x, y, z)} s={sc} f={f} hue={h} ph={i * 1.7} />)}
        <Cam pos={cam} look={cam.clone().add(V(0.3, -10, 1))} fov={70} roll={(f - T.dive) * 0.008} /></>);
    }
  } else if (f < T.kugel) {
    // 3. разрез: Эверест целиком помещается во впадину — и сверху ещё 2 км воды
    const u = (f - T.cut) / (T.kugel - T.cut);
    scene = (<><TrenchCut f={f} t0={T.cut} /><Cam pos={V(-20 + u * 15, -58, 150 - u * 20)} look={V(0, -58, 0)} fov={55} /></>);
  } else if (f < T.seil) {
    // 4–7. капсула над водой за кормой: облёт, иллюминатор, лампы, баллоны с воздухом
    const lamp = ip(f, [T.lampe + 4, T.lampe + 10], [0, 1]);
    const o2 = ip(f, [T.luft, T.luft + 20], [0, 1]);
    let pos: THREE.Vector3, look = capW.clone(), fov = 40;
    if (f < T.fenster) { const a = lin(f, [T.kugel, T.fenster], [-1.1, 0.15]); pos = capW.clone().add(V(Math.sin(a) * 7.5, 1.4 - (f - T.kugel) * 0.006, Math.cos(a) * 7.5)); }
    else if (f < T.luft) { const u = lin(f, [T.fenster, T.luft], [0, 1]); pos = capW.clone().add(V(0.75 - u * 0.5, 0.55 - u * 0.1, 3.7 - u * 1.4)); look = capW.clone().add(V(0.15, 0.25, 0.9)); fov = 38; }
    else { const a = lin(f, [T.luft, T.seil], [-1.95, -1.15]); pos = capW.clone().add(V(Math.sin(a) * 3.3, 0.15, Math.cos(a) * 3.3)); look = capW.clone().add(V(-1.0, 0.1, -0.3)); fov = 42; }
    scene = (<><World f={f}><Capsule pos={V(SX, CAP_Y, 0)} rotY={0.2} lamp={lamp} cable={2.86} o2={o2} /></World><Cam pos={pos} look={look} fov={fov} /></>);
  } else if (f < T.unten) {
    // 8. трос под нагрузкой: лопаются пряди, искры → обрыв → капсула падает в воду
    const BR = 9.0, TOP = 9.85;
    const drop = Math.max(0, f - ropeCut) / 30;
    const capY = CAP_Y - 6.37 * drop * drop;
    const splashAt = ropeCut + 26;
    const swing = f < ropeCut ? Math.sin(f / 4) * 0.03 : drop * 0.6;
    const vib = f < ropeCut ? Math.sin(f * 1.7) * 0.012 * ip(f, [T.seil, ropeCut], [0.3, 1]) : 0;
    const strands = [0, 1, 2, 3, 4].map((i) => T.seil + 6 + i * 5);
    const parts: React.ReactNode[] = [];
    if (f < ropeCut) {
      parts.push(<Rod key="c1" a={V(SX, TOP, 0)} b={V(SX + vib, BR + 0.05, 0)} r={0.03} color="#202020" metal={0.6} seg={8} />);
      parts.push(<Rod key="c2" a={V(SX + vib, BR - 0.05, 0)} b={V(SX, capY + 1.24, 0)} r={0.03} color="#202020" metal={0.6} seg={8} />);
      parts.push(<Rod key="c3" a={V(SX + vib, BR - 0.06, 0)} b={V(SX + vib, BR + 0.06, 0)} r={0.016} color="#8a8a8a" metal={0.9} seg={6} />);
    } else {
      const age = (f - ropeCut) / 30, th = Math.PI * 0.85 * (1 - Math.exp(-age * 7)) + Math.sin(age * 22) * 0.25 * Math.exp(-age * 4);
      parts.push(<Rod key="u" a={V(SX, TOP, 0)} b={V(SX + Math.sin(th) * 0.85, TOP - Math.cos(th) * 0.85, Math.sin(th) * 0.2)} r={0.03} color="#202020" metal={0.6} seg={8} />);
      parts.push(<Rod key="l" a={V(SX, capY + 1.24, 0)} b={V(SX + Math.sin(drop * 3) * 0.9, capY + 1.24 + 1.4 * Math.cos(drop * 1.5), 0.3 * drop)} r={0.03} color="#202020" metal={0.6} seg={8} />);
    }
    strands.forEach((fb, i) => {
      if (f < fb || f >= ropeCut + 3) return;
      const age = Math.min(1, (f - fb) / 5), a = hash(i, 4) * Math.PI * 2;
      const dir = V(Math.cos(a), 0.6 - i * 0.25, Math.sin(a)).normalize();
      parts.push(<Rod key={"s" + i} a={V(SX + vib, BR, 0)} b={V(SX + vib, BR, 0).add(dir.multiplyScalar(0.08 + 0.3 * age))} r={0.007} color="#b0b0b0" metal={0.9} seg={4} />);
      parts.push(<Sparks key={"sp" + i} f={f} t0={fb} p={V(SX, BR, 0.05)} n={10} seed={i * 13 + 2} power={0.6} />);
    });
    parts.push(<Sparks key="big" f={f} t0={ropeCut} p={V(SX, BR, 0.05)} n={40} seed={77} power={1.3} />);
    const close = f < ropeCut + 6;
    const cam = close ? V(SX - 2.6, 8.3 + m.heave, 3.6) : V(SX - 15, 2.6, 15);
    const look = close ? V(SX, 8.6 + m.heave, 0) : V(SX + 1, Math.max(2.2, capY * 0.6), 0);
    scene = (<><World f={f}>
      {capY > -3 && <Capsule pos={V(SX, capY, 0)} rotY={0.2 + swing} rotX={drop * 0.3} lamp={1} />}
      {parts}
    </World>
      <Splash f={f} t0={splashAt} pos={V(SX, 0, 0)} />
      <Cam pos={cam} look={look} fov={close ? 34 : 44} /></>);
  } else {
    // 9. под водой: капсула с прожекторами уходит вниз, вокруг оживает темнота
    const u = (f - T.unten) / (PROBE_FRAMES - T.unten);
    const S = V(0, -2 - u * 16, 0);
    const cam = V(3.2, -1.2 - u * 11, 6.5);
    depthM = Math.max(0, -S.y - 1);
    scene = (<><Under depth={8 + u * 60} cam={cam} f={f} rays={1 - u} /><Capsule pos={S} rotY={0.5} rotX={0.05} lamp={1} beam={1} o2={1} />
      <Jelly p={V(-4.5, -2.5 - u * 12, -5)} s={1.2} f={f} hue={0.55} ph={0.4} /><Jelly p={V(6, -1 - u * 9, -9)} s={1.5} f={f} hue={0.82} ph={2.1} />
      <Flashes cam={cam} f={f} n={10} R={10} />
      {Array.from({ length: 30 }, (_, i) => { const k = ((f * 0.04 + hash(i, 1)) % 1); return <mesh key={i} position={[S.x + (hash(i, 2) - 0.5) * 1.2, S.y + 1 + k * 6, S.z + (hash(i, 3) - 0.5) * 1.2]}><sphereGeometry args={[0.04 + hash(i, 4) * 0.06, 8, 6]} /><meshStandardMaterial color="#e8fbff" transparent opacity={0.7 * (1 - k)} /></mesh>; })}
      <Cam pos={cam} look={S.clone().add(V(0, -0.8, 0))} fov={50} /></>);
    if (f >= T.teaser) stock = { src: "angler_dark", from: T.teaser, to: PROBE_FRAMES, start: 0 };
  }

  const shake = f >= ropeCut && f < ropeCut + 24 ? Math.sin(f * 0.9) * (1 - (f - ropeCut) / 24) * 8 : 0;
  const flash = Math.max(...[T.dive + 12, T.cut, T.kugel, T.seil, ropeCut, T.unten, T.teaser].map((c) => lin(f, [c - 4, c, c + 5], [0, 0.85, 0])));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
        <ThreeCanvas shadows width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 45, near: 0.05, far: 3000 }}>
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
      <Sequence from={ropeCut - 1} durationInFrames={45}><Audio src={staticFile("ameise/sfx/thunder.mp3")} volume={(x) => 0.4 * lin(x, [0, 30, 45], [1, 0.6, 0])} /></Sequence>
      <Sequence from={ropeCut} durationInFrames={20}><Audio src={staticFile("ameise/sfx/whoosh.mp3")} volume={0.35} /></Sequence>
      <Sequence from={ropeCut + 26} durationInFrames={50}><Audio src={staticFile("ameise/sfx/splash.mp3")} volume={0.45} /></Sequence>
      <Sequence from={T.unten} durationInFrames={PROBE_FRAMES - T.unten}><Audio src={staticFile("ameise/sfx/rumble.mp3")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};
