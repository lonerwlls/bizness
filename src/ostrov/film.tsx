// Весь ролик одной лентой: 0:00–10:50.
import React from "react";
import type { Shot3 } from "./kit";
import { S1 } from "./s1";
import { S2 } from "./s2";
import { S3 } from "./s3";
import { S4 } from "./s4";
import { S5 } from "./s5";
import { S6 } from "./s6";
import { S7 } from "./s7";
import { S8 } from "./s8";
import { Film, Sound } from "./ui";
export const SHOTS: Shot3[] = [...S1, ...S2, ...S3, ...S4, ...S5, ...S6, ...S7, ...S8];
export const END = 651.0;
export const SFX: [string, number, number, number?][] = [
  // только заметные действия, тихо и редко
  ["splash_01.ogg", 99.7, 0.22], ["splash_01.ogg", 107.75, 0.25], ["hit_01.ogg", 123.8, 0.18],
  ["hit_02.ogg", 213.95, 0.2], ["hit_01.ogg", 221.75, 0.16], ["wooded_box_open.ogg", 222.45, 0.2], ["explosion.ogg", 295.8, 0.14], ["explosion.ogg", 355.15, 0.24],
  ["heart.wav", 362.0, 0.16], ["paper_01.ogg", 615.0, 0.3],
];
export const Ostrov: React.FC = () => <Film shots={SHOTS} end={END} />;
export const OstrovSound: React.FC = () => <Sound sfx={SFX} />;
