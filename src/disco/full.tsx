// «Мама ждёт с дискотеки» — весь ролик. Первые 20 с — из sample.tsx, дальше сцены ниже. Тёплый стиль, только голос.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { AnimeChar, Look } from "../esport/anime";
import { Edit, Shot, clamp } from "../salary/kit";
import { World, K, Glow, Sneaker } from "../salary/v3";
import { INK, WARM, Fonts, WarmBg, WarmFilm, WarmHud, hm } from "../alone/warm";
import { Hallway } from "../alone/sample";
import { SHOTS_A, WF, L, Svg, MONT, FLOOR, standY, sitY, TEEN, TEEN_GEL, MOMH, Kitchen, DiscoHall, Crowd, DCOL, FPS, LEAD } from "./sample";
import { VOICE } from "./voice_ru";

export const FULL_END = Math.ceil((VOICE.dur + LEAD) * FPS) + 36;
const MONO = "Menlo, monospace";
const pp = (v: number) => Easing.out(Easing.back(v));

const HERO: Look = { ...TEEN_GEL, shoe: "#f2eee6" };
const SOCKS: Look = { ...TEEN_GEL, shoe: "#9a9aa4" };
const GIRL: Look = {
  skin: "#f6d4b6", skinSh: "#e0ae90", hair: "#b8804a", hairSh: "#8a5a2e", hairStyle: "long",
  top: "#f4f0ea", topSh: "#cfc8be", iris: "#5a7a4a", pants: "#3a4a6a", pantsSh: "#26304a", shoe: "#e8e4dc",
};
const ROBE: Look = { ...MOMH, top: "#c87a8a", topSh: "#9a5468", pants: "#c87a8a", pantsSh: "#9a5468", shoe: "#e0c0a0" };
const ADULT: Look = { ...TEEN, adult: true, stubble: true, top: "#5a6a5a", topSh: "#3e4a3e", hairStyle: "short", shoe: "#3a3030" };
const DAUGHTER: Look = { ...GIRL, hair: "#4a2a1a", hairSh: "#2a160c", top: "#9a4ac8", topSh: "#6e2e9a" };

const Hud = WarmHud;
const STOOL_R = 410, SEAT = 420; // правая табуретка у окна на кухне

/** пара медленно танцует: x — центр пары */
const Couple: React.FC<{ id: string; x: number; s: number; g: number; a: Look; b: Look; ea?: "smile" | "joy" | "neutral"; eb?: "smile" | "joy" | "neutral" }> = ({ id, x, s, g, a, b, ea = "smile", eb = "smile" }) => (
  <g transform={`rotate(${Math.sin(g / 14) * 3} ${x} ${FLOOR})`}>
    <AnimeChar id={id + "a"} look={a} x={x - 230 * s} y={standY(s)} s={s} t={g} legs={{ ph: 0, mode: "stand" }} pose="reach" expr={ea} gaze={[0.9, -0.1]} side={0.8} rim="#ffd0e0" rimW={3} />
    <AnimeChar id={id + "b"} look={b} x={x + 230 * s} y={standY(s * 0.96)} s={s * 0.96} t={g + 13} legs={{ ph: 0, mode: "stand" }} pose="reach" mirror expr={eb} gaze={[0.9, -0.2]} side={0.8} rim="#ffd0e0" rimW={3} />
  </g>
);

// ---------- 9. Стоишь у стены, боишься пригласить девочку в белом свитере ----------
const Wall = (f: number) => {
  const s0 = WF(34) - 3, girl = WF(41) - s0;
  const keys: K[] = [[0, -940, -250, 1.0, 0], [girl - 6, -900, -260, 1.0, 0], [girl + 10, 1250, -300, 1.15, 1], [girl + 60, 1250, -300, 1.25, 0]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0a0612" }} />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <DiscoHall f={g} flash={0.6} />
            <Crowd g={g} n={6} x0={-600} />
            {/* герой у колонны, руки скрещены */}
            <AnimeChar id="hw" look={HERO} x={-940} y={standY(0.42)} s={0.42} t={g} legs={{ ph: 0, mode: "stand" }} pose="crossed" expr="sad" gaze={[0.9, 0]} side={0.6} rim="#b06aff" rimW={3} />
            {/* девочка в белом свитере танцует */}
            <AnimeChar id="gw" look={GIRL} x={1250} y={standY(0.4) - Math.abs(Math.sin(g / 5)) * 20} s={0.4} t={g + 5} legs={{ ph: 0, mode: "stand" }} pose={Math.floor(g / 14) % 2 ? "trophy" : "down"} expr="joy" gaze={[-0.6, 0]} side={-0.4} rim="#ffffff" rimW={4} />
            <Glow x={1250} y={-200} r={300} c="#ffffff" o={0.12} />
          </g>
        )}
      </World>
      <Hud chapter="ВЕЧЕР · ДИСКОТЕКА" time={hm(21 * 60 + 10)} />
    </AbsoluteFill>
  );
};

// ---------- 10. Медленный танец — свет мягче, пары качаются; ты подходишь ----------
const Slow = (f: number) => {
  const s0 = WF(45) - 3, go = WF(47) - s0, end = WF(50) - s0;
  const hx = interpolate(f, [go, end], [-1000, -40], clamp);
  const walking = f > go && f < end;
  const keys: K[] = [[0, 0, -600, 0.5, -1], [go, -300, -300, 0.6, 0], [end, 50, -280, 0.85, 1]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0a0612" }} />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <DiscoHall f={g} slow={1} />
            <Glow x={0} y={-200} r={900} c="#ff8ab0" o={0.12} />
            <Couple id="c1" x={-1450} s={0.36} g={g} a={{ ...TEEN, top: "#4a9a5a", topSh: "#2e6a3a", hairStyle: "spiky" }} b={{ ...GIRL, top: "#c84a7a", topSh: "#9a2e5a", hair: "#2a1a12" }} />
            <Couple id="c2" x={1000} s={0.36} g={g + 30} a={{ ...TEEN, top: "#e86a3a", topSh: "#b84a22" }} b={{ ...GIRL, top: "#7a4ab8", topSh: "#56308a", hair: "#8a4a2a" }} />
            <AnimeChar id="gs" look={GIRL} x={250} y={standY(0.4)} s={0.4} t={g + 5} legs={{ ph: 0, mode: "stand" }} pose="down" expr="neutral" gaze={[-0.8, 0]} side={-0.6} rim="#ffffff" rimW={4} />
            <g transform={`translate(0,${walking ? -Math.abs(Math.sin(g / 4)) * 8 : 0})`}>
              <AnimeChar id="hs" look={HERO} x={hx} y={standY(0.42)} s={0.42} t={g} legs={{ ph: walking ? g : 0, mode: walking ? "walk" : "stand" }} pose="down" expr="determined" gaze={[0.9, 0]} side={0.7} rim="#ff8ab0" rimW={3} />
            </g>
          </g>
        )}
      </World>
      <Hud chapter="ВЕЧЕР · МЕДЛЕННЫЙ ТАНЕЦ" time={hm(22 * 60 + 30)} />
    </AbsoluteFill>
  );
};

// ---------- 11. «Она кивает» — крупно, кивок, и вы танцуете ----------
const Nod = (f: number) => {
  const s0 = WF(50) - 3, nod = WF(51) - s0, end = WF(52) - s0;
  const dn = f > nod - 2 && f < nod + 16 ? Math.sin(((f - nod + 2) / 18) * Math.PI) : 0;
  if (f < nod + 18) {
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #4a2040 0%, #12081a 100%)" }} />
        <Svg>
          <Glow x={540} y={700} r={600} c="#ff8ab0" o={0.18} />
          <AnimeChar id="gn" look={GIRL} x={540} y={interpolate(f, [0, nod + 18], [760, 730], clamp)} s={1.3} t={f} expr="smile" gaze={[0, 0.2]} headDown={dn * 1.6} rim="#ffffff" rimW={3} />
        </Svg>
        <Hud chapter="ВЕЧЕР · МЕДЛЕННЫЙ ТАНЕЦ" time={hm(22 * 60 + 31)} />
      </AbsoluteFill>
    );
  }
  const g0 = f - nod - 18;
  const keys: K[] = [[0, 0, -350, 1.2, 0], [Math.max(20, end - nod), 0, -300, 0.9, 2]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0a0612" }} />
      <World f={g0} keys={keys}>
        {(g) => (
          <g>
            <DiscoHall f={g + 200} slow={1} />
            <Glow x={0} y={-300} r={700} c="#ff8ab0" o={0.18} />
            <Couple id="me" x={0} s={0.42} g={g} a={HERO} b={GIRL} ea="joy" />
          </g>
        )}
      </World>
      <Hud chapter="ВЕЧЕР · МЕДЛЕННЫЙ ТАНЕЦ" time={hm(22 * 60 + 32)} />
    </AbsoluteFill>
  );
};

/** большие часы */
const BigClock: React.FC<{ t: number; x?: number; y?: number; s?: number }> = ({ t, x = 540, y = 900, s = 1 }) => {
  const m = t % 60, h = Math.floor(t / 60) % 12;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle r={380} fill="#f6e6c8" stroke={INK} strokeWidth={14} />
      <circle r={330} fill="none" stroke="#c8a070" strokeWidth={6} />
      {Array.from({ length: 12 }).map((_, i) => <text key={i} x={Math.sin((i + 1) * 0.5236) * 280} y={-Math.cos((i + 1) * 0.5236) * 280 + 24} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={64} fill="#3a2010">{i + 1}</text>)}
      <line x1={0} y1={0} x2={0} y2={-160} stroke={INK} strokeWidth={22} strokeLinecap="round" transform={`rotate(${(h + m / 60) * 30})`} />
      <line x1={0} y1={0} x2={0} y2={-250} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${m * 6})`} />
      <circle r={24} fill="#c8302a" stroke={INK} strokeWidth={5} />
    </g>
  );
};

// ---------- 12. «Одиннадцать. Ты не звонишь» — часы 23:00, таксофон на стене, а ты танцуешь ----------
const Eleven = (f: number) => {
  const s0 = WF(52) - 3, nocall = WF(53) - s0;
  if (f < nocall - 3) {
    const t = Math.round(interpolate(f, [0, nocall - 10], [22 * 60 + 50, 23 * 60], clamp));
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3a1a4a 0%, #0a0612 100%)" }} />
        <Svg>
          <BigClock t={t} s={interpolate(f, [0, nocall], [0.9, 1.05], clamp)} />
          <circle cx={540} cy={900} r={420} fill="none" stroke={DCOL[0]} strokeWidth={10} opacity={0.5 + 0.5 * Math.sin(f / 2)} />
        </Svg>
        <Hud chapter="ВЕЧЕР · ПОРА ДОМОЙ" time={hm(t)} />
      </AbsoluteFill>
    );
  }
  const g0 = f - nocall + 3;
  const keys: K[] = [[0, -1150, -500, 1.3, -1], [30, -1050, -450, 1.25, 0], [70, -200, -300, 0.7, 1]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0a0612" }} />
      <World f={g0} keys={keys}>
        {(g) => (
          <g>
            <DiscoHall f={g + 300} flash={0.5} />
            {/* таксофон на колонне */}
            <g transform="translate(-1150,-500)">
              <rect x={-110} y={-200} width={220} height={360} rx={24} fill="#3a6aa8" stroke={INK} strokeWidth={8} />
              <rect x={-80} y={-160} width={160} height={70} rx={8} fill="#a8e0a0" stroke={INK} strokeWidth={5} />
              {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-60 + (i % 3) * 44} y={-60 + Math.floor(i / 3) * 44} width={32} height={32} rx={6} fill="#e8e8f0" stroke={INK} strokeWidth={3} />)}
              <rect x={86} y={-150} width={40} height={210} rx={18} fill="#1a1a22" stroke={INK} strokeWidth={5} />
              <path d="M 106,60 C 140,160 60,200 40,160" fill="none" stroke="#1a1a22" strokeWidth={8} />
            </g>
            <Couple id="mn" x={-100} s={0.42} g={g} a={HERO} b={GIRL} ea="joy" eb="joy" />
          </g>
        )}
      </World>
      <Hud chapter="НОЧЬ · ТЫ НЕ ЗВОНИШЬ" time={hm(23 * 60 + 5)} />
    </AbsoluteFill>
  );
};

// ---------- 13. «Полночь. Час ночи» — стрелки бегут ----------
const Midnight = (f: number) => {
  const s0 = WF(56) - 3, one = WF(57) - s0;
  const t = Math.round(interpolate(f, [0, 10, one - 4, one + 10], [23 * 60 + 30, 24 * 60, 24 * 60 + 20, 25 * 60], { ...clamp, easing: Easing.inOut(Easing.cubic) }));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a2448 0%, #06070e 100%)" }} />
      <Svg>
        {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={random("ms" + i) * 1080} cy={random("my" + i) * 1920} r={2 + random("mr" + i) * 3} fill="#fff" opacity={0.4 + 0.4 * Math.sin(f / 6 + i)} />)}
        <BigClock t={t} s={1 + f * 0.003} />
      </Svg>
      <Hud chapter="НОЧЬ" time={hm(t)} />
    </AbsoluteFill>
  );
};

// ---------- двор у её подъезда ночью ----------
const Yard: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-2000} y={-2400} width={4000} height={3200} fill="#121a36" />
    {Array.from({ length: 50 }).map((_, i) => <circle key={i} cx={random("ys" + i) * 4000 - 2000} cy={-2300 + random("yy" + i) * 900} r={3 + random("yr" + i) * 3} fill="#fff" opacity={0.3 + 0.3 * Math.sin(f / 7 + i)} />)}
    {/* панельный дом */}
    <rect x={-1700} y={-1500} width={3400} height={2140} fill="#3a3a52" />
    {Array.from({ length: 48 }).map((_, i) => {
      const x = -1600 + (i % 12) * 270, y = -1400 + Math.floor(i / 12) * 300;
      return <rect key={i} x={x} y={y} width={150} height={170} fill={random("w" + i) > 0.82 ? "#ffd070" : "#1e2034"} stroke="#2a2a3e" strokeWidth={6} />;
    })}
    <rect x={-1700} y={FLOOR} width={3400} height={1300} fill="#2a2a34" />
    <rect x={-1700} y={FLOOR} width={3400} height={60} fill="#4a4a58" />
    {/* подъезд: дверь, козырёк, лампа */}
    <g transform="translate(600,0)">
      <rect x={-300} y={-120} width={600} height={40} fill="#5a5a6a" stroke={INK} strokeWidth={6} />
      <rect x={-200} y={-80} width={400} height={720} fill="#3a5a4a" stroke={INK} strokeWidth={8} />
      <rect x={-180} y={-60} width={360} height={260} fill="#a8c8b8" opacity={0.3} />
      <circle cx={150} cy={300} r={16} fill="#c8c8c8" />
      <circle cx={0} cy={-160} r={34} fill="#fff2c0" />
      <Glow x={0} y={-100} r={520} c={WARM.lamp} o={0.32} />
    </g>
    {/* лавочка */}
    <g transform="translate(-350,0)">
      <rect x={-380} y={SEAT_B - 10} width={760} height={50} rx={10} fill="#a8764a" stroke={INK} strokeWidth={7} />
      <rect x={-380} y={SEAT_B - 170} width={760} height={46} rx={10} fill="#a8764a" stroke={INK} strokeWidth={7} />
      <rect x={-340} y={SEAT_B + 40} width={30} height={FLOOR - SEAT_B - 40} fill="#3a2a20" /><rect x={310} y={SEAT_B + 40} width={30} height={FLOOR - SEAT_B - 40} fill="#3a2a20" />
    </g>
  </g>
);
const SEAT_B = 400;

// ---------- 14. «Вы сидите на лавочке у её подъезда и молчите» ----------
const Bench = (f: number) => {
  const s0 = WF(59) - 3, end = WF(68) - s0;
  const S = 0.42;
  const keys: K[] = [[0, -350, -1200, 0.5, -1], [40, -350, -150, 0.5, 0], [end, -350, -80, 0.72, 1]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#06070e" }} />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Yard f={g} />
            <AnimeChar id="hb" look={HERO} x={-520} y={sitY(SEAT_B, S)} s={S} t={g} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="smile" gaze={[0.5, 0.6]} side={0.4} blink rim="#ffe0b0" rimW={3} />
            <AnimeChar id="gb" look={GIRL} x={-180} y={sitY(SEAT_B, S * 0.96)} s={S * 0.96} t={g + 20} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="smile" gaze={[-0.5, 0.6]} side={-0.4} rim="#ffe0b0" rimW={3} />
          </g>
        )}
      </World>
      <Hud chapter="НОЧЬ · ЕЁ ПОДЪЕЗД" time={hm(1 * 60 + 20)} />
    </AbsoluteFill>
  );
};

// ---------- 15. «Два часа» — опомнился ----------
const Two = (f: number) => {
  const s0 = WF(68) - 3;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a2448 0%, #06070e 100%)" }} />
      <Svg>
        <Glow x={540} y={800} r={600} c={WARM.lamp} o={0.12} />
        <AnimeChar id="ht" look={HERO} x={540} y={interpolate(f, [0, 10], [840, 800], { ...clamp, easing: EZE })} s={1.2} t={f} expr={f > 6 ? "shocked" : "smile"} gaze={[0.3, -0.3]} rim="#ffe0b0" rimW={3} />
        <g transform={`translate(830,420) scale(${L(f, 2, 12, 0, 0.42, pp(2))})`}><BigClock t={2 * 60} x={0} y={0} /></g>
      </Svg>
      <Hud chapter="НОЧЬ · ДВА ЧАСА" time={hm(2 * 60)} />
      {void s0}
    </AbsoluteFill>
  );
};
const EZE = Easing.out(Easing.cubic);

// ---------- ночная улица ----------
const Street: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-2000} y={-2400} width={9000} height={3200} fill="#101830" />
    {Array.from({ length: 22 }).map((_, i) => {
      const x = -1800 + i * 380, h = 900 + random("sh" + i) * 900;
      return (
        <g key={i}>
          <rect x={x} y={FLOOR - h} width={340} height={h} fill={i % 2 ? "#2a2a44" : "#24243a"} stroke="#1a1a2a" strokeWidth={6} />
          {Array.from({ length: Math.floor(h / 160) * 2 }).map((_, j) => <rect key={j} x={x + 50 + (j % 2) * 150} y={FLOOR - h + 60 + Math.floor(j / 2) * 160} width={90} height={100} fill={random("sw" + i + "-" + j) > 0.85 ? "#ffd070" : "#161828"} />)}
        </g>
      );
    })}
    <rect x={-2000} y={FLOOR} width={9000} height={1300} fill="#2a2a34" />
    <rect x={-2000} y={FLOOR + 160} width={9000} height={20} fill="#4a4a58" />
    {Array.from({ length: 10 }).map((_, i) => (
      <g key={i} transform={`translate(${-1500 + i * 800},0)`}>
        <rect x={-10} y={-700} width={20} height={1340} fill="#1a1a24" />
        <path d="M 0,-700 q 80,-40 140,0" stroke="#1a1a24" strokeWidth={14} fill="none" />
        <circle cx={140} cy={-680} r={24} fill="#fff2c0" />
        <Glow x={140} y={-600} r={380} c={WARM.lamp} o={0.25} />
      </g>
    ))}
    {void f}
  </g>
);

// ---------- 16. «Ты бежишь домой через весь район» ----------
const Run = (f: number) => {
  const s0 = WF(70) - 3, end = WF(76) - s0;
  const x = interpolate(f, [0, end], [-1300, 2000], clamp);
  const keys: K[] = [[0, -1100, -150, 0.6, 1], [end, 1900, -200, 0.55, -1]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#06070e" }} />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Street f={g} />
            <g transform={`translate(0,${-Math.abs(Math.sin(g / 2.6)) * 22})`}>
              <AnimeChar id="hr" look={HERO} x={x} y={standY(0.4)} s={0.4} t={g} legs={{ ph: g * 1.6, mode: "run" }} pose="run" expr="shocked" gaze={[0.8, 0]} side={0.8} rim="#ffe0b0" rimW={3} />
            </g>
          </g>
        )}
      </World>
      <Hud chapter="НОЧЬ · БЕГОМ ДОМОЙ" time={hm(2 * 60 + 6)} />
    </AbsoluteFill>
  );
};

// ---------- 17. «Тихо поворачиваешь ключ» ----------
const Key = (f: number) => {
  const s0 = WF(76) - 3, turn = WF(78) - s0;
  const lock = L(f, turn - 10, turn + 10, 1, 0);
  const keys: K[] = [[0, 1000, 200, 1.4, 0], [turn + 20, 1110, 390, 2.8, 0]];
  return (
    <AbsoluteFill style={{ filter: "brightness(0.55) saturate(0.8)" }}>
      <WarmBg c="#2a1a14" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Hallway f={g} door={0} lock={lock} />
            {/* ключ в замке поворачивается вместе с язычком */}
            <g transform={`translate(1110,390) rotate(${lock * 90})`}>
              <rect x={-8} y={-110} width={16} height={90} fill="#d8d8e0" stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={-140} r={36} fill="#d8b060" stroke={INK} strokeWidth={5} />
              <circle cx={0} cy={-140} r={12} fill="#2a1a10" />
            </g>
          </g>
        )}
      </World>
      <Hud chapter="НОЧЬ · ПРИХОЖАЯ" time={hm(2 * 60 + 20)} />
    </AbsoluteFill>
  );
};

// ---------- 18. «Снимаешь кроссовки, чтобы не шуметь» — в носках, кроссовки в руках, на цыпочках ----------
const Socks = (f: number) => {
  const s0 = WF(79) - 3, end = WF(84) - s0, take = Math.round(end * 0.3);
  const S = 0.36;
  const x = interpolate(f, [take, end], [700, 0], clamp);
  const walking = f > take;
  const keys: K[] = [[0, 700, 300, 1.0, 0], [take, 650, 150, 0.8, 0], [end, 0, 120, 0.7, -1]];
  const hy = standY(S) + 560 * S;
  return (
    <AbsoluteFill style={{ filter: "brightness(0.6) saturate(0.85)" }}>
      <WarmBg c="#2a1a14" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Hallway f={g} door={0} lock={1} />
            <g transform={`translate(0,${walking ? -Math.abs(Math.sin(g / 6)) * 10 : 0})`}>
              <AnimeChar id="hk" look={walking ? SOCKS : HERO} x={x} y={standY(S)} s={S} t={g} legs={{ ph: walking ? g * 0.55 : 0, mode: walking ? "walk" : "stand" }} pose="carry" mirror={walking} expr="sneak" gaze={[0.6, 0]} side={0.5} rim="#ffe0b0" rimW={3} />
              {walking ? (
                <g>
                  <g transform={`translate(${x - 80 * S},${hy + 30})`}><Sneaker s={0.2} c="#e84a4a" /></g>
                  <g transform={`translate(${x + 80 * S},${hy + 40})`}><Sneaker s={0.2} c="#e84a4a" /></g>
                </g>
              ) : null}
            </g>
          </g>
        )}
      </World>
      <Hud chapter="НОЧЬ · НА ЦЫПОЧКАХ" time={hm(2 * 60 + 21)} />
    </AbsoluteFill>
  );
};

// ---------- 19. «А на кухне горит свет» — тёмный коридор, щель света из кухни ----------
const KLight = (f: number) => {
  const s0 = WF(84) - 3, on = WF(88) - s0;
  const light = L(f, on - 8, on + 4);
  const S = 0.36;
  const keys: K[] = [[0, -200, 0, 0.6, 0], [on + 30, 300, -100, 0.8, 1]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#06050a" }} />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <rect x={-2000} y={-2000} width={4000} height={2640} fill="#1a120e" />
            <rect x={-2000} y={FLOOR} width={4000} height={1300} fill="#120c08" />
            {/* дверь на кухню приоткрыта */}
            <g transform="translate(700,0)">
              <rect x={-280} y={-900} width={560} height={1540} fill="#0c0806" stroke="#2a1a10" strokeWidth={20} />
              <rect x={-260} y={-880} width={140 + 40 * light} height={1520} fill="#ffd890" opacity={0.15 + 0.85 * light} />
              <polygon points={`-260,640 ${-120 + 40 * light},640 ${-500},1300 -1400,1300`} fill="#ffd890" opacity={0.5 * light} style={{ filter: "blur(6px)" }} />
              <Glow x={-200} y={-100} r={600} c={WARM.lamp} o={0.25 * light} />
            </g>
            <AnimeChar id="hl" look={SOCKS} x={-150} y={standY(S)} s={S} t={g} legs={{ ph: 0, mode: "stand" }} pose="carry" expr={f > on ? "shocked" : "sneak"} gaze={[0.9, 0]} side={0.7} rim={light > 0.5 ? "#ffd890" : "#4a3a30"} rimW={3} />
            <g transform={`translate(${-150 - 80 * S},${standY(S) + 590 * S})`}><Sneaker s={0.2} c="#e84a4a" /></g>
          </g>
        )}
      </World>
      <Hud chapter="НОЧЬ · КОРИДОР" time={hm(2 * 60 + 22)} />
    </AbsoluteFill>
  );
};

// ---------- 20. «Мама сидит у окна в халате. На столе остывший чай» ----------
const Cup: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={120} ry={26} fill="#e8e0d0" stroke={INK} strokeWidth={6} />
    <path d="M -70,-110 L 70,-110 L 56,-6 L -56,-6 Z" fill="#f6f2ea" stroke={INK} strokeWidth={7} />
    <path d="M 66,-90 C 120,-90 120,-30 60,-30" fill="none" stroke={INK} strokeWidth={10} />
    <ellipse cx={0} cy={-104} rx={60} ry={10} fill="#8a4a1a" />
    <line x1={-20} y1={-106} x2={-90} y2={-200} stroke="#bdbdc4" strokeWidth={8} />
  </g>
);
const MomWin = (f: number) => {
  const s0 = WF(89) - 3, tea = WF(95) - s0;
  const S = 0.48;
  if (f < tea - 3) {
    const keys: K[] = [[0, 0, -400, 0.45, 0], [tea, STOOL_R - 40, -250, 0.75, 1]];
    return (
      <AbsoluteFill>
        <WarmBg c="#2a1a14" />
        <World f={f} keys={keys}>
          {(g) => (
            <g>
              <Kitchen f={g} night={1} lamp={0.75} clock={2 * 60 + 22} />
              <Cup x={150} y={278} s={0.35} />
              <AnimeChar id="mw" look={ROBE} x={STOOL_R} y={sitY(SEAT, S)} s={S} t={g} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="tired" gaze={[-0.4, -0.8]} side={-0.5} rim="#ffe0b0" rimW={3} />
            </g>
          )}
        </World>
        <Hud chapter="НОЧЬ · КУХНЯ" time={hm(2 * 60 + 22)} />
      </AbsoluteFill>
    );
  }
  const g = f - tea;
  return (
    <AbsoluteFill>
      <WarmBg c="#3a2418" />
      <Svg>
        <rect x={0} y={1180} width={1080} height={740} fill="#e8d8b8" />
        {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={60 + (i % 6) * 190} cy={1300 + Math.floor(i / 6) * 260} r={30} fill="#c84a4a" opacity={0.6} />)}
        <g transform={`translate(540,960) scale(${1 + g * 0.004}) translate(-540,-960)`}>
          <Cup x={540} y={1300} s={2.6} />
          {/* последняя тонкая струйка пара гаснет — чай остыл */}
          <path d={`M 540,980 c 30,-60 -30,-120 0,-${180 + g}`} stroke="#fff" strokeWidth={8} fill="none" opacity={Math.max(0, 0.35 - g * 0.02)} />
        </g>
        <Glow x={540} y={700} r={600} c={WARM.lamp} o={0.12} />
      </Svg>
      <Hud chapter="НОЧЬ · КУХНЯ" time={hm(2 * 60 + 22)} />
    </AbsoluteFill>
  );
};

// ---------- 21. «Я не ждала. Просто не спалось» — крупно мама ----------
const NotWait = (f: number) => {
  const s0 = WF(99) - 3, end = WF(107) - s0, look = WF(104) - s0;
  return (
    <AbsoluteFill>
      <WarmBg c="#3a2418" />
      <Svg>
        <Glow x={540} y={500} r={700} c={WARM.lamp} o={0.2} />
        <g transform={`translate(540,${interpolate(f, [0, end], [780, 740], clamp)}) scale(${interpolate(f, [0, end], [1.15, 1.3], clamp)})`}>
          <AnimeChar id="mt" look={ROBE} x={0} y={0} s={1} t={f} pose="desk" expr={f < look ? "smile" : "tired"} talk={f > 4 && f < end - 10} gaze={f < look ? [0.2, 0.1] : [-0.8, -0.2]} rim="#ffe0b0" rimW={3} />
        </g>
      </Svg>
      <Hud chapter="НОЧЬ · КУХНЯ" time={hm(2 * 60 + 23)} />
    </AbsoluteFill>
  );
};

// ---------- 22. «Ставит тебе тарелку с ужином. И уходит спать. Ни слова» ----------
const Dinner = (f: number) => {
  const s0 = WF(107) - 3, put = WF(110) - s0, leave = WF(112) - s0, end = WF(117) - s0;
  const MS = 0.52, MX0 = 30, HS = 0.45;
  const placing = L(f, 6, put);
  const mx = f < leave ? MX0 : interpolate(f, [leave, leave + 60], [MX0, -1250], clamp);
  const mWalk = f > leave && mx > -1240;
  const my = standY(MS);
  const carryY = my + 575 * MS, tableY = 272;
  const plateX = MX0 + 230 * MS + 30, plateY = carryY + (tableY - carryY) * placing;
  const keys: K[] = [[0, 150, -100, 0.65, 0], [leave, 100, -100, 0.62, 0], [leave + 60, -200, -150, 0.6, -1], [end, 300, -50, 0.95, 1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#2a1a14" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Kitchen f={g} night={1} lamp={0.8} clock={2 * 60 + 24} />
            <Cup x={150} y={278} s={0.35} />
            {/* ты сидишь на табуретке у окна */}
            <AnimeChar id="hd" look={SOCKS} x={STOOL_R} y={sitY(SEAT, HS)} s={HS} t={g} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="neutral" gaze={f < leave + 30 ? [-0.8, -0.3] : [-0.2, 0.8]} side={-0.4} rim="#ffe0b0" rimW={3} />
            {/* мама: несёт тарелку, ставит на стол, уходит */}
            {mx > -1240 ? (
              <g opacity={interpolate(mx, [-1240, -1100], [0, 1], clamp)}>
                <g transform={`translate(0,${mWalk ? -Math.abs(Math.sin(g / 4)) * 8 : 0})`}>
                  <AnimeChar id="md" look={ROBE} x={mx} y={my} s={MS} t={g + 7} legs={{ ph: mWalk ? g : 0, mode: mWalk ? "walk" : "stand" }} pose={f < put + 4 ? (placing > 0.3 ? "pat" : "carry") : "down"} mirror={mWalk} expr="tired" gaze={[0.6, 0.6]} side={0.4} rim="#ffe0b0" rimW={3} />
                </g>
              </g>
            ) : null}
            {/* тарелка с ужином */}
            <g transform={`translate(${f < put ? MX0 + (plateX - MX0) * Math.min(1, placing * 1.5) : plateX},${f < put ? plateY : tableY})`}>
              <ellipse cx={0} cy={0} rx={100} ry={24} fill="#f6f4ee" stroke={INK} strokeWidth={6} />
              <ellipse cx={-20} cy={-14} rx={46} ry={16} fill="#f0d070" />
              <path d="M 10,-12 q 30,-30 60,-4" stroke="#c87a4a" strokeWidth={18} strokeLinecap="round" fill="none" />
              <circle cx={-40} cy={-20} r={10} fill="#5aa05a" />
            </g>
          </g>
        )}
      </World>
      <Hud chapter="НОЧЬ · КУХНЯ" time={hm(2 * 60 + 24)} />
    </AbsoluteFill>
  );
};

// ---------- 23. «Ты тогда не понял почему» — ешь один, смотришь на дверь ----------
const Eat = (f: number) => {
  const s0 = WF(117) - 3, end = WF(122) - s0;
  const HS = 0.45;
  const keys: K[] = [[0, STOOL_R - 50, -150, 1.4, 0], [end, STOOL_R - 200, -250, 0.9, 1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#2a1a14" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Kitchen f={g} night={1} lamp={0.7} clock={2 * 60 + 30} />
            <Cup x={150} y={278} s={0.35} />
            <AnimeChar id="he" look={SOCKS} x={STOOL_R} y={sitY(SEAT, HS)} s={HS} t={g} legs={{ ph: 0, mode: "sit" }} pose="stir" mirror expr="sad" gaze={[0.9, 0.2]} side={0.5} rim="#ffe0b0" rimW={3} />
            <g transform={`translate(${STOOL_R - 170},272)`}>
              <ellipse cx={0} cy={0} rx={100} ry={24} fill="#f6f4ee" stroke={INK} strokeWidth={6} />
              <ellipse cx={-20} cy={-12} rx={36} ry={12} fill="#f0d070" />
            </g>
          </g>
        )}
      </World>
      <Hud chapter="НОЧЬ · КУХНЯ" time={hm(2 * 60 + 30)} />
    </AbsoluteFill>
  );
};

// ---------- 24. «Прошло двадцать лет» ----------
const Years = (f: number) => {
  const y = Math.round(interpolate(f, [6, 50], [2006, 2026], { ...clamp, easing: Easing.inOut(Easing.cubic) }));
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

// ---------- 25. «Сегодня твоя дочь впервые ушла на дискотеку» ----------
const Daughter = (f: number) => {
  const s0 = WF(125) - 3, end = WF(132) - s0;
  const door = interpolate(f, [10, 30, end - 40, end - 16], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const dx = interpolate(f, [24, end - 44], [300, 900], clamp);
  const dGone = L(f, end - 50, end - 40);
  const dWalk = f > 24 && f < end - 44;
  const keys: K[] = [[0, 0, -100, 0.62, 0], [end, 400, -50, 0.7, 1]];
  return (
    <AbsoluteFill>
      <WarmBg />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Hallway f={g} door={door} lock={0} />
            <AnimeChar id="ad" look={ADULT} x={-150} y={standY(0.5)} s={0.5} t={g} legs={{ ph: 0, mode: "stand" }} pose={f > 20 && f < end - 30 ? "fist" : "down"} expr="smile" gaze={[0.8, 0]} side={0.5} rim="#ffe0b0" rimW={3} />
            <g opacity={1 - dGone}>
              <g transform={`translate(0,${dWalk ? -Math.abs(Math.sin(g / 4)) * 8 : 0})`}>
                <AnimeChar id="dd" look={DAUGHTER} x={dx} y={standY(0.42)} s={0.42} t={g + 3} legs={{ ph: dWalk ? g : 0, mode: dWalk ? "walk" : "stand" }} pose="down" expr="joy" gaze={[-0.6, 0]} side={0.5} rim="#ffe0b0" rimW={3} />
              </g>
            </g>
          </g>
        )}
      </World>
      <Hud chapter="СЕЙЧАС · ПРИХОЖАЯ" time={hm(20 * 60)} />
    </AbsoluteFill>
  );
};

// ---------- 26. «Час ночи» ----------
const One = (f: number) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a2448 0%, #06070e 100%)" }} />
    <Svg><BigClock t={Math.round(interpolate(f, [0, 20], [24 * 60 + 40, 25 * 60], { ...clamp, easing: EZE }))} s={1 + f * 0.004} /></Svg>
    <Hud chapter="СЕЙЧАС · НОЧЬ" time={hm(1 * 60)} />
  </AbsoluteFill>
);

// ---------- 27. «Ты сидишь на кухне» — то же окно, та же табуретка ----------
const MUG: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-60} y={-90} width={120} height={120} rx={14} fill="#4a8ac8" stroke={INK} strokeWidth={7} />
    <path d="M 58,-60 C 110,-60 110,0 58,0" fill="none" stroke={INK} strokeWidth={12} />
  </g>
);
const AdultSit = (f: number) => {
  const s0 = WF(134) - 3, end = WF(138) - s0;
  const S = 0.5, y = sitY(SEAT, S);
  const keys: K[] = [[0, -100, -350, 0.5, -1], [end, STOOL_R - 60, -250, 0.85, 1]];
  return (
    <AbsoluteFill>
      <WarmBg c="#2a1a14" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Kitchen f={g} night={1} lamp={0.75} clock={1 * 60} />
            <AnimeChar id="as" look={ADULT} x={STOOL_R} y={y} s={S} t={g} legs={{ ph: 0, mode: "sit" }} pose="phone" expr="neutral" gaze={[-0.4, -0.8]} side={-0.5} rim="#ffe0b0" rimW={3} />
            <MUG x={STOOL_R} y={y + 590 * S} s={S * 0.8} />
          </g>
        )}
      </World>
      <Hud chapter="СЕЙЧАС · КУХНЯ" time={hm(1 * 60 + 2)} />
    </AbsoluteFill>
  );
};

// ---------- 28. «И делаешь вид, что просто не спится» — крупно, улыбка понимания ----------
const Pretend = (f: number) => {
  const s0 = WF(138) - 3, end = WF(145) - s0, smile = WF(142) - s0;
  return (
    <AbsoluteFill>
      <WarmBg c="#3a2418" />
      <Svg>
        <Glow x={540} y={500} r={700} c={WARM.lamp} o={0.2} />
        <g transform={`translate(540,${interpolate(f, [0, end], [780, 740], clamp)}) scale(${interpolate(f, [0, end], [1.15, 1.32], clamp)})`}>
          <AnimeChar id="ap" look={ADULT} x={0} y={0} s={1} t={f} pose="phone" expr={f > smile ? "smile" : "tired"} gaze={f > smile ? [0, 0.1] : [-0.8, -0.3]} rim="#ffe0b0" rimW={3} />
          <MUG x={0} y={590} s={0.9} />
        </g>
      </Svg>
      <Hud chapter="СЕЙЧАС · КУХНЯ" time={hm(1 * 60 + 5)} />
    </AbsoluteFill>
  );
};

// ---------- 29. «Позвони маме. Скажи, что ты наконец понял» ----------
const Call = (f: number) => {
  const s0 = WF(145) - 3, press = WF(147) - s0;
  const calling = f > press;
  return (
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
          {calling ? <text x={0} y={60} textAnchor="middle" fontFamily={MONO} fontSize={44} fill="#d8c0a0">{"вызов" + ".".repeat(1 + (Math.floor(f / 8) % 3))}</text> : null}
          <g transform={`translate(0,380) scale(${calling ? 1 - 0.1 * L(f, press, press + 4) + 0.1 * L(f, press + 4, press + 10) : 1 + 0.06 * Math.sin(f / 4)})`}>
            <circle r={110} fill="#4ac07a" />
            <circle r={110 + ((f * 3) % 60)} fill="none" stroke="#4ac07a" strokeWidth={6} opacity={1 - ((f * 3) % 60) / 60} />
            <path d="M -40,-30 C -40,10 -10,40 30,40 L 40,20 L 15,5 L 0,15 C -15,5 -25,-5 -30,-15 L -20,-30 L -35,-55 Z" fill="#fff" />
          </g>
          {/* палец нажимает кнопку */}
          <g transform={`translate(${interpolate(f, [press - 14, press], [260, 30], { ...clamp, easing: EZE })},${interpolate(f, [press - 14, press], [800, 440], { ...clamp, easing: EZE })}) rotate(-20)`} opacity={L(f, press - 16, press - 10) * (1 - L(f, press + 14, press + 24))}>
            <rect x={-46} y={0} width={92} height={400} rx={46} fill={ADULT.skin} stroke={INK} strokeWidth={6} />
            <ellipse cx={0} cy={30} rx={30} ry={20} fill="#f8e0d0" />
          </g>
        </g>
      </Svg>
      <Hud chapter="СЕЙЧАС · ТЫ" time="ПОЗВОНИ" />
    </AbsoluteFill>
  );
};

export const SHOTS_FULL: Shot[] = [
  ...SHOTS_A,
  { at: WF(34) - 3, tr: "left", render: Wall },
  { at: WF(45) - 3, tr: "up", render: Slow },
  { at: WF(50) - 3, tr: "zoom", render: Nod },
  { at: WF(52) - 3, tr: "down", render: Eleven },
  { at: WF(56) - 3, tr: "zoom", render: Midnight },
  { at: WF(59) - 3, tr: "down", render: Bench },
  { at: WF(68) - 3, tr: "zoom", render: Two },
  { at: WF(70) - 3, tr: "right", render: Run },
  { at: WF(76) - 3, tr: "zoom", render: Key },
  { at: WF(79) - 3, tr: "left", render: Socks },
  { at: WF(84) - 3, tr: "right", render: KLight },
  { at: WF(89) - 3, tr: "zoom", render: MomWin },
  { at: WF(99) - 3, tr: "up", render: NotWait },
  { at: WF(107) - 3, tr: "down", render: Dinner },
  { at: WF(117) - 3, tr: "zoom", render: Eat },
  { at: WF(122) - 3, tr: "up", render: Years },
  { at: WF(125) - 3, tr: "down", render: Daughter },
  { at: WF(132) - 3, tr: "zoom", render: One },
  { at: WF(134) - 3, tr: "down", render: AdultSit },
  { at: WF(138) - 3, tr: "zoom", render: Pretend },
  { at: WF(145) - 3, tr: "zoom", render: Call },
];

export const DiscoFull: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS_FULL} end={FULL_END} />
      <WarmFilm f={f} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [FULL_END - 12, FULL_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("disco/voice_ru.mp3")} /></Sequence>
    </AbsoluteFill>
  );
};
