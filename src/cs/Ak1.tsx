// CS2-объяснялка «АК убивает с одного выстрела через шлем» (озвучка пользователя). Каждая картинка ≤ 5 с.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import E from "./ak1.timeline.json";
import { Bar, Bubble, Card, F, GR, Keys, OR, RD, Rubric, Tag, cl, pop } from "./Settings1";
import { Cross, Enemy, Scene, Title } from "./Tick1";

const FPS = 30;
export const AK1_FRAMES = Math.ceil(E.total * FPS);
const BL = "#7fb6ff";

export const Helmet: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M-38 4 C-38 -40 38 -40 38 4 L44 8 L-44 8 Z" fill="#5d6b4a" stroke="#c9d39a" strokeWidth={4} />
);
export const Rifle: React.FC<{ c?: string; label: string }> = ({ c = OR, label }) => (
  <Scene h={300}>
    <g transform="translate(120,150)" fill={c}>
      <rect x={0} y={-22} width={420} height={44} rx={10} /><rect x={420} y={-12} width={260} height={24} rx={6} />
      <path d="M120 22 L170 22 L150 120 L110 120 Z" /><path d="M0 -10 L-90 10 L-90 60 L0 30 Z" /><rect x={250} y={22} width={34} height={70} rx={8} />
    </g>
    <text x={468} y={270} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill="#fff">{label}</text>
  </Scene>
);
export const Big: React.FC<{ f: number; t: number; n: string; c: string; sub: string }> = ({ f, t, n, c, sub }) => (
  <div style={{ textAlign: "center" }}>
    <div style={{ fontSize: 180, fontWeight: 900, color: c, lineHeight: 1, transform: `scale(${0.6 + 0.4 * pop(f, t)})` }}>{n}</div>
    <div style={{ fontSize: 36, fontWeight: 800 }}>{sub}</div>
  </div>
);
export const Stamp: React.FC<{ f: number; t: number; text: string; c: string }> = ({ f, t, text, c }) => (
  <div style={{ textAlign: "center", marginTop: 14 }}>
    <span style={{ display: "inline-block", border: `6px solid ${c}`, borderRadius: 12, padding: "6px 26px", fontSize: 56, fontWeight: 900, color: c, transform: `rotate(-6deg) scale(${0.5 + 0.5 * pop(f, t)})`, opacity: pop(f, t) }}>{text}</span>
  </div>
);

export const Ak1: React.FC = () => {
  const f = useCurrentFrame(); const s = f / FPS;
  const g0 = E.gapAt, g1 = E.gapAt + E.gap;
  const clear = interpolate(s, [g0 - 0.15, g0 + 0.15, g1 - 0.25, g1 + 0.1], [0, 1, 1, 0], cl);
  const bgVol = (fr: number) => { const t = fr / FPS; return t > g0 && t < g1 ? 0.9 : 0.12; };
  const vis = (a: number, b: number) => s >= a && s < b;
  const dmgHelmet = Math.round(interpolate(s, [E.helmet + 0.3, E.helmet + 1.3], [144, 111], cl));
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("cs/ak1/bg.mp4")} volume={bgVol} style={{ position: "absolute", width: "100%", height: "100%", filter: `brightness(${0.42 + 0.58 * clear}) blur(${3 * (1 - clear)}px) saturate(${0.8 + 0.2 * clear})`, transform: `scale(${1.04 - 0.04 * clear})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(10,14,30,.35),rgba(10,14,30,.15) 40%,rgba(10,14,30,.45))", opacity: 1 - clear }} />
      <Sequence from={0} durationInFrames={Math.round(g0 * FPS)}><Audio src={staticFile("cs/ak1/voice.mp3")} /></Sequence>
      <Sequence from={Math.round(g1 * FPS)}><Audio src={staticFile("cs/ak1/voice.mp3")} startFrom={Math.round(g0 * FPS)} /></Sequence>
      <Audio src={staticFile("cs/ak1/sfx.wav")} />

      {vis(0, E.helmet0) && (<>
        <Title f={f} t={0}>ОДИН ВЫСТРЕЛ<br /><span style={{ color: OR }}>В ГОЛОВУ</span> — <span style={{ color: RD }}>И ВСЁ</span></Title>
        <div style={{ position: "absolute", top: 700, left: 72, opacity: pop(f, 0.3) }}><Scene h={460}><Enemy x={468} y={330} s={1.3} /><Cross x={468} y={135} c={RD} /></Scene></div>
      </>)}
      {vis(E.helmet0, E.notawp) && (<>
        <Title f={f} t={E.helmet0}>ДАЖЕ<br /><span style={{ color: OR }}>ЧЕРЕЗ ШЛЕМ</span></Title>
        <div style={{ position: "absolute", top: 700, left: 72, opacity: pop(f, E.helmet0) }}><Scene h={460}><Enemy x={468} y={330} s={1.3} /><Helmet x={468} y={-195 * 1.3 + 330 + 20} s={1.35} /><Cross x={468} y={135} c={RD} /></Scene></div>
      </>)}
      {vis(E.notawp, g0) && (<>
        <Title f={f} t={E.notawp}>И ЭТО<br /><span style={{ color: RD }}>НЕ АВП</span></Title>
        <Keys f={f} t={E.notawp + 0.1} w={560} h={260} keys={[{ k: "AWP", x: 90, y: 80 }, { k: "???", x: 330, y: 80, on: 1 }]} />
        <Tag f={f} t={E.notawp + 0.5} text="ТОГДА ЧТО?" top={1180} />
      </>)}

      {vis(E.ak, E.dmg) && (<>
        <Rubric f={f} t={E.ak} a="ЭТО" b="АК-47" icon="M12 29h34M30 22v14" />
        <Card f={f} t={E.ak + 0.15} c={OR}><Rifle label="АК-47" /></Card>
      </>)}
      {vis(E.dmg, E.helmet) && (<>
        <Rubric f={f} t={E.dmg} a="УРОН" b="В ГОЛОВУ" c={RD} icon="M29 12v34M12 29h34" />
        <Card f={f} t={E.dmg + 0.15} c={RD}><Big f={f} t={E.dmg + 0.2} n="144" c={RD} sub="урона без шлема" /></Card>
      </>)}
      {vis(E.helmet, E.hp) && (<>
        <Rubric f={f} t={E.helmet} a="ШЛЕМ" b="СРЕЗАЕТ" c={OR} icon="M14 32c0-20 30-20 30 0z" />
        <Card f={f} t={E.helmet + 0.15} c={OR}>
          <Big f={f} t={E.helmet + 0.2} n={String(dmgHelmet)} c={OR} sub="урона через шлем" />
          <div style={{ height: 26, borderRadius: 13, background: "#232b45", marginTop: 18 }}><div style={{ width: `${(dmgHelmet / 144) * 100}%`, height: "100%", borderRadius: 13, background: OR }} /></div>
        </Card>
      </>)}
      {vis(E.hp, E.m4) && (<>
        <Rubric f={f} t={E.hp} a="А ЗДОРОВЬЯ" b="ВСЕГО 100" c={GR} icon="M29 16v26M16 29h26" />
        <Card f={f} t={E.hp + 0.15} c={GR}>
          <Bar f={f} t={E.hp + 0.2} label="УРОН АК В ГОЛОВУ" val="111" p={100} c={OR} />
          <Bar f={f} t={E.hp + 0.6} label="ЗДОРОВЬЕ" val="100" p={90} c={GR} />
          <Stamp f={f} t={E.hp + 1.2} text="ВАНШОТ ✔" c={GR} />
        </Card>
      </>)}
      {vis(E.m4, E.m4b) && (<>
        <Rubric f={f} t={E.m4} a="СРАВНИ С" b="M4A4" c={BL} icon="M14 29h22M30 20l9 9-9 9" />
        <Card f={f} t={E.m4 + 0.15} c={BL}><Rifle c={BL} label="M4A4" /></Card>
      </>)}
      {vis(E.m4b, E.second) && (<>
        <Rubric f={f} t={E.m4b} a="M4A4" b="ЧЕРЕЗ ШЛЕМ" c={BL} icon="M14 32c0-20 30-20 30 0z" />
        <Card f={f} t={E.m4b + 0.15} c={RD}>
          <Bar f={f} t={E.m4b + 0.2} label="УРОН M4A4 В ГОЛОВУ" val="≈ 92" p={83} c={BL} />
          <Bar f={f} t={E.m4b + 0.6} label="ЗДОРОВЬЕ" val="100" p={90} c={GR} />
          <Stamp f={f} t={E.m4b + 1.2} text="МЕНЬШЕ 100" c={RD} />
        </Card>
      </>)}
      {vis(E.second, E.first) && (<>
        <Title f={f} t={E.second} size={70}>НУЖЕН<br /><span style={{ color: RD }}>ВТОРОЙ ВЫСТРЕЛ</span></Title>
        <Keys f={f} t={E.second + 0.1} w={560} h={260} keys={[{ k: "1", x: 110, y: 80, on: 1 }, { k: "2", x: 330, y: 80, on: Math.floor(s * 3) % 2 }]} />
      </>)}
      {vis(E.first, E.round) && (<>
        <Rubric f={f} t={E.first} a="ПРО ЦЕНЯТ" b="ПЕРВУЮ ПУЛЮ" icon="M29 12v34M12 29h34" />
        <Keys f={f} t={E.first + 0.1} w={560} h={260} keys={[{ k: "ЛКМ", x: 200, y: 80, on: 1 }]} />
        <Tag f={f} t={E.first + 0.8} text="ЗА ТЕРРОРИСТОВ — АК" top={1180} />
      </>)}
      {vis(E.round, E.but) && (<>
        <Title f={f} t={E.round} size={74}>1 КЛИК =<br /><span style={{ color: OR }}>РАУНД ПЕРЕВЕРНУЛСЯ</span></Title>
        <Bubble f={f} t={E.round + 0.8} top={760} text="Тап в голову — и минус один" />
      </>)}
      {vis(E.but, E.dist) && <Title f={f} t={E.but} top={600} size={92}>НО ЕСТЬ<br /><span style={{ color: RD }}>ОДНО НО</span></Title>}
      {vis(E.dist, E.dist2) && (<>
        <Rubric f={f} t={E.dist} a="С РАССТОЯНИЕМ" b="УРОН ПАДАЕТ" c={RD} icon="M14 18l30 22" />
        <Card f={f} t={E.dist + 0.15} c={RD}>
          <Scene h={380}>
            <line x1={70} y1={40} x2={70} y2={320} stroke="#4a5380" strokeWidth={4} /><line x1={70} y1={320} x2={890} y2={320} stroke="#4a5380" strokeWidth={4} />
            <line x1={70} y1={160} x2={890} y2={160} stroke={GR} strokeWidth={3} strokeDasharray="10 8" /><text x={880} y={150} textAnchor="end" fontFamily={F} fontWeight={900} fontSize={26} fill={GR}>100 ЗДОРОВЬЯ</text>
            <path d={`M70 120 L${70 + 820 * Math.min(1, pop(f, E.dist + 0.3))} ${120 + 90 * Math.min(1, pop(f, E.dist + 0.3))}`} stroke={OR} strokeWidth={8} strokeLinecap="round" />
            <text x={90} y={110} fontFamily={F} fontWeight={900} fontSize={26} fill={OR}>111</text>
            <text x={480} y={360} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={26} fill="#9aa3c0">расстояние →</text>
          </Scene>
        </Card>
      </>)}
      {vis(E.dist2, E.far) && (<>
        <Rubric f={f} t={E.dist2} a="ПОСЛЕ" b="≈ 70 МЕТРОВ" c={RD} icon="M14 29h30" />
        <Card f={f} t={E.dist2 + 0.15} c={RD}><Big f={f} t={E.dist2 + 0.2} n="70 м" c={RD} sub="ваншот через шлем — уже нет" /><Stamp f={f} t={E.dist2 + 0.8} text="✕ НЕ ВАНШОТ" c={RD} /></Card>
      </>)}
      {vis(E.far, E.kalash) && (<>
        <Title f={f} t={E.far} size={70}>ДЛЯ КС ЭТО<br /><span style={{ color: GR }}>ОЧЕНЬ ДАЛЕКО</span></Title>
        <Card f={f} t={E.far + 0.3} top={720} c={GR}>
          <Bar f={f} t={E.far + 0.4} label="ОБЫЧНАЯ ДУЭЛЬ" val="БЛИЖЕ" p={35} c={GR} />
          <Bar f={f} t={E.far + 0.8} label="ПОРОГ ВАНШОТА" val="≈ 70 М" p={95} c={OR} />
        </Card>
      </>)}
      {vis(E.kalash, E.q) && (<>
        <Rubric f={f} t={E.kalash} a="ПОЧТИ ВЕЗДЕ" b="ВАНШОТ" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.kalash + 0.15} c={GR}><Rifle label="КАЛАШ = 1 КЛИК" /></Card>
      </>)}
      {s >= E.q && (<>
        <Title f={f} t={E.q} top={450} size={80}>ТЫ <span style={{ color: OR }}>ЗА КОГО?</span></Title>
        <Keys f={f} t={E.q + 0.2} w={560} h={260} keys={[{ k: "AK", x: 100, y: 80, on: Math.floor(s * 2) % 2 }, { k: "M4", x: 330, y: 80, on: 1 - (Math.floor(s * 2) % 2) }]} />
        {s >= E.tag && <Tag f={f} t={E.tag} text="ПИШИ В КОММЕНТАРИЯХ" top={1180} />}
      </>)}
    </AbsoluteFill>
  );
};
