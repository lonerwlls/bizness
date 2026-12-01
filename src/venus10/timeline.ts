// Шкала 10-минутной Венеры: 12 частей, батарея (фишка канала) и сюжетное время таймера.
import { interpolate } from "remotion";
import { FPS, makeAt } from "../eiszeit/kit";
import { VOICE as V1 } from "./voice1";
import { VOICE as V2 } from "./voice2";
import { VOICE as V3 } from "./voice3";
import { VOICE as V4 } from "./voice4";
import { VOICE as V5 } from "./voice5";
import { VOICE as V6 } from "./voice6";
import { VOICE as V7 } from "./voice7";
import { VOICE as V8 } from "./voice8";
import { VOICE as V9 } from "./voice9";
import { VOICE as V10 } from "./voice10";
import { VOICE as V11 } from "./voice11";
import { VOICE as V12 } from "./voice12";

export const LEAD = 6;
export const VOICES = [V1, V2, V3, V4, V5, V6, V7, V8, V9, V10, V11, V12];
export const FRAMES = VOICES.map((v) => Math.ceil((v.dur + 1.6) * FPS) + LEAD);
export const OFF = FRAMES.map((_, i) => FRAMES.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = FRAMES.reduce((a, b) => a + b, 0);
export const ATS = VOICES.map((v) => makeAt(v, LEAD));

const anchors: [number, number][] = [
  [OFF[0] + ATS[0]("läuft"), 100],
  [OFF[7] + ATS[7]("Akku"), 50],
  [OFF[11] + ATS[11]("Akku"), 1],
  [TOTAL, 1],
];
export const batteryAt = (g: number) => interpolate(g, anchors.map((a) => a[0]), anchors.map((a) => a[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
// сюжетное время таймера (сек) по частям; посадка в части 7 — дальше таймер стоит (красный)
export const STORY: ([number, number] | null)[] = [null, [3, 1800], [1800, 5400], [5400, 7200], [7200, 8400], [8400, 10200], [10200, 10212], [10212, 10212], [10212, 10212], [10212, 10212], [10212, 10212], null];
