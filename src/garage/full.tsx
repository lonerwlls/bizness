// «Дедушкин гараж» — весь ролик: павильон гаража + кадры от первого лица, одна озвучка, субтитры, звуки предметов.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { Edit, Shot } from "../salary/kit";
import { WT, Subs, Hud, Grade, clamp } from "./common";
import { StageView, T } from "./stage";
import { PhoneShot, ExteriorShot, TarpShot, DashShot } from "./fp";
import { VOICE } from "./voice";

export const FULL_END = Math.ceil(VOICE.dur * 30) + 12;

const S = (at: number, tr: Shot["tr"], C: React.FC<{ g: number }>): Shot => ({ at, tr, render: (lf) => <C g={lf + at} /> });
const SHOTS: Shot[] = [
  S(0, undefined, StageView),
  S(1100, "up", PhoneShot),
  S(1340, undefined, StageView),
  S(WT(85), "left", ExteriorShot),
  S(WT(87), "zoom", StageView),
  S(WT(94) - 1, "up", TarpShot),
  S(WT(95), "zoom", StageView),
  S(WT(100), "right", DashShot),
  S(WT(111), "zoom", StageView),
];

const hud = (g: number): [string, string] => {
  if (g < T.years + 6) return ["1998", "ГАРАЖ ДЕДА"];
  if (g < T.summer) return [String(1986 + Math.min(12, Math.floor(interpolate(g, [T.years + 6, T.summer - 6], [0, 12], clamp)))), "ГАРАЖ ДЕДА"];
  if (g < T.teen) return [g >= T.summer3 ? "2000" : g >= T.summer2 ? "1999" : "1998", "ГАРАЖ ДЕДА"];
  if (g < 1100) return ["2006", "ГАРАЖ ДЕДА"];
  if (g < WT(74) - 4) return ["2006", "ТВОЯ КОМНАТА"];
  if (g < WT(75) - 2) return ["2008", "ИНСТИТУТ"];
  if (g < WT(76) - 2) return ["2012", "ОФИС"];
  if (g < 1340) return ["2016", "ДОМА"];
  if (g >= WT(85) && g < WT(87)) return ["2016", "ГАРАЖИ"];
  return ["2016", "ГАРАЖ ДЕДА"];
};

const F = (at: number, src: string, vol: number, dir = "garage") => ({ at, src, vol, dir });
const SFX = [
  // часть 1
  F(8, "keys_02.ogg", 0.45), F(20, "keys_05.ogg", 0.35), F(32, "lock_open_01.ogg", 0.6), F(64, "wood_squeak_01.ogg", 0.45), F(66, "old_elevator_door.mp3", 0.42),
  F(187, "lightclunk1.wav", 0.9), F(296, "tarp.wav", 0.55), F(368, "cloth_soft.wav", 0.3),
  // стартер крутит и глохнет
  F(T.only + 4, "generic_car_startengine.wav", 0.4),
  // календарь
  F(T.years + 8, "paper_01.ogg", 0.4, "salary"), F(T.years + 16, "paper_02.ogg", 0.35, "salary"), F(T.years + 24, "paper_01.ogg", 0.35, "salary"), F(T.years + 32, "paper_02.ogg", 0.35, "salary"),
  // лета
  F(T.summer + 2, "metal_open_01.ogg", 0.4), F(T.summer + 8, "tools_03.ogg", 0.45), F(T.summer2 + 4, "tools_03.ogg", 0.4), F(T.summer3 + 2, "tool_clatter.wav", 0.25),
  F(T.keys + 16, "clink.wav", 0.45), F(T.swear + 22, "metal_hit_02.ogg", 0.7),
  // уходит
  F(T.stop + 6, "01-footstep.ogg", 0.4, "salary"), F(T.stop + 13, "02-footstep.ogg", 0.4, "salary"), F(T.stop + 20, "03-footstep.ogg", 0.35, "salary"),
  // дед набирает номер
  F(T.call - 4, "select_001.ogg", 0.4, "salary"), F(T.call, "select_001.ogg", 0.4, "salary"), F(T.call + 4, "select_001.ogg", 0.4, "salary"),
  // телефон
  F(1100, "ring.wav", 0.35, "salary"), F(WT(72), "click_001.ogg", 0.6, "salary"),
  F(WT(74) - 4, "ring.wav", 0.18, "salary"), F(WT(76), "tick_001.ogg", 0.5, "salary"),
  F(WT(79), "ring.wav", 0.35, "salary"), F(WT(81) + 8, "click_001.ogg", 0.6, "salary"),
  // приезд
  F(WT(85) + 2, "03-footstep.ogg", 0.4, "salary"), F(WT(85) + 12, "04-footstep.ogg", 0.4, "salary"), F(WT(85) + 22, "03-footstep.ogg", 0.4, "salary"),
  F(WT(88), "keys_05.ogg", 0.4), F(WT(90), "lock_open_01.ogg", 0.55), F(WT(92) - 4, "old_elevator_door.mp3", 0.42),
  F(WT(94) + 2, "tarp.wav", 0.6), F(WT(100) + 4, "paper_02.ogg", 0.35, "salary"),
  F(WT(108) + 4, "keys_02.ogg", 0.5), F(WT(110), "switch_01.ogg", 0.6, "salary"), F(WT(110) + 6, "engine_start_02.mp3", 0.5),
];

export const GarageFull: React.FC = () => {
  const f = useCurrentFrame();
  const [year, place] = hud(f);
  const fade = interpolate(f, [FULL_END - 24, FULL_END - 4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Edit f={f} shots={SHOTS} end={FULL_END} />
      <Grade f={f} />
      <Hud f={f} year={year} place={place} start={18 * 3600 + 40 * 60 + 12} />
      <Subs f={f} end={FULL_END - 14} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Audio src={staticFile("garage/voice.mp3")} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.at} layout="none">
          <Audio src={staticFile(`${s.dir}/sfx/${s.src}`)} volume={s.vol} />
        </Sequence>
      ))}
      {/* мотор работает до конца */}
      <Sequence from={WT(110) + 50} layout="none">
        <Audio src={staticFile("garage/sfx/engine_start_up_01.wav")} startFrom={24} loop volume={(lf) => 0.22 * interpolate(lf, [0, 6, FULL_END - WT(110) - 90, FULL_END - WT(110) - 54], [0, 1, 1, 0], clamp)} />
      </Sequence>
    </AbsoluteFill>
  );
};
