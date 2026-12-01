// CS2-объяснялка «Настройки, которые меняют про» (формат по образцу пользователя, 1.12.2026).
// Фон — геймплей с трансляций (public/cs/settings1/bg.mp4, уже вертикальный, со звуком игры потише),
// поверх — карточки инфографики в верхней зоне, чтобы игра была видна. Субтитров НЕТ (решение пользователя).
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import { VOICE } from "./settings1.voice";

const FPS = 30;
const F = "CsMont";
const h = delayRender("fonts", { timeoutInMilliseconds: 120000 });
Promise.all([
  new FontFace(F, `url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2")`, { weight: "100 900" }).load(),
  new FontFace(F, `url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2")`, { weight: "100 900", unicodeRange: "U+0400-04FF" }).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));

const W = VOICE.words as { t: number; w: string }[];
const at = (p: string, n = 1) => { let c = 0; for (const x of W) if (x.w.toLowerCase().replace(/[^а-яёa-z0-9]/g, "").startsWith(p) && ++c === n) return x.t; return 0; };
export const SETTINGS1_FRAMES = Math.ceil((VOICE.dur + 1.2) * FPS);

const OR = "#ff9d1f", GR = "#3ee07a", RD = "#ff4a4a", BG = "rgba(12,18,38,0.9)", BR = "#2c3b6b";
const pop = (f: number, t0: number) => spring({ frame: f - t0 * FPS, fps: FPS, config: { damping: 14, stiffness: 170 } });
const vis = (s: number, a: number, b: number) => s >= a && s < b;

const Chip: React.FC<{ f: number; t0: number; a: string; b: string; c?: string; icon: string }> = ({ f, t0, a, b, c = OR, icon }) => {
  const k = pop(f, t0);
  return (
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * k})`, opacity: k }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: BG, border: `3px solid ${BR}`, borderRadius: 40, padding: "12px 30px 12px 14px", fontFamily: F, fontWeight: 900, fontSize: 40, color: "#fff", boxShadow: "0 8px 30px rgba(0,0,0,.5)" }}>
        <div style={{ width: 54, height: 54, borderRadius: 27, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, color: "#111" }}>{icon}</div>
        <span>{a}&nbsp;<span style={{ color: c }}>{b}</span></span>
      </div>
    </div>
  );
};
const Card: React.FC<{ f: number; t0: number; top?: number; children: React.ReactNode }> = ({ f, t0, top = 170, children }) => {
  const k = pop(f, t0);
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, background: BG, border: `3px solid ${BR}`, borderRadius: 26, padding: "22px 28px", transform: `translateY(${(1 - k) * -40}px)`, opacity: k, boxShadow: "0 10px 40px rgba(0,0,0,.55)", fontFamily: F, color: "#fff" }}>
      {children}
    </div>
  );
};
const Row: React.FC<{ f: number; t0: number; c: string; mark: string; text: string }> = ({ f, t0, c, mark, text }) => {
  const k = pop(f, t0);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 38, fontWeight: 800, margin: "8px 0", opacity: k, transform: `translateX(${(1 - k) * -60}px)` }}>
      <span style={{ width: 52, height: 52, borderRadius: 12, background: c, color: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900 }}>{mark}</span>{text}
    </div>
  );
};
// мини-экран с силуэтом врага: 16:9 (узкий враг) и 4:3 растянутое (враг шире)
const Screen: React.FC<{ label: string; wide: boolean; hi: number }> = ({ label, wide, hi }) => (
  <div style={{ flex: 1, textAlign: "center" }}>
    <div style={{ height: 170, borderRadius: 14, border: `4px solid ${wide && hi ? GR : "#4a5680"}`, background: "linear-gradient(#5a6b8c,#c9a56a)", position: "relative", overflow: "hidden", boxShadow: wide && hi ? `0 0 ${24 * hi}px ${GR}` : "none" }}>
      <div style={{ position: "absolute", left: "50%", bottom: 18, width: wide ? 62 : 36, height: 110, marginLeft: wide ? -31 : -18, background: "#1c2233", borderRadius: "30px 30px 6px 6px" }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 18, height: 18, margin: -9, border: `3px solid ${GR}`, borderRadius: 9 }} />
    </div>
    <div style={{ fontSize: 32, fontWeight: 900, marginTop: 10, color: wide ? GR : "#c8d0ea" }}>{label}</div>
  </div>
);

export const Settings1: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = f / fps;
  const T = { why: 0, cfg: at("дело"), res: at("первое"), pct: at("около"), wide: at("враги"), sens: at("второе"), edpi: at("большинства"), dpi: at("это"), pad: at("чтобы"), steady: at("зато"), but: at("но", 1), fov: at("растянутая") };
  // «а» встречается часто — уточняем по соседним словам
  const weeks = at("привыкают"), copy = at("скопируешь"), q = at("играешь") - 0.7;
  const padX = interpolate(s, [T.pad + 0.3, T.pad + 1.6, T.pad + 2.9], [0.12, 0.88, 0.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={staticFile("cs/settings1/bg.mp4")} />
      <Audio src={staticFile("cs/settings1/voice.mp3")} />

      {vis(s, 0, T.cfg) && (
        <div style={{ position: "absolute", top: 90, left: 40, right: 40, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 64, lineHeight: 1.12, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,.85)", transform: `scale(${0.7 + 0.3 * pop(f, 0)})` }}>
          ПОЧЕМУ ПРО <span style={{ color: OR }}>ПОПАДАЮТ</span>,<br />А ТЫ — <span style={{ color: RD }}>НЕТ?</span>
        </div>
      )}
      {vis(s, T.cfg, T.res) && <Chip f={f} t0={T.cfg} a="НЕ РУКИ," b="А НАСТРОЙКИ" icon="⚙" />}

      {vis(s, T.res, T.sens) && (<>
        <Chip f={f} t0={T.res} a="1." b="РАЗРЕШЕНИЕ" icon="▣" />
        <Card f={f} t0={T.res + 0.3}>
          <div style={{ display: "flex", gap: 24 }}>
            <Screen label="16:9" wide={false} hi={0} />
            <Screen label="4:3 растянутое" wide hi={s > T.wide ? 0.6 + 0.4 * Math.abs(Math.sin(s * 5)) : 0} />
          </div>
          <div style={{ marginTop: 18, opacity: pop(f, T.pct) }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 800 }}><span>играют в 4:3</span><span style={{ color: OR }}>≈ 75% про</span></div>
            <div style={{ height: 18, borderRadius: 9, background: "#223058", marginTop: 8 }}><div style={{ width: `${75 * Math.min(1, pop(f, T.pct))}%`, height: "100%", borderRadius: 9, background: OR }} /></div>
          </div>
        </Card>
      </>)}

      {vis(s, T.sens, T.but) && (<>
        <Chip f={f} t0={T.sens} a="2." b="ЧУВСТВИТЕЛЬНОСТЬ" icon="◎" />
        <Card f={f} t0={T.sens + 0.3}>
          <div style={{ display: "flex", justifyContent: "space-around", textAlign: "center" }}>
            <div style={{ opacity: pop(f, T.edpi) }}><div style={{ fontSize: 30, fontWeight: 700, color: "#c8d0ea" }}>eDPI у про</div><div style={{ fontSize: 62, fontWeight: 900, color: OR }}>800–1100</div></div>
            <div style={{ opacity: pop(f, T.dpi) }}><div style={{ fontSize: 30, fontWeight: 700, color: "#c8d0ea" }}>например</div><div style={{ fontSize: 62, fontWeight: 900 }}>400 × 2</div></div>
          </div>
          <div style={{ marginTop: 16, height: 120, borderRadius: 16, background: "#0a0f20", border: "3px solid #33416e", position: "relative", opacity: pop(f, T.pad) }}>
            <div style={{ position: "absolute", left: `${padX * 100}%`, top: 22, width: 56, height: 76, marginLeft: -28, borderRadius: "28px 28px 20px 20px", background: "#e9edf7" }} />
            <div style={{ position: "absolute", right: 16, bottom: 8, fontSize: 24, fontWeight: 700, color: "#8d98bd" }}>весь коврик = разворот</div>
          </div>
          {s > T.steady && <div style={{ marginTop: 14, fontSize: 36, fontWeight: 900, color: GR, opacity: pop(f, T.steady) }}>✔ прицел не дрожит</div>}
        </Card>
      </>)}

      {vis(s, T.but, q) && (<>
        <Chip f={f} t0={T.but} a="НО ЕСТЬ" b="ОДНО НО" c={RD} icon="!" />
        <Card f={f} t0={T.fov - 0.1}>
          <Row f={f} t0={T.fov} c={RD} mark="✕" text="меньше обзор по бокам" />
          {s > weeks - 0.2 && <Row f={f} t0={weeks} c={RD} mark="✕" text="привыкать — неделями" />}
          {s > copy - 0.2 && <div style={{ marginTop: 14, textAlign: "center", fontSize: 44, fontWeight: 900, color: OR, transform: `rotate(-3deg) scale(${0.6 + 0.4 * pop(f, copy)})`, opacity: pop(f, copy) }}>КОПИЯ НАСТРОЕК ≠ СКИЛЛ</div>}
        </Card>
      </>)}

      {s >= q && (
        <div style={{ position: "absolute", top: 90, left: 40, right: 40, textAlign: "center", fontFamily: F, transform: `scale(${0.7 + 0.3 * pop(f, q)})` }}>
          <div style={{ fontWeight: 900, fontSize: 66, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,.85)" }}>А ТЫ НА ЧЁМ?</div>
          <div style={{ fontWeight: 900, fontSize: 80, color: OR, textShadow: "0 4px 18px rgba(0,0,0,.85)" }}>4:3 <span style={{ color: "#fff" }}>или</span> 16:9</div>
          <div style={{ display: "inline-block", marginTop: 14, background: BG, border: `3px solid ${BR}`, borderRadius: 30, padding: "10px 28px", fontWeight: 800, fontSize: 34, color: "#fff", opacity: pop(f, q + 1.2) }}>пиши в комментариях 👇</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
