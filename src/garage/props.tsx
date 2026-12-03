// «Дедушкин гараж» — предметы: красный «Москвич» (вид сбоку, нос влево), брезент, гараж изнутри.
// Масштаб сцены: 1 метр = 360 px, пол гаража y = 1500.
import React from "react";
import { R } from "./common";

export const M = 360, FLOOR = 1500;

export const PropDefs: React.FC = () => (
  <defs>
    <linearGradient id="carPaint" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#e2453a" /><stop offset="0.35" stopColor="#b81f22" /><stop offset="0.75" stopColor="#7e1216" /><stop offset="1" stopColor="#3e080a" />
    </linearGradient>
    <linearGradient id="carGlass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#5a6a7a" /><stop offset="0.5" stopColor="#1e2630" /><stop offset="1" stopColor="#0c1016" />
    </linearGradient>
    <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f6f6f2" /><stop offset="0.45" stopColor="#9aa0a8" /><stop offset="0.55" stopColor="#4a5058" /><stop offset="1" stopColor="#d0d4d8" />
    </linearGradient>
    <radialGradient id="hub" cx="40%" cy="35%" r="70%">
      <stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#a8aeb4" /><stop offset="1" stopColor="#3a4048" />
    </radialGradient>
    <linearGradient id="tarpG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8a8660" /><stop offset="0.6" stopColor="#62603e" /><stop offset="1" stopColor="#3a3a24" />
    </linearGradient>
    <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3a3632" /><stop offset="1" stopColor="#5a544c" />
    </linearGradient>
    <linearGradient id="concrete" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#4a4640" /><stop offset="1" stopColor="#2a2824" />
    </linearGradient>
    <linearGradient id="plank" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#5a4028" /><stop offset="0.5" stopColor="#6e5032" /><stop offset="1" stopColor="#4a3420" />
    </linearGradient>
    {(["sunset", "summer", "dusk", "grey"] as const).map((m) => <linearGradient key={m} id={`sky_${m}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SKY[m][0]} /><stop offset="1" stopColor={SKY[m][1]} /></linearGradient>)}
    <linearGradient id="jerry" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#c8302a" /><stop offset="0.4" stopColor="#e04a3a" /><stop offset="1" stopColor="#6a1210" />
    </linearGradient>
    <clipPath id="carBodyC"><path d="M 18,-118 L 0,-170 L 4,-300 L 60,-338 L 470,-362 L 604,-522 L 1000,-532 L 1150,-384 L 1440,-364 L 1482,-334 L 1480,-182 L 1462,-118 Z" /></clipPath>
    <filter id="gs4"><feGaussianBlur stdDeviation="4" /></filter>
    <filter id="gs10"><feGaussianBlur stdDeviation="10" /></filter>
    <filter id="gs24"><feGaussianBlur stdDeviation="24" /></filter>
    <filter id="gnoise" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0 0.15  0 0 0 -1.3 0.9" />
    </filter>
  </defs>
);

// ---------- «Москвич»: x — передний бампер, y — пол ----------
const BODY = "M 18,-118 L 0,-170 L 4,-300 L 60,-338 L 470,-362 L 604,-522 L 1000,-532 L 1150,-384 L 1440,-364 L 1482,-334 L 1480,-182 L 1462,-118 Z";
export const Car: React.FC<{ x: number; dust?: number; lights?: number; glass?: number; hood?: number; dy?: number; rust?: number; gleam?: number; inside?: React.ReactNode }> = ({ x, dust = 0, lights = 0, glass = 1, hood = 0, dy = 0, rust = 0, gleam = -1, inside }) => (
  <g transform={`translate(${x} ${FLOOR + dy})`}>
    {inside}
    <ellipse cx={740} cy={6} rx={820} ry={40} fill="#000" opacity={0.6} filter="url(#gs10)" />
    {/* кузов */}
    <path d={BODY} fill="url(#carPaint)" stroke="#1a0606" strokeWidth={5} />
    {/* окна */}
    <path d="M 492,-372 L 612,-506 L 784,-512 L 784,-376 Z" fill="url(#carGlass)" opacity={glass} stroke="#2a2a2a" strokeWidth={5} />
    <path d="M 806,-376 L 806,-512 L 990,-514 L 1112,-380 Z" fill="url(#carGlass)" opacity={glass} stroke="#2a2a2a" strokeWidth={5} />
    {glass < 1 && <><path d="M 492,-372 L 612,-506 L 784,-512 L 784,-376 Z" fill="#8a9aaa" opacity={0.18} /><path d="M 492,-372 L 612,-506 L 784,-512 L 784,-376 Z" fill="none" stroke="#2a2a2a" strokeWidth={5} /></>}
    <path d="M 540,-390 L 630,-490 L 660,-490 L 570,-390 Z" fill="#fff" opacity={0.18} />
    <path d="M 840,-390 L 860,-500 L 890,-500 L 870,-390 Z" fill="#fff" opacity={0.12} />
    {/* двери, ручки, молдинг */}
    {[480, 795, 1124].map((dx) => <path key={dx} d={`M ${dx},-370 L ${dx + (dx > 1000 ? 10 : 0)},-130`} stroke="#4a0a0c" strokeWidth={5} />)}
    <path d="M 20,-128 L 1460,-128" stroke="#3a0608" strokeWidth={6} />
    {[700, 1010].map((dx) => <rect key={dx} x={dx} y={-346} width={60} height={12} rx={5} fill="url(#chrome)" />)}
    <path d="M 10,-262 L 1478,-262" stroke="url(#chrome)" strokeWidth={8} />
    {/* фары, бамперы, фонарь */}
    <rect x={-14} y={-196} width={84} height={40} rx={10} fill="url(#chrome)" stroke="#2a2a2a" strokeWidth={3} />
    <rect x={1412} y={-196} width={84} height={40} rx={10} fill="url(#chrome)" stroke="#2a2a2a" strokeWidth={3} />
    <ellipse cx={14} cy={-282} rx={16} ry={30} fill={lights > 0 ? "#fff8d8" : "#d8dcd4"} stroke="url(#chrome)" strokeWidth={6} />
    {lights > 0 && <ellipse cx={-40} cy={-282} rx={140} ry={90} fill="#fff4c0" opacity={0.6 * lights} filter="url(#gs24)" />}
    <rect x={1462} y={-330} width={18} height={60} rx={4} fill="#c8201a" stroke="#3a0606" strokeWidth={3} />
    {/* блики лампы на крыше и капоте */}
    <path d="M 640,-516 Q 820,-534 980,-524" stroke="#fff" strokeWidth={12} opacity={0.55} fill="none" filter="url(#gs4)" />
    <path d="M 80,-332 Q 260,-350 450,-358" stroke="#fff" strokeWidth={10} opacity={0.45} fill="none" filter="url(#gs4)" />
    <path d="M 20,-240 L 1470,-240" stroke="#ff8a7a" strokeWidth={14} opacity={0.18} filter="url(#gs4)" />
    {/* колёсные арки и колёса */}
    {[290, 1154].map((cx) => (
      <g key={cx}>
        <path d={`M ${cx - 142},-118 A 142 142 0 0 1 ${cx + 142},-118 Z`} fill="#0a0606" />
        <circle cx={cx} cy={-108} r={108} fill="#141414" stroke="#000" strokeWidth={4} />
        <circle cx={cx} cy={-108} r={86} fill="none" stroke="#2a2a2a" strokeWidth={6} />
        <circle cx={cx} cy={-108} r={56} fill="url(#hub)" />
        <circle cx={cx} cy={-108} r={18} fill="#6a7078" />
        {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={cx + Math.cos(k * 1.256) * 36} cy={-108 + Math.sin(k * 1.256) * 36} r={5} fill="#3a4048" />)}
      </g>
    ))}
    {/* пыль на краске */}
    {dust > 0 && <path d={BODY} fill="#c8c0a8" opacity={dust * 0.25} />}
    {/* ржавчина */}
    {rust > 0 && <g opacity={rust}>
      {[[120, -150, 70, 40], [380, -140, 50, 30], [700, -160, 90, 36], [1040, -150, 60, 30], [1300, -170, 80, 44], [1420, -320, 40, 30], [260, -320, 60, 20], [900, -360, 70, 16]].map(([cx, cy, rx, ry], i) => (
        <g key={i}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#6a3a1a" filter="url(#gs4)" /><ellipse cx={cx + 6} cy={cy + 4} rx={rx * 0.6} ry={ry * 0.6} fill="#8a4a1a" opacity={0.8} /></g>
      ))}
      <path d={BODY} fill="#5a4a3a" opacity={0.25} />
    </g>}
    {/* блеск по кузову (чистая, свежая краска) */}
    {gleam >= 0 && gleam <= 1 && <g clipPath="url(#carBodyC)"><rect x={-200 + gleam * 1900} y={-560} width={120} height={600} fill="#fff" opacity={0.55} transform={`skewX(-20)`} filter="url(#gs10)" /></g>}
    {/* открытый капот: поворот вокруг петли у лобового стекла */}
    {hood > 0 && <g transform={`rotate(${hood * 52} 470 -362)`}>
      <path d="M 60,-338 L 470,-362 L 470,-344 L 62,-322 Z" fill="url(#carPaint)" stroke="#1a0606" strokeWidth={5} />
    </g>}
  </g>
);
/** моторный отсек (виден, когда капот открыт) */
export const Engine: React.FC<{ x: number; smoke?: number }> = ({ x, smoke = 0 }) => (
  <g transform={`translate(${x} ${FLOOR})`}>
    <path d="M 40,-336 L 470,-360 L 470,-300 L 40,-290 Z" fill="#141210" />
    <rect x={150} y={-390} width={170} height={70} rx={10} fill="#4a4e54" stroke="#14161a" strokeWidth={4} />
    <ellipse cx={235} cy={-394} rx={70} ry={20} fill="url(#chrome)" stroke="#14161a" strokeWidth={3} />
    <rect x={360} y={-384} width={70} height={50} fill="#3a3e44" stroke="#14161a" strokeWidth={3} />
    <path d="M 100,-350 q 40,-40 90,-20" stroke="#1a1a1a" strokeWidth={10} fill="none" />
    {smoke > 0 && [0, 1, 2].map((k) => <circle key={k} cx={235 + (k - 1) * 50} cy={-430 - smoke * 160 - k * 30} r={40 + smoke * 90} fill="#8a8a8a" opacity={(1 - smoke) * 0.55} filter="url(#gs10)" />)}
  </g>
);
/** дым из выхлопной трубы: t 0..1 */
export const Exhaust: React.FC<{ x: number; t: number; dark?: boolean }> = ({ x, t, dark }) => (
  <g transform={`translate(${x + 1480} ${FLOOR - 130})`}>
    <rect x={-20} y={-8} width={40} height={16} rx={6} fill="#2a2a2a" />
    {t > 0 && t < 1 && [0, 1, 2].map((k) => <circle key={k} cx={40 + t * 260 + k * 40} cy={-t * 80 - k * 20} r={30 + t * 120 + k * 10} fill={dark ? "#2a2826" : "#9a9890"} opacity={(1 - t) * (dark ? 0.7 : 0.4)} filter="url(#gs10)" />)}
  </g>
);

// ---------- брезент: q=0 — накрыта, q=1 — стянут и лежит кучей перед машиной ----------
const TARP = "M -30,-6 C -40,-120 -30,-250 -10,-330 C 40,-372 300,-390 470,-396 C 540,-470 590,-556 640,-566 C 800,-580 900,-578 1020,-566 C 1080,-500 1120,-440 1170,-416 C 1300,-404 1440,-398 1500,-370 C 1520,-260 1520,-120 1512,-6 C 1300,-14 1100,-2 900,-10 C 700,-2 400,-12 -30,-6 Z";
export const Tarp: React.FC<{ x: number; q: number }> = ({ x, q }) => {
  if (q >= 1) {
    return (
      <g transform={`translate(${x - 380} ${FLOOR})`}>
        <ellipse cx={120} cy={4} rx={260} ry={30} fill="#000" opacity={0.5} filter="url(#gs10)" />
        <path d="M -140,0 C -150,-60 -90,-120 -10,-110 C 40,-150 150,-150 200,-100 C 280,-110 340,-60 330,0 Z" fill="url(#tarpG)" stroke="#1e1e12" strokeWidth={5} />
        {[-60, 40, 150, 240].map((dx, i) => <path key={i} d={`M ${dx},-10 q 20,-50 ${i % 2 ? 40 : -20},-80`} stroke="#2a2a18" strokeWidth={8} opacity={0.5} fill="none" />)}
      </g>
    );
  }
  // уезжает к деду (влево), сминается, приподнимается и падает
  const sxk = 1 - q * 0.75, syk = 1 - q * 0.65;
  const lift = Math.sin(q * Math.PI) * 120;
  const tx = x - q * 380;
  return (
    <g transform={`translate(${tx} ${FLOOR - lift}) scale(${sxk} ${syk}) skewX(${q * 18})`}>
      <path d={TARP} fill="url(#tarpG)" stroke="#1e1e12" strokeWidth={5} />
      <path d={TARP} fill="#000" opacity={0.08} />
      {/* складки */}
      {[120, 330, 560, 760, 980, 1200, 1380].map((dx, i) => <path key={i} d={`M ${dx},${i === 3 ? -560 : -380} q ${i % 2 ? 30 : -30},200 ${i % 2 ? 10 : -10},370`} stroke="#2a2a18" strokeWidth={22} opacity={0.35} fill="none" filter="url(#gs4)" />)}
      {[200, 640, 1100].map((dx, i) => <path key={i} d={`M ${dx},-380 q 20,150 0,360`} stroke="#c8c49a" strokeWidth={10} opacity={0.25} fill="none" filter="url(#gs4)" />)}
      <path d="M 60,-336 C 300,-386 470,-400 640,-562 C 800,-580 900,-578 1020,-566" stroke="#d8d4a8" strokeWidth={8} opacity={0.4} fill="none" />
    </g>
  );
};

// ---------- гараж ----------
export const STAGE_W = 4200;
export const GATE = { x0: 200, x1: 1000, y0: FLOOR - 2.1 * M };
export const SWITCH = { x: 1090, y: 950 };
export const BULB = { x: 2240, y: 420 };

const Plank: React.FC<{ x: number; y: number; w: number; h: number; dark?: number }> = ({ x, y, w, h, dark = 0 }) => (
  <g>
    {Array.from({ length: Math.round(w / 66) }).map((_, i) => (
      <g key={i}>
        <rect x={x + i * (w / Math.round(w / 66))} y={y} width={w / Math.round(w / 66) - 3} height={h} fill="url(#plank)" />
        <path d={`M ${x + i * (w / Math.round(w / 66)) + 20},${y + 40 + R("pk" + i) * 200} q 6,20 0,40`} stroke="#3a2614" strokeWidth={4} opacity={0.6} />
      </g>
    ))}
    <rect x={x} y={y + h * 0.15} width={w} height={26} fill="#3a2a1a" />
    <rect x={x} y={y + h * 0.8} width={w} height={26} fill="#3a2a1a" />
    <rect x={x} y={y} width={w} height={h} fill="#000" opacity={dark} />
  </g>
);

/** вид снаружи сквозь ворота: вечерний двор */
export type Mood = "sunset" | "summer" | "dusk" | "grey";
const SKY: Record<Mood, [string, string]> = { sunset: ["#f6c27a", "#d88a58"], summer: ["#9ac8e8", "#e8f0d0"], dusk: ["#3a3a6a", "#c86a4a"], grey: ["#8a9098", "#b8bcc0"] };
export const Outside: React.FC<{ f: number; mood?: Mood }> = ({ f, mood = "sunset" }) => (
  <g>
    <rect x={GATE.x0} y={GATE.y0} width={GATE.x1 - GATE.x0} height={FLOOR - GATE.y0} fill={`url(#sky_${mood})`} />
    {mood === "sunset" && <circle cx={760} cy={GATE.y0 + 200} r={60} fill="#fff4d0" opacity={0.9} filter="url(#gs4)" />}
    {mood === "dusk" && <circle cx={640} cy={GATE.y0 + 480} r={70} fill="#ff9a60" opacity={0.9} filter="url(#gs4)" />}
    {/* дальний лес и забор */}
    <path d={`M ${GATE.x0},${FLOOR - 300} q 80,-60 160,-20 q 100,-70 200,-10 q 120,-60 240,0 q 80,-40 200,0 L ${GATE.x1},${FLOOR} L ${GATE.x0},${FLOOR} Z`} fill="#5a6a4a" opacity={0.9} />
    {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={GATE.x0 + i * 52} y={FLOOR - 260} width={34} height={160} fill="#7a6040" />)}
    <rect x={GATE.x0} y={FLOOR - 220} width={GATE.x1 - GATE.x0} height={16} fill="#6a5034" />
    {/* яблоня */}
    <rect x={330} y={FLOOR - 420} width={26} height={320} fill="#4a3420" />
    <circle cx={340} cy={FLOOR - 460} r={130} fill="#4a7a3a" />
    {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={280 + (k * 37) % 130} cy={FLOOR - 520 + (k * 53) % 140} r={12} fill="#d84a2a" />)}
    {/* трава у порога, чуть колышется */}
    {Array.from({ length: 40 }).map((_, i) => {
      const x = GATE.x0 + i * 20, sw = Math.sin(f / 22 + i) * 4;
      return <path key={i} d={`M ${x},${FLOOR} q ${sw},-30 ${sw * 2 + 4},-${50 + (i * 7) % 30}`} stroke="#6a8a3a" strokeWidth={5} fill="none" />;
    })}
    <rect x={GATE.x0} y={GATE.y0} width={GATE.x1 - GATE.x0} height={FLOOR - GATE.y0} fill={mood === "grey" ? "#606a78" : mood === "dusk" ? "#3a2a5a" : "#ffb060"} opacity={mood === "summer" ? 0.05 : 0.18} />
  </g>
);

/** стены, пол, полки, верстак (за машиной) */
export const GarageBack: React.FC<{ f: number }> = () => (
  <g>
    <rect x={-400} y={-200} width={STAGE_W + 800} height={FLOOR + 200} fill="url(#wallG)" />
    {/* шлакоблоки */}
    {Array.from({ length: 22 }).map((_, r) => <line key={"h" + r} x1={-400} y1={FLOOR - r * 80} x2={STAGE_W + 400} y2={FLOOR - r * 80} stroke="#24201c" strokeWidth={4} opacity={0.6} />)}
    {Array.from({ length: 22 }).map((_, r) => Array.from({ length: 30 }).map((_, c) => <line key={`v${r}-${c}`} x1={-400 + c * 170 + (r % 2) * 85} y1={FLOOR - r * 80} x2={-400 + c * 170 + (r % 2) * 85} y2={FLOOR - r * 80 - 80} stroke="#24201c" strokeWidth={4} opacity={0.5} />))}
    <rect x={-400} y={-200} width={STAGE_W + 800} height={FLOOR + 200} filter="url(#gnoise)" opacity={0.35} />
    {/* потёки */}
    {[1300, 1900, 2700, 3500].map((x) => <path key={x} d={`M ${x},${300} q 10,300 -4,600`} stroke="#1a1814" strokeWidth={30} opacity={0.25} fill="none" filter="url(#gs10)" />)}
    {/* пол */}
    <rect x={-400} y={FLOOR} width={STAGE_W + 800} height={700} fill="url(#concrete)" />
    <rect x={-400} y={FLOOR} width={STAGE_W + 800} height={700} filter="url(#gnoise)" opacity={0.4} />
    {[[1900, 1600, 220], [2600, 1700, 160], [3300, 1560, 120]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.22} fill="#0e0c0a" opacity={0.55} />)}
    <line x1={-400} y1={FLOOR} x2={STAGE_W + 400} y2={FLOOR} stroke="#14120f" strokeWidth={6} />
    {/* лопата и метла слева от ворот */}
    <path d="M 70,1500 L 140,860" stroke="#7a5a34" strokeWidth={16} />
    <path d="M 50,1500 L 30,1380 L 110,1370 L 100,1500 Z" fill="#6a6e74" stroke="#222" strokeWidth={4} />
    {/* выключатель у ворот */}
    <rect x={SWITCH.x - 22} y={SWITCH.y - 34} width={44} height={68} rx={6} fill="#c8c0b0" stroke="#2a2620" strokeWidth={4} />
    <rect x={SWITCH.x - 8} y={SWITCH.y - 16} width={16} height={32} rx={3} fill="#8a8274" />
    <path d={`M ${SWITCH.x},${SWITCH.y - 34} L ${SWITCH.x},0`} stroke="#1a1814" strokeWidth={5} />
    {/* шнур и лампочка */}
    <path d={`M ${BULB.x},-200 L ${BULB.x},${BULB.y - 40}`} stroke="#14120f" strokeWidth={6} />
    {/* правая стена: перфопанель с ключами, полки, верстак, канистры, покрышки */}
    <rect x={3150} y={640} width={700} height={380} fill="#8a6a44" stroke="#2a1a0e" strokeWidth={5} />
    {Array.from({ length: 14 }).map((_, c) => Array.from({ length: 7 }).map((_, r) => <circle key={`ph${c}-${r}`} cx={3180 + c * 48} cy={670 + r * 50} r={5} fill="#3a2a1a" />))}
    {[0, 1, 2, 3, 4, 5, 6].map((k) => (
      <g key={k} transform={`translate(${3200 + k * 84} ${700}) rotate(${k % 2 ? 4 : -3})`}>
        <rect x={-9} y={0} width={18} height={180 + (k % 3) * 40} rx={6} fill="url(#chrome)" stroke="#2a2a2a" strokeWidth={2} />
        <path d="M -24,0 a 24 24 0 1 1 48 0 l -12 0 a 12 12 0 1 0 -24 0 Z" fill="url(#chrome)" stroke="#2a2a2a" strokeWidth={2} />
      </g>
    ))}
    <g transform="translate(3760 700)"><path d="M -10,0 L 10,0 L 14,200 L -14,200 Z" fill="#c8302a" /><rect x={-6} y={200} width={12} height={90} fill="url(#chrome)" /></g>
    {/* верстак с тисками */}
    <rect x={3100} y={1150} width={820} height={44} fill="url(#plank)" stroke="#1a1008" strokeWidth={4} />
    <rect x={3120} y={1194} width={30} height={306} fill="#3a2614" /><rect x={3870} y={1194} width={30} height={306} fill="#3a2614" />
    <rect x={3150} y={1380} width={740} height={20} fill="#3a2614" />
    <g transform="translate(3300 1150)"><rect x={-60} y={-90} width={120} height={90} fill="#3a5a8a" stroke="#14202e" strokeWidth={4} /><rect x={-80} y={-110} width={160} height={30} fill="#2a4a7a" stroke="#14202e" strokeWidth={4} /><rect x={-6} y={-140} width={12} height={40} fill="url(#chrome)" /></g>
    {/* банки и жестянки на верстаке */}
    {[3480, 3560, 3640, 3740].map((x, i) => <g key={x}><rect x={x} y={1150 - 80 - i * 6} width={56} height={80 + i * 6} rx={6} fill={["#6a7a3a", "#a8a8a0", "#c8a030", "#5a5a8a"][i]} stroke="#1a1a1a" strokeWidth={3} /><rect x={x} y={1150 - 80 - i * 6} width={56} height={12} fill="#d8d8d0" opacity={0.6} /></g>)}
    {/* полка сверху с банками */}
    <rect x={3150} y={520} width={700} height={18} fill="#5a3a20" />
    {[3180, 3270, 3360, 3460, 3560, 3660, 3760].map((x, i) => <rect key={x} x={x} y={430 + (i % 2) * 20} width={60} height={90 - (i % 2) * 20} rx={8} fill={["#8a6a3a", "#4a6a8a", "#c8b070", "#6a3a2a"][i % 4]} opacity={0.9} stroke="#1a1a1a" strokeWidth={3} />)}
    {/* канистры на полу */}
    {[3020, 3180].map((x, i) => (
      <g key={x} transform={`translate(${x} ${FLOOR})`}>
        <path d="M 0,0 L 0,-250 L 30,-290 L 150,-290 L 170,-260 L 170,0 Z" fill="url(#jerry)" stroke="#2a0606" strokeWidth={4} />
        <path d="M 30,-290 L 30,-320 L 110,-320 L 110,-290" stroke="#2a0606" strokeWidth={14} fill="none" />
        <path d="M 20,-200 L 150,-60 M 150,-200 L 20,-60" stroke="#8a1a14" strokeWidth={10} opacity={0.6} />
        <rect x={0} y={-250} width={170} height={250} fill="#000" opacity={i * 0.15} />
      </g>
    ))}
    {/* покрышки */}
    {[0, 1, 2].map((k) => <g key={k}><ellipse cx={3650} cy={FLOOR - 40 - k * 90} rx={170} ry={50} fill="#141414" stroke="#000" strokeWidth={4} /><ellipse cx={3650} cy={FLOOR - 44 - k * 90} rx={80} ry={22} fill="#2a2a2a" /></g>)}
  </g>
);

/** лампочка: on 0..1 */
export const Bulb: React.FC<{ on: number }> = ({ on }) => (
  <g transform={`translate(${BULB.x} ${BULB.y})`}>
    <rect x={-18} y={-46} width={36} height={30} fill="#5a5a52" stroke="#1a1a1a" strokeWidth={3} />
    <path d="M -30,-16 C -50,20 -30,60 0,64 C 30,60 50,20 30,-16 Z" fill={on > 0.5 ? "#fff6d0" : "#8a8478"} stroke="#2a2620" strokeWidth={3} opacity={0.95} />
    {on > 0 && <circle cx={0} cy={20} r={90} fill="#ffe6a0" opacity={0.7 * on} filter="url(#gs24)" />}
  </g>
);

/** створка ворот: open 0..1 (поворот наружу — сужается к петле) */
export const GateLeaf: React.FC<{ side: "L" | "R"; open: number; rattle?: number }> = ({ side, open, rattle = 0 }) => {
  const mid = (GATE.x0 + GATE.x1) / 2;
  const x0 = side === "L" ? GATE.x0 : mid, w = (GATE.x1 - GATE.x0) / 2;
  const hinge = side === "L" ? GATE.x0 : GATE.x1;
  const sc = 1 - open * 0.88;
  return (
    <g transform={`translate(${hinge + rattle} 0) scale(${sc} 1) translate(${-hinge} 0)`}>
      <Plank x={x0} y={GATE.y0} w={w} h={FLOOR - GATE.y0} dark={open * 0.5} />
      <path d={`M ${x0 + 20},${GATE.y0 + 60} L ${x0 + w - 20},${FLOOR - 60}`} stroke="#3a2a1a" strokeWidth={22} />
      {side === "R" && <><rect x={x0 + 20} y={GATE.y0 + 330} width={16} height={90} fill="#2a2a2a" /><path d={`M ${x0 + 10},${GATE.y0 + 360} a 26 26 0 1 0 0 40`} stroke="url(#chrome)" strokeWidth={8} fill="none" /></>}
    </g>
  );
};

export const CAL = { x: 1250, y: 820 };
/** отрывной календарь на стене: год + листок, который переворачивается (flip 0..1) */
export const Calendar: React.FC<{ year: number; flip?: number }> = ({ year, flip = 0 }) => (
  <g transform={`translate(${CAL.x} ${CAL.y})`}>
    <rect x={-80} y={-110} width={160} height={210} fill="#e8e0cc" stroke="#2a2620" strokeWidth={4} />
    <rect x={-80} y={-110} width={160} height={46} fill="#a82a22" />
    <text x={0} y={-76} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={28} fill="#fff">ГОД</text>
    <text x={0} y={40} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={58} fill="#2a2620">{year}</text>
    {flip > 0 && <g transform={`translate(0 -64) scale(1 ${1 - flip}) translate(0 64)`}><rect x={-80} y={-64} width={160} height={164} fill="#f4ecd8" stroke="#2a2620" strokeWidth={3} /><text x={0} y={40} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={58} fill="#2a2620">{year - 1}</text></g>}
    <circle cx={0} cy={-122} r={8} fill="#2a2620" />
  </g>
);
/** табурет; сиденье на высоте ~0.45 м */
export const Stool: React.FC<{ x: number; small?: boolean }> = ({ x, small }) => {
  const h = small ? 120 : 165, w = small ? 120 : 160;
  return (
    <g transform={`translate(${x} ${FLOOR})`}>
      <ellipse cx={0} cy={4} rx={w * 0.7} ry={14} fill="#000" opacity={0.5} filter="url(#gs4)" />
      <rect x={-w / 2} y={-h} width={w} height={22} rx={4} fill="url(#plank)" stroke="#1a1008" strokeWidth={4} />
      <rect x={-w / 2 + 10} y={-h + 22} width={14} height={h - 22} fill="#3a2614" />
      <rect x={w / 2 - 24} y={-h + 22} width={14} height={h - 22} fill="#3a2614" />
      <rect x={-w / 2 + 10} y={-h * 0.4} width={w - 20} height={10} fill="#3a2614" />
    </g>
  );
};
export const STOOL_H = 165;
/** деревянный ящик (на нём стоит мальчик) */
export const Crate: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${FLOOR})`}>
    <rect x={-90} y={-150} width={180} height={150} fill="url(#plank)" stroke="#1a1008" strokeWidth={4} />
    <path d="M -90,-75 L 90,-75 M -90,-150 L 90,0" stroke="#3a2614" strokeWidth={8} />
  </g>
);
export const CRATE_H = 150;
/** кепка деда (лежит на табурете) */
export const CapProp: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60,0 C -66,-30 -40,-56 0,-58 C 44,-56 68,-30 62,0 Z" fill="#4a4640" stroke="#16140f" strokeWidth={3} />
    <path d="M 30,-4 C 60,-10 90,-6 100,2 C 80,8 50,8 30,4 Z" fill="#3a3630" stroke="#16140f" strokeWidth={3} />
    <circle cx={0} cy={-56} r={5} fill="#3a3630" />
  </g>
);
/** кнопочный телефон (в руке деда, единицы персонажа) */
export const OldPhone: React.FC = () => (
  <g transform="rotate(-20) translate(-40 -150)">
    <rect x={-50} y={-110} width={100} height={220} rx={18} fill="#2a2c30" stroke="#0a0a0a" strokeWidth={5} />
    <rect x={-36} y={-90} width={72} height={60} fill="#9ac0a0" />
    {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-34 + c * 24} y={-10 + r * 26} width={18} height={16} rx={3} fill="#6a6e74" />))}
  </g>
);
/** ящик с новыми поршнями */
export const PistonBox: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${FLOOR})`}>
    <path d="M -110,0 L -110,-100 L 110,-100 L 110,0 Z" fill="#b89a6a" stroke="#3a2a14" strokeWidth={4} />
    {[-60, 0, 60].map((dx) => <g key={dx}><rect x={dx - 24} y={-150} width={48} height={60} rx={6} fill="url(#chrome)" stroke="#2a2a2a" strokeWidth={3} /><ellipse cx={dx} cy={-150} rx={24} ry={7} fill="#e8eaec" /></g>)}
    <path d="M -110,-100 L -80,-130 L 130,-130 L 110,-100" fill="#c8aa7a" stroke="#3a2a14" strokeWidth={4} />
  </g>
);
