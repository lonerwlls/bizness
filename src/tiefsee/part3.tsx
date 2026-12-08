// «Wie lange überlebst du im Marianengraben?» — ЧАСТЬ 3: липарис на 8000 м, телефон 19 %, посадка на дно, давление, рачки, пакет. Рендер: --gl=swangle
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import { Cam, Ready, V, cl, ip, scr, Phone3D } from "../venus10/kit3d";
import { HudTimer } from "../eiszeit/parts";
import { BatteryHud } from "../eiszeit/kit";
import { Hand } from "../ameise/world";
import { VOICE } from "./voice3";
import { P1_FRAMES } from "./part1";
import { P2_FRAMES } from "./part2";
import { Capsule } from "./capsule3d";
import { Depth, Flashes, Label, Snow, TrenchCut } from "./probe";
import { Interior, RI, SnowOut } from "./sea";
import { Deep, InnerSeam, MarineSnow, TrenchWalls, capBeam, sm } from "./deep";
import { SiltFloor, AmphiSwarm, AmphiWindow, Bag, Car, Cup, SiltCloud, Snailfish, Thumb } from "./bottom";
import { glowTex } from "./tex";

const AUDIO_ONLY = !!(getInputProps() as { audioOnly?: boolean }).audioOnly;
const LEAD = 6;
export const P3_FRAMES = Math.round((VOICE.dur + 1.8) * 30) + LEAD;
const at = (w: string, n = 1) => {
  let k = 0;
  for (const x of VOICE.words) if (x.w.replace(/[^\wäöüÄÖÜß-]/g, "") === w && ++k === n) return Math.round(x.t * 30) + LEAD;
  throw new Error("word " + w + " " + n);
};
const lin = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);
const s2f = (s: number) => Math.round(s * 30) + LEAD;
const key = (K: [number, number][], f: number) => lin(f, K.map((k) => s2f(k[0])), K.map((k) => k[1]));
const DK: [number, number][] = [[0, 8000], [14.8, 9500], [21.1, 10850], [23.0, 10935]];
const TK: [number, number][] = [[0, 8100], [21.1, 10800], [23.0, 10900], [60, 11400]];
const BK: [number, number][] = [[0, 49], [14.8, 19], [60, 16]];
const hz = RI * Math.cos(0.2);
const warm = new THREE.Color("#ffe2b0");
const FLOOR = -10937;

const PhoneHand: React.FC<{ f: number; lift: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; near?: number }> = ({ f, lift, draw, near = 0 }) => {
  const { camera } = useThree();
  const p = camera.localToWorld(V(0.12 - near * 0.1, -1.4 + lift * 0.9 + near * 0.15 + Math.sin(f / 18) * 0.01, -1.0 + near * 0.25));
  const q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, -0.15, -0.06)));
  return (
    <group position={p} quaternion={q}>
      <Hand side={-1} grip={0.75} f={f} />
      <group position={[-0.03, 0.26, 0.07]} rotation={[-0.1, 0.1, 0.06]} scale={0.6}><Phone3D draw={draw} f={f} /></group>
    </group>
  );
};
const clock = (sec: number) => { const m = Math.floor(6 * 60 + 42 + sec / 60); return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const phone19 = (f: number, t0: number, sec: number, pct: number) => (ctx: CanvasRenderingContext2D, W: number) => {
  scr.text(ctx, "Kein Netz", 26, 46, 22, "#fff", 700, "left");
  scr.text(ctx, `${Math.round(pct)} %`, W - 26, 46, 22, "#ff5a4a", 800, "right");
  scr.text(ctx, clock(sec), W / 2, 230, 110, "#fff", 800);
  scr.text(ctx, "Wetter: – – °", W / 2, 285, 26, "#dfe8ff", 600);
  scr.notif(ctx, W, 330, "Akku schwach", `Noch ${Math.round(pct)} %`, ip(f, [t0, t0 + 10], [0, 1]), "!");
  scr.notif(ctx, W, 460, "Wetter", "Standort nicht verfügbar", ip(f, [t0 + 80, t0 + 90], [0, 1]), "?");
};

export const Part3: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const T = {
    draussen: at("Draußen") - 3, ein1: at("Ein") - 3, fische: at("Fische") - 3, noch: at("Noch") - 3, handy: at("Handy") - 3, drei: at("Drei") - 3, ein2: at("Ein", 2) - 3, ruck: at("Ruck"),
    schlamm: at("Schlamm") - 3, zehn: at("Zehntausendneunhundertfünfunddreißig") - 3, der: at("Der") - 3, auf: at("Auf") - 3, als: at("Als") - 3, deine: at("Deine") - 3, hier: at("Hier") - 3,
    dann: at("Dann") - 3, sie: at("Sie") - 3, und: at("Und") - 3, sie2: at("Sie", 2) - 3, plastik: at("Plastiktüte"),
  };
  const N = P3_FRAMES;
  const d = key(DK, f), sec = key(TK, f), pct = key(BK, f);
  const bar = Math.round((d / 10935) * 1086);
  // на 8000 м: мир стоит, капсула медленно идёт вниз между стен
  const S8 = V(0, -8000 - f / 30 * 1.2, 0);
  // посадка: центр капсулы над дном
  const land = T.ruck;
  const CY = FLOOR + 1.28;
  const C = V(0, CY + Math.max(0, (land - f) / 30) * 1.1, 0);
  let scene: React.ReactNode = null;
  let hud: "none" | "depth" | "press" | "cmp" = "none";
  let shake = 0, dream = 0;
  const outside = (cam: THREE.Vector3, far = 22, cold = 0) => (<><Deep far={far} cold={cold} /><directionalLight position={[-3, 5, -4]} intensity={0.9} color="#6f9fb8" /><directionalLight position={[4, 1, 3]} intensity={0.15} color="#9fb8c8" />
    <pointLight position={cam.clone().add(V(0.3, 0.6, 0))} intensity={5} distance={14} decay={1.4} color="#e8eef0" /><Snow cam={cam} n={500} size={0.04} color="#3c474c" /><Flashes cam={cam} f={f} n={8} R={14} /></>);
  const inside = (extra: React.ReactNode) => (<>
    <color attach="background" args={["#020507"]} />
    <Interior light={new THREE.Color("#1a2a33")} li={0.05} depthV={Math.min(1, d / 11000)} o2V={lin(f, [0, N], [0.77, 0.72])} lamp={1} />
    <InnerSeam />
    <hemisphereLight args={["#3a4650", "#000000", 0.28]} />
    <SnowOut c={V(0, 0, 0)} f={f} minR={RI + 0.6} n={700} size={0.07} drift={-0.01} color={"#" + new THREE.Color("#0b1013").lerp(warm, 0.9).getHexString()} />
    <sprite position={[0, -0.6, hz + 3]} scale={6}><spriteMaterial map={glowTex()} color="#ffd9a0" transparent opacity={0.22} depthWrite={false} fog={false} /></sprite>
    {extra}
  </>);
  const walls8 = <><directionalLight position={[0.6, 4, 1.2]} intensity={0.8} color="#7fa8bf" /><TrenchWalls top={-7700} H={500} gap={5.5} /></>;
  const floor = <><SiltFloor y={FLOOR} /></>;

  if (f < T.draussen) {
    // «Achttausend Meter» — капсула между стен, ниже и ниже
    hud = "depth";
    const u = lin(f, [0, T.draussen], [0, 1]);
    const cam = S8.clone().add(V(-2.5 + u, 2.2 - u, 6.5));
    scene = (<>{outside(cam, 45, 0.15)}{walls8}<Capsule pos={S8} rotY={0.3} lamp={1} beam={1} />
      <MarineSnow c={S8.clone().add(V(0, -1, 4))} f={f} n={700} B={9} size={0.06} beam={capBeam(S8, 0.3)} />
      <Cam pos={cam} look={S8.clone().add(V(0.5, -0.5, 1))} fov={50} /></>);
  } else if (f < T.ein1) {
    // «…etwas wie ein Stück Gelee mit Augen» — липарис вплывает в луч
    hud = "depth";
    const u = lin(f, [T.draussen, T.ein1], [0, 1]);
    const F = S8.clone().add(V(2.4 - u * 2.2, -1.5, 3.6));
    const cam = F.clone().add(V(-0.2 - u * 0.2, 0.12, -0.75));
    scene = (<>{outside(cam, 30, 0.1)}{walls8}<Capsule pos={S8} rotY={0} lamp={1} beam={0.6} />
      <Snailfish pos={F} yaw={Math.PI} f={f} s={0.3} />
      <pointLight position={F.clone().add(V(-0.3, 0.6, -0.6))} intensity={2.5} distance={3} color="#fff0e0" />
      <MarineSnow c={F} f={f} n={300} B={4} size={0.02} beam={capBeam(S8, 0)} />
      <Cam pos={cam} look={F.clone().add(V(-0.05, 0, 0))} fov={42} /></>);
  } else if (f < T.fische) {
    // «Ein Scheibenbauch» — снизу: присоска на брюхе
    hud = "depth";
    const u = lin(f, [T.ein1, T.fische], [0, 1]);
    const F = S8.clone().add(V(0.2 - u * 0.25, -1.5 + u * 0.05, 3.6));
    const cam = F.clone().add(V(0.15 - u * 0.1, -0.32, -0.38 + u * 0.1));
    scene = (<>{outside(cam, 30, 0.1)}{walls8}<Capsule pos={S8} rotY={0} lamp={1} beam={0.6} />
      <Snailfish pos={F} yaw={Math.PI} pitch={0.08} f={f} s={0.3} />
      <pointLight position={F.clone().add(V(0.2, -0.5, -0.5))} intensity={2} distance={2.5} color="#fff0e0" />
      <Cam pos={cam} look={F.clone().add(V(-0.05, -0.02, 0))} fov={40} /></>);
  } else if (f < T.noch) {
    // «Fische wie ihn hat man tiefer gefilmt als alle anderen» — несколько липарисов у капсулы
    hud = "depth";
    const u = lin(f, [T.fische, T.noch], [0, 1]);
    const a = 0.9 - u * 0.7;
    const cam = S8.clone().add(V(Math.sin(a) * 3.2, -0.6, Math.cos(a) * 3.2));
    const fish = [[-0.1, -1.3, 2.4, Math.PI + 0.2, 0.3], [1.4, -1.8, 3.4, Math.PI - 0.3, 0.26], [-1.2, -1.0, 3.0, -0.2, 0.22]].map(([x, y, z, yaw, s], i) => (
      <Snailfish key={i} pos={S8.clone().add(V(x + Math.cos(yaw) * u * 0.6, y, z - Math.sin(yaw) * u * 0.6))} yaw={yaw} f={f + i * 20} s={s} />));
    scene = (<>{outside(cam, 30, 0.12)}{walls8}<Capsule pos={S8} rotY={0} lamp={1} beam={0.8} />
      {fish}
      <pointLight position={S8.clone().add(V(0.5, 0, 3))} intensity={6} distance={6} color="#fff0e0" />
      <MarineSnow c={S8.clone().add(V(0, -1, 3))} f={f} n={500} B={7} size={0.04} beam={capBeam(S8, 0)} />
      <Cam pos={cam} look={S8.clone().add(V(0, -0.6, 1.8))} fov={48} /></>);
  } else if (f < T.handy) {
    // «Noch etwas tiefer hat man nie einen Fisch gefunden» — рыба уходит вверх из луча, капсула — вниз, в пустоту
    hud = "depth";
    const k = f - T.noch;
    const F = S8.clone().add(V(0.6, -1.2 + k * 0.03, 2.6 - k * 0.005));
    const cam = S8.clone().add(V(1.6, -3.2, 3.2));
    scene = (<>{outside(cam, 30, 0.08)}{walls8}<Capsule pos={S8} rotY={0.2} rotX={0.3} lamp={1} beam={1} />
      <Snailfish pos={F} yaw={Math.PI * 0.7} pitch={0.9} f={f} s={0.3} />
      <pointLight position={S8.clone().add(V(0.6, 0.2, 2))} intensity={3} distance={6} color="#fff0e0" />
      <Cam pos={cam} look={S8.clone().add(V(0.3, 0.6, 1.0))} fov={55} /></>);
  } else if (f < T.drei) {
    // «Handy: Akku neunzehn Prozent. Wetter … nicht verfügbar»
    // телефон подносится к глазам, потом рука опускается и взгляд уходит к окну
    const near = sm(T.handy + 8, T.handy + 70, f);
    const lower = sm(T.drei - 45, T.drei - 4, f);
    const lookY = lin(f, [T.handy, T.handy + 20], [0, -0.7]) * (1 - lower) + lower * 0.1;
    scene = inside(<>
      <Cam pos={V(0.1 + Math.sin(t * 0.6) * 0.05 - lower * 0.08, 0.2, -0.6 + near * 0.08)} look={V(0.3 - lower * 0.3 + Math.sin(t * 0.4) * 0.08, lookY, RI)} fov={56 - lower * 6} />
      <pointLight position={[0.4, -0.2, 0.2]} intensity={1.6} distance={3} color="#cfe0ff" />
      <PhoneHand f={f} lift={ip(f, [T.handy - 4, T.handy + 10], [0, 1]) * (1 - lower)} near={near * (1 - lower)} draw={phone19(f, T.handy + 6, sec, pct)} />
    </>);
  } else if (f < T.ein2) {
    // «Drei Stunden» — в луче появляется дно
    hud = "depth";
    const u = lin(f, [T.drei, T.ein2], [0, 1]);
    const cam = V(3.5 - u, FLOOR + 0.6, 5.5 - u);
    scene = (<>{outside(cam, 28, 0.15)}{floor}<Capsule pos={C} rotY={0.4} lamp={1} beam={1} />
      <MarineSnow c={V(0, FLOOR + 3, 2)} f={f} n={500} B={9} size={0.05} beam={capBeam(C, 0.4)} />
      <Cam pos={cam} look={C.clone().add(V(0, -0.4, 0))} fov={50} /></>);
  } else if (f < T.schlamm) {
    // «Ein Ruck. Die Kugel setzt auf» — полозья касаются ила
    hud = "depth";
    const u = lin(f, [T.ein2, T.schlamm], [0, 1]);
    const bounce = f >= land ? Math.sin((f - land) * 0.5) * 0.04 * Math.exp(-(f - land) / 10) : 0;
    const cam = V(2.6 - u * 0.4, FLOOR + 0.35, 3.4);
    scene = (<>{outside(cam, 28, 0.15)}{floor}<Capsule pos={C.clone().add(V(0, bounce, 0))} rotY={0.4} rotX={f >= land ? bounce * 0.4 : 0} lamp={1} beam={1} />
      <SiltCloud c={V(0, FLOOR, 0)} f={f} t0={land} />
      <Cam pos={cam} look={C.clone().add(V(-0.3, -0.7, 0))} fov={48} /></>);
    if (f >= land && f < land + 14) shake = 6 * (1 - (f - land) / 14);
  } else if (f < T.zehn) {
    // «Schlamm wirbelt hoch» — облако ила в свете
    hud = "depth";
    const u = lin(f, [T.schlamm, T.zehn], [0, 1]);
    const a = 0.6 + u * 0.5;
    const cam = V(Math.sin(a) * 4.2, FLOOR + 1.0 + u * 0.4, Math.cos(a) * 4.2);
    scene = (<>{outside(cam, 28, 0.15)}{floor}<Capsule pos={C} rotY={0.4} lamp={1} beam={1} />
      <SiltCloud c={V(0, FLOOR, 0)} f={f} t0={land} />
      <pointLight position={V(0.5, FLOOR + 1.6, 2)} intensity={6} distance={8} color="#ffe6c0" />
      <Cam pos={cam} look={C.clone().add(V(0, -0.5, 0))} fov={50} /></>);
  } else if (f < T.der) {
    // «Zehntausendneunhundertfünfunddreißig Meter» — кран вверх: крошечная капсула в пятне света
    hud = "depth";
    const u = sm(T.zehn, T.der, f);
    const cam = V(2 + u * 3, FLOOR + 2 + u * 14, 4 + u * 6);
    scene = (<>{outside(cam, 40, 0.12)}{floor}<Capsule pos={C} rotY={0.4} lamp={1} beam={1} />
      <SiltCloud c={V(0, FLOOR, 0)} f={f} t0={land} />
      <pointLight position={V(0.8, FLOOR + 1.5, 3)} intensity={10} distance={14} color="#ffe6c0" />
      <Cam pos={cam} look={C.clone().add(V(0, -1, 1))} fov={52} /></>);
  } else if (f < T.auf) {
    // «Der tiefste Punkt der Erde» — разрез впадины, жёлтая точка уходит на самое дно
    const u = (f - T.der) / (T.auf - T.der);
    scene = (<><TrenchCut f={f} t0={T.der - 10} /><Cam pos={V(-26 + u * 12, -78, 150 - u * 18)} look={V(0, -82, 0)} fov={52} /></>);
  } else if (f < T.als) {
    // «Auf jeden Quadratzentimeter … über tausend Kilo» — стаканчик из пенопласта сжимается
    hud = "press";
    const u = lin(f, [T.auf, T.als], [0, 1]);
    const k = sm(T.auf + 10, T.als - 10, f);
    const P = C.clone().add(V(0.15, -1.16, 0.78));
    const cam = P.clone().add(V(0.3 - u * 0.12, 0.13, 0.38 - u * 0.1));
    scene = (<>{outside(cam, 22, 0.1)}{floor}<Capsule pos={C} rotY={0} lamp={1} beam={0.4} />
      <Cup pos={P} k={k} s={1.4} />
      <pointLight position={P.clone().add(V(0.3, 0.4, 0.4))} intensity={2} distance={2} color="#fff4e4" />
      <Cam pos={cam} look={P.clone().add(V(0, 0.06 * (1 - k * 0.55), 0))} fov={40} /></>);
  } else if (f < T.deine) {
    // «Als stünde ein Auto auf deinem Daumennagel» — воображение
    dream = 1;
    const u = lin(f, [T.als, T.deine], [0, 1]);
    const drop = sm(T.als, T.als + 20, f);
    const carY = -0.2 + (1 - drop) * 3;
    const sq = sm(T.als + 18, T.als + 30, f);
    const a = -0.6 + u * 0.9;
    const cam = V(Math.sin(a) * 6.5, -0.9 + u * 0.3, Math.cos(a) * 6.5);
    scene = (<>
      <color attach="background" args={["#3c4248"]} />
      <hemisphereLight args={["#dfe6ea", "#8a8a8a", 1.1]} /><directionalLight position={[2, 4, 3]} intensity={1.6} color="#ffffff" /><pointLight position={[0.3, -0.25, 0.5]} intensity={3} distance={3} color="#ffffff" />
      <group scale={6}><Thumb squash={sq} /></group>
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.14, 0.012, 8, 40]} /><meshBasicMaterial color="#FFD60A" toneMapped={false} /></mesh>
      <Car pos={V(0.1, carY - sq * 0.15, 0)} rot={[0, 0.35, 0]} />
      <Cam pos={cam} look={V(0, 0.35, 0)} fov={45} /></>);
    if (f >= T.als + 18 && f < T.als + 28) shake = 4;
  } else if (f < T.hier) {
    // «Deine Kugel hält elfhundert Bar aus» — надпись на корпусе
    hud = "none";
    const dir = V(0.82, -0.37, -0.45).normalize();
    const u = lin(f, [T.deine, T.hier], [0, 1]);
    const cam = C.clone().add(dir.clone().multiplyScalar(2.3 - u * 0.4)).add(V(0, 0.25, 0.6 - u * 0.7));
    scene = (<>{outside(cam, 22, 0.1)}{floor}<Capsule pos={C} rotY={0} lamp={1} beam={0.6} />
      <pointLight position={C.clone().add(dir.clone().multiplyScalar(2)).add(V(0, 0.8, 0))} intensity={5} distance={4} color="#f0f4f6" />
      <Cam pos={cam} look={C.clone().add(dir.clone().multiplyScalar(0.95))} fov={42} /></>);
  } else if (f < T.dann) {
    // «Hier unten sind es tausendsechsundachtzig» — стрелка глубиномера у красной черты
    hud = "cmp";
    const T0 = V(-0.996, -0.73, 1.666);
    const nrm = V(0.63, 0, -0.78);
    const u = lin(f, [T.hier, T.dann], [0, 1]);
    scene = inside(<>
      <Cam pos={T0.clone().add(nrm.clone().multiplyScalar(0.9 - u * 0.3)).add(V(-0.05, 0.2, 0))} look={T0} fov={46} />
      <pointLight position={T0.clone().add(V(0.6, 0.4, -0.6))} intensity={1.2} distance={2} color="#ffe2b0" />
    </>);
    if (f >= T.hier + 20 && f < T.hier + 30) shake = 2;
  } else if (f < T.sie) {
    // «Dann krabbeln hunderte kleine weiße Flohkrebse über das Fenster»
    const u = lin(f, [T.dann, T.sie], [0, 1]);
    scene = inside(<>
      <Cam pos={V(0.02, 0.0, 1.0 + u * 0.5)} look={V(0, 0, RI)} fov={52} />
      <AmphiWindow f={f} t0={T.dann - 40} n={90} />
      <pointLight position={[0, 0.3, hz + 1.2]} intensity={3} distance={2} color="#fff0d8" />
    </>);
  } else if (f < T.und) {
    // «Sie haben dich gerochen» — рой сходится к капсуле
    hud = "depth";
    const u = lin(f, [T.sie, T.und], [0, 1]);
    const cam = V(3.2 - u * 0.6, FLOOR + 1.6 - u * 0.5, 4.2 - u * 0.4);
    scene = (<>{outside(cam, 24, 0.12)}{floor}<Capsule pos={C} rotY={0.3} lamp={1} beam={1} />
      <AmphiSwarm c={V(0, 0, 0)} y={FLOOR} f={f} t0={T.dann} n={500} />
      <pointLight position={V(1.5, FLOOR + 1.2, 2.5)} intensity={8} distance={9} color="#ffe6c0" />
      <Cam pos={cam} look={V(0, FLOOR + 0.6, 0.5)} fov={50} /></>);
  } else if (f < T.sie2) {
    // «im Lampenlicht liegt etwas am Boden: eine Plastiktüte» — камера скользит по дну к пакету
    hud = "depth";
    const u = sm(T.und, T.sie2, f);
    const B = V(0.9, FLOOR + 0.02, 6.2);
    const cam = V(0.2 + u * 0.4, FLOOR + 0.9 - u * 0.35, 1.8 + u * 3.3);
    scene = (<>{outside(cam, 24, 0.12)}{floor}<Capsule pos={C} rotY={0.1} lamp={1} beam={1} />
      <Bag pos={B} rotY={0.6} f={f} />
      <AmphiSwarm c={V(0, 0, 0)} y={FLOOR} f={f} t0={T.dann} n={300} />
      <Cam pos={cam} look={B.clone().add(V(0, 0.05, 0))} fov={lin(f, [T.und, T.sie2], [52, 40])} /></>);
  } else {
    // «Sie war vor dir hier.» — крупно пакет, медленный наезд, затемнение
    hud = "depth";
    const u = lin(f, [T.sie2, N], [0, 1]);
    const B = V(0.9, FLOOR + 0.02, 6.2);
    // медленный облёт пакета: угол меняется на ~50°
    const ang = -0.9 + u * 0.9;
    const R = 0.78 - u * 0.2;
    const cam = B.clone().add(V(Math.sin(ang) * R, 0.5 - u * 0.18, -Math.cos(ang) * R));
    scene = (<>{outside(cam, 24, 0.12)}{floor}<Capsule pos={C} rotY={0.1} lamp={1} beam={1} />
      <Bag pos={B} rotY={0.6} f={f} />
      <pointLight position={B.clone().add(V(-0.5, 1.2, -1))} intensity={4} distance={4} color="#ffe6c0" />
      <Cam pos={cam} look={B} fov={42} /></>);
  }

  const cuts = [T.draussen, T.ein1, T.fische, T.noch, T.handy, T.drei, T.ein2, T.schlamm, T.zehn, T.der, T.auf, T.als, T.deine, T.hier, T.dann, T.sie, T.und, T.sie2];
  const flash = Math.max(...cuts.map((c) => lin(f, [c - 4, c, c + 5], [0, 0.35, 0])));
  const tx = shake ? (Math.sin(f * 0.9) + Math.sin(f * 0.37) * 0.5) * shake * 0.7 : 0, ty = shake ? (Math.cos(f * 0.7) + Math.sin(f * 0.29) * 0.5) * shake * 0.7 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${shake ? 1.03 : 1})`, filter: dream ? "saturate(0.15) contrast(1.15) brightness(0.95)" : undefined }}>
        {scene && !AUDIO_ONLY && <ThreeCanvas shadows width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 45, near: 0.005, far: 3000 }}>
          <Ready f={f}>{scene}</Ready>
        </ThreeCanvas>}
      </AbsoluteFill>
      {dream > 0 && <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 100%)" }} />}
      {(hud === "depth" || hud === "press") && <Depth m={d} o={1} />}
      {hud === "press" && (
        <div style={{ position: "absolute", right: 80, top: 560, textAlign: "right", fontFamily: "IceMont", color: "white", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#7fe3ff" }}>DRUCK</div>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1 }}>{bar.toLocaleString("de-DE")} bar</div>
        </div>
      )}
      {hud === "cmp" && (() => {
        const o = lin(f, [T.hier, T.hier + 8], [0, 1]);
        const W = 760, fill = lin(f, [T.hier, T.hier + 30], [0, 1086 / 1100]);
        return (
          <div style={{ position: "absolute", left: 580, top: 860, opacity: o, fontFamily: "IceMont", color: "white", textShadow: "0 3px 14px rgba(0,0,0,0.75)" }}>
            <div style={{ position: "relative", width: W, height: 46, borderRadius: 23, border: "4px solid rgba(255,255,255,0.9)", background: "rgba(0,0,0,0.45)", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: W * fill, background: "#FFD60A" }} />
            </div>
            <div style={{ position: "absolute", left: W - 6, top: -20, width: 8, height: 86, background: "#ff3b30" }} />
            <div style={{ position: "absolute", left: 0, top: 60, fontSize: 40, fontWeight: 900, color: "#FFD60A" }}>{Math.round(fill * 1100).toLocaleString("de-DE")} bar</div>
            <div style={{ position: "absolute", right: -40, top: 60, fontSize: 40, fontWeight: 900, color: "#ff6a5a", whiteSpace: "nowrap" }}>MAX 1.100</div>
          </div>
        );
      })()}
      {f >= T.der && f < T.auf && <Label x={560} y={930} o={lin(f, [T.der + 4, T.der + 12], [0, 1])} color="#FFD60A" size={52}>Challengertief · 10.935 m</Label>}
      {f >= T.als + 24 && f < T.deine && <Label x={1240} y={820} o={lin(f, [T.als + 24, T.als + 32], [0, 1])} color="white" size={60}>≈ 1.000 kg / cm²</Label>}
      <HudTimer sec={sec} />
      <BatteryHud appear={-30} pct={pct} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.35, pointerEvents: "none" }} />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "black", opacity: lin(f, [0, 8, N - 24, N - 4], [1, 0, 0, 1]) }} />
      <Sequence from={LEAD}><Audio src={staticFile("tiefsee/p3/voice.mp3")} /></Sequence>
      <Audio src={staticFile("ameise/music/Lightless_Dawn.mp3")} startFrom={P1_FRAMES + P2_FRAMES} volume={(x) => 0.2 * lin(x, [0, 15, N - 30, N], [0, 1, 1, 0])} />
      <Audio src={staticFile("tiefsee/sfx/uw_loop.mp3")} loop volume={(x) => 0.11 * lin(x, [0, 20, N - 20, N], [0, 1, 1, 0])} />
      <Sequence from={T.handy - 2} durationInFrames={30}><Audio src={staticFile("ameise/sfx/vibrate.mp3")} volume={0.4} /></Sequence>
      <Sequence from={T.handy + 6} durationInFrames={30}><Audio src={staticFile("ameise/sfx/notif.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.handy + 86} durationInFrames={30}><Audio src={staticFile("ameise/sfx/notif.mp3")} volume={0.3} /></Sequence>
      <Sequence from={land - 1} durationInFrames={60}><Audio src={staticFile("tiefsee/sfx/metal_smash.mp3")} volume={0.35} /></Sequence>
      <Sequence from={land} durationInFrames={70}><Audio src={staticFile("ameise/sfx/rumble.mp3")} volume={0.5} /></Sequence>
      <Sequence from={T.schlamm} durationInFrames={60}><Audio src={staticFile("tiefsee/sfx/uw_move.mp3")} volume={0.2} /></Sequence>
      <Sequence from={T.zehn} durationInFrames={90}><Audio src={staticFile("tiefsee/sfx/sonar.mp3")} volume={0.25} /></Sequence>
      <Sequence from={T.auf + 10} durationInFrames={T.als - T.auf}><Audio src={staticFile("tiefsee/sfx/creak.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.als + 18} durationInFrames={40}><Audio src={staticFile("tiefsee/sfx/metal_smash.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.hier + 18} durationInFrames={90}><Audio src={staticFile("tiefsee/sfx/creak.mp3")} startFrom={60} volume={0.35} /></Sequence>
      <Sequence from={T.dann} durationInFrames={T.und - T.dann}><Audio src={staticFile("ameise/sfx/ants.mp3")} volume={0.25} /></Sequence>
      <Sequence from={T.plastik - 4} durationInFrames={90}><Audio src={staticFile("tiefsee/sfx/whale_low.mp3")} volume={0.2} /></Sequence>
    </AbsoluteFill>
  );
};
