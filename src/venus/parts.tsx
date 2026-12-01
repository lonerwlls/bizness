// «Venus» — части 2–7.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BatteryHud, FPS, INK, Notif, PAPER, RED, Shake, Stamp, Tag, Vignette, clamp, pop, Grain } from "../eiszeit/kit";
import { Card, H, HudTimer, Line, scenes } from "../eiszeit/parts";
import { FloatPhone, Visor } from "../sgr/space";
import { Clouds, HeatHaze, Planet, Stars, vimg } from "./kit";
import { ATS, FRAMES, LEAD, OFF, batteryAt } from "./timeline";

type TimerFn = (f: number) => { sec: number; stopped?: boolean } | null;

const Shell: React.FC<{ i: number; fade?: boolean; o2?: [number, number]; timer: TimerFn; snaps?: number[]; dings?: number[]; visor?: (f: number) => boolean; children: React.ReactNode }> = ({ i, fade, o2 = [99, 99], timer, snaps = [], dings = [], visor, children }) => {
  const f = useCurrentFrame();
  const N = FRAMES[i];
  const t = timer(f);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {children}
      {(visor ? visor(f) : true) && <Visor o2={`${Math.round(interpolate(f, [0, N], o2, clamp))} %`} />}
      {t && <HudTimer sec={t.sec} stopped={t.stopped} />}
      <BatteryHud appear={-100} pct={batteryAt(OFF[i] + f)} />
      <Grain />
      {fade && <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [N - 12, N], [0, 1], clamp) }} />}
      <Sequence from={LEAD}><Audio src={staticFile(`venus/p${i + 1}/voice.mp3`)} /></Sequence>
      <Audio src={staticFile("iceage/wind.mp3")} loop volume={0.14} />
      {snaps.map((s, k) => <Sequence key={"s" + k} from={s} durationInFrames={15}><Audio src={staticFile("iceage/snap.wav")} volume={0.2} /></Sequence>)}
      {dings.map((s, k) => <Sequence key={"d" + k} from={s} durationInFrames={40}><Audio src={staticFile("sfx/ding.wav")} volume={0.2} /></Sequence>)}
    </AbsoluteFill>
  );
};
const lin = (i: number, a: number, b: number): TimerFn => (f) => ({ sec: interpolate(f, [0, FRAMES[i]], [a, b], clamp) });

// ---------- рисованные предметы ----------
const Airship: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={520 * s} height={240 * s} viewBox="0 0 520 240" style={{ position: "absolute", left: x - 260 * s, top: y - 120 * s + Math.sin(f / 25 + x) * 8 }}>
      <ellipse cx={260} cy={90} rx={230} ry={78} fill="#f4efe4" stroke={INK} strokeWidth={8} />
      <path d="M60 90 L10 40 L10 140Z" fill="#d7263d" stroke={INK} strokeWidth={6} />
      <line x1={70} y1={90} x2={470} y2={90} stroke="#c9bfa8" strokeWidth={5} />
      <rect x={190} y={168} width={140} height={44} rx={12} fill="#2f3b52" stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={204 + k * 32} y={178} width={20} height={20} rx={4} fill="#ffd166" />)}
      <line x1={215} y1={160} x2={225} y2={168} stroke={INK} strokeWidth={5} /><line x1={305} y1={160} x2={295} y2={168} stroke={INK} strokeWidth={5} />
    </svg>
  );
};

const Lander: React.FC<{ x: number; y: number; s?: number; hot?: number }> = ({ x, y, s = 1, hot = 0 }) => (
  <svg width={420 * s} height={460 * s} viewBox="0 0 420 460" style={{ position: "absolute", left: x - 210 * s, top: y - 230 * s, filter: hot ? `drop-shadow(0 0 ${30 * hot}px rgba(255,90,20,${0.9 * hot}))` : undefined }}>
    <ellipse cx={210} cy={120} rx={70} ry={30} fill="#9aa3ad" stroke={INK} strokeWidth={6} />
    <rect x={170} y={60} width={80} height={60} rx={10} fill="#b8c0c8" stroke={INK} strokeWidth={6} />
    <circle cx={210} cy={230} r={110} fill={`rgb(${200 + 55 * hot},${205 - 90 * hot},${212 - 160 * hot})`} stroke={INK} strokeWidth={8} />
    <ellipse cx={210} cy={350} rx={190} ry={36} fill="#7b858f" stroke={INK} strokeWidth={8} />
    {[-1, 1].map((k) => <line key={k} x1={210 + k * 90} y1={300} x2={210 + k * 150} y2={420} stroke={INK} strokeWidth={10} />)}
    <rect x={150} y={410} width={120} height={20} fill="#555" />
  </svg>
);

const BigNum: React.FC<{ v: string; color?: string; size?: number; y?: number }> = ({ v, color = "white", size = 220, y = 480 }) => (
  <div style={{ position: "absolute", left: 960, top: y, transform: "translate(-50%,-50%)", fontFamily: "IceMont", fontWeight: 900, fontSize: size, color, textShadow: "0 10px 0 rgba(0,0,0,0.6), 0 0 50px rgba(0,0,0,0.5)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{v}</div>
);

// ================= ЧАСТЬ 2 — In den Wolken =================
export const VenusPart2: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = ATS[1];
  const c = [0, at("Deshalb") - 3, at("Aber") - 3, at("Und", 2) - 3, at("Dein") - 3];
  const matt = interpolate(f, [at("Langsam"), at("matt") + 10], [0, 1], clamp);
  const list = [
    <AbsoluteFill key="a">
      <Clouds speed={0.8} seed={7} />
      <Card x={960} y={520} w={1100} start={4}>
        <H>HÖHE: ≈ 50 KM</H>
        <Line show={at("Luftdruck")} mark="✓">Luftdruck ≈ wie auf der Erde</Line>
        <Line show={at("Temperatur")} mark="✓">30 bis 70 °C</Line>
      </Card>
      <Stamp x={1450} y={880} start={at("angenehm")} rot={-6} size={70}>FAST ANGENEHM</Stamp>
    </AbsoluteFill>,
    <AbsoluteFill key="b">
      <Clouds speed={0.8} seed={8} />
      <Airship x={960} y={480} s={interpolate(pop(f, at("Luftschiffe"), fps, 14), [0, 1], [0.2, 1.2])} />
      {f >= at("Stadt") && [[400, 280, 0.55], [1520, 330, 0.6], [560, 780, 0.5], [1400, 790, 0.45]].map(([x, y, s], k) => <Airship key={k} x={x} y={y} s={s * pop(f, at("Stadt") + k * 4, fps, 14)} />)}
      <Tag x={960} y={150} start={at("NASA")} rot={-2} size={50}>NASA-IDEE: LUFTSCHIFFE</Tag>
      <Tag x={960} y={950} start={at("Stadt")} rot={2} size={50}>EINE STADT IN DEN WOLKEN?</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="c">
      <AbsoluteFill style={{ filter: `blur(${matt * 14}px) hue-rotate(${-10 * matt}deg)` }}><Clouds speed={1} seed={9} /></AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(230,240,180,${0.35 * matt})` }} />
      <Stamp x={960} y={360} start={at("Wasser")} rot={-5} size={80}>KEIN WASSER</Stamp>
      <Stamp x={960} y={600} start={at("Schwefelsäure")} rot={4} size={100}>SCHWEFELSÄURE</Stamp>
      <Tag x={960} y={860} start={at("matt")} rot={-2} size={50}>DEIN VISIER: WIRD MATT</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="d">
      <Shake start={c[3]} amp={10} len={200}><Clouds speed={14} seed={10} /></Shake>
      <BigNum v={f >= at("dreihundert") ? "> 300 km/h" : ""} y={360} size={170} />
      {f >= at("Tagen") - 10 && (
        <div style={{ position: "absolute", left: 960, top: 760, transform: `translate(-50%,-50%) scale(${pop(f, at("Tagen") - 10, fps, 13)})` }}>
          <div style={{ position: "relative", width: 280, height: 280 }}>
            <Img src={vimg("venus.png")} style={{ width: 280, height: 280 }} />
            <svg width={360} height={360} style={{ position: "absolute", left: -40, top: -40, transform: `rotate(${(f - at("Tagen")) * 6}deg)` }}>
              <circle cx={180} cy={180} r={165} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="60 40" />
              <path d="M180 8 l26 14 l-26 14z" fill={RED} />
            </svg>
          </div>
        </div>
      )}
      <Tag x={1500} y={760} start={at("Tagen")} rot={3} size={46}>≈ 4 TAGE UM DEN PLANETEN</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="e">
      <AbsoluteFill style={{ filter: "blur(6px)" }}><Clouds speed={8} seed={11} /></AbsoluteFill>
      <FloatPhone x={960} y={interpolate(pop(f, c[4], fps, 14), [0, 1], [1500, 540])} s={1.05}>
        <div style={{ textAlign: "center", marginTop: 420, fontSize: 110, fontWeight: 700 }}>??:??</div>
        <Notif start={at("Unwetterwarnung")} title="⚠ Unwetterwarnung" text={f >= at("Dauerhaft") ? "Ganzer Planet. Dauerhaft." : f >= at("Für") ? "Für den gesamten Planeten" : "Sturm"} icon="!" top={100} />
      </FloatPhone>
    </AbsoluteFill>,
  ];
  return (
    <Shell i={1} fade={fade} o2={[98, 92]} timer={lin(1, 2, 5400)} snaps={[at("angenehm"), at("Wasser"), at("Schwefelsäure")]} dings={[at("Unwetterwarnung")]}>
      {scenes(f, c, list)}
    </Shell>
  );
};

// ================= ЧАСТЬ 3 — Der Abstieg =================
export const VenusPart3: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = ATS[2];
  const c = [0, at("Unter") - 3, at("Dein") - 3, at("Dein", 2) - 3];
  const alt = Math.round(interpolate(f, [0, c[1]], [50, 44], clamp));
  const heat = interpolate(f, [0, c[1]], [0.1, 0.55], clamp);
  const t = f < at("Dreihundert") ? Math.round(interpolate(f, [at("Außentemperatur"), at("zweihundert") + 4], [120, 200], clamp)) : Math.round(interpolate(f, [at("Dreihundert"), c[3]], [300, 340], clamp));
  const alarm = Math.floor(f / 8) % 2 === 0;
  const list = [
    <AbsoluteFill key="a">
      <AbsoluteFill style={{ transform: `translateY(${-(f % 200)}px) scale(1.2)` }}><Clouds heat={heat} speed={1.5} seed={12} /></AbsoluteFill>
      <BigNum v={`${alt} km`} y={420} size={160} />
      <Tag x={700} y={760} start={at("wärmer")} rot={-3} size={52}>WÄRMER ↑</Tag>
      <Tag x={1250} y={760} start={at("dichter")} rot={3} size={52}>DICHTER ↑</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="b">
      <Img src={vimg("surf3.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [c[1], c[2]], [1.15, 1.3])})`, filter: `brightness(${interpolate(f, [c[1], at("dämmrig") + 10], [1, 0.6], clamp)}) saturate(1.2)` }} />
      <HeatHaze k={0.6} />
      <Tag x={500} y={200} start={at("dämmrig")} rot={-3} size={50}>DÄMMRIG</Tag>
      <Tag x={1350} y={220} start={at("orange")} rot={3} size={50}>NICHT BLAU – ORANGE</Tag>
      <Stamp x={960} y={860} start={at("Backofen")} rot={-5} size={90}>WIE IM BACKOFEN</Stamp>
    </AbsoluteFill>,
    <AbsoluteFill key="c">
      <Clouds heat={0.85} speed={2} seed={13} dark={0.25} />
      <HeatHaze k={1} />
      <AbsoluteFill style={{ boxShadow: `inset 0 0 220px 60px rgba(255,30,30,${alarm && f >= at("piepsen") ? 0.55 : 0.15})` }} />
      <div style={{ position: "absolute", left: 960, top: 300, transform: "translate(-50%,-50%)", fontFamily: "IceMont", fontWeight: 900, fontSize: 52, color: RED, background: "rgba(14,22,34,0.9)", padding: "10px 30px", borderRadius: 14, letterSpacing: 4, opacity: f >= at("piepsen") ? 1 : 0 }}>⚠ AUSSENTEMPERATUR</div>
      <BigNum v={f >= at("Außentemperatur") ? `${t} °C` : ""} y={520} size={220} color="#ffd166" />
      <Tag x={960} y={820} start={at("weiter")} rot={-2} size={50}>… UND ES STEIGT WEITER</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="d">
      <AbsoluteFill style={{ filter: "blur(6px)" }}><Clouds heat={0.9} speed={2} seed={14} dark={0.3} /></AbsoluteFill>
      <FloatPhone x={960} y={interpolate(pop(f, c[3], fps, 14), [0, 1], [1500, 540])} s={1.05}>
        <div style={{ position: "absolute", inset: 0, background: "#000" }} />
        <div style={{ position: "absolute", top: 260, width: "100%", textAlign: "center" }}>
          <div style={{ fontSize: 120 }}>🌡</div>
          <div style={{ fontSize: 40, fontWeight: 900, marginTop: 10 }}>Gerät zu heiß</div>
          <div style={{ fontSize: 26, opacity: 0.8, padding: "10px 40px" }}>{f >= at("Bitte") ? "Bitte in einer kühleren Umgebung verwenden." : ""}</div>
        </div>
      </FloatPhone>
      <Stamp x={1480} y={850} start={at("Leider")} rot={-6} size={60}>GANZER PLANET: ZU HEISS</Stamp>
    </AbsoluteFill>,
  ];
  return (
    <Shell i={2} fade={fade} o2={[92, 85]} timer={lin(2, 5400, 9000)} snaps={[at("Backofen"), at("Leider")]} dings={[at("Gerät")]}>
      {scenes(f, c, list)}
      {f >= at("piepsen") && f < c[3] && Array.from({ length: 8 }, (_, k) => <Sequence key={"b" + k} from={at("piepsen") + k * 16} durationInFrames={5}><Audio src={staticFile("iceage/tick.wav")} volume={0.3} /></Sequence>)}
    </Shell>
  );
};

// ================= ЧАСТЬ 4 — Der Boden =================
export const VenusPart4: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = ATS[3];
  const land = at("landest");
  const c = [0, at("Am") - 3, at("Und", 2) - 3, at("Und", 3) - 3, at("Dein") - 3];
  const deg = Math.round(interpolate(f, [at("vierhundertvierundsechzig") - 4, at("Grad") + 6], [0, 464], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) }));
  const depth = interpolate(f, [at("neunhundert") - 6, at("Meter") + 10], [0, 1], clamp);
  const crush = interpolate(f, [at("zerquetscht"), at("zerquetscht") + 8], [0, 1], clamp);
  const list = [
    <AbsoluteFill key="a">
      <Shake start={land} amp={22} len={16}>
        <Img src={vimg("surf1.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [0, land], [1.6, 1.15], clamp)})`, filter: "sepia(0.7) saturate(2.2) hue-rotate(-12deg) brightness(0.85)" }} />
        <HeatHaze k={1} />
      </Shake>
      <Stamp x={960} y={300} start={land} rot={-5} size={100}>GELANDET</Stamp>
      <Tag x={960} y={850} start={at("ernst")} rot={2} size={52}>JETZT WIRD ES ERNST</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="b">
      <Img src={vimg("surf1.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.2)", filter: "sepia(0.7) saturate(2.2) hue-rotate(-12deg) brightness(0.5) blur(4px)" }} />
      <HeatHaze k={1} />
      <BigNum v={`${deg} °C`} y={360} size={230} color="#ffb347" />
      <Card x={960} y={790} w={1000} start={at("Pizzaofen") - 4} pad={26}>
        <Line show={at("Pizzaofen")} mark="✓">heißer als ein Pizzaofen</Line>
        <Line show={at("Blei")} mark="✓">heiß genug, um Blei zu schmelzen</Line>
      </Card>
    </AbsoluteFill>,
    <AbsoluteFill key="c">
      <Stars />
      <div style={{ position: "absolute", left: -260, top: 540 - 380, width: 760, height: 760, borderRadius: "50%", background: "radial-gradient(circle, #fff6c8 0%, #ffd166 40%, #ff9e2c 70%, rgba(255,120,30,0) 72%)" }} />
      <div style={{ position: "absolute", left: 720 - 50, top: 540 - 50, width: 100, height: 100, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #c9c3bb, #6d665e)" }} />
      <div style={{ position: "absolute", left: 1350 - 230, top: 540 - 230, width: 460, height: 460, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,120,30,${0.55 * interpolate(f, [at("Decke") - 10, at("Decke") + 10], [0, 1], clamp)}) 55%, rgba(255,80,0,0) 72%)` }} />
      <Planet src={vimg("venus.png")} x={1350} y={540} d={240} />
      <Tag x={720} y={420} start={at("Merkur")} rot={-3} size={44}>MERKUR: NÄHER</Tag>
      <Tag x={1350} y={300} start={at("heißer", 2)} rot={3} size={44}>VENUS: HEISSER</Tag>
      <Tag x={1350} y={820} start={at("Kohlendioxid")} rot={-2} size={44}>CO₂ = RIESIGE DECKE</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="d">
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #2d7bb8 0%, #0d2a4a 50%, #020812 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={560} y1={240} x2={560} y2={240 + 700 * depth} stroke="white" strokeWidth={6} strokeDasharray="20 12" />
        <text x={590} y={270} fontFamily="IceMont" fontWeight={900} fontSize={44} fill="white">0 m</text>
        <text x={590} y={950} fontFamily="IceMont" fontWeight={900} fontSize={60} fill="#ffd166" opacity={depth}>900 m</text>
        <g transform={`translate(1150 ${interpolate(depth, [0, 1], [200, 820])}) scale(${1 - 0.35 * crush} ${1 - 0.15 * crush})`} opacity={f >= at("U-Boot") ? 1 : 0}>
          <ellipse cx={0} cy={0} rx={200} ry={56} fill="#4a5560" stroke="#111" strokeWidth={6} />
          <rect x={-40} y={-100} width={80} height={56} rx={10} fill="#4a5560" stroke="#111" strokeWidth={6} />
          {crush > 0 && <path d="M-120 -30 l40 30 l-30 20 M60 -40 l30 40 l-40 10" stroke="#111" strokeWidth={6} fill="none" />}
        </g>
      </svg>
      <BigNum v={f >= at("zweiundneunzig") ? "92 × ERDE" : ""} y={260} size={150} />
      <Tag x={1150} y={1000} start={at("U-Boot")} rot={-2} size={40}>U-BOOT AUS DEM 2. WELTKRIEG</Tag>
      <Stamp x={1450} y={520} start={at("zerquetscht")} rot={-8} size={80}>ZERQUETSCHT</Stamp>
    </AbsoluteFill>,
    <AbsoluteFill key="e">
      <Img src={vimg("surf1.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.2)", filter: "sepia(0.7) saturate(2.2) hue-rotate(-12deg) brightness(0.5) blur(6px)" }} />
      <div style={{ transform: `skewX(${interpolate(f, [at("verbogen") - 4, at("verbogen") + 8], [0, 8], clamp)}deg)` }}>
        <FloatPhone x={960} y={interpolate(pop(f, c[4], fps, 14), [0, 1], [1500, 540])} s={1.05}>
          <div style={{ textAlign: "center", marginTop: 420, fontSize: 110, fontWeight: 700 }}>??:??</div>
          <Notif start={at("Akku")} title="Akku: 50 %" text="Energiesparmodus?" icon="!" top={100} />
          <Notif start={at("Display")} title="Display" text="leicht verbogen" icon="✕" top={240} />
        </FloatPhone>
      </div>
    </AbsoluteFill>,
  ];
  const timer: TimerFn = (fr) => {
    const s = Math.min(8, Math.max(0, (fr - land) / fps));
    return { sec: 9000 + s, stopped: fr > land + 8 * fps };
  };
  return (
    <Shell i={3} fade={fade} o2={[85, 80]} timer={timer} snaps={[land, at("Pizzaofen"), at("zerquetscht")]} dings={[at("Akku"), at("Display")]} visor={(fr) => fr < c[2] || fr >= c[4]}>
      {scenes(f, c, list)}
    </Shell>
  );
};

// ================= ЧАСТЬ 5 — Ein Tag auf der Venus =================
const stopped: TimerFn = () => ({ sec: 9008, stopped: true });

export const VenusPart5: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = ATS[4];
  const c = [0, at("Die") - 3, at("Ein") - 3, at("Und") - 3, at("Dein") - 3];
  const b1 = interpolate(f, [at("zweihundertdreiundvierzig") - 4, at("Erdentage") + 6], [0, 1], clamp);
  const b2 = interpolate(f, [at("zweihundertfünfundzwanzig") - 4, at("zweihundertfünfundzwanzig") + 16], [0, 1], clamp);
  const sunT = interpolate(f, [at("Westen") - 6, at("unter") + 10], [0, 1], clamp);
  const list = [
    <AbsoluteFill key="a">
      <Img src={vimg("surf3.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [0, c[1]], [1.1, 1.2])})`, filter: "brightness(0.8)" }} />
      <HeatHaze k={0.6} />
      <Tag x={960} y={200} start={at("Sonnenaufgang")} rot={-2} size={56}>AUF DEN SONNENAUFGANG WARTEN?</Tag>
      <Stamp x={960} y={760} start={at("Idee")} rot={-5} size={90}>KEINE GUTE IDEE</Stamp>
    </AbsoluteFill>,
    <AbsoluteFill key="b">
      <Stars />
      <Card x={960} y={540} w={1400} start={c[1] + 2}>
        <H>DIE VENUS IST LANGSAM</H>
        {[["1 × UM SICH SELBST", 243, b1, RED], ["1 × UM DIE SONNE", 225, b2, "#2f7fd8"]].map(([l, d, p, col]) => (
          <div key={l as string} style={{ margin: "18px 0" }}>
            <div style={{ fontFamily: "IceMont", fontWeight: 900, fontSize: 38 }}>{l as string}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ height: 50, width: 1000 * ((d as number) / 243) * (p as number), background: col as string, borderRadius: 8 }} />
              <span style={{ fontFamily: "IceType", fontSize: 46, opacity: p as number }}>{d as number} Erdentage</span>
            </div>
          </div>
        ))}
      </Card>
    </AbsoluteFill>,
    <AbsoluteFill key="c">
      <Stars />
      <Planet src={vimg("venus.png")} x={960} y={560} d={420} rot={(f - c[2]) * 0.03} />
      <Stamp x={960} y={250} start={at("länger")} rot={-6} size={80}>1 TAG &gt; 1 JAHR</Stamp>
    </AbsoluteFill>,
    <AbsoluteFill key="d">
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #c8641e 0%, #7a2f0b 60%, #3a1504 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M200 760 Q 960 120 1720 760" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={6} strokeDasharray="18 14" />
        <rect x={0} y={760} width={1920} height={320} fill="#2a1003" />
        {(() => { const t = sunT; const x = 200 + 1520 * t; const y = 760 - 4 * 320 * t * (1 - t) * 1.0 - 0; return <circle cx={x} cy={y} r={60} fill="#ffe9a8" opacity={0.9} />; })()}
        <text x={200} y={850} textAnchor="middle" fontFamily="IceMont" fontWeight={900} fontSize={70} fill="white">W</text>
        <text x={1720} y={850} textAnchor="middle" fontFamily="IceMont" fontWeight={900} fontSize={70} fill="white">O</text>
      </svg>
      <Tag x={330} y={950} start={at("Westen")} rot={-3} size={44}>WESTEN: AUFGANG</Tag>
      <Tag x={1590} y={950} start={at("Osten")} rot={3} size={44}>OSTEN: UNTERGANG</Tag>
      <Stamp x={960} y={200} start={at("rückwärts")} rot={-5} size={90}>RÜCKWÄRTS</Stamp>
    </AbsoluteFill>,
    <AbsoluteFill key="e">
      <Img src={vimg("surf1.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.2)", filter: "sepia(0.7) saturate(2.2) hue-rotate(-12deg) brightness(0.5) blur(6px)" }} />
      <FloatPhone x={960} y={interpolate(pop(f, c[4], fps, 14), [0, 1], [1500, 540])} s={1.05}>
        <div style={{ textAlign: "center", marginTop: 420, fontSize: 110, fontWeight: 700 }}>??:??</div>
        <Notif start={at("Kalender")} title="Kalender" text="Synchronisierung fehlgeschlagen" icon="✕" top={100} />
        <Notif start={at("Geburtstag")} title="🎂 Geburtstag" text="kommt öfter als der Morgen" icon="!" top={240} />
      </FloatPhone>
    </AbsoluteFill>,
  ];
  return (
    <Shell i={4} fade={fade} o2={[80, 78]} timer={stopped} snaps={[at("Idee"), at("länger"), at("rückwärts")]} dings={[at("Kalender"), at("Geburtstag")]} visor={(fr) => fr < c[1] || fr >= c[4]}>
      {scenes(f, c, list)}
    </Shell>
  );
};

// ================= ЧАСТЬ 6 — Die Maschine =================
export const VenusPart6: React.FC<{ fade?: boolean }> = ({ fade }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = ATS[5];
  const c = [0, at("Im") - 3, at("Dann") - 3, at("Und", 2) - 3];
  const mins = Math.round(interpolate(f, [at("hundertsiebenundzwanzig") - 4, at("lang") + 10], [0, 127], clamp));
  const hot = interpolate(f, [c[2], at("zerdrückt") + 10], [0.2, 1], clamp);
  const list = [
    <AbsoluteFill key="a">
      <Stars />
      <Planet src={vimg("venus_radar.png")} x={960} y={560} d={interpolate(f, [0, c[1]], [600, 660])} rot={f * 0.03} />
      <Tag x={1500} y={620} start={at("Venus")} rot={3} size={36}>RADARBILD (NASA MAGELLAN)</Tag>
      <Stamp x={960} y={220} start={at("Mensch")} rot={-5} size={80}>KEIN MENSCH</Stamp>
      <Tag x={960} y={900} start={at("Maschinen")} rot={2} size={56}>… ABER MASCHINEN</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="b">
      <Img src={vimg("surf1.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.15)", filter: "sepia(0.7) saturate(2.2) hue-rotate(-12deg) brightness(0.55)" }} />
      <HeatHaze k={0.7} />
      <Lander x={560} y={interpolate(pop(f, at("landete"), fps, 15), [0, 1], [-300, 600])} s={1.1} hot={0.15} />
      <Card x={1360} y={460} w={900} start={at("Venera")} rot={2}>
        <H>VENERA 13 · 1982</H>
        <Line show={at("halbe")}>geplant: ≈ 30 Minuten</Line>
        <div style={{ fontFamily: "IceMont", fontWeight: 900, fontSize: 110, color: RED, textAlign: "center", opacity: f >= at("hundertsiebenundzwanzig") - 4 ? 1 : 0 }}>{mins} MIN</div>
        <Line show={at("Farbfotos")} mark="✓">erste Farbfotos von der Venus</Line>
      </Card>
      <Tag x={560} y={150} start={at("sowjetische")} rot={-3} size={44}>SOWJETISCHE SONDE</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="c">
      <Img src={vimg("surf1.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.15)", filter: "sepia(0.8) saturate(2.6) hue-rotate(-15deg) brightness(0.45)" }} />
      <HeatHaze k={1} />
      <Lander x={960} y={600} s={1.2 - 0.15 * interpolate(f, [at("zerdrückt"), at("zerdrückt") + 8], [0, 1], clamp)} hot={hot} />
      <Stamp x={560} y={300} start={at("Gekocht")} rot={-6} size={90}>GEKOCHT</Stamp>
      <Stamp x={1560} y={760} start={at("zerdrückt")} rot={5} size={70}>ZERDRÜCKT</Stamp>
    </AbsoluteFill>,
    <AbsoluteFill key="d">
      <Img src={vimg("surf1.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.2)", filter: "sepia(0.7) saturate(2.2) hue-rotate(-12deg) brightness(0.45) blur(5px)" }} />
      <Card x={960} y={520} w={1300} start={at("Raumanzug")}>
        <H>RAUMANZUG FÜR DIE VENUS-OBERFLÄCHE</H>
        <Line show={at("nicht")} mark="✗">gibt es nicht</Line>
        <Line show={at("Hitze")} mark="✗">hält die Hitze nicht aus</Line>
        <Line show={at("Druck")} mark="✗">hält den Druck nicht aus</Line>
      </Card>
    </AbsoluteFill>,
  ];
  return (
    <Shell i={5} fade={fade} o2={[78, 76]} timer={stopped} snaps={[at("Mensch"), at("Gekocht"), at("zerdrückt")]} visor={(fr) => fr >= c[3]}>
      {scenes(f, c, list)}
    </Shell>
  );
};

// ================= ЧАСТЬ 7 — Das Ergebnis =================
export const VenusPart7: React.FC<{ fade?: boolean }> = ({ fade = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = ATS[6];
  const c = [0, at("Hier") - 3, at("Dein", 2) - 3, at("Und") - 3, at("Und", 2) - 3];
  const rows: [string, string, number][] = [["DU (AM BODEN)", "WENIGE SEKUNDEN", at("Sekunden", 2)], ["VENERA 13", "127 MINUTEN", at("Minuten")], ["DEIN HANDY", "SCHON VORHER AUS", at("abgeschaltet")]];
  const list = [
    <AbsoluteFill key="a">
      <AbsoluteFill style={{ filter: "blur(5px) brightness(0.7)" }}><Clouds seed={15} /></AbsoluteFill>
      <Stamp x={960} y={380} start={at("Stunden")} rot={-4} size={70}>WOLKEN: EIN PAAR STUNDEN</Stamp>
      <Stamp x={960} y={640} start={at("Sekunden")} rot={3} size={80}>BODEN: WENIGE SEKUNDEN</Stamp>
    </AbsoluteFill>,
    <AbsoluteFill key="b">
      <Img src={vimg("surf1.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.2)", filter: "sepia(0.7) saturate(2.2) hue-rotate(-12deg) brightness(0.45) blur(6px)" }} />
      <Card x={960} y={540} w={1600} start={c[1] + 2}>
        <H size={70}>DIE TAFEL</H>
        {rows.map(([n, v, st]) => (
          <div key={n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "IceMont", fontWeight: 900, fontSize: 58, height: 115, opacity: f >= st - 20 ? 1 : 0.12, borderBottom: "3px dashed #b8ab90" }}>
            <span>{n}</span><span style={{ color: RED, fontFamily: "IceType", fontSize: 52 }}>{v}</span>
          </div>
        ))}
      </Card>
    </AbsoluteFill>,
    <AbsoluteFill key="c" style={{ background: "#1a0800" }}>
      <FloatPhone x={960} y={interpolate(pop(f, c[2], fps, 14), [0, 1], [1500, 540])} s={1.05}>
        <div style={{ textAlign: "center", marginTop: 420, fontSize: 90, fontWeight: 900, color: RED, opacity: Math.floor(f / 8) % 2 ? 1 : 0.4 }}>1 %</div>
        <Notif start={at("Akku")} title="Akku: 1 %" text="Gerät schaltet sich aus." icon="!" top={100} />
        <Notif start={at("Zu")} title="🌡 Zu heiß" text="Wird ausgeschaltet." icon="✕" top={240} />
      </FloatPhone>
      <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [at("ausgeschaltet") + 10, at("ausgeschaltet") + 20], [0, 1], clamp) * (f < c[3] ? 1 : 0) }} />
    </AbsoluteFill>,
    <AbsoluteFill key="d">
      <Clouds seed={16} speed={0.8} />
      {[[420, 260, 0.6], [1500, 300, 0.7], [1550, 830, 0.5]].map(([x, y, s], k) => <Airship key={k} x={x} y={y} s={s} />)}
      <Card x={800} y={560} w={1200} start={at("Würdest")}>
        <H size={52}>WÜRDEST DU IN EINER WOLKENSTADT WOHNEN?</H>
        <div style={{ display: "flex", justifyContent: "space-around", fontFamily: "IceMont", fontWeight: 900, fontSize: 70, padding: "10px 0" }}>
          <span style={{ color: "#2a9d4b" }}>JA</span><span style={{ color: RED }}>NEIN</span>
        </div>
      </Card>
      <Tag x={800} y={880} start={at("Kommentare")} rot={-2} size={56} bg="#FFF6D6">↓ SCHREIB'S IN DIE KOMMENTARE</Tag>
    </AbsoluteFill>,
    <AbsoluteFill key="e">
      <Stars />
      <Planet src={vimg("venus.png")} x={960} y={560} d={460} rot={(f - c[4]) * 0.03} />
      <Stamp x={960} y={260} start={at("abonniere")} rot={-5} size={110}>ABONNIEREN</Stamp>
      <Tag x={960} y={880} start={at("Rieseninsekten")} rot={2} size={56}>NÄCHSTES MAL: RIESENINSEKTEN</Tag>
    </AbsoluteFill>,
  ];
  return (
    <Shell i={6} fade={fade} timer={() => null} snaps={[at("Stunden"), at("Sekunden"), at("abonniere")]} dings={[at("Akku"), at("Zu")]} visor={() => false}>
      {scenes(f, c, list)}
    </Shell>
  );
};

export const VENUS_PARTS = [VenusPart2, VenusPart3, VenusPart4, VenusPart5, VenusPart6, VenusPart7];
export { FPS, PAPER, Vignette };
