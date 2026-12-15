import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";

export const FPS = 30;
export const SANTA_FRAMES = 453; // 15.1 c — как в образце

// ---------- мимика по секундам ----------
// up: взгляд вверх, lid: веки (0 открыты .. 1 закрыты), tilt: наклон головы, back: голова запрокинута,
// mouth: 0 ровный, 1 «о», 2 прикушенная губа (без зубов), 3 лёгкая улыбка
type K = { t: number; up: number; lid: number; tilt: number; back: number; mouth: number; side: number };
const KEYS: K[] = [
  { t: 0.0, up: 0, lid: 0.45, tilt: 0, back: 0, mouth: 0, side: 0.2 },
  { t: 0.6, up: -0.3, lid: 0.45, tilt: -3, back: 0, mouth: 1, side: 0.4 },
  { t: 1.3, up: -0.4, lid: 0.5, tilt: 3, back: 0, mouth: 0, side: 0 },
  { t: 2.4, up: 0, lid: 0.45, tilt: 2, back: 0.05, mouth: 0, side: 0 },
  { t: 3.3, up: 1, lid: 0.25, tilt: -2, back: 0.6, mouth: 0, side: 0 },
  { t: 4.6, up: 1, lid: 0.2, tilt: 2, back: 0.8, mouth: 1, side: 0 },
  { t: 6.0, up: 1, lid: 0.25, tilt: -3, back: 0.7, mouth: 0, side: 0.3 },
  { t: 7.4, up: 0.9, lid: 0.3, tilt: 3, back: 0.6, mouth: 1, side: -0.2 },
  { t: 8.0, up: 0.8, lid: 0.35, tilt: 2, back: 0.5, mouth: 2, side: 0 },
  { t: 8.8, up: 0.8, lid: 0.35, tilt: 0, back: 0.5, mouth: 2, side: 0 },
  { t: 9.3, up: 0.9, lid: 0.3, tilt: -2, back: 0.55, mouth: 0, side: 0 },
  { t: 10.6, up: 0.7, lid: 0.35, tilt: 1, back: 0.4, mouth: 1, side: 0 },
  { t: 11.1, up: 0.1, lid: 0.55, tilt: 4, back: 0.1, mouth: 0, side: 0 },
  { t: 11.6, up: 0, lid: 1, tilt: 6, back: 0, mouth: 0, side: 0 },
  { t: 12.6, up: -0.3, lid: 0.95, tilt: 5, back: 0, mouth: 0, side: 0 },
  { t: 13.4, up: -0.2, lid: 0.65, tilt: 3, back: 0, mouth: 3, side: 0 },
  { t: 14.3, up: 0, lid: 0.6, tilt: -2, back: 0, mouth: 1, side: 0 },
  { t: 15.2, up: 0, lid: 0.65, tilt: -3, back: 0, mouth: 3, side: 0 },
];
export const ease = Easing.inOut(Easing.cubic);
function pose(sec: number) {
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].t <= sec) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const p = ease(Math.max(0, Math.min(1, (sec - a.t) / (b.t - a.t))));
  const m = (k: keyof K) => (a[k] as number) + ((b[k] as number) - (a[k] as number)) * p;
  return { up: m("up"), lid: m("lid"), tilt: m("tilt"), back: m("back"), side: m("side"), mouth: p < 0.5 ? a.mouth : b.mouth };
}
export const cl = (v: number, a: number, b: number, from: number, to: number, e = ease) =>
  interpolate(v, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export type P = [number, number];
export const mix = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// ---------- палитра персонажа (как в примере: серо-белая кожа с мягкой тенью, рыжая кепка) ----------
export const INK = "#161616";
const CAP = "#c4622b";
const CAP_L = "#dc7a3e";
const CAP_D = "#8a3c16";
export const LW = 9; // контур

// ---------- части тела ----------
export const Limb: React.FC<{ a: P; b: P; c: P; w?: number }> = ({ a, b, c, w = 15 }) => (
  <path d={`M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`} stroke={INK} strokeWidth={w} strokeLinecap="round" fill="none" />
);

// кисть-«варежка» (как в примере — маленькая чёрная капля)
export const Fist: React.FC<{ p: P; r?: number; rot?: number }> = ({ p, r = 22, rot = 0 }) => (
  <ellipse cx={p[0]} cy={p[1]} rx={r} ry={r * 0.8} fill={INK} transform={`rotate(${rot} ${p[0]} ${p[1]})`} />
);

// мудра: колечко + три пальца
const Mudra: React.FC<{ p: P; flip?: boolean }> = ({ p, flip }) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M10 -6 C13 -26 14 -38 15 -48" stroke={INK} strokeWidth={11} strokeLinecap="round" fill="none" />
    <path d="M19 -2 C25 -20 28 -31 31 -40" stroke={INK} strokeWidth={11} strokeLinecap="round" fill="none" />
    <path d="M25 4 C32 -10 37 -18 41 -25" stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" />
    <ellipse cx={6} cy={6} rx={22} ry={19} fill={INK} />
    <circle cx={-14} cy={-14} r={14} fill="none" stroke={INK} strokeWidth={10} />
  </g>
);

const Eye: React.FC<{ cx: number; cy: number; up: number; lid: number; side: number; id: string; flip?: boolean }> = ({ cx, cy, up, lid, side, id, flip }) => {
  const rx = 52, ry = 44;
  const top = cy - ry;
  const lidY = top + lid * ry * 2;
  const px = cx + side * 18;
  const py = cy + 8 - up * 26;
  const sl = flip ? -1 : 1; // веко чуть наклонено к внешнему краю
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      {/* мешки под глазами — серое пятно */}
      <ellipse cx={cx + sl * 4} cy={cy + 18} rx={rx + 10} ry={ry + 6} fill="#9a9a9e" opacity={0.45} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fbfbfb" />
      <g clipPath={`url(#${id})`}>
        <circle cx={px} cy={py} r={14} fill={INK} />
        <circle cx={px + 4} cy={py - 5} r={4} fill="#fff" />
        {/* тяжёлое серое веко */}
        <path d={`M${cx - rx - 4} ${top - 60} L${cx + rx + 4} ${top - 60} L${cx + rx + 4} ${lidY - sl * 6} Q${cx} ${lidY + 8} ${cx - rx - 4} ${lidY + sl * 6} Z`} fill="#b9b9bd" />
        <path d={`M${cx - rx - 4} ${lidY + sl * 6} Q${cx} ${lidY + 8} ${cx + rx + 4} ${lidY - sl * 6}`} stroke={INK} strokeWidth={7} fill="none" />
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={6} />
      <path d={`M${cx - rx + 8} ${cy + ry + 12} Q${cx} ${cy + ry + 22} ${cx + rx - 8} ${cy + ry + 10}`} stroke={INK} strokeWidth={3.5} fill="none" opacity={0.5} />
    </g>
  );
};

const Mouth: React.FC<{ type: number; x: number; y: number }> = ({ type, x, y }) => {
  if (type === 1) return <ellipse cx={x} cy={y} rx={14} ry={17} fill="#3a1f1f" stroke={INK} strokeWidth={5} />;
  if (type === 2)
    // прикушенная губа: верхняя линия прижимает нижнюю, нижняя губа чуть выпячена — без зубов
    return (
      <g>
        <path d={`M${x - 30} ${y - 4} Q${x} ${y + 2} ${x + 30} ${y - 6}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M${x - 16} ${y + 2} Q${x} ${y + 16} ${x + 16} ${y}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    );
  if (type === 5)
    // широкая радостная улыбка с открытым ртом
    return <path d={`M${x - 46} ${y - 12} Q${x} ${y - 4} ${x + 46} ${y - 12} Q${x + 30} ${y + 46} ${x} ${y + 46} Q${x - 30} ${y + 46} ${x - 46} ${y - 12} Z`} fill="#3a1f1f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
  if (type === 4)
    // губы трубочкой (держит палочку)
    return <ellipse cx={x} cy={y} rx={17} ry={11} fill="#c98f8f" stroke={INK} strokeWidth={5} />;
  if (type === 3) return <path d={`M${x - 28} ${y - 4} Q${x + 2} ${y + 14} ${x + 30} ${y - 10}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
  return <path d={`M${x - 22} ${y + 3} Q${x} ${y - 5} ${x + 22} ${y + 3}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
};

// чёрные очки-«капли» с бликами; brow — бровь поднята (1) / нахмурена (-1)
const Shades: React.FC<{ brow: number }> = ({ brow }) => (
  <g>
    <path d={`M-160 ${-70 - brow * 14} Q-95 ${-92 - brow * 18} -40 -72`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d={`M40 -72 Q95 ${-92 + brow * 6} 160 ${-70 + brow * 4}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M-200 -30 Q-120 -52 -20 -34 Q-12 20 -50 58 Q-130 78 -175 40 Q-205 10 -200 -30 Z" fill="#0d0d0f" stroke={INK} strokeWidth={7} />
    <path d="M200 -30 Q120 -52 20 -34 Q12 20 50 58 Q130 78 175 40 Q205 10 200 -30 Z" fill="#0d0d0f" stroke={INK} strokeWidth={7} />
    <path d="M-22 -32 Q0 -42 22 -32" stroke={INK} strokeWidth={9} fill="none" />
    <path d="M-200 -28 L-262 -36" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d="M200 -28 L262 -36" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d="M-170 -22 L-120 -38" stroke="#fff" strokeWidth={9} opacity={0.75} strokeLinecap="round" />
    <path d="M-160 2 L-140 -6" stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />
    <path d="M60 -26 L110 -40" stroke="#fff" strokeWidth={9} opacity={0.75} strokeLinecap="round" />
    <path d="M70 0 L90 -8" stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />
  </g>
);

// голова R=300, центр в (0,0); кепка сидит на голове, козырёк вперёд-влево
export const R = 300;
export const Head: React.FC<{ p: ReturnType<typeof pose>; blink: number; glasses?: boolean; brow?: number; children?: React.ReactNode }> = ({ p, blink, glasses, brow = 0, children }) => {
  const fy = -p.back * 40;
  const lid = Math.max(p.lid, blink);
  return (
    <g>
      <defs>
        <radialGradient id="skin" cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#f4f4f2" />
          <stop offset="0.6" stopColor="#e3e3e1" />
          <stop offset="1" stopColor="#a9a9ad" />
        </radialGradient>
        <linearGradient id="cap" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={CAP_L} />
          <stop offset="1" stopColor={CAP_D} />
        </linearGradient>
      </defs>
      <circle cx={0} cy={0} r={R} fill="url(#skin)" stroke={INK} strokeWidth={LW} />
      {/* лицо */}
      <g transform={`translate(${p.side * 14} ${30 + fy})`}>
        {/* брови (усталые) */}
        <path d={`M-150 ${-78 + p.up * -6} Q-95 ${-96} -45 ${-82}`} stroke={INK} strokeWidth={5} fill="none" opacity={0.7} />
        <path d={`M45 ${-82} Q95 ${-96} 150 ${-78 + p.up * -6}`} stroke={INK} strokeWidth={5} fill="none" opacity={0.7} />
        <Eye cx={-92} cy={0} up={p.up} lid={lid} side={p.side} id="eL" />
        <Eye cx={92} cy={0} up={p.up} lid={lid} side={p.side} id="eR" flip />
        <path d="M2 50 q-10 22 6 28" stroke={INK} strokeWidth={5} fill="none" opacity={0.55} />
        <Mouth type={p.mouth} x={6} y={128} />
        {glasses ? <Shades brow={brow} /> : null}
        {children}
      </g>
      {/* кепка: сидит на макушке, тулья выше головы, козырёк вперёд-влево */}
      <g transform={`rotate(-10) translate(0 ${p.back * 22})`}>
        <path d="M-286 -105 C-300 -330 -130 -425 20 -420 C190 -414 305 -300 288 -105 Q0 -60 -286 -105 Z" fill="url(#cap)" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <path d="M-40 -415 Q-95 -260 -95 -80" stroke={CAP_D} strokeWidth={6} fill="none" />
        <path d="M120 -402 Q160 -260 160 -88" stroke={CAP_D} strokeWidth={6} fill="none" />
        <path d="M-200 -350 Q-235 -230 -235 -96" stroke={CAP_D} strokeWidth={5} fill="none" opacity={0.7} />
        <ellipse cx={20} cy={-420} rx={22} ry={12} fill={CAP_D} stroke={INK} strokeWidth={6} />
        {/* козырёк: видна нижняя тёмная сторона */}
        <path d="M-40 -126 Q-260 -170 -440 -100 Q-430 -58 -330 -60 Q-190 -72 -30 -90 Z" fill={CAP_D} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <path d="M-60 -118 Q-260 -152 -420 -96" stroke={CAP} strokeWidth={12} fill="none" opacity={0.75} />
      </g>
    </g>
  );
};

// ---------- человечек: сидит за одеялом, нижняя часть тела под одеялом ----------
// ---------- человечек: сидит по-турецки НА одеяле, повторяет позу девушки ----------
// единицы: (0,0) — таз; голова R=300; весь персонаж масштабируется S
const S = 0.6;
const BX = 540, BY = 1775; // где таз на экране (на одеяле)
const Guy: React.FC<{ sec: number }> = ({ sec }) => {
  const p = pose(sec);
  const sway = Math.sin(sec * 2 * Math.PI * 0.45) * 8;
  const breath = Math.sin(sec * 2 * Math.PI * 0.3) * 6;
  const bl = [2.0, 5.3, 9.9, 13.9].map((b) => Math.max(0, 1 - Math.abs(sec - b) / 0.09)).reduce((a, b) => Math.max(a, b), 0);
  const blink = p.lid < 0.6 ? bl : 0;

  const HY = -600 - breath; // центр головы
  const topY = -380 - breath; // верх туловища спрятан в голове — шеи нет
  const shY = -250 - breath;
  const shL: P = [-80 + sway * 0.3, shY];
  const shR: P = [80 + sway * 0.3, shY];

  // руки: до 0.7 с правая тянется к камере (ставит телефон), левая на колене; 0.7–1.4 — поднимаются в «мудру»
  const lift = cl(sec, 0.7, 1.4, 0, 1);
  const hb = Math.sin(sec * 2 * Math.PI * 0.45 + 1) * 10;
  const hL = mix([-300, 30], [-450, -400 + hb], lift);
  const hR = mix([330, -330], [450, -400 - hb], lift);
  const eL = mix([-230, -90], [-340, -130], lift);
  const eR = mix([300, -150], [340, -130], lift);

  return (
    <g transform={`translate(${BX} ${BY}) scale(${S})`}>
      {/* тень на одеяле под ногами и тень на диване за спиной */}
      <ellipse cx={0} cy={110} rx={420} ry={70} fill="#2a1010" opacity={0.3} filter="url(#blur18)" />
      <ellipse cx={60} cy={-300} rx={260} ry={380} fill="#000" opacity={0.16} filter="url(#blur40)" />
      {/* ноги по-турецки: бедро к колену в сторону, голень назад к центру, ступни перекрещены */}
      <path d="M-70 -10 Q-200 10 -320 60 Q-200 110 70 105" stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M70 -10 Q200 10 320 60 Q200 112 -70 112" stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={92} cy={104} rx={38} ry={20} fill={INK} transform="rotate(-6 92 104)" />
      <ellipse cx={-92} cy={112} rx={38} ry={20} fill={INK} transform="rotate(6 -92 112)" />
      {/* туловище: короткое, книзу шире */}
      <path
        d={`M${-95 + sway * 0.3} ${topY} C-120 ${topY + 200} -150 -120 -150 0 Q0 30 150 0 C150 -120 120 ${topY + 200} ${95 + sway * 0.3} ${topY} Z`}
        fill="url(#body)"
        stroke={INK}
        strokeWidth={LW}
      />
      {/* руки */}
      <Limb a={shL} b={eL} c={hL} w={17} />
      <Limb a={shR} b={eR} c={hR} w={17} />
      {lift > 0.5 ? (
        <>
          <g transform={`translate(${hL[0]} ${hL[1]}) scale(1.6) translate(${-hL[0]} ${-hL[1]})`}>
            <Mudra p={hL} flip />
          </g>
          <g transform={`translate(${hR[0]} ${hR[1]}) scale(1.6) translate(${-hR[0]} ${-hR[1]})`}>
            <Mudra p={hR} />
          </g>
        </>
      ) : (
        <>
          <Fist p={hL} r={38} rot={-20} />
          <Fist p={hR} r={44} rot={20} />
        </>
      )}
      {/* голова */}
      <g transform={`translate(${sway} ${HY - p.back * 14}) rotate(${p.tilt})`}>
        <Head p={p} blink={blink} />
      </g>
    </g>
  );
};

export const SantaShort: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  // начало: телефон близко → отъезд
  const zoom = interpolate(sec, [0, 1.1], [1.6, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const shake = sec < 1.1 ? Math.sin(sec * 40) * 6 * (1 - sec / 1.1) : 0;
  const dx = Math.sin(sec * 0.7) * 6 + shake;
  const dy = Math.cos(sec * 0.55) * 5;
  const bgImg = staticFile("santa/bg.jpg");
  return (
    <AbsoluteFill style={{ background: "#d9c8b8" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${zoom * 1.03})`, transformOrigin: "50% 45%" }}>
        <Img src={bgImg} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="blur40" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="40" />
            </filter>
            <filter id="blur6">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <filter id="blur18" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
            <linearGradient id="body" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#eeeeec" />
              <stop offset="0.6" stopColor="#dededc" />
              <stop offset="1" stopColor="#a6a6aa" />
            </linearGradient>
          </defs>
          <Guy sec={sec} />
        </svg>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(40,20,10,0.28) 100%)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
        <div
          style={{
            marginTop: 790,
            width: 720,
            textAlign: "center",
            fontFamily: "Inter, 'DejaVu Sans', sans-serif",
            fontWeight: 500,
            fontSize: 58,
            lineHeight: 1.22,
            color: "#fff",
            textShadow: "0 2px 6px rgba(0,0,0,0.55), 0 0 2px rgba(0,0,0,0.6)",
          }}
        >
          <span style={{ fontWeight: 700 }}>Dear Santa,</span> пусть будет бесконечный флекс и свег, много денег и, пожалуйста, никакого стресса!
        </div>
      </AbsoluteFill>
      <Audio src={staticFile("santa/song.m4a")} />
    </AbsoluteFill>
  );
};
