// CS2-объяснялка «Почему тебя убивают за углом» (преимущество выглядывающего). Озвучка пользователя.
// Тот же стиль, что Settings1: хук с 3D-плашкой, пауза чистой игры, затемнённый фон, карточки по центру, звуки.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import E from "./peek1.timeline.json";
import { Bar, Bubble, Card, F, Keys, OR, GR, RD, Rubric, Tag, cl, pop, sh } from "./Settings1";

const FPS = 30;
export const PEEK1_FRAMES = Math.ceil(E.total * FPS);

// вид сверху: стена с углом, ты (синий) держишь угол, враг (красный) выходит из-за угла
const Corner: React.FC<{ p: number; holder: "close" | "far"; seeYou?: number; seeHim?: number; mark?: "ok" | "bad"; w?: number }> = ({ p, holder, seeYou = 0, seeHim = 0, mark, w = 800 }) => {
  const ex = interpolate(p, [0, 0.45, 1], [110, 110, 340], cl), ey = interpolate(p, [0, 0.45, 1], [140, 305, 305], cl);
  const hx = holder === "close" ? 330 : 520, hy = holder === "close" ? 215 : 150;
  return (
    <svg width={w} height={w * 0.6} viewBox="0 0 600 360">
      <rect x={0} y={0} width={600} height={360} rx={16} fill="#0b1020" />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={i * 50} y1={0} x2={i * 50} y2={360} stroke="#141a30" strokeWidth={2} />)}
      <rect x={180} y={0} width={120} height={250} fill="#4a5380" stroke="#8a94c4" strokeWidth={4} />
      <text x={240} y={130} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={26} fill="#c8d0f0" transform="rotate(-90 240 130)">СТЕНА</text>
      <path d={`M${hx} ${hy}L240 300L300 300Z`} fill={RD} opacity={0.08} />
      <line x1={hx} y1={hy} x2={295} y2={262} stroke="#7fb6ff" strokeWidth={3} strokeDasharray="8 8" />
      {seeYou ? <line x1={ex} y1={ey} x2={hx} y2={hy} stroke={RD} strokeWidth={4} opacity={seeYou} /> : null}
      {seeHim ? <line x1={hx} y1={hy} x2={ex} y2={ey} stroke={GR} strokeWidth={4} opacity={seeHim} /> : null}
      <circle cx={ex} cy={ey} r={20} fill={RD} stroke="#fff" strokeWidth={3} />
      <text x={ex} y={ey + 50} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={24} fill={RD}>ВРАГ</text>
      <circle cx={hx} cy={hy} r={20} fill="#3d8bff" stroke="#fff" strokeWidth={3} />
      <text x={hx} y={hy - 32} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={24} fill="#7fb6ff">ТЫ</text>
      {mark ? <text x={560} y={60} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill={mark === "ok" ? GR : RD}>{mark === "ok" ? "✔" : "✕"}</text> : null}
    </svg>
  );
};

export const Peek1: React.FC = () => {
  const f = useCurrentFrame(); const s = f / FPS;
  const gap0 = E.gapAt, gap1 = E.gapAt + E.gap;
  const clear = interpolate(s, [gap0 - 0.15, gap0 + 0.15, gap1 - 0.25, gap1 + 0.1], [0, 1, 1, 0], cl);
  const bgVol = (fr: number) => { const t = fr / FPS; return t > gap0 && t < gap1 ? 0.9 : 0.12; };
  const vis = (a: number, b: number) => s >= a && s < b;
  const loop = (a: number, len: number) => ((s - a) % len) / len;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("cs/peek1/bg.mp4")} volume={bgVol} style={{ position: "absolute", width: "100%", height: "100%", filter: `brightness(${0.42 + 0.58 * clear}) blur(${3 * (1 - clear)}px) saturate(${0.8 + 0.2 * clear})`, transform: `scale(${1.04 - 0.04 * clear})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(10,14,30,.35),rgba(10,14,30,.15) 40%,rgba(10,14,30,.45))", opacity: 1 - clear }} />
      <Sequence from={0} durationInFrames={Math.round(gap0 * FPS)}><Audio src={staticFile("cs/peek1/voice.mp3")} /></Sequence>
      <Sequence from={Math.round(gap1 * FPS)}><Audio src={staticFile("cs/peek1/voice.mp3")} startFrom={Math.round(gap0 * FPS)} /></Sequence>
      <Audio src={staticFile("cs/peek1/sfx.wav")} />

      {/* ХУК */}
      {vis(0, gap0) && (<>
        <div style={{ position: "absolute", top: 400, left: 30, right: 30, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 62, lineHeight: 1.1, color: "#fff", transform: `scale(${0.75 + 0.25 * pop(f, 0)})`, ...sh }}>
          ТЫ <span style={{ color: OR }}>ДЕРЖИШЬ УГОЛ</span>…<br />И <span style={{ color: RD }}>УМИРАЕШЬ ПЕРВЫМ?</span>
        </div>
        {s >= E.notcheat && <div style={{ position: "absolute", top: 600, left: 30, right: 30, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 48, lineHeight: 1.1, color: OR, transform: `scale(${0.6 + 0.4 * pop(f, E.notcheat)})`, opacity: pop(f, E.notcheat), ...sh }}>ЭТО НЕ ЧИТЕР!</div>}
        <Keys f={f} t={0.2} w={640} keys={[{ k: "A", x: 70, y: 150, on: s > 1.2 ? 1 : 0 }, { k: "W", x: 230, y: 40 }, { k: "D", x: 390, y: 150, on: s > 2.0 ? 1 : 0 }, { k: "ПКМ", x: 230, y: 170 }]} />
        <Tag f={f} t={E.adv} text="ПРЕИМУЩЕСТВО ВЫГЛЯДЫВАЮЩЕГО" top={1250} />
      </>)}

      {/* КАК ЭТО РАБОТАЕТ */}
      {vis(E.how, E.small) && (<>
        <Rubric f={f} t={E.how} a="ПОЧЕМУ" b="ОН ПЕРВЫЙ" icon="M14 29h22M30 20l9 9-9 9" />
        <Card f={f} t={E.how + 0.25}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Corner p={loop(E.how, 3.2)} holder="close" seeYou={s > E.his ? 1 : 0} seeHim={s > E.yours ? (loop(E.how, 3.2) > 0.85 ? 1 : 0) : 0} w={800} />
          </div>
          {s > E.his && <Bar f={f} t={E.his} label="ЕГО ЭКРАН: ТЫ ВИДЕН" val="СРАЗУ" p={100} c={GR} />}
          {s > E.yours && <Bar f={f} t={E.yours} label="ТВОЙ ЭКРАН: ОН ПОЯВЛЯЕТСЯ" val="ПОЗЖЕ" p={55} c={RD} sub="сигнал: враг → сервер → ты + сглаживание" />}
          {s > E.ms && <div style={{ textAlign: "center", fontSize: 44, fontWeight: 900, color: OR, marginTop: 8, transform: `scale(${0.6 + 0.4 * pop(f, E.ms)})` }}>ЗАДЕРЖКА — ДЕСЯТКИ МС</div>}
        </Card>
      </>)}

      {/* РЕАКЦИЯ */}
      {vis(E.small, E.but) && (<>
        <Rubric f={f} t={E.small} a="КАЖЕТСЯ," b="МЕЛОЧЬ?" icon="M29 16v14l9 6" />
        <Card f={f} t={E.small + 0.25} c={OR}>
          <Bar f={f} t={E.small + 0.4} label="ЗАДЕРЖКА СЕТИ" val="ДЕСЯТКИ МС" p={25} c={RD} />
          <Bar f={f} t={E.react} label="РЕАКЦИЯ ПРО" val="≈ 150 МС" p={70} c={OR} sub="время от «увидел» до «выстрелил»" />
          {s > E.sees && <div style={{ display: "flex", justifyContent: "space-around", marginTop: 16, fontSize: 36, fontWeight: 900 }}>
            <span style={{ color: "#7fb6ff", opacity: pop(f, E.sees) }}>ТЫ: УВИДЕЛ</span><span style={{ color: RD, opacity: pop(f, E.shoots) }}>ОН: УЖЕ СТРЕЛЯЕТ</span>
          </div>}
        </Card>
        {s > E.shoots && <Bubble f={f} t={E.shoots} top={1130} text="Я же первый навёлся!" />}
      </>)}

      {/* НО ЕСТЬ ОДНО НО */}
      {vis(E.but, E.q) && (<>
        <Rubric f={f} t={E.but} a="НО ЕСТЬ" b="ОДНО НО" c={RD} icon="M29 14v20M29 42v2" />
        <Card f={f} t={E.but + 0.2} c={s > E.far ? GR : RD}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            {s < E.far
              ? <Corner p={loop(E.but, 3.2)} holder="close" seeYou={loop(E.but, 3.2) > 0.6 ? 1 : 0} mark={s > E.close ? "bad" : undefined} />
              : <Corner p={loop(E.far, 3.2)} holder="far" seeHim={loop(E.far, 3.2) > 0.6 ? 1 : 0} mark="ok" />}
          </div>
          <div style={{ textAlign: "center", fontSize: 38, fontWeight: 900, marginTop: 10, color: s > E.far ? GR : RD }}>{s > E.far ? "ДЕРЖИ УГОЛ ИЗДАЛЕКА" : "ВПЛОТНУЮ К УГЛУ — ПРОИГРЫШ"}</div>
          {s > E.move && <div style={{ textAlign: "center", fontSize: 34, fontWeight: 900, color: OR, marginTop: 10, opacity: pop(f, E.move) }}>✔ ПОСЛЕ КИЛЛА — МЕНЯЙ ПОЗИЦИЮ</div>}
        </Card>
      </>)}

      {/* ВОПРОС */}
      {s >= E.q && (<>
        <div style={{ position: "absolute", top: 450, left: 30, right: 30, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 66, lineHeight: 1.1, color: "#fff", transform: `scale(${0.7 + 0.3 * pop(f, E.q)})`, ...sh }}>
          А ТЫ КАК<br /><span style={{ color: OR }}>ДЕРЖИШЬ УГЛЫ?</span>
        </div>
        <Keys f={f} t={E.q + 0.3} w={640} h={260} keys={[{ k: "ВПЛОТНУЮ", x: 40, y: 80, on: Math.floor(s * 2) % 2 }, { k: "ИЗДАЛЕКА", x: 340, y: 80, on: 1 - (Math.floor(s * 2) % 2) }]} />
        <Tag f={f} t={E.q + 1.2} text="ПИШИ В КОММЕНТАРИЯХ" top={1180} />
      </>)}
    </AbsoluteFill>
  );
};
