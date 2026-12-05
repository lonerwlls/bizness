// «Разбор момента» №1: z4KR (Lynn Vision) — 4 фрага с AWP, мажор PGL Singapore 2026, Dust2, 8-й раунд (озвучка пользователя).
// Под каждой фразой — ровно тот кусок раунда, о котором речь (правило пользователя): играем отрезок и замираем на убийстве.
// Источник public/cs/moment1/moment.mp4 = запись трансляции 16430–16500 с (время m): убийства FL1T 9.3, zweih 15.0, EmiliaQAQ 16.8,
// xiELO 18.3, C4LLM3SU3 21.3, Jame 28.8, Hobbit 32.4; радость игрока ~34–38; повтор с 48.
import React from "react";
import { AbsoluteFill, Audio, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import E from "./moment1.timeline.json";
import { Card, F, GR, Keys, OR, RD, Rubric, Tag, cl, pop, sh } from "./Settings1";
import { Title } from "./Tick1";
import { Icon3D } from "./Icons3D";

const FPS = 30;
export const MOMENT1_FRAMES = Math.ceil(E.total * FPS);
const BL = "#7fb6ff";

// кусок раунда: с момента a играет, на b замирает
const Clip: React.FC<{ s: number; t0: number; a: number; b: number; dim?: number }> = ({ s, t0, a, b, dim = 0 }) => {
  const src = Math.min(b, a + Math.max(0, s - t0));
  const frozen = src >= b;
  return (
    <AbsoluteFill>
      <Freeze frame={Math.round(src * FPS)}>
        <OffthreadVideo src={staticFile("cs/moment1/moment.mp4")} muted style={{ width: "100%", height: "100%", filter: `brightness(${1 - dim * 0.55 - (frozen ? 0.12 : 0)}) blur(${dim * 3}px) saturate(${frozen ? 0.85 : 1})` }} />
      </Freeze>
      {frozen ? <AbsoluteFill style={{ boxShadow: "inset 0 0 160px rgba(0,0,0,.7)" }} /> : null}
    </AbsoluteFill>
  );
};
const Kill: React.FC<{ f: number; t: number; n: string; who: string; whom: string; hs?: boolean }> = ({ f, t, n, who, whom, hs }) => (
  <>
    <div style={{ position: "absolute", top: 470, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 200, color: RD, transform: `scale(${0.5 + 0.5 * pop(f, t)}) rotate(-4deg)`, opacity: pop(f, t), ...sh }}>{n}</div>
    <div style={{ position: "absolute", top: 1380, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: pop(f, t + 0.15) }}>
      <div style={{ background: "rgba(10,14,28,.9)", border: `3px solid ${RD}`, borderRadius: 14, padding: "14px 28px", fontFamily: F, fontWeight: 900, fontSize: 44, color: "#fff" }}>
        <span style={{ color: BL }}>{who}</span> ▸ <span style={{ color: OR }}>{whom}</span>{hs ? <span style={{ color: RD }}> · В ГОЛОВУ</span> : null}
      </div>
    </div>
    <div style={{ position: "absolute", left: 540 - 120, top: 960 - 120, width: 240, height: 240, borderRadius: 120, border: `8px solid ${RD}`, opacity: 0.85 * pop(f, t), transform: `scale(${1.4 - 0.4 * pop(f, t)})` }} />
  </>
);

export const Moment1: React.FC = () => {
  const f = useCurrentFrame(); const s = f / FPS;
  const vis = (a: number, b: number) => s >= a && s < b;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("cs/moment1/voice.mp3")} />
      <Audio src={staticFile("cs/moment1/sfx.wav")} />

      {/* ХУК: 2:5 и четыре фрага */}
      {vis(0, E.ctx) && (<>
        <Clip s={s} t0={0} a={17.0} b={18.4} dim={0.6} />
        <Title f={f} t={0} top={380} size={150}><span style={{ color: RD }}>2 : 5</span></Title>
        <Title f={f} t={0.6} top={600} size={62}>ОДИН СНАЙПЕР —<br /><span style={{ color: OR }}>ЧЕТЫРЕ ФРАГА</span></Title>
        <div style={{ position: "absolute", top: 880, left: 180, opacity: pop(f, 0.4) }}><Icon3D kind="awp" size={720} t={s} /></div>
        {s > E.razb ? <Tag f={f} t={E.razb} text="РАЗБИРАЕМ ▸" top={1500} /> : null}
      </>)}

      {/* КОНТЕКСТ */}
      {vis(E.ctx, E.awp) && (<>
        <Clip s={s} t0={E.ctx} a={0} b={4} dim={1} />
        <Rubric f={f} t={E.ctx} a="PGL MAJOR" b="SINGAPORE" icon="M14 18h30v20H14z" />
        <Card f={f} t={E.ctx + 0.1} c={OR}>
          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", fontSize: 76, fontWeight: 900 }}><span style={{ color: BL }}>LVG</span><span style={{ fontSize: 44 }}>VS</span><span style={{ color: OR }}>PV</span></div>
          <div style={{ textAlign: "center", fontSize: 30, fontWeight: 800, color: "#9aa3c0", marginTop: 6, opacity: pop(f, E.team) }}>Lynn Vision против Jame и Hobbit</div>
          {s > E.map ? <div style={{ display: "flex", justifyContent: "space-around", marginTop: 22, fontSize: 40, fontWeight: 900, opacity: pop(f, E.map) }}><span>DUST2</span><span style={{ color: OR }}>РАУНД 8</span><span style={{ color: RD }}>2 : 5</span></div> : null}
        </Card>
      </>)}

      {/* снайпер держит одну линию */}
      {vis(E.awp, E.first) && (<>
        <Clip s={s} t0={E.awp} a={3.0} b={8.6} />
        <div style={{ position: "absolute", top: 140, left: 40, opacity: pop(f, E.awp) }}><Icon3D kind="awp" size={300} t={s} /></div>
        <Tag f={f} t={E.awp + 0.3} text="z4KR · ДЕРЖИТ ОДНУ ЛИНИЮ" top={1460} c={BL} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 958, height: 4, background: `repeating-linear-gradient(90deg, ${BL} 0 24px, transparent 24px 40px)`, opacity: 0.8 * pop(f, E.awp + 0.5) }} />
      </>)}
      {vis(E.first, E.smoke) && (<><Clip s={s} t0={E.first} a={9.4 - (E.k1 - E.first)} b={9.4} /><Kill f={f} t={E.k1} n="−1" who="z4KR" whom="FL1T" /></>)}
      {vis(E.smoke, E.third) && (<><Clip s={s} t0={E.smoke} a={15.1 - (E.k2 - E.smoke)} b={15.1} /><Tag f={f} t={E.smoke} text="ДЫМ — А ОН НЕ УХОДИТ" top={300} />{s > E.k2 ? <Kill f={f} t={E.k2} n="−2" who="z4KR" whom="zweih" /> : null}</>)}
      {vis(E.third, E.answer) && (<><Clip s={s} t0={E.third} a={18.4 - (E.k3 - E.third)} b={18.4} /><Kill f={f} t={E.k3} n="−3" who="z4KR" whom="xiELO" hs /><div style={{ position: "absolute", top: 160, right: 40, opacity: pop(f, E.k3 + 0.5) }}><Icon3D kind="skull" size={240} t={s} glow={RD} /></div></>)}

      {/* соперники отвечают: 3 против 2 */}
      {vis(E.answer, E.fourth) && (<>
        <Clip s={s} t0={E.answer} a={21.4 - (E.k32 - E.answer)} b={21.4} dim={s > E.three2 ? 0.5 : 0} />
        <Rubric f={f} t={E.answer} a="СОПЕРНИКИ" b="ОТВЕЧАЮТ" c={RD} icon="M18 18l22 22M40 18L18 40" />
        {s > E.three2 ? <Card f={f} t={E.three2} c={OR}>
          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
            <div style={{ textAlign: "center" }}><div style={{ fontSize: 150, fontWeight: 900, color: BL, lineHeight: 1 }}>3</div><div style={{ fontSize: 34, fontWeight: 900, color: BL }}>LVG</div></div>
            <div style={{ fontSize: 60, fontWeight: 900 }}>VS</div>
            <div style={{ textAlign: "center" }}><div style={{ fontSize: 150, fontWeight: 900, color: OR, lineHeight: 1 }}>2</div><div style={{ fontSize: 34, fontWeight: 900, color: OR }}>PV</div></div>
          </div>
          <div style={{ textAlign: "center", fontSize: 30, fontWeight: 800, color: "#9aa3c0", marginTop: 10 }}>минус EmiliaQAQ и C4LLM3SU3</div>
        </Card> : null}
      </>)}
      {vis(E.fourth, E.last) && (<><Clip s={s} t0={E.fourth} a={28.9 - (E.k4 - E.fourth)} b={28.9} /><Tag f={f} t={E.fourth} text="НЕ ПАНИКУЕТ" top={300} c={GR} />{s > E.k4 ? <Kill f={f} t={E.k4} n="−4" who="z4KR" whom="Jame" /> : null}</>)}
      {vis(E.last, E.won) && (<><Clip s={s} t0={E.last} a={32.5 - (E.k5 - E.last)} b={32.5} />{s > E.k5 ? <Kill f={f} t={E.k5} n="5/5" who="westmelon" whom="Hobbit" hs /> : null}</>)}

      {/* раунд выигран */}
      {vis(E.won, E.secret) && (<>
        <Clip s={s} t0={E.won} a={33.5} b={38.5} />
        <Title f={f} t={E.won} top={380} size={140}><span style={{ color: GR }}>3 : 5</span></Title>
        <Tag f={f} t={E.won + 0.3} text="РАУНД ЗА LYNN VISION" top={600} c={GR} />
      </>)}

      {/* секрет */}
      {vis(E.secret, E.q) && (<>
        <Clip s={s} t0={E.secret} a={2.0} b={9.3} dim={0.65} />
        <Rubric f={f} t={E.secret} a="СЕКРЕТ" b="ПРОСТОЙ" c={GR} icon="M16 30l9 9 17-19" />
        <Card f={f} t={E.secret + 0.1} c={GR}>
          {[{ t: E.secret + 0.4, m: "✕", c: RD, x: "не бегал за фрагами" }, { t: E.line2, m: "✔", c: GR, x: "держал одну линию" }, { t: E.wait, m: "✔", c: GR, x: "ждал, пока враги зайдут" }].map((r, i) => s > r.t - 0.1 ? (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "12px 0", fontSize: 42, fontWeight: 900, opacity: pop(f, r.t), transform: `translateX(${(1 - pop(f, r.t)) * -50}px)` }}>
              <span style={{ width: 60, height: 60, borderRadius: 12, background: r.c, display: "flex", alignItems: "center", justifyContent: "center", color: "#111" }}>{r.m}</span>{r.x}
            </div>) : null)}
        </Card>
      </>)}
      {s >= E.q && (<>
        <Clip s={s} t0={E.q} a={48} b={51.5} dim={0.75} />
        <Title f={f} t={E.q} top={450} size={66}>А ТЫ БЫ ОСТАЛСЯ<br /><span style={{ color: OR }}>НА ПОЗИЦИИ?</span></Title>
        <Keys f={f} t={E.q + 0.2} w={640} h={260} keys={[{ k: "ОСТАЛСЯ", x: 40, y: 80, on: Math.floor(s * 2) % 2 }, { k: "УШЁЛ", x: 360, y: 80, on: 1 - (Math.floor(s * 2) % 2) }]} />
        {s >= E.tag ? <Tag f={f} t={E.tag} text="ПИШИ В КОММЕНТАРИЯХ" top={1180} /> : null}
      </>)}
      <AbsoluteFill style={{ opacity: interpolate(s, [0, 0.01], [0, 0], cl) }} />
    </AbsoluteFill>
  );
};
