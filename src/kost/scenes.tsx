// «Костанай пробует» — сцены. g — общий кадр ролика.
import React from "react";
import { Toon, INK, darker, Pose, Face } from "../toon/Toon";
import { CAST } from "./cast";
import { WT, L, talk } from "./common";
import {
  Defs, Light, Glow, Lamp, Cam, Key, Sky, Blocks, Snow, Flakes, FLOOR, LatiaoPack, LatiaoStick, RabbitCandy, Jelly, Mochi, MochiBox, DurianBox,
  Stink, Puff, Icon, Stele, Table, Lantern, Label, pop, Durian,
} from "./world";

const S = 1.6;
type P2 = [number, number];
/** плавный переход позы руки */
const mv = (g: number, a: number, b: number, p0: P2, p1: P2): P2 => [L(g, a, b, p0[0], p1[0]), L(g, a, b, p0[1], p1[1])];
const chewAt = (g: number, a: number, b: number) => (g >= a && g < b ? Math.max(0, Math.sin(((g - a) / 7) * Math.PI)) * 0.5 * (1 - (g - a) / (b - a) * 0.5) : 0);

const Street: React.FC<{ g: number; horizon?: number; id?: string }> = ({ horizon = 1000, id = "sk" }) => (
  <>
    <Sky id={id} />
    <Blocks y={horizon - 40} far seed={"f" + id} />
    <Blocks y={horizon} seed={"n" + id} />
    <Snow y={horizon} />
  </>
);

/** товары на столе: порядок — латяо, кролик, желе, моти, дуриан */
const TableGoods: React.FC<{ g: number; top: number; cx: number; at?: number }> = ({ g, top, cx, at = -999 }) => {
  const items = [
    (k: number) => <g transform={`translate(${cx - 300},${top - 60}) scale(${k})`}><LatiaoPack x={0} y={0} s={0.9} /></g>,
    (k: number) => <g transform={`translate(${cx - 150},${top - 22}) scale(${k})`}><RabbitCandy x={-14} y={0} s={0.9} rot={-8} /><RabbitCandy x={20} y={-16} s={0.9} rot={12} /></g>,
    (k: number) => <g transform={`translate(${cx},${top - 46}) scale(${k})`}><Jelly x={-22} y={0} s={0.85} /><Jelly x={26} y={0} s={0.85} c="#9ad86a" /></g>,
    (k: number) => <g transform={`translate(${cx + 160},${top - 30}) scale(${k})`}><MochiBox x={0} y={0} s={0.8} /></g>,
    (k: number) => <g transform={`translate(${cx + 310},${top - 26}) scale(${k})`}><DurianBox x={0} y={0} s={0.8} /></g>,
  ];
  return <>{items.map((it, i) => <g key={i}>{it(at < -100 ? 1 : pop(g, at + i * 5))}</g>)}</>;
};

// =============== 0. ХУК: стела + стол со сладостями ===============
export const HookShot: React.FC<{ g: number }> = ({ g }) => {
  const keys: Key[] = [[0, 540, 700, 1.25], [40, 540, 860, 1.1], [70, 540, 1020, 1.0], [117, 540, 1050, 1.05]];
  const tk = talk(g, g < WT(8) - 4);
  const hand = mv(g, WT(3) - 6, WT(3) + 4, [38, -58], [118, -122]);
  return (
    <svg width={1080} height={1920}>
      <Defs />
      <Cam g={g} keys={keys}>
        <Street g={g} />
        <Stele x={540} y={800} s={1.05} />
        <Lantern x={130} y={1010} s={1.1} g={g} /><Lantern x={950} y={1010} s={1.1} g={g} />
        <Toon id="h-sel" r={CAST.seller} x={560} y={1330} s={S} t={g} facing={-1}
          pose={{ hand, handB: [-30, -60] }}
          face={{ mouth: "smile", talk: tk, look: [0.6, 0.3], brows: g > WT(5) ? "up" : "flat" }} />
        <Table x0={150} x1={930} top={1160} />
        <TableGoods g={g} top={1160} cx={540} at={WT(4)} />
        <Lamp x={-40} y={1200} dir={1} /><Lamp x={1120} y={1200} dir={-1} />
        <Light id="lh" hole={[540, 1080, 950]} dark={0.6} warm={[[130, 1010, 260, 0.9], [950, 1010, 260, 0.9], [540, 1200, 420, 0.35]]} cold={[[540, 700, 420, 0.35]]} />
        <Glow x={130} y={1010} r={90} c="#ff6a4a" /><Glow x={950} y={1010} r={90} c="#ff6a4a" />
        <Flakes g={g} n={60} />
      </Cam>
    </svg>
  );
};

// =============== 1. ТАКСИСТ ===============
const WIN = "M470,1000 L470,830 Q480,800 560,796 L790,796 Q840,800 880,1000 Z";
const Car: React.FC<{ glass: number; children?: React.ReactNode; g: number }> = ({ glass, children }) => {
  const body = "M60,1250 L60,1060 Q70,1010 200,1000 L330,990 Q380,800 470,786 L800,782 Q880,786 940,980 L1010,1010 Q1040,1030 1040,1100 L1040,1250 Q1040,1290 1000,1290 L60,1290 Z";
  return (
    <g>
      {/* салон за окном */}
      <path d={WIN} fill="#3c3a48" />
      <path d="M380,1000 L380,880 Q420,800 470,800 L470,1000 Z" fill="#3c3a48" />
      {children}
      <defs><clipPath id="win"><path d={WIN} /></clipPath></defs>
      {/* кузов с вырезами окон */}
      <path d={`${body} ${WIN} M380,1000 L380,880 Q420,810 450,800 L450,1000 Z`} fillRule="evenodd" fill="url(#kTaxi)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M60,1130 L1040,1130" stroke={darker("#f2c230", 0.3)} strokeWidth={5} />
      <path d="M80,1060 Q500,1030 1020,1050" stroke="#fff8d0" strokeWidth={10} opacity={0.6} fill="none" />
      <rect x={1000} y={1060} width={40} height={34} rx={8} fill="#fff6d8" stroke={INK} strokeWidth={4} />
      <rect x={56} y={1070} width={18} height={40} rx={6} fill="#ff3a2a" stroke={INK} strokeWidth={3} />
      <path d="M460,1000 L460,1250 M900,1010 L900,1250" stroke={darker("#f2c230", 0.35)} strokeWidth={4} />
      <rect x={760} y={1050} width={60} height={14} rx={6} fill={darker("#f2c230", 0.4)} />
      {/* шашечки */}
      {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={480 + i * 40} y={1150 + (i % 2) * 20} width={20} height={20} fill={INK} />)}
      <rect x={520} y={752} width={150} height={34} rx={8} fill="#fff7d0" stroke={INK} strokeWidth={5} />
      <text x={595} y={779} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={26} fill={INK}>TAXI</text>
      {/* стекло опускается */}
      <g clipPath="url(#win)">
        <g transform={`translate(0,${glass * 220})`}>
          <path d={WIN} fill="rgba(180,215,240,0.42)" />
          <path d="M520,990 L640,800 M600,990 L700,820" stroke="rgba(255,255,255,0.55)" strokeWidth={14} />
        </g>
      </g>
      <path d={WIN} fill="none" stroke={INK} strokeWidth={6} />
      {[250, 840].map((cx) => (
        <g key={cx}><circle cx={cx} cy={1290} r={80} fill="#2a2830" stroke={INK} strokeWidth={6} /><circle cx={cx} cy={1290} r={36} fill="#a8aab8" stroke={INK} strokeWidth={5} /></g>
      ))}
      {/* зеркало */}
      <path d="M880,990 L930,960 L950,1000 Z" fill="#f2c230" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};
export const TaxiShot: React.FC<{ g: number }> = ({ g }) => {
  const a = WT(8);
  const tLat = WT(16), tLat2 = WT(17), tNorm = WT(18), tThree = WT(20), tWin = WT(23), tMinus = WT(25);
  const keys: Key[] = [[a, 560, 1020, 0.95], [WT(9), 600, 980, 1.05], [WT(12), 660, 930, 1.45], [tLat - 4, 680, 930, 1.45], [tLat + 6, 740, 960, 1.9], [tNorm - 4, 700, 930, 1.6], [tThree, 660, 900, 1.75], [tWin + 4, 640, 920, 1.45], [tMinus, 560, 960, 0.95], [tMinus + 40, 560, 940, 0.9]];
  const glass = L(g, tWin + 6, tWin + 26);
  const flush = L(g, tThree + 2, tThree + 34);
  // руки: передняя на руле → берёт палочку → ко рту → на руль → кнопка окна
  const WHEEL: P2 = [104, -164];
  let hand: P2 = WHEEL;
  if (g >= tLat - 6) hand = mv(g, tLat - 6, tLat + 4, WHEEL, [74, -150]);
  if (g >= tLat2 + 2) hand = mv(g, tLat2 + 2, tLat2 + 12, [74, -150], [58, -158]);
  if (g >= tNorm + 2) hand = mv(g, tNorm + 2, tNorm + 12, [58, -158], WHEEL);
  if (g >= tWin - 4) hand = mv(g, tWin - 4, tWin + 6, WHEEL, [78, -105]);
  if (g >= tWin + 26) hand = mv(g, tWin + 26, tWin + 36, [78, -105], WHEEL);
  const handB: P2 = g >= tLat - 14 && g < tNorm + 6 ? mv(g, tLat - 14, tLat - 4, [70, -140], [54, -140]) : [70, -140];
  const bite = g >= tLat2 + 12;
  const chew = chewAt(g, tLat2 + 12, tNorm - 2) + chewAt(g, tNorm + 22, tThree + 4);
  const out = g >= tMinus - 2;
  const face: Face = out
    ? { mouth: "o", brows: "worried", lids: "wide", flush: 1 - L(g, tMinus, tMinus + 30) * 0.8, look: [1, -0.2] }
    : g >= tThree
      ? { mouth: g > tWin ? "wide" : "frown", brows: "worried", lids: "wide", flush, sweat: L(g, tThree + 6, tThree + 20), look: [0.4, 0] }
      : g >= tNorm - 2
        ? { mouth: "smirk", brows: "sly", lids: "sly", talk: g < tNorm + 20 ? talk(g, true, 0.45) : 0, chew, look: [1, 0] }
        : g >= tLat - 8
          ? { mouth: "closed", brows: "flat", chew, look: [0.6, 0.6] }
          : { mouth: g > WT(13) ? "smirk" : "closed", brows: g > WT(13) ? "sly" : "flat", lids: g > WT(13) ? "sly" : undefined, look: [1, 0] };
  const steam = g >= tThree + 14 && g < tMinus;
  // палочка: в пачке → в руке → откушена
  const stick = g >= tLat - 2 && g < tNorm + 30;
  return (
    <svg width={1080} height={1920}>
      <Defs />
      <Cam g={g} keys={keys} shake={g >= tWin + 20 && g < tWin + 32 ? 4 : 0}>
        <Sky id="sk-t" />
        <Blocks y={1040} far seed="tf" />
        <Blocks y={1080} seed="t" />
        <Snow y={1080} />
        {/* табло температуры */}
        <g>
          <rect x={88} y={560} width={16} height={520} fill="#5a5f6a" stroke={INK} strokeWidth={4} />
          <rect x={10} y={470} width={190} height={110} rx={10} fill="#1d1f28" stroke={INK} strokeWidth={6} />
          <text x={105} y={548} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={64} fill="#ff6a4a">−30°</text>
          <Glow x={105} y={525} r={130} c="#ff5a3a" o={0.7} />
        </g>
        <Lamp x={330} y={1160} dir={1} h={700} />
        <Car glass={glass} g={g}>
          {/* руль */}
          <ellipse cx={790} cy={965} rx={18} ry={64} fill="none" stroke="#1a1a20" strokeWidth={14} transform="rotate(-18,790,965)" />
          <Toon id="taxi" r={CAST.taxi} x={650} y={1170} s={1.25} t={g}
            pose={{ sit: 1, hand, handB, lean: out ? 8 : 0 }}
            face={face}
            back={<g>{g >= tLat - 12 && g < tNorm + 8 && <LatiaoPack x={handB[0] + 6} y={handB[1] - 10} s={0.5} rot={-10} />}</g>}
            front={stick ? <LatiaoStick x={hand[0] - 4} y={hand[1]} rot={-30} s={1.2} bitten={bite ? 0.5 : 0} /> : null} />
          {/* пачка на торпеде, пока не взял */}
          {(g < tLat - 12 || g >= tNorm + 8) && <LatiaoPack x={870} y={975} s={0.36} rot={8} />}
          {steam && [0, 1, 2].map((i) => <Puff key={i} x={630 + i * 30} y={830} k={((g - tThree - 14 + i * 9) % 26) / 26} s={0.7} />)}
          {/* снег в салон */}
          {glass > 0.6 && <Flakes g={g} n={40} wind={-3} speed={1.5} area={[460, 790, 900, 1010]} />}
        </Car>
        <Light id="lt" hole={[680, 960, 900]} dark={0.55} warm={[[1060, 1080, 340, 0.8]]} cold={[[760, 930, 260, 0.45]]} />
        <Glow x={1040} y={1077} r={110} c="#fff0c0" />
        {/* иней на усах и пар изо рта на морозе */}
        {out && <Puff x={740} y={900} k={((g - tMinus) % 24) / 24} s={0.8} />}
        <Flakes g={g} n={70} wind={glass > 0.5 ? -2.2 : 0.6} speed={glass > 0.5 ? 1.6 : 1} />
      </Cam>
    </svg>
  );
};

// =============== 2. БАБУШКА С РЫНКА ===============
const Stall: React.FC<{ g: number }> = ({ g }) => (
  <g>
    {/* стойки и навес */}
    <rect x={120} y={700} width={22} height={650} fill="#6a5040" stroke={INK} strokeWidth={4} />
    <rect x={780} y={700} width={22} height={650} fill="#6a5040" stroke={INK} strokeWidth={4} />
    <path d="M70,700 L850,700 L880,800 L40,800 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${70 + i * 97.5},700 L${70 + i * 97.5 + 48},700 L${40 + i * 105 + 52},800 L${40 + i * 105},800 Z`} fill="#d8302a" />)}
    <path d="M70,700 L850,700 L880,800 L40,800 Z" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={260} y={600} width={400} height={96} rx={10} fill="#2e5fa8" stroke={INK} strokeWidth={6} />
    <Label x={460} y={670} text="РЫНОК" size={64} fill="#fff6dc" />
    {/* банки на полке позади */}
    {[200, 270, 340].map((x, i) => <g key={i}><rect x={x} y={930} width={50} height={70} rx={10} fill={["#c84a3a", "#e0a43a", "#7a9a3a"][i]} stroke={INK} strokeWidth={4} /><rect x={x + 4} y={920} width={42} height={14} fill="#b8b8c0" stroke={INK} strokeWidth={3} /></g>)}
  </g>
);
const Counter: React.FC = () => (
  <g>
    <rect x={90} y={1190} width={740} height={160} fill="url(#kWood)" stroke={INK} strokeWidth={6} />
    <rect x={90} y={1190} width={740} height={160} fill="#000" filter="url(#kwood)" opacity={0.6} />
    {[0, 1].map((i) => <line key={i} x1={90} y1={1250 + i * 50} x2={830} y2={1250 + i * 50} stroke={darker("#b07a4a", 0.25)} strokeWidth={4} />)}
    <rect x={70} y={1176} width={780} height={26} rx={6} fill={darker("#b07a4a", 0.1)} stroke={INK} strokeWidth={5} />
    {/* семечки и лук на прилавке */}
    <path d="M150,1176 Q140,1110 190,1100 L240,1100 Q290,1110 280,1176 Z" fill="#e8dcc0" stroke={INK} strokeWidth={4} />
    {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={175 + (i % 4) * 22} cy={1100 - Math.floor(i / 4) * 10} rx={6} ry={9} fill="#2a2428" />)}
    {[600, 650, 700].map((x, i) => <circle key={i} cx={x - 440} cy={1150 - (i === 1 ? 20 : 0)} r={28} fill="#d8a04a" stroke={INK} strokeWidth={4} />)}
  </g>
);
export const GrannyShot: React.FC<{ g: number }> = ({ g }) => {
  const a = WT(28), tC = WT(31), tSay = WT(34), tPap = WT(35), tWho = WT(38), tAte = WT(42), tMore = WT(43);
  const keys: Key[] = [[a, 540, 1000, 0.95], [tC - 4, 560, 980, 1.05], [tC + 14, 600, 1000, 1.45], [tSay - 2, 620, 960, 1.2], [tWho - 2, 560, 900, 1.2], [tWho + 6, 500, 880, 1.6], [tAte + 10, 500, 880, 1.6], [tMore + 8, 560, 1000, 1.05], [tMore + 40, 560, 1000, 1.1]];
  const GX = 470, GY = 1330, SX = 820, SY = 1380;
  // продавец: протягивает конфету → говорит с пальцем вверх
  const sHand: P2 = g < tC + 26 ? mv(g, tC - 8, tC + 2, [38, -58], [104, -150]) : g < tSay ? mv(g, tC + 26, tC + 34, [104, -150], [38, -58]) : g < tWho ? mv(g, tSay, tSay + 8, [38, -58], [112, -250]) : mv(g, tWho, tWho + 8, [112, -250], [38, -58]);
  const candyAtSeller = g >= tC - 8 && g < tC + 22;
  // бабушка: берёт конфету → рассматривает → возмущается → ест → ладонь «ещё»
  const handOff: P2 = [(SX - 104 * S - GX) / S, (SY - 150 * S - GY) / S]; // точка передачи
  let gHand: P2 = [38, -58];
  if (g >= tC + 10) gHand = mv(g, tC + 10, tC + 22, [38, -58], handOff);
  if (g >= tC + 22) gHand = mv(g, tC + 22, tC + 36, handOff, [86, -196]);
  if (g >= tWho) gHand = mv(g, tWho, tWho + 6, [86, -196], [96, -236]);
  if (g >= tAte - 10) gHand = mv(g, tAte - 10, tAte, [96, -236], [52, -170]);
  if (g >= tAte + 8) gHand = mv(g, tAte + 8, tAte + 16, [52, -170], [38, -58]);
  if (g >= tMore) gHand = mv(g, tMore, tMore + 8, [38, -58], [112, -140]);
  const gHandB: P2 = g >= tWho && g < tAte ? mv(g, tWho, tWho + 6, [-34, -58], [-62, -86]) : [-34, -58];
  const candyAtGranny = g >= tC + 22 && g < tAte;
  const unwrapped = g >= tPap;
  const gFace: Face = g >= tMore - 2
    ? { mouth: "smirk", brows: "sly", lids: "sly", talk: talk(g, g < tMore + 18, 0.5), look: [1, 0] }
    : g >= tAte - 2
      ? { mouth: "smile", lids: g < tAte + 20 ? "closed" : undefined, brows: "up", chew: chewAt(g, tAte + 2, tMore - 4) }
      : g >= tWho - 2
        ? { mouth: "wide", brows: "down", talk: talk(g, g < tAte - 14, 0.6), look: [1, 0], flush: 0.5 }
        : g >= tC + 22
          ? { mouth: "o", brows: "up", look: [0.7, -0.3] }
          : { mouth: "closed", look: [1, 0.2] };
  const sFace: Face = { mouth: "smile", talk: talk(g, g >= tSay && g < tWho - 4), brows: g >= tSay ? "up" : "flat", look: [0.8, 0] };
  return (
    <svg width={1080} height={1920}>
      <Defs />
      <Cam g={g} keys={keys} shake={g >= tWho && g < tWho + 8 ? 6 : 0}>
        <Sky id="sk-m" />
        <Blocks y={1020} far seed="mf" />
        <Blocks y={1060} seed="m" />
        <Snow y={1060} />
        <Stall g={g} />
        <Toon id="gran" r={CAST.granny} x={GX} y={GY} s={S} t={g}
          pose={{ hand: gHand, handB: gHandB, head: g >= tWho && g < tAte ? -4 : 0 }}
          face={gFace}
          front={<g>
            {candyAtGranny && <RabbitCandy x={gHand[0] + 8} y={gHand[1] - 8} s={0.55} rot={-20} open={unwrapped ? 1 : 0} />}
          </g>} />
        <Counter />
        {/* лампочка над прилавком — источник света */}
        <line x1={250} y1={800} x2={250} y2={840} stroke={INK} strokeWidth={4} />
        <circle cx={250} cy={854} r={16} fill="#fff4c8" stroke={INK} strokeWidth={3} />
        <Toon id="sel2" r={CAST.seller} x={SX} y={SY} s={S} t={g} facing={-1}
          pose={{ hand: sHand }}
          face={sFace}
          front={candyAtSeller ? <RabbitCandy x={sHand[0] + 6} y={sHand[1] - 6} s={0.55} /> : null} />
        <Light id="lm" hole={[470, 960, 820]} dark={0.62} warm={[[300, 880, 520, 0.9]]} />
        <Glow x={250} y={854} r={120} />
        <Flakes g={g} n={60} />
      </Cam>
    </svg>
  );
};

// =============== 3. ШКОЛЬНИК НА ОСТАНОВКЕ ===============
const BusStop: React.FC = () => (
  <g>
    <rect x={140} y={720} width={20} height={630} fill="#5a6a7a" stroke={INK} strokeWidth={4} />
    <rect x={920} y={720} width={20} height={630} fill="#5a6a7a" stroke={INK} strokeWidth={4} />
    <rect x={160} y={760} width={760} height={420} fill="url(#kGlass)" stroke={INK} strokeWidth={4} />
    <path d="M100,700 L980,700 L1000,740 L80,740 Z" fill="#3e6aa8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M100,690 L980,690 L980,700 L100,700 Z" fill="#fff" stroke={INK} strokeWidth={4} />
    {/* световой короб с рекламой — источник холодного света */}
    <rect x={700} y={930} width={200} height={240} rx={8} fill="#e8f4ff" stroke={INK} strokeWidth={5} />
    <rect x={714} y={944} width={172} height={212} fill="#ffb8d0" />
    <circle cx={800} cy={1030} r={50} fill="#ff7aa8" stroke={INK} strokeWidth={4} /><rect x={790} y={960} width={20} height={26} fill="#fff" stroke={INK} strokeWidth={3} />
    <rect x={720} y={790} width={170} height={110} rx={8} fill="#2e8a4a" stroke={INK} strokeWidth={5} />
    <Label x={805} y={866} text="A" size={80} fill="#fff" />
    {/* скамейка */}
    <rect x={220} y={1250} width={640} height={22} rx={6} fill="#a86a3a" stroke={INK} strokeWidth={5} />
    <rect x={250} y={1272} width={16} height={78} fill="#4a4a52" stroke={INK} strokeWidth={4} />
    <rect x={814} y={1272} width={16} height={78} fill="#4a4a52" stroke={INK} strokeWidth={4} />
  </g>
);
export const KidShot: React.FC<{ g: number }> = ({ g }) => {
  const a = WT(45), tJ = WT(46), tSip = WT(48), tQ = WT(51), tNo = WT(55), tThree = WT(57);
  const KX = 470, KY = 1296; // сидит на скамейке
  const keys: Key[] = [[a, 540, 1020, 0.95], [tJ, 520, 1000, 1.25], [tSip + 4, 500, 940, 1.6], [tQ, 520, 960, 1.3], [tNo, 540, 980, 1.15], [tThree, 580, 1020, 1.05], [tThree + 30, 600, 1030, 1.1]];
  let hand: P2 = [60, -110];
  hand = mv(g, tJ - 6, tJ + 4, [60, -110], [96, -186]);
  if (g >= tSip - 6) hand = mv(g, tSip - 6, tSip + 4, [96, -186], [52, -150]);
  if (g >= tQ - 4) hand = mv(g, tQ - 4, tQ + 6, [52, -150], [104, -170]);
  if (g >= tNo - 4) hand = mv(g, tNo - 4, tNo + 4, [104, -170], [112, -150]);
  if (g >= tThree - 6) hand = mv(g, tThree - 6, tThree + 4, [112, -150], [52, -150]);
  const handB: P2 = g >= tNo - 4 && g < tThree - 6 ? mv(g, tNo - 4, tNo + 4, [-30, -100], [-108, -150]) : [-30, -100];
  const squeeze = L(g, tSip + 8, tSip + 26) * (g < tThree - 6 ? 1 : 0) + (g >= tThree ? L(g, tThree + 10, tThree + 40) * 0.7 : 0);
  const sipping = (g >= tSip + 2 && g < tQ - 4) || g >= tThree;
  const face: Face = g >= tThree
    ? { mouth: "puff", lids: "sleepy", look: [1, 0] }
    : g >= tNo - 2
      ? { mouth: "frown", brows: "worried", look: [0.6, -0.2] }
      : g >= tQ - 2
        ? { mouth: "closed", brows: "worried", talk: talk(g, g < tNo - 8, 0.5), look: [1, 0.3] }
        : sipping
          ? { mouth: "puff", lids: "wide", brows: "up", look: [0.5, 0.3] }
          : g >= tJ
            ? { mouth: "o", lids: "wide", brows: "up", look: [0.8, -0.4] }
            : { mouth: "closed", look: [1, 0] };
  // пустые пакетики на скамейке
  const empties = [0, 1, 2].map((i) => pop(g, tThree + 4 + i * 7));
  return (
    <svg width={1080} height={1920}>
      <Defs />
      <Cam g={g} keys={keys}>
        <Street g={g} horizon={1040} />
        <BusStop />
        <Toon id="kid" r={CAST.kid} x={KX} y={KY} s={S} t={g}
          pose={{ sit: 1, hand, handB, head: g >= tNo && g < tThree ? 8 : 0 }}
          face={face}
          front={<Jelly x={hand[0] + (sipping ? -4 : 6)} y={hand[1] + (sipping ? 0 : -10)} s={0.62} rot={sipping ? -40 : 0} squeeze={squeeze} c={g >= tThree ? "#ffb04a" : "#ff7aa8"} />} />
        {empties.map((k, i) => k > 0 && <g key={i} transform={`translate(${640 + i * 62},${1250}) scale(${k})`}><Jelly x={0} y={-18} s={0.5} rot={-70 + i * 12} squeeze={1} /></g>)}
        <Lamp x={-20} y={1360} dir={1} h={760} />
        <Light id="lk" hole={[520, 1050, 820]} dark={0.6} warm={[[160, 640, 360, 0.7]]} cold={[[800, 1050, 380, 0.7]]} />
        <Glow x={800} y={1050} r={150} c="#cfe6ff" o={0.6} />
        <Icon x={KX + 30} y={KY - 360 * S * 0.84} k={g >= tQ + 4 && g < tNo + 10 ? pop(g, tQ + 4) : 0} kind="?" />
        <Flakes g={g} n={60} />
      </Cam>
    </svg>
  );
};

// =============== 4. КАЧОК В ЗАЛЕ ===============
const Gym: React.FC<{ g: number; stamp: number }> = ({ stamp }) => (
  <g>
    <rect x={-400} y={-400} width={1900} height={1800} fill="#5a6478" />
    <rect x={-400} y={1000} width={1900} height={20} fill="#4a5266" />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-400 + i * 330} y={300} width={300} height={600} fill="#636e84" stroke="#4e5870" strokeWidth={6} />)}
    <rect x={-400} y={FLOOR} width={1900} height={800} fill="#2c2f38" />
    <line x1={-400} y1={FLOOR} x2={1500} y2={FLOOR} stroke={INK} strokeWidth={5} />
    {/* стойка с гантелями */}
    <rect x={-260} y={1110} width={260} height={18} fill="#3a3c48" stroke={INK} strokeWidth={4} />
    <rect x={-250} y={1128} width={14} height={222} fill="#3a3c48" stroke={INK} strokeWidth={4} />
    <rect x={-24} y={1128} width={14} height={222} fill="#3a3c48" stroke={INK} strokeWidth={4} />
    {[-230, -160, -90].map((x) => <g key={x}><rect x={x} y={1090} width={50} height={10} fill="#888" stroke={INK} strokeWidth={3} /><rect x={x - 6} y={1076} width={16} height={38} rx={4} fill="#2a2a30" stroke={INK} strokeWidth={3} /><rect x={x + 40} y={1076} width={16} height={38} rx={4} fill="#2a2a30" stroke={INK} strokeWidth={3} /></g>)}
    {/* беговая дорожка с табло КАРДИО */}
    <g>
      <path d="M700,1350 L1000,1350 L1000,1310 L700,1300 Z" fill="#30323c" stroke={INK} strokeWidth={5} />
      <rect x={940} y={980} width={18} height={330} fill="#4a4c58" stroke={INK} strokeWidth={4} />
      <rect x={820} y={930} width={190} height={90} rx={10} fill="#1d1f28" stroke={INK} strokeWidth={5} />
      <text x={915} y={990} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={34} fill="#7CF5D0">КАРДИО</text>
      {stamp > 0 && <g transform={`translate(915,975) scale(${stamp})`}><path d="M-70,-40 L70,40 M70,-40 L-70,40" stroke="#e8402e" strokeWidth={16} strokeLinecap="round" /></g>}
    </g>
    {/* резиновый пол с фактурой */}
    <rect x={-400} y={FLOOR} width={1900} height={800} fill="#000" filter="url(#kgrain)" opacity={0.8} />
    {/* лампы под потолком */}
    {[300, 820].map((x) => <g key={x}><line x1={x} y1={-400} x2={x} y2={560} stroke={INK} strokeWidth={4} /><path d={`M${x - 70},600 L${x + 70},600 L${x + 40},560 L${x - 40},560 Z`} fill="#2a2c34" stroke={INK} strokeWidth={4} /><ellipse cx={x} cy={602} rx={60} ry={10} fill="#fff4d0" /><path d={`M${x - 60},602 L${x + 60},602 L${x + 260},${FLOOR} L${x - 260},${FLOOR} Z`} fill="#ffe0a8" opacity={0.08} filter="url(#kb18)" /></g>)}
    {/* скамья */}
    <rect x={80} y={1240} width={380} height={30} rx={10} fill="#b8302a" stroke={INK} strokeWidth={5} />
    <rect x={120} y={1270} width={18} height={80} fill="#3a3c48" stroke={INK} strokeWidth={4} />
    <rect x={400} y={1270} width={18} height={80} fill="#3a3c48" stroke={INK} strokeWidth={4} />
  </g>
);
export const JockShot: React.FC<{ g: number }> = ({ g }) => {
  const a = WT(59), tM = WT(60), tHow = WT(61), tRice = WT(64), tThink = WT(68), tAte = WT(69), tCard = WT(71);
  const JX0 = 600, JX1 = 340, standY = FLOOR, sitY = 1286;
  const sitting = g >= tAte - 6;
  const keys: Key[] = [[a, 560, 1000, 0.95], [tM, 640, 900, 1.35], [tHow, 640, 860, 1.5], [tRice, 660, 960, 1.7], [tThink - 4, 640, 900, 1.35], [tAte, 380, 1000, 1.2], [tCard, 540, 1020, 1.0], [tCard + 50, 560, 1010, 1.05]];
  let hand: P2 = [72, -86];
  if (g >= tM - 6) hand = mv(g, tM - 6, tM + 4, [72, -86], [104, -190]);
  if (g >= tHow - 4) hand = mv(g, tHow - 4, tHow + 6, [104, -190], [92, -196]);
  if (g >= tRice - 6) hand = mv(g, tRice - 6, tRice + 4, [92, -196], [118, -150]);
  if (g >= tThink - 6) hand = mv(g, tThink - 6, tThink + 4, [118, -150], [62, -158]);
  if (g >= tAte - 6) hand = mv(g, tAte - 6, tAte + 2, [62, -158], [58, -138]);
  if (g >= tCard - 4) hand = mv(g, tCard - 4, tCard + 6, [58, -138], [40, -96]);
  let handB: P2 = [-72, -86];
  if (g >= tHow - 4 && g < tRice + 26) handB = mv(g, tHow - 4, tHow + 6, [-72, -86], [70, -150]);
  if (g >= tRice - 6 && g < tRice + 26) handB = mv(g, tRice - 6, tRice + 4, [70, -150], [64, -150]);
  if (g >= tRice + 26 && g < tAte - 6) handB = [-72, -86];
  if (g >= tAte - 6) handB = [-58, -92];
  const eaten = Math.max(0, Math.min(6, Math.floor((g - tAte) / 4) + 1));
  const face: Face = g >= tCard - 2
    ? { mouth: "grin", lids: "sleepy", brows: "flat", look: [1, 0] }
    : g >= tAte - 2
      ? { mouth: "puff", brows: "up", lids: "wide", chew: 0 }
      : g >= tThink - 2
        ? { mouth: "frown", brows: "worried", look: [0.4, -1] }
        : g >= tRice - 4
          ? { mouth: "o", brows: "up", lids: "wide", look: [0.8, 0.6] }
          : g >= tHow - 2
            ? { mouth: "closed", brows: "down", lids: "sly", talk: talk(g, g < tRice - 8, 0.5), look: [1, 0.4] }
            : g >= tM
              ? { mouth: "smirk", brows: "up", look: [1, -0.3] }
              : { mouth: "smirk", brows: "flat" };
  const roll = L(g, tCard + 10, tCard + 40);
  return (
    <svg width={1080} height={1920}>
      <Defs />
      <Cam g={g} keys={keys}>
        <Gym g={g} stamp={pop(g, tCard + 12)} />
        {/* гантель катится по полу */}
        <g transform={`translate(${720 + roll * 160},${FLOOR - 26}) rotate(${roll * 300})`}>
          <rect x={-40} y={-6} width={80} height={12} fill="#888" stroke={INK} strokeWidth={3} />
          <circle cx={-40} cy={0} r={24} fill="#2a2a30" stroke={INK} strokeWidth={4} /><circle cx={40} cy={0} r={24} fill="#2a2a30" stroke={INK} strokeWidth={4} />
        </g>
        {/* коробка на скамье, пока сидит и ест */}
        {sitting && <MochiBox x={170} y={1206} s={0.9} left={6 - eaten} />}
        <Toon id="jock" r={CAST.jock} x={sitting ? JX1 : JX0} y={sitting ? sitY : standY} s={S} t={g}
          pose={{ hand, handB, sit: sitting ? 1 : 0, lean: g >= tCard ? -10 : 0 }}
          face={face}
          back={g >= tHow - 4 && g < tRice - 6 ? <MochiBox x={handB[0] + 10} y={handB[1] - 26} s={0.6} rot={-10} left={5} /> : null}
          front={<g>
            {g >= tM - 6 && g < tRice - 2 && <Mochi x={hand[0] + 4} y={hand[1] - 16} s={0.6} />}
            {g >= tRice - 2 && g < tRice + 26 && <><Mochi x={hand[0] + 8} y={hand[1] - 14} s={0.9} half={1} /><Mochi x={handB[0] - 8} y={handB[1] - 14} s={0.9} half={-1} /></>}
          </g>} />
        <Light id="lg" hole={[560, 1050, 900]} dark={0.55} warm={[[300, 620, 380, 0.8], [820, 620, 380, 0.8], [560, FLOOR, 500, 0.3]]} />
        <Glow x={300} y={604} r={110} /><Glow x={820} y={604} r={110} />
        <Glow x={915} y={975} r={90} c="#7CF5D0" o={0.5} />
        <Icon x={JX0 + 40} y={standY - 420 * S} k={g >= tThink + 2 && g < tAte - 6 ? pop(g, tThink + 2) : 0} kind="..." />
      </Cam>
    </svg>
  );
};

// =============== 5. ДУРИАН: все четверо ===============
export const DurianShot: React.FC<{ g: number }> = ({ g }) => {
  const a = WT(73), tD = WT(74), tYet = WT(79);
  const open = L(g, tD + 2, tD + 12);
  const disgust = g >= tD + 10;
  const keys: Key[] = [[a, 540, 1000, 0.95], [tD + 14, 540, 1010, 1.0], [tYet - 2, 520, 1000, 1.0], [tYet + 10, 420, 1060, 1.5], [tYet + 34, 440, 1080, 1.55]];
  const lineup: { k: keyof typeof CAST; x: number; f: number }[] = [
    { k: "taxi", x: 150, f: 1 }, { k: "granny", x: 370, f: 1 }, { k: "kid", x: 720, f: -1 }, { k: "jock", x: 930, f: -1 },
  ];
  const gHand: P2 = g >= tYet ? mv(g, tYet + 2, tYet + 34, [38, -58], [84, -156]) : [38, -58];
  return (
    <svg width={1080} height={1920}>
      <Defs />
      <Cam g={g} keys={keys}>
        <Street g={g} />
        {lineup.map((c, i) => {
          const isG = c.k === "granny";
          const sly = isG && g >= tYet;
          const face: Face = sly ? { mouth: "smirk", brows: "sly", lids: "sly", look: [1, 0.6] }
            : disgust ? { mouth: (["frown", "wide", "o", "frown"] as const)[i], brows: "worried", lids: i === 3 ? "closed" : undefined, look: [-0.3, -0.2], flush: 0.2 }
              : { mouth: "o", brows: "up", look: [0.6, 0.7] };
          const pose: Pose = sly ? { hand: gHand } : disgust ? { lean: -10, hand: i === 3 || i === 0 ? [60, -196] : [38, -58], head: -6 } : {};
          return <Toon key={c.k} id={"d" + c.k} r={CAST[c.k]} x={c.x} y={1300} s={S * 0.92} t={g} facing={c.f} pose={pose} face={face} />;
        })}
        <Table x0={160} x1={920} top={1180} />
        <DurianBox x={540} y={1170} s={1.3} open={open} />
        <Stink x={540} y={1110} g={g} k={L(g, tD + 10, tD + 20)} />
        <Lamp x={-40} y={1200} dir={1} /><Lamp x={1120} y={1200} dir={-1} />
        <Light id="ld" hole={[540, 1060, 900]} dark={0.6} warm={[[60, 600, 380, 0.8], [1020, 600, 380, 0.8], [540, 1180, 420, 0.3]]} cold={[[540, 1110, 200, 0.2]]} />
        <Flakes g={g} n={50} />
      </Cam>
    </svg>
  );
};

// =============== 6. ГРУЗОВИК ИЗ КИТАЯ В КОСТАНАЙ ===============
const Truck: React.FC<{ x: number; y: number; g: number }> = ({ x, y, g }) => {
  const bob = Math.sin(g / 3) * 2;
  return (
    <g transform={`translate(${x},${y + bob})`}>
      <rect x={-420} y={-330} width={480} height={260} rx={8} fill="#c8352e" stroke={INK} strokeWidth={6} />
      <rect x={-420} y={-330} width={90} height={260} fill={darker("#c8352e", 0.2)} />
      <Label x={-180} y={-215} text="СЛАДОСТИ" size={58} fill="#fff4c8" />
      <Label x={-180} y={-145} text="ИЗ КИТАЯ" size={46} fill="#f2c24a" />
      <path d="M70,-70 L70,-250 L170,-250 Q210,-246 230,-180 L250,-120 L250,-70 Z" fill="#f2f2f6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M100,-170 L100,-230 L165,-230 Q190,-226 205,-170 Z" fill="#9cc8e8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-430} y={-74} width={690} height={22} fill="#3a3a42" stroke={INK} strokeWidth={5} />
      {[-330, -170, 170].map((cx) => (
        <g key={cx} transform={`translate(${cx},-40)`}><circle r={46} fill="#2a2830" stroke={INK} strokeWidth={6} /><g transform={`rotate(${g * 14})`}><circle r={20} fill="#a8aab8" stroke={INK} strokeWidth={4} /><line x1={-20} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={4} /></g></g>
      ))}
      <Lantern x={-40} y={-290} s={0.7} g={g} />
      <rect x={240} y={-110} width={18} height={26} rx={4} fill="#fff6d0" stroke={INK} strokeWidth={3} />
      <path d="M256,-110 L900,-200 L900,40 L256,-84 Z" fill="#fff0c0" opacity={0.25} filter="url(#kb18)" />
      <Glow x={250} y={-97} r={120} c="#fff0c0" />
      <rect x={-432} y={-110} width={12} height={22} fill="#ff3a2a" /><Glow x={-426} y={-99} r={60} c="#ff3a2a" o={0.8} />
    </g>
  );
};
export const TruckShot: React.FC<{ g: number }> = ({ g }) => {
  const a = WT(81), tK = WT(89);
  const tx = 260 + (g - a) * 13;
  const keys: Key[] = [[a, tx - 60, 1060, 0.9], [tK - 6, 260 + (tK - 6 - a) * 13 + 40, 1060, 0.9], [tK + 20, 1900, 1040, 0.95]];
  // камера едет за грузовиком
  const cx = g < tK - 6 ? tx + 40 - L(g, a, a + 20, 100, 0) : undefined;
  const k2: Key[] = cx !== undefined ? [[g, cx, 1060, 0.9]] : keys.slice(1);
  return (
    <svg width={1080} height={1920}>
      <Defs />
      <Cam g={g} keys={k2}>
        <Sky id="sk-r" />
        {/* степь: ровный горизонт */}
        <rect x={-1500} y={1000} width={6000} height={1200} fill="url(#kSnow)" />
        <path d="M-1500,1000 L4500,1000" stroke={INK} strokeWidth={4} />
        <rect x={-1500} y={1190} width={6000} height={120} fill="#8c8e9a" />
        <path d="M-1500,1190 L4500,1190 M-1500,1310 L4500,1310" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 40 }).map((_, i) => <rect key={i} x={-1400 + i * 150} y={1244} width={80} height={10} fill="#f4f4f4" />)}
        {/* указатель «КИТАЙ» позади */}
        <g transform="translate(120,1180)">
          <rect x={-8} y={-220} width={16} height={220} fill="#5a6a7a" stroke={INK} strokeWidth={4} />
          <path d="M-150,-300 L130,-300 L130,-210 L-150,-210 L-190,-255 Z" fill="#2e8a4a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <Label x={-10} y={-232} text="КИТАЙ" size={56} fill="#fff" />
        </g>
        <Stele x={1980} y={1000} s={1} />
        <Truck x={tx} y={1290} g={g} />
        <Light id="lr" hole={[tx + 100, 1150, 1000]} dark={0.5} cold={[[1980, 900, 500, 0.5]]} />
        <Flakes g={g} n={60} wind={-1.5} area={[-600, -300, 3200, 2300]} />
      </Cam>
    </svg>
  );
};

// =============== 7. ФИНАЛ: пиши в телеграм ===============
export const PhoneIcon: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {glow > 0 && <circle r={70 + glow * 20} fill="#4ab0f0" opacity={0.25 * glow} />}
    <rect x={-34} y={-60} width={68} height={120} rx={12} fill="#22242c" stroke={INK} strokeWidth={5} />
    <rect x={-27} y={-50} width={54} height={98} rx={6} fill="#e8f4fc" />
    <circle cx={0} cy={0} r={20} fill="#3aa0e8" />
    <path d="M-11,-1 L12,-10 L7,11 L1,4 Z" fill="#fff" />
  </g>
);
export const EndShot: React.FC<{ g: number }> = ({ g }) => {
  const a = WT(90), tTg = WT(92), tLink = WT(95), tWho = WT(98), tCom = WT(101);
  const keys: Key[] = [[a, 540, 1020, 1.1], [tTg, 640, 960, 1.45], [tLink + 10, 640, 940, 1.45], [tWho, 540, 1010, 0.95], [tWho + 80, 540, 1000, 0.95]];
  let hand: P2 = mv(g, a - 6, a + 4, [38, -58], [110, -150]);
  if (g >= tTg - 6) hand = mv(g, tTg - 6, tTg + 2, [110, -150], [104, -176]);
  const crew: { k: keyof typeof CAST; x: number; f: number }[] = [{ k: "taxi", x: 120, f: 1 }, { k: "granny", x: 300, f: 1 }, { k: "kid", x: 850, f: -1 }, { k: "jock", x: 990, f: -1 }];
  const wave = g >= tCom ? L(g, tCom + 2, tCom + 10) - L(g, tCom + 18, tCom + 28) : 0; // одна отмашка и вниз
  return (
    <svg width={1080} height={1920}>
      <Defs />
      <Cam g={g} keys={keys}>
        <Street g={g} />
        <Stele x={540} y={780} s={1.05} />
        {crew.map((c, i) => (
          <g key={c.k} opacity={L(g, tWho - 10, tWho)}>
            <Toon id={"e" + c.k} r={CAST[c.k]} x={c.x} y={1340} s={S * 0.85} t={g} facing={c.f}
              pose={c.k === "taxi" && wave > 0 ? { hand: [L(wave, 0, 1, 38, 80), L(wave, 0, 1, -58, -290)] } : {}}
              face={{ mouth: "smile", brows: "up", look: [0.4, -0.3] }} />
            <Icon x={c.x + 20 * c.f} y={1340 - 330 * S * 0.85 * (CAST[c.k].height ?? 1)} k={g >= tWho + 8 + i * 6 && g < tCom ? pop(g, tWho + 8 + i * 6) : 0} kind="?" />
          </g>
        ))}
        <Toon id="end-sel" r={CAST.seller} x={540} y={1350} s={S} t={g}
          pose={{ hand, handB: g < tTg ? [-30, -60] : [-30, -60] }}
          face={{ mouth: "smile", talk: talk(g, true), brows: "up", look: g >= tTg && g < tWho ? [0.6, -0.6] : [0.5, 0.2] }}
          front={g < tTg - 2 ? <g transform={`translate(${hand[0] + 30},${hand[1] - 10})`}>
            <rect x={-70} y={-8} width={140} height={14} rx={5} fill="#c89a5a" stroke={INK} strokeWidth={4} />
            <Mochi x={-40} y={-20} s={0.7} /><RabbitCandy x={10} y={-20} s={0.5} /><Mochi x={50} y={-20} s={0.7} c="#c8e6b0" />
          </g> : <PhoneIcon x={hand[0] + 16} y={hand[1] - 46} s={1} glow={L(g, tTg, tTg + 10) * 0.6} />} />
        {/* стрелка «ссылка в профиле» */}
        {g >= tLink && g < tWho && <g transform={`translate(860,${1010 - L(g, tLink, tLink + 10, 0, 40)}) scale(${pop(g, tLink)})`}>
          <path d="M0,-80 L50,-10 L18,-10 L18,60 L-18,60 L-18,-10 L-50,-10 Z" fill="#7CF5D0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>}
        <Lamp x={-40} y={1220} dir={1} /><Lamp x={1120} y={1220} dir={-1} />
        <Light id="le" hole={[540, 1050, 950]} dark={0.55} warm={[[60, 610, 380, 0.8], [1020, 610, 380, 0.8]]} cold={[[540, 700, 420, 0.3]]} />
        <Icon x={420} y={900} k={g >= tCom + 2 ? pop(g, tCom + 2) : 0} kind="..." />
        <Flakes g={g} n={60} />
      </Cam>
    </svg>
  );
};
export { Durian };
