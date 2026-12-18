// Лист персонажей «Древние люди»: кто есть и как двигаются (10 с). Всё плавно: эмоции и позы смешиваются.
import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, Img } from "remotion";
import { Caveman, CaveDefs, HERO, WOMAN, ELDER, KID, Meat, INK } from "./caveman";
import { faceAt, valAt, eio, ss, lerp, FACES } from "./anim";

const font = `@font-face{font-family:Montserrat;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");font-weight:100 900}`;

const Sky: React.FC<{ f: number }> = ({ f }) => <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
  {[0, 1, 2].map(i => { const cx = ((i * 700 + f * (0.6 + i * 0.2)) % 2400) - 240; return <g key={i} transform={`translate(${cx} ${90 + i * 70})`}><ellipse cx={-40} cy={-22} rx={50} ry={34} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={30} cy={-26} rx={56} ry={38} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={0} rx={110} ry={34} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={-40} cy={-18} rx={46} ry={28} fill="#fff" /><ellipse cx={30} cy={-22} rx={52} ry={32} fill="#fff" /><ellipse cx={0} cy={4} rx={104} ry={28} fill="#fff" /></g>; })}
</svg>;

export const CharSheet: React.FC = () => {
  const f = useCurrentFrame();
  const G = 985, X = [300, 760, 1200, 1620], S = 1.05;
  // Гоша: идёт, плавно тормозит, машет, видит что-то и пугается, успокаивается и смеётся
  const T0 = 0, T1 = 80;
  const wt = eio((f - T0) / (T1 - T0));
  const gx = lerp(-160, X[0], wt);
  const speed = Math.max(0, lerp(-160, X[0], eio((f + 1 - T0) / (T1 - T0))) - gx);
  const vmax = (X[0] + 160) / (T1 - T0) * 1.9;
  const stride = Math.min(1, speed / vmax * 1.25);
  const phase = (gx + 160) * Math.PI / (97 * S);
  const gFace = faceAt(f, [[0, "happy"], [92, "laugh"], [150, "shock"], [168, "scared"], [215, "neutral"], [232, "laugh"]], 12);
  const waveOn = valAt(f, [[0, 0], [88, 1], [140, 0]], 12);
  const scareOn = valAt(f, [[0, 0], [152, 1], [212, 0]], 8);
  const armR: [number, number] = [lerp(0.15, 2.7 + Math.sin(f * 0.32) * 0.3 * waveOn, waveOn) * (1 - scareOn) + 2.3 * scareOn, lerp(0.15, 0.35, waveOn) * (1 - scareOn) + 0.95 * scareOn];
  const armL: [number, number] = [lerp(0.12, 2.3, scareOn), lerp(0.15, 0.95, scareOn)];
  // испуг: короткий отскок назад и дрожь, потом выдох
  const jolt = Math.sin(ss((f - 150) / 10) * Math.PI) * (f > 150 && f < 160 ? 1 : 0);
  const shake = scareOn * Math.sin(f * 1.1) * 1.5;
  const relief = valAt(f, [[0, 0], [215, 1], [240, 0]], 12);
  // малыш прыгает: присед → прыжок → приземление с пружиной
  const jc = (f % 34) / 34;
  const jump = Math.max(0, Math.sin(jc * Math.PI * 1.15 - 0.15)) * 50;
  const squash = jump < 6 ? ss(1 - jump / 6) * 0.45 : 0;
  // дед: спит → медленно просыпается → задумался
  const eFace = faceAt(f, [[0, "sleep"], [165, "tired"], [205, "neutral"], [230, "think"]], 26);
  const headDrop = valAt(f, [[0, 0.16], [165, 0.04], [205, 0]], 24) + Math.sin(f / 22) * 0.02 * (f < 165 ? 1 : 0);
  // Ая жуёт, потом улыбается
  const chew = valAt(f, [[0, 1], [130, 0], [200, 1]], 16);
  const aFace = faceAt(f, [[0, "chew"], [130, "happy"], [200, "chew"]], 14);
  const meatUp = valAt(f, [[0, 1], [130, 0.35], [200, 1]], 18);
  const tag = (i: number, t: string, sub: string, a = 1) => <g key={i} transform={`translate(${X[i]} ${G + 40})`} opacity={a}>
    <rect x={-120} y={-28} width={240} height={68} rx={18} fill="#1d1b1a" opacity={0.78} />
    <text y={4} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={30} fill="#fff">{t}</text>
    <text y={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={600} fontSize={19} fill="#ffd77a">{sub}</text>
  </g>;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#5fb6f0, #bfe6ff 70%)" }}>
      <style>{font}</style>
      <Sky f={f} />
      <Img src={staticFile("anc/bg/camp_k.png")} style={{ position: "absolute", left: -20, top: -10, width: 1960, height: 1094, transform: `scale(${1 + f * 0.0002})` }} />
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
        <CaveDefs f={f} />
        <Caveman x={gx - jolt * 14 + shake} y={G} s={S} f={f} look={HERO} face={gFace} gaze={lerp(0, 1, scareOn)}
          pose={{ walk: phase, stride, armL, armR, lean: -jolt * 0.12 + relief * 0.05 + stride * 0.06, bob: -jolt * 10 + relief * 4, tilt: -jolt * 0.1 }} blinkOff={3} />
        <Caveman x={X[1]} y={G} s={S} f={f} look={WOMAN} face={aFace} chew={chew} pose={{ armR: [lerp(0.6, 2.05, meatUp) + Math.sin(f * 0.12) * 0.05, lerp(0.6, 1.5, meatUp)] }} holdR={<Meat />} blinkOff={37} gaze={-0.4} />
        <path d={`M ${X[2] - 75} ${G} Q ${X[2] - 80} ${G - 62} ${X[2] - 10} ${G - 66} Q ${X[2] + 60} ${G - 64} ${X[2] + 58} ${G} Z`} fill="#9b958c" stroke={INK} strokeWidth={5} />
        <Caveman x={X[2]} y={G - 4} s={S} f={f} look={ELDER} face={eFace} pose={{ sit: true, armL: [1.2, 0.5], armR: [1.2, 0.5], tilt: headDrop, lean: headDrop * 0.3 }} blinkOff={71} shadow={false} />
        <Caveman x={X[3]} y={G - jump} s={S} f={f} look={KID} face={FACES.laugh} pose={{ armL: [lerp(2.7, 1.2, squash * 2), 0.2], armR: [lerp(2.7, 1.2, squash * 2), 0.2], crouch: squash }} shadow={false} blinkOff={13} />
        <ellipse cx={X[3]} cy={G + 2} rx={50 - jump * 0.4} ry={8} fill="#000" opacity={0.16} />
        {tag(0, "Гоша", "главный герой", ss((f - 70) / 15))}{tag(1, "Ая", "собирательница")}{tag(2, "Дед Ух", "старейшина")}{tag(3, "Малыш Ко", "сын Гоши")}
      </svg>
    </AbsoluteFill>
  );
};

// Эмоции героя крупно: плавно перетекают одна в другую
export const ExprSheet: React.FC = () => {
  const f = useCurrentFrame();
  const seq: [string, string][] = [["neutral", "спокоен"], ["happy", "рад"], ["laugh", "смеётся"], ["think", "думает"], ["shock", "удивлён"], ["scared", "страшно"], ["sad", "грустит"], ["angry", "злится"], ["tired", "устал"], ["sleep", "спит"], ["happy", "рад"]];
  const step = 33;
  const keys = seq.map(([e], i) => [i * step, e] as [number, string]);
  const face = faceAt(f, keys, 14);
  const idx = Math.min(seq.length - 1, Math.floor(f / step));
  const la = ss((f - idx * step) / 10) * (1 - ss((f - idx * step - step + 8) / 8));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#5fb6f0, #bfe6ff 70%)" }}>
      <style>{font}</style>
      <Sky f={f} />
      <Img src={staticFile("anc/bg/camp_k.png")} style={{ position: "absolute", left: -500, top: -300, width: 1960 * 1.5, height: 1094 * 1.5, filter: "blur(5px)" }} />
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
        <CaveDefs f={f} />
        <Caveman x={960} y={1230} s={2.7} f={f} look={HERO} face={face} blinkOff={5} />
        <text x={960} y={120} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={64} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={la}>{seq[idx][1]}</text>
      </svg>
    </AbsoluteFill>
  );
};
