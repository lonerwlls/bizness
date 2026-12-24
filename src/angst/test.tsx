// Пробы движений: львица, гиена, мамонт
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { HR, HW, Hyena, LR, LW, Lioness, bx } from "./beasts";
import { MW, Mammoth } from "./mammoth";
import { Fog } from "../maske/x";
import { Act, Tone, SVG, Kick } from "../maske/w";
import { CampFire } from "../brat/ch1";
import { ss } from "../fell/rig";
const Bg: React.FC<{ b: string; mask?: string; z?: number }> = ({ b, mask, z = 1 }) => <AbsoluteFill style={{ maskImage: mask, WebkitMaskImage: mask }}><Img src={staticFile(`anc/brat/bg/${b}.jpg`)} style={{ width: 1920, height: 1080, transform: `scale(${z})` }} /></AbsoluteFill>;
// шаг до кадра a, затем за d кадров плавная остановка
export const slow = (f: number, a: number, d: number) => { const u = Math.min(1, Math.max(0, (f - a) / d)); return f < a ? f : a + d * (u - u * u / 2); };
export const CUTS = [0, 190, 236, 426, 484, 674];
export const Test: React.FC = () => { const F = useCurrentFrame(), k = CUTS.filter((c) => F >= c).length - 1, f = F - CUTS[k];
  if (k === 0) { const t = slow(f, 92, 26), st = ss((f - 96) / 22), sn = ss((f - 132) / 9) * (1 - ss((f - 172) / 12)); return <AbsoluteFill><Bg b="edge" /><Fog f={f} o={0.34} y={720} /><SVG><Tone id="n1" m="moon"><Lioness id="l" x={bx(t, 2080, 0.86, LW)} y={975} s={0.86} t={t} f={f} g={LW} still={st} head={0.12 - ss((f - 30) / 40) * 0.3} crouch={0.12 + ss((f - 112) / 18) * 0.5} ears={ss((f - 122) / 7) * 0.95} jaw={sn} tail={-0.25 * st} /></Tone></SVG><Fog f={f + 400} o={0.42 * (1 - ss(f / 120) * 0.6)} y={880} seed={5} /></AbsoluteFill>; }
  if (k === 1) return <AbsoluteFill><Bg b="edge" z={1.25} /><Fog f={f} o={0.34} y={700} /><SVG><Tone id="n1" m="moon"><Lioness id="l" flip x={1920 - bx(f, 1500, 0.72, LR)} y={930} s={0.72} t={f} f={f} g={LR} head={0.02} ears={0.7} /></Tone></SVG><Fog f={f + 400} o={0.45} y={860} seed={5} /></AbsoluteFill>;
  if (k === 2) { const a = slow(f, 70, 24), back = f > 128 ? (f - 128) * 0.8 : 0, t = a - back, st = ss((f - 74) / 20) * (1 - ss((f - 126) / 8)), p = ss((f - 104) / 9) * (1 - ss((f - 113) / 5)), X = (v: number) => 1920 - bx(v, 2130, 0.8, HW);
    return <AbsoluteFill><Bg b="camp" /><CampFire f={f} /><SVG><Tone id="n1" m="moon"><Hyena id="h" flip x={X(t)} y={985} s={0.8} t={t} f={f} g={HW} still={st} head={-0.8 + ss((f - 76) / 18) * 1.15 - ss((f - 112) / 6) * 0.5} ears={ss((f - 112) / 5) * 0.8} look={0.4} jaw={ss((f - 116) / 6) * 0.45 * (1 - ss((f - 160) / 14))} crouch={ss((f - 111) / 6) * 0.25} glow={ss((f - 84) / 10)} paw={[1, -58 * p, -78 * p, -34 * p]} tail={-0.5 * ss((f - 112) / 10)} /></Tone></SVG></AbsoluteFill>; }
  if (k === 3) return <AbsoluteFill><Bg b="edge" z={1.12} /><SVG><Tone id="n1" m="moon"><Hyena id="h" x={bx(f, 2150, 0.78, HR)} y={960} s={0.78} t={f} f={f} g={HR} head={0.05} ears={0.7} tail={-0.4} />{Array.from({ length: 6 }, (_, i) => { const t0 = i * HR.T; return <Kick key={i} x={bx(t0, 2150, 0.78, HR) + 180} y={962} t={f - t0 - 6} dx={2} s={1.6} seed={i} c={["#5d5648", "#3a352c"]} />; })}</Tone></SVG><Fog f={f} o={0.3} y={800} /></AbsoluteFill>;
  const t = slow(f, 120, 40), st = ss((f - 128) / 28);
  return <AbsoluteFill><Bg b="day" /><SVG><Act id="man" x={330} y={905} s={0.3} g={f} e={[[0, "calm"], [40, "scared"]]} tn={0.9} /><Mammoth id="m" x={bx(t, 1980, 0.76, MW)} y={985} s={0.76} t={t} f={f} g={MW} still={st} head={ss((f - 130) / 30) * 0.8} trunk={-0.3 + ss((f - 132) / 34) * 1.2} ears={ss((f - 140) / 12)} /></SVG></AbsoluteFill>;
};
