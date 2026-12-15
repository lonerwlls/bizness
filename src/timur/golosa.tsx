// «Голоса» — ролик с Тимуром. Проба: первые ~21,7 с (до «…сорок новых сообщений»).
// Правила: docs/rules_visual_timur.md. Озвучка пользователя: public/timur/golosa/voice.mp3, тайминги: golosa.voice.ts
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CAST, Hand, Head, Look, rbox } from "../rr/cast";
import { VOICE } from "./golosa.voice";
import * as T from "./tex";

export const FPS = 30;
const W = VOICE.words;
// время слова: at("сорок") или at("Тимоша", 2) — n-й повтор
export const at = (w: string, n = 1) => {
  let k = 0;
  for (const x of W) if (x.w.toLowerCase().replace(/ё/g, "е") === w.toLowerCase().replace(/ё/g, "е") && ++k === n) return x.t;
  throw new Error("нет слова " + w);
};
const fr = (s: number) => Math.round(s * FPS);
export const PROOF_END = 21.72;

const TIMUR: Look = { ...CAST[1].L };
const M: React.FC<{ c: string; r?: number; map?: THREE.Texture; e?: string; ei?: number }> = ({ c, r = 0.85, map, e, ei = 1 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0} map={map} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} />
);
const B: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; map?: THREE.Texture; r?: number; rot?: [number, number, number]; e?: string; ei?: number }> = ({ p, s, c, map, r, rot, e, ei }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><M c={c} map={map} r={r} e={e} ei={ei} /></mesh>
);
// всё внутри отбрасывает и принимает тени
const Shadowed: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => { g.current?.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); });
  return <group ref={g}>{children}</group>;
};

// ---------- камера по ключам (плавный сплайн, без остановок) ----------
type Key = { t: number; p: [number, number, number]; l: [number, number, number]; fov?: number };
const ease = (x: number) => x * x * (3 - 2 * x);
const camAt = (keys: Key[], t: number) => {
  if (t <= keys[0].t) return { p: new THREE.Vector3(...keys[0].p), l: new THREE.Vector3(...keys[0].l), fov: keys[0].fov ?? 50 };
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1];
  const u = Math.min(1, (t - a.t) / (b.t - a.t));
  // смесь линейного и сглаженного: движение не замирает на ключах
  const k = 0.55 * u + 0.45 * ease(u);
  const P = new THREE.Vector3(...a.p).lerp(new THREE.Vector3(...b.p), k);
  const L = new THREE.Vector3(...a.l).lerp(new THREE.Vector3(...b.l), k);
  return { p: P, l: L, fov: (a.fov ?? 50) + ((b.fov ?? 50) - (a.fov ?? 50)) * k };
};
const Cam: React.FC<{ keys: Key[]; t: number }> = ({ keys, t }) => {
  const { camera } = useThree();
  const c = camAt(keys, t);
  camera.position.copy(c.p); camera.lookAt(c.l);
  (camera as THREE.PerspectiveCamera).fov = c.fov; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

// ---------- квартира: спальня → коридор → кухня ----------
const DOOR_X0 = 0.8, DOOR_W = 1.1, BACK_Z = -2.2;
const Chair: React.FC<{ p: [number, number, number]; ry?: number; c?: string }> = ({ p, ry = 0, c = "#5a3b26" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.5, 0]} s={[0.5, 0.06, 0.5]} c={c} />
    <B p={[0, 0.85, -0.23]} s={[0.5, 0.6, 0.05]} c={c} />
    {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].map(([x, z], i) => <B key={i} p={[x, 0.24, z]} s={[0.05, 0.48, 0.05]} c={c} />)}
  </group>
);

// Тимур лежит на боку под пледом, лицом к двери (+x). Голова на подушке, рука с телефоном у подбородка.
const LyingTimur: React.FC<{ L: Look; phoneInHand?: boolean; t: number }> = ({ L, phoneInHand }) => (
  <group>
    {/* подушка */}
    <mesh position={[-1.95, 0.7, -1.72]} geometry={rbox(1.0, 0.26, 0.62, 0.12)}><M c="#c9d2de" r={0.95} /></mesh>
    {/* голова: лицо к двери, затылком к стене */}
    <group position={[-1.88, 1.12, -1.48]} rotation={[0, Math.PI / 2, 0]}>
      <group rotation={[-0.2, 0, -0.5]} scale={1.3}><Head L={L} /></group>
    </group>
    {/* плед: тело под ним */}
    <mesh position={[-1.9, 0.82, -0.42]} geometry={rbox(1.28, 0.6, 1.55, 0.25)}><M c="#ffffff" map={T.plaid()} r={0.95} /></mesh>
    <mesh position={[-1.9, 0.98, -1.12]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 1.3, 20]} /><M c="#ffffff" map={T.plaid()} r={0.95} /></mesh>
    {/* рука сжимает край пледа (и телефон) */}
    <group position={[-1.38, 0.98, -0.95]} rotation={[0.2, 0.9, -1.2]} scale={1.25}>
      <Hand L={L} pose="rest" side={1} />
    </group>
    {phoneInHand && <mesh position={[-1.5, 1.135, -0.62]} rotation={[-Math.PI / 2, 0, 0.5]}><boxGeometry args={[0.16, 0.32, 0.02]} /><M c="#16171b" r={0.3} /></mesh>}
  </group>
);

const Apartment: React.FC<{ t: number; L: Look; phoneOnStand: boolean; phoneInHand: boolean; shadowZ?: number }> = ({ t, L, phoneOnStand, phoneInHand, shadowZ }) => {
  const wallT = useMemo(() => T.wallpaper([3, 1.5]), []), floorT = useMemo(() => T.parquet([3, 3]), []);
  const wall = "#ffffff";
  return (
    <group>
      {/* пол и потолок спальни */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.2]} receiveShadow><planeGeometry args={[5.2, 4.8]} /><M c="#ffffff" map={floorT} r={0.6} /></mesh>
      <B p={[0, 3.05, 0.2]} s={[5.2, 0.1, 4.8]} c="#6d6a66" />
      {/* задняя стена с проёмом двери */}
      <B p={[-0.9, 1.5, BACK_Z]} s={[3.4, 3, 0.12]} c={wall} map={wallT} />
      <B p={[2.25, 1.5, BACK_Z]} s={[0.7, 3, 0.12]} c={wall} map={wallT} />
      <B p={[1.35, 2.65, BACK_Z]} s={[1.1, 0.7, 0.12]} c={wall} map={wallT} />
      {/* наличник */}
      <B p={[DOOR_X0 - 0.04, 1.15, BACK_Z + 0.07]} s={[0.08, 2.3, 0.04]} c="#d8cfbf" />
      <B p={[DOOR_X0 + DOOR_W + 0.04, 1.15, BACK_Z + 0.07]} s={[0.08, 2.3, 0.04]} c="#d8cfbf" />
      <B p={[1.35, 2.32, BACK_Z + 0.07]} s={[1.26, 0.08, 0.04]} c="#d8cfbf" />
      {/* дверь приоткрыта внутрь комнаты, петли слева */}
      <group position={[DOOR_X0, 0, BACK_Z + 0.05]} rotation={[0, -0.95, 0]}>
        <B p={[DOOR_W / 2, 1.1, 0]} s={[DOOR_W, 2.2, 0.05]} c="#cdbfa6" />
        <B p={[DOOR_W / 2, 1.55, 0.03]} s={[0.8, 0.8, 0.01]} c="#bfae92" />
        <B p={[DOOR_W / 2, 0.6, 0.03]} s={[0.8, 0.8, 0.01]} c="#bfae92" />
        <mesh position={[DOOR_W - 0.12, 1.05, 0.06]}><sphereGeometry args={[0.04, 12, 8]} /><meshStandardMaterial color="#d6b26a" metalness={0.8} roughness={0.3} /></mesh>
      </group>
      {/* левая стена с окном над кроватью */}
      <B p={[-2.6, 0.5, 0.2]} s={[0.12, 1.0, 4.8]} c={wall} map={wallT} />
      <B p={[-2.6, 2.75, 0.2]} s={[0.12, 0.5, 4.8]} c={wall} map={wallT} />
      <B p={[-2.6, 1.75, -1.4]} s={[0.12, 1.5, 1.6]} c={wall} map={wallT} />
      <B p={[-2.6, 1.75, 1.6]} s={[0.12, 1.5, 2.0]} c={wall} map={wallT} />
      <B p={[-2.58, 1.75, 0.1]} s={[0.06, 1.5, 0.06]} c="#e9e4da" />
      <B p={[-2.58, 1.75, 0.1]} s={[0.06, 0.06, 1.4]} c="#e9e4da" />
      <B p={[-2.5, 0.97, 0.1]} s={[0.25, 0.05, 1.5]} c="#e9e4da" />
      {/* ночь за окном: соседний дом, огни */}
      <mesh position={[-9, 4, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[18, 14]} /><meshStandardMaterial map={T.facade(10, 8, 3)} emissiveMap={T.facadeEmissive(10, 8, 3)} emissive="#ffffff" emissiveIntensity={1.4} color="#40485a" /></mesh>
      {/* правая стена: стол, монитор, стул, шкаф */}
      <B p={[2.6, 1.5, 0.2]} s={[0.12, 3, 4.8]} c={wall} map={wallT} />
      <B p={[2.15, 0.75, 0.9]} s={[0.8, 0.06, 1.5]} c="#6b4a32" />
      <B p={[2.15, 0.37, 0.25]} s={[0.75, 0.74, 0.06]} c="#5a3b26" />
      <B p={[2.15, 0.37, 1.6]} s={[0.75, 0.74, 0.06]} c="#5a3b26" />
      <B p={[2.4, 1.15, 0.9]} s={[0.05, 0.5, 0.85]} c="#16171b" r={0.3} />
      <mesh position={[2.37, 0.95, 1.28]}><sphereGeometry args={[0.012, 8, 6]} /><meshBasicMaterial color="#ff5a3c" /></mesh>
      <B p={[2.1, 0.79, 0.85]} s={[0.25, 0.02, 0.6]} c="#22232a" />
      <Chair p={[1.5, 0, 0.95]} ry={-Math.PI / 2 + 0.25} />
      {/* шапка Тимура висит на спинке стула */}
      <group position={[1.3, 1.17, 0.9]} rotation={[0.2, 0, -0.5]} scale={0.6}>
        <mesh scale={[1, 0.8, 1]}><sphereGeometry args={[0.36, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#ef6b3a" r={0.95} /></mesh>
        <mesh position={[0, 0.3, 0]}><icosahedronGeometry args={[0.08, 1]} /><M c="#f4efe6" r={1} /></mesh>
      </group>
      <B p={[2.25, 1.2, 2.1]} s={[0.6, 2.4, 0.9]} c="#7a5638" />
      {/* ковёр на стене над кроватью */}
      <mesh position={[-2.53, 1.9, -1.2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.5, 1.3]} /><M c="#ffffff" map={T.carpet()} r={1} /></mesh>
      {/* кровать */}
      <B p={[-1.9, 0.22, -1.0]} s={[1.35, 0.44, 2.35]} c="#5a3b26" />
      <B p={[-1.9, 0.5, -1.0]} s={[1.28, 0.14, 2.25]} c="#d9dde4" r={1} />
      <B p={[-1.9, 0.62, -2.1]} s={[1.4, 1.24, 0.1]} c="#5a3b26" />
      <LyingTimur L={L} phoneInHand={phoneInHand} t={t} />
      {/* тумбочка с очками и телефоном */}
      <B p={[-0.9, 0.3, -1.85]} s={[0.55, 0.6, 0.5]} c="#6b4a32" />
      <group position={[-0.95, 0.62, -1.8]} rotation={[0, 0.4, 0]}>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.07, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.05, 0.009, 8, 20]} /><M c="#1c1c1c" /></mesh>)}
      </group>
      {phoneOnStand && <mesh position={[-0.8, 0.615, -1.72]} rotation={[-Math.PI / 2, 0, 0.3]}><boxGeometry args={[0.16, 0.32, 0.02]} /><M c="#16171b" r={0.3} /></mesh>}
      {/* коридор */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.35, 0.001, -4.85]} receiveShadow><planeGeometry args={[1.3, 5.3]} /><M c="#ffffff" map={T.parquet([1, 3])} r={0.6} /></mesh>
      <B p={[0.73, 1.5, -4.85]} s={[0.1, 3, 5.3]} c="#7f8696" />
      <B p={[1.97, 1.5, -4.85]} s={[0.1, 3, 5.3]} c="#7f8696" />
      <B p={[1.35, 3.0, -4.85]} s={[1.3, 0.1, 5.3]} c="#3c3a38" />
      {/* вешалка с маминым пальто: её нет дома, но вещи на месте */}
      <B p={[0.82, 1.9, -3.6]} s={[0.04, 0.04, 0.9]} c="#3a2a1e" />
      <mesh position={[0.95, 1.4, -3.45]} geometry={rbox(0.22, 0.95, 0.45, 0.1)}><M c="#6b3b3b" r={0.95} /></mesh>
      {/* кухня в конце коридора */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.35, 0.002, -9]} receiveShadow><planeGeometry args={[4.2, 3.2]} /><M c="#ffffff" map={T.tile([4, 3])} r={0.5} /></mesh>
      <B p={[1.35, 1.5, -10.6]} s={[4.2, 3, 0.1]} c="#a7b59a" />
      <B p={[-0.75, 1.5, -9]} s={[0.1, 3, 3.2]} c="#a7b59a" />
      <B p={[3.45, 1.5, -9]} s={[0.1, 3, 3.2]} c="#a7b59a" />
      <B p={[1.35, 3.0, -9]} s={[4.2, 0.1, 3.2]} c="#5a5650" />
      <B p={[0.2, 1.5, -7.45]} s={[1.0, 3, 0.1]} c="#7f8696" />
      <B p={[2.5, 1.5, -7.45]} s={[1.0, 3, 0.1]} c="#7f8696" />
      <B p={[1.35, 0.55, -9.3]} s={[1.1, 0.06, 0.8]} c="#d8d2c4" />
      <B p={[1.35, 0.27, -9.3]} s={[0.08, 0.54, 0.08]} c="#888" />
      {/* стул на кухне отодвинут — кто-то сидел */}
      <Chair p={[1.6, 0, -8.6]} ry={Math.PI + 0.4} c="#6b4a32" />
      <B p={[3.0, 0.9, -10.2]} s={[0.7, 1.8, 0.6]} c="#e4e4e0" r={0.4} />
      <B p={[-0.3, 0.45, -10.2]} s={[0.8, 0.9, 0.6]} c="#c8c0ae" />
      {/* абажур */}
      <mesh position={[1.35, 2.35, -9.2]}><coneGeometry args={[0.35, 0.3, 24, 1, true]} /><meshStandardMaterial color="#e08a3c" emissive="#ffb066" emissiveIntensity={1.2} side={THREE.DoubleSide} /></mesh>
      <mesh position={[1.35, 2.25, -9.2]}><sphereGeometry args={[0.09, 12, 8]} /><meshBasicMaterial color="#fff2d0" /></mesh>
      <B p={[1.35, 2.7, -9.2]} s={[0.015, 0.6, 0.015]} c="#222" />
      <pointLight position={[1.35, 2.1, -9.2]} color="#ffad5c" intensity={14} distance={9} decay={1.6} />
      {/* свет кухни тянется по коридору в спальню через щель двери */}
      <spotLight position={[1.4, 2.2, -6.6]} color="#ffb066" intensity={260} distance={16} decay={1.6} angle={0.42} penumbra={0.6}
        castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004}
        target-position={[1.0, 0, -0.4]} />
      <pointLight position={[1.4, 1.6, -1.7]} color="#ffa458" intensity={2.2} distance={4.5} decay={1.4} />
      {/* тот, кто идёт по коридору: виден только его тень */}
      {shadowZ !== undefined && (
        <mesh position={[1.35, 1.0, shadowZ]} castShadow>
          <capsuleGeometry args={[0.28, 1.2, 6, 12]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

const Night: React.FC = () => (
  <>
    <color attach="background" args={["#07090f"]} />
    <fog attach="fog" args={["#0a0e17", 7, 20]} />
    <hemisphereLight args={["#3a4d78", "#1a120c", 1.6]} />
    <ambientLight color="#2a3350" intensity={0.6} />
    <directionalLight position={[-9, 5, 0.5]} intensity={3.2} color="#86a4e6" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
  </>
);

// ---------- двор: девятиэтажка, снег, фонари ----------
const COLS = 12, ROWS = 9, CW = 3.4, FH = 3.3, SP: [number, number] = [7, 8];
export const WIN = { x: -COLS * CW / 2 + (SP[0] + 0.5) * CW, y: (SP[1] + 0.5) * FH, z: 6.05 };
const Snow: React.FC<{ t: number; n?: number; box: [number, number, number]; c: [number, number, number] }> = ({ t, n = 1800, box, c }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const y = ((T.rnd(i + 5) * box[1] - t * (0.9 + T.rnd(i) * 0.6)) % box[1] + box[1]) % box[1];
    pos[i * 3] = c[0] + (T.rnd(i + 1) - 0.5) * box[0] + Math.sin(t * 0.7 + i) * 0.15;
    pos[i * 3 + 1] = c[1] + y;
    pos[i * 3 + 2] = c[2] + (T.rnd(i + 2) - 0.5) * box[2];
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return <points geometry={geo}><pointsMaterial size={0.09} map={T.softDot()} transparent depthWrite={false} color="#dfe6f2" opacity={0.9} /></points>;
};
const Lamp: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <B p={[0, 2.5, 0]} s={[0.12, 5, 0.12]} c="#2a2d33" />
    <B p={[0.4, 5, 0]} s={[0.9, 0.1, 0.12]} c="#2a2d33" />
    <mesh position={[0.8, 4.9, 0]}><sphereGeometry args={[0.16, 12, 8]} /><meshBasicMaterial color="#ffd08a" /></mesh>
    <mesh position={[0.8, 4.9, 0]}><sphereGeometry args={[0.6, 12, 8]} /><meshBasicMaterial color="#ffb05a" transparent opacity={0.12} depthWrite={false} /></mesh>
    <pointLight position={[0.8, 4.6, 0]} color="#ffa04a" intensity={22} distance={12} decay={1.5} />
  </group>
);
const Tree: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.1, 0.18, 4, 8]} /><M c="#2b2420" /></mesh>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.7) * 0.5, 2.6 + i * 0.35, Math.sin(i * 1.7) * 0.5]} rotation={[Math.sin(i) * 0.6, 0, Math.cos(i * 1.7) * 0.9]}><cylinderGeometry args={[0.03, 0.06, 1.6, 6]} /><M c="#2b2420" /></mesh>)}
  </group>
);
const Yard: React.FC<{ t: number }> = ({ t }) => {
  const bw = COLS * CW, bh = ROWS * FH;
  return (
    <group>
      <color attach="background" args={["#0b1020"]} />
      <fog attach="fog" args={["#141b2c", 18, 70]} />
      <hemisphereLight args={["#34466e", "#0c0c10", 0.7]} />
      <directionalLight position={[-20, 30, 25]} intensity={0.6} color="#8aa6e0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 20]}><planeGeometry args={[160, 120]} /><M c="#ffffff" map={T.snowGround()} r={0.9} /></mesh>
      {/* дом Тимура */}
      <mesh position={[0, bh / 2, 0]}><boxGeometry args={[bw, bh, 12]} />
        <meshStandardMaterial attach="material-0" color="#454b57" /><meshStandardMaterial attach="material-1" color="#454b57" />
        <meshStandardMaterial attach="material-2" color="#2e323a" /><meshStandardMaterial attach="material-3" color="#2e323a" />
        <meshStandardMaterial attach="material-4" map={T.facade(COLS, ROWS, 7, SP)} emissiveMap={T.facadeEmissive(COLS, ROWS, 7, SP)} emissive="#ffffff" emissiveIntensity={1.6} />
        <meshStandardMaterial attach="material-5" color="#454b57" />
      </mesh>
      {/* холодный свет из окна Тимура */}
      <pointLight position={[WIN.x, WIN.y, WIN.z + 1]} color="#7fa6e6" intensity={4} distance={5} />
      <mesh position={[WIN.x, WIN.y, WIN.z + 0.02]}><planeGeometry args={[2.2, 2.2]} /><meshBasicMaterial map={T.softDot()} color="#8fb6ff" transparent opacity={0.35} depthWrite={false} /></mesh>
      {/* подъезд с козырьком и лампой */}
      <B p={[-4, 2.6, 6.8]} s={[3, 0.2, 1.6]} c="#3a3e46" />
      <B p={[-4, 1.2, 6.06]} s={[1.4, 2.4, 0.1]} c="#5a3b2a" />
      <mesh position={[-4, 2.4, 6.5]}><sphereGeometry args={[0.1, 8, 6]} /><meshBasicMaterial color="#ffd08a" /></mesh>
      <pointLight position={[-4, 2.2, 7]} color="#ffa04a" intensity={8} distance={6} />
      {/* соседние дома в дымке */}
      {[[-46, -30, 3], [40, -26, 5], [-10, -60, 9], [30, -70, 11]].map(([x, z, s], i) => (
        <mesh key={i} position={[x, 18, z]}><boxGeometry args={[34, 36, 12]} /><meshStandardMaterial color="#3a4256" map={T.facade(10, 11, s)} emissiveMap={T.facadeEmissive(10, 11, s)} emissive="#ffffff" emissiveIntensity={1.2} /></mesh>
      ))}
      <Lamp p={[6, 0, 16]} /><Lamp p={[-14, 0, 18]} />
      <Tree p={[-10, 0, 12]} s={1.4} /><Tree p={[12, 0, 11]} s={1.2} /><Tree p={[3, 0, 24]} s={1.6} />
      {/* машина под снегом */}
      <group position={[2, 0, 13]}>
        <mesh position={[0, 0.6, 0]} geometry={rbox(4.2, 0.9, 1.8, 0.3)}><M c="#6b2a2a" r={0.5} /></mesh>
        <mesh position={[-0.2, 1.25, 0]} geometry={rbox(2.4, 0.7, 1.6, 0.3)}><M c="#2a2f3a" r={0.2} /></mesh>
        <mesh position={[-0.2, 1.62, 0]} geometry={rbox(2.3, 0.14, 1.6, 0.07)}><M c="#e8eef8" r={1} /></mesh>
        <mesh position={[0.9, 1.07, 0]} geometry={rbox(1.6, 0.1, 1.7, 0.05)}><M c="#e8eef8" r={1} /></mesh>
      </group>
      <Snow t={t} box={[60, 40, 40]} c={[0, 0, 15]} />
    </group>
  );
};

// ---------- телефон в руках (вид от первого лица) ----------
const usePhoneTex = (draw: (x: CanvasRenderingContext2D) => void) => {
  const { c, tex } = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 540; c.height = 1170;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return { c, tex };
  }, []);
  draw(c.getContext("2d")!); tex.needsUpdate = true;
  return tex;
};
const FONT = "'Liberation Sans', 'DejaVu Sans', sans-serif";
const rr = (x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const statusBar = (x: CanvasRenderingContext2D, time: string) => {
  x.fillStyle = "#e8ecf2"; x.font = `600 24px ${FONT}`; x.fillText(time, 40, 48);
  x.fillText("23%", 440, 48); rr(x, 230, 18, 80, 32, 16); x.fillStyle = "#000"; x.fill();
};
const bubble = (x: CanvasRenderingContext2D, y: number, text: string[], mine: boolean, time: string, name?: string, nameC?: string, a = 1) => {
  x.globalAlpha = a;
  const lh = 34, h = text.length * lh + (name ? 34 : 0) + 34, w = 380;
  const X = mine ? 540 - 24 - w : 24;
  rr(x, X, y, w, h, 22); x.fillStyle = mine ? "#2f6d5a" : "#23272f"; x.fill();
  let yy = y + 36;
  if (name) { x.fillStyle = nameC ?? "#f0a24e"; x.font = `700 23px ${FONT}`; x.fillText(name, X + 20, yy); yy += 34; }
  x.fillStyle = "#eef1f5"; x.font = `27px ${FONT}`;
  text.forEach((s) => { x.fillText(s, X + 20, yy); yy += lh; });
  x.fillStyle = "rgba(230,235,240,0.55)"; x.font = `19px ${FONT}`; x.fillText(time, X + w - 64, y + h - 12);
  x.globalAlpha = 1;
  return y + h + 14;
};
// экран 1: переписка с мамой
const drawMama = (x: CanvasRenderingContext2D, on: number, hi: number) => {
  x.fillStyle = "#0f1217"; x.fillRect(0, 0, 540, 1170);
  statusBar(x, "03:00");
  x.fillStyle = "#171b22"; x.fillRect(0, 70, 540, 100);
  x.fillStyle = "#9aa3b2"; x.font = `40px ${FONT}`; x.fillText("‹", 22, 134);
  x.beginPath(); x.arc(88, 120, 30, 0, 7); x.fillStyle = "#c46a5a"; x.fill();
  x.fillStyle = "#fff"; x.font = `700 28px ${FONT}`; x.fillText("М", 77, 130);
  x.fillStyle = "#eef1f5"; x.font = `700 29px ${FONT}`; x.fillText("Мама", 136, 112);
  x.fillStyle = "#8a93a3"; x.font = `22px ${FONT}`; x.fillText("была в сети вчера в 21:48", 136, 144);
  let y = 560;
  x.fillStyle = "#8a93a3"; x.font = `21px ${FONT}`; x.fillText("Вчера", 240, y - 24);
  y = bubble(x, y, ["Я поехала на дачу,", "вернусь в воскресенье"], false, "19:02");
  // подсветка главного сообщения
  if (hi > 0) { x.save(); x.globalAlpha = hi * 0.9; rr(x, 20, y - 4, 388, 112, 24); x.strokeStyle = "#6ff0c8"; x.lineWidth = 4; x.stroke(); x.restore(); }
  y = bubble(x, y, ["Доехала. Связи тут", "почти нет"], false, "21:47");
  y = bubble(x, y, ["ок, спокойной ночи"], true, "21:48");
  x.fillStyle = "#171b22"; x.fillRect(0, 1060, 540, 110);
  rr(x, 24, 1080, 492, 60, 30); x.fillStyle = "#23272f"; x.fill();
  x.fillStyle = "#6b7383"; x.font = `24px ${FONT}`; x.fillText("Сообщение", 54, 1118);
  // экран загорается
  x.fillStyle = `rgba(0,0,0,${1 - on})`; x.fillRect(0, 0, 540, 1170);
};
// экран 2: список чатов, у чата дома растёт счётчик
const drawList = (x: CanvasRenderingContext2D, on: number, n: number, pulse: number) => {
  x.fillStyle = "#0f1217"; x.fillRect(0, 0, 540, 1170);
  statusBar(x, "03:01");
  x.fillStyle = "#eef1f5"; x.font = `700 34px ${FONT}`; x.fillText("Чаты", 225, 125);
  rr(x, 24, 150, 492, 50, 14); x.fillStyle = "#1d2129"; x.fill();
  x.fillStyle = "#6b7383"; x.font = `23px ${FONT}`; x.fillText("Поиск", 50, 183);
  const rows: [string, string, string, string, number][] = [
    ["Дом на Лесной 7", n > 0 ? "Нина 5 эт.: вы это тоже слышите??" : "Семёныч: Свет дали", "03:01", "#4f86c6", n],
    ["Мама", "ок, спокойной ночи", "21:48", "#c46a5a", 0],
    ["Димон", "завтра катка в 7?", "23:15", "#6a9a5a", 0],
    ["11 «Б»", "Ольга Сергеевна: контрольная…", "20:02", "#9a6ac4", 0],
    ["Футбол двор", "Кто в субботу?", "18:40", "#c49a4a", 0],
  ];
  rows.forEach(([name, last, time, col, badge], i) => {
    const y = 230 + i * 120;
    if (i === 0 && pulse > 0) { x.fillStyle = `rgba(111,240,200,${0.12 * pulse})`; x.fillRect(0, y - 8, 540, 116); }
    x.beginPath(); x.arc(70, y + 50, 40, 0, 7); x.fillStyle = col; x.fill();
    x.fillStyle = "#fff"; x.font = `700 30px ${FONT}`; x.fillText(name[0], 60, y + 61);
    x.fillStyle = "#eef1f5"; x.font = `700 27px ${FONT}`; x.fillText(name, 128, y + 38);
    x.fillStyle = "#8a93a3"; x.font = `23px ${FONT}`; x.fillText(last.length > 30 ? last.slice(0, 30) + "…" : last, 128, y + 76);
    x.fillStyle = "#8a93a3"; x.font = `20px ${FONT}`; x.fillText(time, 455, y + 36);
    if (badge > 0) {
      const s = String(badge), w = 26 + s.length * 14;
      rr(x, 500 - w, y + 54, w, 38, 19); x.fillStyle = "#3fbf8f"; x.fill();
      x.fillStyle = "#fff"; x.font = `700 23px ${FONT}`; x.fillText(s, 500 - w + 13, y + 81);
    }
    x.fillStyle = "#1a1e25"; x.fillRect(128, y + 110, 412, 2);
  });
  x.fillStyle = `rgba(0,0,0,${1 - on})`; x.fillRect(0, 0, 540, 1170);
};

const PhoneInHands: React.FC<{ tex: THREE.Texture; L: Look; lift: number }> = ({ tex, L, lift }) => (
  <group position={[0, -0.35 * (1 - lift), 0]} rotation={[-0.12 + 0.2 * (1 - lift), 0, 0.04]}>
    <mesh geometry={rbox(0.78, 1.62, 0.08, 0.1)}><M c="#14151a" r={0.25} /></mesh>
    <mesh position={[0, 0, 0.041]}><planeGeometry args={[0.72, 1.56]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    {/* левая кисть держит слева, правая снизу справа, большой палец на экране */}
    <group position={[-0.44, -0.42, 0.04]} rotation={[0, 0.5, -0.15]} scale={1.45}><Hand L={L} pose="rest" side={-1} /></group>
    <group position={[0.4, -0.7, 0.06]} rotation={[0, -0.4, 0.35]} scale={1.45}><Hand L={L} pose="thumb" side={1} /></group>
  </group>
);

// фон для вставок с телефоном: та же спальня, размыта (отдельный холст под CSS-размытием)
const PhoneShot: React.FC<{ t: number; draw: (x: CanvasRenderingContext2D) => void; lift: number; push: number }> = ({ t, draw, lift, push }) => {
  const { width, height } = useVideoConfig();
  const tex = usePhoneTex(draw);
  const L = { ...TIMUR, hat: "none" as const };
  const eye: Key[] = [{ t: 0, p: [-1.5, 1.55, -1.2], l: [1.2, 1.0, -2.0], fov: 55 }, { t: 10, p: [-1.45, 1.55, -1.15], l: [1.2, 0.9, -1.6], fov: 55 }];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(14px) brightness(0.8)", transform: "scale(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 55, near: 0.05, far: 80 }}>
          <Cam keys={eye} t={t} /><Night />
          <Apartment t={t} L={{ ...L, eyes: "wide" }} phoneOnStand={false} phoneInHand={false} />
        </ThreeCanvas>
      </AbsoluteFill>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true }} camera={{ fov: 40, near: 0.05, far: 20 }}>
        <Cam keys={[{ t: 0, p: [0, 0, 3.3 - push * 0.0], l: [0, 0, 0], fov: 40 - push * 9 }]} t={0} />
        <hemisphereLight args={["#ffd7a8", "#1a2236", 0.7]} />
        <pointLight position={[0, 0.2, 1.2]} color="#b8d0ff" intensity={2.2} distance={4} />
        <directionalLight position={[3, 2, 2]} color="#ffb066" intensity={0.9} />
        <PhoneInHands tex={tex} L={L} lift={lift} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ---------- HUD и субтитры ----------
const KEY = new Set(["ночи", "кухни", "тимоша", "дачу", "семнадцать", "один", "девятом", "замер", "помоги", "голос", "телефон", "сорок"]);
const norm = (w: string) => w.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d]/gu, "");
// фразы по 1–3 слова, рвём на конце предложения
const PHRASES = (() => {
  const out: { i0: number; i1: number }[] = []; let s = 0;
  W.forEach((w, i) => { const len = i - s + 1; if (w.end || w.pause || len >= 3 || (i + 1 < W.length && W[i + 1].t - w.e > 0.45)) { out.push({ i0: s, i1: i }); s = i + 1; } });
  return out;
})();
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const ph = PHRASES.find((p, k) => t >= W[p.i0].t - 0.05 && (k + 1 >= PHRASES.length || t < W[PHRASES[k + 1].i0].t - 0.05) && t < W[p.i1].e + 0.6);
  if (!ph) return null;
  const words = W.slice(ph.i0, ph.i1 + 1);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1250, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 84, lineHeight: 1.08, textTransform: "uppercase", letterSpacing: -1 }}>
      {words.map((w, i) => {
        const a = interpolate(t, [w.t - 0.04, w.t + 0.08], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const key = KEY.has(norm(w.w));
        return (
          <span key={i} style={{ display: "inline-block", marginRight: 22, opacity: a, transform: `translateY(${(1 - a) * 18}px) scale(${0.9 + 0.1 * a})`,
            color: key ? "#6ff0c8" : "#ffffff", textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.85)" }}>{w.w}</span>
        );
      })}
    </div>
  );
};
const Hud: React.FC<{ t: number; place: string }> = ({ t, place }) => {
  const sec = 12 + Math.floor(t);
  const time = `03:00:${String(sec).padStart(2, "0")}`.replace(/03:00:(\d\d)/, (_m, s) => (+s >= 60 ? `03:01:${String(+s - 60).padStart(2, "0")}` : `03:00:${s}`));
  return (
    <>
      <div style={{ position: "absolute", left: 54, top: 70, fontFamily: "'DejaVu Sans Mono', monospace", fontSize: 26, letterSpacing: 3, color: "#e9a654", opacity: 0.9 }}>{place}</div>
      <div style={{ position: "absolute", right: 54, top: 58, fontFamily: "'DejaVu Sans Mono', monospace", fontSize: 50, color: "#f1ede6", textShadow: "0 0 12px rgba(0,0,0,0.8)" }}>{time}</div>
    </>
  );
};

// ---------- склейка-пролёт: смазанный сдвиг вместо резкой склейки ----------
const OV = 6;
const Shot: React.FC<{ a: number; b: number; children: (t: number) => React.ReactNode; first?: boolean; last?: boolean; dir?: number }> = ({ a, b, children, first, last, dir = 1 }) => {
  const from = fr(a) - (first ? 0 : OV), to = fr(b) + (last ? 0 : OV);
  return (
    <Sequence from={from} durationInFrames={to - from} layout="none">
      <ShotInner a={a} from={from} len={to - from} first={first} last={last} dir={dir}>{children}</ShotInner>
    </Sequence>
  );
};
const ShotInner: React.FC<{ a: number; from: number; len: number; first?: boolean; last?: boolean; dir: number; children: (t: number) => React.ReactNode }> = ({ from, len, first, last, dir, children }) => {
  const f = useCurrentFrame();
  const t = (f + from) / FPS; // абсолютное время ролика
  const inK = first ? 1 : interpolate(f, [0, OV * 2], [0, 1], { extrapolateRight: "clamp" });
  const outK = last ? 0 : interpolate(f, [len - OV * 2, len], [0, 1], { extrapolateLeft: "clamp" });
  const blur = (1 - inK) * 26 + outK * 26;
  const dy = (1 - ease(inK)) * 260 * dir - ease(outK) * 260 * dir;
  return <AbsoluteFill style={{ filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transform: `translateY(${dy}px) scale(${1 + blur * 0.004})`, opacity: first ? 1 : Math.min(1, inK * 1.6) }}>{children(t)}</AbsoluteFill>;
};

// ---------- сцены ----------
const TW = (k: number) => ({ ...TIMUR, hat: "none" as const, glasses: undefined, ...(k === 0 ? { eyes: "closed" as const, mouth: "flat" as const } : { eyes: "wide" as const, mouth: "o" as const, gaze: [1, 0.1] as [number, number] }) });

const Bedroom: React.FC<{ t: number; keys: Key[]; awake: boolean; phoneOnStand: boolean; phoneInHand: boolean; shadowZ?: number }> = ({ t, keys, awake, phoneOnStand, phoneInHand, shadowZ }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 50, near: 0.05, far: 120 }}>
      <Cam keys={keys} t={t} /><Night />
      <Shadowed><Apartment t={t} L={TW(awake ? 1 : 0)} phoneOnStand={phoneOnStand} phoneInHand={phoneInHand} shadowZ={shadowZ} /></Shadowed>
    </ThreeCanvas>
  );
};

// камера A: общий план спальни → к двери → пролёт по коридору на пустую кухню
const KA = (): Key[] => [
  { t: 0, p: [1.9, 1.75, 2.45], l: [-1.4, 0.8, -1.3], fov: 52 },
  { t: at("позвала"), p: [1.2, 1.55, 1.4], l: [-1.7, 1.0, -1.45], fov: 44 },
  { t: at("кухни"), p: [1.0, 1.5, 0.9], l: [0.6, 1.1, -3.5], fov: 50 },
  { t: at("тимоша"), p: [1.62, 1.4, -1.2], l: [1.45, 1.15, -6], fov: 52 },
  { t: at("сюда") + 0.3, p: [1.45, 1.35, -4.6], l: [1.4, 1.0, -9.5], fov: 50 },
  { t: at("только") + 0.3, p: [1.4, 1.3, -6.2], l: [1.4, 0.9, -9.6], fov: 48 },
];
// камера D: Тимур под пледом → тень в щели двери → крупно глаза
const KD = (): Key[] => {
  const s5 = at("он", 2), s6 = at("тимоша", 2), s7 = at("ее");
  return [
    { t: s5 - 0.3, p: [0.2, 2.0, 0.9], l: [-1.85, 0.95, -1.1], fov: 46 },
    { t: s6 - 0.2, p: [0.5, 1.75, -0.7], l: [-1.85, 1.05, -1.4], fov: 38 },
    { t: s6 + 0.4, p: [-1.7, 1.6, -1.9], l: [1.6, 0.7, -1.8], fov: 48 },
    { t: s7 - 0.1, p: [-1.4, 1.5, -1.85], l: [1.7, 0.5, -2.0], fov: 40 },
    { t: s7 + 0.4, p: [0.9, 1.7, -1.7], l: [-1.85, 1.1, -1.45], fov: 34 },
    { t: at("телефон"), p: [0.55, 1.6, -1.6], l: [-1.86, 1.08, -1.4], fov: 30 },
  ];
};

export const GolosaProof: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const tPhone1 = at("только"), tYard = at("тимуру"), tBed = at("он", 2), tPhone2 = at("телефон");
  const place = t >= tYard - 0.1 && t < tBed ? "НОЧЬ 1 · ДВОР" : "НОЧЬ 1 · 9 ЭТАЖ";
  const shadowZ = (tt: number) => interpolate(tt, [at("тимоша", 2) - 0.3, at("мне") + 0.6], [-6.5, -2.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#05060a" }}>
      <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
      <Shot a={0} b={tPhone1} first>{(tt) => <Bedroom t={tt} keys={KA()} awake={tt >= at("позвала")} phoneOnStand phoneInHand={false} />}</Shot>
      <Shot a={tPhone1} b={tYard}>{(tt) => {
        const on = interpolate(tt, [tPhone1, tPhone1 + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const hi = interpolate(tt, [at("уехала"), at("уехала") + 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const lift = ease(interpolate(tt, [tPhone1 - 0.2, tPhone1 + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
        const push = interpolate(tt, [tPhone1, tYard], [0, 1]);
        return <PhoneShot t={tt} lift={lift} push={push} draw={(x) => drawMama(x, on, hi)} />;
      }}</Shot>
      <Shot a={tYard} b={tBed} dir={-1}>{(tt) => <YardShot t={tt} />}</Shot>
      <Shot a={tBed} b={tPhone2}>{(tt) => <Bedroom t={tt} keys={KD()} awake phoneOnStand={false} phoneInHand shadowZ={shadowZ(tt)} />}</Shot>
      <Shot a={tPhone2} b={PROOF_END} last>{(tt) => {
        const on = interpolate(tt, [tPhone2, tPhone2 + 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const n = Math.round(interpolate(tt, [at("в", 2) - 0.1, at("сорок") + 0.15], [0, 40], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
        const pulse = interpolate(tt, [at("сорок"), at("сорок") + 0.3, PROOF_END], [0, 1, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const lift = ease(interpolate(tt, [tPhone2 - 0.2, tPhone2 + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
        const push = interpolate(tt, [tPhone2, PROOF_END], [0, 1]);
        return <PhoneShot t={tt} lift={lift} push={push} draw={(x) => drawList(x, on, n, pulse)} />;
      }}</Shot>
      {/* цвет: тёплые света, сине-серые тени, дымка, виньетка, зерно */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,60,90,0.18), rgba(10,14,24,0) 40%, rgba(60,40,20,0.1))", mixBlendMode: "soft-light", pointerEvents: "none" }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 300px 120px rgba(0,0,0,0.75)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.16, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <Img src={staticFile("towers/grain.png")} style={{ position: "absolute", width: 1600, height: 2800, left: -(T.rnd(f) * 500), top: -(T.rnd(f + 1) * 860) }} />
      </AbsoluteFill>
      <Hud t={t} place={place} />
      <Subs t={t} />
      <Sounds />
    </AbsoluteFill>
  );
};

const YardShot: React.FC<{ t: number }> = ({ t }) => {
  const { width, height } = useVideoConfig();
  const t0 = at("тимуру"), t1 = at("этаже");
  const keys: Key[] = [
    { t: t0, p: [-14, 2.2, 30], l: [-2, 10, 0], fov: 55 },
    { t: at("один"), p: [-6, 8, 24], l: [WIN.x, WIN.y - 4, 0], fov: 50 },
    { t: at("девятом"), p: [WIN.x - 2, WIN.y - 1.5, 15], l: [WIN.x, WIN.y, 0], fov: 40 },
    { t: t1 + 0.9, p: [WIN.x - 0.4, WIN.y - 0.2, 10], l: [WIN.x, WIN.y, 0], fov: 32 },
  ];
  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 55, near: 0.1, far: 220 }}>
      <Cam keys={keys} t={t} />
      <Yard t={t} />
    </ThreeCanvas>
  );
};

// звуки действий, тихо под голосом (CC0, public/salary/sfx). Музыки нет.
const Sounds: React.FC = () => {
  const s = (file: string, t: number, v: number, key: string) => <Sequence key={key} from={fr(t)} layout="none"><Audio src={staticFile("salary/sfx/" + file)} volume={v} /></Sequence>;
  const ticks = Array.from({ length: 9 }, (_, i) => at("в", 2) + i * ((at("сорок") + 0.15 - at("в", 2)) / 8));
  return (
    <>
      <Audio src={staticFile("timur/golosa/voice.mp3")} volume={(f) => interpolate(f, [fr(PROOF_END) - 5, fr(PROOF_END)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {s("click_001.ogg", at("только") - 0.05, 0.25, "unlock")}
      {s("01-footstep.ogg", at("тимоша", 2) + 0.1, 0.32, "st1")}
      {s("03-footstep.ogg", at("помоги"), 0.36, "st2")}
      {s("02-footstep.ogg", at("мне") + 0.4, 0.4, "st3")}
      {s("click_001.ogg", at("телефон") - 0.05, 0.25, "unlock2")}
      {ticks.map((tt, i) => s("tick_001.ogg", tt, 0.16, "tk" + i))}
    </>
  );
};
