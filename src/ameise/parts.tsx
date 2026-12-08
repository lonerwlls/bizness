// «Ameisengröße» — части AM1…AM6. 1 единица = 1 мм. Герой ростом 5 мм, глаза на 4,5 мм.
import React from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import { scr } from "../venus10/kit3d";
import { TextPanel } from "../venus10/props3d";
import { AmShell, Shot, Snd, stepSounds } from "./shell";
import { ATS, FRAMES, OFF, STORY, batteryAt } from "./timeline";
import { Blade, Bone, Crumb, Dew, Leaf, glowTex as glow, Eye, FPHands, Feet, GardenBig, Grains, Grass, Ground, Light, Motes, Ruler, Sky, SunBeam, V, Walk, bladePoint, cl, hash, soilTex, walkCam } from "./world";
import { AcidSpray, Ant, AntArmy, Blackbird, Flood, GiantShoe, Rain, RainStreaks, Rodent, Spider, rainImpacts } from "./creatures";

const sm = (t: number) => t * t * (3 - 2 * t);
export const ip = (f: number, a: number[], b: number[]) => interpolate(f, a, b, { ...cl, easing: sm });
const lin = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);
const K_ANT = 2.86; // масштаб рук/ног героя ростом 5 мм
const K_MAN = 1000; // масштаб в человеческом росте

// Поляна: свободное место вокруг героя и тропинка на север (−z)
export const pathX = (z: number) => (z > -100 ? 0 : Math.sin((z + 100) / 40) * 6);
const CLEAR = (x: number, z: number) => x * x + z * z < 9 * 9 || (Math.abs(x - pathX(z)) < 5 && z < 0 && z > -320);

// ---------- экраны телефона ----------
// Часы на телефоне: 07:16 + прошедшее сюжетное время
const clockAt = (g: number) => {
  let i = 0; while (i + 1 < OFF.length && g >= OFF[i + 1]) i++;
  const st = STORY[i]; const sec = st ? interpolate(g - OFF[i], [0, FRAMES[i]], st, cl) : 0;
  const m = 7 * 60 + 16 + Math.floor(sec / 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const phoneTop = (ctx: CanvasRenderingContext2D, W: number, g: number, net = true) => {
  scr.text(ctx, net ? "Telekom  ▂▄▆█" : "Kein Netz", 26, 46, 22, "#fff", 700, "left");
  const pct = Math.round(batteryAt(g));
  scr.text(ctx, `${pct} %`, W - 26, 46, 22, pct <= 20 ? "#ff5a5a" : "#fff", 800, "right");
};
export const homeScreen = (g: number, time = "07:14") => (ctx: CanvasRenderingContext2D, W: number) => {
  phoneTop(ctx, W, g);
  scr.text(ctx, time, W / 2, 230, 110, "#fff", 800);
  scr.text(ctx, "Sonntag, 14. Juli", W / 2, 285, 26, "#dfe8ff", 600);
  ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.beginPath(); ctx.roundRect(30, 340, W - 60, 150, 26); ctx.fill();
  scr.text(ctx, "☀", 95, 445, 70, "#ffd60a", 800);
  scr.text(ctx, "22°", 160, 425, 56, "#fff", 800, "left");
  scr.text(ctx, "Sonnig · Garten", 160, 462, 22, "#dfe8ff", 600, "left");
};
export const noNetScreen = (g: number, f: number, t1: number, t2?: number) => (ctx: CanvasRenderingContext2D, W: number) => {
  phoneTop(ctx, W, g, false);
  scr.text(ctx, "07:16", W / 2, 230, 110, "#fff", 800);
  scr.notif(ctx, W, 320, "Kein Netz", "Netzsuche … 0 Sendemasten", ip(f, [t1, t1 + 10], [0, 1]), "✕");
  if (t2 !== undefined) scr.notif(ctx, W, 450, "Antenne", "Größe: 0,0004 mm", ip(f, [t2, t2 + 10], [0, 1]), "!");
};
export const msgScreen = (g: number, f: number, t1: number, title: string, body: string, icon = "!", net = false, t2?: number, title2?: string, body2?: string) => (ctx: CanvasRenderingContext2D, W: number) => {
  phoneTop(ctx, W, g, net);
  scr.text(ctx, clockAt(g), W / 2, 200, 96, "#fff", 800);
  scr.notif(ctx, W, 300, title, body, ip(f, [t1, t1 + 10], [0, 1]), icon);
  if (t2 !== undefined && title2) scr.notif(ctx, W, 430, title2, body2 ?? "", ip(f, [t2, t2 + 10], [0, 1]), "!");
};

// ---------- общий «мир муравья» ----------
export const AntWorld: React.FC<{ f: number; eye: THREE.Vector3; mood?: "morning" | "grey" | "storm" | "dusk"; dim?: number; wind?: number; wet?: number; grains?: boolean; seed?: number; clear?: (x: number, z: number) => boolean; fogFar?: number; ck?: string; children?: React.ReactNode }> = ({ f, eye, mood = "morning", dim = 1, wind = 1, wet = 0, grains = true, seed = 1, clear = CLEAR, fogFar, ck = "c", children }) => (
  <>
    <Sky eye={eye} mood={mood} />
    <Light eye={Math.max(4.5, eye.y)} mood={mood} dim={dim} fogFar={fogFar} />
    <Ground wet={wet} />
    <Grass f={f} seed={seed} clear={clear} wind={wind} ck={ck} eye={eye} />
    {(eye.y > 40 || (fogFar ?? 0) > 420) && <Grass f={f} seed={seed + 40} R={1500} n={45000} clear={(x, z) => x * x + z * z < 425 * 425 || clear(x, z)} wind={wind} ck={ck} eye={eye} />}
    {grains && <Grains seed={3} R={160} n={1400} ck={ck} clear={(x, z) => x * x + z * z < 2.5 * 2.5 || (Math.abs(x - pathX(z)) < 2.5 && z < 0 && z > -320) || (ck !== "c" && clear(x, z))} />}
    {children}
  </>
);

// Капли росы на нескольких травинках поляны (человеческий масштаб и макро)
const DEW_BLADES = Array.from({ length: 7 }, (_, i) => ({ pos: V(-30 + i * 11 + hash(i, 1) * 6, 0, -40 - hash(i, 2) * 30), h: 70 + hash(i, 3) * 50, w: 4 + hash(i, 4) * 2, rot: (hash(i, 5) - 0.5) * 1.2 }));
const DewBlades: React.FC<{ f: number }> = ({ f }) => (
  <>
    {DEW_BLADES.map((b, i) => (
      <group key={i}>
        <Blade pos={b.pos} h={b.h} w={b.w} rot={b.rot} />
        {[0.35, 0.55, 0.78].map((t, k) => <Dew key={k} pos={bladePoint(b.pos, b.h, b.rot, t, 1.6 + k * 0.3)} r={2 + hash(i, k + 7) * 1.6} f={f} wob={0.02} />)}
      </group>
    ))}
  </>
);

// =========================== ЧАСТЬ 1 ===========================
export const AM1: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[0];
  const T = {
    garten: at("Garten") - 4, tau: at("Tau") - 4, handy: at("Handy") - 6, schwind: at("schwindelig") - 4, boden: at("Boden") - 4, nein: at("Nein") - 2,
    kleiner: at("kleiner") - 6, fuenf: at("fünf") - 4, ameise: at("Ameise") - 8, kleidung: at("Kleidung") - 4, handy2: at("Handy", 2) - 4, netz: at("Kein", 1),
    antenne: at("Antenne"), staub: at("Staubkorn") - 6, rasen: at("Rasen") - 4, halm: at("Grashalm") - 4, haus: at("zehnstöckiges"), uhr: at("Uhr") - 4, laeuft: at("läuft"),
  };
  const shrinkEnd = at("Himmel") + 6;
  const shots: Shot[] = [
    // 1. обычный сад, человеческий рост, медленный поворот головы
    { from: 0, render: (f) => {
      const yaw = lin(f, [0, T.garten], [-0.35, 0.15]);
      const pos = V(Math.sin(f / 40) * 8, 1650 + Math.sin(f / 16) * 6, 900);
      return (<><AntWorld f={f} eye={pos}><GardenBig /></AntWorld><Eye pos={pos} look={pos.clone().add(V(Math.sin(yaw) * 1000, -420, -Math.cos(yaw) * 1000))} fov={60} /></>);
    } },
    // 2. взгляд вниз на мокрую траву, присел
    { from: T.garten, render: (f) => {
      const h = ip(f, [T.garten, T.tau], [1100, 380]);
      const pos = V(0, h, 260 - (f - T.garten) * 1.2);
      return (<><AntWorld f={f} eye={pos}><GardenBig /><DewBlades f={f} /></AntWorld><Eye pos={pos} look={V(0, 0, -60)} fov={55} /></>);
    } },
    // 3. макро: капли росы на травинке
    { from: T.tau, flash: "none", render: (f) => {
      const u = (f - T.tau) / 75;
      const b = DEW_BLADES[3], tg = bladePoint(b.pos, b.h, b.rot, 0.55, 1.6);
      const pos = tg.clone().add(V(-9 + u * 8, 3 + u * 2, 16));
      return (<><AntWorld f={f} eye={V(0, 60, 0)}><DewBlades f={f} /><SunBeam from={V(60, 160, -120)} to={V(-20, 0, -40)} w={18} o={0.12} /></AntWorld><Eye pos={pos} look={tg} fov={38} /></>);
    } },
    // 4–5. смотришь на телефон → кружится голова
    { from: T.handy, render: (f) => {
      const g = OFF[0] + f;
      const pos = V(0, 1650, 900);
      const dizzy = lin(f, [T.schwind, T.boden], [0, 1]);
      const roll = Math.sin(f / 6) * 0.08 * dizzy;
      return (<><AntWorld f={f} eye={pos}><GardenBig /></AntWorld><Eye pos={pos} look={pos.clone().add(V(Math.sin(f / 9) * 120 * dizzy, -620 - dizzy * 200, -1000))} fov={60} roll={roll} /><FPHands f={f} k={K_MAN} up={ip(f, [T.handy, T.handy + 20], [0, 1]) - dizzy * 0.4} left={0} phone={homeScreen(g)} shiver={dizzy} /></>);
    }, blur: (f) => lin(f, [T.schwind, T.boden], [0, 5]) },
    // 6. падаешь вниз — трава «вырастает» (камера от 1,65 м до 4,5 мм)
    { from: T.boden, flash: "white", render: (f) => {
      const u = ip(f, [T.boden, shrinkEnd], [0, 1]);
      const h = Math.exp(Math.log(1650) + (Math.log(4.5) - Math.log(1650)) * u);
      const pos = V(Math.sin(f / 7) * h * 0.01, h, h * 0.15);
      const pitch = interpolate(u, [0, 0.7, 1], [-1.2, -0.5, 0.35]);
      const look = pos.clone().add(V(0, Math.sin(pitch) * h, -Math.cos(pitch) * h));
      return (<><AntWorld f={f} eye={pos} /><Eye pos={pos} look={look} fov={interpolate(u, [0, 1], [60, 72])} roll={Math.sin(f / 5) * 0.05 * (1 - u)} /></>);
    }, blur: (f) => lin(f, [T.boden, T.boden + 15, shrinkEnd - 20, shrinkEnd], [5, 2, 1, 0]) },
    // 7. «Nein»: смотришь вверх — травинки как небоскрёбы, медленный поворот
    { from: T.nein, flash: "none", render: (f) => {
      const yaw = lin(f, [T.nein, T.kleiner], [0.3, -1.6]);
      const pos = V(0, 4.5, 0);
      return (<><AntWorld f={f} eye={pos} /><Eye pos={pos} look={pos.clone().add(V(Math.sin(yaw) * 10, 7, -Math.cos(yaw) * 10))} fov={70} /></>);
    } },
    // 8. смотришь на свои руки — они дрожат
    { from: T.kleiner, render: (f) => {
      const pos = V(0, 4.4, 0);
      return (<><AntWorld f={f} eye={pos} /><Eye pos={pos} look={pos.clone().add(V(0.4, -1.5, -10))} fov={64} /><FPHands f={f} k={K_ANT} up={ip(f, [T.kleiner, T.kleiner + 18], [0, 1])} left={ip(f, [T.kleiner + 4, T.kleiner + 22], [0, 1])} reach={0.3} shiver={1} leftReach={V(-0.45, -0.38 + Math.sin(f / 12) * 0.02, -1.0)} /></>);
    } },
    // 9. линейка: глаза ровно на отметке «5 мм»
    { from: T.fuenf, render: (f) => {
      const u = (f - T.fuenf) / 90;
      const pos = V(-6 + u * 4, interpolate(u, [0, 1], [1.5, 4.5], cl), 10);
      return (<><AntWorld f={f} eye={pos} ck="ruler" clear={(x, z) => CLEAR(x, z) || (z > -14 && z < 2 && x > -20 && x < 20)}><group position={[0, 0, -6]} rotation={[0, 0, 0]}><group position={[0, 50, 0]} rotation={[0, 0, Math.PI / 2]}><Ruler pos={V(0, 0, 0)} /></group></group></AntWorld><Eye pos={pos} look={V(0, interpolate(u, [0, 1], [3, 5], cl), -6)} fov={50} /></>);
    } },
    // 10. настоящая съёмка: муравей на кончике пальца
    { from: T.ameise, video: { src: "ant_hand", start: 7.4, label: "ECHTE AUFNAHME · Ameise auf einer Fingerkuppe", z0: 1.02, z1: 1.12 } },
    // 11. смотришь вниз: худи, руки, кроссовки — всё уменьшилось вместе с тобой
    { from: T.kleidung, render: (f) => {
      const w: Walk = { pos: V(0, 4.4, 0), look: V(0, 0, -4), phase: 0, dir: V(0, 0, -1) };
      const pitch = ip(f, [T.kleidung, T.kleidung + 30], [-0.2, -1.2]);
      const pos = V(0, 4.4, 0.4);
      return (<><AntWorld f={f} eye={pos} /><Eye pos={pos} look={pos.clone().add(V(0, Math.sin(pitch) * 10, -Math.cos(pitch) * 10))} fov={62} /><Feet w={w} k={K_ANT} stand /><FPHands f={f} k={K_ANT} up={0.85} left={1} shiver={0.3} /></>);
    } },
    // 12. телефон: «Kein Netz», «Antenne 0,0004 mm»
    { from: T.handy2, render: (f) => {
      const g = OFF[0] + f;
      const pos = V(0, 4.4, 0);
      const yaw = Math.sin(f / 50) * 0.15;
      return (<><AntWorld f={f} eye={pos} /><Eye pos={pos} look={pos.clone().add(V(Math.sin(yaw) * 10, 1.5 - ip(f, [T.handy2, T.handy2 + 20], [0, 4]), -10))} fov={62} /><FPHands f={f} k={K_ANT} up={ip(f, [T.handy2, T.handy2 + 20], [0, 1])} left={0} phone={noNetScreen(g, f, T.netz, T.antenne)} /></>);
    } },
    // 13. пылинки в солнечном луче — каждая как мяч
    { from: T.staub, render: (f) => {
      const u = (f - T.staub) / 60;
      const pos = V(-3 + u * 6, 5 + u * 2, 6);
      return (<><AntWorld f={f} eye={pos}><SunBeam from={V(30, 90, -60)} to={V(-6, 0, -8)} w={14} o={0.22} /><Motes f={f} center={V(0, 8, -6)} n={70} R={18} size={0.7} /><mesh position={[1.5 - u * 3, 7 + Math.sin(f / 20) * 0.4, -3]} rotation={[f / 40, f / 55, 0]}><icosahedronGeometry args={[0.55, 1]} /><meshStandardMaterial color="#c8b79a" roughness={0.9} flatShading /></mesh></AntWorld><Eye pos={pos} look={V(0, 7, -3)} fov={55} /></>);
    } },
    // 14. газон — джунгли: камера скользит между стеблями
    { from: T.rasen, render: (f) => {
      const u = (f - T.rasen) / (T.halm - T.rasen);
      const pos = V(-40 + u * 60, 5, -30 + Math.sin(u * 3) * 6);
      return (<><AntWorld f={f} eye={pos} ck="rasen" clear={(x, z) => CLEAR(x, z) || (Math.abs(z + 30) < 8 && x > -50 && x < 30)} /><Eye pos={pos} look={pos.clone().add(V(Math.sin(u * 2 - 1) * 10, 2.5, -10))} fov={68} /></>);
    } },
    // 15. одна травинка — от корня до кончика, как десятиэтажный дом
    { from: T.halm, render: (f) => {
      const u = ip(f, [T.halm, T.uhr - 6], [0, 1]);
      const b = { pos: V(0, 0, -16), h: 125, w: 5.5, rot: 0.2 };
      const tgt = bladePoint(b.pos, b.h, b.rot, u * 0.95);
      const pos = V(-5 + u * 6, 4.5, 6);
      return (<><AntWorld f={f} eye={pos} ck="halm" clear={(x, z) => CLEAR(x, z) || (x * x + (z + 16) * (z + 16) < 10 * 10)}><Blade pos={b.pos} h={b.h} w={b.w} rot={b.rot} /><Dew pos={bladePoint(b.pos, b.h, b.rot, 0.62, 1.8)} r={2.2} f={f} /></AntWorld><Eye pos={pos} look={tgt} fov={interpolate(u, [0, 1], [60, 78])} /></>);
    } },
    // 16. «Die Uhr läuft» — идёшь в джунгли (от первого лица)
    { from: T.uhr, flash: "white", render: (f) => {
      const w = walkCam(f, { from: V(0, 0, 2), yaw: 0, speed: 0.2, t0: T.uhr, pitch: -0.12, yawSway: 0.25 });
      return (<><AntWorld f={f} eye={w.pos} /><Eye pos={w.pos} look={w.look} fov={66} /><Feet w={w} k={K_ANT} /></>);
    } },
  ];
  const sfx: Snd[] = [
    { at: T.handy + 10, src: "vibrate", vol: 0.12, len: 30 },
    { at: T.schwind, src: "breath", vol: 0.22, len: 60 },
    { at: T.boden - 6, src: "whoosh_deep", vol: 0.4, len: 120 },
    { at: T.kleiner, src: "heart", vol: 0.3, len: 150 },
    { at: T.netz - 6, src: "notif", vol: 0.25, len: 40 },
    { at: T.antenne - 4, src: "notif", vol: 0.2, len: 40 },
    { at: T.uhr - 2, src: "whoosh", vol: 0.25, len: 40 },
    ...stepSounds(T.uhr, 2000, 0, 0.08, "steps_leaves"),
  ];
  return (
    <AmShell i={0} shots={shots} fade={fade} sfx={sfx} timer0={T.laeuft}
      amb={[{ src: "amb_garden", vol: 0.22, to: T.boden + 20, fade: 20 }, { src: "wind", vol: 0.12, from: T.boden + 10 }, { src: "amb_dawn", vol: 0.08, from: T.nein }]} />
  );
};

// Шахта (для опыта Холдейна): каменные стенки, тёмная глубина
const Shaft: React.FC<{ r?: number; top?: number; bottom?: number }> = ({ r = 260, top = 0, bottom = -40000 }) => {
  const t = soilTex().clone(); t.repeat.set(6, 120); t.needsUpdate = true;
  const g = soilTex().clone(); g.repeat.set(40, 40); g.needsUpdate = true;
  return (
    <>
      <mesh position={[0, (top + bottom) / 2, 0]}><cylinderGeometry args={[r, r, top - bottom, 48, 1, true]} /><meshStandardMaterial map={t} side={THREE.BackSide} roughness={1} color="#9a8a78" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, top, 0]}><ringGeometry args={[r, 8000, 64]} /><meshStandardMaterial map={g} roughness={1} /></mesh>
    </>
  );
};

// =========================== ЧАСТЬ 2 ===========================
export const AM2: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[1];
  const T = {
    sand: at("Sandkörner") - 6, fels: at("Felsbrocken") - 4, tau: at("Tautropfen") - 6, durst: at("Durst") - 4, vorsicht: at("Vorsicht") - 4, kleb: at("Klebstoff") - 4,
    ober: at("Oberflächenspannung") - 4, kopf: at("Kopf") - 10, insekt: at("Insekten") - 4, haut: at("Haut") - 6, nachricht: at("Nachricht") - 10, leicht: at("leicht"),
    haldane: at("Haldane") - 6, schacht: at("Schacht") - 4, hoch: at("Hochhauses") - 10, harmlos: at("harmlos"), fall: at("Fallschirm") - 4,
  };
  // капля висит на травинке перед тобой
  const DROP = V(0.2, 3.6, -26);
  const shots: Shot[] = [
    // 1. первые шаги — от первого лица, видны кроссовки
    { from: 0, render: (f) => {
      const w = walkCam(f, { from: V(0, 0, -20), yaw: 0, speed: 0.2, pitch: ip(f, [0, 35, 110, 150], [-0.15, -1.05, -1.05, -0.1]), yawSway: 0.2 });
      return (<><AntWorld f={f} eye={w.pos} /><Eye pos={w.pos} look={w.look} fov={66} /><Feet w={w} k={K_ANT} /></>);
    } },
    // 2. настоящая съёмка: муравей среди песчинок
    { from: T.sand, video: { src: "ant_pebble", start: 0.5, label: "ECHTE AUFNAHME · Ameise zwischen Sandkörnern", z0: 1.0, z1: 1.18, x: 0.2 } },
    // 3. песчинки — валуны: камера проходит мимо огромного «камня»
    { from: T.fels, render: (f) => {
      const u = (f - T.fels) / (T.tau - T.fels);
      const pos = V(-6 + u * 10, 3.2, -40 + u * 3);
      return (<><AntWorld f={f} eye={pos} grains={false}><Grains seed={7} R={30} n={160} center={V(0, 0, -48)} big={2.2} clear={(x, z) => Math.abs(z + 40) < 3} /></AntWorld><Eye pos={pos} look={pos.clone().add(V(4, -0.5, -10))} fov={66} /></>);
    } },
    // 4. капля-«мяч» на травинке — подходишь ближе
    { from: T.tau, render: (f) => {
      const w = walkCam(f, { from: V(0, 0, -14), yaw: 0, speed: 0.12, t0: T.tau, pitch: -0.06, yawSway: 0.03 });
      w.pos.z = Math.max(w.pos.z, DROP.z + 5.5);
      return (<><AntWorld f={f} eye={w.pos} ck="drop" clear={(x, z) => CLEAR(x, z) || (x * x + (z + 27) * (z + 27) < 4)}><Blade pos={V(0.6, 0, -27.5)} h={110} w={4.5} rot={0} /><Dew pos={DROP} r={0.9} f={f} wob={0.04} /></AntWorld><Eye pos={w.pos} look={DROP} fov={58} /><Feet w={w} k={K_ANT} /></>);
    } },
    // 5–6. тянешь руку — вода хватает её как клей
    { from: T.durst, render: (f) => {
      const pos = V(0.2 + 0.25, 4.4, DROP.z + 4.6);
      const stuck = lin(f, [T.kleb, T.kleb + 10], [0, 1]);
      const tug = stuck * Math.sin(f / 3) * 0.12 * lin(f, [T.ober, T.ober + 20], [0.4, 1]);
      const reach = ip(f, [T.durst, T.vorsicht + 20], [0, 1]);
      // камера не стоит: покачивание и рывки; капля с травинкой «едут» за застрявшей рукой
      const u = f - T.durst;
      const off = V(Math.sin(u / 24) * 0.6, Math.sin(u / 17) * 0.15, 0);
      const cam = pos.clone().add(off).add(V(0, 0, tug));
      const dp = DROP.clone().add(off.clone().multiplyScalar(stuck));
      return (<><AntWorld f={f} eye={cam} ck="drop" clear={(x, z) => CLEAR(x, z) || (x * x + (z + 27) * (z + 27) < 4)}><Blade pos={V(0.6 + off.x * stuck * 0.8, 0, -27.5)} h={110} w={4.5} rot={off.x * stuck * 0.02} /><Dew pos={dp} r={0.9} f={f} wob={0.04 + stuck * 0.07} squash={0.12 + stuck * (0.1 + Math.abs(Math.sin(f / 3)) * 0.08)} /></AntWorld><Eye pos={cam} look={cam.clone().add(V(0, -0.8, -10))} fov={58 - stuck * 4} roll={tug * 0.3} /><FPHands f={f} k={K_ANT} up={0.2} left={1} shiver={stuck * 0.9} leftReach={V(-0.25 + reach * 0.15, -0.42 + reach * 0.12, -1.05 - reach * 0.55 + tug * 0.25)} /></>);
    }, shake: (f) => lin(f, [T.kleb, T.kleb + 10, T.kopf - 10, T.kopf], [0, 4, 4, 0]) },
    // 7. голова в капле — всё синее и мутное, рывок назад
    { from: T.kopf, flash: "none", render: (f) => {
      const k = ip(f, [T.kopf, T.kopf + 20, T.insekt - 30, T.insekt - 10], [0, 1, 1, 0]);
      const cam = V(0.2, 3.7, DROP.z + 4 - k * 3.8);
      return (<><AntWorld f={f} eye={cam} ck="drop" clear={(x, z) => CLEAR(x, z) || (x * x + (z + 27) * (z + 27) < 4)}><Blade pos={V(0.6, 0, -27.5)} h={110} w={4.5} rot={0} /><Dew pos={DROP} r={0.9} f={f} wob={0.1} /></AntWorld><Eye pos={cam} look={cam.clone().add(V(-10 * k, 0.5, -10 * (1 - k) - 2))} fov={60} roll={Math.sin(f / 4) * 0.08 * k} /></>);
    }, blur: (f) => ip(f, [T.kopf + 8, T.kopf + 22, T.insekt - 30, T.insekt - 8], [0, 7, 7, 0]), grade: "hue-rotate(70deg) saturate(0.85) brightness(1.08)", shake: (f) => lin(f, [T.kopf + 8, T.kopf + 20, T.insekt - 20, T.insekt - 4], [0, 6, 6, 0]) },
    // 8. архив: насекомое крупно — волоски
    { from: T.insekt, video: { src: "grasshopper", start: 0.2, label: "ARCHIVFILM · Insekten: wasserabweisende Härchen", z0: 1.05, z1: 1.25, x: -0.2 } },
    // 9. твоя мокрая рука — капельки липнут к коже
    { from: T.haut, render: (f) => {
      const pos = V(0, 4.4, 0);
      return (<><AntWorld f={f} eye={pos} /><Eye pos={pos} look={pos.clone().add(V(-1.2, -2.5, -10))} fov={56} /><FPHands f={f} k={K_ANT} up={0.4} left={1} shiver={0.5} leftReach={V(-0.22, -0.3, -0.95)} /></>);
    } },
    // 10. хорошая новость: телефон — «Gewicht: 1,6 mg»
    { from: T.nachricht, render: (f) => {
      const g = OFF[1] + f;
      const pos = V(0, 4.4, 0);
      return (<><AntWorld f={f} eye={pos} /><Eye pos={pos} look={pos.clone().add(V(0.3, 1.2 - ip(f, [T.nachricht, T.nachricht + 20], [0, 4]), -10))} fov={62} /><FPHands f={f} k={K_ANT} up={ip(f, [T.nachricht, T.nachricht + 20], [0, 1])} left={0} phone={msgScreen(g, f, T.nachricht + 14, "Gute Nachricht", "Dein Gewicht: 0,0016 g", "✓", false, T.leicht + 6, "Vorher", "75 kg")} /></>);
    } },
    // 11. опыт Холдейна: мышь падает в глубокую шахту
    { from: T.haldane, render: (f) => {
      const u = (f - T.haldane) / (T.schacht + 40 - T.haldane);
      const y = -Math.min(1, u) * u * 9000;
      const cam = V(30, 520, 60);
      return (<><color attach="background" args={["#0b0a09"]} /><fog attach="fog" args={["#0b0a09", 1500, 14000]} /><hemisphereLight args={["#dfe9ff", "#3a2c20", 0.8]} /><directionalLight position={[200, 2000, 300]} intensity={2.2} />
        <pointLight position={[0, 200, 0]} intensity={3} distance={0} decay={0} color="#ffe8c8" /><Shaft /><Rodent pos={V(0, y - 10, 0)} f={f} s={1.1} spin={[f / 9, f / 13, f / 11]} sniff={0} />
        <Eye pos={cam} look={V(0, -2000, 0)} fov={58} /></>);
    } },
    // 12. дно шахты: мышь шлёпается, встряхивается и убегает
    { from: T.schacht + 40, render: (f) => {
      const t0 = T.schacht + 52, dt = f - t0;
      const y = dt < 0 ? -dt * 60 : Math.max(0, Math.sin(Math.min(dt, 12) / 12 * Math.PI) * 25 * (dt < 12 ? 1 : 0));
      const run = Math.max(0, dt - 40);
      return (<><color attach="background" args={["#0b0a09"]} /><fog attach="fog" args={["#0b0a09", 500, 5000]} /><hemisphereLight args={["#dfe9ff", "#3a2c20", 0.6]} /><spotLight position={[0, 4000, 0]} angle={0.2} intensity={4} distance={0} decay={0} />
        <Shaft top={40000} bottom={0} /><mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[260, 48]} /><meshStandardMaterial map={soilTex()} roughness={1} /></mesh>
        <Rodent pos={V(-run * 4, y, run * 1.5)} yaw={-1.2} f={f} s={1.1} walk={run * 0.6} sniff={dt > 14 ? 1 : 0} spin={[0, 0, dt > 14 && dt < 34 ? Math.sin(dt * 1.6) * 0.25 : 0]} />
        <Eye pos={V(160, 70, 170)} look={V(-20, 30, 0)} fov={56} /></>);
    } },
    // 13. ты падаешь с высоты — медленно, как пушинка
    { from: T.hoch, flash: "white", render: (f) => {
      const u = ip(f, [T.hoch, T.fall + 50], [0, 1]);
      const h = interpolate(u, [0, 1], [260, 4.5]);
      const pos = V(Math.sin(f / 23) * 14 * (1 - u), h, Math.cos(f / 29) * 10 * (1 - u) - 20);
      const pitch = interpolate(u, [0, 0.8, 1], [-1.35, -1.1, -0.15]);
      const yaw = f / 60;
      const look = pos.clone().add(V(Math.sin(yaw) * Math.cos(pitch) * 10, Math.sin(pitch) * 10, -Math.cos(yaw) * Math.cos(pitch) * 10));
      return (<><AntWorld f={f} eye={pos}><Motes f={f} center={pos.clone().add(V(0, 6 + (f % 60) * 0.3, -4))} n={30} R={20} size={0.4} /></AntWorld><Eye pos={pos} look={look} fov={66} roll={Math.sin(f / 17) * 0.25 * (1 - u)} /><FPHands f={f} k={K_ANT} up={0.6} left={1} reach={0.6} /></>);
    } },
  ];
  const sfx: Snd[] = [
    ...stepSounds(0, T.sand, 0, 0.09, "steps_leaves"),
    ...stepSounds(T.tau, T.durst, 0, 0.07, "steps_leaves"),
    { at: T.kleb, src: "splash", vol: 0.25, len: 40, rate: 1.6 },
    { at: T.kopf + 10, src: "drop", vol: 0.35, len: 60 },
    { at: T.kopf + 12, src: "breath", vol: 0.3, len: 80 },
    { at: T.nachricht + 12, src: "notif", vol: 0.25, len: 40 },
    { at: T.haldane, src: "whoosh", vol: 0.3, len: 50 },
    { at: T.schacht + 52, src: "drop", vol: 0.3, len: 40, rate: 0.6 },
    { at: T.hoch, src: "whoosh_deep", vol: 0.3, len: 120 },
  ];
  return (
    <AmShell i={1} shots={shots} fade={fade} sfx={sfx}
      amb={[{ src: "wind", vol: 0.12, to: T.haldane }, { src: "amb_dawn", vol: 0.07, to: T.haldane }, { src: "rumble", vol: 0.12, from: T.haldane, to: T.hoch }, { src: "wind", vol: 0.2, from: T.hoch }]} />
  );
};

// Звуковые кольца крика (высокий голос — частые мелкие кольца)
const ShoutRings: React.FC<{ f: number; t0: number; t1: number; from: THREE.Vector3; dir: THREE.Vector3; high: number }> = ({ f, t0, t1, from, dir, high }) => {
  if (f < t0 || f > t1 + 40) return null;
  const per = interpolate(high, [0, 1], [14, 5]);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dir.clone().normalize());
  const out: React.ReactNode[] = [];
  for (let k = 0; k < 12; k++) {
    const st = t0 + k * per; if (st > t1 || f < st) continue;
    const a = (f - st) / 40; if (a > 1) continue;
    out.push(<mesh key={k} position={from.clone().add(dir.clone().normalize().multiplyScalar(1 + a * 14))} quaternion={q}><torusGeometry args={[0.6 + a * interpolate(high, [0, 1], [7, 3]), 0.05 + 0.06 * (1 - high), 8, 48]} /><meshBasicMaterial color="#ffffff" transparent opacity={(1 - a) * 0.7} depthWrite={false} /></mesh>);
  }
  return <>{out}</>;
};
// Шар тепла: большой остаётся тёплым, маленький быстро остывает
const HeatBall: React.FC<{ pos: THREE.Vector3; r: number; cool: number; f: number }> = ({ pos, r, cool, f }) => {
  const c = new THREE.Color("#ff7a2a").lerp(new THREE.Color("#7fb8ff"), cool);
  return (
    <group position={pos}>
      <mesh><sphereGeometry args={[r, 48, 32]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.9 - cool * 0.6} roughness={0.35} /></mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = ((f / 40 + hash(i, 1)) % 1);
        return <sprite key={i} position={[(hash(i, 2) - 0.5) * r * 1.6, r * (0.8 + a * 2.2), (hash(i, 3) - 0.5) * r * 1.6]} scale={[r * 0.5, r * 0.8, 1]}><spriteMaterial map={glow()} color={cool > 0.5 ? "#cfe6ff" : "#ffb070"} transparent opacity={(1 - a) * 0.5 * (1 - cool * 0.7)} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>;
      })}
    </group>
  );
};

// =========================== ЧАСТЬ 3 ===========================
export const AM3: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[2];
  const T = {
    kalt: at("kalt") - 10, koerper: at("Körper") - 6, spitz: at("Spitzmaus") - 6, futter: at("Futter") - 4, herz: at("Herz") - 6, magen: at("Magen") - 4,
    hilfe: at("Hilfe") - 10, stimm: at("Stimmbänder") - 6, hoeren: at("hören"), handy: at("Handy") - 8, augen: at("Augen") - 6, unscharf: at("unscharf"),
    frierst: at("frierst") - 4, allein: at("allein") - 14,
  };
  const shots: Shot[] = [
    // 1. холодно: серое утро, дрожащие руки, ветер гнёт траву
    { from: 0, render: (f) => {
      // идёшь сквозь ветер, сжавшись: шаг, покачивание, порывы, оглядываешься
      const pos = V(Math.sin(f * 0.1) * 0.12, 4.3 + Math.abs(Math.sin(f * 0.2)) * 0.12 + Math.sin(f * 0.45) * 0.015, -60 - f * 0.05);
      const gust = Math.pow(Math.max(0, Math.sin(f / 22)), 3);
      return (<><AntWorld f={f} eye={pos} mood="grey" wind={2.5 + gust * 2} /><Eye pos={pos} look={pos.clone().add(V(Math.sin(f / 30) * 5, -2.2, -10))} fov={62} roll={Math.sin(f * 0.1) * 0.03 + gust * 0.06} /><FPHands f={f} k={K_ANT} up={ip(f, [0, 20], [0.3, 0.75])} left={1} shiver={2} leftReach={V(-0.28, -0.4, -1.0)} /></>);
    } },
    // 2. большой шар тепла и крошечный: крошечный остывает за секунды
    { from: T.koerper, render: (f) => {
      const cool = ip(f, [T.koerper + 30, T.spitz - 10], [0, 1]);
      const pos = V(-4 + (f - T.koerper) * 0.03, 13, 58);
      return (<><AntWorld f={f} eye={pos} mood="grey" ck="heat" clear={(x, z) => x * x + z * z < 30 * 30 || (Math.abs(x) < 12 && z > 0 && z < 70)}><HeatBall pos={V(-10, 11, 0)} r={11} cool={cool * 0.15} f={f} /><HeatBall pos={V(10, 1.2, 4)} r={1.2} cool={cool} f={f} /></AntWorld><Eye pos={pos} look={V(0, 7, 0)} fov={55} /></>);
    } },
    // 3. землеройка суетится в траве и всё время ест
    { from: T.spitz, render: (f) => {
      const dt = f - T.spitz;
      const slow = lin(f, [T.futter + 30, T.herz - 40], [0, 1]);
      const x = Math.sin(dt / 25) * 30 * (1 - slow), z = -80 + Math.cos(dt / 31) * 20 * (1 - slow);
      const pos = V(70, 30, 40);
      return (<><AntWorld f={f} eye={pos} mood="grey" dim={1 - slow * 0.45} ck="shrew" clear={(xx, zz) => xx * xx + (zz + 80) * (zz + 80) < 75 * 75 || (Math.abs((xx - 70) * 120 - (zz - 40) * 70) / 139 < 30 && zz > -80 && zz < 45)}><Rodent pos={V(x, 0, z)} yaw={Math.atan2(Math.cos(dt / 25), -Math.sin(dt / 31)) * (1 - slow)} f={f} s={0.55} snout={1} fur="#4d4038" walk={dt * (1 - slow)} curl={slow} sniff={1 - slow} /></AntWorld><Eye pos={pos} look={V(x, 12, z)} fov={46} /></>);
    } },
    // 4. сердце колотится, живот урчит
    { from: T.herz, render: (f) => {
      const beat = Math.pow(Math.max(0, Math.sin(f * 0.55)), 8);
      // приседаешь от слабости, мир пульсирует в такт сердцу
      const dt = f - T.herz;
      const pos = V(0, ip(f, [T.herz, T.herz + 30], [4.3, 2.6]), -63 - beat * 0.2);
      return (<><AntWorld f={f} eye={pos} mood="grey" wind={2} /><Eye pos={pos} look={pos.clone().add(V(Math.sin(dt / 30) * 4, -6 - beat * 0.8, -8))} fov={64 - beat * 6} roll={Math.sin(dt / 24) * 0.05} /><FPHands f={f} k={K_ANT} up={0.7} left={1} shiver={1.5} leftReach={V(-0.15, -0.55, -0.85)} /></>);
    } },
    // 5–6. кричишь великану (кроссовки проходят мимо) — тебя не слышно
    { from: T.hilfe, render: (f) => {
      const pos = V(0, 4.5, 0);
      const cyc = (f - T.hilfe) / 26; // шаги великана
      const s1 = Math.max(0, Math.sin(cyc * Math.PI)), s2 = Math.max(0, -Math.sin(cyc * Math.PI));
      const walkX = -700 + (f - T.hilfe) * 4.2;
      const look = V(Math.sin(f / 60) * 2 + (walkX / 400), 1 + lin(f, [T.hilfe, T.hilfe + 40], [0, 1]) * 2.2, -10);
      return (<><AntWorld f={f} eye={pos} mood="grey" fogFar={2600} ck="hilfe" clear={(x, z) => x * x + z * z < 12 * 12 || z < -12}>
        <GiantShoe pos={V(walkX - 80, 0, -330)} yaw={Math.PI / 2} lift={s1} /><GiantShoe pos={V(walkX + 80, 0, -450)} yaw={Math.PI / 2} lift={s2} />
        <ShoutRings f={f} t0={T.hilfe + 6} t1={T.stimm + 80} from={pos.clone().add(V(0, 0.5, -1))} dir={V(0, 0.3, -1)} high={lin(f, [T.stimm, T.stimm + 20], [0, 1])} />
      </AntWorld><Eye pos={pos} look={pos.clone().add(look)} fov={64} /></>);
    } },
    // 7. телефон тоже не понимает
    { from: T.handy, render: (f) => {
      const g = OFF[2] + f;
      const pos = V(0, 4.4, 0);
      return (<><AntWorld f={f} eye={pos} mood="grey" /><Eye pos={pos} look={pos.clone().add(V(0.3, 1.2 - ip(f, [T.handy, T.handy + 20], [0, 4]), -10))} fov={62} /><FPHands f={f} k={K_ANT} up={ip(f, [T.handy, T.handy + 20], [0, 1])} left={0} shiver={0.6} phone={msgScreen(g, f, T.handy + 16, "Sprachassistent", "Ich habe dich nicht verstanden.", "?", false, T.handy + 50, "Mikrofon", "Kein Ton erkannt")} /></>);
    } },
    // 8–10. глаза: мир расплывается, холод и голод
    { from: T.augen, render: (f) => {
      const yaw = Math.sin(f / 45) * 0.5;
      // бредёшь шатаясь, голова кружится
      const pos = V(Math.sin(f * 0.09) * 0.3, 4.3 + Math.abs(Math.sin(f * 0.18)) * 0.15 + Math.sin(f * 0.45) * 0.015, lin(f, [T.augen, T.allein], [-8, -30]));
      return (<><AntWorld f={f} eye={pos} mood="grey" dim={lin(f, [T.frierst, T.allein], [1, 0.75])} /><Eye pos={pos} look={pos.clone().add(V(Math.sin(yaw) * 10, 0.5 + Math.sin(f / 17) * 0.6, -Math.cos(yaw) * 10))} fov={64 + Math.sin(f / 21) * 4} roll={Math.sin(f / 20) * 0.12} /><FPHands f={f} k={K_ANT} up={lin(f, [T.frierst, T.frierst + 20], [0, 0.6])} left={lin(f, [T.frierst, T.frierst + 20], [0, 1])} shiver={1.5} /></>);
    }, blur: (f) => lin(f, [T.augen + 20, T.unscharf, T.allein - 10], [0, 9, 7]) },
    // 11. «Und du bist nicht allein»: из травы высовывается голова муравья
    { from: T.allein, flash: "none", render: (f) => {
      const pos = V(0, 4.3, -30);
      const peek = ip(f, [T.allein, T.allein + 40], [0, 1]);
      return (<><AntWorld f={f} eye={pos} mood="grey" dim={0.75}><Ant pos={V(3 - peek * 2.5, 0, -44 + peek * 3)} yaw={-0.4 + peek * 0.4} f={f} s={1} mand={0.5} look={0.4} /></AntWorld><Eye pos={pos} look={V(1.5, 1.5, -42)} fov={50} /></>);
    }, blur: (f) => lin(f, [T.allein, T.allein + 40], [7, 2.5]) },
  ];
  const overlay = (f: number) => {
    if (f < T.herz || f > T.hilfe) return null;
    const beat = Math.pow(Math.max(0, Math.sin(f * 0.55)), 8);
    return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(150,0,0,${0.15 + beat * 0.35}) 100%)` }} />;
  };
  const beats: Snd[] = [];
  for (let t = T.herz; t < T.hilfe; t += 11.4) beats.push({ at: Math.round(t), src: "heart", vol: 0.25, len: 10 });
  const sfx: Snd[] = [
    { at: 4, src: "breath_long", vol: 0.2, len: 200 },
    ...beats,
    { at: T.magen + 10, src: "rumble", vol: 0.35, len: 50, rate: 1.4 },
    { at: T.hilfe + 6, src: "whoosh", vol: 0.15, len: 30, rate: 2 },
    { at: T.handy + 16, src: "notif", vol: 0.22, len: 40 },
    { at: T.allein + 10, src: "ants", vol: 0.3, len: 90 },
  ];
  return (
    <AmShell i={2} shots={shots} fade={fade} sfx={sfx} overlay={overlay}
      amb={[{ src: "wind_cold", vol: 0.22 }]} />
  );
};

// Пахучий след: светящиеся точки на земле
const ScentTrail: React.FC<{ f: number; pts: THREE.Vector3[]; t0: number }> = ({ f, pts, t0 }) => (
  <>
    {pts.map((p, i) => {
      const a = lin(f, [t0 + i * 3, t0 + i * 3 + 10], [0, 1]);
      if (a <= 0) return null;
      const pulse = 0.7 + 0.3 * Math.sin(f / 6 - i);
      return <sprite key={i} position={[p.x, 0.25, p.z]} scale={[1.6 * pulse, 0.9 * pulse, 1]}><spriteMaterial map={glow()} color="#ffd60a" transparent opacity={a * 0.65} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>;
    })}
  </>
);

// =========================== ЧАСТЬ 4 ===========================
export const AM4: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[3];
  const T = {
    sechs: at("Sechs") - 6, fuehler: at("Fühler") - 6, kiefer: at("Kiefer") - 6, ameise: at("Ameise") - 6, tastet: at("tastet") - 6, sehen: at("sehen") - 6,
    nest: at("Nest") - 10, beute: at("Beute") - 6, unter: at("Unterschätze") - 4, viel: at("Vielfaches") - 4, spritz: at("verspritzen") - 6, allein: at("allein") - 6,
    duft: at("Duftspur") - 6, dutz: at("Dutzende") - 6, nest2: at("Nest", 2) - 6, renn: at("rennst") - 6, heer: at("Heer") - 16,
  };
  const S = 1.5; // муравей чуть крупнее (рабочая крупного вида)
  const ME = V(0, 4.4, 0);
  const shots: Shot[] = [
    // 1. что-то приближается из травы
    { from: 0, render: (f) => {
      const z = lin(f, [0, T.sechs], [-70, -24]);
      const pos = ME.clone().add(V(Math.sin(f * 0.45) * 0.015, 0, 0));
      return (<><AntWorld f={f} eye={pos}><Ant pos={V(Math.sin(f / 30) * 1.5, 0, z)} yaw={0} f={f} dist={f * 0.35} s={S} mand={0.3} /></AntWorld><Eye pos={pos} look={V(0, 1.5, z)} fov={lin(f, [0, T.sechs], [56, 44])} /></>);
    } },
    // 2. шесть ног — низко у земли, лапы идут «тройками»
    { from: T.sechs, render: (f) => {
      const x = lin(f, [T.sechs, T.fuehler], [-6, 2]);
      return (<><AntWorld f={f} eye={V(0, 1, 0)} ck="side" clear={(xx, zz) => CLEAR(xx, zz) || (Math.abs(zz + 30) < 10 && Math.abs(xx) < 30)}><Ant pos={V(x, 0, -30)} yaw={Math.PI / 2} f={f} dist={(f - T.sechs) * 0.4} s={S} /></AntWorld><Eye pos={V(x + 3, 0.9, -21)} look={V(x + 1, 1.0, -30)} fov={52} /></>);
    } },
    // 3. усики
    { from: T.fuehler, render: (f) => {
      const a = V(0, 0, -16);
      return (<><AntWorld f={f} eye={ME}><Ant pos={a} yaw={0.3} f={f} s={S} mand={0.2} look={Math.sin(f / 20) * 0.6} /></AntWorld><Eye pos={V(3.5 - (f - T.fuehler) * 0.03, 3.2 + Math.sin(f / 20) * 0.3, -6.5 + (f - T.fuehler) * 0.02)} look={V(0.6, 2.2, -13)} fov={48} /></>);
    } },
    // 4. челюсти открываются
    { from: T.kiefer, render: (f) => {
      const a = V(0, 0, -16);
      return (<><AntWorld f={f} eye={ME}><Ant pos={a} yaw={0} f={f} s={S} mand={0.5 + 0.5 * Math.sin(f / 5)} /></AntWorld><Eye pos={V(0.6, 1.4, -8.6 + (f - T.kiefer) * 0.015)} look={V(0, 0.9, -12.8)} fov={46} /></>);
    }, shake: (f) => (Math.sin(f / 5) > 0.9 ? 2 : 0) },
    // 5. лицом к лицу: она такая же большая, как ты; ты поднимаешь руки
    { from: T.ameise, render: (f) => {
      const a = V(0, 0, -11 + lin(f, [T.ameise, T.tastet], [0, 2.5]));
      return (<><AntWorld f={f} eye={ME}><Ant pos={a} yaw={0} f={f} dist={lin(f, [T.ameise, T.tastet], [0, 2.5])} s={S} mand={0.35} look={-0.3} /></AntWorld><Eye pos={ME} look={V(0, 1.8, -10)} fov={60} /><FPHands f={f} k={K_ANT} up={ip(f, [T.ameise + 20, T.ameise + 40], [0, 0.9])} left={ip(f, [T.ameise + 20, T.ameise + 40], [0, 1])} shiver={1.2} leftReach={V(-0.32, -0.2, -1.0)} /></>);
    } },
    // 6. она ощупывает тебя усиками
    { from: T.tastet, render: (f) => {
      const a = V(0, 0, -8.6);
      const pos = ME.clone().add(V(0, 0, Math.sin(f / 9) * 0.15));
      return (<><AntWorld f={f} eye={pos}><Ant pos={a} yaw={Math.sin(f / 25) * 0.15} f={f} s={S} mand={0.3} look={-0.9 + Math.sin(f / 8) * 0.3} /></AntWorld><Eye pos={pos} look={V(Math.sin(f / 13) * 0.5, 1.2, -9)} fov={64} /><FPHands f={f} k={K_ANT} up={0.9} left={1} shiver={1.6} leftReach={V(-0.3, -0.18, -0.95)} /></>);
    }, shake: () => 1.2 },
    // 7. настоящая съёмка: муравьи узнают друг друга по запаху
    { from: T.sehen, video: { src: "ants_touch", start: 0.5, label: "ECHTE AUFNAHME · Ameisen erkennen sich am Geruch", z0: 1.05, z1: 1.3, x: 0.3, y: -0.1 } },
    // 8. «ты чужой»: она раскрывает челюсти, ты пятишься
    { from: T.nest, render: (f) => {
      const back = lin(f, [T.nest, T.beute], [0, 3]);
      const pos = ME.clone().add(V(0, 0, back));
      return (<><AntWorld f={f} eye={pos} mood="morning" dim={0.85}><Ant pos={V(0, 0, -9 + back * 0.8)} yaw={0} f={f} dist={back} s={S} mand={0.6 + 0.4 * Math.sin(f / 6)} look={0.3} /></AntWorld><Eye pos={pos} look={V(0, 1.2, -9 + back)} fov={58} /></>);
    }, grade: "saturate(1.15) contrast(1.08)" },
    // 9. «добыча» — рывок на тебя
    { from: T.beute, flash: "white", render: (f) => {
      const lunge = ip(f, [T.beute, T.beute + 10], [0, 1]);
      const pos = V(0, 4.4, 3);
      return (<><AntWorld f={f} eye={pos}><Ant pos={V(0, 0, -6 + lunge * 5)} yaw={0} f={f} dist={lunge * 5} s={S} mand={1} /></AntWorld><Eye pos={pos} look={V(0, 1.4 - lunge * 0.8, -4)} fov={60 + lunge * 8} roll={lunge * 0.15} /></>);
    }, shake: (f) => lin(f, [T.beute + 6, T.beute + 12, T.unter], [0, 9, 0]) },
    // 10. сила: муравей несёт крошку больше себя
    { from: T.unter, render: (f) => {
      const x = lin(f, [T.unter, T.viel], [-14, 4]);
      return (<><AntWorld f={f} eye={V(0, 3, 0)} ck="side" clear={(xx, zz) => CLEAR(xx, zz) || (Math.abs(zz + 30) < 10 && Math.abs(xx) < 30)}><Ant pos={V(x, 0, -30)} yaw={Math.PI / 2} f={f} dist={(f - T.unter) * 0.3} s={S} mand={0.15} /><Crumb pos={V(x + 4.2, 2.1, -30)} s={1.8} /></AntWorld><Eye pos={V(x - 1, 2.4, -21.5)} look={V(x + 1.5, 2, -30)} fov={56} /></>);
    } },
    // 11. настоящая съёмка: листорезы несут куски листьев
    { from: T.viel, video: { src: "leaf_carry", start: 2.6, label: "ECHTE AUFNAHME · Blattschneiderameisen", z0: 1.02, z1: 1.15 } },
    // 12. кислота: брюшко под себя — и брызги в тебя
    { from: T.spritz, render: (f) => {
      const sp = ip(f, [T.spritz, T.spritz + 16], [0, 1]);
      const a = V(0, 0, -12);
      return (<><AntWorld f={f} eye={ME}><Ant pos={a} yaw={0} f={f} s={S} spray={sp} mand={0.6} /><AcidSpray from={V(0, 2.6, -10.5)} dir={V(0, 0.18, 1)} f={f} t0={T.spritz + 24} /></AntWorld><Eye pos={ME.clone().add(V(0, 0, lin(f, [T.spritz + 26, T.spritz + 40], [0, 2])))} look={V(0, 2, -11)} fov={56} /></>);
    }, shake: (f) => lin(f, [T.spritz + 26, T.spritz + 32, T.allein], [0, 6, 1]) },
    // 13. она уходит и оставляет пахучий след
    { from: T.allein, render: (f) => {
      const z = lin(f, [T.allein, T.dutz], [-10, -60]);
      const pts = Array.from({ length: 20 }, (_, i) => V(Math.sin(i / 3) * 0.6, 0, -10 - i * 2.6));
      return (<><AntWorld f={f} eye={ME}><Ant pos={V(Math.sin(z / 8) * 0.6, 0, z)} yaw={Math.PI} f={f} dist={-z} s={S} spray={0.25} /><ScentTrail f={f} pts={pts} t0={T.duft} /></AntWorld><Eye pos={ME.clone().add(V(Math.sin(f / 35) * 0.6, -lin(f, [T.allein, T.duft], [0, 1.6]), -(f - T.allein) * 0.02))} look={V(0, 0.4, z)} fov={54} roll={Math.sin(f / 40) * 0.04} /></>);
    } },
    // 14. по следу бегут десятки сестёр
    { from: T.dutz, render: (f) => {
      const pts = Array.from({ length: 20 }, (_, i) => V(Math.sin(i / 3) * 0.6, 0, -10 - i * 2.6));
      return (<><AntWorld f={f} eye={ME}><ScentTrail f={f} pts={pts} t0={0} /><AntArmy f={f} n={30} from={V(0, 0, -120)} to={V(0, 0, -6)} speed={0.6} t0={T.dutz - 60} spread={10} /></AntWorld><Eye pos={ME.clone().add(V(Math.sin(f * 0.45) * 0.015, 0, lin(f, [T.dutz, T.nest2], [0, 4])))} look={V(Math.sin(f / 25) * 3, 0.5, -30)} fov={58} roll={Math.sin(f / 18) * 0.03} /></>);
    } },
    // 15. муравейник: тысячи муравьёв выходят наружу
    { from: T.nest2, render: (f) => {
      const u = (f - T.nest2) / (T.renn - T.nest2);
      const pos = V(30 - u * 20, 18 + u * 10, 70);
      return (<><AntWorld f={f} eye={pos} ck="nest" clear={(x, z) => x * x + z * z < 75 * 75}>
        <mesh position={[0, -14, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[60, 48, 24]} /><meshStandardMaterial map={((): THREE.Texture => { const t = soilTex().clone(); t.repeat.set(6, 6); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
        <mesh position={[0, 13.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[5, 32]} /><meshBasicMaterial color="#120b06" /></mesh>
        {[0, 1, 2, 3, 4, 5].map((k) => <AntArmy key={k} f={f} n={14} from={V(0, 13, 0)} to={V(Math.cos(k) * 70, 0, Math.sin(k) * 70)} speed={0.5} t0={T.nest2 - 120 + k * 9} spread={6} />)}
      </AntWorld><Eye pos={pos} look={V(0, 8, 0)} fov={50} /></>);
    } },
    // 16. бежишь! между стеблями, через крошки и камни; оглядываешься — за тобой армия
    { from: T.renn, flash: "white", render: (f) => {
      const back = ip(f, [T.heer, T.heer + 14], [0, 1]);
      const w = walkCam(f, { from: V(0, 0, 0), yaw: 0, speed: 0.42, t0: T.renn, run: 1, pitch: -0.1, yawSway: 0.15, lookYaw: back * Math.PI * 0.92 });
      const army = w.pos.z + lin(f, [T.renn, T.heer + 40], [30, 9]);
      return (<><AntWorld f={f} eye={w.pos}><Crumb pos={V(2.8, 0.8, -20)} s={1.6} />{Array.from({ length: 30 }, (_, i) => <Ant key={i} pos={V((hash(i, 1) - 0.5) * 14, 0, army + (i % 8) * 5 + hash(i, 2) * 3)} yaw={Math.PI + (hash(i, 3) - 0.5) * 0.4} f={f + i * 5} dist={f * 0.5 + i} s={1.2} mand={0.6} />)}</AntWorld><Eye pos={w.pos} look={w.look} fov={70} /><Feet w={w} k={K_ANT} /></>);
    }, shake: () => 1.5 },
  ];
  const sfx: Snd[] = [
    ...stepSounds(0, T.sechs, 0.6, 0.06, "steps_gravel").map((x) => ({ ...x, rate: 2.2 })),
    { at: T.kiefer + 4, src: "whoosh", vol: 0.12, len: 20, rate: 2.4 },
    { at: T.ameise + 20, src: "breath", vol: 0.28, len: 60 },
    { at: T.tastet, src: "heart", vol: 0.28, len: 90 },
    { at: T.beute, src: "whoosh", vol: 0.35, len: 30 },
    { at: T.spritz + 24, src: "splash", vol: 0.2, len: 30, rate: 2 },
    { at: T.dutz, src: "ants", vol: 0.35, len: 260 },
    { at: T.nest2, src: "ants", vol: 0.4, len: 120 },
    ...stepSounds(T.renn, 1700, 1, 0.1, "steps_leaves"),
    { at: T.renn, src: "breath_long", vol: 0.3, len: 300 },
    { at: T.heer, src: "ants", vol: 0.45, len: 120 },
  ];
  return (
    <AmShell i={3} shots={shots} fade={fade} sfx={sfx}
      amb={[{ src: "wind", vol: 0.1 }, { src: "ants", vol: 0.08, from: T.sechs, to: T.renn }]} />
  );
};

// Лист-укрытие над героем (лежит на стебельках чуть выше головы)
const Shelter: React.FC = () => <Leaf pos={V(0, 7, -6)} s={26} rot={[-Math.PI / 2 + 0.08, 0, 0.3]} curl={0.18} />;
const SHELTER_CLEAR = (x: number, z: number) => CLEAR(x, z) || (x * x + (z + 6) * (z + 6) < 22 * 22);

// =========================== ЧАСТЬ 5 ===========================
export const AM5: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[4];
  const T = {
    ruhe: at("Ruhe") - 8, spinne: at("Springspinne") - 6, acht: at("acht") - 6, scharf: at("scharf") - 6, entdeckt: at("entdeckt") - 6, springt: at("springt") - 4,
    koerper: at("Körperlänge") - 8, renn: at("rennst") - 6, donner: at("Donnern") - 6, regnen: at("regnen") - 6, tropfen: at("Regentropfen") - 8, schwer: at("schwerer"),
    faellt: at("fällt") - 6, eimer: at("Eimer") - 8, explo: at("explodieren") - 8, pfuetz: at("Pfützen") - 8, landet: at("landet") - 10, amsel: at("Amsel") + 8, snack: at("Snack") - 16,
  };
  const SP = V(3, 0, -24); // где сидит паук
  const imp = rainImpacts(5, T.faellt, T.landet, 26, V(0, 0, -20), 60, 8);
  const imp2 = rainImpacts(9, T.explo - 20, T.landet + 60, 60, V(0, 0, -20), 70, 10);
  const shots: Shot[] = [
    // 1. бежишь под лист
    { from: 0, render: (f) => {
      const w = walkCam(f, { from: V(0, 0, 30), yaw: 0, speed: 0.4, run: 1, pitch: 0.02, yawSway: 0.08 });
      return (<><AntWorld f={f} eye={w.pos} ck="shelter" clear={SHELTER_CLEAR}><Shelter /></AntWorld><Eye pos={w.pos} look={w.look} fov={68} /><Feet w={w} k={K_ANT} /></>);
    }, shake: () => 1 },
    // 2. под листом: зелёный полумрак, тишина, оглядываешься
    { from: T.ruhe, render: (f) => {
      const pos = V(0, 3.6, 0);
      const yaw = lin(f, [T.ruhe, T.spinne], [-0.6, 0.5]);
      return (<><AntWorld f={f} eye={pos} dim={0.6} ck="shelter" clear={SHELTER_CLEAR}><Shelter /></AntWorld><Eye pos={pos} look={pos.clone().add(V(Math.sin(yaw) * 10, 3 + lin(f, [T.ruhe + 40, T.spinne], [0, 4]), -Math.cos(yaw) * 10))} fov={68} /><FPHands f={f} k={K_ANT} up={0.4} left={0.6} shiver={0.4} /></>);
    }, grade: "sepia(0.15) hue-rotate(-10deg) brightness(0.92)" },
    // 3. прыгунчик сидит рядом — камера медленно наезжает
    { from: T.spinne, render: (f) => {
      const u = (f - T.spinne) / (T.acht - T.spinne);
      const pos = V(0, 3.4, -2 - u * 6);
      return (<><AntWorld f={f} eye={pos} dim={0.7} ck="shelter" clear={SHELTER_CLEAR}><Shelter /><Spider pos={SP} yaw={-0.15} f={f} s={1} /></AntWorld><Eye pos={pos} look={SP.clone().add(V(0, 2.4, 0))} fov={56} /></>);
    }, grade: "brightness(0.95)" },
    // 4–5. восемь глаз — крупно, фокус наводится
    { from: T.acht, render: (f) => {
      const u = (f - T.acht) / (T.entdeckt - T.acht);
      const eye = SP.clone().add(V(-0.4, 2.6, 3.9));
      const pos = eye.clone().add(V(-1.6 + u * 2.2, 0.6 - u * 0.4, 7.5 - u * 2));
      return (<><AntWorld f={f} eye={pos} dim={0.7} ck="shelter" clear={SHELTER_CLEAR}><Shelter /><Spider pos={SP} yaw={-0.15 + Math.sin(f / 30) * 0.08} f={f} s={1} /></AntWorld><Eye pos={pos} look={eye} fov={40} /></>);
    }, blur: (f) => lin(f, [T.acht, T.acht + 20, T.scharf, T.scharf + 20], [0, 0, 6, 0]) },
    // 6. заметил: приседает, готовится к прыжку
    { from: T.entdeckt, render: (f) => {
      const pos = V(0.4 + Math.sin(f / 30) * 0.3, 3.3, -10 - lin(f, [T.entdeckt, T.springt], [0, 3]));
      return (<><AntWorld f={f} eye={pos} dim={0.7} ck="shelter" clear={SHELTER_CLEAR}><Shelter /><Spider pos={SP} yaw={Math.PI + faceTo(SP, pos)} f={f} s={1} crouch={ip(f, [T.entdeckt, T.springt], [0, 1])} /></AntWorld><Eye pos={pos} look={SP.clone().add(V(0, 1.6, 0))} fov={54} /></>);
    }, shake: (f) => lin(f, [T.springt - 20, T.springt], [0, 1.5]) },
    // 7. прыжок — дугой, вид сбоку, за ним тянется страховочная нить
    { from: T.springt, flash: "white", render: (f) => {
      const u = ip(f, [T.springt + 4, T.renn - 30], [0, 1]);
      const p = V(lin(u, [0, 1], [-30, 30]), Math.sin(u * Math.PI) * 22, -34);
      const cam = V(0, 6, 14);
      return (<><AntWorld f={f} eye={cam} dim={0.85} ck="jump" clear={(x, z) => CLEAR(x, z) || (Math.abs(z + 34) < 14 && Math.abs(x) < 45) || (Math.abs(x) < 10 && z > -34 && z < 16)}><Spider pos={p} yaw={Math.PI / 2} pitch={(0.5 - u) * 0.7} f={f} s={1} crouch={u > 0.95 ? 1 : 0} /><mesh position={[(p.x - 30) / 2, p.y / 2, -34]} rotation={[0, 0, Math.atan2(p.y, p.x + 30) + Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, Math.hypot(p.x + 30, p.y), 6]} /><meshBasicMaterial color="#f4f4f4" transparent opacity={0.8} /></mesh></AntWorld><Eye pos={cam} look={V(p.x * 0.7, 6 + p.y * 0.6, -34)} fov={62} /></>);
    } },
    // 8. бежишь наружу, в открытое место
    { from: T.renn, render: (f) => {
      const w = walkCam(f, { from: V(0, 0, -10), yaw: Math.PI, speed: 0.45, run: 1, pitch: 0.05, t0: T.renn });
      return (<><AntWorld f={f} eye={w.pos} mood={f > T.donner - 30 ? "grey" : "morning"} ck="shelter" clear={SHELTER_CLEAR}><Shelter /></AntWorld><Eye pos={w.pos} look={w.look} fov={70} /><Feet w={w} k={K_ANT} /></>);
    }, shake: () => 1.2 },
    // 9. гром: небо темнеет, вспышка
    { from: T.donner, flash: "white", render: (f) => {
      const pos = V(Math.sin(f / 20) * 0.3, 4.4 + Math.abs(Math.sin(f * 0.2)) * 0.1, 40 - (f - T.donner) * 0.04);
      const fl = Math.max(0, 1 - Math.abs(f - T.donner - 18) / 6);
      return (<><AntWorld f={f} eye={pos} mood="storm" dim={1 + fl * 2} wind={3} /><Eye pos={pos} look={pos.clone().add(V(2, 7, -10))} fov={70} /></>);
    } },
    // 10. настоящая съёмка дождя на уровне земли
    { from: T.regnen, video: { src: "rain", start: 1, label: "ECHTE AUFNAHME · Regen auf Bodenhöhe", z0: 1.04, z1: 1.2, y: 0.2 } },
    // 11. одна капля летит прямо на тебя (замедленно) — и бьёт рядом
    { from: T.tropfen, render: (f) => {
      const pos = V(0, 4.4, 0);
      const hit = T.schwer + 20;
      const one = [{ t: hit, x: 6, z: -8, r: 2.2 }];
      const lookUp = ip(f, [T.tropfen, hit - 30, hit - 6], [1, 1, 0]);
      return (<><AntWorld f={f} eye={pos} mood="storm" wind={2.5}><RainStreaks f={f} center={V(0, 0, -40)} n={40} R={90} H={240} />{f < hit ? <mesh position={[6, (hit - f) * 2.6 + 2.2, -8]} scale={[2.2, 2.6, 2.2]}><sphereGeometry args={[1, 32, 24]} /><meshPhysicalMaterial color="#e6f4ff" transparent opacity={0.6} roughness={0.02} clearcoat={1} envMapIntensity={2} /></mesh> : null}<Rain f={f} impacts={one} /></AntWorld><Eye pos={pos} look={pos.clone().add(V(6 * 0.8, lookUp * 30 - 2, -8))} fov={64} /></>);
    }, shake: (f) => lin(f, [T.schwer + 20, T.schwer + 26, T.faellt], [0, 7, 0]) },
    // 12–14. ливень: капли падают со скоростью ~30 км/ч, одна — рядом «как ведро»
    { from: T.faellt, render: (f) => {
      const pos = V(Math.sin(f / 15) * 0.3, 4.3, 0);
      const yaw = Math.sin(f / 40) * 0.6;
      return (<><AntWorld f={f} eye={pos} mood="storm" wind={2.5} wet={lin(f, [T.faellt, T.explo], [0.3, 0.9])}><RainStreaks f={f} center={V(0, 0, -40)} n={60} R={90} H={240} /><Rain f={f} impacts={f > T.explo - 20 ? imp2 : imp} /></AntWorld><Eye pos={pos} look={pos.clone().add(V(Math.sin(yaw) * 10, 0.6, -Math.cos(yaw) * 10))} fov={68} /></>);
    }, shake: (f) => (Math.abs(f - T.eimer - 10) < 8 ? 8 : 1), blur: (f) => (Math.abs(f - T.eimer - 12) < 10 ? 4 : 0) },
    // 15. лужи становятся озёрами — вода поднимается к глазам
    { from: T.pfuetz, render: (f) => {
      const lvl = lin(f, [T.pfuetz, T.landet], [0.2, 3.2]);
      const pos = V(Math.sin(f / 14) * 0.25, 4.4 + Math.sin(f / 9) * 0.08, 0);
      return (<><AntWorld f={f} eye={pos} mood="storm" wet={1}><RainStreaks f={f} center={V(0, 0, -40)} n={60} R={90} H={240} /><Rain f={f} impacts={imp2} water={lvl} /><Flood level={lvl} f={f} /></AntWorld><Eye pos={pos} look={pos.clone().add(V(Math.sin(f / 30) * 4, -1.5, -10))} fov={66} roll={Math.sin(f / 16) * 0.05} /></>);
    }, shake: () => 1 },
    // 16. на тебя падает тень: садится дрозд
    { from: T.landet, flash: "none", render: (f) => {
      const pos = V(0, 4.4, 0);
      const land = ip(f, [T.landet, T.landet + 28], [0, 1]);
      const B = V(20, 0, -260);
      return (<><AntWorld f={f} eye={pos} mood="grey" wet={1} fogFar={1600} ck="bird" clear={(x, z) => CLEAR(x, z) || (x * x + (z + 200) * (z + 200) < 140 * 140) || (Math.abs(x) < 12 && z < 0 && z > -100)}><Flood level={3} f={f} /><Blackbird pos={B} yaw={0.15} f={f} land={land} flap={1 - land} /></AntWorld><Eye pos={pos} look={V(B.x * 0.6, lin(f, [T.landet, T.landet + 28], [400, 120]), B.z)} fov={70} /></>);
    }, shake: (f) => lin(f, [T.landet + 26, T.landet + 31, T.amsel], [0, 5, 0]) },
    // 17. архив: птица ищет корм
    { from: T.amsel, video: { src: "bird", start: 0.2, label: "ARCHIVFILM · Vögel fressen Insekten", z0: 1.03, z1: 1.12 } },
    // 18. клюв опускается прямо на тебя
    { from: T.snack, render: (f) => {
      const pos = V(0, 4.4, 0);
      const B = V(10, 0, -150);
      const pk = ip(f, [T.snack, T.snack + 50], [0, 1]);
      return (<><AntWorld f={f} eye={pos} mood="grey" wet={1} fogFar={1600} ck="bird" clear={(x, z) => CLEAR(x, z) || (x * x + (z + 200) * (z + 200) < 140 * 140) || (Math.abs(x) < 12 && z < 0 && z > -100)}><Flood level={3} f={f} /><Blackbird pos={B} yaw={0} f={f} peck={pk} /></AntWorld><Eye pos={pos} look={V(B.x * 0.5, 150 - pk * 100, B.z)} fov={72} /></>);
    }, shake: (f) => lin(f, [T.snack + 40, T.snack + 50], [0, 6]) },
  ];
  const sfx: Snd[] = [
    ...stepSounds(0, T.ruhe, 1, 0.08, "steps_leaves"),
    { at: T.ruhe + 4, src: "breath_long", vol: 0.25, len: 120 },
    { at: T.spinne, src: "heart", vol: 0.25, len: 120 },
    { at: T.springt + 2, src: "whoosh", vol: 0.4, len: 30 },
    ...stepSounds(T.renn, T.donner, 1, 0.08, "steps_leaves"),
    { at: T.donner + 14, src: "thunder", vol: 0.55, len: 200 },
    { at: T.schwer + 20, src: "splash", vol: 0.45, len: 40 },
    { at: T.eimer + 10, src: "splash", vol: 0.55, len: 40, rate: 0.8 },
    { at: T.landet, src: "wings", vol: 0.45, len: 60 },
    { at: T.amsel - 6, src: "blackbird", vol: 0.35, len: 120 },
    { at: T.snack + 30, src: "whoosh_deep", vol: 0.35, len: 40 },
  ];
  return (
    <AmShell i={4} shots={shots} fade={fade} sfx={sfx}
      amb={[{ src: "wind", vol: 0.1, to: T.donner }, { src: "rain", vol: 0.32, from: T.regnen - 20, fade: 30 }, { src: "rain_low", vol: 0.2, from: T.faellt }]} />
  );
};
const faceTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z) - Math.PI;

// Финальная табличка и вопрос зрителю
const tafel = (rows: number) => (ctx: CanvasRenderingContext2D, W: number, H: number) => {
  ctx.fillStyle = "#f4efe4"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#1e1b18"; ctx.font = "900 72px IceMont"; ctx.textAlign = "center"; ctx.fillText("DIE TAFEL", W / 2, 92); ctx.fillRect(50, 114, W - 100, 7);
  const R = [["DU", "EIN PAAR STUNDEN"], ["ARBEITERIN (WEGAMEISE)", "1–2 JAHRE"], ["IHRE KÖNIGIN", "FAST 30 JAHRE"]];
  R.forEach(([a, b], i) => { ctx.globalAlpha = i < rows ? 1 : 0.1; ctx.textAlign = "left"; ctx.font = "900 44px IceMont"; ctx.fillStyle = "#1e1b18"; ctx.fillText(a, 56, 210 + i * 100); ctx.textAlign = "right"; ctx.font = "800 44px IceType"; ctx.fillStyle = i === 0 ? "#d7263d" : "#1f7a3a"; ctx.fillText(b, W - 56, 210 + i * 100); });
  ctx.globalAlpha = 1;
};
const question = (ctx: CanvasRenderingContext2D, W: number, H: number) => {
  ctx.fillStyle = "#f4efe4"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#1e1b18"; ctx.font = "900 62px IceMont"; ctx.textAlign = "center";
  ctx.fillText("WAS WÜRDEST DU", W / 2, 120); ctx.fillText("ALS ERSTES TUN?", W / 2, 200);
  ctx.font = "800 40px IceType"; ctx.fillStyle = "#d7263d"; ctx.fillText("↓ Schreib es in die Kommentare ↓", W / 2, 300);
};
const BOARD_CLEAR = (x: number, z: number) => CLEAR(x, z) || (x * x + (z + 30) * (z + 30) < 34 * 34);

// =========================== ЧАСТЬ 6 ===========================
export const AM6: React.FC<{ fade?: boolean }> = ({ fade = true }) => {
  const at = ATS[5];
  const T = {
    ameise: at("Ameise") - 4, spinne: at("Spinne") - 4, tropfen: at("Regentropfen") - 4, tafel: at("Tafel") - 8, du: at("Du") - 4, arb: at("Arbeiterin") - 4, koen: at("Königin") - 4,
    insekt: at("Insekt") - 30, handy: at("Handy") - 10, akku: at("Akku"), nachricht: at("Nachricht"), welt: at("Welt"), erstes: at("Erstes") - 14, abo: at("abonniere") - 8, sonne: at("Sonne") - 30,
  };
  const rows = (f: number) => (f >= T.koen ? 3 : f >= T.arb ? 2 : f >= T.du ? 1 : 0);
  const shots: Shot[] = [
    // 1. вечер: сидишь под травинкой, дрожишь, солнце садится
    { from: 0, render: (f) => {
      const pos = V(0, 3.2 + Math.sin(f * 0.45) * 0.015, 0);
      const yaw = lin(f, [0, T.ameise], [-0.3, 0.25]);
      return (<><AntWorld f={f} eye={pos} mood="grey" dim={lin(f, [0, T.ameise], [1.2, 0.8])} /><Eye pos={pos} look={pos.clone().add(V(Math.sin(yaw) * 10, 2.5, -Math.cos(yaw) * 10))} fov={64} /><FPHands f={f} k={K_ANT} up={0.55} left={1} shiver={1.8} leftReach={V(-0.25, -0.45, -0.95)} /></>);
    }, grade: "saturate(1.1)" },
    // 2–4. быстрые вспышки воспоминаний: муравей, паук, капля
    { from: T.ameise, flash: "white", render: (f) => (<><AntWorld f={f} eye={V(0, 4.4, 0)}><Ant pos={V(0, 0, -9)} yaw={0} f={f} s={1.5} mand={0.5 + 0.5 * Math.sin(f / 4)} /></AntWorld><Eye pos={V(0.3, 2.2, -3 - (f - T.ameise) * 0.05)} look={V(0, 1, -9)} fov={52} /></>) },
    { from: T.spinne, flash: "white", render: (f) => (<><AntWorld f={f} eye={V(0, 4.4, 0)}><Spider pos={V(0, 0, -20)} yaw={0} f={f} s={1} crouch={0.6} /></AntWorld><Eye pos={V(0, 3, -10 - (f - T.spinne) * 0.06)} look={V(0, 2.5, -16)} fov={46} /></>) },
    { from: T.tropfen, flash: "white", render: (f) => (<><AntWorld f={f} eye={V(0, 4.4, 0)} mood="storm" wet={0.8}><RainStreaks f={f} center={V(0, 0, -40)} n={50} R={90} H={240} /><Rain f={f} impacts={[{ t: T.tropfen + 14, x: 1, z: -12, r: 2.4 }, { t: T.tropfen + 30, x: -6, z: -20, r: 2 }]} /></AntWorld><Eye pos={V(0, 4.4, 0)} look={V(0, 2, -12)} fov={60} /></>), shake: (f) => lin(f, [T.tropfen + 14, T.tropfen + 18, T.tafel], [0, 6, 0]) },
    // 5. табло среди травы; рядом рабочая и (позже) королева
    { from: T.tafel, flash: "white", render: (f) => {
      const a = lin(f, [T.tafel, T.insekt], [-0.35, 0.3]);
      const look = V(0, 9, -32);
      const pos = look.clone().add(V(Math.sin(a) * 40, -3 + (f - T.tafel) * 0.004, Math.cos(a) * 40));
      const qk = ip(f, [T.koen, T.koen + 30], [0, 1]);
      return (<><AntWorld f={f} eye={pos} mood="grey" dim={1.1} ck="board" clear={BOARD_CLEAR}>
        <group position={[0, 10, -34]} rotation={[-0.08, 0, 0]}><TextPanel pos={V(0, 0, 0)} w={32} h={16} draw={tafel(rows(f))} dep={rows(f)} /></group>
        <Bone a={V(-15, 0, -34.6)} b={V(-15, 3, -34.6)} r={0.6} color="#6b4b32" /><Bone a={V(15, 0, -34.6)} b={V(15, 3, -34.6)} r={0.6} color="#6b4b32" />
        <Ant pos={V(-12, 0, -22)} yaw={0.6} f={f} s={1.5} mand={0.3} look={Math.sin(f / 30) * 0.4} />
        {qk > 0.01 && <Ant pos={V(14 + (1 - qk) * 20, 0, -20)} yaw={-0.7} f={f} dist={(1 - qk) * 20} s={2.6} color="#24130b" mand={0.2} />}
      </AntWorld><Eye pos={pos} look={look} fov={50} /></>);
    } },
    // 6. королева крупно (живёт почти 30 лет)
    { from: T.insekt, render: (f) => {
      const a = (f - T.insekt) / 120;
      const Q = V(0, 0, -30);
      const pos = Q.clone().add(V(Math.sin(a + 0.4) * 22, 7, Math.cos(a + 0.4) * 22));
      return (<><AntWorld f={f} eye={pos} mood="grey" dim={1.1} ck="board" clear={BOARD_CLEAR}><Ant pos={Q} yaw={0.4} f={f} s={2.6} color="#24130b" mand={0.2} look={Math.sin(f / 25) * 0.5} /></AntWorld><Eye pos={pos} look={Q.clone().add(V(0, 3, 0))} fov={48} /></>);
    } },
    // 7. телефон: 1 % и последнее сообщение
    { from: T.handy, render: (f) => {
      const g = OFF[5] + f;
      const pos = V(Math.sin(f / 26) * 0.2, 3.4 + Math.sin(f / 11) * 0.05, -(f - T.handy) * 0.004);
      const draw = (ctx: CanvasRenderingContext2D, W: number, H: number) => {
        msgScreen(g, f, T.akku, "Akku: 1 %", "Bitte aufladen.", "!", false, T.nachricht, "Letzte Nachricht", "Gerät zu klein für diese Welt.")(ctx, W);
        if (f > T.welt + 30) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); }
      };
      return (<><AntWorld f={f} eye={pos} mood="grey" dim={0.6} /><Eye pos={pos} look={pos.clone().add(V(0.3 + Math.sin(f / 33) * 0.4, 1.2 - ip(f, [T.handy, T.handy + 20], [0, 4]), -10))} fov={62 - lin(f, [T.handy, T.erstes], [0, 6])} roll={Math.sin(f / 21) * 0.03} /><FPHands f={f} k={K_ANT} up={ip(f, [T.handy, T.handy + 20], [0, 1])} left={0} shiver={1.2} phone={draw} /></>);
    } },
    // 8. вопрос зрителю
    { from: T.erstes, render: (f) => {
      const u = (f - T.erstes) / (T.abo - T.erstes);
      const look = V(0, 9, -32);
      const pos = look.clone().add(V(Math.sin(u * 0.5 - 0.25) * 34, -2, 34 - u * 8));
      return (<><AntWorld f={f} eye={pos} mood="grey" dim={0.9} ck="board" clear={BOARD_CLEAR}><group position={[0, 10, -34]} rotation={[-0.08, 0, 0]}><TextPanel pos={V(0, 0, 0)} w={32} h={16} draw={question} /></group><Bone a={V(-15, 0, -34.6)} b={V(-15, 3, -34.6)} r={0.6} color="#6b4b32" /><Bone a={V(15, 0, -34.6)} b={V(15, 3, -34.6)} r={0.6} color="#6b4b32" /><Ant pos={V(-12, 0, -22)} yaw={0.6} f={f} s={1.5} look={Math.sin(f / 30) * 0.4} /></AntWorld><Eye pos={pos} look={look} fov={50} /></>);
    } },
    // 9. тизер: мир без солнца — солнце гаснет, всё темнеет и покрывается инеем
    { from: T.abo, flash: "white", render: (f) => {
      const k = ip(f, [T.sonne, T.sonne + 60], [0, 1]);
      const pos = V(Math.sin(f / 30) * 0.3, 4.4 + Math.abs(Math.sin(f * 0.15)) * 0.08, -(f - T.abo) * 0.03);
      return (<><AntWorld f={f} eye={pos} mood="grey" dim={1 - k * 0.85} />
        <mesh position={[pos.x + 400, 2400, pos.z - 2000]}><sphereGeometry args={[130, 32, 20]} /><meshBasicMaterial color={new THREE.Color("#ffd27a").lerp(new THREE.Color("#120c08"), k)} fog={false} /></mesh>
        <Eye pos={pos} look={pos.clone().add(V(2, 4 + lin(f, [T.abo, T.abo + 60], [0, 1]) * 8, -10))} fov={68} /></>);
    }, grade: "saturate(1.05)" },
  ];
  const overlay = (f: number) => (
    <>
      {f >= T.abo && <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: "IceMont", fontWeight: 900, fontSize: 120, color: "#FFD60A", textShadow: "0 8px 30px rgba(0,0,0,0.7)", opacity: interpolate(f, [T.abo, T.abo + 10], [0, 1], cl), transform: `scale(${interpolate(f, [T.abo, T.abo + 10], [0.7, 1], cl)})` }}>ABONNIEREN</div>}
    </>
  );
  const sfx: Snd[] = [
    { at: 4, src: "breath_long", vol: 0.22, len: 200 },
    { at: T.ameise, src: "whoosh", vol: 0.25, len: 20 },
    { at: T.spinne, src: "whoosh", vol: 0.25, len: 20 },
    { at: T.tropfen + 14, src: "splash", vol: 0.35, len: 30 },
    { at: T.du, src: "notif", vol: 0.15, len: 30 }, { at: T.arb, src: "notif", vol: 0.15, len: 30 }, { at: T.koen, src: "notif", vol: 0.15, len: 30 },
    { at: T.akku, src: "vibrate", vol: 0.2, len: 30 }, { at: T.nachricht, src: "notif", vol: 0.25, len: 40 },
    { at: T.abo, src: "whoosh_deep", vol: 0.3, len: 80 },
  ];
  return (
    <AmShell i={5} shots={shots} fade={fade} sfx={sfx} overlay={overlay} musicVol={0.2}
      amb={[{ src: "wind_cold", vol: 0.14 }, { src: "amb_dawn", vol: 0.05, to: T.handy }]} />
  );
};
