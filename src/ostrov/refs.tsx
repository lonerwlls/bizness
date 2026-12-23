// Чистые картинки героев (без надписей) — образцы для обложки: npx remotion still src/ostrov/refs.tsx Ref out.png --frame=0…4
import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { A, H, P, V3, View } from "./kitx";
import { Crab, ENV } from "./sets";
import { NIN } from "./s2";
import { awake } from "./s5";
import { Env, Sc } from "./kit";
import { beach } from "./world";
const T = 380.6, day = (as: Parameters<typeof beach>[3], x?: React.ReactNode) => beach(1.2, "day", { noFire: true, x }, as);
const lh = P({ lh: [-0.62, 0.7, 0.4], lp: "wave", lr: 0.3 }), rh = P({ rh: [0.62, 0.7, 0.4], rp: "wave", rr: -0.3 });
const R: [Sc, V3, V3, number, Env][] = [
  [day([H({ ry: 0.15, P: lh, mouth: "smile", blush: 0.4 })]), [0, 1.35, 3.7], [0, 0.95, 0], 40, ENV.day],
  [day([A({ ry: -0.15, P: rh, mouth: "smile", blush: 0.4 })]), [0, 1.35, 3.7], [0, 0.95, 0], 40, ENV.day],
  [day([H({ p: [-0.6, 0], ry: 0.25, P: lh, mouth: "smile", blush: 0.5 }), A({ p: [0.6, 0], ry: -0.25, P: rh, mouth: "smile", blush: 0.5 })]), [0, 1.35, 4.1], [0, 0.95, 0], 40, ENV.day],
  [day([], <Crab t={1.2} p={[0, 0, 0.4]} s={2.2} bow look={[0, 0.2]} claw={0.6} />), [0, 1.1, 4.0], [0, 0.85, 0.4], 40, ENV.day],
  [awake(376.4), [0, 2.75, 0.85], [0, 0.2, -0.12], 46, NIN],
];
const Ref: React.FC = () => { const [s, p, l, fov, k] = R[useCurrentFrame()]; return <AbsoluteFill><View t={T} keys={[{ t: 0, p, l, fov }, { t: 9999, p, l, fov }]} {...k}>{s.node}</View></AbsoluteFill>; };
registerRoot(() => <Composition id="Ref" component={Ref} durationInFrames={R.length} fps={30} width={1920} height={1080} />);
