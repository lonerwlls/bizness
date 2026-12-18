// Проба 2 «Утро в каменном веке»: крючок в начале + живой монтаж (крупные планы, движение камеры, тряска).
import React, { useState, useEffect } from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, Img, Audio, Sequence, delayRender, continueRender } from "remotion";
import { Caveman, CaveDefs, HERO, KID, INK, hipLocal } from "./caveman";
import { faceAt, valAt, eio, ss, lerp, noise } from "./anim";
import { Fire, FireDefs, Smoke, Bird, BerryBush, DrillStick, SkyDawn } from "./props";
import { VOICE } from "./voice_utro2";

const FPS = 30, VO = 0.15;
export const UTRO2_FRAMES = Math.round((VOICE.dur + VO + 2.2) * FPS);
const words = VOICE.words as { t: number; w: string }[];
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}-]/gu, "");
const at = (w: string, n = 1) => { let k = 0; for (const x of words) if (norm(x.w) === norm(w) && ++k === n) return x.t; throw new Error("нет слова " + w); };
const T = (w: string, n = 1) => Math.round((at(w, n) + VO) * FPS);
const fontP = typeof window !== "undefined" ? Promise.all(["cyrillic", "latin"].map(n => new FontFace("AncMont", `url(${staticFile(`towers/fonts/Montserrat-${n}.woff2`)}) format("woff2")`, { weight: "100 900", unicodeRange: n === "latin" ? "U+0000-00FF, U+2000-206F" : "U+0400-04FF" }).load().then(x => { (document as any).fonts.add(x); }).catch(() => {}))) : Promise.resolve();

type Cam = [number, number, number]; // центр кадра x, y, зум
type Loc = "cave" | "sav" | "forest";
type Cut = { f0: number; loc: Loc; c0: Cam; c1: Cam; shake?: number; night?: number };

const Clouds: React.FC<{ f: number; y?: number }> = ({ f, y = 90 }) => <g>{[0, 1, 2].map(i => { const cx = ((i * 700 + f * (0.7 + i * 0.25)) % 2400) - 240; return <g key={i} transform={`translate(${cx} ${y + i * 60}) scale(${0.8 + i * 0.15})`}><ellipse cx={-40} cy={-22} rx={50} ry={34} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={30} cy={-26} rx={56} ry={38} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={0} rx={110} ry={34} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={-40} cy={-18} rx={46} ry={28} fill="#fff" /><ellipse cx={30} cy={-22} rx={52} ry={32} fill="#fff" /><ellipse cx={0} cy={4} rx={104} ry={28} fill="#fff" /></g>; })}</g>;

export const Utro2: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender("anc-font"));
  useEffect(() => { fontP.then(() => continueRender(h)); }, [h]);
  const END = UTRO2_FRAMES;

  // ── ключевые моменты
  const tCnt = T("Пятьдесят") - 3, tWake = T("Гоша", 2) - 3, tHol = T("холода"), tZa = T("За") - 2;
  const tSpich = T("Спичек") - 2, tEst = T("Есть") - 2, tRuki = T("руки") - 3, tOn = T("Он") - 2, tLad = T("ладони") - 2;
  const tDym = T("Дымок") - 2, tNich = T("ничего") - 2, tEshe = T("Ещё") - 2, tFast = T("Быстрее") - 1, tFire = T("Огонь", 2) - 1;
  const tSpas = T("Гоша", 3) - 2, tNo = T("Но") - 2, tA = T("А") - 2, tYag = T("ягоды") - 2, tKto = T("кто-то") - 3, tDoed = T("доедает");

  // ── ПЕЩЕРА: состояние героя по времени
  const [px, py] = [1545, 848];           // кострище
  const SH = 0.95, sx = px - 90, sy = py + 26, stickX = 70;
  const hx = sx - stickX * SH, hy = sy + 26; // герой у костра (присел)
  const headPit: [number, number] = [hx + 8, hy - 205];
  const fireK = ss((f - tFire) / 10);
  // интенсивность трения: 1-я попытка, пауза, 2-я быстрее
  const rubOn = valAt(f, [[0, 0], [tOn, 1], [tNich + 4, 0], [tEshe + 8, 1.6], [tFire + 4, 0]], 5);
  const rubAmp = Math.min(1, rubOn);
  const osc = Math.sin(f * (0.9 + 0.5 * Math.max(0, rubOn - 1))) * 13 * rubAmp;
  const smoke1 = valAt(f, [[0, 0], [tDym - 8, 1], [tNich, 0]], 10) + valAt(f, [[0, 0], [tFast, 1], [tFire + 10, 0.3]], 10);
  const pitFace = faceAt(f, [[0, "scared"], [tCnt, "sad"], [tZa, "sad"], [tSpich, "think"], [tEst, "neutral"], [tRuki, "think"], [tOn, "angry"], [tDym, "happy"], [tNich + 2, "sad"], [tEshe, "angry"], [tFire, "shock"], [tFire + 12, "laugh"], [tNo + 4, "scared"]], 9);
  const hold = f >= tEst + 18;   // палки в руках
  const lookPalms = valAt(f, [[0, 0], [tRuki, 1], [tOn - 2, 0]], 8);
  const shrug = valAt(f, [[0, 0], [tSpich, 1], [tEst - 2, 0]], 7);
  const warm = ss((f - tFire - 18) / 14) * (1 - ss((f - tNo) / 8));
  const belly = ss((f - tNo) / 8);
  const slump = valAt(f, [[0, 0], [tNich, 1], [tEshe, 0]], 8);
  const shiver = (f < tCnt ? 1 : 0) * Math.sin(f * 2.1) * 1.8;
  const handR: [number, number] =
    belly > 0.01 ? [lerp(120, 14, belly), lerp(-110, -112, belly)] :
    warm > 0.01 ? [lerp(70, 128, warm), lerp(-120, -112, warm)] :
    rubAmp > 0.05 ? [stickX + osc, -62] :
    shrug > 0.01 ? [lerp(40, 92, shrug), lerp(-120, -165, shrug)] :
    lookPalms > 0.01 ? [lerp(70, 34, lookPalms), lerp(-62, -205, lookPalms)] :
    hold ? [stickX, -62] : f >= tEst ? [lerp(40, stickX, ss((f - tEst) / 18)), lerp(-120, -62, ss((f - tEst) / 18))] :
    f < tCnt ? [26, -150] : [40, -120];
  const handL: [number, number] =
    belly > 0.01 ? [lerp(100, -10, belly), lerp(-100, -100, belly)] :
    warm > 0.01 ? [lerp(60, 112, warm), lerp(-100, -94, warm)] :
    rubAmp > 0.05 ? [stickX - osc, -42] :
    shrug > 0.01 ? [lerp(30, -60, shrug), lerp(-110, -165, shrug)] :
    lookPalms > 0.01 ? [lerp(60, 0, lookPalms), lerp(-42, -200, lookPalms)] :
    hold ? [stickX, -42] : f >= tEst ? [lerp(30, stickX, ss((f - tEst - 3) / 18)), lerp(-110, -42, ss((f - tEst - 3) / 18))] :
    f < tCnt ? [-14, -150] : [30, -110];
  const bob = rubAmp * Math.sin(f * 0.9) * 2 - fireK * 4 + slump * 10 + Math.sin(f * 0.1) * 1.5;
  const pitHero = <Caveman x={hx + shiver} y={hy + bob} s={SH} f={f} look={HERO} face={pitFace} blinkOff={9} gaze={lookPalms > 0.5 ? 0.9 : warm > 0.3 ? 0.8 : 0.6}
    pose={{ crouch: 0.85, lean: 0.14 - fireK * 0.08 + slump * 0.12, tilt: slump * 0.1 + shrug * -0.08, handR, handL }} />;
  // на лежанке (сцена пробуждения)
  const [bx, by] = [600, 712], S3 = 0.9;
  const sitK = eio((f - T("просыпается") - 4) / 24);
  const cold = ss((f - tHol + 4) / 10);
  const bedFace = faceAt(f, [[0, "sleep"], [T("просыпается"), "tired"], [tHol - 2, "scared"]], 10);
  const bedShiver = cold * Math.sin(f * 2.1) * 1.8;
  const bedHero = <g transform={`translate(${bx + bedShiver} ${by}) rotate(${-90 * (1 - sitK)}) translate(0 ${-hipLocal(sitK) * S3})`}>
    <Caveman x={0} y={0} s={S3} f={f} look={HERO} face={bedFace} shadow={false} blinkOff={2}
      pose={{ fs: sitK, armL: cold > 0.01 ? [lerp(0.12, 1.15, cold), lerp(0.15, 2.0, cold)] : undefined, armR: cold > 0.01 ? [lerp(0.12, 1.0, cold), lerp(0.15, 2.1, cold)] : undefined, tilt: cold * 0.06 }} />
  </g>;
  const headBed: [number, number] = [bx + 6, by - 128];
  const onBed = f >= tWake && f < tZa;
  const cave = <g>
    <path d="M 1100 250 L 1500 250 L 1200 1080 L 300 1080 Z" fill="#ffd9a0" opacity={onBed ? 0.18 : 0.08} style={{ mixBlendMode: "screen" }} />
    <rect x={0} y={0} width={1920} height={1080} fill="#ff9a3a" opacity={fireK * 0.2} style={{ mixBlendMode: "screen" }} />
    {/* последний дымок над пеплом */}
    <Smoke x={px} y={py - 10} f={f} k={f < tCnt ? 0.35 * (1 - ss(f / 120)) + 0.1 : f >= tZa && f < tSpich ? 0.5 * (1 - ss((f - tZa) / 40)) : 0} n={2} c="#bdb6ad" />
    <Fire x={px - 10} y={py + 4} k={fireK} f={f} s={0.95} />
    {f >= tEst - 6 && f < tFire + 20 && <g opacity={1 - ss((f - tFire - 6) / 14)}><DrillStick x={sx} y={sy} h={95} f={f} spin={rubAmp} /></g>}
    <Smoke x={sx} y={sy - 10} f={f} k={Math.min(1, smoke1) * 0.9} n={4} c="#d6d0c6" />
    {onBed ? bedHero : pitHero}
    {/* пар изо рта от холода */}
    {f < tCnt && <Smoke x={headPit[0] + 40} y={headPit[1] + 20} f={f} k={0.45} n={3} c="#ffffff" h={120} />}
    {onBed && cold > 0.05 && <Smoke x={headBed[0] + 44} y={headBed[1] + 20} f={f} k={cold * 0.5} n={3} c="#ffffff" h={120} />}
    {/* урчание живота */}
    {belly > 0.05 && [0, 1, 2].map(i => { const k = ((f - tNo) / 14 + i / 3) % 1; return <path key={i} d={`M ${hx + 70 + k * 40} ${hy - 110 - i * 14} q 8 -8 16 0 q 8 8 16 0`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={belly * Math.sin(k * Math.PI)} />; })}
  </g>;

  // ── САВАННА: рассвет и счётчик
  const dawn = ss((f - tCnt) / (tWake - tCnt + 20));
  const counter = Math.round(50000 * eio((f - tCnt) / (T("назад") - tCnt)) / 100) * 100;
  const sav = <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#1b1340" opacity={(1 - dawn) * 0.5} style={{ mixBlendMode: "multiply" }} />
    {[0, 1, 2, 3].map(i => <Bird key={i} x={(f - tCnt) * (4 + i * 0.5) + 500 + i * 80} y={300 + Math.sin(i * 2) * 40 + noise(f / 30, i) * 10} s={0.6 + i * 0.07} f={f} seed={i} />)}
    <g opacity={ss((f - tCnt) / 5)} transform="translate(960 380)">
      <text textAnchor="middle" fontFamily="AncMont" fontWeight={900} fontSize={150} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">{counter.toLocaleString("ru-RU").replace(/,/g, " ")}</text>
      <text y={80} textAnchor="middle" fontFamily="AncMont" fontWeight={800} fontSize={58} fill="#ffd34d" stroke={INK} strokeWidth={10} paintOrder="stroke">лет назад</text>
    </g>
  </g>;

  // ── ЛЕС: идёт к кусту, куст трясётся, малыш доедает ягоды
  const [bushX, bushY] = [1560, 1080], S8 = 1.15;
  const wk8 = eio((f - tA) / 46);
  const g8x = lerp(760, 1190, wk8), g8sp = Math.max(0, lerp(760, 1190, eio((f + 1 - tA) / 46)) - g8x);
  const shake = valAt(f, [[0, 0], [tYag + 4, 1], [tKto + 14, 0.25], [END, 0]], 6);
  const berries = lerp(1, 0.1, ss((f - tYag - 4) / 34));
  const kidUp = eio((f - tKto - 2) / 14);
  const g8face = faceAt(f, [[0, "happy"], [tYag + 10, "think"], [tKto + 6, "shock"], [tDoed + 30, "sad"]], 9);
  const kidFace = faceAt(f, [[0, "chew"], [tDoed + 34, "laugh"]], 10);
  const reach = valAt(f, [[0, 0], [tYag - 4, 1], [tKto + 4, 0]], 10);
  const forest = <g>
    <Caveman x={g8x} y={1040} s={S8} f={f} look={HERO} face={g8face} gaze={f > tKto ? 1 : 0.4}
      pose={{ walk: (g8x - 760) * Math.PI / (97 * S8), stride: Math.min(1, g8sp / 5), handR: reach > 0.02 ? [lerp(40, 150, reach), lerp(-120, -175, reach)] : undefined, handL: reach > 0.02 ? [lerp(30, 90, reach), lerp(-110, -140, reach)] : undefined }} blinkOff={8} />
    {kidUp > 0.001 && <g>
      <Caveman x={bushX - 40} y={bushY + 40 - kidUp * 210} s={1.25} f={f} look={KID} face={kidFace} chew={f < tDoed + 34 ? 1 : 0} flip shadow={false} blinkOff={13} pose={{ armL: [2.4, 0.5], armR: [2.6, 0.3] }} />
      <ellipse cx={bushX - 40} cy={bushY + 40 - kidUp * 210 - 222 * 1.25 * 0.72} rx={20} ry={9} fill="#c81e2a" opacity={0.75} />
    </g>}
    <BerryBush x={bushX} y={bushY} s={1.0} f={f} shake={shake} berries={berries} />
  </g>;
  const headG8: [number, number] = [1190, 1040 - 250 * S8], kidHead: [number, number] = [bushX - 40, bushY + 40 - 210 - 250 * 0.9];

  // ── МОНТАЖ: план = место + движение камеры
  const C = (x: number, y: number, z: number): Cam => [x, y, z];
  const cuts: Cut[] = [
    { f0: 0, loc: "cave", c0: C(px, py - 30, 3.4), c1: C(px - 20, py - 50, 3.0), night: 1 },                                  // пепел, последний дымок
    { f0: T("загорится") - 2, loc: "cave", c0: C(headPit[0] + 20, headPit[1] + 10, 3.2), c1: C(headPit[0], headPit[1], 3.6), night: 1, shake: 2 }, // испуганное лицо
    { f0: T("Гоша") - 2, loc: "cave", c0: C(hx + 60, hy - 140, 2.2), c1: C(hx + 20, hy - 220, 1.35), night: 1 },              // отъезд: один в тёмной пещере
    { f0: tCnt, loc: "sav", c0: C(960, 420, 1.35), c1: C(960, 560, 1.04) },                                                    // 50 000 лет назад
    { f0: tWake, loc: "cave", c0: C(560, 600, 1.7), c1: C(600, 620, 1.9) },                                                    // просыпается
    { f0: tHol - 2, loc: "cave", c0: C(headBed[0] + 10, headBed[1] + 20, 3.0), c1: C(headBed[0], headBed[1] + 10, 3.3), shake: 2.5 }, // дрожит
    { f0: tZa, loc: "cave", c0: C(px - 30, py - 40, 3.0), c1: C(px - 140, py - 120, 2.1) },                                   // погасший костёр → Гоша
    { f0: tSpich, loc: "cave", c0: C(hx + 40, hy - 180, 2.3), c1: C(hx + 30, hy - 170, 2.5) },                                 // «спичек нет» — разводит руками
    { f0: tEst, loc: "cave", c0: C(sx, sy - 40, 3.6), c1: C(sx - 30, sy - 60, 3.2) },                                         // две палки
    { f0: tRuki, loc: "cave", c0: C(headPit[0] + 20, headPit[1] + 30, 2.9), c1: C(headPit[0] + 10, headPit[1] + 20, 3.2) },     // смотрит на руки
    { f0: tOn, loc: "cave", c0: C(hx + 70, hy - 190, 1.75), c1: C(hx + 70, hy - 200, 1.95), shake: 1.5 },                      // трёт
    { f0: tLad, loc: "cave", c0: C(sx - 30, sy - 90, 3.0), c1: C(sx - 30, sy - 90, 3.3), shake: 4 },                         // ладони крупно
    { f0: tDym, loc: "cave", c0: C(sx - 30, sy - 140, 2.4), c1: C(sx - 40, sy - 160, 2.8) },                                  // дымок!
    { f0: tNich, loc: "cave", c0: C(hx + 60, hy - 150, 2.2), c1: C(hx + 50, hy - 140, 1.9) },                                 // ничего…
    { f0: tEshe, loc: "cave", c0: C(headPit[0] + 10, headPit[1] + 10, 3.2), c1: C(headPit[0], headPit[1], 3.7) },             // решимость
    { f0: tFast, loc: "cave", c0: C(sx - 30, sy - 90, 2.9), c1: C(sx - 30, sy - 100, 3.4), shake: 7 },                        // быстрее!
    { f0: tFire, loc: "cave", c0: C(px - 60, py - 110, 3.0), c1: C(hx + 120, hy - 170, 1.7), shake: 9 },                     // огонь!
    { f0: tSpas, loc: "cave", c0: C(hx + 100, hy - 160, 1.45), c1: C(hx + 60, hy - 170, 1.7) },                               // греет руки, смеётся
    { f0: tNo, loc: "cave", c0: C(hx + 30, hy - 140, 2.3), c1: C(hx + 30, hy - 130, 2.7) },                                   // живот пустой
    { f0: tA, loc: "forest", c0: C(1000, 760, 1.15), c1: C(1240, 760, 1.3) },                                                 // в лес к ягодам
    { f0: tYag + 6, loc: "forest", c0: C(bushX - 60, 920, 2.0), c1: C(bushX - 60, 900, 2.3), shake: 1.5 },                   // куст трясётся, ягоды пропадают
    { f0: tKto + 2, loc: "forest", c0: C(kidHead[0], kidHead[1] + 90, 2.3), c1: C(kidHead[0], kidHead[1] + 60, 2.6) },        // малыш жуёт
    { f0: tDoed + 14, loc: "forest", c0: C(headG8[0] + 20, headG8[1] + 20, 2.8), c1: C(headG8[0] + 10, headG8[1] + 10, 3.2) }, // Гоша в шоке
    { f0: tDoed + 34, loc: "forest", c0: C(1350, 820, 1.6), c1: C(1350, 800, 1.75) },                                         // оба
  ];
  let ci = 0; for (let i = 0; i < cuts.length; i++) if (f >= cuts[i].f0) ci = i;
  const cut = cuts[ci], cEnd = ci + 1 < cuts.length ? cuts[ci + 1].f0 : END;
  const k = eio((f - cut.f0) / Math.max(1, cEnd - cut.f0));
  let [cx, cy, z] = cut.c0.map((v, j) => lerp(v, cut.c1[j], k));
  const sh = cut.shake ?? 0.6;
  cx += noise(f / 3, 1) * sh * 3 / z * 2; cy += noise(f / 3, 4) * sh * 3 / z * 2;
  cx = Math.min(1920 - 960 / z, Math.max(960 / z, cx)); cy = Math.min(1080 - 540 / z, Math.max(540 / z, cy));
  // вспышка на «Огонь»
  const flash = f >= tFire - 1 ? Math.max(0, 1 - (f - tFire + 1) / 7) : 0;
  const bg = cut.loc === "cave" ? "cave.jpg" : cut.loc === "sav" ? "savanna_k.png" : "forest_k.png";
  const sky = cut.loc === "sav" ? <SkyDawn k={dawn} f={f} sunX={1560} sunY0={470} sunY1={170} horizon={420} />
    : cut.loc === "forest" ? <g><rect x={0} y={0} width={1920} height={800} fill="#9fd8f7" /><Clouds f={f} y={150} /></g> : null;

  const sfx = (src: string, from: number, dur: number, vol: number, fade = 8) => <Sequence from={from} durationInFrames={Math.max(2, dur)}><Audio src={staticFile(src)} volume={(fr) => vol * Math.min(1, fr / fade, (dur - fr) / fade)} /></Sequence>;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})` }}>
        {sky && <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>{sky}</svg>}
        <Img src={staticFile(`anc/bg/${bg}`)} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }} />
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
          <CaveDefs f={f} /><FireDefs />
          {cut.loc === "cave" ? cave : cut.loc === "sav" ? sav : forest}
          {cut.night ? <rect x={0} y={0} width={1920} height={1080} fill="#1c2a5e" opacity={0.55} style={{ mixBlendMode: "multiply" }} /> : null}
        </svg>
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: "#fff3c8", opacity: flash * 0.8 }} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent ${cut.night ? 40 : 60}%, rgba(0,0,0,${cut.night ? 0.6 : 0.28}) 100%)` }} />
      <Sequence from={Math.round(VO * FPS)}><Audio src={staticFile("anc/utro2/voice.mp3")} /></Sequence>
      <Audio src={staticFile("anc/music/Carefree.mp3")} volume={(fr) => (fr < tCnt ? 0 : 0.1) * Math.min(1, (fr - tCnt) / 20, (END - fr) / 30)} />
      {sfx("ameise/sfx/breath.mp3", 0, tCnt, 0.3)}
      {sfx("ameise/sfx/amb_dawn.mp3", tCnt, tWake - tCnt + 6, 0.35)}
      {sfx("ameise/sfx/breath.mp3", tHol - 4, 40, 0.25)}
      {sfx("anc/sfx/rub.mp3", tOn, tNich - tOn + 4, 0.3, 5)}
      {sfx("anc/sfx/rub.mp3", tEshe + 6, tFire - tEshe - 4, 0.38, 4)}
      {sfx("anc/sfx/ignite.mp3", tFire - 3, 36, 0.55, 2)}
      {sfx("anc/sfx/fire.mp3", tFire, tA - tFire + 4, 0.28)}
      {sfx("ameise/sfx/steps_leaves.mp3", tA, 46, 0.22)}
      {sfx("ameise/sfx/blackbird.mp3", tA, END - tA, 0.2)}
      {sfx("anc/sfx/bush.mp3", tYag + 4, 30, 0.45, 3)}
      {sfx("anc/sfx/bush.mp3", tKto, 30, 0.4, 3)}
    </AbsoluteFill>
  );
};
