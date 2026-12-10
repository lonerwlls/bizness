// «Костанай пробует» — общие части: тайминги слов, субтитры внизу, строка времени, цветокоррекция, свет.
import React from "react";
import { AbsoluteFill, interpolate, Easing, random, staticFile } from "remotion";
import { VOICE } from "./voice";

export const FPS = 30, W = 1080, H = 1920;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const WT = (i: number) => Math.round(VOICE.words[i].t * FPS);
export const L = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
export const R = (s: string) => random(s);

export const Fonts: React.FC = () => (
  <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
);
// ---------- субтитры: слова по одному, главное — мятное ----------
const KEY = "#7CF5D0";
const OUT = Array.from({ length: 12 }).map((_, i) => `${(Math.cos((i / 12) * Math.PI * 2) * 4).toFixed(1)}px ${(Math.sin((i / 12) * Math.PI * 2) * 4).toFixed(1)}px 0 #120c14`).join(", ");
export const GROUPS: { w: number[]; key: number[] }[] = [
  { w: [0, 1, 2], key: [2] },
  { w: [3, 4, 5], key: [5] },
  { w: [6, 7], key: [7] },
  { w: [8], key: [8] },
  { w: [9, 10], key: [] },
  { w: [11, 12], key: [12] },
  { w: [13, 14, 15], key: [15] },
  { w: [16, 17], key: [17] },
  { w: [18], key: [18] },
  { w: [19], key: [] },
  { w: [20, 21, 22], key: [21] },
  { w: [23, 24], key: [24] },
  { w: [25, 26, 27], key: [27] },
  { w: [28, 29, 30], key: [28] },
  { w: [31, 32, 33], key: [32, 33] },
  { w: [34], key: [] },
  { w: [35, 36, 37], key: [35] },
  { w: [38, 39, 40, 41], key: [40] },
  { w: [42], key: [42] },
  { w: [43, 44], key: [43] },
  { w: [45], key: [45] },
  { w: [46], key: [46] },
  { w: [47, 48], key: [] },
  { w: [49, 50], key: [50] },
  { w: [51, 52], key: [52] },
  { w: [53, 54], key: [54] },
  { w: [55, 56], key: [] },
  { w: [57, 58], key: [58] },
  { w: [59], key: [59] },
  { w: [60], key: [60] },
  { w: [61, 62, 63], key: [63] },
  { w: [64, 65, 66, 67], key: [64] },
  { w: [68], key: [] },
  { w: [69, 70], key: [70] },
  { w: [71, 72], key: [71] },
  { w: [73, 74, 75], key: [74] },
  { w: [76, 77, 78], key: [78] },
  { w: [79, 80], key: [] },
  { w: [81, 82], key: [82] },
  { w: [83, 84], key: [84] },
  { w: [85, 86], key: [86] },
  { w: [87, 88, 89], key: [89] },
  { w: [90, 91], key: [91] },
  { w: [92, 93, 94], key: [94] },
  { w: [95, 96, 97], key: [97] },
  { w: [98, 99, 100], key: [100] },
  { w: [101, 102, 103], key: [103] },
];
export const Subs: React.FC<{ f: number; end: number }> = ({ f, end }) => {
  let gi = -1;
  GROUPS.forEach((gr, i) => { if (f >= WT(gr.w[0]) - 1) gi = i; });
  if (gi < 0) return null;
  const gr = GROUPS[gi];
  const endF = gi + 1 < GROUPS.length ? WT(GROUPS[gi + 1].w[0]) - 1 : end;
  if (f >= endF) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300 }}>
      <div style={{ width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 30px" }}>
        {gr.w.map((i) => {
          const a = f - (WT(i) - 1);
          if (a < 0) return null;
          const sc = interpolate(a, [0, 3, 6], [0.6, 1.12, 1], clamp);
          const isKey = gr.key.includes(i);
          return (
            <span key={i} style={{
              display: "inline-block", transform: `scale(${sc}) translateY(${interpolate(a, [0, 4], [14, 0], clamp)}px)`,
              fontFamily: "Montserrat, Arial", fontWeight: 900, fontSize: 92, lineHeight: 1.05, textTransform: "uppercase",
              color: isKey ? KEY : "#fff6ea",
              textShadow: `${OUT}, 0 8px 0 rgba(10,6,12,0.6), 0 0 26px rgba(0,0,0,0.65)${isKey ? `, 0 0 34px ${KEY}66` : ""}`,
            }}>{VOICE.words[i].w.replace(/[«».,!?]/g, "")}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- строка «ГОД · МЕСТО» + бегущее время ----------
export const Hud: React.FC<{ f: number; year: string; place: string; start: number }> = ({ f, year, place, start }) => {
  const sec = start + Math.floor(f / FPS);
  const t = `${String(Math.floor(sec / 3600) % 24).padStart(2, "0")}:${String(Math.floor(sec / 60) % 60).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <circle cx={52} cy={76} r={8} fill={KEY} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 10))} />
      <text x={72} y={85} fontFamily="Menlo, monospace" fontSize={26} fill="#cfe8e0" letterSpacing={4} opacity={0.85}>{year} · {place}</text>
      <text x={1030} y={86} textAnchor="end" fontFamily="Menlo, monospace" fontSize={34} fill="#f4ece0" letterSpacing={3} opacity={0.9}>{t}</text>
    </svg>
  );
};

export const Grade: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,70,120,0.3) 0%, rgba(30,40,80,0.08) 50%, rgba(120,70,30,0.25) 100%)", mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 46%, rgba(0,0,0,0) 45%, rgba(4,4,10,0.75) 100%)" }} />
    <AbsoluteFill style={{ opacity: 0.13, mixBlendMode: "overlay" }}>
      <svg width={W} height={H}><filter id="ggr"><feTurbulence type="fractalNoise" baseFrequency="0.9" seed={f % 12} numOctaves={2} /></filter><rect width={W} height={H} filter="url(#ggr)" /></svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** свет в координатах сцены: темнота вне источника + тёплые/холодные пятна */
export const StageLight: React.FC<{ w: number; h: number; hole: { x: number; y: number; r: number }; dark: number; warm?: { x: number; y: number; r: number; o: number }[]; cold?: { x: number; y: number; r: number; o: number }[] }> = ({ w, h, hole, dark, warm = [], cold = [] }) => (
  <>
    <div style={{ position: "absolute", left: -600, top: -600, width: w + 1200, height: h + 1200, background: `radial-gradient(circle ${hole.r}px at ${hole.x + 600}px ${hole.y + 600}px, rgba(7,9,20,0) 0%, rgba(7,9,20,${dark * 0.45}) 55%, rgba(7,9,20,${dark}) 100%)`, mixBlendMode: "multiply" }} />
    {warm.map((l, i) => <div key={"w" + i} style={{ position: "absolute", left: -600, top: -600, width: w + 1200, height: h + 1200, background: `radial-gradient(circle ${l.r}px at ${l.x + 600}px ${l.y + 600}px, rgba(255,160,70,${l.o}) 0%, rgba(255,160,70,0) 100%)`, mixBlendMode: "screen" }} />)}
    {cold.map((l, i) => <div key={"c" + i} style={{ position: "absolute", left: -600, top: -600, width: w + 1200, height: h + 1200, background: `radial-gradient(circle ${l.r}px at ${l.x + 600}px ${l.y + 600}px, rgba(90,122,216,${l.o}) 0%, rgba(90,122,216,0) 100%)`, mixBlendMode: "screen" }} />)}
  </>
);
export const blinkAt = (g: number, at: number[]) => {
  for (const a of at) { const k = g - a; if (k >= 0 && k < 5) return [0.5, 1, 1, 0.6, 0.2][k]; }
  return 0;
};
export const talk = (g: number, on: boolean, amp = 0.55) => (on ? Math.max(0, Math.abs(Math.sin(g * 0.85) * Math.sin(g * 0.33 + 1.3)) * amp - 0.05) : 0);
