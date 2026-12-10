// «Костанай пробует» — полный ролик.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Edit, Shot } from "../salary/kit";
import { WT, Subs, Grade, Fonts, clamp } from "./common";
import { HookShot, TaxiShot, GrannyShot, KidShot, JockShot, DurianShot, TruckShot, EndShot } from "./scenes";

export const FULL_END = Math.round(55.25 * 30) + 24;
const S = (at: number, tr: Shot["tr"], C: React.FC<{ g: number }>): Shot => ({ at, tr, render: (lf) => <C g={lf + at} /> });
const SHOTS: Shot[] = [
  S(0, undefined, HookShot),
  S(WT(8), "right", TaxiShot),
  S(WT(28), "left", GrannyShot),
  S(WT(45), "right", KidShot),
  S(WT(59), "left", JockShot),
  S(WT(73), "down", DurianShot),
  S(WT(81), "right", TruckShot),
  S(WT(90), "up", EndShot),
];

type Fx = { at: number; src: string; vol: number; from?: number; len?: number };
const F = (at: number, src: string, vol: number, from = 0, len?: number): Fx => ({ at, src, vol, from, len });
const SFX: Fx[] = [
  // хук: ветер, товары выскакивают
  F(0, "howl.ogg", 0.18), F(WT(4), "pop1.ogg", 0.35), F(WT(4) + 5, "pop2.ogg", 0.35), F(WT(4) + 10, "pop3.ogg", 0.35), F(WT(4) + 15, "pop1.ogg", 0.35), F(WT(4) + 20, "pop2.ogg", 0.35),
  F(WT(8) - 8, "woosh1.ogg", 0.4),
  // таксист: шуршит пачка, хруст, стекло вниз, порыв ветра
  F(WT(16) - 10, "paper_02.ogg", 0.4), F(WT(17) + 12, "crunch.1.ogg", 0.55), F(WT(18) + 22, "crunch.5.ogg", 0.4),
  F(WT(23) + 6, "motor.ogg", 0.5), F(WT(23) + 22, "gust.ogg", 0.5), F(WT(25), "howl.ogg", 0.35),
  F(WT(28) - 8, "woosh1.ogg", 0.4),
  // бабушка: фантик, хлопок, жуёт
  F(WT(31) + 2, "paper_01.ogg", 0.4), F(WT(35) - 4, "paper_02.ogg", 0.45), F(WT(38), "metal_hit_02.ogg", 0.12), F(WT(42) + 2, "bite.ogg", 0.5),
  F(WT(45) - 8, "woosh1.ogg", 0.4),
  // школьник: хлюп желе, пустые пакетики
  F(WT(48) + 8, "squish.ogg", 0.5), F(WT(48) + 22, "swallow-02.ogg", 0.5), F(WT(55), "pop2.ogg", 0.2),
  F(WT(57) + 4, "pop1.ogg", 0.4), F(WT(57) + 11, "pop2.ogg", 0.4), F(WT(57) + 18, "pop3.ogg", 0.4), F(WT(57) + 12, "swallow-04.ogg", 0.4),
  F(WT(59) - 8, "woosh1.ogg", 0.4),
  // качок: моти, съел шесть, гантель катится, «крест» на кардио
  F(WT(64) - 2, "squish.ogg", 0.25), F(WT(69), "bite.ogg", 0.4), F(WT(69) + 8, "pop1.ogg", 0.3), F(WT(69) + 16, "pop3.ogg", 0.3), F(WT(69) + 22, "swallow-02.ogg", 0.45),
  F(WT(71) + 10, "tool_clatter.wav", 0.25), F(WT(71) + 12, "metal_hit_02.ogg", 0.3),
  // дуриан: крышка, общее «фу» — без голосов, только пуф
  F(WT(74) + 2, "paper_01.ogg", 0.4), F(WT(74) + 10, "squish.ogg", 0.2),
  // грузовик
  F(WT(81) - 4, "engine.ogg", 0.35, 60, WT(90) - WT(81) + 4),
  // финал
  F(WT(92), "ding1.ogg", 0.35), F(WT(98) + 8, "pop1.ogg", 0.3), F(WT(98) + 14, "pop2.ogg", 0.3), F(WT(98) + 20, "pop3.ogg", 0.3), F(WT(98) + 26, "pop1.ogg", 0.3),
  F(WT(101) + 2, "bell.ogg", 0.4),
];

export const KostFull: React.FC = () => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [FULL_END - 18, FULL_END - 2], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Edit f={f} shots={SHOTS} end={FULL_END} />
      <Grade f={f} />
      <Subs f={f} end={FULL_END - 14} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Audio src={staticFile("kost/voice.mp3")} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={s.len} layout="none">
          <Audio src={staticFile(`kost/sfx/${s.src}`)} startFrom={s.from} volume={s.len ? (lf) => s.vol * interpolate(lf, [0, 10, s.len! - 12, s.len!], [0, 1, 1, 0], clamp) : s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
