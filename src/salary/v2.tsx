// «Первая зарплата» v2 — первые 15 с. Подробные места (комната, улица, подъезд), камера всё время едет внутри места
// от предмета к предмету по словам; между местами — быстрые пролёты с размытием. Звук: scripts/salary_sound.py.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { AnimeChar, Look } from "../esport/anime";
import { Edit, Shot, WF, FPS, LEAD, W, H, INK, clamp } from "./kit";

export const HERO: Look = {
  skin: "#f3c9a4", skinSh: "#d99c7a", hair: "#2a1c16", hairSh: "#140c08", hairStyle: "messy",
  top: "#f2b630", topSh: "#c8871a", hood: true, iris: "#5a3a22", pants: "#2e3550", pantsSh: "#181c2c", shoe: "#e8e4dc",
};
export const V2_END = WF(31) - 4;

// ---------- камера внутри места ----------
type K = [number, number, number, number, number?]; // кадр, x, y, zoom, поворот°
const EZ = Easing.bezier(0.6, 0, 0.15, 1);
export const camAt = (f: number, keys: K[]) => {
  if (f <= keys[0][0]) return { x: keys[0][1], y: keys[0][2], z: keys[0][3], r: keys[0][4] ?? 0 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f <= b[0]) {
      const u = EZ((f - a[0]) / Math.max(1, b[0] - a[0]));
      return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, z: a[3] * Math.pow(b[3] / a[3], u), r: (a[4] ?? 0) + ((b[4] ?? 0) - (a[4] ?? 0)) * u };
    }
  }
  const l = keys[keys.length - 1];
  return { x: l[1], y: l[2], z: l[3], r: l[4] ?? 0 };
};
type C = ReturnType<typeof camAt>;
/** «дыхание» камеры: никогда не стоит на месте */
const breathe = (c: C, f: number): C => ({ ...c, x: c.x + Math.sin(f / 23) * 6 / c.z, y: c.y + Math.cos(f / 29) * 5 / c.z, z: c.z * (1 + 0.0009 * f), r: c.r + Math.sin(f / 37) * 0.5 });
const WorldView: React.FC<{ f: number; keys: K[]; shake?: number[]; children: (f: number) => React.ReactNode }> = ({ f, keys, shake = [], children }) => {
  const pos = (g: number) => {
    const c = breathe(camAt(g, keys), g);
    for (const s of shake) { const k = g - s; if (k >= 0 && k < 9) { const a = (k % 2 ? -1 : 1) * 16 * (1 - k / 9) / c.z; c.x += a; c.y -= a * 0.6; } }
    return c;
  };
  const c = pos(f), p = pos(f - 1);
  const v = Math.hypot((c.x - p.x) * c.z, (c.y - p.y) * c.z) + Math.abs(Math.log(c.z / p.z)) * 1400;
  const tr = (q: C) => `translate(540,960) rotate(${q.r}) scale(${q.z}) translate(${-q.x},${-q.y})`;
  const n = v > 14 ? 4 : 1;
  return (
    <AbsoluteFill style={{ filter: v > 14 ? `blur(${Math.min(9, v / 28)}px)` : undefined }}>
      {Array.from({ length: n }).map((_, i) => {
        const k = n === 1 ? 0 : i / (n - 1);
        const q = { x: c.x + (p.x - c.x) * k * 1.4, y: c.y + (p.y - c.y) * k * 1.4, z: c.z * Math.pow(p.z / c.z, k * 1.4), r: c.r + (p.r - c.r) * k };
        return (
          <svg key={i} width={W} height={H} style={{ position: "absolute", opacity: n === 1 ? 1 : i === 0 ? 1 : 0.35 }}>
            <g transform={tr(q)}>{children(f)}</g>
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- общие детали ----------
const Shadow: React.FC<{ x: number; y: number; rx: number; o?: number }> = ({ x, y, rx, o = 0.35 }) => <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.12} fill="#000" opacity={o} style={{ filter: "blur(6px)" }} />;
const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 0.4 }) => <circle cx={x} cy={y} r={r} fill={c} opacity={o} style={{ filter: `blur(${r / 2.5}px)` }} />;
const Sparkle: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) => (
  <polygon points="0,-22 6,-6 22,0 6,6 0,22 -6,6 -22,0 -6,-6" transform={`translate(${x},${y}) scale(${s})`} fill="#fff6c8" opacity={o} />
);
const Num: React.FC<{ x: number; y: number; size: number; c: string; children: React.ReactNode; anchor?: "middle" | "start" | "end" }> = ({ x, y, size, c, children, anchor = "middle" }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Montserrat, Arial" fontWeight={900} fontSize={size} fill={c}>{children}</text>
);
const Sneaker: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -230,0 C -230,-70 -150,-110 -60,-100 C 0,-150 80,-150 130,-120 C 190,-90 240,-60 250,-10 L 250,20 L -230,20 Z" fill="#f6f3ee" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -230,20 L 250,20 L 250,-5 L -230,-5 Z" fill="#d83a3a" stroke={INK} strokeWidth={5} />
    <path d="M -40,-60 C 20,-40 90,-50 140,-80" stroke="#d83a3a" strokeWidth={16} fill="none" strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-20 + i * 30} y1={-120 + i * 6} x2={10 + i * 30} y2={-100 + i * 6} stroke={INK} strokeWidth={5} />)}
  </g>
);
const CourierBag: React.FC<{ w?: number }> = ({ w = 1 }) => (
  <g transform={`scale(${w})`}>
    <rect x={-210} y={-170} width={420} height={330} rx={26} fill="#f2b630" stroke={INK} strokeWidth={7} />
    <rect x={-210} y={-170} width={420} height={60} rx={26} fill="#ffd060" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={20} r={56} fill="#fff4d0" stroke={INK} strokeWidth={5} />
    <path d="M -24,20 l 18,18 l 32,-36" stroke="#2fa05a" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Clock: React.FC<{ f: number; ring: number; s?: number }> = ({ f, ring, s = 1 }) => {
  const sh = ring ? Math.sin(f * 2.4) * 8 * ring : 0;
  return (
    <g transform={`scale(${s}) rotate(${sh})`}>
      {[-1, 1].map((k) => <path key={k} d={`M ${k * 150},-230 A 90 90 0 0 ${k > 0 ? 1 : 0} ${k * 290},-90 Z`} fill="#c8ccd6" stroke={INK} strokeWidth={6} transform={`rotate(${k * ring * Math.sin(f * 3) * 10} ${k * 200} -160)`} />)}
      {[-1, 1].map((k) => <line key={"l" + k} x1={k * 190} y1={230} x2={k * 250} y2={310} stroke={INK} strokeWidth={16} strokeLinecap="round" />)}
      <circle r={270} fill="#d84a3a" stroke={INK} strokeWidth={8} />
      <circle r={225} fill="#f6f1e6" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-200} x2={0} y2={i % 3 ? -180 : -165} stroke={INK} strokeWidth={i % 3 ? 5 : 10} transform={`rotate(${i * 30})`} strokeLinecap="round" />)}
      <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={110} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <circle r={18} fill="#d84a3a" stroke={INK} strokeWidth={5} />
      {ring ? [0, 1, 2].map((i) => (
        <g key={i} opacity={ring * (0.6 + 0.4 * Math.sin(f + i))}>
          <path d={`M ${-330 - i * 40},${-180 - i * 10} q -30,-40 0,-80`} stroke="#ffe08a" strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d={`M ${330 + i * 40},${-180 - i * 10} q 30,-40 0,-80`} stroke="#ffe08a" strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
      )) : null}
    </g>
  );
};

// ---------- 1. КОМНАТА (вечер → утро) ----------
const Room: React.FC<{ f: number; morning: number; calPage: number; calFlip: number; photoGlow: number; ring: number; heroMode: "sit" | "sleep" | "jump"; jumpK: number; slap: number }> = (p) => {
  const { f, morning } = p;
  const M = ["06", "07", "08"];
  const crossed = (p.calPage + 1) * 10 + Math.floor(p.calFlip * 10);
  return (
    <g>
      {/* стена */}
      <rect x={-2200} y={-1700} width={4400} height={2300} fill={morning > 0.5 ? "#3c4a6a" : "#2c2a48"} />
      {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-2200 + i * 150} y={-1700} width={6} height={2300} fill="#ffffff" opacity={0.035} />)}
      <rect x={-2200} y={560} width={4400} height={40} fill="#1a1626" />
      <rect x={-2200} y={600} width={4400} height={1100} fill="#4a3428" />
      {Array.from({ length: 16 }).map((_, i) => <line key={i} x1={-2200 + i * 300} y1={600} x2={-2600 + i * 340} y2={1700} stroke="#2e2018" strokeWidth={6} />)}
      {/* окно */}
      <g transform="translate(-1150,-520)">
        <rect x={-380} y={-420} width={760} height={760} fill="#1a1626" stroke={INK} strokeWidth={10} />
        <rect x={-360} y={-400} width={720} height={720} fill={morning > 0.5 ? "#f2b48a" : "#2a2a6a"} />
        <rect x={-360} y={-400} width={720} height={360} fill={morning > 0.5 ? "#8ab0e8" : "#18184a"} opacity={0.9} />
        {morning > 0.5 ? <circle cx={170} cy={80} r={90} fill="#ffe8b0" /> : <circle cx={200} cy={-250} r={60} fill="#f4f0dc" />}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const h = 220 + ((i * 97) % 260), x = -360 + i * 106;
          return (
            <g key={i}>
              <rect x={x} y={320 - h} width={96} height={h} fill={morning > 0.5 ? "#5a4a6a" : "#121232"} />
              {Array.from({ length: 6 }).map((_, k) => <rect key={k} x={x + 14 + (k % 2) * 40} y={340 - h + Math.floor(k / 2) * 60} width={24} height={30} fill="#ffd36a" opacity={morning > 0.5 ? 0.15 : random("ww" + i + k) > 0.4 ? 0.9 : 0.15} />)}
            </g>
          );
        })}
        <line x1={0} y1={-400} x2={0} y2={320} stroke="#1a1626" strokeWidth={14} />
        <line x1={-360} y1={-40} x2={360} y2={-40} stroke="#1a1626" strokeWidth={14} />
        <path d={`M -400,-440 L -260,-440 C ${-280 + Math.sin(f / 20) * 10},0 ${-250},200 -300,380 L -420,380 Z`} fill="#6a3a5a" stroke={INK} strokeWidth={6} />
        <path d={`M 400,-440 L 260,-440 C ${280 - Math.sin(f / 20) * 10},0 250,200 300,380 L 420,380 Z`} fill="#6a3a5a" stroke={INK} strokeWidth={6} />
      </g>
      {/* стол с лампой, ноутбуком, кружкой */}
      <g transform="translate(-1250,300)">
        <rect x={-420} y={0} width={840} height={40} fill="#7a5638" stroke={INK} strokeWidth={6} />
        <rect x={-390} y={40} width={30} height={260} fill="#5a3e28" /><rect x={360} y={40} width={30} height={260} fill="#5a3e28" />
        <path d="M -300,0 L -300,-200 L -180,-300" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M -240,-340 L -100,-300 L -150,-230 Z" fill="#3a5a8a" stroke={INK} strokeWidth={6} />
        {morning < 0.5 ? <polygon points="-130,-260 -170,-240 -60,0 140,0" fill="#ffe0a0" opacity={0.25} /> : null}
        <rect x={-60} y={-170} width={300} height={170} rx={10} fill="#1c2030" stroke={INK} strokeWidth={6} />
        <rect x={-46} y={-156} width={272} height={140} rx={6} fill="#2a4a7a" />
        <circle cx={330} cy={-40} r={40} fill="#f4f1ea" stroke={INK} strokeWidth={5} />
      </g>
      {/* календарь на стене */}
      <g transform="translate(-150,-620)">
        <rect x={-150} y={-170} width={300} height={360} rx={18} fill="#f6f1e6" stroke={INK} strokeWidth={6} />
        <rect x={-150} y={-170} width={300} height={90} rx={18} fill="#d84a3a" stroke={INK} strokeWidth={6} />
        <Num x={0} y={-105} size={56} c="#fff">{M[p.calPage]}</Num>
        {Array.from({ length: 28 }).map((_, i) => {
          const x = -115 + (i % 7) * 38, y = -40 + Math.floor(i / 7) * 52;
          return <g key={i}><rect x={x - 14} y={y - 14} width={28} height={28} rx={5} fill="#ece6d8" />{i < crossed ? <path d={`M ${x - 10},${y - 10} L ${x + 10},${y + 10} M ${x + 10},${y - 10} L ${x - 10},${y + 10}`} stroke="#d83a3a" strokeWidth={5} strokeLinecap="round" /> : null}</g>;
        })}
        {p.calFlip > 0.7 && p.calPage < 2 ? <rect x={-150} y={-170} width={300} height={360 * (1 - (p.calFlip - 0.7) / 0.3)} rx={18} fill="#f6f1e6" stroke={INK} strokeWidth={6} /> : null}
      </g>
      {/* фото кроссовок на скотче */}
      <g transform="translate(520,-560) rotate(-4)">
        <Glow x={0} y={0} r={260} c="#ffe8a0" o={0.3 * p.photoGlow} />
        <rect x={-190} y={-140} width={380} height={280} fill="#fbf8f2" stroke={INK} strokeWidth={6} />
        <rect x={-170} y={-120} width={340} height={210} fill="#e8d8c8" />
        <g transform="translate(0,20)"><Sneaker s={0.6} /></g>
        <rect x={-210} y={-160} width={90} height={34} fill="#f4e6a0" opacity={0.85} transform="rotate(-30 -165 -143)" />
        <rect x={120} y={-160} width={90} height={34} fill="#f4e6a0" opacity={0.85} transform="rotate(30 165 -143)" />
        {p.photoGlow > 0 ? [0, 1, 2, 3, 4, 5].map((i) => <Sparkle key={i} x={Math.cos(i + f / 8) * 240} y={Math.sin(i * 2 + f / 9) * 170} s={0.8 + 0.4 * Math.sin(f / 4 + i)} o={p.photoGlow} />) : null}
      </g>
      {/* постер и полка */}
      <g transform="translate(1050,-620)">
        <rect x={-130} y={-180} width={260} height={360} fill="#3a7a9a" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-30} r={80} fill="#f2b630" /><rect x={-90} y={90} width={180} height={24} rx={12} fill="#fff" opacity={0.6} />
      </g>
      {/* кровать */}
      <g transform="translate(250,380)">
        <rect x={-520} y={-260} width={60} height={480} rx={10} fill="#6a4a32" stroke={INK} strokeWidth={6} />
        <rect x={-500} y={60} width={1040} height={140} rx={14} fill="#6a4a32" stroke={INK} strokeWidth={6} />
        <rect x={-480} y={-20} width={1000} height={100} rx={20} fill="#e8e4f0" stroke={INK} strokeWidth={6} />
        <rect x={-470} y={-90} width={260} height={90} rx={40} fill="#f6f3fa" stroke={INK} strokeWidth={6} />
      </g>
      {/* герой */}
      {p.heroMode === "sit" ? (
        <g>
          <AnimeChar id="rh" look={HERO} x={260} y={40} s={0.36} t={f} expr={morning < 0.5 ? "tired" : "neutral"} gaze={[-0.5, -0.2]} side={-0.3} rim="#ffd9a0" />
        </g>
      ) : (
        <g transform={`translate(-60,${270 - p.jumpK * 280}) rotate(${-82 * (1 - p.jumpK)})`}>
          <AnimeChar id="rs" look={HERO} x={0} y={0} s={0.36} t={f} expr={p.heroMode === "sleep" ? "sleep" : "shocked"} gaze={[0.6, 0]} rim="#ffe8c0" />
        </g>
      )}
      {/* одеяло спереди */}
      <path d={`M -230,${p.heroMode === "sit" ? 380 : 300} C 100,${p.heroMode === "sit" ? 330 : 250} 500,${p.heroMode === "sit" ? 350 : 270} 790,${p.heroMode === "sit" ? 360 : 290} L 790,470 L -230,470 Z`} fill="#3a6aa8" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M ${-150 + i * 190},400 l 60,-40`} stroke="#5a8ac8" strokeWidth={8} />)}
      {/* сумка курьера у кровати */}
      <g transform="translate(-560,470) rotate(-6)"><Shadow x={0} y={170} rx={240} /><CourierBag w={0.75} /></g>
      {/* тумбочка с будильником */}
      <g transform="translate(1000,420)">
        <rect x={-180} y={-60} width={360} height={240} rx={10} fill="#7a5638" stroke={INK} strokeWidth={6} />
        <rect x={-150} y={0} width={300} height={70} rx={8} fill="#6a4a30" stroke={INK} strokeWidth={4} />
        <g transform="translate(-20,-160)"><Clock f={f} ring={p.ring} s={0.36} /></g>
        <rect x={60} y={-80} width={90} height={20} rx={8} fill="#1c2030" />
        {p.slap > 0 ? (
          <g transform={`translate(-20,${-600 + p.slap * 340})`}>
            <rect x={-60} y={-500} width={120} height={500} rx={50} fill={HERO.top} stroke={INK} strokeWidth={6} />
            <ellipse cx={0} cy={20} rx={72} ry={60} fill={HERO.skin} stroke={INK} strokeWidth={6} />
          </g>
        ) : null}
      </g>
      {/* свет */}
      <rect x={-2200} y={-1700} width={4400} height={3400} fill={morning > 0.5 ? "#ffd8a0" : "#3a2a6a"} opacity={morning > 0.5 ? 0.08 : 0.18} style={{ mixBlendMode: "multiply" }} />
      {morning > 0.5 ? <polygon points="-1500,-900 -800,-900 600,1700 -300,1700" fill="#ffe6b0" opacity={0.12} /> : <Glow x={-1430} y={-30} r={300} c="#ffd080" o={0.25} />}
    </g>
  );
};

// ---------- 2. УЛИЦА (утро) ----------
const STREET_V = 7; // скорость героя, px/кадр
const PHONE_AT = WF(20) - (WF(17) - 3) - 2; // герой останавливается и смотрит в телефон
const Street: React.FC<{ f: number; n: number; screenOn: number }> = ({ f, n, screenOn }) => {
  const hx = Math.min(f, PHONE_AT) * STREET_V;
  return (
    <g>
      <rect x={-2000} y={-2400} width={6000} height={2000} fill="#8ab8e8" />
      <rect x={-2000} y={-900} width={6000} height={500} fill="#f2c8a0" opacity={0.6} />
      {/* дальние дома */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = -1800 + i * 420 + hx * 0.4, h = 900 + ((i * 131) % 700);
        return <rect key={"d" + i} x={x} y={-420 - h} width={380} height={h} fill="#8a9ac8" opacity={0.7} />;
      })}
      {/* ближние дома с витринами */}
      {Array.from({ length: 10 }).map((_, i) => {
        const x = -1800 + i * 620, h = 1300 + ((i * 89) % 400);
        const col = ["#c86a4a", "#e8b060", "#6a8ac0", "#a86aa0", "#5aa080"][i % 5];
        return (
          <g key={"h" + i}>
            <rect x={x} y={-200 - h} width={600} height={h} fill={col} stroke={INK} strokeWidth={6} />
            {Array.from({ length: 12 }).map((_, k) => <rect key={k} x={x + 50 + (k % 3) * 180} y={-200 - h + 80 + Math.floor(k / 3) * 260} width={120} height={160} fill="#f4ecd8" stroke={INK} strokeWidth={4} />)}
            <rect x={x + 40} y={-420} width={520} height={220} fill="#2a3a5a" stroke={INK} strokeWidth={5} />
            <rect x={x + 40} y={-470} width={520} height={50} fill={i % 2 ? "#d84a3a" : "#3a8a5a"} stroke={INK} strokeWidth={5} />
            {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M ${x + 40 + k * 104},-420 l 52,40 l 52,-40`} fill={i % 2 ? "#f4f1ea" : "#e8c060"} />)}
          </g>
        );
      })}
      {/* тротуар и дорога */}
      <rect x={-2000} y={-200} width={6000} height={260} fill="#c8bca8" />
      {Array.from({ length: 40 }).map((_, i) => <line key={i} x1={-2000 + i * 160} y1={-200} x2={-2040 + i * 160} y2={60} stroke="#a89c88" strokeWidth={5} />)}
      <rect x={-2000} y={60} width={6000} height={40} fill="#8a8274" />
      <rect x={-2000} y={100} width={6000} height={900} fill="#3a3a44" />
      {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={-2000 + i * 400} y={500} width={200} height={24} fill="#f4f1ea" />)}
      {/* машины едут навстречу */}
      {[0, 1, 2].map((i) => {
        const x = ((3600 - f * 26 - i * 1300) % 5200 + 5200) % 5200 - 1600;
        const col = ["#d84a3a", "#3a8ad8", "#e8c040"][i];
        return (
          <g key={i} transform={`translate(${x},${330 + i * 120})`}>
            <path d="M -260,0 L -210,-110 L 170,-110 L 240,0 L 290,30 L 290,90 L -290,90 L -290,30 Z" fill={col} stroke={INK} strokeWidth={6} />
            <rect x={-180} y={-95} width={150} height={80} fill="#bfe0f8" stroke={INK} strokeWidth={4} /><rect x={0} y={-95} width={150} height={80} fill="#bfe0f8" stroke={INK} strokeWidth={4} />
            <circle cx={-170} cy={90} r={50} fill="#1a1a1a" stroke={INK} strokeWidth={5} /><circle cx={170} cy={90} r={50} fill="#1a1a1a" stroke={INK} strokeWidth={5} />
          </g>
        );
      })}
      {/* прохожие */}
      {[0, 1].map((i) => {
        const x = 1400 + i * 900 - f * 3;
        return <AnimeChar key={i} id={"ps" + i} look={{ ...HERO, top: i ? "#6a8ac0" : "#a86aa0", topSh: i ? "#4a6aa0" : "#804a80", hairStyle: i ? "long" : "short", hair: "#3a2a20", hood: false, pants: "#2a2a3a" }} x={x} y={-840} s={0.36} t={f + i * 9} legs={{ ph: f + i * 5, mode: "walk" }} expr="neutral" side={-0.7} gaze={[-0.8, 0]} mirror />;
      })}
      {/* фонарь */}
      <rect x={900} y={-1400} width={30} height={1220} fill="#2a2a34" /><rect x={860} y={-1440} width={110} height={60} rx={20} fill="#2a2a34" />
      {/* герой идёт */}
      <g transform={`translate(${hx},${f < PHONE_AT ? -Math.abs(Math.sin(f / 4)) * 10 : 0})`}>
        <Shadow x={0} y={-200} rx={170} />
        <g transform="translate(-120,-960) rotate(-4)"><CourierBag w={0.62} /></g>
        <AnimeChar id="sh" look={HERO} x={0} y={-920} s={0.42} t={f} expr="determined" legs={{ ph: f, mode: f < PHONE_AT ? "walk" : "stand" }} pose="phone" side={0.5} gaze={[0.3, 0.9]} headDown={0.6} rim="#fff0d0">
          {/* телефон в руках */}
          <g transform="translate(0,470) rotate(-8)">
            <rect x={-70} y={-120} width={140} height={240} rx={20} fill="#0e0f14" stroke={INK} strokeWidth={6} />
            <rect x={-60} y={-110} width={120} height={220} rx={14} fill={screenOn ? "#f4f1ea" : "#2a3a5a"} />
            {screenOn ? (
              <g>
                <rect x={-60} y={-110} width={120} height={50} rx={10} fill="#f2b630" />
                <Num x={40} y={-72} size={34} c={INK} anchor="end">{n}</Num>
                <circle cx={-38} cy={-85} r={12} fill="#fff" />
                {Array.from({ length: 4 }).map((_, i) => (
                  <g key={i} opacity={n > i ? 1 : 0.2}>
                    <rect x={-52} y={-48 + i * 38} width={104} height={30} rx={6} fill="#fff" stroke="#e2dccf" strokeWidth={2} />
                    <rect x={-46} y={-42 + i * 38} width={18} height={18} rx={4} fill={["#f2b630", "#3fa0ff", "#e05a5a", "#5ac07a"][(n + i) % 4]} />
                    <rect x={-22} y={-40 + i * 38} width={50} height={6} rx={3} fill="#2a2a32" />
                    <rect x={-22} y={-28 + i * 38} width={34} height={5} rx={2} fill="#c8c2b6" />
                    <circle cx={40} cy={-33 + i * 38} r={7} fill="#2fa05a" />
                  </g>
                ))}
              </g>
            ) : null}
          </g>
        </AnimeChar>
      </g>
      <rect x={-2000} y={-2400} width={6000} height={4000} fill="#ffd8a0" opacity={0.07} />
    </g>
  );
};

// ---------- 3. ПОДЪЕЗД ----------
const FL = 1000; // высота этажа
const Flight: React.FC<{ n: number; wall: string; f: number; lift?: boolean }> = ({ n, wall, f, lift }) => {
  const y = -n * FL;
  return (
    <g transform={`translate(0,${y})`}>
      <rect x={-1400} y={-FL} width={2800} height={FL} fill={wall} />
      <rect x={-1400} y={-FL} width={2800} height={FL * 0.45} fill="#e8e0d0" opacity={0.12} />
      <rect x={-1400} y={-20} width={2800} height={40} fill="#1a2428" />
      {/* площадка: дверь + табличка */}
      <rect x={-900} y={-640} width={300} height={620} rx={8} fill={n % 2 ? "#5a3a2a" : "#6a2e2e"} stroke={INK} strokeWidth={7} />
      <rect x={-870} y={-610} width={240} height={260} fill="#000" opacity={0.12} />
      <circle cx={-640} cy={-320} r={14} fill="#d8b04a" stroke={INK} strokeWidth={4} />
      <rect x={-560} y={-420} width={40} height={60} rx={6} fill="#f4f1ea" stroke={INK} strokeWidth={4} />
      <rect x={-460} y={-760} width={200} height={200} rx={24} fill="#f4f1ea" stroke={INK} strokeWidth={7} />
      <Num x={-360} y={-605} size={150} c={n >= 9 ? "#d83a3a" : INK}>{n}</Num>
      {/* лифт с крестом */}
      {lift ? (
        <g transform="translate(-60,-20)">
          <rect x={-150} y={-620} width={300} height={620} fill="#8a9098" stroke={INK} strokeWidth={7} />
          <line x1={0} y1={-620} x2={0} y2={0} stroke={INK} strokeWidth={6} />
          <rect x={-170} y={-700} width={340} height={60} rx={10} fill="#1c1c24" />
          <path d="M -90,-560 L 90,-60 M 90,-560 L -90,-60" stroke="#d83a3a" strokeWidth={26} strokeLinecap="round" />
        </g>
      ) : null}
      {/* лестница вверх */}
      <path d={`M 200,0 ${Array.from({ length: 11 }).map((_, i) => `L ${200 + i * 90},${-i * 90} L ${290 + i * 90},${-i * 90}`).join(" ")} L 1400,-990 L 1400,0 Z`} fill="#4a5a60" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <line x1={200} y1={-140} x2={1300} y2={-1130} stroke="#c8b07a" strokeWidth={14} strokeLinecap="round" />
      {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={250 + i * 100} y1={-50 - i * 90} x2={250 + i * 100} y2={-185 - i * 90} stroke={INK} strokeWidth={6} />)}
      {/* лампа */}
      <rect x={-200} y={-940} width={140} height={34} rx={10} fill="#ffe9b0" />
      <Glow x={-130} y={-900} r={260} c="#ffe0a0" o={0.18 + 0.04 * Math.sin(f / 3 + n)} />
    </g>
  );
};
const Stairs: React.FC<{ f: number; climb: number; tired: number; sweat: boolean; wall: string; lift: boolean; heroAt: { x: number; y: number; walk: boolean; s: number } }> = ({ f, climb, wall, lift, heroAt, tired, sweat }) => (
  <g>
    {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <Flight key={n} n={n} wall={n % 2 ? wall : wall + "e0"} f={f} lift={lift && n === 3} />)}
    <g>
      <g transform={`translate(${heroAt.x - 130},${heroAt.y + 330}) rotate(-6)`}><CourierBag w={0.5} /></g>
      <AnimeChar id="st" look={HERO} x={heroAt.x} y={heroAt.y} s={heroAt.s} t={f} legs={{ ph: f, mode: heroAt.walk ? "walk" : "stand" }} expr={tired > 1 ? "tired" : tired > 0 ? "sad" : "determined"} headDown={tired * 0.6} side={heroAt.walk ? 0.6 : 0} gaze={heroAt.walk ? [0.7, -0.3] : [0, 0.6]} rim="#ffe8c0" />
      {sweat ? [0, 1, 2].map((i) => {
        const k = ((f * 2 + i * 13) % 30) / 30;
        return <path key={i} d="M 0,0 C 8,12 8,24 0,28 C -8,24 -8,12 0,0 Z" fill="#9fdcff" stroke={INK} strokeWidth={3} transform={`translate(${heroAt.x - 60 + i * 60},${heroAt.y - 60 + k * 80}) scale(1.3)`} opacity={1 - k} />;
      }) : null}
    </g>
    {void climb}
  </g>
);

// ---------- монтаж ----------
const S2 = WF(17) - 3, S3 = WF(24) - 3;
const SHOTS: Shot[] = [
  { at: 0, render: (f) => {
    const morningAt = WF(14) - 6;
    const morning = f >= morningAt ? 1 : 0;
    const calU = lin3(f, WF(3), WF(7) + 4);
    const ringAt = WF(14), slapAt = WF(17) - 12;
    const keys: K[] = [
      [0, 200, -250, 0.5, -6], [14, 260, -60, 1.6, 2], [WF(2) - 4, 255, -50, 1.75, 1],
      [WF(3) + 2, -150, -620, 1.6, -2], [WF(8) - 2, -140, -610, 1.75, -1],
      [WF(9) + 4, 520, -560, 1.55, 1.5], [WF(11) + 6, 520, -560, 2.1, 0], [WF(12) - 6, 520, -540, 2.2, 0],
      [WF(12) + 6, 0, 120, 0.72, -1], [morningAt - 2, 40, 120, 0.78, 0],
      [morningAt + 8, 980, 260, 2.0, 3], [slapAt - 14, 980, 280, 2.1, -2], [slapAt + 4, 250, 80, 0.9, 0], [WF(17), 150, 60, 0.85, 1],
    ];
    const heroMode = f < morningAt ? "sit" : f < slapAt - 4 ? "sleep" : "jump";
    return (
      <WorldView f={f} keys={keys} shake={[WF(1) - 1, WF(11) - 1, ringAt, slapAt]}>
        {(g) => <Room f={g} morning={morning} calPage={Math.min(2, Math.floor(calU * 2.99))} calFlip={(calU * 2.99) % 1} photoGlow={interpolate(g, [WF(11) - 4, WF(11) + 4], [0, 1], clamp)}
          ring={g >= ringAt && g < slapAt ? 1 : 0} heroMode={heroMode} jumpK={interpolate(g, [slapAt - 4, slapAt + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })}
          slap={interpolate(g, [slapAt - 8, slapAt], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }) * (g < slapAt + 10 ? 1 : 0)} />}
      </WorldView>
    );
  } },
  { at: S2, tr: "right", render: (f) => {
    const t0 = WF(20) - S2, tEnd = S3 - S2;
    const n = Math.max(0, Math.round(interpolate(f, [t0 + 8, WF(23) - S2], [1, 30], clamp)));
    const hx = (g: number) => Math.min(g, PHONE_AT) * STREET_V;
    const keys: K[] = [
      [0, hx(0) - 200, -900, 0.62, 0], [t0 - 4, hx(t0 - 4) + 80, -760, 0.7, 1],
      [t0 + 8, hx(t0 + 8), -760, 6.0, -3], [tEnd, hx(tEnd), -760, 6.6, 2],
    ];
    return <WorldView f={f} keys={keys}>{(g) => <Street f={g} n={n} screenOn={g > t0 ? 1 : 0} />}</WorldView>;
  } },
  { at: S3, tr: "up", render: (f) => {
    const l0 = WF(26) - S3, n9 = WF(28) - S3, again = WF(29) - S3;
    // герой: на 3-м этаже у лифта → бегом вверх до 9-го → у двери
    const climb = interpolate(f, [l0 + 6, n9 + 2], [3, 9], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const onStairs = f > l0 + 6 && f < n9 + 2;
        const heroAt = onStairs ? { x: 700, y: -climb * FL - 620, walk: true, s: 0.34 } : { x: f < l0 + 6 ? 200 : -300, y: -Math.round(climb) * FL - 620, walk: false, s: 0.34 };
    if (f >= again - 4) {
      const g = f - (again - 4);
      const keys: K[] = [[0, -360, -9 * FL - 420, 0.95, 2], [10, -360, -9 * FL - 420, 1.05, 0], [60, -250, -9 * FL - 380, 1.25, -1]];
      return (
        <WorldView f={g} keys={keys}>
          {(h) => <Stairs f={h} climb={9} tired={2} sweat wall="#3a2e48" lift={false} heroAt={{ x: -250, y: -9 * FL - 620, walk: false, s: 0.34 }} />}
        </WorldView>
      );
    }
    const keys: K[] = [
      [0, -100, -3 * FL - 420, 0.9, -2], [l0, -80, -3 * FL - 420, 1.0, 0],
      [l0 + 8, 500, -3 * FL - 420, 0.95, 2], [n9 - 2, 500, -9 * FL - 420, 0.95, -2], [n9 + 10, -300, -9 * FL - 420, 1.2, 0], [again, -300, -9 * FL - 400, 1.3, 1],
    ];
    return (
      <WorldView f={f} keys={keys}>
        {(g) => <Stairs f={g} climb={climb} tired={g > n9 ? 1 : 0} sweat={g > n9 + 6} wall="#24343a" lift heroAt={heroAt} />}
      </WorldView>
    );
  } },
];
// «Опять девятый» — отдельный план, въезжает вбок
SHOTS.push({ at: WF(29) - 3, tr: "right", render: (f) => SHOTS[2].render(f + WF(29) - 3 - S3, 0) });
function lin3(f: number, a: number, b: number) { return interpolate(f, [a, b], [0, 1], clamp); }

export const SalaryV2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}`}</style>
      <Edit f={f} shots={SHOTS} end={V2_END} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [V2_END - 8, V2_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("salary/voice_ru.mp3")} /></Sequence>
      <Audio src={staticFile("salary/fx_sample.wav")} volume={0.38} />
    </AbsoluteFill>
  );
};
void random; void H;
