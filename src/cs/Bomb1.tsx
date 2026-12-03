// CS2-объяснялка «Бомба и разминирование» (озвучка пользователя). Каждая картинка ≤ 5 с.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import E from "./bomb1.timeline.json";
import { Bubble, Card, F, GR, Keys, OR, RD, Rubric, Tag, cl, pop } from "./Settings1";
import { Enemy, Scene, Title } from "./Tick1";
import { Stamp } from "./Ak1";

const FPS = 30;
export const BOMB1_FRAMES = Math.ceil(E.total * FPS);
const BL = "#7fb6ff";

// бомба (С4) с табло
const C4: React.FC<{ s: number; t: string; blink?: boolean }> = ({ s, t, blink = true }) => (
  <Scene h={360}>
    <rect x={250} y={90} width={436} height={210} rx={18} fill="#5a4a2e" stroke="#c9a46a" strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={275 + i * 100} y={110} width={80} height={170} rx={10} fill="#7a6640" />)}
    <rect x={330} y={130} width={276} height={90} rx={10} fill="#0b120b" stroke="#2c3" strokeWidth={3} />
    <text x={468} y={195} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={66} fill="#ff4d4d">{t}</text>
    <circle cx={640} cy={250} r={14} fill={blink && Math.floor(s * 3) % 2 ? "#ff4d4d" : "#401010"} />
    <path d="M280 90 C 300 40, 380 40, 400 90" stroke={RD} strokeWidth={6} fill="none" /><path d="M520 90 C 540 30, 620 50, 640 90" stroke={BL} strokeWidth={6} fill="none" />
  </Scene>
);
// шкала времени 40 с: окно на дорогу + время разминирования
const Timeline: React.FC<{ f: number; t: number; def: number }> = ({ f, t, def }) => {
  const k = Math.min(1, pop(f, t + 0.2)), w = 860, x0 = 38, win = ((40 - def) / 40) * w;
  return (
    <Scene h={260}>
      <rect x={x0} y={90} width={w} height={60} rx={14} fill="#232b45" />
      <rect x={x0} y={90} width={win * k} height={60} rx={14} fill={GR} />
      <rect x={x0 + win} y={90} width={(w - win) * k} height={60} rx={0} fill={RD} />
      <text x={x0 + win / 2} y={133} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill="#111">{40 - def} СЕК НА ДОРОГУ</text>
      <text x={x0 + win + (w - win) / 2} y={133} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill="#fff">{def}</text>
      <text x={x0} y={70} fontFamily={F} fontWeight={800} fontSize={26} fill="#9aa3c0">0:40 — бомба поставлена</text>
      <text x={x0 + w} y={200} textAnchor="end" fontFamily={F} fontWeight={800} fontSize={26} fill={RD}>взрыв</text>
    </Scene>
  );
};
const Progress: React.FC<{ p: number; c: string; label: string }> = ({ p, c, label }) => (
  <div>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 900 }}><span>{label}</span><span style={{ color: c }}>{Math.round(p * 100)}%</span></div>
    <div style={{ height: 40, borderRadius: 20, background: "#232b45", marginTop: 10 }}><div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 20, background: c }} /></div>
  </div>
);

export const Bomb1: React.FC = () => {
  const f = useCurrentFrame(); const s = f / FPS;
  const g0 = E.gapAt, g1 = E.gapAt + E.gap;
  const clear = interpolate(s, [g0 - 0.15, g0 + 0.15, g1 - 0.25, g1 + 0.1], [0, 1, 1, 0], cl);
  const bgVol = (fr: number) => { const t = fr / FPS; return t > g0 && t < g1 ? 0.9 : 0.12; };
  const vis = (a: number, b: number) => s >= a && s < b;
  const clock = (from: number, t0: number) => { const v = Math.max(0, from - Math.floor(s - t0)); return `0:${String(v).padStart(2, "0")}`; };
  const intP = s < E.interrupt + 1.8 ? interpolate(s, [E.interrupt + 0.2, E.interrupt + 1.8], [0, 0.8], cl) : 0;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("cs/bomb1/bg.mp4")} volume={bgVol} style={{ position: "absolute", width: "100%", height: "100%", filter: `brightness(${0.42 + 0.58 * clear}) blur(${3 * (1 - clear)}px) saturate(${0.8 + 0.2 * clear})`, transform: `scale(${1.04 - 0.04 * clear})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(10,14,30,.35),rgba(10,14,30,.15) 40%,rgba(10,14,30,.45))", opacity: 1 - clear }} />
      <Sequence from={0} durationInFrames={Math.round(g0 * FPS)}><Audio src={staticFile("cs/bomb1/voice.mp3")} /></Sequence>
      <Sequence from={Math.round(g1 * FPS)}><Audio src={staticFile("cs/bomb1/voice.mp3")} startFrom={Math.round(g0 * FPS)} /></Sequence>
      <Audio src={staticFile("cs/bomb1/sfx.wav")} />

      {vis(0, E.need) && (<>
        <Title f={f} t={0} size={80}><span style={{ color: RD }}>40 СЕКУНД</span><br />ДО ВЗРЫВА</Title>
        <div style={{ position: "absolute", top: 720, left: 72, opacity: pop(f, 0.2) }}><C4 s={s} t={clock(40, 0)} /></div>
      </>)}
      {vis(E.need, E.or5) && (<>
        <Title f={f} t={E.need} size={74}>САПЁРУ НУЖНО<br /><span style={{ color: OR }}>10 СЕКУНД…</span></Title>
        <Keys f={f} t={E.need + 0.1} w={560} h={260} keys={[{ k: "E", x: 200, y: 80, on: 1 }]} />
        <Tag f={f} t={E.need + 0.5} text="ЗАЖМИ E" top={1180} />
      </>)}
      {vis(E.or5, g0) && (<>
        <Title f={f} t={E.or5} size={110}>ИЛИ <span style={{ color: GR }}>5?</span></Title>
        <Keys f={f} t={E.or5 + 0.1} w={560} h={260} keys={[{ k: "E", x: 90, y: 80, on: 1 }, { k: "KIT", x: 320, y: 80, on: 1 }]} />
      </>)}

      {vis(E.plant, E.nokit) && (<>
        <Rubric f={f} t={E.plant} a="БОМБА ПОСТАВЛЕНА:" b="40 СЕК" c={RD} icon="M29 16v14l9 6" />
        <Card f={f} t={E.plant + 0.1} c={RD}><C4 s={s} t={clock(40, E.plant)} /></Card>
      </>)}
      {vis(E.nokit, E.kit) && (<>
        <Rubric f={f} t={E.nokit} a="БЕЗ НАБОРА:" b="10 СЕК" c={OR} icon="M18 18l22 22M40 18L18 40" />
        <Card f={f} t={E.nokit + 0.1} c={OR}>
          <Progress p={interpolate(s, [E.nokit + 0.3, E.nokit + 3.3], [0, 0.35], cl)} c={OR} label="РАЗМИНИРОВАНИЕ…" />
          <div style={{ fontSize: 30, fontWeight: 800, color: "#9aa3c0", marginTop: 14 }}>медленно: целых 10 секунд</div>
        </Card>
      </>)}
      {vis(E.kit, E.price) && (<>
        <Rubric f={f} t={E.kit} a="С НАБОРОМ:" b="5 СЕК" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.kit + 0.1} c={GR}>
          <Progress p={interpolate(s, [E.kit + 0.2, E.kit + 1.9], [0, 1], cl)} c={GR} label="РАЗМИНИРОВАНИЕ…" />
          {s > E.kit + 1.9 && <Stamp f={f} t={E.kit + 1.9} text="ГОТОВО ✔" c={GR} />}
        </Card>
      </>)}
      {vis(E.price, E.ct) && (<>
        <Rubric f={f} t={E.price} a="НАБОР САПЁРА" b="$400" icon="M14 18h30v20H14z" />
        <Card f={f} t={E.price + 0.1} c={OR}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderRadius: 14, background: "#2a1f08", border: `3px solid ${OR}`, fontSize: 46, fontWeight: 900 }}><span>НАБОР САПЁРА</span><span style={{ color: OR }}>$400</span></div>
        </Card>
      </>)}
      {vis(E.ct, E.win30) && (<>
        <Title f={f} t={E.ct} size={72}>КУПИТЬ МОЖЕТ<br /><span style={{ color: BL }}>ТОЛЬКО СПЕЦНАЗ</span></Title>
        <Keys f={f} t={E.ct + 0.1} w={560} h={260} keys={[{ k: "CT ✔", x: 70, y: 80, on: 1 }, { k: "T ✕", x: 330, y: 80 }]} />
      </>)}
      {vis(E.win30, E.win35) && (<>
        <Rubric f={f} t={E.win30} a="БЕЗ НАБОРА —" b="30 СЕКУНД" c={OR} icon="M29 16v14l9 6" />
        <Card f={f} t={E.win30 + 0.1} c={OR}><Timeline f={f} t={E.win30} def={10} /></Card>
      </>)}
      {vis(E.win35, E.but) && (<>
        <Rubric f={f} t={E.win35} a="С НАБОРОМ —" b="35 СЕКУНД" c={GR} icon="M29 16v14l9 6" />
        <Card f={f} t={E.win35 + 0.1} c={GR}><Timeline f={f} t={E.win35} def={5} /></Card>
      </>)}
      {vis(E.but, E.interrupt) && <Title f={f} t={E.but} top={600} size={92}>НО ЕСТЬ<br /><span style={{ color: RD }}>ОДНО НО</span></Title>}
      {vis(E.interrupt, E.first) && (<>
        <Rubric f={f} t={E.interrupt} a="ПРЕРВАЛИ —" b="ВСЁ ЗАНОВО" c={RD} icon="M18 18l22 22M40 18L18 40" />
        <Card f={f} t={E.interrupt + 0.1} c={RD}>
          <Progress p={intP} c={intP > 0 ? OR : RD} label="РАЗМИНИРОВАНИЕ…" />
          {s > E.interrupt + 1.8 && <Stamp f={f} t={E.interrupt + 1.8} text="С НУЛЯ ✕" c={RD} />}
        </Card>
        {s > E.interrupt + 2.2 && <Bubble f={f} t={E.interrupt + 2.2} top={1080} text="Ну почти же раздефал…" />}
      </>)}
      {vis(E.first, E.sit) && (<>
        <Rubric f={f} t={E.first} a="СНАЧАЛА —" b="УБЕЙ ВРАГОВ" c={RD} icon="M29 12v34M12 29h34" />
        <Card f={f} t={E.first + 0.1} c={RD}>
          <Scene h={400}>{[260, 468, 676].map((x, i) => <g key={i}><Enemy x={x} y={330} s={0.95} />{s > E.first + 0.4 + i * 0.4 ? <g stroke={RD} strokeWidth={10} strokeLinecap="round"><line x1={x - 60} y1={100} x2={x + 60} y2={330} /><line x1={x + 60} y1={100} x2={x - 60} y2={330} /></g> : null}</g>)}</Scene>
        </Card>
      </>)}
      {vis(E.sit, E.q) && (<>
        <Rubric f={f} t={E.sit} a="ПОТОМ —" b="НА БОМБУ" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.sit + 0.1} c={GR}><C4 s={s} t="0:12" blink={false} /><Stamp f={f} t={E.sit + 0.8} text="ЧИСТЫЙ ДЕФ ✔" c={GR} /></Card>
      </>)}
      {s >= E.q && (<>
        <Title f={f} t={E.q} top={450} size={66}>А ТЫ ВСЕГДА<br /><span style={{ color: OR }}>ПОКУПАЕШЬ НАБОР?</span></Title>
        <Keys f={f} t={E.q + 0.2} w={560} h={260} keys={[{ k: "ДА", x: 110, y: 80, on: Math.floor(s * 2) % 2 }, { k: "НЕТ", x: 330, y: 80, on: 1 - (Math.floor(s * 2) % 2) }]} />
        {s >= E.tag && <Tag f={f} t={E.tag} text="ПИШИ В КОММЕНТАРИЯХ" top={1180} />}
      </>)}
    </AbsoluteFill>
  );
};
