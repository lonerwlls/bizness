// «Ты остался дома один» — весь ролик. Первые 20 с — из sample.tsx, дальше сцены ниже. Тёплый стиль, только голос.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { AnimeChar } from "../esport/anime";
import { Edit, Shot, clamp } from "../salary/kit";
import { World, K, Glow, Beam } from "../salary/v3";
import { W, H, INK, WARM, KID, MOMW, MOM_OLD, Fonts, WarmBg, WarmFilm, WarmHud, hm } from "./warm";
import { SHOTS_A, WF, L, Svg, Hallway } from "./sample";
import { VOICE } from "./voice_ru";

const FPS = 30, LEAD = 0.25;
export const FULL_END = Math.ceil((VOICE.dur + LEAD) * FPS) + 36;
const MONT = "Montserrat, Arial";
const MONO = "Menlo, monospace";
const FLOOR = 640;
const standY = (s: number) => FLOOR - 1764 * s;   // y персонажа, чтобы подошвы стояли на полу
const sitY = (seat: number, s: number) => seat - 850 * s; // y персонажа, сидящего на сиденье высотой seat

// ---------- гостиная 2000-х ----------
const Living: React.FC<{ f: number; dark?: number; tv?: number; shadow?: number; lights?: number }> = ({ f, dark = 0, tv = 0, shadow = 0, lights = 1 }) => (
  <g>
    <rect x={-1700} y={-1800} width={3400} height={2500} fill={`rgb(${150 - 80 * dark},${100 - 50 * dark},${70 - 30 * dark})`} />
    {Array.from({ length: 140 }).map((_, i) => {
      const x = -1650 + (i % 14) * 240 + (Math.floor(i / 14) % 2) * 120, y = -1750 + Math.floor(i / 14) * 230;
      return <circle key={i} cx={x} cy={y} r={12} fill="#c88a5a" opacity={0.25} />;
    })}
    {/* ковёр на стене */}
    <g transform="translate(-200,-700)">
      <rect x={-560} y={-380} width={1120} height={720} rx={14} fill="#8a2028" stroke={INK} strokeWidth={8} />
      <rect x={-500} y={-320} width={1000} height={600} fill="none" stroke="#e0b060" strokeWidth={10} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${-400 + (i % 4) * 260},${-220 + Math.floor(i / 4) * 200} l 60,-60 l 60,60 l -60,60 Z`} fill={i % 2 ? "#e0b060" : "#2a4a6a"} opacity={0.85} />)}
      <circle r={110} fill="none" stroke="#e0b060" strokeWidth={14} />
    </g>
    {/* сервант с хрусталём */}
    <g transform="translate(1150,-300)">
      <rect x={-300} y={-700} width={600} height={1340} fill="#6a3e24" stroke={INK} strokeWidth={8} />
      <rect x={-260} y={-660} width={520} height={560} fill="#a8c0c8" opacity={0.5} stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-220 + i * 100},-200 l 30,-90 l 30,90 Z`} fill="#e8f4ff" stroke="#8aa0b0" strokeWidth={3} opacity={0.9} />)}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={-160 + i * 160} cy={-460} rx={50} ry={70} fill="#d8ecff" stroke="#8aa0b0" strokeWidth={3} opacity={0.8} />)}
    </g>
    {/* диван */}
    <g transform="translate(-200,260)">
      <rect x={-620} y={-260} width={1240} height={240} rx={40} fill="#6a5a8a" stroke={INK} strokeWidth={8} />
      <rect x={-640} y={-40} width={1280} height={180} rx={30} fill="#7a6a9a" stroke={INK} strokeWidth={8} />
      <rect x={-700} y={-180} width={120} height={330} rx={40} fill="#5a4a7a" stroke={INK} strokeWidth={8} />
      <rect x={580} y={-180} width={120} height={330} rx={40} fill="#5a4a7a" stroke={INK} strokeWidth={8} />
      <rect x={-600} y={140} width={30} height={240} fill="#3a2a1a" /><rect x={570} y={140} width={30} height={240} fill="#3a2a1a" />
    </g>
    {/* тумба с телевизором-«кирпичом» */}
    <g transform="translate(600,240)">
      <rect x={-260} y={0} width={520} height={400} fill="#5a3420" stroke={INK} strokeWidth={8} />
      <rect x={-240} y={-420} width={480} height={420} rx={30} fill="#2a2a30" stroke={INK} strokeWidth={8} />
      <rect x={-200} y={-380} width={360} height={300} rx={40} fill={tv ? "#6ac8ff" : "#1a2028"} />
      {tv ? <g><circle cx={-60} cy={-260} r={50} fill="#ffd04a" /><rect x={20} y={-300} width={100} height={110} rx={20} fill="#ff6a8a" /><circle cx={-20} cy={-170} r={26} fill="#fff" /></g> : null}
      <circle cx={200} cy={-330} r={14} fill="#8a8a90" /><circle cx={200} cy={-280} r={14} fill="#8a8a90" />
      <path d="M -60,-420 L -160,-620 M 60,-420 L 160,-620" stroke="#8a8a90" strokeWidth={8} />
      {tv ? <Glow x={-20} y={-230} r={500} c="#6ac8ff" o={0.22 * tv} /> : null}
    </g>
    {/* окно */}
    <g transform="translate(-1300,-600)">
      <rect x={-280} y={-400} width={560} height={720} fill="#2a1a14" stroke={INK} strokeWidth={10} />
      <rect x={-260} y={-380} width={520} height={680} fill={dark > 0.5 ? "#1a2a5a" : `rgb(${255 - 120 * dark},${170 - 80 * dark},${110 + 20 * dark})`} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-250 + i * 130} y={100 - (i % 2) * 80} width={110} height={200 + (i % 2) * 80} fill="#3a2a3a" />)}
      <line x1={0} y1={-380} x2={0} y2={300} stroke="#2a1a14" strokeWidth={12} />
      <path d="M -320,-430 L -180,-430 C -200,0 -170,200 -220,340 L -340,340 Z" fill="#c8a060" stroke={INK} strokeWidth={6} />
      <path d="M 320,-430 L 180,-430 C 200,0 170,200 220,340 L 340,340 Z" fill="#c8a060" stroke={INK} strokeWidth={6} />
    </g>
    {/* шкаф + его тень */}
    <g transform="translate(-1500,40)">
      <polygon points={`200,600 ${200 + 900 * shadow},600 ${200 + 1300 * shadow},${600 - 20} 200,560`} fill="#000" opacity={0.35 * shadow} />
    </g>
    <rect x={-1700} y={FLOOR} width={3400} height={1200} fill="#5a3a24" />
    {Array.from({ length: 18 }).map((_, i) => <line key={i} x1={-1700 + i * 200} y1={FLOOR} x2={-1900 + i * 240} y2={1840} stroke="#4a2e1c" strokeWidth={5} />)}
    {/* люстра */}
    <g transform="translate(0,-1500)">
      <line x1={0} y1={-300} x2={0} y2={0} stroke={INK} strokeWidth={8} />
      {[-1, 0, 1].map((i) => <path key={i} d={`M ${i * 110 - 50},0 L ${i * 110 + 50},0 L ${i * 110 + 30},80 L ${i * 110 - 30},80 Z`} fill={lights ? "#ffe0a0" : "#8a7a6a"} stroke={INK} strokeWidth={5} />)}
      {lights ? <Glow x={0} y={60} r={700} c={WARM.lamp} o={0.25 * lights} /> : null}
    </g>
    <rect x={-1700} y={-1800} width={3400} height={3500} fill="#0a1030" opacity={0.45 * dark * (1 - 0.6 * lights)} />
    {void f}
  </g>
);

// ---------- 6. «Квартира — твоя» — хитрая улыбка ----------
const Mine = (f: number) => {
  const s0 = WF(39) - 3, k = WF(43) - s0;
  const s = interpolate(f, [0, k, k + 14, 80], [1.3, 1.5, 2.4, 2.5], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <WarmBg c="#6a3a20" />
      <Svg>
        {f > k ? Array.from({ length: 16 }).map((_, i) => { const a = (i / 16) * Math.PI * 2 + f * 0.01; return <polygon key={i} points={`540,900 ${540 + Math.cos(a - 0.06) * 1500},${900 + Math.sin(a - 0.06) * 1500} ${540 + Math.cos(a + 0.06) * 1500},${900 + Math.sin(a + 0.06) * 1500}`} fill={WARM.lamp} opacity={0.08 * L(f, k, k + 8)} />; }) : null}
        <AnimeChar id="km" look={KID} x={540} y={interpolate(f, [0, 80], [760, 820], clamp)} s={s} t={f} expr={f > k ? "joy" : "smirk"} gaze={[f > k ? 0 : Math.sin(f / 6) * 0.8, 0]} rim="#ffe0b0" rimW={3} />
      </Svg>
      <WarmHud chapter="ВЕЧЕР · СВОБОДА" time={hm(19 * 60 + 17)} />
    </AbsoluteFill>
  );
};

// ---------- 7. Телевизор на полную, мультики ----------
const TV = (f: number) => {
  const s0 = WF(45) - 3, on = WF(46) - s0, vol = WF(49) - s0;
  const v = L(f, vol - 4, WF(50) - s0 + 10, 0.2, 1);
  const keys: K[] = [[0, 0, 0, 0.42, -1], [on + 6, 500, -60, 0.9, 0], [vol, 600, -120, 1.3, 1], [vol + 60, 600, -120, 1.4, 0]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys} shake={[WF(51) - s0]}>
        {(g) => (
          <g>
            <Living f={g} tv={g > on ? 1 : 0} />
            <AnimeChar id="kt" look={KID} x={150} y={standY(0.3)} s={0.3} t={g} legs={{ ph: 0, mode: "stand" }} expr="joy" pose={g > on - 10 && g < on + 10 ? "point" : "down"} gaze={[0.9, -0.2]} side={0.6} rim="#ffe0b0" rimW={3} />
            {/* полоса громкости над ТВ */}
            {g > vol - 6 ? (
              <g transform="translate(600,-330)">
                <rect x={-220} y={-40} width={440} height={60} rx={10} fill="#0a2a10" stroke="#6aff8a" strokeWidth={4} />
                {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={-205 + i * 21} y={-28} width={14} height={36} fill={i / 20 < v ? (i > 15 ? "#ff6a4a" : "#6aff8a") : "#1a3a20"} />)}
              </g>
            ) : null}
          </g>
        )}
      </World>
      <WarmHud chapter="ВЕЧЕР · ГОСТИНАЯ" time={hm(19 * 60 + 18)} />
    </AbsoluteFill>
  );
};

// ---------- 8. Варенье ложкой из банки ----------
const Jam = (f: number) => {
  const sp = Math.sin(f / 5);
  const spoonY = 300 - 160 * Math.max(0, sp);
  return (
    <AbsoluteFill>
      <WarmBg c="#6a3a20" />
      <Svg>
        <AnimeChar id="kj" look={KID} x={540} y={640} s={1.35} t={f} expr={sp > 0.6 ? "joy" : "smile"} pose="carry" gaze={[0, 0.5]} mouthAmt={Math.max(0, sp)} rim="#ffe0b0" rimW={3} />
        {/* банка в руках */}
        <g transform="translate(540,1430)">
          <rect x={-150} y={-200} width={300} height={300} rx={40} fill="#c83a3a" opacity={0.85} stroke={INK} strokeWidth={8} />
          <rect x={-160} y={-240} width={320} height={60} rx={14} fill="#f0e8d8" stroke={INK} strokeWidth={6} />
          <path d="M -150,-200 C -100,-260 100,-260 150,-200" fill="#f0e8d8" />
          <rect x={-100} y={-120} width={200} height={110} rx={12} fill="#f6e6c8" stroke={INK} strokeWidth={4} />
          <text x={0} y={-50} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={40} fill="#c83a3a">ВИШНЯ</text>
        </g>
        {/* ложка движется от банки ко рту */}
        <g transform={`translate(${560},${640 + spoonY}) rotate(${-20 + 30 * Math.max(0, sp)})`}>
          <rect x={-10} y={0} width={20} height={320} rx={10} fill="#c8c8d0" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-20} rx={40} ry={28} fill="#c8c8d0" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-24} rx={28} ry={18} fill="#a8202a" />
        </g>
        <Glow x={540} y={900} r={600} c={WARM.lamp} o={0.12} />
      </Svg>
      <WarmHud chapter="ВЕЧЕР · КУХНЯ" time={hm(19 * 60 + 25)} />
    </AbsoluteFill>
  );
};

// ---------- 9. Прыгаешь на диване ----------
const Jump = (f: number) => {
  const jump = Math.abs(Math.sin(f / 5));
  const keys: K[] = [[0, -200, -60, 0.62, -1], [60, -200, -100, 0.72, 1]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Living f={g} tv={1} />
            {/* сиденье дивана y=220; ребёнок стоит на нём и подпрыгивает */}
            <AnimeChar id="kd" look={KID} x={-200} y={220 - 1764 * 0.32 - 260 * jump} s={0.32} t={g} legs={{ ph: g, mode: jump > 0.4 ? "run" : "stand" }} pose="trophy" expr="joy" gaze={[0, -0.4]} rim="#ffe0b0" rimW={3} />
            {jump < 0.15 ? <g>{[-1, 1].map((k) => <path key={k} d={`M ${-200 + k * 120},200 q ${k * 30},-30 ${k * 60},0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} />)}</g> : null}
          </g>
        )}
      </World>
      <WarmHud chapter="ВЕЧЕР · ДИВАН" time={hm(19 * 60 + 32)} />
    </AbsoluteFill>
  );
};

// ---------- 10. Мамины туфли на каблуках ----------
const Heel: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip }) => (
  <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`}>
    <path d="M -120,0 C -120,-60 -40,-80 20,-50 L 120,-120 L 140,-110 L 120,0 Z" fill="#c8203a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={100} y={-110} width={20} height={130} fill="#8a1424" stroke={INK} strokeWidth={4} transform="rotate(8 110 0)" />
    <path d="M -100,-30 C -60,-50 0,-50 30,-40" stroke="#fff" strokeWidth={6} opacity={0.4} fill="none" />
  </g>
);
const Shoes = (f: number) => {
  const s0 = WF(65) - 3, walk = WF(72) - s0;
  if (f < walk - 4) {
    const open = L(f, 6, 24);
    return (
      <AbsoluteFill>
        <WarmBg c="#5a3420" />
        <Svg>
          <rect x={140} y={300} width={800} height={1400} fill="#6a3e24" stroke={INK} strokeWidth={10} />
          <rect x={180} y={340} width={720} height={1320} fill="#2a1a10" />
          {[0, 1, 2].map((i) => <rect key={i} x={180} y={700 + i * 330} width={720} height={20} fill="#4a2a18" />)}
          {[0, 1].map((i) => <path key={i} d={`M ${300 + i * 260},360 l -60,320 l 140,0 l -30,-320 Z`} fill={["#4a5a7a", "#8a4a6a"][i]} stroke={INK} strokeWidth={5} />)}
          <Heel x={420} y={1020} s={1.3} /><Heel x={680} y={1020} s={1.3} />
          {/* створки шкафа открываются */}
          <rect x={140} y={300} width={400 * (1 - open)} height={1400} fill="#7a4e30" stroke={INK} strokeWidth={8} />
          <rect x={540 + 400 * open} y={300} width={400 * (1 - open)} height={1400} fill="#7a4e30" stroke={INK} strokeWidth={8} />
          {/* рука тянется к туфлям */}
          <g transform={`translate(${interpolate(f, [24, 50], [1200, 760], clamp)},960)`}>
            <path d="M 0,-50 L 600,-70 L 600,70 L 0,50 Z" fill={KID.top} stroke={INK} strokeWidth={6} />
            <ellipse cx={-10} cy={0} rx={70} ry={60} fill={KID.skin} stroke={INK} strokeWidth={6} />
          </g>
          <Glow x={540} y={1000} r={500} c={WARM.lamp} o={0.14 * open} />
        </Svg>
        <WarmHud chapter="ВЕЧЕР · ШКАФ" time={hm(19 * 60 + 40)} />
      </AbsoluteFill>
    );
  }
  const g0 = f - (walk - 4);
  const x = interpolate(g0, [0, 140], [-1100, 400], clamp);
  const keys: K[] = [[0, -900, 100, 0.6, -1], [140, 300, 100, 0.7, 1]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={g0} keys={keys}>
        {(g) => (
          <g>
            <Hallway f={g} door={0} lock={1} />
            <g transform={`translate(${x},${-Math.abs(Math.sin(g / 4)) * 8})`}>
              <AnimeChar id="kh" look={{ ...KID, shoe: "#c8203a" }} x={0} y={standY(0.32) - 30} s={0.32} t={g} legs={{ ph: g, mode: "walk" }} expr="joy" side={0.6} gaze={[0.6, 0.6]} rim="#ffe0b0" rimW={3} />
              <Heel x={-40} y={FLOOR - 10} s={0.45} /><Heel x={40} y={FLOOR - 6} s={0.45} />
            </g>
          </g>
        )}
      </World>
      <WarmHud chapter="ВЕЧЕР · КОРИДОР" time={hm(19 * 60 + 44)} />
    </AbsoluteFill>
  );
};

// ---------- 11. Звонит телефон — боишься брать ----------
const Phone = (f: number) => {
  const s0 = WF(79) - 3, stop = WF(89) - s0;
  const ring = f < stop;
  const sh = ring && Math.floor(f / 4) % 2 ? Math.sin(f * 2.6) * 10 : 0;
  const keys: K[] = [[0, -1100, 120, 1.6, 0], [WF(81) - s0, -600, 100, 0.75, 0], [stop, -900, 120, 1.2, 0], [stop + 40, -900, 120, 1.25, 0]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Living f={g} />
            {/* тумбочка с дисковым телефоном */}
            <g transform="translate(-1100,300)">
              <rect x={-160} y={0} width={320} height={340} fill="#6a3e24" stroke={INK} strokeWidth={6} />
              <g transform={`translate(0,-10) rotate(${sh})`}>
                <path d="M -130,0 L 130,0 L 100,-120 L -100,-120 Z" fill="#c8302a" stroke={INK} strokeWidth={6} />
                <circle cx={0} cy={-60} r={50} fill="#f0e8d8" stroke={INK} strokeWidth={5} />
                {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={Math.cos(i * 0.6 - 1.5) * 32} cy={-60 + Math.sin(i * 0.6 - 1.5) * 32} r={7} fill="#3a2a2a" />)}
                <g transform={`translate(0,${ring ? -150 - Math.abs(sh) * 2 : -140})`}><path d="M -140,0 C -140,-40 140,-40 140,0 L 110,20 L -110,20 Z" fill="#c8302a" stroke={INK} strokeWidth={6} /></g>
              </g>
              {ring ? [0, 1, 2].map((i) => <path key={i} d={`M ${-190 - i * 30},${-140 - i * 10} q -20,-40 0,-80 M ${190 + i * 30},${-140 - i * 10} q 20,-40 0,-80`} stroke="#ffe08a" strokeWidth={8} fill="none" opacity={0.4 + 0.6 * Math.abs(Math.sin(g / 3 + i))} />) : null}
            </g>
            <AnimeChar id="kp" look={KID} x={-300} y={standY(0.3)} s={0.3} t={g} legs={{ ph: 0, mode: "stand" }} expr={ring ? "shocked" : "sad"} gaze={[-0.9, 0]} side={-0.6} pose="crossed" rim="#ffe0b0" rimW={3} />
          </g>
        )}
      </World>
      <WarmHud chapter="ВЕЧЕР · ЗВОНОК" time={hm(20 * 60 + 2)} />
    </AbsoluteFill>
  );
};

// ---------- 12. Темнеет, тени длиннее, скрип ----------
const Dusk = (f: number) => {
  const s0 = WF(90) - 3, sh0 = WF(93) - s0, creak = WF(99) - s0;
  const dark = L(f, 0, sh0 + 10, 0.1, 0.9, Easing.linear);
  const shadow = L(f, sh0 - 6, creak, 0.2, 1, Easing.linear);
  const keys: K[] = [[0, -1300, -600, 1.3, 0], [sh0 - 6, -800, 0, 0.55, 0], [creak, -400, 0, 0.62, -1], [creak + 40, -400, 0, 0.7, 1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#2a1a20" />
      <World f={f} keys={keys} shake={[creak]}>
        {(g) => (
          <g>
            <Living f={g} dark={dark} shadow={shadow} lights={0} />
            <AnimeChar id="ks" look={KID} x={-300} y={standY(0.3)} s={0.3} t={g} legs={{ ph: 0, mode: "stand" }} expr={g > creak ? "shocked" : "neutral"} gaze={[g > creak ? -0.9 : 0, 0]} side={g > creak ? -0.7 : 0} pose={g > creak ? "crossed" : "down"} rim="#8aa0d8" rimW={3} />
          </g>
        )}
      </World>
      <WarmHud chapter="ВЕЧЕР · ТЕМНЕЕТ" time={hm(20 * 60 + 18)} />
    </AbsoluteFill>
  );
};

// ---------- 13. Свет во всех комнатах ----------
const Lights = (f: number) => {
  const s0 = WF(102) - 3;
  const ons = [WF(104) - s0, WF(107) - s0, WF(109) - s0, WF(112) - s0];
  const rooms = ["КОМНАТА", "КУХНЯ", "ВАННАЯ", "ТУАЛЕТ"];
  const cur = ons.filter((o) => f >= o).length;
  const kx = [-560, -180, 200, 560][Math.min(3, Math.max(0, cur - 1))];
  return (
    <AbsoluteFill>
      <WarmBg c="#1a1420" />
      <Svg>
        {/* разрез квартиры: 4 комнаты */}
        {rooms.map((r, i) => {
          const x = 30 + i * 255, on = f >= ons[i];
          return (
            <g key={r}>
              <rect x={x} y={560} width={250} height={760} fill={on ? "#c89050" : "#1a1a2a"} stroke={INK} strokeWidth={8} />
              {on ? <Glow x={x + 125} y={700} r={260} c={WARM.lamp} o={0.4} /> : null}
              <rect x={x + 100} y={590} width={50} height={30} rx={8} fill={on ? "#fff0b0" : "#3a3a4a"} />
              <text x={x + 125} y={1290} textAnchor="middle" fontFamily={MONO} fontSize={24} fill={on ? "#3a2010" : "#5a5a6a"}>{r}</text>
              {/* выключатель */}
              <rect x={x + 20} y={900} width={40} height={60} rx={6} fill="#f0e8d8" stroke={INK} strokeWidth={4} />
              <rect x={x + 30} y={on ? 910 : 930} width={20} height={20} fill={INK} />
            </g>
          );
        })}
        <rect x={0} y={1320} width={W} height={20} fill={INK} />
        {/* ребёнок бегает от выключателя к выключателю */}
        <AnimeChar id="kl" look={KID} x={540 + kx * 0.95 - 460 + 200} y={1320 - 1764 * 0.2} s={0.2} t={f} legs={{ ph: f, mode: "run" }} expr="shocked" pose="point" side={0.6} gaze={[0.8, 0]} rim="#ffe0b0" rimW={2} />
      </Svg>
      <WarmHud chapter="ВЕЧЕР · СВЕТ ВЕЗДЕ" time={hm(20 * 60 + 25)} />
    </AbsoluteFill>
  );
};

// ---------- 14. Восемь. Полдевятого. Девять. Мамы нет ----------
const Clock = (f: number) => {
  const s0 = WF(113) - 3;
  const marks = [[0, 20 * 60], [WF(114) - s0, 20 * 60 + 30], [WF(115) - s0, 21 * 60]];
  let t = 20 * 60;
  for (const [fr, v] of marks) if (f >= fr) t = v;
  const m = t % 60, h = Math.floor(t / 60) % 12;
  return (
    <AbsoluteFill>
      <WarmBg c="#2a2030" />
      <Svg>
        <g transform={`translate(540,880) scale(${1 + f * 0.002})`}>
          <circle r={380} fill="#f6e6c8" stroke={INK} strokeWidth={14} />
          <circle r={330} fill="none" stroke="#c8a070" strokeWidth={6} />
          {Array.from({ length: 12 }).map((_, i) => <text key={i} x={Math.sin((i + 1) * 0.5236) * 280} y={-Math.cos((i + 1) * 0.5236) * 280 + 24} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={64} fill="#3a2010">{i + 1}</text>)}
          <line x1={0} y1={0} x2={0} y2={-160} stroke={INK} strokeWidth={22} strokeLinecap="round" transform={`rotate(${(h + m / 60) * 30})`} />
          <line x1={0} y1={0} x2={0} y2={-250} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${m * 6})`} />
          <circle r={24} fill="#c8302a" stroke={INK} strokeWidth={5} />
        </g>
        <path d={`M 540,1300 L ${540 + Math.sin(f / 8) * 120},1700`} stroke="#c8a070" strokeWidth={10} />
        <circle cx={540 + Math.sin(f / 8) * 120} cy={1720} r={60} fill="#e0b060" stroke={INK} strokeWidth={6} />
      </Svg>
      <WarmHud chapter="ВЕЧЕР · ЖДЁШЬ" time={hm(t)} />
    </AbsoluteFill>
  );
};

// ---------- 15–16. Подоконник, лоб к стеклу; прохожие — «не она» ----------
const Sill = (f: number) => {
  const s0 = WF(118) - 3, look = WF(127) - s0;
  if (f < look - 4) {
    const keys: K[] = [[0, -1300, -400, 0.8, 0], [look - 4, -1300, -500, 1.3, 0]];
    return (
      <AbsoluteFill>
        <WarmBg c="#1a2030" />
        <World f={f} keys={keys}>
          {(g) => (
            <g>
              <Living f={g} dark={1} lights={1} />
              {/* подоконник: сиденье y=-260 */}
              <rect x={-1640} y={-280} width={680} height={40} fill="#e8e0d0" stroke={INK} strokeWidth={6} />
              <AnimeChar id="kw" look={KID} x={-1230} y={sitY(-280, 0.32)} s={0.32} t={g} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="sad" side={-0.9} gaze={[-1, 0]} headDown={-0.2} rim="#8aa0d8" rimW={3} />
            </g>
          )}
        </World>
        <WarmHud chapter="НОЧЬ · ОКНО" time={hm(21 * 60 + 5)} />
      </AbsoluteFill>
    );
  }
  const g0 = f - (look - 4);
  const nots = [WF(134) - s0 - (look - 4), WF(136) - s0 - (look - 4), WF(138) - s0 - (look - 4)];
  return (
    <AbsoluteFill>
      <WarmBg c="#0a1030" />
      <Svg>
        {/* вид из окна вниз: двор, фонарь, подъезд */}
        <rect x={0} y={0} width={W} height={H} fill="#141a3a" />
        <rect x={0} y={900} width={W} height={1020} fill="#1a1e30" />
        <rect x={360} y={600} width={360} height={320} fill="#2a2030" stroke={INK} strokeWidth={8} />
        <rect x={460} y={700} width={160} height={220} fill="#ffd07a" opacity={0.5} />
        <polygon points="200,300 260,300 560,1700 -100,1700" fill="#ffe0a0" opacity={0.12} />
        <rect x={220} y={300} width={16} height={1000} fill="#2a2a34" /><ellipse cx={228} cy={296} rx={40} ry={16} fill="#ffe08a" />
        {nots.map((n, i) => {
          const k = g0 - n + 30;
          if (k < 0 || k > 90) return null;
          const x = -200 + k * 16;
          const look = [{ hair: "#2a2020", top: "#3a4a6a" }, { hair: "#c8b090", top: "#6a3a3a" }, { hair: "#5a2a1c", top: "#4a6a4a" }][i];
          return <AnimeChar key={i} id={"p" + i} look={{ ...MOMW, ...look, hairSh: "#1a1010", topSh: "#2a2a3a", hairStyle: i === 1 ? "short" : "long" }} x={x} y={1500 - 1764 * 0.22} s={0.22} t={g0} legs={{ ph: g0, mode: "walk" }} expr="neutral" side={0.6} gaze={[0.8, 0]} rim="#ffe0a0" rimW={2} />;
        })}
        {/* рамка окна и отражение лба ребёнка */}
        <rect x={0} y={0} width={60} height={H} fill="#2a1a14" /><rect x={W - 60} y={0} width={60} height={H} fill="#2a1a14" />
        <rect x={0} y={0} width={W} height={60} fill="#2a1a14" />
        <g opacity={0.18}><AnimeChar id="kr" look={KID} x={540} y={300} s={1.2} t={g0} expr="sad" gaze={[0, 0.8]} rimW={1} rim="#a0b0d0" /></g>
        <rect x={0} y={0} width={W} height={H} fill="#a0c0ff" opacity={0.05} />
      </Svg>
      <WarmHud chapter="НОЧЬ · ДВОР" time={hm(21 * 60 + 14)} />
    </AbsoluteFill>
  );
};

// ---------- 17. Половина десятого — ключ в замке ----------
const Key = (f: number) => {
  const s0 = WF(140) - 3, turn = WF(145) - s0;
  const lock = 1 - L(f, turn - 4, turn + 8, 0, 1, Easing.out(Easing.back(2)));
  const keys: K[] = [[0, 300, 100, 0.5, 0], [turn - 16, 1110, 390, 2.4, 0], [turn + 30, 1110, 390, 2.7, 1]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys} shake={[turn]}>{(g) => <Hallway f={g} door={0} lock={lock} />}</World>
      <WarmHud chapter="НОЧЬ · ПРИХОЖАЯ" time={hm(21 * 60 + 30)} />
    </AbsoluteFill>
  );
};

// ---------- спальня ----------
const Bedroom: React.FC<{ f: number; mom: number; candy: number; stroke: number }> = ({ f, mom, candy, stroke }) => (
  <g>
    <rect x={-1700} y={-1800} width={3400} height={2500} fill="#2a2440" />
    {Array.from({ length: 80 }).map((_, i) => <circle key={i} cx={-1650 + (i % 10) * 340} cy={-1750 + Math.floor(i / 10) * 300} r={10} fill="#6a5a8a" opacity={0.3} />)}
    <rect x={-1700} y={FLOOR} width={3400} height={1200} fill="#2a1e1a" />
    {/* ночник */}
    <g transform="translate(-700,300)">
      <rect x={-120} y={0} width={240} height={340} fill="#4a3428" stroke={INK} strokeWidth={6} />
      <path d="M -60,-20 L 60,-20 L 80,-120 L -80,-120 Z" fill="#ffd07a" stroke={INK} strokeWidth={5} />
      <Glow x={0} y={-70} r={400} c={WARM.lamp} o={0.35} />
    </g>
    {/* кровать */}
    <g transform="translate(200,320)">
      <rect x={-560} y={-300} width={60} height={620} rx={10} fill="#6a4a32" stroke={INK} strokeWidth={6} />
      <rect x={-540} y={60} width={1100} height={160} rx={14} fill="#6a4a32" stroke={INK} strokeWidth={6} />
      <rect x={-520} y={-20} width={1060} height={100} rx={20} fill="#e8e4f0" stroke={INK} strokeWidth={6} />
      <rect x={-500} y={-110} width={300} height={110} rx={50} fill="#f6f3fa" stroke={INK} strokeWidth={6} />
    </g>
    {/* ребёнок лежит: голова на подушке, тело под одеялом */}
    <g transform="translate(-180,236) rotate(-82)">
      <AnimeChar id="kbd" look={KID} x={0} y={0} s={0.3} t={f} expr="sleep" blink={false} rim="#ffe0b0" rimW={2} />
    </g>
    <path d="M -180,250 C 100,190 500,210 760,230 L 760,400 L -180,400 Z" fill="#e07a4a" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${-120 + i * 150},280 l 60,-30`} stroke="#f6b08a" strokeWidth={8} />)}
    {/* конфета на подушке */}
    {candy > 0 ? (
      <g transform={`translate(${-210},${170 - (1 - candy) * 120})`} opacity={candy}>
        <path d="M -60,0 L -30,-18 L -30,18 Z M 60,0 L 30,-18 L 30,18 Z" fill="#e0b060" stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={0} rx={34} ry={20} fill="#c8302a" stroke={INK} strokeWidth={4} />
        <path d="M -20,-6 L 20,-6" stroke="#fff" strokeWidth={4} opacity={0.6} />
      </g>
    ) : null}
    {/* мама наклоняется, гладит по голове */}
    {mom > 0 ? (
      <g opacity={Math.min(1, mom * 1.5)}>
        <AnimeChar id="mbd" look={{ ...MOMW, top: "#5a3a2a", topSh: "#3a2418" }} x={60} y={standY(0.5) + 20 * stroke} s={0.5} t={f} legs={{ ph: 0, mode: "stand" }} expr="smile" pose="pat" mirror gaze={[0.9, 0.8]} side={0.6} headDown={0.7} tilt={-6} rim="#ffe0b0" rimW={3} />
      </g>
    ) : null}
  </g>
);
const Bed = (f: number) => {
  const s0 = WF(147) - 3, sleep = WF(152) - s0;
  if (f < sleep - 4) {
    // бежит по коридору в комнату
    const x = interpolate(f, [0, sleep - 4], [800, -900], clamp);
    const keys: K[] = [[0, 600, 100, 0.55, 0], [sleep - 4, -700, 100, 0.6, 0]];
    return (
      <AbsoluteFill>
        <WarmBg />
        <World f={f} keys={keys}>{(g) => <g><Hallway f={g} door={0} lock={0} /><AnimeChar id="kru" look={KID} x={x} y={standY(0.3)} s={0.3} t={g} legs={{ ph: g * 1.4, mode: "run" }} pose="run" phase={g * 1.4} expr="shocked" side={-0.7} gaze={[-0.9, 0]} rim="#ffe0b0" rimW={3} /></g>}</World>
        <WarmHud chapter="НОЧЬ · БЕГОМ" time={hm(21 * 60 + 30)} />
      </AbsoluteFill>
    );
  }
  const g0 = f - (sleep - 4);
  const keys: K[] = [[0, 200, -100, 0.6, 0], [60, 0, 100, 0.8, 0]];
  return (
    <AbsoluteFill>
      <WarmBg c="#2a2440" />
      <World f={g0} keys={keys}>{(g) => <Bedroom f={g} mom={0} candy={0} stroke={0} />}</World>
      <WarmHud chapter="НОЧЬ · «СПЛЮ»" time={hm(21 * 60 + 31)} />
    </AbsoluteFill>
  );
};
const MomBack = (f: number) => {
  const s0 = WF(155) - 3, st = WF(158) - s0, cd = WF(163) - s0;
  const keys: K[] = [[0, 0, -100, 0.55, -1], [st - 4, -100, 0, 0.9, 0], [cd - 4, -210, 160, 2.2, 1], [cd + 60, -210, 160, 2.4, 0]];
  return (
    <AbsoluteFill>
      <WarmBg c="#2a2440" />
      <World f={f} keys={keys}>{(g) => <Bedroom f={g} mom={L(g, 0, 20)} candy={L(g, cd - 2, cd + 10, 0, 1, Easing.out(Easing.back(1.6)))} stroke={Math.max(0, Math.sin((g - st) / 4)) * (g > st && g < cd ? 1 : 0)} />}</World>
      <WarmHud chapter="НОЧЬ · МАМА ДОМА" time={hm(21 * 60 + 33)} />
    </AbsoluteFill>
  );
};

// ---------- 18. Прошло 25 лет ----------
const Years = (f: number) => {
  const y = Math.round(interpolate(f, [6, 60], [2005, 2030], { ...clamp, easing: Easing.inOut(Easing.cubic) }));
  return (
    <AbsoluteFill>
      <WarmBg c="#3a2a30" />
      <Svg>
        <text x={540} y={1000} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={300} fill="#f6e6c8" opacity={0.9}>{y}</text>
        <text x={540} y={1120} textAnchor="middle" fontFamily={MONO} fontSize={44} fill="#d8c0a0" letterSpacing={6}>+25 ЛЕТ</text>
        {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={240 + i * 62} y={1240} width={44} height={16} rx={8} fill={i < (y - 2005) / 2.5 ? WARM.lamp : "#4a3a3a"} />)}
      </Svg>
      <WarmHud chapter="ПОТОМ" time={String(y)} />
    </AbsoluteFill>
  );
};

// ---------- 19. Теперь у окна сидит она, ждёт звонка ----------
const OldMom = (f: number) => {
  const s0 = WF(175) - 3, wait = WF(181) - s0;
  const keys: K[] = [[0, -1300, -500, 1.4, 0], [WF(180) - s0, -1200, -300, 0.8, 0], [wait + 10, -1000, -100, 1.3, 1], [wait + 70, -1000, -100, 1.4, 0]];
  return (
    <AbsoluteFill style={{ filter: "saturate(0.8)" }}>
      <WarmBg c="#3a2a24" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Living f={g} dark={0.4} lights={0.6} />
            <rect x={-1640} y={-280} width={680} height={40} fill="#e8e0d0" stroke={INK} strokeWidth={6} />
            {/* стул у окна, мама сидит; телефон на подоконнике */}
            <rect x={-1020} y={210} width={300} height={36} rx={8} fill="#5a4030" stroke={INK} strokeWidth={6} />
            <rect x={-1000} y={246} width={22} height={394} fill="#3a2820" /><rect x={-742} y={246} width={22} height={394} fill="#3a2820" />
            <AnimeChar id="mo" look={MOM_OLD} x={-870} y={sitY(210, 0.45)} s={0.45} t={g} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="sad" gaze={[-0.9, -0.2]} side={-0.7} rim="#ffe0b0" rimW={3} />
            <g transform="translate(-1000,-300)">
              <rect x={-40} y={-14} width={80} height={24} rx={6} fill="#1a1a20" stroke={INK} strokeWidth={3} />
              <rect x={-34} y={-10} width={68} height={16} rx={3} fill="#2a2a34" />
            </g>
          </g>
        )}
      </World>
      <WarmHud chapter="СЕЙЧАС · ЕЁ ОКНО" time={hm(21 * 60)} />
    </AbsoluteFill>
  );
};

// ---------- 20. «Позвони маме» ----------
const Call = (f: number) => (
  <AbsoluteFill>
    <WarmBg c="#4a2a20" />
    <Svg>
      <g transform={`translate(540,960) scale(${1 + f * 0.0015})`}>
        <Glow x={0} y={0} r={620} c={WARM.lamp} o={0.16} />
        <rect x={-330} y={-660} width={660} height={1320} rx={76} fill="#0c0b12" stroke="#2a2836" strokeWidth={10} />
        <rect x={-300} y={-630} width={600} height={1260} rx={56} fill="#2a1e1a" />
        <circle cx={0} cy={-260} r={150} fill="#c8405a" />
        <text x={0} y={-215} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={140} fill="#f6e6c8">М</text>
        <text x={0} y={-40} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={84} fill="#f6e6c8">Мама</text>
        <g transform={`translate(0,380) scale(${1 + 0.06 * Math.sin(f / 4)})`}>
          <circle r={110} fill="#4ac07a" />
          <circle r={110 + ((f * 3) % 60)} fill="none" stroke="#4ac07a" strokeWidth={6} opacity={1 - ((f * 3) % 60) / 60} />
          <path d="M -40,-30 C -40,10 -10,40 30,40 L 40,20 L 15,5 L 0,15 C -15,5 -25,-5 -30,-15 L -20,-30 L -35,-55 Z" fill="#fff" />
        </g>
      </g>
    </Svg>
    <WarmHud chapter="СЕЙЧАС · ТЫ" time="ПОЗВОНИ" />
  </AbsoluteFill>
);

export const SHOTS_FULL: Shot[] = [
  ...SHOTS_A,
  { at: WF(39) - 3, tr: "zoom", render: Mine },
  { at: WF(45) - 3, tr: "right", render: TV },
  { at: WF(52) - 3, tr: "zoom", render: Jam },
  { at: WF(58) - 3, tr: "left", render: Jump },
  { at: WF(65) - 3, tr: "drop", render: Shoes },
  { at: WF(79) - 3, tr: "right", render: Phone },
  { at: WF(90) - 3, tr: "up", render: Dusk },
  { at: WF(102) - 3, tr: "zoom", render: Lights },
  { at: WF(113) - 3, tr: "down", render: Clock },
  { at: WF(118) - 3, tr: "left", render: Sill },
  { at: WF(140) - 3, tr: "right", render: Key },
  { at: WF(147) - 3, tr: "left", render: Bed },
  { at: WF(155) - 3, tr: "zoom", render: MomBack },
  { at: WF(171) - 3, tr: "up", render: Years },
  { at: WF(175) - 3, tr: "down", render: OldMom },
  { at: WF(186) - 3, tr: "zoom", render: Call },
];

export const AloneFull: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS_FULL} end={FULL_END} />
      <WarmFilm f={f} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [FULL_END - 12, FULL_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("alone/voice_ru.mp3")} /></Sequence>
    </AbsoluteFill>
  );
};
void random; void Beam; void H;
