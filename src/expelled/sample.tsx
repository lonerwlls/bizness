// «Отчисление» — проба первых ~18 с в стиле «тёмная драма». Действия показываются по-настоящему: сидит на стуле,
// мама несёт тарелку в руках и ставит на стол, мешает ложкой в кастрюле.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { AnimeChar } from "../esport/anime";
import { Edit, Shot, W, H, clamp } from "../salary/kit";
import { HERO_D, MOM_D, DarkBg, Film, Hud, Fonts, ACC, clock } from "../salary/dark";
import { World, K, Glow, Beam, INK, MONT, MONO, EZ } from "../salary/v3";
import { VOICE } from "./voice_ru";

const FPS = 30, LEAD = 0.25;
export const WF = (i: number) => Math.round((VOICE.words[i].t + LEAD) * FPS);
export const SAMPLE_END = WF(36) + 30;
export const L = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = EZ) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
export const punch = (f: number, at: number, amt = 0.06) => (f >= at ? interpolate(f - at, [0, 3, 16], [0, amt, amt * 0.4], clamp) : 0);
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={W} height={H} style={{ position: "absolute" }}>{children}</svg>;
export const Drift: React.FC<{ f: number; z0?: number; z1?: number; r0?: number; r1?: number; oy?: number; children: React.ReactNode }> = ({ f, z0 = 1, z1 = 1.12, r0 = -1.5, r1 = 1, oy = 48, children }) => {
  const u = Math.min(1, f / 120);
  return <AbsoluteFill style={{ transform: `rotate(${r0 + (r1 - r0) * u}deg) scale(${z0 + (z1 - z0) * u})`, transformOrigin: `50% ${oy}%` }}>{children}</AbsoluteFill>;
};
// персонаж выше: студент
export const STUDENT = { ...HERO_D };
export const MOM = { ...MOM_D, top: "#4a3a5a", topSh: "#30263e" };

// ---------- A. «Тебя отчислили» — лицо, красная вспышка ----------
const ShotFace = (f: number) => {
  const hit = WF(1) - 1;
  const s = interpolate(f, [0, hit, hit + 14, 64], [3.4, 3.2, 1.6, 1.45], { ...clamp, easing: EZ });
  const y = interpolate(f, [0, hit, hit + 14], [860, 860, 740], { ...clamp, easing: EZ });
  const red = f >= hit ? interpolate(f - hit, [0, 2, 20], [0, 0.55, 0.25], clamp) : 0;
  const sh = f >= hit && f < hit + 9 ? ((f - hit) % 2 ? -1 : 1) * 16 * (1 - (f - hit) / 9) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px,0)` }}>
      <DarkBg acc="red" y={32} k={0.26} />
      <AbsoluteFill style={{ background: ACC.red, opacity: red * 0.35, mixBlendMode: "screen" }} />
      <Svg><AnimeChar id="fa" look={STUDENT} x={540} y={y} s={s} t={f + 40} expr={f >= hit ? "shocked" : "tired"} gaze={[0, 0.1]} rim={f >= hit ? "#ff9aa0" : "#8a90c8"} rimW={3} blink={f > 6} /></Svg>
      <Hud chapter="ГЛАВА 00 · ПРИКАЗ" time={f >= hit ? "СТАТУС: ОТЧИСЛЕН" : "СТАТУС: СТУДЕНТ"} acc="red" />
    </AbsoluteFill>
  );
};

// ---------- кухня (общая для B и F) ----------
export const Chair: React.FC<{ x: number; y: number; back?: boolean }> = ({ x, y, back = true }) => (
  <g transform={`translate(${x},${y})`}>
    {back ? <rect x={-150} y={-380} width={300} height={40} rx={10} fill="#4a3428" stroke={INK} strokeWidth={6} /> : null}
    {back ? <><rect x={-140} y={-360} width={24} height={360} fill="#3a2820" /><rect x={116} y={-360} width={24} height={360} fill="#3a2820" /></> : null}
    <rect x={-170} y={-20} width={340} height={44} rx={10} fill="#5a4030" stroke={INK} strokeWidth={6} />
    <rect x={-150} y={20} width={24} height={260} fill="#3a2820" /><rect x={126} y={20} width={24} height={260} fill="#3a2820" />
  </g>
);
export const Kitchen: React.FC<{ f: number; momX: number; momPose: "stir" | "carry" | "down"; plate: number; heroSit: boolean; heroExpr?: string; momTalk?: boolean; heroTalk?: boolean; phoneGlow?: number; momSit?: boolean; momPhone?: number }> = (p) => (
  <g>
    <rect x={-1600} y={-1700} width={3400} height={2400} fill="#141018" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-1600 + i * 560} y={-1700} width={6} height={2400} fill="#fff" opacity={0.02} />)}
    <rect x={-1600} y={560} width={3400} height={1200} fill="#0e0b10" />
    {/* окно и плита, холодильник с расписанием */}
    <rect x={-1350} y={-1150} width={460} height={560} fill="#0a0c1c" stroke="#1e1c28" strokeWidth={12} />
    <circle cx={-1040} cy={-1040} r={30} fill="#c8ccdc" opacity={0.6} />
    <rect x={-1500} y={40} width={700} height={520} fill="#1c1a22" stroke="#24222c" strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={-1380 + (i % 2) * 220} cy={40} rx={54} ry={14} fill="#0a0a0e" stroke="#2a2830" strokeWidth={6} />)}
    <g transform="translate(-1170,-40)">
      <path d="M -110,0 L 110,0 L 96,140 L -96,140 Z" fill="#6a6a78" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-40 + i * 40},-20 q ${10 + Math.sin(p.f / 6 + i) * 10},-60 0,-120`} stroke="#c8c6d8" strokeWidth={6} fill="none" opacity={0.25} />)}
    </g>
    <g transform="translate(1250,-500)">
      <rect x={-260} y={-700} width={520} height={1260} rx={20} fill="#d8d6e0" stroke={INK} strokeWidth={6} />
      <line x1={-260} y1={-200} x2={260} y2={-200} stroke={INK} strokeWidth={5} />
      <g transform="translate(-60,-520) rotate(-3)">
        <rect x={-150} y={-110} width={300} height={220} fill="#f4f1ea" stroke={INK} strokeWidth={4} />
        <text x={-130} y={-70} fontFamily={MONO} fontSize={26} fill="#3a3848">РАСПИСАНИЕ</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-130} y={-50 + i * 36} width={220 - (i % 2) * 60} height={14} rx={7} fill="#8a88a0" />)}
        <circle cx={0} cy={-120} r={18} fill={ACC.red} />
      </g>
      <rect x={180} y={-150} width={20} height={180} rx={10} fill="#8a88a0" />
    </g>
    {/* лампа над столом */}
    <line x1={0} y1={-1700} x2={0} y2={-980} stroke="#1e1c28" strokeWidth={8} />
    <path d="M -150,-980 L 150,-980 L 100,-1060 L -100,-1060 Z" fill="#2a2836" />
    <ellipse cx={0} cy={-976} rx={140} ry={14} fill="#ffe2a8" />
    <Beam x={0} y={-976} w={1300} h={1550} o={0.11} />
    {/* герой сидит за столом */}
    {p.heroSit ? (
      <g>
        <Chair x={-420} y={280} />
        <AnimeChar id="ks" look={STUDENT} x={-420} y={-165} s={0.5} t={p.f} legs={{ ph: 0, mode: "sit" }} pose="desk" expr={(p.heroExpr as never) ?? "tired"} gaze={[0.6, 0.4]} side={0.4} headDown={0.4} talk={p.heroTalk} rim="#ffe2a8" rimW={3} />
      </g>
    ) : null}
    {/* стол */}
    <rect x={-820} y={180} width={1300} height={54} fill="#3a2e28" stroke={INK} strokeWidth={6} />
    <rect x={-780} y={234} width={34} height={330} fill="#2a2220" /><rect x={406} y={234} width={34} height={330} fill="#2a2220" />
    {/* телефон героя под столом — светится приказом */}
    {p.phoneGlow ? <g opacity={p.phoneGlow}><rect x={-500} y={250} width={90} height={150} rx={14} fill="#0e0d14" stroke="#2a2836" strokeWidth={4} /><rect x={-492} y={260} width={74} height={120} rx={8} fill={ACC.red} opacity={0.5} /><Glow x={-455} y={320} r={120} c={ACC.red} o={0.25} /></g> : null}
    {/* тарелка на столе */}
    {p.plate >= 1 ? <g transform="translate(-180,174)"><ellipse cx={0} cy={0} rx={130} ry={28} fill="#e8e6ee" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-6} rx={80} ry={14} fill="#c8a060" /></g> : null}
    {/* телефон мамы на столе: уведомление */}
    {p.momPhone !== undefined ? (
      <g transform="translate(180,150)">
        <rect x={-70} y={-24} width={140} height={34} rx={8} fill="#0e0d14" stroke="#2a2836" strokeWidth={4} />
        <rect x={-62} y={-20} width={124} height={26} rx={5} fill={p.momPhone > 0 ? "#f0eef8" : "#14121a"} />
        {p.momPhone > 0 ? <Glow x={0} y={-10} r={160} c="#f0eef8" o={0.2 * p.momPhone} /> : null}
      </g>
    ) : null}
    {p.momSit ? (
      <g>
        <Chair x={300} y={280} />
        <AnimeChar id="kms" look={MOM} x={300} y={-165} s={0.5} t={p.f + 7} legs={{ ph: 0, mode: "sit" }} pose="desk" expr="smile" gaze={[-0.6, 0.2]} side={-0.4} talk={p.momTalk} rim="#ffe2a8" rimW={3} />
      </g>
    ) : null}
    {/* мама */}
    <g transform={`translate(${p.momX},0)`} opacity={p.momSit ? 0 : 1}>
      <AnimeChar id="km" look={MOM} x={0} y={-330} s={0.5} t={p.f + 7} legs={{ ph: p.f, mode: p.momPose === "carry" && p.plate > 0 && p.plate < 1 ? "walk" : "stand" }} pose={p.momPose} expr="smile" gaze={[-0.6, p.plate > 0.5 && p.plate < 1 ? 0.8 : 0.2]} side={-0.4} talk={p.momTalk} rim="#ffe2a8" rimW={3}>
        {null}
      </AnimeChar>
      {p.momPose === "stir" ? <g transform={`translate(${100 + 15 * Math.sin(p.f / 3)},${-10 + 7 * Math.cos(p.f / 3)})`}><line x1={0} y1={-60} x2={-30} y2={90} stroke="#8a7a5a" strokeWidth={12} strokeLinecap="round" /></g> : null}
      {p.momPose === "carry" && p.plate < 1 ? <g transform={`translate(${-(p.plate > 0.5 ? (p.plate - 0.5) * 2 * 140 : 0)},${-50 + (p.plate > 0.5 ? (p.plate - 0.5) * 2 * 224 : 0)})`}><ellipse cx={0} cy={0} rx={110} ry={24} fill="#e8e6ee" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-6} rx={70} ry={12} fill="#c8a060" />{[0, 1].map((i) => <path key={i} d={`M ${-20 + i * 40},-20 q 10,-40 0,-80`} stroke="#c8c6d8" strokeWidth={5} fill="none" opacity={0.3} />)}</g> : null}
    </g>
  </g>
);

// ---------- B. «А мама до сих пор думает, что ты учишься» ----------
const ShotMomThinks = (f: number) => {
  const s0 = WF(2) - 3, k = WF(10) - s0;
  const keys: K[] = [[0, -1150, -200, 1.0, -1], [k - 8, -1100, -180, 1.15, 0], [k + 6, 1190, -1020, 1.7, 1], [k + 40, 1190, -1020, 1.85, 0]];
  return (
    <AbsoluteFill>
      <DarkBg acc="gold" />
      <World f={f} keys={keys}>{(g) => <Kitchen f={g} momX={-1300} momPose="stir" plate={0} heroSit={false} />}</World>
      <Hud chapter="ГЛАВА 00 · ДОМ" time={clock(19 * 3600 + 40 * 60, f)} acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- C. «Тебе восемнадцать. Первый курс.» ----------
const Student = (f: number) => {
  const s0 = WF(11) - 3, kurs = WF(13) - s0;
  const card = L(f, kurs - 4, kurs + 8);
  return (
    <AbsoluteFill>
      <DarkBg acc="teal" y={35} />
      <Drift f={f} z0={1.0} z1={1.12}>
        <Svg>
          <text x={540} y={1060} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={900} fill="#fff" opacity={0.05 * L(f, 4, 14)}>18</text>
          <AnimeChar id="st" look={STUDENT} x={540} y={700} s={1.3} t={f} expr="neutral" gaze={[0, 0.2]} rim="#8a90c8" rimW={3} />
          {card > 0 ? (
            <g transform={`translate(${540 + (1 - card) * 700},1380) rotate(-5)`} opacity={card}>
              <rect x={-340} y={-190} width={680} height={380} rx={26} fill="#1a2a3a" stroke={ACC.teal} strokeWidth={4} />
              <text x={-300} y={-120} fontFamily={MONO} fontSize={30} fill="#8ac8d8" letterSpacing={3}>СТУДЕНЧЕСКИЙ БИЛЕТ</text>
              <rect x={-300} y={-80} width={180} height={220} rx={12} fill="#2a3a4a" />
              <AnimeChar id="sp" look={STUDENT} x={-210} y={-10} s={0.22} t={0} expr="neutral" rimW={1} rim="#2a3a4a" />
              <rect x={-90} y={-60} width={300} height={22} rx={11} fill="#8a9aa8" />
              <rect x={-90} y={-20} width={220} height={18} rx={9} fill="#4a5a68" />
              <text x={-90} y={90} fontFamily={MONT} fontWeight={900} fontSize={80} fill={ACC.teal}>1 КУРС</text>
            </g>
          ) : null}
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 01 · 18 ЛЕТ" time="СЕНТЯБРЬ" acc="teal" />
    </AbsoluteFill>
  );
};

// ---------- D. Зачётка: три долга, пересдача провалена ----------
const Book = (f: number) => {
  const s0 = WF(15) - 3, st = [WF(15) - s0 + 2, WF(16) - s0 + 2, WF(16) - s0 + 10], fail = WF(18) - s0;
  const rows = ["МАТЕМАТИКА", "ФИЗИКА", "ИСТОРИЯ", "ПЕРЕСДАЧА"];
  return (
    <AbsoluteFill>
      <DarkBg acc="red" />
      <Drift f={f} z0={1.0} z1={1.15} r0={2} r1={-1}>
        <Svg>
          <g transform={`translate(540,960) rotate(-4) scale(${1 + punch(f, fail, 0.07)})`}>
            <rect x={-420} y={-560} width={840} height={1120} rx={20} fill="#d8d2c4" stroke={INK} strokeWidth={8} />
            <rect x={-420} y={-560} width={840} height={140} rx={20} fill="#3a4a6a" />
            <text x={0} y={-470} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={64} fill="#e8e6ee">ЗАЧЁТКА</text>
            {rows.map((r, i) => {
              const y = -320 + i * 210;
              const stamp = i < 3 ? L(f, st[i] - 3, st[i] + 2, 0, 1, Easing.out(Easing.back(2))) : 0;
              return (
                <g key={r}>
                  <line x1={-380} y1={y + 70} x2={380} y2={y + 70} stroke="#8a8478" strokeWidth={3} />
                  <text x={-370} y={y + 40} fontFamily={MONO} fontSize={40} fill="#3a3848">{r}</text>
                  {stamp > 0 ? (
                    <g transform={`translate(240,${y + 20}) rotate(-12) scale(${2 - stamp})`} opacity={Math.min(1, stamp * 1.5)}>
                      <rect x={-120} y={-50} width={240} height={100} rx={12} fill="none" stroke={ACC.red} strokeWidth={10} />
                      <text x={0} y={22} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={60} fill={ACC.red}>ДОЛГ</text>
                    </g>
                  ) : null}
                  {i === 3 && f >= fail - 2 ? <path d={`M -380,${y - 40} L 380,${y + 120} M 380,${y - 40} L -380,${y + 120}`} stroke={ACC.red} strokeWidth={18} strokeLinecap="round" opacity={L(f, fail - 2, fail + 4)} /> : null}
                </g>
              );
            })}
          </g>
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 01 · СЕССИЯ" time="ДОЛГОВ: 3" acc="red" />
    </AbsoluteFill>
  );
};

// ---------- E. Приказ об отчислении — твоя фамилия ----------
const Order = (f: number) => {
  const s0 = WF(19) - 3, mark = WF(22) - s0;
  const names = ["Абрамов К. А.", "Белова Д. С.", "Григорьев М. П.", "Ершов И. В.", "Ты", "Жукова А. Р.", "Зайцев Н. О.", "Ильин Т. Е."];
  const scroll = L(f, 0, mark, 0, 360);
  return (
    <AbsoluteFill>
      <DarkBg acc="red" />
      <Drift f={f} z0={1.05} z1={1.25} oy={55}>
        <Svg>
          <g transform={`translate(540,${980 - scroll}) rotate(2)`}>
            <rect x={-440} y={-700} width={880} height={1800} rx={10} fill="#e4e0d6" stroke={INK} strokeWidth={6} />
            <text x={0} y={-600} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={66} fill="#1a1820">ПРИКАЗ</text>
            <text x={0} y={-540} textAnchor="middle" fontFamily={MONO} fontSize={30} fill="#3a3848">об отчислении студентов 1 курса</text>
            {names.map((n, i) => {
              const y = -420 + i * 150, me = i === 4;
              const hl = me ? L(f, mark - 6, mark + 4) : 0;
              return (
                <g key={n}>
                  {me ? <rect x={-400} y={y - 56} width={800 * hl} height={80} fill={ACC.red} opacity={0.75} /> : null}
                  <text x={-380} y={y} fontFamily={MONO} fontSize={44} fill={me && hl > 0.5 ? "#fff" : "#2a2830"}>{`${i + 1}. ${me ? "Т... (это ты)" : n}`}</text>
                </g>
              );
            })}
            <circle cx={260} cy={900} r={110} fill="none" stroke="#3a5aa8" strokeWidth={8} opacity={0.6} />
          </g>
        </Svg>
      </Drift>
      <AbsoluteFill style={{ background: ACC.red, opacity: f >= mark ? interpolate(f - mark, [0, 2, 14], [0, 0.3, 0.08], clamp) : 0, mixBlendMode: "screen" }} />
      <Hud chapter="ГЛАВА 01 · ПРИКАЗ" time="14.01 · 10:00" acc="red" />
    </AbsoluteFill>
  );
};

// ---------- F. Ужин: мама ставит тарелку, «Как учёба?» — «Нормально» ----------
const Dinner = (f: number) => {
  const s0 = WF(23) - 3, put0 = WF(25) - s0 - 4, put1 = WF(28) - s0, ask = WF(31) - s0, ans = WF(35) - s0;
  const walkK = L(f, put0 - 30, put1, 0, 1, Easing.inOut(Easing.quad));
  const momX = 1000 - walkK * 1040;
  const plate = f >= put1 + 6 ? 1 : f >= put1 - 2 ? 0.5 + 0.5 * L(f, put1 - 2, put1 + 6) : walkK > 0 ? 0.5 : 0;
  const keys: K[] = [
    [0, -500, 0, 0.62, -1], [put1, -260, 20, 0.72, 0],
    [ask - 6, -260, 0, 0.78, 0], [ask + 6, -40, -300, 1.7, 1],
    [ans - 10, -40, -300, 1.75, 0], [ans + 2, -420, -140, 1.8, -1], [ans + 60, -420, -140, 1.95, 0],
  ];
  return (
    <AbsoluteFill>
      <DarkBg acc="gold" />
      <World f={f} keys={keys}>
        {(g) => <Kitchen f={g} momX={momX} momPose={f < put1 + 6 ? "carry" : "down"} plate={plate} heroSit heroExpr={f > ans ? "sad" : "tired"} momTalk={g > ask - 2 && g < ask + 26} heroTalk={g > ans - 2 && g < ans + 20} phoneGlow={L(g, ans, ans + 10)} />}
      </World>
      <Hud chapter="ГЛАВА 01 · КУХНЯ" time={clock(20 * 3600 + 12 * 60, f)} acc="gold" />
    </AbsoluteFill>
  );
};

export const SHOTS_E: Shot[] = [
  { at: 0, render: ShotFace },
  { at: WF(2) - 3, tr: "right", render: ShotMomThinks },
  { at: WF(11) - 3, tr: "zoom", render: Student },
  { at: WF(15) - 3, tr: "drop", render: Book },
  { at: WF(19) - 3, tr: "down", render: Order },
  { at: WF(23) - 3, tr: "right", render: Dinner },
];

export const ExpelledSample: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS_E} end={SAMPLE_END} />
      <Film f={f} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [SAMPLE_END - 10, SAMPLE_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("expelled/voice_ru.mp3")} /></Sequence>
      <Audio src={staticFile("expelled/bed_sample.wav")} volume={0.3} />
    </AbsoluteFill>
  );
};
