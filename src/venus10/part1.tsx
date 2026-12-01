// «Wie lange würdest DU auf der Venus überleben?» (10-мин, 3D) — часть 1: Ankunft.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BatteryHud, FPS, Grain, Stamp, Timer, makeAt } from "../eiszeit/kit";
import { Eyelids } from "../eiszeit/part1";
import { Visor } from "../sgr/space";
import { Cam, CloudRoom, Clouds, Hands, Helmet, Molecule, Orbit, Planet, Ready, Stars, Sun, V, cl, hash, ip, scr, useCloudLayers } from "./kit3d";
import { VOICE } from "./voice1";

const LEAD = 6;
const at = makeAt(VOICE, LEAD);
export const P1_FRAMES = Math.ceil((VOICE.dur + 1.6) * FPS) + LEAD;

const T = {
  himmel: at("Himmel"), boden: at("Boden"), nebel: at("Nur"),
  space: at("Willkommen") - 4, solar: at("Dem") - 4, twin: at("Fast") - 4, evil: at("Aber") - 4,
  air: at("Die") - 4, choke: at("ersticken"), suit: at("Also") - 4, suitOn: at("Raumanzug") + 6,
  phone: at("Und", 1) - 4, full: at("Hundert"), msg: at("Nachricht"), mast: at("Funkmast"), far: at("achtunddreißig") - 4,
  clock: at("Wir") - 4, uhr: at("Uhr"), akku: at("Akku", 2), run: at("läuft"),
};

// ---------- сцены ----------
const InClouds: React.FC<{ f: number; a: number; b: number; speed?: number; tiltUp?: number; tiltDown?: number }> = ({ f, a, b, speed = 1, tiltUp = 0, tiltDown = 0 }) => {
  const z = -(f - a) * 0.05 * speed;
  const pitch = tiltUp * 10 - tiltDown * 10;
  const roll = Math.sin(f / 60) * 0.06;
  return (
    <>
      <color attach="background" args={["#f1d9a6"]} />
      <fog attach="fog" args={["#efd3a0", 25, 150]} />
      <CloudRoom f={f} y={22} seed={3} />
      <Cam pos={V(Math.sin(f / 90) * 1.5, 22 + Math.sin(f / 70) * 0.6, z)} look={V(Math.sin(f / 90) * 1.5 + Math.sin(f / 50) * 0.8, 22 + pitch, z - 10)} fov={60} roll={roll} />
      {b < 0 && null}
    </>
  );
};

const SpaceVenus: React.FC<{ f: number }> = ({ f }) => {
  const d = ip(f, [T.space, T.solar], [1.15, 4.2]);
  return (
    <>
      <color attach="background" args={["#02030a"]} />
      <Stars />
      <ambientLight intensity={0.06} />
      <directionalLight position={[-8, 2, 5]} intensity={3.4} color="#fff4e0" />
      <Planet map="venus_tex.jpg" r={1} spin={f * 0.003} atmo="#ffd89a" />
      <Cam pos={V(0.3 * d, 0.25 * d, d)} look={V(0, 0, 0)} fov={45} />
    </>
  );
};

const Solar: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - T.solar) / 30;
  const ang = (r: number, w: number, p: number) => V(Math.cos(p + t * w) * r, 0, Math.sin(p + t * w) * r);
  const camA = ip(f, [T.solar, T.twin], [0.2, 0.9]);
  return (
    <>
      <color attach="background" args={["#02030a"]} />
      <Stars />
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 0, 0]} intensity={400} distance={0} decay={1.2} color="#fff2d0" />
      <Sun pos={V(0, 0, 0)} r={1.4} />
      <Orbit r={4} opacity={0.25} /><Orbit r={7} color="#ffd166" opacity={0.85} /><Orbit r={10} opacity={0.25} />
      <mesh position={ang(4, 0.8, 1)}><sphereGeometry args={[0.25, 32, 24]} /><meshStandardMaterial color="#9d968e" /></mesh>
      <Planet map="venus_tex.jpg" pos={ang(7, 0.45, 2.2)} r={0.55} atmo="#ffd89a" spin={t * 0.1} />
      <Planet map="earth.jpg" pos={ang(10, 0.3, 3.4)} r={0.58} atmo="#8fc4ff" spin={t * 0.5} />
      <Cam pos={V(Math.cos(camA) * 15, ip(f, [T.solar, T.twin], [9, 6]), Math.sin(camA) * 15)} look={V(0, 0, 0)} fov={45} />
    </>
  );
};

const Twins: React.FC<{ f: number }> = ({ f }) => {
  const gap = ip(f, [T.twin, at("Zwilling") , T.evil], [3.4, 2.4, 2.3]);
  const evil = ip(f, [T.evil, at("böse") + 6], [0, 1]);
  const earthX = -gap / 2 - evil * 6;
  const pulse = evil * (0.6 + 0.4 * Math.sin(f / 3));
  const camZ = ip(f, [T.twin, T.evil, T.air], [7, 5.8, 3.2]);
  const camX = interpolate(evil, [0, 1], [0, gap / 2]);
  const shake = evil > 0.5 ? Math.sin(f * 2.1) * 0.03 : 0;
  return (
    <>
      <color attach="background" args={["#02030a"]} />
      <Stars />
      <ambientLight intensity={0.1} />
      <directionalLight position={[-6, 2, 6]} intensity={3} color="#fff4e0" />
      <Planet map="earth.jpg" pos={V(earthX, 0, 0)} r={1} spin={f * 0.01} atmo="#8fc4ff" />
      <Planet map="venus_tex.jpg" pos={V(gap / 2, 0, 0)} r={0.95} spin={-f * 0.004} atmo={evil > 0.3 ? "#ff5a2a" : "#ffd89a"} emissive="#ff2a00" ei={pulse * 0.6} />
      <Cam pos={V(camX + shake, 0.4 + shake, camZ)} look={V(camX, 0, 0)} fov={42} />
    </>
  );
};

const Air: React.FC<{ f: number }> = ({ f }) => {
  const mols = useMemo(() => Array.from({ length: 100 }, (_, i) => ({ co2: i >= 4, p: V((hash(i, 41) - 0.5) * 14, (hash(i, 42) - 0.5) * 8, -hash(i, 43) * 22), r: hash(i, 44) * 6 })), []);
  const rush = ip(f, [T.choke - 6, T.choke + 30], [0, 1]);
  const camZ = 6 - (f - T.air) * 0.03 - rush * 6;
  return (
    <>
      <color attach="background" args={["#d8b070"]} />
      <fog attach="fog" args={["#d8b070", 4, 30]} />
      <ambientLight intensity={0.9} color="#ffe2b0" />
      <directionalLight position={[4, 6, 6]} intensity={2} color="#fff2d6" />
      {mols.map((m, i) => (
        <Molecule key={i} co2={m.co2} pos={m.p.clone().add(V(Math.sin(f / 40 + i) * 0.3, Math.cos(f / 50 + i) * 0.3, rush * 10 * (0.5 + hash(i, 45))))} rot={m.r + f * 0.02} />
      ))}
      <Cam pos={V(Math.sin(f / 80) * 0.8, 0, camZ)} look={V(0, 0, camZ - 10)} fov={55} />
    </>
  );
};

const Suit: React.FC<{ f: number }> = ({ f }) => {
  const k = ip(f, [T.suit, T.suitOn], [0, 1]);
  return (
    <>
      <color attach="background" args={["#e3be7f"]} />
      <fog attach="fog" args={["#e3be7f", 6, 40]} />
      <ambientLight intensity={1} color="#ffe6b8" />
      <directionalLight position={[3, 5, 6]} intensity={2.4} color="#fff2d6" />
      <Clouds layers={useCloudLayers(30, 10, 0.7, 40, 9)} f={f} vertical />
      <Helmet pos={V(0, 0, 0)} rot={interpolate(k, [0, 1], [-0.6, 0])} />
      <Cam pos={V(0, 0.1, interpolate(k, [0, 1], [5, 0.9]))} look={V(0, 0.05, 0)} fov={45} />
    </>
  );
};

const PhoneScene: React.FC<{ f: number }> = ({ f }) => {
  const up = ip(f, [T.phone, T.phone + 25], [0, 1]);
  const draw = (ctx: CanvasRenderingContext2D, W: number) => {
    scr.text(ctx, f >= T.msg ? "Kein Netz" : "", 30, 50, 22, "#fff", 700, "left");
    scr.text(ctx, f >= T.full ? "100 %" : "", W - 30, 50, 22, "#fff", 700, "right");
    scr.text(ctx, "??:??", W / 2, 330, 96, "#fff", 800);
    if (f >= T.full) scr.battery(ctx, W, 420, 100);
    scr.notif(ctx, W, 80, "Kein Netz", f >= T.mast ? "Nächster Mast: 38 Mio. km" : "Keine Verbindung", ip(f, [T.msg, T.msg + 10], [0, 1]), "✕");
  };
  return (
    <>
      <color attach="background" args={["#f1d9a6"]} />
      <fog attach="fog" args={["#efd3a0", 25, 150]} />
      <ambientLight intensity={1.1} color="#ffe6b8" />
      <directionalLight position={[2, 6, 4]} intensity={1.8} color="#fff2d6" />
      <CloudRoom f={f} y={15} seed={21} />
      <Cam pos={V(0, 15, -(f - T.phone) * 0.02)} look={V(Math.sin(f / 70) * 0.5, 14.8, -(f - T.phone) * 0.02 - 10)} fov={50} />
      <Hands up={up} f={f} phone={draw} />
    </>
  );
};

const Far: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - T.far) / (T.clock - T.far);
  const pv = V(-6, 0, 0), pe = V(6, 0, 0);
  const dots = Array.from({ length: 14 }, (_, i) => {
    const s = ((t * 2.2 + i / 14) % 1);
    const fade = s > 0.6 ? Math.max(0, 1 - (s - 0.6) / 0.25) : 1;
    return { p: pv.clone().lerp(pe, s).add(V(0, Math.sin(s * Math.PI) * 2, 0)), o: fade };
  });
  return (
    <>
      <color attach="background" args={["#02030a"]} />
      <Stars />
      <ambientLight intensity={0.12} />
      <directionalLight position={[0, 3, 8]} intensity={2.6} />
      <Planet map="venus_tex.jpg" pos={pv} r={0.9} spin={f * 0.004} atmo="#ffd89a" />
      <Planet map="earth.jpg" pos={pe} r={0.95} spin={f * 0.01} atmo="#8fc4ff" />
      {dots.map((d, i) => <mesh key={i} position={d.p} scale={d.o}><sphereGeometry args={[0.09, 12, 8]} /><meshBasicMaterial color="#7cc8f2" /></mesh>)}
      <Cam pos={V(0, ip(f, [T.far, T.clock], [1.5, 3]), ip(f, [T.far, T.clock], [10, 15]))} look={V(0, 0, 0)} fov={50} />
    </>
  );
};

const Run: React.FC<{ f: number }> = ({ f }) => {
  const sp = ip(f, [T.clock, T.run, P1_FRAMES], [1, 1.5, 6]);
  const z = -(f - T.clock) * 0.05 * sp;
  return (
    <>
      <color attach="background" args={["#f1d9a6"]} />
      <fog attach="fog" args={["#efd3a0", 25, 150]} />
      <ambientLight intensity={1.15} color="#ffe6b8" />
      <directionalLight position={[2, 8, 3]} intensity={1.3} />
      <CloudRoom f={f} y={15} seed={33} />
      <Cam pos={V(Math.sin(f / 60) * 1.2, 15, z)} look={V(Math.sin(f / 60) * 1.2 + Math.sin(f / 40) * 0.5, 14.6, z - 10)} fov={58} roll={Math.sin(f / 45) * 0.05} />
    </>
  );
};

const Scene: React.FC<{ f: number }> = ({ f }) => (
  <Ready f={f}>
    {f < T.space ? <InClouds f={f} a={0} b={T.space} speed={f > T.nebel ? 2 : 1} tiltUp={ip(f, [T.himmel - 6, T.himmel + 10, T.boden - 6], [0, 1, 0])} tiltDown={ip(f, [T.boden - 6, T.boden + 10, T.nebel], [0, 1, 0])} />
      : f < T.solar ? <SpaceVenus f={f} />
      : f < T.twin ? <Solar f={f} />
      : f < T.air ? <Twins f={f} />
      : f < T.suit ? <Air f={f} />
      : f < T.phone ? <Suit f={f} />
      : f < T.far ? <PhoneScene f={f} />
      : f < T.clock ? <Far f={f} />
      : <Run f={f} />}
  </Ready>
);

export const VenusXPart1: React.FC<{ fade?: boolean }> = ({ fade = true }) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [0, 12, 20, 26, 32, at("Augen") + 4, at("Augen") + 14], [0, 0.3, 0.3, 0.05, 0.45, 0.5, 1], cl);
  const flash = (c: number, w = 10) => interpolate(f, [c - w, c, c + w], [0, 1, 0], cl);
  const visorOn = f >= T.suitOn && f < T.far ? 1 : f >= T.clock ? 1 : 0;
  const choke = interpolate(f, [T.choke, T.choke + 20, T.suit - 2, T.suit + 6], [0, 0.6, 0.6, 0], cl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 45, near: 0.05, far: 2000 }}>
        <Scene f={f} />
      </ThreeCanvas>
      {f < 60 && <Eyelids open={open} />}
      <AbsoluteFill style={{ background: "#fdf0cf", opacity: Math.max(flash(T.space, 8), flash(T.suitOn, 8)) }} />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(flash(T.solar, 6), flash(T.twin, 6), flash(T.air, 6), flash(T.phone, 6), flash(T.far, 6), flash(T.clock, 6)) * 0.85 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(120,0,0,0) 30%, rgba(90,0,0,0.95) 100%)", opacity: choke }} />
      {f >= T.evil && f < T.air && <Stamp x={1250} y={240} start={at("böse")} rot={-7} size={90}>DER BÖSE</Stamp>}
      {f >= T.air && f < T.suit && <div style={{ position: "absolute", left: 960, top: 70, transform: "translateX(-50%)", fontFamily: "IceMont", fontWeight: 900, fontSize: 120, color: "white", textShadow: "0 8px 0 rgba(0,0,0,0.4)" }}>{Math.round(ip(f, [at("sechsundneunzig") - 4, at("Prozent") + 4], [0, 96]))} % CO₂</div>}
      <Visor on={visorOn} o2="100 %" />
      {(f >= T.clock) && <Timer appear={T.uhr} run={T.run} move={T.run + 8} />}
      <BatteryHud appear={T.akku} pct={interpolate(f, [T.run, P1_FRAMES], [100, 99], cl)} big={interpolate(f, [T.akku, T.akku + 6, P1_FRAMES], [0, 0.8, 0.8], cl) * (f < T.run + 20 ? 1 : interpolate(f, [T.run + 20, T.run + 30], [1, 0], cl))} />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)" }} />
      <Grain />
      {fade && <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [P1_FRAMES - 10, P1_FRAMES], [0, 1], cl) }} />}
      <Sequence from={LEAD}><Audio src={staticFile("venus10/p1/voice.mp3")} /></Sequence>
      <Audio src={staticFile("venus10/music.mp3")} loop volume={(fr) => interpolate(fr, [0, 60], [0, 0.13], cl)} />
      <Audio src={staticFile("iceage/wind.mp3")} loop volume={(fr) => (fr < T.space || fr >= T.phone && fr < T.far || fr >= T.clock ? 0.12 : 0.02)} />
      {[T.space, T.solar, T.twin, T.air, T.suit, T.phone, T.far, T.clock].map((s, i) => <Sequence key={i} from={s - 6} durationInFrames={40}><Audio src={staticFile("iceage/whoosh.mp3")} volume={0.18} /></Sequence>)}
      <Sequence from={at("böse")} durationInFrames={30}><Audio src={staticFile("sfx/vine-boom.wav")} volume={0.2} /></Sequence>
      <Sequence from={T.msg} durationInFrames={40}><Audio src={staticFile("sfx/ding.wav")} volume={0.2} /></Sequence>
      {Array.from({ length: Math.ceil((P1_FRAMES - T.run) / FPS) }, (_, i) => <Sequence key={"t" + i} from={T.run + i * FPS} durationInFrames={5}><Audio src={staticFile("iceage/tick.wav")} volume={0.12} /></Sequence>)}
    </AbsoluteFill>
  );
};

