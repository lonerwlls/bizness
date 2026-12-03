// «Лето у бабушки» — проба №2 (3.12.2026): новые персонажи в стиле «аэрограф» (src/charstyle/Family.tsx).
// Правила: тени статичны (двигаются только вместе с персонажем), никаких цикличных движений —
// каждое движение одно, с началом и остановкой.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { Edit, Shot, clamp } from "../salary/kit";
import { Fonts } from "../alone/warm";
import { GrannyPortrait, BoyPortrait } from "../charstyle/Family";
import { OldHand } from "../charstyle/hands/OldHand";
import { GripHand } from "../charstyle/hands/GripHand";
import { OLD } from "../charstyle/hands/skin";
import { T0, A_AT, AUDIO_END, WT, L, ZAP2, B_AT, C_AT, D_AT, lightning, flick, shake, Svg, KLamp, Logs, Subs, Hud, Grade, ShotWindow, Fist, LUX_END } from "./lux";

const FPS = 30;
const K = 1080 / 940; // масштаб портрета: точка лица (x,y) -> экран ((x-70)K, (y-190)K)
const sx = (x: number) => (x - 70) * K, sy = (y: number) => (y - 190) * K;

/** портрет в кадре: экранная точка (x,y) = центр лица, масштаб s */
const Place: React.FC<{ x: number; y: number; s: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, style, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${sx(540)}px ${sy(1000)}px`, transform: `translate(${x - sx(540)}px, ${y - sy(1000)}px) scale(${s})`, ...style }}>{children}</div>
);
/** камера: наезд вокруг точки + тряска */
const CamDiv: React.FC<{ cx: number; cy: number; z: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ cx, cy, z, dx = 0, dy = 0, children }) => (
  <div style={{ position: "absolute", inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `translate(${dx}px, ${dy}px) scale(${z})` }}>{children}</div>
);
/** свет поверх всего (и персонажей): темнота вне источника + тёплые/холодные пятна */
const Light: React.FC<{ hole: { x: number; y: number; r: number }; dark: number; warm?: { x: number; y: number; r: number; o: number }[]; cold?: { x: number; y: number; r: number; o: number }[] }> = ({ hole, dark, warm = [], cold = [] }) => (
  <>
    <div style={{ position: "absolute", inset: -300, background: `radial-gradient(circle ${hole.r}px at ${hole.x + 300}px ${hole.y + 300}px, rgba(7,9,20,0) 0%, rgba(7,9,20,${dark * 0.4}) 55%, rgba(7,9,20,${dark}) 100%)`, mixBlendMode: "multiply" }} />
    {warm.map((l, i) => <div key={"w" + i} style={{ position: "absolute", inset: -300, background: `radial-gradient(circle ${l.r}px at ${l.x + 300}px ${l.y + 300}px, rgba(255,150,60,${l.o}) 0%, rgba(255,150,60,0) 100%)`, mixBlendMode: "screen" }} />)}
    {cold.map((l, i) => <div key={"c" + i} style={{ position: "absolute", inset: -300, background: `radial-gradient(circle ${l.r}px at ${l.x + 300}px ${l.y + 300}px, rgba(90,122,216,${l.o}) 0%, rgba(90,122,216,0) 100%)`, mixBlendMode: "screen" }} />)}
  </>
);
const Blanket: React.FC<{ top: number }> = ({ top }) => (
  <g>
    <path d={`M -100,${top + 40} C 200,${top - 30} 880,${top - 30} 1180,${top + 40} L 1180,2200 L -100,2200 Z`} fill="#6a2a32" stroke="#1a1018" strokeWidth={4} />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={-100 + (i % 4) * 330} y={top + 10 + Math.floor(i / 4) * 340} width={320} height={330} rx={10}
        fill={["#c8683a", "#3a5a9a", "#c8a83a", "#8a3a6a", "#3a8a6a", "#a84a3a"][(i * 5) % 6]} opacity={0.8} stroke="#2a1a14" strokeWidth={3} strokeDasharray="10 8" />
    ))}
    {/* складки ткани */}
    {[160, 420, 700, 930].map((x, i) => <path key={i} d={`M ${x},${top + 20} q ${i % 2 ? 30 : -30},300 0,700`} stroke="#000" strokeWidth={26} opacity={0.18} fill="none" filter="url(#soft)" />)}
    <path d={`M -100,${top + 40} C 200,${top - 30} 880,${top - 30} 1180,${top + 40}`} stroke="#f0e6d8" strokeWidth={22} fill="none" />
    <path d={`M -100,${top + 52} C 200,${top - 18} 880,${top - 18} 1180,${top + 52}`} stroke="#000" strokeWidth={10} fill="none" opacity={0.25} filter="url(#soft3)" />
  </g>
);
const Pillow: React.FC<{ sheet?: string }> = ({ sheet = "#c8c0b4" }) => (
  <g>
    <rect x={-300} y={-300} width={1700} height={2600} fill={sheet} />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M ${-100 + i * 180},${-100} q 60,900 -20,2200`} stroke="#8a8278" strokeWidth={10} fill="none" opacity={0.25} filter="url(#soft3)" />)}
    <path d="M 60,330 C 20,560 40,1160 140,1320 L 940,1320 C 1040,1160 1060,560 1020,330 C 780,270 300,270 60,330 Z" fill="url(#pillowG)" stroke="#8a8278" strokeWidth={4} />
    {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M ${170 + i * 170},${380 + (i % 2) * 40} q 30,120 -10,220`} stroke="#b8b0a4" strokeWidth={6} fill="none" opacity={0.6} />)}
    {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={80 + i * 54} cy={322 - Math.sin((i / 17) * Math.PI) * 32} r={16} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} />)}
  </g>
);
/** моргание: короткое закрытие в заданные кадры (не по кругу) */
const blinkAt = (g: number, at: number[]) => {
  for (const a of at) { const k = g - a; if (k >= 0 && k < 5) return [0.5, 1, 1, 0.6, 0.2][k]; }
  return 0;
};

// ======================= ПЛАН B: мальчик под одеялом (вид сверху), гром =======================
const ShotBoy2 = (f: number) => {
  const g = f + B_AT;
  const lit = lightning(g);
  const hit = ZAP2 + 3;
  const flinch = L(g, hit, hit + 5) * (1 - L(g, hit + 22, hit + 34) * 0.5);
  const [dx, dy] = shake(g, hit, 16, 14);
  const tremble = g > hit && g < hit + 30 ? Math.sin((g - hit) * 2.3) * 3 * (1 - (g - hit) / 30) : 0; // затухает
  const blTop = interpolate(flinch, [0, 1], [1120, 1010]);
  const squeeze = g >= hit && g < hit + 14 ? 1 : 0;
  const z = interpolate(f, [0, 30], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill style={{ background: "#08070a" }}>
      <CamDiv cx={540} cy={960} z={z} dx={dx} dy={dy}>
        <Svg><Pillow /></Svg>
        <Place x={540 + tremble} y={931} s={1}>
          <BoyPortrait fear={0.8 + flinch * 0.2} blink={squeeze ? 1 : blinkAt(g, [B_AT + 6])} look={0.5} smile={-0.4} frame={g} />
        </Place>
        <Svg>
          <g transform={`translate(${tremble},0)`}>
            <Blanket top={blTop} />
            <Fist x={400} y={blTop + 20} s={1.1} />
            <Fist x={690} y={blTop + 20} s={1.1} flip />
          </g>
        </Svg>
        <Light hole={{ x: 1000, y: 700, r: 900 }} dark={0.62 - lit * 0.4} cold={[{ x: 1060, y: 700, r: 800, o: 0.25 + lit * 0.55 }]} warm={[{ x: 60, y: 1500, r: 500, o: 0.1 }]} />
      </CamDiv>
    </AbsoluteFill>
  );
};

// ======================= ПЛАН C: бабушка садится рядом (вид от лица мальчика) =======================
const ShotTale2 = (f: number) => {
  const g = f + C_AT;
  const lit = lightning(g);
  const kf = flick(g);
  // садится: одно движение вниз с лёгкой посадкой
  const sit = interpolate(f, [0, 14, 20, 26], [-190, 6, -3, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const talkOn = g > WT(89) - 3;
  const mouth = talkOn ? Math.max(0, Math.abs(Math.sin(g * 0.85) * Math.sin(g * 0.33 + 1.3)) * 0.55 - 0.05) : 0;
  const z = interpolate(f, [0, D_AT - C_AT], [1.0, 1.12], clamp);
  const GX = 560, GY = 860 + sit, GS = 0.8;
  return (
    <AbsoluteFill style={{ background: "#0a0806" }}>
      <CamDiv cx={560} cy={900} z={z}>
        <Svg>
          <Logs x={-300} y={-200} w={1700} h={2600} k="w2" />
          <rect x={150} y={260} width={760} height={700} fill="url(#rug)" stroke="#e8c070" strokeWidth={10} />
          {Array.from({ length: 38 }).map((_, i) => <line key={i} x1={160 + i * 20} y1={960} x2={160 + i * 20} y2={984} stroke="#e8c070" strokeWidth={4} />)}
          {/* окно слева: дождь, дальняя зарница */}
          <rect x={-80} y={300} width={180} height={420} fill="#141c36" stroke="#cfc2a8" strokeWidth={16} />
          <rect x={-80} y={300} width={180} height={420} fill="#dfe6ff" opacity={lit * 0.7} />
        </Svg>
        {/* тень бабушки на стене: неподвижна, сдвигается только когда она садится */}
        <Place x={GX - 300} y={GY - 140} s={GS * 1.35} style={{ filter: "brightness(0) blur(10px)", opacity: 0.6 }}>
          <GrannyPortrait frame={0} />
        </Place>
        <Place x={GX} y={GY} s={GS}>
          <GrannyPortrait smile={talkOn ? 0.55 : 0.75} mouth={mouth} look={-0.15} blink={blinkAt(g, [C_AT + 30, C_AT + 66])} frame={g} />
        </Place>
        <Svg>
          {/* лампа на тумбочке справа */}
          <rect x={860} y={1320} width={260} height={30} fill="#5a3a20" stroke="#1a1018" strokeWidth={4} />
          <rect x={870} y={1350} width={240} height={400} fill="#3e2614" />
          <KLamp x={960} y={1320} f={g} s={0.9} />
          {/* край нашего одеяла на переднем плане, размыт */}
          <g style={{ filter: "blur(10px)" }}>
            <path d="M -100,1560 C 200,1500 600,1530 1180,1620 L 1180,2200 L -100,2200 Z" fill="#6a2a32" />
            {Array.from({ length: 5 }).map((_, i) => <rect key={i} x={-100 + i * 270} y={1560 + (i % 2) * 30} width={260} height={600} fill={["#c8683a", "#3a5a9a", "#c8a83a", "#8a3a6a", "#3a8a6a"][i]} opacity={0.75} />)}
          </g>
        </Svg>
        <Light hole={{ x: 900, y: 1100, r: 1100 }} dark={0.7} warm={[{ x: 960, y: 1150, r: 700, o: 0.3 * kf }]} cold={[{ x: 0, y: 500, r: 500, o: 0.08 + lit * 0.5 }]} />
      </CamDiv>
    </AbsoluteFill>
  );
};

// ======================= ПЛАН D: засыпаешь; бабушкина рука ложится на голову и замирает =======================
const ShotSleep2 = (f: number, d: number) => {
  const g = f + D_AT;
  const kf = flick(g) * interpolate(f, [d - 40, d - 8], [1, 0.4], clamp);
  // веки тяжелеют: закрываются, приоткрываются, закрываются насовсем
  const blink = interpolate(f, [0, 10, 17, 24, 30, 46], [0.35, 0.45, 0.85, 0.6, 0.6, 1], clamp);
  // рука: одно движение — приходит справа, ложится на волосы и остаётся
  const hx = interpolate(f, [0, 28], [1260, 930], { ...clamp, easing: Easing.out(Easing.cubic) });
  const hy = interpolate(f, [0, 28], [520, 560], { ...clamp, easing: Easing.out(Easing.cubic) });
  const z = interpolate(f, [0, d], [1.0, 1.1], clamp);
  return (
    <AbsoluteFill style={{ background: "#060506" }}>
      <CamDiv cx={540} cy={900} z={z}>
        <Svg><Pillow sheet="#bcb2a4" /></Svg>
        <Place x={540} y={931} s={1.05}>
          <BoyPortrait blink={blink} smile={f > 30 ? 0.35 : 0.15} look={0} frame={g} />
        </Place>
        <Svg><Blanket top={1210} /></Svg>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "540px 960px", transform: `translate(${hx - 540}px, ${hy - 960}px) rotate(-90deg) scale(0.46)` }}>
          <OldHand bg={null} uid="gh" frame={g} />
        </div>
        <Light hole={{ x: 1100, y: 700, r: 1000 }} dark={interpolate(f, [d - 40, d - 8], [0.6, 0.85], clamp)} warm={[{ x: 1100, y: 700, r: 760, o: 0.3 * kf }]} cold={[{ x: -60, y: 900, r: 500, o: 0.08 }]} />
      </CamDiv>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [d - 14, d], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};


// ======================= ПЛАН E: «Ешь, худющий какой» — бабушка протягивает пирожок =======================
const PieBig: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="pieG" cx="40%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#f6cf78" /><stop offset="45%" stopColor="#d89440" /><stop offset="85%" stopColor="#a8601e" /><stop offset="100%" stopColor="#6a3410" />
      </radialGradient>
    </defs>
    <ellipse cx={10} cy={70} rx={170} ry={30} fill="#000" opacity={0.3} filter="url(#soft)" />
    <path d="M -170,10 C -170,-70 -80,-96 0,-96 C 80,-96 170,-70 170,10 C 170,70 90,84 0,84 C -90,84 -170,70 -170,10 Z" fill="url(#pieG)" stroke="#5a2a0a" strokeWidth={3} />
    {/* защип сверху */}
    <path d="M -140,-30 C -80,-70 80,-70 140,-30" stroke="#8a4a14" strokeWidth={6} fill="none" opacity={0.7} />
    {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M ${-125 + i * 25},${-36 - Math.sin((i / 10) * Math.PI) * 22} q 8,-10 16,0`} stroke="#f8d890" strokeWidth={5} fill="none" opacity={0.8} />)}
    <ellipse cx={-50} cy={-50} rx={60} ry={18} fill="#fff4d0" opacity={0.45} filter="url(#soft3)" />
    {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={-120 + ((i * 53) % 240)} cy={10 + ((i * 29) % 50)} rx={8} ry={4} fill="#7a3a10" opacity={0.35} />)}
  </g>
);
const ShotEat = (f: number) => {
  const g = f;
  const p = L(f, 2, 22, 0, 1, Easing.out(Easing.cubic)); // одно движение: рука с пирожком выходит и замирает
  const hx = interpolate(p, [0, 1], [1300, 640]), hy = interpolate(p, [0, 1], [1500, 1330]);
  const talk = g > WT(77) - 2 && g < WT(79) + 12;
  const mouth = talk ? Math.max(0, Math.abs(Math.sin(g * 0.9) * Math.sin(g * 0.37 + 0.8)) * 0.6 - 0.05) : 0;
  const tilt = interpolate(g, [WT(78) - 2, WT(78) + 8], [0, -3], clamp); // качает головой «худющий какой»
  const z = interpolate(f, [0, A_AT], [1.0, 1.08], clamp);
  return (
    <AbsoluteFill style={{ background: "#0e0806" }}>
      <CamDiv cx={560} cy={1000} z={z}>
        <Svg>
          <g style={{ filter: "blur(14px)" }}>
            <Logs x={-300} y={-200} w={1700} h={2600} k="e2" />
            {/* печь за спиной: белёный бок и огонь в устье */}
            <rect x={680} y={300} width={600} height={1400} fill="#d8cfc0" />
            <path d="M 760,1000 q 120,-160 240,0 L 1000,1180 L 760,1180 Z" fill="#1a0c06" />
            <ellipse cx={880} cy={1120} rx={110} ry={50} fill="#ff9a30" />
            <ellipse cx={880} cy={1100} rx={70} ry={30} fill="#ffe090" />
          </g>
        </Svg>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1300px", transform: `rotate(${tilt}deg)` }}>
          <Place x={540} y={880} s={1.0}>
            <GrannyPortrait smile={0.85} mouth={mouth} look={0} blink={blinkAt(g, [12, 58])} frame={g} />
          </Place>
        </div>
        <Svg>
          <g transform={`translate(${hx} ${hy}) rotate(${interpolate(p, [0, 1], [-10, -3])})`}>
            <GripHand uid="ep" side={-1} pal={OLD} layer="back" frame={g} arm="side" sleeve={["#6a7a98", "#3e4a66", "#8a9ab8"]} />
            <PieBig />
            <GripHand uid="ep" side={-1} pal={OLD} layer="front" frame={g} arm="side" sleeve={["#6a7a98", "#3e4a66", "#8a9ab8"]} />
            {/* пар от горячего пирожка */}
            {[0, 1, 2].map((i) => {
              const ph = (g * 1.4 + i * 30) % 90;
              return <path key={i} d={`M ${-60 + i * 50},${-100 - ph} q 14,-30 0,-60 q -14,-30 0,-60`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.18 * (1 - ph / 90)} filter="url(#soft3)" />;
            })}
          </g>
        </Svg>
        <Light hole={{ x: 860, y: 1100, r: 1100 }} dark={0.6} warm={[{ x: 900, y: 1100, r: 800, o: 0.32 }]} />
      </CamDiv>
    </AbsoluteFill>
  );
};

const SHOTS: Shot[] = [
  { at: 0, render: (f) => ShotEat(f) },
  { at: A_AT, tr: "right", render: (f) => ShotWindow(f) },
  { at: B_AT, tr: "zoom", render: (f) => ShotBoy2(f) },
  { at: C_AT, tr: "left", render: (f) => ShotTale2(f) },
  { at: D_AT, tr: "down", render: (f, d) => ShotSleep2(f, d) },
];

export const GrannyLux2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <AbsoluteFill style={{ filter: "contrast(1.08) saturate(0.9)" }}>
        <Edit f={f} shots={SHOTS} end={LUX_END} />
      </AbsoluteFill>
      <Grade f={f} />
      <Hud f={f} />
      <Subs f={f} />
      <Audio src={staticFile("granny/voice_ru.mp3")} startFrom={Math.round(T0 * FPS)} endAt={Math.round(AUDIO_END * FPS)} />
    </AbsoluteFill>
  );
};
