// «Голоса» — ролик с Тимуром, целиком (~73 с).
// Правила: docs/rules_visual_timur.md. Озвучка пользователя: public/timur/golosa/voice.mp3, тайминги: golosa.voice.ts
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Avatar, CAST, Hand, Head, Look, Pose, rbox } from "../rr/cast";
import { VOICE } from "./golosa.voice";
import * as T from "./tex";

export const FPS = 30;
const W = VOICE.words;
const nrm = (w: string) => w.toLowerCase().replace(/ё/g, "е");
// время слова: at("сорок") или at("тимоша", 2) — n-й повтор
export const at = (w: string, n = 1) => {
  let k = 0;
  for (const x of W) if (nrm(x.w) === nrm(w) && ++k === n) return x.t;
  throw new Error("нет слова " + w);
};
const fr = (s: number) => Math.round(s * FPS);
export const PROOF_END = 21.72;
export const FULL_END = VOICE.dur + 1.0;
const cl = (v: number, a: number, b: number, x: number, y: number) => interpolate(v, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)] as [number, number, number];

const TIMUR: Look = { ...CAST[1].L };
const M: React.FC<{ c: string; r?: number; map?: THREE.Texture; e?: string; ei?: number }> = ({ c, r = 0.85, map, e, ei = 1 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0} map={map} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} />
);
const B: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; map?: THREE.Texture; r?: number; rot?: [number, number, number]; e?: string; ei?: number }> = ({ p, s, c, map, r, rot, e, ei }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><M c={c} map={map} r={r} e={e} ei={ei} /></mesh>
);
const Shadowed: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => { g.current?.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); });
  return <group ref={g}>{children}</group>;
};

// ---------- камера по ключам ----------
type Key = { t: number; p: [number, number, number]; l: [number, number, number]; fov?: number };
const camAt = (keys: Key[], t: number) => {
  if (t <= keys[0].t) return { p: new THREE.Vector3(...keys[0].p), l: new THREE.Vector3(...keys[0].l), fov: keys[0].fov ?? 50 };
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1];
  const u = Math.min(1, (t - a.t) / (b.t - a.t));
  const k = 0.55 * u + 0.45 * ease(u); // движение не замирает на ключах
  return { p: new THREE.Vector3(...a.p).lerp(new THREE.Vector3(...b.p), k), l: new THREE.Vector3(...a.l).lerp(new THREE.Vector3(...b.l), k), fov: (a.fov ?? 50) + ((b.fov ?? 50) - (a.fov ?? 50)) * k };
};
const Cam: React.FC<{ keys: Key[]; t: number }> = ({ keys, t }) => {
  const { camera } = useThree();
  const c = camAt(keys, t);
  camera.position.copy(c.p); camera.lookAt(c.l);
  (camera as THREE.PerspectiveCamera).fov = c.fov; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

// ---------- мебель ----------
const Chair: React.FC<{ p: [number, number, number]; ry?: number; tilt?: number; c?: string }> = ({ p, ry = 0, tilt = 0, c = "#5a3b26" }) => (
  // поворот вокруг задних ножек: tilt < 0 — спинка заваливается назад (к двери)
  <group position={p} rotation={[0, ry, 0]}>
    <group position={[0, 0, -0.22]} rotation={[tilt, 0, 0]}>
      <group position={[0, 0, 0.22]}>
        <B p={[0, 0.5, 0]} s={[0.5, 0.06, 0.5]} c={c} />
        <B p={[0, 0.85, -0.23]} s={[0.5, 0.6, 0.05]} c={c} />
        {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].map(([x, z], i) => <B key={i} p={[x, 0.24, z]} s={[0.05, 0.48, 0.05]} c={c} />)}
      </group>
    </group>
  </group>
);
const PhoneMesh: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <group>
    <mesh geometry={rbox(0.16, 0.32, 0.02, 0.02)}><M c="#16171b" r={0.3} /></mesh>
    {glow > 0 && <mesh position={[0, 0, 0.011]}><planeGeometry args={[0.145, 0.3]} /><meshBasicMaterial color="#9cc4ff" transparent opacity={glow} toneMapped={false} /></mesh>}
  </group>
);

// ---------- Тимур ----------
const TW = (scared: boolean, extra: Partial<Look> = {}): Look => ({ ...TIMUR, hat: "none", glasses: undefined, ...(scared ? { eyes: "wide", mouth: "o", gaze: [1, 0.1] } : { eyes: "closed", mouth: "flat" }), ...extra });
const TSTAND = (extra: Partial<Look> = {}): Look => ({ ...TIMUR, hat: "none", eyes: "wide", mouth: "o", gaze: [0, 0], ...extra });

// лежит на боку под пледом, лицом к двери (+x); hand: 0 — сжимает плед, 1 — закрывает рот
const LyingTimur: React.FC<{ L: Look; phoneOnBlanket?: number; hand?: number }> = ({ L, phoneOnBlanket, hand = 0 }) => {
  const hp = lerp3([-1.38, 0.98, -0.95], [-1.36, 1.0, -1.33], hand);
  return (
    <group>
      <mesh position={[-1.95, 0.7, -1.72]} geometry={rbox(1.0, 0.26, 0.62, 0.12)}><M c="#c9d2de" r={0.95} /></mesh>
      {/* голова лежит на подушке на боку: макушка к спинке кровати, лицо к двери */}
      <group position={[-1.92, 1.05, -1.52]} rotation={[0, Math.PI / 2, 0]}>
        <group rotation={[0, 0, -0.7]} scale={1.3}><Head L={L} /></group>
      </group>
      <mesh position={[-1.9, 0.82, -0.42]} geometry={rbox(1.28, 0.6, 1.55, 0.25)}><M c="#ffffff" map={T.plaid()} r={0.95} /></mesh>
      <mesh position={[-1.9, 0.98, -1.12]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 1.3, 20]} /><M c="#ffffff" map={T.plaid()} r={0.95} /></mesh>
      <group position={hp} rotation={[0.2, lerp(0.9, 1.5, hand), lerp(-1.2, -0.2, hand)]} scale={1.25}><Hand L={L} pose="rest" side={1} /></group>
      {phoneOnBlanket !== undefined && <group position={[-1.5, 1.135, -0.62]} rotation={[-Math.PI / 2, 0, 0.5]}><PhoneMesh glow={phoneOnBlanket} /></group>}
    </group>
  );
};

// ---------- квартира: спальня → коридор → кухня ----------
const DOOR_X0 = 0.8, DOOR_W = 1.1, BACK_Z = -2.2;
export const CHAIR_DESK = { p: [1.5, 0, 0.95] as [number, number, number], ry: -Math.PI / 2 + 0.25, tilt: 0 };
export const CHAIR_WEDGE = { p: [1.72, 0, -1.5] as [number, number, number], ry: 0, tilt: -0.4 };
type AptState = {
  lying?: { L: Look; phone?: number; hand?: number } | null; // Тимур в кровати
  stand?: { p: [number, number, number]; ry: number; L: Look; P: Pose; blanket?: boolean } | null; // Тимур вне кровати
  doorA?: number; // угол двери: -0.95 приоткрыта, 0 закрыта
  handle?: number; // 0..1 ручка опускается
  chair?: { p: [number, number, number]; ry: number; tilt: number };
  shadowZ?: number; // тень в коридоре
  under?: { warm: number; feet: number; blue: number }; // полоска света под закрытой дверью
  dawn?: number; // 0 ночь → 1 рассвет
  phoneOnStand?: boolean; glassesOnStand?: boolean; messyBed?: boolean;
};
const Apartment: React.FC<{ s: AptState }> = ({ s }) => {
  const wallT = useMemo(() => T.wallpaper([3, 1.5]), []), floorT = useMemo(() => T.parquet([3, 3]), []);
  const wall = "#ffffff", dawn = s.dawn ?? 0, doorA = s.doorA ?? -0.95, chair = s.chair ?? CHAIR_DESK;
  const under = s.under ?? { warm: 0, feet: 0, blue: 0 };
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.2]} receiveShadow><planeGeometry args={[5.2, 4.8]} /><M c="#ffffff" map={floorT} r={0.6} /></mesh>
      <B p={[0, 3.05, 0.2]} s={[5.2, 0.1, 4.8]} c="#6d6a66" />
      {/* задняя стена с проёмом двери */}
      <B p={[-0.9, 1.5, BACK_Z]} s={[3.4, 3, 0.12]} c={wall} map={wallT} />
      <B p={[2.25, 1.5, BACK_Z]} s={[0.7, 3, 0.12]} c={wall} map={wallT} />
      <B p={[1.35, 2.65, BACK_Z]} s={[1.1, 0.7, 0.12]} c={wall} map={wallT} />
      <B p={[DOOR_X0 - 0.04, 1.15, BACK_Z + 0.07]} s={[0.08, 2.3, 0.04]} c="#d8cfbf" />
      <B p={[DOOR_X0 + DOOR_W + 0.04, 1.15, BACK_Z + 0.07]} s={[0.08, 2.3, 0.04]} c="#d8cfbf" />
      <B p={[1.35, 2.32, BACK_Z + 0.07]} s={[1.26, 0.08, 0.04]} c="#d8cfbf" />
      {/* дверь (петли слева), ручка-рычаг с обеих сторон */}
      <group position={[DOOR_X0, 0, BACK_Z + 0.03]} rotation={[0, doorA, 0]}>
        <B p={[DOOR_W / 2, 1.13, 0]} s={[DOOR_W, 2.22, 0.05]} c="#cdbfa6" />
        <B p={[DOOR_W / 2, 1.55, 0.03]} s={[0.8, 0.8, 0.01]} c="#bfae92" />
        <B p={[DOOR_W / 2, 0.6, 0.03]} s={[0.8, 0.8, 0.01]} c="#bfae92" />
        {[1, -1].map((side) => (
          <group key={side} position={[DOOR_W - 0.12, 1.05, side * 0.06]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.05, 14]} /><meshStandardMaterial color="#d6b26a" metalness={0.8} roughness={0.3} /></mesh>
            <group rotation={[0, 0, -(s.handle ?? 0) * 0.75]}>
              <mesh position={[-0.08, 0, side * 0.03]} geometry={rbox(0.17, 0.035, 0.035, 0.015)}><meshStandardMaterial color="#d6b26a" metalness={0.8} roughness={0.3} /></mesh>
            </group>
          </group>
        ))}
      </group>
      {/* свет из-под закрытой двери: тёплый из коридора, синий от экрана телефона, тень двух ног */}
      {(under.warm > 0 || under.blue > 0) && (
        <group position={[1.35, 0.004, BACK_Z + 0.16]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.08]}><planeGeometry args={[1.1, 0.4]} /><meshBasicMaterial map={T.softDot()} color={under.blue > under.warm ? "#7fa8ff" : "#ffae5c"} transparent opacity={Math.max(under.warm, under.blue) * 0.8} depthWrite={false} toneMapped={false} /></mesh>
          {under.blue > 0 && <pointLight position={[0, 0.12, 0.25]} color="#7fa8ff" intensity={under.blue * 1.6} distance={1.6} />}
          {under.feet > 0 && [-0.18, 0.16].map((x) => <mesh key={x} position={[x, 0.001, -0.06]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.16, 0.14]} /><meshBasicMaterial color="#000" transparent opacity={under.feet * 0.85} depthWrite={false} /></mesh>)}
        </group>
      )}
      {/* левая стена с окном над кроватью */}
      <B p={[-2.6, 0.5, 0.2]} s={[0.12, 1.0, 4.8]} c={wall} map={wallT} />
      <B p={[-2.6, 2.75, 0.2]} s={[0.12, 0.5, 4.8]} c={wall} map={wallT} />
      <B p={[-2.6, 1.75, -1.4]} s={[0.12, 1.5, 1.6]} c={wall} map={wallT} />
      <B p={[-2.6, 1.75, 1.6]} s={[0.12, 1.5, 2.0]} c={wall} map={wallT} />
      <B p={[-2.58, 1.75, 0.1]} s={[0.06, 1.5, 0.06]} c="#e9e4da" />
      <B p={[-2.58, 1.75, 0.1]} s={[0.06, 0.06, 1.4]} c="#e9e4da" />
      <B p={[-2.5, 0.97, 0.1]} s={[0.25, 0.05, 1.5]} c="#e9e4da" />
      {/* за окном: соседний дом и небо (на рассвете светлеет) */}
      <mesh position={[-14, 6, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[60, 30]} /><meshBasicMaterial color={new THREE.Color("#0b1222").lerp(new THREE.Color("#7f8fb0"), dawn)} /></mesh>
      <mesh position={[-9, 3, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[18, 12]} /><meshStandardMaterial map={T.facade(10, 8, 3)} emissiveMap={T.facadeEmissive(10, 8, 3)} emissive="#ffffff" emissiveIntensity={1.4 * (1 - dawn * 0.8)} color="#40485a" /></mesh>
      {/* правая стена: стол, монитор, стул, шкаф */}
      <B p={[2.6, 1.5, 0.2]} s={[0.12, 3, 4.8]} c={wall} map={wallT} />
      <B p={[2.15, 0.75, 0.9]} s={[0.8, 0.06, 1.5]} c="#6b4a32" />
      <B p={[2.15, 0.37, 0.25]} s={[0.75, 0.74, 0.06]} c="#5a3b26" />
      <B p={[2.15, 0.37, 1.6]} s={[0.75, 0.74, 0.06]} c="#5a3b26" />
      <B p={[2.4, 1.15, 0.9]} s={[0.05, 0.5, 0.85]} c="#16171b" r={0.3} />
      <mesh position={[2.37, 0.95, 1.28]}><sphereGeometry args={[0.012, 8, 6]} /><meshBasicMaterial color="#ff5a3c" /></mesh>
      <B p={[2.1, 0.79, 0.85]} s={[0.25, 0.02, 0.6]} c="#22232a" />
      <Chair p={chair.p} ry={chair.ry} tilt={chair.tilt} />
      {/* шапка Тимура лежит на столе */}
      <group position={[1.95, 0.86, 1.4]} rotation={[0, 0.6, 0]} scale={0.6}>
        <mesh scale={[1, 0.8, 1]}><sphereGeometry args={[0.36, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#ef6b3a" r={0.95} /></mesh>
        <mesh position={[0, 0.3, 0]}><icosahedronGeometry args={[0.08, 1]} /><M c="#f4efe6" r={1} /></mesh>
      </group>
      <B p={[2.25, 1.2, 2.1]} s={[0.6, 2.4, 0.9]} c="#7a5638" />
      <mesh position={[-2.53, 1.9, -1.2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.5, 1.3]} /><M c="#ffffff" map={T.carpet()} r={1} /></mesh>
      {/* кровать */}
      <B p={[-1.9, 0.22, -1.0]} s={[1.35, 0.44, 2.35]} c="#5a3b26" />
      <B p={[-1.9, 0.5, -1.0]} s={[1.28, 0.14, 2.25]} c="#d9dde4" r={1} />
      <B p={[-1.9, 0.62, -2.1]} s={[1.4, 1.24, 0.1]} c="#5a3b26" />
      {s.lying && <LyingTimur L={s.lying.L} phoneOnBlanket={s.lying.phone} hand={s.lying.hand} />}
      {s.messyBed && <>
        <mesh position={[-1.95, 0.7, -1.72]} geometry={rbox(1.0, 0.26, 0.62, 0.12)}><M c="#c9d2de" r={0.95} /></mesh>
        <mesh position={[-1.75, 0.68, -0.3]} rotation={[0.1, 0.4, 0.15]} geometry={rbox(1.2, 0.25, 1.3, 0.12)}><M c="#ffffff" map={T.plaid()} r={0.95} /></mesh>
      </>}
      {s.stand && (
        <group position={s.stand.p} rotation={[0, s.stand.ry, 0]} scale={0.8}>
          <Avatar L={s.stand.L} P={s.stand.P} t={0} still />
          {s.stand.blanket && <mesh position={[0, 0.22, -0.06]} geometry={rbox(1.18, 1.0, 0.86, 0.32)}><M c="#ffffff" map={T.plaid()} r={0.95} /></mesh>}
        </group>
      )}
      {/* тумбочка с очками и телефоном */}
      <B p={[-0.9, 0.3, -1.85]} s={[0.55, 0.6, 0.5]} c="#6b4a32" />
      {s.glassesOnStand !== false && <group position={[-0.95, 0.62, -1.8]} rotation={[0, 0.4, 0]}>
        {[-1, 1].map((k) => <mesh key={k} position={[k * 0.07, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.05, 0.009, 8, 20]} /><M c="#1c1c1c" /></mesh>)}
      </group>}
      {s.phoneOnStand && <group position={[-0.8, 0.615, -1.72]} rotation={[-Math.PI / 2, 0, 0.3]}><PhoneMesh /></group>}
      {/* коридор */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.35, 0.001, -4.85]} receiveShadow><planeGeometry args={[1.3, 5.3]} /><M c="#ffffff" map={T.parquet([1, 3])} r={0.6} /></mesh>
      <B p={[0.73, 1.5, -4.85]} s={[0.1, 3, 5.3]} c="#7f8696" />
      <B p={[1.97, 1.5, -4.85]} s={[0.1, 3, 5.3]} c="#7f8696" />
      <B p={[1.35, 3.0, -4.85]} s={[1.3, 0.1, 5.3]} c="#3c3a38" />
      <Kitchen />
      <spotLight position={[1.4, 2.2, -6.6]} color="#ffb066" intensity={260} distance={16} decay={1.6} angle={0.42} penumbra={0.6}
        castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} target-position={[1.0, 0, -0.4]} />
      <pointLight position={[1.4, 1.6, -1.7]} color="#ffa458" intensity={2.2} distance={4.5} decay={1.4} />
      {s.handle !== undefined && s.handle > 0 && <pointLight position={[1.0, 1.4, -0.9]} color="#ffc890" intensity={1.6} distance={1.8} />}
      {/* тот, кто идёт по коридору: видна только его тень */}
      {s.shadowZ !== undefined && (
        <mesh position={[1.35, 1.3, s.shadowZ]}>
          <planeGeometry args={[1.1, 2.6]} />
          <meshBasicMaterial map={T.silhouette()} transparent opacity={0.8} depthWrite={false} />
        </mesh>
      )}
      {s.shadowZ !== undefined && (
        <mesh position={[1.35, 1.1, s.shadowZ]} castShadow>
          <capsuleGeometry args={[0.36, 1.4, 6, 12]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};
// кухня: стол, лампа, на столе зарядка — а телефона на ней нет
const Kitchen: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.35, 0.002, -9]} receiveShadow><planeGeometry args={[4.2, 3.2]} /><M c="#ffffff" map={T.tile([4, 3])} r={0.5} /></mesh>
    <B p={[1.35, 1.5, -10.6]} s={[4.2, 3, 0.1]} c="#a7b59a" />
    <B p={[-0.75, 1.5, -9]} s={[0.1, 3, 3.2]} c="#a7b59a" />
    <B p={[3.45, 1.5, -9]} s={[0.1, 3, 3.2]} c="#a7b59a" />
    <B p={[1.35, 3.0, -9]} s={[4.2, 0.1, 3.2]} c="#5a5650" />
    <B p={[0.2, 1.5, -7.45]} s={[1.0, 3, 0.1]} c="#7f8696" />
    <B p={[2.5, 1.5, -7.45]} s={[1.0, 3, 0.1]} c="#7f8696" />
    <B p={[1.35, 0.55, -9.3]} s={[1.1, 0.06, 0.8]} c="#9c8f7a" r={0.7} />
    <B p={[1.35, 0.27, -9.3]} s={[0.08, 0.54, 0.08]} c="#888" />
    <Chair p={[1.6, 0, -8.6]} ry={Math.PI + 0.4} c="#6b4a32" />
    <B p={[3.0, 0.9, -10.2]} s={[0.7, 1.8, 0.6]} c="#e4e4e0" r={0.4} />
    <B p={[-0.3, 0.45, -10.2]} s={[0.8, 0.9, 0.6]} c="#c8c0ae" />
    {/* розетка над столом и белый провод зарядки: конец лежит на столе, пустой */}
    <B p={[1.35, 0.95, -10.54]} s={[0.14, 0.14, 0.03]} c="#efeae0" />
    <mesh><tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(1.35, 0.93, -10.5), new THREE.Vector3(1.37, 0.7, -10.2), new THREE.Vector3(1.4, 0.6, -9.85), new THREE.Vector3(1.3, 0.59, -9.5), new THREE.Vector3(1.18, 0.59, -9.28)]), 40, 0.008, 6, false]} /><meshStandardMaterial color="#f2f2ee" roughness={0.5} /></mesh>
    <mesh position={[1.16, 0.592, -9.26]} rotation={[0, 0.7, Math.PI / 2]}><boxGeometry args={[0.02, 0.06, 0.025]} /><meshStandardMaterial color="#f2f2ee" roughness={0.5} /></mesh>
    <mesh position={[0.9, 0.62, -9.45]}><cylinderGeometry args={[0.06, 0.05, 0.1, 16]} /><M c="#e8e2d6" r={0.4} /></mesh>
    <mesh position={[1.35, 2.35, -9.2]}><coneGeometry args={[0.35, 0.3, 24, 1, true]} /><meshStandardMaterial color="#e08a3c" emissive="#ffb066" emissiveIntensity={1.2} side={THREE.DoubleSide} /></mesh>
    <mesh position={[1.35, 2.25, -9.2]}><sphereGeometry args={[0.09, 12, 8]} /><meshBasicMaterial color="#fff2d0" /></mesh>
    <B p={[1.35, 2.7, -9.2]} s={[0.015, 0.6, 0.015]} c="#222" />
    <pointLight position={[1.35, 2.1, -9.2]} color="#ffad5c" intensity={14} distance={9} decay={1.6} />
  </group>
);

const Night: React.FC<{ dawn?: number }> = ({ dawn = 0 }) => (
  <>
    <color attach="background" args={["#07090f"]} />
    <fog attach="fog" args={["#0a0e17", 7, 20]} />
    <hemisphereLight args={["#3a4d78", "#1a120c", 1.6 + dawn]} />
    <ambientLight color="#2a3350" intensity={0.6} />
    <directionalLight position={[-9, 5, 0.5]} intensity={3.2 + dawn * 2} color={new THREE.Color("#86a4e6").lerp(new THREE.Color("#c8d2ea"), dawn)} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
  </>
);
const Bedroom: React.FC<{ t: number; keys: Key[]; s: AptState }> = ({ t, keys, s }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ filter: "brightness(1.28) contrast(1.04)" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 50, near: 0.05, far: 120 }}>
        <Cam keys={keys} t={t} /><Night dawn={s.dawn} />
        <Shadowed><Apartment s={s} /></Shadowed>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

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
const Lamp: React.FC<{ p: [number, number, number]; on?: number }> = ({ p, on = 1 }) => (
  <group position={p}>
    <B p={[0, 2.5, 0]} s={[0.12, 5, 0.12]} c="#2a2d33" />
    <B p={[0.4, 5, 0]} s={[0.9, 0.1, 0.12]} c="#2a2d33" />
    <mesh position={[0.8, 4.9, 0]}><sphereGeometry args={[0.16, 12, 8]} /><meshBasicMaterial color="#ffd08a" /></mesh>
    <mesh position={[0.8, 4.9, 0]}><sphereGeometry args={[0.6, 12, 8]} /><meshBasicMaterial color="#ffb05a" transparent opacity={0.12 * on} depthWrite={false} /></mesh>
    <pointLight position={[0.8, 4.6, 0]} color="#ffa04a" intensity={22 * on} distance={12} decay={1.5} />
  </group>
);
const Tree: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.1, 0.18, 4, 8]} /><M c="#2b2420" /></mesh>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.7) * 0.5, 2.6 + i * 0.35, Math.sin(i * 1.7) * 0.5]} rotation={[Math.sin(i) * 0.6, 0, Math.cos(i * 1.7) * 0.9]}><cylinderGeometry args={[0.03, 0.06, 1.6, 6]} /><M c="#2b2420" /></mesh>)}
  </group>
);
const Yard: React.FC<{ t: number; dawn?: number }> = ({ t, dawn = 0 }) => {
  const bw = COLS * CW, bh = ROWS * FH;
  const bg = new THREE.Color("#0b1020").lerp(new THREE.Color("#4a5a7e"), dawn);
  return (
    <group>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg.clone().lerp(new THREE.Color("#8a94ac"), dawn * 0.3), 18, 70]} />
      <hemisphereLight args={["#34466e", "#0c0c10", 0.7 + dawn * 1.2]} />
      <directionalLight position={[-20, 30, 25]} intensity={0.6 + dawn} color="#8aa6e0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 20]}><planeGeometry args={[160, 120]} /><M c="#ffffff" map={T.snowGround()} r={0.9} /></mesh>
      <mesh position={[0, bh / 2, 0]}><boxGeometry args={[bw, bh, 12]} />
        <meshStandardMaterial attach="material-0" color="#454b57" /><meshStandardMaterial attach="material-1" color="#454b57" />
        <meshStandardMaterial attach="material-2" color="#2e323a" /><meshStandardMaterial attach="material-3" color="#2e323a" />
        <meshStandardMaterial attach="material-4" map={T.facade(COLS, ROWS, 7, SP)} emissiveMap={T.facadeEmissive(COLS, ROWS, 7, SP)} emissive="#ffffff" emissiveIntensity={1.6 * (1 - dawn * 0.6)} />
        <meshStandardMaterial attach="material-5" color="#454b57" />
      </mesh>
      <pointLight position={[WIN.x, WIN.y, WIN.z + 1]} color="#7fa6e6" intensity={4} distance={5} />
      <mesh position={[WIN.x, WIN.y, WIN.z + 0.02]}><planeGeometry args={[2.2, 2.2]} /><meshBasicMaterial map={T.softDot()} color="#8fb6ff" transparent opacity={0.35} depthWrite={false} /></mesh>
      <B p={[-4, 2.6, 6.8]} s={[3, 0.2, 1.6]} c="#3a3e46" />
      <B p={[-4, 1.2, 6.06]} s={[1.4, 2.4, 0.1]} c="#5a3b2a" />
      <mesh position={[-4, 2.4, 6.5]}><sphereGeometry args={[0.1, 8, 6]} /><meshBasicMaterial color="#ffd08a" /></mesh>
      <pointLight position={[-4, 2.2, 7]} color="#ffa04a" intensity={8} distance={6} />
      {[[-46, -30, 3], [40, -26, 5], [-10, -60, 9], [30, -70, 11]].map(([x, z, sd], i) => (
        <mesh key={i} position={[x, 18, z]}><boxGeometry args={[34, 36, 12]} /><meshStandardMaterial color="#3a4256" map={T.facade(10, 11, sd)} emissiveMap={T.facadeEmissive(10, 11, sd)} emissive="#ffffff" emissiveIntensity={1.2 * (1 - dawn * 0.6)} /></mesh>
      ))}
      <Lamp p={[6, 0, 16]} on={1 - dawn * 0.5} /><Lamp p={[-14, 0, 18]} on={1 - dawn * 0.5} />
      <Tree p={[-10, 0, 12]} s={1.4} /><Tree p={[12, 0, 11]} s={1.2} /><Tree p={[3, 0, 24]} s={1.6} />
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
const YardShot: React.FC<{ t: number; keys: Key[]; dawn?: number }> = ({ t, keys, dawn }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 55, near: 0.1, far: 220 }}>
      <Cam keys={keys} t={t} /><Yard t={t} dawn={dawn} />
    </ThreeCanvas>
  );
};

// ---------- чужие квартиры: 7 этаж (ванная), 3 этаж (лестничная площадка) ----------
const Bathroom7: React.FC<{ t: number; keys: Key[]; knocks: number[] }> = ({ t, keys, knocks }) => {
  const { width, height } = useVideoConfig();
  // дверь вздрагивает от каждого удара (короткий толчок и остановка)
  const jolt = knocks.reduce((a, k) => a + (t >= k && t < k + 0.25 ? Math.sin(((t - k) / 0.25) * Math.PI) * 0.012 : 0), 0);
  return (
    <AbsoluteFill style={{ filter: "brightness(1.25)" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 50, near: 0.05, far: 60 }}>
        <Cam keys={keys} t={t} />
        <color attach="background" args={["#06080d"]} />
        <fog attach="fog" args={["#090c13", 4, 14]} />
        <hemisphereLight args={["#2b3756", "#0f0b08", 0.7]} />
        <Shadowed>
          <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6, 8]} /><M c="#ffffff" map={T.parquet([2, 3])} r={0.6} /></mesh>
          <B p={[0, 1.5, -2]} s={[4, 3, 0.1]} c="#8a8270" map={T.wallpaper([2, 1.5])} />
          <B p={[-1.5, 1.5, 0]} s={[0.1, 3, 4]} c="#8a8270" map={T.wallpaper([2, 1.5])} />
          <B p={[1.5, 1.5, 0]} s={[0.1, 3, 4]} c="#8a8270" map={T.wallpaper([2, 1.5])} />
          {/* дверь ванной с матовым окошком, за ней горит свет */}
          <group position={[0, 0, -1.94]} rotation={[0, jolt, 0]}>
            <B p={[0, 1.05, 0]} s={[0.8, 2.1, 0.05]} c="#e8e2d2" />
            <mesh position={[0, 1.8, 0.03]}><planeGeometry args={[0.5, 0.32]} /><meshBasicMaterial color="#ffe2a8" toneMapped={false} /></mesh>
            <mesh position={[0.3, 1.0, 0.05]} geometry={rbox(0.14, 0.035, 0.035, 0.015)}><meshStandardMaterial color="#c9a45e" metalness={0.8} roughness={0.3} /></mesh>
          </group>
          <mesh position={[0, 0.005, -1.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.8, 0.25]} /><meshBasicMaterial map={T.softDot()} color="#ffd08a" transparent opacity={0.8} depthWrite={false} toneMapped={false} /></mesh>
          <pointLight position={[0, 1.8, -1.6]} color="#ffcf8a" intensity={2.5} distance={4} />
          {/* на тумбочке у стены — телефон жены, экран с чатом дома */}
          <B p={[1.2, 0.4, -0.6]} s={[0.4, 0.8, 0.5]} c="#5a3b26" />
          <group position={[1.15, 0.81, -0.6]} rotation={[-Math.PI / 2, 0, 0.4]}><PhoneMesh glow={0.85} /></group>
          <pointLight position={[1.1, 1.0, -0.6]} color="#8fb6ff" intensity={0.8} distance={1.6} />
        </Shadowed>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
const Landing3: React.FC<{ t: number; keys: Key[] }> = ({ t, keys }) => {
  const { width, height } = useVideoConfig();
  const green = "#3f6b55", white = "#cfcabb";
  return (
    <AbsoluteFill style={{ filter: "brightness(1.25)" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 50, near: 0.05, far: 60 }}>
        <Cam keys={keys} t={t} />
        <color attach="background" args={["#06080d"]} />
        <fog attach="fog" args={["#0a0d12", 5, 16]} />
        <hemisphereLight args={["#3a4660", "#120e0a", 0.7]} />
        <Shadowed>
          <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 8]} /><M c="#ffffff" map={T.tile([6, 6])} r={0.5} /></mesh>
          {/* стены подъезда: низ зелёный, верх побелка */}
          {[[0, -2, 0], [-3, 0, Math.PI / 2]].map(([x, z, ry], i) => (
            <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
              <B p={[0, 0.75, 0]} s={[6, 1.5, 0.1]} c={green} r={0.4} />
              <B p={[0, 2.25, 0]} s={[6, 1.5, 0.1]} c={white} />
              <B p={[0, 1.5, 0.06]} s={[6, 0.04, 0.02]} c="#2a4a3a" />
            </group>
          ))}
          {/* дверь квартиры 31 распахнута, внутри темно */}
          <B p={[-0.9, 1.1, -1.97]} s={[1.0, 2.2, 0.04]} c="#0a0a0c" />
          <group position={[-1.4, 0, -1.92]} rotation={[0, -1.25, 0]}>
            <B p={[0.5, 1.1, 0]} s={[1.0, 2.2, 0.08]} c="#6b3e2a" />
            <mesh position={[0.5, 1.6, 0.05]}><planeGeometry args={[0.2, 0.08]} /><meshBasicMaterial color="#d6b26a" /></mesh>
            <mesh position={[0.86, 1.05, 0.07]} geometry={rbox(0.14, 0.035, 0.035, 0.015)}><meshStandardMaterial color="#c9a45e" metalness={0.8} roughness={0.3} /></mesh>
          </group>
          {/* коврик, тапки на нём и брошенный телефон */}
          <mesh position={[-0.9, 0.012, -1.45]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.9, 0.55]} /><M c="#6a2f2f" r={1} /></mesh>
          {[[-1.05, -1.4, 0.3], [-0.72, -1.32, -0.5]].map(([x, z, r], i) => (
            <mesh key={i} position={[x, 0.04, z]} rotation={[0, r, 0]} geometry={rbox(0.14, 0.06, 0.3, 0.05)}><M c="#3d4f7a" r={0.95} /></mesh>
          ))}
          <group position={[-0.25, 0.015, -1.0]} rotation={[-Math.PI / 2, 0, 0.9]}><PhoneMesh glow={0.9} /></group>
          <pointLight position={[-0.25, 0.25, -1.0]} color="#8fb6ff" intensity={0.8} distance={1.4} />
          {/* лампочка на площадке */}
          <mesh position={[0.4, 2.85, -0.6]}><sphereGeometry args={[0.08, 12, 8]} /><meshBasicMaterial color="#fff0c8" /></mesh>
          <pointLight position={[0.4, 2.7, -0.6]} color="#ffc27a" intensity={6} distance={7} decay={1.5} castShadow />
          {/* номер квартиры */}
          <mesh position={[-0.9, 2.35, -1.94]}><planeGeometry args={[0.22, 0.12]} /><meshBasicMaterial color="#d6c9a0" /></mesh>
        </Shadowed>
      </ThreeCanvas>
    </AbsoluteFill>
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
const MINT = "#6ff0c8";
const rr = (x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const statusBar = (x: CanvasRenderingContext2D, time: string, bat = "23%") => {
  x.fillStyle = "#e8ecf2"; x.font = `600 24px ${FONT}`; x.fillText(time, 40, 48);
  x.fillText(bat, 440, 48); rr(x, 230, 18, 80, 32, 16); x.fillStyle = "#000"; x.fill();
};
// перенос строки по ширине
const wrap = (x: CanvasRenderingContext2D, s: string, w: number) => {
  const out: string[] = []; let cur = "";
  for (const word of s.split(" ")) { const tr = cur ? cur + " " + word : word; if (x.measureText(tr).width > w && cur) { out.push(cur); cur = word; } else cur = tr; }
  if (cur) out.push(cur); return out;
};
const bubbleH = (x: CanvasRenderingContext2D, text: string, name?: string) => { x.font = `27px ${FONT}`; return wrap(x, text, 340).length * 34 + (name ? 34 : 0) + 34; };
const bubble = (x: CanvasRenderingContext2D, y: number, text: string, mine: boolean, time: string, name?: string, nameC?: string, a = 1, hi = 0) => {
  x.globalAlpha = a; x.font = `27px ${FONT}`;
  const lines = wrap(x, text, 340), h = bubbleH(x, text, name), w = 390;
  const X = mine ? 540 - 24 - w : 24;
  rr(x, X, y, w, h, 22); x.fillStyle = mine ? "#2f6d5a" : "#23272f"; x.fill();
  if (hi > 0) { x.save(); x.globalAlpha = a * hi; rr(x, X - 4, y - 4, w + 8, h + 8, 25); x.strokeStyle = MINT; x.lineWidth = 4; x.stroke(); x.restore(); x.globalAlpha = a; }
  let yy = y + 36;
  if (name) { x.fillStyle = nameC ?? "#f0a24e"; x.font = `700 23px ${FONT}`; x.fillText(name, X + 20, yy); yy += 34; }
  x.fillStyle = "#eef1f5"; x.font = `27px ${FONT}`;
  lines.forEach((s) => { x.fillText(s, X + 20, yy); yy += 34; });
  x.fillStyle = "rgba(230,235,240,0.55)"; x.font = `19px ${FONT}`; x.fillText(time, X + w - 64, y + h - 12);
  x.globalAlpha = 1;
  return h;
};
const header = (x: CanvasRenderingContext2D, title: string, sub: string, col: string, letter: string, subC = "#8a93a3") => {
  x.fillStyle = "#171b22"; x.fillRect(0, 70, 540, 100);
  x.fillStyle = "#9aa3b2"; x.font = `40px ${FONT}`; x.fillText("‹", 22, 134);
  x.beginPath(); x.arc(88, 120, 30, 0, 7); x.fillStyle = col; x.fill();
  x.fillStyle = "#fff"; x.font = `700 28px ${FONT}`; x.fillText(letter, 77, 130);
  x.fillStyle = "#eef1f5"; x.font = `700 29px ${FONT}`; x.fillText(title, 136, 112);
  x.fillStyle = subC; x.font = `22px ${FONT}`; x.fillText(sub, 136, 144);
};
const inputBar = (x: CanvasRenderingContext2D) => {
  x.fillStyle = "#171b22"; x.fillRect(0, 1060, 540, 110);
  rr(x, 24, 1080, 492, 60, 30); x.fillStyle = "#23272f"; x.fill();
  x.fillStyle = "#6b7383"; x.font = `24px ${FONT}`; x.fillText("Сообщение", 54, 1118);
};
const dark = (x: CanvasRenderingContext2D, on: number) => { x.fillStyle = `rgba(0,0,0,${1 - on})`; x.fillRect(0, 0, 540, 1170); };

// сообщения: [кто, цвет имени, текст, время, появляется в (сек), моё?]
type Msg = { who?: string; c?: string; text: string; time: string; at: number; mine?: boolean; hi?: number };
// рисуем снизу вверх: новые появляются внизу, старые уезжают наверх
const drawChat = (x: CanvasRenderingContext2D, t: number, msgs: Msg[], head: [string, string, string, string, string?], time: string, on: number, bat?: string) => {
  x.fillStyle = "#0f1217"; x.fillRect(0, 0, 540, 1170);
  const vis = msgs.filter((m) => t >= m.at - 0.05);
  let y = 1040;
  for (let i = vis.length - 1; i >= 0; i--) {
    const m = vis[i], h = bubbleH(x, m.text, m.who);
    const k = cl(t, m.at - 0.05, m.at + 0.2, 0, 1);
    y -= (h + 14) * (i === vis.length - 1 ? ease(k) : 1);
    if (y + h < 170) break;
    bubble(x, y, m.text, !!m.mine, m.time, m.who, m.c, i === vis.length - 1 ? k : 1, m.hi ?? 0);
  }
  statusBar(x, time, bat); header(x, head[0], head[1], head[2], head[3], head[4]); inputBar(x); dark(x, on);
};
const drawList = (x: CanvasRenderingContext2D, on: number, n: number, pulse: number, tap: number) => {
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
    if (i === 0 && (pulse > 0 || tap > 0)) { x.fillStyle = `rgba(111,240,200,${0.12 * pulse + 0.15 * tap})`; x.fillRect(0, y - 8, 540, 116); }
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
  dark(x, on);
};
// экран вызова
const drawCall = (x: CanvasRenderingContext2D, t: number, t0: number, beeps: number, on: number) => {
  const g = x.createLinearGradient(0, 0, 0, 1170); g.addColorStop(0, "#1b2433"); g.addColorStop(1, "#0b0e14");
  x.fillStyle = g; x.fillRect(0, 0, 540, 1170);
  statusBar(x, "03:02", "21%");
  x.beginPath(); x.arc(270, 330, 110, 0, 7); x.fillStyle = "#c46a5a"; x.fill();
  x.fillStyle = "#fff"; x.font = `700 100px ${FONT}`; x.textAlign = "center"; x.fillText("М", 270, 366);
  x.font = `700 46px ${FONT}`; x.fillText("Мама", 270, 520);
  x.fillStyle = "#9fb0c8"; x.font = `28px ${FONT}`;
  x.fillText(beeps > 0 ? "Гудки" + ".".repeat(1 + (Math.floor((t - t0) * 2) % 3)) : "Вызов…", 270, 570);
  x.beginPath(); x.arc(270, 960, 52, 0, 7); x.fillStyle = "#e0463c"; x.fill();
  x.fillStyle = "#fff"; x.font = `700 40px ${FONT}`; x.fillText("✕", 270, 975);
  x.textAlign = "left"; dark(x, on);
};
// всплывающее уведомление поверх экрана блокировки
const drawLock = (x: CanvasRenderingContext2D, t: number, tBan: number, on: number) => {
  const g = x.createLinearGradient(0, 0, 0, 1170); g.addColorStop(0, "#2a3550"); g.addColorStop(1, "#0b0e14");
  x.fillStyle = g; x.fillRect(0, 0, 540, 1170);
  statusBar(x, "05:59", "4%");
  x.fillStyle = "#eef1f5"; x.textAlign = "center"; x.font = `200 150px ${FONT}`; x.fillText("05:59", 270, 330);
  x.font = `26px ${FONT}`; x.fillText("суббота, 12 декабря", 270, 380); x.textAlign = "left";
  const k = cl(t, tBan, tBan + 0.35, 0, 1);
  if (k > 0) {
    const y = lerp(-170, 430, ease(k));
    rr(x, 24, y, 492, 150, 28); x.fillStyle = "rgba(40,46,58,0.96)"; x.fill();
    x.beginPath(); x.arc(76, y + 52, 26, 0, 7); x.fillStyle = "#c46a5a"; x.fill();
    x.fillStyle = "#fff"; x.font = `700 24px ${FONT}`; x.fillText("М", 67, y + 61);
    x.fillStyle = "#eef1f5"; x.font = `700 27px ${FONT}`; x.fillText("Мама", 118, y + 50);
    x.fillStyle = "#8a93a3"; x.font = `21px ${FONT}`; x.fillText("сейчас", 440, y + 50);
    x.fillStyle = "#eef1f5"; x.font = `27px ${FONT}`; x.fillText("Тимоша, я вернулась. Открой", 50, y + 112);
  }
  dark(x, on);
};

const PhoneInHands: React.FC<{ tex: THREE.Texture; L: Look; lift: number }> = ({ tex, L, lift }) => (
  <group position={[0, -0.35 * (1 - lift), 0]} rotation={[-0.12 + 0.2 * (1 - lift), 0, 0.04]}>
    <mesh geometry={rbox(0.78, 1.62, 0.08, 0.1)}><M c="#14151a" r={0.25} /></mesh>
    <mesh position={[0, 0, 0.041]}><planeGeometry args={[0.72, 1.56]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    <group position={[-0.44, -0.42, 0.04]} rotation={[0, 0.5, -0.15]} scale={1.45}><Hand L={L} pose="rest" side={-1} /></group>
    <group position={[0.4, -0.7, 0.06]} rotation={[0, -0.4, 0.35]} scale={1.45}><Hand L={L} pose="thumb" side={1} /></group>
  </group>
);
// фон — та же спальня, размыта (отдельный холст под CSS-размытием); eye — откуда смотрит Тимур
const EYE_BED: Key[] = [{ t: 0, p: [-1.5, 1.55, -1.2], l: [1.2, 1.0, -2.0], fov: 55 }, { t: 100, p: [-1.45, 1.55, -1.15], l: [1.2, 0.9, -1.6], fov: 55 }];
const EYE_STAND: Key[] = [{ t: 0, p: [0.6, 1.75, 0.2], l: [1.35, 0.9, -2.2], fov: 55 }, { t: 100, p: [0.62, 1.74, 0.15], l: [1.35, 0.9, -2.2], fov: 55 }];
const PhoneShot: React.FC<{ t: number; draw: (x: CanvasRenderingContext2D) => void; lift: number; push: number; eye?: Key[]; s?: AptState }> = ({ t, draw, lift, push, eye = EYE_BED, s }) => {
  const { width, height } = useVideoConfig();
  const tex = usePhoneTex(draw);
  const L = TSTAND();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(14px) brightness(0.95)", transform: "scale(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 55, near: 0.05, far: 80 }}>
          <Cam keys={eye} t={t} /><Night dawn={s?.dawn} />
          <Apartment s={s ?? { messyBed: true }} />
        </ThreeCanvas>
      </AbsoluteFill>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true }} camera={{ fov: 40, near: 0.05, far: 20 }}>
        <Cam keys={[{ t: 0, p: [0, 0, 3.3], l: [0, 0, 0], fov: 40 - push * 9 }]} t={0} />
        <hemisphereLight args={["#ffd7a8", "#1a2236", 0.7]} />
        <pointLight position={[0, 0.2, 1.2]} color="#b8d0ff" intensity={2.2} distance={4} />
        <directionalLight position={[3, 2, 2]} color="#ffb066" intensity={0.9} />
        <PhoneInHands tex={tex} L={L} lift={lift} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ---------- HUD и субтитры ----------
const KEY = new Set(["ночи", "кухни", "тимоша", "дачу", "семнадцать", "один", "девятом", "замер", "помоги", "голос", "телефон", "сорок",
  "родные", "ванную", "отвечайте", "нет", "шаги", "двери", "больно", "плачет", "ручка", "стулом", "гудки", "мелодия", "забыла", "кухне",
  "обрывается", "тишина", "рассвете", "держитесь", "светлеет", "мамы", "вернулась", "открой", "вспоминает", "открыл"].map(nrm));
const norm = (w: string) => nrm(w).replace(/[^\p{L}\d]/gu, "");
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
        const a = cl(t, w.t - 0.04, w.t + 0.08, 0, 1);
        return (
          <span key={i} style={{ display: "inline-block", marginRight: 22, opacity: a, transform: `translateY(${(1 - a) * 18}px) scale(${0.9 + 0.1 * a})`,
            color: KEY.has(norm(w.w)) ? MINT : "#ffffff", textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.85)" }}>{w.w}</span>
        );
      })}
    </div>
  );
};
const T_DAWN = () => at("пять");
const clock = (t: number) => {
  // ночь: 03:00:12 + t; после «Пять пятьдесят восемь» — 05:58:00 + (t - момент)
  const base = t >= T_DAWN() - 0.1 ? 5 * 3600 + 58 * 60 + (t - T_DAWN()) : 3 * 3600 + 12 + t;
  const s = Math.floor(base);
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((v) => String(v).padStart(2, "0")).join(":");
};
const Hud: React.FC<{ t: number; place: string }> = ({ t, place }) => (
  <>
    <div style={{ position: "absolute", left: 54, top: 70, fontFamily: "'DejaVu Sans Mono', monospace", fontSize: 26, letterSpacing: 3, color: "#e9a654", opacity: 0.9 }}>{place}</div>
    <div style={{ position: "absolute", right: 54, top: 58, fontFamily: "'DejaVu Sans Mono', monospace", fontSize: 50, color: "#f1ede6", textShadow: "0 0 12px rgba(0,0,0,0.8)" }}>{clock(t)}</div>
  </>
);

// ---------- склейка-пролёт ----------
const OV = 6;
const Shot: React.FC<{ a: number; b: number; children: (t: number) => React.ReactNode; first?: boolean; last?: boolean; dir?: number }> = ({ a, b, children, first, last, dir = 1 }) => {
  const from = fr(a) - (first ? 0 : OV), to = fr(b) + (last ? 0 : OV);
  return (
    <Sequence from={from} durationInFrames={to - from} layout="none">
      <ShotInner from={from} len={to - from} first={first} last={last} dir={dir}>{children}</ShotInner>
    </Sequence>
  );
};
const ShotInner: React.FC<{ from: number; len: number; first?: boolean; last?: boolean; dir: number; children: (t: number) => React.ReactNode }> = ({ from, len, first, last, dir, children }) => {
  const f = useCurrentFrame();
  const t = (f + from) / FPS;
  const inK = first ? 1 : cl(f, 0, OV * 2, 0, 1);
  const outK = last ? 0 : cl(f, len - OV * 2, len, 0, 1);
  const blur = (1 - inK) * 26 + outK * 26;
  const dy = (1 - ease(inK)) * 260 * dir - ease(outK) * 260 * dir;
  return <AbsoluteFill style={{ filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transform: `translateY(${dy}px) scale(${1 + blur * 0.004})`, opacity: first ? 1 : Math.min(1, inK * 1.6) }}>{children(t)}</AbsoluteFill>;
};

// ---------- сюжет ----------
const S = () => {
  const x = {
    phone1: at("только"), yard: at("тимуру"), bed: at("он", 2), phone2: at("телефон"),
    knock: at("а") - 0.1, seme: at("семеныч"), oleg: at("олег"), steps: at("шаги"), voice: at("голос", 2),
    hurt: at("тимоша", 3), handle: at("ручка"), wedge: at("тимур"), call: at("звонит") - 0.12, melody: at("и"),
    forgot: at("мама", 4), cut: at("мелодия", 2), silence: at("тишина"), seme2: at("семеныч", 2), dawn: at("пять"),
    sky: at("небо"), msg: at("новое"), reach: at("тимур", 2), remember: at("вспоминает"), kitchen2: at("где"), ask: at("а", 2),
  };
  return x;
};
// чат дома: какие сообщения и когда появляются
const HOUSE = (): Msg[] => [
  { who: "Нина 5 эт.", c: "#f0a24e", text: "У кого ещё зовут родные?", time: "03:01", at: at("у") },
  { who: "Ирина 7 эт.", c: "#e07ab0", text: "Мой муж в командировке. А он стучит в ванную", time: "03:01", at: at("мой") },
  { who: "Семёныч 5 эт.", c: "#7ac0e0", text: "Не отвечайте.", time: "03:02", at: at("не") },
  { who: "Семёныч 5 эт.", c: "#7ac0e0", text: "Олег с 3-го ответил. Его больше нет", time: "03:02", at: at("олег") },
  { who: "Артём 8 эт.", c: "#9ad07a", text: "у нас тоже кто-то ходит", time: "03:14", at: at("семеныч", 2) - 0.6 },
  { who: "Семёныч 5 эт.", c: "#7ac0e0", text: "Оно уходит на рассвете. Держитесь.", time: "03:40", at: at("оно") - 0.1, hi: 1 },
];

export const Golosa: React.FC<{ end?: number }> = ({ end = FULL_END }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const x = S();
  const shots: { a: number; b: number; place: string; dir?: number; r: (t: number) => React.ReactNode }[] = [];
  const add = (a: number, b: number, place: string, r: (t: number) => React.ReactNode, dir = 1) => shots.push({ a, b, place, r, dir });
  const P9 = "НОЧЬ 1 · 9 ЭТАЖ";
  const shadowZ = (tt: number) => cl(tt, at("тимоша", 2) - 0.3, at("мне") + 0.6, -6.5, -2.9);
  const lying = (hand = 0, phone?: number) => ({ L: TW(true), hand, phone });

  // 1. Мама зовёт с кухни: спальня → коридор → пустая кухня
  add(0, x.phone1, P9, (tt) => <Bedroom t={tt} s={{ lying: { L: TW(tt >= at("позвала")) }, phoneOnStand: true }} keys={[
    { t: 0, p: [1.9, 1.75, 2.45], l: [-1.4, 0.8, -1.3], fov: 52 },
    { t: at("позвала"), p: [1.2, 1.55, 1.4], l: [-1.7, 1.0, -1.45], fov: 44 },
    { t: at("кухни"), p: [1.0, 1.5, 0.9], l: [0.6, 1.1, -3.5], fov: 50 },
    { t: at("тимоша"), p: [1.62, 1.4, -1.2], l: [1.45, 1.15, -6], fov: 52 },
    { t: at("сюда") + 0.3, p: [1.45, 1.35, -4.6], l: [1.4, 1.0, -9.5], fov: 50 },
    { t: x.phone1 + 0.3, p: [1.4, 1.3, -6.2], l: [1.4, 0.9, -9.6], fov: 48 },
  ]} />);
  // 2. переписка с мамой
  add(x.phone1, x.yard, P9, (tt) => {
    const msgs: Msg[] = [
      { who: undefined, text: "Я поехала на дачу, вернусь в воскресенье", time: "19:02", at: -1 },
      { text: "Доехала. Связи тут почти нет", time: "21:47", at: -1, hi: cl(tt, at("уехала"), at("уехала") + 0.2, 0, 1) },
      { text: "ок, спокойной ночи", time: "21:48", at: -1, mine: true },
    ];
    return <PhoneShot t={tt} lift={ease(cl(tt, x.phone1 - 0.2, x.phone1 + 0.5, 0, 1))} push={cl(tt, x.phone1, x.yard, 0, 1)}
      s={{ messyBed: false, lying: { L: TW(true) } }}
      draw={(c) => drawChat(c, tt, msgs, ["Мама", "была в сети вчера в 21:48", "#c46a5a", "М"], "03:00", cl(tt, x.phone1, x.phone1 + 0.25, 0, 1))} />;
  });
  // 3. двор, девятый этаж
  add(x.yard, x.bed, "НОЧЬ 1 · ДВОР", (tt) => <YardShot t={tt} keys={[
    { t: x.yard, p: [-12, 3.5, 52], l: [0, 13, 0], fov: 55 },
    { t: at("один"), p: [-5, 10, 36], l: [WIN.x, WIN.y - 3, 0], fov: 50 },
    { t: at("девятом"), p: [WIN.x - 2, WIN.y - 1.5, 15], l: [WIN.x, WIN.y, 0], fov: 40 },
    { t: at("этаже") + 0.9, p: [WIN.x - 0.4, WIN.y - 0.2, 10], l: [WIN.x, WIN.y, 0], fov: 32 },
  ]} />, -1);
  // 4. замер под одеялом → тень в щели двери → крупно глаза
  const s5 = at("он", 2), s6 = at("тимоша", 2), s7 = at("ее");
  add(x.bed, x.phone2, P9, (tt) => <Bedroom t={tt} s={{ lying: lying(0, tt >= x.phone2 - 0.3 ? 1 : 0), shadowZ: shadowZ(tt) }} keys={[
    { t: s5 - 0.3, p: [0.2, 2.0, 0.9], l: [-1.85, 0.95, -1.1], fov: 46 },
    { t: s6 - 0.2, p: [0.5, 1.75, -0.7], l: [-1.85, 1.05, -1.4], fov: 38 },
    { t: s6 + 0.35, p: [2.25, 0.55, 0.4], l: [1.55, 0.35, -3.2], fov: 50 },
    { t: s7 - 0.1, p: [2.05, 0.5, -0.4], l: [1.55, 0.3, -3.4], fov: 46 },
    { t: s7 + 0.4, p: [0.9, 1.7, -1.7], l: [-1.85, 1.08, -1.45], fov: 34 },
    { t: x.phone2, p: [0.55, 1.6, -1.6], l: [-1.86, 1.06, -1.4], fov: 30 },
  ]} />);
  // 5. чат дома: счётчик → открыл чат → первые сообщения
  add(x.phone2, x.knock, P9, (tt) => {
    const open = at("у") - 0.25;
    const lift = ease(cl(tt, x.phone2 - 0.2, x.phone2 + 0.5, 0, 1)), push = cl(tt, x.phone2, x.knock, 0, 0.6);
    if (tt < open) {
      const n = Math.round(cl(tt, at("в", 2) - 0.1, at("сорок") + 0.15, 0, 40));
      return <PhoneShot t={tt} lift={lift} push={push} s={{ lying: { L: TW(true) } }} draw={(c) => drawList(c, cl(tt, x.phone2, x.phone2 + 0.2, 0, 1), n, cl(tt, at("сорок"), at("сорок") + 0.3, 0, 1), cl(tt, open - 0.3, open, 0, 1))} />;
    }
    return <PhoneShot t={tt} lift={1} push={push} s={{ lying: { L: TW(true) } }} draw={(c) => drawChat(c, tt, HOUSE(), ["Дом на Лесной 7", "112 участников", "#4f86c6", "Д"], "03:01", 1)} />;
  });
  // 6. седьмой этаж: стучат в ванную
  const knocks = [at("стучит"), at("стучит") + 0.33, at("ванную") + 0.15];
  add(x.knock, x.seme, "НОЧЬ 1 · 7 ЭТАЖ", (tt) => <Bathroom7 t={tt} knocks={knocks} keys={[
    { t: x.knock - 0.2, p: [-0.9, 1.5, 2.2], l: [0, 1.2, -2], fov: 50 },
    { t: x.seme + 0.2, p: [-0.3, 1.35, 0.6], l: [0, 1.3, -2], fov: 46 },
  ]} />);
  // 7. Семёныч: не отвечайте
  add(x.seme, x.oleg, P9, (tt) => <PhoneShot t={tt} lift={1} push={cl(tt, x.seme, x.oleg, 0.3, 0.8)} s={{ lying: { L: TW(true) } }}
    draw={(c) => drawChat(c, tt, HOUSE(), ["Дом на Лесной 7", "112 участников", "#4f86c6", "Д"], "03:02", 1)} />);
  // 8. третий этаж: дверь Олега открыта, тапки, телефон на полу
  add(x.oleg, x.steps, "НОЧЬ 1 · 3 ЭТАЖ", (tt) => <Landing3 t={tt} keys={[
    { t: x.oleg - 0.2, p: [1.6, 1.7, 2.4], l: [-0.9, 1.0, -1.9], fov: 52 },
    { t: at("его"), p: [0.6, 1.2, 0.6], l: [-0.8, 0.2, -1.4], fov: 46 },
    { t: x.steps + 0.2, p: [0.1, 0.8, -0.2], l: [-0.9, 0.05, -1.4], fov: 40 },
  ]} />);
  // 9. шаги в коридоре → голос у двери → «мне больно», рука закрывает рот
  const stepZ = (tt: number) => cl(tt, x.steps - 0.2, x.voice + 0.3, -6.4, -2.75);
  add(x.steps, x.handle, P9, (tt) => <Bedroom t={tt} s={{ lying: lying(cl(tt, at("плачет") - 0.4, at("плачет") + 0.3, 0, 1), 0), shadowZ: stepZ(tt) }} keys={[
    { t: x.steps - 0.2, p: [2.3, 0.55, 0.6], l: [1.55, 0.3, -3.6], fov: 52 },
    { t: x.voice, p: [2.0, 0.5, -0.5], l: [1.5, 0.4, -3.4], fov: 46 },
    { t: x.hurt - 0.1, p: [1.9, 0.6, -0.8], l: [1.45, 0.6, -3.2], fov: 42 },
    { t: x.hurt + 0.3, p: [0.9, 1.7, -1.6], l: [-1.85, 1.06, -1.45], fov: 34 },
    { t: x.handle, p: [0.55, 1.55, -1.55], l: [-1.86, 1.05, -1.4], fov: 29 },
  ]} />);
  // 10. ручка медленно опускается (крупно)
  add(x.handle, x.wedge - 0.15, P9, (tt) => <Bedroom t={tt} s={{ lying: lying(1, 0), shadowZ: -2.75, handle: 0.001 + ease(cl(tt, at("медленно") - 0.1, at("опускается") + 0.8, 0, 1)) }} keys={[
    { t: x.handle - 0.2, p: [0.3, 1.45, 0.0], l: [1.4, 1.0, -1.5], fov: 36 },
    { t: x.wedge, p: [0.6, 1.3, -0.5], l: [1.4, 1.03, -1.45], fov: 28 },
  ]} />);
  // 11. Тимур вскакивает и подпирает дверь стулом
  add(x.wedge - 0.15, x.call, P9, (tt) => {
    const k1 = ease(cl(tt, x.wedge - 0.1, at("дверь") + 0.1, 0, 1)); // стул от стола к двери
    const kd = ease(cl(tt, at("подпирает") + 0.05, at("дверь") + 0.05, 0, 1)); // стул толкает дверь — закрылась
    const k2 = ease(cl(tt, at("дверь") + 0.05, at("стулом") + 0.35, 0, 1)); // стул наклоняется под ручку
    const cp = lerp3(CHAIR_DESK.p, CHAIR_WEDGE.p, k1);
    const chair = { p: cp, ry: lerp(CHAIR_DESK.ry, CHAIR_WEDGE.ry, k1), tilt: lerp(0, CHAIR_WEDGE.tilt, k2) };
    // Тимур идёт за стулом, руки на спинке
    const tp = lerp3([1.55, 0.75, 1.5], [1.62, 0.75, -0.72], k1);
    const hy = lerp(0.42, 0.36, k2), hz = lerp(0.62, 0.72, k2);
    const P: Pose = { lh: [-0.28, hy, hz], rh: [0.28, hy, hz], lp: "rest", rp: "rest" };
    return <Bedroom t={tt} s={{ messyBed: true, doorA: lerp(-0.95, 0, kd), chair, under: { warm: kd, feet: 0, blue: 0 }, handle: 0,
      stand: { p: tp, ry: Math.PI + lerp(0.3, 0, k1), L: TSTAND({ gaze: [0, 0] }), P }, glassesOnStand: false }} keys={[
      { t: x.wedge - 0.2, p: [0.9, 1.6, -1.85], l: [1.6, 1.0, 0.9], fov: 58 },
      { t: at("подпирает"), p: [-0.4, 1.8, -1.3], l: [1.6, 1.0, 0.0], fov: 60 },
      { t: at("дверь") + 0.1, p: [-0.3, 1.9, 1.2], l: [1.6, 0.9, -1.2], fov: 60 },
      { t: x.call, p: [-0.1, 1.8, 0.9], l: [1.6, 0.9, -1.4], fov: 56 },
    ]} />;
  });
  // 12. звонит маме: гудки
  const wedged: AptState = { messyBed: true, doorA: 0, chair: CHAIR_WEDGE, glassesOnStand: false };
  add(x.call, x.melody, P9, (tt) => <PhoneShot t={tt} eye={EYE_STAND} s={{ ...wedged, under: { warm: 0.9, feet: 0, blue: 0 } }}
    lift={ease(cl(tt, x.call - 0.2, x.call + 0.4, 0, 1))} push={cl(tt, x.call, x.melody, 0, 0.5)}
    draw={(c) => drawCall(c, tt, x.call, tt >= at("гудки") ? 1 : 0, 1)} />);
  // 13. за дверью играет мамина мелодия: из-под двери синий свет экрана
  const holdPhone: Pose = { lh: [-0.2, 0.55, 0.55], rh: [0.2, 0.5, 0.58], lp: "rest", rp: "thumb" };
  add(x.melody, x.forgot, P9, (tt) => <Bedroom t={tt} s={{ ...wedged, under: { warm: 0.6, feet: 1, blue: cl(tt, at("играет") - 0.3, at("играет"), 0, 1) },
    stand: { p: [1.0, 0.75, 0.9], ry: Math.PI - 0.2, L: TSTAND(), P: holdPhone } }} keys={[
    { t: x.melody - 0.2, p: [-0.6, 1.4, 1.6], l: [1.3, 0.6, -2.1], fov: 50 },
    { t: x.forgot, p: [0.6, 0.45, -0.6], l: [1.35, 0.1, -2.1], fov: 40 },
  ]} />);
  // 14. мама забыла телефон дома — на кухне: на столе только пустой провод зарядки
  add(x.forgot, x.cut, "НОЧЬ 1 · КУХНЯ", (tt) => <Bedroom t={tt} s={{ ...wedged }} keys={[
    { t: x.forgot - 0.2, p: [1.35, 1.6, -6.4], l: [1.3, 0.7, -9.6], fov: 50 },
    { t: at("кухне"), p: [1.3, 1.4, -7.8], l: [1.2, 0.55, -9.4], fov: 44 },
    { t: x.cut + 0.2, p: [1.3, 1.2, -8.3], l: [1.18, 0.58, -9.35], fov: 38 },
  ]} />);
  // 15. мелодия оборвалась — свет из-под двери гаснет; тишина
  add(x.cut, x.seme2, P9, (tt) => <Bedroom t={tt} s={{ ...wedged, under: { warm: 0.6, feet: cl(tt, x.silence - 0.3, x.silence + 0.3, 1, 0), blue: cl(tt, x.cut, x.cut + 0.15, 1, 0) },
    stand: { p: [1.0, 0.75, 0.9], ry: Math.PI - 0.2, L: TSTAND(), P: holdPhone } }} keys={[
    { t: x.cut - 0.2, p: [1.0, 0.4, -0.7], l: [1.35, 0.1, -2.1], fov: 40 },
    { t: x.silence, p: [-0.6, 1.3, 0.3], l: [1.0, 1.0, -1.0], fov: 50 },
    { t: x.seme2 + 0.2, p: [-1.0, 1.7, 2.0], l: [1.0, 1.0, -0.6], fov: 52 },
  ]} />);
  // 16. Семёныч: уходит на рассвете
  add(x.seme2, x.dawn, P9, (tt) => <PhoneShot t={tt} eye={EYE_STAND} s={{ ...wedged, under: { warm: 0.6, feet: 0, blue: 0 } }} lift={ease(cl(tt, x.seme2 - 0.2, x.seme2 + 0.4, 0, 1))}
    push={cl(tt, x.seme2, x.dawn, 0, 1)} draw={(c) => drawChat(c, tt, HOUSE(), ["Дом на Лесной 7", "112 участников", "#4f86c6", "Д"], "03:40", 1)} />);
  // 17. 05:58 — двор светлеет
  add(x.dawn, x.sky, "УТРО · ДВОР", (tt) => <YardShot t={tt} dawn={cl(tt, x.dawn, x.sky, 0.35, 0.8)} keys={[
    { t: x.dawn - 0.2, p: [8, 4, 44], l: [0, 14, 0], fov: 55 },
    { t: x.sky + 0.2, p: [2, 6, 34], l: [WIN.x, WIN.y - 2, 0], fov: 50 },
  ]} />, -1);
  // 18. небо светлеет: Тимур всю ночь просидел на кровати в пледе
  add(x.sky, x.msg, "УТРО · 9 ЭТАЖ", (tt) => <Bedroom t={tt} s={{ ...wedged, messyBed: false, dawn: cl(tt, x.sky, x.msg, 0.6, 1), under: { warm: 0.4, feet: 0, blue: 0 },
    stand: { p: [-1.35, 0.92, -0.4], ry: 0.9, L: TSTAND({ gaze: [0, -0.3] }), P: { lh: [-0.25, 0.1, 0.5], rh: [0.25, 0.1, 0.5], lp: "rest", rp: "rest" }, blanket: true } }} keys={[
    { t: x.sky - 0.2, p: [1.6, 1.6, 2.2], l: [-1.6, 1.4, -0.6], fov: 50 },
    { t: x.msg + 0.2, p: [0.9, 1.5, 1.2], l: [-1.4, 1.2, -0.5], fov: 44 },
  ]} />);
  // 19. новое сообщение от мамы
  add(x.msg, x.reach, "УТРО · 9 ЭТАЖ", (tt) => {
    const t2 = at("тимоша", 4) - 0.3;
    const dawnS: AptState = { ...wedged, dawn: 1, under: { warm: 0.4, feet: 0, blue: 0 } };
    if (tt < t2) return <PhoneShot t={tt} eye={EYE_BED} s={dawnS} lift={ease(cl(tt, x.msg - 0.2, x.msg + 0.4, 0, 1))} push={cl(tt, x.msg, t2, 0, 0.4)} draw={(c) => drawLock(c, tt, x.msg + 0.05, 1)} />;
    const msgs: Msg[] = [
      { text: "Доехала. Связи тут почти нет", time: "21:47", at: -1 },
      { text: "ок, спокойной ночи", time: "21:48", at: -1, mine: true },
      { text: "Тимоша, я вернулась. Открой", time: "05:59", at: t2 + 0.1, hi: cl(tt, at("открой"), at("открой") + 0.2, 0, 1) },
    ];
    return <PhoneShot t={tt} eye={EYE_BED} s={dawnS} lift={1} push={cl(tt, t2, x.reach, 0.4, 1)} draw={(c) => drawChat(c, tt, msgs, ["Мама", "в сети", "#c46a5a", "М", MINT], "05:59", 1, "4%")} />;
  });
  // 20. тянется к стулу… и замирает
  add(x.reach, x.kitchen2, "УТРО · 9 ЭТАЖ", (tt) => {
    const k = ease(cl(tt, x.reach - 0.1, at("стулу") + 0.4, 0, 1));
    const stop = cl(tt, x.remember, x.remember + 0.3, 0, 1);
    const P: Pose = { lh: [-0.4, 0.05, 0.4], rh: [0.15, lerp(0.2, 0.36, k), lerp(0.5, 0.78, k) - stop * 0.12], lp: "rest", rp: "wave" };
    return <Bedroom t={tt} s={{ ...wedged, dawn: 1, under: { warm: 0.4, feet: 0, blue: 0 }, stand: { p: lerp3([0.6, 0.75, 0.3], [1.62, 0.75, -0.7], k), ry: Math.PI, L: TSTAND({ gaze: [0.5, 0] }), P } }} keys={[
      { t: x.reach - 0.2, p: [-1.2, 2.0, 1.9], l: [1.3, 0.9, -1.2], fov: 50 },
      { t: x.remember, p: [0.2, 1.5, -0.4], l: [1.65, 1.0, -1.4], fov: 40 },
      { t: x.kitchen2 + 0.2, p: [0.7, 1.4, -0.75], l: [1.65, 1.0, -1.45], fov: 34 },
    ]} />;
  });
  // 21. где лежит мамин телефон: кухня, пустой провод
  add(x.kitchen2, x.ask, "УТРО · КУХНЯ", (tt) => <Bedroom t={tt} s={{ ...wedged, dawn: 1 }} keys={[
    { t: x.kitchen2 - 0.2, p: [1.0, 1.5, -7.9], l: [1.2, 0.55, -9.4], fov: 44 },
    { t: x.ask + 0.2, p: [1.2, 1.2, -8.4], l: [1.17, 0.58, -9.3], fov: 36 },
  ]} />);
  // 22. «А ты бы открыл?» — дверь, под ней тень двух ног
  add(x.ask, end, "УТРО · 9 ЭТАЖ", (tt) => <Bedroom t={tt} s={{ ...wedged, dawn: 1, under: { warm: 0.7, feet: cl(tt, x.ask, x.ask + 0.4, 0, 1), blue: 0 },
    stand: { p: [1.62, 0.75, -0.7], ry: Math.PI, L: TSTAND({ gaze: [0, -0.4] }), P: { lh: [-0.4, 0.05, 0.4], rh: [0.15, 0.3, 0.5], lp: "rest", rp: "rest" } } }} keys={[
    { t: x.ask - 0.2, p: [0.2, 1.4, 1.5], l: [1.4, 0.4, -2.1], fov: 46 },
    { t: end, p: [1.0, 0.55, -0.6], l: [1.35, 0.05, -2.1], fov: 40 },
  ]} />);

  const cur = shots.find((s) => t >= s.a - 0.1 && t < s.b) ?? shots[shots.length - 1];
  return (
    <AbsoluteFill style={{ background: "#05060a" }}>
      <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
      {shots.filter((s) => s.a < end).map((s, i, arr) => (
        <Shot key={i} a={s.a} b={Math.min(s.b, end)} first={i === 0} last={i === arr.length - 1 || s.b >= end} dir={s.dir}>{s.r}</Shot>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,60,90,0.18), rgba(10,14,24,0) 40%, rgba(60,40,20,0.1))", mixBlendMode: "soft-light", pointerEvents: "none" }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 300px 120px rgba(0,0,0,0.72)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.16, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <Img src={staticFile("towers/grain.png")} style={{ position: "absolute", width: 1600, height: 2800, left: -(T.rnd(f) * 500), top: -(T.rnd(f + 1) * 860) }} />
      </AbsoluteFill>
      <Hud t={t} place={cur.place} />
      <Subs t={t} />
      <Sounds end={end} />
    </AbsoluteFill>
  );
};
export const GolosaProof: React.FC = () => <Golosa end={PROOF_END} />;

// звуки только там, где в кадре действие (CC0, public/salary/sfx). Музыки нет, щелчков нет.
const Sounds: React.FC<{ end: number }> = ({ end }) => {
  const x = S();
  const s = (file: string, t: number, v: number, key: string) => t < end ? <Sequence key={key} from={fr(t)} layout="none"><Audio src={staticFile(file)} volume={v} /></Sequence> : null;
  const sfx = (n: string) => "salary/sfx/" + n;
  const stepsT = [x.steps + 0.05, x.steps + 0.55, x.steps + 1.05, x.voice - 0.1];
  return (
    <>
      <Audio src={staticFile("timur/golosa/voice.mp3")} volume={(f) => cl(f, fr(end) - 5, fr(end), 1, 0)} />
      {/* шаги за дверью на «помоги мне» */}
      {s(sfx("01-footstep.ogg"), at("тимоша", 2) + 0.1, 0.32, "st1")}
      {s(sfx("03-footstep.ogg"), at("помоги"), 0.36, "st2")}
      {s(sfx("02-footstep.ogg"), at("мне") + 0.4, 0.4, "st3")}
      {/* стук в дверь ванной на седьмом */}
      {[at("стучит"), at("стучит") + 0.33, at("ванную") + 0.15].map((t, i) => s(sfx("04-footstep.ogg"), t, 0.55, "kn" + i))}
      {/* шаги в коридоре */}
      {stepsT.map((t, i) => s(sfx(["01", "02", "03", "04"][i] + "-footstep.ogg"), t, 0.3 + i * 0.06, "sc" + i))}
      {/* стул и захлопнутая дверь */}
      {s(sfx("wooded_box_open.ogg"), x.wedge + 0.05, 0.25, "chair")}
      {s(sfx("door_close_01.ogg"), at("дверь") + 0.02, 0.45, "slam")}
      {/* мамина мелодия за дверью (приглушённая), обрывается на «обрывается» */}
      {x.melody < end && <Sequence from={fr(at("играет") - 0.25)} durationInFrames={fr(x.cut) - fr(at("играет") - 0.25)} layout="none"><Audio src={staticFile("timur/golosa/ring_muffled.wav")} volume={0.32} /></Sequence>}
      {/* уведомление от «мамы» — один раз */}
      {s(sfx("ding1.ogg"), x.msg + 0.05, 0.22, "ding")}
    </>
  );
};
