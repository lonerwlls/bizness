// «Ты остался дома один» — проба первых ~20 с (до «Тишина»). Тёплый стиль, только голос.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { AnimeChar } from "../esport/anime";
import { Edit, Shot, clamp } from "../salary/kit";
import { World, K, Glow, Beam, EZ } from "../salary/v3";
import { W, H, INK, WARM, KID, MOMW, Fonts, WarmBg, WarmFilm, WarmHud, hm } from "./warm";
import { VOICE } from "./voice_ru";

const FPS = 30, LEAD = 0.25;
export const WF = (i: number) => Math.round((VOICE.words[i].t + LEAD) * FPS);
export const SAMPLE_END = WF(39) - 3;
export const L = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = EZ) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={W} height={H} style={{ position: "absolute" }}>{children}</svg>;
const MONT = "Montserrat, Arial";

// ---------- прихожая 2000-х ----------
export const Hallway: React.FC<{ f: number; door: number; lock: number }> = ({ f, door, lock }) => (
  <g>
    {/* обои в мелкий цветочек */}
    <rect x={-1700} y={-1800} width={3400} height={2400} fill="#8a5a3a" />
    {Array.from({ length: 140 }).map((_, i) => {
      const x = -1650 + (i % 14) * 240 + (Math.floor(i / 14) % 2) * 120, y = -1750 + Math.floor(i / 14) * 230;
      return <g key={i} transform={`translate(${x},${y})`} opacity={0.35}><circle r={14} fill="#c88a5a" /><circle cx={0} cy={-22} r={8} fill="#6a8a4a" /></g>;
    })}
    <rect x={-1700} y={300} width={3400} height={30} fill="#5a3420" />
    <rect x={-1700} y={330} width={3400} height={300} fill="#6a4228" />
    {Array.from({ length: 18 }).map((_, i) => <rect key={i} x={-1700 + i * 200} y={330} width={190} height={300} fill="#7a4e30" stroke="#4a2a18" strokeWidth={4} />)}
    {/* пол и ковровая дорожка */}
    <rect x={-1700} y={630} width={3400} height={1200} fill="#5a3a24" />
    <path d="M -900,640 L 900,640 L 1100,1200 L -1100,1200 Z" fill="#9a2a2a" stroke="#5a1414" strokeWidth={6} />
    <path d="M -820,680 L 820,680 L 990,1150 L -990,1150 Z" fill="none" stroke="#e0b060" strokeWidth={8} opacity={0.7} />
    {/* вешалка с куртками */}
    <rect x={-1400} y={-900} width={500} height={24} fill="#4a2a18" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-1360 + i * 160},-880 l -50,520 l 140,0 l -20,-520 Z`} fill={["#4a5a7a", "#7a4a3a", "#3a6a5a"][i]} stroke={INK} strokeWidth={6} />)}
    {/* обувная полка */}
    <rect x={-1420} y={500} width={540} height={130} fill="#6a4228" stroke={INK} strokeWidth={6} />
    {/* зеркало с тумбочкой */}
    <g transform="translate(-300,-180)">
      <rect x={-260} y={-420} width={520} height={760} rx={30} fill="#c8a070" stroke={INK} strokeWidth={8} />
      <rect x={-230} y={-390} width={460} height={700} rx={20} fill="#a8c0c8" />
      <path d="M -180,-340 L -60,-340 L -200,-100 Z" fill="#fff" opacity={0.25} />
      <rect x={-300} y={340} width={600} height={60} fill="#7a4e30" stroke={INK} strokeWidth={6} />
      <rect x={-280} y={400} width={560} height={420} fill="#6a4228" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={560} r={14} fill="#e0b060" />
      <rect x={160} y={300} width={50} height={40} rx={8} fill="#e090a0" stroke={INK} strokeWidth={4} />
    </g>
    {/* входная дверь (дерматин с гвоздиками) */}
    <g transform="translate(900,280)">
      <rect x={-320} y={-640} width={640} height={1000} fill="#1a0e08" />
      <g transform={`translate(-320,0) scale(${1 - door * 0.85},1) translate(320,0)`}>
        <rect x={-320} y={-640} width={640} height={1000} rx={10} fill="#6a2a2a" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={-240 + (i % 4) * 160} cy={-560 + Math.floor(i / 4) * 160} r={8} fill="#e0b060" />)}
        <rect x={180} y={-80} width={60} height={160} rx={20} fill="#c8a050" stroke={INK} strokeWidth={5} />
        {/* замок: язычок поворачивается */}
        <g transform="translate(210,110)">
          <circle r={34} fill="#d8b060" stroke={INK} strokeWidth={5} />
          <rect x={-6} y={-24} width={12} height={48} rx={4} fill={INK} transform={`rotate(${lock * 90})`} />
        </g>
      </g>
      {door > 0.05 ? <polygon points={`-320,-640 ${-320 + 640 * (1 - door * 0.85)},-640 ${-320 + 640 * (1 - door * 0.85) + 400 * door},360 -320,360`} fill="#ffe0a0" opacity={0.12 * door} /> : null}
    </g>
    {/* настенный светильник-бра */}
    <g transform="translate(300,-950)">
      <path d="M -60,0 L 60,0 L 40,-90 L -40,-90 Z" fill="#f0c070" stroke={INK} strokeWidth={6} />
      <Glow x={0} y={-30} r={420} c={WARM.lamp} o={0.32} />
    </g>
    <Beam x={300} y={-950} w={1400} h={1700} c={WARM.lamp} o={0.07} />
    {void f}
  </g>
);

// ---------- A. «Тебе семь» — лицо ребёнка, отъезд, «7» ----------
export const Face = (f: number) => {
  const k = WF(1);
  const s = interpolate(f, [0, k - 2, k + 16, WF(2)], [3.3, 3.15, 1.4, 1.32], { ...clamp, easing: EZ });
  const y = interpolate(f, [0, k - 2, k + 16], [860, 860, 760], { ...clamp, easing: EZ });
  const n7 = L(f, k - 2, k + 10);
  return (
    <AbsoluteFill>
      <WarmBg c="#5a3420" />
      <Svg>
        <g opacity={n7 * 0.09} transform={`translate(540,1180) scale(${1.25 - 0.25 * n7})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={1100} fill="#ffe8c0">7</text>
        </g>
        <Glow x={540} y={700} r={600} c={WARM.lamp} o={0.18} />
        <AnimeChar id="kf" look={KID} x={540} y={y} s={s} t={f + 30} expr={f > k ? "smile" : "neutral"} gaze={[0, 0.1]} rim="#ffe0b0" rimW={3} />
      </Svg>
      <WarmHud chapter="ВЕЧЕР · КВАРТИРА · 7 ЛЕТ" time={hm(19 * 60 + 10)} />
    </AbsoluteFill>
  );
};

// ---------- B. «И мама впервые оставляет тебя одного» — общий план прихожей ----------
const Leaving = (f: number) => {
  const s0 = WF(2) - 3;
  const keys: K[] = [[0, 400, 0, 0.38, -1], [WF(8) - s0, 300, 60, 0.48, 1]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Hallway f={g} door={0} lock={0} />
            <AnimeChar id="mb" look={{ ...MOMW, top: "#5a3a2a", topSh: "#3a2418" }} x={700} y={-242} s={0.5} t={g + 7} legs={{ ph: 0, mode: "stand" }} expr="smile" gaze={[-0.7, 0.4]} side={-0.4} rim="#ffe0b0" rimW={3} />
            <AnimeChar id="kb" look={KID} x={150} y={111} s={0.3} t={g} legs={{ ph: 0, mode: "stand" }} expr="neutral" gaze={[0.8, -0.4]} side={0.4} rim="#ffe0b0" rimW={3} />
          </g>
        )}
      </World>
      <WarmHud chapter="ВЕЧЕР · ПРИХОЖАЯ" time={hm(19 * 60 + 12)} />
    </AbsoluteFill>
  );
};

// ---------- C. Мама у зеркала красит губы, поправляет платье ----------
const Mirror = (f: number) => {
  const s0 = WF(9) - 3, dress = WF(16) - s0;
  const keys: K[] = [[0, -250, -280, 1.05, -1], [dress - 6, -250, -300, 1.25, 0], [dress + 8, -150, -60, 0.8, 1], [dress + 50, -150, -60, 0.86, 0]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Hallway f={g} door={0} lock={0} />
            {/* отражение в зеркале */}
            <g opacity={0.45}><AnimeChar id="mr" look={MOMW} x={-300} y={-320} s={0.38} t={g + 3} expr="smile" pose={g < dress ? "lips" : "down"} gaze={[0, 0]} rimW={1} rim="#a8c0c8" /></g>
            <AnimeChar id="mm" look={MOMW} x={-80} y={-348} s={0.56} t={g} legs={{ ph: 0, mode: "stand" }} expr="smile" pose={g < dress ? "lips" : "belly"} gaze={[-0.9, 0]} side={-0.8} rim="#ffe0b0" rimW={3} />
            {g > dress ? [0, 1, 2, 3].map((i) => <path key={i} d="M 0,-22 L 6,-6 22,0 6,6 0,22 -6,6 -22,0 -6,-6 Z" fill="#fff6d0" transform={`translate(${-200 + i * 90},${-200 + (i % 2) * 220}) scale(${0.6 + 0.4 * Math.sin(g / 4 + i)})`} opacity={L(g, dress, dress + 8)} />) : null}
          </g>
        )}
      </World>
      <WarmHud chapter="ВЕЧЕР · ЗЕРКАЛО" time={hm(19 * 60 + 14)} />
    </AbsoluteFill>
  );
};

// ---------- D. Наклоняется: «Буду в девять. Никому не открывай» ----------
const Rules = (f: number) => {
  const s0 = WF(20) - 3, nik = WF(27) - s0, plita = WF(33) - s0;
  const talk = f > 2 && f < plita + 18;
  return (
    <AbsoluteFill>
      <WarmBg c="#5a3420" />
      <Svg>
        <Glow x={540} y={700} r={600} c={WARM.lamp} o={0.16} />
        {/* мама сверху, наклоняется к ребёнку (вид его глазами) */}
        <g transform={`translate(540,${interpolate(f, [0, 20], [700, 640], clamp)}) rotate(-8)`}>
          <AnimeChar id="mt" look={MOMW} x={0} y={0} s={1.15} t={f} expr={f > nik ? "stern" : "smile"} pose={f > nik ? "wag" : "down"} talk={talk} gaze={[0, 0.7]} headDown={0.6} rim="#ffe0b0" rimW={3} />
        </g>
        {/* часы-напоминание «21:00» всплывает на «в девять» */}
        <g transform={`translate(840,420) scale(${L(f, WF(26) - s0 - 4, WF(26) - s0 + 6, 0, 1, Easing.out(Easing.back(2)))})`}>
          <circle r={110} fill="#f6e6c8" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-92} x2={0} y2={-78} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
          <line x1={0} y1={0} x2={-60} y2={0} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={-80} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
        {/* плита с перечёркнутым кругом на «плиту» */}
        {f > plita - 6 ? (
          <g transform={`translate(240,440) scale(${L(f, plita - 6, plita + 4, 0, 1, Easing.out(Easing.back(2)))})`}>
            <rect x={-90} y={-70} width={180} height={140} rx={14} fill="#f0ece4" stroke={INK} strokeWidth={6} />
            {[[-40, -20], [40, -20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26} fill="#3a3a44" />)}
            <circle r={120} fill="none" stroke="#d84a3a" strokeWidth={14} />
            <line x1={-84} y1={-84} x2={84} y2={84} stroke="#d84a3a" strokeWidth={14} />
          </g>
        ) : null}
      </Svg>
      <WarmHud chapter="ВЕЧЕР · ПРАВИЛА" time={hm(19 * 60 + 15)} />
    </AbsoluteFill>
  );
};

// ---------- E. Дверь закрывается, щёлкает замок, тишина ----------
const DoorShut = (f: number) => {
  const s0 = WF(34) - 3, shut = WF(35) - s0 + 6, click = WF(36) - s0, quiet = WF(38) - s0;
  const door = 1 - L(f, 0, shut, 0, 1, Easing.inOut(Easing.cubic));
  const lock = L(f, click, click + 8, 0, 1, Easing.out(Easing.back(2)));
  const keys: K[] = [[0, 900, 0, 0.6, 0], [shut, 900, 60, 0.75, 0], [click - 4, 1110, 390, 2.6, 1], [click + 16, 1110, 390, 2.8, 0], [quiet - 4, 300, 100, 0.42, -1], [quiet + 60, 300, 80, 0.46, 0]];
  const momVis = 1 - L(f, shut - 20, shut - 4);
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys} shake={[click]}>
        {(g) => (
          <g>
            <Hallway f={g} door={door} lock={lock} />
            <g opacity={momVis}><AnimeChar id="md" look={{ ...MOMW, top: "#5a3a2a", topSh: "#3a2418" }} x={900} y={-242} s={0.5} t={g} legs={{ ph: g, mode: "walk" }} expr="smile" gaze={[-0.8, 0.3]} side={-0.6} rim="#ffe0b0" rimW={3} /></g>
            <AnimeChar id="kd" look={KID} x={150} y={111} s={0.3} t={g} legs={{ ph: 0, mode: "stand" }} expr={g > quiet ? "neutral" : "sad"} gaze={[0.8, 0]} side={0.5} rim="#ffe0b0" rimW={3} />
          </g>
        )}
      </World>
      <AbsoluteFill style={{ background: "#000", opacity: f > quiet ? interpolate(f - quiet, [0, 30], [0, 0.18], clamp) : 0 }} />
      <WarmHud chapter="ВЕЧЕР · ОДИН" time={hm(19 * 60 + 16)} />
    </AbsoluteFill>
  );
};

export const SHOTS_A: Shot[] = [
  { at: 0, render: Face },
  { at: WF(2) - 3, tr: "zoom", render: Leaving },
  { at: WF(9) - 3, tr: "left", render: Mirror },
  { at: WF(20) - 3, tr: "down", render: Rules },
  { at: WF(34) - 3, tr: "right", render: DoorShut },
];

export const AloneSample: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS_A} end={SAMPLE_END} />
      <WarmFilm f={f} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [SAMPLE_END - 10, SAMPLE_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("alone/voice_ru.mp3")} /></Sequence>
    </AbsoluteFill>
  );
};
