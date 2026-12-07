// Шкала ролика «Ameisengröße»: 6 частей, батарея телефона и сюжетное время таймера.
import { interpolate } from "remotion";
import { FPS, makeAt } from "../eiszeit/kit";
import { VOICE as V1 } from "./voice1";
import { VOICE as V2 } from "./voice2";
import { VOICE as V3 } from "./voice3";
import { VOICE as V4 } from "./voice4";
import { VOICE as V5 } from "./voice5";
import { VOICE as V6 } from "./voice6";

export const LEAD = 6;
export const VOICES = [V1, V2, V3, V4, V5, V6];
export const FRAMES = VOICES.map((v) => Math.ceil((v.dur + 1.6) * FPS) + LEAD);
export const OFF = FRAMES.map((_, i) => FRAMES.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = FRAMES.reduce((a, b) => a + b, 0);
export const ATS = VOICES.map((v) => makeAt(v, LEAD));

const anchors: [number, number][] = [
  [OFF[0] + ATS[0]("Handy"), 100],
  [OFF[5] + ATS[5]("Akku"), 1],
  [TOTAL, 1],
];
export const batteryAt = (g: number) => interpolate(g, anchors.map((a) => a[0]), anchors.map((a) => a[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
// Сюжетное время таймера «ÜBERLEBT» (сек) по частям. В части 1 таймер стартует на слове «läuft».
export const STORY: ([number, number] | null)[] = [null, [60, 900], [900, 3600], [3600, 6000], [6000, 10800], [10800, 13332]];
// Музыка по частям (Kevin MacLeod, incompetech.com, CC BY 4.0)
export const MUSIC = ["Floating_Cities", "Floating_Cities", "Echoes_of_Time", "Lost_Frontier", "Five_Armies", "Lightless_Dawn"];
export const MUSIC_START = [0, 58, 20, 0, 0, 40];
