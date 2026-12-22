// Надписи «Острова»: место+время, шкала неловкости, субтитры, плашки.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as T from "../timur/tex";
import { FONT, PILL, Tag } from "../whatif/ui";
import { FPS, Shot, Shot3, View, cl, ease, fr } from "./kit";
import { VOICE } from "./voice";
export { FONT, PILL, Tag };
export { Phone, Row } from "../whatif/ui";
const nrm = (w: string) => w.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d-]/gu, "");
const hms = (s: number) => [Math.floor(s / 3600) % 24, Math.floor((s % 3600) / 60), Math.floor(s) % 60].map((v) => String(v).padStart(2, "0")).join(":");
const KEYS = new Set("краш алиса алисе врать неловкость крабом крабу краб краба шалаш лодка шалашом отель зайка скала море ничего наклейка дикие правда правду девушка сос волна руку музыку музыка нет жалко привет хорошо признаться картошкой любовью знал знаешь бассейн веник ноль счет семь простo остров острове остров подписан подпишись кроссовок океан".split(" "));
const W = VOICE.words, PH: [number, number][] = []; { let s = 0; W.forEach((w, i) => { const gap = i + 1 < W.length ? W[i + 1].t - w.e : 9; if (w.end || w.pause || gap > 0.45 || i - s >= 2) { PH.push([s, i]); s = i + 1; } }); }
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const k = PH.findIndex((p, i) => t >= W[p[0]].t - 0.05 && (i + 1 >= PH.length || t < W[PH[i + 1][0]].t - 0.05) && t < W[p[1]].e + 0.6); if (k < 0) return null;
  const ws = W.slice(PH[k][0], PH[k][1] + 1), len = ws.reduce((a, w) => a + w.w.length + 1, 0), fs = len > 27 ? Math.round((74 * 27) / len) : 74;
  return <div style={{ position: "absolute", left: 60, right: 60, top: 915, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: -1, whiteSpace: "nowrap" }}>
    {ws.map((w, i) => { const a = cl(t, w.t - 0.04, w.t + 0.08); return <span key={i} style={{ display: "inline-block", margin: "0 10px", opacity: a, transform: `translateY(${(1 - a) * 14}px)`, color: KEYS.has(nrm(w.w)) ? "#6ff0c8" : "#fff", textShadow: "0 5px 0 rgba(0,0,0,0.6), 0 0 22px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.9)" }}>{w.w}</span>; })}</div>;
};
// шкала: [когда, сколько %]
export const LV: [number, number][] = [[86.3, 20], [152.9, 35], [243.2, 50], [302.3, 65], [386.6, 80], [452.8, 100], [576.1, 0]];
const Meter: React.FC<{ t: number }> = ({ t }) => {
  if (t < 85.2 || t > 577.3) return null;
  let v = 0, pr = 0, b = 0, big = 0; LV.forEach(([a, x]) => { if (t >= a) { pr = v; v = x; b = 1 - cl(t, a, a + 0.6); big = 0; const k = cl(t, a, a + 0.9); const cur = pr + (x - pr) * ease(k); v = k < 1 ? cur : x; } if (t > a - 0.9 && t < a + 1.3) big = ease(cl(t, a - 0.9, a - 0.5)) * (1 - ease(cl(t, a + 0.9, a + 1.3))); });
  const k = ease(cl(t, 85.2, 85.7)) * (1 - ease(cl(t, 576.9, 577.3))), c = v > 75 ? "#ff5a6a" : v > 45 ? "#ffb03a" : "#6ff0c8", hot = v > 99;
  return <div style={{ ...PILL, position: "absolute", right: 56, top: 50, width: 440, boxSizing: "border-box", padding: "12px 24px 18px", border: `3px solid ${c}`, opacity: k, transform: `scale(${1 + big * 0.55 + b * 0.08}) rotate(${hot ? Math.sin(t * 30) * big * 1.2 : 0}deg)`, transformOrigin: "right top", zIndex: 3 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 30 }}><span>НЕЛОВКОСТЬ</span><span style={{ color: c, fontSize: 44 }}>{Math.round(v)}%</span></div>
    <div style={{ height: 20, borderRadius: 10, background: "rgba(255,255,255,0.18)", overflow: "hidden", marginTop: 4 }}><div style={{ height: "100%", width: `${v}%`, borderRadius: 10, background: `linear-gradient(90deg,#6ff0c8,${c})` }} /></div></div>;
};
export const Film: React.FC<{ shots: Shot3[]; end: number; upto?: number }> = ({ shots, end }) => {
  const f = useCurrentFrame(), t = f / FPS, i0 = shots.findIndex((s) => t < s.b), cur = shots[i0 < 0 ? shots.length - 1 : i0];
  return <AbsoluteFill style={{ background: "#0c1018" }}>
    <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
    {shots.map((s, i) => <Shot key={i} a={s.a} b={s.b} t0={0} first={i === 0} last={i === shots.length - 1} dir={s.dir ?? (i % 2 ? -1 : 1)}>{(tt) => <><AbsoluteFill style={s.flash ? { filter: "sepia(0.45) saturate(1.15) brightness(0.96)" } : undefined}><View t={tt} keys={s.keys} {...s.env}>{s.world(tt).node}</View></AbsoluteFill>{s.flash && <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 170px 40px rgba(255,240,210,0.45)" }} />}{s.over?.(tt)}</>}</Shot>)}
    <AbsoluteFill style={{ boxShadow: "inset 0 0 220px 40px rgba(0,0,0,0.38)", pointerEvents: "none" }} />
    <AbsoluteFill style={{ overflow: "hidden", opacity: 0.07, mixBlendMode: "overlay" }}><Img src={staticFile("towers/grain.png")} style={{ position: "absolute", width: 2800, height: 1600, left: -(T.rnd(f) * 860), top: -(T.rnd(f + 1) * 500) }} /></AbsoluteFill>
    {cur.place && <div style={{ ...PILL, position: "absolute", left: 56, top: 50, padding: "10px 24px", zIndex: 2 }}><div style={{ fontSize: 27, letterSpacing: 1, color: "#f0b25e" }}>{cur.place}</div>{cur.clock >= 0 && <div style={{ fontSize: 40, fontFamily: "'DejaVu Sans Mono', monospace" }}>{hms(cur.clock + t - cur.a)}</div>}</div>}
    <Meter t={t} /><Subs t={t} />
    <AbsoluteFill style={{ background: "#000", opacity: cl(t, end - 0.5, end - 0.05) }} />
  </AbsoluteFill>;
};
export const Sound: React.FC<{ sfx: [string, number, number, number?][] }> = ({ sfx }) => <><Audio src={staticFile("ostrov/voice.mp3")} />{sfx.map(([file, t, v, d = 3]) => <Sequence key={file + t} from={fr(t)} durationInFrames={fr(d)} layout="none"><Audio src={staticFile("salary/sfx/" + file)} volume={v} /></Sequence>)}</>;
// ---------- плашки ----------
export const Day: React.FC<{ t: number; a: number; n: number }> = ({ t, a, n }) => { const k = ease(cl(t, a, a + 0.3)) * (1 - ease(cl(t, a + 1.25, a + 1.55))); return k <= 0 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 250, color: "#fff", opacity: k, transform: `scale(${1.25 - 0.25 * k})`, textShadow: "0 12px 0 rgba(0,0,0,0.45), 0 0 60px rgba(0,0,0,0.6)" }}>ДЕНЬ <span style={{ color: "#6ff0c8" }}>{n}</span></div>; };
export const Bub: React.FC<{ t: number; a: number; b: number; x: number; y: number; fs?: number; c?: string; bg?: string; children: React.ReactNode }> = ({ t, a, b, x, y, fs = 56, c = "#1b1a22", bg = "#fff", children }) => { const k = ease(cl(t, a, a + 0.25)) * (1 - ease(cl(t, b - 0.2, b))); return k <= 0 ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * k})`, opacity: k, fontFamily: FONT, fontWeight: 900, fontSize: fs, color: c, background: bg, borderRadius: 40, padding: "16px 40px", whiteSpace: "nowrap", boxShadow: "0 12px 40px rgba(0,0,0,0.35)" }}>{children}</div>; };
export const Hearts: React.FC<{ t: number; a: number; b: number; x?: number; n?: number; w?: number }> = ({ t, a, b, x = 960, n = 12, w = 900 }) => <>{Array.from({ length: n }, (_, i) => { const u = cl(t, a + (i / n) * (b - a) * 0.7, a + (i / n) * (b - a) * 0.7 + 2.2); if (u <= 0 || u >= 1 || t > b + 0.4) return null; const s = 40 + T.rnd(i) * 60; return <svg key={i} viewBox="0 0 32 29" style={{ position: "absolute", width: s, left: x + (T.rnd(i * 3) - 0.5) * w + Math.sin(u * 6 + i) * 26, top: 860 - u * 620, opacity: Math.min(1, (1 - u) * 2.2) * Math.min(1, u * 6) * (1 - cl(t, b, b + 0.4)) }}><path d="M16 28C2 18 0 11 1 7 3 0 12-1 16 6 20-1 29 0 31 7 32 11 30 18 16 28z" fill={i % 2 ? "#ff6a8a" : "#ff9ab0"} /></svg>; })}</>;
export const Rewind: React.FC<{ t: number; a: number; b: number; children?: React.ReactNode }> = ({ t, a, b, children }) => { const k = cl(t, a, a + 0.15) * (1 - cl(t, b - 0.25, b)); return k <= 0 ? null : <div style={{ position: "absolute", inset: 0, opacity: k }}>{[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, height: 26 + i * 20, top: ((t * 900 + i * 390) % 1200) - 80, background: "rgba(255,255,255,0.16)" }} />)}<div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 130, color: "#fff", textShadow: "0 8px 0 rgba(0,0,0,0.5), 0 0 50px rgba(0,0,0,0.7)" }}>◀◀ {children}</div></div>; };
export const Notes: React.FC<{ t: number; a: number; b: number; x?: number; y?: number; c?: string; bad?: number }> = ({ t, a, b, x = 960, y = 480, c = "#ffd36b", bad = 99 }) => <>{Array.from({ length: 9 }, (_, i) => { const s = a + (i / 9) * (b - a - 0.8), u = cl(t, s, s + 1.9); return u <= 0 || u >= 1 ? null : <div key={i} style={{ position: "absolute", left: x + u * 330 + Math.sin(i) * 60, top: y - Math.sin(u * 3 + i) * 70 - u * 160, fontSize: 90, fontFamily: "'DejaVu Sans'", color: i >= bad ? "#ff5a48" : c, opacity: Math.min(1, (1 - u) * 3) * 0.9, transform: `rotate(${Math.sin(i + u * 4) * 20}deg)`, textShadow: "0 6px 20px rgba(0,0,0,0.6)" }}>{i >= bad ? "✕" : i % 2 ? "♫" : "♪"}</div>; })}</>;
