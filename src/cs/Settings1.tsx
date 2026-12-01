// CS2-объяснялка «Настройки, которые меняют про» — v2, по образцу пользователя (TikTok clawzy.cs):
// фон — игра на весь экран, на пояснениях затемнена и размыта; хук сразу (крупный текст + 3D-клавиши);
// пауза с чистой игрой после хука; карточки по центру; звуки интерфейса (sfx.wav). Субтитров НЕТ.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, continueRender, delayRender } from "remotion";
import E from "./settings1.timeline.json";

const FPS = 30;
export const F = "CsMont";
const hnd = delayRender("fonts", { timeoutInMilliseconds: 120000 });
Promise.all([
  new FontFace(F, `url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2")`, { weight: "100 900" }).load(),
  new FontFace(F, `url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2")`, { weight: "100 900", unicodeRange: "U+0400-04FF" }).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(hnd); }).catch(() => continueRender(hnd));

export const SETTINGS1_FRAMES = Math.ceil(E.total * FPS);
export const OR = "#ffa31a", GR = "#45e07f", RD = "#ff4d4d", CARD = "rgba(13,17,32,0.94)";
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const pop = (f: number, t: number) => spring({ frame: f - Math.round(t * FPS), fps: FPS, config: { damping: 13, stiffness: 180 } });
export const sh = { textShadow: "0 4px 14px rgba(0,0,0,.9)" };

export const Icon: React.FC<{ c: string; d: string }> = ({ c, d }) => (
  <svg width={58} height={58} viewBox="0 0 58 58"><circle cx={29} cy={29} r={27} fill="#fff" stroke={c} strokeWidth={4} /><path d={d} fill="none" stroke="#151a2e" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Rubric: React.FC<{ f: number; t: number; a: string; b: string; c?: string; icon: string }> = ({ f, t, a, b, c = OR, icon }) => {
  const k = pop(f, t);
  return (
    <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: k, transform: `translateY(${(1 - k) * -30}px)`, fontFamily: F, fontWeight: 900, fontSize: 50, color: "#fff", ...sh }}>
      <Icon c={c} d={icon} /><span>{a} <span style={{ color: c }}>{b}</span></span>
    </div>
  );
};
export const Card: React.FC<{ f: number; t: number; c?: string; top?: number; children: React.ReactNode }> = ({ f, t, c = GR, top = 560, children }) => {
  const k = pop(f, t);
  return (
    <div style={{ position: "absolute", top, left: 40, right: 40, background: CARD, border: `3px solid ${c}`, borderRadius: 20, padding: "30px 32px", opacity: k, transform: `scale(${0.85 + 0.15 * k})`, fontFamily: F, color: "#fff", boxShadow: `0 0 40px ${c}33, 0 20px 50px rgba(0,0,0,.6)` }}>{children}</div>
  );
};
export const Bar: React.FC<{ f: number; t: number; label: string; val: string; p: number; c: string; sub?: string }> = ({ f, t, label, val, p, c, sub }) => {
  const k = pop(f, t);
  return (
    <div style={{ opacity: k, margin: "14px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 900 }}><span style={{ color: c }}>{label}</span><span style={{ color: c }}>{val}</span></div>
      <div style={{ height: 22, borderRadius: 11, background: "#232b45", marginTop: 8 }}><div style={{ width: `${p * Math.min(1, k)}%`, height: "100%", borderRadius: 11, background: c }} /></div>
      {sub ? <div style={{ fontSize: 22, color: "#9aa3c0", marginTop: 6, fontWeight: 600 }}>{sub}</div> : null}
    </div>
  );
};
// 3D-клавиши на наклонной плашке (как WASD в образце)
export const Keys: React.FC<{ f: number; t: number; keys: { k: string; x: number; y: number; on?: number }[]; w?: number; h?: number }> = ({ f, t, keys, w = 620, h = 330 }) => {
  const k = pop(f, t);
  return (
    <div style={{ position: "absolute", top: 820, left: (1080 - w) / 2, width: w, height: h, perspective: 900, opacity: k }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 28, background: "linear-gradient(#1b2036,#10142a)", border: "2px solid #39406a", transform: `rotateX(48deg) rotateZ(-18deg) scale(${0.8 + 0.2 * k})`, boxShadow: "0 40px 60px rgba(0,0,0,.7)", position: "relative" }}>
        {keys.map((q, i) => {
          const glow = q.on ?? 0;
          return (
            <div key={i} style={{ position: "absolute", left: q.x, top: q.y, minWidth: 110, height: 96, padding: "0 18px", borderRadius: 18, background: glow ? "#2a1f08" : "#2a3050", border: `4px solid ${glow ? OR : "#4a5380"}`, boxShadow: glow ? `0 0 ${30 * glow}px ${OR}, inset 0 -8px 0 #0008` : "inset 0 -8px 0 #0008", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontWeight: 900, fontSize: 46, color: glow ? OR : "#e8ecf8" }}>{q.k}</div>
          );
        })}
      </div>
    </div>
  );
};
export const Tag: React.FC<{ f: number; t: number; text: string; top?: number; c?: string }> = ({ f, t, text, top = 1200, c = OR }) => {
  const k = pop(f, t);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k }}>
      <div style={{ border: `3px solid ${c}`, borderRadius: 12, background: "rgba(20,14,4,.85)", padding: "10px 24px", fontFamily: F, fontWeight: 900, fontSize: 30, color: c }}>{text}</div>
    </div>
  );
};
export const Bubble: React.FC<{ f: number; t: number; text: string; top: number }> = ({ f, t, text, top }) => {
  const k = pop(f, t);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.5 + 0.5 * k}) rotate(-2deg)`, opacity: k }}>
      <div style={{ background: "#fff", borderRadius: 18, padding: "18px 30px", fontFamily: F, fontWeight: 900, fontSize: 40, color: "#111", boxShadow: "0 10px 30px rgba(0,0,0,.6)" }}>{text}</div>
    </div>
  );
};
export const Monitor: React.FC<{ wide: boolean; label: string; hi: number }> = ({ wide, label, hi }) => (
  <div style={{ textAlign: "center", width: 280 }}>
    <svg width={280} height={190} viewBox="0 0 280 190">
      <rect x={6} y={6} width={268} height={150} rx={12} fill="#0b0f1e" stroke={wide && hi ? GR : "#4a5380"} strokeWidth={5} />
      <rect x={14} y={14} width={252} height={134} rx={6} fill="url(#g)" />
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f87ad" /><stop offset="1" stopColor="#c9a46a" /></linearGradient></defs>
      <g transform={`translate(140,140) scale(${wide ? 1.55 : 1},1)`}><rect x={-14} y={-78} width={28} height={58} rx={10} fill="#1a1f30" /><circle cx={0} cy={-90} r={12} fill="#1a1f30" /><rect x={-12} y={-22} width={10} height={22} fill="#1a1f30" /><rect x={2} y={-22} width={10} height={22} fill="#1a1f30" /></g>
      <circle cx={140} cy={78} r={9} fill="none" stroke={GR} strokeWidth={3} />
      <rect x={120} y={160} width={40} height={10} fill="#4a5380" /><rect x={95} y={170} width={90} height={10} rx={4} fill="#4a5380" />
    </svg>
    <div style={{ fontSize: 30, fontWeight: 900, color: wide ? GR : "#c9d0ea" }}>{label}</div>
  </div>
);

export const Settings1: React.FC = () => {
  const f = useCurrentFrame(); const s = f / FPS;
  const gap0 = E.gapAt, gap1 = E.gapAt + E.gap;
  // фон затемнён на пояснениях, светлеет в паузе
  const clear = interpolate(s, [gap0 - 0.15, gap0 + 0.15, gap1 - 0.25, gap1 + 0.1], [0, 1, 1, 0], cl);
  const bgVol = (fr: number) => { const t = fr / FPS; return t > gap0 && t < gap1 ? 0.9 : 0.12; };
  const padX = interpolate(s, [E.pad + 0.3, E.pad + 1.5, E.pad + 2.7, E.pad + 3.9], [0.15, 0.85, 0.15, 0.85], cl);
  const vis = (a: number, b: number) => s >= a && s < b;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("cs/settings1/bg.mp4")} volume={bgVol} style={{ position: "absolute", width: "100%", height: "100%", filter: `brightness(${0.42 + 0.58 * clear}) blur(${3 * (1 - clear)}px) saturate(${0.8 + 0.2 * clear})`, transform: `scale(${1.04 - 0.04 * clear})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(10,14,30,.35),rgba(10,14,30,.15) 40%,rgba(10,14,30,.45))", opacity: 1 - clear }} />
      <Sequence from={0} durationInFrames={Math.round(gap0 * FPS)}><Audio src={staticFile("cs/settings1/voice.mp3")} /></Sequence>
      <Sequence from={Math.round(gap1 * FPS)}><Audio src={staticFile("cs/settings1/voice.mp3")} startFrom={Math.round(gap0 * FPS)} /></Sequence>
      <Audio src={staticFile("cs/settings1/sfx.wav")} />

      {/* ХУК: вопрос + 3D-клавиши настроек */}
      {vis(0, gap0) && (<>
        <div style={{ position: "absolute", top: 430, left: 30, right: 30, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 64, lineHeight: 1.1, color: "#fff", transform: `scale(${0.75 + 0.25 * pop(f, 0)})`, ...sh }}>
          ПОЧЕМУ ПРО <span style={{ color: OR }}>ПОПАДАЮТ</span>,<br />А ТЫ — <span style={{ color: RD }}>НЕТ?</span>
        </div>
        {s >= E.cfg && <div style={{ position: "absolute", top: 640, left: 30, right: 30, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 52, lineHeight: 1.1, color: OR, transform: `scale(${0.6 + 0.4 * pop(f, E.cfg)})`, opacity: pop(f, E.cfg), ...sh }}>ДЕЛО НЕ В РУКАХ —<br />ДЕЛО В НАСТРОЙКАХ!</div>}
        <Keys f={f} t={0.2} w={640} keys={[{ k: "4:3", x: 50, y: 60, on: s > 1 ? 1 : 0 }, { k: "SENS", x: 230, y: 60, on: s > 1.8 ? 1 : 0 }, { k: "DPI", x: 450, y: 60, on: s > 2.6 ? 1 : 0 }, { k: "ПРИЦЕЛ", x: 170, y: 190 }]} />
        <Tag f={f} t={E.cfg + 0.6} text="РАЗРЕШЕНИЕ + СЕНСА → ПОПАДАНИЯ" top={1260} />
      </>)}

      {/* 1. РАЗРЕШЕНИЕ */}
      {vis(E.res, E.sens) && (<>
        <Rubric f={f} t={E.res} a="1." b="РАЗРЕШЕНИЕ" icon="M14 18h30v20H14zM24 44h10" />
        <Card f={f} t={E.res + 0.25}>
          <div style={{ display: "flex", justifyContent: "space-around" }}>
            <Monitor wide={false} label="16:9" hi={0} />
            <Monitor wide label="4:3 растянутое" hi={s > E.wide ? 1 : 0} />
          </div>
          <Bar f={f} t={E.pct} label="ИГРАЮТ В 4:3" val="≈ 75% ПРО" p={75} c={OR} sub="почти все — с растянутой картинкой" />
          {s > E.wide && <Bar f={f} t={E.wide} label="ВРАГ НА ЭКРАНЕ" val="ШИРЕ" p={92} c={GR} sub="по широкой модели проще попасть" />}
        </Card>
      </>)}

      {/* 2. ЧУВСТВИТЕЛЬНОСТЬ */}
      {vis(E.sens, E.but) && (<>
        <Rubric f={f} t={E.sens} a="2." b="ЧУВСТВИТЕЛЬНОСТЬ" icon="M29 12v34M12 29h34" />
        <Card f={f} t={E.sens + 0.25}>
          <Bar f={f} t={E.edpi} label="eDPI У ПРО" val="800–1100" p={45} c={GR} sub="eDPI = DPI мыши × сенса в игре" />
          <Bar f={f} t={E.dpi} label="НАПРИМЕР" val="400 × 2 = 800" p={40} c={OR} />
          <div style={{ height: 150, marginTop: 16, perspective: 700, opacity: pop(f, E.pad) }}>
            <div style={{ height: "100%", borderRadius: 18, background: "linear-gradient(#141a30,#0b0f1e)", border: "2px solid #3a4370", transform: "rotateX(38deg)", position: "relative" }}>
              <div style={{ position: "absolute", left: `${padX * 100}%`, top: 26, width: 64, height: 92, marginLeft: -32, borderRadius: "32px 32px 24px 24px", background: "#eef1f8", boxShadow: "0 10px 16px rgba(0,0,0,.6)" }} />
              <div style={{ position: "absolute", left: 20, right: 20, bottom: 10, display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 800, color: "#8f99bf" }}><span>←</span><span>весь коврик = один разворот</span><span>→</span></div>
            </div>
          </div>
          {s > E.steady && <div style={{ marginTop: 18, fontSize: 38, fontWeight: 900, color: GR, opacity: pop(f, E.steady) }}>✔ ПРИЦЕЛ НЕ ДРОЖИТ</div>}
        </Card>
      </>)}

      {/* НО ЕСТЬ ОДНО НО */}
      {vis(E.but, E.q) && (<>
        <Rubric f={f} t={E.but} a="НО ЕСТЬ" b="ОДНО НО" c={RD} icon="M29 14v20M29 42v2" />
        <Card f={f} t={E.but + 0.2} c={RD}>
          {[{ t: E.fov, x: "МЕНЬШЕ ОБЗОР ПО БОКАМ" }, { t: E.weeks, x: "К НИЗКОЙ СЕНСЕ — НЕДЕЛИ" }].map((r, i) => s > r.t - 0.1 ? (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "12px 0", fontSize: 38, fontWeight: 900, opacity: pop(f, r.t), transform: `translateX(${(1 - pop(f, r.t)) * -50}px)` }}>
              <span style={{ width: 58, height: 58, borderRadius: 12, background: RD, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>✕</span>{r.x}
            </div>) : null)}
          {s > E.copy - 0.1 && <div style={{ marginTop: 18, textAlign: "center", fontSize: 46, fontWeight: 900, color: OR, transform: `rotate(-3deg) scale(${0.6 + 0.4 * pop(f, E.copy)})`, opacity: pop(f, E.copy) }}>КОПИЯ НАСТРОЕК ≠ СКИЛЛ</div>}
        </Card>
        {s > E.copy + 0.6 && <Bubble f={f} t={E.copy + 0.6} top={1080} text="Поставил 4:3 и всё равно мажу" />}
      </>)}

      {/* ВОПРОС */}
      {s >= E.q && (<>
        <div style={{ position: "absolute", top: 470, left: 30, right: 30, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 70, lineHeight: 1.1, color: "#fff", transform: `scale(${0.7 + 0.3 * pop(f, E.q)})`, ...sh }}>
          А ТЫ <span style={{ color: OR }}>НА ЧЁМ</span><br />ИГРАЕШЬ?
        </div>
        <Keys f={f} t={E.q + 0.3} w={560} h={260} keys={[{ k: "4:3", x: 80, y: 80, on: Math.floor(s * 2) % 2 }, { k: "16:9", x: 320, y: 80, on: 1 - (Math.floor(s * 2) % 2) }]} />
        <Tag f={f} t={E.q + 1.2} text="ПИШИ В КОММЕНТАРИЯХ" top={1180} />
      </>)}
    </AbsoluteFill>
  );
};
