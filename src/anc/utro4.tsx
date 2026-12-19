// Проба 4 (куклы из картинок нейросети) «Утро в каменном веке» — приёмы как у Луаны: рассказ от первого лица, камера близко,
// реакции на цветных лучах, карточка знакомства, вставки предметов крупно. Персонажи — Toon (большие глаза).
import React, { useState, useEffect } from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, Img, Audio, Sequence, delayRender, continueRender } from "remotion";
import { HERO, KID, INK, hipLocal } from "./caveman";
import { Puppet, GOSHA, KID as KIDR, puppetUrls } from "./puppet";
import { usePreload } from "./puptest";
import { AMP } from "./amp_utro3";
import { faceAt, valAt, eio, ss, lerp, noise, FACES, FaceP } from "./anim";
import { Fire, FireDefs, Smoke, Bird, BerryBush, DrillStick, SkyDawn } from "./props";
import { VOICE } from "./voice_utro3";

const FPS = 30, VO = 0.15;
export const UTRO4_FRAMES = Math.round((VOICE.dur + VO + 2.4) * FPS);
const words = VOICE.words as { t: number; w: string }[];
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}-]/gu, "");
const at = (w: string, n = 1) => { let k = 0; for (const x of words) if (norm(x.w) === norm(w) && ++k === n) return x.t; throw new Error("нет слова " + w); };
const T = (w: string, n = 1) => Math.round((at(w, n) + VO) * FPS);
const fontP = typeof window !== "undefined" ? Promise.all(["cyrillic", "latin"].map(n => new FontFace("AncMont", `url(${staticFile(`towers/fonts/Montserrat-${n}.woff2`)}) format("woff2")`, { weight: "100 900", unicodeRange: n === "latin" ? "U+0000-00FF, U+2000-206F" : "U+0400-04FF" }).load().then(x => { (document as any).fonts.add(x); }).catch(() => {}))) : Promise.resolve();

type Cam = [number, number, number];
type Loc = "cave" | "sav" | "forest" | "burst";
type Cut = { f0: number; loc: Loc; c0: Cam; c1: Cam; shake?: number; night?: number; burst?: string; key?: string };

// лучи как у Луаны: фон реакций
const Burst: React.FC<{ f: number; c1: string; c2: string }> = ({ f, c1, c2 }) => {
  const n = 18, rot = f * 0.6;
  return <g>
    <rect x={0} y={0} width={1920} height={1080} fill={c1} />
    <g transform={`translate(960 600) rotate(${rot})`}>
      {Array.from({ length: n }).map((_, i) => { const a0 = (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n; return <path key={i} d={`M 0 0 L ${Math.cos(a0) * 2400} ${Math.sin(a0) * 2400} L ${Math.cos(a1) * 2400} ${Math.sin(a1) * 2400} Z`} fill={c2} />; })}
    </g>
    <circle cx={960} cy={600} r={420} fill={c2} opacity={0.35} />
  </g>;
};
const Lighter: React.FC = () => <g>
  <rect x={-55} y={-40} width={110} height={170} rx={18} fill="#e8473a" stroke={INK} strokeWidth={8} />
  <rect x={-30} y={-20} width={20} height={130} rx={8} fill="#fff" opacity={0.35} />
  <rect x={-55} y={-95} width={110} height={60} rx={8} fill="#c9ccd2" stroke={INK} strokeWidth={8} />
  {[-30, -10, 10, 30].map(x => <circle key={x} cx={x} cy={-65} r={6} fill={INK} />)}
  <path d="M 20 -100 Q 50 -150 22 -200 Q 70 -160 60 -110 Q 55 -95 20 -100 Z" fill="#ffb020" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
</g>;
const Stick: React.FC<{ l?: number; a?: number }> = ({ l = 120, a = 0 }) => <g transform={`rotate(${a})`}><path d={`M 0 ${-l / 2} L 0 ${l / 2}`} stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d={`M 0 ${-l / 2} L 0 ${l / 2}`} stroke="#8a5a30" strokeWidth={9} strokeLinecap="round" /></g>;
const Clouds: React.FC<{ f: number; y?: number }> = ({ f, y = 90 }) => <g>{[0, 1, 2].map(i => { const cx = ((i * 700 + f * (0.7 + i * 0.25)) % 2400) - 240; return <g key={i} transform={`translate(${cx} ${y + i * 60}) scale(${0.8 + i * 0.15})`}><ellipse cx={-40} cy={-22} rx={50} ry={34} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={30} cy={-26} rx={56} ry={38} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={0} rx={110} ry={34} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={-40} cy={-18} rx={46} ry={28} fill="#fff" /><ellipse cx={30} cy={-22} rx={52} ry={32} fill="#fff" /><ellipse cx={0} cy={4} rx={104} ry={28} fill="#fff" /></g>; })}</g>;
const pop = (f: number, f0: number) => { const t = Math.max(0, (f - f0) / 9); return t >= 1 ? 1 : 1 + Math.sin(t * Math.PI) * 0.12 - (1 - t) * 0.9 * (1 - t); };

// обёртка: принимает позы в единицах прежних Toon и переводит их для кукол из картинок
const Pup: React.FC<any> = ({ look, pose = {}, holdR, holdL, s = 1, f, face, chew, ...rest }) => {
  const rig = look === HERO ? GOSHA : KIDR;
  const sm = rig === GOSHA ? 1 : 0.78;
  const TS = rig.height / 330 / sm; // те же точки на экране, что и у прежних персонажей
  const conv = (tg: number[] | undefined) => tg ? [tg[0] * TS, tg[1] * TS] : undefined;
  const p2 = { ...pose, handR: conv(pose.handR), handL: conv(pose.handL) };
  const fv = f - Math.round(VO * FPS);
  const a = (i: number) => AMP[Math.max(0, Math.min(AMP.length - 1, i))] ?? 0;
  const amp = fv < 0 || fv >= AMP.length ? 0 : (a(fv - 1) + a(fv) * 2 + a(fv + 1)) / 4;
  const asleep = face && face.open < 0.15 && face.arc < 0.3;
  const talk = rig === GOSHA && !asleep ? amp * 0.6 : 0;
  const hs = (n: React.ReactNode) => n ? <g transform={`scale(${TS})`}>{n}</g> : undefined;
  return <Puppet {...rest} f={f} rig={rig} s={s * sm} face={face ?? FACES.neutral} chew={chew} pose={p2} talk={talk} holdR={hs(holdR)} holdL={hs(holdL)} />;
};

export const Utro4: React.FC = () => {
  const f = useCurrentFrame();
  usePreload([...puppetUrls(GOSHA), ...puppetUrls(KIDR)]);
  const [h] = useState(() => delayRender("anc-font"));
  useEffect(() => { fontP.then(() => continueRender(h)); }, [h]);
  const END = UTRO4_FRAMES;

  const tSled = T("следующую") - 2, tPriv = T("Привет") - 2, tPyat = T("пятьдесят") - 3, tUtro = T("Утро") - 2, tHol = T("Холодно") - 2;
  const tKost = T("Костёр") - 2, tZaj = T("А") - 2, tZato = T("Зато") - 2, tTru1 = T("Тру") - 2, tTru2 = T("Тру", 2) - 2, tLad = T("Ладони") - 2;
  const tDym = T("Дымок") - 2, tNet = T("Нет") - 1, tPok = T("Показалось") - 2, tLadno = T("Ладно") - 2, tIzo = T("Изо") - 2, tFire = T("Огонь", 2) - 1;
  const tGen = T("Я", 5) - 2, tTep = T("Теперь") - 2, tZnau = T("знаю") - 8, tMal = T("Малыш") - 3, tTy = T("Ты") - 2, tSyel = T("съел");

  // ── ПЕЩЕРА
  const [px, py] = [1545, 848];
  const SH = 1.0, sx = px - 215, sy = py + 26, stickX = 0;
  const hx = sx, hy = sy + 40;
  const fireK = ss((f - tFire) / 10);
  const rubOn = valAt(f, [[0, 0], [tTru1, 1], [tDym + 10, 0], [tIzo, 1.7], [tFire + 4, 0]], 5);
  const rubAmp = Math.min(1, rubOn);
  const osc = Math.sin(f * (0.9 + 0.5 * Math.max(0, rubOn - 1))) * 16 * rubAmp;
  const smoke1 = valAt(f, [[0, 0], [tDym - 6, 1], [tNet + 2, 0]], 8) + valAt(f, [[0, 0], [tIzo + 10, 1], [tFire + 10, 0.3]], 10);
  const pitFace = faceAt(f, [[0, "scared"], [tPriv, "happy"], [tKost, "sad"], [tZaj, "think"], [tZato, "happy"], [tTru1, "angry"], [tDym, "shock"], [tDym + 10, "happy"], [tNet, "sad"], [tPok, "tired"], [tLadno, "angry"], [tFire, "shock"], [tFire + 12, "laugh"], [tTep, "happy"]], 8);
  const holdSticks = f >= tZato && f < tTru1;
  const handsHurt = valAt(f, [[0, 0], [tLad, 1], [tDym - 4, 0]], 6);
  const warm = ss((f - tFire - 18) / 14);
  const bellyK = ss((f - tTep) / 8);
  const shiver = (f < tPriv ? 1 : 0) * Math.sin(f * 2.1) * 1.8;
  const rubbing = rubAmp > 0.05 && handsHurt < 0.5;
  const handR: [number, number] =
    bellyK > 0.01 ? [lerp(110, 22 + Math.sin(f * 0.25) * 10, bellyK), lerp(-110, -112 + Math.cos(f * 0.25) * 8, bellyK)] :
    warm > 0.01 ? [lerp(40, 110, warm), lerp(-120, -125, warm)] :
    handsHurt > 0.01 ? [lerp(40, 24, handsHurt), lerp(-100, -200, handsHurt)] :
    rubbing ? [stickX + 13 + osc * 0.5, -84] :
    holdSticks ? [78, -250] : f < tPriv ? [-30, -158] : [40, -110];
  const handL: [number, number] =
    bellyK > 0.01 ? [lerp(-90, -18 - Math.sin(f * 0.25) * 10, bellyK), lerp(-110, -108 - Math.cos(f * 0.25) * 8, bellyK)] :
    warm > 0.01 ? [lerp(-40, 70, warm), lerp(-110, -100, warm)] :
    handsHurt > 0.01 ? [lerp(-40, -24, handsHurt), lerp(-100, -200, handsHurt)] :
    rubbing ? [stickX - 13 - osc * 0.5, -70] :
    holdSticks ? [-78, -250] : f < tPriv ? [30, -158] : [-40, -110];
  const bob = rubAmp * Math.sin(f * 0.9) * 2 - fireK * 4 + Math.sin(f * 0.1) * 1.5;
  const pitHero = <Pup x={hx + shiver} y={hy + bob} s={SH} f={f} look={HERO} face={pitFace} blinkOff={9} gaze={rubbing ? 0.2 : 0} chew={handsHurt > 0.5 ? 0.4 : 0}
    pose={{ crouch: 0.6, handR, handL }}
    holdR={holdSticks ? <Stick l={130} a={12} /> : undefined} holdL={holdSticks ? <Stick l={90} a={-12} /> : undefined} />;
  // на лежанке
  const [bx, by] = [600, 712], S3 = 1.0;
  const sitK = eio((f - tUtro - 12) / 22);
  const bedFace = faceAt(f, [[0, "sleep"], [tUtro + 10, "tired"], [tHol - 4, "scared"]], 10);
  const bedHero = <g transform={`translate(${bx} ${by}) rotate(${-90 * (1 - sitK)}) translate(0 ${-hipLocal(sitK) * S3})`}>
    <Pup x={0} y={0} s={S3} f={f} look={HERO} face={bedFace} shadow={false} blinkOff={2} pose={{ fs: sitK }} />
  </g>;
  const onBed = f >= tUtro && f < tHol;
  const cave = <g>
    <path d="M 1100 250 L 1500 250 L 1200 1080 L 300 1080 Z" fill="#ffd9a0" opacity={onBed ? 0.18 : 0.08} style={{ mixBlendMode: "screen" }} />
    <rect x={0} y={0} width={1920} height={1080} fill="#ff9a3a" opacity={fireK * 0.2} style={{ mixBlendMode: "screen" }} />
    <Smoke x={px} y={py - 10} f={f} k={f < tPriv ? 0.4 * (1 - ss((f - tSled) / 50)) + 0.05 : f >= tKost && f < tZaj ? 0.5 * (1 - ss((f - tKost) / 36)) : 0} n={2} c="#bdb6ad" />
    <Fire x={px - 10} y={py + 4} k={fireK} f={f} s={0.95} />
    {onBed ? bedHero : pitHero}
    {f >= tTru1 - 4 && f < tFire + 20 && <g opacity={1 - ss((f - tFire - 6) / 14)}><DrillStick x={sx} y={sy} h={95} f={f} spin={rubAmp} /></g>}
    <Smoke x={sx} y={sy - 10} f={f} k={Math.min(1, smoke1) * 0.9} n={4} c="#d6d0c6" />
    {f < tPriv && <Smoke x={hx + 30} y={hy - 230} f={f} k={0.45} n={3} c="#ffffff" h={120} />}
    {bellyK > 0.05 && <text x={hx + 110} y={hy - 150} fontFamily="AncMont" fontWeight={900} fontSize={46} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke" transform={`rotate(-8 ${hx + 110} ${hy - 150})`} opacity={bellyK}>урр…</text>}
  </g>;

  // ── САВАННА
  const dawn = ss((f - tPyat) / (tUtro - tPyat + 10));
  const counter = Math.round(50000 * eio((f - tPyat) / (T("назад") - tPyat + 4)) / 100) * 100;
  const sav = <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#1b1340" opacity={(1 - dawn) * 0.5} style={{ mixBlendMode: "multiply" }} />
    {[0, 1, 2, 3].map(i => <Bird key={i} x={(f - tPyat) * (4 + i * 0.5) + 500 + i * 80} y={300 + Math.sin(i * 2) * 40 + noise(f / 30, i) * 10} s={0.6 + i * 0.07} f={f} seed={i} />)}
    <g transform={`translate(960 380) scale(${pop(f, tPyat)})`}>
      <text textAnchor="middle" fontFamily="AncMont" fontWeight={900} fontSize={150} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">{counter.toLocaleString("ru-RU").replace(/,/g, " ")}</text>
      <text y={80} textAnchor="middle" fontFamily="AncMont" fontWeight={800} fontSize={58} fill="#ffd34d" stroke={INK} strokeWidth={10} paintOrder="stroke">лет назад</text>
    </g>
  </g>;

  // ── ЛЕС
  const [bushX, bushY] = [1560, 1080], S8 = 1.2;
  const wk8 = eio((f - tZnau) / 40);
  const g8x = lerp(760, 1180, wk8), g8sp = Math.max(0, lerp(760, 1180, eio((f + 1 - tZnau) / 40)) - g8x);
  const shake = valAt(f, [[0, 0], [tMal - 14, 1], [tMal + 10, 0.2], [END, 0]], 6);
  const berries = lerp(1, 0.08, ss((f - tMal + 20) / 30));
  const kidUp = eio((f - tMal) / 12);
  const g8face = faceAt(f, [[0, "happy"], [tMal - 6, "think"], [tMal + 6, "shock"], [tSyel + 12, "angry"], [tSyel + 40, "sad"]], 8);
  const kidFace: FaceP = faceAt(f, [[0, "happy"], [tSyel + 2, "scared"], [tSyel + 40, "laugh"]], 8);
  const kidNo = f > tSyel + 8 && f < tSyel + 38 ? Math.sin((f - tSyel) * 0.6) * 0.18 : 0;
  const forest = <g>
    <Pup x={g8x} y={1050} s={S8} f={f} look={HERO} face={g8face} gaze={f > tMal ? 0.9 : 0.3}
      pose={{ walk: (g8x - 760) * Math.PI / (97 * S8), stride: Math.min(1, g8sp / 5) }} blinkOff={8} />
    {kidUp > 0.001 && <g>
      <Pup x={bushX - 150} y={bushY + 60 - kidUp * 230} s={1.3} f={f} look={{ ...KID, lashes: true, eye: "#2f2a6a" }} face={kidFace} chew={f < tSyel + 4 ? 1 : 0} shadow={false} blinkOff={13} pose={{ tilt: kidNo, handR: [40, -150], handL: [-40, -150] }} />
      <g transform={`translate(${bushX - 150} ${bushY + 60 - kidUp * 230 - 242 * 1.3 * 0.74})`}>{[[-40, 52, 6], [44, 58, 5], [30, 30, 4], [-50, 26, 4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#c81e2a" />)}</g>
    </g>}
    <BerryBush x={bushX} y={bushY} s={1.05} f={f} shake={shake} berries={berries} />
  </g>;
  const headG8: [number, number] = [1180, 1050 - 255 * S8], kidHead: [number, number] = [bushX - 150, bushY + 60 - 230 - 255 * 1.3 * 0.74];

  // ── «ЛУЧИ»: реакции и вставки (экранные координаты)
  const burstScene = (key: string) => {
    if (key === "card") { // карточка знакомства
      const k = pop(f, tPriv);
      return <g transform={`translate(960 560) scale(${k}) rotate(${-4 + Math.sin(f / 20) * 1.5})`}>
        <rect x={-300} y={-390} width={600} height={760} rx={36} fill="#ffe27a" stroke={INK} strokeWidth={12} />
        <rect x={-262} y={-352} width={524} height={560} rx={22} fill="#8fd0f5" stroke={INK} strokeWidth={8} />
        <clipPath id="cardclip"><rect x={-258} y={-348} width={516} height={552} rx={20} /></clipPath>
        <g clipPath="url(#cardclip)"><Pup x={0} y={330} s={1.75} f={f} look={HERO} face={faceAt(f, [[0, "happy"], [T("двадцать"), "laugh"]], 8)} blinkOff={3} pose={{ handR: [86, -296 + Math.sin(f * 0.4) * 14], handL: [-40, -110] }} /></g>
        {[[-250, -340], [250, -340], [-250, 330], [250, 330]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(0.9)`} d="M 0 -22 L 6 -7 L 22 -7 L 9 3 L 14 19 L 0 9 L -14 19 L -9 3 L -22 -7 L -6 -7 Z" fill="#fff" stroke={INK} strokeWidth={4} />)}
        <text y={300} textAnchor="middle" fontFamily="AncMont" fontWeight={900} fontSize={96} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">ГОША</text>
      </g>;
    }
    if (key === "cold") return <Pup x={960} y={1302} s={3.3} f={f} look={HERO} face={{ ...FACES.scared, mOpen: 0.35 + 0.25 * Math.sin(f * 1.7), wavy: 1 }} blinkOff={4} pose={{ handR: [-36, -158], handL: [36, -158], tilt: Math.sin(f * 2.3) * 0.03 }} />;
    if (key === "lighter") { const x = ss((f - tZaj - 14) / 8); return <g>
      <g transform={`translate(960 560) scale(${pop(f, tZaj) * 1.6}) rotate(${Math.sin(f / 10) * 4})`}><Lighter /></g>
      <path d={`M 760 340 L ${760 + 400 * x} ${340 + 440 * x}`} stroke="#e02424" strokeWidth={46} strokeLinecap="round" opacity={x > 0 ? 1 : 0} />
      <path d={`M 1160 340 L ${1160 - 400 * ss((f - tZaj - 20) / 8)} ${340 + 440 * ss((f - tZaj - 20) / 8)}`} stroke="#e02424" strokeWidth={46} strokeLinecap="round" opacity={f > tZaj + 20 ? 1 : 0} />
    </g>; }
    if (key === "proud") return <Pup x={960} y={1125} s={2.6} f={f} look={HERO} face={faceAt(f, [[0, "happy"], [T("вера"), "laugh"]], 8)} blinkOff={6} pose={{ handR: [80, -262 + Math.sin(f * 0.3) * 6], handL: [-80, -262 - Math.sin(f * 0.3) * 6] }} holdR={<Stick l={140} a={10} />} holdL={<Stick l={100} a={-10} />} />;
    if (key === "hurt") return <Pup x={960} y={1327} s={3.4} f={f} look={HERO} face={{ ...FACES.scared, mOpen: 0.3 + 0.2 * Math.abs(Math.sin(f * 0.35)), browA: -1 }} blinkOff={7} pose={{ handR: [24 + Math.sin(f * 0.8) * 8, -204], handL: [-24 - Math.sin(f * 0.8) * 8, -204] }} />;
    if (key === "fury") return <g>
      <Pup x={960} y={1050} s={2.4} f={f} look={HERO} face={FACES.angry} blinkOff={10} pose={{ crouch: 0.3, handR: [20 + osc * 0.5, -62], handL: [-20 - osc * 0.5, -52] }} />
      <g transform={`translate(${960} ${1050 - 40 * 2.4}) scale(2.4)`}><DrillStick x={0} y={0} h={95} f={f} spin={1} /></g>
    </g>;
    if (key === "genius") { const jump = Math.abs(Math.sin((f - tGen) * 0.22)) * 60; return <Pup x={960} y={1075 - jump} s={2.4} f={f} look={HERO} face={FACES.laugh} blinkOff={11} pose={{ handR: [92, -300], handL: [-92, -300] }} />; }
    return null;
  };

  // ── МОНТАЖ
  const C = (x: number, y: number, z: number): Cam => [x, y, z];
  const headPit: [number, number] = [hx, hy - 228];
  const B = (f0: number, key: string, c1: string, c2: string, z0 = 1, z1 = 1.06, shake = 0.4): Cut => ({ f0, loc: "burst", key, burst: c1 + "|" + c2, c0: C(960, 540, z0), c1: C(960, 540, z1), shake });
  const cuts: Cut[] = [
    { f0: 0, loc: "cave", c0: C(headPit[0] + 10, headPit[1] + 40, 2.9), c1: C(headPit[0], headPit[1] + 20, 3.3), night: 1, shake: 1.5 },
    { f0: tSled, loc: "cave", c0: C(px, py - 30, 3.0), c1: C(px - 30, py - 50, 2.6), night: 1 },
    B(tPriv, "card", "#ffd23f", "#ffe57a"),
    { f0: tPyat, loc: "sav", c0: C(960, 420, 1.35), c1: C(960, 560, 1.04) },
    { f0: tUtro, loc: "cave", c0: C(560, 620, 1.9), c1: C(600, 600, 2.2) },
    B(tHol, "cold", "#4aa3e8", "#7cc4f5", 1, 1.08, 1.5),
    { f0: tKost, loc: "cave", c0: C(px - 60, py - 60, 2.8), c1: C(hx + 40, hy - 170, 2.0) },
    B(tZaj, "lighter", "#ffd23f", "#ffe57a", 1, 1.04),
    B(tZato, "proud", "#7ad16b", "#a5e695", 1, 1.08),
    { f0: tTru1, loc: "cave", c0: C(hx + 40, hy - 150, 2.0), c1: C(hx + 40, hy - 160, 2.2), shake: 1.5 },
    { f0: tTru2, loc: "cave", c0: C(sx, sy - 70, 3.2), c1: C(sx, sy - 80, 3.5), shake: 4 },
    B(tLad, "hurt", "#ff6b5b", "#ff8f80", 1, 1.08, 1),
    { f0: tDym, loc: "cave", c0: C(sx + 20, sy - 170, 2.3), c1: C(sx + 10, sy - 190, 2.7) },
    { f0: tNet, loc: "cave", c0: C(headPit[0], headPit[1] + 30, 2.9), c1: C(headPit[0], headPit[1] + 20, 3.1) },
    { f0: tPok, loc: "cave", c0: C(hx + 30, hy - 150, 2.0), c1: C(hx + 30, hy - 140, 1.8) },
    { f0: tLadno, loc: "cave", c0: C(headPit[0], headPit[1] + 20, 3.0), c1: C(headPit[0], headPit[1] + 10, 3.6) },
    B(tIzo, "fury", "#e5322d", "#ff5a4f", 1, 1.12, 6),
    { f0: tFire, loc: "cave", c0: C(px - 60, py - 110, 3.0), c1: C(hx + 120, hy - 170, 1.7), shake: 9 },
    B(tGen, "genius", "#ffd23f", "#ffe57a", 1, 1.06, 1),
    { f0: tTep, loc: "cave", c0: C(hx + 60, hy - 150, 2.1), c1: C(hx + 50, hy - 160, 2.4) },
    { f0: tZnau, loc: "forest", c0: C(1000, 760, 1.2), c1: C(1250, 760, 1.35) },
    { f0: tMal, loc: "forest", c0: C(kidHead[0], kidHead[1] + 110, 2.3), c1: C(kidHead[0], kidHead[1] + 80, 2.6) },
    { f0: tTy, loc: "forest", c0: C(headG8[0] + 10, headG8[1] + 30, 2.7), c1: C(headG8[0], headG8[1] + 20, 3.1) },
    { f0: tSyel + 10, loc: "forest", c0: C(kidHead[0], kidHead[1] + 100, 2.5), c1: C(kidHead[0], kidHead[1] + 90, 2.7) },
    { f0: tSyel + 40, loc: "forest", c0: C(1370, 830, 1.7), c1: C(1370, 810, 1.85) },
  ];
  let ci = 0; for (let i = 0; i < cuts.length; i++) if (f >= cuts[i].f0) ci = i;
  const cut = cuts[ci], cEnd = ci + 1 < cuts.length ? cuts[ci + 1].f0 : END;
  const k = eio((f - cut.f0) / Math.max(1, cEnd - cut.f0));
  let [cx, cy, z] = cut.c0.map((v, j) => lerp(v, cut.c1[j], k));
  const sh = cut.shake ?? 0.6;
  cx += noise(f / 3, 1) * sh * 6 / z; cy += noise(f / 3, 4) * sh * 6 / z;
  cx = Math.min(1920 - 960 / z, Math.max(960 / z, cx)); cy = Math.min(1080 - 540 / z, Math.max(540 / z, cy));
  const flash = f >= tFire - 1 ? Math.max(0, 1 - (f - tFire + 1) / 7) : 0;
  const isB = cut.loc === "burst";
  const bg = cut.loc === "cave" ? "cave.jpg" : cut.loc === "sav" ? "savanna_k.png" : "forest_k.png";
  const sky = cut.loc === "sav" ? <SkyDawn k={dawn} f={f} sunX={1560} sunY0={470} sunY1={170} horizon={420} />
    : cut.loc === "forest" ? <g><rect x={0} y={0} width={1920} height={800} fill="#9fd8f7" /><Clouds f={f} y={150} /></g> : null;
  const [bc1, bc2] = (cut.burst ?? "#fff|#fff").split("|");

  const sfx = (src: string, from: number, dur: number, vol: number, fade = 8) => <Sequence from={from} durationInFrames={Math.max(2, dur)}><Audio src={staticFile(src)} volume={(fr) => vol * Math.min(1, fr / fade, (dur - fr) / fade)} /></Sequence>;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})` }}>
        {!isB && sky && <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>{sky}</svg>}
        {!isB && <Img src={staticFile(`anc/bg/${bg}`)} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }} />}
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
          <FireDefs />
          {isB ? <g><Burst f={f} c1={bc1} c2={bc2} />{burstScene(cut.key!)}</g> : cut.loc === "cave" ? cave : cut.loc === "sav" ? sav : forest}
          {cut.night ? <rect x={0} y={0} width={1920} height={1080} fill="#1c2a5e" opacity={0.55} style={{ mixBlendMode: "multiply" }} /> : null}
        </svg>
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: "#fff3c8", opacity: flash * 0.8 }} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent ${cut.night ? 40 : 62}%, rgba(0,0,0,${cut.night ? 0.6 : 0.22}) 100%)` }} />
      <Sequence from={Math.round(VO * FPS)}><Audio src={staticFile("anc/utro3/voice.mp3")} /></Sequence>
      <Audio src={staticFile("anc/music/Carefree.mp3")} volume={(fr) => (fr < tPriv ? 0 : 0.09) * Math.min(1, (fr - tPriv) / 15, (END - fr) / 30)} />
      {sfx("ameise/sfx/breath.mp3", 0, tPriv, 0.3)}
      {sfx("ameise/sfx/amb_dawn.mp3", tPyat, tUtro - tPyat + 6, 0.35)}
      {sfx("ameise/sfx/breath.mp3", tHol, tKost - tHol, 0.3)}
      {sfx("anc/sfx/rub.mp3", tTru1, tDym - tTru1 + 6, 0.3, 5)}
      {sfx("anc/sfx/rub.mp3", tIzo, tFire - tIzo + 2, 0.42, 4)}
      {sfx("anc/sfx/ignite.mp3", tFire - 3, 36, 0.55, 2)}
      {sfx("anc/sfx/fire.mp3", tFire, tZnau - tFire, 0.25)}
      {sfx("ameise/sfx/steps_leaves.mp3", tZnau, 40, 0.22)}
      {sfx("ameise/sfx/blackbird.mp3", tZnau, END - tZnau, 0.2)}
      {sfx("anc/sfx/bush.mp3", tMal - 16, 30, 0.45, 3)}
    </AbsoluteFill>
  );
};
