// «Отчисление» — весь ролик. Первые 18 с — из sample.tsx, дальше сцены ниже. Только голос, без звуков и музыки.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { AnimeChar } from "../esport/anime";
import { Edit, Shot, clamp } from "../salary/kit";
import { DarkBg, Film, Hud, Fonts, ACC, clock } from "../salary/dark";
import { World, K, Glow, Beam, INK, MONT, MONO } from "../salary/v3";
import { SHOTS_E, WF, L, punch, Svg, Drift, Kitchen, Chair, STUDENT, MOM } from "./sample";
import { VOICE } from "./voice_ru";

const FPS = 30, LEAD = 0.25;
export const FULL_END = Math.ceil((VOICE.dur + LEAD) * FPS) + 30;
const rub = (n: number) => Math.round(n).toLocaleString("ru-RU").replace(/,/g, " ");

// ---------- общие предметы ----------
const Backpack: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y + 470 * s}) scale(${s * 1.2})`}>
    <rect x={-200} y={-180} width={400} height={420} rx={70} fill="#2a3040" stroke={INK} strokeWidth={7} />
    <rect x={-150} y={20} width={300} height={160} rx={30} fill="#1e2430" stroke={INK} strokeWidth={5} />
  </g>
);
const Straps = <path d="M -150,175 C -175,300 -165,520 -150,760 M 150,175 C 175,300 165,520 150,760" stroke="#1a1e28" strokeWidth={34} fill="none" strokeLinecap="round" />;
const Phone: React.FC<{ children: React.ReactNode; glow?: string }> = ({ children, glow }) => (
  <g>
    {glow ? <Glow x={0} y={0} r={620} c={glow} o={0.14} /> : null}
    <rect x={-330} y={-660} width={660} height={1320} rx={76} fill="#0c0b12" stroke="#2a2836" strokeWidth={10} />
    <rect x={-300} y={-630} width={600} height={1260} rx={56} fill="#121019" />
    <rect x={-70} y={-616} width={140} height={34} rx={17} fill="#06050a" />
    {children}
  </g>
);

// ---------- 7. «Спектакль»: занавес/софит ----------
const Spectacle = (f: number) => (
  <AbsoluteFill>
    <DarkBg acc="red" y={30} k={0.2} />
    <Drift f={f} z0={1.0} z1={1.15}>
      <Svg>
        <Beam x={540} y={0} w={900} h={1700} c="#fff0d0" o={0.12} />
        {[-1, 1].map((sd) => {
          const open = L(f, 6, 40, 0, 1);
          const x0 = 540 + sd * (60 + open * 380);
          return <path key={sd} d={`M ${x0},0 L ${sd > 0 ? 1200 : -120},0 L ${sd > 0 ? 1200 : -120},1920 L ${x0 + sd * 80},1920 C ${x0 - sd * 40},1400 ${x0 + sd * 60},700 ${x0},0 Z`} fill="#5a141e" stroke={INK} strokeWidth={6} />;
        })}
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={i < 6 ? 60 + i * 40 : 760 + (i - 6) * 40} y1={0} x2={i < 6 ? 80 + i * 40 : 780 + (i - 6) * 40} y2={1920} stroke="#3a0a12" strokeWidth={6} opacity={0.6} />)}
        <AnimeChar id="sp" look={STUDENT} x={540} y={760} s={0.75} t={f} expr="sad" legs={{ ph: 0, mode: "stand" }} gaze={[0, 0.3]} headDown={0.4} rim="#ffd0a0" rimW={3} />
        <ellipse cx={540} cy={1600} rx={380} ry={60} fill="#fff0d0" opacity={0.12} />
      </Svg>
    </Drift>
    <Hud chapter="ГЛАВА 02 · СПЕКТАКЛЬ" time="ДЕНЬ 1" acc="red" />
  </AbsoluteFill>
);

// ---------- 8. Утро: 07:00, надевает рюкзак, мама машет из окна ----------
const Building: React.FC<{ f: number; wave: number; momIn: boolean }> = ({ f, wave, momIn }) => (
  <g>
    <rect x={-1600} y={-2400} width={3400} height={2600} fill="#1a1e30" />
    <rect x={-900} y={-2200} width={1800} height={2400} fill="#26222e" stroke="#1a1820" strokeWidth={8} />
    {Array.from({ length: 24 }).map((_, i) => {
      const x = -780 + (i % 4) * 420, y = -2050 + Math.floor(i / 4) * 360;
      const lit = random("bw" + i) > 0.55;
      return <rect key={i} x={x} y={y} width={240} height={220} fill={lit ? "#ffd07a" : "#14121a"} opacity={lit ? 0.6 : 1} stroke="#1a1820" strokeWidth={8} />;
    })}
    {/* окно квартиры с мамой */}
    <g transform="translate(60,-610)">
      <rect x={-140} y={-130} width={280} height={260} fill="#ffd07a" opacity={0.75} stroke="#1a1820" strokeWidth={10} />
      {momIn ? (
        <g>
          <AnimeChar id="mw" look={MOM} x={0} y={-40} s={0.18} t={f} expr="smile" pose={wave > 0 ? "fist" : "down"} gaze={[0, 0.6]} rim="#ffe2a8" rimW={2} />
        </g>
      ) : null}
      <rect x={-140} y={60} width={280} height={70} fill="#26222e" />
    </g>
    <rect x={-160} y={-260} width={320} height={460} fill="#14121a" stroke="#2a2836" strokeWidth={8} />
    <rect x={-1600} y={200} width={3400} height={900} fill="#16141c" />
    <rect x={-1600} y={200} width={3400} height={20} fill="#24222c" />
    <Beam x={-600} y={-1000} w={800} h={1200} c="#c8d0f0" o={0.05} />
  </g>
);
const Morning = (f: number) => {
  const s0 = WF(42) - 3, rk = WF(48) - s0, out = WF(50) - s0, mama = WF(53) - s0;
  if (f < rk + 10) {
    // будильник 07:00 на телефоне + рука надевает рюкзак
    const ring = f < rk - 6;
    return (
      <AbsoluteFill>
        <DarkBg acc="red" />
        <Drift f={f} z0={1.0} z1={1.15}>
          <Svg>
            <g transform={`translate(540,900) rotate(${ring ? Math.sin(f * 2.4) * 3 : 0}) scale(0.7)`}>
              <Phone glow={ring ? ACC.red : undefined}>
                <text x={0} y={-300} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={190} fill={ring ? "#f0eef8" : "#3a3848"}>07:00</text>
                <text x={0} y={-210} textAnchor="middle" fontFamily={MONO} fontSize={34} fill="#8a88a0">«ПАРЫ»</text>
                {ring ? [0, 1, 2].map((i) => <circle key={i} cx={0} cy={160} r={90 + ((f * 4 + i * 40) % 120)} fill="none" stroke={ACC.red} strokeWidth={6} opacity={1 - ((f * 4 + i * 40) % 120) / 120} />) : null}
                <circle cx={0} cy={160} r={90} fill={ring ? ACC.red : "#2a2836"} />
              </Phone>
            </g>
          </Svg>
        </Drift>
        <Hud chapter="ГЛАВА 02 · УТРО" time={clock(6 * 3600 + 59 * 60 + 57, f)} acc="red" />
      </AbsoluteFill>
    );
  }
  const g0 = f - (rk + 10);
  const keys: K[] = [[0, 0, -100, 0.9, -1], [out - rk - 6, -100, -200, 0.85, 0], [mama - rk - 14, 60, -620, 1.6, 1], [mama - rk + 40, 60, -620, 1.75, 0]];
  const walkX = L(f, out - 4, mama, 0, -650, Easing.linear);
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={g0} keys={keys}>
        {(g) => (
          <g>
            <Building f={g} wave={f > mama - 2 ? 1 : 0} momIn={f > mama - 30} />
            <g transform={`translate(${walkX},0)`}>
              <Backpack x={0} y={-400} s={0.34} />
              <AnimeChar id="mo" look={STUDENT} x={0} y={-400} s={0.34} t={g} legs={{ ph: g, mode: f > out - 4 ? "walk" : "stand" }} expr="tired" side={-0.6} gaze={[-0.8, 0]} rim="#c8d0f0" rimW={3}>{Straps}</AnimeChar>
            </g>
          </g>
        )}
      </World>
      <Hud chapter="ГЛАВА 02 · ДВОР" time={clock(7 * 3600 + 4 * 60, f)} acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- 9. Едешь в торговый центр (автобус) ----------
const Bus = (f: number) => (
  <AbsoluteFill>
    <DarkBg acc="blue" />
    <Svg>
      <rect x={-20} y={300} width={1120} height={900} fill="#0b0d1e" />
      {Array.from({ length: 12 }).map((_, i) => {
        const x = ((i * 220 - f * 18) % 1500 + 1500) % 1500 - 200;
        return <g key={i}><rect x={x} y={460 + (i % 3) * 90} width={120} height={300 + (i % 4) * 80} fill="#141830" /><rect x={x + 20} y={480 + (i % 3) * 90} width={30} height={40} fill="#ffd07a" opacity={0.5} /></g>;
      })}
      {/* вывеска ТЦ проплывает */}
      <g transform={`translate(${1300 - f * 9},560)`}><rect x={-200} y={-60} width={400} height={120} rx={14} fill="#1a2a4a" stroke={ACC.blue} strokeWidth={5} /><text x={0} y={22} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={70} fill={ACC.blue}>ТЦ «ГАЛАКТИКА»</text></g>
      <rect x={-20} y={1200} width={1120} height={720} fill="#1a1e30" />
      <rect x={500} y={300} width={24} height={900} fill="#06060c" />
      <rect x={-20} y={290} width={1120} height={20} fill="#06060c" />
      <Backpack x={540} y={900} s={0.95} />
      <AnimeChar id="bs" look={STUDENT} x={540} y={900} s={0.95} t={f} expr="tired" gaze={[-0.9, -0.1]} side={-0.6} headDown={0.2} rim="#8ab0ff" rimW={3}>{Straps}</AnimeChar>
      <Glow x={200} y={700} r={500} c={ACC.blue} o={0.1} />
    </Svg>
    <Hud chapter="ГЛАВА 02 · АВТОБУС" time={clock(7 * 3600 + 21 * 60, f)} acc="blue" />
  </AbsoluteFill>
);

// ---------- ТЦ: фонтан, лавочки, колонна, витрины ----------
const Mall: React.FC<{ f: number; heroX?: number; heroOn?: "bench" | "hide" | "walk" | "none"; jacket?: boolean; momOn?: "walk" | "bench" | "none"; momX?: number; guard?: number; clockT?: number; heroExpr?: string }> = (p) => {
  const t = p.clockT ?? 13 * 60;
  const hh = Math.floor(t / 60) % 24, mm = Math.floor(t % 60);
  const look = p.jacket === false ? { ...STUDENT, top: "#3a3644", topSh: "#24222c" } : STUDENT;
  return (
    <g>
      <rect x={-2400} y={-2000} width={4800} height={2600} fill="#16141e" />
      {/* второй этаж с перилами и витринами */}
      {Array.from({ length: 10 }).map((_, i) => {
        const x = -2300 + i * 480, c = [ACC.teal, ACC.gold, "#ff5aa0", ACC.blue][i % 4];
        return (
          <g key={i}>
            <rect x={x} y={-1700} width={420} height={420} fill="#1e1c28" stroke="#2a2836" strokeWidth={6} />
            <rect x={x + 20} y={-1680} width={380} height={280} fill={c} opacity={0.15} />
            <rect x={x + 60} y={-1760} width={300} height={50} rx={10} fill={c} opacity={0.6} />
            <rect x={x} y={-1080} width={420} height={500} fill="#1e1c28" stroke="#2a2836" strokeWidth={6} />
            <rect x={x + 20} y={-1060} width={380} height={380} fill={c} opacity={0.12} />
            <rect x={x + 60} y={-1150} width={300} height={56} rx={10} fill={c} opacity={0.7} />
            {[0, 1, 2].map((k) => <rect key={k} x={x + 60 + k * 110} y={-880} width={80} height={200} rx={10} fill="#3a3646" opacity={0.6} />)}
          </g>
        );
      })}
      <rect x={-2400} y={-1260} width={4800} height={30} fill="#2a2836" />
      {Array.from({ length: 48 }).map((_, i) => <line key={i} x1={-2400 + i * 100} y1={-1230} x2={-2400 + i * 100} y2={-1150} stroke="#3a3846" strokeWidth={6} />)}
      {/* часы на стене */}
      <g transform="translate(0,-1450)">
        <rect x={-200} y={-70} width={400} height={140} rx={20} fill="#0c0b12" stroke="#2a2836" strokeWidth={6} />
        <text x={0} y={34} textAnchor="middle" fontFamily={MONO} fontSize={96} fill={ACC.red}>{`${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`}</text>
      </g>
      <rect x={-2400} y={-580} width={4800} height={1600} fill="#100e16" />
      {Array.from({ length: 30 }).map((_, i) => <line key={i} x1={-2400 + i * 180} y1={-580} x2={-2900 + i * 220} y2={1000} stroke="#1a1822" strokeWidth={4} />)}
      {/* колонна */}
      <rect x={-1250} y={-1250} width={220} height={1750} fill="#24222e" stroke="#2c2a36" strokeWidth={6} />
      <rect x={-1250} y={-1250} width={60} height={1750} fill="#fff" opacity={0.04} />
      {/* фонтан */}
      <g transform="translate(0,40)">
        <ellipse cx={0} cy={0} rx={520} ry={110} fill="#1a2a3a" stroke="#2c3a4a" strokeWidth={8} />
        <ellipse cx={0} cy={-10} rx={480} ry={90} fill="#2a5a7a" opacity={0.7} />
        <rect x={-50} y={-360} width={100} height={350} fill="#2c3a4a" />
        {Array.from({ length: 10 }).map((_, i) => {
          const k = ((p.f * 0.06 + i / 10) % 1), a = (i / 10) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 200 * k} cy={-360 + 600 * k * k - 300 * k} r={10} fill="#bfe8ff" opacity={0.7 * (1 - k)} />;
        })}
        <path d="M -20,-360 C -100,-520 100,-520 20,-360" fill="none" stroke="#bfe8ff" strokeWidth={10} opacity={0.4} />
      </g>
      {/* лавочки: слева (его) и справа (мамина, напротив) */}
      {[-780, 780].map((bx) => (
        <g key={bx} transform={`translate(${bx},300)`}>
          <rect x={-260} y={-40} width={520} height={40} rx={10} fill="#5a4030" stroke={INK} strokeWidth={6} />
          <rect x={-260} y={-240} width={520} height={30} rx={10} fill="#5a4030" stroke={INK} strokeWidth={6} />
          <rect x={-240} y={0} width={24} height={200} fill="#2a2228" /><rect x={216} y={0} width={24} height={200} fill="#2a2228" />
        </g>
      ))}
      {/* охранник */}
      {p.guard ? (
        <g opacity={p.guard}>
          <AnimeChar id="gd" look={{ ...MOM, hairStyle: "short", hair: "#1a1616", hairSh: "#0a0808", top: "#1a1e2a", topSh: "#10121a", adult: true, stubble: true, pants: "#14161e" }} x={1500} y={-560} s={0.4} t={p.f} legs={{ ph: 0, mode: "stand" }} pose="crossed" expr="smile" gaze={[-0.8, 0]} side={-0.5} rim="#8ab0ff" rimW={2} />
        </g>
      ) : null}
      {/* герой */}
      {p.heroOn === "bench" ? (
        <g>
          <AnimeChar id="mh" look={look} x={-780} y={-145} s={0.5} t={p.f} legs={{ ph: 0, mode: "sit" }} pose="desk" expr={(p.heroExpr as never) ?? "tired"} gaze={[0.6, 0.2]} side={0.3} rim="#c8d0f0" rimW={3} />
          <g transform="translate(-560,160)"><rect x={-90} y={-130} width={180} height={150} rx={30} fill="#2a3040" stroke={INK} strokeWidth={5} /></g>
        </g>
      ) : null}
      {p.heroOn === "hide" ? (
        <g>
          <AnimeChar id="hh" look={look} x={-1060} y={-700} s={0.5} t={p.f} legs={{ ph: 0, mode: "stand" }} expr="shocked" side={0.8} gaze={[0.9, 0]} rim="#ff9aa0" rimW={3} />
          <rect x={-1250} y={-1250} width={220} height={1750} fill="#24222e" stroke="#2c2a36" strokeWidth={6} />
          <rect x={-1250} y={-1250} width={60} height={1750} fill="#fff" opacity={0.04} />
        </g>
      ) : null}
      {p.heroOn === "walk" ? (
        <g>
          <Backpack x={p.heroX ?? 0} y={-700} s={0.36} />
          <AnimeChar id="hw" look={look} x={p.heroX ?? 0} y={-700} s={0.36} t={p.f} legs={{ ph: p.f, mode: "walk" }} expr="sad" side={0.6} gaze={[0.8, 0]} rim="#c8d0f0" rimW={3}>{Straps}</AnimeChar>
        </g>
      ) : null}
      {/* мама */}
            {p.momOn === "walk" ? <AnimeChar id="mm" look={{ ...MOM, top: "#6a4a38", topSh: "#4a3226" }} x={p.momX ?? 0} y={-760} s={0.4} t={p.f} legs={{ ph: p.f, mode: "walk" }} pose="phone" expr="tired" side={-0.6} gaze={[-0.6, 0.3]} rim="#ffd0a0" rimW={3} /> : null}
      {p.momOn === "walk" ? <g transform={`translate(${(p.momX ?? 0) + 70},${-760 + 640 * 0.4})`}><path d="M -40,-40 C -40,-90 40,-90 40,-40" stroke="#2a1e16" strokeWidth={8} fill="none" /><rect x={-60} y={-40} width={120} height={90} rx={14} fill="#3a2418" stroke={INK} strokeWidth={5} /></g> : null}
      {p.momOn === "bench" ? <AnimeChar id="mb" look={{ ...MOM, top: "#6a4a38", topSh: "#4a3226" }} x={780} y={-145} s={0.5} t={p.f} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="tired" gaze={[-0.3, 0.6]} side={-0.3} headDown={0.6} rim="#ffd0a0" rimW={3} /> : null}
      <Beam x={0} y={-1950} w={1800} h={2300} c="#e8e0ff" o={0.05} />
    </g>
  );
};

// ---------- 10. Садишься на лавочку у фонтана, сидишь до вечера ----------
const MallSit = (f: number) => {
  const s0 = WF(63) - 3, sit = WF(63) - s0 + 4, eve = WF(76) - s0;
  const t = interpolate(f, [sit, eve + 20], [9 * 60 + 5, 18 * 60], clamp);
  const keys: K[] = [[0, 0, -500, 0.42, -1], [sit + 10, -500, -300, 0.7, 0], [WF(70) - s0, -700, -360, 1.05, 1], [eve - 10, -400, -700, 0.62, 0], [eve + 30, -400, -760, 0.66, 0]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>{(g) => <Mall f={g} heroOn={f < sit ? "walk" : "bench"} heroX={interpolate(f, [0, sit], [-1800, -780], clamp)} clockT={t} />}</World>
      <Hud chapter="ГЛАВА 02 · ТЦ · ФОНТАН" time={`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}:00`} acc="teal" />
    </AbsoluteFill>
  );
};
// ---------- 11. Охранник знает в лицо; кофе ----------
const Guard = (f: number) => {
  const s0 = WF(77) - 3, k = WF(80) - s0;
  const keys: K[] = [[0, -780, -400, 1.0, 0], [k - 6, 1100, -600, 1.25, 1], [k + 40, 1300, -700, 1.6, 0]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>{(g) => <Mall f={g} heroOn="bench" guard={1} clockT={11 * 60 + 40} />}</World>
      <Hud chapter="ГЛАВА 02 · ТЦ · ДЕНЬ 14" time="11:40:00" acc="teal" />
    </AbsoluteFill>
  );
};
const Coffee = (f: number) => {
  const s0 = WF(83) - 3, pour = WF(86) - s0, give = WF(88) - s0;
  const fill = L(f, pour, pour + 20);
  const cupX = L(f, give - 4, give + 10, 680, 320);
  return (
    <AbsoluteFill>
      <DarkBg acc="gold" />
      <Drift f={f} z0={1.0} z1={1.12}>
        <Svg>
          <rect x={0} y={1180} width={1080} height={740} fill="#2a1e16" />
          <rect x={0} y={1160} width={1080} height={40} fill="#4a3424" stroke={INK} strokeWidth={6} />
          <g transform="translate(860,700)">
            <rect x={-170} y={-360} width={340} height={560} rx={20} fill="#2a2a34" stroke={INK} strokeWidth={6} />
            <rect x={-120} y={-300} width={240} height={140} rx={12} fill="#14121a" />
            <circle cx={-60} cy={-230} r={20} fill={ACC.gold} /><circle cx={20} cy={-230} r={20} fill="#3a3848" />
            <rect x={-30} y={-80} width={60} height={60} fill="#1a1a22" />
          </g>
          <g transform="translate(860,750)">
            <AnimeChar id="bar" look={{ ...MOM, top: "#3a2a20", topSh: "#24180e", hairStyle: "long", hair: "#6a3a24", hairSh: "#3a1e12" }} x={-200} y={-260} s={0.55} t={f} expr="neutral" gaze={[-0.6, 0.4]} side={-0.4} pose="reach" rim="#ffd07a" rimW={3} />
          </g>
          <g transform={`translate(${cupX},1080)`}>
            <path d="M -70,-160 L 70,-160 L 56,60 L -56,60 Z" fill="#e8e0d0" stroke={INK} strokeWidth={6} />
            <rect x={-60} y={-60} width={120} height={50} fill="#8a5a3a" opacity={fill} />
            <rect x={-78} y={-180} width={156} height={30} rx={8} fill="#d8d0c0" stroke={INK} strokeWidth={5} />
            {fill > 0.5 ? [0, 1].map((i) => <path key={i} d={`M ${-20 + i * 40},-200 q ${10 + Math.sin(f / 5 + i) * 8},-50 0,-100`} stroke="#d8d6e0" strokeWidth={6} fill="none" opacity={0.3} />) : null}
          </g>
          <g transform="translate(340,1150)" opacity={f > give ? 1 : 0}>
            <text x={0} y={-260} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={70} fill={ACC.gold}>59 ₽</text>
          </g>
          <g opacity={f > give + 6 ? 1 : 0}><path d="M -60,1260 L 200,1240 L 200,1400 L -60,1440 Z" fill={STUDENT.top} stroke={INK} strokeWidth={6} /><ellipse cx={300} cy={1150} rx={90} ry={80} fill={STUDENT.skin} stroke={INK} strokeWidth={6} /></g>
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 02 · КОФЕЙНЯ" time="12:15:00" acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- 12. Сессия: «Сдал на отлично» → ❤️ !!!!! ----------
const Chat = (f: number) => {
  const s0 = WF(89) - 3, my = WF(93) - s0, heart = WF(98) - s0, ex = WF(100) - s0;
  const m1 = L(f, my - 6, my + 4, 0, 1, Easing.out(Easing.back(1.6)));
  const m2 = L(f, heart - 4, heart + 6, 0, 1, Easing.out(Easing.back(1.6)));
  const nEx = Math.max(0, Math.min(5, Math.floor(interpolate(f, [ex, ex + 18], [0, 5.99], clamp))));
  return (
    <AbsoluteFill>
      <DarkBg acc="green" />
      <Drift f={f} z0={0.95} z1={1.1}>
        <Svg>
          <g transform="translate(540,960)">
            <Phone glow={ACC.green}>
              <circle cx={-220} cy={-540} r={40} fill="#4a3a5a" />
              <text x={-220} y={-526} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={44} fill="#e8e6ee">М</text>
              <text x={-160} y={-530} fontFamily={MONT} fontWeight={900} fontSize={44} fill="#f0eef8">Мама</text>
              <text x={-160} y={-490} fontFamily={MONO} fontSize={24} fill="#8a88a0">в сети</text>
              <line x1={-300} y1={-450} x2={300} y2={-450} stroke="#24222e" strokeWidth={3} />
              <text x={0} y={-390} textAnchor="middle" fontFamily={MONO} fontSize={26} fill="#5a586a">СЕССИЯ · ЯНВАРЬ</text>
              <g transform={`translate(${280 - 20},-260) scale(${m1})`} opacity={m1}>
                <rect x={-420} y={-60} width={420} height={110} rx={30} fill="#2a5a8a" />
                <text x={-390} y={10} fontFamily={MONT} fontWeight={900} fontSize={42} fill="#fff">Сдал на отлично</text>
              </g>
              <g transform={`translate(-260,-80) scale(${m2})`} opacity={m2}>
                <rect x={0} y={-60} width={360} height={110} rx={30} fill="#24222e" />
                <path d="M 50,-20 C 50,-46 86,-46 86,-20 C 86,-46 122,-46 122,-20 C 122,10 86,30 86,40 C 86,30 50,10 50,-20 Z" fill={ACC.red} />
                <text x={150} y={16} fontFamily={MONT} fontWeight={900} fontSize={56} fill="#f0eef8">{"!".repeat(nEx)}</text>
              </g>
            </Phone>
          </g>
          {/* руки держат телефон */}
          <path d="M 150,1360 L 90,1920 L 330,1920 L 310,1360 Z" fill={STUDENT.top} stroke={INK} strokeWidth={6} />
          <path d="M 930,1360 L 990,1920 L 750,1920 L 770,1360 Z" fill={STUDENT.top} stroke={INK} strokeWidth={6} />
          <ellipse cx={230} cy={1300} rx={80} ry={110} fill={STUDENT.skin} stroke={INK} strokeWidth={6} />
          <ellipse cx={850} cy={1300} rx={80} ry={110} fill={STUDENT.skin} stroke={INK} strokeWidth={6} />
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 03 · СЕССИЯ" time="ВРАНЬЁ №1" acc="green" />
    </AbsoluteFill>
  );
};

// ---------- 13. Деньги заканчиваются: баланс → продаёт наушники, куртку ----------
const Money = (f: number) => {
  const s0 = WF(103) - 3, sell1 = WF(109) - s0, sell2 = WF(111) - s0;
  const bal = L(f, 0, WF(106) - s0 + 6, 412, 47, Easing.out(Easing.cubic));
  const it = (k: number, at: number, name: string, price: string, y: number) => {
    const sold = L(f, at - 2, at + 6, 0, 1, Easing.out(Easing.back(2)));
    return (
      <g transform={`translate(-260,${y})`} opacity={L(f, at - 14, at - 6)}>
        <rect x={0} y={0} width={520} height={160} rx={24} fill="#18161f" />
        <rect x={20} y={20} width={120} height={120} rx={16} fill="#2a2836" />
        {k === 0 ? <g transform="translate(80,80)"><path d="M -40,10 C -40,-50 40,-50 40,10" stroke="#8a88a0" strokeWidth={10} fill="none" /><rect x={-50} y={0} width={24} height={40} rx={8} fill="#8a88a0" /><rect x={26} y={0} width={24} height={40} rx={8} fill="#8a88a0" /></g>
          : <path d="M 50,40 L 110,40 L 125,70 L 115,130 L 45,130 L 35,70 Z" fill="#3a3644" stroke="#8a88a0" strokeWidth={4} transform="translate(0,-10)" />}
        <text x={170} y={60} fontFamily={MONT} fontWeight={900} fontSize={40} fill="#f0eef8">{name}</text>
        <text x={170} y={110} fontFamily={MONO} fontSize={32} fill="#8a88a0">{price}</text>
        {sold > 0 ? <g transform={`translate(400,80) rotate(-12) scale(${2 - sold})`} opacity={Math.min(1, sold * 1.4)}><rect x={-100} y={-40} width={200} height={80} rx={12} fill="none" stroke={ACC.green} strokeWidth={8} /><text x={0} y={18} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={42} fill={ACC.green}>ПРОДАНО</text></g> : null}
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <DarkBg acc="red" />
      <Drift f={f} z0={0.95} z1={1.1}>
        <Svg>
          <g transform="translate(540,960)">
            <Phone glow={bal < 100 ? ACC.red : undefined}>
              <text x={-250} y={-500} fontFamily={MONO} fontSize={30} fill="#8a88a0" letterSpacing={3}>БАЛАНС</text>
              <text x={-250} y={-380} fontFamily={MONT} fontWeight={900} fontSize={130} fill={bal < 100 ? ACC.red : "#f0eef8"}>{rub(bal)} ₽</text>
              <text x={-250} y={-320} fontFamily={MONO} fontSize={28} fill="#5a586a">ПРОЕЗД: 62 ₽</text>
              {it(0, sell1, "Наушники", "1 500 ₽", -220)}
              {it(1, sell2, "Куртка", "2 000 ₽", 0)}
            </Phone>
          </g>
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 03 · ДЕНЬГИ" time="ФЕВРАЛЬ" acc="red" />
    </AbsoluteFill>
  );
};

// ---------- 14. Обед, у фонтана, без куртки; видишь пальто ----------
const SeeCoat = (f: number) => {
  const s0 = WF(112) - 3, see = WF(123) - s0, coat = WF(125) - s0;
  const keys: K[] = [[0, -400, -700, 0.62, -1], [WF(118) - s0, -780, -400, 1.05, 0], [see - 4, -760, -420, 1.25, 1], [coat - 6, 900, -760, 1.1, 0], [coat + 40, 820, -760, 1.35, 0]];
  const mx = interpolate(f, [coat - 30, coat + 60], [1900, 1300], clamp);
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys} shake={[see]}>{(g) => <Mall f={g} heroOn="bench" jacket={false} heroExpr={f > see ? "shocked" : "tired"} momOn={f > coat - 30 ? "walk" : "none"} momX={mx} clockT={13 * 60 + 5} />}</World>
      <Hud chapter="ГЛАВА 04 · ТЦ · ОБЕД" time={clock(13 * 3600 + 5 * 60, f)} acc="red" />
    </AbsoluteFill>
  );
};
// ---------- 15. Мама с сумкой идёт мимо витрин ----------
const MomWalk = (f: number) => {
  const s0 = WF(126) - 3;
  const mx = 1300 - f * 6;
  const keys: K[] = [[0, mx, -900, 1.4, 0], [60, 1300 - 60 * 6, -880, 1.25, 1], [120, 1300 - 120 * 6, -860, 1.1, 0]];
  void s0;
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>{(g) => <Mall f={g} heroOn="none" momOn="walk" momX={1300 - g * 6} clockT={13 * 60 + 6} />}</World>
      <Hud chapter="ГЛАВА 04 · ТЦ" time={clock(13 * 3600 + 6 * 60, f)} acc="red" />
    </AbsoluteFill>
  );
};
// ---------- 16. Прячешься за колонну, сердце ----------
const Hide = (f: number) => {
  const s0 = WF(133) - 3, h = WF(137) - s0;
  const beat = (Math.floor(f / 12) % 2 === 0 ? 1 : 0) * L(f, h - 4, h + 4);
  const keys: K[] = [[0, -1150, -800, 1.3, -2], [h, -1140, -860, 1.9, 0], [h + 60, -1140, -860, 2.05, 1]];
  return (
    <AbsoluteFill>
      <DarkBg acc="red" />
      <World f={f} keys={keys} shake={[h, h + 12, h + 24, h + 36]}>{(g) => <Mall f={g} heroOn="hide" jacket={false} momOn="walk" momX={500 - g * 3} clockT={13 * 60 + 7} />}</World>
      <AbsoluteFill style={{ background: ACC.red, opacity: beat * 0.12, mixBlendMode: "screen" }} />
      <Hud chapter="ГЛАВА 04 · КОЛОННА" time={`ПУЛЬС: ${beat ? 142 : 138}`} acc="red" />
    </AbsoluteFill>
  );
};
// ---------- 17. Садится напротив; час, два, до вечера ----------
const Wait = (f: number) => {
  const s0 = WF(139) - 3, sit = WF(140) - s0 + 4, h1 = WF(147) - s0, h2 = WF(148) - s0, eve = WF(151) - s0;
  const t = f < h1 ? 13 * 60 + 10 : f < h2 ? 14 * 60 + 10 : f < eve ? 15 * 60 + 10 + (f - h2) * 2 : interpolate(f, [eve, eve + 30], [16 * 60, 18 * 60], clamp);
  const momOn = f < sit ? "walk" : "bench";
  const keys: K[] = [[0, 780, -400, 1.0, 0], [sit + 6, 780, -420, 1.1, 0], [h1 - 4, 0, -900, 0.55, 0], [eve + 30, 0, -900, 0.6, 0]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys} shake={[h1, h2]}>{(g) => <Mall f={g} heroOn="hide" jacket={false} momOn={momOn} momX={interpolate(g, [0, sit], [1200, 780], clamp)} clockT={t} />}</World>
      <AbsoluteFill style={{ background: "#000", opacity: f >= eve ? interpolate(f - eve, [0, 30], [0, 0.25], clamp) : 0 }} />
      <Hud chapter="ГЛАВА 04 · ТЦ · ОЖИДАНИЕ" time={`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}:00`} acc="red" />
    </AbsoluteFill>
  );
};
// ---------- 18. В шесть встаёт, к выходу — и ты тоже ----------
const Exit = (f: number) => {
  const s0 = WF(152) - 3, up = WF(155) - s0, go = WF(159) - s0, you = WF(168) - s0;
  const mx = interpolate(f, [go - 4, go + 120], [780, 2400], clamp);
  const hx = interpolate(f, [you - 30, you + 60], [-300, 900], clamp);
  const keys: K[] = [[0, 0, -900, 0.55, 0], [go + 10, 900, -800, 0.75, 1], [you - 30, 600, -800, 0.55, 0], [you + 40, 900, -800, 0.6, 0]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>
        {(g) => <Mall f={g} heroOn={f < you - 30 ? "hide" : "walk"} heroX={hx} jacket={false} momOn={f < up ? "bench" : "walk"} momX={mx} clockT={18 * 60} />}
      </World>
      <Hud chapter="ГЛАВА 04 · ВЫХОД" time={clock(18 * 3600, f)} acc="gold" />
    </AbsoluteFill>
  );
};
// ---------- 19. Дома тот же ужин — «Как учёба?» ----------
const Dinner2 = (f: number) => {
  const s0 = WF(169) - 3, ask = WF(177) - s0;
  const keys: K[] = [[0, 0, 0, 0.62, -1], [ask - 6, 0, -40, 0.72, 0], [ask + 6, 300, -300, 1.6, 1], [ask + 40, 300, -300, 1.7, 0]];
  return (
    <AbsoluteFill>
      <DarkBg acc="gold" />
      <World f={f} keys={keys}>{(g) => <Kitchen f={g} momX={0} momPose="down" plate={1} heroSit heroExpr="sad" momSit momTalk={g > ask - 2 && g < ask + 24} momPhone={0} />}</World>
      <Hud chapter="ГЛАВА 05 · КУХНЯ" time={clock(20 * 3600 + 14 * 60, f)} acc="gold" />
    </AbsoluteFill>
  );
};
// ---------- 20. Телефон мамы: «Вы уволены» ----------
const Notify = (f: number) => {
  const s0 = WF(179) - 3, glow = WF(186) - s0, ann = WF(189) - s0, three = WF(196) - s0;
  if (f < glow) {
    const keys: K[] = [[0, 300, -200, 1.5, 0], [glow, 180, 150, 3.2, 0]];
    return (
      <AbsoluteFill>
        <DarkBg acc="gold" />
        <World f={f} keys={keys}>{(g) => <Kitchen f={g} momX={0} momPose="down" plate={1} heroSit heroExpr="sad" momSit momPhone={L(g, glow - 20, glow - 10)} />}</World>
        <Hud chapter="ГЛАВА 05 · КУХНЯ" time={clock(20 * 3600 + 14 * 60 + 20, f)} acc="gold" />
      </AbsoluteFill>
    );
  }
  const g0 = f - glow;
  const card = L(g0, ann - glow - 6, ann - glow + 6, 0, 1, Easing.out(Easing.back(1.6)));
  return (
    <AbsoluteFill>
      <DarkBg acc="red" />
      <Drift f={g0} z0={1.15} z1={1.35}>
        <Svg>
          <g transform={`translate(540,960) rotate(-6) scale(${1 + punch(g0, three - glow, 0.07)})`}>
            <Phone glow="#f0eef8">
              <text x={0} y={-360} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={150} fill="#f0eef8">20:14</text>
              <g transform={`translate(0,${-120 + (1 - card) * -80}) scale(${card})`} opacity={card}>
                <rect x={-280} y={-120} width={560} height={300} rx={34} fill="#1e1c28" stroke={ACC.red} strokeWidth={4} />
                <circle cx={-210} cy={-50} r={34} fill={ACC.red} />
                <text x={-160} y={-58} fontFamily={MONO} fontSize={26} fill="#8a88a0">ОТДЕЛ КАДРОВ</text>
                <text x={-160} y={-14} fontFamily={MONO} fontSize={22} fill="#5a586a">14 сентября</text>
                <text x={-250} y={60} fontFamily={MONT} fontWeight={900} fontSize={52} fill="#f0eef8">Вы уволены.</text>
                <text x={-250} y={120} fontFamily={MONO} fontSize={26} fill="#c8c6d8">Последний рабочий день —</text>
                <text x={-250} y={156} fontFamily={MONO} fontSize={26} fill={ACC.red}>14.09</text>
              </g>
              {g0 > three - glow ? <text x={0} y={420} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={70} fill={ACC.red} opacity={L(g0, three - glow, three - glow + 8)}>3 МЕСЯЦА НАЗАД</text> : null}
            </Phone>
          </g>
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 05 · ЕЁ ТЕЛЕФОН" time="14.09 → 14.12" acc="red" />
    </AbsoluteFill>
  );
};
// ---------- 21. Вы оба уходите и врёте: две лавочки напротив ----------
const Both = (f: number) => {
  const s0 = WF(199) - 3, lie = WF(206) - s0;
  if (f < lie - 4) {
    const keys: K[] = [[0, 0, -600, 0.48, 0], [lie - 4, 0, -640, 0.56, 0]];
    return (
      <AbsoluteFill>
        <DarkBg />
        <World f={f} keys={keys}>{(g) => <Mall f={g} heroOn="bench" jacket={false} momOn="bench" clockT={14 * 60} heroExpr="sad" />}</World>
        <Hud chapter="ГЛАВА 05 · ОБА" time="КАЖДЫЙ ДЕНЬ" acc="teal" />
      </AbsoluteFill>
    );
  }
  const g = f - (lie - 4);
  return (
    <AbsoluteFill>
      <DarkBg acc="blue" y={30} k={0.22} />
      <Drift f={g} z0={1.0} z1={1.1}>
        <Svg>
          <AnimeChar id="bl" look={{ ...STUDENT, top: "#3a3644", topSh: "#24222c" }} x={300} y={760} s={1.0} t={g} expr="sad" gaze={[0.6, 0.2]} side={0.5} rim="#8ab0ff" rimW={3} />
          <AnimeChar id="br" look={{ ...MOM, top: "#6a4a38", topSh: "#4a3226" }} x={800} y={760} s={1.0} t={g + 9} expr="sad" gaze={[-0.6, 0.2]} side={-0.5} tears={0.6} rim="#ffd0a0" rimW={3} />
          <line x1={540} y1={300} x2={540} y2={1700} stroke="#fff" strokeWidth={3} opacity={0.15} />
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 05 · ВРАНЬЁ" time="ЧТОБЫ НЕ ВОЛНОВАЛСЯ" acc="blue" />
    </AbsoluteFill>
  );
};
// ---------- 22. «А ты бы сказал первым?» — снова лицо ----------
const Final = (f: number) => (
  <AbsoluteFill>
    <DarkBg acc="teal" y={32} k={0.26} />
    <Svg><AnimeChar id="fin" look={{ ...STUDENT, top: "#3a3644", topSh: "#24222c" }} x={540} y={interpolate(f, [0, 60], [760, 860], clamp)} s={interpolate(f, [0, 60], [1.6, 3.2], { ...clamp, easing: Easing.inOut(Easing.cubic) })} t={f} expr="sad" gaze={[0, 0.05]} rim="#8ab0ff" rimW={3} /></Svg>
    <Hud chapter="ГЛАВА 06 · ТЫ" time="??:??:??" acc="teal" />
  </AbsoluteFill>
);

export const SHOTS_FULL: Shot[] = [
  ...SHOTS_E,
  { at: WF(36) - 3, tr: "zoom", render: Spectacle },
  { at: WF(42) - 3, tr: "down", render: Morning },
  { at: WF(57) - 3, tr: "right", render: Bus },
  { at: WF(63) - 3, tr: "zoom", render: MallSit },
  { at: WF(77) - 3, tr: "right", render: Guard },
  { at: WF(83) - 3, tr: "left", render: Coffee },
  { at: WF(89) - 3, tr: "drop", render: Chat },
  { at: WF(103) - 3, tr: "up", render: Money },
  { at: WF(112) - 3, tr: "zoom", render: SeeCoat },
  { at: WF(126) - 3, tr: "right", render: MomWalk },
  { at: WF(133) - 3, tr: "left", render: Hide },
  { at: WF(139) - 3, tr: "right", render: Wait },
  { at: WF(152) - 3, tr: "zoom", render: Exit },
  { at: WF(169) - 3, tr: "down", render: Dinner2 },
  { at: WF(179) - 3, tr: "zoom", render: Notify },
  { at: WF(199) - 3, tr: "up", render: Both },
  { at: WF(213) - 3, tr: "zoom", render: Final },
];

export const ExpelledFull: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS_FULL} end={FULL_END} />
      <Film f={f} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [FULL_END - 12, FULL_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("expelled/voice_ru.mp3")} /></Sequence>
    </AbsoluteFill>
  );
};
void Chair;
