// Весь ролик одной лентой.
import React from "react";
import type { Shot } from "./kit";
import { S1 } from "./s1";
import { S2 } from "./s2";
import { S3 } from "./s3";
import { S4 } from "./s4";
import { Film, Sound } from "./ui";
export const SHOTS: Shot[] = [...S1, ...S2, ...S3, ...S4];
export const END = 619.9;
export const SFX: [string, number, number, number?][] = [
  // только заметные действия, тихо и редко
  ["splash_01.ogg", 115.5, 0.24], ["paper_01.ogg", 123.3, 0.25], ["switch_01.ogg", 171.75, 0.25],
  ["hit_01.ogg", 182.3, 0.24], ["hit_01.ogg", 182.55, 0.22], ["hit_02.ogg", 247.7, 0.2],
  ["switch_01.ogg", 286.65, 0.3], ["hit_03.ogg", 292.55, 0.22], ["drop_002.ogg", 293.9, 0.3], ["slam_01.ogg", 299.95, 0.2],
  ["hit_01.ogg", 351.85, 0.22], ["hit_01.ogg", 352.13, 0.22], ["door_open.ogg", 353.0, 0.3], ["wooded_box_open.ogg", 388.35, 0.32],
  ["ring.wav", 419.55, 0.07, 1.6], ["paper_01.ogg", 442.85, 0.28], ["door_close_01.ogg", 453.0, 0.25],
  ["hit_01.ogg", 485.35, 0.34], ["hit_01.ogg", 485.65, 0.32], ["hit_01.ogg", 487.3, 0.3], ["door_open.ogg", 488.2, 0.28], ["paper_02.ogg", 504.0, 0.3],
  ["hit_02.ogg", 558.9, 0.18], ["door_open.ogg", 570.2, 0.2], ["hit_03.ogg", 592.5, 0.2],
];
export const Sosedka: React.FC<{ dpr?: number; aa?: boolean }> = (p) => <Film shots={SHOTS} end={END} {...p} />;
export const SosedkaSound: React.FC = () => <Sound sfx={SFX} />;
