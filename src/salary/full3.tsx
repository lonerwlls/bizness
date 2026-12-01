// «Первая зарплата» — весь ролик в стиле «тёмная драма». Первые 15 с — из v3.tsx, дальше — сцены ниже.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { AnimeChar } from "../esport/anime";
import { Edit, Shot, WF, FPS, LEAD, W, H, clamp } from "./kit";
import { HERO_D, MOM_D, DarkBg, Film, Hud, Fonts, ACC, clock } from "./dark";
import { VOICE } from "./voice_ru";
import { SHOTS3, World, K, Glow, Beam, Sparkle, Sneaker, Bag, Room, Stairwell, FL, INK, MONT, MONO, EZ, BackBag, Straps } from "./v3";

export const FULL_END = Math.ceil((VOICE.dur + LEAD) * FPS) + 30;
const L = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = EZ) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
const rub = (n: number) => Math.round(n).toLocaleString("ru-RU").replace(/,/g, " ");
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={W} height={H} style={{ position: "absolute" }}>{children}</svg>;
/** медленный дрейф камеры для плоских сцен-интерфейсов */
const Drift: React.FC<{ f: number; z0?: number; z1?: number; r0?: number; r1?: number; oy?: number; children: React.ReactNode }> = ({ f, z0 = 1, z1 = 1.12, r0 = -1.5, r1 = 1, oy = 48, children }) => {
  const u = Math.min(1, f / 120);
  return <AbsoluteFill style={{ transform: `rotate(${r0 + (r1 - r0) * u}deg) scale(${z0 + (z1 - z0) * u})`, transformOrigin: `50% ${oy}%` }}>{children}</AbsoluteFill>;
};
const punch = (f: number, at: number, amt = 0.06) => (f >= at ? interpolate(f - at, [0, 3, 16], [0, amt, amt * 0.4], clamp) : 0);
const shakeOn = (f: number, at: number, a = 14) => { const k = f - at; return k >= 0 && k < 9 ? (k % 2 ? -1 : 1) * a * (1 - k / 9) : 0; };

// телефон-рамка
const Phone: React.FC<{ children: React.ReactNode; glow?: string }> = ({ children, glow }) => (
  <g>
    {glow ? <Glow x={0} y={0} r={620} c={glow} o={0.14} /> : null}
    <rect x={-330} y={-660} width={660} height={1320} rx={76} fill="#0c0b12" stroke="#2a2836" strokeWidth={10} />
    <rect x={-300} y={-630} width={600} height={1260} rx={56} fill="#121019" />
    <rect x={-70} y={-616} width={140} height={34} rx={17} fill="#06050a" />
    {children}
  </g>
);
const Hand: React.FC<{ x?: number; y?: number; thumb?: [number, number] }> = ({ x = 0, y = 0, thumb }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M -340,300 C -380,420 -350,700 -280,900 L 140,900 C 100,700 80,520 -20,440 Z" fill={HERO_D.skin} stroke={INK} strokeWidth={8} />
    <path d="M -320,640 L -140,610 M -310,560 L -130,520" stroke={HERO_D.skinSh} strokeWidth={8} strokeLinecap="round" />
    {thumb ? <ellipse cx={thumb[0]} cy={thumb[1]} rx={62} ry={82} fill={HERO_D.skin} stroke={INK} strokeWidth={7} /> : null}
    <path d="M -380,880 L -400,1300 L 220,1300 L 180,880 Z" fill={HERO_D.top} stroke={INK} strokeWidth={8} />
  </g>
);

// ---------- 7. Кроссовки стоят 24 000 ----------
const Price = (f: number) => {
  const s0 = WF(31) - 3, k = WF(33) - s0;
  const v = L(f, k, WF(35) - s0 + 6, 0, 24000, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <DarkBg acc="teal" y={40} />
      <Drift f={f} z0={1.05} z1={1.18}>
        <Svg>
          <g transform={`translate(540,930) rotate(-3) scale(${1 + punch(f, WF(35) - s0)})`}>
            <rect x={-400} y={-560} width={800} height={1120} rx={40} fill="#101018" stroke="#2c2a3a" strokeWidth={4} />
            <text x={-350} y={-480} fontFamily={MONO} fontSize={30} fill="#8a88a0" letterSpacing={3}>МАГАЗИН · КРОССОВКИ</text>
            <rect x={-350} y={-440} width={700} height={520} rx={26} fill="#1a1824" />
            <Glow x={0} y={-180} r={300} c={ACC.teal} o={0.25} />
            <g transform="translate(0,-160) rotate(-8)"><Sneaker s={1.25} /></g>
            {[0, 1, 2].map((i) => <Sparkle key={i} x={-260 + i * 260} y={-360 + (i % 2) * 300} s={0.8 + 0.3 * Math.sin(f / 4 + i)} c="#bffff0" />)}
            <rect x={-350} y={120} width={420} height={26} rx={13} fill="#4a4858" />
            <rect x={-350} y={170} width={260} height={20} rx={10} fill="#2e2c3a" />
            <text x={350} y={360} textAnchor="end" fontFamily={MONT} fontWeight={900} fontSize={150} fill={v >= 23999 ? ACC.teal : "#f0eef8"}>{rub(v)} ₽</text>
            <rect x={-350} y={420} width={700} height={100} rx={50} fill="#2a2836" />
            <text x={0} y={485} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={46} fill="#8a88a0">НЕТ ДЕНЕГ</text>
          </g>
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 01 · ЦЕЛЬ" time="ЦЕНА: 24 000 ₽" acc="teal" />
    </AbsoluteFill>
  );
};

// ---------- 8. Распечатал фото и повесил над кроватью ----------
const PhotoHang = (f: number) => {
  const s0 = WF(36) - 3, hang = WF(41) - s0;
  const keys: K[] = [[0, 600, -300, 1.1, 2], [hang - 8, 860, -560, 1.35, 0], [hang + 40, 900, -600, 1.55, -1]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys} shake={[hang]}>
        {(g) => (
          <g>
            <Room f={g} glow={L(g, hang, hang + 6)} />
            {/* руки держат фото, пока не прилепил */}
            {g < hang + 4 ? (
              <g transform={`translate(900,${-600 + L(g, 0, hang, 300, 0)})`}>
                <rect x={-210} y={-160} width={420} height={320} fill="#000" opacity={0.5} />
                <ellipse cx={-230} cy={60} rx={60} ry={80} fill={HERO_D.skin} stroke={INK} strokeWidth={6} />
                <ellipse cx={230} cy={60} rx={60} ry={80} fill={HERO_D.skin} stroke={INK} strokeWidth={6} />
                <path d="M -260,120 L -320,700 L -160,700 L -200,120 Z" fill={HERO_D.top} stroke={INK} strokeWidth={6} />
                <path d="M 260,120 L 320,700 L 160,700 L 200,120 Z" fill={HERO_D.top} stroke={INK} strokeWidth={6} />
              </g>
            ) : null}
          </g>
        )}
      </World>
      <Hud chapter="ГЛАВА 01 · КОМНАТА · НОЧЬ" time={clock(0 * 3600 + 12 * 60, f)} />
    </AbsoluteFill>
  );
};

// ---------- 9–10. Мама приходит поздно, сидит в прихожей, не снимает обувь ----------
const Boots: React.FC<{ holes?: number; s?: number }> = ({ holes = 0, s = 1 }) => (
  <g transform={`scale(${s})`}>
    {[-1, 1].map((k) => (
      <g key={k} transform={`translate(${k * 150},0)`}>
        <path d="M -80,-240 L 60,-240 L 70,-60 C 150,-50 190,-20 190,30 L 190,60 L -90,60 L -90,-60 Z" fill="#3a2e28" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -90,40 L 190,40 L 190,60 L -90,60 Z" fill="#1a1412" />
        <path d="M -60,-200 L 40,-200 M -60,-160 L 40,-160 M -60,-120 L 40,-120" stroke="#6a5a4a" strokeWidth={6} />
        <path d="M 0,-40 C 40,-60 120,-50 160,-10" stroke="#5a4a40" strokeWidth={6} fill="none" />
        {holes > 0 ? <g opacity={holes}><ellipse cx={130} cy={10} rx={26} ry={16} fill="#0a0808" /><ellipse cx={-50} cy={-20} rx={18} ry={12} fill="#0a0808" /><path d="M 100,-30 l 20,10 l -10,15" stroke="#6a5a4a" strokeWidth={4} fill="none" /></g> : null}
      </g>
    ))}
  </g>
);
const Hall: React.FC<{ f: number; door: number; mom: "in" | "sit" | "none"; momX?: number }> = ({ f, door, mom, momX = 0 }) => (
  <g>
    <rect x={-1400} y={-1600} width={2800} height={2200} fill="#141219" />
    <rect x={-1400} y={500} width={2800} height={900} fill="#0c0b10" />
    {/* вешалка, куртки, зеркало */}
    <rect x={-1100} y={-900} width={360} height={20} fill="#2a2630" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-1060 + i * 120},-880 l -40,420 l 110,0 l -10,-420 Z`} fill={["#2a2a3a", "#3a2a2a", "#2a3a32"][i]} stroke={INK} strokeWidth={5} />)}
    <rect x={500} y={-1000} width={300} height={500} rx={140} fill="#1c2030" stroke="#2c2a36" strokeWidth={10} />
    {/* входная дверь: открывается, из подъезда свет */}
    <g transform="translate(-200,0)">
      <rect x={-260} y={-900} width={520} height={1400} fill="#06050a" />
      <polygon points={`${-260},-900 ${-260 + 520 * door},-900 ${-260 + 520 * door + 600 * door},500 -260,500`} fill="#ffe2a8" opacity={0.18 * door} />
      <polygon points={`-260,-900 ${-260 + 520 * (1 - door)},-860 ${-260 + 520 * (1 - door)},460 -260,500`} fill="#2a2430" stroke="#3a3440" strokeWidth={6} />
      <circle cx={-260 + 480 * (1 - door)} cy={-200} r={12} fill="#8a7a50" />
    </g>
    {/* табуретка */}
    <g transform="translate(250,420)">
      <rect x={-160} y={-40} width={320} height={40} rx={10} fill="#5a4030" stroke={INK} strokeWidth={6} />
      <rect x={-140} y={0} width={24} height={240} fill="#4a3428" /><rect x={116} y={0} width={24} height={240} fill="#4a3428" />
    </g>
    {mom === "in" ? <AnimeChar id="mi" look={MOM_D} x={-200 + momX} y={-560} s={0.5} t={f} legs={{ ph: f, mode: momX > 1 ? "walk" : "stand" }} expr="tired" headDown={0.8} gaze={[0, 0.6]} rim="#ffe2a8" rimW={3} /> : null}
    {mom === "sit" ? (
      <g>
        <AnimeChar id="ms" look={MOM_D} x={250} y={-220} s={0.52} t={f} expr="tired" headDown={1.3} gaze={[0, 0.9]} rim="#8a90c8" rimW={3} />
        <rect x={60} y={390} width={380} height={60} rx={20} fill="#2a2234" />
        <g transform="translate(250,700)"><Boots s={0.7} /></g>
      </g>
    ) : null}
    <Beam x={-60} y={-1500} w={900} h={2000} o={0.07} />
  </g>
);
const MomComes = (f: number) => {
  const s0 = WF(44) - 3, door = L(f, 4, 20, 0, 1), walk = L(f, 20, WF(49) - s0, 0, 250, Easing.linear);
  const keys: K[] = [[0, -200, -200, 0.6, -2], [WF(49) - s0, 0, -200, 0.7, 1]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>{(g) => <Hall f={g} door={door} mom="in" momX={walk} />}</World>
      <Hud chapter="ГЛАВА 01 · ПРИХОЖАЯ" time={clock(23 * 3600 + 58 * 60, f)} acc="gold" />
    </AbsoluteFill>
  );
};
const MomSits = (f: number) => {
  const s0 = WF(49) - 3, ob = WF(58) - s0;
  const keys: K[] = [[0, 250, -150, 1.3, 1], [WF(55) - s0, 250, -60, 1.25, 0], [ob, 250, 640, 2.0, -1], [ob + 40, 250, 690, 2.4, 0]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>{(g) => <Hall f={g} door={0} mom="sit" />}</World>
      <Hud chapter="ГЛАВА 01 · ПРИХОЖАЯ" time={clock(23 * 3600 + 59 * 60 + 40, f)} acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- 11. Июнь 8 000 → Июль 16 000 (банк) ----------
const Bank: React.FC<{ f: number; bal: number; month: string; goal?: number; accent: string; note?: string; noteK?: number }> = ({ f, bal, month, goal = 24000, accent, note, noteK = 0 }) => (
  <Phone glow={accent}>
    <text x={-250} y={-500} fontFamily={MONO} fontSize={30} fill="#8a88a0" letterSpacing={3}>БАЛАНС · {month}</text>
    <text x={-250} y={-370} fontFamily={MONT} fontWeight={900} fontSize={120} fill="#f0eef8">{rub(bal)} ₽</text>
    <rect x={-250} y={-300} width={500} height={24} rx={12} fill="#24222e" />
    <rect x={-250} y={-300} width={500 * Math.min(1, bal / goal)} height={24} rx={12} fill={accent} />
    <text x={250} y={-240} textAnchor="end" fontFamily={MONO} fontSize={28} fill="#6a687a">ЦЕЛЬ {rub(goal)} ₽</text>
    <g transform="translate(180,-160) rotate(-8)"><Sneaker s={0.28} /></g>
    {Array.from({ length: 5 }).map((_, i) => (
      <g key={i} transform={`translate(-250,${-40 + i * 120})`} opacity={0.9 - i * 0.12}>
        <rect x={0} y={0} width={500} height={96} rx={20} fill="#18161f" />
        <circle cx={48} cy={48} r={26} fill={ACC.green} opacity={0.8} />
        <rect x={94} y={30} width={200} height={14} rx={7} fill="#4a4858" />
        <rect x={94} y={56} width={120} height={10} rx={5} fill="#2e2c3a" />
        <text x={480} y={60} textAnchor="end" fontFamily={MONO} fontSize={30} fill={ACC.green}>+{(i + 3) * 270}</text>
      </g>
    ))}
    {note ? (
      <g transform={`translate(0,${-760 + 200 * Easing.out(Easing.back(1.6))(Math.min(1, noteK))})`} opacity={Math.min(1, noteK * 2)}>
        <rect x={-290} y={-70} width={580} height={140} rx={30} fill="#1e1c28" stroke={accent} strokeWidth={4} />
        <circle cx={-220} cy={0} r={36} fill={accent} />
        <text x={-160} y={-8} fontFamily={MONO} fontSize={28} fill="#8a88a0">ВЫПЛАТА</text>
        <text x={-160} y={40} fontFamily={MONT} fontWeight={900} fontSize={44} fill="#f0eef8">{note}</text>
      </g>
    ) : null}
    {void f}
  </Phone>
);
const Months = (f: number) => {
  const s0 = WF(60) - 3, j = WF(63) - s0;
  const bal = f < j ? L(f, WF(61) - s0, WF(62) - s0 + 8, 0, 8000, Easing.out(Easing.cubic)) : L(f, WF(64) - s0 - 4, WF(64) - s0 + 10, 8000, 16000, Easing.out(Easing.cubic));
  const month = f < j ? "ИЮНЬ" : "ИЮЛЬ";
  const sh = shakeOn(f, WF(61) - s0) + shakeOn(f, WF(64) - s0);
  return (
    <AbsoluteFill>
      <DarkBg acc="gold" />
      <Drift f={f} z0={0.95} z1={1.1}>
        <Svg>
          <g transform={`translate(${540 + sh},980) rotate(${-4 + f * 0.05})`}><Bank f={f} bal={bal} month={month} accent={ACC.gold} /></g>
          <text x={540} y={1840} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={260} fill={ACC.gold} opacity={0.07}>{month}</text>
        </Svg>
      </Drift>
      <Hud chapter={`ГЛАВА 02 · ${month}`} time={`ЗАКАЗЫ: ${f < j ? 214 : 431}`} acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- 12. Ноги гудят, телефон разряжается к обеду ----------
const Tired = (f: number) => {
  const s0 = WF(65) - 3, ph = WF(67) - s0;
  const keys: K[] = [[0, 0, -1500, 1.6, -1], [ph - 6, 0, -1460, 1.8, 0], [ph + 8, 100, -1330, 2.2, 1], [ph + 60, 100, -1330, 2.35, 0]];
  const batt = L(f, ph, WF(70) - s0 + 6, 0.62, 0.04, Easing.linear);
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Stairwell f={g} tone="#16161e" hero={{ x: -2000, y: -1300 - 620, walk: false, tired: 2 }} sweat={false} />
            {/* герой сидит на ступеньке, гудят ноги */}
            <g transform="translate(0,-1000)">
              <BackBag x={0} y={-620} s={0.34} />
              <AnimeChar id="tr" look={HERO_D} x={0} y={-620} s={0.34} t={g} expr="tired" headDown={1.1} gaze={[0, 0.8]} legs={{ ph: 0, mode: "stand" }} rim="#ffe2a8" rimW={3}>{Straps}</AnimeChar>
              {[0, 1, 2].map((i) => <path key={i} d={`M ${-120 + i * 10},${-60 + i * 30} q -30,-20 -60,0 M ${120 - i * 10},${-60 + i * 30} q 30,-20 60,0`} stroke={ACC.red} strokeWidth={6} fill="none" opacity={0.5 + 0.5 * Math.sin(g / 2 + i)} />)}
            </g>
            {/* телефон в руке: батарея садится */}
            {g > ph - 6 ? (
              <g transform="translate(120,-1300) scale(0.32)">
                <Phone glow={ACC.red}>
                  <rect x={-150} y={-120} width={280} height={150} rx={20} fill="none" stroke="#f0eef8" strokeWidth={14} />
                  <rect x={136} y={-75} width={26} height={60} rx={8} fill="#f0eef8" />
                  <rect x={-134} y={-104} width={248 * batt} height={118} rx={10} fill={batt < 0.2 ? ACC.red : "#f0eef8"} />
                  <text x={0} y={200} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={120} fill={batt < 0.2 ? ACC.red : "#f0eef8"}>{Math.round(batt * 100)}%</text>
                  <text x={0} y={290} textAnchor="middle" fontFamily={MONO} fontSize={44} fill="#8a88a0">{clock(11 * 3600 + 20 * 60, (g - ph) * 50).slice(0, 5)}</text>
                </Phone>
              </g>
            ) : null}
          </g>
        )}
      </World>
      <Hud chapter="ГЛАВА 02 · ИЮЛЬ · СМЕНА" time={clock(11 * 3600 + 20 * 60, f * 30)} acc="red" />
    </AbsoluteFill>
  );
};

// ---------- 13. 31 августа: лист календаря падает ----------
const Aug31 = (f: number) => {
  const drop = L(f, 0, 14, 0, 1, Easing.out(Easing.bounce));
  return (
    <AbsoluteFill>
      <DarkBg acc="gold" />
      <Drift f={f} z0={1.0} z1={1.15} r0={2} r1={-1}>
        <Svg>
          <g transform={`translate(540,${-600 + 1560 * drop}) rotate(${-6 + 6 * drop})`}>
            <rect x={-330} y={-420} width={660} height={780} rx={30} fill="#d8d6e0" stroke={INK} strokeWidth={8} />
            <rect x={-330} y={-420} width={660} height={170} rx={30} fill={ACC.red} />
            {[-200, -70, 70, 200].map((x) => <rect key={x} x={x - 14} y={-460} width={28} height={80} rx={14} fill="#8a88a0" stroke={INK} strokeWidth={5} />)}
            <text x={0} y={-305} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={84} fill="#fff">АВГУСТ</text>
            <text x={0} y={180} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={400} fill="#14121a">31</text>
          </g>
          {f > 10 ? [0, 1, 2, 3].map((i) => <Sparkle key={i} x={300 + i * 160} y={500 + (i % 2) * 900} s={0.9} c={ACC.gold} o={L(f, 10, 16) * (0.5 + 0.5 * Math.sin(f / 4 + i))} />) : null}
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 02 · ПОСЛЕДНИЙ ДЕНЬ" time="31.08 · 21:04" acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- 14. Последняя выплата → 24 200 ----------
const Payout = (f: number) => {
  const s0 = WF(74) - 3, n = WF(76) - s0, show = WF(79) - s0;
  const bal = L(f, show - 4, WF(82) - s0 + 6, 16000, 24200, Easing.out(Easing.cubic));
  const rays = L(f, WF(82) - s0, WF(82) - s0 + 8);
  return (
    <AbsoluteFill>
      <DarkBg acc="gold" />
      <Svg>
        <g opacity={rays * 0.12} transform={`translate(540,900) rotate(${f * 0.4})`}>
          {Array.from({ length: 18 }).map((_, i) => { const a = (i / 18) * Math.PI * 2; return <polygon key={i} points={`0,0 ${Math.cos(a - 0.07) * 1600},${Math.sin(a - 0.07) * 1600} ${Math.cos(a + 0.07) * 1600},${Math.sin(a + 0.07) * 1600}`} fill={ACC.gold} />; })}
        </g>
      </Svg>
      <Drift f={f} z0={0.95} z1={1.15}>
        <Svg>
          <g transform={`translate(540,980) scale(${1 + punch(f, WF(82) - s0, 0.08)})`}><Bank f={f} bal={bal} month="АВГУСТ" accent={ACC.gold} note="+ 8 200 ₽" noteK={(f - n + 4) / 10} /></g>
          {rays > 0 ? Array.from({ length: 10 }).map((_, i) => <Sparkle key={i} x={140 + (i * 97) % 800} y={300 + (i * 173) % 1300} s={0.8 + 0.4 * Math.sin(f / 3 + i)} c={ACC.gold} o={rays} />) : null}
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 02 · ВЫПЛАТА" time={clock(21 * 3600 + 4 * 60, f)} acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- 15. Магазин: твой размер, остался один ----------
const Shop: React.FC<{ f: number; sel: number; left: number; btn: number; press?: number; label?: string }> = ({ f, sel, left, btn, press = 0, label = "КУПИТЬ · 24 000 ₽" }) => (
  <Phone glow={ACC.teal}>
    <text x={-250} y={-520} fontFamily={MONO} fontSize={28} fill="#8a88a0" letterSpacing={3}>МАГАЗИН · КРОССОВКИ</text>
    <rect x={-260} y={-480} width={520} height={380} rx={26} fill="#1a1824" />
    <g transform="translate(0,-280) rotate(-8)"><Sneaker s={0.9} /></g>
    <text x={-250} y={-40} fontFamily={MONO} fontSize={28} fill="#8a88a0">РАЗМЕР</text>
    {[40, 41, 42, 43, 44].map((s, i) => {
      const on = s === 42 && sel > 0, out = s !== 42;
      return (
        <g key={s} transform={`translate(${-250 + i * 104},0)`}>
          <rect x={0} y={0} width={88} height={88} rx={18} fill={on ? ACC.teal : "#1a1824"} stroke={on ? ACC.teal : "#2c2a3a"} strokeWidth={4} opacity={out ? 0.4 : 1} />
          <text x={44} y={58} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={36} fill={on ? "#0c0b12" : out ? "#4a4858" : "#f0eef8"}>{s}</text>
          {out ? <line x1={10} y1={78} x2={78} y2={10} stroke="#4a4858" strokeWidth={4} /> : null}
        </g>
      );
    })}
    {left > 0 ? (
      <g transform={`translate(-250,150) scale(${Easing.out(Easing.back(2))(Math.min(1, left))})`}>
        <rect x={0} y={0} width={360} height={74} rx={37} fill={ACC.red} />
        <text x={180} y={50} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={36} fill="#fff">ОСТАЛСЯ 1</text>
      </g>
    ) : null}
    <g opacity={btn} transform={`translate(0,${420 + press * 8}) scale(${1 - press * 0.04})`}>
      <rect x={-260} y={-70} width={520} height={140} rx={70} fill={label.startsWith("ПЕРЕВ") ? "#3a8aff" : "#f0eef8"} />
      <text x={0} y={18} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={46} fill={label.startsWith("ПЕРЕВ") ? "#fff" : "#0c0b12"}>{label}</text>
      <Glow x={0} y={0} r={260} c={label.startsWith("ПЕРЕВ") ? "#3a8aff" : "#ffffff"} o={0.08 + 0.05 * Math.sin(f / 3)} />
    </g>
  </Phone>
);
const ShopShot = (f: number) => {
  const s0 = WF(83) - 3;
  const sel = L(f, WF(87) - s0 - 4, WF(87) - s0 + 2), left = (f - (WF(88) - s0 - 2)) / 8;
  return (
    <AbsoluteFill>
      <DarkBg acc="teal" />
      <Drift f={f} z0={0.9} z1={1.18} r0={3} r1={-1}>
        <Svg><g transform={`translate(${540 + shakeOn(f, WF(88) - s0, 10)},960)`}><Shop f={f} sel={sel} left={left} btn={0.4} /></g></Svg>
      </Drift>
      <Hud chapter="ГЛАВА 02 · МАГАЗИН" time={clock(21 * 3600 + 7 * 60, f)} acc="teal" />
    </AbsoluteFill>
  );
};
// ---------- 16. Палец над кнопкой «Купить» ----------
const Finger = (f: number) => {
  const tr = Math.sin(f * 1.3) * 3;
  return (
    <AbsoluteFill>
      <DarkBg acc="teal" />
      <Drift f={f} z0={1.55} z1={1.8} oy={72}>
        <Svg>
          <g transform="translate(540,960)"><Shop f={f} sel={1} left={1} btn={1} /></g>
          <g transform={`translate(${600 + tr},${1460 + L(f, 0, 30, 200, 0)}) scale(0.45) rotate(-12)`}>
            <path d="M -70,0 C -80,-120 -60,-260 -20,-300 C 20,-320 50,-290 55,-250 L 60,0 Z" fill={HERO_D.skin} stroke={INK} strokeWidth={9} />
            <path d="M -110,0 L 140,0 L 160,600 L -140,600 Z" fill={HERO_D.skin} stroke={INK} strokeWidth={9} />
            <path d="M -150,560 L -170,1200 L 190,1200 L 170,560 Z" fill={HERO_D.top} stroke={INK} strokeWidth={9} />
          </g>
        </Svg>
      </Drift>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 40% at 50% 62%, rgba(0,0,0,0) 30%, rgba(0,0,0,${0.3 + 0.1 * Math.sin(f / 5)}) 100%)` }} />
      <Hud chapter="ГЛАВА 02 · МАГАЗИН" time={clock(21 * 3600 + 7 * 60 + 40, f)} acc="teal" />
    </AbsoluteFill>
  );
};

// ---------- 17. Кухня: мама просит в долг ----------
const Kitchen: React.FC<{ f: number; talk: boolean; tears: number }> = ({ f, talk, tears }) => (
  <g>
    <rect x={-1400} y={-1600} width={2800} height={2400} fill="#10121a" />
    {/* окно ночь */}
    <rect x={-900} y={-1100} width={500} height={600} fill="#0a0d1e" stroke="#1e1c28" strokeWidth={12} />
    <circle cx={-560} cy={-980} r={36} fill="#c8ccdc" opacity={0.7} />
    {/* шкафчики */}
    {[0, 1, 2].map((i) => <rect key={i} x={200 + i * 300} y={-1200} width={280} height={400} rx={8} fill="#1a1a24" stroke="#24242e" strokeWidth={6} />)}
    {/* лампа над столом */}
    <line x1={0} y1={-1600} x2={0} y2={-900} stroke="#1e1c28" strokeWidth={8} />
    <path d="M -140,-900 L 140,-900 L 90,-980 L -90,-980 Z" fill="#2a2836" />
    <ellipse cx={0} cy={-896} rx={130} ry={14} fill="#ffe2a8" />
    <Beam x={0} y={-896} w={1100} h={1500} c="#ffe2a8" o={0.1} />
    {/* мама за столом */}
    <AnimeChar id="mk" look={MOM_D} x={0} y={-440} s={0.62} t={f} expr="sad" headDown={0.5} gaze={[0.3, 0.2]} talk={talk} tears={tears} rim="#ffe2a8" rimW={3} />
    <rect x={-800} y={60} width={1600} height={60} fill="#3a2e28" stroke={INK} strokeWidth={6} />
    <rect x={-780} y={120} width={1560} height={700} fill="#2a2220" />
    {/* рецепт и таблетки на столе */}
    <g transform="translate(-380,10) rotate(-6)">
      <rect x={-130} y={-60} width={260} height={110} rx={8} fill="#d8d6e0" stroke={INK} strokeWidth={5} />
      <text x={-110} y={-20} fontFamily={MONO} fontSize={22} fill="#3a3848">РЕЦЕПТ</text>
      {[0, 1].map((i) => <rect key={i} x={-110} y={0 + i * 22} width={190 - i * 60} height={10} rx={5} fill="#8a88a0" />)}
    </g>
    <g transform="translate(380,30)">
      <rect x={-60} y={-80} width={120} height={110} rx={14} fill={ACC.red} stroke={INK} strokeWidth={5} opacity={0.85} />
      <rect x={-70} y={-110} width={140} height={40} rx={10} fill="#d8d6e0" stroke={INK} strokeWidth={5} />
      <text x={0} y={-10} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={50} fill="#fff">+</text>
    </g>
    <rect x={-60} y={-10} width={120} height={40} rx={8} fill="#3a3848" opacity={0.6} />
  </g>
);
const KitchenShot = (f: number) => {
  const s0 = WF(94) - 3;
  const keys: K[] = [[0, 0, -500, 0.7, -2], [WF(98) - s0, 0, -420, 0.95, 0], [WF(101) - s0, 0, -440, 1.55, 1], [WF(110) - s0, 0, -460, 1.75, 0]];
  const talk = f > WF(101) - s0 - 2 && f < WF(109) - s0 + 10;
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>{(g) => <Kitchen f={g} talk={talk} tears={L(g, WF(106) - s0, WF(109) - s0, 0, 0.8)} />}</World>
      <Hud chapter="ГЛАВА 03 · КУХНЯ" time={clock(21 * 3600 + 9 * 60, f)} acc="blue" />
    </AbsoluteFill>
  );
};
// ---------- 18. Экран → мама → «Перевести» ----------
const Decide = (f: number) => {
  const s0 = WF(110) - 3, m = WF(114) - s0, back = WF(117) - s0 - 2, pr = WF(119) - s0;
  if (f >= m - 2 && f < back) {
    const g = f - (m - 2);
    return (
      <AbsoluteFill>
        <DarkBg acc="blue" y={30} k={0.22} />
        <Svg><AnimeChar id="mf" look={MOM_D} x={540} y={820} s={2.4 + g * 0.01} t={f} expr="sad" gaze={[0, 0.1]} tears={0.8} rim="#8a90c8" rimW={3} /></Svg>
        <Hud chapter="ГЛАВА 03 · КУХНЯ" time={clock(21 * 3600 + 9 * 60 + 40, f)} acc="blue" />
      </AbsoluteFill>
    );
  }
  const transfer = f >= back;
  const press = transfer ? interpolate(f - pr, [-4, 0, 6], [0, 1, 0], clamp) : 0;
  const zeroK = L(f, pr + 4, pr + 20);
  return (
    <AbsoluteFill>
      <DarkBg acc={transfer ? "blue" : "teal"} />
      <Drift f={f} z0={1.1} z1={1.3} oy={60}>
        <Svg>
          <g transform={`translate(540,960) scale(${1 + punch(f, pr, 0.06)})`}>
            {transfer ? (
              <Phone glow="#3a8aff">
                <text x={-250} y={-500} fontFamily={MONO} fontSize={30} fill="#8a88a0" letterSpacing={3}>ПЕРЕВОД</text>
                <circle cx={-190} cy={-350} r={70} fill="#3a2e48" />
                <text x={-190} y={-325} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={70} fill="#d6cfd8">М</text>
                <text x={-90} y={-360} fontFamily={MONT} fontWeight={900} fontSize={60} fill="#f0eef8">Мама</text>
                <text x={-90} y={-310} fontFamily={MONO} fontSize={28} fill="#8a88a0">+7 ••• ••• 14 08</text>
                <text x={0} y={-80} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={130} fill="#f0eef8">24 200 ₽</text>
                <text x={0} y={20} textAnchor="middle" fontFamily={MONO} fontSize={32} fill="#8a88a0">БАЛАНС: {rub(24200 * (1 - zeroK))} ₽</text>
                <g transform={`translate(0,${420 + press * 8}) scale(${1 - press * 0.04})`}>
                  <rect x={-260} y={-70} width={520} height={140} rx={70} fill={zeroK > 0.5 ? ACC.green : "#3a8aff"} />
                  <text x={0} y={18} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={46} fill="#fff">{zeroK > 0.5 ? "ОТПРАВЛЕНО ✓" : "ПЕРЕВЕСТИ"}</text>
                </g>
              </Phone>
            ) : <Shop f={f} sel={1} left={1} btn={1} />}
          </g>
          <g transform={`translate(${transfer ? 600 : 640},${(transfer ? 1500 + press * 20 : 1520)}) scale(0.45) rotate(-12)`}>
            <path d="M -70,0 C -80,-120 -60,-260 -20,-300 C 20,-320 50,-290 55,-250 L 60,0 Z" fill={HERO_D.skin} stroke={INK} strokeWidth={9} />
            <path d="M -110,0 L 140,0 L 160,600 L -140,600 Z" fill={HERO_D.skin} stroke={INK} strokeWidth={9} />
            <path d="M -150,560 L -170,1200 L 190,1200 L 170,560 Z" fill={HERO_D.top} stroke={INK} strokeWidth={9} />
          </g>
        </Svg>
      </Drift>
      <Hud chapter="ГЛАВА 03 · РЕШЕНИЕ" time={clock(21 * 3600 + 10 * 60, f)} acc={transfer ? "blue" : "teal"} />
    </AbsoluteFill>
  );
};

// ---------- 19. Снимает фото над кроватью ----------
const PhotoOff = (f: number) => {
  const s0 = WF(120) - 3, off = WF(124) - s0;
  const keys: K[] = [[0, 900, -600, 1.6, 0], [off + 4, 820, -500, 1.4, -1], [off + 50, 400, -260, 1.05, 1]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys}>
        {(g) => {
          const k = L(g, off - 4, off + 14);
          return (
            <g>
              <g opacity={1}><Room f={g} glow={0} /></g>
              {/* закрываем фото на стене, рисуем его снятым */}
              <rect x={680} y={-780} width={440} height={360} fill="#12111a" />
              <g transform={`translate(${900 - 200 * k},${-600 + 700 * k}) rotate(${-4 - 30 * k})`} opacity={1 - k * 0.3}>
                <rect x={-200} y={-150} width={400} height={300} fill="#d8d6e2" stroke={INK} strokeWidth={6} />
                <rect x={-180} y={-130} width={360} height={220} fill="#22202c" />
                <g transform="translate(0,30)"><Sneaker s={0.62} c="#5a5868" /></g>
              </g>
              <rect x={680} y={-770} width={60} height={24} fill="#b8b090" opacity={0.6} transform="rotate(-30 710 -758)" />
            </g>
          );
        }}
      </World>
      <AbsoluteFill style={{ backdropFilter: "saturate(0.5)" }} />
      <Hud chapter="ГЛАВА 03 · КОМНАТА · ТОТ ЖЕ ВЕЧЕР" time={clock(23 * 3600 + 40 * 60, f)} />
    </AbsoluteFill>
  );
};

// ---------- 20–21. Октябрь, день рождения, коробка ----------
const Cake: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-180} y={-80} width={360} height={170} rx={20} fill="#e8d8c8" stroke={INK} strokeWidth={6} />
    <path d="M -180,-60 C -120,-10 -60,-60 0,-20 C 60,-60 120,-10 180,-60" stroke="#c84a6a" strokeWidth={22} fill="none" />
    <rect x={-10} y={-170} width={20} height={90} fill="#5aa8ff" />
    <path d={`M 0,-230 C ${14 + Math.sin(f) * 4},-200 10,-180 0,-172 C -10,-180 ${-14 + Math.sin(f) * 4},-200 0,-230 Z`} fill="#ffd060" />
    <Glow x={0} y={-200} r={120} c="#ffd060" o={0.35} />
  </g>
);
const GiftBox: React.FC<{ lid: number; f: number }> = ({ lid, f }) => (
  <g>
    <path d="M -300,-20 L 240,-20 L 320,-80 L 320,180 L 240,240 L -300,240 Z" fill="#3a2a2a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 240,-20 L 320,-80 L 320,180 L 240,240 Z" fill="#2a1e1e" stroke={INK} strokeWidth={6} />
    <rect x={-60} y={-20} width={60} height={260} fill={ACC.gold} />
    {lid > 0.05 ? (
      <g transform={`translate(0,${-40 - 40 * lid})`} opacity={Math.min(1, lid * 2)}>
        <Glow x={0} y={-30} r={300} c={ACC.teal} o={0.3 * lid} />
        <Sneaker s={0.9} />
      </g>
    ) : null}
    <g transform={`translate(${-80 * lid},${-280 * lid}) rotate(${-18 * lid})`}>
      <path d="M -320,-20 L 250,-20 L 340,-90 L -230,-90 Z" fill="#4a3434" stroke={INK} strokeWidth={6} />
      <path d="M -320,-20 L 250,-20 L 250,20 L -320,20 Z" fill="#3e2c2c" stroke={INK} strokeWidth={6} />
      <rect x={-60} y={-90} width={60} height={110} fill={ACC.gold} />
      <path d="M -30,-90 C -120,-200 -200,-110 -30,-90 C 60,-200 140,-110 -30,-90 Z" fill={ACC.gold} stroke={INK} strokeWidth={5} />
    </g>
    {lid > 0.3 ? Array.from({ length: 8 }).map((_, i) => <Sparkle key={i} x={Math.cos(i + f / 8) * 320} y={-120 + Math.sin(i * 2 + f / 9) * 160} s={0.8} c="#bffff0" o={lid} />) : null}
  </g>
);
const Birthday = (f: number) => {
  const s0 = WF(129) - 3, box = WF(133) - s0, open = WF(136) - s0, face = WF(138) - s0 - 2;
  if (f >= face) {
    const g = f - face;
    return (
      <AbsoluteFill>
        <DarkBg acc="gold" y={30} k={0.3} />
        <Svg>
          <Glow x={540} y={1300} r={500} c={ACC.teal} o={0.16} />
          <AnimeChar id="bf" look={HERO_D} x={540} y={800} s={2.2 + g * 0.012} t={f} expr="shocked" gaze={[0, 0.5]} rim={ACC.teal} rimW={3} eyeGlow={ACC.teal} />
        </Svg>
        <Hud chapter="ГЛАВА 04 · ОКТЯБРЬ · 17 ЛЕТ" time={clock(19 * 3600, f)} acc="gold" />
      </AbsoluteFill>
    );
  }
  const keys: K[] = [[0, 0, -700, 0.9, -1], [box - 4, 0, -560, 1.0, 0], [box + 8, 450, -60, 1.35, 1], [open + 30, 450, -80, 1.6, 0]];
  return (
    <AbsoluteFill>
      <DarkBg acc="gold" />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <rect x={-1400} y={-1600} width={2800} height={1600} fill="#1a1410" />
            <rect x={-1400} y={0} width={2800} height={1200} fill="#120e0c" />
            {/* календарь на стене: октябрь */}
            <g transform="translate(0,-760)">
              <rect x={-210} y={-200} width={420} height={420} rx={20} fill="#d8d6e0" stroke={INK} strokeWidth={6} />
              <rect x={-210} y={-200} width={420} height={110} rx={20} fill={ACC.gold} />
              <text x={0} y={-125} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={60} fill="#14121a">ОКТЯБРЬ</text>
              <text x={0} y={140} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={200} fill="#14121a">12</text>
              <circle cx={0} cy={70} r={130} fill="none" stroke={ACC.red} strokeWidth={10} />
            </g>
            {/* гирлянда */}
            <path d="M -1200,-1100 Q 0,-900 1200,-1100" stroke="#3a3030" strokeWidth={4} fill="none" />
            {Array.from({ length: 13 }).map((_, i) => { const x = -1200 + i * 200, y = -1100 + 200 * Math.sin((Math.PI * i) / 12); return <g key={i}><circle cx={x} cy={y + 20} r={16} fill={[ACC.gold, ACC.red, ACC.teal][i % 3]} opacity={0.6 + 0.4 * Math.sin(g / 4 + i)} /><Glow x={x} y={y + 20} r={60} c={[ACC.gold, ACC.red, ACC.teal][i % 3]} o={0.25} /></g>; })}
            {/* стол, торт, коробка */}
            <rect x={-900} y={-40} width={1800} height={50} fill="#3a2e28" stroke={INK} strokeWidth={6} />
            <g transform="translate(-350,-130)"><Cake f={g} /></g>
            <g transform="translate(450,-260)"><GiftBox lid={L(g, open - 4, open + 10)} f={g} /></g>
            <Beam x={0} y={-1500} w={1400} h={1500} c="#ffe2a8" o={0.08} />
          </g>
        )}
      </World>
      <Hud chapter="ГЛАВА 04 · ОКТЯБРЬ · 17 ЛЕТ" time={clock(19 * 3600, f)} acc="gold" />
    </AbsoluteFill>
  );
};

// ---------- 22. Мамины ботинки, стоптанные до дыр ----------
const BootsShot = (f: number) => {
  const s0 = WF(140) - 3, h = WF(146) - s0;
  const keys: K[] = [[0, 0, -300, 0.8, 1], [h - 6, -250, 620, 1.6, 0], [h + 40, -250, 680, 2.3, -1]];
  return (
    <AbsoluteFill>
      <DarkBg />
      <World f={f} keys={keys} shake={[h]}>
        {(g) => (
          <g>
            <Hall f={g} door={0} mom="none" />
            <ellipse cx={-250} cy={790} rx={300} ry={30} fill="#000" opacity={0.5} /><g transform="translate(-250,740)"><Boots holes={L(g, h - 4, h + 6)} s={0.75} /></g>
          </g>
        )}
      </World>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 40% at 50% 60%, ${ACC.red}10, rgba(0,0,0,0) 70%)` }} />
      <Hud chapter="ГЛАВА 04 · ПРИХОЖАЯ" time={clock(19 * 3600 + 2 * 60, f)} acc="red" />
    </AbsoluteFill>
  );
};

// ---------- 23. Флешбэк: мама ночью моет подъезды ----------
const Mop: React.FC<{ f: number }> = ({ f }) => {
  const sw = Math.sin(f / 6) * 18;
  return (
    <g transform={`rotate(${sw} 0 -200)`}>
      <line x1={0} y1={-520} x2={0} y2={160} stroke="#6a5a4a" strokeWidth={18} strokeLinecap="round" />
      <path d="M -120,160 L 120,160 L 140,230 L -140,230 Z" fill="#8a8898" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={-120 + i * 30} y1={230} x2={-130 + i * 32} y2={290} stroke="#8a8898" strokeWidth={10} strokeLinecap="round" />)}
    </g>
  );
};
const Flashback = (f: number) => {
  const s0 = WF(149) - 3, back = WF(156) - s0;
  const keys: K[] = [[0, 100, -3 * FL - 420, 0.8, -2], [back, 150, -3 * FL - 460, 1.05, 1], [back + 40, 150, -3 * FL - 520, 1.3, 0]];
  return (
    <AbsoluteFill style={{ filter: "grayscale(0.85) contrast(1.05)" }}>
      <DarkBg />
      <World f={f} keys={keys}>
        {(g) => (
          <g>
            <Stairwell f={g} tone="#16161e" hero={{ x: -3000, y: 0, walk: false, tired: 0 }} sweat={false} />
            <g transform={`translate(150,${-3 * FL - 620})`}>
              <AnimeChar id="mm" look={MOM_D} x={0} y={0} s={0.36} t={g} expr="tired" headDown={1.2} gaze={[0.4, 0.8]} legs={{ ph: 0, mode: "stand" }} pose="paper" rim="#c8c6d8" rimW={3} />
              <g transform="translate(60,520) scale(0.55)"><Mop f={g} /></g>
              <path d="M 180,620 L 320,620 L 300,760 L 200,760 Z" fill="#5a6a8a" stroke={INK} strokeWidth={5} />
              <ellipse cx={100} cy={790} rx={260} ry={30} fill="#9fb8d8" opacity={0.25} />
            </g>
          </g>
        )}
      </World>
      <Hud chapter="ФЛЕШБЭК · СЕНТЯБРЬ–ОКТЯБРЬ" time={clock(2 * 3600 + 14 * 60, f)} acc="blue" />
    </AbsoluteFill>
  );
};

// ---------- 24. «А ты бы нажал „Перевести“?» ----------
const Final = (f: number) => (
  <AbsoluteFill>
    <DarkBg acc="blue" />
    <Drift f={f} z0={1.05} z1={1.25}>
      <Svg>
        <g transform="translate(540,960)">
          <Phone glow="#3a8aff">
            <text x={-250} y={-500} fontFamily={MONO} fontSize={30} fill="#8a88a0" letterSpacing={3}>ПЕРЕВОД</text>
            <text x={0} y={-80} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={130} fill="#f0eef8">24 200 ₽</text>
            <g transform={`translate(0,420) scale(${1 + 0.04 * Math.sin(f / 4)})`}>
              <rect x={-260} y={-70} width={520} height={140} rx={70} fill="#3a8aff" />
              <text x={0} y={18} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={46} fill="#fff">ПЕРЕВЕСТИ</text>
              <Glow x={0} y={0} r={300} c="#3a8aff" o={0.12 + 0.06 * Math.sin(f / 4)} />
            </g>
          </Phone>
        </g>
      </Svg>
    </Drift>
    <Hud chapter="ГЛАВА 05 · ТЫ" time="??:??:??" acc="blue" />
  </AbsoluteFill>
);

export const SHOTS_FULL: Shot[] = [
  ...SHOTS3,
  { at: WF(31) - 3, tr: "zoom", render: Price },
  { at: WF(36) - 3, tr: "left", render: PhotoHang },
  { at: WF(44) - 3, tr: "down", render: MomComes },
  { at: WF(49) - 3, tr: "zoom", render: MomSits },
  { at: WF(60) - 3, tr: "up", render: Months },
  { at: WF(65) - 3, tr: "right", render: Tired },
  { at: WF(71) - 3, tr: "drop", render: Aug31 },
  { at: WF(74) - 3, tr: "zoom", render: Payout },
  { at: WF(83) - 3, tr: "left", render: ShopShot },
  { at: WF(90) - 3, tr: "zoom", render: Finger },
  { at: WF(94) - 3, tr: "down", render: KitchenShot },
  { at: WF(110) - 3, tr: "right", render: Decide },
  { at: WF(120) - 3, tr: "left", render: PhotoOff },
  { at: WF(129) - 3, tr: "up", render: Birthday },
  { at: WF(140) - 3, tr: "right", render: BootsShot },
  { at: WF(149) - 3, tr: "down", render: Flashback },
  { at: WF(160) - 3, tr: "zoom", render: Final },
];

export const SalaryFull: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS_FULL} end={FULL_END} />
      <Film f={f} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [FULL_END - 12, FULL_END], [0, 1], clamp) }} />
      <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile("salary/voice_ru.mp3")} /></Sequence>
      <Audio src={staticFile("salary/bed_full.wav")} volume={0.3} />
    </AbsoluteFill>
  );
};
void Bag; void Hand;
