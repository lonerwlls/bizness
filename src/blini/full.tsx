// «Бабушкины блины» — весь ролик: кухня-павильон + отдельные кадры, одна озвучка, субтитры, звуки предметов.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { Edit, Shot } from "../salary/kit";
import { WT, Subs, Hud, Grade, clamp } from "./common";
import { StageView, T } from "./stage";
import { BedroomShot, FeatherShot, MilkShot, PhoneShot, DoorShot, FlipShot } from "./fp";
import { VOICE } from "./voice";

export const FULL_END = Math.ceil(VOICE.dur * 30) + 14;

const S = (at: number, tr: Shot["tr"], C: React.FC<{ g: number }>): Shot => ({ at, tr, render: (lf) => <C g={lf + at} /> });
const SHOTS: Shot[] = [
  S(0, undefined, BedroomShot),
  S(WT(8), "right", StageView),
  S(WT(26), "left", FeatherShot),
  S(WT(32), "right", StageView),
  S(WT(46), "down", MilkShot),
  S(WT(58), "zoom", StageView),
  S(WT(68), "up", PhoneShot),
  S(WT(80), "right", DoorShot),
  S(WT(87), "zoom", StageView),
  S(WT(100), "down", FlipShot),
  S(WT(110), "zoom", StageView),
];

const hud = (g: number): [string, string] => {
  if (g < WT(8)) return ["1997", "КОМНАТА У БАБУШКИ"];
  if (g < WT(58)) return ["1997", "БАБУШКИНА КУХНЯ"];
  if (g < WT(68)) return ["2007", "БАБУШКИНА КУХНЯ"];
  if (g < WT(70)) return ["2009", "ОБЩАГА"];
  if (g < WT(76)) return ["2014", "ОФИС"];
  if (g < WT(80)) return ["2016", "ДОМА"];
  if (g < WT(87)) return ["2019", "ПОДЪЕЗД"];
  return ["2019", "БАБУШКИНА КУХНЯ"];
};

type Fx = { at: number; src: string; vol: number; from?: number; len?: number };
const F = (at: number, src: string, vol: number, from = 0, len?: number): Fx => ({ at, src, vol, from, len });
const SFX: Fx[] = [
  // шипение сковороды (тише в комнате, громче на кухне)
  F(0, "sizzle.ogg", 0.06, 0, WT(8)), F(WT(8), "sizzle.ogg", 0.16, 150, WT(58) - WT(8)),
  F(WT(100), "sizzle.ogg", 0.16, 300, FULL_END - WT(100) - 10),
  F(T.stool + 26, "wood_squeak_01.ogg", 0.5),
  F(T.flip + 10, "cloth_soft.wav", 0.35), F(T.lump - 2, "drop_002.ogg", 0.5),
  F(T.cat + 18, "drop_002.ogg", 0.35), F(T.cat + 32, "Meow.ogg", 0.45), F(T.cat + 42, "cat_mewfood.ogg", 0.3),
  F(WT(26) + 12, "clink.wav", 0.25),
  F(T.drag + 16, "paper_01.ogg", 0.25),
  F(WT(53) + 12, "clink.wav", 0.3),
  F(T.ba + 44, "door_close_01.ogg", 0.6),
  F(WT(70) - 2, "select_001.ogg", 0.4), F(WT(71) - 2, "select_001.ogg", 0.4), F(WT(76) - 4, "select_001.ogg", 0.4), F(WT(80) - 16, "click_001.ogg", 0.6),
  F(WT(80) + 4, "01-footstep.ogg", 0.45), F(WT(80) + 16, "02-footstep.ogg", 0.45), F(WT(80) + 28, "03-footstep.ogg", 0.45), F(WT(80) + 40, "04-footstep.ogg", 0.4),
  F(WT(83) + 14, "doorbell-old-tring.ogg", 0.4), F(WT(85) - 2, "lock_open_01.ogg", 0.5), F(WT(85) + 6, "door_open.ogg", 0.6),
  F(T.every - 14, "paper_01.ogg", 0.2),
  F(WT(105) + 10, "cloth_soft.wav", 0.35), F(WT(105) + 36, "drop_002.ogg", 0.55),
];

export const BliniFull: React.FC = () => {
  const f = useCurrentFrame();
  const [year, place] = hud(f);
  const fade = interpolate(f, [FULL_END - 26, FULL_END - 4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Edit f={f} shots={SHOTS} end={FULL_END} />
      <Grade f={f} />
      <Hud f={f} year={year} place={place} start={8 * 3600 + 14 * 60} />
      <Subs f={f} end={FULL_END - 16} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Audio src={staticFile("blini/voice.mp3")} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={s.len} layout="none">
          <Audio src={staticFile(`blini/sfx/${s.src}`)} startFrom={s.from} volume={s.len ? (lf) => s.vol * interpolate(lf, [0, 10, s.len! - 12, s.len!], [0, 1, 1, 0], clamp) : s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
