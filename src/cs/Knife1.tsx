// CS2-объяснялка «С ножом быстрее» (озвучка пользователя). Каждая картинка ≤ 5 с.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import E from "./knife1.timeline.json";
import { Bar, Bubble, Card, F, GR, Keys, OR, RD, Rubric, Tag, cl, pop } from "./Settings1";
import { Enemy, Scene, Title } from "./Tick1";

const FPS = 30;
export const KNIFE1_FRAMES = Math.ceil(E.total * FPS);
const BL = "#7fb6ff";

export const Knife: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#e8ecf8" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><path d="M0 0 L200 -30 L230 -10 L200 10 Z" fill={c} /><rect x={-90} y={-14} width={95} height={30} rx={10} fill="#2a2f45" stroke={OR} strokeWidth={3} /></g>
);
export const Gun: React.FC<{ x: number; y: number; s?: number; c?: string; pistol?: boolean }> = ({ x, y, s = 1, c = OR, pistol }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={c}>
    {pistol ? <><rect x={0} y={-24} width={190} height={44} rx={8} /><path d="M20 20 L70 20 L56 110 L14 110 Z" /></>
      : <><rect x={0} y={-22} width={420} height={44} rx={10} /><rect x={420} y={-12} width={240} height={24} rx={6} /><path d="M120 22 L170 22 L150 120 L110 120 Z" /><path d="M0 -10 L-90 10 L-90 60 L0 30 Z" /><rect x={250} y={22} width={34} height={70} rx={8} /></>}
  </g>
);
// спидометр со стрелкой
const Gauge: React.FC<{ v: number; label: string; c: string }> = ({ v, label, c }) => {
  const a = -120 + (Math.min(260, v) / 260) * 240, r = (a * Math.PI) / 180;
  return (
    <Scene h={420}>
      <path d="M208 330 A260 260 0 1 1 728 330" stroke="#232b45" strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d="M208 330 A260 260 0 1 1 728 330" stroke={c} strokeWidth={34} fill="none" strokeLinecap="round" strokeDasharray={`${(v / 260) * 1090} 2000`} />
      <line x1={468} y1={330} x2={468 + Math.sin(r) * 220} y2={330 - Math.cos(r) * 220} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      <circle cx={468} cy={330} r={22} fill="#fff" />
      <text x={468} y={260} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={84} fill={c}>{Math.round(v)}</text>
      <text x={468} y={405} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill="#fff">{label}</text>
    </Scene>
  );
};

export const Knife1: React.FC = () => {
  const f = useCurrentFrame(); const s = f / FPS;
  const g0 = E.gapAt, g1 = E.gapAt + E.gap;
  const clear = interpolate(s, [g0 - 0.15, g0 + 0.15, g1 - 0.25, g1 + 0.1], [0, 1, 1, 0], cl);
  const bgVol = (fr: number) => { const t = fr / FPS; return t > g0 && t < g1 ? 0.9 : 0.12; };
  const vis = (a: number, b: number) => s >= a && s < b;
  const gv = (t: number, to: number) => interpolate(s, [t, t + 0.9], [0, to], cl);
  const race = interpolate(s, [E.race + 0.3, E.race + 3.6], [0, 1], cl);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("cs/knife1/bg.mp4")} volume={bgVol} style={{ position: "absolute", width: "100%", height: "100%", filter: `brightness(${0.42 + 0.58 * clear}) blur(${3 * (1 - clear)}px) saturate(${0.8 + 0.2 * clear})`, transform: `scale(${1.04 - 0.04 * clear})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(10,14,30,.35),rgba(10,14,30,.15) 40%,rgba(10,14,30,.45))", opacity: 1 - clear }} />
      <Sequence from={0} durationInFrames={Math.round(g0 * FPS)}><Audio src={staticFile("cs/knife1/voice.mp3")} /></Sequence>
      <Sequence from={Math.round(g1 * FPS)}><Audio src={staticFile("cs/knife1/voice.mp3")} startFrom={Math.round(g0 * FPS)} /></Sequence>
      <Audio src={staticFile("cs/knife1/sfx.wav")} />

      {vis(0, E.how) && (<>
        <Title f={f} t={0}>С НОЖОМ<br /><span style={{ color: OR }}>ТЫ БЫСТРЕЕ</span></Title>
        <Keys f={f} t={0.2} w={620} h={280} keys={[{ k: "1", x: 60, y: 90 }, { k: "2", x: 230, y: 90 }, { k: "3", x: 400, y: 90, on: s > 0.9 ? 1 : 0 }]} />
        <Tag f={f} t={1.2} text="3 = НОЖ" top={1220} />
      </>)}
      {vis(E.how, g0) && (<>
        <Title f={f} t={E.how} size={90}>НО<br /><span style={{ color: OR }}>НАСКОЛЬКО?</span></Title>
        <div style={{ position: "absolute", top: 760, left: 72, opacity: pop(f, E.how + 0.2) }}><Scene h={260}><Knife x={330} y={140} s={1.6} /></Scene></div>
      </>)}

      {vis(E.units, E.knife) && (<>
        <Rubric f={f} t={E.units} a="СКОРОСТЬ" b="В ЮНИТАХ / СЕК" icon="M29 16v14l9 6" />
        <Card f={f} t={E.units + 0.15} c={OR}><Gauge v={0} label="ЮНИТОВ В СЕКУНДУ" c={OR} /></Card>
      </>)}
      {vis(E.knife, E.max) && (<>
        <Rubric f={f} t={E.knife} a="С НОЖОМ" b="250" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.knife} c={GR}><Gauge v={gv(E.knife, 250)} label="НОЖ" c={GR} /></Card>
      </>)}
      {vis(E.max, E.ak) && <Title f={f} t={E.max} top={600} size={96}>250 —<br /><span style={{ color: GR }}>МАКСИМУМ</span></Title>}
      {vis(E.ak, E.m4) && (<>
        <Rubric f={f} t={E.ak} a="С КАЛАШОМ" b="215" c={OR} icon="M12 29h34" />
        <Card f={f} t={E.ak + 0.1} c={OR}>
          <Scene h={240}><Gun x={180} y={110} s={0.95} /></Scene>
          <Bar f={f} t={E.ak + 0.3} label="АК-47" val="215" p={86} c={OR} />
          <Bar f={f} t={E.ak + 0.3} label="НОЖ" val="250" p={100} c={GR} />
        </Card>
      </>)}
      {vis(E.m4, E.deagle) && (<>
        <Rubric f={f} t={E.m4} a="С M4A4" b="225" c={BL} icon="M12 29h34" />
        <Card f={f} t={E.m4 + 0.1} c={BL}>
          <Scene h={240}><Gun x={180} y={110} s={0.95} c={BL} /></Scene>
          <Bar f={f} t={E.m4 + 0.3} label="M4A4" val="225" p={90} c={BL} />
        </Card>
      </>)}
      {vis(E.deagle, E.pct) && (<>
        <Rubric f={f} t={E.deagle} a="С ДИГЛОМ" b="230" icon="M12 29h34" />
        <Card f={f} t={E.deagle + 0.1}>
          <Scene h={240}><Gun x={360} y={90} s={1.2} c="#c9d0ea" pistol /></Scene>
          <Bar f={f} t={E.deagle + 0.3} label="DESERT EAGLE" val="230" p={92} c="#c9d0ea" />
        </Card>
      </>)}
      {vis(E.pct, E.race) && (<>
        <Title f={f} t={E.pct} size={70}>НОЖ БЫСТРЕЕ<br /><span style={{ color: OR }}>КАЛАША</span></Title>
        <div style={{ position: "absolute", top: 700, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 220, color: GR, transform: `scale(${0.5 + 0.5 * pop(f, E.pct + 0.6)})`, opacity: pop(f, E.pct + 0.6), textShadow: "0 6px 20px rgba(0,0,0,.8)" }}>+16%</div>
      </>)}
      {vis(E.race, E.pros) && (<>
        <Rubric f={f} t={E.race} a="ГОНКА" b="НА 100 МЕТРОВ" icon="M14 29h22M30 20l9 9-9 9" />
        <Card f={f} t={E.race + 0.1} c={GR}>
          <Scene h={360}>
            {[{ y: 110, c: OR, l: "КАЛАШ", m: 100 }, { y: 250, c: GR, l: "НОЖ", m: 116 }].map((r, i) => (
              <g key={i}><line x1={60} y1={r.y} x2={880} y2={r.y} stroke="#232b45" strokeWidth={30} strokeLinecap="round" />
                <line x1={60} y1={r.y} x2={60 + 690 * (r.m / 116) * race} y2={r.y} stroke={r.c} strokeWidth={30} strokeLinecap="round" />
                <text x={60} y={r.y - 30} fontFamily={F} fontWeight={900} fontSize={30} fill={r.c}>{r.l}</text>
                <text x={880} y={r.y + 60} textAnchor="end" fontFamily={F} fontWeight={900} fontSize={36} fill={r.c}>{Math.round(r.m * race)} м</text></g>
            ))}
          </Scene>
        </Card>
      </>)}
      {vis(E.pros, E.draw0) && (<>
        <Rubric f={f} t={E.pros} a="ПРО БЕГУТ" b="С НОЖОМ" c={GR} icon="M14 29h22M30 20l9 9-9 9" />
        <Keys f={f} t={E.pros + 0.1} w={620} h={280} keys={[{ k: "3", x: 90, y: 90, on: 1 }, { k: "SHIFT", x: 280, y: 90 }]} />
        <Tag f={f} t={E.pros + 0.8} text="ДО ПОЗИЦИИ — С НОЖОМ" top={1220} c={GR} />
      </>)}
      {vis(E.draw0, E.but) && (<>
        <Rubric f={f} t={E.draw0} a="ОРУЖИЕ —" b="ПЕРЕД УГЛОМ" icon="M14 18h30v20H14z" />
        <Card f={f} t={E.draw0 + 0.1}>
          <Scene h={380}>
            <rect x={560} y={0} width={140} height={250} fill="#4a5380" stroke="#8a94c4" strokeWidth={4} />
            <path d={`M80 320 H ${80 + 440 * interpolate(s, [E.draw0 + 0.2, E.draw0 + 1.6], [0, 1], cl)}`} stroke={GR} strokeWidth={8} strokeDasharray="16 12" />
            {s < E.draw0 + 1.6 ? <Knife x={80 + 440 * interpolate(s, [E.draw0 + 0.2, E.draw0 + 1.6], [0, 1], cl)} y={300} s={0.5} /> : <Gun x={460} y={300} s={0.3} />}
            <text x={520} y={370} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill={OR}>{s < E.draw0 + 1.6 ? "БЕЖИТ С НОЖОМ" : "ДОСТАЛ ОРУЖИЕ"}</text>
          </Scene>
        </Card>
      </>)}
      {vis(E.but, E.draw) && <Title f={f} t={E.but} top={600} size={92}>НО ЕСТЬ<br /><span style={{ color: RD }}>ОДНО НО</span></Title>}
      {vis(E.draw, E.meet) && (<>
        <Rubric f={f} t={E.draw} a="ДОСТАТЬ АВТОМАТ" b="= ВРЕМЯ" c={RD} icon="M29 16v14l9 6" />
        <Card f={f} t={E.draw + 0.1} c={RD}>
          <Scene h={240}><Gun x={180} y={110} s={0.95} c={OR} /></Scene>
          <div style={{ height: 30, borderRadius: 15, background: "#232b45" }}><div style={{ width: `${interpolate(s, [E.draw + 0.3, E.draw + 2], [0, 100], cl)}%`, height: "100%", borderRadius: 15, background: RD }} /></div>
          <div style={{ textAlign: "center", fontSize: 32, fontWeight: 900, color: RD, marginTop: 10 }}>доставание оружия…</div>
        </Card>
      </>)}
      {vis(E.meet, E.q) && (<>
        <Rubric f={f} t={E.meet} a="ВРАГ" b="ВЫБЕЖАЛ РАНЬШЕ" c={RD} icon="M18 18l22 22M40 18L18 40" />
        <Card f={f} t={E.meet + 0.1} c={RD}>
          <Scene h={400}><Enemy x={680} y={320} s={1.1} /><Gun x={560} y={170} s={0.25} c={OR} /><Knife x={150} y={200} s={1} /></Scene>
        </Card>
        <Bubble f={f} t={E.meet + 1.2} top={1110} text="Я с ножом на калаш…" />
      </>)}
      {s >= E.q && (<>
        <Title f={f} t={E.q} top={450} size={70}>А ТЫ БЕГАЕШЬ<br /><span style={{ color: OR }}>С НОЖОМ?</span></Title>
        <Keys f={f} t={E.q + 0.2} w={560} h={260} keys={[{ k: "ДА", x: 110, y: 80, on: Math.floor(s * 2) % 2 }, { k: "НЕТ", x: 330, y: 80, on: 1 - (Math.floor(s * 2) % 2) }]} />
        {s >= E.tag && <Tag f={f} t={E.tag} text="ПИШИ В КОММЕНТАРИЯХ" top={1180} />}
      </>)}
    </AbsoluteFill>
  );
};
