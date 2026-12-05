// «Бабушкины блины» — отдельные кадры: спальня, пёрышко с маслом, сгущёнка, телефон, дверь, «ты переворачиваешь блин».
import React from "react";
import { AbsoluteFill, interpolate, Easing } from "remotion";
import { GripHand } from "../charstyle/hands/GripHand";
import { YOUNG, OLD } from "../charstyle/hands/skin";
import { BoyPortrait } from "../charstyle/Family";
import { GrannyBody, Figure, GRANNY_FOOT } from "../charstyle/Bodies";
import { WT, L, R, clamp, blinkAt, talk } from "./common";
import { Defs, Pancake, Crumpled, Stack, Pan } from "./props";

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
);
const Light: React.FC<{ x: number; y: number; r: number; dark: number; warm?: string }> = ({ x, y, r, dark, warm }) => {
  const box: React.CSSProperties = { position: "absolute", left: -1500, top: -1500, width: 4080, height: 4920 };
  return (
    <>
      <div style={{ ...box, background: `radial-gradient(circle ${r}px at ${x + 1500}px ${y + 1500}px, rgba(7,9,20,0) 0%, rgba(7,9,20,${dark * 0.5}) 60%, rgba(7,9,20,${dark}) 100%)`, mixBlendMode: "multiply" }} />
      {warm && <div style={{ ...box, background: `radial-gradient(circle ${r * 0.8}px at ${x + 1500}px ${y + 1500}px, ${warm} 0%, rgba(0,0,0,0) 100%)`, mixBlendMode: "screen" }} />}
    </>
  );
};
const Cam: React.FC<{ cx: number; cy: number; z: number; children: React.ReactNode; blur?: number }> = ({ cx, cy, z, children, blur = 0 }) => (
  <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${540 - cx * z}px, ${960 - cy * z}px) scale(${z})`, filter: blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : undefined }}>{children}</AbsoluteFill>
);
type K4 = [number, number, number, number];
const camAt = (keys: K4[], g: number) => {
  let i = 0; while (i < keys.length - 2 && g > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1];
  const t = interpolate(g, [a[0], b[0]], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const c = { cx: a[1] + (b[1] - a[1]) * t, cy: a[2] + (b[2] - a[2]) * t, z: a[3] + (b[3] - a[3]) * t };
  const t2 = interpolate(g - 1, [a[0], b[0]], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const blur = Math.min(18, Math.hypot((b[1] - a[1]) * (t - t2), (b[2] - a[2]) * (t - t2)) * c.z / 9);
  return { ...c, blur };
};
const SLEEVE_Y: [string, string, string] = ["#3c4452", "#1e232c", "#6a7486"];
const SLEEVE_G: [string, string, string] = ["#8a5a6a", "#5a3442", "#c08a9a"]; // бабушкина кофта
const K = 1080 / 940;
const Place: React.FC<{ x: number; y: number; s: number; children: React.ReactNode }> = ({ x, y, s, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${(540 - 70) * K}px ${(1000 - 190) * K}px`, transform: `translate(${x - (540 - 70) * K}px, ${y - (1000 - 190) * K}px) scale(${s})` }}>{children}</div>
);

// ================== A. СПАЛЬНЯ: просыпаешься от запаха ==================
export const BedroomShot: React.FC<{ g: number }> = ({ g }) => {
  const wake = WT(3), sniff = WT(6), up0 = WT(7) + 4;
  const blink = g < wake + 2 ? 1 : g < wake + 6 ? interpolate(g, [wake + 2, wake + 6], [1, 0], clamp) : blinkAt(g, [sniff + 20]);
  const rise = L(g, up0, up0 + 16, 0, 1, Easing.out(Easing.cubic));
  const HX = 520, HY = 1060 - rise * 120;
  const z = interpolate(g, [0, wake, up0, 170], [1.5, 1.62, 1.62, 1.3], clamp);
  const cy = interpolate(g, [0, up0, 170], [1080, 1080, 1060], clamp);
  return (
    <AbsoluteFill style={{ background: "#0c0806" }}>
      <Cam cx={540} cy={cy} z={z}>
        <Svg>
          <Defs />
          <rect x={-400} y={-300} width={1900} height={1800} fill="#5a4a3a" />
          {/* ковёр на стене */}
          <rect x={80} y={380} width={900} height={620} rx={10} fill="#7a1e24" />
          <rect x={120} y={420} width={820} height={540} fill="none" stroke="#d8a040" strokeWidth={14} />
          {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M ${530},${450 + i * 20} L ${880 - i * 40},690 L 530,${930 - i * 20} L ${180 + i * 40},690 Z`} fill="none" stroke={["#1e2a5a", "#d8a040", "#e8dcc0", "#2a6a4a", "#d8a040"][i]} strokeWidth={10} />)}
          {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={150 + (i % 8) * 108} cy={i < 8 ? 450 : 930} r={10} fill="#e8dcc0" />)}
          {/* луч из приоткрытой двери справа */}
          <path d="M 1080,300 L 1300,300 L 1300,1600 L 1080,1600 Z" fill="#ffd89a" opacity={0.6} />
          <path d="M 1080,300 L 1080,1600 L 600,1700 L 760,500 Z" fill="#ffe0a8" opacity={0.12} filter="url(#bs24)" />
          {/* кровать */}
          <rect x={150} y={980} width={760} height={600} fill="#c8c0b4" />
          <path d="M 330,1020 C 320,970 360,940 520,938 C 680,940 720,970 710,1020 C 720,1090 680,1130 520,1132 C 360,1130 320,1090 330,1020 Z" fill="#f2ece2" stroke="#8a8278" strokeWidth={4} />
        </Svg>
        <Place x={HX} y={HY} s={0.21}>
          <BoyPortrait blink={blink} look={g > sniff - 10 ? 0.6 : 0} smile={interpolate(g, [sniff, sniff + 14], [0.1, 0.75], clamp)} mouth={g > sniff + 4 && g < sniff + 10 ? 0.3 : 0} frame={g} />
        </Place>
        <Svg>
          {/* одеяло: сползает, когда садится */}
          <path d={`M 160,${1120 + rise * 80} C 380,${1090 + rise * 70} 660,${1090 + rise * 70} 900,${1120 + rise * 80} L 940,1700 L 120,1700 Z`} fill="#3a5a9a" stroke="#1a1018" strokeWidth={4} />
          {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={240 + i * 120} cy={1300 + (i % 2) * 120} r={30} fill="#e8dcc0" opacity={0.5} />)}
          <path d={`M 160,${1120 + rise * 80} C 380,${1090 + rise * 70} 660,${1090 + rise * 70} 900,${1120 + rise * 80}`} stroke="#f0e6d8" strokeWidth={22} fill="none" />
          {/* запах блинов: струйки из двери к носу */}
          {[0, 1, 2].map((i) => {
            const k = L(g, 20 + i * 14, 120 + i * 10, 0, 1, Easing.linear);
            const x0 = 1100, x1 = HX + 40, y1 = HY - 60 + i * 20;
            const pts = Array.from({ length: 10 }).map((_, j) => {
              const t = j / 9 * k;
              return `${x0 + (x1 - x0) * t},${700 + (y1 - 700) * t + Math.sin(t * 9 + g / 10 + i) * 26}`;
            }).join(" L ");
            return <path key={i} d={`M ${pts}`} stroke="#fff2d0" strokeWidth={18 - i * 3} fill="none" opacity={0.28 * (1 - L(g, 150, 168))} filter="url(#bs4)" strokeLinecap="round" />;
          })}
        </Svg>
        <Light x={900} y={900} r={1100} dark={0.6} warm="rgba(255,190,110,0.25)" />
      </Cam>
    </AbsoluteFill>
  );
};

// ================== C. ПЁРЫШКО С МАСЛОМ ==================
const Feather: React.FC = () => (
  <g>
    {/* пучок гусиных перьев, перевязанный ниткой; низ — веер */}
    {[-60, -30, 0, 30, 60].map((a, i) => <path key={i} d={`M ${a * 0.6},-120 C ${a * 1.5},120 ${a * 2.6},300 ${a * 3.2},430 C ${a * 3.2 + 30},380 ${a * 2.2 + 40},200 ${a * 0.6 + 20},-120 Z`} fill={i % 2 ? "#f6f2ea" : "#e8e2d6"} stroke="#b8b0a2" strokeWidth={2} />)}
    {[-60, -30, 0, 30, 60].map((a, i) => <path key={"q" + i} d={`M ${a * 0.6},-140 L ${a * 3.2},430`} stroke="#c8c0b0" strokeWidth={4} />)}
    <rect x={-90} y={-170} width={180} height={60} rx={20} fill="#efe8dc" />
    <path d="M -90,-150 L 90,-150 M -90,-132 L 90,-132" stroke="#c8302a" strokeWidth={6} />
    <path d="M -40,300 C 0,360 60,380 120,420" stroke="#f0c040" strokeWidth={10} opacity={0.5} fill="none" />
  </g>
);
export const FeatherShot: React.FC<{ g: number }> = ({ g }) => {
  const t0 = WT(26);
  const dip = L(g, t0 + 2, t0 + 14), lift = L(g, t0 + 18, t0 + 30), stroke = L(g, t0 + 34, t0 + 70, 0, 1, Easing.inOut(Easing.sin));
  // кисть: над миской → в масло → к блину → мазок слева направо
  const bowl: [number, number] = [820, 980], start: [number, number] = [330, 1180], end: [number, number] = [740, 1170];
  let hx: number, hy: number;
  if (lift <= 0) { hx = bowl[0] + 40; hy = bowl[1] - 380 + dip * 140; }
  else if (stroke <= 0) { hx = bowl[0] + 40 + (start[0] - bowl[0] - 40) * lift; hy = bowl[1] - 240 + (start[1] - 330 - bowl[1] + 240) * lift - Math.sin(lift * Math.PI) * 90; }
  else { hx = start[0] + (end[0] - start[0]) * stroke; hy = start[1] - 330 + Math.sin(stroke * Math.PI) * 10; }
  const z = interpolate(g, [t0, t0 + 90], [1.05, 1.15], clamp);
  return (
    <AbsoluteFill style={{ background: "#1a120c" }}>
      <Cam cx={560} cy={1080} z={z}>
        <Svg>
          <Defs />
          <rect x={-300} y={-200} width={1700} height={2400} fill="url(#bCheck)" />
          <rect x={-300} y={-200} width={1700} height={2400} fill="#000" opacity={0.25} />
          {/* миска с растопленным маслом */}
          <ellipse cx={bowl[0]} cy={bowl[1] + 10} rx={170} ry={60} fill="#000" opacity={0.35} filter="url(#bs10)" />
          <ellipse cx={bowl[0]} cy={bowl[1]} rx={160} ry={56} fill="#e8e2d6" stroke="#5a5448" strokeWidth={4} />
          <ellipse cx={bowl[0]} cy={bowl[1] - 4} rx={130} ry={40} fill="#f0c040" />
          <ellipse cx={bowl[0] - 30} cy={bowl[1] - 14} rx={50} ry={10} fill="#fff6c0" opacity={0.7} />
          {dip > 0.9 && lift < 0.3 && <ellipse cx={bowl[0] + 40} cy={bowl[1] - 6} rx={60 * dip} ry={14 * dip} fill="none" stroke="#fff6c0" strokeWidth={4} opacity={0.6} />}
          {/* стопка блинов */}
          <g transform="translate(540 1260) scale(2.6)"><Stack x={0} y={0} n={6} f={g} s={1} /></g>
          {/* масляный след за пёрышком */}
          {stroke > 0 && <path d={`M ${start[0] - 30},${1158} L ${start[0] - 30 + (end[0] - start[0] + 60) * stroke},${1150}`} stroke="#fff4b0" strokeWidth={46} opacity={0.4} strokeLinecap="round" filter="url(#bs4)" />}
          {/* рука бабушки с пёрышком */}
          <g transform={`translate(${hx} ${hy}) rotate(${-8 + stroke * 10}) scale(0.62)`}>
            <GripHand uid="fh" side={-1} pal={OLD} layer="back" frame={g} arm="side" sleeve={SLEEVE_G} />
            <Feather />
            <GripHand uid="fh" side={-1} pal={OLD} layer="front" frame={g} arm="side" sleeve={SLEEVE_G} />
          </g>
        </Svg>
        <Light x={540} y={1100} r={1100} dark={0.5} warm="rgba(255,190,110,0.2)" />
      </Cam>
    </AbsoluteFill>
  );
};

// ================== E. ГОРЯЧИЙ БЛИН, ХРУСТЯЩИЙ КРАЙ, СГУЩЁНКА ==================
const Can: React.FC<{ holes?: boolean }> = ({ holes }) => (
  <g>
    <rect x={-120} y={-190} width={240} height={380} rx={12} fill="url(#bChrome)" />
    <rect x={-120} y={-150} width={240} height={300} fill="#2a5ab0" />
    <rect x={-120} y={-40} width={240} height={110} fill="#f4f0e6" />
    <text x={0} y={18} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={30} fill="#2a5ab0">МОЛОКО</text>
    <text x={0} y={52} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={700} fontSize={18} fill="#2a5ab0">СГУЩЁННОЕ</text>
    <path d="M -120,-100 L 120,-100" stroke="#f4f0e6" strokeWidth={8} />
    <ellipse cx={0} cy={-190} rx={120} ry={34} fill="#d8dade" stroke="#8a8c92" strokeWidth={4} />
    {holes && <><path d="M -50,-196 l 22,-8 l -6,18 Z" fill="#1a1a1a" /><path d="M 40,-184 l 22,-8 l -6,18 Z" fill="#1a1a1a" /></>}
  </g>
);
export const MilkShot: React.FC<{ g: number }> = ({ g }) => {
  const hot = WT(46), edge = WT(50), milk = WT(53), knife = WT(56);
  const keys: K4[] = [[hot, 540, 1150, 1.2], [edge - 4, 540, 1150, 1.3], [edge + 8, 820, 1150, 2.1], [milk - 4, 820, 1150, 2.15], [milk + 8, 640, 900, 1.25], [WT(58), 600, 980, 1.3]];
  const c = camAt(keys, g);
  const grip = L(g, milk + 4, milk + 16), tilt = L(g, knife + 6, knife + 20, 0, 1, Easing.inOut(Easing.quad));
  const pour = L(g, knife + 14, knife + 30);
  const canX = 820 - tilt * 140, canY = 760 - tilt * 60;
  return (
    <AbsoluteFill style={{ background: "#1a120c" }}>
      <Cam cx={c.cx} cy={c.cy} z={c.z} blur={c.blur}>
        <Svg>
          <Defs />
          <rect x={-300} y={-200} width={1700} height={2400} fill="url(#bCheck)" />
          <rect x={-300} y={-200} width={1700} height={2400} fill="#000" opacity={0.22} />
          {/* тарелка с горячим блином, сложенным вчетверо */}
          <ellipse cx={540} cy={1170} rx={360} ry={130} fill="#000" opacity={0.3} filter="url(#bs10)" />
          <ellipse cx={540} cy={1150} rx={350} ry={124} fill="#f4efe4" stroke="#6a6458" strokeWidth={4} />
          <ellipse cx={540} cy={1146} rx={270} ry={90} fill="#e0d8c8" />
          <Pancake x={540} y={1130} rx={300} ry={100} k="hot" shine={1} />
          {/* хрустящий кружевной край */}
          {Array.from({ length: 22 }).map((_, i) => {
            const a = -0.7 + i * 0.07;
            return <circle key={i} cx={540 + Math.cos(a) * 296} cy={1130 + Math.sin(a) * 98} r={9 + R("lc" + i) * 7} fill="#6a3410" opacity={0.75} />;
          })}
          <path d="M 790,1060 Q 850,1120 820,1200" stroke="#fff0b0" strokeWidth={10} opacity={0.35 * L(g, edge, edge + 10)} fill="none" filter="url(#bs4)" />
          {/* сгущёнка на блине */}
          {pour > 0 && <path d={`M 470,1120 C 520,${1100 - pour * 10} 580,${1110} ${470 + pour * 170},${1124}`} stroke="#fbf4e2" strokeWidth={30 + pour * 20} fill="none" strokeLinecap="round" />}
          {pour > 0 && pour < 1 && <path d={`M ${canX - 100},${canY - 150} C ${canX - 140},${canY + 50} 500,1000 490,1112`} stroke="#fbf4e2" strokeWidth={16} fill="none" strokeLinecap="round" />}
          {/* пар */}
          {[0, 1, 2, 3].map((i) => {
            const ph = (g * 1.3 + i * 26) % 100;
            return <path key={i} d={`M ${380 + i * 100},${1040 - ph * 2} q 26,-50 0,-100 q -26,-50 0,-100`} stroke="#fff" strokeWidth={22} fill="none" opacity={0.25 * (1 - ph / 100) * (1 - pour * 0.5)} filter="url(#bs10)" />;
          })}
          {/* нож рядом с банкой */}
          <g transform="translate(980 1000) rotate(70)">
            <rect x={-30} y={-14} width={150} height={28} rx={10} fill="#4a2e18" />
            <path d="M 120,-12 L 330,-4 L 330,6 L 120,14 Z" fill="url(#bChrome)" stroke="#5a5c62" strokeWidth={2} />
          </g>
          {/* банка: бабушкина рука берёт и наклоняет */}
          <g transform={`translate(${canX} ${canY}) rotate(${-tilt * 70})`}>
            {grip > 0 && <g transform={`translate(${(1 - grip) * 500} 0) scale(0.9)`}><GripHand uid="mh" side={-1} pal={OLD} layer="back" frame={g} arm="side" sleeve={SLEEVE_G} /></g>}
            <g transform="scale(0.9)"><Can holes /></g>
            {grip > 0 && <g transform={`translate(${(1 - grip) * 500} 0) scale(0.9)`}><GripHand uid="mh" side={-1} pal={OLD} layer="front" frame={g} arm="side" sleeve={SLEEVE_G} /></g>}
          </g>
        </Svg>
        <Light x={600} y={1050} r={1100} dark={0.5} warm="rgba(255,190,110,0.2)" />
      </Cam>
    </AbsoluteFill>
  );
};

// ================== G. ТЕЛЕФОН: институт, работа, «раз в месяц», «приеду» ==================
type Scr = { kind: "msg"; text: string; time: string } | { kind: "log"; shown: number } | { kind: "talk"; sec: number; ended: boolean; tap: number };
const LOG = ["12 января", "9 февраля", "15 марта", "20 апреля", "18 мая"];
const Screen: React.FC<{ s: Scr; g: number }> = ({ s, g }) => {
  const W = 400, H = 780;
  const txt = (y: number, t: string, size: number, c = "#fff", w = 600) => <text x={0} y={y} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={w} fontSize={size} fill={c}>{t}</text>;
  if (s.kind === "msg") return (
    <g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={28} fill="#10141e" />
      {txt(-240, s.time, 76, "#dfe6f4", 300)}
      <rect x={-180} y={-130} width={360} height={150} rx={22} fill="#2a3044" />
      <text x={-160} y={-86} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={28} fill="#fff">Бабушка</text>
      <text x={-160} y={-48} fontFamily="Montserrat, Arial" fontWeight={500} fontSize={22} fill="#c8d0e0">{s.text}</text>
      <text x={-160} y={-16} fontFamily="Montserrat, Arial" fontWeight={500} fontSize={22} fill="#c8d0e0">приезжай на блины</text>
    </g>
  );
  if (s.kind === "log") return (
    <g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={28} fill="#f2f2f6" />
      {txt(-320, "Вызовы", 36, "#222", 800)}
      {LOG.map((d, i) => {
        const a = interpolate(s.shown - i, [0, 0.4], [0, 1], clamp);
        const y = -260 + i * 112;
        return (
          <g key={i} opacity={a} transform={`translate(${(1 - a) * 60} 0)`}>
            <rect x={-180} y={y} width={360} height={96} rx={16} fill="#fff" />
            <text x={-160} y={y + 42} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={28} fill="#222">Бабушка</text>
            <text x={-160} y={y + 76} fontFamily="Montserrat, Arial" fontWeight={500} fontSize={21} fill="#777">{d} · 2 мин</text>
            <path d={`M 140,${y + 62} l 22,-22 m -14,0 l 14,0 l 0,14`} stroke="#38a060" strokeWidth={5} fill="none" />
          </g>
        );
      })}
    </g>
  );
  return (
    <g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={28} fill={s.ended ? "#1a1f2e" : "#0e2a22"} />
      <circle cx={0} cy={-170} r={80} fill="#3a4258" /><circle cx={0} cy={-190} r={30} fill="#8a92a8" /><path d="M -50,-120 q 50,-60 100,0" fill="#8a92a8" />
      {txt(-40, "Бабушка", 52, "#fff", 800)}
      {txt(10, s.ended ? "вызов завершён" : `00:${String(s.sec).padStart(2, "0")}`, 30, s.ended ? "#ff8a8a" : "#9ac0b0")}
      <circle cx={0} cy={250} r={56} fill="#e04848" opacity={s.ended ? 0.4 : 1} /><rect x={-30} y={244} width={60} height={14} rx={7} fill="#fff" />
      {s.tap >= 0 && s.tap < 14 && <circle cx={0} cy={250} r={56 + s.tap * 6} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - s.tap / 14} />}
    </g>
  );
};
type Bgk = "dorm" | "office" | "night";
const Backdrop: React.FC<{ k: Bgk; g: number }> = ({ k, g }) => (
  <Svg>
    {k === "dorm" && <>
      <rect width={1080} height={1920} fill="#3a3044" />
      <rect x={60} y={300} width={420} height={600} fill="#6a5a7a" /><rect x={600} y={200} width={400} height={500} fill="#c8a870" opacity={0.6} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={620} y={260 + i * 110} width={360} height={20} fill="#5a3a2a" />)}
      <rect x={0} y={1300} width={1080} height={620} fill="#2a2030" />
    </>}
    {k === "office" && <>
      <rect width={1080} height={1920} fill="#1a2634" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 260} y={140} width={200} height={700} fill="#4a6a8a" opacity={0.6} />)}
      {[0, 1, 2].map((i) => <rect key={i} x={80 + i * 340} y={1000} width={260} height={170} rx={8} fill="#9ad0ff" opacity={0.75} />)}
      <rect x={0} y={1240} width={1080} height={680} fill="#2c3a48" />
    </>}
    {k === "night" && <>
      <rect width={1080} height={1920} fill="#0a0e1c" />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={160 + R("nx" + i) * 760} cy={240 + R("ny" + i) * 820} r={8 + R("nr" + i) * 20} fill={R("nc" + i) > 0.5 ? "#ffc070" : "#a0c0ff"} opacity={0.5 + 0.4 * Math.sin(g / 14 + i)} />)}
      <rect x={0} y={1300} width={1080} height={620} fill="#1a1620" />
    </>}
  </Svg>
);
export const PhoneShot: React.FC<{ g: number }> = ({ g }) => {
  const s0 = WT(68), work = WT(70), month = WT(71), ba = WT(76), end = WT(80);
  const bg: Bgk = g < work - 2 ? "dorm" : g < ba - 2 ? "office" : "night";
  let scr: Scr;
  if (g < work - 2) scr = { kind: "msg", text: "Внучек, как ты? В субботу", time: "21:40" };
  else if (g < month - 2) scr = { kind: "msg", text: "Пеку в субботу блины,", time: "19:05" };
  else if (g < ba - 4) scr = { kind: "log", shown: interpolate(g, [month, ba - 14], [0, 5.4], clamp) };
  else scr = { kind: "talk", sec: Math.min(59, Math.floor((g - ba) / 30) + 41), ended: g >= end - 14, tap: g - (end - 16) };
  const up = L(g, s0, s0 + 12, 0, 1, Easing.out(Easing.cubic));
  const jolt = [work - 2, month - 2, ba - 4].reduce((a, t) => a + (g >= t && g < t + 8 ? Math.sin(((g - t) / 8) * Math.PI) * 40 : 0), 0);
  const cy = 880 + (1 - up) * 900 + jolt;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: "blur(22px)", transform: `scale(${1.08 + (g - s0) * 0.0004})` }}><Backdrop k={bg} g={g} /></AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${interpolate(g, [s0, end], [1, 1.1], clamp)})`, transformOrigin: "540px 1100px" }}>
        <Svg>
          <g transform={`translate(600 ${cy}) rotate(${-4 + Math.sin(g / 40) * 0.8}) scale(1.45)`}>
            <g transform="translate(-60 160)"><GripHand uid="ph" side={1} pal={YOUNG} layer="front" frame={g} arm="down" sleeve={SLEEVE_Y} /></g>
            <rect x={-215} y={-405} width={430} height={810} rx={44} fill="#0c0d12" stroke="#3a3c46" strokeWidth={4} />
            <Screen s={scr} g={g} />
            <path d="M -200,-380 L 120,-380 L -200,100 Z" fill="#fff" opacity={0.05} />
            <g transform="translate(-60 160)"><GripHand uid="ph" side={1} pal={YOUNG} layer="back" frame={g} arm="down" sleeve={SLEEVE_Y} /></g>
          </g>
        </Svg>
      </AbsoluteFill>
      <Light x={600} y={1000} r={1100} dark={0.6} />
    </AbsoluteFill>
  );
};

// ================== H. ДВЕРЬ КВАРТИРЫ: звонок, бабушка открывает ==================
export const DoorShot: React.FC<{ g: number }> = ({ g }) => {
  const t0 = WT(80), bell = WT(83) + 14, opn = WT(85) + 6;
  const open = L(g, opn, opn + 16, 0, 1, Easing.inOut(Easing.quad));
  const z = interpolate(g, [t0, bell, opn, WT(87)], [0.9, 1.05, 1.05, 1.15], clamp);
  const peep = g > bell + 14 && g < opn ? 1 : 0;
  const gMouth = talk(g, g > opn + 16, 0.4);
  return (
    <AbsoluteFill style={{ background: "#141214" }}>
      <Cam cx={540} cy={1000} z={z}>
        <Svg>
          <Defs />
          {/* подъезд: зелёная краска снизу, побелка сверху */}
          <rect x={-400} y={-300} width={1900} height={2400} fill="#c8c4b0" />
          <rect x={-400} y={900} width={1900} height={1200} fill="#4a6a58" />
          <rect x={-400} y={896} width={1900} height={8} fill="#2a3a30" />
          <rect x={-400} y={1640} width={1900} height={500} fill="#5a4a3a" />
          {/* проём: за дверью — тёплая прихожая и бабушка */}
          <rect x={290} y={420} width={500} height={1220} fill="#f0c890" />
          <rect x={290} y={420} width={500} height={1220} fill="#ffe8b8" opacity={0.4} filter="url(#bs24)" />
          <rect x={300} y={1200} width={480} height={440} fill="#8a5a3a" opacity={0.5} />
        </Svg>
        {open > 0.05 && (
          <div style={{ position: "absolute", inset: 0, clipPath: "polygon(290px 420px, 790px 420px, 790px 1640px, 290px 1640px)" }}>
            <Figure x={560} y={1640} s={0.24} footY={GRANNY_FOOT}>
              <GrannyBody u="dg" frame={g} handR={[980, 3000]} gripR={0.6} smile={interpolate(g, [opn + 10, opn + 22], [0.2, 0.95], clamp)} mouth={gMouth} look={0} blink={blinkAt(g, [opn + 8])} />
            </Figure>
          </div>
        )}
        <Svg>
          {/* дверь, обитая дерматином, с гвоздиками ромбами; открывается внутрь */}
          <g transform={`translate(790 0) scale(${1 - open * 0.82} 1) translate(-790 0)`}>
            <rect x={290} y={420} width={500} height={1220} fill="#6a3a24" stroke="#2a160c" strokeWidth={6} />
            {Array.from({ length: 4 }).map((_, i) => Array.from({ length: 9 }).map((__, j) => <circle key={i + "-" + j} cx={350 + i * 125 + (j % 2) * 62} cy={480 + j * 130} r={8} fill="#d8b060" />))}
            {Array.from({ length: 4 }).map((_, i) => <path key={i} d={`M ${350 + i * 125},480 L ${412 + i * 125},610`} stroke="#4a2414" strokeWidth={3} opacity={0.6} />)}
            <circle cx={540} cy={820} r={12} fill={peep ? "#1a1a1a" : "#e8d8a0"} stroke="#d8b060" strokeWidth={4} />
            <rect x={490} y={680} width={100} height={46} rx={6} fill="#d8b060" />
            <text x={540} y={716} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={34} fill="#3a2414">42</text>
            <rect x={340} y={1080} width={30} height={90} rx={10} fill="#c8a050" />
          </g>
          <rect x={270} y={400} width={540} height={20} fill="#3a2a20" /><rect x={270} y={400} width={20} height={1240} fill="#3a2a20" /><rect x={790} y={400} width={20} height={1240} fill="#3a2a20" />
          {/* звонок */}
          <rect x={860} y={900} width={60} height={80} rx={8} fill="#e8e4d8" stroke="#3a3632" strokeWidth={3} />
          <circle cx={890} cy={940} r={16} fill={g >= bell && g < bell + 12 ? "#ff6a3a" : "#c8302a"} />
          {/* коврик */}
          <path d="M 300,1660 L 780,1660 L 820,1760 L 260,1760 Z" fill="#8a2a2a" />
          <path d="M 320,1680 L 760,1680 L 790,1740 L 290,1740 Z" fill="none" stroke="#e8c070" strokeWidth={6} opacity={0.5} />
        </Svg>
        <Light x={540} y={900} r={1000} dark={0.55} warm={open > 0 ? `rgba(255,190,110,${0.3 * open})` : undefined} />
      </Cam>
    </AbsoluteFill>
  );
};

// ================== J. ТЫ ПЕРЕВОРАЧИВАЕШЬ БЛИН — И ОН КОМОМ ==================
export const FlipShot: React.FC<{ g: number }> = ({ g }) => {
  const t0 = WT(100), give = WT(101), turn = WT(105), lump = WT(107);
  const toss = L(g, turn + 14, turn + 36, 0, 1, Easing.linear);
  const lumped = g >= turn + 36;
  const jerk = g >= turn + 10 && g < turn + 18 ? Math.sin(((g - turn - 10) / 8) * Math.PI) : 0;
  const hand = L(g, give + 4, give + 20, 0, 1, Easing.out(Easing.cubic)); // бабушкина рука ложится на локоть
  const panIn = L(g, t0, t0 + 14, 0, 1, Easing.out(Easing.cubic));
  const px = 650, py = 1150 + (1 - panIn) * 500 - jerk * 50;
  const h = Math.sin(toss * Math.PI) * 420;
  const shakeY = g >= turn + 36 && g < turn + 44 ? Math.sin((g - turn - 36) * 2) * 6 : 0;
  return (
    <AbsoluteFill style={{ background: "#120c08" }}>
      <Cam cx={480} cy={1100 + shakeY} z={interpolate(g, [t0, lump + 20], [1.0, 1.12], clamp)}>
        <Svg>
          <Defs />
          {/* плита сверху */}
          <rect x={-300} y={-200} width={1700} height={2400} fill="#efece4" />
          <rect x={-300} y={-200} width={1700} height={2400} fill="#000" opacity={0.2} />
          {[[200, 600], [860, 620], [260, 1750], [900, 1700]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={150} fill="#2a2826" /><circle cx={x} cy={y} r={60} fill="#3a3836" /></g>)}
          <g transform={`translate(${px} ${py}) rotate(${-jerk * 6}) scale(1.8)`}>
            <Pan x={0} y={0} f={g} flame={1}>
              {!lumped && toss <= 0 && <Pancake rx={112} ry={28} raw={0.2} k="adult" />}
              {lumped && <Crumpled y={-14} s={1.1} />}
            </Pan>
          </g>
          {/* блин в воздухе */}
          {!lumped && toss > 0 && <g transform={`translate(${px + toss * 20} ${py - 30 - h}) scale(${1.8 * (1 + Math.sin(toss * Math.PI) * 0.15)} ${1.8 * Math.cos(toss * Math.PI * 1.15)})`}><Pancake rx={112} ry={28} k="adultfly" /></g>}
          {/* твоя рука держит ручку сковороды (ручка уходит влево-вниз) */}
          <g transform={`translate(${px - 414} ${py - 14 - jerk * 40}) rotate(90) scale(0.6)`}>
            <GripHand uid="yh" side={1} pal={YOUNG} layer="back" frame={g} arm="down" sleeve={SLEEVE_Y} />
            <rect x={-70} y={-260} width={140} height={520} rx={60} fill="#3a2414" />
            <GripHand uid="yh" side={1} pal={YOUNG} layer="front" frame={g} arm="down" sleeve={SLEEVE_Y} />
          </g>
          {/* бабушкина рука на твоём предплечье */}
          {hand > 0 && <g transform={`translate(${px - 600} ${py - 14 + (1 - hand) * 400 - jerk * 40}) rotate(90) scale(0.62)`} opacity={Math.min(1, hand * 2)}>
            <GripHand uid="oh" side={-1} pal={OLD} layer="back" frame={g} arm="side" sleeve={SLEEVE_G} />
            <rect x={-130} y={-200} width={260} height={400} rx={110} fill="#2a303a" />
            <GripHand uid="oh" side={-1} pal={OLD} layer="front" frame={g} arm="side" sleeve={SLEEVE_G} />
          </g>}
        </Svg>
        <Light x={560} y={1100} r={1000} dark={0.5} warm="rgba(255,170,90,0.22)" />
      </Cam>
    </AbsoluteFill>
  );
};
