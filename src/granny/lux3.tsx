// «Лето у бабушки» — проба №3 (3.12.2026): персонажи в ПОЛНЫЙ РОСТ, общие планы — видно, где они и что делают.
// Правила: тени статичны (двигаются только вместе с персонажем), никаких цикличных движений.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { Edit, Shot, clamp } from "../salary/kit";
import { Fonts } from "../alone/warm";
import { BoyPortrait } from "../charstyle/Family";
import { GrannyBody, BoyBody, Figure, GRANNY_FOOT, BOY_FOOT, toUnits } from "../charstyle/Bodies";
import { T0, A_AT, AUDIO_END, WT, L, B_AT, C_AT, D_AT, ZAP2, lightning, flick, shake, Svg, KLamp, Logs, Subs, Hud, Grade, ShotWindow, LUX_END } from "./lux";

const FPS = 30;
const K = 1080 / 940;
const sx = (x: number) => (x - 70) * K, sy = (y: number) => (y - 190) * K;
/** портрет (только голова) в кадре: экранная точка = центр лица */
const Place: React.FC<{ x: number; y: number; s: number; children: React.ReactNode }> = ({ x, y, s, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${sx(540)}px ${sy(1000)}px`, transform: `translate(${x - sx(540)}px, ${y - sy(1000)}px) scale(${s})` }}>{children}</div>
);
const CamDiv: React.FC<{ cx: number; cy: number; z: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ cx, cy, z, dx = 0, dy = 0, children }) => (
  <div style={{ position: "absolute", inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `translate(${dx}px, ${dy}px) scale(${z})` }}>{children}</div>
);
const Light: React.FC<{ hole: { x: number; y: number; r: number }; dark: number; warm?: { x: number; y: number; r: number; o: number }[]; cold?: { x: number; y: number; r: number; o: number }[] }> = ({ hole, dark, warm = [], cold = [] }) => (
  <>
    <div style={{ position: "absolute", inset: -400, background: `radial-gradient(circle ${hole.r}px at ${hole.x + 400}px ${hole.y + 400}px, rgba(7,9,20,0) 0%, rgba(7,9,20,${dark * 0.45}) 55%, rgba(7,9,20,${dark}) 100%)`, mixBlendMode: "multiply" }} />
    {warm.map((l, i) => <div key={"w" + i} style={{ position: "absolute", inset: -400, background: `radial-gradient(circle ${l.r}px at ${l.x + 400}px ${l.y + 400}px, rgba(255,150,60,${l.o}) 0%, rgba(255,150,60,0) 100%)`, mixBlendMode: "screen" }} />)}
    {cold.map((l, i) => <div key={"c" + i} style={{ position: "absolute", inset: -400, background: `radial-gradient(circle ${l.r}px at ${l.x + 400}px ${l.y + 400}px, rgba(90,122,216,${l.o}) 0%, rgba(90,122,216,0) 100%)`, mixBlendMode: "screen" }} />)}
  </>
);
const blinkAt = (g: number, at: number[]) => {
  for (const a of at) { const k = g - a; if (k >= 0 && k < 5) return [0.5, 1, 1, 0.6, 0.2][k]; }
  return 0;
};
/** разговор: рот открывается по слогам (не по кругу одной синусоидой) */
const talk = (g: number, on: boolean, amp = 0.55) => (on ? Math.max(0, Math.abs(Math.sin(g * 0.85) * Math.sin(g * 0.33 + 1.3)) * amp - 0.05) : 0);

// ---------- предметы ----------
const Pie: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={4} cy={30} rx={150} ry={26} fill="#000" opacity={0.3} />
    <path d="M -150,10 C -150,-60 -70,-84 0,-84 C 70,-84 150,-60 150,10 C 150,60 80,74 0,74 C -80,74 -150,60 -150,10 Z" fill="url(#pie3)" stroke="#5a2a0a" strokeWidth={6} />
    <path d="M -120,-26 C -70,-62 70,-62 120,-26" stroke="#8a4a14" strokeWidth={10} fill="none" opacity={0.7} />
    <ellipse cx={-40} cy={-40} rx={60} ry={18} fill="#fff4d0" opacity={0.5} />
  </g>
);
const PieDefs: React.FC = () => (
  <defs>
    <radialGradient id="pie3" cx="40%" cy="30%" r="75%">
      <stop offset="0%" stopColor="#f6cf78" /><stop offset="45%" stopColor="#d89440" /><stop offset="85%" stopColor="#a8601e" /><stop offset="100%" stopColor="#6a3410" />
    </radialGradient>
    <linearGradient id="enamel" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#f4f2ec" /><stop offset="0.5" stopColor="#d8d6d0" /><stop offset="1" stopColor="#8a8a88" />
    </linearGradient>
    <linearGradient id="wood3" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#9a6a3e" /><stop offset="1" stopColor="#6a4424" />
    </linearGradient>
    <linearGradient id="iron" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#1a1c22" /><stop offset="0.4" stopColor="#5a5e6a" /><stop offset="1" stopColor="#14161a" />
    </linearGradient>
  </defs>
);
/** таз с пирожками (в единицах персонажа, центр — у кисти) */
const Basin: React.FC = () => (
  <g transform="translate(-260 -40)">
    <path d="M -330,-60 L 330,-60 C 320,80 250,150 0,150 C -250,150 -320,80 -330,-60 Z" fill="url(#enamel)" stroke="#3a3a3a" strokeWidth={8} />
    <ellipse cx={0} cy={-60} rx={330} ry={46} fill="#e8e6e0" stroke="#3a3a3a" strokeWidth={8} />
    {[[-200, -90], [-70, -110], [60, -100], [190, -86], [-130, -60], [10, -64], [140, -56]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Pie s={0.62} /></g>)}
    <path d="M -300,-10 C -280,60 -230,110 -150,130" stroke="#fff" strokeWidth={16} fill="none" opacity={0.6} />
    <path d="M -330,-60 L 330,-60" stroke="#1e3a6a" strokeWidth={10} />
  </g>
);

// ======================= ПЛАН E: кухня, общий план — «Ешь, худющий какой» =======================
const GX = 640, GF = 1540, GS = 0.215; // бабушка: x, пол, масштаб
const BX = 360, BF = 1395, BS = 0.21;  // мальчик за столом
const PLATE: [number, number] = [372, 992];
const ShotKitchen = (f: number) => {
  const g = f;
  // рука с пирожком: от таза к тарелке (одно движение), отпускает, рука возвращается и замирает
  const reach = L(f, 4, 24, 0, 1, Easing.inOut(Easing.cubic));
  const back = L(f, 30, 46, 0, 1, Easing.inOut(Easing.cubic));
  const placed = f >= 27;
  const from = toUnits(700, 1060, GX, GF, GS, GRANNY_FOOT);
  const to = toUnits(PLATE[0] + 20, PLATE[1] - 26, GX, GF, GS, GRANNY_FOOT);
  const rest: [number, number] = [150, 3380];
  const hand: [number, number] = placed
    ? [interpolate(back, [0, 1], [to[0], rest[0]]), interpolate(back, [0, 1], [to[1], rest[1]])]
    : [interpolate(reach, [0, 1], [from[0], to[0]]), interpolate(reach, [0, 1], [from[1], to[1]]) - Math.sin(reach * Math.PI) * 260];
  // «худющий какой» — один раз качает головой (наклон корпуса), потом замирает
  const lean = interpolate(g, [WT(78) - 2, WT(78) + 6, WT(79) + 4, WT(79) + 14], [0, -3, 1.5, 0.5], clamp);
  const gTalk = g > WT(77) - 2 && g < WT(79) + 12;
  // мальчик: смотрит на бабушку, потом на пирожок, улыбается
  const bLook = interpolate(g, [0, 20, 28, 40], [0.55, 0.55, 0.1, 0.1], clamp);
  const bSmile = interpolate(g, [26, 40], [0.15, 0.75], clamp);
  const bHL = toUnits(300, 994, BX, BF, BS, BOY_FOOT), bHR = toUnits(452, 996, BX, BF, BS, BOY_FOOT);
  const z = interpolate(f, [0, A_AT], [1.0, 1.07], clamp);
  const kf = flick(g);
  return (
    <AbsoluteFill style={{ background: "#0e0806" }}>
      <CamDiv cx={500} cy={1000} z={z}>
        <Svg>
          <PieDefs />
          <Logs x={-300} y={-200} w={1700} h={1600} k="k3" />
          {/* пол */}
          <rect x={-300} y={1330} width={1700} height={900} fill="url(#floorG)" />
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={540 + (i - 6) * 70} y1={1330} x2={540 + (i - 6) * 260} y2={2000} stroke="#120a06" strokeWidth={4} opacity={0.6} />)}
          {/* окно: вечер */}
          <rect x={40} y={430} width={300} height={360} fill="#cfc2a8" stroke="#1a1018" strokeWidth={4} />
          <rect x={60} y={450} width={260} height={320} fill="#2a2a5a" />
          <rect x={60} y={450} width={260} height={160} fill="#6a4a7a" opacity={0.7} />
          <circle cx={250} cy={560} r={20} fill="#ffe0a0" opacity={0.8} />
          <line x1={190} y1={450} x2={190} y2={770} stroke="#cfc2a8" strokeWidth={14} />
          <line x1={60} y1={600} x2={320} y2={600} stroke="#cfc2a8" strokeWidth={14} />
          {/* русская печь справа: белёная, устье с огнём */}
          <path d="M 800,300 L 1200,300 L 1200,1360 L 800,1360 Z" fill="#d8cfc0" stroke="#1a1018" strokeWidth={4} />
          <path d="M 800,300 L 1200,300 L 1200,1360 L 800,1360 Z" fill="url(#iron)" opacity={0.12} />
          <path d="M 840,1000 Q 960,860 1080,1000 L 1080,1180 L 840,1180 Z" fill="#1a0c06" />
          <ellipse cx={960} cy={1140} rx={100} ry={40} fill="#ff9a30" opacity={0.9 * kf} />
          <ellipse cx={960} cy={1125} rx={60} ry={22} fill="#ffe090" opacity={kf} />
          <rect x={800} y={1180} width={400} height={30} fill="#b8ae9e" />
          {/* полка с банками */}
          <rect x={420} y={560} width={300} height={16} fill="#5a3a20" />
          {[450, 520, 590, 660].map((x, i) => <g key={x}><rect x={x} y={480} width={50} height={80} rx={8} fill={["#c86a3a", "#e8d070", "#7a3a5a", "#6a9a4a"][i]} opacity={0.85} /><rect x={x} y={472} width={50} height={14} fill="#d8d0c0" /></g>)}
          {/* тень мальчика и стола на полу */}
          <ellipse cx={380} cy={1420} rx={320} ry={40} fill="#000" opacity={0.45} filter="url(#soft)" />
          {/* задние ножки стола */}
          <rect x={150} y={1010} width={22} height={380} fill="#3a2414" />
          <rect x={580} y={1010} width={22} height={380} fill="#3a2414" />
        </Svg>
        {/* табурет под мальчиком */}
        <Svg>
          <rect x={250} y={1192} width={230} height={24} rx={4} fill="url(#wood3)" stroke="#1a1018" strokeWidth={3} />
          <rect x={262} y={1216} width={18} height={174} fill="#3a2414" />
          <rect x={450} y={1216} width={18} height={174} fill="#3a2414" />
          <rect x={268} y={1320} width={194} height={12} fill="#3a2414" />
        </Svg>
        {/* мальчик сидит за столом */}
        <Figure x={BX} y={BF} s={BS} footY={BOY_FOOT}>
          <BoyBody u="kb" frame={g} sit={1} handL={bHL} handR={bHR} look={bLook} smile={bSmile} blink={blinkAt(g, [16, 52])} />
        </Figure>
        <Svg>
          {/* тень под столом */}
          <defs><linearGradient id="under3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.75} /><stop offset="1" stopColor="#000" stopOpacity={0.15} /></linearGradient></defs>
          <rect x={96} y={1050} width={558} height={360} fill="url(#under3)" />
          {/* столешница и передняя царга */}
          <path d="M 110,958 L 640,958 L 668,1012 L 82,1012 Z" fill="url(#wood3)" stroke="#1a1018" strokeWidth={4} />
          <path d="M 120,966 L 630,966" stroke="#fff" strokeWidth={4} opacity={0.15} />
          <rect x={82} y={1012} width={586} height={44} fill="#5a3a1e" stroke="#1a1018" strokeWidth={4} />
          <rect x={96} y={1056} width={30} height={420} fill="#4a2e18" stroke="#1a1018" strokeWidth={3} />
          <rect x={624} y={1056} width={30} height={420} fill="#4a2e18" stroke="#1a1018" strokeWidth={3} />
          {/* тарелка */}
          <ellipse cx={PLATE[0]} cy={PLATE[1] + 4} rx={78} ry={18} fill="#000" opacity={0.3} />
          <ellipse cx={PLATE[0]} cy={PLATE[1]} rx={74} ry={17} fill="#efe9dc" stroke="#6a6458" strokeWidth={3} />
          <ellipse cx={PLATE[0]} cy={PLATE[1] - 2} rx={50} ry={10} fill="#d8d0c0" />
          {placed && <g transform={`translate(${PLATE[0]} ${PLATE[1] - 10})`}><Pie s={0.22} /></g>}
          {/* кружка и лампа на столе */}
          <g transform="translate(200 990)">
            <rect x={-26} y={-60} width={52} height={60} rx={6} fill="url(#enamel)" stroke="#2a2a2a" strokeWidth={3} />
            <path d="M 26,-48 q 22,4 0,30" stroke="#d8d6d0" strokeWidth={8} fill="none" />
          </g>
          <KLamp x={560} y={985} f={g} s={0.42} />
        </Svg>
        {/* руки мальчика лежат на столе */}
        <Figure x={BX} y={BF} s={BS} footY={BOY_FOOT}>
          <BoyBody u="kb" frame={g} sit={1} handL={bHL} handR={bHR} layer="arms" />
        </Figure>
        {/* бабушка стоит у стола, в правой руке таз с пирожками */}
        <Svg><ellipse cx={GX + 20} cy={GF + 6} rx={150} ry={22} fill="#000" opacity={0.55} filter="url(#soft)" /></Svg>
        <div style={{ position: "absolute", inset: 0, transformOrigin: `${GX}px ${GF}px`, transform: `rotate(${lean}deg)` }}>
          <Figure x={GX} y={GF} s={GS} footY={GRANNY_FOOT}>
            <GrannyBody u="kg" frame={g} apron handL={hand} gripL={placed && back < 0.5 ? 0.1 : 0.55} handR={[830, 2860]} gripR={0.6} angR={-70}
              holdL={!placed ? <Pie s={1.0} /> : undefined} holdR={<Basin />}
              smile={0.85} mouth={talk(g, gTalk, 0.6)} look={-0.45} blink={blinkAt(g, [12, 58])} />
          </Figure>
        </div>
        <Light hole={{ x: 760, y: 1050, r: 1200 }} dark={0.55} warm={[{ x: 960, y: 1120, r: 700, o: 0.3 * kf }, { x: 560, y: 900, r: 420, o: 0.25 * kf }]} cold={[{ x: 190, y: 600, r: 380, o: 0.12 }]} />
      </CamDiv>
    </AbsoluteFill>
  );
};

// ======================= СПАЛЬНЯ: один непрерывный план от «грома» до конца =======================
// Камера у изножья кровати. Мальчик под одеялом, лампа на тумбочке слева, бабушка садится на край справа.
const HX = 505, HY = 1080;              // лицо мальчика на подушке
const SGX = 845, SGF = 1650, SGS = 0.215; // бабушка у кровати
const Bedroom = (f: number, d: number) => {
  const g = f + B_AT;
  const lit = lightning(g);
  const kf = flick(g);
  const hit = ZAP2 + 3;
  // мальчик: вздрагивает от грома и натягивает одеяло (одно движение), потом чуть опускает
  const flinch = L(g, hit, hit + 5) * (1 - L(g, C_AT + 10, C_AT + 30) * 0.6);
  const tremble = g > hit && g < hit + 24 ? Math.sin((g - hit) * 2.3) * 2 * (1 - (g - hit) / 24) : 0;
  const blTop = interpolate(flinch, [0, 1], [HY + 70, HY + 22]);
  // бабушка: стоит у кровати, садится на край (одно движение), рассказывает
  const sit = L(g, C_AT + 4, C_AT + 24, 0, 1, Easing.inOut(Easing.quad));
  const talking = g > WT(89) - 3 && g < WT(93) + 6;
  // рука на волосы — одно движение и остаётся
  const reach = L(g, D_AT + 2, D_AT + 26, 0, 1, Easing.inOut(Easing.cubic));
  const lapL = toUnits(800, 1450, SGX, SGF, SGS, GRANNY_FOOT);
  const head = toUnits(HX + 36, HY - 52, SGX, SGF, SGS, GRANNY_FOOT);
  const handL: [number, number] | undefined = reach > 0
    ? [interpolate(reach, [0, 1], [lapL[0], head[0]]), interpolate(reach, [0, 1], [lapL[1], head[1]]) - Math.sin(reach * Math.PI) * 220]
    : undefined;
  // мальчик засыпает
  const eyes = interpolate(g, [D_AT + 20, D_AT + 30, D_AT + 36, D_AT + 42, D_AT + 50], [0.3, 0.75, 0.5, 0.5, 1], clamp);
  const bBlink = g < D_AT + 20 ? (g >= hit && g < hit + 12 ? 1 : blinkAt(g, [C_AT + 40])) : eyes;
  // камера: близко к мальчику → отъезд (видно бабушку) → наезд на обоих
  const z = g < C_AT
    ? interpolate(g, [B_AT, C_AT], [1.55, 1.62], clamp)
    : g < D_AT ? interpolate(g, [C_AT - 4, C_AT + 12], [1.62, 1.0], { ...clamp, easing: Easing.inOut(Easing.cubic) })
      : interpolate(g, [D_AT, D_AT + 40], [1.0, 1.32], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ccx = g < D_AT ? interpolate(g, [C_AT - 4, C_AT + 12], [HX, 560], clamp) : interpolate(g, [D_AT, D_AT + 40], [560, 660], clamp);
  const ccy = g < D_AT ? interpolate(g, [C_AT - 4, C_AT + 12], [1150, 1100], clamp) : interpolate(g, [D_AT, D_AT + 40], [1100, 1120], clamp);
  const [dx, dy] = shake(g, hit, 12, 12);
  const dim = g > D_AT ? interpolate(f, [d - 46, d - 10], [1, 0.35], clamp) : 1;
  const gp = { frame: g, sit, handL, gripL: reach > 0.9 ? 0.35 : 0.2, angL: reach * -20 };
  return (
    <AbsoluteFill style={{ background: "#070506" }}>
      <CamDiv cx={ccx} cy={ccy} z={z} dx={dx} dy={dy}>
        <Svg>
          <PieDefs />
          <Logs x={-300} y={-200} w={1700} h={1500} k="b3" />
          <rect x={-300} y={1260} width={1700} height={900} fill="url(#floorG)" />
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={540 + (i - 6) * 60} y1={1260} x2={540 + (i - 6) * 240} y2={2000} stroke="#120a06" strokeWidth={4} opacity={0.6} />)}
          <path d="M 220,1300 L 880,1300 L 1040,1700 L 60,1700 Z" fill="url(#rug)" opacity={0.75} />
          {/* окно над кроватью: гроза */}
          <rect x={330} y={330} width={350} height={400} fill="#cfc2a8" stroke="#1a1018" strokeWidth={4} />
          <rect x={350} y={350} width={310} height={360} fill="#121a34" />
          <rect x={350} y={350} width={310} height={360} fill="#dfe6ff" opacity={lit * 0.85} />
          {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={360 + i * 22} y1={350 + ((g * 37 + i * 61) % 340)} x2={352 + i * 22} y2={380 + ((g * 37 + i * 61) % 340)} stroke="#8aa0d8" strokeWidth={2} opacity={0.5} />)}
          <line x1={505} y1={350} x2={505} y2={710} stroke="#cfc2a8" strokeWidth={14} />
          <line x1={350} y1={520} x2={660} y2={520} stroke="#cfc2a8" strokeWidth={14} />
          {/* тумбочка и лампа слева */}
          <rect x={10} y={1190} width={210} height={26} fill="#6a4424" stroke="#1a1018" strokeWidth={4} />
          <rect x={22} y={1216} width={186} height={270} fill="#4a2e18" stroke="#1a1018" strokeWidth={4} />
          <rect x={50} y={1300} width={130} height={10} fill="#2a1a0e" />
          <KLamp x={112} y={1192} f={g} s={0.5} dim={dim} />
          {/* кровать: железная спинка */}
          <rect x={248} y={820} width={22} height={420} fill="url(#iron)" />
          <rect x={742} y={820} width={22} height={420} fill="url(#iron)" />
          <path d="M 259,860 Q 506,780 753,860" stroke="url(#iron)" strokeWidth={18} fill="none" />
          {[310, 370, 430, 490, 550, 610, 670].map((x) => <line key={x} x1={x} y1={860 - Math.sin(((x - 259) / 494) * Math.PI) * 52} x2={x} y2={1060} stroke="#3a3e48" strokeWidth={8} />)}
          {[259, 753].map((x) => <circle key={x} cx={x} cy={812} r={18} fill="url(#brassG)" stroke="#1a1018" strokeWidth={3} />)}
          {/* матрас и простыня в перспективе */}
          <path d="M 262,1060 L 750,1060 L 930,1560 L 92,1560 Z" fill="#c8c0b4" stroke="#1a1018" strokeWidth={4} />
          <path d="M 92,1560 L 930,1560 L 930,1640 L 92,1640 Z" fill="#9a9288" stroke="#1a1018" strokeWidth={4} />
          <path d="M 110,1640 L 910,1640 L 910,1720 L 110,1720 Z" fill="#2a1a10" />
          {/* подушка */}
          <path d="M 330,1040 C 320,990 360,960 505,958 C 650,960 690,990 680,1040 C 690,1110 650,1150 505,1152 C 360,1150 320,1110 330,1040 Z" fill="url(#pillowG)" stroke="#8a8278" strokeWidth={4} />
        </Svg>
        {/* лицо мальчика на подушке */}
        <Place x={HX + tremble} y={HY} s={0.2}>
          <BoyPortrait fear={g < C_AT + 20 ? 0.85 : 0.2} blink={bBlink} look={g < C_AT ? 0.5 : 0.35} smile={g > D_AT + 30 ? 0.3 : -0.3 + sit * 0.4} frame={g} />
        </Place>
        <Svg>
          {/* одеяло: лоскутное, по форме тела — горка над ногами */}
          <g transform={`translate(${tremble},0)`}>
            <path d={`M 300,${blTop + 10} C 400,${blTop - 14} 610,${blTop - 14} 712,${blTop + 10} C 760,1200 820,1380 880,1520 C 900,1580 860,1610 760,1612 L 260,1612 C 160,1610 120,1580 140,1520 C 200,1380 250,1200 300,${blTop + 10} Z`} fill="#6a2a32" stroke="#1a1018" strokeWidth={4} />
            {Array.from({ length: 12 }).map((_, i) => {
              const c = i % 4, r = Math.floor(i / 4);
              const y0 = blTop + 30 + r * 150, y1 = y0 + 140;
              const w0 = interpolate(y0, [blTop, 1600], [400, 720]), w1 = interpolate(y1, [blTop, 1600], [400, 720]);
              const xa = 506 - w0 / 2 + (c * w0) / 4, xb = xa + w0 / 4, xc = 506 - w1 / 2 + ((c + 1) * w1) / 4, xd = 506 - w1 / 2 + (c * w1) / 4;
              return <path key={i} d={`M ${xa + 4},${y0} L ${xb - 4},${y0} L ${xc - 4},${y1} L ${xd + 4},${y1} Z`} fill={["#c8683a", "#3a5a9a", "#c8a83a", "#8a3a6a", "#3a8a6a", "#a84a3a"][(i * 5) % 6]} opacity={0.8} stroke="#2a1a14" strokeWidth={3} strokeDasharray="8 6" />;
            })}
            {/* горка тела и колени */}
            <path d={`M 506,${blTop + 40} C 520,1250 560,1400 600,1560`} stroke="#000" strokeWidth={60} opacity={0.18} fill="none" filter="url(#soft)" />
            <ellipse cx={440} cy={1460} rx={70} ry={40} fill="#fff" opacity={0.12} filter="url(#soft)" />
            <ellipse cx={580} cy={1470} rx={70} ry={40} fill="#fff" opacity={0.12} filter="url(#soft)" />
            <path d={`M 300,${blTop + 10} C 400,${blTop - 14} 610,${blTop - 14} 712,${blTop + 10}`} stroke="#f0e6d8" strokeWidth={16} fill="none" />
            {/* пальцы мальчика держат край одеяла, когда страшно */}
            {flinch > 0.05 && [440, 570].map((x) => <g key={x} opacity={Math.min(1, flinch * 2)}>{[0, 1, 2, 3].map((k) => <ellipse key={k} cx={x + k * 14} cy={blTop + 4} rx={8} ry={12} fill="#ecbea2" stroke="#8a5440" strokeWidth={2} />)}</g>)}
          </g>
        </Svg>
        {/* тень бабушки на стене справа (свет лампы слева): двигается только вместе с ней */}
        <div style={{ position: "absolute", inset: 0, filter: "blur(6px)", opacity: 0.5, mixBlendMode: "multiply" }}>
          <Figure x={1060} y={1280} s={0.27} footY={GRANNY_FOOT}>
            <GrannyBody u="sh" {...gp} silhouette />
          </Figure>
        </div>
        {/* бабушка */}
        {g >= C_AT - 6 && (
          <>
            <Svg><ellipse cx={SGX + 10} cy={SGF + 6} rx={150} ry={22} fill="#000" opacity={0.55} filter="url(#soft)" /></Svg>
            <Figure x={SGX} y={SGF} s={SGS} footY={GRANNY_FOOT}>
              <GrannyBody u="bg" {...gp} smile={talking ? 0.6 : 0.75} mouth={talk(g, talking, 0.45)} look={-0.5} blink={blinkAt(g, [C_AT + 32, D_AT + 14])} />
            </Figure>
          </>
        )}
        <Light hole={{ x: 112, y: 1000, r: 1300 * (0.75 + dim * 0.25) }} dark={0.62 + (1 - dim) * 0.25} warm={[{ x: 112, y: 1000, r: 800, o: 0.34 * kf * dim }]} cold={[{ x: 505, y: 520, r: 520, o: 0.1 + lit * 0.6 }]} />
      </CamDiv>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [d - 14, d], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

const SHOTS: Shot[] = [
  { at: 0, render: (f) => ShotKitchen(f) },
  { at: A_AT, tr: "right", render: (f) => ShotWindow(f) },
  { at: B_AT, tr: "zoom", render: (f, d) => Bedroom(f, d) },
];

export const GrannyLux3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <AbsoluteFill style={{ filter: "contrast(1.08) saturate(0.9)" }}>
        <Edit f={f} shots={SHOTS} end={LUX_END} />
      </AbsoluteFill>
      <Grade f={f} />
      <Hud f={f} />
      <Subs f={f} />
      <Audio src={staticFile("granny/voice_ru.mp3")} startFrom={Math.round(T0 * FPS)} endAt={Math.round(AUDIO_END * FPS)} />
    </AbsoluteFill>
  );
};
