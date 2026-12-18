// Проба «Утро в каменном веке» (≈23 с, русская озвучка). 2D: фоны из нейросети + свои живые персонажи.
import React, { useState, useEffect } from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, Img, Audio, Sequence, delayRender, continueRender } from "remotion";
import { Caveman, CaveDefs, HERO, KID, INK, hipLocal } from "./caveman";
import { faceAt, valAt, eio, ss, lerp, noise, FACES } from "./anim";
import { Fire, FireDefs, Smoke, Mammoth, Bird, BerryBush, DrillStick, SkyDawn } from "./props";
import { VOICE } from "./voice_utro";

const FPS = 30, VO = 0.2;
export const UTRO_FRAMES = Math.round((VOICE.dur + VO + 1.4) * FPS);
const words = VOICE.words as { t: number; w: string }[];
const at = (w: string, n = 1) => { let k = 0; for (const x of words) if (x.w.toLowerCase().startsWith(w.toLowerCase()) && ++k === n) return x.t; throw new Error("нет слова " + w); };
const F = (t: number) => Math.round((t + VO) * FPS);
const fontP = typeof window !== "undefined" ? Promise.all(["cyrillic", "latin"].map(n => new FontFace("AncMont", `url(${staticFile(`towers/fonts/Montserrat-${n}.woff2`)}) format("woff2")`, { weight: "100 900", unicodeRange: n === "latin" ? "U+0000-00FF, U+2000-206F" : "U+0400-04FF" }).load().then(x => { (document as any).fonts.add(x); }).catch(() => {}))) : Promise.resolve();
const font = `@font-face{font-family:Montserrat;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");font-weight:100 900}`;

// камера: точка фокуса и зум, плавно по ключам [кадр, fx, fy, зум]
const camAt = (f: number, keys: [number, number, number, number][]) => {
  let c = keys[0].slice(1) as number[];
  for (let i = 1; i < keys.length; i++) {
    const [k0] = keys[i - 1], [k1, ...v] = keys[i];
    if (f <= k0) break;
    const t = eio((f - k0) / Math.max(1, k1 - k0));
    c = c.map((x, j) => lerp(x, v[j], t));
  }
  return c;
};
const Shot: React.FC<{ f0: number; f1: number; f: number; cam: number[]; children: React.ReactNode; bg: string; sky?: React.ReactNode; fade?: number }> = ({ f0, f1, f, cam, children, bg, sky, fade = 3 }) => {
  if (f < f0 - fade || f > f1 + fade) return null;
  const op = Math.min(ss((f - f0 + fade) / fade), 1);
  const [fx, fy, z] = cam;
  return <AbsoluteFill style={{ opacity: op }}>
    <AbsoluteFill style={{ transformOrigin: `${fx}px ${fy}px`, transform: `scale(${z})` }}>
      {sky && <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>{sky}</svg>}
      <Img src={staticFile(`anc/bg/${bg}`)} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1072 * 1.0075 }} />
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
        <CaveDefs f={f} /><FireDefs />
        {children}
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>;
};
const Clouds: React.FC<{ f: number; y?: number; op?: number }> = ({ f, y = 90, op = 1 }) => <g opacity={op}>{[0, 1, 2].map(i => { const cx = ((i * 700 + f * (0.7 + i * 0.25)) % 2400) - 240; return <g key={i} transform={`translate(${cx} ${y + i * 60}) scale(${0.8 + i * 0.15})`}><ellipse cx={-40} cy={-22} rx={50} ry={34} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={30} cy={-26} rx={56} ry={38} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={0} rx={110} ry={34} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={-40} cy={-18} rx={46} ry={28} fill="#fff" /><ellipse cx={30} cy={-22} rx={52} ry={32} fill="#fff" /><ellipse cx={0} cy={4} rx={104} ry={28} fill="#fff" /></g>; })}</g>;

export const Utro: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender("anc-font"));
  useEffect(() => { fontP.then(() => continueRender(h)); }, [h]);
  // границы планов (по словам озвучки)
  const A = { s1: 0, s3: F(at("Гоша")) - 4, s4: F(at("За")) - 4, s5: F(at("первым")) - 8, s6: F(at("Гоша", 2)) - 4, s7: F(at("Вдали")) - 6, s8: F(at("А")) - 6, s9: F(at("Если")) - 6, end: UTRO_FRAMES };

  // ── 1. Саванна: ночь → рассвет, счётчик «50 000 лет назад»
  const dawn = ss((f - 10) / (F(at("Рассвет")) + 40 - 10));
  const counter = Math.round(50000 * eio((f - 4) / (F(at("назад")) - 4)) / 100) * 100;
  const cntOp = ss((f - 2) / 8) * (1 - ss((f - F(at("Рассвет")) - 6) / 10));
  const s1 = <Shot f0={A.s1} f1={A.s3} f={f} bg="savanna_k.png" cam={camAt(f, [[0, 960, 380, 1.18], [A.s3, 960, 600, 1.04]])}
    sky={<SkyDawn k={dawn} f={f} sunX={1560} sunY0={470} sunY1={170} horizon={420} />}>
    <rect x={0} y={0} width={1920} height={1080} fill="#1b1340" opacity={(1 - dawn) * 0.55} style={{ mixBlendMode: "multiply" }} />
    {[0, 1, 2, 3, 4].map(i => <Bird key={i} x={((f - 30) * (3 + i * 0.4)) - 200 + i * 70} y={260 + Math.sin(i * 2) * 40 + noise(f / 30, i) * 10} s={0.6 + i * 0.07} f={f} seed={i} />)}
    <g opacity={cntOp} transform={`translate(960 330)`}>
      <text textAnchor="middle" fontFamily="AncMont" fontWeight={900} fontSize={150} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">{counter.toLocaleString("ru-RU").replace(/,/g, " ")}</text>
      <text y={80} textAnchor="middle" fontFamily="AncMont" fontWeight={800} fontSize={58} fill="#ffd34d" stroke={INK} strokeWidth={10} paintOrder="stroke">лет назад</text>
    </g>
  </Shot>;

  // ── 2. Пещера: спит → просыпается → садится → мёрзнет
  const tWake = F(at("просыпается")), tSit = F(at("шкурах")), tCold = F(at("холодной"));
  const sitK = eio((f - tSit) / 26);
  const cold = valAt(f, [[0, 0], [tCold, 1], [A.s4, 1]], 10);
  const [bx, by] = [600, 712]; // бедро на лежанке
  const S3 = 0.9;
  const hl = hipLocal(sitK) * S3;
  const s3face = faceAt(f, [[0, "sleep"], [tWake, "tired"], [tSit + 10, "neutral"], [tCold, "sad"]], 16);
  const shiver = cold * Math.sin(f * 2.1) * 1.6;
  const s3 = <Shot f0={A.s3} f1={A.s4} f={f} bg="cave.jpg" cam={camAt(f, [[A.s3, 560, 640, 1.2], [A.s4, 520, 600, 1.55]])}>
    <path d="M 1100 250 L 1500 250 L 1200 1080 L 300 1080 Z" fill="#ffd9a0" opacity={0.12 + 0.12 * ss((f - A.s3) / 60)} style={{ mixBlendMode: "screen" }} />
    <g transform={`translate(${bx + shiver} ${by}) rotate(${-90 * (1 - sitK)}) translate(0 ${-hl})`}>
      <Caveman x={0} y={0} s={S3} f={f} look={HERO} face={s3face} shadow={false} blinkOff={2}
        pose={{ fs: sitK, armL: cold > 0.01 ? [lerp(0.12, 1.15, cold), lerp(0.15, 2.0, cold)] : undefined, armR: cold > 0.01 ? [lerp(0.12, 1.0, cold), lerp(0.15, 2.1, cold)] : undefined, tilt: cold * 0.06 }} />
    </g>
    {/* пар изо рта от холода */}
    {cold > 0.05 && <Smoke x={bx + 50} y={by - 250 * S3 * 0.95} f={f} k={cold * 0.5} n={3} c="#ffffff" />}
  </Shot>;

  // ── 3. Холодный кострище
  const [px, py] = [1545, 848];
  const s4face = faceAt(f, [[0, "sad"], [A.s4 + 30, "think"]], 18);
  const sigh = Math.sin(ss((f - A.s4 - 12) / 30) * Math.PI) * 6;
  const s4 = <Shot f0={A.s4} f1={A.s5} f={f} bg="cave.jpg" cam={camAt(f, [[A.s4, px - 120, py - 120, 1.7], [A.s5, px - 90, py - 100, 1.9]])} fade={3}>
    <Smoke x={px} y={py - 10} f={f} k={0.6 * (1 - ss((f - A.s4) / 40))} n={2} c="#bdb6ad" />
    <Caveman x={px - 250} y={py + 50 + sigh} s={0.85} f={f} look={HERO} face={s4face} pose={{ crouch: 0.9, armL: [0.6, 0.9], armR: [0.7, 0.9], tilt: 0.12, lean: 0.12 }} blinkOff={9} gaze={0.8} />
  </Shot>;

  // ── 4. Добывает огонь трением, вспыхивает пламя
  const tFire = F(at("огонь"));
  const rub = f < tFire + 6 ? 1 : 1 - ss((f - tFire - 6) / 10);
  const fireK = ss((f - tFire) / 16);
  const sx = px - 90, sy = py + 26, SH = 0.95;
  const stickX = 70; // локально у героя
  const osc = Math.sin(f * 0.9) * 12 * rub;
  const s5face = faceAt(f, [[0, "think"], [A.s5 + 12, "angry"], [tFire, "shock"], [tFire + 12, "laugh"]], 10);
  const smokeK = ss((f - A.s5 - 20) / 30) * (1 - fireK * 0.6);
  const s5 = <Shot f0={A.s5} f1={A.s6} f={f} bg="cave.jpg" cam={camAt(f, [[A.s5, px - 110, py - 110, 2.0], [tFire, px - 90, py - 120, 2.15], [A.s6, px - 80, py - 140, 2.0]])} fade={3}>
    <rect x={0} y={0} width={1920} height={1080} fill="#ff9a3a" opacity={fireK * 0.18} style={{ mixBlendMode: "screen" }} />
    <Fire x={px - 10} y={py + 4} k={fireK} f={f} s={0.95} />
    {rub > 0.02 && <g opacity={rub}><DrillStick x={sx} y={sy} h={95} f={f} spin={rub} /></g>}
    <Smoke x={sx} y={sy - 10} f={f} k={smokeK * 0.8} n={4} c="#d6d0c6" />
    <Caveman x={sx - stickX * SH} y={sy + 26} s={SH} f={f} look={HERO} face={s5face} blinkOff={9} gaze={0.6}
      pose={{ crouch: 0.85, lean: 0.14 - fireK * 0.1, bob: -fireK * 6, handR: rub > 0.5 ? [stickX + osc, -62] : [70, -120], handL: rub > 0.5 ? [stickX - osc, -42] : [40, -130] }} />
  </Shot>;

  // ── 5. Лагерь: огонь горит, Гоша выходит из пещеры
  const [cx0, cy0] = [440, 640], [fx0, fy0] = [1230, 796];
  const wk = eio((f - A.s6 + 4) / (A.s7 - A.s6 + 6));
  const gx = lerp(cx0 + 30, 860, wk), gy = lerp(cy0 + 10, 930, wk), gs = lerp(0.5, 1.0, wk);
  const gsp = Math.hypot(lerp(cx0 + 30, 860, eio((f + 1 - A.s6 + 4) / (A.s7 - A.s6 + 6))) - gx, 1);
  const s6 = <Shot f0={A.s6} f1={A.s7} f={f} bg="camp_k.png" cam={camAt(f, [[A.s6, 760, 640, 1.12], [A.s7, 900, 700, 1.22]])} sky={<g><rect x={0} y={0} width={1920} height={700} fill="#8fd0f5" /><Clouds f={f} /></g>}>
    <Smoke x={fx0} y={fy0 - 60} f={f} k={0.8} n={6} />
    <Fire x={fx0} y={fy0 + 6} k={1} f={f} s={0.75} />
    <Caveman x={gx} y={gy} s={gs} f={f} look={HERO} face={FACES.happy} pose={{ walk: (gx - cx0) * Math.PI / (97 * gs), stride: Math.min(1, gsp / 6), lean: 0.05 }} blinkOff={4} />
  </Shot>;

  // ── 6. Саванна днём: вдали бредут мамонты, Гоша смотрит из-под ладони
  const mph = (f - A.s7) * 0.12;
  const s7face = faceAt(f, [[0, "happy"], [A.s7 + 25, "shock"], [A.s7 + 45, "laugh"]], 12);
  const s7 = <Shot f0={A.s7} f1={A.s8} f={f} bg="savanna_k.png" cam={camAt(f, [[A.s7, 1100, 560, 1.12], [A.s8, 820, 560, 1.18]])} sky={<g><SkyDawn k={1} f={f} sunX={1500} sunY0={150} sunY1={150} horizon={420} /><Clouds f={f} y={110} /></g>}>
    {[[420, 560, 0.3, 0], [620, 585, 0.36, 1.7], [260, 600, 0.4, 3.1]].map(([mx, my, ms, o], i) => <Mammoth key={i} x={mx + (f - A.s7) * 0.9} y={my} s={ms} phase={mph + o} f={f + i * 20} />)}
    {[0, 1, 2].map(i => <Bird key={i} x={700 + (f - A.s7) * 2.4 + i * 60} y={250 + i * 20} s={0.55} f={f} seed={i} />)}
    <Caveman x={1560} y={1090} s={1.55} f={f} look={HERO} face={s7face} flip pose={{ handR: [42, -276], handL: [26, -150] }} blinkOff={6} gaze={1} />
  </Shot>;

  // ── 7. Лес: идёт к кусту, срывает ягоду, ест
  const [bushX, bushY] = [1560, 1080];
  const wk8 = eio((f - A.s8) / 40);
  const g8x = lerp(820, 1190, wk8), g8sp = Math.max(0, lerp(820, 1190, eio((f + 1 - A.s8) / 40)) - g8x);
  const tPick = F(at("ягоды")) - 2;
  const pick = valAt(f, [[0, 0], [tPick, 1], [tPick + 16, 2], [tPick + 30, 3], [tPick + 50, 4]], 12); // 0 идёт,1 тянется,2 сорвал,3 ест,4 опустил руку
  const reach = Math.min(1, pick), toMouth = ss(pick - 1.6);
  const S8 = 1.15;
  const drop = ss(pick - 3);
  const ht0: [number, number] = [lerp(30, 150, reach * (1 - toMouth)) + toMouth * 6, lerp(-120, -190, reach) + toMouth * (-232 + 190)];
  const handTgt: [number, number] = [lerp(ht0[0], 34, drop), lerp(ht0[1], -112, drop)];
  const berryW = [g8x + handTgt[0] * S8, 1040 + handTgt[1] * S8];
  const tIf = F(at("Если")), tAte = F(at("съели")), tYou = F(at("тебя"));
  const kidUp = eio((f - tAte + 10) / 18);
  const shake = valAt(f, [[0, 0], [tIf, 1], [tAte + 10, 0.3], [tYou + 20, 0]], 6);
  const berries = lerp(1, 0.12, ss((f - tIf) / 30));
  const g8face = faceAt(f, [[0, "happy"], [tPick + 30, "chew"], [tAte - 2, "shock"], [tYou + 12, "laugh"]], 10);
  const kidFace = faceAt(f, [[0, "chew"], [tYou, "laugh"]], 10);
  const s8 = <Shot f0={A.s8} f1={A.end + 10} f={f} bg="forest_k.png" cam={camAt(f, [[A.s8, 1100, 760, 1.08], [tPick + 30, 1280, 760, 1.22], [tAte, 1360, 740, 1.3], [A.end, 1340, 740, 1.38]])} sky={<g><rect x={0} y={0} width={1920} height={800} fill="#9fd8f7" /><Clouds f={f} y={150} /></g>}>
    <Caveman x={g8x} y={1040} s={S8} f={f} look={HERO} face={g8face} chew={pick > 2.6 && f < tAte - 2 ? 1 : 0} gaze={f > tAte - 4 ? 1 : 0.4}
      pose={{ walk: (g8x - 820) * Math.PI / (97 * S8), stride: Math.min(1, g8sp / 5), handR: pick > 0.05 ? handTgt : undefined, handL: pick > 0.05 && pick < 2 ? [lerp(10, 100, reach), lerp(-110, -150, reach)] : undefined }} blinkOff={8} />
    {pick > 1.6 && pick < 2.95 && <g transform={`translate(${berryW[0]} ${berryW[1]}) scale(${S8 * (1 - ss((pick - 2.8) / 0.15))})`}><circle r={11} fill="#d8282f" stroke={INK} strokeWidth={4} /></g>}
    {/* малыш за кустом */}
    {kidUp > 0.001 && <g>
      <Caveman x={bushX - 40} y={bushY + 40 - kidUp * 210} s={1.25} f={f} look={KID} face={kidFace} chew={f < tYou ? 1 : 0} flip shadow={false} blinkOff={13} pose={{ armL: [2.4, 0.5], armR: [2.6, 0.3] }} />
      <ellipse cx={bushX - 40} cy={bushY + 40 - kidUp * 210 - 222 * 1.25 * 0.72} rx={20} ry={9} fill="#c81e2a" opacity={0.75} />
    </g>}
    <BerryBush x={bushX} y={bushY} s={1.0} f={f} shake={shake} berries={berries} />
  </Shot>;

  const sfx = (src: string, from: number, dur: number, vol: number, fade = 10) => <Sequence from={from} durationInFrames={dur}><Audio src={staticFile(src)} volume={(fr) => vol * Math.min(1, fr / fade, (dur - fr) / fade)} /></Sequence>;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{font}</style>
      {s1}{s3}{s4}{s5}{s6}{s7}{s8}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.28) 100%)" }} />
      <Sequence from={Math.round(VO * FPS)}><Audio src={staticFile("anc/utro/voice.mp3")} /></Sequence>
      <Audio src={staticFile("anc/music/Carefree.mp3")} volume={(fr) => 0.11 * Math.min(1, fr / 20, (UTRO_FRAMES - fr) / 30)} />
      {sfx("ameise/sfx/amb_dawn.mp3", 0, A.s3 + 8, 0.35)}
      {sfx("ameise/sfx/breath.mp3", F(at("холодной")), 50, 0.25)}
      {sfx("anc/sfx/rub.mp3", A.s5 + 10, tFire - A.s5 - 4, 0.3, 6)}
      {sfx("anc/sfx/ignite.mp3", tFire - 3, 36, 0.5, 3)}
      {sfx("anc/sfx/fire.mp3", tFire, A.s7 - tFire + 6, 0.28)}
      {sfx("ameise/sfx/steps_gravel.mp3", A.s6, A.s7 - A.s6, 0.18)}
      {sfx("ameise/sfx/blackbird.mp3", A.s7 - 4, A.s8 - A.s7 + 8, 0.25)}
      {sfx("ameise/sfx/steps_leaves.mp3", A.s8, 42, 0.22)}
      {sfx("anc/sfx/bush.mp3", tIf - 2, 32, 0.45, 3)}
      {sfx("anc/sfx/bush.mp3", tAte - 12, 30, 0.4, 3)}
    </AbsoluteFill>
  );
};
