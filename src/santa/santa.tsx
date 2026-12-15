import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";

export const FPS = 30;
export const SANTA_FRAMES = 453; // 15.1 c — как в образце
export const HAS_BG = true;

// ---------- ключевые кадры (секунды) ----------
// up: взгляд вверх (0..1), lid: насколько прикрыты веки (0 открыты .. 1 закрыты),
// tilt: наклон головы (градусы), back: голова запрокинута (0..1), mouth: 0 ровный, 1 «о», 2 прикус губы, 3 лёгкая улыбка
type K = { t: number; up: number; lid: number; tilt: number; back: number; mouth: number; side: number };
const KEYS: K[] = [
  { t: 0.0, up: 0, lid: 0.35, tilt: 0, back: 0, mouth: 0, side: 0 },
  { t: 0.6, up: 0, lid: 0.3, tilt: -3, back: 0, mouth: 1, side: 0 },
  { t: 1.2, up: 0, lid: 0.35, tilt: 3, back: 0, mouth: 0, side: 0 },
  { t: 2.6, up: 0.1, lid: 0.35, tilt: 2, back: 0.05, mouth: 0, side: 0 },
  { t: 3.3, up: 1, lid: 0.15, tilt: -2, back: 0.6, mouth: 0, side: 0 },
  { t: 4.6, up: 1, lid: 0.1, tilt: 2, back: 0.8, mouth: 1, side: 0 },
  { t: 6.0, up: 1, lid: 0.15, tilt: -3, back: 0.7, mouth: 0, side: 0.3 },
  { t: 7.4, up: 0.9, lid: 0.2, tilt: 3, back: 0.6, mouth: 1, side: -0.2 },
  { t: 8.0, up: 0.8, lid: 0.25, tilt: 2, back: 0.5, mouth: 2, side: 0 },
  { t: 8.8, up: 0.8, lid: 0.25, tilt: 0, back: 0.5, mouth: 2, side: 0 },
  { t: 9.3, up: 0.9, lid: 0.2, tilt: -2, back: 0.55, mouth: 0, side: 0 },
  { t: 10.6, up: 0.7, lid: 0.25, tilt: 1, back: 0.4, mouth: 1, side: 0 },
  { t: 11.1, up: 0.1, lid: 0.45, tilt: 4, back: 0.1, mouth: 0, side: 0 },
  { t: 11.6, up: 0, lid: 0.9, tilt: 6, back: 0, mouth: 0, side: 0 },
  { t: 12.6, up: -0.3, lid: 0.85, tilt: 5, back: 0, mouth: 0, side: 0 },
  { t: 13.4, up: -0.2, lid: 0.6, tilt: 3, back: 0, mouth: 3, side: 0 },
  { t: 14.3, up: 0, lid: 0.55, tilt: -2, back: 0, mouth: 1, side: 0 },
  { t: 15.2, up: 0, lid: 0.6, tilt: -3, back: 0, mouth: 3, side: 0 },
];
const ease = Easing.inOut(Easing.cubic);
function pose(sec: number) {
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].t <= sec) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const p = ease(Math.max(0, Math.min(1, (sec - a.t) / (b.t - a.t))));
  const m = (k: keyof K) => (a[k] as number) + ((b[k] as number) - (a[k] as number)) * p;
  // рот переключается, а не плавно
  const mouth = p < 0.5 ? a.mouth : b.mouth;
  return { up: m("up"), lid: m("lid"), tilt: m("tilt"), back: m("back"), side: m("side"), mouth };
}

const INK = "#141414";
const SKIN = "#f2f2ee";
const SHADE = "#cfcfca";
const CAP = "#c2652a";
const CAP_D = "#8f4419";

// ---------- кисть «мудра»: большой+указательный колечком, три пальца вверх ----------
const Mudra: React.FC<{ x: number; y: number; flip?: boolean; rot?: number }> = ({ x, y, flip, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1) rotate(${rot})`}>
    {/* три поднятых пальца */}
    <path d="M8 -8 C11 -30 13 -44 14 -54" stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" />
    <path d="M16 -4 C22 -26 26 -38 30 -48" stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" />
    <path d="M21 2 C29 -16 35 -26 40 -34" stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
    {/* ладонь */}
    <ellipse cx={4} cy={4} rx={20} ry={17} fill={INK} />
    {/* колечко */}
    <circle cx={-16} cy={-16} r={14} fill="none" stroke={INK} strokeWidth={9} />
  </g>
);

// ---------- рука из двух отрезков (плечо → локоть → кисть) ----------
const Arm: React.FC<{ s: [number, number]; e: [number, number]; h: [number, number] }> = ({ s, e, h }) => (
  <path
    d={`M${s[0]} ${s[1]} Q${e[0]} ${e[1] + 10} ${e[0]} ${e[1]} L${h[0]} ${h[1]}`}
    stroke={INK}
    strokeWidth={11}
    strokeLinecap="round"
    strokeLinejoin="round"
    fill="none"
  />
);

// ---------- глаз: белый овал, тяжёлое верхнее веко, маленький зрачок ----------
const Eye: React.FC<{ cx: number; cy: number; up: number; lid: number; side: number; id: string }> = ({ cx, cy, up, lid, side, id }) => {
  const rx = 34, ry = 30;
  const lidY = cy - ry + lid * ry * 2; // линия века
  const py = cy + 6 - up * 20;
  const px = cx + side * 12;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <circle cx={px} cy={py} r={10} fill={INK} />
        <circle cx={px + 3} cy={py - 3} r={3} fill="#fff" />
        {/* веко сверху */}
        <rect x={cx - rx - 2} y={cy - ry - 40} width={rx * 2 + 4} height={lidY - (cy - ry - 40)} fill={SKIN} />
        <path d={`M${cx - rx} ${lidY} Q${cx} ${lidY + 5} ${cx + rx} ${lidY}`} stroke={INK} strokeWidth={6} fill="none" />
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={6} />
      {/* тяжёлая складка над глазом (сонный вид) */}
      <path d={`M${cx - rx - 2} ${cy - ry - 4} Q${cx} ${cy - ry - 18} ${cx + rx + 4} ${cy - ry - 2}`} stroke={INK} strokeWidth={4} fill="none" opacity={0.85} />
      {/* мешки */}
      <path d={`M${cx - rx + 6} ${cy + ry + 8} Q${cx} ${cy + ry + 16} ${cx + rx - 6} ${cy + ry + 8}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.55} />
    </g>
  );
};

const Mouth: React.FC<{ type: number; x: number; y: number }> = ({ type, x, y }) => {
  if (type === 1) return <ellipse cx={x} cy={y} rx={10} ry={12} fill={INK} />;
  if (type === 2)
    return (
      <g>
        <path d={`M${x - 26} ${y - 2} Q${x} ${y + 4} ${x + 26} ${y - 2}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* зубки прикусывают губу */}
        <rect x={x - 12} y={y - 4} width={10} height={12} fill="#fff" stroke={INK} strokeWidth={3} />
        <rect x={x + 1} y={y - 4} width={10} height={12} fill="#fff" stroke={INK} strokeWidth={3} />
      </g>
    );
  if (type === 3)
    return <path d={`M${x - 24} ${y - 4} Q${x + 2} ${y + 12} ${x + 26} ${y - 8}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
  return <path d={`M${x - 20} ${y} Q${x} ${y + 3} ${x + 20} ${y}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
};

// ---------- голова в кепке ----------
const Head: React.FC<{ p: ReturnType<typeof pose>; blink: number }> = ({ p, blink }) => {
  const R = 150;
  const fy = -p.back * 34; // при запрокидывании лицо уезжает вверх
  const lid = Math.max(p.lid, blink);
  return (
    <g>
      <circle cx={0} cy={0} r={R} fill={SKIN} stroke={INK} strokeWidth={9} />
      {/* лёгкая тень снизу головы */}
      <path d={`M${-R + 20} 60 Q0 ${R + 20} ${R - 20} 60 Q0 ${R - 10} ${-R + 20} 60`} fill={SHADE} opacity={0.5} />
      {/* лицо */}
      <Eye cx={-50} cy={10 + fy} up={p.up} lid={lid} side={p.side} id="eL" />
      <Eye cx={50} cy={10 + fy} up={p.up} lid={lid} side={p.side} id="eR" />
      {/* нос-чёрточка */}
      <path d={`M0 ${40 + fy} q-8 18 4 22`} stroke={INK} strokeWidth={4} fill="none" opacity={0.6} />
      <Mouth type={p.mouth} x={2} y={92 + fy * 0.8} />
      {/* кепка: козырёк чуть влево-вперёд */}
      <path d={`M${-R - 70} ${-52 + p.back * 14} Q${-R + 10} ${-96} ${-40} ${-82} L${-30} ${-58} Q${-R + 10} ${-66} ${-R - 70} ${-52 + p.back * 14} Z`} fill={CAP_D} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M${-R + 4} -60 C${-R + 10} -200 ${R - 10} -200 ${R - 2} -56 Q0 -88 ${-R + 4} -60 Z`} fill={CAP} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d={`M-6 -176 Q-14 -120 -10 -78`} stroke={CAP_D} strokeWidth={5} fill="none" />
      <path d={`M70 -160 Q78 -110 84 -70`} stroke={CAP_D} strokeWidth={5} fill="none" />
      <circle cx={-4} cy={-180} r={9} fill={CAP_D} stroke={INK} strokeWidth={4} />
    </g>
  );
};

// ---------- весь человечек: сидит по-турецки ----------
const Guy: React.FC<{ f: number }> = ({ f }) => {
  const sec = f / FPS;
  const p = pose(sec);
  // дыхание и покачивание в такт
  const sway = Math.sin(sec * 2 * Math.PI * 0.45) * 2.2;
  const breath = Math.sin(sec * 2 * Math.PI * 0.3) * 5;
  // моргание (только когда глаза открыты)
  const bl = [2.1, 5.3, 9.9, 13.9].map((b) => Math.max(0, 1 - Math.abs(sec - b) / 0.09)).reduce((a, b) => Math.max(a, b), 0);
  const blink = p.lid < 0.5 ? bl : 0;

  // руки поднимаются в «мудру» к 1.4 с; до этого правая тянется к камере (ставит телефон)
  const raise = interpolate(sec, [0.7, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const hb = Math.sin(sec * 2 * Math.PI * 0.45 + 1) * 6; // кисти чуть покачиваются
  const shL: [number, number] = [-70, 0];
  const shR: [number, number] = [70, 0];
  const elL: [number, number] = [-250, 190];
  const elR: [number, number] = [250, 190];
  const hL: [number, number] = [-330, -30 + hb];
  const hR: [number, number] = [330, -30 - hb];
  // начальная поза: левая рука на колене, правая вытянута к камере
  const restL: [number, number] = [-220, 450];
  const reachR: [number, number] = [260, 330];
  const mix = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const L = mix(restL, hL, raise);
  const Rh = mix(reachR, hR, raise);
  const eL = mix([-160, 240], elL, raise);
  const eR = mix([180, 200], elR, raise);

  return (
    <g transform={`translate(540 ${930 - breath * 0.3}) scale(1.4) rotate(${sway * 0.4})`}>
      {/* ноги по-турецки: бедро в сторону к колену, голень назад к центру, ступни перекрещены */}
      <g>
        <path d="M-30 400 L-290 470 L70 520" stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M30 400 L290 470 L-70 530" stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={92} cy={516} rx={30} ry={15} fill={INK} transform="rotate(-8 92 516)" />
        <ellipse cx={-92} cy={528} rx={30} ry={15} fill={INK} transform="rotate(8 -92 528)" />
      </g>
      {/* шея */}
      <path d={`M0 ${-10 - breath} L${sway * 0.5} ${-70 - breath}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      {/* туловище-капсула */}
      <rect x={-70} y={-20 - breath} width={140} height={440 + breath} rx={70} fill={SKIN} stroke={INK} strokeWidth={9} />
      <path d={`M40 ${10 - breath} Q60 200 40 400`} stroke={SHADE} strokeWidth={18} fill="none" opacity={0.6} />
      {/* руки */}
      <Arm s={[shL[0], shL[1] + 40 - breath]} e={eL} h={L} />
      <Arm s={[shR[0], shR[1] + 40 - breath]} e={eR} h={Rh} />
      <g opacity={raise}>
        <Mudra x={L[0]} y={L[1]} flip rot={-8} />
        <Mudra x={Rh[0]} y={Rh[1]} rot={8} />
      </g>
      <g opacity={1 - raise}>
        <ellipse cx={L[0]} cy={L[1]} rx={20} ry={16} fill={INK} />
        <ellipse cx={Rh[0]} cy={Rh[1]} rx={22} ry={18} fill={INK} />
      </g>
      {/* голова */}
      <g transform={`translate(${sway} ${-200 - breath - p.back * 10}) rotate(${p.tilt})`}>
        <Head p={p} blink={blink} />
      </g>
    </g>
  );
};

export const SantaShort: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  // начало: телефон близко (наезд) → отъезд, как в образце
  const zoom = interpolate(sec, [0, 1.1], [1.75, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const shake = sec < 1.1 ? Math.sin(sec * 40) * 6 * (1 - sec / 1.1) : 0;
  // лёгкий «ручной» дрейф камеры
  const dx = Math.sin(sec * 0.7) * 6 + shake;
  const dy = Math.cos(sec * 0.55) * 5;
  return (
    <AbsoluteFill style={{ background: "#d9c8b8" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${zoom * 1.03})`, transformOrigin: "50% 42%" }}>
        {HAS_BG ? (
          <Img src={staticFile("santa/bg.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : null}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* мягкая тень от человечка на стене */}
          <ellipse cx={560} cy={1760} rx={430} ry={70} fill="#000" opacity={0.18} filter="blur(30px)" />
          <Guy f={f} />
        </svg>
        {/* зерно/тон телефона */}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(40,20,10,0.28) 100%)" }} />
      </AbsoluteFill>
      {/* текст как в образце */}
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
        <div
          style={{
            marginTop: 1015,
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
