// «Wie lange würdest DU auf der Venus überleben?» — часть 1: Ankunft.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BatteryHud, FPS, INK, Notif, PAPER, RED, Stamp, Tag, Timer, Vignette, clamp, pop, Grain } from "../eiszeit/kit";
import { Eyelids } from "../eiszeit/part1";
import { Card, H, Line } from "../eiszeit/parts";
import { FloatPhone, Visor } from "../sgr/space";
import { Clouds, Planet, Stars, vimg } from "./kit";
import { ATS, FRAMES, LEAD } from "./timeline";

const at = ATS[0];
const N = FRAMES[0];

const SWake: React.FC<{ b: number }> = ({ b }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12, 20, 26, 32, at("Augen") + 4, at("Augen") + 14], [0, 0.3, 0.3, 0.05, 0.45, 0.5, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `rotate(${interpolate(f, [0, b], [-6, 2])}deg) scale(1.15)` }}><Clouds speed={0.6} /></AbsoluteFill>
      {f >= at("Himmel") && f < at("Nur") + 30 && <Tag x={960} y={240} start={at("Himmel")} rot={-3} size={48}>KEIN HIMMEL · KEIN BODEN</Tag>}
      <Vignette s={0.45} />
      <Eyelids open={o} />
    </AbsoluteFill>
  );
};

const SPlanet: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const twin = f >= at("Fast") - 4;
  const s = pop(f, a, fps, 14);
  const vx = interpolate(f, [at("Fast") - 6, at("Fast") + 10], [960, 1260], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <AbsoluteFill>
      <Stars />
      {twin && <Planet src={vimg("earth.png")} x={interpolate(pop(f, at("Fast") - 4, fps, 14), [0, 1], [-400, 640])} y={540} d={520} rot={0} glow="rgba(120,180,255,0.4)" />}
      <Planet src={vimg("venus.png")} x={vx} y={540} d={500 * s} rot={(f - a) * 0.02} />
      {!twin && <Tag x={960} y={150} start={at("Venus")} rot={-2} size={58}>VENUS</Tag>}
      {!twin && <Tag x={960} y={920} start={at("zweiten")} rot={2} size={44}>2. PLANET VON DER SONNE</Tag>}
      {twin && <Tag x={640} y={880} start={at("Erde")} rot={-3} size={50}>ERDE</Tag>}
      {twin && <Tag x={1260} y={880} start={at("Fast")} rot={3} size={50}>VENUS</Tag>}
      {twin && <Tag x={960} y={150} start={at("Zwillingsplaneten")} rot={-2} size={50}>„ZWILLINGSPLANET“</Tag>}
      <Stamp x={1260} y={540} start={at("böse")} rot={-8} size={90}>DER BÖSE</Stamp>
      <Vignette s={0.45} />
    </AbsoluteFill>
  );
};

const SAir: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at("sechsundneunzig") - 2, at("Kohlendioxid") + 6], [0, 0.965], clamp);
  const R = 140, C = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <Clouds speed={0.8} />
      <Card x={960} y={520} w={1100} start={a + 2}>
        <H>DIE LUFT DER VENUS</H>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around" }}>
          <svg width={400} height={400}>
            <circle cx={200} cy={200} r={R} fill="none" stroke="#e9e1cf" strokeWidth={80} />
            <circle cx={200} cy={200} r={R} fill="none" stroke={RED} strokeWidth={80} strokeDasharray={`${C * p} ${C}`} transform="rotate(-90 200 200)" opacity={0.9} />
                        <text x={200} y={222} textAnchor="middle" fontFamily="IceMont" fontWeight={900} fontSize={64} fill={INK}>{Math.round(p * 100)} %</text>
          </svg>
          <div>
            <Line show={at("sechsundneunzig")}>Kohlendioxid</Line>
            <Line show={at("Kohlendioxid") + 10}>fast kein Sauerstoff</Line>
          </div>
        </div>
      </Card>
      <Stamp x={1450} y={900} start={at("ersticken")} rot={-7} size={80}>SOFORT ERSTICKT</Stamp>
    </AbsoluteFill>
  );
};

const SSuit: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [at("Raumanzug") - 4, at("Raumanzug") + 10], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Clouds speed={0.8} seed={2} />
      <Visor on={v} o2="100 %" />
      <Tag x={960} y={400} start={at("Raumanzug")} rot={-3} size={60}>RAUMANZUG ✓</Tag>
      {f < a && null}
    </AbsoluteFill>
  );
};

const SPhone: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const full = f >= at("Hundert");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(6px)" }}><Clouds speed={0.8} seed={3} /></AbsoluteFill>
      <FloatPhone x={960} y={interpolate(pop(f, a, fps, 14), [0, 1], [1500, 540])} s={1.05}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "54px 34px 0", fontSize: 24, fontWeight: 700 }}>
          <span>{f >= at("Nachricht") ? "Kein Netz" : "…"}</span><span>{full ? "100 %" : ""}</span>
        </div>
        <div style={{ textAlign: "center", marginTop: 190, fontSize: 110, fontWeight: 700 }}>??:??</div>
        {full && <div style={{ textAlign: "center", marginTop: 160, fontSize: 80, fontWeight: 900, color: "#6fe38a" }}>100 %</div>}
        <Notif start={at("Nachricht")} title="Kein Netz" text={f >= at("Funkmast") ? "Nächster Funkmast: ≥ 38 Mio. km" : "Keine Verbindung"} icon="✕" top={100} />
      </FloatPhone>
      <Visor o2="99 %" />
    </AbsoluteFill>
  );
};

const SClock: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Clouds speed={1} seed={4} dark={0.15} />
      {f >= at("Video") && <Tag x={560} y={330} start={at("Video")} rot={-3} size={46} bg="#FFF6D6">= REST DES VIDEOS</Tag>}
      <Visor o2="99 %" />
    </AbsoluteFill>
  );
};

const STafel: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, a + 2, fps, 13);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(8px) brightness(0.6)" }}><Clouds seed={5} /></AbsoluteFill>
      <div style={{ position: "absolute", left: 960, top: 540, transform: `translate(-50%,-50%) rotate(-1deg) scale(${s})`, background: PAPER, width: 1100, padding: "40px 60px", boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
        <div style={{ fontFamily: "IceMont", fontWeight: 900, fontSize: 64, color: INK, letterSpacing: 6, textAlign: "center", borderBottom: `6px solid ${INK}`, paddingBottom: 12, marginBottom: 20 }}>DIE TAFEL</div>
        {[["DU", at("dich")], ["MASCHINE", at("Maschine")]].map(([n, st]) => (
          <div key={n as string} style={{ display: "flex", justifyContent: "space-between", fontFamily: "IceMont", fontWeight: 900, fontSize: 70, color: INK, height: 110, alignItems: "center", opacity: f >= (st as number) ? 1 : 0.15, borderBottom: "3px dashed #b8ab90" }}>
            <span>{n}</span><span style={{ color: RED, fontFamily: "IceType" }}>?</span>
          </div>
        ))}
      </div>
      <Vignette s={0.55} />
    </AbsoluteFill>
  );
};

const SRun: React.FC = () => (
  <AbsoluteFill>
    <Clouds speed={2} seed={6} />
    <Visor o2="99 %" />
  </AbsoluteFill>
);

export const VenusPart1: React.FC<{ fade?: boolean }> = ({ fade = true }) => {
  const f = useCurrentFrame();
  const c = { planet: at("Du") - 3, air: at("Kurze") - 3, suit: at("Also") - 3, phone: at("Und") - 3, clock: at("Wir") - 3, tafel: at("Am") - 3, run: at("Die", 2) - 3 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {f < c.planet && <SWake b={c.planet} />}
      {f >= c.planet && f < c.air && <SPlanet a={c.planet} b={c.air} />}
      {f >= c.air && f < c.suit && <SAir a={c.air} />}
      {f >= c.suit && f < c.phone && <SSuit a={c.suit} />}
      {f >= c.phone && f < c.clock && <SPhone a={c.phone} />}
      {f >= c.clock && f < c.tafel && <SClock />}
      {f >= c.tafel && f < c.run && <STafel a={c.tafel} />}
      {f >= c.run && <SRun />}
      {(f < c.tafel || f >= c.run) && <Timer appear={at("Uhr", 1)} run={at("läuft")} move={at("läuft") + 8} />}
      <BatteryHud appear={at("Akku", 2)} pct={interpolate(f, [at("läuft"), N], [100, 99], clamp)} big={interpolate(f, [at("Akku", 2), at("Akku", 2) + 6, at("Am") - 10, at("Am")], [0, 0.8, 0.8, 0], clamp)} />
      <Grain />
      {fade && <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [N - 10, N], [0, 1], clamp) }} />}
      <Sequence from={LEAD}><Audio src={staticFile("venus/p1/voice.mp3")} /></Sequence>
      <Audio src={staticFile("iceage/wind.mp3")} loop volume={0.14} />
      {Object.values(c).map((s, i) => <Sequence key={i} from={s - 4} durationInFrames={40}><Audio src={staticFile("iceage/whoosh.mp3")} volume={0.15} /></Sequence>)}
      {[at("böse"), at("ersticken")].map((s, i) => <Sequence key={"s" + i} from={s} durationInFrames={15}><Audio src={staticFile("iceage/snap.wav")} volume={0.2} /></Sequence>)}
      <Sequence from={at("Nachricht")} durationInFrames={40}><Audio src={staticFile("sfx/ding.wav")} volume={0.2} /></Sequence>
      {Array.from({ length: Math.ceil((N - at("läuft")) / FPS) }, (_, i) => <Sequence key={"t" + i} from={at("läuft") + i * FPS} durationInFrames={5}><Audio src={staticFile("iceage/tick.wav")} volume={0.12} /></Sequence>)}
    </AbsoluteFill>
  );
};
