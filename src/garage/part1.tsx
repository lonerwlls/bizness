// «Дедушкин гараж», часть 1 (0–15,5 с): ворота → свет → запахи гаража → брезент → «Вырастешь — твой будет».
// Один непрерывный «съёмочный» план: камера ездит по гаражу (наезды, пролёты с размытием), без склеек.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { Fonts } from "../alone/warm";
import { GrandpaBody, BoyBody, Figure, GRANDPA_FOOT, BOY_FOOT, toUnits } from "../charstyle/Bodies";
import { WT, L, R, clamp, Subs, Hud, Grade, StageLight, blinkAt, talk, FPS } from "./common";
import { PropDefs, Car, Tarp, GarageBack, Outside, GateLeaf, Bulb, STAGE_W, FLOOR, GATE, SWITCH, BULB } from "./props";

export const P1_END = Math.round(15.5 * FPS);
const GS = 0.12, BS = 0.108;
const CAR_X = 1500;

// ---------- камера: ключевые точки [кадр, cx, cy, zoom] ----------
const KEYS: [number, number, number, number][] = [
  [0, 600, 1150, 1.12], [150, 650, 1130, 1.22], [178, 880, 1080, 1.32], [202, 880, 1080, 1.34],
  [214, 3420, 1090, 1.25], [288, 3240, 1100, 1.3], [300, 2060, 1240, 0.62], [362, 2040, 1240, 0.66],
  [388, 1400, 1180, 1.32], [P1_END, 1400, 1170, 1.42],
];
const cam = (f: number) => {
  let i = 0;
  while (i < KEYS.length - 2 && f > KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = interpolate(f, [a[0], b[0]], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return { cx: a[1] + (b[1] - a[1]) * t, cy: a[2] + (b[2] - a[2]) * t, z: a[3] + (b[3] - a[3]) * t };
};

const SFX: { at: number; src: string; vol: number; from?: number }[] = [
  { at: 8, src: "keys_02.ogg", vol: 0.45 }, { at: 20, src: "keys_05.ogg", vol: 0.35 }, { at: 32, src: "lock_open_01.ogg", vol: 0.6 },
  { at: 64, src: "wood_squeak_01.ogg", vol: 0.45 }, { at: 66, src: "old_elevator_door.mp3", vol: 0.42 },
  { at: 187, src: "lightclunk1.wav", vol: 0.9 },
  { at: 296, src: "tarp.wav", vol: 0.55 },
  { at: 368, src: "cloth_soft.wav", vol: 0.3 },
];

export const GaragePart1: React.FC = () => {
  const f = useCurrentFrame();
  const { cx, cy, z } = cam(f);
  const prev = cam(f - 1);
  const speed = Math.hypot(cx - prev.cx, cy - prev.cy) * z;
  const blur = Math.min(26, speed / 9);

  // ворота: замок (лёгкий стук створки), потом правая створка открывается наружу
  const open = L(f, 66, 96, 0, 1, Easing.inOut(Easing.quad));
  const rattle = f >= 32 && f < 40 ? Math.sin((f - 32) * 2.5) * 3 * (1 - (f - 32) / 8) : 0;
  // лампочка: щелчок, две вспышки и горит
  const on = f < 188 ? 0 : f < 190 ? 1 : f < 192 ? 0.3 : 1;
  const lit = f >= 188 ? 1 : 0;

  // ---------- фаза А: у ворот ----------
  const phaseA = f < 207;
  const gx = phaseA ? 900 : 1430, bx = phaseA ? 650 : 1300;
  const edge = 600 + open * 0.88 * 400;
  const gRest: [number, number] = [140, 3420], gRestR: [number, number] = [940, 3420];
  let gHandL: [number, number] | undefined, gHandR: [number, number] | undefined;
  let gripL = 0, gripR = 0;
  if (phaseA) {
    // левая рука на створке, пока та открывается, потом опускается
    const on1 = L(f, 52, 64), off1 = L(f, 100, 116);
    if (on1 > 0 && off1 < 1) {
      const tgt = toUnits(Math.max(edge, 760), 1170, gx, FLOOR, GS, GRANDPA_FOOT);
      const k = on1 * (1 - off1);
      gHandL = [gRest[0] + (tgt[0] - gRest[0]) * k, gRest[1] + (tgt[1] - gRest[1]) * k];
      gripL = 0.6 * k;
    }
    // правая рука к выключателю, щелчок, назад
    const on2 = L(f, 172, 186), off2 = L(f, 192, 206);
    if (on2 > 0) {
      const tgt = toUnits(SWITCH.x - 6, SWITCH.y + 10, gx, FLOOR, GS, GRANDPA_FOOT);
      const k = on2 * (1 - off2);
      gHandR = [gRestR[0] + (tgt[0] - gRestR[0]) * k, gRestR[1] + (tgt[1] - gRestR[1]) * k];
      gripR = 0.3 * k;
    }
  } else {
    // брезент: рука на углу брезента, тянет к себе и отпускает
    const q = L(f, 300, 326, 0, 1, Easing.in(Easing.quad));
    const back = L(f, 328, 346);
    const a = toUnits(CAR_X + 60, FLOOR - 330, gx, FLOOR, GS, GRANDPA_FOOT), b = toUnits(CAR_X - 40, FLOOR - 250, gx, FLOOR, GS, GRANDPA_FOOT);
    const grab = L(f, 270, 290);
    if (f < 328) {
      const hp: [number, number] = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
      gHandR = [gRestR[0] + (hp[0] - gRestR[0]) * grab, gRestR[1] + (hp[1] - gRestR[1]) * grab];
      gripR = 0.7 * grab;
    } else if (back < 1) {
      gHandR = [b[0] + (gRestR[0] - b[0]) * back, b[1] + (gRestR[1] - b[1]) * back];
    }
    // рука ложится внуку на плечо — одно движение, и остаётся
    const sh = L(f, 368, 388);
    if (sh > 0) {
      const tgt = toUnits(bx + (840 - 540) * BS, FLOOR - (BOY_FOOT - 1850) * BS, gx, FLOOR, GS, GRANDPA_FOOT);
      gHandL = [gRest[0] + (tgt[0] - gRest[0]) * sh, gRest[1] + (tgt[1] - gRest[1]) * sh - Math.sin(sh * Math.PI) * 120];
      gripL = 0.45 * sh;
    }
  }
  const q = L(f, 300, 326, 0, 1, Easing.in(Easing.quad));
  const tarpQ = f >= 326 ? 1 : q;
  const gLook = phaseA ? (f < 170 ? -0.5 : 0.4) : f < 296 ? 0.5 : f < 366 ? 0.6 : -0.6;
  const gTalk = f >= WT(25) && f < WT(27) + 16;
  const bLook = phaseA ? (f < 100 ? 0.4 : 0.1) : f < 330 ? 0.5 : f < 380 ? 0.6 : 0.6;
  const bSmile = f < 330 ? 0.2 : interpolate(f, [330, 350], [0.2, 0.85], clamp);
  const bMouth = f > 334 && f < 346 ? 0.5 : 0; // «ого» — коротко приоткрыл рот

  // пыль после брезента: одно облако, растёт и оседает
  const dustA = interpolate(f, [318, 330, 380], [0, 0.5, 0], clamp);
  const dustR = interpolate(f, [318, 380], [60, 420], clamp);

  const grandpa = (
    <>
      <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}><ellipse cx={gx} cy={FLOOR + 4} rx={90} ry={14} fill="#000" opacity={0.55} filter="url(#gs4)" /></svg>
      <Figure x={gx} y={FLOOR} s={GS} footY={GRANDPA_FOOT}>
        <GrandpaBody u="gd" frame={f} handL={gHandL} handR={gHandR} gripL={gripL} gripR={gripR} look={gLook} smile={gTalk ? 0.6 : 0.5} mouth={talk(f, gTalk, 0.5)} blink={blinkAt(f, [40, 140, 250, 352, 430])} />
      </Figure>
    </>
  );
  const boy = (
    <>
      <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}><ellipse cx={bx} cy={FLOOR + 4} rx={60} ry={10} fill="#000" opacity={0.55} filter="url(#gs4)" /></svg>
      <Figure x={bx} y={FLOOR} s={BS} footY={BOY_FOOT}>
        <BoyBody u="bd" frame={f} look={bLook} smile={bSmile} mouth={bMouth} blink={blinkAt(f, [70, 200, 300, 410])} />
      </Figure>
    </>
  );

  return (
    <AbsoluteFill style={{ background: "#0a0806" }}>
      <Fonts />
      <AbsoluteFill style={{ filter: `contrast(1.08) saturate(0.92) blur(${blur.toFixed(1)}px)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: STAGE_W, height: 2000, transformOrigin: "0 0", transform: `translate(${540 - cx * z}px, ${960 - cy * z}px) scale(${z})` }}>
          <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
            <PropDefs />
            <GarageBack f={f} />
            <Outside f={f} />
          </svg>
          {phaseA && <>{boy}{grandpa}</>}
          <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
            <GateLeaf side="L" open={0} rattle={rattle * 0.5} />
            <GateLeaf side="R" open={open} rattle={rattle} />
            {/* свет щелями, пока ворота закрыты */}
            {open < 0.05 && <g opacity={0.9}>
              <rect x={597} y={GATE.y0 + 10} width={6} height={FLOOR - GATE.y0 - 20} fill="#ffc070" filter="url(#gs4)" />
              <rect x={GATE.x0} y={FLOOR - 8} width={GATE.x1 - GATE.x0} height={8} fill="#ffc070" filter="url(#gs4)" />
            </g>}
            {/* луч из открытых ворот на полу */}
            <path d={`M ${GATE.x0 + 400},${FLOOR} L ${GATE.x1},${FLOOR} L ${GATE.x1 + 500},2000 L ${GATE.x0 + 200},2000 Z`} fill="#ffb060" opacity={open * (lit ? 0.12 : 0.28)} filter="url(#gs10)" />
            {Array.from({ length: 30 }).map((_, i) => {
              const x = 620 + R("dx" + i) * 420 + Math.sin(f / 30 + i) * 20, y = 900 + ((R("dy" + i) * 700 - f * (0.4 + R("dv" + i) * 0.6) + 7000) % 700);
              return <circle key={i} cx={x} cy={y} r={2 + R("dr" + i) * 3} fill="#ffe8c0" opacity={open * (0.25 + 0.4 * R("do" + i))} />;
            })}
            <Car x={CAR_X} dust={0.6} />
            <Tarp x={CAR_X} q={tarpQ} />
            {dustA > 0 && [0, 1, 2, 3, 4].map((k) => <circle key={k} cx={CAR_X + 300 + k * 260} cy={FLOOR - 420 - (k % 2) * 80} r={dustR * (0.7 + (k % 3) * 0.2)} fill="#d8ccb0" opacity={dustA * 0.5} filter="url(#gs24)" />)}
            <Bulb on={on} />
          </svg>
          {!phaseA && <>{boy}{grandpa}</>}
          <StageLight w={STAGE_W} h={2000}
            hole={lit ? { x: BULB.x, y: 900, r: 2500 } : { x: 600, y: 1150, r: 500 + open * 900 }}
            dark={lit ? 0.5 : 0.86 - open * 0.08}
            warm={[...(lit ? [{ x: BULB.x, y: BULB.y + 100, r: 1500, o: 0.32 }] : []), { x: 600, y: 1250, r: 300 + open * 600, o: 0.15 + open * 0.3 }]}
            cold={[{ x: 3500, y: 800, r: 900, o: 0.06 }]} />
        </div>
      </AbsoluteFill>
      <Grade f={f} />
      <Hud f={f} year="1998" place="ГАРАЖ ДЕДА" start={18 * 3600 + 40 * 60 + 12} />
      <Subs f={f} end={P1_END - 4} />
      <Audio src={staticFile("garage/voice.mp3")} endAt={P1_END} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.at} layout="none">
          <Audio src={staticFile(`garage/sfx/${s.src}`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
