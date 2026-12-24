// Весь ролик одной лентой.
import React from "react";
import type { Shot } from "../sosedka/kit";
import { S1 } from "./s1";
import { S2 } from "./s2";
import { S3 } from "./s3";
import { S4 } from "./s4";
import { Film, Sound } from "./ui";
export const SHOTS: Shot[] = [...S1, ...S2, ...S3, ...S4];
export const END = 665.95;
export const SFX: [string, number, number, number?][] = [
  // только заметные действия, тихо и редко
  ["metel/sfx/wind.mp3", 0.2, 0.16, 12], ["metel/sfx/wind.mp3", 192.8, 0.14, 5], ["hit_01.ogg", 185.85, 0.34], ["paper_01.ogg", 315.0, 0.25], ["hit_01.ogg", 387.9, 0.36],
  ["metel/sfx/claps.mp3", 496.55, 0.30, 6.4], ["door_open.ogg", 502.85, 0.34], ["hit_02.ogg", 537.9, 0.2], ["switch_01.ogg", 567.72, 0.3], ["door_open.ogg", 604.4, 0.22],
  ["metel/sfx/hiss.mp3", 618.9, 0.22, 2.7], ["metel/sfx/hiss.mp3", 624.6, 0.10, 1.2], ["metel/sfx/hiss.mp3", 664.55, 0.18, 1.4],
];
export const Metel: React.FC<{ dpr?: number; aa?: boolean }> = (p) => <Film shots={SHOTS} end={END} {...p} />;
export const MetelSound: React.FC = () => <Sound sfx={SFX} />;
