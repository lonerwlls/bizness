// 10-минутная Венера (3D) — части 7–12: поверхность, давление, вулканы, сутки, Венера-13, итог.
import React from "react";
import { interpolate } from "remotion";
import * as THREE from "three";
import { Cam, Hands, Planet, Stars, Sun, V, cl, hash, ip, tex } from "./kit3d";
import { Big, GLOW, SpaceVenus, notifPhone } from "./parts2to6";
import { Airship, CloudFly, PartShell, Shot, TextPanel } from "./props3d";
import { Can, Dragonfly, Dust, Ground, LeadBar, Lander, OrbitCam, Pizza, Slabs, SpinArrow, Submarine, SurfaceEnv, Volcano, groundH } from "./surface3d";
import { ATS } from "./timeline";

const HAZE = (k = 1) => <div style={{ position: "absolute", inset: 0, opacity: 0.35 * k, background: "repeating-linear-gradient(0deg, rgba(255,140,40,0.12) 0px, rgba(255,140,40,0) 9px, rgba(255,90,20,0.10) 18px)", mixBlendMode: "screen", pointerEvents: "none" }} />;
const Surface: React.FC<{ glow?: number; avoid?: [number, number, number]; children?: React.ReactNode }> = ({ glow = 0, avoid, children }) => (
  <>
    <SurfaceEnv glow={glow} />
    <Ground />
    <Slabs glow={glow} avoid={avoid} />
    {children}
  </>
);
// Вид от первого лица на поверхности (камера на высоте глаз, медленный поворот)
const EyeCam: React.FC<{ f: number; a0: number; a1: number; t0: number; t1: number; h?: number; pitch?: number; shake?: number }> = ({ f, a0, a1, t0, t1, h = 1.7, pitch = -0.15, shake = 0 }) => {
  const a = ip(f, [t0, t1], [a0, a1]);
  const sx = shake * Math.sin(f * 2.3) * 0.05, sy = shake * Math.cos(f * 3.1) * 0.05;
  return <Cam pos={V(sx, h + sy, 0)} look={V(Math.sin(a) * 10, h + pitch * 10, -Math.cos(a) * 10)} fov={55} />;
};
const surfPhone = (f: number, a: number, draw: (ctx: CanvasRenderingContext2D, W: number, H: number) => void, glow = 0.6, shake = 0) => (
  <Surface glow={glow}>
    <EyeCam f={f} a0={0.3} a1={-0.3} t0={a} t1={a + 300} shake={shake} />
    <Hands up={ip(f, [a, a + 22], [0, 1])} f={f} phone={draw} />
  </Surface>
);

// ======================= ЧАСТЬ 7 — Der Boden =======================
export const VX7: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[6];
  const land = at("landest") + 6;
  const t = { deg: at("Am") - 4, pizza: at("Das") - 4, lead: at("Heiß") - 4, globe: at("Und", 2) - 4, merc: at("Die") - 4, co2: at("Schuld") - 4 };
  const shots: Shot[] = [
    { from: 0, visor: true, render: (f) => {
      const k = ip(f, [0, land], [0, 1]);
      const shake = f >= land && f < land + 16 ? (16 - (f - land)) * 0.02 : 0;
      return <Surface glow={0.3}><Cam pos={V(shake, interpolate(k, [0, 1], [14, 1.7]) + shake, 2 - k * 2)} look={V(0, interpolate(k, [0, 1], [2, 1.4]), -10)} fov={55} /><Dust f={f} t0={land} c={V(0, 0, -1)} r0={0.6} /></Surface>;
    } },
    { from: t.deg, visor: true, render: (f) => <Surface glow={ip(f, [t.deg, t.pizza], [0.3, 0.8])}><EyeCam f={f} a0={-0.6} a1={0.4} t0={t.deg} t1={t.pizza} pitch={-0.05} /></Surface> },
    { from: t.pizza, render: (f) => <Surface glow={0.8} avoid={[2.5, -2, 3]}><Pizza pos={V(2.5, groundH(2.5, -2) + 0.05, -2)} burn={ip(f, [at("Pizzaofen") - 6, t.lead], [0, 1])} /><OrbitCam f={f} a0={0.3} a1={1} t0={t.pizza} t1={t.lead} r={2.6} h={1.5} look={V(2.5, 0.1, -2)} /></Surface> },
    { from: t.lead, render: (f) => <Surface glow={0.8} avoid={[2.2, 1.6, 3]}><LeadBar pos={V(2.2, groundH(2.2, 1.6), 1.6)} m={ip(f, [at("Blei"), t.globe - 6], [0, 1])} /><OrbitCam f={f} a0={0.7} a1={1.4} t0={t.lead} t1={t.globe} r={2.4} h={1.3} look={V(2.2, 0.1, 1.6)} /></Surface> },
    { from: t.globe, render: (f) => (
      <SpaceVenus f={f} d={ip(f, [t.globe, t.merc], [3.4, 2.8])} ang={(f - t.globe) * 0.01} surfSpin={(f - t.globe) * 0.02} radar={0.85}>
        <mesh scale={1.04}><sphereGeometry args={[1, 64, 48]} /><meshBasicMaterial color="#ff3a10" transparent opacity={0.35 + 0.1 * Math.sin(f / 6)} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      </SpaceVenus>
    ) },
    { from: t.merc, render: (f) => {
      const tt = (f - t.merc) / 30;
      return (
        <>
          <color attach="background" args={["#02030a"]} /><Stars /><ambientLight intensity={0.15} />
          <pointLight position={[0, 0, 0]} intensity={500} decay={1.2} distance={0} />
          <Sun pos={V(0, 0, 0)} r={1.6} />
          <mesh position={[Math.cos(tt * 0.6 + 1) * 4, 0, Math.sin(tt * 0.6 + 1) * 4]}><sphereGeometry args={[0.35, 32, 24]} /><meshStandardMaterial color="#9d968e" /></mesh>
          <group position={[Math.cos(tt * 0.35 + 2.5) * 7, 0, Math.sin(tt * 0.35 + 2.5) * 7]}>
            <Planet map="venus_tex.jpg" r={0.8} spin={tt * 0.1} atmo="#ff6a2a" emissive="#ff2a00" ei={ip(f, [at("heißer"), at("heißer") + 20], [0, 0.6])} />
          </group>
          <Cam pos={V(0, 9, 13)} look={V(0, 0, 0)} fov={45} />
        </>
      ); } },
    { from: t.co2, render: (f) => {
      const tt = (f - t.co2) / 30;
      const blanket = ip(f, [at("Decke") - 6, at("Decke") + 10], [0, 1]);
      const heat = ip(f, [t.co2, at("Form") + 10], [0, 1]);
      return (
        <>
          <color attach="background" args={["#02030a"]} /><Stars /><ambientLight intensity={0.25} />
          <directionalLight position={[-10, 3, 4]} intensity={2.4} />
          <Planet map="venus_radar.jpg" r={1.6} spin={tt * 0.05} emissive="#ff2a00" ei={heat * 0.7} />
          <mesh scale={2.1}><sphereGeometry args={[1, 64, 48]} /><meshStandardMaterial color="#e8b860" transparent opacity={0.15 + blanket * 0.25} depthWrite={false} side={THREE.DoubleSide} /></mesh>
          {Array.from({ length: 10 }, (_, i) => {
            const s = ((tt * 0.7 + i * 0.1) % 1);
            const y = (i - 4.5) * 0.25;
            return <mesh key={"in" + i} position={[-9 + s * 7.4, y, 0]}><sphereGeometry args={[0.09, 10, 8]} /><meshBasicMaterial color="#ffe9a8" /></mesh>;
          })}
          {Array.from({ length: 14 }, (_, i) => {
            const s = ((tt * 0.5 + i / 14) % 1), a = i * 0.45 + tt;
            const rr = s < 0.5 ? 1.6 + s * 2 * 0.45 : 2.05 - (s - 0.5) * 2 * 0.45;
            return <mesh key={"hr" + i} position={[Math.cos(a) * rr, Math.sin(a * 1.3) * 0.6, Math.sin(a) * rr]}><sphereGeometry args={[0.08, 10, 8]} /><meshBasicMaterial color="#ff3a10" /></mesh>;
          })}
          <Cam pos={V(Math.sin(tt * 0.15) * 6, 1.8, Math.cos(tt * 0.15) * 6)} look={V(-0.8, 0, 0)} fov={50} />
        </>
      ); } },
  ];
  return <PartShell i={6} shots={shots} fade={fade} o2={[92, 88]} sfx={[{ at: land, src: "sfx/vine-boom.wav", vol: 0.25 }]}
    overlay={(f) => <>
      {f >= t.deg && f < t.globe && HAZE(1)}
      <Big show={f >= at("vierhundertvierundsechzig") - 4 && f < t.globe} size={150} color="#ffd166">{Math.round(ip(f, [at("vierhundertvierundsechzig") - 4, at("Grad") + 10], [20, 464]))} °C</Big>
      <Big show={f >= t.merc && f < t.co2} size={80} top={900}>☿ ≈ 170 °C · ♀ 464 °C</Big>
      <Big show={f >= at("Treibhauseffekt") && f < 99999} size={100}>TREIBHAUSEFFEKT</Big>
    </>} />;
};

// ======================= ЧАСТЬ 8 — Der Druck =======================
export const VX8: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[7];
  const t = { stack: at("Die") - 4, ocean: at("Stell") - 4, sub: at("Ein") - 4, can: at("Eine") - 4, probe: at("Die", 2) - 4, phone: at("Dein") - 4 };
  const shots: Shot[] = [
    { from: 0, visor: true, render: (f) => <Surface glow={0.6}><EyeCam f={f} a0={0} a1={0} t0={0} t1={t.stack} pitch={ip(f, [0, t.stack], [-0.1, 0.9])} /></Surface> },
    { from: t.stack, render: (f) => {
      const n = Math.round(ip(f, [at("zweiundneunzig") - 10, at("Erde") + 6], [1, 92]));
      return (
        <Surface glow={0.6}>
          {Array.from({ length: n }, (_, i) => <mesh key={i} position={[0, 0.1 + i * 0.12, 0]}><cylinderGeometry args={[0.9, 0.9, 0.1, 32]} /><meshStandardMaterial color={i === 0 ? "#3d7fd8" : "#c8763a"} roughness={0.6} /></mesh>)}
          <mesh position={[2.2, 0.1, 0]}><cylinderGeometry args={[0.9, 0.9, 0.1, 32]} /><meshStandardMaterial color="#3d7fd8" /></mesh>
          <OrbitCam f={f} a0={0.9} a1={1.3} t0={t.stack} t1={t.ocean} r={ip(f, [t.stack, t.ocean], [6, 16])} h={ip(f, [t.stack, t.ocean], [2, 8])} look={V(1, ip(f, [t.stack, t.ocean], [1, 5.5]), 0)} />
        </Surface>
      ); } },
    { from: t.ocean, render: (f) => {
      const d = ip(f, [t.ocean, t.sub], [0, 1]);
      const bg = new THREE.Color().lerpColors(new THREE.Color("#2d7bb8"), new THREE.Color("#020a18"), d).getStyle();
      return (
        <>
          <color attach="background" args={[bg]} /><fog attach="fog" args={[bg, 2, 30]} /><ambientLight intensity={1 - d * 0.6} color="#9fd8ff" />
          {Array.from({ length: 80 }, (_, i) => <mesh key={i} position={[(hash(i, 1) - 0.5) * 10, -d * 40 + ((f * 0.05 + hash(i, 2) * 10) % 10) - 5, -2 - hash(i, 3) * 8]}><sphereGeometry args={[0.04, 6, 4]} /><meshBasicMaterial color="#cfefff" transparent opacity={0.6} /></mesh>)}
          <Cam pos={V(0, -d * 40, 2)} look={V(0, -d * 40 - 3, -6)} fov={55} />
        </>
      ); } },
    { from: t.sub, render: (f) => (
      <>
        <color attach="background" args={["#041428"]} /><fog attach="fog" args={["#041428", 3, 25]} />
        <ambientLight intensity={0.6} color="#9fd8ff" /><directionalLight position={[0, 10, 4]} intensity={1.2} color="#bfe8ff" />
        <Submarine pos={V(0, 0, 0)} crush={ip(f, [at("zerquetscht") - 4, at("zerquetscht") + 16], [0, 1])} f={f} />
        <Cam pos={V(Math.sin(f / 60) * 7, 1.5, Math.cos(f / 60) * 7)} look={V(0, 0, 0)} fov={45} />
      </>
    ) },
    { from: t.can, render: (f) => <Surface glow={0.6} avoid={[0, -3, 3]}><Can pos={V(0, groundH(0, -3) + 0.6 * (1 - ip(f, [at("zusammengefaltet") - 8, at("zusammengefaltet") + 8], [0, 0.6])), -3)} crush={ip(f, [at("zusammengefaltet") - 8, at("zusammengefaltet") + 8], [0, 1])} f={f} /><OrbitCam f={f} a0={1.2} a1={2} t0={t.can} t1={t.probe} r={2.4} h={1} look={V(0, 0.4, -3)} /></Surface> },
    { from: t.probe, render: (f) => {
      const y = ip(f, [t.probe, at("zerdrückt") + 10, t.phone], [16, 8, -2]);
      const sq = ip(f, [at("zerdrückt") - 4, at("zerdrückt") + 8], [0, 1]);
      return (
        <CloudFly f={f} y={10} seed={91} dark={0.85} look={-1} speed={0.2}>
          <Lander pos={V(0, y, -f * 0.01 - 9)} squash={sq} s={0.7} glow={sq * 0.5} />
        </CloudFly>
      ); } },
    { from: t.phone, visor: true, render: (f) => surfPhone(f, t.phone, (ctx, W, H) => {
      notifPhone(f, at("Akku"), "Akku: 50 %", () => "Energiesparmodus?", "!", at("Display"), "Display", "leicht verbogen")(ctx, W);
      if (f >= at("Display")) { ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W * 0.7, 0); ctx.lineTo(W * 0.45, H * 0.5); ctx.lineTo(W * 0.6, H); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W * 0.45, H * 0.5); ctx.lineTo(0, H * 0.62); ctx.stroke(); }
    }, 0.6) },
  ];
  return <PartShell i={7} shots={shots} fade={fade} o2={[88, 84]} sfx={[{ at: at("zerquetscht"), src: "sfx/vine-boom.wav", vol: 0.22 }, { at: at("Akku"), src: "sfx/ding.wav" }, { at: at("Display"), src: "iceage/snap.wav", vol: 0.3 }]}
    overlay={(f) => <>
      {f < t.stack && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: ip(f, [at("Druck") - 6, at("Druck") + 6], [0, 1]) }}><svg width={1920} height={1080}><path d="M960 540 L1220 300 L1400 120 M960 540 L700 820 L520 1000 M960 540 L1300 720 M960 540 L620 380 L380 300" stroke="rgba(255,255,255,0.8)" strokeWidth={4} fill="none" /></svg></div>}
      <Big show={f >= at("zweiundneunzig") - 6 && f < t.ocean} size={150}>{Math.round(ip(f, [at("zweiundneunzig") - 10, at("Erde") + 6], [1, 92]))} × ERDE</Big>
      <Big show={f >= t.ocean && f < t.sub} size={130}>− {Math.round(ip(f, [t.ocean, t.sub - 10], [0, 900]))} m</Big>
    </>} />;
};

// ======================= ЧАСТЬ 9 — Vulkane =======================
const ventPanel = (big: boolean) => (ctx: CanvasRenderingContext2D, W: number, H: number) => {
  for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) { const n = hash(Math.floor(x / 6) * 0.7, Math.floor(y / 6) * 0.3); const v = 70 + n * 90; ctx.fillStyle = `rgb(${v},${v * 0.75},${v * 0.45})`; ctx.fillRect(x, y, 6, 6); }
  ctx.fillStyle = "#1a0e06"; ctx.beginPath();
  if (big) { ctx.ellipse(W / 2, H / 2, 170, 95, 0.4, 0, Math.PI * 2); } else { ctx.ellipse(W / 2, H / 2, 70, 60, 0, 0, Math.PI * 2); }
  ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
  ctx.fillStyle = "#fff"; ctx.font = "900 60px IceMont"; ctx.textAlign = "left"; ctx.fillText(big ? "OKT 1991" : "FEB 1991", 30, 80);
};
export const VX9: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[8];
  const t = { many: at("Die") - 4, maat: at("Der") - 4, radar: at("Forscher") - 4, erupt: at("Wie") - 4, alive: at("Ganz") - 4, phone: at("Dein") - 4 };
  const cones = Array.from({ length: 40 }, (_, i) => ({ u: hash(i, 51) * Math.PI * 2, v: (hash(i, 52) - 0.5) * 2.4 }));
  const shots: Shot[] = [
    { from: 0, visor: true, render: (f) => <Surface glow={0.5}><EyeCam f={f} a0={-1.5} a1={1.4} t0={0} t1={t.many} pitch={-0.2} /></Surface> },
    { from: t.many, render: (f) => (
      <SpaceVenus f={f} d={ip(f, [t.many, t.maat], [3, 2.4])} ang={(f - t.many) * 0.006} radar={0.92} surfSpin={0}>
        {cones.map((c, i) => {
          const k = ip(f, [t.many + i * 3, t.many + i * 3 + 12], [0, 1]);
          const n = V(Math.cos(c.v) * Math.cos(c.u), Math.sin(c.v), Math.cos(c.v) * Math.sin(c.u));
          return <mesh key={i} position={n.clone().multiplyScalar(1.02)} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n)} scale={k}><coneGeometry args={[0.05, 0.09, 12]} /><meshStandardMaterial color="#ff6a20" emissive="#ff4a00" emissiveIntensity={0.8} /></mesh>;
        })}
      </SpaceVenus>
    ) },
    { from: t.maat, render: (f) => <Surface glow={0.5}><Volcano pos={V(0, 0, -40)} h={ip(f, [t.maat, at("hoch")], [3, 12])} r={22} f={f} /><Cam pos={V(Math.sin(f / 80) * 10, 3, 10)} look={V(0, 5, -40)} fov={50} /></Surface> },
    { from: t.radar, render: (f) => {
      const sw = ip(f, [at("Form") - 6, at("verändert") + 6], [0, 1]);
      return (
        <>
          <color attach="background" args={["#0e0a08"]} /><ambientLight intensity={1.1} /><directionalLight position={[0, 3, 5]} intensity={1} />
          <group position={[-1.7, 0, 0]} rotation={[0, 0.15 + Math.sin(f / 50) * 0.05, 0]}><TextPanel pos={V(0, 0, 0)} w={3} h={3} draw={ventPanel(false)} /></group>
          <group position={[1.7, 0, 0]} rotation={[0, -0.15 + Math.sin(f / 50) * 0.05, 0]} scale={ip(f, [at("Monaten") - 10, at("Monaten") + 6], [0.01, 1])}><TextPanel pos={V(0, 0, 0)} w={3} h={3} draw={ventPanel(true)} /></group>
          <Cam pos={V(0, 0, ip(f, [t.radar, t.erupt], [7.5, 6.2]) - sw * 0.4)} look={V(sw * 1.7, 0, 0)} fov={50} />
        </>
      ); } },
    { from: t.erupt, render: (f) => <Surface glow={0.7}><Volcano pos={V(0, 0, -30)} h={12} r={20} erupt={ip(f, [t.erupt, t.erupt + 20], [0, 1])} f={f} /><Cam pos={V(Math.sin(f / 70) * 8, 4, 8)} look={V(0, 8, -30)} fov={50} /></Surface> },
    { from: t.alive, render: (f) => (
      <Surface glow={0.8}>
        {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[(hash(i, 1) - 0.5) * 14, groundH((hash(i, 1) - 0.5) * 14, -4 - hash(i, 2) * 10) + 0.02, -4 - hash(i, 2) * 10]} rotation={[-Math.PI / 2, 0, hash(i, 3) * 6]}><planeGeometry args={[3 + hash(i, 4) * 4, 0.12]} /><meshBasicMaterial color="#ff5a10" transparent opacity={0.5 + 0.5 * Math.sin(f / 6 + i)} /></mesh>)}
        <EyeCam f={f} a0={-0.4} a1={0.4} t0={t.alive} t1={t.phone} pitch={-0.35} />
      </Surface>
    ) },
    { from: t.phone, visor: true, render: (f) => surfPhone(f, t.phone, notifPhone(f, at("Erdbebenwarnung"), "⚠ Erdbebenwarnung", (fr) => (fr >= at("Venusbebenwarnung") ? "…besser: Venusbebenwarnung" : "Stärke: unbekannt"), "!"), 0.7, f >= at("Erdbebenwarnung") ? 1.5 : 0) },
  ];
  return <PartShell i={8} shots={shots} fade={fade} o2={[84, 80]} sfx={[{ at: at("Ausbruch"), src: "sfx/vine-boom.wav", vol: 0.25 }, { at: at("Erdbebenwarnung"), src: "sfx/ding.wav" }]}
    overlay={(f) => <>
      {(f < t.many || f >= t.maat && f < t.radar || f >= t.erupt && f < t.phone) && HAZE(0.8)}
      <Big show={f >= at("Maat") - 4 && f < t.radar} size={110} top={150}>MAAT MONS{f >= at("neun") - 4 ? ` · ${Math.round(ip(f, [at("neun") - 4, at("hoch")], [1, 9]))} km` : ""}</Big>
    </>} />;
};

// ======================= ЧАСТЬ 10 — Ein Tag =======================
export const VX10: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[9];
  const t = { slow: at("Die") - 4, day: at("Ein") - 4, back: at("Und") - 4, sun: at("Die", 2) - 4, phone: at("Dein") - 4 };
  const orbitDay = (f: number) => ip(f, [at("Für") - 6, at("Erdentage") + 8, at("Für", 2), at("zweihundertfünfundzwanzig") + 20], [0, 243, 243, 243]);
  const shots: Shot[] = [
    { from: 0, visor: true, render: (f) => <Surface glow={0.4}><EyeCam f={f} a0={-0.2} a1={0.2} t0={0} t1={t.slow} pitch={0.05} /></Surface> },
    { from: t.slow, render: (f) => {
      const d = (f - t.slow) / (t.day - t.slow);
      const orb = d * Math.PI * 2 * 1.05, spin = -d * Math.PI * 2 * 0.95;
      return (
        <>
          <color attach="background" args={["#02030a"]} /><Stars /><ambientLight intensity={0.15} />
          <pointLight position={[0, 0, 0]} intensity={500} decay={1.2} distance={0} />
          <Sun pos={V(0, 0, 0)} r={1.3} />
          <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[6, 0.03, 6, 120]} /><meshBasicMaterial color="#ffd166" transparent opacity={0.6} /></mesh>
          <group position={[Math.cos(orb) * 6, 0, Math.sin(orb) * 6]}>
            <group rotation={[0, spin, 0]}><Planet map="venus_tex.jpg" r={0.7} atmo="#ffd89a" /><mesh position={[0, 0, 0.75]}><coneGeometry args={[0.07, 0.25, 12]} /><meshStandardMaterial color="#d7263d" emissive="#d7263d" emissiveIntensity={0.8} /></mesh></group>
          </group>
          <Cam pos={V(0, 8, 11)} look={V(0, 0, 0)} fov={45} />
        </>
      ); } },
    { from: t.day, render: (f) => <SpaceVenus f={f} d={2.8} ang={0.2} surfSpin={-(f - t.day) * 0.002} cloudSpin={(f - t.day) * 0.004} /> },
    { from: t.back, render: (f) => (
      <>
        <color attach="background" args={["#02030a"]} /><Stars /><ambientLight intensity={0.15} /><directionalLight position={[0, 3, 8]} intensity={2.6} />
        <Planet map="earth.jpg" pos={V(-2.2, 0, 0)} r={1.2} spin={(f - t.back) * 0.03} atmo="#8fc4ff" />
        <Planet map="venus_tex.jpg" pos={V(2.2, 0, 0)} r={1.15} spin={-(f - t.back) * 0.03} atmo="#ffd89a" />
        <SpinArrow pos={V(-2.2, 0, 0)} r={1.6} dir={1} color="#7cc8f2" f={f} />
        <SpinArrow pos={V(2.2, 0, 0)} r={1.6} dir={-1} color="#d7263d" f={f} />
        <Cam pos={V(0, 1.5, 9)} look={V(0, 0, 0)} fov={45} />
      </>
    ) },
    { from: t.sun, visor: true, render: (f) => {
      const k = ip(f, [at("Westen") - 6, at("unter") + 10], [0, 1]);
      const a = Math.PI * (1 - k);
      return (
        <Surface glow={0.4}>
          <sprite position={[Math.cos(a) * 40, Math.sin(a) * 14 + 2, -40]} scale={[8, 8, 1]}><spriteMaterial map={GLOW()} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.75} /></sprite>
          <Cam pos={V(0, 1.7, 0)} look={V(0, 5, -40)} fov={75} />
        </Surface>
      ); } },
    { from: t.phone, visor: true, render: (f) => surfPhone(f, t.phone, notifPhone(f, at("Kalender"), "📅 Kalender", () => "Sync fehlgeschlagen", "✕", at("Geburtstag"), "🎂 Geburtstag", "öfter als der nächste Morgen"), 0.5) },
  ];
  return <PartShell i={9} shots={shots} fade={fade} o2={[80, 78]} sfx={[{ at: at("Kalender"), src: "sfx/ding.wav" }, { at: at("Geburtstag"), src: "sfx/ding.wav" }]}
    overlay={(f) => <>
      <Big show={f < t.slow} size={120}>TAG {Math.round(ip(f, [10, t.slow], [1, 60]))}</Big>
      <Big show={f >= at("Für") - 6 && f < t.day} size={80} top={150}>↻ {Math.round(orbitDay(f))} Tage · ☉ {Math.round(ip(f, [at("Für", 2) - 6, at("zweihundertfünfundzwanzig") + 10], [0, 225]))} Tage</Big>
      <Big show={f >= at("länger") - 4 && f < t.back} size={120} color="#ffd166">1 TAG &gt; 1 JAHR</Big>
      {f >= t.sun && f < t.phone && <><div style={{ position: "absolute", left: 120, top: 860, fontFamily: "IceMont", fontWeight: 900, fontSize: 90, color: "#fff" }}>W</div><div style={{ position: "absolute", right: 120, top: 860, fontFamily: "IceMont", fontWeight: 900, fontSize: 90, color: "#fff" }}>O</div></>}
    </>} />;
};

// ======================= ЧАСТЬ 11 — Venera 13 & verlorener Zwilling =======================
const photoStrip = (ctx: CanvasRenderingContext2D, W: number, H: number) => {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#e0a050"); g.addColorStop(0.35, "#b0602a"); g.addColorStop(1, "#5a2a10"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(${60 + hash(i, 1) * 60},${30 + hash(i, 2) * 30},10,0.8)`; ctx.beginPath(); ctx.ellipse(hash(i, 3) * W, H * 0.45 + hash(i, 4) * H * 0.55, 20 + hash(i, 5) * 60, 6 + hash(i, 6) * 14, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#8a8f96"; ctx.beginPath(); ctx.moveTo(0, H); ctx.quadraticCurveTo(W / 2, H * 0.78, W, H); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
  ctx.fillStyle = "#fff"; ctx.font = "800 46px IceMont"; ctx.textAlign = "left"; ctx.fillText("VENERA 13 · 1982", 24, 64);
};
export const VX11: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[10];
  const land = at("dreizehn") + 6;
  const t = { probe: at("Im") - 4, alive: at("Gebaut") - 4, die: at("Dann") - 4, ocean: at("Und") - 4, steam: at("Doch", 2) - 4 };
  const shots: Shot[] = [
    { from: 0, render: (f) => <SpaceVenus f={f} d={ip(f, [0, t.probe], [5, 3])} ang={0.4}><group position={[ip(f, [0, t.probe], [3, 1.4]), 0.6, ip(f, [0, t.probe], [2, 0.8])]} scale={0.08}><Lander pos={V(0, 0, 0)} /></group></SpaceVenus> },
    { from: t.probe, render: (f) => {
      const y = ip(f, [t.probe, land], [9, 0.02]);
      return <Surface glow={0.5}><Lander pos={V(0, y, 0)} /><Dust f={f} t0={land} /><OrbitCam f={f} a0={0.4} a1={1.2} t0={t.probe} t1={t.alive} r={9} h={ip(f, [t.probe, land], [5, 2.4])} look={V(0, Math.max(1.4, y + 1.4), 0)} /></Surface>;
    } },
    { from: t.alive, render: (f) => (
      <Surface glow={0.6}>
        <Lander pos={V(0, 0.02, 0)} glow={ip(f, [t.alive, t.die], [0, 0.5])} />
        {f >= at("Farbfotos") - 6 && <group position={[Math.sin(ip(f, [t.alive, t.die], [1.2, 2.4])) * 2.9, 3.1, -Math.cos(ip(f, [t.alive, t.die], [1.2, 2.4])) * 2.9]} scale={ip(f, [at("Farbfotos") - 6, at("Farbfotos") + 10], [0.01, 0.6])}><TextPanel pos={V(0, 0, 0)} rot={[0, Math.PI / 2 - ip(f, [t.alive, t.die], [1.2, 2.4]), 0]} w={5} h={1.6} draw={photoStrip} /></group>}
        <OrbitCam f={f} a0={1.2} a1={2.4} t0={t.alive} t1={t.die} r={7} h={2.6} look={V(0, 2, 0)} />
      </Surface>
    ) },
    { from: t.die, render: (f) => <Surface glow={0.9}><Lander pos={V(0, 0.02, 0)} glow={ip(f, [t.die, at("Gekocht") + 10], [0.5, 1]) * (0.8 + 0.2 * Math.sin(f / 4))} squash={ip(f, [at("zerdrückt") - 4, at("zerdrückt") + 10], [0, 1])} /><OrbitCam f={f} a0={2.4} a1={2.9} t0={t.die} t1={t.ocean} r={6} h={2.2} look={V(0, 1.2, 0)} /></Surface> },
    { from: t.ocean, render: (f) => (
      <>
        <color attach="background" args={["#02030a"]} /><Stars /><ambientLight intensity={0.1} /><directionalLight position={[-6, 2, 6]} intensity={3} />
        <Planet map="earth.jpg" r={1} spin={(f - t.ocean) * 0.006} atmo="#8fc4ff" />
        <Cam pos={V(Math.sin((f - t.ocean) * 0.004) * 3, 0.6, Math.cos((f - t.ocean) * 0.004) * 3)} look={V(0, 0, 0)} fov={45} />
      </>
    ) },
    { from: t.steam, render: (f) => {
      const k = ip(f, [t.steam, at("Hölle") + 10], [0, 1]);
      return (
        <>
          <color attach="background" args={["#02030a"]} /><Stars /><ambientLight intensity={0.1} /><directionalLight position={[-6, 2, 6]} intensity={3} />
              <Planet map="earth.jpg" r={1} spin={(f - t.ocean) * 0.006} atmo="#8fc4ff" />
          <mesh scale={1.012} rotation={[0.2, (f - t.ocean) * 0.004, 0.05]}><sphereGeometry args={[1, 96, 64]} /><meshStandardMaterial map={tex("venus_tex.jpg")} transparent opacity={k} /></mesh>
          <mesh scale={1.06}><sphereGeometry args={[1, 64, 48]} /><meshBasicMaterial color="#ff3a10" transparent opacity={k * 0.25 * (0.7 + 0.3 * Math.sin(f / 5))} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
          {Array.from({ length: 60 }, (_, i) => { const s = ((f * 0.01 + hash(i, 1)) % 1); const u = hash(i, 2) * 6.28, v = (hash(i, 3) - 0.5) * 3; const n = V(Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)); return <mesh key={i} position={n.multiplyScalar(1.02 + s * 0.5)}><sphereGeometry args={[0.015 + s * 0.025, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent opacity={(1 - s) * 0.7 * Math.min(1, k * 3)} /></mesh>; })}
          <Cam pos={V(Math.sin((f - t.ocean) * 0.004) * 3, 0.6, Math.cos((f - t.ocean) * 0.004) * 3)} look={V(0, 0, 0)} fov={45} />
        </>
      ); } },
  ];
  return <PartShell i={10} shots={shots} fade={fade} o2={[78, 76]} sfx={[{ at: land, src: "sfx/vine-boom.wav", vol: 0.25 }, { at: at("zerdrückt"), src: "iceage/snap.wav", vol: 0.3 }]}
    overlay={(f) => <>
      <Big show={f >= at("neunzehnhundertzweiundachtzig") - 4 && f < t.alive} size={110}>VENERA 13 · 1982</Big>
      <Big show={f >= at("halbe") - 4 && f < t.die} size={120} color="#ffd166">{f < at("hundertsiebenundzwanzig") - 4 ? "≈ 30 MIN ?" : `${Math.round(ip(f, [at("hundertsiebenundzwanzig") - 4, at("lang") + 6], [30, 127]))} MIN`}</Big>
      {f >= t.probe && f < t.ocean && HAZE(0.8)}
    </>} />;
};

// ======================= ЧАСТЬ 12 — Ergebnis =======================
const tafel = (rows: number) => (ctx: CanvasRenderingContext2D, W: number, H: number) => {
  ctx.fillStyle = "#f4efe4"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#1e1b18"; ctx.font = "900 80px IceMont"; ctx.textAlign = "center"; ctx.fillText("DIE TAFEL", W / 2, 100); ctx.fillRect(60, 125, W - 120, 8);
  const R = [["DU (BODEN)", "WENIGE SEKUNDEN"], ["VENERA 13", "127 MINUTEN"], ["DEIN HANDY", "SCHON VORHER AUS"]];
  R.forEach(([a, b], i) => { ctx.globalAlpha = i < rows ? 1 : 0.12; ctx.textAlign = "left"; ctx.font = "900 54px IceMont"; ctx.fillStyle = "#1e1b18"; ctx.fillText(a, 70, 230 + i * 110); ctx.textAlign = "right"; ctx.font = "800 50px IceType"; ctx.fillStyle = "#d7263d"; ctx.fillText(b, W - 70, 230 + i * 110); });
  ctx.globalAlpha = 1;
};
const question = (ctx: CanvasRenderingContext2D, W: number, H: number) => {
  ctx.fillStyle = "#f4efe4"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#1e1b18"; ctx.font = "900 58px IceMont"; ctx.textAlign = "center"; ctx.fillText("WÜRDEST DU HIER WOHNEN?", W / 2, 110);
  ctx.font = "900 110px IceMont"; ctx.fillStyle = "#2a9d4b"; ctx.fillText("JA", W * 0.3, 290); ctx.fillStyle = "#d7263d"; ctx.fillText("NEIN", W * 0.7, 290);
};
export const VX12: React.FC<{ fade?: boolean }> = ({ fade = true }) => {
  const at = ATS[11];
  const t = { ground: at("Am") - 4, board: at("Hier") - 4, phone: at("Dein", 2) - 4, ask: at("Und") - 4, sub: at("Und", 2) - 4 };
  const rows = (f: number) => (f >= at("abgeschaltet") - 10 ? 3 : f >= at("Venera") - 4 ? 2 : f >= at("Du") - 4 ? 1 : 0);
  const shots: Shot[] = [
    { from: 0, visor: true, render: (f) => <CloudFly f={f} y={15} seed={121}><Airship pos={V(-3, 15.5, -f * 0.05 - 14)} s={1} rot={0.4} /></CloudFly> },
    { from: t.ground, render: (f) => {
      const k = ip(f, [at("Druck") - 6, at("Sekunden") + 6], [0, 1]);
      return (
        <Surface glow={0.9}>
          <group position={[0, 1.1, -2]} scale={[1 + k * 0.3, 1 - k * 0.5, 1 + k * 0.3]} rotation={[0, (f - t.ground) * 0.01, 0]}>
            <mesh><sphereGeometry args={[0.8, 48, 32]} /><meshStandardMaterial color="#eef0f2" emissive="#ff3a00" emissiveIntensity={k * 0.9} /></mesh>
            <mesh position={[0, 0.04, 0.34]} scale={[0.8, 0.62, 0.62]}><sphereGeometry args={[0.8, 48, 32]} /><meshStandardMaterial color="#c88a2c" metalness={0.95} roughness={0.08} emissive="#ff5a10" emissiveIntensity={k * 0.6} /></mesh>
          </group>
          <OrbitCam f={f} a0={1.2} a1={1.9} t0={t.ground} t1={t.board} r={4} h={1.6} look={V(0, 1, -2)} />
        </Surface>
      ); } },
    { from: t.board, render: (f) => <Surface glow={0.7}><group position={[0, 2.2, -4]}><TextPanel pos={V(0, 0, 0)} w={4.4} h={2.2} draw={tafel(rows(f))} dep={rows(f)} /></group><OrbitCam f={f} a0={1.35} a1={1.75} t0={t.board} t1={t.phone} r={5} h={2.3} look={V(0, 2.1, -4)} /></Surface> },
    { from: t.phone, visor: true, render: (f) => surfPhone(f, t.phone, (ctx, W, H) => {
      notifPhone(f, at("Akku"), "Akku: 1 %", () => "Gerät schaltet sich aus.", "!", at("Zu"), "🌡 Zu heiß", "Wird ausgeschaltet.")(ctx, W);
      if (f >= at("ausgeschaltet") + 8) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); }
    }, 0.8) },
    { from: t.ask, render: (f) => (
      <CloudFly f={f} y={15} seed={122} speed={0.4}>
        {Array.from({ length: 6 }, (_, i) => <Airship key={i} pos={V((i % 2 ? 1 : -1) * (5 + hash(i, 1) * 8), 13 + hash(i, 2) * 5, -f * 0.02 - 12 - hash(i, 3) * 20)} s={0.7 + hash(i, 4) * 0.5} rot={hash(i, 5) * 6} />)}
        <group position={[0, 15.4, -f * 0.02 - 6]} rotation={[0, Math.sin(f / 40) * 0.15, 0]}><TextPanel pos={V(0, 0, 0)} w={4} h={1.5} draw={question} /></group>
      </CloudFly>
    ) },
    { from: t.sub, render: (f) => {
      const k = ip(f, [at("Rieseninsekten") - 10, at("Rieseninsekten") + 30], [0, 1]);
      return (
        <>
          <color attach="background" args={["#02030a"]} /><Stars /><ambientLight intensity={0.5} /><directionalLight position={[-4, 3, 6]} intensity={2.6} />
          <Planet map="venus_tex.jpg" pos={V(0, 0, -ip(f, [t.sub, t.sub + 200], [0, 6]))} r={1} spin={f * 0.003} atmo="#ffd89a" />
          <Dragonfly pos={V(interpolate(k, [0, 1], [-8, 0.9], cl), 0.55 + Math.sin(f / 10) * 0.12, interpolate(k, [0, 1], [-2, 0.6], cl))} f={f} s={0.85} rot={-0.45} />
          <Cam pos={V(0, 2.2, 6)} look={V(0.3, 0.2, 0)} fov={45} />
        </>
      ); } },
  ];
  return <PartShell i={11} shots={shots} fade={fade} o2={[76, 75]} sfx={[{ at: at("Akku"), src: "sfx/ding.wav" }, { at: at("Zu"), src: "sfx/ding.wav" }, { at: at("abonniere"), src: "sfx/vine-boom.wav", vol: 0.2 }]}
    overlay={(f) => <>
      <Big show={f >= at("Stunden") - 6 && f < t.ground} size={110}>☁ ≈ EIN PAAR STUNDEN</Big>
      <Big show={f >= at("Sekunden") - 6 && f < t.board} size={92} top={150} color="#ffd166">BODEN: WENIGE SEKUNDEN</Big>
      <Big show={f >= at("abonniere") - 4} size={120} top={860} color="#ffd166">ABONNIEREN</Big>
    </>} />;
};
