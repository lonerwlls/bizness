import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { Head, Limb, INK, LW, cl, mix, P, ease } from "./santa";

// «Свэг 2027»: человечек в очках и перчатках без пальцев — палочка-благовоние во рту, поджигает, выдыхает дым
export const SWAG_FRAMES = 303; // 10.1 c
const FPS = 30;

// ---------- мимика ----------
type K = { t: number; tilt: number; back: number; mouth: number; brow: number };
const KEYS: K[] = [
  { t: 0, tilt: 3, back: 0, mouth: 4, brow: 0 },
  { t: 1.0, tilt: -2, back: 0.05, mouth: 4, brow: 0.3 },
  { t: 2.0, tilt: 5, back: 0, mouth: 4, brow: -0.6 },
  { t: 3.6, tilt: 3, back: 0, mouth: 4, brow: -0.6 },
  { t: 4.4, tilt: 0, back: 0.1, mouth: 4, brow: 0 },
  { t: 5.1, tilt: -3, back: 0.35, mouth: 1, brow: 0.4 },
  { t: 6.3, tilt: -4, back: 0.3, mouth: 1, brow: 0.6 },
  { t: 6.9, tilt: -6, back: 0.1, mouth: 0, brow: 1 },
  { t: 8.0, tilt: 4, back: 0, mouth: 3, brow: 0.8 },
  { t: 9.0, tilt: -2, back: 0, mouth: 3, brow: 1 },
  { t: 10.2, tilt: -4, back: 0, mouth: 3, brow: 0.6 },
];
function pose(sec: number) {
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].t <= sec) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const k = ease(Math.max(0, Math.min(1, (sec - a.t) / (b.t - a.t))));
  const m = (n: keyof K) => (a[n] as number) + ((b[n] as number) - (a[n] as number)) * k;
  return { up: 0, lid: 0.3, side: 0, tilt: m("tilt"), back: m("back"), brow: m("brow"), mouth: k < 0.5 ? a.mouth : b.mouth };
}

// ---------- кисть в перчатке без пальцев ----------
const Glove: React.FC<{ p: P; rot?: number; s?: number }> = ({ p, rot = 0, s = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot}) scale(${s})`}>
    {/* кончики пальцев торчат из перчатки */}
    {[-16, 0, 16].map((x, i) => (
      <ellipse key={i} cx={x} cy={-30} rx={9} ry={12} fill="#e9e9e6" stroke={INK} strokeWidth={4} />
    ))}
    <rect x={-32} y={-28} width={64} height={56} rx={22} fill="#141414" stroke={INK} strokeWidth={4} />
    <path d="M-24 -12 L24 -12" stroke="#3a3a3a" strokeWidth={4} />
    <circle cx={-18} cy={10} r={6} fill="#4a4a4a" />
  </g>
);

// ---------- зажигалка ----------
const Lighter: React.FC<{ p: P; flame: number; f: number }> = ({ p, flame, f }) => {
  const fl = 1 + Math.sin(f * 1.9) * 0.12 + Math.sin(f * 3.7) * 0.08;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`}>
      {flame > 0 ? (
        <g opacity={flame} transform={`scale(${fl} ${fl * (0.9 + flame * 0.1)})`}>
          <ellipse cx={0} cy={-40} rx={34} ry={50} fill="#ffb347" opacity={0.35} filter="url(#glow)" />
          <path d="M0 -92 C18 -60 20 -36 0 -18 C-20 -36 -18 -60 0 -92 Z" fill="#ffcf5a" />
          <path d="M0 -70 C8 -52 9 -38 0 -26 C-9 -38 -8 -52 0 -70 Z" fill="#fff4c4" />
        </g>
      ) : null}
      <rect x={-16} y={-18} width={32} height={18} rx={3} fill="#bfc3c7" stroke={INK} strokeWidth={4} />
      <rect x={-24} y={0} width={48} height={110} rx={12} fill="#58c43c" stroke={INK} strokeWidth={5} />
      <rect x={-14} y={8} width={8} height={90} rx={4} fill="#9be27f" opacity={0.7} />
    </g>
  );
};

// ---------- дымок: несколько извилистых струек вверх от точки ----------
const Smoke: React.FC<{ p: P; f: number; amount: number; len?: number }> = ({ p, f, amount, len = 14 }) => {
  if (amount <= 0) return null;
  const t = f / FPS;
  return (
    <g opacity={amount} filter="url(#soft)">
      {[0, 1.7, 3.3].map((ph, w) => {
        const pts: string[] = [];
        for (let j = 0; j <= len; j++) {
          const y = p[1] - j * 34;
          const x = p[0] + Math.sin(j * 0.55 - t * 2.4 + ph) * (3 + j * 3.2) + j * (w - 1) * 2;
          pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
        }
        return <path key={w} d={"M" + pts.join(" L")} stroke="#f3f3f3" strokeWidth={10 - w * 2} fill="none" opacity={0.5 - w * 0.1} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- выдох: клубы изо рта ----------
const Puff: React.FC<{ p: P; sec: number }> = ({ p, sec }) => {
  const st = 5.0;
  if (sec < st || sec > 7.6) return null;
  return (
    <g filter="url(#puff)">
      {Array.from({ length: 16 }, (_, i) => {
        const age = sec - st - i * 0.07;
        if (age < 0) return null;
        const k = Math.min(1, age / 2.2);
        const x = p[0] + 30 + age * (200 + (i % 4) * 30) + Math.sin(i * 2.1 + age * 2) * 30;
        const y = p[1] + 5 - age * (40 + (i % 3) * 30) + Math.cos(i * 1.3 + age * 1.5) * 22;
        const r = 14 + age * (45 + (i % 5) * 10);
        return <circle key={i} cx={x} cy={y} r={r} fill="#fdfdfd" opacity={0.42 * (1 - k)} />;
      })}
    </g>
  );
};

// ---------- персонаж ----------
const S = 0.75;
const BX = 540, BY = 1330; // центр головы на экране

export const SwagShort: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const p = pose(sec);
  const sway = Math.sin(sec * 2 * Math.PI * 0.5) * 6;
  const breath = Math.sin(sec * 2 * Math.PI * 0.3) * 5;

  // голова: перевод точек лица в координаты персонажа (с наклоном)
  const fy = -p.back * 40;
  const headPos: P = [sway, -breath - p.back * 14];
  const rad = (p.tilt * Math.PI) / 180;
  const toWorld = (q: P): P => {
    const x = q[0], y = q[1] + 30 + fy;
    return [headPos[0] + x * Math.cos(rad) - y * Math.sin(rad), headPos[1] + x * Math.sin(rad) + y * Math.cos(rad)];
  };
  const mouthW = toWorld([0, 128]);

  // ---------- палочка ----------
  // во рту: идёт от губ влево-вверх; потом рука вынимает её и держит вертикально перед собой
  const out = cl(sec, 4.6, 5.4, 0, 1);
  const close = cl(sec, 8.4, 9.6, 0, 1); // подносит к камере
  const baseM: P = mouthW;
  const tipM: P = toWorld([-540, 30]);
  const gripV: P = mix([40, 720], [70, 680], close);
  const baseV: P = [gripV[0] + 4, gripV[1] + 70];
  const tipV: P = [gripV[0] + 20, gripV[1] - 380];
  const base = mix(baseM, baseV, out);
  const tip = mix(tipM, tipV, out);
  const gf = 0.62 + (70 / 450 - 0.62) * out; // где на палочке рука
  const grip: P = [base[0] + (tip[0] - base[0]) * gf, base[1] + (tip[1] - base[1]) * gf];

  // ---------- рука A (слева на экране) ----------
  const shA: P = [-150 + sway * 0.3, 360 - breath];
  const shB: P = [150 + sway * 0.3, 360 - breath];
  const hold = grip; // держит палочку
  const down: P = [-330, 900];
  const lighterPos: P = [tipM[0] + 20, tipM[1] + 120]; // зажигалка под кончиком
  let hA: P;
  if (sec < 1.4) hA = hold;
  else if (sec < 1.8) hA = mix(hold, down, cl(sec, 1.4, 1.8, 0, 1));
  else if (sec < 2.2) hA = mix(down, [lighterPos[0], lighterPos[1] + 60], cl(sec, 1.8, 2.2, 0, 1));
  else if (sec < 4.0) hA = [lighterPos[0] + Math.sin(sec * 9) * 3, lighterPos[1] + 60];
  else if (sec < 4.3) hA = mix([lighterPos[0], lighterPos[1] + 60], [lighterPos[0] + 40, lighterPos[1] + 180], cl(sec, 4.0, 4.3, 0, 1));
  else if (sec < 4.6) hA = mix([lighterPos[0] + 40, lighterPos[1] + 180], hold, cl(sec, 4.3, 4.6, 0, 1));
  else hA = hold;
  const lighterOn = sec > 1.8 && sec < 4.35;
  const flame = cl(sec, 2.25, 2.4, 0, 1, Easing.linear) * cl(sec, 3.95, 4.05, 1, 0, Easing.linear);
  const ember = cl(sec, 2.9, 3.6, 0, 1, Easing.linear);
  const elA: P = [(shA[0] + hA[0]) / 2 - 150, Math.max(shA[1], hA[1]) + 140];
  // рука B спокойно внизу, чуть покачивается
  const hB: P = [300 + sway, 820];
  const elB: P = [300, 620];

  // камера: лёгкий ручной дрейф + наезд в конце
  const zoom = 1.03 + close * 0.08;
  const dx = Math.sin(sec * 0.8) * 7;
  const dy = Math.cos(sec * 0.6) * 6;
  const bgImg = staticFile("santa/swag_bg.jpg");

  return (
    <AbsoluteFill style={{ background: "#e4e5e7" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${zoom})`, transformOrigin: "50% 60%" }}>
        <Img src={bgImg} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="body" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#eeeeec" />
              <stop offset="0.6" stopColor="#dededc" />
              <stop offset="1" stopColor="#a6a6aa" />
            </linearGradient>
            <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <filter id="puff" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="24" />
            </filter>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="30" />
            </filter>
          </defs>
          <g transform={`translate(${BX} ${BY}) scale(${S})`}>
            {/* мягкая тень на стене */}
            <ellipse cx={90} cy={260} rx={330} ry={460} fill="#000" opacity={0.1} filter="url(#shadow)" />
            {/* туловище — уходит за нижний край кадра */}
            <path
              d={`M${-105 + sway * 0.3} ${210 - breath} C-150 400 -200 600 -210 900 L210 900 C200 600 150 400 ${105 + sway * 0.3} ${210 - breath} Z`}
              fill="url(#body)"
              stroke={INK}
              strokeWidth={LW}
            />
            {/* рука B */}
            <Limb a={shB} b={elB} c={hB} w={17} />
            <Glove p={hB} rot={-10} s={1.3} />
            {/* голова */}
            <g transform={`translate(${headPos[0]} ${headPos[1]}) rotate(${p.tilt})`}>
              <Head p={p} blink={0} glasses brow={p.brow} />
            </g>
            {/* палочка-благовоние */}
            <line x1={base[0]} y1={base[1]} x2={tip[0]} y2={tip[1]} stroke="#3a1f10" strokeWidth={13} strokeLinecap="round" />
            <line x1={base[0]} y1={base[1]} x2={tip[0]} y2={tip[1]} stroke="#7a4524" strokeWidth={8} strokeLinecap="round" />
            {/* тлеющий кончик */}
            {ember > 0 ? (
              <g opacity={ember}>
                <circle cx={tip[0]} cy={tip[1]} r={22} fill="#ff6a2a" opacity={0.5} filter="url(#glow)" />
                <circle cx={tip[0]} cy={tip[1]} r={8 + Math.sin(f * 0.7) * 1.5} fill="#ffb15a" />
              </g>
            ) : null}
            {/* губы поверх палочки, пока она во рту */}
            {out < 0.15 ? <ellipse cx={mouthW[0]} cy={mouthW[1]} rx={13 * 1} ry={9} fill="#c98f8f" stroke={INK} strokeWidth={4} transform={`rotate(${p.tilt} ${mouthW[0]} ${mouthW[1]})`} /> : null}
            <Smoke p={tip} f={f} amount={ember * 0.9} />
            <Puff p={mouthW} sec={sec} />
            {/* рука A */}
            <Limb a={shA} b={elA} c={hA} w={17} />
            {lighterOn ? <Lighter p={[hA[0], hA[1] - 60]} flame={flame} f={f} /> : null}
            <Glove p={hA} rot={out > 0.5 ? 0 : -25} s={1.3} />
          </g>
        </svg>
      </AbsoluteFill>
      {/* жёлтый текст, как в образце */}
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
        <div
          style={{
            marginTop: 520,
            width: 640,
            textAlign: "center",
            fontFamily: "Inter, 'DejaVu Sans', sans-serif",
            fontWeight: 500,
            fontSize: 66,
            lineHeight: 1.12,
            color: "#f4e46a",
            textShadow: "0 2px 5px rgba(0,0,0,0.35)",
          }}
        >
          пусть
          <br />в 2027
          <br />году в вашем
          <br />доме царит
          <br />свэг
        </div>
      </AbsoluteFill>
      <Audio src={staticFile("santa/swag_song.m4a")} />
    </AbsoluteFill>
  );
};

export const _unused = interpolate;
