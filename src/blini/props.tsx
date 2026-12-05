// «Бабушкины блины» — кухня и предметы. Координаты сцены: пол FLOOR, ширина STAGE_W, 1 м ≈ 620 px.
import React from "react";
import { R } from "./common";

export const FLOOR = 1500, STAGE_W = 1800, M = 620;
export const STOVE = { x0: 880, x1: 1330, top: FLOOR - 0.82 * M }; // плита
export const PAN = { x: 1150, y: STOVE.top - 8 };                     // сковорода на дальней конфорке справа
export const STACK = { x: 960, y: STOVE.top - 4 };                    // стопка на левом краю плиты
export const STOOL = { x: 790, h: 0.42 * M };
export const TABLE = { x0: 230, x1: 660, top: FLOOR - 0.74 * M };
export const PLATE_T = { x: 470, y: TABLE.top - 6 };                  // тарелка на столе
export const DOOR = { x0: 1440, x1: 1720, y0: FLOOR - 2.05 * M };
export const CAT = { x: 1400, y: FLOOR };

export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="bWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6d8b8" /><stop offset="1" stopColor="#cdbb94" /></linearGradient>
    <linearGradient id="bTile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8d2c8" /><stop offset="1" stopColor="#8eb0a4" /></linearGradient>
    <linearGradient id="bFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4a2a" /><stop offset="1" stopColor="#4a2a16" /></linearGradient>
    <linearGradient id="bEnamel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d8d4cc" /><stop offset="0.35" stopColor="#f6f4ee" /><stop offset="1" stopColor="#bcb6ac" /></linearGradient>
    <linearGradient id="bIron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4a4e" /><stop offset="1" stopColor="#141416" /></linearGradient>
    <radialGradient id="bCake" cx="0.45" cy="0.4" r="0.7"><stop offset="0" stopColor="#f3c46a" /><stop offset="0.6" stopColor="#dc9a3e" /><stop offset="1" stopColor="#a8622a" /></radialGradient>
    <radialGradient id="bCakeRaw" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#f6e6b8" /><stop offset="1" stopColor="#e8c888" /></radialGradient>
    <linearGradient id="bWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9a6438" /><stop offset="1" stopColor="#5e3a1e" /></linearGradient>
    <linearGradient id="bCloth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e8e2d6" /><stop offset="1" stopColor="#d0c8b8" /></linearGradient>
    <pattern id="bCheck" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#efe6d6" /><rect width="30" height="30" fill="#c8483a" opacity={0.75} /><rect x="30" y="30" width="30" height="30" fill="#c8483a" opacity={0.75} /></pattern>
    <linearGradient id="bChrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f4f6" /><stop offset="0.5" stopColor="#9a9ca4" /><stop offset="1" stopColor="#e0e2e6" /></linearGradient>
    <linearGradient id="bSun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff2c8" stopOpacity={0.55} /><stop offset="1" stopColor="#fff2c8" stopOpacity={0} /></linearGradient>
    <filter id="bs4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" /></filter>
    <filter id="bs10" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
    <filter id="bs24" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="24" /></filter>
  </defs>
);

/** блин (вид сверху-сбоку): кружевной край, дырочки */
export const Pancake: React.FC<{ x?: number; y?: number; rx?: number; ry?: number; raw?: number; k?: string; shine?: number }> = ({ x = 0, y = 0, rx = 120, ry = 34, raw = 0, k = "a", shine = 0 }) => {
  const pts = Array.from({ length: 28 }).map((_, i) => {
    const a = (i / 28) * Math.PI * 2, j = 1 + (R(k + "e" + i) - 0.5) * 0.08;
    return `${(x + Math.cos(a) * rx * j).toFixed(1)},${(y + Math.sin(a) * ry * j).toFixed(1)}`;
  });
  return (
    <g>
      <polygon points={pts.join(" ")} fill="url(#bCake)" stroke="#7a4218" strokeWidth={2} />
      {raw > 0 && <ellipse cx={x} cy={y} rx={rx * 0.8} ry={ry * 0.8} fill="url(#bCakeRaw)" opacity={raw} />}
      {Array.from({ length: 16 }).map((_, i) => <ellipse key={i} cx={x + (R(k + "hx" + i) - 0.5) * rx * 1.5} cy={y + (R(k + "hy" + i) - 0.5) * ry * 1.4} rx={3 + R(k + "hr" + i) * 5} ry={2 + R(k + "hr" + i) * 2} fill="#8a4a1a" opacity={0.55} />)}
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke="#6a3410" strokeWidth={5} strokeDasharray="3 7" opacity={0.6} />
      {shine > 0 && <ellipse cx={x - rx * 0.2} cy={y - ry * 0.25} rx={rx * 0.55} ry={ry * 0.35} fill="#fff6d0" opacity={0.35 * shine} filter="url(#bs4)" />}
    </g>
  );
};

/** блин комом */
export const Crumpled: React.FC<{ x?: number; y?: number; s?: number }> = ({ x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -70,0 C -80,-30 -40,-52 -10,-40 C 10,-62 54,-50 62,-24 C 84,-12 76,12 50,16 C 20,26 -30,24 -56,14 C -76,10 -80,6 -70,0 Z" fill="url(#bCake)" stroke="#7a4218" strokeWidth={3} />
    <path d="M -40,-18 C -20,-30 10,-10 30,-26 M -30,4 C 0,-6 24,8 48,-4" stroke="#8a4a1a" strokeWidth={5} fill="none" opacity={0.6} />
    <ellipse cx={-6} cy={-14} rx={30} ry={14} fill="url(#bCakeRaw)" opacity={0.7} />
  </g>
);

/** стопка блинов на тарелке. n — сколько блинов, warm — пар */
export const Stack: React.FC<{ x: number; y: number; n: number; f: number; steam?: number; s?: number; cover?: boolean }> = ({ x, y, n, f, steam = 1, s = 1, cover }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={150} ry={30} fill="#000" opacity={0.3} filter="url(#bs4)" />
    <ellipse cx={0} cy={0} rx={140} ry={30} fill="#f4efe4" stroke="#6a6458" strokeWidth={3} />
    <ellipse cx={0} cy={-2} rx={110} ry={20} fill="#e0d8c8" />
    {Array.from({ length: n }).map((_, i) => <Pancake key={i} x={(R("st" + i) - 0.5) * 8} y={-8 - i * 7} rx={112} ry={26} k={"s" + i} shine={i === n - 1 ? 1 : 0} />)}
    {cover && <g><path d={`M -120,${-14 - n * 7} Q 0,${-80 - n * 7} 120,${-14 - n * 7} Z`} fill="#f4efe4" stroke="#6a6458" strokeWidth={3} /><path d={`M -80,${-34 - n * 7} Q 0,${-66 - n * 7} 60,${-40 - n * 7}`} stroke="#fff" strokeWidth={8} opacity={0.6} fill="none" /></g>}
    {steam > 0 && [0, 1, 2].map((i) => {
      const ph = (f * 1.2 + i * 33) % 100;
      return <path key={i} d={`M ${-50 + i * 50},${-30 - n * 7 - ph} q 18,-30 0,-60 q -18,-30 0,-60`} stroke="#fff" strokeWidth={12} fill="none" opacity={0.22 * steam * (1 - ph / 100)} filter="url(#bs4)" />;
    })}
  </g>
);

/** чугунная сковорода, ручка влево. pancake: 0 — пусто; content рисуется внутри */
export const Pan: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; flame?: number; f?: number }> = ({ x, y, s = 1, children, flame = 1, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {flame > 0 && Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${-90 + i * 22},14 q 4,${-16 - Math.sin(f * 0.9 + i) * 4} 8,0`} fill="#5aa0ff" opacity={0.85 * flame} />)}
    <rect x={-310} y={-14} width={190} height={22} rx={10} fill="url(#bIron)" transform="rotate(-6 -120 0)" />
    <ellipse cx={0} cy={0} rx={150} ry={40} fill="url(#bIron)" />
    <ellipse cx={0} cy={-8} rx={138} ry={33} fill="#1c1c1e" />
    <ellipse cx={-30} cy={-16} rx={70} ry={12} fill="#fff" opacity={0.08} />
    {children}
  </g>
);

/** газовая плита «как у бабушки» */
export const Stove: React.FC<{ f: number; flame?: number }> = ({ f, flame = 1 }) => {
  const { x0, x1, top } = STOVE;
  return (
    <g>
      <rect x={x0 - 6} y={top - 16} width={x1 - x0 + 12} height={22} rx={6} fill="#e8e4dc" stroke="#3a3632" strokeWidth={3} />
      <rect x={x0} y={top + 6} width={x1 - x0} height={FLOOR - top - 6} fill="url(#bEnamel)" stroke="#3a3632" strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <g key={i}><circle cx={x0 + 70 + i * 104} cy={top + 46} r={20} fill="#2a2826" /><rect x={x0 + 66 + i * 104} y={top + 30} width={8} height={18} fill="#d8d4cc" /></g>)}
      <rect x={x0 + 40} y={top + 96} width={x1 - x0 - 80} height={FLOOR - top - 170} rx={10} fill="#e4e0d6" stroke="#5a5650" strokeWidth={4} />
      <rect x={x0 + 110} y={top + 170} width={x1 - x0 - 220} height={150} rx={8} fill="#1a1614" />
      <rect x={x0 + 110} y={top + 170} width={x1 - x0 - 220} height={150} rx={8} fill="#ff8a3a" opacity={0.12 * flame} />
      <rect x={x0 + 80} y={top + 120} width={x1 - x0 - 160} height={18} rx={9} fill="url(#bChrome)" />
      <rect x={x0} y={FLOOR - 50} width={x1 - x0} height={50} fill="#2a2622" />
      {/* левая конфорка (холодная) */}
      <ellipse cx={STACK.x} cy={top - 6} rx={70} ry={14} fill="#2a2826" />
      {flame > 0 && <ellipse cx={PAN.x} cy={top - 6} rx={110} ry={20} fill="#3a7aff" opacity={0.2 * flame} filter="url(#bs10)" />}
      <rect x={x0 + 20} y={top - 4} width={x1 - x0 - 40} height={4} fill="#fff" opacity={0.25} />
      {void f}
    </g>
  );
};

export const Stool: React.FC<{ x: number }> = ({ x }) => {
  const h = STOOL.h, w = 0.36 * M;
  return (
    <g>
      <ellipse cx={x} cy={FLOOR + 4} rx={w * 0.6} ry={12} fill="#000" opacity={0.4} filter="url(#bs4)" />
      <rect x={x - w / 2} y={FLOOR - h} width={w} height={26} rx={6} fill="url(#bWood)" stroke="#2a1608" strokeWidth={3} />
      <rect x={x - w / 2 + 14} y={FLOOR - h + 26} width={18} height={h - 26} fill="#5a3418" stroke="#2a1608" strokeWidth={2} />
      <rect x={x + w / 2 - 32} y={FLOOR - h + 26} width={18} height={h - 26} fill="#5a3418" stroke="#2a1608" strokeWidth={2} />
      <rect x={x - w / 2 + 20} y={FLOOR - h * 0.4} width={w - 40} height={12} fill="#4a2a12" />
      <path d={`M ${x - w / 2 + 8},${FLOOR - h + 6} L ${x + w / 2 - 8},${FLOOR - h + 6}`} stroke="#fff" strokeWidth={3} opacity={0.2} />
    </g>
  );
};

/** кошка сидит; eat 0..1 — наклон к еде, tail — фаза хвоста */
export const Cat: React.FC<{ x: number; y: number; eat?: number; look?: number; s?: number }> = ({ x, y, eat = 0, look = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={90} ry={14} fill="#000" opacity={0.45} filter="url(#bs4)" />
    {/* хвост */}
    <path d="M 50,-10 C 110,-10 120,-60 96,-90" stroke="#6a625a" strokeWidth={18} fill="none" strokeLinecap="round" />
    {/* тело */}
    <path d="M -50,0 C -60,-80 -40,-150 0,-160 C 40,-150 60,-80 54,0 Z" fill="#8a8078" />
    <path d="M -30,-10 C -36,-70 -20,-120 0,-126 C 18,-110 22,-60 16,-10 Z" fill="#c8c0b4" opacity={0.7} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-48 + i * 4},${-60 - i * 30} q 20,8 30,-2`} stroke="#4a443e" strokeWidth={6} fill="none" opacity={0.6} />)}
    <rect x={-30} y={-24} width={20} height={26} rx={9} fill="#c8c0b4" /><rect x={8} y={-24} width={20} height={26} rx={9} fill="#c8c0b4" />
    {/* голова */}
    <g transform={`translate(${look * 8} ${-160 + eat * 120}) rotate(${eat * 28})`}>
      <path d="M -44,-20 L -40,-74 L -12,-44 Z" fill="#7a7068" /><path d="M 44,-20 L 40,-74 L 12,-44 Z" fill="#7a7068" />
      <path d="M -36,-30 L -34,-60 L -18,-40 Z" fill="#d8a0a0" /><path d="M 36,-30 L 34,-60 L 18,-40 Z" fill="#d8a0a0" />
      <ellipse cx={0} cy={-6} rx={48} ry={40} fill="#8a8078" />
      <ellipse cx={0} cy={14} rx={26} ry={16} fill="#d8d0c4" />
      {eat < 0.5 ? <>
        <ellipse cx={-18 + look * 4} cy={-12} rx={9} ry={11} fill="#c8d040" /><ellipse cx={18 + look * 4} cy={-12} rx={9} ry={11} fill="#c8d040" />
        <ellipse cx={-18 + look * 5} cy={-12} rx={3} ry={9} fill="#141414" /><ellipse cx={18 + look * 5} cy={-12} rx={3} ry={9} fill="#141414" />
      </> : <><path d="M -26,-12 q 8,6 16,0" stroke="#2a2420" strokeWidth={4} fill="none" /><path d="M 10,-12 q 8,6 16,0" stroke="#2a2420" strokeWidth={4} fill="none" /></>}
      <path d="M -5,6 L 5,6 L 0,12 Z" fill="#c87878" />
      {[-1, 1].map((k) => <g key={k}>{[0, 1, 2].map((i) => <line key={i} x1={k * 14} y1={12 + i * 4} x2={k * 54} y2={4 + i * 10} stroke="#fff" strokeWidth={2} opacity={0.6} />)}</g>)}
    </g>
  </g>
);

/** миска кошки */
export const CatBowl: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g><ellipse cx={x} cy={y - 4} rx={56} ry={16} fill="#3a6aa8" stroke="#1a2a48" strokeWidth={3} /><ellipse cx={x} cy={y - 10} rx={44} ry={9} fill="#2a4a78" /></g>
);

/** кухня: стена, плитка, окно с утренним солнцем, стол, дверь, часы. door: 0 — закрыта, 1 — открыта настежь */
export const Kitchen: React.FC<{ f: number; door?: number; sun?: number; evening?: number }> = ({ f, door = 0, sun = 1, evening = 0 }) => {
  const dw = DOOR.x1 - DOOR.x0;
  return (
    <g>
      <rect x={-600} y={-400} width={STAGE_W + 1200} height={FLOOR + 400} fill="url(#bWall)" />
      <rect x={-600} y={FLOOR - 1.4 * M} width={STAGE_W + 1200} height={1.4 * M} fill="url(#bTile)" />
      {Array.from({ length: 50 }).map((_, i) => <line key={"v" + i} x1={-600 + i * 64} y1={FLOOR - 1.4 * M} x2={-600 + i * 64} y2={FLOOR} stroke="#6a8a80" strokeWidth={2} opacity={0.5} />)}
      {Array.from({ length: 14 }).map((_, i) => <line key={"h" + i} x1={-600} y1={FLOOR - 1.4 * M + i * 64} x2={STAGE_W + 600} y2={FLOOR - 1.4 * M + i * 64} stroke="#6a8a80" strokeWidth={2} opacity={0.5} />)}
      <rect x={-600} y={FLOOR - 1.4 * M - 10} width={STAGE_W + 1200} height={12} fill="#7a9a8e" />
      {/* окно над столом */}
      <rect x={300} y={330} width={420} height={500} fill="#e8e0cc" stroke="#3a3228" strokeWidth={5} />
      <rect x={322} y={352} width={376} height={456} fill={evening ? "#2a3260" : "#cfe4f4"} />
      {!evening && <><rect x={322} y={600} width={376} height={208} fill="#a8c890" /><circle cx={600} cy={430} r={46} fill="#fff6d0" /></>}
      <line x1={510} y1={352} x2={510} y2={808} stroke="#e8e0cc" strokeWidth={16} />
      <line x1={322} y1={560} x2={698} y2={560} stroke="#e8e0cc" strokeWidth={16} />
      {/* тюль */}
      <path d={`M 300,320 L 720,320 L 720,${560 + Math.sin(f / 50) * 4} Q 510,600 300,${560 - Math.sin(f / 50) * 4} Z`} fill="#fff" opacity={0.35} />
      <rect x={290} y={830} width={440} height={22} fill="#e8e0cc" stroke="#3a3228" strokeWidth={3} />
      <path d="M 340,826 q 20,-60 0,-90 M 360,826 q 30,-50 40,-80" stroke="#4a7a3a" strokeWidth={10} fill="none" /><rect x={330} y={800} width={50} height={30} fill="#b0603a" />
      {/* луч солнца */}
      {sun > 0 && !evening && <path d={`M 330,360 L 700,360 L 1180,${FLOOR} L 640,${FLOOR} Z`} fill="url(#bSun)" opacity={sun} />}
      {/* часы */}
      <circle cx={1110} cy={420} r={70} fill="#f4efe4" stroke="#3a3228" strokeWidth={6} />
      <line x1={1110} y1={420} x2={1110} y2={372} stroke="#1a1a1a" strokeWidth={6} /><line x1={1110} y1={420} x2={1148} y2={430} stroke="#1a1a1a" strokeWidth={5} />
      <line x1={1110} y1={420} x2={1110 + Math.sin(f / 4.77) * 56} y2={420 - Math.cos(f / 4.77) * 56} stroke="#c8302a" strokeWidth={2} />
      {/* полка с банками над плитой */}
      <rect x={900} y={620} width={420} height={16} fill="#6a4424" />
      {[930, 1010, 1090, 1170, 1250].map((x, i) => <g key={x}><rect x={x} y={548} width={56} height={72} rx={8} fill={["#c86a3a", "#e8d070", "#7a3a5a", "#6a9a4a", "#d8d0c0"][i]} opacity={0.9} /><rect x={x} y={540} width={56} height={14} fill={["#c8302a", "#e8e0d0", "#c8302a", "#e8e0d0", "#3a6aa8"][i]} /></g>)}
      {/* дверь в коридор */}
      <rect x={DOOR.x0 - 20} y={DOOR.y0 - 20} width={dw + 40} height={FLOOR - DOOR.y0 + 20} fill="#e8e0cc" stroke="#3a3228" strokeWidth={4} />
      <rect x={DOOR.x0} y={DOOR.y0} width={dw} height={FLOOR - DOOR.y0} fill="#f4e0b0" />
      <rect x={DOOR.x0} y={DOOR.y0} width={dw} height={FLOOR - DOOR.y0} fill="#fff4d8" opacity={0.5} filter="url(#bs10)" />
      <path d={`M ${DOOR.x0 + 40},${FLOOR} L ${DOOR.x0 + 140},${DOOR.y0 + 300} L ${DOOR.x1 - 30},${DOOR.y0 + 300} L ${DOOR.x1 - 10},${FLOOR} Z`} fill="#c8a878" opacity={0.6} />
      {/* пол */}
      <rect x={-600} y={FLOOR} width={STAGE_W + 1200} height={700} fill="url(#bFloor)" />
      {Array.from({ length: 30 }).map((_, i) => <line key={"f" + i} x1={-600 + i * 110} y1={FLOOR} x2={-600 + i * 110 - 60} y2={FLOOR + 700} stroke="#2a160a" strokeWidth={4} opacity={0.5} />)}
      {/* дорожка-половик */}
      <path d={`M 560,${FLOOR + 40} L 1300,${FLOOR + 40} L 1360,${FLOOR + 160} L 500,${FLOOR + 160} Z`} fill="#8a3a3a" opacity={0.55} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${540 + i * 6},${FLOOR + 70 + i * 30} L ${1320 + i * 10},${FLOOR + 70 + i * 30}`} stroke="#e8c070" strokeWidth={6} opacity={0.4} />)}
      {void door}
    </g>
  );
};

/** створка двери (поверх всего, что в проёме); open 0..1 */
export const DoorLeaf: React.FC<{ open: number }> = ({ open }) => {
  const w = (DOOR.x1 - DOOR.x0) * (1 - open * 0.85);
  return (
    <g>
      <rect x={DOOR.x0} y={DOOR.y0} width={w} height={FLOOR - DOOR.y0} fill="#c8b48a" stroke="#3a3228" strokeWidth={4} />
      <rect x={DOOR.x0 + w * 0.12} y={DOOR.y0 + 40} width={w * 0.76} height={(FLOOR - DOOR.y0) * 0.4} fill="#e8f0f4" opacity={0.6} stroke="#3a3228" strokeWidth={3} />
      <rect x={DOOR.x0 + w * 0.12} y={DOOR.y0 + (FLOOR - DOOR.y0) * 0.5} width={w * 0.76} height={(FLOOR - DOOR.y0) * 0.4} fill="#b8a478" stroke="#3a3228" strokeWidth={3} />
      <circle cx={DOOR.x0 + w * 0.88} cy={DOOR.y0 + (FLOOR - DOOR.y0) * 0.48} r={10} fill="url(#bChrome)" />
    </g>
  );
};

/** стол с клеёнкой в клетку (передняя часть — поверх сидящих) */
export const TableFront: React.FC = () => (
  <g>
    <path d={`M ${TABLE.x0},${TABLE.top} L ${TABLE.x1},${TABLE.top} L ${TABLE.x1 + 24},${TABLE.top + 40} L ${TABLE.x0 - 24},${TABLE.top + 40} Z`} fill="url(#bCheck)" stroke="#3a2a1a" strokeWidth={3} />
    <path d={`M ${TABLE.x0 - 24},${TABLE.top + 40} L ${TABLE.x1 + 24},${TABLE.top + 40} L ${TABLE.x1 + 20},${TABLE.top + 110} L ${TABLE.x0 - 20},${TABLE.top + 110} Z`} fill="url(#bCheck)" opacity={0.9} stroke="#3a2a1a" strokeWidth={3} />
    <rect x={TABLE.x0} y={TABLE.top + 110} width={22} height={FLOOR - TABLE.top - 110} fill="#4a2a14" />
    <rect x={TABLE.x1 - 22} y={TABLE.top + 110} width={22} height={FLOOR - TABLE.top - 110} fill="#4a2a14" />
  </g>
);
