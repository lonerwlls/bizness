// «Первая зарплата» v3 — первые 15 с в стиле «тёмная драма» (по залетевшему ролику): крупные эмоции героя, тёмная палитра
// с одним акцентом, пятна света, строка «глава + время», интерфейсы, камера всегда едет, переходы — пролёты с размытием.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { AnimeChar } from "../esport/anime";
import { Edit, Shot, WF, FPS, LEAD, W, H, clamp } from "./kit";
import { HERO_D, DarkBg, Film, Hud, Fonts, ACC, clock } from "./dark";

export const V3_END = WF(31) - 4;
export const INK = "#07060a";
export const MONT = "Montserrat, Arial";
export const MONO = "Menlo, monospace";

// ---------- камера в «мире» ----------
export type K = [number, number, number, number, number?];
export const EZ = Easing.bezier(0.6, 0, 0.15, 1);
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
export const World: React.FC<{ f: number; keys: K[]; shake?: number[]; children: (f: number) => React.ReactNode }> = ({ f, keys, shake = [], children }) => {
  const pos = (g: number): C => {
    const c = camAt(g, keys);
    c.x += Math.sin(g / 23) * 6 / c.z; c.y += Math.cos(g / 29) * 5 / c.z; c.z *= 1 + 0.0012 * g; c.r += Math.sin(g / 37) * 0.6;
    for (const s of shake) { const k = g - s; if (k >= 0 && k < 9) { const a = (k % 2 ? -1 : 1) * 18 * (1 - k / 9) / c.z; c.x += a; c.y -= a * 0.6; } }
    return c;
  };
  const c = pos(f), p = pos(f - 1);
  const v = Math.hypot((c.x - p.x) * c.z, (c.y - p.y) * c.z) + Math.abs(Math.log(c.z / p.z)) * 1400;
  const tr = (q: C) => `translate(540,960) rotate(${q.r}) scale(${q.z}) translate(${-q.x},${-q.y})`;
  const n = v > 14 ? 4 : 1;
  return (
    <AbsoluteFill style={{ filter: v > 14 ? `blur(${Math.min(10, v / 26)}px)` : undefined }}>
      {Array.from({ length: n }).map((_, i) => {
        const k = n === 1 ? 0 : i / (n - 1);
        const q = { x: c.x + (p.x - c.x) * k * 1.4, y: c.y + (p.y - c.y) * k * 1.4, z: c.z * Math.pow(p.z / c.z, k * 1.4), r: c.r + (p.r - c.r) * k };
        return <svg key={i} width={W} height={H} style={{ position: "absolute", opacity: i === 0 ? 1 : 0.35 }}><g transform={tr(q)}>{children(f)}</g></svg>;
      })}
    </AbsoluteFill>
  );
};
export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 0.4 }) => <circle cx={x} cy={y} r={r} fill={c} opacity={o} style={{ filter: `blur(${r / 2.2}px)` }} />;
export const Beam: React.FC<{ x: number; y: number; w: number; h: number; c?: string; o?: number }> = ({ x, y, w, h, c = "#ffe2a8", o = 0.12 }) => (
  <g><polygon points={`${x - 50},${y} ${x + 50},${y} ${x + w / 2},${y + h} ${x - w / 2},${y + h}`} fill={c} opacity={o} style={{ filter: "blur(14px)" }} />
    <ellipse cx={x} cy={y + h} rx={w / 2} ry={w / 9} fill={c} opacity={o * 1.2} style={{ filter: "blur(8px)" }} /></g>
);
export const Sparkle: React.FC<{ x: number; y: number; s: number; c: string; o?: number }> = ({ x, y, s, c, o = 1 }) => (
  <polygon points="0,-22 6,-6 22,0 6,6 0,22 -6,6 -22,0 -6,-6" transform={`translate(${x},${y}) scale(${s})`} fill={c} opacity={o} />
);
export const Sneaker: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = ACC.teal }) => (
  <g transform={`scale(${s})`}>
    <path d="M -230,0 C -230,-70 -150,-110 -60,-100 C 0,-150 80,-150 130,-120 C 190,-90 240,-60 250,-10 L 250,20 L -230,20 Z" fill="#e8e6f0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -230,20 L 250,20 L 250,-5 L -230,-5 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -40,-60 C 20,-40 90,-50 140,-80" stroke={c} strokeWidth={16} fill="none" strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-20 + i * 30} y1={-120 + i * 6} x2={10 + i * 30} y2={-100 + i * 6} stroke={INK} strokeWidth={5} />)}
  </g>
);
export const Bag: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-210} y={-170} width={420} height={330} rx={26} fill="#c8902a" stroke={INK} strokeWidth={7} />
    <rect x={-210} y={-170} width={420} height={60} rx={26} fill="#e0a838" stroke={INK} strokeWidth={5} />
    <rect x={-150} y={-60} width={300} height={10} rx={5} fill={INK} opacity={0.35} />
  </g>
);

/** сумка-короб на спине (вид спереди): короб за спиной + лямки поверх куртки. s — масштаб героя */
export const BackBag: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y + 470 * s}) scale(${s * 1.25})`}><Bag /></g>
);
export const Straps = <path d="M -150,175 C -175,300 -165,520 -150,760 M 150,175 C 175,300 165,520 150,760" stroke="#5a4012" strokeWidth={34} fill="none" strokeLinecap="round" />;
// ---------- A. Лицо во весь экран → отъезд, «16» за спиной ----------
export const ShotFace = (f: number) => {
  const open = f > 6;
  const s = interpolate(f, [0, WF(1) - 1, WF(1) + 12, WF(2) + 4], [3.5, 3.3, 1.45, 1.35], { ...clamp, easing: EZ });
  const y = interpolate(f, [0, WF(1) - 1, WF(1) + 12, WF(2) + 4], [860, 860, 720, 710], { ...clamp, easing: EZ });
  const fade = interpolate(f, [0, 6], [0.15, 1], clamp);
  const n16 = interpolate(f, [WF(1) - 2, WF(1) + 8], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <DarkBg acc="teal" y={32} k={0.28} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={n16 * 0.07} transform={`translate(540,1060) scale(${1.25 - 0.25 * n16})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={980} fill="#fff">16</text>
        </g>
        <AnimeChar id="fa" look={HERO_D} x={540} y={y} s={s} t={f + 50} expr={open ? (f > WF(1) ? "sad" : "tired") : "sleep"} gaze={[0, 0.15]} rim="#8a90c8" rimW={3} blink={f > 20} />
      </svg>
      <Hud chapter="ГЛАВА 00 · ПРЕДСТАВЬ" time={f > WF(1) ? "СТАТУС: 16 ЛЕТ" : "--:--:--"} />
    </AbsoluteFill>
  );
};

// ---------- B. Ночная комната: герой → фото кроссовок на стене ----------
export const Room: React.FC<{ f: number; glow: number }> = ({ f, glow }) => (
  <g>
    <rect x={-1600} y={-1700} width={3800} height={2300} fill="#12111a" />
    {Array.from({ length: 26 }).map((_, i) => <rect key={i} x={-1600 + i * 150} y={-1700} width={5} height={2300} fill="#fff" opacity={0.025} />)}
    <rect x={-1600} y={560} width={3800} height={1100} fill="#0c0b10" />
    {/* окно с ночным городом */}
    <g transform="translate(-850,-520)">
      <rect x={-330} y={-380} width={660} height={700} fill="#06060c" stroke="#1e1c28" strokeWidth={14} />
      <rect x={-316} y={-366} width={632} height={672} fill="#0e1228" />
      <circle cx={180} cy={-240} r={44} fill="#d8dcf0" opacity={0.85} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const h = 200 + ((i * 97) % 240), x = -316 + i * 106;
        return (
          <g key={i}>
            <rect x={x} y={306 - h} width={98} height={h} fill="#080a18" />
            {Array.from({ length: 6 }).map((_, k) => <rect key={k} x={x + 14 + (k % 2) * 42} y={320 - h + Math.floor(k / 2) * 56} width={22} height={28} fill="#ffc86a" opacity={random("w" + i + k) > 0.55 ? 0.75 : 0.06} />)}
          </g>
        );
      })}
      <line x1={0} y1={-366} x2={0} y2={306} stroke="#1e1c28" strokeWidth={12} />
    </g>
    {/* стол, монитор светится бирюзой */}
    <g transform="translate(-300,250)">
      <rect x={-380} y={0} width={760} height={34} fill="#1c1a22" />
      <rect x={-200} y={-300} width={400} height={250} rx={12} fill="#0a0a10" stroke="#24222c" strokeWidth={8} />
      <rect x={-184} y={-284} width={368} height={218} rx={6} fill="#0f2a2a" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-160} y={-260 + i * 46} width={200 + (i % 2) * 100} height={18} rx={9} fill={ACC.teal} opacity={0.25 + 0.1 * Math.sin(f / 6 + i)} />)}
      <rect x={-30} y={-50} width={60} height={50} fill="#1c1a22" />
      <Glow x={0} y={-170} r={340} c={ACC.teal} o={0.13} />
    </g>
    {/* фото кроссовок на скотче */}
    <g transform="translate(900,-600) rotate(-4)">
      <Glow x={0} y={0} r={320} c={ACC.teal} o={0.22 * glow} />
      <rect x={-200} y={-150} width={400} height={300} fill="#d8d6e2" stroke={INK} strokeWidth={6} />
      <rect x={-180} y={-130} width={360} height={220} fill="#22202c" />
      <g transform="translate(0,30)"><Sneaker s={0.62} /></g>
      <rect x={-230} y={-170} width={100} height={36} fill="#b8b090" opacity={0.7} transform="rotate(-30 -180 -152)" />
      <rect x={130} y={-170} width={100} height={36} fill="#b8b090" opacity={0.7} transform="rotate(30 180 -152)" />
      {glow > 0 ? [0, 1, 2, 3, 4, 5].map((i) => <Sparkle key={i} x={Math.cos(i * 1.1 + f / 9) * 260} y={Math.sin(i * 2 + f / 8) * 190} s={0.7 + 0.4 * Math.sin(f / 4 + i)} c="#bffff0" o={glow} />) : null}
    </g>
    {/* календарь: лето зачёркнуто */}
    <g transform="translate(380,-760)">
      <rect x={-120} y={-140} width={240} height={290} rx={12} fill="#cfcdd8" stroke={INK} strokeWidth={5} />
      <rect x={-120} y={-140} width={240} height={70} rx={12} fill="#3a3846" />
      {Array.from({ length: 21 }).map((_, i) => {
        const x = -90 + (i % 7) * 30, y = -40 + Math.floor(i / 7) * 46;
        return <path key={i} d={`M ${x - 9},${y - 9} L ${x + 9},${y + 9} M ${x + 9},${y - 9} L ${x - 9},${y + 9}`} stroke={i < Math.min(21, f / 4) ? ACC.red : "#9a98a8"} strokeWidth={4} strokeLinecap="round" opacity={i < f / 4 ? 1 : 0.3} />;
      })}
    </g>
    {/* герой сидит на кровати, лицо в свете монитора */}
    <AnimeChar id="rb" look={HERO_D} x={250} y={-160} s={0.55} t={f} expr="tired" gaze={[-0.6, 0.2]} side={-0.4} rim={ACC.teal} rimW={3} />
    <path d="M -150,330 C 200,300 600,310 900,330 L 900,620 L -150,620 Z" fill="#1c1a2c" stroke={INK} strokeWidth={6} />
    <rect x={-170} y={330} width={60} height={290} fill="#141220" />
    {/* сумка курьера у кровати — акцент */}
    <g transform="translate(-520,470) rotate(-6)"><Bag s={0.6} /></g>
    <Glow x={-300} y={100} r={500} c={ACC.teal} o={0.08} />
  </g>
);
export const ShotRoom = (f: number) => {
  const s0 = WF(2) - 3, k7 = WF(7) - s0, k11 = WF(11) - s0;
  const keys: K[] = [[0, 250, 0, 1.3, -2], [k7 - 4, 220, -40, 1.45, 0], [k11 - 10, 860, -560, 1.25, 2], [k11 + 2, 900, -600, 1.75, 0], [k11 + 30, 900, -600, 1.9, -1]];
  const glow = interpolate(f, [k11 - 4, k11 + 4], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys} shake={[k11]}>{(g) => <Room f={g} glow={glow} />}</World>
      <Hud chapter="ГЛАВА 01 · КОМНАТА · 16 ЛЕТ" time={clock(23 * 3600 + 41 * 60 + 7, f)} />
    </AbsoluteFill>
  );
};

// ---------- C. «Ты курьер»: по пояс, сумка за спиной, «КУРЬЕР» на фоне ----------
export const ShotCourier = (f: number) => {
  const s = interpolate(f, [0, 60], [1.15, 1.3], clamp);
  return (
    <AbsoluteFill>
      <DarkBg acc="gold" y={35} k={0.2} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <text x={540} y={1150} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={300} fill={ACC.gold} opacity={0.06}>КУРЬЕР</text>
        <BackBag x={540} y={740} s={s} />
        <AnimeChar id="cr" look={HERO_D} x={540} y={740} s={s} t={f + 9} expr="determined" gaze={[0, 0]} rim={ACC.gold} rimW={3}>{Straps}</AnimeChar>
        <Glow x={540} y={1500} r={500} c={ACC.gold} o={0.08} />
      </svg>
      <Hud chapter="ГЛАВА 01 · РАБОТА · ЛЕТО" time="ЗАКАЗЫ: 0" acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- D. «Подъём в семь»: телефон-будильник в руке, свайп ----------
export const ShotAlarm = (f: number) => {
  const s0 = WF(14) - 3, off = WF(17) - s0 - 10;
  const ring = f < off ? 1 : 0;
  const sw = interpolate(f, [off - 6, off], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const sh = ring ? Math.sin(f * 2.6) * 5 : 0;
  const z = 1 + f * 0.003;
  return (
    <AbsoluteFill>
      <DarkBg acc="red" y={45} k={0.1} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(540,1000) scale(${z}) rotate(${-6 + sh})`}>
          <Glow x={0} y={-200} r={500} c={ring ? ACC.red : "#3a3848"} o={ring ? 0.18 + 0.08 * Math.sin(f) : 0.06} />
          <rect x={-300} y={-640} width={600} height={1220} rx={70} fill="#0c0b12" stroke="#2a2836" strokeWidth={10} />
          <rect x={-270} y={-610} width={540} height={1160} rx={52} fill={ring ? "#16141e" : "#08080c"} />
          {ring ? (
            <g>
              <text x={0} y={-330} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={190} fill="#f0eef8">07:00</text>
              <text x={0} y={-250} textAnchor="middle" fontFamily={MONO} fontSize={34} fill="#8a88a0">БУДИЛЬНИК · СМЕНА</text>
              {[0, 1, 2].map((i) => <circle key={i} cx={0} cy={140} r={90 + ((f * 4 + i * 40) % 120)} fill="none" stroke={ACC.red} strokeWidth={6} opacity={1 - ((f * 4 + i * 40) % 120) / 120} />)}
              <circle cx={0} cy={140} r={90} fill={ACC.red} />
              <path d="M -30,110 L 30,170 M 30,110 L -30,170" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
              <rect x={-200} y={360} width={400} height={90} rx={45} fill="#24222e" />
              <circle cx={-150 + 300 * sw} cy={405} r={38} fill="#e8e6f0" />
            </g>
          ) : <text x={0} y={-330} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={190} fill="#3a3848">07:00</text>}
          {/* рука держит телефон */}
          <path d="M -320,300 C -360,420 -330,700 -260,900 L 120,900 C 80,700 60,520 -40,440 Z" fill={HERO_D.skin} stroke={INK} strokeWidth={8} />
          <path d="M -300,640 L -120,610 M -290,560 L -110,520" stroke={HERO_D.skinSh} strokeWidth={8} strokeLinecap="round" />
          <ellipse cx={-150 + 300 * sw} cy={480} rx={60} ry={80} fill={HERO_D.skin} stroke={INK} strokeWidth={7} />
          <path d="M -360,880 L -380,1300 L 200,1300 L 160,880 Z" fill={HERO_D.top} stroke={INK} strokeWidth={8} />
        </g>
      </svg>
      <Hud chapter="ГЛАВА 01 · УТРО" time={clock(6 * 3600 + 59 * 60 + 58, f)} acc="red" />
    </AbsoluteFill>
  );
};

// ---------- E. Улица на рассвете: идёт с сумкой + интерфейс «заказы» ----------
export const STREET_V = 6;
export const Street: React.FC<{ f: number }> = ({ f }) => {
  const hx = f * STREET_V;
  return (
    <g>
      <rect x={-2400} y={-2600} width={7000} height={2400} fill="#141a2e" />
      <rect x={-2400} y={-800} width={7000} height={600} fill="#2a2440" opacity={0.7} />
      {Array.from({ length: 16 }).map((_, i) => {
        const x = -2200 + i * 380 + hx * 0.5, h = 1000 + ((i * 131) % 800);
        return (
          <g key={"d" + i}>
            <rect x={x} y={-200 - h} width={340} height={h} fill="#0c0e1a" />
            {Array.from({ length: 10 }).map((_, k) => <rect key={k} x={x + 40 + (k % 3) * 100} y={-160 - h + Math.floor(k / 3) * 180} width={40} height={60} fill="#ffc86a" opacity={random("sw" + i + k) > 0.7 ? 0.6 : 0.04} />)}
          </g>
        );
      })}
      <rect x={-2400} y={-200} width={7000} height={1400} fill="#0e0d14" />
      <rect x={-2400} y={-200} width={7000} height={18} fill="#24222e" />
      {/* фонари с пятнами света */}
      {[0, 1, 2, 3, 4].map((i) => {
        const x = -1200 + i * 1100;
        return <g key={i}><rect x={x - 10} y={-1300} width={20} height={1100} fill="#1c1a24" /><rect x={x - 60} y={-1320} width={120} height={30} rx={10} fill="#ffe2a8" /><Beam x={x} y={-1290} w={700} h={1090} o={0.1} /></g>;
      })}
      <g transform={`translate(${hx},${-Math.abs(Math.sin(f / 4)) * 10})`}>
        <ellipse cx={0} cy={-190} rx={170} ry={22} fill="#000" opacity={0.5} />
        <BackBag x={0} y={-905} s={0.42} />
        <AnimeChar id="st" look={HERO_D} x={0} y={-905} s={0.42} t={f} expr="tired" legs={{ ph: f, mode: "walk" }} side={0.5} gaze={[0.6, 0.3]} headDown={0.5} rim="#ffe2a8" rimW={3}>{Straps}</AnimeChar>
      </g>
    </g>
  );
};
export const OrdersUI: React.FC<{ f: number; n: number; on: number }> = ({ f, n, on }) => {
  if (on <= 0) return null;
  const x = 1080 - 640 * Easing.out(Easing.cubic)(Math.min(1, on));
  const pulse = n >= 30 ? Math.max(0, 1 - (f % 1000) / 1000) : 0;
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <g transform={`translate(${x},150) rotate(-3) scale(0.8)`}>
        <rect x={0} y={0} width={580} height={760} rx={34} fill="#0e0d16" stroke="#2c2a3a" strokeWidth={4} opacity={0.96} />
        <circle cx={44} cy={52} r={9} fill={ACC.gold} />
        <text x={64} y={62} fontFamily={MONO} fontSize={28} fill="#8a88a0" letterSpacing={2}>ЗАКАЗЫ · СЕГОДНЯ</text>
        <text x={540} y={210} textAnchor="end" fontFamily={MONT} fontWeight={900} fontSize={150} fill={n >= 30 ? ACC.gold : "#f0eef8"}>{n}</text>
        <text x={40} y={200} fontFamily={MONO} fontSize={30} fill="#5a586a">/ 30</text>
        {Array.from({ length: 5 }).map((_, i) => {
          const k = n - i;
          if (k <= 0) return null;
          return (
            <g key={k} transform={`translate(30,${250 + i * 96})`} opacity={1 - i * 0.16}>
              <rect x={0} y={0} width={520} height={80} rx={16} fill="#18161f" />
              <rect x={18} y={24} width={200 + (k % 3) * 60} height={14} rx={7} fill="#4a4858" />
              <rect x={18} y={48} width={120} height={10} rx={5} fill="#2e2c3a" />
              <text x={420} y={52} textAnchor="end" fontFamily={MONO} fontSize={26} fill="#8a88a0">#{100 + k}</text>
              <circle cx={478} cy={40} r={20} fill={ACC.green} />
              <path d="M 468,40 l 7,7 l 14,-15" stroke="#0e0d16" strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
      </g>
      {pulse ? null : null}
    </svg>
  );
};
export const ShotStreet = (f: number) => {
  const s0 = WF(17) - 3, t0 = WF(20) - s0 - 4, t30 = WF(23) - s0;
  const hx = (g: number) => g * STREET_V;
  const keys: K[] = [[0, hx(0) - 500, -900, 0.55, -2], [30, hx(30) - 60, -860, 0.62, 0], [t0, hx(t0) - 160, -880, 0.7, 1], [t30 + 30, hx(t30 + 30) - 260, -880, 0.78, -1]];
  const n = Math.max(1, Math.round(interpolate(f, [t0 + 6, t30], [1, 30], clamp)));
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>{(g) => <Street f={g} />}</World>
      <OrdersUI f={f - t30} n={n} on={(f - t0) / 10} />
      <Hud chapter="ГЛАВА 01 · СМЕНА" time={clock(7 * 3600 + 32 * 60, f * 40)} acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- F. Подъезд: 3 → 9, «опять девятый» ----------
export const FL = 1000;
export const Flight: React.FC<{ n: number; f: number; tone: string; lift?: boolean }> = ({ n, f, tone, lift }) => (
  <g transform={`translate(0,${-n * FL})`}>
    <rect x={-1400} y={-FL} width={2800} height={FL} fill={tone} />
    <rect x={-1400} y={-20} width={2800} height={40} fill="#050508" />
    <rect x={-900} y={-640} width={300} height={620} rx={8} fill="#1e1a20" stroke="#2c2830" strokeWidth={6} />
    <circle cx={-640} cy={-320} r={12} fill="#8a7a50" />
    <rect x={-460} y={-760} width={200} height={200} rx={24} fill="#d8d6e0" stroke={INK} strokeWidth={6} />
    <text x={-360} y={-605} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={150} fill={n >= 9 ? ACC.red : "#14121a"}>{n}</text>
    {lift ? (
      <g transform="translate(-60,-20)">
        <rect x={-150} y={-620} width={300} height={620} fill="#3a3c44" stroke={INK} strokeWidth={6} />
        <line x1={0} y1={-620} x2={0} y2={0} stroke={INK} strokeWidth={6} />
        <path d="M -90,-560 L 90,-60 M 90,-560 L -90,-60" stroke={ACC.red} strokeWidth={24} strokeLinecap="round" opacity={0.85} />
      </g>
    ) : null}
    <path d={`M 200,0 ${Array.from({ length: 11 }).map((_, i) => `L ${200 + i * 90},${-i * 90} L ${290 + i * 90},${-i * 90}`).join(" ")} L 1400,-990 L 1400,0 Z`} fill="#1a1c22" stroke="#2a2c34" strokeWidth={4} strokeLinejoin="round" />
    <line x1={200} y1={-140} x2={1300} y2={-1130} stroke="#5a5040" strokeWidth={12} strokeLinecap="round" />
    <rect x={-200} y={-940} width={140} height={30} rx={10} fill="#ffe2a8" opacity={0.6 + 0.4 * (Math.sin(f / 2 + n * 3) > -0.9 ? 1 : 0)} />
    <Beam x={-130} y={-910} w={900} h={890} o={0.09} />
  </g>
);
export const Stairwell: React.FC<{ f: number; tone: string; hero: { x: number; y: number; walk: boolean; tired: number }; sweat: boolean }> = ({ f, tone, hero, sweat }) => (
  <g>
    {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <Flight key={n} n={n} f={f} tone={n % 2 ? tone : "#101016"} lift={n === 3} />)}
    <BackBag x={hero.x} y={hero.y} s={0.34} />
    <AnimeChar id="sw" look={HERO_D} x={hero.x} y={hero.y} s={0.34} t={f} legs={{ ph: f, mode: hero.walk ? "walk" : "stand" }} expr={hero.tired > 1 ? "tired" : hero.tired > 0 ? "sad" : "determined"} headDown={hero.tired * 0.6} side={hero.walk ? 0.6 : 0} gaze={hero.walk ? [0.7, -0.3] : [0, 0.6]} rim="#ffe2a8" rimW={3}>{Straps}</AnimeChar>
    {sweat ? [0, 1, 2].map((i) => {
      const k = ((f * 2 + i * 13) % 30) / 30;
      return <path key={i} d="M 0,0 C 8,12 8,24 0,28 C -8,24 -8,12 0,0 Z" fill="#9fdcff" transform={`translate(${hero.x - 60 + i * 60},${hero.y - 60 + k * 80}) scale(1.3)`} opacity={1 - k} />;
    }) : null}
  </g>
);
export const ShotStairs = (f: number) => {
  const s0 = WF(24) - 3, l0 = WF(26) - s0, n9 = WF(28) - s0;
  const climb = interpolate(f, [l0 + 6, n9 + 2], [3, 9], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const on = f > l0 + 6 && f < n9 + 2;
  const hero = on ? { x: 700, y: -climb * FL - 620, walk: true, tired: 0 } : { x: f < l0 + 6 ? 200 : -300, y: -Math.round(climb) * FL - 620, walk: false, tired: f > n9 ? 1 : 0 };
  const keys: K[] = [[0, -80, -3 * FL - 420, 0.85, -2], [l0, -60, -3 * FL - 420, 0.95, 0], [l0 + 8, 500, -3 * FL - 420, 0.9, 2], [n9 - 2, 500, -9 * FL - 420, 0.9, -2], [n9 + 10, -300, -9 * FL - 420, 1.15, 0], [n9 + 60, -300, -9 * FL - 400, 1.25, 1]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys} shake={[n9]}>{(g) => <Stairwell f={g} tone="#16161e" hero={hero} sweat={g > n9 + 6} />}</World>
      <Hud chapter={`ГЛАВА 01 · ПОДЪЕЗД · ЭТАЖ ${Math.round(climb)}`} time={clock(10 * 3600 + 12 * 60, f)} acc="red" />
    </AbsoluteFill>
  );
};
export const ShotAgain = (f: number) => {
  const keys: K[] = [[0, -360, -9 * FL - 420, 0.95, 2], [10, -330, -9 * FL - 420, 1.1, 0], [70, -250, -9 * FL - 380, 1.35, -1]];
  return (
    <AbsoluteFill>
      <DarkBg acc="red" />
      <World f={f} keys={keys}>{(g) => <Stairwell f={g} tone="#1c1420" hero={{ x: -250, y: -9 * FL - 620, walk: false, tired: 2 }} sweat />}</World>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 40% at 50% 60%, ${ACC.red}18, rgba(0,0,0,0) 70%)` }} />
      <Hud chapter="ГЛАВА 01 · ПОДЪЕЗД · ЭТАЖ 9" time={clock(13 * 3600 + 48 * 60, f)} acc="red" />
    </AbsoluteFill>
  );
};

export const SHOTS3: Shot[] = [
  { at: 0, render: (f) => ShotFace(f) },
  { at: WF(2) - 3, tr: "right", render: (f) => ShotRoom(f) },
  { at: WF(12) - 3, tr: "zoom", render: (f) => ShotCourier(f) },
  { at: WF(14) - 3, tr: "down", render: (f) => ShotAlarm(f) },
  { at: WF(17) - 3, tr: "right", render: (f) => ShotStreet(f) },
  { at: WF(24) - 3, tr: "up", render: (f) => ShotStairs(f) },
  { at: WF(29) - 3, tr: "right", render: (f) => ShotAgain(f) },
];

export const SalaryV3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS3} end={V3_END} />
      <Film f={f} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [V3_END - 8, V3_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("salary/voice_ru.mp3")} /></Sequence>
      <Audio src={staticFile("salary/fx3_sample.wav")} volume={0.55} />
    </AbsoluteFill>
  );
};
