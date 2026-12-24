import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { PART1, PART2, PART3, PART4, PART5, PART6, PART7, PART8 } from "./film";
import { Act, HERO, LIMP, SVG, limp, lx, SIT } from "./w";
// проба хромоты: 0–110 идёт, дальше останавливается
const Limp: React.FC = () => { const f = useCurrentFrame(), t = Math.min(f, 120), st = Math.max(0, Math.min(1, (f - 112) / 12)), x = lx(t, 1650, 0.8); return <AbsoluteFill style={{ background: "#8a937c" }}><SVG><path d="M 0 950 H 1920" stroke="#444" strokeWidth={3} />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${i * 100} 950 v 16`} stroke="#444" strokeWidth={3} />)}<Act id="lt" x={x} y={950} s={0.8} g={f} e="brave" {...limp(t, LIMP, st)} {...HERO} /></SVG></AbsoluteFill>; };
void SIT;
registerRoot(() => <><Composition id="Fin-limp" component={Limp} durationInFrames={150} fps={30} width={1920} height={1080} /><Composition id="Fin-spur1" component={PART1.C} durationInFrames={PART1.total} fps={30} width={1920} height={1080} defaultProps={{ marks: PART1.marks }} />{([[2, PART2], [3, PART3], [4, PART4], [5, PART5], [6, PART6], [7, PART7], [8, PART8]] as const).map(([n, P]) => <Composition key={n} id={"Fin-spur" + n} component={P.C} durationInFrames={P.total} fps={30} width={1920} height={1080} defaultProps={{ marks: P.marks }} />)}</>);
