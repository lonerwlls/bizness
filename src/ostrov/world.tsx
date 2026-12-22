// Готовые места для кадров.
import React from "react";
import { An, Box, Env, Key, Sc, Shot3, ppl } from "./kit";
import { ENV, FIRE, Fire, Palm, Pile, RK_OBST, RockSet, SHP, SH_OBST, Shelter, Shore, Sos, Spit, Tod } from "./sets";
export const PALM: [number, number] = [3.5, 0.2];
type BO = { sh?: 0 | 1 | 2; fall?: number; build?: number; towel?: boolean; fire?: number; boom?: number; spit?: boolean; burnt?: boolean; sos?: number; pile?: number; nuts?: number; surge?: number; noFire?: boolean; x?: React.ReactNode };
export const beach = (t: number, k: Tod, o: BO, as: An[]): Sc => ({ actors: as, node: <Shore t={t} k={k} surge={o.surge}>
  {o.sh ? <Shelter kind={o.sh as 1 | 2} fall={o.fall} build={o.build} towel={o.towel ?? (t > 229 && t < 577 && k !== "morn")} t={t} /> : null}
  {!o.noFire && <Fire t={t} k={o.fire ?? 0} boom={o.boom} />}{o.spit && <Spit burnt={o.burnt} />}
  <Palm p={[PALM[0], 0, PALM[1]]} h={4.0} lx={-0.7} lz={-0.5} t={t} nuts={o.nuts ?? 3} wind={k === "rain" || k === "storm" ? 3.5 : 1} />
  <Palm p={[-7.2, 0, 1.5]} h={4.8} lx={1.2} t={t} seed={3} wind={k === "rain" || k === "storm" ? 3.5 : 1} />
  {o.sos ? <Sos n={o.sos} /> : null}{o.pile ? <Pile n={o.pile} /> : null}{o.x}{ppl(as, t)}</Shore> });
export const rocks = (t: number, k: Tod, as: An[], x?: React.ReactNode): Sc => ({ actors: as, node: <Shore t={t} k={k}><RockSet />{x}{ppl(as, t)}</Shore> });
const FO: Box = [FIRE[0] - 0.5, FIRE[0] + 0.5, FIRE[1] - 0.5, FIRE[1] + 0.5, 0.3], PO: Box = [PALM[0] - 0.15, PALM[0] + 0.15, PALM[1] - 0.15, PALM[1] + 0.15, 2.5];
export const OB = { none: [] as Box[], palm: [PO], sh: [SH_OBST, PO], camp: [SH_OBST, PO, FO], rk: RK_OBST };
export { SHP };
// S(начало, конец, место, часы, время суток/свет, преграды, сцена, камера, надписи, доп.)
export const S = (a: number, b: number, place: string, clock: number, env: Tod | Env, obst: Box[], world: (t: number) => Sc, keys: Key[], over?: (t: number) => React.ReactNode, more: Partial<Shot3> = {}): Shot3 => ({ a, b, place, clock, env: typeof env === "string" ? ENV[env] : env, obst, world, keys, over, ...more });
export const hm = (h: number, m: number) => h * 3600 + m * 60;
