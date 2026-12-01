// 10-минутная Венера (3D) — части 2–6.
import React, { useMemo } from "react";
import { interpolate } from "remotion";
import * as THREE from "three";
import { Cam, Hands, Molecule, Planet, Stars, Sun, V, hash, ip, scr, tex } from "./kit3d";
import { AcidRain, Airship, Balloon, CloudFly, Magellan, Microbe, NightHills, PH3, PartShell, Shot, Telescope, TextPanel } from "./props3d";
import { ATS } from "./timeline";

const BIG: React.CSSProperties = { position: "absolute", left: 960, transform: "translateX(-50%)", fontFamily: "IceMont", fontWeight: 900, color: "white", textShadow: "0 8px 0 rgba(0,0,0,0.45), 0 0 30px rgba(0,0,0,0.4)", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" };
export const Big: React.FC<{ show: boolean; top?: number; size?: number; color?: string; children: React.ReactNode }> = ({ show, top = 70, size = 120, color = "white", children }) => (show ? <div style={{ ...BIG, top, fontSize: size, color }}>{children}</div> : null);

// ---------- общие сцены ----------
let _glow: THREE.Texture | null = null;
export const GLOW = () => {
  if (_glow) return _glow;
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.15, "rgba(255,245,210,0.9)"); gr.addColorStop(0.5, "rgba(255,230,170,0.25)"); gr.addColorStop(1, "rgba(255,220,150,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); _glow = new THREE.CanvasTexture(c); return _glow;
};
export const SpaceVenus: React.FC<{ f: number; d: number; ang?: number; radar?: number; cloudSpin?: number; surfSpin?: number; pins?: boolean; light?: THREE.Vector3; children?: React.ReactNode }> = ({ f, d, ang = 0, radar = 0, cloudSpin, surfSpin, pins, light, children }) => {
  const L = light ?? V(Math.sin(ang - 0.9) * 8, 2, Math.cos(ang - 0.9) * 8);
  const cs = cloudSpin ?? f * 0.003, ss = surfSpin ?? f * 0.003;
  return (
    <>
      <color attach="background" args={["#02030a"]} />
      <Stars />
      <ambientLight intensity={0.08} />
      <directionalLight position={L} intensity={3.4} color="#fff4e0" />
      <mesh rotation={[0.2, ss, 0.05]}>
        <sphereGeometry args={[0.995, 96, 64]} /><meshStandardMaterial map={tex("venus_radar.jpg")} emissiveMap={tex("venus_radar.jpg")} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.95} />
        {pins && <mesh position={[0, 0.3, 0.95]}><coneGeometry args={[0.05, 0.16, 12]} /><meshStandardMaterial color="#d7263d" emissive="#d7263d" emissiveIntensity={0.8} /></mesh>}
      </mesh>
      <mesh rotation={[0.2, cs, 0.05]} scale={1.02}>
        <sphereGeometry args={[1, 96, 64]} /><meshStandardMaterial map={tex("venus_tex.jpg")} roughness={0.9} transparent opacity={1 - radar} depthWrite={radar < 0.5} />
        {pins && <mesh position={[0, -0.25, 0.99]}><sphereGeometry args={[0.06, 16, 12]} /><meshStandardMaterial color="#ffd166" emissive="#ffd166" emissiveIntensity={1} /></mesh>}
      </mesh>
      <Cam pos={V(Math.sin(ang) * d, 0.25 * d * 0.3, Math.cos(ang) * d)} look={V(0, 0, 0)} fov={45} />
      {children}
    </>
  );
};
export const phoneScene = (f: number, a: number, draw: (ctx: CanvasRenderingContext2D, W: number, H: number) => void, extra?: React.ReactNode, dark = 0) => (
  <CloudFly f={f} y={15} dark={dark} seed={41} speed={0.6}>
    <Hands up={ip(f, [a, a + 22], [0, 1])} f={f} phone={draw} />
    {extra}
  </CloudFly>
);
export const notifPhone = (f: number, t1: number, title: string, body: (f: number) => string, icon = "!", t2?: number, title2?: string, body2?: string) => (ctx: CanvasRenderingContext2D, W: number) => {
  scr.text(ctx, "Kein Netz", 30, 50, 22, "#fff", 700, "left");
  scr.text(ctx, "??:??", W / 2, 400, 96, "#fff", 800);
  scr.notif(ctx, W, 80, title, body(f), ip(f, [t1, t1 + 10], [0, 1]), icon);
  if (t2 !== undefined && title2) scr.notif(ctx, W, 210, title2, body2 ?? "", ip(f, [t2, t2 + 10], [0, 1]), "!");
};

// ======================= ЧАСТЬ 2 =======================
export const VX2: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[1];
  const t = { earth: at("Von") - 4, nostar: at("Dabei") - 4, mirror: at("Sie") - 4, hide: at("Und") - 4, scope: at("Mit") - 4, eye: at("Oberfläche") - 2, radar: at("Erst") - 4, photo: at("Dein") - 4 };
  const shots: Shot[] = [
    { from: 0, render: (f) => <SpaceVenus f={f} d={ip(f, [0, t.earth], [6, 3.2])} ang={ip(f, [0, t.earth], [-0.6, 0.2])} /> },
    { from: t.earth, render: (f) => {
      const tw = 0.85 + 0.15 * Math.sin(f / 3);
      return (
        <>
          <color attach="background" args={["#0b1838"]} />
          <Stars n={1500} />
          <NightHills />
          <mesh position={[0, 0, -70]}><planeGeometry args={[400, 30]} /><meshBasicMaterial color="#2a3a6a" transparent opacity={0.6} /></mesh>
          <mesh position={[-14, 14, -60]}><sphereGeometry args={[3, 48, 32]} /><meshStandardMaterial color="#e8e6e0" emissive="#bdbab0" emissiveIntensity={0.9} /></mesh>
          <sprite position={[9, 6, -60]} scale={[4 * tw, 4 * tw, 1]}><spriteMaterial map={GLOW()} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
                    <ambientLight intensity={0.3} />
          <Cam pos={V(0, 1.6, 6)} look={V(ip(f, [t.earth, t.nostar], [-4, 6]), ip(f, [t.earth, t.nostar], [8, 5]), -60)} fov={50} />
        </>
      ); } },
    { from: t.nostar, flash: "white", render: (f) => <SpaceVenus f={f} d={ip(f, [t.nostar, t.mirror], [40, 3])} ang={0.3} /> },
    { from: t.mirror, render: (f) => {
      const tt = (f - t.mirror) / 30;
      return (
        <>
          <color attach="background" args={["#02030a"]} />
          <Stars />
          <ambientLight intensity={0.1} />
          <pointLight position={[-16, 0, 0]} intensity={700} decay={1.2} distance={0} />
          <Sun pos={V(-16, 0, 0)} r={2.2} />
          <Planet map="venus_tex.jpg" r={1.4} spin={f * 0.003} atmo="#ffd89a" />
          {Array.from({ length: 10 }, (_, i) => {
            const y = (i - 4.5) * 0.25, s = ((tt * 0.9 + i * 0.1) % 1);
            const inP = s < 0.6, k = inP ? s / 0.6 : (s - 0.6) / 0.4;
            const p = inP ? V(-14 + 12.6 * k, y, 0) : V(-1.4 + 5 * k, y * (1 + k * 2), 8 * k);
            return <mesh key={i} position={p}><sphereGeometry args={[0.12, 12, 8]} /><meshBasicMaterial color={inP ? "#ffe9a8" : "#fff8e0"} /></mesh>;
          })}
          <Cam pos={V(ip(f, [t.mirror, t.hide], [-4, 2]), 3, 12)} look={V(-3, 0, 0)} fov={50} />
        </>
      ); } },
    { from: t.hide, render: (f) => <SpaceVenus f={f} d={ip(f, [t.hide, t.scope], [2.2, 1.6])} ang={ip(f, [t.hide, t.scope], [0, 0.6])} /> },
    { from: t.scope, render: (f) => (
      <>
        <color attach="background" args={["#0b1530"]} />
        <Stars n={1500} />
        <NightHills />
        <ambientLight intensity={0.5} color="#8fa8ff" />
        <directionalLight position={[3, 5, 6]} intensity={1} />
        <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[30, 48]} /><meshStandardMaterial color="#0a0f1a" /></mesh>
        <Telescope pos={V(0, 0, 0)} aim={0.75} />
        <Cam pos={V(Math.cos(f / 60) * 3, 1.6, Math.sin(f / 60) * 3 + 0.5)} look={V(0, 1.3, 0)} fov={45} />
      </>
    ) },
    { from: t.eye, render: (f) => <SpaceVenus f={f} d={3.4} ang={f * 0.002} /> },
    { from: t.radar, render: (f) => {
      const a = (f - t.radar) * 0.012;
      const pp = V(Math.cos(a) * 1.6, 0.4, Math.sin(a) * 1.6);
      const radar = ip(f, [at("Boden") , at("kartiert") + 10], [0, 0.9]);
      return (
        <SpaceVenus f={f} d={ip(f, [t.radar, t.photo], [4.2, 3.4])} ang={a * 0.6 + 0.4} radar={radar}>
          <Magellan pos={pp} rot={-a} s={0.12} />
          <mesh position={pp.clone().multiplyScalar(0.8)} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), pp.clone().normalize())}>
            <coneGeometry args={[0.18, 0.62, 24, 1, true]} /><meshBasicMaterial color="#7cf0ff" transparent opacity={0.25 + 0.1 * Math.sin(f / 3)} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </SpaceVenus>
      ); } },
    { from: t.photo, visor: true, render: (f) => phoneScene(f, t.photo, (ctx, W, H) => {
      if (f < at("Foto")) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); scr.text(ctx, "FOTO", W / 2, 70, 30, "#ffd166", 800); ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.strokeRect(W / 2 - 60, H / 2 - 60, 120, 120); ctx.beginPath(); ctx.arc(W / 2, H - 90, 50, 0, Math.PI * 2); ctx.strokeStyle = "#fff"; ctx.lineWidth = 8; ctx.stroke(); }
      else { for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) { const n = hash(x * 0.37, y * 0.29); ctx.fillStyle = `rgb(${225 + n * 25},${190 + n * 30},${120 + n * 30})`; ctx.fillRect(x, y, 8, 8); } scr.text(ctx, "Gespeichert ✓", W / 2, H - 60, 30, "#1e1b18", 900); }
    }) },
  ];
  return <PartShell i={1} shots={shots} fade={fade} sfx={[{ at: at("Foto"), src: "iceage/snap.wav", vol: 0.3 }, { at: at("Kamera"), src: "sfx/ding.wav" }]}
    overlay={(f) => <>
      {f >= t.earth && f < t.nostar && <div style={{ position: "absolute", left: 1290, top: 300, fontFamily: "IceType", fontSize: 44, color: "#fff6d0", textShadow: "0 0 20px #000", opacity: ip(f, [at("Morgenstern") - 4, at("Morgenstern") + 6], [0, 1]) }}>← VENUS</div>}
      {f >= t.eye && f < t.radar && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 26%, #000 27%)", backdropFilter: "blur(6px)" }} />}
    </>} />;
};

// ======================= ЧАСТЬ 3 =======================
export const Gauge: React.FC<{ f: number; pos: THREE.Vector3; label: string; v: number; min: number; max: number; unit: string; mark?: number; markLabel?: string }> = ({ f, pos, label, v, min, max, unit, mark, markLabel }) => (
  <group position={pos} rotation={[0, Math.sin(f / 40) * 0.25, Math.sin(f / 55) * 0.05]}>
    <mesh position={[0, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.12, 1.12, 0.1, 64]} /><meshStandardMaterial color="#9aa2ab" metalness={0.8} roughness={0.25} /></mesh>
    <group rotation={[Math.PI / 2, 0, 0]}><mesh position={[0, 0.0, 0]} /></group>
    <TextPanel pos={V(0, 0, 0)} w={2.1} h={2.1} transparent dep={Math.round(v * 10)} draw={(ctx, W, H) => {
      ctx.fillStyle = "#f4efe4"; ctx.beginPath(); ctx.arc(W / 2, H / 2, W / 2 - 4, 0, Math.PI * 2); ctx.fill();
      const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, ang = (x: number) => a0 + (a1 - a0) * (x - min) / (max - min);
      ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 10;
      for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * 400, H / 2 + Math.sin(a) * 400); ctx.lineTo(W / 2 + Math.cos(a) * 460, H / 2 + Math.sin(a) * 460); ctx.stroke(); }
      if (mark !== undefined) { const a = ang(mark); ctx.strokeStyle = "#2f7fd8"; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(W / 2, H / 2, 430, a - 0.06, a + 0.06); ctx.stroke(); ctx.font = "900 54px IceMont"; ctx.fillStyle = "#2f7fd8"; ctx.textAlign = "center"; ctx.fillText(markLabel ?? "", W / 2 + Math.cos(a) * 300, H / 2 + Math.sin(a) * 300); }
      const a = ang(v); ctx.strokeStyle = "#d7263d"; ctx.lineWidth = 22; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2 + Math.cos(a) * 380, H / 2 + Math.sin(a) * 380); ctx.stroke();
      ctx.fillStyle = "#1e1b18"; ctx.beginPath(); ctx.arc(W / 2, H / 2, 40, 0, Math.PI * 2); ctx.fill();
      ctx.font = "900 110px IceMont"; ctx.textAlign = "center"; ctx.fillText(`${Math.round(v * 10) / 10} ${unit}`, W / 2, H / 2 + 260);
      ctx.font = "800 60px IceMont"; ctx.fillText(label, W / 2, H / 2 - 200);
    }} />
  </group>
);

export const VX3: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[2];
  const t = { nice: at("Und") - 4, bar: at("Der") - 4, temp: at("Die") - 4, trick: at("Und", 2) - 4, ship: at("Genau") - 4, city: at("Mit") - 4, phone: at("Dein") - 4 };
  const ships = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ p: V((i % 2 ? 1 : -1) * (4 + hash(i, 81) * 12), 13 + hash(i, 82) * 6, -14 - hash(i, 83) * 40), s: 0.6 + hash(i, 84) * 0.8, r: hash(i, 85) * 6 })), []);
  const ahead = (f: number, sp: number) => V(0, 0, -f * 0.05 * sp);
  const shots: Shot[] = [
    { from: 0, visor: true, render: (f) => <CloudFly f={f} y={15} seed={51} look={-2.5} /> },
    { from: t.nice, visor: true, render: (f) => <CloudFly f={f} y={15} seed={52} look={0.6}><Hands up={ip(f, [t.nice, t.nice + 20], [0, 1])} f={f} reach={ip(f, [at("angenehm"), at("angenehm") + 20], [0, 1])} /></CloudFly> },
    { from: t.bar, visor: true, render: (f) => <CloudFly f={f} y={15} seed={53} speed={0.5}><Gauge f={f} pos={V(0, 15, -f * 0.025 - 4)} label="LUFTDRUCK" v={ip(f, [t.bar + 10, at("Erde") + 6], [0, 1])} min={0} max={2} unit="bar" mark={1} markLabel="ERDE" /></CloudFly> },
    { from: t.temp, visor: true, render: (f) => <CloudFly f={f} y={15} seed={54} speed={0.5}><Gauge f={f} pos={V(0, 15, -f * 0.025 - 4)} label="TEMPERATUR" v={ip(f, [at("dreißig") - 4, at("dreißig") + 6, at("siebzig"), at("Grad") + 10], [0, 30, 30, 70])} min={0} max={100} unit="°C" /></CloudFly> },
    { from: t.trick, visor: true, render: (f) => {
      const rise = ip(f, [at("Ballon") - 6, at("schweben") + 10], [0, 1]);
      return (
        <CloudFly f={f} y={15} seed={55} speed={0.4}>
          {Array.from({ length: 30 }, (_, i) => <Molecule key={i} co2 pos={V((hash(i, 91) - 0.5) * 8, 15 + (hash(i, 92) - 0.5) * 4 - ip(f, [at("schwerer") - 4, at("Luft") + 30], [0, 3]) * (0.5 + hash(i, 93)), -f * 0.02 - 6 - hash(i, 94) * 4)} rot={f * 0.02 + i} />)}
          <Balloon pos={V(0.5, interpolate(rise, [0, 1], [9, 14.6]) + Math.sin(f / 20) * 0.1, -f * 0.02 - 5)} s={0.9} />
        </CloudFly>
      ); } },
    { from: t.ship, visor: true, render: (f) => {
      const k = (f - t.ship) / (t.city - t.ship);
      return (
        <CloudFly f={f} y={15} seed={56} speed={0.3}>
          <Airship pos={V(interpolate(k, [0, 1], [-14, 6]), 15.5 + Math.sin(f / 30) * 0.2, -f * 0.015 - 12)} s={1.1} rot={0.15} lights={ip(f, [at("Menschen"), at("Bord")], [0.2, 1])} />
        </CloudFly>
      ); } },
    { from: t.city, visor: true, render: (f) => (
      <CloudFly f={f} y={15} seed={57} speed={0.8} dark={0.1}>
        {ships.map((s, i) => <Airship key={i} pos={s.p.clone().add(ahead(f, 0.8)).add(V(Math.sin(f / 50 + i) * 0.5, Math.sin(f / 30 + i) * 0.2, (f - t.city) * 0.06))} s={s.s * ip(f, [t.city + i * 6, t.city + i * 6 + 20], [0.01, 1])} rot={s.r} />)}
      </CloudFly>
    ) },
    { from: t.phone, visor: true, render: (f) => phoneScene(f, t.phone, notifPhone(f, at("Neue"), "🏠 Neue Wohnung", (fr) => (fr >= at("Aussicht") ? "Aussicht: gelb" : fr >= at("Lage") ? "50 km über der Hölle" : "gefunden!"), "!"),
      <>{ships.slice(0, 4).map((s, i) => <Airship key={i} pos={s.p.clone().add(ahead(f, 0.6)).add(V(0, 0, -6))} s={s.s} rot={s.r} />)}</>) },
  ];
  return <PartShell i={2} shots={shots} fade={fade} sfx={[{ at: at("Neue"), src: "sfx/ding.wav" }]}
    overlay={(f) => <Big show={f < t.nice} size={150} top={60}>{Math.round(ip(f, [6, 60], [0, 50]))} km</Big>} />;
};

// ======================= ЧАСТЬ 4 =======================
const Corrode: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <group>
    <mesh position={[-2.2, 15, -5]} rotation={[0.3, f * 0.01, 0.2]} scale={1 - k * 0.35}><boxGeometry args={[1.4, 1.4, 0.12]} /><meshStandardMaterial color={new THREE.Color().lerpColors(new THREE.Color("#c9ced6"), new THREE.Color("#5a4a2a"), k)} metalness={0.9 - k * 0.7} roughness={0.2 + k * 0.7} /></mesh>
    <mesh position={[0, 15, -5]} rotation={[0.4, -f * 0.012, 0]} scale={1 - k * 0.45}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={new THREE.Color().lerpColors(new THREE.Color("#2f7fd8"), new THREE.Color("#3a3a2a"), k)} roughness={0.3 + k * 0.6} /></mesh>
    <mesh position={[2.2, 15, -5]} rotation={[0.2, f * 0.015, Math.sin(f / 10) * 0.2]} scale={1 - k * 0.5}><planeGeometry args={[1.5, 1.5, 12, 12]} /><meshStandardMaterial color={new THREE.Color().lerpColors(new THREE.Color("#d7263d"), new THREE.Color("#3a2010"), k)} side={THREE.DoubleSide} roughness={0.9} transparent opacity={1 - k * 0.5} /></mesh>
    {k > 0.05 && Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[(hash(i, 1) - 0.5) * 6, 15 + ((f * 0.03 + hash(i, 2) * 3) % 3), -5 + (hash(i, 3) - 0.5)]}><sphereGeometry args={[0.04, 6, 4]} /><meshBasicMaterial color="#d8f060" transparent opacity={k * 0.7} /></mesh>)}
  </group>
);

export const VX4: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[3];
  const t = { acid: at("Sie") - 4, matt: at("Langsam") - 4, mat: at("Metall") - 4, wind: at("Und") - 4, globe: at("So") - 4, slow: at("Dabei") - 4, phone: at("Dein") - 4 };
  const shots: Shot[] = [
    { from: 0, visor: true, render: (f) => <CloudFly f={f} y={15} seed={61}><AcidRain f={f} n={140} z0={-f * 0.05} /></CloudFly> },
    { from: t.acid, visor: true, render: (f) => <CloudFly f={f} y={15} seed={62} speed={0.4}><AcidRain f={f} n={260} speed={1.4} z0={-f * 0.02} /><Hands up={ip(f, [t.acid, t.acid + 20], [0, 1])} f={f} reach={0.6} /></CloudFly> },
    { from: t.matt, visor: true, render: (f) => <CloudFly f={f} y={15} seed={63}><AcidRain f={f} n={200} z0={-f * 0.05} /></CloudFly> },
    { from: t.mat, visor: true, render: (f) => <CloudFly f={f} y={15} seed={64} speed={0.3}><group position={[0, 0, -f * 0.015 + 0.5]}><Corrode f={f} k={ip(f, [at("Metall"), at("angegriffen") + 20], [0, 1])} /></group></CloudFly> },
    { from: t.wind, visor: true, render: (f) => {
      const k = (f - t.wind) / (t.globe - t.wind);
      return <CloudFly f={f} y={15} seed={65} speed={ip(f, [t.wind, t.wind + 40], [1, 9])}><Airship pos={V(interpolate(k, [0, 1], [-4, 30]), 15 + Math.sin(f / 8) * 0.5, -f * 0.45 - 14)} rot={k * 8} s={0.9} /></CloudFly>;
    } },
    { from: t.globe, render: (f) => <SpaceVenus f={f} d={3.3} ang={0.3} cloudSpin={(f - t.globe) * 0.045} surfSpin={(f - t.globe) * 0.002} radar={0.25} /> },
    { from: t.slow, render: (f) => <SpaceVenus f={f} d={ip(f, [t.slow, t.phone], [3, 2.6])} ang={0.2} cloudSpin={(f - t.slow) * 0.035} surfSpin={(f - t.slow) * 0.0015} radar={0.3} pins /> },
    { from: t.phone, visor: true, render: (f) => phoneScene(f, t.phone, notifPhone(f, at("Unwetterwarnung"), "⚠ Unwetterwarnung", (fr) => (fr >= at("Dauerhaft") ? "Ganzer Planet. Dauerhaft." : fr >= at("Für") ? "Für den gesamten Planeten" : "Sturm"), "!"), <AcidRain f={f} n={100} speed={2} z0={-f * 0.03} />) },
  ];
  return <PartShell i={3} shots={shots} fade={fade} wind={0.16} sfx={[{ at: at("Unwetterwarnung"), src: "sfx/ding.wav" }]}
    overlay={(f) => <>
      <Big show={f >= at("Schwefelsäure") && f < t.matt} color="#e8ff7a">H₂SO₄</Big>
      {f >= t.matt && f < t.mat + 6 && <div style={{ position: "absolute", inset: 0, backdropFilter: `blur(${ip(f, [at("matt") - 10, at("matt") + 10], [0, 9])}px)`, background: `rgba(240,240,200,${ip(f, [at("matt") - 10, at("matt") + 10], [0, 0.35])})` }} />}
      <Big show={f >= at("dreihundert") && f < t.globe} size={150}>&gt; 300 km/h</Big>
      <Big show={f >= at("vier") && f < t.slow} size={110}>≈ 4 TAGE</Big>
    </>} />;
};

// ======================= ЧАСТЬ 5 =======================
export const QMark: React.FC<{ pos: THREE.Vector3; f: number; s?: number }> = ({ pos, f, s = 1 }) => (
  <group position={pos} rotation={[0, Math.sin(f / 30) * 0.6, 0]} scale={s}>
    <mesh position={[0, 0.7, 0]} rotation={[0, 0, -0.4]}><torusGeometry args={[0.6, 0.18, 16, 48, Math.PI * 1.4]} /><meshStandardMaterial color="#ffd166" emissive="#c08a10" emissiveIntensity={0.4} /></mesh>
    <mesh position={[0.05, -0.25, 0]}><cylinderGeometry args={[0.18, 0.18, 0.5, 24]} /><meshStandardMaterial color="#ffd166" emissive="#c08a10" emissiveIntensity={0.4} /></mesh>
    <mesh position={[0.05, -0.85, 0]}><sphereGeometry args={[0.2, 24, 16]} /><meshStandardMaterial color="#ffd166" emissive="#c08a10" emissiveIntensity={0.4} /></mesh>
  </group>
);
const SO2: React.FC<{ pos: THREE.Vector3; rot: number; s?: number }> = ({ pos, rot, s = 1 }) => (
  <group position={pos} rotation={[rot, rot * 1.2, 0]} scale={s}>
    <mesh><sphereGeometry args={[0.38, 24, 16]} /><meshStandardMaterial color="#f2d23a" /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 0.45, -0.25, 0]}><sphereGeometry args={[0.27, 20, 14]} /><meshStandardMaterial color="#d7263d" /></mesh>)}
  </group>
);
const paper = (title: string, sub: string) => (ctx: CanvasRenderingContext2D, W: number, H: number) => {
  ctx.fillStyle = "#f2ede2"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#1e1b18"; ctx.font = "900 56px IceType, serif"; ctx.textAlign = "center"; ctx.fillText("DIE WELTZEITUNG", W / 2, 80);
  ctx.fillRect(40, 100, W - 80, 6);
  ctx.font = "900 66px IceMont"; ctx.fillText(title, W / 2, 220);
  ctx.font = "700 44px IceType, serif"; ctx.fillText(sub, W / 2, 310);
  for (let i = 0; i < 9; i++) ctx.fillRect(60 + (i % 3) * 310, 360 + Math.floor(i / 3) * 70, 270, 14);
};

export const VX5: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[4];
  const t = { ph: at("Im") - 4, earth: at("Auf") - 4, news: at("Die") - 4, doubt: at("Doch") - 4, acid: at("Eines") - 4, fall: at("Und", 2) - 4, dive: at("Denn") - 4 };
  const shots: Shot[] = [
    { from: 0, visor: true, render: (f) => <CloudFly f={f} y={15} seed={71} dark={0.05}>{Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[(hash(i, 5) - 0.5) * 12, 15 + (hash(i, 6) - 0.5) * 4, -f * 0.05 - 3 - hash(i, 7) * 14]}><sphereGeometry args={[0.05, 8, 6]} /><meshBasicMaterial color="#b6ff9a" transparent opacity={0.5 + 0.5 * Math.sin(f / 5 + i)} /></mesh>)}</CloudFly> },
    { from: t.ph, visor: true, render: (f) => <CloudFly f={f} y={15} seed={72} speed={0.3}><PH3 pos={V(0, 15, -f * 0.015 - 3.4)} rot={f * 0.02} s={ip(f, [at("Phosphin") - 6, at("Phosphin") + 10], [0.01, 1.1])} /></CloudFly> },
    { from: t.earth, render: (f) => (
      <>
        <color attach="background" args={["#0f3a4a"]} />
        <fog attach="fog" args={["#0f3a4a", 2, 14]} />
        <ambientLight intensity={0.9} color="#9fe8ff" />
        <directionalLight position={[2, 6, 4]} intensity={1.6} />
        {Array.from({ length: 14 }, (_, i) => <Microbe key={i} f={f} seed={i} pos={V((hash(i, 11) - 0.5) * 5, (hash(i, 12) - 0.5) * 3, -hash(i, 13) * 5 - 1)} s={0.7} />)}
        {Array.from({ length: 10 }, (_, i) => <PH3 key={"p" + i} pos={V((hash(i, 21) - 0.5) * 5, -2 + ((f * 0.02 + hash(i, 22) * 4) % 4), -hash(i, 23) * 5 - 1)} rot={f * 0.03 + i} s={0.35} />)}
        <Cam pos={V(Math.sin(f / 70) * 1, 0, 4)} look={V(0, 0, -2)} fov={50} />
      </>
    ) },
    { from: t.news, visor: true, render: (f) => (
      <CloudFly f={f} y={15} seed={73} speed={0.2}>
        {[0, 1, 2].map((i) => {
          const s = ip(f, [t.news + i * 10, t.news + i * 10 + 18], [0, 1]);
          return <group key={i} position={[(i - 1) * 2.3, 15 + (i - 1) * 0.3, -f * 0.01 - 4 - i * 0.3]} rotation={[0, (1 - s) * 6 + (i - 1) * 0.2, (i - 1) * 0.08]} scale={s}>
            <TextPanel pos={V(0, 0, 0)} w={2.2} h={1.5} draw={paper("LEBEN AUF DER VENUS?", "Forscher finden Phosphin")} />
          </group>;
        })}
      </CloudFly>
    ) },
    { from: t.doubt, visor: true, render: (f) => {
      const swap = Math.floor((f - at("anderes")) / 12) % 2 === 0 && f >= at("anderes") - 6;
      return (
        <CloudFly f={f} y={15} seed={74} speed={0.3}>
          {swap ? <SO2 pos={V(-1.6, 15, -f * 0.015 - 4)} rot={f * 0.02} /> : <PH3 pos={V(-1.6, 15, -f * 0.015 - 4)} rot={f * 0.02} />}
          <QMark pos={V(1.6, 15, -f * 0.015 - 4)} f={f} s={ip(f, [at("angezweifelt") - 6, at("angezweifelt") + 10], [0.01, 1])} />
        </CloudFly>
      ); } },
    { from: t.acid, visor: true, render: (f) => <CloudFly f={f} y={15} seed={75} speed={0.3}><AcidRain f={f} n={160} speed={0.7} z0={-f * 0.015} /><Microbe f={f} seed={3} pos={V(0, 15, -f * 0.015 - 3)} s={1.2} /></CloudFly> },
    { from: t.fall, render: (f) => {
      const k = ip(f, [at("fallen") - 10, t.dive], [0, 1]);
      return (
        <CloudFly f={f} y={15} seed={76} dark={k * 0.7} look={-3}>
          <group position={[0, 15 - k * 9, -f * 0.05 - 4]}>
            <Microbe f={f} seed={5} pos={V(0, 0, 0)} s={1} />
            <pointLight intensity={k * 20} distance={5} color="#ff5a1a" />
          </group>
        </CloudFly>
      ); } },
    { from: t.dive, render: (f) => <CloudFly f={f} y={15 - (f - t.dive) * 0.08} seed={77} dark={ip(f, [t.dive, t.dive + 60], [0.5, 0.75])} look={-6} speed={2} /> },
  ];
  return <PartShell i={4} shots={shots} fade={fade}
    overlay={(f) => <>
      <Big show={f >= at("zweitausendzwanzig") - 4 && f < t.earth} size={110}>2020 · PH₃</Big>
      <Big show={f >= at("Mikroben") - 4 && f < t.news} size={90} top={900}>🦠 → PH₃</Big>
    </>} />;
};

// ======================= ЧАСТЬ 6 =======================
export const VX6: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const at = ATS[5];
  const t = { dusk: at("Unter") - 4, orange: at("Und", 2) - 4, oven: at("Alles") - 4, beep: at("Dein") - 4, phone: at("Dein", 2) - 4 };
  const shots: Shot[] = [
    { from: 0, visor: true, render: (f) => <CloudFly f={f} y={15 - f * 0.03} seed={81} dark={ip(f, [0, t.dusk], [0.15, 0.45])} look={-2.5} speed={1.2} /> },
    { from: t.dusk, visor: true, render: (f) => <CloudFly f={f} y={15} seed={82} dark={ip(f, [t.dusk, t.orange], [0.45, 0.62])} look={-0.5} speed={0.8} /> },
    { from: t.orange, visor: true, render: (f) => {
      const o = ip(f, [at("blau") - 4, at("orange") + 10], [0, 1]);
      return (
        <>
          <CloudFly f={f} y={15} seed={83} dark={0.62} look={1.5} speed={0.6} />
          <mesh position={[0, 30, -40]}><cylinderGeometry args={[1.5, 6, 30, 32, 1, true]} /><meshBasicMaterial color={new THREE.Color().lerpColors(new THREE.Color("#9fd0ff"), new THREE.Color("#ff9a3a"), o)} transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        </>
      ); } },
    { from: t.oven, visor: true, render: (f) => <CloudFly f={f} y={15} seed={84} dark={ip(f, [t.oven, t.beep], [0.65, 0.8])} look={-1} speed={0.7}><pointLight position={[0, 13, -6]} intensity={40} distance={20} color="#ff4a10" /></CloudFly> },
    { from: t.beep, visor: true, render: (f) => {
      const sh = Math.sin(f * 1.7) * 0.08;
      return <CloudFly f={f} y={15 + sh} seed={85} dark={0.85} look={-1 + sh} speed={0.9} />;
    } },
    { from: t.phone, visor: true, render: (f) => phoneScene(f, t.phone, (ctx, W, H) => {
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      scr.text(ctx, "🌡", W / 2, 300, 150, "#fff", 400);
      scr.text(ctx, "Gerät zu heiß", W / 2, 420, 40, "#fff", 900);
      if (f >= at("Bitte")) { scr.text(ctx, "Bitte in einer kühleren", W / 2, 480, 26, "#ccc", 700); scr.text(ctx, "Umgebung verwenden.", W / 2, 515, 26, "#ccc", 700); }
      ctx.fillStyle = `rgba(255,80,20,${0.15 + 0.1 * Math.sin(f / 4)})`; ctx.fillRect(0, 0, W, H);
    }, undefined, 0.85) },
  ];
  const temp = f0(at);
  return <PartShell i={5} shots={shots} fade={fade} o2={[96, 92]}
    sfx={[{ at: at("Gerät"), src: "sfx/ding.wav" }, ...Array.from({ length: 10 }, (_, k) => ({ at: at("piepsen") + k * 14, src: "iceage/tick.wav", vol: 0.35 }))]}
    overlay={(f) => <>
      {f >= t.beep && f < t.phone && <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 260px 80px rgba(255,30,30,${Math.floor(f / 8) % 2 ? 0.5 : 0.12})` }} />}
      <Big show={f >= at("Außentemperatur") && f < t.phone} size={200} top={330} color="#ffd166">{temp(f)} °C</Big>
      <Big show={f < t.dusk} size={110}>{Math.round(ip(f, [10, t.dusk], [50, 44]))} km</Big>
    </>} />;
};
const f0 = (at: (w: string, n?: number) => number) => (f: number) => (f < at("Dreihundert") ? Math.round(ip(f, [at("Außentemperatur"), at("zweihundert") + 6], [120, 200])) : Math.round(ip(f, [at("Dreihundert"), at("Dein", 2)], [300, 360])));

