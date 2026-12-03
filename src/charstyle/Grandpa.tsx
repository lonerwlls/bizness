// Дед в стиле «аэрограф» (3.12.2026): голова по точкам, слои светотени, фактура кожи, морщины двойным штрихом.
// Кепка-восьмиклинка, седые виски, густые седые брови и усы, щетина, рабочая куртка поверх клетчатой рубашки.
import React, { useMemo } from "react";
import { mulberry } from "./components/rand";
import { CX, mirror, Wr, SkinFilters, Eye, FamProps } from "./Family";

const D_HEAD = mirror([
  [0, 640], [110, 646], [180, 680], [222, 744], [238, 830], [240, 910], [236, 980], [240, 1050], [234, 1120],
  [218, 1190], [190, 1250], [140, 1300], [80, 1328], [0, 1338],
]);

export const GrandpaPortrait: React.FC<FamProps & { jacket?: string; cap?: string }> = ({ blink = 0, mouth = 0, look = 0, smile = 0.5, frame = 0, jacket = "#5a5642", cap = "#4a4640" }) => {
  void frame;
  const R = useMemo(() => {
    const r = mulberry(91);
    const brow = (side: 1 | -1) => Array.from({ length: 70 }, () => {
      const u = r();
      const x = CX + side * (50 + u * 124);
      const y = 916 - Math.sin(u * Math.PI * 0.9 + 0.2) * 22 + (r() - 0.5) * 18;
      const a = -0.2 - r() * 0.6;
      const L = 14 + r() * 22;
      return { x, y, x2: x + Math.cos(a) * L * side, y2: y + Math.sin(a) * L * 0.7 - 4, c: ["#e8e4dc", "#b8b2a8", "#8a847a", "#d4cfc6"][Math.floor(r() * 4)], w: 2 + r() * 2.6 };
    });
    const spots = Array.from({ length: 22 }, () => ({ x: CX + (r() - 0.5) * 400, y: 820 + r() * 380, rx: 4 + r() * 10, ry: 3 + r() * 7, o: 0.12 + r() * 0.18 }));
    const stubble = Array.from({ length: 900 }, () => {
      const a = r() * Math.PI, rr = r();
      const x = CX + Math.cos(a) * (60 + rr * 170) * (r() > 0.5 ? 1 : -1) * 0.95;
      const y = 1150 + Math.sin(a) * (40 + rr * 170);
      return { x, y, r: 1.2 + r() * 1.6, c: r() > 0.7 ? "#c8c2b8" : "#6a625a" };
    }).filter((p) => p.y > 1150 && !(Math.abs(p.x - CX) < 70 && p.y < 1240));
    const mus = Array.from({ length: 140 }, () => {
      const side = r() > 0.5 ? 1 : -1, t = r();
      const x0 = CX + side * (6 + t * 70), y0 = 1132 + r() * 10;
      return { d: `M${x0} ${y0} q ${side * (14 + t * 26)} ${22 + r() * 18} ${side * (18 + t * 40)} ${48 + t * 20 + r() * 10}`, c: ["#eeeae2", "#c8c2b8", "#a29c92", "#dedad2"][Math.floor(r() * 4)], w: 2 + r() * 2.4 };
    });
    const temple = Array.from({ length: 120 }, () => {
      const side = r() > 0.5 ? 1 : -1, y0 = 780 + r() * 200;
      return { d: `M${CX + side * (226 + r() * 14)} ${y0} q ${side * 6} ${20 + r() * 20} ${side * (-4 + r() * 8)} ${36 + r() * 30}`, c: ["#e8e4dc", "#b8b2a8", "#9a948a"][Math.floor(r() * 3)], w: 2 + r() * 2 };
    });
    const tweed = Array.from({ length: 260 }, () => ({ x: 300 + r() * 480, y: 560 + r() * 250, l: 4 + r() * 8, a: r() * 180, c: r() > 0.5 ? "#6a6458" : "#2e2a26" }));
    return { browL: brow(-1), browR: brow(1), spots, stubble, mus, temple, tweed };
  }, []);
  const lid = 1 - blink;
  const mo = mouth * 34;
  const sm = smile;
  const P = "gp";
  return (
    <svg viewBox="70 190 940 1671" width="100%" height="100%" style={{ position: "absolute", inset: 0, filter: "saturate(0.9) blur(0.6px)" }}>
      <defs>
        <SkinFilters p={P} seed={31} />
        <clipPath id="gpHead"><path d={D_HEAD} /></clipPath>
        <clipPath id="gpCapC"><path d={`M${CX - 250} 800 C${CX - 270} 690 ${CX - 180} 570 ${CX} 556 C${CX + 200} 560 ${CX + 290} 660 ${CX + 260} 790 C${CX + 120} 760 ${CX - 120} 760 ${CX - 250} 800 Z`} /></clipPath>
        <radialGradient id="gpVol" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#eec6aa" /><stop offset="55%" stopColor="#d2a086" /><stop offset="85%" stopColor="#b07c66" /><stop offset="100%" stopColor="#8c5c4a" />
        </radialGradient>
        <radialGradient id="gpCap" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#7a7466" /><stop offset="60%" stopColor={cap} /><stop offset="100%" stopColor="#201e1a" />
        </radialGradient>
        <pattern id="gpPlaid" width="60" height="60" patternUnits="userSpaceOnUse">
          <rect width="60" height="60" fill="#7a3a34" />
          <rect x="0" y="22" width="60" height="14" fill="#2e3a5a" opacity={0.7} />
          <rect x="22" y="0" width="14" height="60" fill="#2e3a5a" opacity={0.7} />
          <rect x="0" y="50" width="60" height="3" fill="#e8d8b0" opacity={0.5} />
          <rect x="50" y="0" width="3" height="60" fill="#e8d8b0" opacity={0.5} />
        </pattern>
        <linearGradient id="gpJack" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={jacket} /><stop offset="0.5" stopColor={jacket} /><stop offset="1" stopColor="#2a2820" />
        </linearGradient>
      </defs>

      {/* ---------- тело: клетчатая рубашка + рабочая куртка ---------- */}
      <path d="M150 1980 C160 1600 300 1430 540 1420 C780 1430 920 1600 930 1980 Z" fill="url(#gpPlaid)" />
      <path d="M150 1980 C160 1600 270 1440 430 1420 L520 1700 L470 1980 Z" fill="url(#gpJack)" stroke="#1d1c16" strokeWidth={3} />
      <path d="M930 1980 C920 1600 810 1440 650 1420 L560 1700 L610 1980 Z" fill="url(#gpJack)" stroke="#1d1c16" strokeWidth={3} />
      {/* лацканы */}
      <path d="M430 1420 L360 1560 L520 1700 Z" fill="#4a4636" stroke="#1d1c16" strokeWidth={3} />
      <path d="M650 1420 L720 1560 L560 1700 Z" fill="#3a3628" stroke="#1d1c16" strokeWidth={3} />
      {[-1, 1].map((s) => <path key={s} d={`M${CX + s * 250} 1560 q ${s * 30} 160 ${s * 20} 420`} stroke="#000" strokeWidth={60} opacity={0.25} fill="none" filter={`url(#${P}b18)`} />)}
      <rect x={250} y={1760} width={150} height={110} rx={8} fill="none" stroke="#2a2820" strokeWidth={5} opacity={0.8} />
      {/* шея и воротник рубашки */}
      <path d="M396 1250 C404 1340 396 1400 380 1450 L700 1450 C684 1400 676 1340 684 1250 Z" fill="#b88068" />
      <ellipse cx={CX} cy={1330} rx={170} ry={70} fill="#5a3026" opacity={0.6} filter={`url(#${P}b18)`} />
      {[1380, 1410].map((y) => <Wr key={y} d={`M470 ${y} Q540 ${y + 12} 610 ${y}`} w={2.4} o={0.45} />)}
      <path d="M380 1452 L450 1390 L540 1460 L630 1390 L700 1452 L640 1520 L540 1475 L440 1520 Z" fill="url(#gpPlaid)" stroke="#2a1a16" strokeWidth={3} />

      {/* ---------- уши ---------- */}
      {[-1, 1].map((s) => (
        <g key={`ear${s}`}>
          <path d={`M${CX + s * 226} 950 C${CX + s * 276} 930 ${CX + s * 290} 1000 ${CX + s * 276} 1060 C${CX + s * 266} 1100 ${CX + s * 240} 1108 ${CX + s * 226} 1090 Z`} fill="#c48c72" stroke="#6b3d2e" strokeWidth={3} />
          <path d={`M${CX + s * 236} 972 C${CX + s * 264} 968 ${CX + s * 268} 1020 ${CX + s * 254} 1060`} stroke="#8a5240" strokeWidth={5} fill="none" opacity={0.7} />
        </g>
      ))}

      {/* ---------- голова ---------- */}
      <path d={D_HEAD} fill="url(#gpVol)" />
      <g clipPath="url(#gpHead)">
        <rect x={0} y={600} width={1080} height={760} fill="url(#gpVol)" />
        {[-1, 1].map((s) => <ellipse key={s} cx={CX + s * 220} cy={920} rx={45} ry={110} fill="#8a5644" opacity={0.55} filter={`url(#${P}b28)`} />)}
        {[-1, 1].map((s) => <ellipse key={`cb${s}`} cx={CX + s * 162} cy={1040 - sm * 12} rx={72} ry={44} fill="#eabca0" opacity={0.5} filter={`url(#${P}b18)`} />)}
        {[-1, 1].map((s) => <ellipse key={`r${s}`} cx={CX + s * 150} cy={1078 - sm * 10} rx={70} ry={46} fill="#c46a64" opacity={0.38} filter={`url(#${P}b28)`} />)}
        {[-1, 1].map((s) => <ellipse key={`es${s}`} cx={CX + s * 108} cy={988} rx={80} ry={48} fill="#6a4256" opacity={0.4} filter={`url(#${P}b18)`} />)}
        {[-1, 1].map((s) => <ellipse key={`j${s}`} cx={CX + s * 180} cy={1250} rx={84} ry={64} fill="#80503f" opacity={0.55} filter={`url(#${P}b28)`} />)}
        <ellipse cx={CX} cy={1340} rx={200} ry={60} fill="#6a3c30" opacity={0.5} filter={`url(#${P}b28)`} />
        <rect x={0} y={600} width={1080} height={760} filter={`url(#${P}blot)`} opacity={0.34} />
        <rect x={0} y={600} width={1080} height={760} filter={`url(#${P}tex)`} opacity={0.26} style={{ mixBlendMode: "multiply" }} />
        {R.spots.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} fill="#94583e" opacity={p.o} filter={`url(#${P}b4)`} />)}
        {/* щетина */}
        {R.stubble.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r * 0.8} fill={p.c} opacity={0.28} />)}
        {/* тень от козырька на лоб */}
        <ellipse cx={CX} cy={826} rx={260} ry={46} fill="#2a1410" opacity={0.55} filter={`url(#${P}b18)`} />

        {/* морщины лба (под козырьком), переносица */}
        {[866, 888].map((y, i) => (
          <g key={y}>
            <Wr d={`M${CX - 130} ${y + 4} C${CX - 80} ${y - 6} ${CX - 30} ${y - 6} ${CX - 8} ${y - 2}`} w={3} o={0.55 - i * 0.1} />
            <Wr d={`M${CX + 10} ${y - 2} C${CX + 40} ${y - 6} ${CX + 90} ${y - 4} ${CX + 132} ${y + 4}`} w={3} o={0.55 - i * 0.1} />
          </g>
        ))}
        <Wr d={`M${CX - 16} 904 C${CX - 20} 930 ${CX - 18} 950 ${CX - 14} 968`} w={3.4} o={0.65} />
        <Wr d={`M${CX + 14} 902 C${CX + 18} 928 ${CX + 16} 948 ${CX + 12} 964`} w={3} o={0.55} />
        {[-1, 1].map((s) => [-20, -6, 8, 22, 36].map((dy, i) => (
          <Wr key={`cf${s}${i}`} d={`M${CX + s * 166} ${986 + dy * 0.5} Q${CX + s * 198} ${982 + dy * 1.2} ${CX + s * (226 + i * 2)} ${978 + dy * 1.9}`} w={2.6} o={0.55 + sm * 0.1} />
        )))}
        {[-1, 1].map((s) => (
          <g key={`bag${s}`}>
            <ellipse cx={CX + s * 108} cy={1032} rx={52} ry={20} fill="#6a4054" opacity={0.34} filter={`url(#${P}b10)`} />
            <Wr d={`M${CX + s * 60} ${1020 - sm * 4} Q${CX + s * 108} ${1048 - sm * 4} ${CX + s * 160} ${1018 - sm * 4}`} w={2.8} o={0.65} />
            <Wr d={`M${CX + s * 68} ${1048 - sm * 3} Q${CX + s * 110} ${1074 - sm * 3} ${CX + s * 156} ${1044 - sm * 3}`} w={2.2} o={0.48} />
          </g>
        ))}
        {[-1, 1].map((s) => (
          <g key={`nl${s}`}>
            <Wr d={`M${CX + s * 64} 1110 C${CX + s * (110 + sm * 8)} 1150 ${CX + s * (118 + sm * 8)} 1196 ${CX + s * 104} 1246`} w={3.8} o={0.74} />
            <ellipse cx={CX + s * 126} cy={1180} rx={22} ry={60} fill="#844e3e" opacity={0.4} filter={`url(#${P}b10)`} />
          </g>
        ))}

        {/* нос крупный, с горбинкой */}
        <Wr d={`M${CX - 26} 972 C${CX - 30} 1020 ${CX - 36} 1064 ${CX - 46} 1094`} w={2.8} o={0.5} />
        <Wr d={`M${CX + 26} 972 C${CX + 34} 1010 ${CX + 36} 1060 ${CX + 46} 1094`} w={2.8} o={0.5} />
        <ellipse cx={CX + 6} cy={1098} rx={54} ry={40} fill="#d89a84" opacity={0.9} filter={`url(#${P}b4)`} />
        <ellipse cx={CX - 6} cy={1084} rx={20} ry={11} fill="#f8d8c4" opacity={0.7} filter={`url(#${P}b4)`} />
        {[-1, 1].map((s) => (
          <g key={`n${s}`}>
            <path d={`M${CX + s * 44} 1084 C${CX + s * 78} 1090 ${CX + s * 80} 1128 ${CX + s * 48} 1132`} stroke="#6b3d2e" strokeWidth={3} fill="none" opacity={0.7} />
            <ellipse cx={CX + s * 27} cy={1124} rx={16} ry={8} fill="#3b1c17" transform={`rotate(${s * 18} ${CX + s * 27} 1124)`} />
          </g>
        ))}

        {/* глаза: небольшие, тяжёлое веко */}
        {[-1, 1].map((s) => (
          <Eye key={s} id={`gpEye${s}`} x={CX + s * 108} y={996} w={44} h={16 * lid * (1 - sm * 0.25)} iris="#6a7a6a" irisR={14} ring="#2e3a30" lid="#b88068" look={look} smile={sm} fold={1.25} line="#6b3d2e" />
        ))}
        {[...R.browL, ...R.browR].map((b, i) => <line key={i} x1={b.x} y1={b.y} x2={b.x2} y2={b.y2} stroke={b.c} strokeWidth={b.w} strokeLinecap="round" />)}

        {/* рот под усами */}
        <path d={`M${CX - 50} ${1214 - sm * 8} Q${CX} ${1222 + mo * 0.6 + sm * 4} ${CX + 50} ${1214 - sm * 8}`} stroke="#4e221e" strokeWidth={3.4} fill="none" strokeLinecap="round" />
        {mo > 0.8 && <ellipse cx={CX} cy={1220 + mo * 0.4} rx={34} ry={mo * 0.5} fill="#3d1715" />}
        <path d={`M${CX - 42} ${1222 + mo * 0.9} Q${CX} ${1240 + mo} ${CX + 42} ${1222 + mo * 0.9}`} stroke="#a87068" strokeWidth={8} fill="none" opacity={0.7} />
        <Wr d={`M${CX - 40} 1282 Q${CX} 1272 ${CX + 40} 1282`} w={2.6} o={0.45} />
      </g>
      <path d={D_HEAD} fill="none" stroke="#6b3d2e" strokeWidth={3} />

      {/* ---------- усы ---------- */}
      <path d={`M${CX} 1134 C${CX - 40} 1128 ${CX - 84} 1140 ${CX - 92} ${1196 - sm * 6} C${CX - 60} 1188 ${CX - 30} 1176 ${CX} 1172 C${CX + 30} 1176 ${CX + 60} 1188 ${CX + 92} ${1196 - sm * 6} C${CX + 84} 1140 ${CX + 40} 1128 ${CX} 1134 Z`} fill="#bfb9ae" />
      {R.mus.map((h, i) => <path key={i} d={h.d} stroke={h.c} strokeWidth={h.w} fill="none" strokeLinecap="round" opacity={0.9} />)}
      <ellipse cx={CX - 30} cy={1146} rx={34} ry={8} fill="#fff" opacity={0.35} filter={`url(#${P}b4)`} />

      {/* ---------- седые виски ---------- */}
      {[-1, 1].map((s) => <path key={`tm${s}`} d={`M${CX + s * 212} 790 C${CX + s * 246} 840 ${CX + s * 248} 920 ${CX + s * 238} 990 L${CX + s * 220} 990 C${CX + s * 222} 920 ${CX + s * 214} 850 ${CX + s * 196} 800 Z`} fill="#c8c2b8" />)}
      {R.temple.map((h, i) => <path key={i} d={h.d} stroke={h.c} strokeWidth={h.w} fill="none" strokeLinecap="round" />)}

      {/* ---------- кепка-восьмиклинка ---------- */}
      <path d={`M${CX - 250} 800 C${CX - 270} 690 ${CX - 180} 570 ${CX} 556 C${CX + 200} 560 ${CX + 290} 660 ${CX + 260} 790 C${CX + 120} 760 ${CX - 120} 760 ${CX - 250} 800 Z`} fill="url(#gpCap)" stroke="#16140f" strokeWidth={4} />
      <g opacity={0.8} clipPath="url(#gpCapC)">{R.tweed.map((t, i) => <line key={i} x1={t.x} y1={t.y} x2={t.x + Math.cos(t.a) * t.l} y2={t.y + Math.sin(t.a) * t.l} stroke={t.c} strokeWidth={2} />)}</g>
      {[-160, -60, 60, 160].map((dx) => <path key={dx} d={`M${CX + dx * 0.2} 562 Q${CX + dx * 0.9} 640 ${CX + dx * 1.35} 780`} stroke="#1e1c18" strokeWidth={3} fill="none" opacity={0.6} />)}
      <circle cx={CX} cy={566} r={14} fill="#3a3630" stroke="#16140f" strokeWidth={3} />
      <path d={`M${CX - 200} 640 C${CX - 100} 590 ${CX + 40} 584 ${CX + 120} 600`} stroke="#fff" strokeWidth={30} fill="none" opacity={0.1} filter={`url(#${P}b10)`} />
      {/* козырёк */}
      <path d={`M${CX - 230} 792 C${CX - 120} 762 ${CX + 120} 762 ${CX + 240} 790 C${CX + 210} 830 ${CX + 100} 846 ${CX} 846 C${CX - 110} 846 ${CX - 210} 830 ${CX - 230} 792 Z`} fill="#3a3630" stroke="#16140f" strokeWidth={4} />
      <path d={`M${CX - 200} 800 C${CX - 100} 780 ${CX + 100} 780 ${CX + 210} 798`} stroke="#8a8478" strokeWidth={4} fill="none" opacity={0.5} />
    </svg>
  );
};
