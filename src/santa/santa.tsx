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
const ease = Easing.inOut(Easing.cubic);
function pose(sec: number) {
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].t <= sec) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const p = ease(Math.max(0, Math.min(1, (sec - a.t) / (b.t - a.t))));
  const m = (k: keyof K) => (a[k] as number) + ((b[k] as number) - (a[k] as number)) * p;
  return { up: m("up"), lid: m("lid"), tilt: m("tilt"), back: m("back"), side: m("side"), mouth: p < 0.5 ? a.mouth : b.mouth };
}
const cl = (v: number, a: number, b: number, from: number, to: number, e = ease) =>
  interpolate(v, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
type P = [number, number];
const mix = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// ---------- палитра персонажа (как в примере: серо-белая кожа с мягкой тенью, рыжая кепка) ----------
const INK = "#161616";
const CAP = "#c4622b";
const CAP_L = "#dc7a3e";
const CAP_D = "#8a3c16";
const LW = 9; // контур

// ---------- кромка одеяла на фоне (из фото, пересчитано в 1080×1920) ----------
const K = 1080 / 756;
const EDGE: P[] = [
  [0, 1320], [25, 1300], [50, 1275], [75, 1252], [100, 1243], [150, 1244], [185, 1238], [200, 1223], [225, 1215],
  [245, 1222], [260, 1243], [290, 1255], [300, 1252], [330, 1248], [345, 1243], [370, 1247], [390, 1254], [410, 1255],
  [440, 1245], [470, 1232], [500, 1218], [530, 1205], [555, 1190], [575, 1176], [590, 1172], [625, 1174], [650, 1192],
  [680, 1210], [710, 1228], [740, 1240], [756, 1250],
].map(([x, y]) => [x * K, y * K] as P);
const EDGE_PATH = "M" + EDGE.map((p) => p.join(" ")).join(" L") + " L1080 1920 L0 1920 Z";
const edgeY = (x: number) => {
  for (let i = 0; i < EDGE.length - 1; i++)
    if (x >= EDGE[i][0] && x <= EDGE[i + 1][0]) {
      const k = (x - EDGE[i][0]) / (EDGE[i + 1][0] - EDGE[i][0]);
      return EDGE[i][1] + (EDGE[i + 1][1] - EDGE[i][1]) * k;
    }
  return 1790;
};

// насколько одеяло поднимается в точке x (горб вокруг персонажа)
const gLift = (x: number) => Math.exp(-(((x - 540) / 310) ** 2));
const SW = 6;
const STRIPS = Array.from({ length: 1080 / SW }, (_, i) => i * SW);

// ---------- части тела ----------
const Limb: React.FC<{ a: P; b: P; c: P; w?: number }> = ({ a, b, c, w = 15 }) => (
  <path d={`M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`} stroke={INK} strokeWidth={w} strokeLinecap="round" fill="none" />
);

// кисть-«варежка» (как в примере — маленькая чёрная капля)
const Fist: React.FC<{ p: P; r?: number; rot?: number }> = ({ p, r = 22, rot = 0 }) => (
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
  if (type === 3) return <path d={`M${x - 28} ${y - 4} Q${x + 2} ${y + 14} ${x + 30} ${y - 10}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
  return <path d={`M${x - 22} ${y + 3} Q${x} ${y - 5} ${x + 22} ${y + 3}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
};

// голова R=300, центр в (0,0); кепка сидит на голове, козырёк вперёд-влево
const R = 300;
const Head: React.FC<{ p: ReturnType<typeof pose>; blink: number }> = ({ p, blink }) => {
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
const HX = 540, HY = 690; // центр головы
const Guy: React.FC<{ sec: number; pull: number }> = ({ sec, pull }) => {
  const p = pose(sec);
  const sway = Math.sin(sec * 2 * Math.PI * 0.45) * 6;
  const breath = Math.sin(sec * 2 * Math.PI * 0.3) * 6;
  const bl = [2.0, 5.3, 9.9, 13.9].map((b) => Math.max(0, 1 - Math.abs(sec - b) / 0.09)).reduce((a, b) => Math.max(a, b), 0);
  const blink = p.lid < 0.6 ? bl : 0;

  // туловище: короткое, сужается кверху, верх уходит прямо в голову (без отдельной шеи)
  const topY = HY + 200 - breath;
  const hipY = 1900;
  const sh: P = [HX + sway * 0.4, HY + R + 60 - breath]; // уровень плеч
  const shL: P = [sh[0] - 100, sh[1] + 40];
  const shR: P = [sh[0] + 100, sh[1] + 40];

  // фазы рук: 0–0.9 с правая тянется к камере, левая держит край одеяла;
  // 0.9–1.6 обе тянут одеяло на себя; 1.7–2.3 поднимаются в «мудру»
  const toBlanket = cl(sec, 0.75, 1.0, 0, 1);
  const lift = cl(sec, 1.7, 2.3, 0, 1);
  const hb = Math.sin(sec * 2 * Math.PI * 0.45 + 1) * 8;
  const gripL: P = [330, edgeY(330) - pull * gLift(330) - 8];
  const gripR: P = [760, edgeY(760) - pull * gLift(760) - 8];
  const reachR: P = [880, 1240];
  const mudL: P = [95, 1000 + hb];
  const mudR: P = [985, 1000 - hb];
  let hL: P = mix(gripL, mudL, lift);
  let hR: P = mix(mix(reachR, gripR, toBlanket), mudR, lift);
  // локти: в «мудре» опущены вниз-в стороны, когда держит одеяло — согнуты над ним
  const eL = mix(mix([250, 1500], [250, 1500], toBlanket), [205, 1440], lift);
  const eR = mix(mix([840, 1420], [830, 1500], toBlanket), [875, 1440], lift);

  return (
    <g>
      {/* мягкая тень на диване/подушке за спиной — персонаж касается спинки */}
      <ellipse cx={HX + 60} cy={1500} rx={230} ry={300} fill="#000" opacity={0.22} filter="url(#blur40)" />
      {/* туловище */}
      <path
        d={`M${sh[0] - 105} ${topY} C${sh[0] - 130} ${topY + 260} ${sh[0] - 175} ${hipY - 330} ${sh[0] - 180} ${hipY}
            L${sh[0] + 180} ${hipY} C${sh[0] + 175} ${hipY - 330} ${sh[0] + 130} ${topY + 260} ${sh[0] + 105} ${topY} Z`}
        fill="url(#body)"
        stroke={INK}
        strokeWidth={LW}
      />
      {/* руки */}
      <Limb a={shL} b={eL} c={hL} />
      <Limb a={shR} b={eR} c={hR} />
      {lift > 0.5 ? (
        <>
          <Mudra p={hL} flip />
          <Mudra p={hR} />
        </>
      ) : (
        <>
          <Fist p={hL} r={26} rot={-20} />
          <Fist p={hR} r={26} rot={20} />
        </>
      )}
      {/* голова поверх туловища — шея спрятана в голове */}
      <g transform={`translate(${HX + sway} ${HY - breath - p.back * 14}) rotate(${p.tilt})`}>
        <Head p={p} blink={blink} />
      </g>
    </g>
  );
};

export const SantaShort: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  // одеяло подтягивается на себя (0.9–1.6 с) — с небольшими рывками
  const pull = cl(sec, 0.9, 1.6, 0, 270) + (sec > 0.9 && sec < 1.6 ? Math.sin((sec - 0.9) * 28) * 10 : 0);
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
            {STRIPS.map((x0) => (
              <clipPath key={x0} id={`st${x0}`}>
                <rect x={x0 - 0.5} y={0} width={SW + 1} height={1920} />
              </clipPath>
            ))}
            <clipPath id="blanketClip">
              <path d={EDGE_PATH} />
            </clipPath>
          </defs>
          <Guy sec={sec} pull={pull} />
          <g clipPath="url(#blanketClip)">
            <image href={bgImg} x={0} y={0} width={1080} height={1920} preserveAspectRatio="xMidYMid slice" />
          </g>
          {/* одеяло из фото поверх персонажа: натянуто на него до груди (горб вокруг него, края лежат как лежали) */}
          {STRIPS.map((x0) => {
            const lift = pull * gLift(x0 + SW / 2);
            const e = edgeY(x0 + SW / 2);
            const k = (1920 - e + lift) / (1920 - e); // ткань растягивается вверх, снизу без дыр
            return (
              <g key={x0} clipPath={`url(#st${x0})`}>
                <g transform={`translate(0 ${e - lift}) scale(1 ${k}) translate(0 ${-e})`}>
                  <g clipPath="url(#blanketClip)">
                    <image href={bgImg} x={0} y={0} width={1080} height={1920} preserveAspectRatio="xMidYMid slice" />
                  </g>
                </g>
              </g>
            );
          })}
          {/* тень от одеяла на теле и мягкая кромка */}
          <path d={"M" + STRIPS.map((x) => `${x + SW / 2} ${edgeY(x + SW / 2) - pull * gLift(x + SW / 2)}`).join(" L")} stroke="#5a3030" strokeWidth={14} fill="none" opacity={0.22} filter="url(#blur6)" transform="translate(0 -6)" />
          {/* кулаки, держащие одеяло, — поверх ткани */}
          {sec < 2.0 ? (
            <g opacity={cl(sec, 1.7, 2.0, 1, 0, Easing.linear)}>
              <Fist p={[330, edgeY(330) - pull * gLift(330) - 8]} r={26} rot={-20} />
              {sec > 0.75 ? <Fist p={[760, edgeY(760) - pull * gLift(760) - 8]} r={26} rot={20} /> : null}
            </g>
          ) : null}
        </svg>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(40,20,10,0.28) 100%)" }} />
      </AbsoluteFill>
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
