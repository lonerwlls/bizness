// Тёплый ностальгический стиль («Ты остался дома один», 2.12.2026): тёплая палитра, жёлтый свет ламп, мягкое плёночное
// зерно и виньетка, строка «ВЕЧЕР · КВАРТИРА · 7 ЛЕТ» с часами — светлее и мягче, чем в «тёмной драме».
import React from "react";
import { AbsoluteFill, random, staticFile } from "remotion";
import type { Look } from "../esport/anime";

export const W = 1080, H = 1920;
export const WARM = { lamp: "#ffd58a", sun: "#ffb06a", rose: "#e8908a", teal: "#7ac8b8", night: "#3a4a7a", cream: "#f6e6c8" };
export const INK = "#2a1a14";

// ребёнок 7 лет: круглое лицо, вихор, полосатый свитер
export const KID: Look = {
  skin: "#f6d2b0", skinSh: "#e0aa88", hair: "#6a3a22", hairSh: "#3e2012", hairStyle: "short",
  top: "#e07a4a", topSh: "#b8583a", iris: "#5a3a22", pants: "#3a4a7a", pantsSh: "#24305a", shoe: "#f0e8dc",
};
// мама (молодая, 2000-е)
export const MOMW: Look = {
  skin: "#f4ccac", skinSh: "#dca486", hair: "#5a2a1c", hairSh: "#341610", hairStyle: "long",
  top: "#c8405a", topSh: "#962a42", iris: "#4a2a1a", adult: true, pants: "#2a2a3a", pantsSh: "#16161e", shoe: "#2a1a14",
};
export const MOM_OLD: Look = { ...MOMW, hair: "#9a8a84", hairSh: "#6a5e58", top: "#7a6a8a", topSh: "#5a4a68", skin: "#ecc8aa", skinSh: "#cca088" };

export const Fonts: React.FC = () => (
  <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
);
export const WarmBg: React.FC<{ c?: string }> = ({ c = "#3a2418" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 45%, ${c} 0%, #140a08 100%)` }} />
);
/** плёнка: тёплая виньетка, зерно, пылинки в свете */
export const WarmFilm: React.FC<{ f: number; night?: number }> = ({ f, night = 0 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: `rgba(40,60,140,${0.18 * night})`, mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 72% 62% at 50% 45%, rgba(0,0,0,0) 50%, rgba(30,12,6,0.6) 100%)" }} />
    <AbsoluteFill style={{ background: "rgba(255,190,120,0.06)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ opacity: 0.1, mixBlendMode: "overlay" }}>
      <svg width={W} height={H}><filter id="grW"><feTurbulence type="fractalNoise" baseFrequency="0.8" seed={f % 9} numOctaves={2} /></filter><rect width={W} height={H} filter="url(#grW)" /></svg>
    </AbsoluteFill>
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {Array.from({ length: 22 }).map((_, i) => {
        const x = (random("wx" + i) * W + f * 0.3) % W, y = (random("wy" + i) * H - f * (0.3 + random("wv" + i) * 0.5) + H * 9) % H;
        return <circle key={i} cx={x} cy={y} r={2 + random("wr" + i) * 2.5} fill="#ffe8c0" opacity={0.12 + 0.12 * random("wo" + i)} />;
      })}
    </svg>
  </AbsoluteFill>
);
export const WarmHud: React.FC<{ chapter: string; time: string }> = ({ chapter, time }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    <circle cx={46} cy={58} r={7} fill={WARM.lamp} />
    <text x={64} y={66} fontFamily="Menlo, monospace" fontSize={24} fill="#d8c0a0" letterSpacing={3} opacity={0.8}>{chapter}</text>
    <text x={1034} y={66} textAnchor="end" fontFamily="Menlo, monospace" fontSize={28} fill="#f6e6c8" letterSpacing={2} opacity={0.85}>{time}</text>
  </svg>
);
export const hm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(Math.floor(min % 60)).padStart(2, "0")}`;
