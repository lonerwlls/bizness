// «Лето у бабушки» — весь ролик. Тёплый ностальгический стиль, только голос.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { AnimeChar, Look } from "../esport/anime";
import { Edit, Shot, clamp } from "../salary/kit";
import { World, K, Glow, EZ } from "../salary/v3";
import { W, H, INK, WARM, KID, Fonts, WarmBg, WarmFilm, WarmHud, hm } from "../alone/warm";
import { VOICE } from "./voice_ru";

const FPS = 30, LEAD = 0.25;
const WF = (i: number) => Math.round((VOICE.words[i].t + LEAD) * FPS);
export const FULL_END = Math.ceil((VOICE.dur + LEAD) * FPS) + 36;
const L = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = EZ) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={W} height={H} style={{ position: "absolute" }}>{children}</svg>;
const MONT = "Montserrat, Arial";
const FLOOR = 640;
const standY = (s: number) => FLOOR - 1764 * s;
const sitY = (seat: number, s: number) => seat - 850 * s;
const pp = (v: number) => Easing.out(Easing.back(v));
const Hud = WarmHud;
const sp = (g: number, k = 4, a = 8) => -Math.abs(Math.sin(g / k)) * a; // подпрыгивание при ходьбе

// ---------- персонажи ----------
export const BOY: Look = { ...KID, top: "#5aa05a", topSh: "#3a7a3a", pants: "#3a4a7a", pantsSh: "#24305a" };
// бабушка: платок (красный в горошек — «длинные волосы» цвета платка), вязаная кофта, юбка
export const GRAN: Look = {
  skin: "#eec6a6", skinSh: "#d0a084", hair: "#c8403a", hairSh: "#962a26", hairStyle: "long",
  top: "#6a7aa8", topSh: "#4a5a86", iris: "#5a4a3a", adult: true, bags: true, pants: "#5a4a5a", pantsSh: "#3a2e3a", shoe: "#3a2a20",
};
const ADULT: Look = { ...BOY, adult: true, stubble: true, hairStyle: "short", top: "#4a5a6a", topSh: "#34404c", pants: "#2a2a34", pantsSh: "#16161e", shoe: "#3a3030" };

/** белые горошины на платке — поверх головы бабушки (в координатах персонажа) */
export const Dots: React.FC<{ x: number; y: number; s: number; mirror?: boolean }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={0.85}>
    {[[-120, -120], [-40, -170], [50, -165], [125, -110], [-150, -20], [150, -30], [-160, 80], [160, 70]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={11} fill="#fff6e8" />)}
  </g>
);
const Gran: React.FC<React.ComponentProps<typeof AnimeChar>> = (p) => (
  <g>
    <AnimeChar {...p} look={p.look ?? GRAN} />
    <Dots x={p.x} y={p.y} s={p.s ?? 1} />
  </g>
);

// ---------- деревенский пейзаж ----------
const Country: React.FC<{ f: number; w?: number; tint?: number }> = ({ f, w = 9000, tint = 0 }) => (
  <g>
    <rect x={-3000} y={-2600} width={w + 4000} height={3400} fill={tint ? "#e8a070" : "#8ac8e8"} />
    <rect x={-3000} y={-900} width={w + 4000} height={600} fill={tint ? "#f0c090" : "#bfe2ee"} opacity={0.8} />
    <circle cx={800} cy={-1700} r={180} fill="#fff4c0" />
    <Glow x={800} y={-1700} r={700} c="#fff0b0" o={0.4} />
    {Array.from({ length: 10 }).map((_, i) => <g key={i} opacity={0.9}>{[0, 1, 2].map((k) => <ellipse key={k} cx={-2000 + i * 1100 + k * 120 + ((f * 0.4) % 1100)} cy={-1900 + (i % 3) * 180 - (k === 1 ? 40 : 0)} rx={160} ry={70} fill="#fff" />)}</g>)}
    {/* дальние холмы */}
    {Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={-2600 + i * 900} cy={-200} rx={700} ry={300} fill="#7ab870" />)}
    {/* лес */}
    {Array.from({ length: 60 }).map((_, i) => <path key={i} d={`M ${-2800 + i * 210},-250 l 90,-${260 + (i % 4) * 50} l 90,${260 + (i % 4) * 50} Z`} fill={i % 2 ? "#3a7a4a" : "#2e6a3e"} />)}
    {/* поле */}
    <rect x={-3000} y={-260} width={w + 4000} height={900} fill="#d8c060" />
    {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${-3000 + i * 320},-260 q 160,200 320,0`} fill="none" stroke="#c0a848" strokeWidth={8} opacity={0.6} />)}
    {/* дорога */}
    <rect x={-3000} y={FLOOR - 40} width={w + 4000} height={260} fill="#b8a080" />
    <rect x={-3000} y={FLOOR + 220} width={w + 4000} height={800} fill="#8ab060" />
    {/* столбы */}
    {Array.from({ length: 14 }).map((_, i) => <g key={i}><rect x={-2600 + i * 900} y={-700} width={24} height={1340} fill="#6a4a30" /><rect x={-2680 + i * 900} y={-660} width={180} height={18} fill="#6a4a30" /></g>)}
    <path d={`M -2600,-650 ${Array.from({ length: 13 }).map((_, i) => `Q ${-2150 + i * 900},-560 ${-1700 + i * 900},-650`).join(" ")}`} fill="none" stroke="#3a2a20" strokeWidth={4} />
  </g>
);

// ---------- автобус ПАЗ (вид сбоку) ----------
const BusClip = "busWin";
const Bus: React.FC<{ x: number; f: number; kid?: number; kidExpr?: "smile" | "sad" | "neutral" | "joy"; hand?: boolean; shake?: number }> = ({ x, f, kid = 0, kidExpr = "smile", hand, shake = 1 }) => {
  const by = Math.sin(f * 1.3) * 5 * shake;
  return (
    <g transform={`translate(${x},${by})`}>
      <path d={`M -700,${FLOOR - 120} L -700,${FLOOR - 560} Q -700,${FLOOR - 640} -600,${FLOOR - 640} L 560,${FLOOR - 640} Q 700,${FLOOR - 640} 720,${FLOOR - 500} L 740,${FLOOR - 120} Z`} fill="#f0d890" stroke={INK} strokeWidth={10} />
      <rect x={-700} y={FLOOR - 300} width={1440} height={70} fill="#c8402a" />
      <defs><clipPath id={BusClip}><rect x={-560} y={FLOOR - 580} width={300} height={220} rx={20} /></clipPath></defs>
      {[-560, -220, 120, 440].map((wx, i) => <rect key={i} x={wx} y={FLOOR - 580} width={i === 3 ? 260 : 300} height={220} rx={20} fill="#9ac8e0" stroke={INK} strokeWidth={7} />)}
      {kid ? (
        <g clipPath={`url(#${BusClip})`}>
          <AnimeChar id="bk" look={BOY} x={-410} y={FLOOR - 470} s={0.42} t={f} expr={kidExpr} pose={hand ? "fist" : "down"} gaze={[-0.5, 0]} side={-0.5} rimW={1} rim="#ffffff" />
          <rect x={-560} y={FLOOR - 580} width={300} height={220} fill="#ffffff" opacity={0.18} />
        </g>
      ) : null}
      <rect x={-700} y={FLOOR - 160} width={1440} height={40} fill="#8a7a60" />
      {[-420, 460].map((wx, i) => (
        <g key={i} transform={`translate(${wx},${FLOOR - 90})`}>
          <circle r={100} fill="#2a2420" stroke={INK} strokeWidth={8} />
          <circle r={44} fill="#a8a8a8" />
          <line x1={-44} y1={0} x2={44} y2={0} stroke="#6a6a6a" strokeWidth={8} transform={`rotate(${f * 14})`} />
        </g>
      ))}
      <circle cx={735} cy={FLOOR - 220} r={22} fill="#fff4c0" stroke={INK} strokeWidth={4} />
    </g>
  );
};
const Dust: React.FC<{ x: number; y: number; f: number; o?: number }> = ({ x, y, f, o = 1 }) => (
  <g opacity={o}>{Array.from({ length: 8 }).map((_, i) => { const k = (f * 2 + i * 13) % 60; return <circle key={i} cx={x - k * 6 - i * 20} cy={y - k * 2} r={30 + k * 2} fill="#d8c8a8" opacity={(1 - k / 60) * 0.6} style={{ filter: "blur(8px)" }} />; })}</g>
);

// ---------- остановка в деревне ----------
const Stop: React.FC<{ f: number; grass?: number; old?: number }> = ({ f, grass = 0, old = 0 }) => (
  <g>
    <Country f={f} w={4000} />
    {/* бетонный павильон */}
    <g transform="translate(-900,0)" opacity={1 - 0.15 * old}>
      <rect x={-420} y={FLOOR - 820} width={840} height={60} fill="#a8a8a0" stroke={INK} strokeWidth={8} />
      <rect x={-400} y={FLOOR - 760} width={800} height={720} fill="#c8c4b8" stroke={INK} strokeWidth={8} />
      <rect x={-330} y={FLOOR - 700} width={660} height={300} fill="#5a8ac8" opacity={0.25} />
      <path d="M -260,-300 q 120,-80 240,0 M 40,-420 q 80,60 160,-10" stroke="#5a5a5a" strokeWidth={6} fill="none" opacity={0.4 + old * 0.4} />
      <rect x={-300} y={FLOOR - 240} width={600} height={30} fill="#8a6a4a" />
    </g>
    {/* знак «А» */}
    <g transform="translate(-250,0)">
      <rect x={-10} y={-700} width={20} height={1340} fill="#7a7a7a" />
      <circle cx={0} cy={-720} r={90} fill="#3a7ac8" stroke={INK} strokeWidth={7} />
      <text x={0} y={-690} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={96} fill="#fff">А</text>
    </g>
    {/* трава у дороги */}
    {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${-1800 + i * 90},${FLOOR + 230} q ${10 + Math.sin(f / 9 + i) * 14},-${80 + 140 * grass} ${30},-${120 + 200 * grass}`} stroke="#5a8a3a" strokeWidth={10} fill="none" />)}
  </g>
);

// ---------- изба внутри ----------
const Izba: React.FC<{ f: number; fire?: number; night?: number; dust?: number; herbs?: number }> = ({ f, fire = 1, night = 0, dust = 0, herbs = 1 }) => (
  <g>
    {/* бревенчатые стены */}
    <rect x={-2000} y={-2000} width={4000} height={2700} fill="#a8703e" />
    {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={-2000} y={-2000 + i * 170} width={4000} height={150} rx={70} fill="#b87e48" stroke="#7a4e26" strokeWidth={6} />)}
    <rect x={-2000} y={FLOOR} width={4000} height={1300} fill="#8a5a30" />
    {Array.from({ length: 20 }).map((_, i) => <line key={i} x1={-2000} y1={FLOOR + 30 + i * 70} x2={2000} y2={FLOOR + 30 + i * 70} stroke="#6a4222" strokeWidth={5} />)}
    {/* окно с кружевной занавеской */}
    <g transform="translate(-200,-700)">
      <rect x={-300} y={-330} width={600} height={560} fill={night ? "#1a2448" : "#bfe6f2"} stroke="#f0ece4" strokeWidth={26} />
      <line x1={0} y1={-330} x2={0} y2={230} stroke="#f0ece4" strokeWidth={18} /><line x1={-300} y1={-60} x2={300} y2={-60} stroke="#f0ece4" strokeWidth={18} />
      {!night ? <g><circle cx={-150} cy={100} r={60} fill="#7ab870" /><circle cx={120} cy={60} r={90} fill="#6aa860" /></g> : null}
      <path d="M -320,-340 L 320,-340 L 320,-200 Q 160,-150 0,-200 Q -160,-150 -320,-200 Z" fill="#ffffff" opacity={0.85} />
      {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={-280 + i * 62} cy={-200 + (i % 2) * 14} r={16} fill="none" stroke="#e0dcd0" strokeWidth={5} />)}
      <rect x={-340} y={230} width={680} height={40} fill="#f0ece4" stroke={INK} strokeWidth={5} />
      <g transform="translate(200,200)"><rect x={-40} y={-60} width={80} height={60} fill="#c8603a" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-90} r={40} fill="#e84a4a" /><circle cx={-30} cy={-80} r={24} fill="#f0a0a0" /></g>
    </g>
    {/* русская печь */}
    <g transform="translate(1100,0)">
      <rect x={-460} y={-1100} width={920} height={1740} rx={30} fill="#f4f0e6" stroke={INK} strokeWidth={10} />
      <rect x={-460} y={-1100} width={920} height={120} fill="#e8e2d4" stroke={INK} strokeWidth={6} />
      <path d="M -220,320 L -220,80 Q -220,-60 0,-60 Q 220,-60 220,80 L 220,320 Z" fill="#2a1a12" stroke={INK} strokeWidth={8} />
      {fire > 0 ? <g opacity={fire}>
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-120 + i * 80},300 q ${-30 + 10 * Math.sin(f / 3 + i)},-${120 + 40 * Math.sin(f / 4 + i * 2)} 0,-${200 + 30 * Math.sin(f / 2 + i)} q 30,${110} 0,200 Z`} fill={i % 2 ? "#ffb040" : "#ff7a2a"} />)}
        <Glow x={0} y={200} r={500} c="#ffa040" o={0.45} />
      </g> : null}
      <rect x={-460} y={320} width={920} height={40} fill="#e0d8c8" stroke={INK} strokeWidth={5} />
      <rect x={-300} y={-700} width={130} height={110} fill="#2a1a12" opacity={0.8} />
    </g>
    {/* балка с пучками трав */}
    <rect x={-1900} y={-1400} width={2600} height={70} fill="#6a4222" stroke={INK} strokeWidth={6} />
    {herbs ? Array.from({ length: 8 }).map((_, i) => (
      <g key={i} transform={`translate(${-1700 + i * 300},-1330) rotate(${Math.sin(f / 30 + i) * 3})`}>
        <line x1={0} y1={0} x2={0} y2={60} stroke="#8a6a3a" strokeWidth={6} />
        <path d="M -50,240 L -10,60 L 10,60 L 50,240 Z" fill={["#7a8a4a", "#a89a5a", "#8a6a8a", "#6a8a5a"][i % 4]} stroke={INK} strokeWidth={4} />
        {Array.from({ length: 5 }).map((_, k) => <circle key={k} cx={-30 + k * 15} cy={240 - (k % 2) * 20} r={12} fill={["#e8d060", "#c88ad0", "#f0f0e0"][(i + k) % 3]} />)}
      </g>
    )) : null}
    {/* лампа */}
    <g transform="translate(-200,-1330)">
      <line x1={0} y1={0} x2={0} y2={200} stroke={INK} strokeWidth={5} />
      <path d="M -130,300 L 130,300 L 70,200 L -70,200 Z" fill="#f0c070" stroke={INK} strokeWidth={6} />
      <Glow x={0} y={340} r={800} c={WARM.lamp} o={(night ? 0.35 : 0.15) * (1 - dust)} />
    </g>
    {/* пыль в луче */}
    {dust ? <g>
      <polygon points="-450,-1000 50,-1000 700,640 -300,640" fill="#fff0c0" opacity={0.12 * dust} style={{ filter: "blur(16px)" }} />
      {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={-300 + random("dx" + i) * 800 + Math.sin(f / 20 + i) * 30} cy={-900 + ((random("dy" + i) * 1500 + f * 0.6) % 1500)} r={4} fill="#fff6d0" opacity={0.5 * dust} />)}
    </g> : null}
    {night ? <rect x={-2000} y={-2000} width={4000} height={4000} fill="#101a40" opacity={0.35 * night} /> : null}
  </g>
);
// стол и лавка в избе
const Table: React.FC = () => (
  <g transform="translate(-200,0)">
    <rect x={-520} y={240} width={1040} height={60} fill="#e8e0c8" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${-480 + i * 104},270 l 20,-14 l 20,14 l -20,14 Z`} fill="#c84a4a" opacity={0.6} />)}
    <rect x={-480} y={300} width={40} height={340} fill="#6a4222" /><rect x={440} y={300} width={40} height={340} fill="#6a4222" />
  </g>
);
const BENCH = 420; // высота сиденья лавки
const Bench: React.FC<{ x: number; w?: number }> = ({ x, w = 700 }) => (
  <g transform={`translate(${x},0)`}>
    <rect x={-w / 2} y={BENCH} width={w} height={44} rx={8} fill="#8a5a30" stroke={INK} strokeWidth={6} />
    <rect x={-w / 2 + 30} y={BENCH + 44} width={30} height={FLOOR - BENCH - 44} fill="#5a3a20" /><rect x={w / 2 - 60} y={BENCH + 44} width={30} height={FLOOR - BENCH - 44} fill="#5a3a20" />
  </g>
);
const Mug: React.FC<{ x: number; y: number; s?: number; full?: boolean }> = ({ x, y, s = 1, full = true }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-60} y={-130} width={120} height={130} rx={16} fill="#e8eef4" stroke={INK} strokeWidth={7} />
    <path d="M 58,-100 C 110,-100 110,-30 58,-30" fill="none" stroke={INK} strokeWidth={12} />
    <rect x={-48} y={-110} width={96} height={30} fill="#5a8ac8" opacity={0.5} />
    {full ? <ellipse cx={0} cy={-128} rx={56} ry={12} fill="#fffaf0" /> : null}
  </g>
);

// ---------- 1. «Тебе восемь» ----------
const Face = (f: number) => {
  const k = WF(1);
  const s = interpolate(f, [0, k - 2, k + 16, WF(2)], [3.3, 3.15, 1.4, 1.32], { ...clamp, easing: EZ });
  const y = interpolate(f, [0, k - 2, k + 16], [860, 860, 760], { ...clamp, easing: EZ });
  const n = L(f, k - 2, k + 10);
  return (
    <AbsoluteFill>
      <WarmBg c="#6a4a2a" />
      <Svg>
        <g opacity={n * 0.09} transform={`translate(540,1180) scale(${1.25 - 0.25 * n})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={1100} fill="#ffe8c0">8</text>
        </g>
        <Glow x={540} y={700} r={600} c={WARM.sun} o={0.2} />
        <AnimeChar id="bf" look={BOY} x={540} y={y} s={s} t={f + 30} expr={f > k ? "smile" : "neutral"} gaze={[0, 0.1]} rim="#ffe0b0" rimW={3} />
      </Svg>
      <Hud chapter="ЛЕТО · 8 ЛЕТ" time="ИЮНЬ" />
    </AbsoluteFill>
  );
};

// ---------- 2. Отправляют в деревню; «Автобус трясётся три часа» ----------
const BusRide = (f: number) => {
  const s0 = WF(2) - 3, shake = WF(14) - s0, end = WF(17) - s0;
  const bx = interpolate(f, [0, end], [-600, 3600], clamp);
  const close = f > shake - 6;
  const keys: K[] = close
    ? [[shake - 6, bx - 410, FLOOR - 470, 1.6, 0], [end, bx - 410, FLOOR - 470, 1.8, 1]]
    : [[0, -300, 0, 0.42, -1], [shake - 6, bx, -50, 0.5, 1]];
  const hours = Math.min(3, Math.floor(interpolate(f, [shake, end - 10], [0, 3.9], clamp)));
  return (
    <AbsoluteFill>
      <WarmBg c="#4a6a8a" />
      <World f={f} keys={keys} shake={close ? [WF(15) - s0, WF(16) - s0] : []}>
        {(g) => (
          <g>
            <Country f={g} />
            <Bus x={bx} f={g} kid={1} kidExpr={close ? (hours > 1 ? "neutral" : "smile") : "joy"} shake={close ? 3 : 1} />
            <Dust x={bx - 760} y={FLOOR - 40} f={g} />
          </g>
        )}
      </World>
      <Hud chapter="ЛЕТО · ДОРОГА В ДЕРЕВНЮ" time={hm(9 * 60 + hours * 60 + Math.floor(f / 3) % 60)} />
    </AbsoluteFill>
  );
};

// ---------- 3. Пыльная остановка; бабушка в платке машет обеими руками ----------
const Arrive = (f: number) => {
  const s0 = WF(17) - 3, gran = WF(19) - s0, end = WF(27) - s0;
  const bx = interpolate(f, [0, gran - 4], [700, 2600], { ...clamp, easing: Easing.in(Easing.cubic) });
  const keys: K[] = [[0, 0, -100, 0.48, 0], [gran - 4, 0, -100, 0.5, 0], [gran + 12, -900, -250, 0.95, 1], [end, -900, -250, 1.05, 0]];
  return (
    <AbsoluteFill>
      <WarmBg c="#8a6a4a" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Stop f={g} />
            {/* бабушка у остановки машет */}
            <Gran id="ga" look={GRAN} x={-1050} y={standY(0.5)} s={0.5} t={g} legs={{ ph: 0, mode: "stand" }} pose={g > gran - 6 ? "wave2" : "down"} expr="joy" gaze={[0.8, 0]} side={0.5} rim="#ffe0b0" rimW={3} />
            {/* мальчик с сумкой вышел из автобуса */}
            <AnimeChar id="ka" look={BOY} x={-650} y={standY(0.34)} s={0.34} t={g} legs={{ ph: 0, mode: "stand" }} pose="carry" expr="joy" gaze={[-0.8, 0]} side={-0.5} rim="#ffe0b0" rimW={3} />
            <g transform={`translate(-650,${standY(0.34) + 600 * 0.34})`}><rect x={-70} y={-10} width={140} height={110} rx={16} fill="#3a6aa8" stroke={INK} strokeWidth={5} /><path d="M -40,-10 q 40,-50 80,0" fill="none" stroke={INK} strokeWidth={6} /></g>
            {bx < 2500 ? <Bus x={bx} f={g} /> : null}
            <Dust x={bx - 760} y={FLOOR - 40} f={g} o={1 - L(g, gran, gran + 40)} />
            <Dust x={-200} y={FLOOR - 40} f={g + 20} o={0.7 * (1 - L(g, gran, gran + 50))} />
          </g>
        )}
      </World>
      <Hud chapter="ЛЕТО · ОСТАНОВКА" time={hm(12 * 60 + 10)} />
    </AbsoluteFill>
  );
};

// ---------- 4. «Дом пахнет печкой и сушёными травами» ----------
const Smell = (f: number) => {
  const s0 = WF(27) - 3, end = WF(33) - s0;
  const keys: K[] = [[0, -600, -200, 0.45, -1], [end * 0.5, 300, -500, 0.6, 0], [end, 1000, -200, 0.62, 1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#6a4222" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Izba f={g} />
            <AnimeChar id="ks" look={BOY} x={0} y={standY(0.34)} s={0.34} t={g} legs={{ ph: 0, mode: "stand" }} pose="down" expr={g % 80 < 30 ? "sleep" : "smile"} gaze={[0.6, -0.6]} side={0.4} rim="#ffe0b0" rimW={3} />
            {/* волны запаха от печки и трав */}
            {[0, 1, 2].map((i) => <path key={i} d={`M ${800 - i * 60},${-200 - i * 120} c -150,-40 -250,40 -400,0 s -250,-40 -400,0`} fill="none" stroke="#fff0d0" strokeWidth={10} strokeLinecap="round" opacity={0.35 + 0.25 * Math.sin(g / 6 + i)} transform={`translate(${-((g * 3 + i * 60) % 180)},0)`} />)}
          </g>
        )}
      </World>
      <Hud chapter="ЛЕТО · БАБУШКИН ДОМ" time={hm(12 * 60 + 40)} />
    </AbsoluteFill>
  );
};

// ---------- двор: забор, яблоня, петух ----------
const Rooster: React.FC<{ x: number; y: number; s?: number; crow: number }> = ({ x, y, s = 1, crow }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M -120,-40 q -${120 + i * 20},-${120 - i * 30} -${60 + i * 30},${60 + i * 40}`} fill={["#2a6a4a", "#c8402a", "#2a4a6a", "#e0a030"][i]} stroke={INK} strokeWidth={5} />)}
    <ellipse cx={0} cy={0} rx={150} ry={110} fill="#c86a2a" stroke={INK} strokeWidth={7} />
    <path d={`M 80,-60 Q 110,-200 140,-210 Q 200,-220 210,-170 L ${210 + 40 * crow},-${160 - 10 * crow} L 200,-140 Q 180,-100 150,-40 Z`} fill="#e89a3a" stroke={INK} strokeWidth={6} />
    <path d="M 140,-210 q 10,-50 30,-40 q 10,-40 30,-20 q 20,-30 25,10" fill="#e83a3a" stroke={INK} strokeWidth={5} />
    <circle cx={180} cy={-180} r={10} fill={INK} />
    <path d="M 200,-150 q 10,30 -10,40" fill="#e83a3a" stroke={INK} strokeWidth={4} />
    <path d="M -40,100 L -50,200 M 40,100 L 50,200" stroke="#e8a030" strokeWidth={14} />
    {crow > 0.3 ? [0, 1, 2].map((i) => <path key={i} d={`M ${270 + i * 50},-200 q 30,30 0,60`} fill="none" stroke="#fff" strokeWidth={8} opacity={crow * (1 - i * 0.25)} transform={`translate(${(crow * 20) % 20},${-30 + i * 0})`} />) : null}
  </g>
);
const Fence: React.FC<{ y?: number }> = ({ y = 0 }) => (
  <g>
    <rect x={-2400} y={y + 200} width={4800} height={30} fill="#9a7a50" />
    <rect x={-2400} y={y + 420} width={4800} height={30} fill="#9a7a50" />
    {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${-2400 + i * 120},${y + 640} L ${-2400 + i * 120},${y + 60} l 40,-50 l 40,50 L ${-2320 + i * 120},${y + 640} Z`} fill="#b8946a" stroke={INK} strokeWidth={5} />)}
  </g>
);
const TREE_X = 200, BRANCH = -260;
const AppleTree: React.FC<{ f: number; ripe?: number; fall?: number; old?: number }> = ({ f, ripe = 0, fall = 0, old = 0 }) => (
  <g>
    <path d={`M ${TREE_X - 80},${FLOOR} Q ${TREE_X - 40},-200 ${TREE_X - 20},-700 L ${TREE_X + 60},-700 Q ${TREE_X + 70},-200 ${TREE_X + 120},${FLOOR} Z`} fill="#6a4a2e" stroke={INK} strokeWidth={8} />
    <path d={`M ${TREE_X + 40},${BRANCH + 20} L ${TREE_X + 700},${BRANCH - 60} L ${TREE_X + 700},${BRANCH - 10} L ${TREE_X + 40},${BRANCH + 70} Z`} fill="#6a4a2e" stroke={INK} strokeWidth={7} />
    <path d={`M ${TREE_X},${BRANCH - 300} L ${TREE_X - 600},${BRANCH - 460} L ${TREE_X - 600},${BRANCH - 410} L ${TREE_X},${BRANCH - 240} Z`} fill="#6a4a2e" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 16 }).map((_, i) => {
      const a = i * 0.39, r = 520 + (i % 3) * 90;
      return <circle key={i} cx={TREE_X + Math.cos(a) * r * 0.9} cy={-950 + Math.sin(a) * r * 0.55} r={300} fill={fall > 0.5 ? (i % 2 ? "#d8a83a" : "#c8882a") : i % 2 ? "#5aa04a" : "#4a8a3e"} stroke={INK} strokeWidth={6} opacity={1 - fall * 0.35 * (i % 3 === 0 ? 1 : 0)} />;
    })}
    {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={TREE_X - 650 + (i % 8) * 190 + (Math.floor(i / 8) % 2) * 80} cy={-1250 + Math.floor(i / 8) * 280 + (i % 3) * 40} r={34} fill={ripe ? "#d84a3a" : "#9ad04a"} stroke={INK} strokeWidth={4} />)}
    {fall ? Array.from({ length: 20 }).map((_, i) => {
      const k = (f * 4 + i * 37) % 1700;
      return <path key={i} d="M 0,-20 q 20,20 0,40 q -20,-20 0,-40 Z" fill={i % 2 ? "#e0a030" : "#c8702a"} transform={`translate(${TREE_X - 700 + random("lf" + i) * 1500 + Math.sin(k / 60 + i) * 60},${-1300 + k}) rotate(${k})`} opacity={fall} />;
    }) : null}
    {old ? <rect x={TREE_X - 30} y={-200} width={60} height={60} fill="none" /> : null}
  </g>
);
const Garden: React.FC<{ f: number; morning?: number; ripe?: number; fall?: number; grass?: number }> = ({ f, morning = 0, ripe = 0, fall = 0, grass = 0 }) => (
  <g>
    <rect x={-2600} y={-2600} width={5200} height={3400} fill={morning ? "#f0b888" : "#8ac8e8"} />
    <circle cx={-1200} cy={morning ? -300 : -1800} r={200} fill="#fff2b0" />
    <Glow x={-1200} y={morning ? -300 : -1800} r={800} c="#ffe0a0" o={0.45} />
    {Array.from({ length: 10 }).map((_, i) => <ellipse key={i} cx={-2400 + i * 600} cy={-150} rx={500} ry={220} fill={morning ? "#7aa870" : "#7ab870"} />)}
    <rect x={-2600} y={-60} width={5200} height={1300} fill="#6aa848" />
    <Fence y={-60} />
    <AppleTree f={f} ripe={ripe} fall={fall} />
    <rect x={-2600} y={FLOOR} width={5200} height={800} fill="#5a9a3a" />
    {Array.from({ length: 60 }).map((_, i) => <path key={i} d={`M ${-2500 + i * 85},${FLOOR + 40 + (i % 3) * 60} q 10,-${50 + 120 * grass} 30,-${70 + 160 * grass}`} stroke="#3a7a2a" strokeWidth={8} fill="none" />)}
  </g>
);

// ---------- 5. «Утром тебя будит петух» ----------
const Lying: React.FC<{ x: number; y: number; s: number; t: number; look: Look; expr: "sleep" | "smile" | "neutral" | "shocked" | "sad"; blanket: string; cover?: number }> = ({ x, y, s, t, look, expr, blanket, cover = 0 }) => (
  <g>
    <g transform={`translate(${x},${y}) rotate(-90)`}>
      <AnimeChar id={"ly" + look.top} look={look} x={0} y={0} s={s} t={t} expr={expr} gaze={[0, -0.6]} rim="#ffe0b0" rimW={2} />
    </g>
    {/* одеяло-лоскутное поверх тела */}
    <g transform={`translate(${x + 150 * s - cover * 120 * s},${y - 330 * s})`}>
      <rect x={0} y={0} width={1900 * s} height={660 * s} rx={60 * s} fill={blanket} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={(i % 6) * 316 * s + 10 * s} y={Math.floor(i / 6) * 330 * s + 10 * s} width={296 * s} height={310 * s} rx={20 * s} fill={["#e8a04a", "#c84a5a", "#5a8ac8", "#e8d060", "#7ab870", "#c87ab8"][(i * 5) % 6]} opacity={0.55} />)}
    </g>
  </g>
);
const BedFrame: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    <rect x={x - 60} y={y - 330} width={60} height={FLOOR - y + 330} fill="#5a3a20" stroke={INK} strokeWidth={6} />
    <rect x={x} y={y + 160} width={w} height={120} fill="#7a4e2a" stroke={INK} strokeWidth={6} />
    <rect x={x + w - 40} y={y - 120} width={50} height={FLOOR - y + 120} fill="#5a3a20" stroke={INK} strokeWidth={6} />
    <rect x={x + 10} y={y + 280} width={30} height={FLOOR - y - 280} fill="#4a2a18" />
    <ellipse cx={x + 140} cy={y + 90} rx={170} ry={100} fill="#f6f4ee" stroke={INK} strokeWidth={6} />
  </g>
);
const Morning = (f: number) => {
  const s0 = WF(33) - 3, crow = WF(36) - s0, end = WF(37) - s0;
  if (f < crow + 8) {
    const c = f > crow - 8 ? Math.min(1, (f - crow + 8) / 6) : 0;
    const keys: K[] = [[0, -800, -100, 0.7, -1], [crow, -800, -150, 1.0, 0]];
    return (
      <AbsoluteFill>
        <WarmBg c="#e89a6a" />
        <World f={f} keys={keys}>
          {(g) => (
            <g>
              <Garden f={g} morning={1} />
              <Rooster x={-800} y={-210} s={0.9} crow={c} />
            </g>
          )}
        </World>
        <Hud chapter="УТРО · ДВОР" time={hm(5 * 60 + 30)} />
      </AbsoluteFill>
    );
  }
  const g0 = f - crow - 8;
  const S = 0.36, bx = -600, by = 230;
  const keys: K[] = [[0, bx + 200, by, 1.3, 0], [end - crow, bx + 250, by - 50, 1.15, 0]];
  return (
    <AbsoluteFill>
      <WarmBg c="#6a4222" />
      <World f={g0} keys={keys}>
        {(g) => (
          <g>
            <Izba f={g} fire={0} />
            <BedFrame x={bx - 60} y={by} w={900} />
            <Lying x={bx + 80} y={by + 40} s={S} t={g} look={BOY} expr={g > 6 ? "shocked" : "sleep"} blanket="#f0e0c8" />
          </g>
        )}
      </World>
      <Hud chapter="УТРО · ИЗБА" time={hm(5 * 60 + 31)} />
    </AbsoluteFill>
  );
};

// ---------- 6. Парное молоко: бабушка ставит кружку; морщишься; просишь ещё ----------
const Milk = (f: number) => {
  const s0 = WF(37) - 3, put = WF(39) - s0, wince = WF(42) - s0, more = WF(44) - s0;
  const KS = 0.34, GS = 0.5, kx = 150;
  if (f < wince - 3) {
    // бабушка идёт к столу с кружкой в руках, потом ставит её перед внуком
    const arrive = Math.max(12, put - 4);
    const walking = f < arrive;
    const gxw = interpolate(f, [0, arrive], [-950, -230], clamp);
    const placing = L(f, arrive, arrive + 10);
    const gy = standY(GS);
    const bob = walking ? sp(f) : 0;
    const carryX = gxw, carryY = gy + 575 * GS + bob;
    const patX = gxw + 470 * GS + 20, patY = gy + 880 * GS - 40;
    const mugX = placing <= 0 ? carryX : interpolate(placing, [0, 0.5, 1], [carryX, patX, kx - 120]);
    const mugY = placing <= 0 ? carryY : interpolate(placing, [0, 0.5, 1], [carryY, patY, 240]);
    const keys: K[] = [[0, -200, -100, 0.6, -1], [wince, -50, -50, 0.72, 1]];
    return (
      <AbsoluteFill>
        <WarmBg c="#6a4222" />
        <World f={f} keys={keys}>
          {(g) => (
            <g>
              <Izba f={g} fire={0.6} />
              <Table />
              <Bench x={300} />
              <AnimeChar id="km" look={BOY} x={kx + 200} y={sitY(BENCH, KS)} s={KS} t={g} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="sleep" gaze={[-0.6, 0.4]} side={-0.4} rim="#ffe0b0" rimW={3} />
              <g transform={`translate(0,${bob})`}><Gran id="gm" look={GRAN} x={gxw} y={gy} s={GS} t={g} legs={{ ph: walking ? g : 0, mode: walking ? "walk" : "stand" }} pose={walking ? "carry" : placing < 0.95 ? "pat" : "down"} expr="smile" gaze={[0.8, 0.5]} side={0.6} rim="#ffe0b0" rimW={3} /></g>
              <Mug x={mugX} y={mugY} s={0.6} />
            </g>
          )}
        </World>
        <Hud chapter="УТРО · ПАРНОЕ МОЛОКО" time={hm(7 * 60 + 10)} />
      </AbsoluteFill>
    );
  }
  // крупно: пьёт и морщится → протягивает пустую кружку (молочные усы)
  const g = f - wince + 3;
  const asking = f > more - 2;
  return (
    <AbsoluteFill>
      <WarmBg c="#6a4222" />
      <Svg>
        <Glow x={540} y={700} r={600} c={WARM.lamp} o={0.2} />
        <g transform={`translate(${asking ? 380 : 540},${interpolate(g, [0, 10], [820, 780], clamp)}) scale(1.25)`}>
          <AnimeChar id="kc" look={BOY} x={0} y={0} s={1} t={g} expr={asking ? "smile" : "hurt"} pose={asking ? "give" : "eat"} gaze={asking ? [0.4, 0] : [0, 0.3]} rim="#ffe0b0" rimW={3} />
          {/* кружка в руке */}
          {asking ? <Mug x={470} y={480} s={1} full={false} /> : <g transform="translate(40,330) rotate(-25)"><Mug x={0} y={0} s={1} /></g>}
          {/* молочные усы */}
          {asking ? <path d="M -70,74 q 35,-20 70,2 q 35,-22 70,-2 q -6,24 -70,24 q -64,0 -70,-24 Z" fill="#ffffff" stroke="#cfcfcf" strokeWidth={4} /> : null}
        </g>
      </Svg>
      <Hud chapter="УТРО · ПАРНОЕ МОЛОКО" time={hm(7 * 60 + 12)} />
    </AbsoluteFill>
  );
};

// ---------- 7. Яблоня: лезешь, рвёшь штаны, ешь зелёные яблоки, болит живот ----------
const Apple = (f: number) => {
  const s0 = WF(48) - 3, tear = WF(53) - s0, eat = WF(56) - s0, ache = WF(59) - s0, end = WF(63) - s0;
  const S = 0.32;
  const climbing = f < tear - 6;
  const cy = interpolate(f, [0, tear - 6], [standY(S), sitY(BRANCH, S) - 20], clamp);
  const keys: K[] = [[0, TREE_X, -300, 0.5, -1], [tear - 6, TREE_X + 300, -500, 0.75, 0], [tear + 10, TREE_X + 300, -450, 1.25, 1], [eat, TREE_X + 300, -480, 1.25, 0], [ache - 4, TREE_X + 320, -500, 1.45, 0], [end, TREE_X + 300, -450, 1.3, -1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#4a7a8a" />
      <World f={f} keys={keys} shake={[tear]}>
        {(g) => {
          const x = climbing ? TREE_X - 40 : TREE_X + 300;
          const y = climbing ? cy : sitY(BRANCH - 30, S);
          return (
            <g>
              <Garden f={g} />
              {climbing ? (
                <AnimeChar id="kt" look={BOY} x={x} y={y} s={S} t={g} legs={{ ph: g * 0.8, mode: "walk" }} pose="trophy" expr="determined" gaze={[0, -0.8]} rim="#ffffff" rimW={3} />
              ) : (
                <g>
                  <AnimeChar id="kt2" look={BOY} x={x} y={y} s={S} t={g} legs={{ ph: 0, mode: "sit" }} pose={g < eat ? "down" : g < ache ? "eat" : "belly"} expr={g < eat ? "shocked" : g < ache ? "joy" : "hurt"} gaze={g < eat ? [0.5, 0.9] : [0, 0.2]} rim="#ffffff" rimW={3} />
                  {/* дырка на штанах у колена */}
                  <g transform={`translate(${x + 135 * S},${y + 1000 * S})`} opacity={L(g, tear - 2, tear + 2)}>
                    <path d="M -40,-20 l 15,10 l 10,-14 l 12,14 l 12,-12 l 10,14 l 14,-8 l -8,34 l -60,4 Z" fill={BOY.skin} stroke={INK} strokeWidth={4} transform={`scale(${S * 2.4})`} />
                  </g>
                  {/* зелёное яблоко у рта */}
                  {g >= eat && g < ache ? <g transform={`translate(${x + 40 * S},${y + 150 * S})`}><circle r={60 * S * 1.6} fill="#9ad04a" stroke={INK} strokeWidth={4} /><path d={`M 0,${-90 * S} l 6,-20`} stroke="#6a4a2e" strokeWidth={5} /><path d={`M ${30 * S},${-70 * S} a 30 30 0 0 1 ${30 * S},${40 * S}`} fill="#fffbe0" /></g> : null}
                  {/* огрызки падают */}
                  {g >= ache ? [0, 1].map((i) => <ellipse key={i} cx={x - 100 + i * 120} cy={FLOOR - 20} rx={20} ry={30} fill="#e8e0a0" stroke={INK} strokeWidth={3} />) : null}
                  {/* живот болит — волны */}
                  {g >= ache ? [0, 1, 2].map((i) => <path key={i} d={`M ${x - 120 + i * 60},${y + 640 * S} q 10,-20 20,0 q 10,20 20,0`} stroke="#7ab83a" strokeWidth={6} fill="none" opacity={0.5 + 0.5 * Math.sin(g / 3 + i)} />) : null}
                </g>
              )}
            </g>
          );
        }}
      </World>
      <Hud chapter="ДЕНЬ · ЯБЛОНЯ" time={hm(13 * 60 + 20)} />
    </AbsoluteFill>
  );
};

// ---------- 8. «Купаешься в речке до синих губ» ----------
const River = (f: number) => {
  const s0 = WF(63) - 3, blue = WF(67) - s0;
  const S = 0.9, kx = 540, ky = 980;
  const b = L(f, blue - 6, blue + 6);
  const shiver = f > blue ? Math.sin(f * 2.5) * 6 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#8ac8e8 0%, #bfe2ee 30%, #6aa848 31%, #5a9a3a 38%)" }} />
      <Svg>
        {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${i * 80},700 q 10,-120 20,-180`} stroke="#4a7a3a" strokeWidth={10} fill="none" />)}
        <g transform={`translate(${kx + shiver},${ky + Math.sin(f / 6) * 10})`}>
          <AnimeChar id="kr" look={BOY} x={0} y={0} s={S} t={f} expr={f > blue ? "sad" : "joy"} pose="trophy" gaze={[0, 0]} rim="#ffffff" rimW={3} />
          {/* синие губы */}
          <ellipse cx={0} cy={96 * S} rx={28} ry={10} fill="#4a5ab8" opacity={b} />
        </g>
        {/* вода поверх тела */}
        <rect x={0} y={1180} width={1080} height={740} fill="#4a8ab8" opacity={0.92} />
        {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M ${-100 + ((i * 180 + f * 3) % 1300)},${1200 + (i % 3) * 120} q 40,-20 80,0 q 40,20 80,0`} stroke="#bfe6f2" strokeWidth={8} fill="none" opacity={0.7} />)}
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={kx - 300 + i * 200} cy={1180 + Math.sin(f / 4 + i) * 10} r={18} fill="#ffffff" opacity={0.6} />)}
        <Glow x={800} y={300} r={500} c="#fff4c0" o={0.3} />
      </Svg>
      <Hud chapter="ДЕНЬ · РЕЧКА" time={hm(15 * 60 + 40)} />
    </AbsoluteFill>
  );
};

// ---------- 9. Вечер: пирожки из печи, целый таз ----------
const Pie: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><ellipse rx={60} ry={30} fill="#d8902e" stroke={INK} strokeWidth={4} /><path d="M -40,-6 q 40,-20 80,0" stroke="#a8641e" strokeWidth={5} fill="none" /></g>
);
const Pies = (f: number) => {
  const s0 = WF(69) - 3, basin = WF(75) - s0, end = WF(77) - s0;
  const GS = 0.5, gx = 450, gy = standY(GS);
  const keys: K[] = [[0, 900, -300, 0.62, 1], [basin - 6, 600, -100, 0.68, 0], [basin + 8, -200, 180, 1.4, -1], [end, -200, 180, 1.55, 0]];
  return (
    <AbsoluteFill>
      <WarmBg c="#6a3a1a" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Izba f={g} fire={1} night={0.4} />
            <Table />
            {/* таз с пирожками на столе */}
            <g transform="translate(-200,250)" opacity={L(g, basin - 20, basin - 10)}>
              <path d="M -280,-10 L 280,-10 L 220,-120 L -220,-120 Z" fill="#c8c8d0" stroke={INK} strokeWidth={7} transform="scale(1,-1) translate(0,20)" />
              {Array.from({ length: 14 }).map((_, i) => <Pie key={i} x={-200 + (i % 5) * 100} y={-40 - Math.floor(i / 5) * 40} s={0.9} />)}
            </g>
            {/* бабушка достаёт противень из печи */}
            <Gran id="gp" look={GRAN} x={gx} y={gy} s={GS} t={g} legs={{ ph: 0, mode: "stand" }} pose="carry" expr="smile" gaze={[-0.4, 0.5]} side={-0.4} rim="#ffd0a0" rimW={3} />
            <g transform={`translate(${gx},${gy + 575 * GS})`}>
              <rect x={-170} y={-14} width={340} height={22} rx={6} fill="#5a5a60" stroke={INK} strokeWidth={5} />
              {[-110, -40, 30, 100].map((px, i) => <Pie key={i} x={px} y={-34} s={0.8} />)}
              {[0, 1, 2].map((i) => <path key={i} d={`M ${-60 + i * 60},-60 q 20,-40 0,-80 q -20,-40 0,-80`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.4} transform={`translate(0,${-((g * 2 + i * 30) % 60)})`} />)}
            </g>
          </g>
        )}
      </World>
      <Hud chapter="ВЕЧЕР · ПИРОЖКИ" time={hm(19 * 60 + 30)} />
    </AbsoluteFill>
  );
};

// ---------- 10. «Ешь, худющий какой» — бабушка протягивает пирожок ----------
const EatPie = (f: number) => (
  <AbsoluteFill>
    <WarmBg c="#6a3a1a" />
    <Svg>
      <Glow x={540} y={700} r={600} c={WARM.lamp} o={0.22} />
      <g transform={`translate(540,${interpolate(f, [0, 20], [800, 760], { ...clamp, easing: EZ })}) scale(1.15)`}>
        <Gran id="ge" look={GRAN} x={0} y={0} s={1} t={f} expr="smile" pose="give" talk={f > 4} gaze={[0.3, 0.4]} headDown={0.3} rim="#ffe0b0" rimW={3} />
        <Pie x={500} y={430} s={1.6} />
      </g>
    </Svg>
    <Hud chapter="ВЕЧЕР · ПИРОЖКИ" time={hm(19 * 60 + 40)} />
  </AbsoluteFill>
);

// ---------- 11. «Ночью гроза. Ты боишься грома» ----------
const Storm = (f: number) => {
  const s0 = WF(80) - 3, z1 = WF(81) - s0, z2 = WF(84) - s0;
  const flash = (z: number) => (f >= z && f < z + 10 ? [1, 0.2, 0.9, 0.1, 0.6, 0.3, 0.2, 0.1, 0.05, 0][f - z] : 0);
  const fl = Math.max(flash(z1), flash(z2));
  const S = 0.36, bx = -600, by = 230;
  const keys: K[] = [[0, -200, -700, 0.9, 0], [z1 + 10, -150, -500, 0.75, 0], [z2 - 6, bx + 120, by - 20, 1.6, 1], [z2 + 40, bx + 120, by - 20, 1.75, 0]];
  return (
    <AbsoluteFill>
      <WarmBg c="#1a1a30" />
      <World f={f} keys={keys} shake={[z2]}>
        {(g) => (
          <g>
            <Izba f={g} fire={0} night={1} herbs={1} />
            {/* молния и дождь в окне */}
            <g transform="translate(-200,-700)">
              <path d="M 60,-320 L -40,-80 L 40,-80 L -60,200" stroke="#ffffff" strokeWidth={14} fill="none" opacity={fl} />
              {Array.from({ length: 30 }).map((_, i) => <line key={i} x1={-280 + (i * 37) % 560} y1={-320 + ((g * 30 + i * 53) % 540)} x2={-300 + (i * 37) % 560} y2={-280 + ((g * 30 + i * 53) % 540)} stroke="#a8c0e8" strokeWidth={4} opacity={0.7} />)}
            </g>
            <BedFrame x={bx - 60} y={by} w={900} />
            <Lying x={bx + 80} y={by + 40} s={S} t={g} look={BOY} expr="shocked" blanket="#f0e0c8" cover={0.6} />
          </g>
        )}
      </World>
      <AbsoluteFill style={{ background: "#dde8ff", opacity: fl * 0.6 }} />
      <Hud chapter="НОЧЬ · ГРОЗА" time={hm(23 * 60 + 10)} />
    </AbsoluteFill>
  );
};

// ---------- 12. Бабушка садится рядом и рассказывает сказку, пока не уснёшь ----------
const Tale = (f: number) => {
  const s0 = WF(85) - 3, sleep = WF(93) - s0, end = WF(95) - s0;
  const S = 0.36, bx = -600, by = 230, GS = 0.46;
  const sit = L(f, 0, 14);
  const keys: K[] = [[0, -200, -100, 0.75, -1], [end * 0.5, -150, -80, 0.85, 0], [end, -280, 0, 1.05, 1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#2a1a14" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Izba f={g} fire={0} night={0.8} />
            <BedFrame x={bx - 60} y={by} w={900} />
            <Lying x={bx + 80} y={by + 40} s={S} t={g} look={BOY} expr={g > sleep ? "sleep" : g > sleep - 40 ? "neutral" : "smile"} blanket="#f0e0c8" cover={0.4} />
            {/* бабушка сидит на краю кровати (сиденье = матрас y≈by+160) */}
            <Gran id="gt" look={GRAN} x={0} y={interpolate(sit, [0, 1], [standY(GS), sitY(by + 160, GS)])} s={GS} t={g} legs={{ ph: 0, mode: sit > 0.5 ? "sit" : "stand" }} pose="desk" expr="smile" talk={g > 12 && g < end - 10} gaze={[-0.9, 0.4]} side={-0.6} rim="#ffe0b0" rimW={3} />
            <Glow x={-200} y={-300} r={700} c={WARM.lamp} o={0.25} />
          </g>
        )}
      </World>
      <Hud chapter="НОЧЬ · СКАЗКА" time={hm(23 * 60 + 30)} />
    </AbsoluteFill>
  );
};

// ---------- 13. «Лето кончается» — листья желтеют и падают ----------
const SummerEnd = (f: number) => {
  const keys: K[] = [[0, TREE_X, -900, 0.6, 0], [70, TREE_X, -700, 0.5, 1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#8a6a3a" />
      <World f={f} keys={keys}>
        {(g) => <Garden f={g} ripe={1} fall={L(g, 0, 20)} />}
      </World>
      <Hud chapter="КОНЕЦ ЛЕТА" time="АВГУСТ" />
    </AbsoluteFill>
  );
};

// ---------- 14. На остановке суёт в сумку пакет пирожков ----------
const Pack = (f: number) => {
  const s0 = WF(97) - 3, give = WF(100) - s0, end = WF(106) - s0;
  const GS = 0.5, KS = 0.34, gx = -1050, kx = -700;
  const put = L(f, give - 4, give + 14);
  const kHandY = standY(KS) + 560 * KS;
  const bagX = interpolate(put, [0, 1], [gx + 470 * GS + 20, kx]), bagY = interpolate(put, [0, 1], [standY(GS) + 880 * GS - 40, kHandY - 10]);
  const keys: K[] = [[0, -900, -250, 0.7, 0], [give - 6, -880, -200, 0.95, 0], [give + 10, -850, -50, 1.3, 1], [end, -850, -50, 1.4, 0]];
  return (
    <AbsoluteFill>
      <WarmBg c="#8a6a4a" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Stop f={g} />
            <Gran id="gk" look={GRAN} x={gx} y={standY(GS)} s={GS} t={g} legs={{ ph: 0, mode: "stand" }} pose={put < 0.95 ? "pat" : "down"} expr="smile" gaze={[0.8, 0.6]} side={0.6} rim="#ffe0b0" rimW={3} />
            <AnimeChar id="kk" look={BOY} x={kx} y={standY(KS)} s={KS} t={g} legs={{ ph: 0, mode: "stand" }} pose="carry" expr="sad" gaze={[-0.8, -0.3]} side={-0.5} rim="#ffe0b0" rimW={3} />
            {/* сумка мальчика в руках */}
            <g transform={`translate(${kx},${kHandY})`}><rect x={-80} y={-20} width={160} height={130} rx={18} fill="#3a6aa8" stroke={INK} strokeWidth={5} /><path d="M -46,-20 q 46,-56 92,0" fill="none" stroke={INK} strokeWidth={6} /></g>
            {/* бумажный пакет с пирожками */}
            <g transform={`translate(${bagX},${bagY}) scale(${1 - 0.25 * put})`}>
              <path d="M -45,-70 L 45,-70 L 55,40 L -55,40 Z" fill="#d8b888" stroke={INK} strokeWidth={5} />
              <Pie x={-14} y={-74} s={0.6} /><Pie x={20} y={-80} s={0.6} />
            </g>
          </g>
        )}
      </World>
      <Hud chapter="АВГУСТ · ОСТАНОВКА" time={hm(11 * 60 + 50)} />
    </AbsoluteFill>
  );
};

// ---------- 15. «И долго машет вслед автобусу» ----------
const Wave = (f: number) => {
  const s0 = WF(106) - 3, end = WF(111) - s0;
  const bx = interpolate(f, [0, end], [-300, 2400], { ...clamp, easing: Easing.in(Easing.quad) });
  const keys: K[] = [[0, -800, -150, 0.6, 0], [end, -1050, -300, 0.95, 1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#8a6a4a" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Stop f={g} />
            <Gran id="gw" look={GRAN} x={-1050} y={standY(0.5)} s={0.5} t={g} legs={{ ph: 0, mode: "stand" }} pose="wave2" expr="smile" gaze={[0.9, 0]} side={0.6} rim="#ffe0b0" rimW={3} />
            <Bus x={bx} f={g} kid={1} kidExpr="sad" hand />
            <Dust x={bx - 760} y={FLOOR - 40} f={g} />
          </g>
        )}
      </World>
      <Hud chapter="АВГУСТ · ОСТАНОВКА" time={hm(12 * 60)} />
    </AbsoluteFill>
  );
};

// ---------- 16. «Ты обещаешь приехать следующим летом» — ладонь на стекле автобуса ----------
const Promised = (f: number) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(#8ac8e8 0%, #d8c060 60%, #b8a080 100%)" }} />
    <Svg>
      {/* бабушка вдали за окном, уменьшается */}
      <g transform={`translate(${260 - f * 2},1180) scale(${0.5 - f * 0.002})`}>
        <Gran id="gfar" look={GRAN} x={0} y={0} s={0.4} t={f} legs={{ ph: 0, mode: "stand" }} pose="wave2" expr="smile" rimW={1} />
      </g>
      {/* стекло и рама */}
      <rect x={0} y={0} width={1080} height={1920} fill="#ffffff" opacity={0.12} />
      <path d="M 0,0 L 1080,0 L 1080,1920 L 0,1920 Z M 90,240 L 990,240 L 990,1500 L 90,1500 Z" fill="#f0d890" fillRule="evenodd" stroke={INK} strokeWidth={10} />
      {/* мальчик спиной к нам? — нет: лицо в отражении стекла */}
      <g opacity={0.55}>
        <AnimeChar id="kp" look={BOY} x={540} y={760} s={1.1} t={f} expr="sad" pose="fist" gaze={[0, 0.5]} rimW={1} rim="#ffffff" />
      </g>
      <path d="M 200,300 L 330,300 L 160,700 Z" fill="#fff" opacity={0.2} />
    </Svg>
    <Hud chapter="АВГУСТ · АВТОБУС" time={hm(12 * 60 + 2)} />
  </AbsoluteFill>
);

// ---------- 17. «Потом была учёба. Работа. Дела» ----------
const Life = (f: number) => {
  const s0 = WF(116) - 3, work = WF(119) - s0, deals = WF(120) - s0;
  const stage = f < work - 3 ? 0 : f < deals - 3 ? 1 : 2;
  const look: Look = stage === 0 ? { ...BOY, adult: true, top: "#3a6a9a", topSh: "#284a72" } : ADULT;
  return (
    <AbsoluteFill>
      <WarmBg c={["#3a3a5a", "#2a3a4a", "#3a2a2a"][stage]} />
      <Svg>
        <g transform={`translate(540,${800}) scale(${1.15 + (f % 30) * 0.003})`}>
          <AnimeChar id={"lf" + stage} look={look} x={0} y={0} s={1} t={f} expr={["focus", "tired", "stern"][stage] as "focus"} pose={["paper", "desk", "phone"][stage] as "paper"} gaze={[0, 0.6]} rim="#ffe0b0" rimW={3} />
          {stage === 0 ? <g transform="translate(0,470)"><rect x={-190} y={-20} width={380} height={260} fill="#f6f2ea" stroke={INK} strokeWidth={7} /><line x1={0} y1={-20} x2={0} y2={240} stroke={INK} strokeWidth={5} />{[0, 1, 2, 3].map((i) => <line key={i} x1={-160} y1={30 + i * 50} x2={-30} y2={30 + i * 50} stroke="#aaa" strokeWidth={6} />)}</g> : null}
          {stage === 1 ? <g transform="translate(0,600)"><rect x={-260} y={-200} width={520} height={330} rx={16} fill="#2a2a34" stroke={INK} strokeWidth={7} /><rect x={-230} y={-170} width={460} height={270} fill="#6ab0e8" opacity={0.8} />{[0, 1, 2].map((i) => <rect key={i} x={-200} y={-140 + i * 70} width={260 + (i * 70) % 140} height={30} fill="#fff" opacity={0.6} />)}</g> : null}
          {stage === 2 ? <g transform="translate(0,540)"><rect x={-70} y={-120} width={140} height={240} rx={20} fill="#1a1a22" stroke={INK} strokeWidth={6} /><rect x={-56} y={-100} width={112} height={190} rx={10} fill="#4a8ac8" />{[0, 1, 2].map((i) => <circle key={i} cx={110 + i * 50} cy={-140 - i * 30} r={20} fill="#e84a4a" opacity={(f + i * 5) % 20 < 10 ? 1 : 0.4} />)}</g> : null}
        </g>
      </Svg>
      <Hud chapter={["ПОТОМ · УЧЁБА", "ПОТОМ · РАБОТА", "ПОТОМ · ДЕЛА"][stage]} time={["2010", "2016", "2023"][stage]} />
    </AbsoluteFill>
  );
};

// ---------- 18. «Прошло двадцать лет» ----------
const Years = (f: number) => {
  const y = Math.round(interpolate(f, [4, 40], [2006, 2026], { ...clamp, easing: Easing.inOut(Easing.cubic) }));
  return (
    <AbsoluteFill>
      <WarmBg c="#3a2a30" />
      <Svg>
        <text x={540} y={1000} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={300} fill="#f6e6c8" opacity={0.9}>{y}</text>
        {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={240 + i * 62} y={1180} width={44} height={16} rx={8} fill={i < (y - 2006) / 2 ? WARM.lamp : "#4a3a3a"} />)}
      </Svg>
      <Hud chapter="ПОТОМ" time={String(y)} />
    </AbsoluteFill>
  );
};

// ---------- 19. «Ты наконец приезжаешь» — взрослый выходит на ту же остановку ----------
const Back = (f: number) => {
  const s0 = WF(124) - 3, end = WF(127) - s0;
  const x = interpolate(f, [10, end], [-700, -150], clamp);
  const walking = f > 10 && f < end;
  const keys: K[] = [[0, -700, -200, 0.55, 0], [end, -300, -150, 0.65, 1]];
  return (
    <AbsoluteFill style={{ filter: "saturate(0.85)" }}>
      <WarmBg c="#8a6a4a" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Stop f={g} grass={0.6} old={1} />
            <g transform={`translate(0,${walking ? sp(g) : 0})`}>
              <AnimeChar id="ab" look={ADULT} x={x} y={standY(0.48)} s={0.48} t={g} legs={{ ph: walking ? g : 0, mode: walking ? "walk" : "stand" }} pose="down" expr="neutral" gaze={[0.8, 0]} side={0.6} rim="#ffe0b0" rimW={3} />
            </g>
          </g>
        )}
      </World>
      <Hud chapter="СЕЙЧАС · ДЕРЕВНЯ" time="ИЮНЬ 2026" />
    </AbsoluteFill>
  );
};

// ---------- 20. «Калитка скрипит так же. Яблоня на месте» ----------
const Gate = (f: number) => {
  const s0 = WF(127) - 3, tree = WF(131) - s0, end = WF(134) - s0;
  const open = L(f, 6, 30);
  const keys: K[] = [[0, -800, -100, 1.0, 0], [tree - 6, -800, -100, 1.05, 0], [tree + 10, TREE_X, -600, 0.5, 1], [end, TREE_X, -650, 0.55, 0]];
  return (
    <AbsoluteFill style={{ filter: "saturate(0.85)" }}>
      <WarmBg c="#4a7a8a" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Garden f={g} grass={0.7} />
            {/* калитка в заборе */}
            <g transform="translate(-1000,-60)">
              <rect x={-20} y={0} width={30} height={700} fill="#7a5a3a" />
              <g transform={`scale(${1 - 0.7 * open},1)`}>
                <rect x={0} y={60} width={400} height={580} fill="#a8845a" stroke={INK} strokeWidth={6} />
                {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={20 + i * 76} y={60} width={50} height={580} fill="#b8946a" stroke={INK} strokeWidth={4} />)}
                <path d="M 0,120 L 400,560" stroke="#8a6a4a" strokeWidth={24} />
              </g>
              {open > 0.05 && open < 0.95 ? [0, 1, 2].map((i) => <path key={i} d={`M ${-40 - i * 30},${120 + i * 20} q -30,30 0,60`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.7} />) : null}
            </g>
            <AnimeChar id="ag" look={ADULT} x={-700} y={standY(0.48)} s={0.48} t={g} legs={{ ph: 0, mode: "stand" }} pose="reach" mirror expr="neutral" gaze={[0.8, 0]} side={0.6} rim="#ffe0b0" rimW={3} />
          </g>
        )}
      </World>
      <Hud chapter="СЕЙЧАС · БАБУШКИН ДВОР" time="ИЮНЬ 2026" />
    </AbsoluteFill>
  );
};

// ---------- 21. «А в доме тихо» — холодная печь, пыль в луче, платок на стуле ----------
const Quiet = (f: number) => {
  const keys: K[] = [[0, 0, -300, 0.5, 0], [110, 500, -150, 0.62, 1]];
  return (
    <AbsoluteFill style={{ filter: "saturate(0.7)" }}>
      <WarmBg c="#3a2a1a" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Izba f={g} fire={0} dust={1} herbs={0} />
            <Table />
            {/* стул, на спинке — бабушкин платок */}
            <g transform="translate(450,0)">
              <rect x={-150} y={-160} width={30} height={800} fill="#6a4222" stroke={INK} strokeWidth={5} />
              <rect x={120} y={-160} width={30} height={800} fill="#6a4222" stroke={INK} strokeWidth={5} />
              <rect x={-150} y={-160} width={300} height={60} fill="#7a4e2a" stroke={INK} strokeWidth={5} />
              <rect x={-170} y={BENCH - 20} width={340} height={44} fill="#7a4e2a" stroke={INK} strokeWidth={6} />
              <path d="M -150,-140 L 150,-140 L 60,140 L -60,140 Z" fill={GRAN.hair} stroke={INK} strokeWidth={5} />
              {[[-90, -110], [0, -100], [90, -110], [-40, -40], [40, -40], [0, 40]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={12} fill="#fff6e8" />)}
            </g>
          </g>
        )}
      </World>
      <Hud chapter="СЕЙЧАС · ДОМ" time="ТИШИНА" />
    </AbsoluteFill>
  );
};

// ---------- 22. «И никто не машет на остановке» — пустая остановка ----------
const Nobody = (f: number) => {
  const s0 = WF(138) - 3, end = WF(144) - s0;
  const keys: K[] = [[0, -1050, -350, 1.0, 0], [end, -900, -150, 0.55, -1]];
  return (
    <AbsoluteFill style={{ filter: "saturate(0.7)" }}>
      <WarmBg c="#6a5a4a" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Stop f={g} grass={1} old={1} />
            {/* взрослый стоит у дороги с сумкой, рядом пусто */}
            <AnimeChar id="an" look={ADULT} x={-500} y={standY(0.48)} s={0.48} t={g} legs={{ ph: 0, mode: "stand" }} pose="down" expr="sad" gaze={[-0.9, 0]} side={-0.6} rim="#ffe0b0" rimW={3} />
          </g>
        )}
      </World>
      <Hud chapter="СЕЙЧАС · ОСТАНОВКА" time="ИЮНЬ 2026" />
    </AbsoluteFill>
  );
};

// ---------- 23. «Если твоя бабушка ещё ждёт — поезжай. Этим летом» — тёплое воспоминание ----------
const Go = (f: number) => {
  const keys: K[] = [[0, -900, -250, 0.6, 0], [130, -1050, -420, 1.1, 1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#8a6a4a" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Stop f={g} />
            <Gran id="gg" look={GRAN} x={-1050} y={standY(0.5)} s={0.5} t={g} legs={{ ph: 0, mode: "stand" }} pose="wave2" expr="joy" gaze={[0.6, 0]} side={0.4} rim="#ffe0b0" rimW={4} />
            <Glow x={-1050} y={-400} r={700} c="#fff0c0" o={0.25} />
          </g>
        )}
      </World>
      <AbsoluteFill style={{ background: "#ffe8c0", opacity: 0.08, mixBlendMode: "screen" }} />
      <Hud chapter="ЭТИМ ЛЕТОМ" time="ПОЕЗЖАЙ" />
    </AbsoluteFill>
  );
};

export const SHOTS: Shot[] = [
  { at: 0, render: Face },
  { at: WF(2) - 3, tr: "zoom", render: BusRide },
  { at: WF(17) - 3, tr: "right", render: Arrive },
  { at: WF(27) - 3, tr: "zoom", render: Smell },
  { at: WF(33) - 3, tr: "up", render: Morning },
  { at: WF(37) - 3, tr: "left", render: Milk },
  { at: WF(48) - 3, tr: "up", render: Apple },
  { at: WF(63) - 3, tr: "down", render: River },
  { at: WF(69) - 3, tr: "right", render: Pies },
  { at: WF(77) - 3, tr: "zoom", render: EatPie },
  { at: WF(80) - 3, tr: "down", render: Storm },
  { at: WF(85) - 3, tr: "left", render: Tale },
  { at: WF(95) - 3, tr: "up", render: SummerEnd },
  { at: WF(97) - 3, tr: "down", render: Pack },
  { at: WF(106) - 3, tr: "right", render: Wave },
  { at: WF(111) - 3, tr: "zoom", render: Promised },
  { at: WF(116) - 3, tr: "up", render: Life },
  { at: WF(121) - 3, tr: "zoom", render: Years },
  { at: WF(124) - 3, tr: "down", render: Back },
  { at: WF(127) - 3, tr: "right", render: Gate },
  { at: WF(134) - 3, tr: "zoom", render: Quiet },
  { at: WF(138) - 3, tr: "left", render: Nobody },
  { at: WF(144) - 3, tr: "zoom", render: Go },
];

export const GrannyFull: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS} end={FULL_END} />
      <WarmFilm f={f} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [FULL_END - 12, FULL_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("granny/voice_ru.mp3")} /></Sequence>
    </AbsoluteFill>
  );
};
void pp;
