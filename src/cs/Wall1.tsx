// CS2-объяснялка «Прострел через стены» (озвучка пользователя). Каждая картинка ≤ 5 с.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import E from "./wall1.timeline.json";
import { Bar, Bubble, Card, F, GR, Keys, OR, RD, Rubric, Tag, cl, pop } from "./Settings1";
import { Cross, Enemy, Scene, Title } from "./Tick1";
import { Gun } from "./Knife1";

const FPS = 30;
export const WALL1_FRAMES = Math.ceil(E.total * FPS);

// пуля проходит (или нет) через стену из материала
const Shot: React.FC<{ s: number; t0: number; pass: boolean; mat: string; c: string; thick?: number; h?: number }> = ({ s, t0, pass, mat, c, thick = 60, h = 220 }) => {
  const p = interpolate(s, [t0, t0 + 0.8], [0, 1], cl);
  const wx = 440, end = pass ? 860 : wx - 8, x = 80 + (end - 80) * p;
  return (
    <svg width={936} height={h} viewBox={`0 0 936 ${h}`}>
      <rect width={936} height={h} rx={12} fill="#0a0e1c" />
      <rect x={wx} y={20} width={thick} height={h - 40} fill={c} stroke="#fff3" strokeWidth={3} />
      <text x={wx + thick / 2} y={h / 2 + 10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={26} fill="#111" transform={`rotate(-90 ${wx + thick / 2} ${h / 2})`}>{mat}</text>
      <line x1={80} y1={h / 2} x2={x} y2={h / 2} stroke={OR} strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={h / 2} r={10} fill="#fff" />
      {p >= 1 ? <text x={pass ? 800 : 300} y={50} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={pass ? GR : RD}>{pass ? "ПРОШЛА ✔" : "ЗАСТРЯЛА ✕"}</text> : null}
    </svg>
  );
};

export const Wall1: React.FC = () => {
  const f = useCurrentFrame(); const s = f / FPS;
  const g0 = E.gapAt, g1 = E.gapAt + E.gap;
  const clear = interpolate(s, [g0 - 0.15, g0 + 0.15, g1 - 0.25, g1 + 0.1], [0, 1, 1, 0], cl);
  const bgVol = (fr: number) => { const t = fr / FPS; return t > g0 && t < g1 ? 0.9 : 0.12; };
  const vis = (a: number, b: number) => s >= a && s < b;
  const hookP = interpolate(s, [0.4, 1.4], [0, 1], cl);
  const dmgLeft = interpolate(s, [E.eat + 0.6, E.eat + 1.4], [100, 55], cl);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("cs/wall1/bg.mp4")} volume={bgVol} style={{ position: "absolute", width: "100%", height: "100%", filter: `brightness(${0.42 + 0.58 * clear}) blur(${3 * (1 - clear)}px) saturate(${0.8 + 0.2 * clear})`, transform: `scale(${1.04 - 0.04 * clear})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(10,14,30,.35),rgba(10,14,30,.15) 40%,rgba(10,14,30,.45))", opacity: 1 - clear }} />
      <Sequence from={0} durationInFrames={Math.round(g0 * FPS)}><Audio src={staticFile("cs/wall1/voice.mp3")} /></Sequence>
      <Sequence from={Math.round(g1 * FPS)}><Audio src={staticFile("cs/wall1/voice.mp3")} startFrom={Math.round(g0 * FPS)} /></Sequence>
      <Audio src={staticFile("cs/wall1/sfx.wav")} />

      {vis(0, E.which) && (<>
        <Title f={f} t={0}>ВРАГ <span style={{ color: OR }}>ЗА СТЕНОЙ</span>…<br />А ТЫ <span style={{ color: RD }}>ЕГО УБИВАЕШЬ</span></Title>
        <div style={{ position: "absolute", top: 700, left: 72, opacity: pop(f, 0.2) }}>
          <Scene h={460}>
            <rect x={420} y={30} width={80} height={400} fill="#8a6a44" stroke="#c9a46a" strokeWidth={4} />
            <Enemy x={700} y={360} s={1.2} o={0.5} c="#3d4a7a" />
            <line x1={80} y1={176} x2={80 + 620 * hookP} y2={176} stroke={OR} strokeWidth={8} strokeLinecap="round" />
            {hookP >= 1 ? <text x={700} y={110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill={RD}>-1</text> : null}
          </Scene>
        </div>
      </>)}
      {vis(E.which, g0) && (<>
        <Title f={f} t={E.which}>КАКИЕ СТЕНЫ<br /><span style={{ color: OR }}>ПРОБИВАЮТСЯ?</span></Title>
        <Keys f={f} t={E.which + 0.1} w={560} h={260} keys={[{ k: "ЛКМ", x: 90, y: 80, on: 1 }, { k: "WALL", x: 320, y: 80, on: s > E.which + 0.8 ? 1 : 0 }]} />
        <Tag f={f} t={E.which + 0.6} text="ПРОСТРЕЛ" top={1180} />
      </>)}

      {vis(E.three, E.pistol) && (<>
        <Rubric f={f} t={E.three} a="ВСЁ РЕШАЮТ" b="3 ВЕЩИ" icon="M18 20h22M18 29h22M18 38h22" />
        <Card f={f} t={E.three + 0.1} c={OR}>
          {[{ t: E.w1, n: "1", x: "ОРУЖИЕ" }, { t: E.w2, n: "2", x: "МАТЕРИАЛ" }, { t: E.w3, n: "3", x: "ТОЛЩИНА" }].map((r, i) => s > r.t - 0.1 ? (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, margin: "14px 0", fontSize: 52, fontWeight: 900, opacity: pop(f, r.t), transform: `translateX(${(1 - pop(f, r.t)) * -60}px)` }}>
              <span style={{ width: 76, height: 76, borderRadius: 16, background: OR, color: "#111", display: "flex", alignItems: "center", justifyContent: "center" }}>{r.n}</span>{r.x}
            </div>) : null)}
        </Card>
      </>)}
      {vis(E.pistol, E.wood) && (<>
        <Rubric f={f} t={E.pistol} a="СИЛА" b="ПРОБИТИЯ" icon="M14 29h22M30 20l9 9-9 9" />
        <Card f={f} t={E.pistol + 0.1} c={s > E.sniper ? GR : s > E.rifle ? OR : "#8f99bf"}>
          <Scene h={200}>{s < E.rifle ? <Gun x={380} y={70} s={0.9} c="#c9d0ea" pistol /> : s < E.sniper ? <Gun x={170} y={90} s={0.9} c={OR} /> : <Gun x={120} y={90} s={1.05} c={GR} />}</Scene>
          <Bar f={f} t={E.pistol + 0.2} label="ПИСТОЛЕТЫ" val="СЛАБО" p={33} c="#8f99bf" />
          {s > E.rifle && <Bar f={f} t={E.rifle} label="АВТОМАТЫ" val="× 2" p={66} c={OR} />}
          {s > E.sniper && <Bar f={f} t={E.sniper} label="СНАЙПЕРКИ (AWP)" val="СИЛЬНЕЕ ВСЕХ" p={100} c={GR} />}
        </Card>
      </>)}
      {vis(E.wood, E.concrete) && (<>
        <Rubric f={f} t={E.wood} a="ПРОБИВАЮТСЯ" b="ЛЕГКО" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.wood + 0.1} c={GR}>
          <Shot s={s} t0={E.wood + 0.2} pass mat="ДЕРЕВО" c="#b08a5a" h={180} />
          <div style={{ display: "flex", justifyContent: "space-around", marginTop: 14, fontSize: 34, fontWeight: 900, color: GR, opacity: pop(f, E.wood + 1.2) }}><span>✔ ДЕРЕВО</span><span>✔ ТОНКИЕ СТЕНКИ</span><span>✔ ЯЩИКИ</span></div>
        </Card>
      </>)}
      {vis(E.concrete, E.eat) && (<>
        <Rubric f={f} t={E.concrete} a="ПЛОХО" b="ИЛИ НИКАК" c={RD} icon="M18 18l22 22M40 18L18 40" />
        <Card f={f} t={E.concrete + 0.1} c={RD}>
          <Shot s={s} t0={E.concrete + 0.2} pass={false} mat="БЕТОН" c="#8b8f99" thick={110} h={180} />
          <div style={{ display: "flex", justifyContent: "space-around", marginTop: 14, fontSize: 38, fontWeight: 900, color: RD, opacity: pop(f, E.concrete + 1.2) }}><span>✕ БЕТОН</span><span>✕ МЕТАЛЛ</span></div>
        </Card>
      </>)}
      {vis(E.eat, E.ak) && (<>
        <Rubric f={f} t={E.eat} a="ПРЕГРАДА" b="СЪЕДАЕТ УРОН" c={OR} icon="M14 18l30 22" />
        <Card f={f} t={E.eat + 0.1} c={OR}>
          <div style={{ fontSize: 34, fontWeight: 900, marginBottom: 10 }}>урон после стены</div>
          <div style={{ height: 40, borderRadius: 20, background: "#232b45" }}><div style={{ width: `${dmgLeft}%`, height: "100%", borderRadius: 20, background: dmgLeft < 70 ? RD : OR }} /></div>
          <div style={{ textAlign: "right", fontSize: 44, fontWeight: 900, color: dmgLeft < 70 ? RD : OR, marginTop: 8 }}>▼ МЕНЬШЕ</div>
        </Card>
      </>)}
      {vis(E.ak, E.but) && (<>
        <Rubric f={f} t={E.ak} a="ДАЖЕ КАЛАШ" b="ЧЕРЕЗ СТЕНКУ" c={RD} icon="M14 32c0-20 30-20 30 0z" />
        <Card f={f} t={E.ak + 0.1} c={RD}>
          <Scene h={420}><rect x={340} y={30} width={50} height={360} fill="#b08a5a" /><Enemy x={640} y={330} s={1.15} /><Cross x={640} y={155} c={OR} />
            <line x1={60} y1={155} x2={60 + 560 * interpolate(s, [E.ak + 0.4, E.ak + 1.1], [0, 1], cl)} y2={155} stroke={OR} strokeWidth={6} /></Scene>
          {s > E.ak + 1.6 ? <div style={{ textAlign: "center", marginTop: 10 }}><span style={{ display: "inline-block", border: `6px solid ${RD}`, borderRadius: 12, padding: "6px 24px", fontSize: 50, fontWeight: 900, color: RD, transform: `rotate(-5deg) scale(${0.5 + 0.5 * pop(f, E.ak + 1.6)})` }}>МОЖЕТ НЕ УБИТЬ</span></div> : null}
        </Card>
      </>)}
      {vis(E.but, E.noise) && <Title f={f} t={E.but} top={600} size={92}>НО ЕСТЬ<br /><span style={{ color: RD }}>ОДНО НО</span></Title>}
      {vis(E.noise, E.know) && (<>
        <Rubric f={f} t={E.noise} a="НАУГАД —" b="ВЫДАЁШЬ СЕБЯ" c={RD} icon="M16 24h8l10-8v26l-10-8h-8z" />
        <Card f={f} t={E.noise + 0.1} c={RD}>
          <Scene h={400}>
            <rect x={600} y={30} width={60} height={340} fill="#8b8f99" />
            {[0, 1, 2, 3, 4].map((i) => s > E.noise + 0.3 + i * 0.25 ? <line key={i} x1={120} y1={200 + (i - 2) * 30} x2={600} y2={140 + i * 40} stroke={OR} strokeWidth={4} opacity={0.8} /> : null)}
            <circle cx={120} cy={200} r={22} fill="#3d8bff" stroke="#fff" strokeWidth={3} />
            {[1, 2, 3].map((r) => <path key={r} d={`M${150 + r * 30} ${170 - r * 18} Q ${170 + r * 34} 200 ${150 + r * 30} ${230 + r * 18}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.3 + 0.5 * Math.abs(Math.sin(s * 6 + r))} />)}
            <text x={468} y={385} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill="#fff">ЗВУК + ТРАССЕРЫ = ТЕБЯ ВИДНО</text>
          </Scene>
        </Card>
      </>)}
      {vis(E.know, E.q) && (<>
        <Rubric f={f} t={E.know} a="ЗНАЕШЬ, ГДЕ ВРАГ?" b="СТРЕЛЯЙ" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.know + 0.1} c={GR}>
          <Scene h={400}>
            <circle cx={468} cy={200} r={170} fill="#0f1a2e" stroke="#33406e" strokeWidth={4} />
            <line x1={468} y1={200} x2={468 + 170 * Math.cos(s * 3)} y2={200 + 170 * Math.sin(s * 3)} stroke={GR} strokeWidth={4} opacity={0.7} />
            <circle cx={560} cy={130} r={16} fill={RD} opacity={0.5 + 0.5 * Math.abs(Math.sin(s * 4))} />
            <Cross x={560} y={130} c={GR} />
            <text x={468} y={392} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={GR}>звук шагов / союзник отметил</text>
          </Scene>
        </Card>
        <Bubble f={f} t={E.know + 1.4} top={1110} text="Слышу шаги — прошиваю" />
      </>)}
      {s >= E.q && (<>
        <Title f={f} t={E.q} top={450} size={70}>А ТЫ УБИВАЛ<br /><span style={{ color: OR }}>ЧЕРЕЗ СТЕНУ?</span></Title>
        <Keys f={f} t={E.q + 0.2} w={600} h={260} keys={[{ k: "ДА", x: 90, y: 80, on: Math.floor(s * 2) % 2 }, { k: "ЕЩЁ НЕТ", x: 290, y: 80, on: 1 - (Math.floor(s * 2) % 2) }]} />
        {s >= E.tag && <Tag f={f} t={E.tag} text="ПИШИ В КОММЕНТАРИЯХ" top={1180} />}
      </>)}
    </AbsoluteFill>
  );
};
