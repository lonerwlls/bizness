// Общие надписи для частей 2+: субтитры, место+время, счётчик, плашка «ОПЫТ №», обёртка кадра.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as T from "../timur/tex";
import { VOICE } from "./full.voice";
import { Actor, FPS, Key, Shot, View, cl, ease, fr } from "./kit";
import type { Box } from "./sets";

export type Sc2 = { actors: Actor[]; node: React.ReactNode };
export type Env = Omit<React.ComponentProps<typeof View>, "t" | "keys" | "children">;
export type Shot2 = { a: number; b: number; place: string; clock: number; obst: Box[]; world: (t: number) => Sc2; keys: Key[]; env: Env; dir?: number; split?: { world: (t: number) => Sc2; keys: Key[]; env: Env; names?: [string, string] }; over?: (t: number) => React.ReactNode };
const nrm = (w: string) => w.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d]/gu, "");
export const FONT = "Montserrat";
export const PILL: React.CSSProperties = { background: "rgba(20,16,12,0.78)", borderRadius: 18, fontFamily: FONT, fontWeight: 900, color: "#fff" };
const hms = (s: number) => [Math.floor(s / 3600) % 24, Math.floor((s % 3600) / 60), Math.floor(s) % 60].map((v) => String(v).padStart(2, "0")).join(":");

const Subs: React.FC<{ t: number; t0: number; t1: number; keys: Set<string> }> = ({ t, t0, t1, keys }) => {
  const W = React.useMemo(() => VOICE.words.filter((w) => w.t >= t0 - 0.05 && w.t < t1), [t0, t1]);
  const PH = React.useMemo(() => { const o: [number, number][] = []; let s = 0; W.forEach((w, i) => { if (w.end || w.pause || i - s >= 2) { o.push([s, i]); s = i + 1; } }); return o; }, [W]);
  const k = PH.findIndex((p, i) => t >= W[p[0]].t - 0.05 && (i + 1 >= PH.length || t < W[PH[i + 1][0]].t - 0.05) && t < W[p[1]].e + 0.6);
  if (k < 0) return null;
  const len = W.slice(PH[k][0], PH[k][1] + 1).reduce((a, w) => a + w.w.length + 1, 0), fs = len > 27 ? Math.round((74 * 27) / len) : 74;
  return <div style={{ position: "absolute", left: 60, right: 60, top: 900, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: -1, whiteSpace: "nowrap" }}>
    {W.slice(PH[k][0], PH[k][1] + 1).map((w, i) => { const a = cl(t, w.t - 0.04, w.t + 0.08); return <span key={i} style={{ display: "inline-block", margin: "0 10px", opacity: a, transform: `translateY(${(1 - a) * 14}px)`, color: keys.has(nrm(w.w)) ? "#6ff0c8" : "#fff", textShadow: "0 5px 0 rgba(0,0,0,0.6), 0 0 22px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.9)" }}>{w.w}</span>; })}
  </div>;
};
export const ExpCard: React.FC<{ t: number; a: number; n: number }> = ({ t, a, n }) => {
  const k = ease(cl(t, a, a + 0.3)) * (1 - ease(cl(t, a + 1.15, a + 1.45))); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * -40}px)` }}><span style={{ ...PILL, display: "inline-block", border: "5px solid #6ff0c8", padding: "18px 60px", fontSize: 120 }}>ОПЫТ <span style={{ color: "#6ff0c8" }}>№{n}</span></span></div>;
};
export const BigNum: React.FC<{ t: number; at: number[]; left?: number; top?: number }> = ({ t, at, left = 0, top = 150 }) => {
  const i = at.findIndex((x, j) => t >= x && t < (at[j + 1] ?? x + 0.75)); if (i < 0) return null;
  const k = cl(t, at[i], at[i] + 0.18);
  return <div style={{ position: "absolute", left, right: 0, top, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 340, color: "#6ff0c8", textShadow: "0 12px 0 rgba(0,0,0,0.5), 0 0 50px rgba(0,0,0,0.7)", transform: `scale(${1.25 - 0.25 * ease(k)})`, opacity: k }}>{i + 1}</div>;
};
const Split: React.FC<{ s: Shot2; t: number }> = ({ s, t }) => {
  const box = (left: number, w: React.ReactNode, name: string) => <div style={{ position: "absolute", left, top: 40, width: 890, height: 1000, borderRadius: 46, overflow: "hidden", border: "8px solid #fff", boxSizing: "border-box" }}><div style={{ position: "absolute", left: -515 - 8, top: -40 - 8, width: 1920, height: 1080 }}>{w}</div>
    <div style={{ ...PILL, position: "absolute", right: 26, top: 24, padding: "8px 24px", fontSize: 34 }}>{name}</div></div>;
  const p = s.split!;
  return <AbsoluteFill style={{ background: "linear-gradient(135deg,#1d3a4a,#3a2350)" }}>
    {box(50, <View t={t} keys={s.keys} {...s.env}>{s.world(t).node}</View>, p.names?.[0] ?? "ВИКА")}{box(980, <View t={t} keys={p.keys} {...p.env}>{p.world(t).node}</View>, p.names?.[1] ?? "ТЫ")}
  </AbsoluteFill>;
};

export const PartView: React.FC<{ shots: Shot2[]; t0: number; t1: number; keys: Set<string>; fled: number[]; fled0: number; counter: (t: number) => boolean; extra?: (t: number) => React.ReactNode }> = ({ shots, t0, t1, keys, fled, fled0, counter, extra }) => {
  const f = useCurrentFrame(), t = f / FPS + t0, cur = shots.find((s) => t < s.b) ?? shots[shots.length - 1];
  const n = fled0 + fled.filter((x) => t > x).length, bump = Math.max(0, ...fled.map((x) => (t > x ? cl(t, x, x + 0.4, 1, 0) : 0)));
  return (
    <AbsoluteFill style={{ background: "#120d0a" }}>
      <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
      {shots.map((s, i) => <Shot key={i} a={s.a} b={s.b} t0={t0} first={i === 0} last={i === shots.length - 1} dir={s.dir}>{(tt) => <>{s.split ? <Split s={s} t={tt} /> : <View t={tt} keys={s.keys} {...s.env}>{s.world(tt).node}</View>}{s.over?.(tt)}</>}</Shot>)}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 240px 60px rgba(0,0,0,0.45)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.09, mixBlendMode: "overlay" }}><Img src={staticFile("towers/grain.png")} style={{ position: "absolute", width: 2800, height: 1600, left: -(T.rnd(f) * 860), top: -(T.rnd(f + 1) * 500) }} /></AbsoluteFill>
      <div style={{ ...PILL, position: "absolute", left: 56, top: 50, padding: "10px 24px", zIndex: 2 }}><div style={{ fontSize: 27, letterSpacing: 1, color: "#f0b25e" }}>{cur.place}</div>{cur.clock >= 0 && <div style={{ fontSize: 40, fontFamily: "'DejaVu Sans Mono', monospace" }}>{hms(cur.clock + t - cur.a)}</div>}</div>
      {counter(t) && <div style={{ ...PILL, position: "absolute", right: 56, top: 50, transform: `scale(${1 + bump * 0.2})`, transformOrigin: "right top", border: "3px solid #6ff0c8", padding: "10px 26px", fontSize: 42 }}>СБЕЖАЛО: <span style={{ color: "#6ff0c8" }}>{n}</span></div>}
      {extra?.(t)}
      <Subs t={t} t0={t0} t1={t1} keys={keys} />
    </AbsoluteFill>
  );
};
export const PartSound: React.FC<{ t0: number; sfx: [string, number, number, number?][] }> = ({ t0, sfx }) => <>
  <Audio src={staticFile("whatif/full/voice.mp3")} startFrom={fr(t0)} />
  {sfx.map(([file, t, v, d = 3]) => <Sequence key={file + t} from={fr(t - t0)} durationInFrames={fr(d)} layout="none"><Audio src={staticFile("salary/sfx/" + file)} volume={v} /></Sequence>)}
</>;
// ---------- телефон поверх кадра ----------
export const Phone: React.FC<{ t: number; a: number; b?: number; left?: number; bg?: string; children?: React.ReactNode }> = ({ t, a, b = 1e9, left = 1180, bg = "#101820", children }) => {
  const k = ease(cl(t, a, a + 0.45)) * (1 - ease(cl(t, b - 0.35, b))); if (k <= 0) return null;
  return <div style={{ position: "absolute", left, top: 130, width: 440, height: 740, borderRadius: 60, background: "#0b0d10", border: "10px solid #23272e", boxSizing: "border-box", overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", transform: `translateY(${(1 - k) * 980}px) rotate(${(1 - k) * 8 + 2}deg)`, fontFamily: FONT, fontWeight: 900, color: "#fff" }}><div style={{ position: "absolute", inset: 0, background: bg }} />{children}<div style={{ position: "absolute", left: 150, top: 12, width: 120, height: 22, borderRadius: 12, background: "#0b0d10" }} /></div>;
};
export const Row: React.FC<{ y: number; k?: number; c?: string; right?: boolean; w?: number; fs?: number; children?: React.ReactNode }> = ({ y, k = 1, c = "#26323d", right, w = 330, fs = 30, children }) => k <= 0 ? null : <div style={{ position: "absolute", top: y, [right ? "right" : "left"]: 22, width: w, boxSizing: "border-box", padding: "14px 20px", borderRadius: 26, background: c, fontSize: fs, lineHeight: 1.2, opacity: k, transform: `scale(${0.85 + 0.15 * k})`, transformOrigin: right ? "right top" : "left top" }}>{children}</div>;
export const Wave: React.FC<{ p: number; seed?: number; len?: string; n?: number }> = ({ p, seed = 1, len = "7:00", n = 22 }) => <div style={{ display: "flex", alignItems: "center", gap: 4, height: 52 }}><span style={{ fontSize: 34, marginRight: 8 }}>▶</span>{Array.from({ length: n }, (_, i) => <div key={i} style={{ width: 5, borderRadius: 3, height: 10 + T.rnd(seed * 13 + i) * 40, background: i / n < p ? "#6ff0c8" : "#8c99a6" }} />)}<span style={{ fontSize: 22, marginLeft: 8 }}>{len}</span></div>;
export const Tag: React.FC<{ t: number; a: number; b: number; left?: number; top?: number; fs?: number; c?: string; w?: number; children: React.ReactNode }> = ({ t, a, b, left, top = 170, fs = 64, c = "#f0b25e", w, children }) => {
  const k = ease(cl(t, a, a + 0.3)) * (1 - ease(cl(t, b - 0.3, b))); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: left ?? 0, right: left === undefined ? 0 : undefined, top, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * -26}px)` }}><span style={{ ...PILL, display: "inline-block", border: `4px solid ${c}`, padding: "14px 40px", fontSize: fs, whiteSpace: "nowrap", width: w }}>{children}</span></div>;
};
// обратный отсчёт до света
export const Count: React.FC<{ t: number; at: number[]; end: number }> = ({ t, at, end }) => {
  const i = at.filter((x) => t >= x).length - 1; if (i < 0 || t > end) return null;
  const k = cl(t, at[i], at[i] + 0.2), n = at.length - i, c = n > 5 ? "#ffd36b" : n > 2 ? "#ff9a4a" : "#ff5a48";
  return <div style={{ position: "absolute", right: 70, top: 60, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: c }}><div style={{ fontSize: 34, color: "#fff", textShadow: "0 3px 10px #000" }}>ДО СВЕТА</div><div style={{ fontSize: 210, lineHeight: 1, textShadow: "0 8px 0 rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.8)", transform: `scale(${1.35 - 0.35 * ease(k)})` }}>{n}</div></div>;
};
