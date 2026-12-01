// Лист «новый герой» в тёмном стиле: 3 кадра (сверхкрупно / по пояс / в пятне света).
import React from "react";
import { AbsoluteFill } from "remotion";
import { AnimeChar } from "../esport/anime";
import { DarkBg, Film, Hud, HERO_D, Fonts, ACC } from "./dark";

const Panel: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <div style={{ position: "absolute", left: k * 1080, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>{children}</div>
);
export const LookSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Fonts />
    <Panel k={0}>
      <DarkBg acc="teal" y={30} k={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <AnimeChar id="a" look={HERO_D} x={540} y={760} s={3.2} t={40} expr="sad" gaze={[0, 0.2]} rim="#9aa0c8" rimW={3} />
      </svg>
      <Film f={0} /><Hud chapter="ГЛАВА 00 · ПРЕДСТАВЬ" time="--:--:--" />
    </Panel>
    <Panel k={1}>
      <DarkBg acc="teal" y={35} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <text x={540} y={1000} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={900} fill="#ffffff" opacity={0.04}>16</text>
        <AnimeChar id="b" look={HERO_D} x={540} y={720} s={1.3} t={40} expr="tired" gaze={[0, 0.3]} rim="#7a80b0" rimW={3} />
      </svg>
      <Film f={0} /><Hud chapter="ГЛАВА 01 · КОМНАТА · 16 ЛЕТ" time="23:41:07" />
    </Panel>
    <Panel k={2}>
      <DarkBg acc="gold" y={52} k={0.12} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <polygon points="470,300 610,300 900,1500 180,1500" fill="#ffe0a0" opacity={0.10} style={{ filter: "blur(10px)" }} />
        <ellipse cx={540} cy={1500} rx={330} ry={60} fill="#ffe0a0" opacity={0.12} />
        <rect x={500} y={240} width={80} height={30} rx={8} fill="#ffe9b0" />
        <AnimeChar id="c" look={HERO_D} x={540} y={760} s={0.42} t={40} expr="neutral" legs={{ ph: 0, mode: "stand" }} gaze={[0, 0.4]} headDown={0.6} rim={ACC.gold} rimW={3} />
      </svg>
      <Film f={0} /><Hud chapter="ГЛАВА 02 · ПОДЪЕЗД" time="07:02:13" acc="gold" />
    </Panel>
  </AbsoluteFill>
);
