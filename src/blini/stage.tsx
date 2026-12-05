// «Бабушкины блины» — кухня одним «павильоном»: табуретка, первый блин, кошка, стопка, подросток, приезд, финал.
import React from "react";
import { AbsoluteFill, interpolate, Easing } from "remotion";
import { GrannyBody, BoyBody, Figure, GRANNY_FOOT, BOY_FOOT, toUnits } from "../charstyle/Bodies";
import { WT, L, clamp, StageLight, blinkAt, talk } from "./common";
import { Defs, Kitchen, Stove, Pan, Pancake, Crumpled, Stack, Stool, Cat, CatBowl, DoorLeaf, TableFront, FLOOR, STAGE_W, STOVE, PAN, STACK, STOOL, PLATE_T, DOOR, CAT } from "./props";

export const GX = 1110, GS = 0.2, BS = 0.18, TS = 0.3;
const BOWL = { x: 1395, y: FLOOR };
type K4 = [number, number, number, number];

// ключевые кадры по словам
export const T = {
  stool: WT(8), give: WT(13), flip: WT(16), lump: WT(21), cat: WT(22), laugh: WT(24),
  drag: WT(34), sees: WT(42), quiet: WT(44),
  teen: WT(58), ba: WT(60), cool: WT(64),
  plate: WT(89), warm: WT(92), every: WT(94),
  go: WT(110),
};

const KEYS: K4[] = [
  // B: табуретка → сковорода крупно → кошка
  [WT(8) - 4, 900, 1000, 1.05], [T.give - 6, 900, 990, 1.12], [T.flip - 4, 1060, 1010, 1.75], [T.lump + 14, 1070, 1010, 1.85],
  [T.cat + 8, 1280, 1180, 1.15], [WT(26), 1290, 1190, 1.22],
  // D: таскаешь из стопки → лицо бабушки → обратно
  [WT(32), 930, 960, 1.35], [T.drag + 30, 930, 960, 1.42], [T.sees, 1080, 760, 2.1], [T.quiet + 18, 1090, 760, 2.2], [WT(46), 960, 900, 1.5],
  // F: подросток в двери → тарелка на столе
  [WT(58), 1000, 1020, 0.68], [T.cool - 4, 1000, 1030, 0.72], [T.cool + 18, PLATE_T.x, PLATE_T.y - 40, 2.3], [WT(68), PLATE_T.x, PLATE_T.y - 40, 2.4],
  // I: от двери к плите → бабушка
  [WT(87), 1560, 1000, 1.45], [T.plate + 26, STACK.x, STACK.y - 60, 2.1], [T.every - 10, STACK.x + 20, STACK.y - 60, 2.2], [T.every + 14, 1080, 800, 1.55], [WT(100), 1090, 790, 1.62],
  // K: финал — отъезд
  [WT(110), 1080, 880, 1.45], [WT(119) + 30, 1000, 1040, 0.8],
];
const cam = (g: number) => {
  let i = 0;
  while (i < KEYS.length - 2 && g > KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = interpolate(g, [a[0], b[0]], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return { cx: a[1] + (b[1] - a[1]) * t, cy: a[2] + (b[2] - a[2]) * t, z: a[3] + (b[3] - a[3]) * t };
};
const lerp2 = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const GU = (X: number, Y: number) => toUnits(X, Y, GX, FLOOR, GS, GRANNY_FOOT);
const G_REST_L: [number, number] = [150, 3380], G_REST_R: [number, number] = [930, 3380];
/** экранная точка кисти мальчика по единицам */
const bScreen = (u: [number, number], bx: number, by: number, s: number): [number, number] => [bx + (u[0] - 540) * s, by - (BOY_FOOT - u[1]) * s];

/** лопатка (экранные координаты, от кисти вправо-вниз) */
const Spatula: React.FC<{ x: number; y: number; a?: number }> = ({ x, y, a = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <rect x={-6} y={-8} width={110} height={16} rx={7} fill="#6a4424" stroke="#2a1608" strokeWidth={2} />
    <path d="M 100,-4 L 150,-22 L 170,16 L 104,8 Z" fill="url(#bChrome)" stroke="#3a3a3e" strokeWidth={3} />
  </g>
);

export const StageView: React.FC<{ g: number }> = ({ g }) => {
  const { cx, cy, z } = cam(g);
  const p = cam(g - 1);
  const blur = Math.min(22, (Math.hypot(cx - p.cx, cy - p.cy) * z) / 9);
  const era = g < T.teen ? "kid" : g < WT(80) ? "teen" : "adult";

  // ---------- мир ----------
  let door = 1, stackN = 8, stackSteam = 1, stackCover = false, panNode: React.ReactNode = null, flame = 1;
  let tablePlate = false, plateSteam = 1;
  let catEat = 0, catLook = -0.5, bowlLump = false, flyLump: [number, number] | null = null;
  let kitchenSun = 1;

  // бабушка
  let gL: [number, number] | undefined = G_REST_L, gR: [number, number] | undefined = G_REST_R, gripL = 0, gripR = 0;
  let holdR: React.ReactNode, gLook = 0.3, gSmile = 0.7, gMouth = 0;
  // мальчик
  let boy: { x: number; y: number; handR?: [number, number]; handL?: [number, number]; look: number; smile: number; mouth: number; hold?: React.ReactNode; holdAt?: "R" | "L" } | null = null;
  let teen: { handR?: [number, number] } | null = null;

  if (era === "kid") {
    if (g < WT(32)) {
      // ===== B: залезает на табуретку, переворачивает первый блин, «первый — кошке» =====
      stackN = 2;
      const up = L(g, T.stool + 8, T.stool + 30, 0, 1, Easing.inOut(Easing.quad));
      const bx = 600 + (STOOL.x - 600) * up;
      const by = FLOOR - STOOL.h * up - Math.sin(up * Math.PI) * 70;
      // бабушка придерживает под руку (одно движение, держит, отпускает)
      const shoulder = bScreen([844, 2100], bx, by, BS);
      const hk = L(g, T.stool, T.stool + 10) * (1 - L(g, T.give - 4, T.give + 10));
      gL = lerp2(G_REST_L, GU(shoulder[0] + 6, shoulder[1]), hk); gripL = 0.4 * hk;
      gLook = -0.7; gSmile = 0.8;
      // блин в сковороде: жарится → взлетает → комом
      const fly = L(g, T.flip + 10, T.lump - 2, 0, 1, Easing.linear);
      const lumped = g >= T.lump - 2;
      const grabbed = g >= T.cat + 2;
      if (!lumped) {
        const hgt = Math.sin(fly * Math.PI) * 190;
        panNode = <g transform={`translate(${fly * 10} ${-12 - hgt}) scale(1 ${Math.cos(fly * Math.PI * 1.2)})`}><Pancake rx={112} ry={28} raw={1 - L(g, T.stool, T.flip, 0, 0.7)} k="first" /></g>;
      } else if (!grabbed) panNode = <Crumpled y={-14} s={1.1} />;
      // мальчик: рука с лопаткой к сковороде, подцепляет и подбрасывает
      let handR: [number, number] | undefined; let hold: React.ReactNode;
      const reach = L(g, T.give + 6, T.flip + 4);
      if (reach > 0) {
        const lift = L(g, T.flip + 6, T.flip + 14) * (1 - L(g, T.lump + 4, T.lump + 20));
        const back = L(g, T.lump + 6, T.lump + 24);
        const tgtX = PAN.x - 175, tgtY = PAN.y - 28 - lift * 60;
        const hs: [number, number] = lerp2([840, 3080], toUnits(tgtX, tgtY, STOOL.x, FLOOR - STOOL.h, BS, BOY_FOOT), reach * (1 - back));
        handR = hs;
        hold = <Spatula x={0} y={0} a={-lift * 25 + 8} />;
      }
      const bSmile = g < T.lump ? interpolate(g, [T.give, T.flip], [0.4, 0.8], clamp) : g < T.laugh ? -0.3 : 0.75;
      boy = { x: bx, y: by, handR, look: g < T.give ? -0.6 : 0.7, smile: bSmile, mouth: g > T.lump + 2 && g < T.lump + 10 ? 0.5 : g > T.laugh + 4 && g < T.laugh + 30 ? talk(g, true, 0.5) : 0, hold, holdAt: "R" };
      // бабушка берёт комок и бросает кошке
      if (lumped) {
        const take = L(g, T.lump + 8, T.cat + 2), toss = L(g, T.cat + 6, T.cat + 18, 0, 1, Easing.inOut(Easing.quad)), ret = L(g, T.cat + 22, T.cat + 40);
        const inPan = GU(PAN.x + 10, PAN.y - 40), edge = GU(STOVE.x1 + 20, STOVE.top - 80);
        gR = ret > 0 ? lerp2(edge, G_REST_R, ret) : toss > 0 ? lerp2(inPan, edge, toss) : lerp2(G_REST_R, inPan, take);
        gripR = take > 0.9 && ret < 0.5 ? 0.7 : 0.2;
        const dropAt = T.cat + 18;
        if (grabbed && g < dropAt) holdR = <g transform="scale(5)"><Crumpled s={0.9} /></g>;
        if (g >= dropAt) {
          const k = L(g, dropAt, dropAt + 12, 0, 1, Easing.in(Easing.quad));
          if (k < 1) flyLump = [STOVE.x1 + 40 + (BOWL.x - STOVE.x1 - 40) * k, STOVE.top - 70 + (BOWL.y - 20 - STOVE.top + 70) * k];
          else bowlLump = true;
        }
        gLook = g < T.cat ? 0.3 : 0.9; gSmile = g > T.lump ? 0.95 : 0.8;
        gMouth = talk(g, g >= T.cat - 2 && g < T.laugh + 30, 0.55);
      }
      catLook = g > T.cat + 10 ? -0.4 : 0.6;
      catEat = L(g, T.cat + 34, T.cat + 44) * (1 - L(g, WT(26) + 10, WT(26) + 20)) ;
    } else {
      // ===== D: таскаешь блины из стопки, бабушка видит и молчит =====
      bowlLump = false; catEat = 0;
      const t1 = T.drag + 2;
      const reach = L(g, t1, t1 + 14), toMouth = L(g, t1 + 18, t1 + 32), back = L(g, T.sees + 20, T.sees + 34);
      const took = g >= t1 + 16;
      stackN = took ? 7 : 8;
      const st = toUnits(STACK.x - 40, STACK.y - 70, STOOL.x, FLOOR - STOOL.h, BS, BOY_FOOT);
      const mouth: [number, number] = [640, 1180];
      const rest: [number, number] = [840, 3080];
      const hand = back > 0 ? lerp2(mouth, rest, back) : took ? lerp2(st, mouth, toMouth) : lerp2(rest, st, reach);
      const hold = took && back < 0.5 ? <g transform="rotate(-20)"><path d="M -10,0 C 30,-40 90,-40 130,-10 C 100,10 40,14 -10,0 Z" fill="url(#bCake)" stroke="#7a4218" strokeWidth={3} /></g> : undefined;
      boy = { x: STOOL.x, y: FLOOR - STOOL.h, handR: hand, look: g < T.sees ? 0.9 : 0.6, smile: g < T.sees ? 0.55 : 0.85, mouth: took && toMouth > 0.8 && g < T.sees + 10 ? Math.abs(Math.sin(g * 0.6)) * 0.35 : 0, hold, holdAt: "R" };
      // бабушка жарит: правая рука на сковороде; на «видит» глаза в сторону внука, улыбка, и обратно к сковороде
      gR = GU(PAN.x - 130, PAN.y - 20); gripR = 0.6;
      gLook = g < T.sees ? 0.5 : g < T.quiet + 6 ? -0.9 : 0.5;
      gSmile = g < T.sees ? 0.5 : 0.95;
      panNode = <Pancake rx={112} ry={28} raw={0.6} k="next" />;
    }
  } else if (era === "teen") {
    // ===== F: шестнадцать, «Ба, я не голодный», дверь закрывается, блины остывают =====
    stackN = 0; tablePlate = true; kitchenSun = 0.6;
    door = 1 - L(g, T.ba + 34, T.ba + 46, 0, 1, Easing.in(Easing.quad));
    plateSteam = 1 - L(g, T.cool, WT(68) - 6);
    teen = { handR: g >= T.ba + 4 && g < T.ba + 30 ? lerp2([904, 3080], [1000, 2100], L(g, T.ba + 4, T.ba + 12)) : undefined };
    // бабушка показывает на стол (одно движение) и смотрит в дверь; потом опускает руку и смотрит на тарелку
    const pt = L(g, T.teen + 10, T.teen + 24) * (1 - L(g, T.ba + 40, T.ba + 56));
    gL = lerp2(G_REST_L, GU(860, 1000), pt); gripL = 0;
    gLook = g < T.ba + 46 ? 0.9 : -0.7; gSmile = g < T.ba ? 0.7 : g < T.ba + 46 ? 0.35 : 0.1;
    gMouth = talk(g, g > T.teen + 12 && g < T.ba - 6, 0.45);
    panNode = null; flame = 0;
  } else {
    // ===== I / K: взрослый приезд: стопка под тарелкой на плите; бабушка говорит; финал =====
    stackN = 9; stackCover = g < T.every - 14; kitchenSun = 1;
    flame = g >= T.go ? 1 : 0;
    if (g < T.go) {
      gLook = 0; gSmile = 0.75;
      gMouth = talk(g, g >= T.every - 2 && g < WT(100) - 4, 0.5);
      // руки: левая теребит фартук (одно движение и остаётся), правая лежит у груди
      const k = L(g, T.every + 4, T.every + 20);
      gL = lerp2(G_REST_L, [430, 3150], k); gripL = 0.5 * k;
      gR = lerp2(G_REST_R, [640, 3160], k); gripR = 0.5 * k;
    } else {
      // финал: блин комом в сковороде, бабушка смеётся, потом смотрит в камеру
      panNode = <Crumpled y={-14} s={1.1} />;
      gR = GU(PAN.x - 140, PAN.y - 30); gripR = 0.6;
      gLook = 0; gSmile = 0.95; gMouth = g < T.go + 30 ? talk(g, true, 0.5) : 0;
    }
  }

  // ---------- свет ----------
  const warm = [{ x: 600, y: 600, r: 1100, o: 0.22 * kitchenSun }, { x: PAN.x, y: STOVE.top, r: 380, o: 0.18 * flame }];

  const gBlink = blinkAt(g, [200, 420, 600, 990, 1080, 1530, 1700, 1880]);
  return (
    <AbsoluteFill style={{ background: "#120c08", filter: blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: STAGE_W, height: 2000, transformOrigin: "0 0", transform: `translate(${540 - cx * z}px, ${960 - cy * z}px) scale(${z})` }}>
        <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
          <Defs />
          <Kitchen f={g} sun={kitchenSun} />
        </svg>
        {/* подросток в дверном проёме (силуэт против света коридора) */}
        {teen && (
          <div style={{ position: "absolute", inset: 0, clipPath: `polygon(${DOOR.x0}px ${DOOR.y0}px, ${DOOR.x1}px ${DOOR.y0}px, ${DOOR.x1}px ${FLOOR + 10}px, ${DOOR.x0}px ${FLOOR + 10}px)` }}>
            <Figure x={1590} y={FLOOR} s={TS} footY={BOY_FOOT}>
              <BoyBody u="teen" frame={g} silhouette handR={teen.handR} />
            </Figure>
            <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
              {/* наушники */}
              <path d={`M ${1590 - 95},${FLOOR - (BOY_FOOT - 900) * TS} Q 1590,${FLOOR - (BOY_FOOT - 560) * TS} ${1590 + 95},${FLOOR - (BOY_FOOT - 900) * TS}`} stroke="#000" strokeWidth={14} fill="none" />
            </svg>
          </div>
        )}
        <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
          <DoorLeaf open={door} />
          {/* стол у окна с тарелкой */}
          <TableFront />
          {tablePlate && <Stack x={PLATE_T.x} y={PLATE_T.y} n={6} f={g} steam={plateSteam} s={0.85} />}
          {era !== "teen" && <CatBowl x={BOWL.x} y={BOWL.y} />}
          {bowlLump && <Crumpled x={BOWL.x} y={BOWL.y - 22} s={0.45} />}
          {era === "kid" && g < WT(32) && <Cat x={CAT.x + 110} y={CAT.y} eat={catEat} look={catLook} s={1.25} />}
        </svg>
        {/* бабушка за плитой (ноги закрыты плитой) */}
        <Figure x={GX} y={FLOOR} s={GS} footY={GRANNY_FOOT}>
          <GrannyBody u="gb" frame={g} apron handL={gL} handR={gR} gripL={gripL} gripR={gripR} holdR={holdR}
            look={gLook} smile={gSmile} mouth={gMouth} blink={gBlink} />
        </Figure>
        <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
          <Stove f={g} flame={flame} />
          {stackN > 0 && <Stack x={STACK.x} y={STACK.y} n={stackN} f={g} steam={stackSteam} s={0.8} cover={stackCover} />}
          <Pan x={PAN.x} y={PAN.y} flame={flame} f={g}>{panNode}</Pan>
          {flyLump && <Crumpled x={flyLump[0]} y={flyLump[1]} s={0.5} />}
          <Stool x={STOOL.x} />
        </svg>
        {/* мальчик на табуретке */}
        {boy && (() => {
          const b = boy;
          const hp = b.handR ? bScreen(b.handR, b.x, b.y, BS) : null;
          return (
            <>
              <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}>
                <ellipse cx={b.x} cy={Math.min(FLOOR, b.y) + 3} rx={58} ry={9} fill="#000" opacity={0.45} filter="url(#bs4)" />
              </svg>
              <Figure x={b.x} y={b.y} s={BS} footY={BOY_FOOT}>
                <BoyBody u="kid" frame={g} handR={b.handR} gripR={b.handR ? 0.6 : 0} look={b.look} smile={b.smile} mouth={b.mouth} blink={blinkAt(g, [230, 470, 640])} />
              </Figure>
              {hp && b.hold && <svg width={STAGE_W} height={2000} style={{ position: "absolute", overflow: "visible" }}><g transform={`translate(${hp[0]} ${hp[1]})`}>{b.hold}</g></svg>}
            </>
          );
        })()}
        <StageLight w={STAGE_W} h={2000} hole={{ x: 900, y: 900, r: 1500 }} dark={era === "teen" ? 0.62 : 0.45} warm={warm} cold={era === "teen" ? [{ x: DOOR.x0 + 140, y: 1100, r: 700, o: 0.15 }] : []} />
      </div>
    </AbsoluteFill>
  );
};
