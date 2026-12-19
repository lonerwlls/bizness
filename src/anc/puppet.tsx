// «Кукла» из картинки нейросети: части тела — отдельные png, двигаем их как перекладку.
// Координаты частей — пиксели исходной картинки (768×1376). Начало — между ступнями (384, 1290).
import React from "react";
import { staticFile } from "remotion";
import { FaceP, FACES, blinkAt, noise } from "./anim";
import { ikArm, Pose, INK } from "./caveman";
import { RIG_GOSHA, RIG_KID, MOUTHS } from "./rig_data";

type Box = number[];
type RigT = { name: string; parts: Record<string, Box>; skin: number[]; mouth_anchor: number[];
  foot: [number, number]; neck: [number, number]; shL: [number, number]; shR: [number, number];
  elL: [number, number]; elR: [number, number]; hdL: [number, number]; hdR: [number, number];
  hipL: [number, number]; hipR: [number, number]; eyeL: [number, number]; eyeR: [number, number]; height: number; m0?: [number, number] };

export const GOSHA: RigT = {
  name: "gosha", parts: RIG_GOSHA.parts as any, skin: RIG_GOSHA.skin, mouth_anchor: RIG_GOSHA.mouth_anchor,
  foot: [384, 1290], neck: [384, 636], shL: [258, 712], shR: [510, 716], elL: [192, 852], elR: [578, 852],
  hdL: [165, 1000], hdR: [605, 1000], hipL: [300, 1010], hipR: [468, 1010], eyeL: [299, 451], eyeR: [470, 451], height: 1205,
};
export const KID: RigT = {
  name: "kid", parts: RIG_KID.parts as any, skin: RIG_KID.skin, mouth_anchor: RIG_KID.mouth_anchor,
  foot: [384, 1288], neck: [384, 630], shL: [270, 722], shR: [500, 722], elL: [190, 850], elR: [580, 850],
  hdL: [160, 1000], hdR: [610, 1000], hipL: [300, 1000], hipR: [468, 1000], eyeL: [298, 458], eyeR: [471, 458], height: 1255,
  m0: [0.9, 0.55],
};
export const puppetUrls = (r: RigT) => [...Object.keys(r.parts).map(k => staticFile(`anc/rig/${r.name}/${k}.png`)), ...Object.keys(MOUTHS).map(k => staticFile(`anc/rig/mouths/${k}.png`))];

const Part: React.FC<{ r: RigT; k: string; op?: number }> = ({ r, k, op = 1 }) => {
  const b = r.parts[k];
  return <image href={staticFile(`anc/rig/${r.name}/${k}.png`)} x={b[0]} y={b[1]} width={b[2] - b[0]} height={b[3] - b[1]} opacity={op} />;
};
// рты: подпись (улыбка, открытость, дрожь)
const MS: [string, number, number, number][] = [
  ["mouth0", 0.4, 0, 0], ["line", -0.05, 0, 0], ["open", 1, 0.45, 0], ["wide", 1, 0.9, 0],
  ["o", 0, 0.3, 0], ["O", 0, 0.75, 0], ["sad", -0.9, 0, 0], ["wavy", -0.3, 0.1, 1], ["grit", -0.4, 0.05, 0],
];
const ang = (a: [number, number], b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const D = 57.2958;

export const Puppet: React.FC<{
  x: number; y: number; s?: number; f: number; rig?: RigT; face?: FaceP; pose?: Pose; gaze?: number; flip?: boolean;
  blinkOff?: number; shadow?: boolean; talk?: number; still?: boolean; chew?: number;
  holdR?: React.ReactNode; holdL?: React.ReactNode;
}> = ({ x, y, s = 1, f, rig = GOSHA, face = FACES.neutral, pose = {}, gaze = 0, flip, blinkOff = 0, shadow = true, talk = 0, still, chew = 0, holdR, holdL }) => {
  const r = rig;
  const K = 330 / r.height * s; // s=1 → рост ≈ 330 px, как у прежних персонажей
  const seed = blinkOff, t = f / 30, idle = still ? 0 : 1;
  const w = pose.walk, st = w !== undefined ? (pose.stride ?? 1) : 0;
  const breath = Math.sin(f / 18) * 4;
  const cr = pose.crouch ?? 0, fs = pose.fs ?? 0;
  const bob = (w !== undefined ? -Math.abs(Math.cos(w)) * 22 * st : 0) + (pose.bob ?? 0) * 3;
  // насколько опускается корпус (присед/сидит): ноги укорачиваются
  const drop = cr * 190 + fs * 260;
  const bodyY = bob + drop;
  const tiltN = noise(t * 0.4, seed + 4) * 2.2 * idle + (pose.tilt ?? 0) * D;
  const swayX = noise(t * 0.3, seed + 2) * 8 * idle;
  const lean = (pose.lean ?? 0) * D * 0.5;
  // ноги
  const leg = (side: number) => {
    const k = side < 0 ? "leg_l" : "leg_r";
    const hip = side < 0 ? r.hipL : r.hipR;
    const p = w !== undefined ? w + (side > 0 ? Math.PI : 0) : 0;
    const lift = w !== undefined ? Math.max(0, Math.sin(p)) * 46 * st : 0;
    const sw = w !== undefined ? Math.sin(p) * 5 * st : 0;
    const legLen = r.foot[1] - hip[1];
    const sy = Math.max(0.25, (legLen - drop * 0.92 - lift) / legLen);
    const sx = 1 + cr * 0.18 + fs * 0.1;
    return <g key={k} transform={`translate(${hip[0] + side * cr * 26} ${r.foot[1]}) rotate(${sw * side}) scale(${sx} ${sy}) translate(${-hip[0]} ${-r.foot[1]})`}><Part r={r} k={k} /></g>;
  };
  // руки: две кости, IK к цели (цели — в пикселях картинки относительно ступней)
  const arm = (side: number, hold?: React.ReactNode) => {
    const L = side < 0;
    const sh = L ? r.shL : r.shR, el = L ? r.elL : r.elR, hd = L ? r.hdL : r.hdR;
    const l1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]), l2 = Math.hypot(hd[0] - el[0], hd[1] - el[1]);
    const a10 = ang(sh, el), a20 = ang(el, hd) - a10;
    let a1 = a10 + Math.sin(f / 18 + side) * 0.03 * idle, a2 = a20;
    if (w !== undefined) { const p = w + (side > 0 ? 0 : Math.PI); a1 = a10 + Math.sin(p) * 0.22 * st; a2 = a20 + side * 0.1 * st; }
    const ex = L ? pose.armL : pose.armR;
    if (ex) { a1 = a10 + ex[0] * (L ? -1 : 1); a2 = a20 + ex[1] * (L ? -1 : 1); }
    const tg = L ? pose.handL : pose.handR;
    if (tg) { const ik = ikArm(sh[0], sh[1], r.foot[0] + tg[0], r.foot[1] + tg[1] - bodyY, l1, l2); a1 = ik[0]; a2 = ik[1]; }
    const th1 = -(a1 - a10) * D, th2 = -(a2 - a20) * D;
    const ku = L ? "arm_l_up" : "arm_r_up", kl = L ? "arm_l_lo" : "arm_r_lo";
    return <g key={ku} transform={`rotate(${th1} ${sh[0]} ${sh[1]})`}>
      <Part r={r} k={ku} />
      <g transform={`rotate(${th2} ${el[0]} ${el[1]})`}>
        <Part r={r} k={kl} />
        {hold && <g transform={`translate(${hd[0]} ${hd[1]})`}>{hold}</g>}
      </g>
    </g>;
  };
  // лицо
  const fp0 = face;
  const fp = chew ? { ...fp0, mOpen: fp0.mOpen * (1 - chew) + chew * (0.1 + 0.3 * (0.5 + 0.5 * Math.sin(f * 0.45))) } : fp0;
  const blink = fp.open < 0.2 ? 0 : blinkAt(f, seed);
  const open = Math.max(0, fp.open * (1 - blink));
  const gx = (gaze + noise(t * 0.6, seed) * 0.3 * idle) * 5;
  const eye = (side: number) => {
    const k = side < 0 ? "eye_l" : "eye_r", c = side < 0 ? r.eyeL : r.eyeR;
    const sc = 1 + fp.big * 0.14;
    const sy = Math.max(0.04, Math.min(1.05, open)) * sc;
    const showE = (1 - fp.arc) > 0.02 && open > 0.08;
    return <g key={k}>
      {showE && <g opacity={1 - fp.arc} transform={`translate(${c[0] + gx} ${c[1]}) scale(${sc} ${sy}) translate(${-c[0]} ${-c[1]})`}><Part r={r} k={k} /></g>}
      {open <= 0.08 && fp.arc < 0.5 && <path d={`M ${c[0] - 40} ${c[1] + 4} Q ${c[0]} ${c[1] + 26} ${c[0] + 40} ${c[1] + 4}`} stroke="#3a1d10" strokeWidth={9} fill="none" strokeLinecap="round" />}
      {fp.arc > 0.02 && <path d={`M ${c[0] - 40} ${c[1] + 14} Q ${c[0]} ${c[1] - 30 * fp.arc} ${c[0] + 40} ${c[1] + 14}`} stroke="#3a1d10" strokeWidth={10} fill="none" strokeLinecap="round" opacity={fp.arc} />}
    </g>;
  };
  const brow = (side: number) => {
    const k = side < 0 ? "brow_l" : "brow_r", b = r.parts[k];
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    const dy = -fp.browY * 18 - fp.big * 8, rot = fp.browA * 15 * (side < 0 ? 1 : -1);
    return <g key={k} transform={`translate(0 ${dy}) rotate(${rot} ${cx} ${cy})`}><Part r={r} k={k} /></g>;
  };
  // рот: смесь ближайших спрайтов
  const mo = Math.min(1, fp.mOpen + talk);
  const grit = fp.browA > 0.5 && fp.curve < 0 ? 1 : 0;
  const m0 = r.m0 ?? [0.4, 0];
  const ds = MS.map(([k, c, o, wv]) => (k === "mouth0" ? [k, m0[0], m0[1], 0] : [k, c, o, wv]) as [string, number, number, number]).map(([k, c, o, wv]) => {
    let d = Math.abs(fp.curve - c) * 0.8 + Math.abs(mo - o) * 1.6 + Math.abs(fp.wavy - wv) * 2;
    if (k === "grit") d += (1 - grit) * 2; else if (grit && k !== "grit") d += 0.6;
    return { k, d };
  }).sort((a, b) => a.d - b.d);
  const w0 = Math.exp(-ds[0].d / 0.03), w1 = Math.exp(-ds[1].d / 0.03), wt = w0 + w1;
  const [ax, ay] = r.mouth_anchor;
  const mouthImg = (k: string, op: number) => {
    if (op < 0.02) return null;
    if (k === "mouth0") return <Part key={k} r={r} k="mouth0" op={op} />;
    const [mw, mh] = MOUTHS[k];
    const top = mh < 30 ? ay - mh / 2 : ay - 16;
    return <image key={k} href={staticFile(`anc/rig/mouths/${k}.png`)} x={ax - mw / 2} y={top} width={mw} height={mh} opacity={op} />;
  };
  const neck = r.neck;
  const head = <g transform={`rotate(${tiltN} ${neck[0]} ${neck[1]})`}>
    <Part r={r} k="head" />
    {brow(-1)}{brow(1)}
    {eye(-1)}{eye(1)}
    {mouthImg(ds[0].k, w0 / wt)}{mouthImg(ds[1].k, w1 / wt)}
  </g>;
  const [fx, fy] = r.foot;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * K} ${K}) translate(${-fx} ${-fy})`}>
      {shadow && <ellipse cx={fx} cy={fy} rx={230} ry={36} fill="#000" opacity={0.16} />}
      <g transform={`translate(${swayX} 0)`}>
        {leg(-1)}{leg(1)}
        <g transform={`translate(0 ${bodyY + breath * 0.3}) rotate(${lean} ${fx} ${r.hipL[1]})`}>
          <Part r={r} k="torso" />
          {arm(-1, holdL)}{arm(1, holdR)}
          <g transform={`translate(0 ${breath * 0.2})`}>{head}</g>
        </g>
      </g>
    </g>
  );
};
export { INK };
