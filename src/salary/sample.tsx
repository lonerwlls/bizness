// «Первая зарплата» — проба 0–14,6 с в стиле №3. Только голос, без субтитров.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { AnimeChar, Look } from "../esport/anime";
import { Bg, Vignette, Cam, Edit, Shot, WF, FPS, LEAD, W, H, INK, lin, punch, shakeXY, clamp } from "./kit";

export const HERO: Look = {
  skin: "#f3c9a4", skinSh: "#d99c7a", hair: "#2a1c16", hairSh: "#140c08", hairStyle: "messy",
  top: "#f2b630", topSh: "#c8871a", hood: true, iris: "#5a3a22", pants: "#2e3550", pantsSh: "#181c2c", shoe: "#e8e4dc",
};
export const SAMPLE_END = WF(31) - 4; // до «Кроссовки стоят»

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={W} height={H} style={{ position: "absolute" }}>{children}</svg>;
const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 0.5 }) => (
  <circle cx={x} cy={y} r={r} fill={c} opacity={o} style={{ filter: `blur(${r / 3}px)` }} />
);
const Rays: React.FC<{ x: number; y: number; f: number; c: string; o: number }> = ({ x, y, f, c, o }) => (
  <g opacity={o}>
    {Array.from({ length: 16 }).map((_, i) => {
      const a = (i / 16) * Math.PI * 2 + f * 0.01;
      return <polygon key={i} points={`${x},${y} ${x + Math.cos(a - 0.08) * 1400},${y + Math.sin(a - 0.08) * 1400} ${x + Math.cos(a + 0.08) * 1400},${y + Math.sin(a + 0.08) * 1400}`} fill={c} />;
    })}
  </g>
);

// ---------- предметы ----------
const ShoeBox: React.FC<{ lid: number; f: number }> = ({ lid, f }) => (
  <g>
    <ellipse cx={0} cy={250} rx={420} ry={50} fill="#000" opacity={0.35} style={{ filter: "blur(14px)" }} />
    {/* дно коробки */}
    <path d="M -380,-40 L 300,-40 L 400,-110 L 400,180 L 300,250 L -380,250 Z" fill="#c8641e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 300,-40 L 400,-110 L 400,180 L 300,250 Z" fill="#9a4614" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-330} y={30} width={300} height={120} rx={10} fill="#f4ead8" stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((i) => <rect key={i} x={-310} y={50 + i * 32} width={i ? 180 : 240} height={14} rx={7} fill={i ? "#c9b89a" : "#3a2a20"} />)}
    <path d="M 40,140 C 120,60 220,60 260,110" stroke="#f4ead8" strokeWidth={18} fill="none" strokeLinecap="round" />
    {/* кроссовок внутри */}
    {lid > 0.05 ? (
      <g transform={`translate(-20,${-40 - 30 * lid})`} opacity={Math.min(1, lid * 2)}>
        <Glow x={20} y={-40} r={260} c="#ffe8a0" o={0.35 * lid} />
        <path d="M -230,0 C -230,-70 -150,-110 -60,-100 C 0,-150 80,-150 130,-120 C 190,-90 240,-60 250,-10 L 250,20 L -230,20 Z" fill="#f6f3ee" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -230,20 L 250,20 L 250,-5 L -230,-5 Z" fill="#d83a3a" stroke={INK} strokeWidth={5} />
        <path d="M -40,-60 C 20,-40 90,-50 140,-80" stroke="#d83a3a" strokeWidth={16} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={-20 + i * 30} y1={-120 + i * 6} x2={10 + i * 30} y2={-100 + i * 6} stroke={INK} strokeWidth={5} />)}
      </g>
    ) : null}
    {/* крышка */}
    <g transform={`translate(${-60 * lid},${-260 * lid}) rotate(${-14 * lid} 0 -40)`}>
      <path d="M -400,-40 L 310,-40 L 420,-120 L -290,-120 Z" fill="#e07a2a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -400,-40 L 310,-40 L 310,10 L -400,10 Z" fill="#d06a20" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 310,-40 L 420,-120 L 420,-70 L 310,10 Z" fill="#a84e16" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -340,-60 L 260,-60" stroke="#fff" strokeWidth={6} opacity={0.25} />
    </g>
    {lid > 0.3 ? Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2 + f * 0.05, r = 300 + 40 * Math.sin(f / 5 + i);
      return <polygon key={i} points="0,-22 6,-6 22,0 6,6 0,22 -6,6 -22,0 -6,-6" transform={`translate(${Math.cos(a) * r},${-80 + Math.sin(a) * r * 0.5}) scale(${0.6 + 0.4 * Math.sin(f / 4 + i)})`} fill="#fff3c0" opacity={lid} />;
    }) : null}
  </g>
);
const Alarm: React.FC<{ f: number; ring: number }> = ({ f, ring }) => {
  const sh = ring ? Math.sin(f * 2.4) * 7 * ring : 0;
  return (
    <g transform={`rotate(${sh})`}>
      <ellipse cx={0} cy={330} rx={300} ry={40} fill="#000" opacity={0.35} style={{ filter: "blur(14px)" }} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 150},-230 A 90 90 0 0 ${s > 0 ? 1 : 0} ${s * 290},-90 Z`} fill="#c8ccd6" stroke={INK} strokeWidth={6} transform={`rotate(${s * ring * Math.sin(f * 3) * 8} ${s * 200} -160)`} />
          <line x1={s * 200} y1={240} x2={s * 260} y2={320} stroke={INK} strokeWidth={16} strokeLinecap="round" />
        </g>
      ))}
      <rect x={-12} y={-290} width={24} height={60} fill={INK} />
      <circle r={270} fill="#d84a3a" stroke={INK} strokeWidth={7} />
      <circle r={225} fill="#f6f1e6" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-200} x2={0} y2={i % 3 ? -180 : -165} stroke={INK} strokeWidth={i % 3 ? 5 : 10} transform={`rotate(${i * 30})`} strokeLinecap="round" />)}
      <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={0} y1={0} x2={-95} y2={55} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <circle r={18} fill="#d84a3a" stroke={INK} strokeWidth={5} />
      <path d="M -170,-120 A 200 200 0 0 1 -60,-200" stroke="#fff" strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" />
      {ring ? [0, 1, 2].map((i) => (
        <g key={i} opacity={ring * (0.6 + 0.4 * Math.sin(f + i))}>
          <path d={`M ${-330 - i * 40},${-180 - i * 10} q -30,-40 0,-80`} stroke="#ffe08a" strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d={`M ${330 + i * 40},${-180 - i * 10} q 30,-40 0,-80`} stroke="#ffe08a" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
      )) : null}
    </g>
  );
};
const Phone: React.FC<{ f: number; n: number; pulse: number }> = ({ f, n, pulse }) => {
  const rows = Math.min(n, 30);
  return (
    <g>
      <ellipse cx={0} cy={760} rx={360} ry={50} fill="#000" opacity={0.4} style={{ filter: "blur(16px)" }} />
      <rect x={-330} y={-700} width={660} height={1400} rx={80} fill="#0e0f14" stroke={INK} strokeWidth={8} />
      <rect x={-300} y={-670} width={600} height={1340} rx={58} fill="#f4f1ea" />
      <rect x={-80} y={-660} width={160} height={36} rx={18} fill="#0e0f14" />
      {/* шапка приложения */}
      <rect x={-300} y={-620} width={600} height={230} fill="#f2b630" />
      <circle cx={-210} cy={-540} r={44} fill="#fff" stroke={INK} strokeWidth={5} />
      <path d="M -235,-540 l 18,18 l 32,-36" stroke="#2fa05a" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={150} y={-470} textAnchor="end" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={150} fill={INK} transform={`scale(${1 + 0.15 * pulse})`} style={{ transformOrigin: "150px -470px" }}>{n}</text>
      <rect x={-250} y={-450} width={170} height={20} rx={10} fill="#8a5a10" opacity={0.6} />
      {/* лента заказов */}
      <g>
        {Array.from({ length: 6 }).map((_, i) => {
          const k = rows - i;
          if (k <= 0) return null;
          const y = -350 + i * 165;
          return (
            <g key={k} transform={`translate(0,${y})`} opacity={1 - i * 0.12}>
              <rect x={-270} y={0} width={540} height={140} rx={24} fill="#fff" stroke="#e2dccf" strokeWidth={4} />
              <rect x={-245} y={25} width={90} height={90} rx={18} fill={["#f2b630", "#3fa0ff", "#e05a5a", "#5ac07a"][k % 4]} />
              <path d="M -225,85 l 25,-35 l 25,35 Z" fill="#fff" />
              <rect x={-130} y={35} width={240 - (k % 3) * 40} height={22} rx={11} fill="#2a2a32" />
              <rect x={-130} y={75} width={160} height={18} rx={9} fill="#c8c2b6" />
              <circle cx={220} cy={70} r={30} fill="#2fa05a" />
              <path d="M 205,70 l 10,10 l 20,-22" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
      </g>
      <rect x={-300} y={-670} width={600} height={1340} rx={58} fill="url(#scrGlare)" opacity={0.25} />
    </g>
  );
};
// лестница: этажи по 1500 px вверх
const FLOOR = 1500;
const Stair: React.FC<{ n: number; col: string }> = ({ n, col }) => {
  const y = -n * FLOOR;
  return (
    <g transform={`translate(0,${y})`}>
      <rect x={-W} y={-FLOOR + 200} width={W * 2} height={FLOOR} fill={col} />
      <rect x={-W} y={180} width={W * 2} height={40} fill="#0c1418" opacity={0.6} />
      {/* дверь квартиры */}
      <rect x={-470} y={-560} width={330} height={740} rx={8} fill="#5a3a2a" stroke={INK} strokeWidth={7} />
      <rect x={-440} y={-530} width={270} height={300} rx={6} fill="#6a4632" stroke={INK} strokeWidth={4} />
      <rect x={-440} y={-200} width={270} height={340} rx={6} fill="#6a4632" stroke={INK} strokeWidth={4} />
      <circle cx={-180} cy={-60} r={16} fill="#d8b04a" stroke={INK} strokeWidth={4} />
      {/* табличка этажа */}
      <rect x={120} y={-640} width={260} height={260} rx={30} fill="#f4f1ea" stroke={INK} strokeWidth={7} />
      <text x={250} y={-440} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={190} fill={n >= 9 ? "#d83a3a" : INK}>{n}</text>
      {/* ступени вверх */}
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={40 + i * 60} y={170 - (i + 1) * 70 - 520} width={W} height={34} fill="#3a4a50" stroke={INK} strokeWidth={4} transform="translate(0,0)" opacity={0} />
      ))}
      <path d={`M 60,180 ${Array.from({ length: 10 }).map((_, i) => `L ${60 + i * 60},${180 - i * 60} L ${120 + i * 60},${180 - i * 60}`).join(" ")} L 700,180 Z`} fill="#4a5a60" stroke={INK} strokeWidth={5} strokeLinejoin="round" transform="translate(0,0)" />
      <line x1={60} y1={40} x2={700} y2={-560} stroke="#c8b07a" strokeWidth={14} strokeLinecap="round" />
      {Array.from({ length: 7 }).map((_, i) => <line key={i} x1={100 + i * 90} y1={140 - i * 84} x2={100 + i * 90} y2={6 - i * 84} stroke={INK} strokeWidth={6} />)}
      {/* лампа */}
      <rect x={-60} y={-1000} width={120} height={40} rx={10} fill="#ffe9b0" />
      <Glow x={0} y={-960} r={220} c="#ffe0a0" o={0.25} />
    </g>
  );
};

// ---------- планы ----------
const SHOTS: Shot[] = [
  // 1. коробка падает в кадр, крышка приоткрывается на «кроссовками»
  { at: 0, render: (f, d) => {
    const lid = lin(f, WF(11) - 6 - 0, WF(11) + 8, 0, 1);
    const p = punch(f, WF(1) - 2, 0.05) + punch(f, WF(11) - 2, 0.07);
    return (
      <AbsoluteFill>
        <Bg mood="blue" f={f} />
        <Cam f={f} d={d} dr={{ z0: 1 + p, z1: 1.12 + p, r0: -2, r1: 1 }}>
          <Svg>
            <Rays x={540} y={860} f={f} c="#ffffff" o={0.05 + 0.08 * lid} />
            <g transform={`translate(540,${1000 - 1300 * (1 - lin(f, 0, 16, 0, 1, Easing.out(Easing.bounce)))})`}><ShoeBox lid={lid} f={f} /></g>
          </Svg>
        </Cam>
      </AbsoluteFill>
    );
  } },
  // 1b. всё лето: календарь листается июнь → август
  { at: WF(3) - 3, tr: "up", render: (f, d) => {
    const pages = Math.min(2, Math.floor(lin(f, 4, WF(8) - WF(3) - 4, 0, 2.99, Easing.linear)));
    const flip = (lin(f, 4, WF(8) - WF(3) - 4, 0, 2.99, Easing.linear) % 1);
    const M = ["06", "07", "08"];
    return (
      <AbsoluteFill>
        <Bg mood="gold" f={f} />
        <Cam f={f} d={d} dr={{ z0: 1.0, z1: 1.12, r0: 2, r1: -1 }}>
          <Svg>
            <Glow x={540} y={900} r={420} c="#ffd27a" o={0.2} />
            <g transform="translate(540,960)">
              <ellipse cx={0} cy={430} rx={360} ry={40} fill="#000" opacity={0.35} style={{ filter: "blur(14px)" }} />
              <rect x={-330} y={-380} width={660} height={780} rx={40} fill="#f6f1e6" stroke={INK} strokeWidth={8} />
              <rect x={-330} y={-380} width={660} height={190} rx={40} fill="#d84a3a" stroke={INK} strokeWidth={8} />
              {[-200, -70, 70, 200].map((x) => <rect key={x} x={x - 14} y={-430} width={28} height={90} rx={14} fill="#c8ccd6" stroke={INK} strokeWidth={5} />)}
              <text x={0} y={-230} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={110} fill="#fff">{M[pages]}</text>
              {Array.from({ length: 35 }).map((_, i) => {
                const crossed = i < (pages + 1) * 10 + Math.floor(flip * 10);
                const x = -260 + (i % 7) * 87, y = -130 + Math.floor(i / 7) * 100;
                return <g key={i}><rect x={x - 30} y={y - 30} width={60} height={60} rx={10} fill={i % 7 > 4 ? "#f2d8d0" : "#ece6d8"} />
                  {crossed ? <path d={`M ${x - 22},${y - 22} L ${x + 22},${y + 22} M ${x + 22},${y - 22} L ${x - 22},${y + 22}`} stroke="#d83a3a" strokeWidth={8} strokeLinecap="round" /> : null}</g>;
              })}
              {/* перелистываемый лист */}
              <g transform={`translate(0,-380) scale(1,${1 - Math.max(0, (flip - 0.75) * 4)})`} opacity={pages < 2 && flip > 0.75 ? 1 : 0}>
                <rect x={-330} y={0} width={660} height={780} rx={40} fill="#f6f1e6" stroke={INK} strokeWidth={8} />
              </g>
            </g>
          </Svg>
        </Cam>
      </AbsoluteFill>
    );
  } },
  // 1c. снова коробка — ради неё всё
  { at: WF(8) - 3, tr: "zoom", render: (f, d) => (
    <AbsoluteFill>
      <Bg mood="blue" f={f} />
      <Cam f={f} d={d} dr={{ z0: 1.15, z1: 1.3, r0: -2, r1: 1 }}>
        <Svg>
          <Rays x={540} y={860} f={f} c="#ffffff" o={0.12} />
          <g transform="translate(540,1000)"><ShoeBox lid={lin(f, WF(11) - WF(8) - 2, WF(11) - WF(8) + 10, 0, 1)} f={f} /></g>
        </Svg>
      </Cam>
    </AbsoluteFill>
  ) },
  // 2. ты — курьер: герой по пояс, жёлтая куртка, сумка-короб за спиной
  { at: WF(12) - 3, tr: "right", render: (f, d) => (
    <AbsoluteFill>
      <Bg mood="blue" f={f} />
      <Cam f={f} d={d} dr={{ z0: 1.0, z1: 1.1, r0: 1.5, r1: -0.5, oy: 35 }}>
        <Svg>
          <Glow x={540} y={760} r={420} c="#f2b630" o={0.12} />
          {/* короб-сумка за спиной */}
          <g transform="translate(540,880)">
            <rect x={-360} y={-260} width={720} height={560} rx={40} fill="#f2b630" stroke={INK} strokeWidth={8} />
            <rect x={-360} y={-260} width={720} height={90} rx={40} fill="#ffd060" stroke={INK} strokeWidth={6} />
            <path d="M -300,-120 L 300,-120" stroke="#c8871a" strokeWidth={8} />
          </g>
          <AnimeChar id="h2" look={HERO} x={540} y={760} s={1.0} t={f} expr={f > 12 ? "determined" : "neutral"} gaze={[0, 0]}>
            <path d="M -170,180 L -150,800 M 170,180 L 150,800" stroke="#2a2a30" strokeWidth={30} />
          </AnimeChar>
        </Svg>
      </Cam>
    </AbsoluteFill>
  ) },
  // 3. подъём в семь: будильник звенит, рука бьёт по нему
  { at: WF(14) - 3, tr: "down", render: (f, d) => {
    const hit = WF(17) - (WF(14) - 3) - 9;
    const hand = lin(f, hit - 6, hit, 0, 1, Easing.in(Easing.quad));
    const ring = f < hit ? 1 : 0;
    const [sx, sy] = shakeXY(f, hit, 18);
    return (
      <AbsoluteFill>
        <Bg mood="dawn" f={f} />
        <Cam f={f} d={d} dr={{ z0: 1.05, z1: 1.16, r0: -1, r1: 1.5, x0: sx, x1: sx, y0: sy, y1: sy }}>
          <Svg>
            <Glow x={540} y={900} r={380} c="#ff9a6a" o={0.2} />
            <g transform="translate(540,960)"><Alarm f={f} ring={ring} /></g>
            {/* рука героя сверху */}
            <g transform={`translate(560,${-500 + hand * 950})`}>
              <rect x={-110} y={-900} width={220} height={900} rx={90} fill={HERO.top} stroke={INK} strokeWidth={7} />
              <ellipse cx={0} cy={40} rx={130} ry={110} fill={HERO.skin} stroke={INK} strokeWidth={7} />
              <path d="M -70,90 L -70,130 M -20,100 L -20,145 M 30,100 L 30,145 M 75,85 L 75,125" stroke={HERO.skinSh} strokeWidth={8} strokeLinecap="round" />
            </g>
          </Svg>
        </Cam>
      </AbsoluteFill>
    );
  } },
  // 4. сумка за спиной: идёт по ночному городу
  { at: WF(17) - 3, tr: "left", render: (f, d) => (
    <AbsoluteFill>
      <Bg mood="night" f={f} dust={false} />
      <Cam f={f} d={d} dr={{ z0: 1.0, z1: 1.06, r0: -1, r1: 0.5 }}>
        <Svg>
          {/* силуэты домов едут назад */}
          {Array.from({ length: 10 }).map((_, i) => {
            const x = ((i * 260 - f * 9) % 2600 + 2600) % 2600 - 400, h = 500 + random("bh" + i) * 600;
            return (
              <g key={i}>
                <rect x={x} y={1300 - h} width={230} height={h} fill="#1c2440" />
                {Array.from({ length: 8 }).map((_, k) => <rect key={k} x={x + 30 + (k % 2) * 100} y={1300 - h + 60 + Math.floor(k / 2) * 110} width={60} height={70} fill="#ffd36a" opacity={random("w" + i + k) > 0.5 ? 0.7 : 0.1} />)}
              </g>
            );
          })}
          <rect x={0} y={1300} width={W} height={700} fill="#141a2c" />
          {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={((i * 300 - f * 16) % 1800 + 1800) % 1800 - 300} y={1520} width={160} height={14} rx={7} fill="#3a4466" />)}
          <g transform={`translate(0,${-Math.abs(Math.sin(f / 4)) * 14})`}>
            <g transform="translate(540,620) rotate(-4)">
              <rect x={-210} y={-170} width={420} height={330} rx={26} fill="#f2b630" stroke={INK} strokeWidth={7} />
              <rect x={-210} y={-170} width={420} height={60} rx={26} fill="#ffd060" stroke={INK} strokeWidth={5} />
            </g>
            <AnimeChar id="h4" look={HERO} x={540} y={520} s={0.55} t={f} expr="determined" legs={{ ph: f, mode: "walk" }} side={0.6} gaze={[0.8, 0]} />
          </g>
        </Svg>
      </Cam>
    </AbsoluteFill>
  ) },
  // 5. тридцать заказов: камера влетает в телефон, счётчик бежит 1 → 30
  { at: WF(20) - 3, tr: "zoom", render: (f, d) => {
    const n = Math.max(1, Math.round(lin(f, 4, WF(23) - WF(20) + 6, 1, 30, Easing.inOut(Easing.quad))));
    const pulse = n === 30 ? Math.max(0, 1 - (f - (WF(23) - WF(20) + 6)) / 8) : 0;
    return (
      <AbsoluteFill>
        <Bg mood="teal" f={f} />
        <Cam f={f} d={d} dr={{ z0: 0.9, z1: 1.0, r0: -3, r1: 2 }}>
          <Svg>
            <defs><linearGradient id="scrGlare" x1="0" y1="0" x2="1" y2="1"><stop offset="0.3" stopColor="#fff" stopOpacity="0" /><stop offset="0.45" stopColor="#fff" stopOpacity="1" /><stop offset="0.6" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
            <g transform="translate(540,960)"><Phone f={f} n={n} pulse={pulse} /></g>
          </Svg>
        </Cam>
      </AbsoluteFill>
    );
  } },
  // 6. этажи: камера летит вверх по лестнице 3 → 9, потом вбок к другому «девятому»
  { at: WF(24) - 3, tr: "up", render: (f) => {
    const s0 = WF(24) - 3, n9 = WF(28) - s0, again = WF(29) - s0;
    const climb = lin(f, n9 - 10, n9 + 2, 3, 9, Easing.inOut(Easing.cubic));
    const side = lin(f, again - 5, again + 4, 0, 1, Easing.inOut(Easing.cubic));
    const camY = -climb * FLOOR - 260;
    const sp = Math.abs(lin(f + 1, n9 - 10, n9 + 2, 3, 9, Easing.inOut(Easing.cubic)) - climb) * FLOOR + Math.abs(lin(f + 1, again - 5, again + 4, 0, 1, Easing.inOut(Easing.cubic)) - side) * 2200;
    const tired = f > again ? "hurt" : f > n9 ? "sad" : "determined";
    const body = (
      <Svg>
        <g transform={`translate(${540 - side * 2200},${960 - camY})`}>
          {[3, 4, 5, 6, 7, 8, 9].map((n) => <Stair key={n} n={n} col={n % 2 ? "#24343a" : "#203036"} />)}
        </g>
        <g transform={`translate(${540 + (1 - side) * 2200 - 0},${960 - (-9 * FLOOR - 260)})`}>
          <Stair n={9} col="#2c2a3a" />
        </g>
        {f > n9 - 4 ? (
          <g transform={`translate(${-side * 2200},0)`}>
            <g transform="translate(420,1180)"><rect x={-215} y={-150} width={430} height={340} rx={26} fill="#f2b630" stroke="#14101c" strokeWidth={7} /><rect x={-215} y={-150} width={430} height={60} rx={26} fill="#ffd060" stroke="#14101c" strokeWidth={5} /></g>
            <AnimeChar id="h6" look={HERO} x={420} y={1000} s={0.6} t={f} expr={f > n9 + 4 ? "sad" : "determined"} legs={{ ph: 0, mode: "stand" }} headDown={0.4} gaze={[0.6, 0.2]} side={0.4} />
          </g>
        ) : null}
        {side > 0.5 ? (
          <g transform={`translate(${(1 - side) * 2200},0)`}>
            <g transform="translate(430,1195)"><rect x={-215} y={-150} width={430} height={340} rx={26} fill="#f2b630" stroke="#14101c" strokeWidth={7} /><rect x={-215} y={-150} width={430} height={60} rx={26} fill="#ffd060" stroke="#14101c" strokeWidth={5} /></g>
            <AnimeChar id="h7" look={HERO} x={430} y={1010} s={0.6} t={f} expr={tired} legs={{ ph: 0, mode: "stand" }} headDown={1.0} tilt={-4} gaze={[0, 0.8]} />
            {[0, 1, 2].map((i) => {
              const k = ((f * 2 + i * 13) % 30) / 30;
              return <path key={i} d="M 0,0 C 8,12 8,24 0,28 C -8,24 -8,12 0,0 Z" fill="#9fdcff" stroke={INK} strokeWidth={3} transform={`translate(${420 + i * 60},${980 + k * 120}) scale(${1.4})`} opacity={1 - k} />;
            })}
          </g>
        ) : null}
      </Svg>
    );
    return (
      <AbsoluteFill>
        <Bg mood="teal" f={f} dust={false} />
        <AbsoluteFill style={{ filter: sp > 30 ? `blur(${Math.min(12, sp / 30)}px)` : undefined }}>{body}</AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,230,170,0.12), rgba(0,0,0,0))" }} />
      </AbsoluteFill>
    );
  } },
];

export const SalarySample: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}`}</style>
      <Edit f={f} shots={SHOTS} end={SAMPLE_END} />
      <Vignette />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [SAMPLE_END - 8, SAMPLE_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("salary/voice_ru.mp3")} /></Sequence>
    </AbsoluteFill>
  );
};
void H;
