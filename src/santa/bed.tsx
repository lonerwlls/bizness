import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, Easing } from "remotion";
import { Head, Limb, INK, LW, cl, mix, P } from "./santa";

// «Идти спать — когда-то было наказанием»: человечек вбегает и прыгает в кровать «супергероем» с разных ракурсов
export const BED_FRAMES = 254; // 8.45 c
const FPS = 30;

type HP = { up: number; lid: number; tilt: number; back: number; side: number; mouth: number };
type Pose = { hL: P; hR: P; fL: P; fR: P; face: HP; headRot?: number; bob?: number };

const HAPPY: HP = { up: 0.2, lid: 0.05, tilt: 0, back: 0, side: 0, mouth: 5 };
const FOCUS: HP = { up: 0, lid: 0.25, tilt: 0, back: 0, side: 0.3, mouth: 3 };
const BLISS: HP = { up: 0, lid: 1, tilt: 0, back: 0, side: 0, mouth: 3 };

// ---------- позы (локальные координаты: центр головы (0,0), голова R=300) ----------
const walk = (ph: number, run = 0): Pose => {
  const s = Math.sin(ph), c = Math.cos(ph);
  return {
    fL: [-75 + s * 20 * run, 960 - Math.max(0, s) * (60 + run * 60)],
    fR: [75 - s * 20 * run, 960 - Math.max(0, -s) * (60 + run * 60)],
    hL: [-210, 600 - s * (50 + run * 60)],
    hR: [210, 600 + s * (50 + run * 60)],
    face: FOCUS,
    bob: Math.abs(c) * (10 + run * 20),
  };
};
const JUMP: Pose = { hL: [-440, -300], hR: [440, -300], fL: [-120, 840], fR: [120, 840], face: HAPPY };
const FLY: Pose = { hL: [-90, -560], hR: [90, -560], fL: [-35, 1010], fR: [35, 1010], face: HAPPY, headRot: -70 };
const FLOP: Pose = { hL: [-340, -260], hR: [340, -200], fL: [-130, 960], fR: [120, 980], face: BLISS, headRot: -80 };
const FRONT: Pose = { hL: [-560, -40], hR: [560, -40], fL: [-70, 820], fR: [70, 820], face: HAPPY };

const mixPose = (a: Pose, b: Pose, k: number): Pose => ({
  hL: mix(a.hL, b.hL, k),
  hR: mix(a.hR, b.hR, k),
  fL: mix(a.fL, b.fL, k),
  fR: mix(a.fR, b.fR, k),
  face: k < 0.5 ? a.face : b.face,
  headRot: (a.headRot ?? 0) + ((b.headRot ?? 0) - (a.headRot ?? 0)) * k,
  bob: (a.bob ?? 0) + ((b.bob ?? 0) - (a.bob ?? 0)) * k,
});

// колено/локоть: середина отрезка, сдвинутая наружу
const bend = (a: P, b: P, amt: number): P => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  return [mx + (-dy / len) * amt, my + (dx / len) * amt];
};

const Guy: React.FC<{ pose: Pose; legsBehind?: boolean }> = ({ pose, legsBehind }) => {
  const sh = 330, hip = 640;
  const SL: P = [-95, sh], SR: P = [95, sh], HL: P = [-55, hip], HR: P = [55, hip];
  const legs = (
    <>
      <Limb a={HL} b={bend(HL, pose.fL, 40)} c={pose.fL} w={18} />
      <Limb a={HR} b={bend(HR, pose.fR, -40)} c={pose.fR} w={18} />
      <ellipse cx={pose.fL[0] - 14} cy={pose.fL[1] + 6} rx={42} ry={22} fill={INK} />
      <ellipse cx={pose.fR[0] + 14} cy={pose.fR[1] + 6} rx={42} ry={22} fill={INK} />
    </>
  );
  return (
    <g transform={`translate(0 ${-(pose.bob ?? 0)})`}>
      {legs}
      <path d="M-100 200 C-120 380 -135 520 -130 600 Q-128 680 0 685 Q128 680 130 600 C135 520 120 380 100 200 Z" fill="url(#body)" stroke={INK} strokeWidth={LW} />
      {legsBehind ? null : null}
      <Limb a={SL} b={bend(SL, pose.hL, -50)} c={pose.hL} w={17} />
      <Limb a={SR} b={bend(SR, pose.hR, 50)} c={pose.hR} w={17} />
      <ellipse cx={pose.hL[0]} cy={pose.hL[1]} rx={30} ry={26} fill={INK} />
      <ellipse cx={pose.hR[0]} cy={pose.hR[1]} rx={30} ry={26} fill={INK} />
      <g transform={`rotate(${pose.headRot ?? 0})`}>
        <Head p={pose.face} blink={0} />
      </g>
    </g>
  );
};

// персонаж на экране: x,y — центр туловища, s — масштаб, rot — поворот всего тела
const Put: React.FC<{ x: number; y: number; s: number; rot?: number; pose: Pose; sy?: number }> = ({ x, y, s, rot = 0, pose, sy = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${s * sy}) translate(0 -420)`}>
    <Guy pose={pose} />
  </g>
);

const Shadow: React.FC<{ x: number; y: number; rx: number; o?: number }> = ({ x, y, rx, o = 0.3 }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.22} fill="#2a1a10" opacity={o} filter="url(#sh)" />
);

// линии скорости за летящим
const Whoosh: React.FC<{ x: number; y: number; dir: number; o: number }> = ({ x, y, dir, o }) => (
  <g opacity={o} stroke="#ffffff" strokeWidth={6} strokeLinecap="round">
    {[-60, 0, 60].map((dy, i) => (
      <line key={i} x1={x - dir * (120 + i * 30)} y1={y + dy} x2={x - dir * (320 + i * 50)} y2={y + dy} opacity={0.7} />
    ))}
  </g>
);

// ---------- полёт: дуга от a к b, потом лежит и пружинит ----------
function flight(sec: number, t0: number, t1: number, a: P, b: P, arc: number) {
  const k = cl(sec, t0, t1, 0, 1, Easing.in(Easing.quad));
  const x = a[0] + (b[0] - a[0]) * k;
  const y = a[1] + (b[1] - a[1]) * k - Math.sin(Math.PI * Math.min(1, k)) * arc;
  const after = sec - t1;
  const bounce = after > 0 ? Math.abs(Math.sin(after * 14)) * 40 * Math.exp(-after * 5) : 0;
  const squash = after > 0 ? 1 - 0.12 * Math.exp(-after * 8) : 1;
  return { x, y: y - bounce, landed: after > 0, k, squash, after };
}

const Bg: React.FC<{ src: string; z?: number; ox?: string }> = ({ src, z = 1, ox = "50% 50%" }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: ox }} />
);

export const BedShort: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  let scene: React.ReactNode = null;
  let bg = "santa/bed1.jpg";
  let z = 1, ox = "50% 50%";
  let shake = 0;

  if (sec < 2.4) {
    // 1) выходит из двери и разбегается вправо
    const k = cl(sec, 0, 1.6, 0, 1, Easing.inOut(Easing.quad));
    const run = cl(sec, 0.9, 1.6, 0, 1);
    const x = 300 + 370 * k + cl(sec, 1.6, 2.4, 0, 520, Easing.in(Easing.quad));
    const fy = 1345 + 330 * k; // где ступни на полу
    const s = 0.34 + 0.24 * k + cl(sec, 1.6, 2.4, 0, 0.1);
    const jump = cl(sec, 1.8, 2.4, 0, 1);
    let pose = walk(sec * (7 + run * 6), run);
    pose = mixPose(pose, JUMP, jump);
    const air = Math.sin(Math.PI * jump) * 220;
    // центр туловища ≈ на 960-420=540 ед. выше ступней
    scene = (
      <>
        <Shadow x={x} y={fy + 10} rx={130 * s * (1 - jump * 0.4)} />
        <Put x={x} y={fy - 540 * s - air} s={s} pose={pose} rot={jump * 25} />
      </>
    );
  } else if (sec < 3.3) {
    // 2) вид сбоку: бежит по полу за кроватью, у двери — разгоняется
    bg = "santa/bed2.jpg";
    const k = cl(sec, 2.4, 3.3, 0, 1, Easing.linear);
    const x = 980 - k * 1000;
    const fy = 1238;
    const s = 0.3;
    scene = (
      <>
        <Shadow x={x} y={fy + 6} rx={120 * s} />
        <Put x={x} y={fy - 540 * s} s={s} pose={walk(sec * 16, 1)} rot={-8} />
      </>
    );
  } else if (sec < 4.5) {
    // 3) вид сбоку: летит над кроватью и плюхается на неё
    bg = "santa/bed2.jpg";
    const fl = flight(sec, 3.3, 3.95, [-350, 1000], [640, 1470], 160);
    const pose = fl.landed ? FLOP : mixPose(JUMP, FLY, cl(sec, 3.3, 3.5, 0, 1));
    scene = (
      <>
        {fl.landed ? <Shadow x={fl.x} y={1500} rx={330} o={0.35} /> : null}
        {!fl.landed ? <Whoosh x={fl.x - 200} y={fl.y} dir={1} o={0.6} /> : null}
        <Put x={fl.x} y={fl.y} s={0.62} rot={90} pose={pose} sy={fl.squash} />
      </>
    );
    shake = fl.landed ? 14 * Math.exp(-fl.after * 8) : 0;
  } else if (sec < 5.35) {
    // 4) у изголовья: стоит на кровати и прыгает на ней, как на батуте
    bg = "santa/bed4.jpg";
    const t = sec - 4.5;
    const hop = Math.abs(Math.sin(t * Math.PI * 2.35));
    const s = 0.42;
    const fy = 1330; // ступни на одеяле
    const top = hop > 0.6 ? (hop - 0.6) / 0.4 : 0;
    const pose = mixPose(walk(0, 0), JUMP, Math.min(1, hop * 1.4));
    const squash = hop < 0.12 ? 0.92 : 1;
    scene = (
      <>
        <Shadow x={540} y={fy + 8} rx={150 * s * (1 - hop * 0.5)} o={0.35 * (1 - hop * 0.5)} />
        <Put x={540} y={fy - 540 * s - hop * 260} s={s} pose={{ ...pose, face: HAPPY }} sy={squash} rot={top * 6} />
      </>
    );
  } else if (sec < 6.35) {
    // 5) общий план с окном: влетает слева и падает на кровать
    bg = "santa/bed3.jpg";
    const fl = flight(sec, 5.35, 5.95, [-350, 1050], [470, 1560], 170);
    const pose = fl.landed ? FLOP : FLY;
    scene = (
      <>
        {fl.landed ? <Shadow x={fl.x} y={1590} rx={300} o={0.35} /> : null}
        {!fl.landed ? <Whoosh x={fl.x - 200} y={fl.y} dir={1} o={0.6} /> : null}
        <Put x={fl.x} y={fl.y} s={0.56} rot={90} pose={pose} sy={fl.squash} />
      </>
    );
    shake = fl.landed ? 14 * Math.exp(-fl.after * 8) : 0;
  } else if (sec < 7.35) {
    // 6) вид от изножья: влетает слева, плюхается на середину кровати
    bg = "santa/bed4.jpg";
    const fl = flight(sec, 6.35, 6.9, [-320, 950], [520, 1290], 150);
    const pose = fl.landed ? FLOP : FLY;
    scene = (
      <>
        {fl.landed ? <Shadow x={fl.x} y={1310} rx={250} o={0.35} /> : null}
        {!fl.landed ? <Whoosh x={fl.x - 180} y={fl.y} dir={1} o={0.6} /> : null}
        <Put x={fl.x} y={fl.y} s={0.46} rot={90} pose={pose} sy={fl.squash} />
      </>
    );
    shake = fl.landed ? 12 * Math.exp(-fl.after * 8) : 0;
  } else {
    // 7) летит прямо в камеру и падает на кровать перед ней
    bg = "santa/bed3.jpg";
    const k = cl(sec, 7.35, 8.25, 0, 1, Easing.in(Easing.cubic));
    const s = 0.25 + k * 2.2;
    scene = <Put x={560 - k * 20} y={1050 + k * 700} s={s} pose={FRONT} />;
    shake = sec > 8.1 ? 18 : 0;
  }

  const sx = shake ? Math.sin(f * 2.3) * shake : 0;
  const sy2 = shake ? Math.cos(f * 1.9) * shake : 0;
  const flash = cl(sec, 8.2, 8.45, 0, 0.85, Easing.linear);

  return (
    <AbsoluteFill style={{ background: "#ddd" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy2}px) scale(1.04)` }}>
        <Bg src={bg} z={z} ox={ox} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="body" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#eeeeec" />
              <stop offset="0.6" stopColor="#dededc" />
              <stop offset="1" stopColor="#a6a6aa" />
            </linearGradient>
            <filter id="sh" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          {scene}
        </svg>
        <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div
          style={{
            marginTop: 300,
            width: 900,
            textAlign: "center",
            fontFamily: "Inter, 'DejaVu Sans', sans-serif",
            fontWeight: 600,
            fontSize: 46,
            lineHeight: 1.2,
            color: "#fff",
            WebkitTextStroke: "2px #000",
            paintOrder: "stroke fill",
            textShadow: "0 2px 4px rgba(0,0,0,0.5)",
          }}
        >
          Не могу поверить, что идти спать,
          <br />
          когда то было наказанием
        </div>
      </AbsoluteFill>
      <Audio src={staticFile("santa/bed_song.m4a")} />
    </AbsoluteFill>
  );
};
