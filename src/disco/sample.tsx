// «Мама ждёт с дискотеки» — проба первых ~20 с (до «мигают огни»). Тёплый стиль, только голос.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { AnimeChar, Look, Pose } from "../esport/anime";
import { Edit, Shot, clamp } from "../salary/kit";
import { World, K, Glow, Beam, EZ, Sneaker } from "../salary/v3";
import { W, H, INK, WARM, MOMW, Fonts, WarmBg, WarmFilm, WarmHud, hm } from "../alone/warm";
import { VOICE } from "./voice_ru";

export const FPS = 30, LEAD = 0.25;
export const WF = (i: number) => Math.round((VOICE.words[i].t + LEAD) * FPS);
export const SAMPLE_END = WF(34) - 3;
export const L = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = EZ) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={W} height={H} style={{ position: "absolute" }}>{children}</svg>;
export const MONT = "Montserrat, Arial";
export const FLOOR = 640;
export const standY = (s: number) => FLOOR - 1764 * s;
export const sitY = (seat: number, s: number) => seat - 850 * s;
const pp = (v: number) => Easing.out(Easing.back(v));

// подросток 15 лет: тёмная чёлка, синяя рубашка, джинсы, белые кроссовки
export const TEEN: Look = {
  skin: "#f4ceac", skinSh: "#dca686", hair: "#4a2a1a", hairSh: "#2a160c", hairStyle: "short",
  top: "#3a6a9a", topSh: "#284a72", iris: "#4a2a1a", pants: "#34466e", pantsSh: "#202c4a", shoe: "#f2eee6",
};
export const TEEN_GEL: Look = { ...TEEN, hairStyle: "spiky" };
// мама дома (2000-е): домашняя кофта
export const MOMH: Look = { ...MOMW, top: "#4a8a84", topSh: "#2e625e", pants: "#3a3040", pantsSh: "#22202a", shoe: "#b86a5a" };

// ---------- кухня 2000-х ----------
export const Kitchen: React.FC<{ f: number; night?: number; lamp?: number; clock?: number }> = ({ f, night = 0, lamp = 1, clock = 19 * 60 + 40 }) => {
  const hA = ((clock / 60) % 12) * 30, mA = (clock % 60) * 6;
  return (
    <g>
      {/* стена: плитка снизу, обои сверху */}
      <rect x={-1700} y={-1800} width={3400} height={2500} fill="#c89a62" />
      {Array.from({ length: 120 }).map((_, i) => <rect key={i} x={-1700 + (i % 15) * 230 + 80} y={-1700 + Math.floor(i / 15) * 200} width={16} height={16} rx={4} fill="#a87a4a" opacity={0.35} transform={`rotate(45 ${-1700 + (i % 15) * 230 + 88} ${-1700 + Math.floor(i / 15) * 200 + 8})`} />)}
      <rect x={-1700} y={-200} width={3400} height={840} fill="#e6ddc8" />
      {Array.from({ length: 34 * 6 }).map((_, i) => <rect key={i} x={-1700 + (i % 34) * 100} y={-200 + Math.floor(i / 34) * 140} width={100} height={140} fill="none" stroke="#bdb39c" strokeWidth={3} />)}
      {/* пол — линолеум */}
      <rect x={-1700} y={FLOOR} width={3400} height={1300} fill="#8a6a4a" />
      {Array.from({ length: 18 }).map((_, i) => <line key={i} x1={-1700 + i * 200} y1={FLOOR} x2={-1900 + i * 240} y2={FLOOR + 1300} stroke="#6a4e34" strokeWidth={4} />)}
      {/* окно, за ним вечер/ночь */}
      <g transform="translate(250,-900)">
        <rect x={-330} y={-380} width={660} height={700} fill={night > 0.5 ? "#1a2448" : "#5a6aa8"} stroke={INK} strokeWidth={10} />
        <rect x={-330} y={-60} width={660} height={20} fill="#f0ece4" /><rect x={-10} y={-380} width={20} height={700} fill="#f0ece4" />
        {[[-260, 140, 110], [-120, 60, 190], [60, 120, 130], [200, 30, 220]].map(([x, w, h], i) => <rect key={i} x={x} y={320 - h} width={w} height={h} fill="#22264a" />)}
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-240 + i * 80} y={240 - (i % 3) * 40} width={14} height={18} fill="#ffd070" opacity={0.8} />)}
        <path d="M -380,-420 Q -300,0 -360,360 L -240,360 Q -230,0 -260,-420 Z" fill="#e8b060" stroke={INK} strokeWidth={6} />
        <path d="M 380,-420 Q 300,0 360,360 L 240,360 Q 230,0 260,-420 Z" fill="#e8b060" stroke={INK} strokeWidth={6} />
        <rect x={-380} y={320} width={760} height={40} fill="#f0ece4" stroke={INK} strokeWidth={6} />
      </g>
      {/* настенные часы */}
      <g transform="translate(-700,-1050)">
        <circle r={150} fill="#f6e6c8" stroke={INK} strokeWidth={10} />
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-130} x2={0} y2={-110} stroke={INK} strokeWidth={8} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-70} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${hA})`} />
        <line x1={0} y1={0} x2={0} y2={-110} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${mA})`} />
        <line x1={0} y1={10} x2={0} y2={-120} stroke="#c83a3a" strokeWidth={3} transform={`rotate(${f * 6})`} />
        <circle r={12} fill="#c83a3a" />
      </g>
      {/* холодильник */}
      <g transform="translate(1250,0)">
        <rect x={-260} y={-900} width={520} height={1540} rx={40} fill="#f2f0ea" stroke={INK} strokeWidth={8} />
        <line x1={-260} y1={-380} x2={260} y2={-380} stroke={INK} strokeWidth={6} />
        <rect x={180} y={-700} width={24} height={200} rx={10} fill="#bdbdc4" stroke={INK} strokeWidth={4} />
        <rect x={180} y={-260} width={24} height={240} rx={10} fill="#bdbdc4" stroke={INK} strokeWidth={4} />
        <rect x={-150} y={-720} width={110} height={80} fill="#e8a040" stroke={INK} strokeWidth={4} transform="rotate(-6 -95 -680)" />
      </g>
      {/* мойка-шкафчик и плита */}
      <g transform="translate(760,0)">
        <rect x={-230} y={180} width={460} height={460} fill="#e6e0d4" stroke={INK} strokeWidth={7} />
        <rect x={-210} y={140} width={420} height={50} fill="#d8d2c4" stroke={INK} strokeWidth={6} />
        <circle cx={-100} cy={160} r={44} fill="#3a3a44" /><circle cx={100} cy={160} r={44} fill="#3a3a44" />
        <rect x={-180} y={280} width={360} height={240} rx={14} fill="#2a2a30" stroke={INK} strokeWidth={5} opacity={0.85} />
        <g transform="translate(100,80)">
          <path d="M -70,60 Q -80,-30 0,-40 Q 80,-30 70,60 Z" fill="#c83a3a" stroke={INK} strokeWidth={6} />
          <path d="M 60,0 Q 110,-10 120,-40" fill="none" stroke={INK} strokeWidth={10} />
        </g>
      </g>
      {/* стол с клеёнкой и табуретки */}
      <g transform="translate(-150,0)">
        <rect x={-430} y={280} width={860} height={60} fill="#e8d8b8" stroke={INK} strokeWidth={7} />
        {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={-380 + i * 95} cy={310} r={12} fill="#c84a4a" opacity={0.7} />)}
        <path d="M -430,340 L -440,400 L 440,400 L 430,340 Z" fill="#e0ccaa" stroke={INK} strokeWidth={6} />
        <rect x={-390} y={400} width={30} height={240} fill="#6a4a30" /><rect x={360} y={400} width={30} height={240} fill="#6a4a30" />
        {[-560, 560].map((x, i) => <g key={i}><rect x={x - 110} y={420} width={220} height={36} rx={8} fill="#a8764a" stroke={INK} strokeWidth={6} /><rect x={x - 90} y={456} width={22} height={184} fill="#6a4a30" /><rect x={x + 68} y={456} width={22} height={184} fill="#6a4a30" /></g>)}
      </g>
      {/* дверной проём в коридор (слева) */}
      <g transform="translate(-1250,0)">
        <rect x={-260} y={-900} width={520} height={1540} fill="#3a2418" stroke="#6a4228" strokeWidth={26} />
        <rect x={-240} y={-880} width={480} height={1520} fill="#2a1a10" />
      </g>
      {/* лампа-абажур */}
      <g transform="translate(-150,-1500)">
        <line x1={0} y1={-400} x2={0} y2={0} stroke={INK} strokeWidth={6} />
        <path d="M -200,140 L 200,140 L 110,0 L -110,0 Z" fill="#e8a050" stroke={INK} strokeWidth={7} />
        <Glow x={0} y={160} r={700} c={WARM.lamp} o={0.3 * lamp} />
      </g>
      <Beam x={-150} y={-1360} w={1800} h={2000} c={WARM.lamp} o={0.08 * lamp} />
    </g>
  );
};

/** тарелка с полотенцем в руках (поза carry): hx,hy — середина между кистями в мире */
export const Plate: React.FC<{ x: number; y: number; s: number; wipe: number }> = ({ x, y, s, wipe }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={170} ry={60} fill="#f6f4ee" stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={0} rx={110} ry={36} fill="none" stroke="#7aa0c8" strokeWidth={6} />
    <path d={`M ${-60 + wipe * 70},-40 q 40,-30 90,0 l 20,110 q -50,20 -100,0 Z`} fill="#e8d070" stroke={INK} strokeWidth={6} />
  </g>
);

// ---------- A. «Тебе пятнадцать» ----------
const Face = (f: number) => {
  const k = WF(1);
  const s = interpolate(f, [0, k - 2, k + 16, WF(2)], [3.3, 3.15, 1.4, 1.32], { ...clamp, easing: EZ });
  const y = interpolate(f, [0, k - 2, k + 16], [860, 860, 760], { ...clamp, easing: EZ });
  const n = L(f, k - 2, k + 10);
  return (
    <AbsoluteFill>
      <WarmBg c="#5a3420" />
      <Svg>
        <g opacity={n * 0.09} transform={`translate(540,1180) scale(${1.25 - 0.25 * n})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={900} fill="#ffe8c0">15</text>
        </g>
        <Glow x={540} y={700} r={600} c={WARM.lamp} o={0.18} />
        <AnimeChar id="tf" look={TEEN} x={540} y={y} s={s} t={f + 30} expr={f > k ? "smirk" : "neutral"} gaze={[0.1, 0]} rim="#ffe0b0" rimW={3} />
      </Svg>
      <WarmHud chapter="ВЕЧЕР · КВАРТИРА · 15 ЛЕТ" time={hm(19 * 60 + 40)} />
    </AbsoluteFill>
  );
};

// ---------- B. «Ты впервые отпрашиваешься на дискотеку» — кухня, мама вытирает тарелку ----------
const MOM_X = 300, MOM_S = 0.52, TEEN_X = -1050, TEEN_S = 0.5;
const KitchenPeople: React.FC<{ g: number; wipe: boolean; teenExpr: "smile" | "neutral" | "sad"; teenTalk: boolean; momGaze: [number, number] }> = ({ g, wipe, teenExpr, teenTalk, momGaze }) => {
  const my = standY(MOM_S);
  return (
    <g>
      <AnimeChar id="mk" look={MOMH} x={MOM_X} y={my} s={MOM_S} t={g + 9} legs={{ ph: 0, mode: "stand" }} pose="carry" expr="neutral" gaze={momGaze} side={-0.5} rim="#ffe0b0" rimW={3} />
      <Plate x={MOM_X} y={my + 575 * MOM_S} s={MOM_S * 0.9} wipe={wipe ? Math.sin(g / 4) : 0} />
      <AnimeChar id="tk" look={TEEN} x={TEEN_X} y={standY(TEEN_S)} s={TEEN_S} t={g} legs={{ ph: 0, mode: "stand" }} pose="phone" expr={teenExpr} talk={teenTalk} gaze={[0.9, 0]} side={0.5} rim="#ffe0b0" rimW={3} />
    </g>
  );
};
const Ask = (f: number) => {
  const s0 = WF(2) - 3, end = WF(8) - s0;
  const keys: K[] = [[0, TEEN_X, -260, 1.0, -1], [end * 0.45, TEEN_X + 200, -200, 0.8, 0], [end, -300, -150, 0.42, 1]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Kitchen f={g} clock={19 * 60 + 41} />
            <KitchenPeople g={g} wipe teenExpr="smile" teenTalk={g < WF(8) - s0 - 4} momGaze={[-0.2, 0.5]} />
          </g>
        )}
      </World>
      <WarmHud chapter="ВЕЧЕР · КУХНЯ" time={hm(19 * 60 + 41)} />
    </AbsoluteFill>
  );
};

// ---------- C. «Мама долго молчит» — крупно мама, тикают часы, потом взгляд на сына ----------
const Silent = (f: number) => {
  const s0 = WF(8) - 3, end = WF(11) - s0;
  const my = standY(MOM_S);
  const keys: K[] = [[0, MOM_X, my + 120, 1.35, 1], [end * 0.55, MOM_X - 40, my + 140, 1.55, 0], [end, TEEN_X, -230, 1.2, -1]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Kitchen f={g} clock={19 * 60 + 42} />
            <KitchenPeople g={g} wipe={false} teenExpr="neutral" teenTalk={false} momGaze={[-0.9, 0.1]} />
          </g>
        )}
      </World>
      <WarmHud chapter="ВЕЧЕР · КУХНЯ" time={hm(19 * 60 + 42)} />
    </AbsoluteFill>
  );
};

// ---------- D. «До одиннадцати. И позвони» — мама крупно грозит пальцем ----------
const Says = (f: number) => {
  const s0 = WF(11) - 3, d11 = WF(14) - s0, call = WF(16) - s0;
  return (
    <AbsoluteFill>
      <WarmBg c="#5a3420" />
      <Svg>
        <Glow x={540} y={700} r={600} c={WARM.lamp} o={0.16} />
        <g transform={`translate(540,${interpolate(f, [0, 24], [720, 650], { ...clamp, easing: EZ })}) rotate(6)`}>
          <AnimeChar id="ms" look={MOMH} x={0} y={0} s={1.15} t={f} expr={f > d11 - 6 ? "stern" : "neutral"} pose={f > d11 - 8 ? "wag" : "down"} talk={f > 6} gaze={[0, 0.5]} headDown={0.4} rim="#ffe0b0" rimW={3} />
        </g>
        {/* часы «11:00» */}
        <g transform={`translate(220,430) scale(${L(f, d11 - 4, d11 + 6, 0, 1, pp(2))})`}>
          <circle r={115} fill="#f6e6c8" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-96} x2={0} y2={-82} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
          <line x1={0} y1={0} x2={0} y2={-58} stroke={INK} strokeWidth={12} strokeLinecap="round" transform="rotate(-30)" />
          <line x1={0} y1={0} x2={0} y2={-86} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <circle r={9} fill="#c83a3a" />
        </g>
        {/* дисковый телефон на «позвони» */}
        <g transform={`translate(860,450) scale(${L(f, call - 4, call + 6, 0, 1, pp(2))}) rotate(${Math.sin(f / 1.6) * 5 * (f > call ? 1 : 0)})`}>
          <path d="M -110,60 L -80,-30 L 80,-30 L 110,60 Z" fill="#d83a3a" stroke={INK} strokeWidth={7} />
          <path d="M -120,-40 Q -120,-90 -70,-90 L 70,-90 Q 120,-90 120,-40 L 90,-40 Q 80,-62 50,-62 L -50,-62 Q -80,-62 -90,-40 Z" fill="#d83a3a" stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={20} r={40} fill="#f6f0e4" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={28 * Math.cos(i * 0.8)} cy={20 + 28 * Math.sin(i * 0.8)} r={6} fill={INK} />)}
        </g>
      </Svg>
      <WarmHud chapter="ВЕЧЕР · УСЛОВИЯ" time={hm(19 * 60 + 43)} />
    </AbsoluteFill>
  );
};

// ---------- ванная ----------
const Bathroom: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-1700} y={-1800} width={3400} height={2500} fill="#9ac0c0" />
    {Array.from({ length: 22 * 16 }).map((_, i) => <rect key={i} x={-1700 + (i % 22) * 160} y={-1800 + Math.floor(i / 22) * 160} width={160} height={160} fill="none" stroke="#7aa2a4" strokeWidth={4} />)}
    <rect x={-1700} y={-200} width={3400} height={14} fill="#3a6a8a" />
    <rect x={-1700} y={FLOOR} width={3400} height={1300} fill="#6a8a94" />
    {/* полочка с баночками */}
    <rect x={-900} y={-700} width={500} height={24} fill="#f0ece4" stroke={INK} strokeWidth={5} />
    {[["#e86a5a", 70], ["#5a8ac8", 110], ["#f0d060", 80]].map(([c, h], i) => <rect key={i} x={-860 + i * 150} y={-700 - (h as number)} width={90} height={h as number} rx={14} fill={c as string} stroke={INK} strokeWidth={5} />)}
    {/* лампочка */}
    <circle cx={0} cy={-1500} r={50} fill="#fff2c8" />
    <Glow x={0} y={-1400} r={700} c={WARM.lamp} o={0.25} />
    {void f}
  </g>
);
/** облачко пара/одеколона */
export const Puff: React.FC<{ x: number; y: number; r: number; o: number; c?: string }> = ({ x, y, r, o, c = "#e8f4ff" }) => (
  <g opacity={o}>
    {[[0, 0, 1], [-0.6, 0.2, 0.7], [0.6, 0.15, 0.75], [0.1, -0.45, 0.65]].map(([dx, dy, k], i) => <circle key={i} cx={x + dx * r} cy={y + dy * r} r={r * k} fill={c} style={{ filter: `blur(${r / 6}px)` }} />)}
  </g>
);

// ---------- E. «Брызгаешься папиным одеколоном. Слишком много» ----------
const Cologne = (f: number) => {
  const s0 = WF(17) - 3, much = WF(21) - s0, end = WF(23) - s0;
  const S = 0.62, ty = standY(S);
  const keys: K[] = [[0, 0, ty + 300 * S, 1.5, -1], [much - 4, 0, ty + 250 * S, 1.25, 0], [much + 10, 0, ty + 300 * S, 1.6, 1], [end, 0, ty + 300 * S, 1.75, 0]];
  const sprays = [WF(18) - s0, WF(19) - s0, WF(20) - s0, much - 6, much - 2, much + 2];
  const fog = L(f, much - 2, much + 20);
  return (
    <AbsoluteFill>
      <WarmBg c="#3a5a5a" />
      <World f={f} keys={keys} shake={[much]}>
        {(g) => {
          const hand = [190 * S, ty + 260 * S - 110 * S];
          return (
            <g>
              <Bathroom f={g} />
              <AnimeChar id="tc" look={TEEN} x={0} y={ty} s={S} t={g} legs={{ ph: 0, mode: "stand" }} pose="spray" expr={g > much ? "hurt" : "focus"} gaze={[0.4, 0.3]} side={0.3} rim="#ffffff" rimW={3} />
              {sprays.map((a, i) => {
                const k = g - a;
                if (k < 0 || k > 26) return null;
                return <Puff key={i} x={hand[0] - 70 * S - k * 2} y={hand[1] - 20 + k} r={(30 + k * 5) * S * 2} o={(1 - k / 26) * 0.7} c="#e6f0ff" />;
              })}
              <Puff x={0} y={ty + 380 * S} r={900 * S * fog} o={0.55 * fog} c="#e8f0e0" />
            </g>
          );
        }}
      </World>
      <WarmHud chapter="ВЕЧЕР · ВАННАЯ" time={hm(19 * 60 + 50)} />
    </AbsoluteFill>
  );
};

// ---------- F. «Гель на волосы» — крупно, ладонь по волосам, чёлка встаёт «ёжиком» ----------
const Gel = (f: number) => {
  const s0 = WF(23) - 3, end = WF(26) - s0, up = Math.round(end * 0.45);
  const look = f > up ? TEEN_GEL : TEEN;
  return (
    <AbsoluteFill>
      <WarmBg c="#3a5a5a" />
      <Svg>
        <Glow x={540} y={600} r={600} c="#fff2c8" o={0.2} />
        <g transform={`translate(540,${interpolate(f, [0, end], [800, 760], clamp)}) scale(${interpolate(f, [0, end], [1.25, 1.4], clamp)})`}>
          <AnimeChar id="tg" look={look} x={0} y={0} s={1} t={f} expr={f > up ? "smirk" : "focus"} pose="gel" gaze={[0, -0.4]} rim="#ffffff" rimW={3} />
          {/* банка геля в левой руке */}
          <g transform="translate(-262,720) scale(0.8)">
            <rect x={-90} y={-120} width={180} height={170} rx={30} fill="#4ac0e8" stroke={INK} strokeWidth={7} opacity={0.95} />
            <rect x={-100} y={-150} width={200} height={50} rx={14} fill="#2a4a8a" stroke={INK} strokeWidth={7} />
            <text x={0} y={-10} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={48} fill="#fff">GEL</text>
          </g>
          {f > up ? [0, 1, 2, 3].map((i) => <polygon key={i} points="0,-22 6,-6 22,0 6,6 0,22 -6,6 -22,0 -6,-6" fill="#ffffff" transform={`translate(${-180 + i * 120},${-250 - (i % 2) * 50}) scale(${(0.8 + 0.5 * Math.sin(f / 3 + i)) * L(f, up, up + 6)})`} />) : null}
        </g>
      </Svg>
      <WarmHud chapter="ВЕЧЕР · ВАННАЯ" time={hm(19 * 60 + 52)} />
    </AbsoluteFill>
  );
};

// ---------- G. «Новые кроссовки» — нога встаёт в новый кроссовок, коробка рядом ----------
const Shoes = (f: number) => {
  const s0 = WF(26) - 3, end = WF(28) - s0;
  const step = L(f, 2, 14, 0, 1, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <WarmBg c="#5a3420" />
      <Svg>
        <g transform={`translate(540,960) scale(${interpolate(f, [0, end], [1.0, 1.12], clamp)}) translate(-540,-960)`}>
          <rect x={0} y={1250} width={1080} height={700} fill="#8a5a3a" />
          <path d="M 0,1250 L 1080,1250" stroke={INK} strokeWidth={6} />
          {/* коробка */}
          <g transform="translate(860,1400)">
            <path d="M -170,-130 L 170,-130 L 170,120 L -170,120 Z" fill="#f2a040" stroke={INK} strokeWidth={7} />
            <path d="M -190,-190 L 150,-230 L 200,-140 L -150,-100 Z" fill="#f6b860" stroke={INK} strokeWidth={7} />
            <path d="M -170,-60 L 170,-60" stroke="#fff" strokeWidth={14} opacity={0.8} />
          </g>
          {/* правая нога: штанина сверху, кроссовок на полу */}
          <g transform="translate(330,1430)">
            <rect x={-80} y={-1400} width={170} height={1300} fill={TEEN.pants} stroke={INK} strokeWidth={7} />
            <g transform="translate(20,0)"><Sneaker s={0.9} c="#e84a4a" /></g>
          </g>
          {/* левая нога опускается в кроссовок */}
          <g transform={`translate(600,${1430 - 260 * (1 - step)})`}>
            <rect x={-80} y={-1400} width={170} height={1300} fill={TEEN.pants} stroke={INK} strokeWidth={7} />
            <g transform="translate(20,0)"><Sneaker s={0.9} c="#e84a4a" /></g>
          </g>
          <ellipse cx={620} cy={1450} rx={260 * step} ry={20} fill="#000" opacity={0.25 * step} />
          {[0, 1, 2, 3].map((i) => <polygon key={i} points="0,-22 6,-6 22,0 6,6 0,22 -6,6 -22,0 -6,-6" fill="#fff6d0" transform={`translate(${260 + i * 140},${1300 - (i % 2) * 60}) scale(${(0.9 + 0.5 * Math.sin(f / 3 + i)) * L(f, 12, 18)})`} />)}
        </g>
      </Svg>
      <WarmHud chapter="ВЕЧЕР · ПРИХОЖАЯ" time={hm(20 * 60 + 5)} />
    </AbsoluteFill>
  );
};

// ---------- H. Дискотека: зал, лучи, шар, толпа ----------
export const DCOL = ["#ff4a8a", "#4ae0ff", "#b06aff", "#ffd04a", "#4aff8a"];
export const DiscoHall: React.FC<{ f: number; flash?: number; slow?: number }> = ({ f, flash = 0, slow = 0 }) => {
  const beat = Math.floor(f / 8);
  return (
    <g>
      <rect x={-2000} y={-2200} width={4000} height={3000} fill="#1a0e2a" />
      {/* стена с колоннами и плакатом-гирляндой */}
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-1900 + i * 480} y={-1600} width={120} height={2240} fill="#24163a" />)}
      <rect x={-2000} y={FLOOR} width={4000} height={1300} fill="#140a20" />
      {/* светящийся пол-квадратами */}
      {Array.from({ length: 40 }).map((_, i) => {
        const x = -1800 + (i % 10) * 360, y = FLOOR + 30 + Math.floor(i / 10) * 140;
        const on = random("fl" + i + "-" + beat) > 0.55 && slow < 0.5;
        return <rect key={i} x={x} y={y} width={340} height={120} fill={DCOL[i % 5]} opacity={on ? 0.35 : 0.06} />;
      })}
      {/* колонки */}
      {[-1500, 1500].map((x, i) => (
        <g key={i} transform={`translate(${x},${FLOOR - 520})`}>
          <rect x={-170} y={-200} width={340} height={720} rx={16} fill="#0c0812" stroke="#3a2a4a" strokeWidth={8} />
          {[[0, -60, 110], [0, 280, 140]].map(([cx, cy, r], j) => <g key={j}><circle cx={cx} cy={cy} r={r * (1 + 0.06 * Math.abs(Math.sin(f / 2.2)) * (1 - slow))} fill="#1e1828" stroke="#5a4a6a" strokeWidth={8} /><circle cx={cx} cy={cy} r={r * 0.35} fill="#3a3248" /></g>)}
        </g>
      ))}
      {/* диско-шар */}
      <g transform="translate(0,-1350)">
        <line x1={0} y1={-500} x2={0} y2={-150} stroke="#888" strokeWidth={6} />
        <circle r={150} fill="#c8c8d8" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-130 + (i % 6) * 45} y={-110 + Math.floor(i / 6) * 45} width={38} height={38} fill={random("b" + i + "-" + Math.floor(f / 3)) > 0.6 ? "#ffffff" : "#9a9ab0"} opacity={0.9} transform={`rotate(${f * 2} 0 0)`} clipPath="circle(150px)" />)}
        <Glow x={0} y={0} r={300} c="#ffffff" o={0.25} />
      </g>
      {/* лучи прожекторов */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = Math.sin(f / (14 + i * 3) + i * 1.7) * 38 * (1 - slow * 0.8);
        return <polygon key={i} points="0,0 -90,2400 90,2400" transform={`translate(${-1400 + i * 560},-1700) rotate(${a})`} fill={DCOL[(i + beat) % 5]} opacity={(0.16 + 0.22 * flash * (((beat + i) % 2) ? 1 : 0.2)) * (1 - slow * 0.6)} style={{ filter: "blur(10px)" }} />;
      })}
      {/* блики от шара */}
      {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={((random("sx" + i) * 4000 + f * 9) % 4000) - 2000} cy={random("sy" + i) * 2400 - 1700} r={10} fill="#fff" opacity={0.5} />)}
    </g>
  );
};
const DANCER_LOOKS: Look[] = [
  { ...TEEN, top: "#c84a7a", topSh: "#9a2e5a", hairStyle: "long", hair: "#2a1a12" },
  { ...TEEN, top: "#4a9a5a", topSh: "#2e6a3a", hairStyle: "spiky", hair: "#c89a4a" },
  { ...TEEN, top: "#e8c84a", topSh: "#b8982a", hairStyle: "messy", hair: "#3a2416" },
  { ...TEEN, top: "#7a4ab8", topSh: "#56308a", hairStyle: "long", hair: "#8a4a2a" },
  { ...TEEN, top: "#e86a3a", topSh: "#b84a22", hairStyle: "short", hair: "#1a120c" },
  { ...TEEN, top: "#3ab0c8", topSh: "#22809a", hairStyle: "spiky", hair: "#4a2a1a" },
];
const DPOSES: Pose[] = ["trophy", "fist", "down", "point", "trophy", "salute"];
export const Crowd: React.FC<{ g: number; slow?: number; n?: number; x0?: number }> = ({ g, slow = 0, n = 9, x0 = -1300 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const row = i % 3, s = 0.36 + row * 0.04;
      const x = x0 + i * 300 + (row - 1) * 60;
      const bob = Math.abs(Math.sin((g + i * 5) / (4 + slow * 6))) * 40 * (1 - slow * 0.7);
      const pose = slow > 0.5 ? "down" : DPOSES[(i + Math.floor(g / 12)) % DPOSES.length];
      return <AnimeChar key={i} id={"dc" + i} look={DANCER_LOOKS[i % DANCER_LOOKS.length]} x={x} y={standY(s) + 60 * (2 - row) - bob} s={s} t={g + i * 11} legs={{ ph: 0, mode: "stand" }} pose={pose} expr={i % 2 ? "joy" : "laugh"} gaze={[i % 2 ? 0.5 : -0.5, 0]} side={i % 2 ? 0.4 : -0.4} rim={DCOL[i % 5]} rimW={3} />;
    })}
  </g>
);
const Disco = (f: number) => {
  const s0 = WF(28) - 3, lights = WF(32) - s0, end = SAMPLE_END - s0;
  const keys: K[] = [[0, 0, -1350, 1.3, -2], [Math.round(end * 0.45), 0, -400, 0.55, 2], [end, 0, -200, 0.48, -1]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0a0612" }} />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <DiscoHall f={g} flash={L(g, lights - 2, lights + 4)} />
            <Crowd g={g} />
          </g>
        )}
      </World>
      <AbsoluteFill style={{ background: DCOL[Math.floor(f / 4) % 5], opacity: f > lights ? 0.1 * Math.abs(Math.sin(f / 2)) : 0, mixBlendMode: "screen" }} />
      <WarmHud chapter="ВЕЧЕР · ДИСКОТЕКА" time={hm(20 * 60 + 30)} />
    </AbsoluteFill>
  );
};

export const SHOTS_A: Shot[] = [
  { at: 0, render: Face },
  { at: WF(2) - 3, tr: "zoom", render: Ask },
  { at: WF(8) - 3, tr: "right", render: Silent },
  { at: WF(11) - 3, tr: "down", render: Says },
  { at: WF(17) - 3, tr: "left", render: Cologne },
  { at: WF(23) - 3, tr: "zoom", render: Gel },
  { at: WF(26) - 3, tr: "down", render: Shoes },
  { at: WF(28) - 3, tr: "up", render: Disco },
];

export const DiscoSample: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS_A} end={SAMPLE_END} />
      <WarmFilm f={f} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [SAMPLE_END - 10, SAMPLE_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("disco/voice_ru.mp3")} /></Sequence>
    </AbsoluteFill>
  );
};
