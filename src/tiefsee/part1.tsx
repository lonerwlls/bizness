// «Wie lange überlebst du im Marianengraben?» — ЧАСТЬ 1: вступление → 0–200 м → до 1000 м. Рендер: --gl=swangle
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame } from "remotion";
const AUDIO_ONLY = !!(getInputProps() as { audioOnly?: boolean }).audioOnly;
import { Cam, Ready, V, cl, hash, ip, scr } from "../venus10/kit3d";
import { HudTimer } from "../eiszeit/parts";
import { BatteryHud } from "../eiszeit/kit";
import { FPHands, Hand } from "../ameise/world";
import { Phone3D } from "../venus10/kit3d";
import { useThree } from "@react-three/fiber";
import { VOICE } from "./voice1";
import { SHEAVE, Rod } from "./ship3d";
import { Capsule } from "./capsule3d";
import { CAP_Y, Depth, Flashes, Jelly, Label, Sparks, Splash, TrenchCut, Under, World, shipMotion, waterColor } from "./probe";
import { glowTex } from "./tex";
import { Bottle, FishSchool, Interior, LanternFish, RI, SnowOut, SurfaceFromBelow, Whale, filterLight } from "./sea";

const LEAD = 6;
export const P1_FRAMES = Math.round((VOICE.dur + 1.8) * 30) + LEAD;
const at = (w: string, n = 1) => {
  let k = 0;
  for (const x of VOICE.words) if (x.w.replace(/[^\wäöüÄÖÜß]/g, "") === w && ++k === n) return Math.round(x.t * 30) + LEAD;
  throw new Error("word " + w + " " + n);
};
const lin = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);
const s2f = (s: number) => Math.round(s * 30) + LEAD;

// глубина по кадру (м) — она же «время истории» в секундах (тонем ~1 м/с)
const DK: [number, number][] = [[27.2, 0], [35.9, 3], [39.4, 14], [42.2, 25], [45.5, 55], [51.0, 65], [57.3, 200], [64.6, 320], [73.3, 560], [80.9, 850], [85.0, 1000]];
const depthAt = (f: number) => lin(f, DK.map((k) => s2f(k[0])), DK.map((k) => k[1]));

// экран телефона: нет сети
const phoneScreen = (f: number, tNet: number, pct: number) => (ctx: CanvasRenderingContext2D, W: number) => {
  scr.text(ctx, "Kein Netz", 26, 46, 22, "#fff", 700, "left");
  scr.text(ctx, `${Math.round(pct)} %`, W - 26, 46, 22, "#fff", 800, "right");
  scr.text(ctx, "06:42", W / 2, 230, 110, "#fff", 800);
  scr.text(ctx, "Pazifischer Ozean", W / 2, 285, 26, "#dfe8ff", 600);
  scr.notif(ctx, W, 330, "Kein Netz", "Keine Verbindung möglich", ip(f, [tNet, tNet + 10], [0, 1]), "✕");
  scr.notif(ctx, W, 460, "Karten", "Route nicht gefunden", ip(f, [tNet + 40, tNet + 50], [0, 1]), "!");
};

// рука с телефоном ближе к центру кадра (в координатах камеры)
const PhoneHand: React.FC<{ f: number; shiver: number; lift: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void }> = ({ f, shiver, lift, draw }) => {
  const { camera } = useThree();
  const j = shiver ? Math.sin(f * 2.7) * 0.008 : 0;
  const p = camera.localToWorld(V(0.12 + j, -1.4 + lift * 0.9 + Math.sin(f / 18) * 0.01, -1.0));
  const q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, -0.15, -0.06 + j * 2)));
  return (
    <group position={p} quaternion={q}>
      <Hand side={-1} grip={0.75} f={f} />
      <group position={[-0.03, 0.26, 0.07]} rotation={[-0.1, 0.1, 0.06]} scale={0.6}><Phone3D draw={draw} f={f} /></group>
    </group>
  );
};

export const Part1: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const T = {
    dive: at("Unter") - 6, cut: at("Der") - 4, kugel: at("Du") - 4, fenster: at("Ein") - 4, lampe: at("Lampe") - 4, luft: at("Luft") - 6, seil: at("Dann") - 4, gekappt: at("gekappt"),
    kein2: at("Kein", 2) - 2, nur: at("Nur") - 2, wie: at("Wie") - 3, splash: at("Die") - 5, sinkst: at("sinkst") - 6, bis: at("Bis") - 3, nach: at("Nach") - 3, hand: at("Deine") - 3,
    blau: at("Nach", 2) - 3, handy: at("Dein") - 3, alle: at("Alle") - 3, dich: at("Dich") - 3, z200: at("Zweihundert") - 3, schatten: at("Plötzlich") - 3, wal: at("Ein", 2) - 3,
    er: at("Er") - 3, und: at("und") - 3, draussen: at("Draußen") - 3, drei: at("Drei") - 3, dann2: at("Dann", 2) - 3,
  };
  const ropeCut = T.gekappt + 2;
  const m = shipMotion(t);
  const SX = SHEAVE.x;
  const capW = V(SX, CAP_Y + m.heave, 0);
  // падение капсулы: «время падения» τ — замедленно до тизера, потом в реальном времени
  const tau = f < T.splash ? lin(f, [ropeCut, ropeCut + 6, T.wie], [0, 0.16, 0.6]) : 0.72 + (f - T.splash) / 30;
  const capFallY = CAP_Y - 6.37 * tau * tau;
  const splashAt = T.splash + 5;
  const d = depthAt(f);
  const S = V(0, -d - 1.5, 0); // капсула под водой (мир, м)
  let scene: React.ReactNode = null;
  let stock: { src: string; from: number; to: number; start: number } | null = null;
  let hud: "none" | "depth" | "press" = "none";
  let shake = 0;

  if (f < T.dive) {
    const u = ip(f, [0, T.dive], [0, 1]);
    const pos = V(-62 + u * 16, 3.2 + u * 2.5 + Math.sin(t * 0.7) * 0.15, 34 - u * 8);
    scene = (<><World f={f}><Capsule pos={V(SX, CAP_Y, 0)} rotY={0.2} cable={2.86} /></World><Cam pos={pos} look={V(-14, 6 - u, 0)} fov={38} /></>);
  } else if (f < T.cut) {
    const u = lin(f, [T.dive + 12, T.cut - 4], [0, 1]);
    const dm = 10935 * Math.pow(u, 2.2);
    if (f < T.dive + 12) {
      const k = (f - T.dive) / 12;
      const pos = V(-36, 8 - k * 11, 12 - k * 4);
      scene = (<><World f={f}><Capsule pos={V(SX, CAP_Y, 0)} rotY={0.2} cable={2.86} /></World><Cam pos={pos} look={pos.clone().add(V(0.5, -10, -1.5 + k))} fov={60} /></>);
    } else {
      const cam = V(0, -dm * 0.05, 0);
      const J: [number, number, number, number, number][] = [[-4, -12, -3, 0.55, 1.1], [5, -26, 2, 0.48, 1.6], [-3.5, -44, 3, 0.8, 1.3], [4, -70, -2, 0.55, 1.8], [-5, -105, 1, 0.9, 1.5], [3, -150, -3, 0.5, 2], [-4, -200, 2, 0.78, 2.2], [5, -255, -1, 0.52, 2.4], [-5, -320, -2, 0.9, 2.6], [4, -400, 2, 0.6, 2.8], [-4, -480, 0, 0.82, 3]];
      scene = (<><Under depth={dm} cam={cam} f={f} rays={lin(dm, [0, 150], [1, 0])} />
        {J.map(([x, y, z, h, sc], i) => <Jelly key={i} p={V(x, y, z)} s={sc} f={f} hue={h} ph={i * 1.7} />)}
        <Cam pos={cam} look={cam.clone().add(V(0.3, -10, 1))} fov={70} roll={(f - T.dive) * 0.008} /></>);
    }
  } else if (f < T.kugel) {
    const u = (f - T.cut) / (T.kugel - T.cut);
    scene = (<><TrenchCut f={f} t0={T.cut} /><Cam pos={V(-20 + u * 15, -58, 150 - u * 20)} look={V(0, -58, 0)} fov={55} /></>);
  } else if (f < T.seil) {
    const lamp = ip(f, [T.lampe + 4, T.lampe + 10], [0, 1]);
    const o2 = ip(f, [T.luft, T.luft + 20], [0, 1]);
    let pos: THREE.Vector3, look = capW.clone(), fov = 40;
    if (f < T.fenster) { const a = lin(f, [T.kugel, T.fenster], [-1.1, 0.15]); pos = capW.clone().add(V(Math.sin(a) * 7.5, 1.4 - (f - T.kugel) * 0.006, Math.cos(a) * 7.5)); }
    else if (f < T.luft) { const u = lin(f, [T.fenster, T.luft], [0, 1]); pos = capW.clone().add(V(0.75 - u * 0.5, 0.55 - u * 0.1, 3.7 - u * 1.4)); look = capW.clone().add(V(0.15, 0.25, 0.9)); fov = 38; }
    else { const a = lin(f, [T.luft, T.seil], [-1.95, -1.15]); pos = capW.clone().add(V(Math.sin(a) * 3.3, 0.15, Math.cos(a) * 3.3)); look = capW.clone().add(V(-1.0, 0.1, -0.3)); fov = 42; }
    scene = (<><World f={f}><Capsule pos={V(SX, CAP_Y, 0)} rotY={0.2} lamp={lamp} cable={2.86} o2={o2} /></World><Cam pos={pos} look={look} fov={fov} /></>);
  } else if (f < T.wie) {
    // трос рвётся; «Kein Motor. Kein Rückweg. Nur nach unten.» — замедленное падение с трёх ракурсов
    const BR = 9.0, TOP = 9.85;
    const capY = f < ropeCut ? CAP_Y : capFallY;
    const drop = Math.max(0, tau);
    const swing = f < ropeCut ? Math.sin(f / 4) * 0.03 : drop * 0.5;
    const vib = f < ropeCut ? Math.sin(f * 1.7) * 0.012 * ip(f, [T.seil, ropeCut], [0.3, 1]) : 0;
    const strands = [0, 1, 2, 3, 4].map((i) => T.seil + 6 + i * 5);
    const parts: React.ReactNode[] = [];
    if (f < ropeCut) {
      parts.push(<Rod key="c1" a={V(SX, TOP, 0)} b={V(SX + vib, BR + 0.05, 0)} r={0.03} color="#202020" metal={0.6} seg={8} />);
      parts.push(<Rod key="c2" a={V(SX + vib, BR - 0.05, 0)} b={V(SX, capY + 1.24, 0)} r={0.03} color="#202020" metal={0.6} seg={8} />);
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
    let cam: THREE.Vector3, look: THREE.Vector3, fov = 44;
    if (f < ropeCut + 6) { cam = V(SX - 2.6, 8.3 + m.heave, 3.6); look = V(SX, 8.6 + m.heave, 0); fov = 34; }
    else if (f < T.kein2) { const u = lin(f, [ropeCut + 6, T.kein2], [0, 1]); cam = V(SX - 15 + u * 2, 2.6 + u * 0.6, 15 - u * 2); look = V(SX + 1, Math.max(2.2, capY * 0.7), 0); }
    else if (f < T.nur) { const u = lin(f, [T.kein2, T.nur], [0, 1]); cam = V(SX - 5 - u, 0.7 + Math.sin(t) * 0.1, 6.5 + u); look = V(SX + 0.5, capY + 1.5, 0); fov = 50; }
    else { const u = lin(f, [T.nur, T.wie], [0, 1]); cam = V(SX - 2.4, 12 + u * 0.6, 0.8); look = V(SX - 0.3, capY - 3 - u * 2, 0); fov = 50; }
    scene = (<><World f={f}>{parts}<Capsule pos={V(SX, capY, 0)} rotY={0.2 + swing} rotX={drop * 0.3} /></World><Cam pos={cam} look={look} fov={fov} /></>);
    if (f >= ropeCut && f < ropeCut + 24) shake = (1 - (f - ropeCut) / 24) * 8;
  } else if (f < T.splash) {
    stock = { src: "angler_dark", from: T.wie, to: T.splash, start: 0 };
  } else if (f < T.sinkst) {
    // «Die Kugel schlägt aufs Wasser»
    const capY = capFallY;
    const u = lin(f, [T.splash, T.sinkst], [0, 1]);
    scene = (<><World f={f}>{capY > -3 && <Capsule pos={V(SX, Math.max(-3, capY), 0)} rotY={0.6} rotX={0.25} />}</World>
      <Splash f={f} t0={splashAt} pos={V(SX, 0, 0)} />
      <Cam pos={V(SX - 11 + u, 3.2 - u * 0.5, 11 - u)} look={V(SX + 0.5, 1.4, 0)} fov={44} /></>);
    if (f >= splashAt && f < splashAt + 18) shake = (1 - (f - splashAt) / 18) * 6;
  } else if (f < T.bis) {
    // «Du sinkst, etwa einen Meter pro Sekunde» — под водой, пузыри, лучи
    hud = "depth";
    const u = lin(f, [T.sinkst, T.bis], [0, 1]);
    const cam = S.clone().add(V(3.4, 1.2 - u * 1.5, 6.4));
    scene = (<><Under depth={Math.max(2, d)} cam={cam} f={f} rays={1} /><SurfaceFromBelow y={0} o={1} t={t} /><Capsule pos={S} rotY={0.5 + u * 0.2} rotX={0.08} o2={1} />
      {Array.from({ length: 40 }, (_, i) => { const k = ((f * 0.035 + hash(i, 1)) % 1); return <mesh key={i} position={[S.x + (hash(i, 2) - 0.5) * 1.4, S.y + 1 + k * 7, S.z + (hash(i, 3) - 0.5) * 1.4]}><sphereGeometry args={[0.03 + hash(i, 4) * 0.07, 8, 6]} /><meshStandardMaterial color="#e8fbff" transparent opacity={0.75 * (1 - k)} /></mesh>; })}
      <Cam pos={cam} look={S.clone().add(V(0, -0.3, 0))} fov={48} /></>);
  } else if (f < T.nach) {
    // «Bis zum Grund: rund drei Stunden» — снизу: крошечная капсула на фоне светлой поверхности, под ней — бездна
    hud = "depth";
    const u = lin(f, [T.bis, T.nach], [0, 1]);
    const cam = S.clone().add(V(1.5, -16 + u * 2, 4));
    scene = (<><Under depth={Math.max(2, d)} cam={cam} f={f} rays={1} /><SurfaceFromBelow y={0} o={0.45} t={t} /><Capsule pos={S} rotY={0.6} rotX={0.08} />
      <FishSchool center={S.clone().add(V(-5 + u * 4, 4, -6))} f={f} n={60} R={2.5} dir={0.3} seed={5} />
      <Cam pos={cam} look={S.clone().add(V(0, 6, 0))} fov={55} roll={u * 0.15} /></>);
  } else if (f < T.blau) {
    // ВНУТРИ капсулы: красный исчезает — термос, вентиль, потом рука
    const L = filterLight(Math.max(1, d));
    const bg = waterColor(Math.max(2, d));
    const hand = f >= T.hand;
    const u = lin(f, [T.nach, T.hand], [0, 1]);
    const cam = hand ? V(0.05, 0.05, -0.75) : V(-0.35 + u * 0.4, 0.15, -0.55);
    const look = hand ? V(0, 0, RI) : V(1.2 - u * 1.2, -0.25 + u * 0.25, 1.6 + u * 0.8);
    scene = (<><color attach="background" args={[bg]} />
      <Cam pos={cam} look={look} fov={60} />
      <Interior light={L.color} li={L.k * 1.6} depthV={Math.min(1, d / 1000)} />
      <hemisphereLight args={[bg, "#000000", 0.6]} />
      <SnowOut c={V(0, 0, 0)} f={f} minR={RI + 0.6} n={900} size={0.06} drift={0.01} />
      <FishSchool center={V(1 - u * 3, 1.5, 11)} f={f} n={40} R={3} dir={Math.PI} seed={11} />
      {hand && <FPHands f={f} k={1} left={1} up={1} leftReach={V(0.02, -0.05 + Math.sin(t * 1.3) * 0.02, -1.05)} />}</>);
  } else if (f < T.handy) {
    // «Nach fünfzig Metern ist die Welt nur noch blau» — косяк рыб вокруг капсулы
    hud = "depth";
    const u = lin(f, [T.blau, T.handy], [0, 1]);
    const cam = S.clone().add(V(5.5 - u * 2, 0.6, 7));
    scene = (<><Under depth={d} cam={cam} f={f} rays={0.6} /><Capsule pos={S} rotY={0.3} rotX={0.06} />
      <FishSchool center={S.clone().add(V(-7 + u * 9, 0.6, 2.5))} f={f} n={220} R={3.2} dir={0.15} seed={2} color="#8fb1c2" />
      <FishSchool center={S.clone().add(V(4 - u * 6, -1.5, -5))} f={f} n={120} R={2.5} dir={Math.PI} seed={9} color="#7d9db0" />
      <Cam pos={cam} look={S.clone().add(V(-0.5, 0, 0))} fov={50} /></>);
  } else if (f < T.alle) {
    // телефон: вибрирует, «Kein Netz»
    const L = filterLight(d);
    const bg = waterColor(d);
    const vib = at("vibriert");
    const shiver = f >= vib - 2 && f < vib + 22 ? 1 : 0;
    scene = (<><color attach="background" args={[bg]} />
      <Cam pos={V(0.1 + Math.sin(t * 0.6) * 0.08, 0.25 - lin(f, [T.handy, T.alle], [0, 0.15]), -0.8 + lin(f, [T.handy, T.alle], [0, 0.25]))} look={V(lin(f, [T.handy, vib + 10], [0, 0.35]), lin(f, [T.handy, vib + 10, T.alle], [0.1, -0.6, -0.8]), RI)} fov={lin(f, [T.handy, T.alle], [62, 52])} />
      <Interior light={L.color} li={L.k * 1.6} depthV={Math.min(1, d / 1000)} />
      <hemisphereLight args={[bg, "#000000", 0.6]} />
      <pointLight position={[0.4, -0.2, 0.2]} intensity={1.6} distance={3} color="#cfe0ff" />
      <SnowOut c={V(0, 0, 0)} f={f} minR={RI + 0.6} n={900} size={0.06} drift={0.01} />
      <PhoneHand f={f} shiver={shiver} lift={ip(f, [vib - 6, vib + 8], [0, 1])} draw={phoneScreen(f, at("Kein", 3) - 2, 100 - d * 0.008)} /></>);
    if (shiver) shake = 2.5;
  } else if (f < T.dich) {
    // «Alle zehn Meter … ein Bar mehr» — пустая бутылка на полозьях сминается
    hud = "press";
    const u = lin(f, [T.alle, T.dich], [0, 1]);
    const st = Math.floor(u * 5), fr = (u * 5) % 1;
    const crush = Math.min(0.95, (st + Math.min(1, fr / 0.12)) * 0.19);
    const B = S.clone().add(V(0.1, -1.12, 0.65));
    const cam = S.clone().add(V(1.3 - u * 0.9, -0.6 - u * 0.35, 1.9 - u * 0.5));
    scene = (<><Under depth={d} cam={cam} f={f} rays={0.3} /><hemisphereLight args={["#7fd0e6", "#000", 0.7]} />
      <Capsule pos={S} rotY={0} />
      <Bottle pos={B} rot={[0, 0, -Math.PI / 2]} crush={crush} />
      {[-0.08, 0.2].map((x) => <mesh key={x} position={[B.x + x, B.y, B.z]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.125 * (1 - crush * 0.5), 0.012, 6, 24]} /><meshStandardMaterial color="#e9b10f" /></mesh>)}
      <Cam pos={cam} look={B.clone().add(V(0.05, 0.05, 0))} fov={42} /></>);
  } else if (f < T.z200) {
    // «Dich schützt nur der Stahl» — камера скользит по болтам фланца и отъезжает
    hud = "press";
    const u = lin(f, [T.dich, T.z200], [0, 1]);
    const a = 0.6 + u * 1.1, r = 1.9 + Math.pow(u, 2) * 3.6;
    const cam = S.clone().add(V(Math.sin(a) * r, 0.25 + u * 1.2, Math.cos(a) * r));
    scene = (<><Under depth={d} cam={cam} f={f} rays={0.2} /><hemisphereLight args={["#6cc0d8", "#000", 0.6]} />
      <Capsule pos={S} rotY={0.2} rotX={0.05} />
      <Cam pos={cam} look={S.clone().add(V(Math.sin(a) * 0.9 * (1 - u), 0, Math.cos(a) * 0.9 * (1 - u)))} fov={44} /></>);
  } else if (f < T.schatten) {
    // «Zweihundert Meter. Die Dämmerzone.»
    hud = "depth";
    const u = lin(f, [T.z200, T.schatten], [0, 1]);
    const cam = S.clone().add(V(10 - u * 6, 3 - u * 1.8, 16 - u * 8));
    scene = (<><Under depth={d} cam={cam} f={f} /><hemisphereLight args={["#3d8fb0", "#000", 0.9]} /><Capsule pos={S} rotY={0.4 + u * 0.3} rotX={0.05} />
      <FishSchool center={S.clone().add(V(9 - u * 14, 1.5, 9))} f={f} n={90} R={2.2} dir={Math.PI} seed={21} color="#24404d" />
      <LanternFish center={S.clone().add(V(-4 + u * 3, -1.5, -3))} f={f} n={60} R={3.5} dir={0.2} />
      <Cam pos={cam} look={S} fov={46} /></>);
  } else if (f < T.wal) {
    // «Plötzlich: ein Schatten, größer als ein Bus» — снизу: над капсулой проходит огромный силуэт
    hud = "depth";
    const u = lin(f, [T.schatten, T.wal], [0, 1]);
    const cam = S.clone().add(V(0.5, -9, 5));
    scene = (<><Under depth={d} cam={cam} f={f} /><SurfaceFromBelow y={S.y + 70} o={0.5} t={t} /><hemisphereLight args={["#3c8fb0", "#000", 0.5]} />
      <Capsule pos={S} rotY={0.4} />
      <Whale pos={S.clone().add(V(-17 + u * 14, 7, -3))} yaw={0} swim={f * 0.12} />
      <Cam pos={cam} look={S.clone().add(V(-1, 8, -2))} fov={62} /></>);
  } else if (f < T.er) {
    // «Ein Pottwal» — сбоку: кит огромный, капсула крошечная
    hud = "depth";
    const u = lin(f, [T.wal, T.er], [0, 1]);
    const cam = S.clone().add(V(-4 + u, 0.8, 12));
    scene = (<><Under depth={d} cam={cam} f={f} /><hemisphereLight args={["#4a9fc0", "#050a10", 0.9]} /><directionalLight position={[2, 10, 6]} intensity={0.5} color="#8fd8ee" />
      <Capsule pos={S} rotY={0.5} />
      <Whale pos={S.clone().add(V(4 - u * 3.5, 1.2, -8))} yaw={Math.PI} swim={f * 0.12} />
      <Cam pos={cam} look={S.clone().add(V(1.5, 0.8, -3))} fov={52} /></>);
  } else if (f < T.und) {
    // «Er taucht über tausend Meter tief…» — кит уходит головой вниз в темноту
    hud = "depth";
    const u = lin(f, [T.er, T.und], [0, 1]);
    const W = S.clone().add(V(5 - u * 2, 4 - u * 14, -6 + u * 2));
    const cam = S.clone().add(V(-7, 8 - u * 5, 10));
    scene = (<><Under depth={d} cam={cam} f={f} /><hemisphereLight args={["#3f8fb0", "#050a10", 0.85]} /><directionalLight position={[2, 10, 6]} intensity={0.4} color="#8fd8ee" />
      <Capsule pos={S} rotY={0.5} />
      <Whale pos={W} yaw={Math.PI * 0.8} pitch={-0.35 - u * 0.75} swim={f * 0.14} />
      <Cam pos={cam} look={W.clone().lerp(S, 0.35)} fov={52} /></>);
  } else if (f < T.draussen) {
    // «…und hält dafür über eine Stunde die Luft an» — у самого иллюминатора: мимо проплывает глаз кита
    hud = "depth";
    const u = lin(f, [T.und, T.draussen], [0, 1]);
    const ex = 5 - u * 10; // глаз кита проходит мимо окна
    const W = S.clone().add(V(ex + 0.64, 0.95, 6.3));
    const cam = S.clone().add(V(-1.75, 0.55, -0.5));
    scene = (<><Under depth={d * 0.6} cam={cam} f={f} /><hemisphereLight args={["#5aa6c8", "#050a10", 1.0]} /><directionalLight position={[0, 4, -3]} intensity={2.4} color="#a6e4f4" />
      <Capsule pos={S} rotY={0} />
      <Whale pos={W} yaw={Math.PI} swim={f * 0.1} amp={0.3} />
      <Cam pos={cam} look={S.clone().add(V(0.4 - u * 0.8, 0.45, 4.5))} fov={52} /></>);
  } else if (f < T.drei) {
    // «Draußen blitzt etwas auf. Und noch etwas.» — живые вспышки освещают капсулу
    hud = "depth";
    const b1 = at("blitzt"), b2 = at("Und");
    const fl = (c: number) => (f < c ? 0 : f < c + 4 ? (f - c) / 4 : Math.max(0, 1 - (f - c - 4) / 22));
    const k1 = fl(b1), k2 = fl(b2);
    const P1 = S.clone().add(V(2.5, 1.2, 1.5)), P2 = S.clone().add(V(-2.8, -0.6, 2.2));
    const cam = S.clone().add(V(3.5 - lin(f, [T.draussen, T.drei], [0, 1.5]), 0.8, 7));
    const burst = (P: THREE.Vector3, k: number, seed: number) => k > 0 && (
      <group>
        <pointLight position={P} intensity={40 * k} distance={14} color="#62f0ff" />
        {Array.from({ length: 18 }, (_, i) => <sprite key={i} position={P.clone().add(V((hash(i, seed) - 0.5) * 2.4 * (1.2 - k * 0.2), (hash(i, seed + 1) - 0.5) * 2.4, (hash(i, seed + 2) - 0.5) * 2.4))} scale={0.3 + hash(i, seed + 3) * 0.5}><spriteMaterial map={glowTex()} color="#7ff6ff" transparent opacity={k} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></sprite>)}
      </group>
    );
    scene = (<><Under depth={d} cam={cam} f={f} /><Capsule pos={S} rotY={0.5} />
      {burst(P1, k1, 3)}{burst(P2, k2, 9)}
      <Cam pos={cam} look={S} fov={46} /></>);
  } else if (f < T.dann2) {
    // «Drei von vier Tieren hier unten können leuchten» — медузы, рыбки-фонарики, вспышки
    hud = "depth";
    const u = lin(f, [T.drei, T.dann2], [0, 1]);
    const a = -0.4 + u * 0.9;
    const cam = S.clone().add(V(Math.sin(a) * 10, 1.5 - u, Math.cos(a) * 10));
    scene = (<><Under depth={d} cam={cam} f={f} /><Capsule pos={S} rotY={0.5} />
      <Jelly p={S.clone().add(V(-3.5, 1.5, -2))} s={1.1} f={f} hue={0.52} ph={0.3} />
      <Jelly p={S.clone().add(V(4, -1, -4))} s={1.5} f={f} hue={0.82} ph={1.9} />
      <Jelly p={S.clone().add(V(1, 4.5, -7))} s={0.9} f={f} hue={0.4} ph={3.1} />
      <LanternFish center={S.clone().add(V(-5 + u * 6, -2.5, 1))} f={f} n={80} R={4} dir={0.1} />
      <Flashes cam={S} f={f} n={14} R={9} />
      <Cam pos={cam} look={S} fov={50} /></>);
  } else {
    // «Dann, bei tausend Metern, ist das letzte bisschen Sonne weg. Für immer.» — свет сверху гаснет, капсула проваливается мимо камеры во тьму
    hud = "depth";
    const S0 = V(0, -depthAt(T.dann2) - 1.5, 0);
    const k = f - T.dann2;
    const C = S0.clone().add(V(0, -k * 0.055 - Math.pow(Math.max(0, k - 90) / 30, 2) * 0.6, 0));
    const o = lin(f, [T.dann2, at("immer")], [0.4, 0]);
    const cam = S0.clone().add(V(2.4, -5, 3.2));
    const look = C.clone().add(V(0, lin(k, [0, 120, 200], [2.2, 0.6, -1.5]), 0));
    scene = (<><Under depth={d} cam={cam} f={f} /><SurfaceFromBelow y={S0.y + 45} o={o} t={t} /><hemisphereLight args={["#2d6f8a", "#000", 0.35 * (o / 0.4)]} />
      <Capsule pos={C} rotY={0.5 + k * 0.003} rotX={0.05} />
      <Cam pos={cam} look={look} fov={58} /></>);
  }

  const cuts = [T.dive + 12, T.cut, T.kugel, T.seil, ropeCut, T.wie, T.splash, T.sinkst, T.bis, T.nach, T.blau, T.handy, T.alle, T.dich, T.z200, T.schatten, T.wal, T.er, T.und, T.draussen, T.drei, T.dann2];
  const flash = Math.max(...cuts.map((c) => lin(f, [c - 4, c, c + 5], [0, 0.5, 0])));
  const tx = shake ? (Math.sin(f * 0.9) + Math.sin(f * 0.37) * 0.5) * shake * 0.7 : 0, ty = shake ? (Math.cos(f * 0.7) + Math.sin(f * 0.29) * 0.5) * shake * 0.7 : 0;
  const after = f >= T.splash;
  const N = P1_FRAMES;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${shake ? 1.03 : 1})` }}>
        {scene && !AUDIO_ONLY && <ThreeCanvas shadows width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 45, near: 0.05, far: 3000 }}>
          <Ready f={f}>{scene}</Ready>
        </ThreeCanvas>}
      </AbsoluteFill>
      {stock && !AUDIO_ONLY && (
        <Sequence from={stock.from} durationInFrames={stock.to - stock.from}>
          <AbsoluteFill style={{ transform: `scale(${lin(f, [stock.from, stock.to], [1.04, 1.14])})` }}>
            <OffthreadVideo src={staticFile(`tiefsee/stock/${stock.src}.mp4`)} startFrom={Math.round(stock.start * 30)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </AbsoluteFill>
        </Sequence>
      )}
      {f >= T.cut && f < T.kugel && (
        <>
          <Label x={1180} y={170} o={lin(f, [T.cut + 4, T.cut + 12], [0, 1])} color="#9fd3e6" size={40}>Meeresspiegel</Label>
          <Label x={1080} y={560} o={lin(f, [T.cut + 30, T.cut + 40], [0, 1])}>Mount Everest · 8.849 m</Label>
          <Label x={1080} y={300} o={lin(f, [T.cut + 44, T.cut + 52], [0, 1])} color="#FFD60A">+ 2.086 m Wasser darüber</Label>
          <Label x={720} y={950} o={lin(f, [T.cut + 4, T.cut + 12], [0, 1])} color="#FFD60A" size={40}>Challengertief · 10.935 m</Label>
        </>
      )}
      {f >= T.dive + 12 && f < T.cut && <Depth m={10935 * Math.pow(lin(f, [T.dive + 12, T.cut - 4], [0, 1]), 2.2)} o={1} />}
      {f >= T.kugel + 10 && f < T.fenster && <Label x={1250} y={520} o={lin(f, [T.kugel + 10, T.kugel + 18], [0, 1])} color="#FFD60A" size={64}>⌀ 2 m</Label>}
      {f >= T.luft && f < T.seil && (
        <div style={{ position: "absolute", left: 80, top: 420, fontFamily: "IceMont", color: "white", opacity: lin(f, [T.luft, T.luft + 8], [0, 1]), textShadow: "0 3px 14px rgba(0,0,0,0.75)" }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#7fe3ff" }}>O2 · LUFT</div>
          <div style={{ fontSize: 96, fontWeight: 900 }}>12:00:00</div>
        </div>
      )}
      {hud !== "none" && <Depth m={d} o={1} />}
      {hud === "press" && (
        <div style={{ position: "absolute", right: 80, top: 540, textAlign: "right", fontFamily: "IceMont", color: "white", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#7fe3ff" }}>DRUCK</div>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1 }}>{(1 + d / 10).toFixed(1).replace(".", ",")} bar</div>
        </div>
      )}
      {after && <HudTimer sec={d} />}
      {after && <BatteryHud appear={T.splash} pct={100 - d * 0.008} />}
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.5, pointerEvents: "none" }} />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "black", opacity: lin(f, [at("immer") + 10, at("immer") + 30], [0, 1]) }} />
      <Sequence from={LEAD}><Audio src={staticFile("tiefsee/p1/voice.mp3")} /></Sequence>
      <Audio src={staticFile("ameise/music/Lightless_Dawn.mp3")} volume={(x) => 0.2 * lin(x, [0, 20, N - 30, N], [0, 1, 1, 0])} />
      <Sequence from={0} durationInFrames={T.dive + 12}><Audio src={staticFile("ameise/sfx/wind.mp3")} volume={0.12} /></Sequence>
      <Sequence from={T.dive + 8} durationInFrames={40}><Audio src={staticFile("ameise/sfx/splash.mp3")} volume={0.25} /></Sequence>
      <Sequence from={T.dive + 12} durationInFrames={T.cut - T.dive - 12}><Audio src={staticFile("ameise/sfx/whoosh_deep.mp3")} volume={0.35} /></Sequence>
      <Sequence from={T.cut + 10} durationInFrames={60}><Audio src={staticFile("ameise/sfx/rumble.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.kugel} durationInFrames={T.wie - T.kugel}><Audio src={staticFile("ameise/sfx/wind.mp3")} volume={0.1} /></Sequence>
      <Sequence from={ropeCut - 1} durationInFrames={45}><Audio src={staticFile("ameise/sfx/thunder.mp3")} volume={(x) => 0.4 * lin(x, [0, 30, 45], [1, 0.6, 0])} /></Sequence>
      <Sequence from={ropeCut} durationInFrames={20}><Audio src={staticFile("ameise/sfx/whoosh.mp3")} volume={0.35} /></Sequence>
      <Sequence from={splashAt - 1} durationInFrames={50}><Audio src={staticFile("ameise/sfx/splash.mp3")} volume={0.5} /></Sequence>
      <Sequence from={splashAt + 6} durationInFrames={N - splashAt - 6}><Audio src={staticFile("tiefsee/sfx/uw_loop.mp3")} loop volume={(x) => 0.14 * lin(x, [0, 20], [0, 1])} /></Sequence>
      <Sequence from={T.sinkst} durationInFrames={T.nach - T.sinkst}><Audio src={staticFile("tiefsee/sfx/uw_move.mp3")} volume={0.12} /></Sequence>
      <Sequence from={at("vibriert") - 2} durationInFrames={30}><Audio src={staticFile("ameise/sfx/vibrate.mp3")} volume={0.4} /></Sequence>
      <Sequence from={at("Kein", 3) - 2} durationInFrames={30}><Audio src={staticFile("ameise/sfx/notif.mp3")} volume={0.3} /></Sequence>
      {[0, 1, 2, 3].map((i) => <Sequence key={"b" + i} from={T.alle + Math.round(((i + 1) / 5) * (T.dich - T.alle))} durationInFrames={40}><Audio src={staticFile("tiefsee/sfx/bottle.mp3")} volume={0.35} /></Sequence>)}
      <Sequence from={T.z200} durationInFrames={90}><Audio src={staticFile("tiefsee/sfx/sonar.mp3")} volume={0.25} /></Sequence>
      <Sequence from={T.schatten} durationInFrames={T.draussen - T.schatten}><Audio src={staticFile("tiefsee/sfx/whale_low.mp3")} volume={(x) => 0.5 * lin(x, [0, 15, T.draussen - T.schatten - 20, T.draussen - T.schatten], [0, 1, 1, 0])} /></Sequence>
      <Sequence from={T.dann2} durationInFrames={90}><Audio src={staticFile("tiefsee/sfx/sonar.mp3")} volume={0.2} /></Sequence>
    </AbsoluteFill>
  );
};
