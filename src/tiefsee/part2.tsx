// «Wie lange überlebst du im Marianengraben?» — ЧАСТЬ 2: лампа, удильщик, холод, «Титаник», треск, морской снег, впадина, камнепад, капля. Рендер: --gl=swangle
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import { Cam, Ready, V, cl, ip, scr, Phone3D } from "../venus10/kit3d";
import { HudTimer } from "../eiszeit/parts";
import { BatteryHud } from "../eiszeit/kit";
import { Hand } from "../ameise/world";
import { VOICE } from "./voice2";
import { P1_FRAMES } from "./part1";
import { Capsule } from "./capsule3d";
import { Depth, Flashes, Label, Snow } from "./probe";
import { glowTex } from "./tex";
import { Interior, LanternFish, RI, SnowOut } from "./sea";
import { Angler, BOLT, capBeam, BubbleBurst, Condensation, Deep, Drop, Implode, InnerSeam, Jet, Liner, MarineSnow, Plates, Prey, Rockfall, SWITCH, Seabed, Thermo, Thermos, TrenchWalls, WallSwitch, WindowFog, sm } from "./deep";

const AUDIO_ONLY = !!(getInputProps() as { audioOnly?: boolean }).audioOnly;
const LEAD = 6;
export const P2_FRAMES = Math.round((VOICE.dur + 1.8) * 30) + LEAD;
const at = (w: string, n = 1) => {
  let k = 0;
  for (const x of VOICE.words) if (x.w.replace(/[^\wäöüÄÖÜß-]/g, "") === w && ++k === n) return Math.round(x.t * 30) + LEAD;
  throw new Error("word " + w + " " + n);
};
const lin = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);
const s2f = (s: number) => Math.round(s * 30) + LEAD;
const key = (K: [number, number][], f: number) => lin(f, K.map((k) => s2f(k[0])), K.map((k) => k[1]));
// глубина, «время истории» (с) и заряд телефона по ходу озвучки
const DK: [number, number][] = [[0, 1000], [12, 1500], [17.3, 2000], [23.4, 2400], [27.5, 3800], [33.8, 4000], [46.6, 5300], [59, 6000], [98.5, 6600]];
const TK: [number, number][] = [[0, 1000], [12, 1500], [17.3, 2000], [23.4, 2400], [27.5, 3600], [33.8, 3800], [46.6, 5100], [59, 5800], [98.5, 6500]];
const BK: [number, number][] = [[0, 92], [23.4, 80], [27.5, 72], [46.6, 54], [98.5, 50]];
const hz = RI * Math.cos(0.2);
const warm = new THREE.Color("#ffe2b0");

// рука, привязанная к камере: local — точка в координатах камеры, rot — поворот кисти
const HandCam: React.FC<{ side: 1 | -1; local: THREE.Vector3; rot: [number, number, number]; grip?: number; f: number; shiver?: number }> = ({ side, local, rot, grip = 0.2, f, shiver = 0 }) => {
  const { camera } = useThree();
  const p = camera.localToWorld(local.clone());
  const q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  return <group position={p} quaternion={q}><Hand side={side} grip={grip} f={f} shiver={shiver} /></group>;
};
// рука в мире (для касаний окна/стены): pos — запястье
const HandW: React.FC<{ side: 1 | -1; pos: THREE.Vector3; rot: [number, number, number]; grip?: number; f: number }> = ({ side, pos, rot, grip = 0.1, f }) => (
  <group position={pos} rotation={rot}><Hand side={side} grip={grip} f={f} /></group>
);
const PhoneHand: React.FC<{ f: number; lift: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void }> = ({ f, lift, draw }) => {
  const { camera } = useThree();
  const p = camera.localToWorld(V(0.12, -1.4 + lift * 0.9 + Math.sin(f / 18) * 0.01, -1.0));
  const q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, -0.15, -0.06)));
  return (
    <group position={p} quaternion={q}>
      <Hand side={-1} grip={0.75} f={f} />
      <group position={[-0.03, 0.26, 0.07]} rotation={[-0.1, 0.1, 0.06]} scale={0.6}><Phone3D draw={draw} f={f} /></group>
    </group>
  );
};
const clock = (sec: number) => { const m = Math.floor(6 * 60 + 42 + sec / 60); return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const phone54 = (f: number, t0: number, sec: number, pct: number) => (ctx: CanvasRenderingContext2D, W: number) => {
  scr.text(ctx, "Kein Netz", 26, 46, 22, "#fff", 700, "left");
  scr.text(ctx, `${Math.round(pct)} %`, W - 26, 46, 22, "#fff", 800, "right");
  scr.text(ctx, clock(sec), W / 2, 230, 110, "#fff", 800);
  scr.text(ctx, "Pazifischer Ozean", W / 2, 285, 26, "#dfe8ff", 600);
  scr.notif(ctx, W, 330, "Akku", `Noch ${Math.round(pct)} %`, ip(f, [t0, t0 + 10], [0, 1]), "%");
  scr.notif(ctx, W, 460, "Fitness", "Heute: 0 Schritte. Beweg dich!", ip(f, [t0 + 30, t0 + 40], [0, 1]), "!");
};

export const Part2: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const T = {
    ein: at("ein"), licht: at("Licht") - 3, etwas: at("Etwas") - 3, ein1: at("Ein") - 3, angel: at("leuchtende"), ein2: at("Ein", 2) - 3, hier: at("Hier") - 3, frisst: at("frisst"),
    es: at("Es") - 3, draussen: at("Draußen") - 3, das: at("Das") - 3, eine: at("Eine") - 3, so: at("So") - 3, und1: at("Und") - 3, dann: at("Dann") - 3, knack: at("Knacken"),
    stahl: at("Stahl") - 3, das2: at("Das", 2) - 3, wuerde: at("Würde") - 3, schnell: at("schneller"), wimper: at("Wimpernschlag"), handy: at("Handy") - 3, luft: at("Luft") - 3,
    im: at("Im") - 3, langsam: at("langsam") - 3, sechs: at("Sechstausend") - 3, jetzt: at("Jetzt") - 3, die: at("Die") - 3, links: at("Links") - 3, hier2: at("Hier", 2) - 3,
    bebt: at("bebt"), ein3: at("Ein", 3) - 3, steine: at("Steine") - 3, und2: at("Und", 2) - 3, ein4: at("Ein", 4) - 3, strahl: at("Strahl"), schneidet: at("schneidet"),
    du2: at("Du", 2) - 3, nicht: at("nicht", 2), kond: at("Kondenswasser") - 3,
  };
  const N = P2_FRAMES;
  const d = key(DK, f), sec = key(TK, f), pct = key(BK, f);
  const S = V(0, -d - 1.5, 0);
  // во впадине мир «стоит», капсула идёт вниз ~1,5 м/с (часы истории при этом ускорены)
  const TOP = -5995;
  const yW = TOP - 6 - Math.max(0, f - T.sechs) / 30 * 1.5;
  const SW = V(0, yW, 0);
  let scene: React.ReactNode = null;
  let hud: "none" | "depth" | "press" | "temp" | "air" | "bar" = "none";
  let shake = 0, dream = 0;
  const lampHaze = (o: number) => <sprite position={[0, -0.6, hz + 3]} scale={6}><spriteMaterial map={glowTex()} color="#ffd9a0" transparent opacity={o} depthWrite={false} fog={false} /></sprite>;
  // интерьер: тёплая лампа внутри, снаружи — подсвеченный снег
  const inside = (extra: React.ReactNode, o: { lamp?: number; thermos?: boolean; o2?: number; snow?: number } = {}) => {
    const lamp = o.lamp ?? 1;
    return (<>
      <color attach="background" args={["#020507"]} />
      <Interior light={new THREE.Color("#1a2a33")} li={0.05} depthV={Math.min(1, d / 11000)} o2V={o.o2 ?? 0.86} lamp={lamp} thermos={o.thermos ?? true} />
      <InnerSeam />
      <hemisphereLight args={["#3a4650", "#000000", 0.25 * lamp + 0.03]} />
      <SnowOut c={V(0, 0, 0)} f={f} minR={RI + 0.6} n={700} size={0.07} drift={-0.01} color={"#" + new THREE.Color("#0b1013").lerp(warm, (o.snow ?? lamp) * 0.9).getHexString()} />
      {lampHaze(0.22 * lamp)}
      {extra}
    </>);
  };
  const outside = (cam: THREE.Vector3, far = 22, cold = 0, rov = 1) => (<><Deep far={far} cold={cold} /><directionalLight position={[-3, 5, -4]} intensity={0.9} color="#6f9fb8" /><directionalLight position={[4, 1, 3]} intensity={0.15} color="#9fb8c8" />
    {rov > 0 && <pointLight position={cam.clone().add(V(0.3, 0.6, 0))} intensity={5 * rov} distance={14} decay={1.4} color="#e8eef0" />}<Snow cam={cam} n={500} size={0.04} color="#3c474c" /><Flashes cam={cam} f={f} n={14} R={14} /></>);

  if (f < T.licht) {
    // «Du schaltest die Lampe ein» — темнота, рука к выключателю, щелчок
    const on = f >= T.ein - 2 ? 1 : 0;
    const lamp = ip(f, [T.ein - 2, T.ein + 4], [0, 1]);
    const u = lin(f, [0, T.licht], [0, 1]);
    const reach = lin(f, [0, T.ein - 4, T.ein + 4, T.licht], [0, 1, 1, 0.2]);
    const cam = V(0.25 + u * 0.05, 0.05, 0.55 + u * 0.3);
    const look = SWITCH.clone().add(V(-0.1, 0.25, 0)).lerp(V(0.1, 0, RI), sm(T.ein + 6, T.licht, f));
    const wrist = SWITCH.clone().add(V(-0.25, -0.6, -0.75)).lerp(SWITCH.clone().add(V(-0.03, -0.3, -0.22)), reach);
    scene = inside(<>
      <Cam pos={cam} look={look} fov={58} />
      <WallSwitch on={on} />
      <HandW side={-1} pos={wrist} rot={[-0.5, 0.3, 0.1]} grip={0.55} f={f} />
      <ambientLight intensity={0.05} color="#5a7a8a" />
    </>, { lamp, snow: lamp });
  } else if (f < T.etwas) {
    // «Licht ist hier unten das Auffälligste» — снаружи: лучи прожекторов режут черноту
    hud = "depth";
    const u = lin(f, [T.licht, T.etwas], [0, 1]);
    const a = 1.0 - u * 0.75;
    const cam = S.clone().add(V(Math.sin(a) * (8 - u), 1.6 - u * 0.6, Math.cos(a) * (8 - u)));
    scene = (<>{outside(cam)}<Capsule pos={S} rotY={0} lamp={1} beam={1} />
      <MarineSnow c={S.clone().add(V(0, -1, 4))} f={f} n={700} B={9} size={0.06} beam={capBeam(S, 0)} />
      <LanternFish center={S.clone().add(V(-6 + u * 3, -2, 9))} f={f} n={40} R={3} dir={-0.6} />
      <Cam pos={cam} look={S.clone().add(V(0, -0.6, 1.8))} fov={48} /></>);
  } else if (f < T.ein1) {
    // «Etwas kommt näher» — вдоль луча: из темноты приближается огонёк
    hud = "depth";
    const u = lin(f, [T.etwas, T.ein1], [0, 1]);
    const cam = S.clone().add(V(0.35, 1.0 + u * 0.1, -0.6 + u * 0.4));
    const A = S.clone().add(V(1.2 - u * 0.8, -3.2 + u * 1.0, 16 - u * 7));
    scene = (<>{outside(cam)}<Capsule pos={S} rotY={0} lamp={1} beam={1} />
      <Angler pos={A} yaw={Math.PI / 2 - 0.3} f={f} gape={0.08} s={0.5} glow={3.5} />
      <MarineSnow c={S.clone().add(V(0, -1, 5))} f={f} n={700} B={10} size={0.05} beam={capBeam(S, 0)} />
      <Cam pos={cam} look={S.clone().add(V(0.4, -2.2, 10))} fov={45} /></>);
  } else if (f < T.ein2) {
    // «Ein Maul voller Nadelzähne, darüber eine leuchtende Angel» — удильщик в луче
    hud = "depth";
    const A = S.clone().add(V(0.3, -1.8, 4.5));
    const u = lin(f, [T.ein1, T.ein2], [0, 1]);
    const a = -0.15 - u * 0.75;
    const cam = A.clone().add(V(Math.sin(a) * 1.35, 0.12 + u * 0.15, -Math.cos(a) * 1.35));
    const lure = A.clone().add(V(0, 0.31, -0.33));
    const look = A.clone().add(V(0, 0.02, -0.15)).lerp(lure, sm(T.angel - 6, T.angel + 14, f) * 0.8);
    scene = (<>{outside(cam)}<Capsule pos={S} rotY={0} lamp={1} beam={0.6} />
      <Angler pos={A.clone().add(V(0, Math.sin(f * 0.05) * 0.03, 0))} yaw={Math.PI / 2} f={f} gape={lin(f, [T.ein1, T.ein1 + 30, T.angel], [0.1, 0.5, 0.42])} s={0.5} />
      <pointLight position={A.clone().add(V(-0.8, 1.0, 1.2))} intensity={2} distance={4} color="#7fb6d0" />
      <MarineSnow c={A} f={f} n={300} B={5} size={0.03} />
      <Cam pos={cam} look={look} fov={42} /></>);
  } else if (f < T.hier) {
    // «Ein Anglerfisch» — бросок: рыбка подплывает к приманке и исчезает в пасти
    hud = "depth";
    const A0 = S.clone().add(V(0.3, -1.8, 4.5));
    const snap = T.ein2 + 24;
    const lunge = sm(snap - 2, snap + 3, f) * 0.18;
    const A = A0.clone().add(V(0, 0.02, -lunge));
    const gape = f < snap - 2 ? 0.2 : lin(f, [snap - 2, snap + 1, snap + 5, snap + 14], [0.2, 0.75, 0.75, 0.08]);
    const pu = lin(f, [T.ein2, snap - 2], [0, 1]);
    const prey = f < snap - 2 ? A0.clone().add(V(0.6 - pu * 0.55, 0.45 - pu * 0.12, -0.75 + pu * 0.3)) : A.clone().add(V(0, lin(f, [snap - 2, snap + 3], [0.33, 0.02]), lin(f, [snap - 2, snap + 3], [-0.45, -0.05])));
    const cam = A0.clone().add(V(-1.6 + pu * 0.2, 0.25, -0.2 + pu * 0.1));
    scene = (<>{outside(cam)}<Capsule pos={S} rotY={0} lamp={1} beam={0.6} />
      <Angler pos={A} yaw={Math.PI / 2} f={f} gape={gape} s={0.5} />
      {f < snap + 16 && <Prey pos={prey} f={f} yaw={Math.PI / 2 + 0.3} />}
      <pointLight position={A0.clone().add(V(-0.8, 1.0, 1.2))} intensity={2} distance={4} color="#7fb6d0" />
      <MarineSnow c={A0} f={f} n={300} B={5} size={0.03} />
      <Cam pos={cam} look={A0.clone().add(V(0, 0.1, -0.25))} fov={40} /></>);
    if (f >= snap && f < snap + 8) shake = 3;
  } else if (f < T.es) {
    // «Hier unten frisst man alles» — изнутри: удильщик тычется мордой в стекло
    const bump = Math.max(0, Math.sin(Math.max(0, f - T.frisst + 4) * 0.25)) * (f > T.frisst - 4 && f < T.frisst + 30 ? 1 : 0);
    const A = V(0.05, -0.12, hz + 0.95 - bump * 0.35 + Math.sin(f * 0.05) * 0.04);
    const jerk = sm(T.frisst, T.frisst + 6, f);
    const cam = V(0, 0.0, 1.25 - jerk * 0.6);
    scene = inside(<>
      <Cam pos={cam} look={V(0, -0.05, RI)} fov={52} roll={jerk * 0.04} />
      <Angler pos={A} yaw={Math.PI / 2} f={f} gape={0.3 + bump * 0.2} s={0.9} />
      <spotLight position={[0, 1.6, hz + 2.2]} target-position={[0, -0.2, hz + 0.9]} angle={0.7} penumbra={0.6} intensity={18} distance={6} color="#fff0d4" />
      <pointLight position={[0, 0.1, hz - 0.4]} intensity={0.6 + Math.sin(f * 0.4) * 0.2} distance={2.5} color="#7ff6ff" />
    </>);
    if (f >= T.frisst - 1 && f < T.frisst + 8) shake = 4;
  } else if (f < T.draussen) {
    // «Es wird kalt» — руки трясутся, их растирают
    const u = lin(f, [T.es, T.draussen], [0, 1]);
    const rub = Math.sin(f * 0.55) * 0.06;
    scene = inside(<>
      <Cam pos={V(0.02, 0.05 + Math.sin(f * 1.9) * 0.004, -0.5 + u * 0.15)} look={V(0, -0.35, RI)} fov={60} />
      <HandCam side={1} local={V(-0.2 + rub, -0.5, -1.0)} rot={[1.1, 0.2, -1.2]} grip={0.35} f={f} shiver={1} />
      <HandCam side={-1} local={V(0.2 + rub, -0.52, -1.0)} rot={[1.1, -0.2, 1.2]} grip={0.35} f={f} shiver={1} />
    </>);
  } else if (f < T.das) {
    // «Draußen nur noch vier Grad» — термометр на корпусе, столбик ползёт вниз
    hud = "temp";
    const u = lin(f, [T.draussen, T.das], [0, 1]);
    const dir = V(0.42, 0.22, 0.88).normalize();
    const P = S.clone().add(dir.clone().multiplyScalar(1.03));
    const cam = P.clone().add(V(0.32 - u * 0.12, 0.04 + u * 0.05, 0.45 - u * 0.12));
    scene = (<>{outside(cam)}<Capsule pos={S} rotY={0} lamp={1} beam={0.4} />
      <Thermo pos={P} rot={[-0.22, Math.atan2(dir.x, dir.z), 0]} v={lin(f, [T.draussen, T.das - 10], [13, 4]) / 30} />
      <pointLight position={P.clone().add(V(0.4, 0.3, 0.6))} intensity={1.6} distance={2.5} color="#dfe8ee" />
      <MarineSnow c={P} f={f} n={200} B={3} size={0.015} />
      <Cam pos={cam} look={P.clone().add(V(-0.03, 0, 0))} fov={40} /></>);
  } else if (f < T.eine) {
    // «Das Fenster beschlägt» — стекло запотевает, палец протирает полосу
    const fog = sm(T.das, T.das + 40, f);
    const wipe = lin(f, [T.das + 42, T.eine - 2], [0, 1]);
    const hx = -0.42 + wipe * 0.8;
    scene = inside(<>
      <Cam pos={V(0.02, 0.0, 1.05 + lin(f, [T.das, T.eine], [0, 0.35]))} look={V(0, -0.02, RI)} fov={52} />
      <WindowFog fog={fog} wipe={wipe} />
      {f > T.das + 34 && <HandW side={1} pos={V(hx - 0.06, -0.38 + Math.sin(wipe * 3) * 0.02 - lin(f, [T.das + 34, T.das + 42], [0.3, 0]), hz + 0.1)} rot={[-0.7, 0, 0.25]} grip={0.15} f={f} />}
    </>);
  } else if (f < T.so) {
    // «Eine Stunde. Dreitausendachthundert Meter» — ускоренное падение, снег летит вверх
    hud = "depth";
    const u = lin(f, [T.eine, T.so], [0, 1]);
    const a = 0.4 + u * 1.6;
    const camL = V(Math.sin(a) * 4.8, 1.4 - u * 1.6, Math.cos(a) * 4.8);
    scene = (<><Deep far={22} /><Flashes cam={S.clone().add(camL)} f={f} n={14} R={14} /><pointLight position={S.clone().add(camL).add(V(0.3, 0.6, 0))} intensity={5} distance={14} decay={1.4} color="#e8eef0" /><directionalLight position={[-3, 5, -4]} intensity={0.9} color="#6f9fb8" />
      <Capsule pos={S} rotY={0.2} lamp={1} beam={1} rotX={Math.sin(f * 0.07) * 0.04} />
      <group position={S}><MarineSnow c={V(0, 0, 0)} f={f} n={1400} B={16} size={0.06} fall={-0.35} color="#b9c4c8" /></group>
      <Cam pos={S.clone().add(camL)} look={S.clone().add(V(0, -0.2, 0))} fov={50} roll={Math.sin(u * 3) * 0.05} /></>);
  } else if (f < T.und1) {
    // «So tief liegt im Atlantik die Titanic» — луч скользит по ржавому носу лайнера
    hud = "depth";
    const S0 = V(0, -(3800) - 1.5, 0);
    const k = f - T.so;
    const C = S0.clone().add(V(0, -k * 0.06, 0));
    const P = S0.clone().add(V(4, -15.5, 7));
    const cam = C.clone().add(V(-5 + k * 0.02, 1.8 - k * 0.03, -2.5));
    scene = (<>{outside(cam, 40, 0.06)}
      <Liner pos={P} rotY={-2.2} />
      <Seabed y={P.y + 0.2} c={P} color="#2d2a26" R={120} />
      <Capsule pos={C} rotY={0.6} lamp={1} beam={1} />
      <pointLight position={C.clone().add(V(1.5, -0.5, 2.5))} intensity={40} distance={30} decay={1.2} color="#ffe6c0" />
      <MarineSnow c={C.clone().add(V(2, -2, 4))} f={f} n={600} B={12} size={0.06} />
      <Cam pos={cam} look={P.clone().add(V(-2, 13 - k * 0.04, 2))} fov={50} /></>);
  } else if (f < T.dann) {
    // «Und du hast noch nicht mal die Hälfte geschafft» — капсула уходит вниз, в бездну
    hud = "bar";
    const S0 = V(0, -4000, 0);
    const k = f - T.und1;
    const C = S0.clone().add(V(0, -k * 0.11, 0));
    const cam = S0.clone().add(V(1.2, 3.2, 1.4));
    scene = (<>{outside(cam, 26)}
      <Capsule pos={C} rotY={0.5 + k * 0.004} rotX={0.25} lamp={1} beam={1} />
      <MarineSnow c={cam} f={f} n={500} B={10} size={0.05} />
      <Cam pos={cam} look={C.clone().add(V(0, -2.5, 0))} fov={56} roll={k * 0.002} /></>);
  } else if (f < T.stahl) {
    // «Dann ein Knacken in der Wand» — изнутри: рывок, взгляд на шов
    const jolt = sm(T.knack, T.knack + 8, f);
    const look = V(0, -0.05, RI).lerp(V(-RI, 0.2, 0.15), jolt);
    scene = inside(<>
      <Cam pos={V(0.1, 0.05, -0.3 + jolt * 0.2)} look={look} fov={lin(f, [T.knack, T.stahl], [58, 46])} />
    </>);
    if (f >= T.knack && f < T.knack + 10) shake = 5 * (1 - (f - T.knack) / 10);
  } else if (f < T.das2) {
    // «Stahl unter Druck arbeitet» — снаружи вдоль болтов фланца
    hud = "press";
    const u = lin(f, [T.stahl, T.das2], [0, 1]);
    const a = 2.0 + u * 0.9;
    const vib = Math.sin(f * 3.1) * 0.002;
    const cam = S.clone().add(V(Math.sin(a) * 1.6, 0.32, Math.cos(a) * 1.6));
    scene = (<>{outside(cam)}<Capsule pos={S.clone().add(V(vib, 0, 0))} rotY={0} lamp={1} beam={0.5} />
      <pointLight position={cam.clone().add(V(0, 0.8, 0))} intensity={6} distance={5} color="#f0f4f6" />
      <Cam pos={cam} look={S.clone().add(V(Math.sin(a + 0.45) * 1.05, -0.02, Math.cos(a + 0.45) * 1.05))} fov={44} /></>);
  } else if (f < T.wuerde) {
    // «Das ist normal. Sagst du dir.» — ладонь на холодной стене
    const u = lin(f, [T.das2, T.wuerde], [0, 1]);
    const dir = V(1, -0.15, 0.45).normalize();
    const W = dir.clone().multiplyScalar(RI - 0.12).add(V(0, -0.12, 0));
    const press = sm(T.das2, T.das2 + 30, f);
    const hp = W.clone().add(dir.clone().multiplyScalar(-0.45 * (1 - press))).add(V(0, -0.35 * (1 - press), 0));
    // ладонь медленно скользит по стене, камера плавно подходит к руке
    const tan = V(-dir.z, 0, dir.x);
    const slide = tan.clone().multiplyScalar(0.1 * sm(T.das2 + 30, T.wuerde, f)).add(V(0, -0.04 * u, 0));
    const hp2 = hp.clone().add(slide);
    const camA = dir.clone().multiplyScalar(0.5 + u * 0.38).add(V(-0.36 + u * 0.22, 0.18 - u * 0.08 + Math.sin(t * 1.2) * 0.01, -0.35 + u * 0.05));
    scene = inside(<>
      <Cam pos={camA} look={W.clone().add(slide).add(V(0, 0.05, 0))} fov={54 - u * 8} />
      <group position={hp2} rotation={[0, -1.99, 0]}><group rotation={[-0.95, 0, 0.1]}><Hand side={-1} grip={0.02} f={f} /></group></group>
    </>);
  } else if (f < T.handy) {
    // «Würde die Kugel nachgeben … Wimpernschlag» — воображение: сфера схлопывается, моргание
    hud = "depth";
    const closed = T.wimper + 4;
    const real = f >= closed;
    const u = lin(f, [T.wuerde, T.schnell], [0, 1]);
    const cam = S.clone().add(V(1.8 - u * 0.5, 0.8, 5.2 - u * 1.4));
    if (!real) {
      dream = 1;
      const k = sm(T.schnell - 1, T.schnell + 4, f);
      scene = (<>{outside(cam, 26, 0.3)}
        <Implode pos={S} k={k} />
        <pointLight position={S.clone().add(V(2, 3, 4))} intensity={40} distance={20} color="#dfe8ee" /><pointLight position={S.clone().add(V(-3, 1, -3))} intensity={25} distance={12} color="#8fb6cc" />
        <BubbleBurst pos={S} f={f} t0={T.schnell + 3} />
        <Cam pos={cam} look={S} fov={44} /></>);
      if (f >= T.schnell + 2 && f < T.schnell + 16) shake = 7 * (1 - (f - T.schnell - 2) / 14);
    } else {
      const v = lin(f, [closed, T.handy], [0, 1]);
      const c2 = S.clone().add(V(1.7 - v * 0.3, 0.9, 5 - v * 0.4));
      scene = (<>{outside(c2)}<Capsule pos={S} rotY={0} lamp={1} beam={1} />
        <MarineSnow c={S.clone().add(V(0, -1, 4))} f={f} n={500} B={9} size={0.05} />
        <Cam pos={c2} look={S.clone().add(V(0, -0.2, 0.5))} fov={44} /></>);
    }
  } else if (f < T.luft) {
    // «Handy: Akku vierundfünfzig Prozent»
    scene = inside(<>
      <Cam pos={V(0.1 + Math.sin(t * 0.6) * 0.05, 0.2, -0.6)} look={V(0.3, lin(f, [T.handy, T.handy + 20], [0, -0.7]), RI)} fov={56} />
      <pointLight position={[0.4, -0.2, 0.2]} intensity={1.6} distance={3} color="#cfe0ff" />
      <PhoneHand f={f} lift={ip(f, [T.handy - 4, T.handy + 10], [0, 1])} draw={phone54(f, T.handy + 4, sec, pct)} />
    </>);
  } else if (f < T.im) {
    // «Luft: noch zehn Stunden» — стрелка O2 на приборе
    hud = "air";
    const G = V(-1.416, -0.73, 1.326), nrm = V(0.63, 0, -0.78);
    const u = lin(f, [T.luft, T.im], [0, 1]);
    scene = inside(<>
      <Cam pos={G.clone().add(nrm.clone().multiplyScalar(0.95 - u * 0.35)).add(V(0.05, 0.22 - u * 0.1, 0))} look={G} fov={46} />
      <pointLight position={G.clone().add(V(0.6, 0.4, -0.6))} intensity={1.2} distance={2} color="#ffe2b0" />
    </>, { o2: lin(f, [T.luft, T.im], [0.875, 0.835]) });
  } else if (f < T.langsam) {
    // «Im Licht fällt Meeresschnee: tote Algen, Reste von Tieren»
    hud = "depth";
    const u = lin(f, [T.im, T.langsam], [0, 1]);
    const a = -0.5 + u * 0.6;
    const cam = S.clone().add(V(Math.sin(a) * 5.5, 0.6 - u * 0.5, Math.cos(a) * 5.5));
    scene = (<>{outside(cam)}<Capsule pos={S} rotY={-0.3} lamp={1} beam={1} />
      <MarineSnow c={S.clone().add(V(0, -1.5, 4))} f={f} n={2000} B={9} size={0.07} fall={0.006} beam={capBeam(S, -0.3)} />
      <MarineSnow c={S.clone().add(V(0, -1.5, 4))} f={f} n={80} B={9} size={0.22} fall={0.004} color="#c9b89a" beam={capBeam(S, -0.3)} />
      <Cam pos={cam} look={S.clone().add(V(0.2, -0.8, 2))} fov={48} /></>);
  } else if (f < T.sechs) {
    // «…langsam wie Schnee in einer windstillen Nacht» — в луче, хлопья проплывают у объектива
    hud = "depth";
    const u = lin(f, [T.langsam, T.sechs], [0, 1]);
    const cam = S.clone().add(V(0.4 - u * 0.5, -1.6 + u * 0.5, 4.2 - u * 0.4));
    scene = (<>{outside(cam)}<Capsule pos={S} rotY={0} lamp={1} beam={1} />
      <MarineSnow c={cam} f={f} n={1300} B={5} size={0.035} fall={0.004} beam={{ ...capBeam(S, 0), cos: 0.7 }} />
      <MarineSnow c={cam} f={f} n={40} B={3} size={0.09} fall={0.003} color="#d8c7a8" beam={{ ...capBeam(S, 0), cos: 0.7 }} />
      <Cam pos={cam} look={S.clone().add(V(0, 0.6, 0))} fov={40} roll={u * 0.08} /></>);
  } else if (f < T.jetzt) {
    // «Sechstausend Meter» — капсула проходит кромку впадины
    hud = "depth";
    const u = lin(f, [T.sechs, T.jetzt], [0, 1]);
    const cam = SW.clone().add(V(3 - u, 4 + u * 2, 15 - u * 2));
    scene = (<>{outside(cam, 70, 0.22)}<directionalLight position={[0.6, 4, 1.2]} intensity={0.9} color="#7fa8bf" />
      <TrenchWalls top={TOP} H={240} />
      <Capsule pos={SW} rotY={0.3 + u * 0.4} lamp={1} beam={1} />
      <Cam pos={cam} look={SW.clone().add(V(0, -2, 0))} fov={55} /></>);
  } else if (f < T.die) {
    // «Jetzt fällst du in den Graben selbst» — сверху: капсула между стенами
    hud = "depth";
    const u = lin(f, [T.jetzt, T.die], [0, 1]);
    const cam = SW.clone().add(V(1.5, 12 + u * 5, 4 - u));
    scene = (<>{outside(cam, 70, 0.22)}<directionalLight position={[0.6, 4, 1.2]} intensity={0.9} color="#7fa8bf" />
      <TrenchWalls top={TOP} H={240} />
      <Capsule pos={SW} rotY={0.7 + u * 0.5} rotX={0.5} lamp={1} beam={1} />
      <Cam pos={cam} look={SW.clone().add(V(0, -4, 0))} fov={55} roll={u * 0.15} /></>);
  } else if (f < T.links) {
    // «Die Hadal-Zone … Gott der Unterwelt» — взгляд вниз, в бездну
    hud = "depth";
    const u = lin(f, [T.die, T.links], [0, 1]);
    const cam = SW.clone().add(V(1.6, 2.4, 0.6));
    scene = (<>{outside(cam, 60, 0.12)}<directionalLight position={[0.6, 4, 1.2]} intensity={0.8} color="#7fa8bf" />
      <TrenchWalls top={TOP} H={240} />
      <Capsule pos={SW} rotY={0.1 + u * 0.3} rotX={0.7} lamp={1} beam={1} />
      <MarineSnow c={SW.clone().add(V(0, -4, 0))} f={f} n={500} B={10} size={0.05} />
      <Cam pos={cam} look={SW.clone().add(V(-0.3, -25, 0.2))} fov={62} roll={u * 0.5} /></>);
  } else if (f < T.hier2) {
    // «Links und rechts Felswände» — луч обводит стены
    hud = "depth";
    const u = lin(f, [T.links, T.hier2], [0, 1]);
    const a = -1.25 + sm(0, 1, u) * 2.5;
    const cam = SW.clone().add(V(-Math.sin(a) * 1.2, 1.0, -3.2));
    scene = (<>{outside(cam, 50, 0.15)}<directionalLight position={[0.6, 4, 1.2]} intensity={0.7} color="#7fa8bf" />
      <TrenchWalls top={TOP} H={240} />
      <Capsule pos={SW} rotY={a} rotX={0.15} lamp={1} beam={1} />
      <MarineSnow c={SW.clone().add(V(0, 0, 3))} f={f} n={500} B={10} size={0.05} />
      <Cam pos={cam} look={SW.clone().add(V(Math.sin(a) * 9, -1.2, Math.cos(a) * 9))} fov={58} /></>);
  } else if (f < T.ein3) {
    // «Hier schiebt sich eine Erdplatte unter die andere» — схема плит
    const u = lin(f, [T.hier2, T.ein3], [0, 1]);
    const q = sm(T.bebt - 3, T.bebt + 3, f);
    scene = (<>
      <color attach="background" args={["#0a1622"]} /><fog attach="fog" args={["#0a1622", 90, 220]} />
      <hemisphereLight args={["#b9d6ea", "#2a1a10", 0.9]} /><directionalLight position={[-30, 60, 40]} intensity={1.6} color="#fff3e0" />
      <Plates f={f} move={(f - T.hier2) / 30} quake={q} />
      <Cam pos={V(-30 + u * 16, 14 - u * 3, 105 - u * 12)} look={V(4, -16, 0)} fov={40} /></>);
    if (f >= T.bebt - 2 && f < T.ein3) shake = 3 * sm(T.bebt - 2, T.bebt + 4, f);
  } else if (f < T.steine) {
    // «Ein Grollen» — тряска, со стены сыплется муть
    hud = "depth";
    const u = lin(f, [T.ein3, T.steine], [0, 1]);
    const cam = SW.clone().add(V(-2.2, -1.2, 4.5 - u * 0.5));
    scene = (<>{outside(cam, 50, 0.18)}<directionalLight position={[0.6, 4, 1.2]} intensity={0.8} color="#7fa8bf" />
      <TrenchWalls top={TOP} H={240} />
      <Capsule pos={SW} rotY={-1.0} rotX={0.1} lamp={1} beam={1} />
      <Rockfall f={f} t0={T.steine - 12} side={1} top={TOP} y0={SW.y + 6} n={14} seed={3} />
      <pointLight position={SW.clone().add(V(-4, 4, 1.5))} intensity={25} distance={18} decay={1.3} color="#ffe6c0" />
      <Cam pos={cam} look={SW.clone().add(V(-6, 4.5, -1))} fov={60} /></>);
    shake = 3 + Math.sin(f * 0.3) * 1.5;
  } else if (f < T.und2) {
    // «Steine stürzen neben dir in die Tiefe»
    hud = "depth";
    const u = lin(f, [T.steine, T.und2], [0, 1]);
    const Y0 = TOP - 6 - (T.steine - T.sechs) / 30 * 1.5;
    const cam = SW.clone().add(V(1.6, -5.5 - u, 3.5));
    scene = (<>{outside(cam, 50, 0.18)}<directionalLight position={[0.6, 4, 1.2]} intensity={0.8} color="#7fa8bf" />
      <TrenchWalls top={TOP} H={240} />
      <Capsule pos={SW} rotY={-1.0} rotX={0.1} lamp={1} beam={1} />
      <Rockfall f={f} t0={T.steine - 12} side={1} top={TOP} y0={Y0 + 6} n={14} seed={3} />
      <pointLight position={SW.clone().add(V(-4, 4, 1.5))} intensity={25} distance={18} decay={1.3} color="#ffe6c0" />
      <Rockfall f={f} t0={T.steine + 6} side={1} top={TOP} y0={Y0 + 12} n={22} seed={8} />
      <Cam pos={cam} look={SW.clone().add(V(-3, 5, -1))} fov={62} /></>);
    shake = 2.5 * (1 - u * 0.6);
  } else if (f < T.ein4) {
    // «ein Wassertropfen an einer Schraube des Fensters» — наезд на болт с каплей
    const u = sm(T.und2, T.ein4, f);
    const target = BOLT.clone().add(V(0, -0.04, 0));
    const cam = V(0.12, -0.15, 0.4).lerp(target.clone().add(V(0.12, 0.05, -0.38)), u);
    scene = inside(<>
      <Cam pos={cam} look={V(0, -0.1, RI).lerp(target, u)} fov={lin(f, [T.und2, T.ein4], [52, 34])} />
      <Drop pos={BOLT.clone().add(V(0, -0.03, -0.012))} f={f} />
      <pointLight position={target.clone().add(V(0.2, 0.15, -0.3))} intensity={1.4} distance={1.2} color="#fff2dc" />
    </>);
  } else if (f < T.du2) {
    // «Ein echtes Leck … ein Strahl, der schneidet wie ein Messer» — воображение
    dream = 1;
    const len = sm(T.strahl - 2, T.strahl + 3, f);
    const cut = sm(T.schneidet + 2, T.schneidet + 30, f);
    const a = BOLT.clone().add(V(0, -0.02, -0.03));
    const b = V(1.45, -0.6, 1.45).add(V(0.25, 0, -0.4));
    const u = lin(f, [T.ein4, T.du2], [0, 1]);
    const wide = sm(T.strahl - 10, T.strahl + 4, f);
    // пока ждём «Strahl»: камера облетает болт, капля набухает и дрожит
    const swell = sm(T.ein4, T.strahl - 4, f);
    const orb = 0.5 * swell;
    const cam = a.clone().add(V(0.14 * Math.cos(orb) + 0.2 * Math.sin(orb), 0.05 - 0.05 * swell, -0.36 + 0.1 * swell)).lerp(V(-0.45, 0.3, 0.2 + u * 0.1), wide);
    const look = a.clone().lerp(V(0.8, -0.55, 1.75), wide);
    scene = inside(<>
      <Cam pos={cam} look={look} fov={lin(f, [T.ein4, T.strahl - 10, T.strahl + 4], [34, 34, 58])} />
      {len < 0.5 && <Drop pos={BOLT.clone().add(V(0, -0.03 - swell * 0.01, -0.012))} f={f} wob={0.02 + swell * 0.08} o={1 - len * 2} r={0.035 + swell * 0.015} />}
      <pointLight position={a.clone().add(V(0.2, 0.15, -0.3))} intensity={1.4 * (1 - wide * 0.5)} distance={1.2} color="#fff2dc" />
      <Jet a={a} b={b} len={len} f={f} />
      <Thermos cut={cut} />
      <pointLight position={[1.2, -0.3, 1.2]} intensity={len * 1.5} distance={2} color="#cfeeff" />
    </>, { thermos: false });
    if (len > 0) shake = 2.5;
  } else if (f < T.kond) {
    // «Du starrst ihn an. Er bewegt sich nicht.» — снова реальность: капля неподвижна
    const u = lin(f, [T.du2, T.kond], [0, 1]);
    const target = BOLT.clone().add(V(0, -0.04, 0));
    const reach = sm(T.nicht, T.kond + 6, f);
    scene = inside(<>
      <Cam pos={target.clone().add(V(0.12 - u * 0.16, 0.05 - u * 0.05, -0.38 + u * 0.1))} look={target} fov={34 - u * 6} />
      <Drop pos={BOLT.clone().add(V(0, -0.03, -0.012))} f={f} wob={0.004} />
      <pointLight position={target.clone().add(V(0.2, 0.15, -0.3))} intensity={1.4} distance={1.2} color="#fff2dc" />
      {reach > 0 && <HandW side={-1} pos={target.clone().add(V(0.02, -0.5 + reach * 0.22, -0.12))} rot={[0.35, 0.2, 0.15]} grip={0.2} f={f} />}
    </>);
  } else {
    // «Kondenswasser. Dein eigener Atem.» — палец снимает каплю, вокруг окна всё в каплях
    const target = BOLT.clone().add(V(0, -0.04, 0));
    const touch = T.kond + 8;
    const away = sm(touch + 6, touch + 30, f);
    const back = sm(T.kond + 20, N - 20, f);
    const hand = target.clone().add(V(0.02, -0.28 - away * 0.4, -0.12 - away * 0.2));
    const dropPos = f < touch ? BOLT.clone().add(V(0, -0.03, -0.012)) : hand.clone().add(V(-0.02, 0.27, 0.02));
    const cam = target.clone().add(V(0.09, 0.05, -0.3)).lerp(V(0.05, 0.0, -0.3), back);
    scene = inside(<>
      <Cam pos={cam} look={target.clone().lerp(V(0, 0, RI), back)} fov={30 + back * 30} />
      <Drop pos={dropPos} f={f} wob={0.004} r={f < touch ? 0.035 : 0.03} />
      <Condensation g={sm(T.kond + 10, N - 40, f)} />
      <pointLight position={target.clone().add(V(0.2, 0.15, -0.3))} intensity={1.4} distance={1.2} color="#fff2dc" />
      <HandW side={-1} pos={hand} rot={[0.35, 0.2, 0.15]} grip={0.2} f={f} />
    </>);
  }

  const cuts = [T.licht, T.etwas, T.ein1, T.ein2, T.hier, T.es, T.draussen, T.das, T.eine, T.so, T.und1, T.dann, T.stahl, T.das2, T.wuerde, T.handy, T.luft, T.im, T.langsam, T.sechs, T.jetzt, T.die, T.links, T.hier2, T.ein3, T.steine, T.und2, T.ein4, T.du2, T.kond];
  const flash = Math.max(...cuts.map((c) => lin(f, [c - 4, c, c + 5], [0, 0.35, 0])));
  const tx = shake ? (Math.sin(f * 0.9) + Math.sin(f * 0.37) * 0.5) * shake * 0.7 : 0, ty = shake ? (Math.cos(f * 0.7) + Math.sin(f * 0.29) * 0.5) * shake * 0.7 : 0;
  // моргание после «Wimpernschlag»
  const lid = lin(f, [T.wimper - 2, T.wimper + 3, T.wimper + 6, T.wimper + 14], [0, 1, 1, 0]);
  const temp = lin(f, [T.draussen, T.das - 10], [13, 4]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${shake ? 1.03 : 1})`, filter: dream ? "saturate(0.15) contrast(1.15) brightness(0.95)" : undefined }}>
        {scene && !AUDIO_ONLY && <ThreeCanvas shadows width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 45, near: 0.02, far: 3000 }}>
          <Ready f={f}>{scene}</Ready>
        </ThreeCanvas>}
      </AbsoluteFill>
      {dream > 0 && <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 100%)" }} />}
      {hud === "depth" || hud === "press" || hud === "bar" ? <Depth m={d} o={1} /> : null}
      {hud === "press" && (
        <div style={{ position: "absolute", right: 80, top: 560, textAlign: "right", fontFamily: "IceMont", color: "white", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#7fe3ff" }}>DRUCK</div>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1 }}>{Math.round(1 + d / 10)} bar</div>
        </div>
      )}
      {hud === "temp" && (
        <div style={{ position: "absolute", right: 80, top: 380, textAlign: "right", fontFamily: "IceMont", color: "white", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#7fe3ff" }}>WASSER</div>
          <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1 }}>{Math.round(temp)} °C</div>
        </div>
      )}
      {hud === "air" && (
        <div style={{ position: "absolute", right: 80, top: 700, textAlign: "right", fontFamily: "IceMont", color: "white", textShadow: "0 3px 14px rgba(0,0,0,0.75)" }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#7fe3ff" }}>O2 · LUFT</div>
          <div style={{ fontSize: 96, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{(() => { const r = Math.max(0, 12 * 3600 - sec); const h = Math.floor(r / 3600), m = Math.floor((r % 3600) / 60), s = Math.floor(r % 60); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`; })()}</div>
        </div>
      )}
      {hud === "bar" && (() => {
        const o = lin(f, [T.und1, T.und1 + 8], [0, 1]);
        const H = 640, fill = (d / 10935) * H;
        return (
          <div style={{ position: "absolute", left: 110, top: 230, opacity: o, fontFamily: "IceMont", color: "white" }}>
            <div style={{ position: "relative", width: 34, height: H, borderRadius: 17, border: "4px solid rgba(255,255,255,0.85)", background: "rgba(0,0,0,0.35)", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: fill, background: "#FFD60A" }} />
            </div>
            <div style={{ position: "absolute", left: 50, top: H / 2 - 22, fontSize: 40, fontWeight: 900, whiteSpace: "nowrap" }}>— ½</div>
            <div style={{ position: "absolute", left: 50, top: H - 30, fontSize: 30, fontWeight: 800, color: "#FFD60A", whiteSpace: "nowrap" }}>10.935 m</div>
          </div>
        );
      })()}
      {f >= T.so + 10 && f < T.und1 && <Label x={1100} y={860} o={lin(f, [T.so + 10, T.so + 20], [0, 1])} color="#FFD60A" size={60}>Titanic · 3.800 m</Label>}
      <HudTimer sec={sec} />
      <BatteryHud appear={-30} pct={pct} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.35, pointerEvents: "none" }} />
      {f >= T.schnell + 3 && f < T.schnell + 8 && <AbsoluteFill style={{ background: "#fff", opacity: 0.3 * (1 - (f - T.schnell - 3) / 5) }} />}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      {lid > 0 && <>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 560 * lid, background: "#000", borderBottomLeftRadius: "50% 30%", borderBottomRightRadius: "50% 30%" }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: 1920, height: 560 * lid, background: "#000", borderTopLeftRadius: "50% 30%", borderTopRightRadius: "50% 30%" }} />
      </>}
      <AbsoluteFill style={{ background: "black", opacity: lin(f, [0, 8, N - 24, N - 4], [1, 0, 0, 1]) }} />
      <Sequence from={LEAD}><Audio src={staticFile("tiefsee/p2/voice.mp3")} /></Sequence>
      <Audio src={staticFile("ameise/music/Lightless_Dawn.mp3")} startFrom={P1_FRAMES} volume={(x) => 0.2 * lin(x, [0, 15, N - 30, N], [0, 1, 1, 0])} />
      <Audio src={staticFile("tiefsee/sfx/uw_loop.mp3")} loop volume={(x) => 0.11 * lin(x, [0, 20, N - 20, N], [0, 1, 1, 0])} />
      <Sequence from={T.ein - 3} durationInFrames={20}><Audio src={staticFile("tiefsee/sfx/switch.mp3")} volume={0.7} /></Sequence>
      <Sequence from={T.licht} durationInFrames={90}><Audio src={staticFile("tiefsee/sfx/sonar.mp3")} volume={0.15} /></Sequence>
      <Sequence from={T.ein2 + 21} durationInFrames={20}><Audio src={staticFile("ameise/sfx/whoosh.mp3")} volume={0.35} /></Sequence>
      <Sequence from={T.frisst - 2} durationInFrames={30}><Audio src={staticFile("tiefsee/sfx/metal_smash.mp3")} volume={0.12} /></Sequence>
      <Sequence from={T.es} durationInFrames={T.draussen - T.es}><Audio src={staticFile("ameise/sfx/breath.mp3")} volume={0.35} /></Sequence>
      <Sequence from={T.eine} durationInFrames={T.so - T.eine}><Audio src={staticFile("ameise/sfx/whoosh_deep.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.so} durationInFrames={T.und1 - T.so}><Audio src={staticFile("tiefsee/sfx/whale_low.mp3")} volume={0.25} /></Sequence>
      <Sequence from={T.knack - 2} durationInFrames={90}><Audio src={staticFile("tiefsee/sfx/creak.mp3")} volume={0.55} /></Sequence>
      <Sequence from={T.stahl} durationInFrames={T.das2 - T.stahl}><Audio src={staticFile("tiefsee/sfx/creak.mp3")} startFrom={90} volume={0.25} /></Sequence>
      <Sequence from={T.schnell} durationInFrames={50}><Audio src={staticFile("tiefsee/sfx/metal_smash.mp3")} volume={0.7} /></Sequence>
      <Sequence from={T.schnell + 1} durationInFrames={50}><Audio src={staticFile("ameise/sfx/thunder.mp3")} volume={0.35} /></Sequence>
      <Sequence from={T.schnell + 3} durationInFrames={60}><Audio src={staticFile("ameise/sfx/splash.mp3")} volume={0.25} /></Sequence>
      <Sequence from={T.handy - 2} durationInFrames={30}><Audio src={staticFile("ameise/sfx/vibrate.mp3")} volume={0.4} /></Sequence>
      <Sequence from={T.handy + 4} durationInFrames={30}><Audio src={staticFile("ameise/sfx/notif.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.handy + 34} durationInFrames={30}><Audio src={staticFile("ameise/sfx/notif.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.sechs} durationInFrames={T.links - T.sechs}><Audio src={staticFile("ameise/sfx/whoosh_deep.mp3")} volume={0.2} /></Sequence>
      <Sequence from={T.bebt - 4} durationInFrames={70}><Audio src={staticFile("ameise/sfx/rumble.mp3")} volume={0.45} /></Sequence>
      <Sequence from={T.ein3} durationInFrames={80}><Audio src={staticFile("ameise/sfx/rumble.mp3")} volume={0.55} /></Sequence>
      <Sequence from={T.steine - 10} durationInFrames={200}><Audio src={staticFile("tiefsee/sfx/rocks.mp3")} volume={0.5} /></Sequence>
      <Sequence from={T.und2 + 20} durationInFrames={30}><Audio src={staticFile("ameise/sfx/drop.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.strahl - 2} durationInFrames={T.du2 - T.strahl}><Audio src={staticFile("tiefsee/sfx/hiss.mp3")} loop volume={0.45} /></Sequence>
      <Sequence from={T.du2} durationInFrames={T.kond - T.du2 + 20}><Audio src={staticFile("ameise/sfx/heart.mp3")} volume={0.45} /></Sequence>
      <Sequence from={T.kond + 6} durationInFrames={30}><Audio src={staticFile("ameise/sfx/drop.mp3")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};
