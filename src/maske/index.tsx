import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { EMO, Face, Guy } from "../kepka/guy";
import { MaskIt } from "./x";
import { Nayra } from "./nayra";
import { PDust, PRUN, PST, PW, Puma, leapPos, pumaX } from "./puma";
import { VKicks, VR, VST, VW, Vicuna } from "./vicuna";
import { Thrower } from "./atlatl";
import { Puna } from "./puna";
import { PART1, T2, T3, T4, T5, T6, T7 } from "./film";
import { ss } from "../fell/rig";
const Chars: React.FC = () => { const f = useCurrentFrame(), L = (e: Face, o: Partial<Face> = {}): Face => ({ ...e, lid: Math.min(e.lid, 0.14), ...o });
  return <AbsoluteFill style={{ background: "#fff" }}><svg viewBox="0 0 1920 1080">{f === 0 ? <>
    <Nayra id="a" masked x={265} y={1040} s={0.6} f={10} face={EMO.calm} /><Nayra id="b" masked claw={1} x={725} y={1040} s={0.6} f={10} face={{ ...EMO.brave }} handR={[230, 300]} />
    <Nayra id="c" x={1190} y={1040} s={0.6} f={10} face={L(EMO.calm)} /><Nayra id="d" x={1655} y={1040} s={0.6} f={10} cloak={false} face={{ ...EMO.smirk, lid: 0.3, browY: 8 }} /></>
    : ([["brave", {}], ["smirk", { lid: 0.32, side: -0.9, browY: 10, w: 64, yr: -28 }], ["joy", {}], ["hope", {}]] as const).map(([e, o], i) => <Nayra key={i} id={"q" + i} x={265 + i * 463} y={1040} s={0.6} f={10} face={{ ...EMO[e], ...o } as Face} handR={i === 0 ? [205, 470] : i === 1 ? [70, 250] : undefined} handL={i === 0 ? [-205, 470] : i === 3 ? [-60, 420] : undefined} />)}</svg></AbsoluteFill>; };
// для обложки, на белом: 0 Найра с ухмылкой, 1 герой в шоке, 2 маска отдельно
const Cover: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "#fff" }}><svg viewBox="0 0 1920 1080">
  {f === 0 ? <Nayra id="ca" x={960} y={1040} s={0.7} f={10} shadow={false} face={{ ...EMO.smirk, lid: 0.3, side: 0.8, browY: 8 } as Face} />
    : f === 1 ? <Guy id="cb" outfit="ancient" look="hero" boots={["#6a4c33", "#cbb48c"]} x={960} y={1040} s={0.7} f={10} shadow={false} face={{ ...EMO.scared, side: -0.6 } as Face} />
      : <MaskIt id="cc" x={960} y={500} s={1.7} />}</svg></AbsoluteFill>; };
// 0-110 крадётся, 110-180 прыжок, 180-240 бег
const PumaTest: React.FC = () => { const f = useCurrentFrame(), j = f - 110, L = 900, s = 0.8;
  return <AbsoluteFill><Puna gy={860} f={f}>{f < 110 ? <Puma id="p" x={pumaX(f, 1640, 0.85)} y={930} s={0.85} t={f} f={f} crouch={ss((f - 40) / 30) * 0.8} head={0.1 - ss((f - 40) / 30) * 0.35} ears={0} />
    : f < 180 ? <><PDust x={1500} y={930} s={s} t={j - 8} L={L} /><Puma id="p" x={1500 + leapPos(Math.max(0, j - 8), L, 210).x * s} y={930} s={s} t={Math.max(0, j - 8)} f={f} leap={[L, 210]} snarl={ss((j - 22) / 6)} ears={ss(j / 10)} head={0.05} /></>
    : <Puma id="p" x={pumaX(f - 180, 2300, 0.7, PRUN)} y={920} s={0.7} t={f - 180} f={f} g={PRUN} head={0.05} ears={0.5} />}</Puna></AbsoluteFill>; };
// 0-100 пасутся и насторожились, 100-190 бегут
const VicTest: React.FC = () => { const f = useCurrentFrame(), r = f - 100, H = [[2300, 760, 0.42, 5], [2750, 790, 0.5, 3], [2150, 900, 0.66, 1], [3700, 880, 0.6, 7], [3250, 930, 0.72, 9]];
  return <AbsoluteFill><Puna gy={860} f={f}>{f < 100 ? <><Vicuna id="v3" flip x={1500} y={700} s={0.42} t={0} f={f} g={VST} seed={6} stag head={1} call={ss((f - 58) / 6) * (1 - ss((f - 88) / 8))} />
    <Vicuna id="v1" x={1050 - f / VW.T * VW.D * 0.68} y={930} s={0.68} t={f} f={f} head={0.6} /><Vicuna id="v2" x={1640} y={880} s={0.6} t={0} f={f} g={VST} seed={4} head={-0.95 + ss((f - 62) / 12) * 1.95} /></>
    : H.map(([x0, y, s, sd]) => <React.Fragment key={sd}><VKicks x0={x0} y={y} s={s} t={r} seed={sd} /><Vicuna id={"h" + sd} x={x0 - r / VR.T * VR.D * s} y={y} s={s} t={r + sd * 2.3} f={f} g={VR} seed={sd} /></React.Fragment>)}</Puna></AbsoluteFill>; };
const ThrowTest: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><Puna gy={860} f={f}>{f < 90 ? <Thrower who="masked" id="t1" x={1350} y={960} s={0.6} t={f} f={f} /> : <Thrower who="hero" id="t2" x={1350} y={960} s={0.6} t={f - 90} f={f} />}</Puna></AbsoluteFill>; };
void PST; void PW;
const P = { fps: 30, width: 1920, height: 1080 };
registerRoot(() => <><Composition id="Fin-maske1" component={PART1.C} durationInFrames={PART1.total} {...P} defaultProps={{ marks: PART1.marks }} />{[T2, T3, T4, T5, T6, T7].map((t, i) => <Composition key={i} id={`Fin-maske${i + 2}`} component={t.C} durationInFrames={t.total} {...P} defaultProps={{ marks: t.marks }} />)}<Composition id="Fin-nayra" component={Chars} durationInFrames={2} {...P} /><Composition id="Fin-maskcover" component={Cover} durationInFrames={3} {...P} /><Composition id="Fin-puma" component={PumaTest} durationInFrames={240} {...P} /><Composition id="Fin-vicuna" component={VicTest} durationInFrames={190} {...P} /><Composition id="Fin-throw" component={ThrowTest} durationInFrames={180} {...P} /></>);
