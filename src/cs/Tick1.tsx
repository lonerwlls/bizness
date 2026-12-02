// CS2-объяснялка «Тикрейт и сабтик» (озвучка пользователя). Каждая картинка ≤ 5 с (правило пользователя).
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import E from "./tick1.timeline.json";
import { Bar, Bubble, Card, F, GR, Keys, OR, RD, Rubric, Tag, cl, pop, sh } from "./Settings1";

const FPS = 30;
export const TICK1_FRAMES = Math.ceil(E.total * FPS);
const BL = "#7fb6ff";

export const Title: React.FC<{ f: number; t: number; top?: number; size?: number; children: React.ReactNode }> = ({ f, t, top = 420, size = 64, children }) => (
  <div style={{ position: "absolute", top, left: 30, right: 30, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: size, lineHeight: 1.1, color: "#fff", transform: `scale(${0.7 + 0.3 * pop(f, t)})`, opacity: Math.min(1, pop(f, t) * 1.5), ...sh }}>{children}</div>
);
// силуэт врага (голова + тело), прицел, разлёт пуль
export const Enemy: React.FC<{ x: number; y: number; s?: number; o?: number; c?: string }> = ({ x, y, s = 1, o = 1, c = "#1b2034" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-150} r={30} fill={c} stroke="#5a648f" strokeWidth={3} />
    <rect x={-42} y={-115} width={84} height={120} rx={26} fill={c} stroke="#5a648f" strokeWidth={3} />
    <rect x={-36} y={5} width={28} height={80} rx={10} fill={c} /><rect x={8} y={5} width={28} height={80} rx={10} fill={c} />
  </g>
);
export const Cross: React.FC<{ x: number; y: number; c?: string }> = ({ x, y, c = GR }) => (
  <g stroke={c} strokeWidth={5} strokeLinecap="round"><line x1={x - 34} y1={y} x2={x - 12} y2={y} /><line x1={x + 12} y1={y} x2={x + 34} y2={y} /><line x1={x} y1={y - 34} x2={x} y2={y - 12} /><line x1={x} y1={y + 12} x2={x} y2={y + 34} /></g>
);
export const Scene: React.FC<{ children: React.ReactNode; h?: number }> = ({ children, h = 380 }) => (
  <svg width={936} height={h} viewBox={`0 0 936 ${h}`} style={{ display: "block" }}><rect width={936} height={h} rx={14} fill="#0a0e1c" />{children}</svg>
);
// линия тиков: метки обновлений сервера, клик между ними
const Ticks: React.FC<{ f: number; t: number; n?: number; click?: number; mode?: "wait" | "exact" | "anim"; label?: string }> = ({ f, t, n = 4, click, mode, label }) => {
  const x0 = 80, x1 = 856, step = (x1 - x0) / (n - 1), k = pop(f, t + 0.3);
  const cx = click !== undefined ? x0 + step * click : 0, nx = x0 + step * Math.ceil(click ?? 0);
  return (
    <Scene h={300}>
      <line x1={x0} y1={170} x2={x1} y2={170} stroke="#33406e" strokeWidth={6} />
      {Array.from({ length: n }).map((_, i) => <g key={i}><rect x={x0 + step * i - 6} y={130} width={12} height={80} rx={4} fill={OR} /><text x={x0 + step * i} y={245} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={24} fill="#9aa3c0">тик {i + 1}</text></g>)}
      {click !== undefined ? <g opacity={k}>
        <circle cx={cx} cy={170} r={18} fill={mode === "exact" ? GR : BL} stroke="#fff" strokeWidth={3} />
        <text x={cx} y={110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={mode === "exact" ? GR : BL}>КЛИК</text>
        {mode !== "exact" ? <path d={`M${cx + 20} 170 Q ${(cx + nx) / 2} ${100 - 40 * k} ${nx - 14} 150`} stroke={RD} strokeWidth={5} fill="none" strokeDasharray="10 8" /> : null}
        {mode !== "exact" ? <text x={nx} y={70} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={RD}>{mode === "anim" ? "АНИМАЦИЯ" : "ВЫСТРЕЛ"}</text> : null}
      </g> : null}
      {label ? <text x={468} y={290} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill="#fff" opacity={k}>{label}</text> : null}
    </Scene>
  );
};

export const Tick1: React.FC = () => {
  const f = useCurrentFrame(); const s = f / FPS;
  const g0 = E.gapAt, g1 = E.gapAt + E.gap;
  const clear = interpolate(s, [g0 - 0.15, g0 + 0.15, g1 - 0.25, g1 + 0.1], [0, 1, 1, 0], cl);
  const bgVol = (fr: number) => { const t = fr / FPS; return t > g0 && t < g1 ? 0.9 : 0.12; };
  const vis = (a: number, b: number) => s >= a && s < b;
  const lit = Math.floor((s - E.server) * 8) % 17;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("cs/tick1/bg.mp4")} volume={bgVol} style={{ position: "absolute", width: "100%", height: "100%", filter: `brightness(${0.42 + 0.58 * clear}) blur(${3 * (1 - clear)}px) saturate(${0.8 + 0.2 * clear})`, transform: `scale(${1.04 - 0.04 * clear})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(10,14,30,.35),rgba(10,14,30,.15) 40%,rgba(10,14,30,.45))", opacity: 1 - clear }} />
      <Sequence from={0} durationInFrames={Math.round(g0 * FPS)}><Audio src={staticFile("cs/tick1/voice.mp3")} /></Sequence>
      <Sequence from={Math.round(g1 * FPS)}><Audio src={staticFile("cs/tick1/voice.mp3")} startFrom={Math.round(g0 * FPS)} /></Sequence>
      <Audio src={staticFile("cs/tick1/sfx.wav")} />

      {/* хук 1: попал в голову — 0 урона */}
      {vis(0, E.guilty) && (<>
        <Title f={f} t={0}>ПОПАЛ <span style={{ color: OR }}>В ГОЛОВУ</span>…<br /><span style={{ color: RD }}>А УРОНА НЕТ?</span></Title>
        <div style={{ position: "absolute", top: 700, left: 72, opacity: pop(f, 0.3) }}>
          <Scene h={460}><Enemy x={468} y={330} s={1.3} /><Cross x={468} y={135} c={RD} />
            {s > 1.2 ? <g transform={`translate(700,120) rotate(-12) scale(${0.6 + 0.4 * pop(f, 1.2)})`}><rect x={-140} y={-46} width={280} height={92} rx={12} fill="none" stroke={RD} strokeWidth={8} /><text x={0} y={20} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={54} fill={RD}>0 УРОНА</text></g> : null}
          </Scene>
        </div>
      </>)}
      {/* хук 2: виновата не всегда ты */}
      {vis(E.guilty, g0) && (<>
        <Title f={f} t={E.guilty}>ВИНОВАТ<br /><span style={{ color: OR }}>НЕ ВСЕГДА ТЫ</span></Title>
        <Keys f={f} t={E.guilty + 0.1} w={560} h={260} keys={[{ k: "ЛКМ", x: 90, y: 80, on: 1 }, { k: "ПИНГ", x: 320, y: 80, on: s > E.guilty + 0.6 ? 1 : 0 }]} />
        <Tag f={f} t={E.guilty + 0.5} text="НЕ РЕГАЕТ?" top={1180} c={RD} />
      </>)}

      {vis(E.server, E.between) && (<>
        <Rubric f={f} t={E.server} a="СЕРВЕР:" b="64 ТИКА" icon="M14 18h30v20H14zM24 44h10" />
        <Card f={f} t={E.server + 0.2} c={OR}>
          <div style={{ textAlign: "center", fontSize: 150, fontWeight: 900, color: OR, lineHeight: 1 }}>64</div>
          <div style={{ textAlign: "center", fontSize: 36, fontWeight: 800 }}>обновления игры в секунду</div>
          <div style={{ display: "flex", gap: 8, marginTop: 20 }}>{Array.from({ length: 16 }).map((_, i) => <div key={i} style={{ flex: 1, height: 40, borderRadius: 6, background: i <= lit ? OR : "#232b45" }} />)}</div>
        </Card>
      </>)}
      {vis(E.between, E.before) && (<>
        <Rubric f={f} t={E.between} a="МЕЖДУ" b="ТИКАМИ" icon="M29 16v14l9 6" />
        <Card f={f} t={E.between + 0.2} c={OR}>
          <Ticks f={f} t={E.between} n={3} label="между тиками ≈ 16 мс" />
        </Card>
      </>)}
      {vis(E.before, E.now) && (<>
        <Rubric f={f} t={E.before} a="РАНЬШЕ:" b="ВЫСТРЕЛ ЖДАЛ" c={RD} icon="M29 16v14l9 6" />
        <Card f={f} t={E.before + 0.2} c={RD}><Ticks f={f} t={E.before} n={3} click={0.4} mode="wait" label="выстрел — только со следующим тиком" /></Card>
      </>)}
      {vis(E.now, E.aim) && (<>
        <Rubric f={f} t={E.now} a="ТЕПЕРЬ:" b="САБТИК" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.now + 0.2}><Ticks f={f} t={E.now} n={3} click={0.4} mode="exact" label="игра запоминает точный момент клика" /></Card>
      </>)}
      {vis(E.aim, E.ideal) && (<>
        <Rubric f={f} t={E.aim} a="+ ГДЕ БЫЛ" b="ПРИЦЕЛ" c={GR} icon="M29 12v34M12 29h34" />
        <Card f={f} t={E.aim + 0.15}>
          <Scene h={420}><Enemy x={468} y={320} s={1.2} /><Cross x={468} y={140} />
            <rect x={600} y={110} width={250} height={64} rx={12} fill="#10301c" stroke={GR} strokeWidth={3} /><text x={725} y={152} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={GR}>КЛИК 12:03.417</text>
          </Scene>
        </Card>
      </>)}
      {vis(E.ideal, E.anim) && (<>
        <Title f={f} t={E.ideal} size={80}>ЗВУЧИТ<br /><span style={{ color: GR }}>ИДЕАЛЬНО ✔</span></Title>
        <Bubble f={f} t={E.ideal + 0.4} top={760} text="Значит, всегда регает?" />
      </>)}
      {vis(E.anim, E.enemy) && (<>
        <Rubric f={f} t={E.anim} a="НО АНИМАЦИЯ" b="ЖДЁТ ТИК" c={RD} icon="M20 16l20 13-20 13z" />
        <Card f={f} t={E.anim + 0.2} c={RD}><Ticks f={f} t={E.anim} n={3} click={0.4} mode="anim" label="кровь и вспышка — со следующим тиком" /></Card>
      </>)}
      {vis(E.enemy, E.past) && (<>
        <Rubric f={f} t={E.enemy} a="ВРАГ" b="НА ТВОЁМ ЭКРАНЕ" icon="M14 29h22M30 20l9 9-9 9" />
        <Card f={f} t={E.enemy + 0.15} c={BL}>
          <Scene h={440}><Enemy x={270} y={330} s={1.1} o={0.45} c="#3d4a7a" /><Enemy x={670} y={330} s={1.1} />
            <path d="M320 150 H 620" stroke={RD} strokeWidth={6} strokeDasharray="12 10" /><path d="M608 136 l16 14 -16 14" stroke={RD} strokeWidth={6} fill="none" />
            <text x={270} y={430} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill={BL}>ТЫ ВИДИШЬ</text><text x={670} y={430} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill="#fff">НА САМОМ ДЕЛЕ</text>
          </Scene>
        </Card>
      </>)}
      {vis(E.past, E.but) && (<>
        <Title f={f} t={E.past} size={70}>КАРТИНКА<br /><span style={{ color: OR }}>ИЗ ПРОШЛОГО</span></Title>
        <Card f={f} t={E.past + 0.3} top={720} c={OR}>
          <Bar f={f} t={E.past + 0.4} label="ЗАДЕРЖКА" val="= ТВОЙ ПИНГ" p={60} c={OR} sub="чем выше пинг, тем дальше враг «в прошлом»" />
        </Card>
      </>)}
      {vis(E.but, E.miss) && <Title f={f} t={E.but} top={600} size={92}>НО ЕСТЬ<br /><span style={{ color: RD }}>ОДНО НО</span></Title>}
      {vis(E.miss, E.run) && (<>
        <Rubric f={f} t={E.miss} a="ПРОМАХ —" b="ЭТО ЧАЩЕ…" c={RD} icon="M18 18l22 22M40 18L18 40" />
        <Card f={f} t={E.miss + 0.2} c={RD}>
          <Bar f={f} t={E.miss + 0.4} label="РЕГИСТРАЦИЯ" val="РЕДКО" p={18} c="#8f99bf" />
          <Bar f={f} t={E.miss + 1.2} label="ДВИЖЕНИЕ" val="ЧАЩЕ ВСЕГО" p={88} c={RD} />
        </Card>
      </>)}
      {vis(E.run, E.spread) && (<>
        <Title f={f} t={E.run} size={68}>СТРЕЛЯЛ<br /><span style={{ color: RD }}>НА БЕГУ?</span></Title>
        <Keys f={f} t={E.run + 0.1} w={600} keys={[{ k: "W", x: 230, y: 40, on: 1 }, { k: "A", x: 70, y: 160, on: Math.floor(s * 3) % 2 }, { k: "S", x: 230, y: 160 }, { k: "D", x: 390, y: 160 }]} />
      </>)}
      {vis(E.spread, E.q) && (<>
        <Rubric f={f} t={E.spread} a="ПУЛЯ" b="УШЛА В СТОРОНУ" c={RD} icon="M18 18l22 22M40 18L18 40" />
        <Card f={f} t={E.spread + 0.15} c={RD}>
          <Scene h={420}><Enemy x={468} y={320} s={1.2} /><Cross x={468} y={140} c={OR} />
            {[[-150, -60], [130, -110], [-90, 120], [190, 60], [40, -170], [-200, 30]].map(([dx, dy], i) => s > E.spread + 0.2 + i * 0.12 ? <circle key={i} cx={468 + dx} cy={140 + dy} r={12} fill={RD} /> : null)}
          </Scene>
          <div style={{ textAlign: "center", fontSize: 34, fontWeight: 900, color: OR, marginTop: 12 }}>стой на месте — и пуля летит в прицел</div>
        </Card>
      </>)}
      {s >= E.q && (<>
        <Title f={f} t={E.q} top={450} size={68}>А У ТЕБЯ<br /><span style={{ color: OR }}>ЧАСТО НЕ РЕГАЕТ?</span></Title>
        <Keys f={f} t={E.q + 0.3} w={600} h={260} keys={[{ k: "ЧАСТО", x: 60, y: 80, on: Math.floor(s * 2) % 2 }, { k: "РЕДКО", x: 340, y: 80, on: 1 - (Math.floor(s * 2) % 2) }]} />
        <Tag f={f} t={E.q + 1.0} text="ПИШИ В КОММЕНТАРИЯХ" top={1180} />
      </>)}
    </AbsoluteFill>
  );
};
