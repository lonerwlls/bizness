// Поверх картинки: субтитры, место и время, день, список правил, телефон, значки.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Shot, View, cl, ss } from "../sosedka/kit";
import { VOICE } from "./voice";
export const FONT = "Montserrat", MINT = "#6ff0c8", HANDF = "Caveat";
export const PILL: React.CSSProperties = { background: "rgba(32,18,48,0.74)", borderRadius: 20, fontFamily: FONT, fontWeight: 900, color: "#fff" };
const nrm = (w: string) => w.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d-]/gu, "");
const hms = (s: number) => [Math.floor(s / 3600) % 24, Math.floor((s % 3600) / 60), Math.floor(s) % 60].map((v) => String(v).padStart(2, "0")).join(":");
const KEYS = new Set("краш метель одна одно шести подушек пять три ноль огонёк огонек красный застрял год печка кружка километров одни сорок ни алиса михалыч двоем двое рацию рация вызывайте роняешь работает приём прием тишина снегом кровать одну потолок полу ледяной морзе стену граница посуду карандаш убежала блины блин прилип потолку голову серьёзный серьезный человек человечка никто парень уходишь потанцуем пой ёлочка елочка холодильник плечо куплет шепота уходи пельмешек пельменю красные перестал жёлтый желтый погас снеговика похож молчит тетрадь погода какао поёт поет остановки список хлеб девушка сейчас холод спички последняя загорается страшно спишь спящему нравится шагнуть осталась стоять успевал сорок нравишься щёку щеку снеговик аплодисменты распахивается бабушка группа запала эфире зинаиду посёлок поселок пирогами самом интересном единогласно фары лишняя сморкался кроватью шесть год список любите надо признался подпишись кнопка".split(" "));
const Q = VOICE.words, PH: [number, number][] = []; { let s = 0; Q.forEach((w, i) => { const gap = i + 1 < Q.length ? Q[i + 1].t - w.e : 9; if (w.end || w.pause || gap > 0.45 || i - s >= 2) { PH.push([s, i]); s = i + 1; } }); }
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const k = PH.findIndex((p, i) => t >= Q[p[0]].t - 0.05 && (i + 1 >= PH.length || t < Q[PH[i + 1][0]].t - 0.05) && t < Q[p[1]].e + 0.6); if (k < 0) return null;
  const ws = Q.slice(PH[k][0], PH[k][1] + 1), len = ws.reduce((a, w) => a + w.w.length + 1, 0), fs = len > 27 ? Math.round((74 * 27) / len) : 74;
  return <div style={{ position: "absolute", left: 60, right: 60, top: 925, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: -1, whiteSpace: "nowrap" }}>
    {ws.map((w, i) => { const a = cl(t, w.t - 0.04, w.t + 0.08); return <span key={i} style={{ display: "inline-block", margin: "0 10px", opacity: a, transform: `translateY(${(1 - a) * 14}px)`, color: KEYS.has(nrm(w.w)) ? MINT : "#fff", textShadow: "0 5px 0 rgba(40,10,50,0.65), 0 0 22px rgba(30,5,40,0.95), 0 0 6px rgba(30,5,40,0.9)" }}>{w.w}</span>; })}</div>;
};
// ---- сколько подушек в стене
const CNT: [number, number, (t: number) => number][] = [[15.6, 20.6, (t) => (t < 19.5 ? 6 : 5)], [131.0, 156.4, (t) => (t < 146.4 ? 6 : 5)], [253.4, 258, () => 5], [275.9, 287.4, (t) => (t < 277.8 ? 5 : 3)], [393.6, 397, () => 3], [487.0, 492.2, (t) => (t < 489.35 ? 3 : 0)]];
const Pillows: React.FC<{ t: number }> = ({ t }) => { const c = CNT.find(([a, b]) => t >= a && t < b); if (!c) return null; const k = ss(t, c[0], c[0] + 0.35) * (1 - ss(t, c[1] - 0.3, c[1])), n = c[2](t), p = Math.max(...[19.5, 146.4, 277.8, 489.35].map((a) => Math.sin(cl(t, a, a + 0.5) * Math.PI)));
  return <div style={{ ...PILL, position: "absolute", right: 56, top: 50, opacity: k, padding: "14px 24px", display: "flex", gap: 10, alignItems: "center", transformOrigin: "right top", transform: `scale(${1 + p * 0.25})` }}><span style={{ fontSize: 34, marginRight: 10 }}>Подушек: <span style={{ color: MINT, fontSize: 46 }}>{n}</span></span>{[0, 1, 2, 3, 4, 5].map((i) => <svg key={i} viewBox="0 0 60 44" style={{ width: 52, opacity: i < n ? 1 : 0.22 }}><path d="M6 6Q30 12 54 6 48 22 54 38 30 32 6 38 12 22 6 6z" fill={i < n ? "#fff6e4" : "#8a80a0"} stroke={i < n ? "#ffb7c9" : "#8a80a0"} strokeWidth={4} strokeLinejoin="round" /></svg>)}</div>; };
export const Day: React.FC<{ t: number; a: number; n: number }> = ({ t, a, n }) => { const k = ss(t, a, a + 0.35) * (1 - ss(t, a + 1.3, a + 1.65)); return k <= 0 ? null : <div style={{ position: "absolute", left: 90, top: 300, textAlign: "left", lineHeight: 0.95, fontFamily: FONT, fontWeight: 900, fontSize: 170, color: "#fff", opacity: k, transform: `scale(${1.2 - 0.2 * k})`, textShadow: "0 12px 0 rgba(60,20,70,0.55), 0 0 60px rgba(40,10,60,0.7)" }}>ДЕНЬ<br /><span style={{ color: MINT, fontSize: 300 }}>{n}</span></div>; };
export const Fade: React.FC<{ o: number; c?: string }> = ({ o, c = "#000" }) => (o > 0.003 ? <AbsoluteFill style={{ background: c, opacity: o }} /> : null);
// ---- лента кадров
const TR = 0.16; // короткий мягкий переход-толчок
export const Film: React.FC<{ shots: Shot[]; end: number; dpr?: number; aa?: boolean }> = ({ shots, end, dpr, aa }) => {
  const f = useCurrentFrame(), t = f / 30, i0 = shots.findIndex((s) => t < s.b), i = i0 < 0 ? shots.length - 1 : i0, s = shots[i], prev = shots[i - 1], pl = [...shots.slice(0, i + 1)].reverse().find((q) => q.place !== undefined), jump = prev && (prev.set !== s.set || prev.lt !== s.lt), k = jump ? cl(t, s.a, s.a + TR) : 1;
  let clk = -1; if (pl && pl.clock !== undefined && pl.clock >= 0) clk = pl.clock + t - pl.a;
  return <AbsoluteFill style={{ background: "#1a1028" }}>
    <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
    <AbsoluteFill style={{ transform: `scale(${1.05 - 0.05 * k})`, opacity: 0.35 + 0.65 * k }}><View key={i} s={s} t={t} dpr={dpr} aa={aa} />{s.ov?.(t)}</AbsoluteFill>
    <AbsoluteFill style={{ background: s.lt === "night" || s.lt === "dark" ? "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(8,6,30,.55))" : "radial-gradient(ellipse at 50% 50%, transparent 62%, rgba(50,15,60,.30))", pointerEvents: "none" }} />
    {pl?.place && <div style={{ ...PILL, position: "absolute", left: 56, top: 50, padding: "10px 24px", zIndex: 2 }}><div style={{ fontSize: 27, letterSpacing: 1, color: "#ffd98a" }}>{pl.place}</div>{clk >= 0 && <div style={{ fontSize: 40, fontFamily: "'DejaVu Sans Mono', monospace" }}>{hms(clk)}</div>}</div>}
    <Pillows t={t} /><Subs t={t} /><Fade o={cl(t, end - 0.5, end - 0.05)} />
  </AbsoluteFill>;
};
export const Sound: React.FC<{ sfx: [string, number, number, number?][] }> = ({ sfx }) => <><Audio src={staticFile("metel/voice.mp3")} />{sfx.map(([file, t, v, d = 3]) => <Sequence key={file + t} from={Math.round(t * 30)} durationInFrames={Math.round(d * 30)} layout="none"><Audio src={staticFile(file.includes("/") ? file : "salary/sfx/" + file)} volume={v} /></Sequence>)}</>;
