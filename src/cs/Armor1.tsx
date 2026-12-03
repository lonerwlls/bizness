// CS2-объяснялка «Броня без шлема» (озвучка пользователя). Каждая картинка ≤ 5 с.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import E from "./armor1.timeline.json";
import { Bar, Card, F, GR, Keys, OR, RD, Rubric, Tag, cl, pop } from "./Settings1";
import { Enemy, Scene, Title } from "./Tick1";
import { Gun } from "./Knife1";
import { Big, Helmet, Rifle, Stamp } from "./Ak1";

const FPS = 30;
export const ARMOR1_FRAMES = Math.ceil(E.total * FPS);
const BL = "#7fb6ff";

// фигура: жилет (синий), шлем по желанию, подсветка головы/тела
const Man: React.FC<{ s: number; helmet?: boolean; headHit?: boolean; bodyOk?: boolean; label?: string; lc?: string }> = ({ s, helmet, headHit, bodyOk, label, lc = "#fff" }) => (
  <Scene h={460}>
    <Enemy x={468} y={360} s={1.3} />
    <rect x={468 - 52} y={360 - 145} width={104} height={140} rx={28} fill={BL} opacity={bodyOk ? 0.55 + 0.25 * Math.abs(Math.sin(s * 4)) : 0.4} />
    {helmet ? <Helmet x={468} y={360 - 195 * 1.3 + 22} s={1.35} /> : null}
    {headHit ? <circle cx={468} cy={360 - 150 * 1.3} r={46} fill="none" stroke={RD} strokeWidth={8} opacity={0.5 + 0.5 * Math.abs(Math.sin(s * 6))} /> : null}
    {label ? <text x={468} y={448} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={lc}>{label}</text> : null}
  </Scene>
);
const Shop: React.FC<{ f: number; t: number; rows: { n: string; p: string; on?: boolean }[] }> = ({ f, t, rows }) => (
  <div>{rows.map((r, i) => (
    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "12px 0", padding: "18px 24px", borderRadius: 14, background: r.on ? "#2a1f08" : "#151b30", border: `3px solid ${r.on ? OR : "#3a4370"}`, fontSize: 44, fontWeight: 900, opacity: pop(f, t + i * 0.2) }}>
      <span>{r.n}</span><span style={{ color: r.on ? OR : "#c9d0ea" }}>{r.p}</span>
    </div>))}</div>
);

export const Armor1: React.FC = () => {
  const f = useCurrentFrame(); const s = f / FPS;
  const g0 = E.gapAt, g1 = E.gapAt + E.gap;
  const clear = interpolate(s, [g0 - 0.15, g0 + 0.15, g1 - 0.25, g1 + 0.1], [0, 1, 1, 0], cl);
  const bgVol = (fr: number) => { const t = fr / FPS; return t > g0 && t < g1 ? 0.9 : 0.12; };
  const vis = (a: number, b: number) => s >= a && s < b;
  const hp = Math.round(interpolate(s, [E.alive + 0.2, E.alive + 1], [100, 44], cl));
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("cs/armor1/bg.mp4")} volume={bgVol} style={{ position: "absolute", width: "100%", height: "100%", filter: `brightness(${0.42 + 0.58 * clear}) blur(${3 * (1 - clear)}px) saturate(${0.8 + 0.2 * clear})`, transform: `scale(${1.04 - 0.04 * clear})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(10,14,30,.35),rgba(10,14,30,.15) 40%,rgba(10,14,30,.45))", opacity: 1 - clear }} />
      <Sequence from={0} durationInFrames={Math.round(g0 * FPS)}><Audio src={staticFile("cs/armor1/voice.mp3")} /></Sequence>
      <Sequence from={Math.round(g1 * FPS)}><Audio src={staticFile("cs/armor1/voice.mp3")} startFrom={Math.round(g0 * FPS)} /></Sequence>
      <Audio src={staticFile("cs/armor1/sfx.wav")} />

      {vis(0, g0) && (<>
        <Title f={f} t={0}>БРОНЯ <span style={{ color: OR }}>БЕЗ ШЛЕМА?</span><br /><span style={{ color: RD }}>СЭКОНОМИЛ НА СМЕРТИ</span></Title>
        <div style={{ position: "absolute", top: 700, left: 72, opacity: pop(f, 0.2) }}><Man s={s} headHit bodyOk label="ГОЛОВА ОТКРЫТА" lc={RD} /></div>
      </>)}

      {vis(E.price, E.helm) && (<>
        <Rubric f={f} t={E.price} a="МАГАЗИН:" b="БРОНЯ" icon="M14 18h30v20H14z" />
        <Card f={f} t={E.price + 0.1} c={OR}><Shop f={f} t={E.price + 0.2} rows={[{ n: "ЖИЛЕТ", p: "$650", on: true }]} /></Card>
      </>)}
      {vis(E.helm, E.diff) && (<>
        <Rubric f={f} t={E.helm} a="СО ШЛЕМОМ" b="$1000" icon="M14 32c0-20 30-20 30 0z" />
        <Card f={f} t={E.helm} c={OR}><Shop f={f} t={E.helm} rows={[{ n: "ЖИЛЕТ", p: "$650" }, { n: "ЖИЛЕТ + ШЛЕМ", p: "$1000", on: true }]} /></Card>
      </>)}
      {vis(E.diff, E.body) && (<>
        <Title f={f} t={E.diff} size={70}>РАЗНИЦА<br /><span style={{ color: OR }}>ВСЕГО</span></Title>
        <div style={{ position: "absolute", top: 700, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 200, color: OR, transform: `scale(${0.5 + 0.5 * pop(f, E.diff + 0.4)})`, opacity: pop(f, E.diff + 0.4), textShadow: "0 6px 20px rgba(0,0,0,.8)" }}>$350</div>
      </>)}
      {vis(E.body, E.head) && (<>
        <Rubric f={f} t={E.body} a="ЖИЛЕТ" b="ЗАЩИЩАЕТ ТЕЛО" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.body + 0.1} c={GR}><Man s={s} bodyOk label="✔ ТЕЛО ПОД ЗАЩИТОЙ" lc={GR} /></Card>
      </>)}
      {vis(E.head, E.glock) && (<>
        <Rubric f={f} t={E.head} a="А ГОЛОВА —" b="ПОЛНЫЙ УРОН" c={RD} icon="M18 18l22 22M40 18L18 40" />
        <Card f={f} t={E.head + 0.1} c={RD}><Man s={s} headHit bodyOk label="✕ БЕЗ ШЛЕМА ГОЛОВА ОТКРЫТА" lc={RD} /></Card>
      </>)}
      {vis(E.glock, E.dmg120) && (<>
        <Rubric f={f} t={E.glock} a="ПРИМЕР:" b="ГЛОК" icon="M12 29h34" />
        <Card f={f} t={E.glock + 0.1}><Scene h={300}><Gun x={360} y={110} s={1.3} c="#c9d0ea" pistol /></Scene></Card>
      </>)}
      {vis(E.dmg120, E.death) && (<>
        <Rubric f={f} t={E.dmg120} a="В ГОЛОВУ" b="БЕЗ ШЛЕМА" c={RD} icon="M29 12v34M12 29h34" />
        <Card f={f} t={E.dmg120 + 0.1} c={RD}><Big f={f} t={E.dmg120 + 0.2} n="120" c={RD} sub="урона" /></Card>
      </>)}
      {vis(E.death, E.dmg56) && <Title f={f} t={E.death} top={600} size={110}><span style={{ color: RD }}>СМЕРТЬ</span></Title>}
      {vis(E.dmg56, E.alive) && (<>
        <Rubric f={f} t={E.dmg56} a="СО ШЛЕМОМ" b="ВСЕГО" c={GR} icon="M14 32c0-20 30-20 30 0z" />
        <Card f={f} t={E.dmg56 + 0.1} c={GR}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around" }}>
            <svg width={300} height={300} viewBox="0 0 300 300"><circle cx={150} cy={170} r={80} fill="#1b2034" stroke="#5a648f" strokeWidth={4} /><Helmet x={150} y={150} s={2.6} /></svg>
            <Big f={f} t={E.dmg56 + 0.2} n="56" c={GR} sub="урона" />
          </div>
        </Card>
      </>)}
      {vis(E.alive, E.pistols) && (<>
        <Title f={f} t={E.alive} size={90}>ТЫ <span style={{ color: GR }}>ЖИВОЙ ✔</span></Title>
        <Card f={f} t={E.alive + 0.1} top={720} c={GR}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 40, fontWeight: 900 }}><span>ЗДОРОВЬЕ</span><span style={{ color: GR }}>{hp}</span></div>
          <div style={{ height: 30, borderRadius: 15, background: "#232b45", marginTop: 10 }}><div style={{ width: `${hp}%`, height: "100%", borderRadius: 15, background: GR }} /></div>
        </Card>
      </>)}
      {vis(E.pistols, E.but) && (<>
        <Rubric f={f} t={E.pistols} a="ПРОТИВ ПИСТОЛЕТОВ" b="ШЛЕМ РЕШАЕТ" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.pistols + 0.1} c={GR}>
          <Bar f={f} t={E.pistols + 0.2} label="ГЛОК В ГОЛОВУ, БЕЗ ШЛЕМА" val="120 ✕" p={100} c={RD} />
          <Bar f={f} t={E.pistols + 0.6} label="ГЛОК В ГОЛОВУ, СО ШЛЕМОМ" val="56 ✔" p={47} c={GR} />
        </Card>
      </>)}
      {vis(E.but, E.ak) && <Title f={f} t={E.but} top={600} size={92}>НО ЕСТЬ<br /><span style={{ color: RD }}>ОДНО НО</span></Title>}
      {vis(E.ak, E.ak2) && (<>
        <Rubric f={f} t={E.ak} a="ПРОТИВ" b="КАЛАША" c={RD} icon="M12 29h34" />
        <Card f={f} t={E.ak + 0.1} c={RD}><Rifle label="ШЛЕМ НЕ СПАСАЕТ" /></Card>
      </>)}
      {vis(E.ak2, E.skip) && (<>
        <Rubric f={f} t={E.ak2} a="АК В ГОЛОВУ" b="СО ШЛЕМОМ" c={RD} icon="M14 32c0-20 30-20 30 0z" />
        <Card f={f} t={E.ak2 + 0.1} c={RD}>
          <Bar f={f} t={E.ak2 + 0.2} label="УРОН" val="111" p={100} c={OR} />
          <Bar f={f} t={E.ak2 + 0.5} label="ЗДОРОВЬЕ" val="100" p={90} c={GR} />
          <Stamp f={f} t={E.ak2 + 1.0} text="ВСЁ РАВНО ВАНШОТ" c={RD} />
        </Card>
      </>)}
      {vis(E.skip, E.q) && (<>
        <Title f={f} t={E.skip} size={70}>ИНОГДА ШЛЕМ<br /><span style={{ color: OR }}>МОЖНО НЕ БРАТЬ</span></Title>
        <Keys f={f} t={E.skip + 0.1} w={600} h={260} keys={[{ k: "+$350", x: 170, y: 80, on: 1 }]} />
      </>)}
      {s >= E.q && (<>
        <Title f={f} t={E.q} top={450} size={68}>А ТЫ ВСЕГДА<br /><span style={{ color: OR }}>БЕРЁШЬ ШЛЕМ?</span></Title>
        <Keys f={f} t={E.q + 0.2} w={560} h={260} keys={[{ k: "ДА", x: 110, y: 80, on: Math.floor(s * 2) % 2 }, { k: "НЕТ", x: 330, y: 80, on: 1 - (Math.floor(s * 2) % 2) }]} />
        {s >= E.tag && <Tag f={f} t={E.tag} text="ПИШИ В КОММЕНТАРИЯХ" top={1180} />}
      </>)}
    </AbsoluteFill>
  );
};
