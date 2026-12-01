// Стиль «тёмная драма» (по залетевшему ролику пользователя, 1.12.2026): тёмная приглушённая палитра + один цвет-акцент,
// пятна света, сильная виньетка, зерно, строка «ГЛАВА · МЕСТО» и бегущее время сверху.
import React from "react";
import { AbsoluteFill, random, staticFile } from "remotion";
import type { Look } from "../esport/anime";

export const W = 1080, H = 1920;
export const ACC = { teal: "#3fe0b0", red: "#ff4a5a", green: "#4ae08a", gold: "#ffc24a", blue: "#5aa8ff" } as const;
export type Acc = keyof typeof ACC;

// новый герой: бледный, тёмная толстовка, чёлка, синяки под глазами
export const HERO_D: Look = {
  skin: "#d9d6e6", skinSh: "#a7a2c2", hair: "#16131c", hairSh: "#07060a", hairStyle: "emo",
  top: "#24222c", topSh: "#141218", hood: true, iris: "#3a3448", bags: true,
  pants: "#1c1a22", pantsSh: "#0c0b10", shoe: "#e8e6ee",
};
export const MOM_D: Look = {
  skin: "#d6cfd8", skinSh: "#a89cae", hair: "#3a2a28", hairSh: "#1c1210", hairStyle: "long",
  top: "#5a4a6a", topSh: "#3a2e48", iris: "#3a2a28", adult: true, bags: true,
};

export const Fonts: React.FC = () => (
  <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
);
/** тёмный фон с пятном света */
export const DarkBg: React.FC<{ acc?: Acc; x?: number; y?: number; k?: number }> = ({ acc, x = 50, y = 40, k = 0.22 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "#0b0a10" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at ${x}% ${y}%, rgba(150,150,190,${k}) 0%, rgba(0,0,0,0) 70%)` }} />
    {acc ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 100%, ${ACC[acc]}22 0%, rgba(0,0,0,0) 70%)` }} /> : null}
  </AbsoluteFill>
);
/** общая «плёнка» поверх: виньетка, зерно, лёгкое затемнение */
export const Film: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.78) 100%)" }} />
    <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: "overlay" }}>
      <svg width={W} height={H}><filter id="grD"><feTurbulence type="fractalNoise" baseFrequency="0.85" seed={f % 9} numOctaves={2} /></filter><rect width={W} height={H} filter="url(#grD)" /></svg>
    </AbsoluteFill>
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {Array.from({ length: 24 }).map((_, i) => {
        const x = (random("px" + i) * W + f * 0.4) % W, y = (random("py" + i) * H - f * (0.5 + random("pv" + i)) + H * 9) % H;
        return <circle key={i} cx={x} cy={y} r={1.5 + random("pr" + i) * 2.5} fill="#fff" opacity={0.08 + 0.1 * random("po" + i)} />;
      })}
    </svg>
  </AbsoluteFill>
);
/** строка сверху: «ГЛАВА 01 · КОМНАТА · 16 ЛЕТ» + бегущее время */
export const Hud: React.FC<{ chapter: string; time: string; acc?: Acc }> = ({ chapter, time, acc = "teal" }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    <circle cx={46} cy={58} r={7} fill={ACC[acc]} />
    <text x={64} y={66} fontFamily="Menlo, monospace" fontSize={24} fill="#8a88a0" letterSpacing={3}>{chapter}</text>
    <text x={1034} y={66} textAnchor="end" fontFamily="Menlo, monospace" fontSize={28} fill="#c8c6d8" letterSpacing={2}>{time}</text>
  </svg>
);
export const clock = (start: number, f: number) => {
  const s = Math.floor(start + f / 30);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
};
