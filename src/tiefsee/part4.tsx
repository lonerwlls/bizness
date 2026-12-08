// «Wie lange überlebst du im Marianengraben?» — ЧАСТЬ 4: ожидание, «Триест», холод, телефон гаснет, воздух кончается, ответ и табло. Рендер: --gl=swangle
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import { Cam, Ready, V, cl, ip, scr, Phone3D } from "../venus10/kit3d";
import { HudTimer } from "../eiszeit/parts";
import { BatteryHud } from "../eiszeit/kit";
import { Hand } from "../ameise/world";
import { VOICE } from "./voice4";
import { P1_FRAMES } from "./part1";
import { P2_FRAMES } from "./part2";
import { P3_FRAMES } from "./part3";
import { Capsule } from "./capsule3d";
import { SHEAVE, Rod } from "./ship3d";
import { Flashes, Snow, World } from "./probe";
import { Interior, RI, SnowOut } from "./sea";
import { Deep, InnerSeam, WindowFog, sm } from "./deep";
import { AmphiSwarm, AmphiWindow, Bag, SiltCloud, SiltFloor, Trieste } from "./bottom";
import { glowTex } from "./tex";

const AUDIO_ONLY = !!(getInputProps() as { audioOnly?: boolean }).audioOnly;
const LEAD = 6;
export const P4_FRAMES = Math.round((VOICE.dur + 2.5) * 30) + LEAD;
const at = (w: string, n = 1) => {
  let k = 0;
  for (const x of VOICE.words) if (x.w.replace(/[^\wäöüÄÖÜß-]/g, "") === w && ++k === n) return Math.round(x.t * 30) + LEAD;
  throw new Error("word " + w + " " + n);
};
const lin = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);
const s2f = (s: number) => Math.round(s * 30) + LEAD;
const key = (K: [number, number][], f: number) => lin(f, K.map((k) => s2f(k[0])), K.map((k) => k[1]));
const TK: [number, number][] = [[0, 11420], [26, 12600], [28.0, 21600], [40, 22500], [41.0, 36000], [47.5, 37000], [48.8, 43200], [55.5, 45000]];
const BK: [number, number][] = [[0, 16], [28, 9], [29.7, 3], [38.5, 3], [40.5, 0]];
const hz = RI * Math.cos(0.2);
const warm = new THREE.Color("#ffe2b0");
const FLOOR = -10937;
const C = V(0, FLOOR + 1.28, 0);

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
const HandCam: React.FC<{ side: 1 | -1; local: THREE.Vector3; rot: [number, number, number]; grip?: number; f: number; shiver?: number }> = ({ side, local, rot, grip = 0.2, f, shiver = 0 }) => {
  const { camera } = useThree();
  const p = camera.localToWorld(local.clone());
  const q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  return <group position={p} quaternion={q}><Hand side={side} grip={grip} f={f} shiver={shiver} /></group>;
};
const clock = (sec: number) => { const m = Math.floor(6 * 60 + 42 + sec / 60); return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const phoneLast = (f: number, t0: number, sec: number, pct: number, off: number) => (ctx: CanvasRenderingContext2D, W: number, H: number) => {
  scr.text(ctx, "Kein Netz", 26, 46, 22, "#fff", 700, "left");
  scr.text(ctx, `${Math.round(pct)} %`, W - 26, 46, 22, "#ff5a4a", 800, "right");
  scr.text(ctx, clock(sec), W / 2, 230, 110, "#fff", 800);
  scr.notif(ctx, W, 330, "Akku fast leer", `Noch ${Math.round(pct)} %`, ip(f, [t0 - 20, t0 - 10], [0, 1]), "!");
  scr.notif(ctx, W, 460, "Bildschirmzeit", "Heute: 6 Stunden", ip(f, [t0, t0 + 10], [0, 1]), "⏱");
  if (off > 0) { ctx.globalAlpha = off; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

export const Part4: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const T = {
    neun: at("Neunzehnhundertsechzig") - 3, nach: at("Nach") - 3, du: at("Du") - 3, und: at("Und") - 3, in: at("In") - 3, zittern: at("Zittern") - 3, also: at("Also") - 3,
    sechs: at("Sechs") - 3, das: at("Das") - 3, letzte: at("Letzte") - 3, bild: at("Bildschirmzeit"), diesmal: at("Diesmal") - 3, dann: at("Dann") - 3, schwarz: at("schwarz"),
    zehn: at("Zehn") - 3, die: at("Die") - 3, zwoelf: at("Zwölf") - 3, sauer: at("Sauerstoffanzeige") - 3, null: at("null"), lampe: at("Lampe") - 3, dann2: at("Dann", 2) - 3, dunkel: at("dunkel"),
    wie: at("Wie") - 3, drei: at("Drei") - 3, und2: at("Und", 2) - 3, ohne: at("Ohne") - 3, wie2: at("Wie", 2) - 3, schreib: at("Schreib") - 3, abo: at("abonnier") - 3,
  };
  const N = P4_FRAMES;
  const sec = key(TK, f), pct = key(BK, f);
  const stopped = f >= T.dunkel;
  let scene: React.ReactNode = null;
  let shake = 0, sepia = 0, blur = 0, dark = 0;
  const outside = (cam: THREE.Vector3, far = 22, cold = 0) => (<><Deep far={far} cold={cold} /><directionalLight position={[-3, 5, -4]} intensity={0.9} color="#6f9fb8" /><directionalLight position={[4, 1, 3]} intensity={0.15} color="#9fb8c8" />
    <pointLight position={cam.clone().add(V(0.3, 0.6, 0))} intensity={5} distance={14} decay={1.4} color="#e8eef0" /><Snow cam={cam} n={500} size={0.04} color="#3c474c" /><Flashes cam={cam} f={f} n={8} R={14} /></>);
  const inside = (extra: React.ReactNode, o: { lamp?: number; o2?: number; fog?: number } = {}) => {
    const lamp = o.lamp ?? 0.8;
    return (<>
      <color attach="background" args={["#020507"]} />
      <Interior light={new THREE.Color("#1a2a33")} li={0.05} depthV={0.995} o2V={o.o2 ?? 0.7} lamp={lamp} />
      <InnerSeam />
      <hemisphereLight args={["#3a4650", "#000000", 0.28 * lamp + 0.02]} />
      <SnowOut c={V(0, 0, 0)} f={f} minR={RI + 0.6} n={500} size={0.07} drift={-0.003} color={"#" + new THREE.Color("#0b1013").lerp(warm, 0.9 * lamp).getHexString()} />
      <sprite position={[0, -0.6, hz + 3]} scale={6}><spriteMaterial map={glowTex()} color="#ffd9a0" transparent opacity={0.22 * lamp} depthWrite={false} fog={false} /></sprite>
      <WindowFog fog={o.fog ?? 0.35} />
      {extra}
    </>);
  };
  const floor = <SiltFloor y={FLOOR} />;
  const bag = <Bag pos={V(0.9, FLOOR + 0.02, 6.2)} rotY={0.6} f={f} />;

  if (f < T.neun) {
    // «Jetzt heißt es warten» — капсула одна на дне, медленный облёт
    const u = lin(f, [0, T.neun], [0, 1]);
    const a = 2.2 + u * 0.5;
    const cam = V(Math.sin(a) * 6, FLOOR + 1.5 + u * 0.5, Math.cos(a) * 6);
    scene = (<>{outside(cam, 26, 0.12)}{floor}{bag}<Capsule pos={C} rotY={0.1} lamp={1} beam={1} />
      <AmphiSwarm c={V(0, 0, 0)} y={FLOOR} f={f + 600} t0={0} n={300} />
      <Cam pos={cam} look={C.clone().add(V(0, -0.4, 0))} fov={48} /></>);
  } else if (f < T.du) {
    // «1960 … Trieste. Nach zwanzig Minuten warfen sie Ballast ab und stiegen auf.» — воспоминание в сепии
    sepia = 1;
    const land = T.neun + 45, drop = T.nach + 12;
    // сначала опускается и садится (облако ила), после сброса дроби — всё быстрее вверх
    const rise = (x: number) => x < land ? Math.pow((land - x) / 45, 2) * 3.5 : Math.pow(Math.max(0, (x - drop - 12) / 30), 2) * 1.6;
    const P = V(-2, FLOOR + 4.6, -14);
    const u = lin(f, [T.neun, T.du], [0, 1]);
    const ang = -0.75 + u * 1.3;
    const cam = P.clone().add(V(Math.sin(ang) * 11, -3.2 + u * 1.5, Math.cos(ang) * 11));
    scene = (<>{outside(cam, 40, 0.3)}{floor}
      <Trieste pos={P} rotY={0.5} f={f} t0={drop} rise={rise} />
      <SiltCloud c={V(P.x, FLOOR, P.z)} f={f} t0={land - 6} n={70} />
      <pointLight position={P.clone().add(V(0, -2.5, 5))} intensity={6} distance={14} color="#e8dcc8" />
      <Cam pos={cam} look={P.clone().add(V(0, -1.6 + rise(f) * 0.75, 0))} fov={50} /></>);
  } else if (f < T.und) {
    // «Du hast keinen Ballast» — наша капсула стоит, «Триест» далеко наверху уходит
    const u = lin(f, [T.du, T.und], [0, 1]);
    const cam = V(1.8 - u * 0.4, FLOOR + 0.5, 3.2 - u * 0.4);
    scene = (<>{outside(cam, 26, 0.12)}{floor}<Capsule pos={C} rotY={0.4} lamp={1} beam={1} />
      <pointLight position={V(1.2, FLOOR + 0.4, 2)} intensity={4} distance={4} color="#ffe6c0" />
      <Cam pos={cam} look={C.clone().add(V(0, -1.0, 0))} fov={46} /></>);
  } else if (f < T.in) {
    // «…kein Rettungsschiff … holt eine Kugel ohne Seil aus elf Kilometern Tiefe» — наверху корабль и обрывок троса
    const SX = SHEAVE.x, TOP = 9.85;
    const sw = Math.sin(t * 1.3) * 0.6;
    const k = sm(T.und, T.in, f);
    const cam = V(SX - 3 - k * 21, 8.5 - k * 2 + Math.sin(t * 0.8) * 0.2, 5 + k * 18);
    scene = (<><World f={f + 900}><Rod a={V(SX, TOP, 0)} b={V(SX + sw, TOP - 2.6, 0.2 + Math.cos(t * 1.1) * 0.3)} r={0.06} color="#202020" metal={0.6} seg={8} /></World>
      <Cam pos={cam} look={V(SX + sw * 0.5, TOP - 1.8, 0.2).lerp(V(SX + 4, 4, 0), k)} fov={44} /></>);
  } else if (f < T.zittern) {
    // «In der Kugel sind es noch sechs Grad» — изморозь-туман на стекле, дыхание
    const u = lin(f, [T.in, T.zittern], [0, 1]);
    scene = inside(<>
      <Cam pos={V(0.05, 0.05 + Math.sin(t * 1.1) * 0.01, 0.4 + u * 0.4)} look={V(0, -0.05, RI)} fov={54} />
    </>, { fog: 0.5 + u * 0.3 });
  } else if (f < T.also) {
    // «Zittern kostet Sauerstoff» — руки дрожат
    scene = inside(<>
      <Cam pos={V(0.02, 0.05 + Math.sin(f * 1.9) * 0.004, -0.4)} look={V(0, -0.4, RI)} fov={60} />
      <HandCam side={1} local={V(-0.22, -0.5, -1.0)} rot={[1.1, 0.2, -1.2]} grip={0.5} f={f} shiver={1} />
      <HandCam side={-1} local={V(0.22, -0.52, -1.0)} rot={[1.1, -0.2, 1.2]} grip={0.5} f={f} shiver={1} />
    </>, { fog: 0.8 });
  } else if (f < T.sechs) {
    // «Also: nicht bewegen. Ruhig atmen.» — медленное дыхание: камера плавно поднимается и опускается
    const br = Math.sin((f - T.also) / 30 * 1.4);
    scene = inside(<>
      <Cam pos={V(0.0, 0.02 + br * 0.03, -0.2 + br * 0.015)} look={V(lin(f, [T.also, T.sechs], [-0.7, 0.5]), -0.15 + br * 0.04, RI)} fov={lin(f, [T.also, T.sechs], [60, 50])} />
      <HandCam side={1} local={V(-0.3, -0.75, -1.0)} rot={[1.4, 0.2, -0.6]} grip={0.6} f={f} />
    </>, { fog: 0.8 });
  } else if (f < T.das) {
    // «Sechs Stunden» — ускоренное время: рачки снуют по окну
    const u = lin(f, [T.sechs, T.das], [0, 1]);
    scene = inside(<>
      <Cam pos={V(0.02, 0.0, 1.0 + u * 0.3)} look={V(0, 0, RI)} fov={52} />
      <AmphiWindow f={(f - T.sechs) * 8 + 200} t0={0} n={110} />
      <pointLight position={[0, 0.3, hz + 1.2]} intensity={3} distance={2} color="#fff0d8" />
    </>, { fog: 0.4 });
  } else if (f < T.zehn) {
    // телефон: 3 %, «Bildschirmzeit heute – sechs Stunden», «Diesmal schimpft niemand», экран гаснет
    const off = sm(T.schwarz - 4, T.schwarz + 12, f);
    const near = 0.45 * sm(T.das + 10, T.letzte, f) + 0.55 * sm(T.letzte, T.bild + 10, f);
    const lower = sm(T.schwarz + 4, T.schwarz + 28, f);
    scene = inside(<>
      <Cam pos={V(0.1 + Math.sin(t * 0.6) * 0.06 - lower * 0.1, 0.2 + Math.sin(t * 0.9) * 0.015, -0.6 + near * 0.06)} look={V(0.3 + Math.sin(t * 0.35) * 0.12 - lower * 0.25, lin(f, [T.das, T.das + 20], [0, -0.7]) * (1 - lower) + lower * 0.05, RI)} fov={56 - lower * 4} />
      <pointLight position={[0.4, -0.2, 0.2]} intensity={1.6 * (1 - off * 0.8)} distance={3} color="#cfe0ff" />
      <PhoneHand f={f} lift={ip(f, [T.das - 4, T.das + 10], [0, 1]) * (1 - lower)} near={near * (1 - lower)} draw={phoneLast(f, T.bild, sec, pct, off)} />
    </>, { fog: 0.45, lamp: 0.75 });
  } else if (f < T.zwoelf) {
    // «Zehn Stunden. Die Luft wird dick. Kopfschmerzen, Herzrasen…» — всё плывёт
    const u = lin(f, [T.zehn, T.zwoelf], [0, 1]);
    blur = sm(T.die, T.zwoelf, f) * (2.5 + Math.sin(f * 0.21) * 1.5);
    dark = u * 0.35;
    const sway = Math.sin(f * 0.045) * 0.15 * (0.3 + u);
    const toG = sm(0.55, 1, u) * 0.8;
    scene = inside(<>
      <Cam pos={V(sway, 0.02 - u * 0.18 + Math.sin(f * 0.05) * 0.04 * u, -0.3)} look={V(sway * 3, -0.2 - u * 0.3, RI).lerp(V(-1.416, -0.73, 1.326), toG)} fov={56 - u * 8} roll={sway * 0.8} />
    </>, { fog: 0.7, lamp: 0.7 - u * 0.15, o2: lin(f, [T.zehn, T.zwoelf], [0.17, 0.02]) });
  } else if (f < T.lampe) {
    // «Zwölf Stunden. Die Sauerstoffanzeige steht auf null.»
    const G = V(-1.416, -0.73, 1.326), nrm = V(0.63, 0, -0.78);
    const u = lin(f, [T.zwoelf, T.lampe], [0, 1]);
    blur = 2 + Math.sin(f * 0.2) * 1;
    dark = 0.35 + u * 0.1;
    scene = inside(<>
      <Cam pos={G.clone().add(nrm.clone().multiplyScalar(1.0 - u * 0.45)).add(V(0.05 + Math.sin(u * 2.2) * 0.25, 0.25 - u * 0.12, 0))} look={G} fov={46} />
      <pointLight position={G.clone().add(V(0.6, 0.4, -0.6))} intensity={0.9} distance={2} color="#ffe2b0" />
    </>, { fog: 0.7, lamp: 0.55, o2: lin(f, [T.zwoelf, T.null], [0.02, 0]) });
  } else if (f < T.wie) {
    // «Die Lampe wird schwächer. Dann ist es dunkel.» — снаружи: прожекторы мигают и гаснут
    const fl = f < T.dann2 ? 0.75 - 0.35 * sm(T.lampe, T.dann2, f) + (Math.sin(f * 1.7) > 0.7 ? -0.25 : 0) : Math.max(0, 0.4 * (1 - sm(T.dann2, T.dunkel + 4, f)));
    const lamp = Math.max(0, fl);
    const u = lin(f, [T.lampe, T.wie], [0, 1]);
    const cam = V(3.6 + u * 1.5, FLOOR + 1.2 + u * 1.5, 4.8 + u * 2);
    scene = (<><Deep far={22} /><Snow cam={cam} n={300} size={0.04} color="#1c2226" />{floor}{bag}
      <Capsule pos={C} rotY={0.3} lamp={lamp} beam={lamp} />
      <pointLight position={V(1.2, FLOOR + 1.6, 2.5)} intensity={10 * lamp} distance={9} color="#ffe6c0" />
      <directionalLight position={[-3, 5, -4]} intensity={0.5 * lamp} color="#6f9fb8" />
      {f > T.dunkel + 10 && <Flashes cam={C.clone().add(V(0, 1.5, -5))} f={f} n={5} R={3.5} />}
      <Cam pos={cam} look={C.clone().add(V(0, -0.4, 0))} fov={48} /></>);
  } else if (f < T.und2) {
    // «Wie lange überlebst du…? Drei Stunden Fall und etwa neuneinhalb am Grund» — темнота, светятся только рачки-«призраки»
    const u = lin(f, [T.wie, T.und2], [0, 1]);
    const cam = V(Math.sin(u) * 4, FLOOR + 2.5, 5);
    scene = (<><Deep far={18} amb={0.02} /><Flashes cam={C.clone().add(V(0, 1.5, -5))} f={f} n={10} R={3.5} />
      <Capsule pos={C} rotY={0.3} />
      <directionalLight position={[-3, 5, -4]} intensity={0.25} color="#5a7a90" />
      <Cam pos={cam} look={C} fov={46} /></>);
    dark = 0.25;
  } else {
    // «Und der Flohkrebs…» — бокоплав крупно у окна, потом табло и подписка
    const u = lin(f, [T.und2, N], [0, 1]);
    scene = (<><color attach="background" args={["#020406"]} />
      <hemisphereLight args={["#6a8aa0", "#000000", 0.5]} />
      <pointLight position={[0.3, 0.4, hz + 1.0]} intensity={2.5} distance={2.5} color="#cfe6ff" />
      <AmphiWindow f={f} t0={T.und2 - 120} n={45} loop />
      <Cam pos={V(0.15 - u * 0.3 + Math.sin(t * 0.3) * 0.05, 0.05 + Math.sin(t * 0.23) * 0.06, hz - 0.15 - u * 0.25)} look={V(Math.sin(t * 0.2) * 0.08, 0, hz + 0.56)} fov={40} roll={Math.sin(t * 0.17) * 0.06} /></>);
    blur = sm(T.ohne + 20, T.wie2, f) * 2;
    dark = sm(T.ohne + 20, T.wie2, f) * 0.3;
  }

  const cuts = [T.neun, T.du, T.und, T.in, T.zittern, T.also, T.sechs, T.das, T.zehn, T.zwoelf, T.lampe, T.wie, T.und2];
  const flash = Math.max(...cuts.map((c) => lin(f, [c - 4, c, c + 5], [0, 0.3, 0])));
  const tx = shake ? Math.sin(f * 0.9) * shake : 0, ty = shake ? Math.cos(f * 0.7) * shake : 0;
  const filt = [sepia ? "sepia(0.85) saturate(0.7) contrast(1.05)" : "", blur ? `blur(${blur.toFixed(2)}px)` : ""].join(" ").trim();
  // ответ: полоса времени (3 ч падения + 9,5 ч на дне)
  const tl = f >= T.drei && f < T.und2;
  const tlA = sm(T.drei, T.drei + 20, f), tlB = sm(at("neuneinhalb") - 6, at("neuneinhalb") + 24, f);
  // табло «ты против местного»
  const board = f >= at("Flohkrebs") - 6;
  const bo = sm(at("Flohkrebs") - 6, at("Flohkrebs") + 8, f);
  const cta = sm(T.abo, T.abo + 12, f);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px)`, filter: filt || undefined }}>
        {scene && !AUDIO_ONLY && <ThreeCanvas shadows width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 45, near: 0.01, far: 3000 }}>
          <Ready f={f}>{scene}</Ready>
        </ThreeCanvas>}
      </AbsoluteFill>
      {sepia > 0 && <div style={{ position: "absolute", left: 80, top: 860, fontFamily: "IceMont", fontWeight: 900, fontSize: 90, color: "#f3e2c0", textShadow: "0 4px 20px rgba(0,0,0,0.7)", opacity: sm(T.neun, T.neun + 10, f) }}>1960 · Trieste</div>}
      {f >= T.in && f < T.zittern && (
        <div style={{ position: "absolute", right: 80, top: 380, textAlign: "right", fontFamily: "IceMont", color: "white", textShadow: "0 4px 20px rgba(0,0,0,0.6)", opacity: sm(T.in, T.in + 8, f) }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#7fe3ff" }}>IN DER KUGEL</div>
          <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1 }}>6 °C</div>
        </div>
      )}
      <AbsoluteFill style={{ background: "#000", opacity: dark, pointerEvents: "none" }} />
      {tl && (
        <div style={{ position: "absolute", left: 260, top: 420, width: 1400, fontFamily: "IceMont", color: "white", textShadow: "0 3px 14px rgba(0,0,0,0.8)" }}>
          <div style={{ position: "relative", height: 90, borderRadius: 18, border: "5px solid rgba(255,255,255,0.9)", overflow: "hidden", background: "rgba(0,0,0,0.5)" }}>
            <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${(3 / 12.5) * 100 * tlA}%`, background: "#2f8fc4" }} />
            <div style={{ position: "absolute", left: `${(3 / 12.5) * 100}%`, top: 0, height: "100%", width: `${(9.5 / 12.5) * 100 * tlB}%`, background: "#FFD60A" }} />
          </div>
          <div style={{ position: "absolute", left: 0, top: 110, fontSize: 44, fontWeight: 900, color: "#7fd0ff", opacity: tlA }}>3 h Fall</div>
          <div style={{ position: "absolute", left: 600, top: 110, fontSize: 44, fontWeight: 900, color: "#FFD60A", opacity: tlB }}>≈ 9,5 h am Grund</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: -150, textAlign: "center", fontSize: 110, fontWeight: 900, opacity: sm(at("Zusammen") - 4, at("Zusammen") + 10, f) }}>≈ 12,5 Stunden</div>
        </div>
      )}
      {board && (
        <div style={{ position: "absolute", left: 360, top: 250 - (1 - bo) * 40, width: 1200, opacity: bo, fontFamily: "IceMont", color: "white" }}>
          <div style={{ background: "rgba(10,14,20,0.92)", border: "6px solid #FFD60A", borderRadius: 30, padding: "34px 54px", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
            <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 10, color: "#FFD60A", textAlign: "center" }}>ÜBERLEBT</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 24 }}>
              <div style={{ fontSize: 64, fontWeight: 900 }}>Du</div>
              <div style={{ fontSize: 72, fontWeight: 900, color: "#FFD60A" }}>12,5 Stunden</div>
            </div>
            <div style={{ height: 4, background: "rgba(255,255,255,0.2)", margin: "18px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", opacity: sm(at("verbringt") - 4, at("verbringt") + 8, f) }}>
              <div style={{ fontSize: 64, fontWeight: 900 }}>Flohkrebs</div>
              <div style={{ fontSize: 72, fontWeight: 900, color: "#7fe3ff" }}>sein ganzes Leben</div>
            </div>
          </div>
        </div>
      )}
      {cta > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, opacity: cta, transform: `scale(${0.9 + cta * 0.1})`, fontFamily: "IceMont" }}>
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="56" fill="#000" stroke="#FFD60A" strokeWidth="7" />
            <circle cx="60" cy="66" r="30" fill="none" stroke="#FFD60A" strokeWidth="7" />
            <rect x="52" y="22" width="16" height="10" rx="3" fill="#FFD60A" />
            <line x1="60" y1="66" x2={60 + Math.sin(f * 0.2) * 20} y2={66 - Math.cos(f * 0.2) * 20} stroke="#FFD60A" strokeWidth="6" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 66, fontWeight: 900, color: "white" }}>Überlebenstimer</div>
          <div style={{ background: "#FFD60A", color: "#000", fontSize: 44, fontWeight: 900, padding: "16px 36px", borderRadius: 20 }}>ABONNIEREN</div>
        </div>
      )}
      {f >= T.schreib && f < T.abo + 4 && <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center", fontFamily: "IceMont", fontWeight: 900, fontSize: 64, color: "white", textShadow: "0 3px 14px rgba(0,0,0,0.8)", opacity: sm(T.schreib, T.schreib + 8, f) * (1 - sm(T.abo - 4, T.abo + 4, f)) }}>💬 Wie lange hättest du durchgehalten?</div>}
      <HudTimer sec={stopped ? 45000 : sec} stopped={stopped} />
      <BatteryHud appear={-30} pct={pct} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.3, pointerEvents: "none" }} />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "black", opacity: lin(f, [0, 8, N - 20, N - 2], [1, 0, 0, 1]) }} />
      <Sequence from={LEAD}><Audio src={staticFile("tiefsee/p4/voice.mp3")} /></Sequence>
      <Audio src={staticFile("ameise/music/Lightless_Dawn.mp3")} startFrom={P1_FRAMES + P2_FRAMES + P3_FRAMES} volume={(x) => 0.2 * lin(x, [0, 15, T.lampe, T.dunkel, T.wie + 30, N - 40, N], [0, 1, 1, 0.5, 1, 1, 0])} />
      <Audio src={staticFile("tiefsee/sfx/uw_loop.mp3")} loop volume={(x) => 0.11 * lin(x, [0, 20, T.dunkel, T.dunkel + 30], [0, 1, 1, 0.4])} />
      <Sequence from={T.nach + 18} durationInFrames={90}><Audio src={staticFile("ameise/sfx/rain_low.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.und} durationInFrames={T.in - T.und}><Audio src={staticFile("ameise/sfx/wind.mp3")} volume={0.15} /></Sequence>
      <Sequence from={T.zittern} durationInFrames={T.sechs - T.zittern}><Audio src={staticFile("ameise/sfx/breath_long.mp3")} volume={0.4} /></Sequence>
      <Sequence from={T.das - 2} durationInFrames={30}><Audio src={staticFile("ameise/sfx/vibrate.mp3")} volume={0.35} /></Sequence>
      <Sequence from={T.bild} durationInFrames={30}><Audio src={staticFile("ameise/sfx/notif.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.zehn} durationInFrames={T.lampe - T.zehn}><Audio src={staticFile("ameise/sfx/heart.mp3")} loop volume={(x) => 0.45 * lin(x, [0, 20], [0, 1])} /></Sequence>
      <Sequence from={T.die} durationInFrames={T.lampe - T.die}><Audio src={staticFile("ameise/sfx/breath.mp3")} volume={0.3} /></Sequence>
      <Sequence from={T.dunkel - 2} durationInFrames={20}><Audio src={staticFile("tiefsee/sfx/switch.mp3")} volume={0.5} /></Sequence>
      <Sequence from={T.wie} durationInFrames={90}><Audio src={staticFile("tiefsee/sfx/sonar.mp3")} volume={0.2} /></Sequence>
      <Sequence from={at("Flohkrebs") - 6} durationInFrames={30}><Audio src={staticFile("ameise/sfx/notif.mp3")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};
