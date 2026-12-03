// «Дедушкин гараж» — кадры от первого лица: телефон, ворота снаружи, брезент, руль с запиской и ключ.
import React from "react";
import { AbsoluteFill, interpolate, Easing, staticFile } from "remotion";
import { GripHand } from "../charstyle/hands/GripHand";
import { YOUNG } from "../charstyle/hands/skin";
import { WT, L, R, clamp } from "./common";
import { PropDefs } from "./props";

const SLEEVE: [string, string, string] = ["#3c4452", "#1e232c", "#6a7486"];
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>{children}</svg>
);
const Light: React.FC<{ x: number; y: number; r: number; dark: number; warm?: string }> = ({ x, y, r, dark, warm }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(circle ${r}px at ${x}px ${y}px, rgba(7,9,20,0) 0%, rgba(7,9,20,${dark * 0.5}) 60%, rgba(7,9,20,${dark}) 100%)`, mixBlendMode: "multiply" }} />
    {warm && <AbsoluteFill style={{ background: `radial-gradient(circle ${r * 0.8}px at ${x}px ${y}px, ${warm} 0%, rgba(0,0,0,0) 100%)`, mixBlendMode: "screen" }} />}
  </>
);
const FONT = (
  <style>{`@font-face{font-family:Caveat;src:url(${staticFile("garage/fonts/Caveat.ttf")}) format("truetype");}`}</style>
);

// ================== ТЕЛЕФОН ==================
type Bgk = "room" | "hall" | "office" | "night";
const Backdrop: React.FC<{ k: Bgk; g: number }> = ({ k, g }) => {
  if (k === "room") return (
    <Svg>
      <rect width={1080} height={1920} fill="#141a2a" />
      <rect x={80} y={300} width={300} height={420} fill="#2a3450" /><rect x={110} y={330} width={240} height={360} fill="#3a2a40" />
      <rect x={640} y={240} width={360} height={600} fill="#1c2438" /><rect x={660} y={260} width={150} height={270} fill="#26406a" /><rect x={830} y={260} width={150} height={270} fill="#26406a" />
      <ellipse cx={820} cy={1500} rx={300} ry={200} fill="#f0a050" opacity={0.5} />
      <rect x={0} y={1400} width={1080} height={520} fill="#2a2030" />
    </Svg>
  );
  if (k === "hall") return (
    <Svg>
      <rect width={1080} height={1920} fill="#5a4030" />
      <rect x={120} y={220} width={840} height={380} fill="#2e4a38" /><rect x={160} y={260} width={760} height={300} fill="#3a5a44" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-40} y={760 + i * 190} width={1160} height={60 + i * 12} fill="#8a5a34" />)}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={100 + i * 150} cy={720 + (i % 2) * 190} r={46} fill="#2a1c18" />)}
      <ellipse cx={540} cy={200} rx={500} ry={120} fill="#fff0c8" opacity={0.6} />
    </Svg>
  );
  if (k === "office") return (
    <Svg>
      <rect width={1080} height={1920} fill="#1a2634" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 260} y={140} width={200} height={700} fill="#4a6a8a" opacity={0.6} />)}
      {[0, 1, 2].map((i) => <g key={i}><rect x={80 + i * 340} y={1000} width={260} height={170} rx={8} fill="#9ad0ff" opacity={0.75} /><rect x={190 + i * 340} y={1170} width={40} height={70} fill="#222" /></g>)}
      <rect x={0} y={1240} width={1080} height={680} fill="#2c3a48" />
    </Svg>
  );
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#0a0e1c" />
      <rect x={140} y={200} width={800} height={900} fill="#101a34" />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={160 + R("nx" + i) * 760} cy={240 + R("ny" + i) * 820} r={8 + R("nr" + i) * 20} fill={R("nc" + i) > 0.5 ? "#ffc070" : "#a0c0ff"} opacity={0.5 + 0.4 * Math.sin(g / 14 + i)} />)}
      <rect x={140} y={630} width={800} height={14} fill="#05070f" /><rect x={533} y={200} width={14} height={900} fill="#05070f" />
      <rect x={0} y={1300} width={1080} height={620} fill="#1a1620" />
    </Svg>
  );
};

type Scr = { kind: "call"; who: string; state: "ring" | "rejected" | "talk"; tap?: number; btn?: "red" | "green" } | { kind: "missed"; who: string; n: number } | { kind: "log"; shown: number };
const LOG = [["ДЕД", "12 марта 2008"], ["ДЕД", "3 ноября 2010"], ["ДЕД", "20 июня 2013"], ["ДЕД", "31 декабря 2015"]];
const Screen: React.FC<{ s: Scr; g: number }> = ({ s, g }) => {
  const W = 400, H = 780;
  const txt = (y: number, t: string, size: number, c = "#fff", w = 600) => <text x={0} y={y} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={w} fontSize={size} fill={c}>{t}</text>;
  if (s.kind === "call") {
    const pulse = s.state === "ring" ? 1 + 0.08 * Math.abs(Math.sin(g / 5)) : 1;
    return (
      <g>
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={28} fill={s.state === "talk" ? "#0e2a22" : "#1a1f2e"} />
        <circle cx={0} cy={-170} r={80 * pulse} fill="#3a4258" /><circle cx={0} cy={-190} r={30} fill="#8a92a8" /><path d="M -50,-120 q 50,-60 100,0" fill="#8a92a8" />
        {txt(-40, s.who, 58, "#fff", 800)}
        {txt(10, s.state === "ring" ? "мобильный" : s.state === "rejected" ? "вызов отклонён" : "00:0" + Math.min(9, Math.floor((g % 300) / 30)), 30, s.state === "rejected" ? "#ff7a7a" : "#9aa6c0")}
        {s.state !== "talk" && <>
          <circle cx={-100} cy={250} r={56} fill="#e04848" opacity={s.state === "rejected" ? 0.4 : 1} /><rect x={-130} y={244} width={60} height={14} rx={7} fill="#fff" />
          <circle cx={100} cy={250} r={56} fill="#38c070" opacity={s.state === "rejected" ? 0.4 : 1} /><path d="M 80,245 l 18,18 l 26,-30" stroke="#fff" strokeWidth={10} fill="none" />
        </>}
        {s.state === "talk" && <><circle cx={0} cy={250} r={56} fill="#e04848" /><rect x={-30} y={244} width={60} height={14} rx={7} fill="#fff" /></>}
        {s.tap !== undefined && s.tap >= 0 && s.tap < 14 && <circle cx={s.btn === "red" ? -100 : 100} cy={250} r={56 + s.tap * 6} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - s.tap / 14} />}
      </g>
    );
  }
  if (s.kind === "missed") return (
    <g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={28} fill="#10141e" />
      {txt(-260, "12:4" + (s.n % 10), 70, "#dfe6f4", 300)}
      <rect x={-180} y={-120} width={360} height={130} rx={22} fill="#2a3044" />
      <circle cx={-125} cy={-55} r={30} fill="#e04848" /><text x={-125} y={-44} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={30} fill="#fff">{s.n}</text>
      <text x={-80} y={-66} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={30} fill="#fff">ДЕД</text>
      <text x={-80} y={-28} fontFamily="Montserrat, Arial" fontWeight={500} fontSize={22} fill="#ff8a8a">пропущенный</text>
    </g>
  );
  return (
    <g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={28} fill="#f2f2f6" />
      {txt(-320, "Недавние", 36, "#222", 800)}
      {LOG.map(([who, d], i) => {
        const a = interpolate(s.shown - i, [0, 0.4], [0, 1], clamp);
        const y = -230 + i * 120;
        return (
          <g key={i} opacity={a} transform={`translate(${(1 - a) * 60} 0)`}>
            <rect x={-180} y={y} width={360} height={100} rx={16} fill="#fff" />
            <text x={-160} y={y + 44} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={30} fill="#e04848">{who}</text>
            <text x={-160} y={y + 80} fontFamily="Montserrat, Arial" fontWeight={500} fontSize={22} fill="#777">{d}</text>
            <path d={`M 130,${y + 40} l 24,24 m 0,-24 l -24,24`} stroke="#e04848" strokeWidth={6} />
          </g>
        );
      })}
    </g>
  );
};

/** телефон в руке героя. g — кадр ролика */
export const PhoneShot: React.FC<{ g: number }> = ({ g }) => {
  const never = WT(72), inst = WT(74), work = WT(75), rare = WT(76), mama = WT(79);
  const bg: Bgk = g < inst - 4 ? "room" : g < work - 2 ? "hall" : g < rare - 2 ? "office" : "night";
  let scr: Scr;
  if (g < never + 10) scr = { kind: "call", who: "ДЕД", state: g < never ? "ring" : "rejected", tap: g - never, btn: "red" };
  else if (g < inst - 4) scr = { kind: "call", who: "ДЕД", state: "rejected" };
  else if (g < rare - 2) scr = { kind: "missed", who: "ДЕД", n: g < work - 2 ? 2 : 5 };
  else if (g < mama - 2) scr = { kind: "log", shown: interpolate(g, [rare, mama - 10], [0, 4.4], clamp) };
  else scr = { kind: "call", who: "МАМА", state: g < WT(81) + 8 ? "ring" : "talk", tap: g - (WT(81) + 8), btn: "green" };
  // телефон поднимается в кадр, на смене времени — короткий «перескок»
  const up = L(g, 1100, 1112, 0, 1, Easing.out(Easing.cubic));
  const jolt = [inst - 4, work - 2, rare - 2, mama - 2].reduce((a, t) => a + (g >= t && g < t + 8 ? Math.sin(((g - t) / 8) * Math.PI) * 40 : 0), 0);
  const tapJ = (scr.kind === "call" && scr.tap !== undefined && scr.tap >= 0 && scr.tap < 5) ? 6 : 0;
  const cx = 600, cy = 880 + (1 - up) * 900 + jolt + tapJ;
  const z = interpolate(g, [1100, 1340], [1, 1.12], clamp);
  const end = interpolate(g, [1326, 1340], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: "blur(22px)", transform: `scale(${1.08 + (g - 1100) * 0.0004})` }}><Backdrop k={bg} g={g} /></AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 1100px" }}>
        <Svg>
          <g transform={`translate(${cx} ${cy}) rotate(${-4 + Math.sin(g / 40) * 0.8}) scale(1.45)`}>
            <g transform="translate(-60 160)"><GripHand uid="ph" side={1} pal={YOUNG} layer="front" frame={g} arm="down" sleeve={SLEEVE} /></g>
            <rect x={-215} y={-405} width={430} height={810} rx={44} fill="#0c0d12" stroke="#3a3c46" strokeWidth={4} />
            <Screen s={scr} g={g} />
            <path d="M -200,-380 L 120,-380 L -200,100 Z" fill="#fff" opacity={0.05} />
            <g transform="translate(-60 160)"><GripHand uid="ph" side={1} pal={YOUNG} layer="back" frame={g} arm="down" sleeve={SLEEVE} /></g>
          </g>
        </Svg>
      </AbsoluteFill>
      <Light x={600} y={1000} r={1100} dark={0.6} warm={bg === "room" || bg === "hall" ? "rgba(255,170,90,0.18)" : undefined} />
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
    </AbsoluteFill>
  );
};

// ================== ВОРОТА СНАРУЖИ ==================
export const ExteriorShot: React.FC<{ g: number }> = ({ g }) => {
  const z = interpolate(g, [WT(85) - 2, WT(87) + 4], [1, 1.22], clamp);
  return (
    <AbsoluteFill style={{ background: "#8a94a4" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 1150px" }}>
        <Svg>
          <PropDefs />
          <rect width={1080} height={900} fill="url(#sky_grey)" />
          {[-1, 0, 1].map((i) => (
            <g key={i} transform={`translate(${540 + i * 760} 0)`}>
              <rect x={-380} y={620} width={760} height={900} fill="#7a7672" />
              <rect x={-400} y={600} width={800} height={40} fill="#4a4846" />
              <rect x={-300} y={760} width={290} height={760} fill={i === 0 ? "#5a6a5a" : "#6a6050"} stroke="#2a2a28" strokeWidth={6} />
              <rect x={10} y={760} width={290} height={760} fill={i === 0 ? "#566656" : "#665c4c"} stroke="#2a2a28" strokeWidth={6} />
              {[0, 1, 2, 3].map((k) => <rect key={k} x={-280 + k * 150} y={900 + (k % 2) * 300} width={110} height={30} fill="#8a5a3a" opacity={0.45} filter="url(#gs4)" />)}
            </g>
          ))}
          {/* засов и замок */}
          <rect x={470} y={1110} width={140} height={26} fill="#3a3a3c" />
          <path d="M 520,1130 a 22 22 0 0 1 44 0 v 20 h -44 Z" fill="none" stroke="#8a8a8e" strokeWidth={9} />
          <rect x={508} y={1146} width={68} height={60} rx={8} fill="#6a6a70" stroke="#1a1a1a" strokeWidth={4} />
          <rect x={0} y={1520} width={1080} height={400} fill="#4a4a4c" />
          <ellipse cx={380} cy={1640} rx={260} ry={40} fill="#a0aabb" opacity={0.45} />
          <ellipse cx={820} cy={1760} rx={200} ry={30} fill="#a0aabb" opacity={0.35} />
          {/* дождь */}
          {Array.from({ length: 70 }).map((_, i) => {
            const x = R("rx" + i) * 1200 - 60, y = ((R("ry" + i) * 1920 + g * 70) % 1920);
            return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 60} stroke="#dfe6f0" strokeWidth={2} opacity={0.35} />;
          })}
        </Svg>
      </AbsoluteFill>
      <Light x={540} y={1100} r={1200} dark={0.45} />
    </AbsoluteFill>
  );
};

// ================== БРЕЗЕНТ ==================
export const TarpShot: React.FC<{ g: number }> = ({ g }) => {
  const t0 = WT(94);
  const k = L(g, t0 + 4, t0 + 26, 0, 1, Easing.inOut(Easing.cubic));
  const hy = 1380 - k * 1500, hx = k * 260;
  return (
    <AbsoluteFill style={{ background: "#120c08" }}>
      <Svg>
        <PropDefs />
        {/* красный бок машины под брезентом */}
        <rect x={-100} y={400} width={1300} height={1400} fill="url(#carPaint)" />
        <path d="M -100,980 Q 540,940 1200,990" stroke="url(#chrome)" strokeWidth={26} fill="none" />
        <path d="M -100,760 Q 540,700 1200,770" stroke="#fff" strokeWidth={40} opacity={0.35} fill="none" filter="url(#gs10)" />
        
        {/* брезент: край тянут вверх */}
        <g transform={`translate(${hx} ${hy - 1380})`}>
          <path d={`M -200,-1400 L 1300,-1400 L 1300,${1360 + 40 * Math.sin(k * 6)} Q 800,${1420 - k * 80} 540,${1380} Q 260,${1350 + k * 60} -200,1400 Z`} fill="url(#tarpG)" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${120 + i * 220},-200 Q ${160 + i * 220 + k * 60},600 ${100 + i * 220},1360`} stroke="#000" strokeWidth={30} opacity={0.18} fill="none" filter="url(#gs10)" />)}
          <path d="M -200,1400 Q 260,1350 540,1380 Q 800,1420 1300,1360" stroke="#2a2a1a" strokeWidth={16} fill="none" />
        </g>
        {/* пыль */}
        {k > 0.05 && Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={R("tx" + i) * 1080} cy={hy - 100 + R("ty" + i) * 500 + k * 200} r={20 + R("tr" + i) * 50} fill="#d8ccb0" opacity={0.25 * Math.sin(k * Math.PI)} filter="url(#gs10)" />)}
        {/* руки на краю брезента */}
        {[[300, 1], [760, -1]].map(([x, s]) => (
          <g key={x} transform={`translate(${x + hx} ${hy + 10}) rotate(${s * 8}) scale(1.1)`}>
            <GripHand uid={"tp" + x} side={s as 1 | -1} pal={YOUNG} layer="back" frame={g} arm="down" sleeve={SLEEVE} />
            <ellipse cx={0} cy={0} rx={150} ry={72} fill="#4a4a2c" />
            <GripHand uid={"tp" + x} side={s as 1 | -1} pal={YOUNG} layer="front" frame={g} arm="down" sleeve={SLEEVE} />
          </g>
        ))}
      </Svg>
      <Light x={540} y={900} r={1200} dark={0.55} warm="rgba(255,170,90,0.2)" />
    </AbsoluteFill>
  );
};

// ================== РУЛЬ, ЗАПИСКА, КЛЮЧ ==================
const NOTE = { x: 470, y: 760 }, KEYP = { x: 900, y: 1340 };
export const DashShot: React.FC<{ g: number }> = ({ g }) => {
  const t0 = WT(100), zamok = WT(105), zavodi = WT(106), turn = WT(108), keyT = WT(110), start = WT(111);
  // камера: руль → записка → замок зажигания → записка → замок (рука поворачивает)
  const keys: [number, number, number, number][] = [
    [t0, 540, 960, 1], [t0 + 14, NOTE.x, NOTE.y + 40, 1.55], [zamok - 4, NOTE.x, NOTE.y + 40, 1.62], [zamok + 6, KEYP.x - 60, KEYP.y - 80, 1.5],
    [zavodi - 4, KEYP.x - 60, KEYP.y - 80, 1.55], [zavodi + 4, NOTE.x, NOTE.y + 80, 1.7], [turn - 4, NOTE.x, NOTE.y + 80, 1.75], [turn + 6, KEYP.x - 120, KEYP.y - 120, 1.35], [start + 10, KEYP.x - 120, KEYP.y - 120, 1.4],
  ];
  let i = 0; while (i < keys.length - 2 && g > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1];
  const t = interpolate(g, [a[0], b[0]], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cx = a[1] + (b[1] - a[1]) * t, cy = a[2] + (b[2] - a[2]) * t, z = a[3] + (b[3] - a[3]) * t;
  const moving = t > 0.05 && t < 0.95 && Math.hypot(b[1] - a[1], b[2] - a[2]) > 50;
  // рука и ключ
  const reach = L(g, turn - 2, turn + 14, 0, 1, Easing.out(Easing.cubic));
  const rot = L(g, keyT, keyT + 8, 0, 70, Easing.inOut(Easing.quad));
  const crank = g >= keyT + 8 && g < start + 4;
  const sh = crank ? Math.sin(g * 2.3) * 3 : g >= start + 4 ? Math.sin(g * 3.1) * 1.2 : 0;
  const needles = g >= keyT + 6 ? L(g, keyT + 6, keyT + 16, 0, 1) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b0807", filter: moving ? "blur(6px)" : undefined }}>
      {FONT}
      <AbsoluteFill style={{ transform: `translate(${540 - cx * z}px, ${960 - cy * z + sh}px) scale(${z})`, transformOrigin: "0 0" }}>
        <Svg>
          <PropDefs />
          {/* лобовое стекло: гараж и свет ворот */}
          <rect x={-400} y={-200} width={1900} height={700} fill="#2a2018" />
          <ellipse cx={200} cy={300} rx={500} ry={300} fill="#c0c8d8" opacity={0.35} filter="url(#gs24)" />
          {/* панель */}
          <path d="M -400,480 Q 540,380 1500,480 L 1500,2200 L -400,2200 Z" fill="#2a2624" />
          <path d="M -400,480 Q 540,380 1500,480 L 1500,540 Q 540,440 -400,540 Z" fill="#4a4440" />
          {/* приборы */}
          {[380, 700].map((x, k) => (
            <g key={x}>
              <circle cx={x} cy={640} r={110} fill="#14110f" stroke="url(#chrome)" strokeWidth={10} />
              {Array.from({ length: 9 }).map((_, j) => { const an = (-210 + j * 30) * Math.PI / 180; return <line key={j} x1={x + Math.cos(an) * 80} y1={640 + Math.sin(an) * 80} x2={x + Math.cos(an) * 96} y2={640 + Math.sin(an) * 96} stroke="#e8e0c8" strokeWidth={4} />; })}
              <line x1={x} y1={640} x2={x + Math.cos((-210 + needles * (k ? 60 : 110) + (crank ? Math.sin(g) * 6 : 0)) * Math.PI / 180) * 86} y2={640 + Math.sin((-210 + needles * (k ? 60 : 110)) * Math.PI / 180) * 86} stroke="#ff6a3a" strokeWidth={6} />
              <circle cx={x} cy={640} r={12} fill="#888" />
            </g>
          ))}
          <circle cx={540} cy={560} r={14} fill={needles > 0.5 && g < start ? "#ff3a2a" : "#3a1410"} />
          {/* руль */}
          <circle cx={540} cy={1060} r={440} fill="none" stroke="#1c1816" strokeWidth={70} />
          <circle cx={540} cy={1060} r={440} fill="none" stroke="#5a504a" strokeWidth={10} opacity={0.6} transform="translate(-6 -10)" />
          <path d="M 120,1060 L 960,1060 M 540,1060 L 540,1500" stroke="#1c1816" strokeWidth={60} />
          <circle cx={540} cy={1060} r={110} fill="#2a2420" stroke="url(#chrome)" strokeWidth={8} />
          <path d="M 500,1040 l 40,-30 l 40,30 l -40,30 Z" fill="#b8302a" />
          {/* записка на верхнем ободе, приклеена скотчем */}
          <g transform={`translate(${NOTE.x} ${NOTE.y}) rotate(-5)`}>
            <rect x={-200} y={-120} width={400} height={260} fill="#efe6cf" filter="url(#gs4)" opacity={0.5} transform="translate(8 10)" />
            <rect x={-200} y={-120} width={400} height={260} fill="#f4ecd6" />
            {[0, 1, 2, 3].map((j) => <line key={j} x1={-185} y1={-60 + j * 55} x2={185} y2={-60 + j * 55} stroke="#9ab0d0" strokeWidth={2} opacity={0.6} />)}
            <text x={-170} y={-16} fontFamily="Caveat" fontSize={64} fill="#22305a">Ключ в замке.</text>
            <text x={-150} y={74} fontFamily="Caveat" fontSize={64} fill="#22305a">Заводи, внук.</text>
            <rect x={-60} y={-140} width={120} height={46} fill="#e8e4c8" opacity={0.7} transform="rotate(4)" />
          </g>
          {/* замок зажигания и ключ */}
          <g transform={`translate(${KEYP.x} ${KEYP.y})`}>
            <circle r={70} fill="#1a1716" stroke="url(#chrome)" strokeWidth={10} />
            <g transform={`rotate(${rot})`}>
              <rect x={-14} y={-56} width={28} height={112} fill="#c8c8cc" />
              <path d="M -60,-60 Q 0,-120 60,-60 L 40,-10 L -40,-10 Z" fill="url(#chrome)" stroke="#222" strokeWidth={4} transform="translate(0 -40)" />
            </g>
            {/* брелок висит */}
            <path d={`M 0,40 Q ${10 + sh * 3},120 ${sh * 4},190`} stroke="#9a9aa0" strokeWidth={6} fill="none" />
            <rect x={-38 + sh * 4} y={190} width={76} height={110} rx={14} fill="#a8302a" stroke="#1a1a1a" strokeWidth={4} />
          </g>
          {/* рука героя — от правого края к ключу */}
          {reach > 0 && (
            <g transform={`translate(${KEYP.x + 30 + (1 - reach) * 700} ${KEYP.y - 40 + (1 - reach) * 300}) rotate(${-95 + rot * 0.6}) scale(0.62)`}>
              <GripHand uid="kh" side={-1} pal={YOUNG} layer="back" frame={g} arm="side" sleeve={SLEEVE} />
              <GripHand uid="kh" side={-1} pal={YOUNG} layer="front" frame={g} arm="side" sleeve={SLEEVE} />
            </g>
          )}
        </Svg>
      </AbsoluteFill>
      <Light x={500} y={800} r={1200} dark={0.55} warm="rgba(255,170,90,0.16)" />
    </AbsoluteFill>
  );
};
