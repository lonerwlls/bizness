// «Дедушкин гараж» — все сцены внутри гаража одним «съёмочным павильоном».
// g — кадр всего ролика. Камера ездит по ключевым точкам (наезды, пролёты с размытием).
import React from "react";
import { AbsoluteFill, interpolate, Easing } from "remotion";
import { GrandpaBody, BoyBody, Figure, GRANDPA_FOOT, BOY_FOOT, toUnits } from "../charstyle/Bodies";
import { WT, L, R, clamp, StageLight, blinkAt, talk } from "./common";
import { PropDefs, Car, Tarp, GarageBack, Outside, GateLeaf, Bulb, Engine, Exhaust, Calendar, Stool, Crate, CapProp, OldPhone, PistonBox, Mood, STAGE_W, FLOOR, GATE, SWITCH, BULB, CAL, STOOL_H, CRATE_H } from "./props";

const GS = 0.12, BS = 0.108;
export const CAR_X = 1500;
const P1 = Math.round(15.5 * 30); // 465
// важные кадры по словам
const T = {
  only: WT(28), years: WT(32), summer: WT(35), summer2: WT(37) - 2, summer3: WT(40) - 2, keys: WT(41), swear: WT(44), learn: WT(48), karb2: WT(51),
  teen: WT(52), friends: WT(54), stop: WT(59), call: WT(65), pistons: WT(67), never: WT(70),
  dead: WT(82), arrive: WT(85), open: WT(87), carShow: WT(95), clean: WT(98), painted: WT(99), note: WT(100), openG: WT(92), turn: WT(108), start: WT(111), call2: WT(117),
};
export { T };

// ---------- камера ----------
const KEYS: [number, number, number, number][] = [
  [0, 600, 1150, 1.12], [150, 650, 1130, 1.22], [178, 880, 1080, 1.32], [202, 880, 1080, 1.34],
  [214, 3420, 1090, 1.25], [288, 3240, 1100, 1.3], [300, 2060, 1240, 0.62], [362, 2040, 1240, 0.66],
  [388, 1400, 1180, 1.32], [P1, 1400, 1170, 1.42],
  // часть 2: окно машины → календарь → капот → ключи → ругается → лицо мальчика
  [P1 + 12, CAR_X + 690, 1110, 1.3], [T.years - 6, CAR_X + 690, 1120, 1.36],
  [T.years + 6, CAL.x, CAL.y + 20, 1.9], [T.summer - 4, CAL.x, CAL.y + 30, 2.0],
  [T.summer + 2, 1620, 1200, 1.05], [T.keys - 4, 1620, 1190, 1.12],
  [T.keys + 8, 1600, 1140, 1.6], [T.swear - 2, 1600, 1140, 1.66],
  [T.swear + 6, 1600, 1130, 1.42], [T.learn - 2, 1600, 1130, 1.46],
  [T.learn + 14, 1700, 1500 - (BOY_FOOT - 980) * 0.12 - CRATE_H + 30, 3.0], [T.teen - 2, 1700, 1500 - (BOY_FOOT - 980) * 0.12 - CRATE_H + 30, 3.2],
  // часть 3: подростки в воротах → уходит → дед один → звонит
  [T.teen, 1080, 1170, 0.8], [T.stop - 2, 1020, 1170, 0.86], [T.stop + 30, 1020, 1170, 0.9],
  [T.stop + 34, 1200, 1250, 1.0], [T.call, 1200, 1240, 1.1], [T.never - 8, 1230, 1190, 1.75],
];
// часть 4 — отдельные куски (между ними — кадры от первого лица)
const KEYS4: [number, number, number, number][] = [
  [T.dead - 2, 1200, 1320, 1.3], [T.arrive, 1200, 1320, 1.5],
  [T.open - 2, 600, 1150, 1.12], [T.carShow - 30, 650, 1150, 1.22],
  [T.carShow + 2, 2060, 1240, 0.62], [T.painted - 4, 2040, 1240, 0.66], [T.painted + 8, 2300, 1120, 1.7], [T.note, 2330, 1120, 1.8],
  [T.start - 4, 1700, 1240, 0.72], [T.call2 - 6, 1600, 1250, 0.78], [T.call2 + 40, 1170, 1330, 1.7], [2100, 1170, 1340, 1.9],
];
const camAt = (keys: [number, number, number, number][], f: number) => {
  let i = 0;
  while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1];
  const t = interpolate(f, [a[0], b[0]], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return { cx: a[1] + (b[1] - a[1]) * t, cy: a[2] + (b[2] - a[2]) * t, z: a[3] + (b[3] - a[3]) * t };
};
const cam = (g: number) => (g < T.dead - 10 ? camAt(KEYS, g) : camAt(KEYS4, g));

const lerp2 = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const gRest: [number, number] = [140, 3420], gRestR: [number, number] = [940, 3420];

type Actor = React.ReactNode;

export const StageView: React.FC<{ g: number }> = ({ g }) => {
  const { cx, cy, z } = cam(g);
  const prev = cam(g - 1);
  const speed = Math.hypot(cx - prev.cx, cy - prev.cy) * z;
  const blur = Math.min(26, speed / 9);
  const part = g < P1 ? 1 : g < T.teen ? 2 : g < T.dead - 10 ? 3 : 4;

  // ---------- состояние мира ----------
  let mood: Mood = "sunset";
  let open = 1, rattle = 0, bulb = 1, tarpQ = -1, carDust = 0.6, rust = 0, glass = 1, hood = 0, carDy = 0, lights = 0, gleam = -1;
  let year = 1998, calFlip = 0, engineSmoke = 0, exhaustT = -1, exhaustDark = false;
  let shine = 0;
  const actorsBack: Actor[] = []; // снаружи, за воротами (обрезаются проёмом)
  const actorsFront: Actor[] = [];
  const extras: React.ReactNode[] = [];
  let driver: { sigh: boolean } | undefined;
  let boyHold: { at: [number, number]; x: number; s: number; feet: number; node: React.ReactNode } | undefined;

  const grandpa = (key: string, x: number, props: Partial<React.ComponentProps<typeof GrandpaBody>>, lean = 0, feetY = FLOOR, shadow = true) => (
    <React.Fragment key={key}>
      {shadow && <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}><ellipse cx={x} cy={feetY + 4} rx={90} ry={14} fill="#000" opacity={0.55} filter="url(#gs4)" /></svg>}
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${x}px ${feetY}px`, transform: `rotate(${lean}deg)` }}>
        <Figure x={x} y={feetY} s={GS} footY={GRANDPA_FOOT}>
          <GrandpaBody u={"gd" + key} frame={g} {...props} />
        </Figure>
      </div>
    </React.Fragment>
  );
  const boy = (key: string, x: number, s: number, props: Partial<React.ComponentProps<typeof BoyBody>>, feetY = FLOOR, dy = 0) => (
    <React.Fragment key={key}>
      {!props.silhouette && <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}><ellipse cx={x} cy={feetY + 4} rx={60} ry={10} fill="#000" opacity={0.55} filter="url(#gs4)" /></svg>}
      <Figure x={x} y={feetY + dy} s={s} footY={BOY_FOOT}>
        <BoyBody u={"bd" + key} frame={g} {...props} />
      </Figure>
    </React.Fragment>
  );

  if (part === 1) {
    // ===== часть 1 (как в одобренной первой части) =====
    open = L(g, 66, 96, 0, 1, Easing.inOut(Easing.quad));
    rattle = g >= 32 && g < 40 ? Math.sin((g - 32) * 2.5) * 3 * (1 - (g - 32) / 8) : 0;
    bulb = g < 188 ? 0 : g < 190 ? 1 : g < 192 ? 0.3 : 1;
    const phaseA = g < 207;
    const gx = phaseA ? 900 : 1430, bx = phaseA ? 650 : 1300;
    const edge = 600 + open * 0.88 * 400;
    let gHandL: [number, number] | undefined, gHandR: [number, number] | undefined;
    let gripL = 0, gripR = 0;
    if (phaseA) {
      const on1 = L(g, 52, 64), off1 = L(g, 100, 116);
      if (on1 > 0 && off1 < 1) { const tgt = toUnits(Math.max(edge, 760), 1170, gx, FLOOR, GS, GRANDPA_FOOT); const k = on1 * (1 - off1); gHandL = lerp2(gRest, tgt, k); gripL = 0.6 * k; }
      const on2 = L(g, 172, 186), off2 = L(g, 192, 206);
      if (on2 > 0) { const tgt = toUnits(SWITCH.x - 6, SWITCH.y + 10, gx, FLOOR, GS, GRANDPA_FOOT); const k = on2 * (1 - off2); gHandR = lerp2(gRestR, tgt, k); gripR = 0.3 * k; }
    } else {
      const q = L(g, 300, 326, 0, 1, Easing.in(Easing.quad)), back = L(g, 328, 346);
      const a = toUnits(CAR_X + 60, FLOOR - 330, gx, FLOOR, GS, GRANDPA_FOOT), b = toUnits(CAR_X - 40, FLOOR - 250, gx, FLOOR, GS, GRANDPA_FOOT);
      const grab = L(g, 270, 290);
      if (g < 328) { gHandR = lerp2(gRestR, lerp2(a, b, q), grab); gripR = 0.7 * grab; } else if (back < 1) gHandR = lerp2(b, gRestR, back);
      const sh = L(g, 368, 388);
      if (sh > 0) { const tgt = toUnits(bx + (840 - 540) * BS, FLOOR - (BOY_FOOT - 1850) * BS, gx, FLOOR, GS, GRANDPA_FOOT); gHandL = lerp2(gRest, tgt, sh); gHandL[1] -= Math.sin(sh * Math.PI) * 120; gripL = 0.45 * sh; }
      tarpQ = g >= 326 ? 1 : q;
    }
    const gLook = phaseA ? (g < 170 ? -0.5 : 0.4) : g < 296 ? 0.5 : g < 366 ? 0.6 : -0.6;
    const gTalk = g >= WT(25) && g < WT(27) + 16;
    const bLook = phaseA ? (g < 100 ? 0.4 : 0.1) : 0.5;
    const bSmile = g < 330 ? 0.2 : interpolate(g, [330, 350], [0.2, 0.85], clamp);
    const list = phaseA ? actorsBack : actorsFront;
    list.push(boy("b", bx, BS, { look: bLook, smile: bSmile, mouth: g > 334 && g < 346 ? 0.5 : 0, blink: blinkAt(g, [70, 200, 300, 410]) }));
    list.push(grandpa("g", gx, { handL: gHandL, handR: gHandR, gripL, gripR, look: gLook, smile: gTalk ? 0.6 : 0.5, mouth: talk(g, gTalk, 0.5), blink: blinkAt(g, [40, 140, 250, 352, 430]) }));
    const dustA = interpolate(g, [318, 330, 380], [0, 0.5, 0], clamp), dustR = interpolate(g, [318, 380], [60, 420], clamp);
    if (dustA > 0) extras.push(<g key="dust">{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={CAR_X + 300 + k * 260} cy={FLOOR - 420 - (k % 2) * 80} r={dustR * (0.7 + (k % 3) * 0.2)} fill="#d8ccb0" opacity={dustA * 0.5} filter="url(#gs24)" />)}</g>);
  } else if (part === 2) {
    // ===== часть 2: не заводится → 12 лет → каждое лето чинят → ключи → карбюратор =====
    if (g < T.years + 4) {
      // дед за рулём: стартер крутит, машина дёргается и глохнет
      glass = 0.35;
      const crank = g >= T.only + 4 && g < T.only + 30;
      carDy = crank ? Math.sin(g * 2.7) * 2.5 * (1 - (g - T.only - 4) / 26) : 0;
      exhaustT = interpolate(g, [T.only + 24, T.only + 60], [0, 1], clamp); exhaustDark = true;
      driver = { sigh: g > T.only + 34 };
    } else if (g < T.summer) {
      // календарь: листы отрываются 1986 → 1998
      const k = interpolate(g, [T.years + 6, T.summer - 6], [0, 12], clamp);
      year = 1986 + Math.floor(k);
      calFlip = k >= 12 ? 0 : k - Math.floor(k);
    } else {
      // каждое лето вдвоём: капот открыт, мальчик на ящике растёт
      hood = 1;
      mood = "summer";
      const s3 = g >= T.summer3 ? 2 : g >= T.summer2 ? 1 : 0;
      year = 1998 + s3;
      const bs = [0.108, 0.114, 0.12][s3];
      const bx = 1700, bFeet = FLOOR - CRATE_H;
      extras.push(<Crate key="crate" x={bx} />);
      const gx = 1400;
      const engineTgt = toUnits(CAR_X + 200, FLOOR - 360, gx, FLOOR, GS, GRANDPA_FOOT);
      let gHandR: [number, number] = engineTgt, gHandL: [number, number] | undefined = undefined, gripR = 0.6, gripL = 0;
      let gHold: React.ReactNode = <Wrench />;
      let bHandL: [number, number] | undefined, bHold: React.ReactNode = undefined;
      const bUnits = (X: number, Y: number) => toUnits(X, Y, bx, bFeet, bs, BOY_FOOT);
      let bLook = -0.3, bSmile = 0.4, bMouth = 0;
      let gLook = 0.5, gSmile = 0.4, gMouth = 0;
      if (s3 === 0) {
        // крутит ключом в моторе: одно движение руки (поворот ключа) и пауза
        gHandR = [engineTgt[0] + L(g, T.summer + 8, T.summer + 18) * 60, engineTgt[1] - L(g, T.summer + 8, T.summer + 18) * 40];
        bHandL = bUnits(CAR_X + 260, FLOOR - 330);
      } else if (s3 === 1) {
        // поднимает деталь к свету и рассматривает
        gHandR = lerp2(engineTgt, toUnits(gx + 80, FLOOR - 520, gx, FLOOR, GS, GRANDPA_FOOT), L(g, T.summer2 + 2, T.summer2 + 14));
        gHold = <Part />; gLook = 0.3; bLook = -0.6;
      } else if (g < T.keys) {
        // обе руки в моторе
        gHandL = toUnits(CAR_X + 120, FLOOR - 340, gx, FLOOR, GS, GRANDPA_FOOT); gripL = 0.5;
        bHandL = bUnits(CAR_X + 280, FLOOR - 340);
        gHold = null;
      } else if (g < T.swear) {
        // мальчик подаёт ключ: рука с ключом к руке деда, ключ переходит деду
        const meet: [number, number] = [CAR_X - 20, FLOOR - 420];
        const k = L(g, T.keys + 2, T.keys + 16);
        const passed = g >= T.keys + 18;
        const bStart: [number, number] = [bx - 60, FLOOR - CRATE_H - 300];
        const bp = lerp2(bStart, meet, passed ? 1 - L(g, T.keys + 20, T.keys + 32) : k);
        bHandL = bUnits(bp[0], bp[1]);
        bHold = passed ? undefined : <Wrench s={1.2} />;
        const gk = L(g, T.keys + 8, T.keys + 18);
        gHandR = lerp2(engineTgt, toUnits(meet[0] - 10, meet[1] + 10, gx, FLOOR, GS, GRANDPA_FOOT), passed ? 1 - L(g, T.keys + 22, T.keys + 34) : gk);
        gHold = passed ? <Wrench /> : null;
        bLook = -0.5; bSmile = 0.6; gLook = 0.6;
      } else if (g < T.learn) {
        // ругается: замах и один удар ключом по карбюратору, дым
        const up = L(g, T.swear + 10, T.swear + 18), down = L(g, T.swear + 18, T.swear + 22, 0, 1, Easing.in(Easing.quad));
        const hi = toUnits(CAR_X + 140, FLOOR - 560, gx, FLOOR, GS, GRANDPA_FOOT);
        gHandR = down > 0 ? lerp2(hi, engineTgt, down) : lerp2(engineTgt, hi, up);
        engineSmoke = interpolate(g, [T.swear + 22, T.swear + 56], [0, 1], clamp);
        gMouth = talk(g, g > T.swear + 2 && g < T.learn - 6, 0.7); gSmile = -0.5; gLook = 0.7;
        bLook = -0.6; bSmile = g > T.swear + 30 ? 0.7 : 0.1; bMouth = g > T.swear + 34 && g < T.swear + 44 ? 0.4 : 0;
      } else {
        // мальчик повторяет «карбюратор», дед смеётся
        bMouth = talk(g, g >= T.karb2 && g < T.karb2 + 34, 0.6); bSmile = 0.85; bLook = -0.6;
        gLook = 0.6; gSmile = g > T.karb2 + 20 ? 0.95 : 0.6; gMouth = g > T.karb2 + 36 && g < T.karb2 + 50 ? 0.4 : 0;
        gHold = <Wrench />;
        gHandR = gRestR;
      }
      actorsFront.push(grandpa("g2", gx, { handR: gHandR, handL: gHandL, gripR, gripL, holdR: gHold, look: gLook, smile: gSmile, mouth: gMouth, blink: blinkAt(g, [T.summer + 20, T.keys + 30, T.learn + 16]) }, 6));
      actorsFront.push(boy("b2", bx, bs, { handL: bHandL, gripL: bHandL ? 0.5 : 0, look: bLook, smile: bSmile, mouth: bMouth, blink: blinkAt(g, [T.summer + 12, T.swear + 6, T.learn + 30]) }, bFeet));
      boyHold = bHold && bHandL ? { at: bHandL, x: bx, s: bs, feet: bFeet, node: bHold } : undefined;
    }
  } else if (part === 3) {
    // ===== часть 3: пятнадцать, друзья смеются, перестал приходить, дед один, звонит =====
    year = 2006; rust = 1; carDust = 0.8; tarpQ = -1;
    if (g < T.stop + 32) {
      mood = "sunset"; bulb = 0;
      const laugh = g > T.friends + 8 ? Math.sin((g - T.friends - 8) * 0.9) * 8 * Math.max(0, 1 - (g - T.friends - 8) / 40) : 0;
      const point = L(g, T.friends, T.friends + 10);
      const fr = (key: string, x: number, s: number, pointing: boolean) => boy(key, x, s, { silhouette: true, handR: pointing ? lerp2([904, 3080], [1400, 1700], point) : undefined }, FLOOR, pointing ? -Math.abs(laugh) : 0);
      // герой уходит вправо, за край ворот
      const leave = L(g, T.stop + 2, T.stop + 28, 0, 1, Easing.in(Easing.quad));
      const hx = 620 + leave * 520, bob = leave > 0 && leave < 1 ? -Math.abs(Math.sin(leave * Math.PI * 5)) * 10 : 0;
      actorsBack.push(fr("f1", 400, 0.152, true));
      actorsBack.push(boy("hero", hx, 0.15, { silhouette: true }, FLOOR, bob));
      actorsBack.push(fr("f2", 860, 0.146, true));
    } else {
      // вечер, дед один на табурете; второй, маленький табурет пустой
      mood = "dusk"; bulb = 1;
      const gx = 1250;
      extras.push(<Stool key="st1" x={gx} />, <Stool key="st2" x={1080} small />, <PistonBox key="pb" x={1440} />);
      let handR: [number, number] | undefined, gMouth = 0, gSmile = 0.1;
      const phone = g >= T.call - 10;
      if (phone) {
        const k = L(g, T.call - 10, T.call + 4);
        const ear: [number, number] = [215, 2290];
        handR = lerp2([750, 4300], ear, k);
        gMouth = talk(g, g >= T.pistons && g < T.never - 6, 0.5); gSmile = 0.35;
      }
      actorsFront.push(grandpa("g3", gx, { sit: 1, handR, gripR: phone ? 0.6 : 0, holdR: phone ? <OldPhone /> : undefined, look: phone ? -0.3 : -0.8, smile: gSmile, mouth: gMouth, blink: blinkAt(g, [T.stop + 50, T.call + 30, T.never - 20]) }, 0, FLOOR, true));
    }
  } else {
    // ===== часть 4 =====
    carDust = 0; year = 2016;
    if (g < T.open - 4) {
      // пусто: ворота закрыты, свет из щелей, кепка деда на табурете, машина под брезентом
      mood = "grey"; open = 0; bulb = 0; tarpQ = 0;
      extras.push(<Stool key="st1" x={1150} />, <CapProp key="cap" x={1150} y={FLOOR - STOOL_H - 2} s={0.9} />, <Stool key="st2" x={1330} small />);
    } else if (g < T.carShow) {
      // ты открываешь ворота: силуэт в проёме, серый день
      mood = "grey"; bulb = 0; tarpQ = 0;
      open = L(g, T.openG - 2, T.openG + 30, 0, 1, Easing.inOut(Easing.quad));
      const edge = 600 + open * 0.88 * 400;
      const on1 = L(g, T.openG - 12, T.openG - 2), off1 = L(g, T.openG + 34, T.openG + 48);
      const hx = 800, hs = 0.165;
      const hand = on1 > 0 && off1 < 1 ? lerp2([176, 3080], toUnits(Math.max(edge, 620), 1170, hx, FLOOR, hs, BOY_FOOT), on1 * (1 - off1)) : undefined;
      actorsBack.push(boy("adult", hx, hs, { silhouette: true, handL: hand }));
      extras.push(<Stool key="st1" x={1150} />, <CapProp key="cap" x={1150} y={FLOOR - STOOL_H - 2} s={0.9} />, <Stool key="st2" x={1330} small />);
    } else {
      // машина: чистая, покрашенная; брезент на полу; потом мотор заводится, фары
      mood = "grey"; bulb = 1; tarpQ = 1;
      gleam = interpolate(g, [T.clean, T.clean + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "extend" });
      if (gleam > 1) gleam = -1;
      shine = 1;
      const run = g >= T.start + 2;
      carDy = run ? Math.sin(g * 3.1) * (g < T.start + 20 ? 3 : 0.8) : 0;
      lights = interpolate(g, [T.start + 6, T.start + 12], [0, 1], clamp);
      exhaustT = run ? ((g - T.start) % 40) / 40 : -1;
      extras.push(<Stool key="st1" x={1150} />, <CapProp key="cap" x={1150} y={FLOOR - STOOL_H - 2} s={0.9} />, <Stool key="st2" x={1330} small />);
    }
  }

  // свет
  const lit = bulb > 0.5;
  const light = part === 1
    ? { hole: lit ? { x: BULB.x, y: 900, r: 2500 } : { x: 600, y: 1150, r: 500 + open * 900 }, dark: lit ? 0.5 : 0.86 - open * 0.08, warm: [...(lit ? [{ x: BULB.x, y: BULB.y + 100, r: 1500, o: 0.32 }] : []), { x: 600, y: 1250, r: 300 + open * 600, o: 0.15 + open * 0.3 }] }
    : part === 4 && !lit
      ? { hole: { x: 600, y: 1150, r: 500 + open * 900 }, dark: 0.86 - open * 0.1, warm: [] as { x: number; y: number; r: number; o: number }[] }
      : part === 3 && !lit
        ? { hole: { x: 600, y: 1150, r: 1600 }, dark: 0.62, warm: [{ x: 600, y: 1250, r: 900, o: 0.4 }] }
        : { hole: { x: BULB.x, y: 900, r: 2500 }, dark: part === 3 ? 0.58 : 0.5, warm: [{ x: BULB.x, y: BULB.y + 100, r: 1500, o: 0.32 }, ...(mood === "summer" ? [{ x: 600, y: 1250, r: 900, o: 0.25 }] : [])] };
  const cold = part === 4 ? [{ x: 600, y: 1150, r: 900 * Math.max(0.3, open), o: 0.18 }] : [{ x: 3500, y: 800, r: 900, o: 0.06 }];
  const beams = lights > 0;

  return (
    <AbsoluteFill style={{ background: "#0a0806", filter: `blur(${blur.toFixed(1)}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: STAGE_W, height: 2000, transformOrigin: "0 0", transform: `translate(${540 - cx * z}px, ${960 - cy * z}px) scale(${z})` }}>
        <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
          <PropDefs />
          <GarageBack f={g} />
          <Calendar year={year} flip={calFlip} />
          <Outside f={g} mood={mood} />
        </svg>
        {/* те, кто снаружи — видны только в проёме ворот */}
        <div style={{ position: "absolute", inset: 0, clipPath: `polygon(${GATE.x0}px ${GATE.y0}px, ${GATE.x1}px ${GATE.y0}px, ${GATE.x1}px ${FLOOR + 400}px, ${GATE.x0}px ${FLOOR + 400}px)` }}>{actorsBack}</div>
        <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
          <GateLeaf side="L" open={0} rattle={rattle * 0.5} />
          <GateLeaf side="R" open={open} rattle={rattle} />
          {open < 0.05 && <g opacity={0.9}>
            <rect x={597} y={GATE.y0 + 10} width={6} height={FLOOR - GATE.y0 - 20} fill={mood === "grey" ? "#c8d0e0" : "#ffc070"} filter="url(#gs4)" />
            <rect x={GATE.x0} y={FLOOR - 8} width={GATE.x1 - GATE.x0} height={8} fill={mood === "grey" ? "#c8d0e0" : "#ffc070"} filter="url(#gs4)" />
          </g>}
          <path d={`M ${GATE.x0 + 400},${FLOOR} L ${GATE.x1},${FLOOR} L ${GATE.x1 + 500},2000 L ${GATE.x0 + 200},2000 Z`} fill={mood === "grey" ? "#b0c0e0" : "#ffb060"} opacity={open * (lit ? 0.1 : 0.26)} filter="url(#gs10)" />
          {Array.from({ length: 30 }).map((_, i) => {
            const x = 620 + R("dx" + i) * 420 + Math.sin(g / 30 + i) * 20, y = 900 + ((R("dy" + i) * 700 - g * (0.4 + R("dv" + i) * 0.6) + 70000) % 700);
            return <circle key={i} cx={x} cy={y} r={2 + R("dr" + i) * 3} fill="#ffe8c0" opacity={open * (0.2 + 0.35 * R("do" + i))} />;
          })}
          <Car x={CAR_X} dust={carDust} rust={rust} glass={glass} hood={hood} dy={carDy} lights={lights} gleam={gleam}  />
          {hood > 0 && <Engine x={CAR_X} smoke={engineSmoke} />}
          {exhaustT >= 0 && <Exhaust x={CAR_X} t={exhaustT} dark={exhaustDark} />}
          {tarpQ >= 0 && <Tarp x={CAR_X} q={tarpQ} />}
          {extras}
          {shine > 0 && <path d={`M ${CAR_X + 640},${FLOOR - 516} Q ${CAR_X + 820},${FLOOR - 534} ${CAR_X + 980},${FLOOR - 524}`} stroke="#fff" strokeWidth={16} opacity={0.5} fill="none" filter="url(#gs4)" />}
          {beams && <path d={`M ${CAR_X + 10},${FLOOR - 300} L ${CAR_X - 1300},${FLOOR - 520} L ${CAR_X - 1300},${FLOOR + 60} Z`} fill="#fff2c0" opacity={0.22 * lights} filter="url(#gs24)" />}
          <Bulb on={bulb} />
        </svg>
        {driver && <DriverFig g={g} sigh={driver.sigh} />}
        {actorsFront}
        {boyHold && (
          <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
            <g transform={`translate(${boyHold.x + (boyHold.at[0] - 540) * boyHold.s} ${boyHold.feet - (BOY_FOOT - boyHold.at[1]) * boyHold.s}) scale(${boyHold.s})`}>{boyHold.node}</g>
          </svg>
        )}
        <StageLight w={STAGE_W} h={2000} hole={light.hole} dark={light.dark} warm={[...light.warm, ...(beams ? [{ x: CAR_X - 500, y: FLOOR - 250, r: 900, o: 0.3 * lights }] : [])]} cold={cold} />
      </div>
    </AbsoluteFill>
  );
};

// дед за рулём: видна голова в окне (дверь машины перекрывает тело)
const DriverFig: React.FC<{ g: number; sigh: boolean }> = ({ g, sigh }) => (
  <div style={{ position: "absolute", inset: 0, clipPath: `polygon(${CAR_X + 492}px ${FLOOR - 372}px, ${CAR_X + 612}px ${FLOOR - 506}px, ${CAR_X + 784}px ${FLOOR - 512}px, ${CAR_X + 784}px ${FLOOR - 376}px)` }}>
    <Figure x={CAR_X + 680} y={FLOOR + 40} s={GS} footY={GRANDPA_FOOT}>
      <GrandpaBody u="gdrv" frame={g} sit={1} handL={[300, 3300]} handR={[800, 3300]} look={-0.6} smile={sigh ? -0.3 : 0.3} blink={sigh ? 0.6 : blinkAt(g, [T.only + 10])} />
    </Figure>
  </div>
);

/** гаечный ключ (единицы персонажа, у кисти) */
export const Wrench: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s}) rotate(-30)`}>
    <rect x={-20} y={-320} width={40} height={300} rx={14} fill="url(#chrome)" stroke="#1a1a1a" strokeWidth={5} />
    <path d="M -60,-320 a 60 60 0 1 1 120 0 l -30 0 a 30 30 0 1 0 -60 0 Z" fill="url(#chrome)" stroke="#1a1a1a" strokeWidth={5} />
  </g>
);
/** деталь (карбюратор) */
const Part: React.FC = () => (
  <g transform="translate(0 -130)">
    <rect x={-90} y={-80} width={180} height={150} rx={14} fill="#8a8e94" stroke="#1a1a1a" strokeWidth={5} />
    <ellipse cx={0} cy={-80} rx={90} ry={26} fill="url(#chrome)" stroke="#1a1a1a" strokeWidth={4} />
    <rect x={90} y={-30} width={60} height={30} fill="#5a5e64" stroke="#1a1a1a" strokeWidth={4} />
  </g>
);
