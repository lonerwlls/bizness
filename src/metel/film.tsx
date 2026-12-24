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
export const SFX: [string, number, number, number?][] = [];
export const Metel: React.FC<{ dpr?: number; aa?: boolean }> = (p) => <Film shots={SHOTS} end={END} {...p} />;
export const MetelSound: React.FC = () => <Sound sfx={SFX} />;
