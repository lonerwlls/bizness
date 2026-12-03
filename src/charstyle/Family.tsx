// Наши персонажи в стиле «аэрограф» (метод FaceOld из скилла experemenosion, 3.12.2026):
// голова по точкам, ~10 слоёв светотени, фактура кожи, морщины двойным штрихом, брови штрихами.
// Бабушка (платок, седые волосы, глубокие морщины) и внук 8 лет. Координаты 1080x1920, лицо по центру.
import React, { useMemo } from "react";
import { mulberry } from "./components/rand";

export const CX = 540;
export type Pt = [number, number];
export const smoothClosed = (pts: Pt[]) => {
  const n = pts.length;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d + " Z";
};
export const mirrorPts = (half: Pt[]): Pt[] => {
  const right = half.map(([x, y]) => [CX + x, y] as Pt);
  const left = half.slice(1, -1).reverse().map(([x, y]) => [CX - x, y] as Pt);
  return [...right, ...left];
};
export const mirror = (half: Pt[]) => smoothClosed(mirrorPts(half));
const soft = (id: string, s: number) => (
  <filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={s} /></filter>
);
export const Wr: React.FC<{ d: string; w?: number; o?: number; c?: string }> = ({ d, w = 2.6, o = 0.75, c = "#6b3d2e" }) => (
  <>
    <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" opacity={o * 0.55} />
    <path d={d} stroke={c} strokeWidth={w * 0.5} strokeLinecap="round" fill="none" opacity={o} />
  </>
);
export const SkinFilters: React.FC<{ p: string; seed: number }> = ({ p, seed }) => (
  <>
    {soft(p + "b40", 40)}{soft(p + "b28", 28)}{soft(p + "b18", 18)}{soft(p + "b10", 10)}{soft(p + "b4", 4)}{soft(p + "b2", 2)}
    <filter id={p + "tex"} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={3} seed={seed} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.28  0 0 0 0 0.22  0 0 0 -1.2 0.95" />
    </filter>
    <filter id={p + "blot"} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={3} seed={seed + 4} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.33  0 0 0 0 0.36  0 0 0 -2.2 1.25" />
    </filter>
  </>
);

export type FamProps = { blink?: number; mouth?: number; look?: number; smile?: number; frame?: number; fear?: number };

// глаз: миндаль, радужка с ободком, блик, тень века, нависающая складка
export const Eye: React.FC<{ id: string; x: number; y: number; w: number; h: number; iris: string; irisR: number; ring: string; lid: string; look: number; lashes?: boolean; smile?: number; fold?: number; line: string }> = ({ id, x, y, w, h, iris, irisR, ring, lid, look, lashes, smile = 0, fold = 1, line }) => {
  const lo = smile * 6; // при улыбке нижнее веко поднимается
  const eye = `M${x - w} ${y + 2} Q${x - w * 0.2} ${y - h - 6} ${x + w * 0.96} ${y - 2} Q${x + w * 0.1} ${y + h * 0.7 + 4 - lo} ${x - w} ${y + 2} Z`;
  return (
    <g>
      <defs><clipPath id={id}><path d={eye} /></clipPath></defs>
      <path d={eye} fill="#efe6dc" />
      <g clipPath={`url(#${id})`}>
        <circle cx={x + look * 8} cy={y} r={irisR} fill={iris} />
        <circle cx={x + look * 8} cy={y} r={irisR * 0.55} fill={ring} opacity={0.35} />
        <circle cx={x + look * 8} cy={y} r={irisR} fill="none" stroke={ring} strokeWidth={3} />
        <circle cx={x + look * 8} cy={y} r={irisR * 0.42} fill="#0d1114" />
        <circle cx={x + look * 8 + irisR * 0.32} cy={y - irisR * 0.38} r={irisR * 0.24} fill="#fff" opacity={0.95} />
        <rect x={x - w - 12} y={y - h - 18} width={w * 2 + 24} height={h + 10} fill="#5a3a34" opacity={0.35} />
      </g>
      <path d={`M${x - w - 4} ${y} Q${x - w * 0.16} ${y - h - 26 * fold} ${x + w + 4} ${y - 6} Q${x + w * 0.12} ${y - h - 10} ${x - w - 4} ${y} Z`} fill={lid} />
      <path d={`M${x - w} ${y + 2} Q${x - w * 0.2} ${y - h - 6} ${x + w * 0.96} ${y - 2}`} stroke="#3a2019" strokeWidth={lashes ? 6 : 4.5} fill="none" strokeLinecap="round" />
      {lashes ? Array.from({ length: 7 }).map((_, i) => {
        const t = 0.15 + i * 0.12, px = x - w + t * w * 1.96, py = y - (h + 4) * Math.sin(t * Math.PI) + 2;
        return <path key={i} d={`M${px} ${py} q${(t - 0.5) * 10} -10 ${(t - 0.4) * 16} -14`} stroke="#2a1610" strokeWidth={2.5} fill="none" strokeLinecap="round" />;
      }) : null}
      <Wr d={`M${x - w + 2} ${y - 4} Q${x - w * 0.12} ${y - h - 30 * fold} ${x + w + 6} ${y - 10}`} w={2.6} o={0.6} c={line} />
      <path d={`M${x - w + 8} ${y + 6 - lo * 0.5} Q${x + 4} ${y + h * 0.7 + 8 - lo} ${x + w - 4} ${y + 2}`} stroke="#7a4636" strokeWidth={2} fill="none" opacity={0.7} />
    </g>
  );
};

// ============================== БАБУШКА ==============================
const G_HEAD = mirror([
  [0, 640], [100, 648], [168, 682], [208, 744], [222, 824], [222, 900], [218, 962], [230, 1030], [228, 1100],
  [216, 1170], [194, 1232], [156, 1280], [96, 1310], [0, 1320],
]);
// платок: внешний контур и вырез под лицо
const SCARF_OUT = mirrorPts([[0, 548], [150, 562], [256, 628], [306, 740], [322, 870], [316, 1000], [300, 1120], [268, 1230], [214, 1318], [130, 1372], [0, 1392]]);
const SCARF_IN = mirrorPts([[0, 728], [112, 736], [190, 772], [226, 850], [234, 950], [236, 1050], [230, 1140], [212, 1220], [176, 1290], [110, 1332], [0, 1346]]);

export const GrannyPortrait: React.FC<FamProps & { scarf?: string; scarf2?: string; cardigan?: string }> = ({ blink = 0, mouth = 0, look = 0, smile = 0.7, frame = 0, scarf = "#8e2430", scarf2 = "#5e1420", cardigan = "#5d6a80" }) => {
  const R = useMemo(() => {
    const r = mulberry(53);
    const brow = (side: 1 | -1) => Array.from({ length: 30 }, () => {
      const u = r();
      const x = CX + side * (58 + u * 112);
      const y = 918 - Math.sin(u * Math.PI * 0.9 + 0.2) * 26 + (r() - 0.5) * 12;
      const a = -0.3 - r() * 0.45;
      const L = 12 + r() * 16;
      return { x, y, x2: x + Math.cos(a) * L * side, y2: y + Math.sin(a) * L * 0.6 - 3, c: r() > 0.4 ? "#d8d2c8" : "#9a9288", w: 1.6 + r() * 1.8 };
    });
    const spots = Array.from({ length: 18 }, () => ({ x: CX + (r() - 0.5) * 380, y: 800 + r() * 380, rx: 4 + r() * 9, ry: 3 + r() * 6, o: 0.12 + r() * 0.16 }));
    const hair = Array.from({ length: 90 }, () => {
      const side = r() > 0.5 ? 1 : -1, t = r();
      const x0 = CX + side * (4 + t * 10), y0 = 742 + r() * 6;
      const x1 = CX + side * (60 + t * 170), y1 = 760 + t * 70 + r() * 20;
      return { d: `M${x0} ${y0} Q${CX + side * (30 + t * 120)} ${y0 + 4 + r() * 6} ${x1} ${y1}`, c: ["#f2efe8", "#c9c4ba", "#a6a096", "#e2ddd4"][Math.floor(r() * 4)], w: 1.2 + r() * 1.8 };
    });
    const flowers = Array.from({ length: 70 }, () => {
      const a = r() * Math.PI * 2, rr = 0.5 + r() * 0.5;
      return { x: CX + Math.cos(a) * 320 * rr, y: 960 + Math.sin(a) * 430 * rr, s: 0.7 + r() * 0.6, rot: r() * 360 };
    });
    const dress = Array.from({ length: 18 }, () => ({ x: 430 + r() * 220, y: 1480 + r() * 200, s: 0.6 + r() * 0.5 }));
    return { browL: brow(-1), browR: brow(1), spots, hair, flowers, dress };
  }, []);
  const lid = 1 - blink;
  const mo = mouth * 34;
  const sm = smile;
  const P = "gr";
  const outD = smoothClosed(SCARF_OUT), inD = smoothClosed(SCARF_IN);
  return (
    <svg viewBox="70 190 940 1671" width="100%" height="100%" style={{ position: "absolute", inset: 0, filter: "saturate(0.92) blur(0.6px)" }}>
      <defs>
        <SkinFilters p={P} seed={11} />
        <clipPath id="grHead"><path d={G_HEAD} /></clipPath>
        <clipPath id="grScarf"><path d={outD + " " + inD} clipRule="evenodd" /></clipPath>
        <radialGradient id="grVol" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#f2cfb6" /><stop offset="55%" stopColor="#ddaa90" /><stop offset="85%" stopColor="#c08872" /><stop offset="100%" stopColor="#9c6655" />
        </radialGradient>
        <radialGradient id="grScarfG" cx="38%" cy="22%" r="85%">
          <stop offset="0%" stopColor={scarf} stopOpacity={1} /><stop offset="70%" stopColor={scarf2} /><stop offset="100%" stopColor="#2e0a10" />
        </radialGradient>
        <pattern id="grKnit" width="26" height="26" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill={cardigan} />
          <path d="M0 0 L13 13 L26 0 M0 13 L13 26 L26 13" fill="none" stroke="#2c3444" strokeWidth={3} opacity={0.55} />
          <path d="M3 2 L13 11" stroke="#fff" strokeWidth={1.5} opacity={0.12} />
        </pattern>
        <linearGradient id="grCardShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity={0.12} /><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} />
        </linearGradient>
      </defs>

      {/* ---------- тело: ситцевый халат в цветочек + вязаная кофта ---------- */}
      <path d="M150 1980 C160 1640 300 1470 540 1452 C780 1470 920 1640 930 1980 Z" fill="#c9b48a" />
      {R.dress.map((d, i) => (
        <g key={i} transform={`translate(${d.x} ${d.y}) scale(${d.s})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-8} rx={5} ry={8} fill="#a8404a" transform={`rotate(${a})`} />)}<circle r={4} fill="#e8c860" /></g>
      ))}
      <path d="M150 1980 C160 1640 300 1470 470 1452 L520 1600 L470 1980 Z" fill="url(#grKnit)" stroke="#1d2228" strokeWidth={3} />
      <path d="M930 1980 C920 1640 780 1470 610 1452 L560 1600 L610 1980 Z" fill="url(#grKnit)" stroke="#1d2228" strokeWidth={3} />
      <path d="M150 1980 C160 1640 300 1470 470 1452 L520 1600 L470 1980 Z" fill="url(#grCardShade)" />
      <path d="M930 1980 C920 1640 780 1470 610 1452 L560 1600 L610 1980 Z" fill="url(#grCardShade)" />
      {[1640, 1760, 1880].map((y) => <g key={y}><circle cx={488} cy={y} r={13} fill="#d8c8a8" stroke="#5a4a30" strokeWidth={2} /><circle cx={484} cy={y - 4} r={4} fill="#fff" opacity={0.6} /></g>)}
      {/* резинка по краю кофты */}
      <path d="M470 1452 L520 1600 L470 1980" stroke="#3e4a60" strokeWidth={22} fill="none" opacity={0.7} />
      <path d="M610 1452 L560 1600 L610 1980" stroke="#3e4a60" strokeWidth={22} fill="none" opacity={0.7} />

      <path d="M440 1280 C444 1360 436 1420 420 1470 L660 1470 C644 1420 636 1360 640 1280 Z" fill="#b47a64" />
      <ellipse cx={CX} cy={1340} rx={150} ry={70} fill="#5a3026" opacity={0.7} filter={`url(#${P}b18)`} />
      {[1400, 1430].map((y) => <Wr key={y} d={`M${470} ${y} Q540 ${y + 12} ${610} ${y}`} w={2.2} o={0.4} />)}
      {/* ---------- платок сзади (за лицом) ---------- */}
      <path d={outD} fill="url(#grScarfG)" />

      {/* ---------- голова ---------- */}
      <path d={G_HEAD} fill="url(#grVol)" />
      <g clipPath="url(#grHead)">
        <rect x={0} y={600} width={1080} height={760} fill="url(#grVol)" />
        <ellipse cx={CX - 20} cy={812} rx={130} ry={46} fill="#fbe6d2" opacity={0.65} filter={`url(#${P}b28)`} />
        {[-1, 1].map((s) => <ellipse key={s} cx={CX + s * 214} cy={900} rx={45} ry={95} fill="#8f5a4a" opacity={0.55} filter={`url(#${P}b28)`} />)}
        {/* яблочки щёк (поднимаются при улыбке) */}
        {[-1, 1].map((s) => <ellipse key={`cb${s}`} cx={CX + s * 162} cy={1040 - sm * 12} rx={72} ry={44} fill="#f2c8ac" opacity={0.55} filter={`url(#${P}b18)`} />)}
        {[-1, 1].map((s) => <ellipse key={`r${s}`} cx={CX + s * 150} cy={1078 - sm * 10} rx={74} ry={50} fill="#cc6f70" opacity={0.42} filter={`url(#${P}b28)`} />)}
        {[-1, 1].map((s) => <ellipse key={`ch${s}`} cx={CX + s * 192} cy={1150} rx={50} ry={80} fill="#94604f" opacity={0.5} filter={`url(#${P}b28)`} />)}
        {[-1, 1].map((s) => <ellipse key={`es${s}`} cx={CX + s * 108} cy={988} rx={78} ry={46} fill="#704660" opacity={0.36} filter={`url(#${P}b18)`} />)}
        {/* брыли — обвисшие щёки у челюсти */}
        {[-1, 1].map((s) => <ellipse key={`j${s}`} cx={CX + s * 176} cy={1250} rx={80} ry={62} fill="#86503f" opacity={0.55} filter={`url(#${P}b28)`} />)}
        <ellipse cx={CX} cy={1330} rx={190} ry={60} fill="#6e4034" opacity={0.5} filter={`url(#${P}b28)`} />
        <ellipse cx={CX} cy={1272} rx={62} ry={26} fill="#efc3a8" opacity={0.5} filter={`url(#${P}b18)`} />
        <rect x={0} y={600} width={1080} height={760} filter={`url(#${P}blot)`} opacity={0.32} />
        <rect x={0} y={600} width={1080} height={760} filter={`url(#${P}tex)`} opacity={0.24} style={{ mixBlendMode: "multiply" }} />
        {R.spots.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} fill="#9a5f45" opacity={p.o} filter={`url(#${P}b4)`} />)}

        {/* морщины лба: короткие, прерывистые */}
        {[812, 836, 860, 882].map((y, i) => (
          <g key={y}>
            <Wr d={`M${CX - 120 + i * 12} ${y + 4} C${CX - 86} ${y - 4} ${CX - 44} ${y - 6} ${CX - 12 - (i % 2) * 22} ${y - 3}`} w={3} o={0.62 - i * 0.05} />
            <Wr d={`M${CX + 16 + (i % 2) * 24} ${y - 4} C${CX + 50} ${y - 6} ${CX + 92} ${y - 3} ${CX + 118 - i * 12} ${y + 5}`} w={3} o={0.62 - i * 0.05} />
          </g>
        ))}
        <Wr d={`M${CX - 14} 902 C${CX - 18} 928 ${CX - 16} 948 ${CX - 12} 966`} w={3} o={0.6} />
        <Wr d={`M${CX + 12} 900 C${CX + 16} 926 ${CX + 14} 946 ${CX + 10} 962`} w={2.6} o={0.5} />
        {/* «гусиные лапки» — длинные, веером, от улыбки */}
        {[-1, 1].map((s) => [-22, -8, 6, 20, 34].map((dy, i) => (
          <Wr key={`cf${s}${i}`} d={`M${CX + s * 166} ${986 + dy * 0.5} Q${CX + s * 196} ${982 + dy * 1.2} ${CX + s * (222 + i * 2)} ${978 + dy * 1.9}`} w={2.4} o={0.55 + sm * 0.1} />
        )))}
        {/* мешки под глазами — две дуги */}
        {[-1, 1].map((s) => (
          <g key={`bag${s}`}>
            <ellipse cx={CX + s * 108} cy={1030} rx={50} ry={18} fill="#6e4258" opacity={0.3} filter={`url(#${P}b10)`} />
            <Wr d={`M${CX + s * 60} ${1020 - sm * 4} Q${CX + s * 108} ${1046 - sm * 4} ${CX + s * 160} ${1018 - sm * 4}`} w={2.6} o={0.62} />
            <Wr d={`M${CX + s * 68} ${1046 - sm * 3} Q${CX + s * 110} ${1070 - sm * 3} ${CX + s * 156} ${1042 - sm * 3}`} w={2.2} o={0.45} />
            <Wr d={`M${CX + s * 82} 1074 Q${CX + s * 116} 1090 ${CX + s * 150} 1070`} w={2} o={0.3} />
          </g>
        ))}
        {/* носогубные — глубокие, и линии марионетки от уголков рта */}
        {[-1, 1].map((s) => (
          <g key={`nl${s}`}>
            <Wr d={`M${CX + s * 60} 1110 C${CX + s * (102 + sm * 8)} 1148 ${CX + s * (110 + sm * 8)} 1188 ${CX + s * 96} 1234`} w={3.6} o={0.72} />
            <ellipse cx={CX + s * 120} cy={1176} rx={22} ry={60} fill="#8a5646" opacity={0.38} filter={`url(#${P}b10)`} />
            <ellipse cx={CX + s * 140} cy={1170} rx={30} ry={40} fill="#f0c6aa" opacity={0.35} filter={`url(#${P}b10)`} />
            <Wr d={`M${CX + s * 66} 1220 C${CX + s * 76} 1250 ${CX + s * 84} 1272 ${CX + s * 96} 1296`} w={2.8} o={0.55} />
          </g>
        ))}
        {/* морщинки над верхней губой и на подбородке */}
        {[-44, -30, -16, 14, 28, 42].map((dx) => <Wr key={dx} d={`M${CX + dx} 1166 L${CX + dx * 1.05} 1184`} w={2} o={0.48} />)}
        <Wr d={`M${CX - 44} 1274 Q${CX} 1264 ${CX + 44} 1274`} w={2.6} o={0.5} />
        <Wr d={`M${CX - 30} 1292 Q${CX} 1286 ${CX + 30} 1292`} w={2} o={0.35} />
        {/* родинка */}
        <circle cx={CX + 128} cy={1214} r={6} fill="#6a3a2a" opacity={0.75} />

        {/* нос: две линии, кончик, крылья, ноздри */}
        <Wr d={`M${CX - 24} 975 C${CX - 28} 1020 ${CX - 32} 1060 ${CX - 40} 1088`} w={2.6} o={0.5} />
        <Wr d={`M${CX + 24} 975 C${CX + 28} 1020 ${CX + 32} 1060 ${CX + 40} 1088`} w={2.6} o={0.5} />
        <ellipse cx={CX + 6} cy={1094} rx={46} ry={34} fill="#e6b09a" opacity={0.85} filter={`url(#${P}b4)`} />
        <ellipse cx={CX - 6} cy={1082} rx={18} ry={10} fill="#fbe0cc" opacity={0.7} filter={`url(#${P}b4)`} />
        {[-1, 1].map((s) => (
          <g key={`n${s}`}>
            <path d={`M${CX + s * 40} 1082 C${CX + s * 70} 1088 ${CX + s * 72} 1122 ${CX + s * 44} 1126`} stroke="#6b3d2e" strokeWidth={3} fill="none" opacity={0.7} />
            <ellipse cx={CX + s * 25} cy={1118} rx={15} ry={8} fill="#3b1c17" transform={`rotate(${s * 18} ${CX + s * 25} 1118)`} />
          </g>
        ))}
        <ellipse cx={CX} cy={1130} rx={60} ry={14} fill="#8a5646" opacity={0.42} filter={`url(#${P}b10)`} />

        {/* глаза: добрые, чуть прищуренные */}
        {[-1, 1].map((s) => (
          <Eye key={s} id={`grEye${s}`} x={CX + s * 108} y={994} w={46} h={18 * lid * (1 - sm * 0.25)} iris="#7d8f9c" irisR={15} ring="#3c4c58" lid="#c99079" look={look} smile={sm} fold={1.1} line="#6b3d2e" />
        ))}
        {[...R.browL, ...R.browR].map((b, i) => <line key={i} x1={b.x} y1={b.y} x2={b.x2} y2={b.y2} stroke={b.c} strokeWidth={b.w} strokeLinecap="round" />)}

        {/* рот: тонкие губы, мягкая улыбка */}
        <path d={`M${CX - 56} ${1206 - sm * 10} Q${CX - 28} 1194 ${CX} 1199 Q${CX + 28} 1194 ${CX + 56} ${1206 - sm * 10} Q${CX} ${1210 + mo * 0.3} ${CX - 56} ${1206 - sm * 10} Z`} fill="#b07a74" />
        {mo > 0.8 && <ellipse cx={CX} cy={1210 + mo * 0.45} rx={38} ry={mo * 0.55} fill="#3d1715" />}
        <path d={`M${CX - 50} ${1208 - sm * 8 + mo * 0.9} Q${CX} ${1230 + mo} ${CX + 50} ${1208 - sm * 8 + mo * 0.9} Q${CX} ${1214 + mo * 0.9} ${CX - 50} ${1208 - sm * 8 + mo * 0.9} Z`} fill="#c08680" />
        <path d={`M${CX - 60} ${1208 - sm * 12} Q${CX} ${1214 + mo * 0.6 + sm * 4} ${CX + 60} ${1208 - sm * 12}`} stroke="#4e221e" strokeWidth={3} fill="none" strokeLinecap="round" />
        {[-1, 1].map((s) => <Wr key={`mc${s}`} d={`M${CX + s * 60} ${1206 - sm * 12} Q${CX + s * 72} ${1200 - sm * 6} ${CX + s * 76} ${1212}`} w={2.4} o={0.5} />)}
        <ellipse cx={CX} cy={1238 + mo} rx={32} ry={7} fill="#f2c8ae" opacity={0.5} filter={`url(#${P}b4)`} />
      </g>

      {/* ---------- седые волосы из-под платка: пробор посередине ---------- */}
      <path d={`M${CX - 230} 860 C${CX - 210} 770 ${CX - 120} 736 ${CX} 740 C${CX + 120} 736 ${CX + 210} 770 ${CX + 230} 860 C${CX + 190} 820 ${CX + 120} 800 ${CX} 790 C${CX - 120} 800 ${CX - 190} 820 ${CX - 230} 860 Z`} fill="#d6d1c8" />
      <path d={`M${CX - 230} 860 C${CX - 190} 820 ${CX - 120} 800 ${CX} 790 C${CX + 120} 800 ${CX + 190} 820 ${CX + 230} 860`} stroke="#8a847a" strokeWidth={2} fill="none" opacity={0.6} />
      {R.hair.map((h, i) => <path key={i} d={h.d} stroke={h.c} strokeWidth={h.w} fill="none" strokeLinecap="round" opacity={0.9} />)}
      <ellipse cx={CX - 70} cy={760} rx={70} ry={10} fill="#fff" opacity={0.35} filter={`url(#${P}b4)`} />
      {/* выбившиеся пряди */}
      <path d={`M${CX - 222} 860 q -14 40 -2 80`} stroke="#e8e4dc" strokeWidth={2} fill="none" />
      <path d={`M${CX + 224} 858 q 12 44 0 86`} stroke="#d0cbc2" strokeWidth={2} fill="none" />

      {/* ---------- платок спереди: рамка вокруг лица, складки, узор, кайма ---------- */}
      <g clipPath="url(#grScarf)">
        <path d={outD} fill="url(#grScarfG)" />
        {R.flowers.map((fl, i) => (
          <g key={i} transform={`translate(${fl.x} ${fl.y}) rotate(${fl.rot}) scale(${fl.s})`} opacity={0.9}>
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-9} rx={5} ry={9} fill="#f4e8d8" transform={`rotate(${a})`} />)}
            <circle r={4.5} fill="#e8b840" />
          </g>
        ))}
        {/* складки ткани от узла вверх */}
        {[-1, 1].map((s) => [0, 1, 2, 3, 4].map((k) => (
          <path key={`fd${s}${k}`} d={`M${CX + s * 40} 1380 C${CX + s * (180 + k * 20)} ${1250 - k * 60} ${CX + s * (270 + k * 8)} ${1050 - k * 70} ${CX + s * (250 - k * 30)} ${800 - k * 50}`} stroke="#2a0810" strokeWidth={14} fill="none" opacity={0.28} filter={`url(#${P}b10)`} />
        )))}
        <path d={`M${CX - 230} 700 C${CX - 120} 600 ${CX + 80} 590 ${CX + 200} 650`} stroke="#ffb0a0" strokeWidth={40} fill="none" opacity={0.22} filter={`url(#${P}b18)`} />
        {/* тень от платка на лицо */}
        <path d={inD} fill="none" stroke="#2a0a10" strokeWidth={16} opacity={0.4} filter={`url(#${P}b4)`} />
      </g>
      <path d={inD} fill="none" stroke="#3a0c14" strokeWidth={9} />
      <path d={inD} fill="none" stroke="#e8c070" strokeWidth={3} strokeDasharray="10 8" opacity={0.8} />
      <path d={outD} fill="none" stroke="#2a0810" strokeWidth={3} />

      {/* ---------- узел под подбородком и концы платка ---------- */}
      <path d={`M${CX + 10} 1372 C${CX + 70} 1420 ${CX + 120} 1520 ${CX + 170} 1620 L${CX + 110} 1640 C${CX + 70} 1540 ${CX + 30} 1460 ${CX} 1400 Z`} fill="url(#grScarfG)" stroke="#2a0810" strokeWidth={3} />
      <path d={`M${CX - 10} 1372 C${CX - 40} 1440 ${CX - 70} 1520 ${CX - 90} 1600 L${CX - 30} 1610 C${CX - 20} 1520 ${CX - 6} 1450 ${CX} 1400 Z`} fill="url(#grScarfG)" stroke="#2a0810" strokeWidth={3} />
      <ellipse cx={CX} cy={1386} rx={48} ry={34} fill={scarf2} stroke="#2a0810" strokeWidth={3} />
      <path d={`M${CX - 30} 1380 q 30 -16 60 0`} stroke="#ffb0a0" strokeWidth={5} fill="none" opacity={0.4} />
      <path d={`M${CX - 20} 1398 q 20 14 40 0`} stroke="#2a0810" strokeWidth={3} fill="none" opacity={0.6} />
      <path d={G_HEAD} fill="none" stroke="#6b3d2e" strokeWidth={3} clipPath="url(#grScarf)" />
    </svg>
  );
};

// ============================== ВНУК, 8 ЛЕТ ==============================
const B_HEAD = mirror([
  [0, 600], [112, 608], [192, 650], [240, 730], [256, 830], [254, 930], [246, 1020], [232, 1100], [206, 1170],
  [164, 1228], [100, 1264], [0, 1276],
]);
export const BoyPortrait: React.FC<FamProps & { shirt?: string; shirt2?: string }> = ({ blink = 0, mouth = 0, look = 0, smile = 0.4, fear = 0, shirt = "#4f8a54", shirt2 = "#2e5a34" }) => {
  const R = useMemo(() => {
    const r = mulberry(77);
    const brow = (side: 1 | -1) => Array.from({ length: 60 }, () => {
      const u = r();
      const x = CX + side * (50 + u * 110);
      const y = 926 - Math.sin(u * Math.PI * 0.85 + 0.25) * 16 + (r() - 0.5) * 10;
      const a = -0.3 - r() * 0.4;
      const L = 12 + r() * 12;
      return { x, y, x2: x + Math.cos(a) * L * side, y2: y + Math.sin(a) * L * 0.5 - 2, c: r() > 0.5 ? "#5a3420" : "#3a1e10", w: 3 + r() * 2.4 };
    });
    const freckles = Array.from({ length: 34 }, () => {
      const s = r() > 0.5 ? 1 : -1;
      return { x: CX + s * (30 + r() * 150), y: 1030 + r() * 60, r: 2 + r() * 3, o: 0.25 + r() * 0.3 };
    });
    const strands = Array.from({ length: 120 }, () => {
      const t = r(), side = r() > 0.5 ? 1 : -1;
      const x0 = CX + side * r() * 200, y0 = 600 + r() * 60;
      const x1 = x0 + side * (20 + r() * 60) + (t - 0.5) * 40, y1 = 780 + r() * 110;
      return { d: `M${x0} ${y0} Q${(x0 + x1) / 2 + side * 20} ${(y0 + y1) / 2 - 20} ${x1} ${y1}`, c: ["#5a3420", "#3e2214", "#7a4a2c", "#2c180c"][Math.floor(r() * 4)], w: 2 + r() * 3 };
    });
    return { browL: brow(-1), browR: brow(1), freckles, strands };
  }, []);
  const lid = 1 - blink;
  const mo = mouth * 34;
  const sm = smile;
  const P = "by";
  // причёска: шапка волос + чёлка зубцами
  const HAIR = smoothClosed([
    [CX - 266, 920], [CX - 272, 770], [CX - 222, 646], [CX - 120, 580], [CX, 562], [CX + 120, 576], [CX + 224, 642], [CX + 274, 760], [CX + 268, 920],
    [CX + 250, 860], [CX + 226, 846], [CX + 196, 812], [CX + 168, 836], [CX + 132, 812], [CX + 96, 842], [CX + 52, 826], [CX + 14, 852], [CX - 26, 828],
    [CX - 64, 846], [CX - 104, 820], [CX - 146, 838], [CX - 186, 818], [CX - 222, 846], [CX - 248, 870],
  ]);
  return (
    <svg viewBox="70 190 940 1671" width="100%" height="100%" style={{ position: "absolute", inset: 0, filter: "saturate(0.94) blur(0.6px)" }}>
      <defs>
        <SkinFilters p={P} seed={21} />
        <clipPath id="byHead"><path d={B_HEAD} /></clipPath>
        <clipPath id="byHair"><path d={HAIR} /></clipPath>
        <radialGradient id="byVol" cx="50%" cy="44%" r="62%">
          <stop offset="0%" stopColor="#f8dcc4" /><stop offset="55%" stopColor="#ecbea2" /><stop offset="85%" stopColor="#d39c82" /><stop offset="100%" stopColor="#b07a64" />
        </radialGradient>
        <radialGradient id="byHairG" cx="40%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#8a5a36" /><stop offset="60%" stopColor="#5a3420" /><stop offset="100%" stopColor="#2a160a" />
        </radialGradient>
        <linearGradient id="byShirt" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={shirt} /><stop offset="0.5" stopColor={shirt} /><stop offset="1" stopColor={shirt2} />
        </linearGradient>
      </defs>
      {/* футболка в полоску */}
      <defs><clipPath id="byShirtC"><path d="M150 1980 C170 1600 310 1420 540 1398 C770 1420 910 1600 930 1980 Z" /></clipPath></defs>
      <path d="M150 1980 C170 1600 310 1420 540 1398 C770 1420 910 1600 930 1980 Z" fill="url(#byShirt)" stroke="#1d2a20" strokeWidth={3} />
      <g clipPath="url(#byShirtC)">
        {[1500, 1590, 1680, 1770, 1860, 1950].map((y) => <path key={y} d={`M100 ${y + 30} Q540 ${y - 24} 980 ${y + 30}`} stroke="#e8e0c8" strokeWidth={26} fill="none" opacity={0.6} />)}
        {[-1, 1].map((s) => <path key={s} d={`M${CX + s * 250} 1560 q ${s * 30} 160 ${s * 20} 420`} stroke="#000" strokeWidth={60} opacity={0.22} fill="none" filter={`url(#${P}b18)`} />)}
        <path d="M200 1980 C220 1640 330 1470 540 1450" stroke="#fff" strokeWidth={40} opacity={0.08} fill="none" filter={`url(#${P}b18)`} />
      </g>
      {/* шея */}
      <defs><clipPath id="byNeck"><path d="M466 1200 C470 1290 464 1350 452 1412 L628 1412 C616 1350 610 1290 614 1200 Z" /></clipPath></defs>
      <path d="M466 1200 C470 1290 464 1350 452 1412 L628 1412 C616 1350 610 1290 614 1200 Z" fill="#e4b094" stroke="#6b3d2e" strokeWidth={2.5} />
      <g clipPath="url(#byNeck)"><ellipse cx={CX} cy={1286} rx={140} ry={50} fill="#8a5646" opacity={0.65} filter={`url(#${P}b18)`} /></g>
      <path d="M446 1410 Q540 1462 634 1410" stroke="#2e5a34" strokeWidth={26} fill="none" />
      <path d="M446 1410 Q540 1462 634 1410" stroke="#6aa070" strokeWidth={8} fill="none" opacity={0.6} />

      {/* уши — у детей заметнее */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${CX + s * 246} 950 C${CX + s * 306} 916 ${CX + s * 320} 1000 ${CX + s * 304} 1056 C${CX + s * 294} 1100 ${CX + s * 272} 1122 ${CX + s * 244} 1110 Z`} fill="#eab49a" stroke="#6b3d2e" strokeWidth={2.5} />
          <path d={`M${CX + s * 260} 978 C${CX + s * 292} 968 ${CX + s * 294} 1030 ${CX + s * 278} 1068`} stroke="#b87a62" strokeWidth={3} fill="none" opacity={0.7} />
          <ellipse cx={CX + s * 272} cy={1020} rx={12} ry={30} fill="#d47a70" opacity={0.35} filter={`url(#${P}b4)`} />
        </g>
      ))}

      <path d={B_HEAD} fill="url(#byVol)" />
      <g clipPath="url(#byHead)">
        <rect x={0} y={580} width={1080} height={760} fill="url(#byVol)" />
        <ellipse cx={CX - 20} cy={850} rx={150} ry={50} fill="#fff0e0" opacity={0.6} filter={`url(#${P}b28)`} />
        {[-1, 1].map((s) => <ellipse key={s} cx={CX + s * 236} cy={930} rx={40} ry={100} fill="#a8705c" opacity={0.45} filter={`url(#${P}b28)`} />)}
        {[-1, 1].map((s) => <ellipse key={`r${s}`} cx={CX + s * 158} cy={1080 - sm * 8} rx={80} ry={56} fill="#e88a84" opacity={0.42} filter={`url(#${P}b28)`} />)}
        {[-1, 1].map((s) => <ellipse key={`cb${s}`} cx={CX + s * 150} cy={1050} rx={60} ry={34} fill="#fff0e4" opacity={0.4} filter={`url(#${P}b18)`} />)}
        {[-1, 1].map((s) => <ellipse key={`es${s}`} cx={CX + s * 110} cy={996} rx={70} ry={40} fill="#a87080" opacity={0.18} filter={`url(#${P}b18)`} />)}
        {[-1, 1].map((s) => <ellipse key={`j${s}`} cx={CX + s * 190} cy={1180} rx={60} ry={60} fill="#b07a64" opacity={0.4} filter={`url(#${P}b28)`} />)}
        <ellipse cx={CX} cy={1290} rx={170} ry={50} fill="#8a5646" opacity={0.4} filter={`url(#${P}b28)`} />
        <ellipse cx={CX} cy={1230} rx={56} ry={24} fill="#fff0e4" opacity={0.45} filter={`url(#${P}b18)`} />
        <rect x={0} y={580} width={1080} height={760} filter={`url(#${P}blot)`} opacity={0.14} />
        <rect x={0} y={580} width={1080} height={760} filter={`url(#${P}tex)`} opacity={0.12} style={{ mixBlendMode: "multiply" }} />
        {/* тень чёлки на лоб */}
        <path d={`M${CX - 250} 860 Q${CX} 820 ${CX + 250} 860 L${CX + 250} 920 Q${CX} 880 ${CX - 250} 920 Z`} fill="#6a3a2a" opacity={0.35} filter={`url(#${P}b18)`} />
        {R.freckles.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#b0644a" opacity={p.o} filter={`url(#${P}b2)`} />)}

        {/* нос: маленький, вздёрнутый */}
        <Wr d={`M${CX - 20} 1000 C${CX - 22} 1030 ${CX - 26} 1056 ${CX - 32} 1076`} w={2.2} o={0.35} />
        <Wr d={`M${CX + 20} 1000 C${CX + 22} 1030 ${CX + 26} 1056 ${CX + 32} 1076`} w={2.2} o={0.35} />
        <ellipse cx={CX + 4} cy={1080} rx={38} ry={28} fill="#f0bea4" opacity={0.85} filter={`url(#${P}b4)`} />
        <ellipse cx={CX - 6} cy={1068} rx={16} ry={9} fill="#fff0e4" opacity={0.75} filter={`url(#${P}b4)`} />
        {[-1, 1].map((s) => (
          <g key={`n${s}`}>
            <path d={`M${CX + s * 32} 1072 C${CX + s * 56} 1078 ${CX + s * 58} 1104 ${CX + s * 36} 1108`} stroke="#8a4a3a" strokeWidth={2.5} fill="none" opacity={0.6} />
            <ellipse cx={CX + s * 20} cy={1102} rx={12} ry={7} fill="#5a2a20" transform={`rotate(${s * 18} ${CX + s * 20} 1102)`} />
          </g>
        ))}
        <ellipse cx={CX} cy={1112} rx={46} ry={11} fill="#b07a64" opacity={0.35} filter={`url(#${P}b10)`} />

        {/* глаза: крупнее, карие, с ресницами */}
        {[-1, 1].map((s) => (
          <Eye key={s} id={`byEye${s}`} x={CX + s * 112} y={1000} w={52} h={26 * lid * (1 + fear * 0.35)} iris="#7a5030" irisR={21} ring="#3a2010" lid="#e0aa90" look={look} lashes smile={sm * 0.5} fold={0.5} line="#8a4a3a" />
        ))}
        <g transform={`translate(0 ${-fear * 16})`}>{[...R.browL, ...R.browR].map((b, i) => <line key={i} x1={b.x} y1={b.y - (Math.abs(b.x - CX) < 100 ? fear * 8 : 0)} x2={b.x2} y2={b.y2 - (Math.abs(b.x2 - CX) < 100 ? fear * 8 : 0)} stroke={b.c} strokeWidth={b.w} strokeLinecap="round" />)}</g>

        {/* рот: детский, полуулыбка */}
        <path d={`M${CX - 46} ${1178 - sm * 8} Q${CX - 22} 1168 ${CX} 1172 Q${CX + 22} 1168 ${CX + 46} ${1178 - sm * 8} Q${CX} ${1182 + mo * 0.3} ${CX - 46} ${1178 - sm * 8} Z`} fill="#c8766e" />
        {mo > 0.8 && <ellipse cx={CX} cy={1184 + mo * 0.45} rx={30} ry={mo * 0.55} fill="#3d1715" />}
        <path d={`M${CX - 40} ${1180 - sm * 6 + mo * 0.9} Q${CX} ${1204 + mo} ${CX + 40} ${1180 - sm * 6 + mo * 0.9} Q${CX} ${1186 + mo * 0.9} ${CX - 40} ${1180 - sm * 6 + mo * 0.9} Z`} fill="#d88a82" />
        <path d={`M${CX - 50} ${1178 - sm * 10} Q${CX} ${1186 + mo * 0.6 + sm * 4} ${CX + 50} ${1178 - sm * 10}`} stroke="#6a2a24" strokeWidth={3} fill="none" strokeLinecap="round" />
        {[-1, 1].map((s) => <ellipse key={`dm${s}`} cx={CX + s * 60} cy={1176 - sm * 8} rx={8} ry={6} fill="#b07060" opacity={0.4 * sm} filter={`url(#${P}b4)`} />)}
        <ellipse cx={CX} cy={1212 + mo} rx={28} ry={7} fill="#fff0e4" opacity={0.5} filter={`url(#${P}b4)`} />
      </g>
      <path d={B_HEAD} fill="none" stroke="#6b3d2e" strokeWidth={3} />

      {/* волосы: шапка, пряди, блик, чёлка */}
      <path d={HAIR} fill="url(#byHairG)" />
      <g clipPath="url(#byHair)">
        {R.strands.map((h, i) => <path key={i} d={h.d} stroke={h.c} strokeWidth={h.w} fill="none" strokeLinecap="round" opacity={0.85} />)}
        <path d={`M${CX - 200} 680 Q${CX - 40} 600 ${CX + 140} 650`} stroke="#c89060" strokeWidth={30} fill="none" opacity={0.35} filter={`url(#${P}b10)`} />
      </g>
      <path d={HAIR} fill="none" stroke="#1e0e06" strokeWidth={2} opacity={0.7} />
      {[[-190, 0.9], [-120, 1.3], [-40, 0.8], [40, 1.2], [110, 0.7], [180, 1.1]].map(([dx, k], i) => (
        <path key={i} d={`M${CX + dx} 800 q ${i % 2 ? 10 : -10} ${30 * k} ${i % 2 ? 4 : -6} ${54 * k}`} stroke={i % 2 ? "#4a2a16" : "#6a4024"} strokeWidth={5} fill="none" strokeLinecap="round" />
      ))}
    </svg>
  );
};

// тёплый фон портрета: почти чёрный + янтарное пятно сбоку-сзади
export const PortraitBG: React.FC<{ hue?: string }> = ({ hue = "#7a4a22" }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 60% 45% at 72% 38%, ${hue} 0%, #140d08 70%)` }} />
);
