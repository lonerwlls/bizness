// «Костанай пробует» — крупные планы от первого лица: руки героев и сладости.
import React from "react";
import { INK, darker, lighter } from "../toon/Toon";
import { CAST } from "./cast";
import { WT, L, R } from "./common";
import { Defs, Light, Glow, Flakes, pop } from "./world";

type P = { g: number };
const Frame: React.FC<{ g: number; a: number; children: React.ReactNode }> = ({ g, a, children }) => {
  const z = 1 + L(g, a, a + 80, 0, 0.07);
  return (
    <svg width={1080} height={1920}>
      <Defs />
      <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>{children}</g>
    </svg>
  );
};
/** размытые огни на заднем плане (боке) */
const Bokeh: React.FC<{ n?: number; seed: string; y0?: number; y1?: number; c?: string[] }> = ({ n = 14, seed, y0 = 0, y1 = 900, c = ["#ffc870", "#ff9a5a", "#9ac8ff"] }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }).map((_, i) => <circle key={i} cx={R(seed + i) * 1080} cy={y0 + R(seed + "y" + i) * (y1 - y0)} r={30 + R(seed + "r" + i) * 60} fill={c[i % c.length]} opacity={0.35} filter="url(#kb18)" />)}
  </g>
);
/** большая рука в стиле персонажей: рукав-труба + кисть-варежка с большим пальцем. Кисть в (0,0), рукав уходит в сторону rot. */
export const BigHand: React.FC<{ x: number; y: number; rot?: number; s?: number; sleeve: string; skin: string; cuff?: string; grip?: boolean; flip?: boolean; children?: React.ReactNode }> = ({ x, y, rot = 90, s = 1, sleeve, skin, cuff, grip = true, flip = false, children }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s},${flip ? -s : s})`}>
    {/* рукав: от кисти вдаль */}
    <path d="M40,-70 L1700,-130 L1700,130 L40,70 Z" fill={sleeve} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M40,20 L1700,50 L1700,130 L40,70 Z" fill={darker(sleeve, 0.25)} />
    <path d="M60,-50 L1680,-100" stroke={lighter(sleeve, 0.3)} strokeWidth={10} opacity={0.6} strokeLinecap="round" />
    {cuff && <rect x={20} y={-76} width={60} height={152} rx={18} fill={cuff} stroke={INK} strokeWidth={8} />}
    {/* кисть */}
    <ellipse cx={-30} cy={0} rx={82} ry={74} fill={skin} stroke={INK} strokeWidth={8} />
    <ellipse cx={-10} cy={28} rx={60} ry={34} fill={darker(skin, 0.14)} />
    {grip ? (
      <>
        {[-44, -14, 16, 44].map((yy) => <path key={yy} d={`M-104,${yy} q-14,0 -14,-14`} stroke={darker(skin, 0.35)} strokeWidth={6} fill="none" strokeLinecap="round" />)}
      </>
    ) : null}
    {children}
    {/* большой палец поверх предмета */}
    <path d="M-40,-64 Q-110,-96 -128,-60 Q-130,-36 -90,-30 Q-60,-30 -40,-40 Z" fill={skin} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={-112} cy={-56} rx={12} ry={8} fill={lighter(skin, 0.4)} />
  </g>
);

// ============ 1. ТАКСИСТ: латяо у руля ============
export const LatiaoFP: React.FC<P> = ({ g }) => {
  const a = WT(16) - 2, pull = WT(16) + 4, up = WT(17) + 2, bite = WT(17) + 12;
  const sk = CAST.taxi.skin, sl = CAST.taxi.body;
  const pk = L(g, pull, pull + 14); // палочка вытягивается
  const lift = L(g, up, bite, 0, 1); // к губам (верх кадра)
  const sx = 560 + lift * 60, sy = 1010 - pk * 200 - lift * 760;
  const crumbs = g >= bite;
  return (
    <Frame g={g} a={a}>
      {/* салон: лобовое стекло с огнями города, торпеда */}
      <rect x={-200} y={-200} width={1500} height={2400} fill="#141824" />
      <path d="M-100,100 L1180,60 L1180,860 L-100,900 Z" fill="#1e2a48" />
      <Bokeh seed="tx" y0={150} y1={820} />
      <Flakes g={g} n={40} area={[-100, 60, 1180, 880]} wind={0.4} />
      <path d="M-200,880 Q540,820 1280,880 L1280,2200 L-200,2200 Z" fill="#23252e" stroke={INK} strokeWidth={8} />
      <path d="M-200,880 Q540,820 1280,880" stroke="#4a4e5c" strokeWidth={14} fill="none" />
      {/* приборы светятся */}
      {[260, 420].map((x) => <g key={x}><circle cx={x} cy={1020} r={70} fill="#0c0e14" stroke="#5a6070" strokeWidth={8} /><path d={`M${x},1020 L${x + 40},${990}`} stroke="#ff6a3a" strokeWidth={6} strokeLinecap="round" /><Glow x={x} y={1020} r={90} c="#6ab0ff" o={0.5} /></g>)}
      {/* рука с пачкой */}
      <BigHand x={360} y={1250} rot={110} s={1.5} sleeve={sl} skin={sk}>
        <g transform="rotate(-110) scale(0.8) translate(30,-90)">
          <path d="M-90,-150 L90,-150 L100,150 L-100,150 Z" fill="url(#kRed)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-90,-150 L90,-150 L90,-120 L-90,-120 Z" fill="#7a1410" />
          <path d="M0,70 C-50,30 -30,-30 0,-60 C10,-20 40,-10 30,30 C26,60 12,70 0,70 Z" fill="#ffb02e" stroke={INK} strokeWidth={6} />
          <rect x={-70} y={90} width={140} height={10} fill="#fff" opacity={0.25} />
        </g>
      </BigHand>
      {/* палочка (в другой руке) */}
      <g transform={`translate(${sx},${sy}) rotate(${-14 + lift * 10})`}>
        <rect x={-18} y={-170} width={36} height={crumbs ? 120 : 200} rx={10} fill="#c8402a" stroke={INK} strokeWidth={7} />
        {[...Array(8)].map((_, i) => <circle key={i} cx={-8 + (i % 2) * 14} cy={-150 + i * 22} r={4} fill="#ff9a4a" />)}
        <path d="M-10,-160 L-10,10" stroke="#ff8a6a" strokeWidth={5} opacity={0.6} />
        {/* масло блестит */}
        <ellipse cx={6} cy={-60} rx={5} ry={40} fill="#fff" opacity={0.5} />
      </g>
      <BigHand x={sx + 30} y={sy + 60} rot={70} s={1.3} sleeve={sl} skin={sk} />
      {crumbs && [...Array(10)].map((_, i) => {
        const k = (g - bite) / 18;
        return <circle key={i} cx={sx + (R("cr" + i) - 0.5) * 300 * k} cy={sy - 200 + k * k * 400 + R("cy" + i) * 60} r={5 + R("cz" + i) * 6} fill="#c8402a" stroke={INK} strokeWidth={2} opacity={1 - k * 0.6} />;
      })}
      <Light id="lfp1" hole={[540, 1000, 900]} dark={0.5} cold={[[340, 1020, 300, 0.4]]} warm={[[700, 300, 400, 0.4]]} />
    </Frame>
  );
};

// ============ 2. БАБУШКА: разворачивает «Белого кролика» ============
export const CandyFP: React.FC<P> = ({ g }) => {
  const a = WT(35) - 2, un = WT(35) + 2;
  const k = L(g, un, un + 18);
  const shine = L(g, un + 20, un + 34);
  const sk = CAST.granny.skin, sl = CAST.granny.body;
  return (
    <Frame g={g} a={a}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="url(#kWood)" />
      <rect x={-200} y={-200} width={1500} height={2400} fill="#000" filter="url(#kwood)" opacity={0.7} />
      {[...Array(30)].map((_, i) => <ellipse key={i} cx={760 + R("se" + i) * 300} cy={1500 + R("sy" + i) * 300} rx={10} ry={16} transform={`rotate(${R("sr" + i) * 180},${760 + R("se" + i) * 300},${1500 + R("sy" + i) * 300})`} fill="#1e1a1c" stroke="#5a5054" strokeWidth={2} />)}
      <g transform="translate(540,960) rotate(-8) scale(1.7)">
        <ellipse cx={0} cy={110} rx={200} ry={24} fill="#000" opacity={0.3} filter="url(#kb8)" />
        {/* конфета без фантика: молочная, в рисовой плёнке */}
        <rect x={-130} y={-56} width={260} height={112} rx={52} fill="#f6efdf" stroke={INK} strokeWidth={7} />
        <rect x={-130} y={-56} width={260} height={112} rx={52} fill="#dcecff" opacity={0.35} />
        <path d="M-96,-28 L80,-28" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.85} />
        {shine > 0 && shine < 1 && <rect x={-130 + shine * 240} y={-56} width={26} height={112} fill="#fff" opacity={0.75} filter="url(#kb3)" />}
        {/* фантик: съезжает вниз-влево и раскрывается */}
        <g transform={`translate(${-k * 260},${k * 220}) rotate(${-k * 40})`} opacity={1 - L(g, un + 14, un + 22)}>
          <path d="M-140,-62 L140,-62 L140,62 L-140,62 Z" fill="#fbfbff" stroke={INK} strokeWidth={7} />
          <path d="M-140,-62 L-200,-96 L-200,96 L-140,62 Z M140,-62 L200,-96 L200,96 L140,62 Z" fill="#eef0f8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-140,24 L140,24" stroke="#2c5fc0" strokeWidth={14} />
          <ellipse cx={-10} cy={-14} rx={24} ry={17} fill="#2c5fc0" /><path d="M-22,-28 l-6,-24 M-4,-28 l2,-24" stroke="#2c5fc0" strokeWidth={8} strokeLinecap="round" />
        </g>
      </g>
      <BigHand x={260} y={1040} rot={150} s={1.5} sleeve={sl} skin={sk} />
      <BigHand x={820 - k * 300} y={1060 + k * 240} rot={40} s={1.5} sleeve={sl} skin={sk} />
      <Glow x={700} y={100} r={260} />
      <Light id="lfp2" hole={[560, 900, 900]} dark={0.55} warm={[[600, 300, 700, 0.8]]} />
    </Frame>
  );
};

// ============ 3. ШКОЛЬНИК: желе через трубочку ============
export const JellyFP: React.FC<P> = ({ g }) => {
  const a = WT(48) - 2, cap = WT(48) + 2, sq = WT(49) + 4;
  const off = L(g, cap, cap + 10);
  const s = L(g, sq, sq + 20);
  const sk = CAST.kid.skin, sl = CAST.kid.body;
  const w = 150 - s * 50;
  return (
    <Frame g={g} a={a}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#2a3450" />
      <Bokeh seed="bs" y0={0} y1={1400} c={["#ffc870", "#cfe6ff", "#ffb8d0"]} />
      <Flakes g={g} n={50} area={[-100, -100, 1180, 2000]} />
      {/* пакетик в руке */}
      <g transform={`translate(560,${1000 - s * 30})`}>
        <path d={`M-60,-330 L60,-330 Q${w},-250 ${w},40 Q${w},200 0,200 Q${-w},200 ${-w},40 Q${-w},-250 -60,-330 Z`} fill="#ff7aa8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M${-w + 30},0 Q${-w + 34},-180 -30,-280`} stroke="#ffc8da" strokeWidth={22} fill="none" strokeLinecap="round" />
        <circle cx={20} cy={60} r={56} fill="#fff4a8" stroke={INK} strokeWidth={7} />
        <circle cx={20} cy={60} r={30} fill="#ff7aa8" />
        {/* вмятины от сжатия */}
        {s > 0.2 && <path d={`M${-w + 10},-40 q40,20 0,60 M${w - 10},-40 q-40,20 0,60`} stroke={darker("#ff7aa8", 0.35)} strokeWidth={8} fill="none" />}
        {/* носик и крышка */}
        <rect x={-34} y={-400} width={68} height={74} rx={12} fill="#f4f4f4" stroke={INK} strokeWidth={8} />
        <g transform={`translate(${off * 160},${-off * 180}) rotate(${off * 120})`}>
          <rect x={-46} y={-470} width={92} height={80} rx={16} fill="#3aa0e8" stroke={INK} strokeWidth={8} />
          {[-26, -8, 10, 28].map((x) => <line key={x} x1={x} y1={-462} x2={x} y2={-398} stroke={darker("#3aa0e8", 0.3)} strokeWidth={5} />)}
        </g>
        {/* желе выходит */}
        {s > 0.15 && <path d={`M-22,-400 Q-30,${-430 - s * 140} 0,${-440 - s * 170} Q30,${-430 - s * 140} 22,-400 Z`} fill="#ff9ab8" stroke={INK} strokeWidth={7} opacity={0.95} />}
        {s > 0.15 && <ellipse cx={-4} cy={-420 - s * 120} rx={6} ry={20} fill="#fff" opacity={0.6} />}
      </g>
      <BigHand x={430} y={1090} rot={150} s={1.4} sleeve={sl} skin={sk} />
      <BigHand x={690} y={1100 + s * 10} rot={30} s={1.4} sleeve={sl} skin={sk} />
      <Light id="lfp3" hole={[560, 900, 900]} dark={0.5} cold={[[800, 600, 600, 0.6]]} />
    </Frame>
  );
};

// ============ 4. КАЧОК: разламывает моти ============
export const MochiFP: React.FC<P> = ({ g }) => {
  const a = WT(64) - 2, br = WT(64) + 2;
  const k = L(g, br, br + 30);
  const sk = CAST.jock.skin;
  const gap = 30 + k * 200;
  const strands = k > 0.05 && k < 0.95;
  return (
    <Frame g={g} a={a}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#3a4258" />
      <rect x={-200} y={-200} width={1500} height={2400} fill="#000" filter="url(#kgrain)" opacity={0.5} />
      <Bokeh seed="gm" n={8} y0={0} y1={700} c={["#ffe0a8"]} />
      {/* тянущиеся нити теста */}
      {strands && [-40, 0, 40].map((dy, i) => <path key={i} d={`M${540 - gap / 2},${1000 + dy * 2} Q540,${1030 + dy * 2 + k * 60} ${540 + gap / 2},${1000 + dy * 2}`} stroke="#f8e0ea" strokeWidth={22 - k * 16} fill="none" strokeLinecap="round" />)}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${540 + side * gap / 2},1000) scale(${side * 1.7},1.7)`}>
          <path d="M0,-150 A170,150 0 0 1 0,150 Z" fill="#f6c8d6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M0,-95 A100,95 0 0 1 0,95 Z" fill="#6e2a34" />
          <path d="M14,-60 A50,60 0 0 1 14,40" stroke="#a84a5a" strokeWidth={8} fill="none" opacity={0.7} />
          <ellipse cx={110} cy={-80} rx={34} ry={14} fill="#fff" opacity={0.5} />
          <BigHand x={150} y={70} rot={40} s={0.8} sleeve={sk} skin={sk} cuff="#e8402e" />
        </g>
      ))}
      <Glow x={300} y={200} r={220} /><Glow x={820} y={200} r={220} />
      <Light id="lfp4" hole={[540, 980, 850]} dark={0.5} warm={[[540, 300, 700, 0.6]]} />
    </Frame>
  );
};

// ============ 5. ДУРИАН: крышка открывается ============
export const DurianFP: React.FC<P> = ({ g }) => {
  const a = WT(74) - 2, op = WT(74) + 2;
  const k = L(g, op, op + 12);
  const stink = L(g, op + 8, op + 18);
  const sl = CAST.seller.body, sk = CAST.seller.skin;
  return (
    <Frame g={g} a={a}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="url(#kRed)" />
      {[...Array(9)].map((_, i) => <path key={i} d={`M${-100 + i * 150},-200 q30,1200 -20,2400`} stroke="#5a0e0c" strokeWidth={14} opacity={0.3} fill="none" />)}
      {[...Array(6)].map((_, i) => <circle key={i} cx={80 + (i % 3) * 400} cy={300 + Math.floor(i / 3) * 1300} r={50} fill="none" stroke="#f2c24a" strokeWidth={12} />)}
      {/* коробка */}
      <g transform="translate(540,1120)">
        <ellipse cx={0} cy={210} rx={420} ry={40} fill="#000" opacity={0.35} filter="url(#kb8)" />
        <rect x={-380} y={-170} width={760} height={380} rx={20} fill="#cfd65a" stroke={INK} strokeWidth={10} />
        <rect x={-380} y={-170} width={180} height={380} fill={darker("#cfd65a", 0.2)} />
        {k > 0.2 && <rect x={-340} y={-150} width={680} height={130} fill="#8a8e30" />}
        {k > 0.2 && [-240, -80, 80, 240].map((x) => (
          <g key={x} transform={`translate(${x},-110) scale(1.4)`}>
            {Array.from({ length: 12 }).map((_, i) => { const an = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(an - 0.2) * 40},${Math.sin(an - 0.2) * 34} L${Math.cos(an) * 58},${Math.sin(an) * 50} L${Math.cos(an + 0.2) * 40},${Math.sin(an + 0.2) * 34} Z`} fill="#9aa83a" stroke={INK} strokeWidth={4} />; })}
            <ellipse rx={44} ry={38} fill="#b4c246" stroke={INK} strokeWidth={5} />
          </g>
        ))}
        {/* крышка уходит вверх */}
        <g transform={`translate(0,${-k * 620}) rotate(${-k * 12})`}>
          <rect x={-400} y={-230} width={800} height={70} rx={14} fill="#b8c040" stroke={INK} strokeWidth={10} />
          <BigHand x={330} y={-190} rot={-20} s={1.4} sleeve={sl} skin={sk} />
        </g>
      </g>
      {/* запах прямо в камеру */}
      {stink > 0 && [-200, 0, 200].map((dx, i) => {
        const ph = ((g - op) * 4 + i * 60) % 260;
        return <path key={i} d={`M${540 + dx},${1000 - ph * 2} q60,-70 0,-140 q-60,-70 0,-140 q60,-70 0,-140`} stroke="#7cbf3a" strokeWidth={26} fill="none" strokeLinecap="round" opacity={stink * (1 - ph / 260)} />;
      })}
      <Light id="lfp5" hole={[540, 1000, 900]} dark={0.5} warm={[[540, 200, 700, 0.5]]} cold={[[540, 900, 400, 0.15]]} />
    </Frame>
  );
};

// ============ 6. ТЕЛЕФОН: Телеграм ============
export const PhoneFP: React.FC<P> = ({ g }) => {
  const a = WT(92) - 2, tLink = WT(95);
  const sl = CAST.seller.body, sk = CAST.seller.skin;
  const msgs = ["Моти — 6 вкусов", "Латяо острые", "Белый кролик", "Желе в пакетиках"];
  return (
    <Frame g={g} a={a}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#1a2238" />
      <Bokeh seed="ph" n={16} y0={0} y1={1900} />
      <Flakes g={g} n={50} area={[-100, -100, 1180, 2000]} />
      <g transform="translate(540,940) rotate(-4)">
        <Glow x={0} y={0} r={520} c="#7ab8ff" o={0.5} />
        <rect x={-300} y={-560} width={600} height={1120} rx={70} fill="#1c1e26" stroke={INK} strokeWidth={10} />
        <rect x={-270} y={-520} width={540} height={1040} rx={44} fill="#e8f0f8" />
        {/* шапка канала */}
        <rect x={-270} y={-520} width={540} height={150} rx={44} fill="#3a9ad8" />
        <rect x={-270} y={-420} width={540} height={50} fill="#3a9ad8" />
        <circle cx={-190} cy={-440} r={46} fill="#c8352e" stroke="#fff" strokeWidth={5} />
        <text x={-190} y={-428} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={34} fill="#fff">С</text>
        <text x={-126} y={-452} fontFamily="Montserrat, Arial" fontWeight={900} fontSize={32} fill="#fff">Сладости из Китая</text>
        <text x={-126} y={-412} fontFamily="Montserrat, Arial" fontWeight={900} fontSize={24} fill="#d8ecff">Костанай</text>
        {msgs.map((m, i) => {
          const k = pop(g, a + 6 + i * 6);
          return k > 0 && (
            <g key={i} transform={`translate(${-240},${-330 + i * 150}) scale(${k})`}>
              <rect x={0} y={0} width={420} height={120} rx={24} fill="#fff" stroke="#c8d4e0" strokeWidth={3} />
              <rect x={14} y={14} width={92} height={92} rx={16} fill={["#f6b8c8", "#e84a3a", "#fbfbff", "#ff7aa8"][i]} stroke={INK} strokeWidth={4} />
              <text x={124} y={72} fontFamily="Montserrat, Arial" fontWeight={900} fontSize={26} fill="#1c2430">{m}</text>
            </g>
          );
        })}
        {/* кнопка «написать» */}
        <rect x={-240} y={380} width={480} height={100} rx={50} fill="#3a9ad8" />
        <text x={0} y={444} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={36} fill="#fff">НАПИСАТЬ</text>
      </g>
      {/* палец нажимает «написать» */}
      <BigHand x={640} y={1500 - L(g, WT(93), WT(93) + 8, 0, 80)} rot={70} s={1.4} sleeve={sl} skin={sk} />
      {g >= tLink && <g transform={`translate(860,${300 - L(g, tLink, tLink + 12, 0, 60)}) scale(${pop(g, tLink)})`}>
        <path d="M0,-110 L80,-10 L30,-10 L30,100 L-30,100 L-30,-10 L-80,-10 Z" fill="#7CF5D0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>}
      <Light id="lfp6" hole={[540, 940, 900]} dark={0.45} cold={[[540, 940, 700, 0.4]]} />
    </Frame>
  );
};
