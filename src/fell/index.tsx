import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { EMO, emoAt } from "../kepka/guy";
import { Deer, RUN, Tracks, WALK, deerX } from "./deer";
import { Crawler, Furrow } from "./crawl";
import { Runa } from "./runa";
import * as F from "./film";
import { CoverRef } from "./cover";
import { Snow, cl, rn, ss } from "./rig";
import { LOPE, TROT, WPAL, WTracks, Wolf, wolfX } from "./wolf";
const Flakes: React.FC<{ f: number }> = ({ f }) => <g>{Array.from({ length: 46 }, (_, i) => { const v = 2 + rn(i, 1) * 3, y = (rn(i, 2) * 1160 + f * v) % 1160 - 40, x = (rn(i, 3) * 2000 + f * (1.5 + rn(i, 4) * 2)) % 2000 - 40; return <circle key={i} cx={x} cy={y} r={2 + rn(i, 5) * 4} fill="#fff" opacity={0.75} />; })}</g>;
const Runas: React.FC = () => { const f = useCurrentFrame(); const S = [["closed", EMO.calm], ["collar", EMO.smirk], ["open", EMO.happy], ["open", EMO.smirk]] as const;
  return <AbsoluteFill style={{ background: "#fff" }}><svg viewBox="0 0 1920 1080">{f === 0 ? S.map(([c, e], i) => <Runa key={i} id={"r" + i} x={265 + i * 463} y={1040} s={0.62} f={10} face={{ ...e, lid: Math.min(e.lid, 0.12) }} coat={c} have={(q) => i < 3 || ![3, 4, 6, 7, 8, 11, 12, 14, 17, 18].includes(q)} />)
    : (["calm", "brave", "alert", "shout"] as const).map((e, i) => <Runa key={i} id={"q" + i} x={270 + i * 460} y={1040} s={0.6} f={10} face={EMO[e]} handR={i === 1 ? [250, 210] : i === 3 ? [330, 160] : undefined} handL={i === 2 ? [-60, 420] : undefined} />)}</svg></AbsoluteFill>; };
const DeerTest: React.FC = () => { const f = useCurrentFrame(), s = 0.84, x0 = 2150; return <AbsoluteFill><Snow gy={900}>
  <Tracks x0={1060} y={780} s={0.5} t={f + 60} seed={3} /><Deer id="d2" x={deerX(f + 60, 1060, 0.5)} y={780} s={0.5} t={f + 60} seed={3} head={-0.05} antl={0.6} pal={["#a08a74", "#77614e", "#e6dbc6", "#574536"]} />
  <Tracks x0={x0} y={930} s={s} t={f} /><Deer id="d1" x={deerX(f, x0, s)} y={930} s={s} t={f} /><Flakes f={f} /></Snow></AbsoluteFill>; };
const RunTest: React.FC = () => { const f = useCurrentFrame(); const H = [[2500, 760, 0.42, 5, 0.3], [2900, 800, 0.5, 3, 0], [2350, 900, 0.72, 1, 0.1], [4300, 930, 0.8, 7, 0]]; return <AbsoluteFill><Snow gy={880}>{H.map(([x0, y, s, sd, h], i) => <React.Fragment key={i}><Tracks x0={x0} y={y} s={s} t={f + i * 6} g={RUN} seed={sd} /><Deer id={"g" + i} x={deerX(f + i * 6, x0, s, RUN)} y={y} s={s} t={f + i * 6} g={RUN} seed={sd} head={h} antl={i % 2 ? 0.7 : 1} /></React.Fragment>)}<Flakes f={f} /></Snow></AbsoluteFill>; };
const CrawlTest: React.FC = () => { const f = useCurrentFrame(), s = 0.95, x0 = 1240; return <AbsoluteFill><Snow gy={900}><Furrow x0={x0} y={930} s={s} t={f} /><Crawler id="c" x0={x0} y={930} s={s} t={f} f={f} face={emoAt(f, [[0, "alert"], [96, "brave"]], 14)} spear /><path d={`M ${-20} 1000 Q 500 ${962} 1000 984 T 1940 972 L 1940 1100 L -20 1100 Z`} fill="#eef3f7" /><Flakes f={f} /></Snow></AbsoluteFill>; };
const WolfTest: React.FC = () => { const f = useCurrentFrame(), r = f - 130; return <AbsoluteFill><Snow gy={820}>{f < 65 ? <><WTracks x0={1700} y={960} s={0.95} t={f} /><Wolf id="w1" x={wolfX(f, 1500, 0.95)} y={960} s={0.95} t={f} f={f} snarl={ss((f - 40) / 10)} /><Wolf id="w2" x={wolfX(f, 1500, 0.4)} y={690} s={0.4} t={f} f={f} pal={WPAL[1]} head={-0.8} seed={4} /></>
  : f < 130 ? <><Wolf id="w3" x={wolfX(f - 65, 1900, 0.8, TROT)} y={930} s={0.8} t={f - 65} g={TROT} f={f} head={0.3} seed={3} pal={WPAL[3]} /></> : f < 170 ? <><WTracks x0={2300} y={930} s={0.8} t={r} g={LOPE} /><Wolf id="w4" x={wolfX(r, 2300, 0.8, LOPE)} y={930} s={0.8} t={r} g={LOPE} f={f} head={0.2} seed={2} /></> : <Wolf id="w5" x={wolfX(200 - f, 1000, 0.95)} y={930} s={0.95} t={200 - f} f={f} ears={1} tail={-1} head={0} crouch={0.5} seed={2} pal={WPAL[2]} />}</Snow></AbsoluteFill>; };
const P = { fps: 30, width: 1920, height: 1080 };
registerRoot(() => <><Composition id="Fin-fell1" component={F.PART1.C} durationInFrames={F.PART1.total} {...P} defaultProps={{ marks: F.PART1.marks }} />{(["2A", "2B", "3", "4", "5"] as const).map((k) => { const p = (F as any)["PART" + k]; return <Composition key={k} id={"Fin-fell" + k} component={p.C} durationInFrames={p.total} {...P} defaultProps={{ marks: p.marks }} />; })}<Composition id="Fin-fellcover" component={CoverRef} durationInFrames={2} {...P} /><Composition id="Fin-runa" component={Runas} durationInFrames={2} {...P} /><Composition id="Fin-deer" component={DeerTest} durationInFrames={230} {...P} /><Composition id="Fin-deerrun" component={RunTest} durationInFrames={100} {...P} /><Composition id="Fin-wolf" component={WolfTest} durationInFrames={220} {...P} /><Composition id="Fin-crawl" component={CrawlTest} durationInFrames={190} {...P} /></>);
export { WALK, cl };
