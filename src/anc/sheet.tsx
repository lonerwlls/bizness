// Лист персонажей «Древние люди»: кто есть и как двигаются (10 с).
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing, staticFile, Img } from "remotion";
import { Caveman, CaveDefs, HERO, WOMAN, ELDER, KID, Spear, Meat, Expr, INK } from "./caveman";

const font = `@font-face{font-family:Montserrat;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");font-weight:100 900}`;
const c = (v: number, a: number, b: number) => interpolate(v, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

export const CharSheet: React.FC = () => {
  const f = useCurrentFrame();
  // Гоша: входит слева, останавливается, машет, пугается, смеётся
  const walkT = c(f, 0, 75);
  const gx = interpolate(walkT, [0, 1], [-160, 300]);
  const walking = f < 75;
  const wave = f >= 80 && f < 140;
  const scared = f >= 140 && f < 200;
  const gExpr: Expr = walking ? "happy" : wave ? "laugh" : scared ? "shock" : "happy";
  const gPose = walking ? { walk: f * 0.28 } : wave ? { armR: [2.6 + Math.sin(f * 0.4) * 0.35, 0.4] as [number, number] } : scared ? { armL: [2.2, 0.9] as [number, number], armR: [2.2, 0.9] as [number, number], bob: Math.sin(f * 1.3) * 2 } : {};
  // малыш прыгает
  const jump = Math.abs(Math.sin(f * 0.16)) * 46;
  const G = 985, X = [300, 760, 1200, 1620];
  const tag = (i: number, t: string, sub: string) => <g key={i} transform={`translate(${X[i]} ${G + 40})`}>
    <rect x={-120} y={-28} width={240} height={68} rx={18} fill="#1d1b1a" opacity={0.78} />
    <text y={4} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={30} fill="#fff">{t}</text>
    <text y={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={600} fontSize={19} fill="#ffd77a">{sub}</text>
  </g>;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#5fb6f0, #bfe6ff 70%)" }}>
      <style>{font}</style>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
        {[0, 1, 2].map(i => { const cx = ((i * 700 + f * (0.6 + i * 0.2)) % 2400) - 240; return <g key={i} transform={`translate(${cx} ${90 + i * 70})`} opacity={0.95}><ellipse cx={0} cy={0} rx={110} ry={34} fill="#fff" stroke="#1d1b1a" strokeWidth={4} /><ellipse cx={-40} cy={-22} rx={50} ry={34} fill="#fff" stroke="#1d1b1a" strokeWidth={4} /><ellipse cx={30} cy={-26} rx={56} ry={38} fill="#fff" /><ellipse cx={0} cy={4} rx={104} ry={28} fill="#fff" /></g>; })}
      </svg>
      <Img src={staticFile("anc/bg/camp_k.png")} style={{ position: "absolute", left: -20, top: -10, width: 1960, height: 1094, transform: `scale(${1 + f * 0.0002})` }} />
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
        <CaveDefs f={f} />
        <Caveman x={gx} y={G} s={1.05} f={f} look={HERO} expr={gExpr} pose={f >= 200 ? { armR: [0.45, 0.25] } : gPose} holdR={f >= 200 ? <Spear /> : undefined} gaze={scared ? 1 : 0} />
        <Caveman x={X[1]} y={G} s={1.05} f={f} look={WOMAN} expr={f % 150 < 90 ? "chew" : "happy"} pose={{ armR: [2.0 + Math.sin(f * 0.25) * 0.15, 1.5] }} holdR={<Meat />} blinkOff={37} gaze={-0.5} />
        <path d={`M ${X[2] - 75} ${G} Q ${X[2] - 80} ${G - 62} ${X[2] - 10} ${G - 66} Q ${X[2] + 60} ${G - 64} ${X[2] + 58} ${G} Z`} fill="#9b958c" stroke="#1d1b1a" strokeWidth={5} />
        <Caveman x={X[2]} y={G - 4} s={1.05} f={f} look={ELDER} expr={f < 170 ? "sleep" : "think"} pose={{ sit: true, armL: [0.5, 0.9], armR: [0.5, 0.9], tilt: f < 170 ? 0.12 : 0 }} blinkOff={71} shadow={false} />
        <Caveman x={X[3]} y={G - jump} s={1.05} f={f} look={KID} expr="laugh" pose={{ armL: [2.7, 0.2], armR: [2.7, 0.2], crouch: jump < 8 ? 0.4 : 0 }} shadow={false} blinkOff={13} />
        <ellipse cx={X[3]} cy={G + 2} rx={50 - jump * 0.4} ry={8} fill="#000" opacity={0.16} />
        {f > 82 && tag(0, "Гоша", "главный герой")}{tag(1, "Ая", "собирательница")}{tag(2, "Дед Ух", "старейшина")}{tag(3, "Малыш Ко", "сын Гоши")}
      </svg>
    </AbsoluteFill>
  );
};

// Все эмоции героя
export const ExprSheet: React.FC = () => {
  const f = useCurrentFrame();
  const ex: Expr[] = ["neutral", "happy", "laugh", "shock", "scared", "sad", "angry", "think", "tired", "sleep"];
  const ru = ["спокоен", "рад", "смеётся", "шок", "страх", "грусть", "злость", "думает", "устал", "спит"];
  return (
    <AbsoluteFill style={{ background: "#f4e7c9" }}>
      <style>{font}</style>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <CaveDefs f={f} />
        {ex.map((e, i) => { const x = 210 + (i % 5) * 375, y = i < 5 ? 470 : 990; return <g key={e}>
          <Caveman x={x} y={y} s={1.05} f={f} look={HERO} expr={e} shadow={false} blinkOff={i * 17} />
          <text x={x} y={y - 410} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} fill={INK}>{ru[i]}</text>
        </g>; })}
      </svg>
    </AbsoluteFill>
  );
};
