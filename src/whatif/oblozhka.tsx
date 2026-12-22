// Персонажи-образцы для обложки (генератор картинок рисует по ним). Кадр 0 — герой, 1 — девушка, 2 — оба, 3 — беглянки.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Actor, Person, REST, View, V3, stand } from "./kit";
import { CASH, GIRL, HERO, RUNNER, UMBR } from "./part1";
import { Look } from "../rr/cast";

const shock: Look = { ...HERO, eyes: "wide", mouth: "o" }, panic: Look = { ...GIRL, eyes: "wide", mouth: "o" };
const hero = (x: number, ry: number): Actor => ({ id: "hero", m: stand([x, 0], ry), L: { ...shock, gaze: [0.5, 0] }, P: { lh: [-0.68, 0.5, 0.42], rh: [0.68, 0.5, 0.42], lr: 0.25, rr: -0.25, lp: "wave", rp: "wave", headTilt: 0.07 } });
const girl = (x: number, ry: number): Actor => ({ id: "girl", m: stand([x, 0], ry), sway: 0.07, L: { ...panic, gaze: [-0.6, 0] }, P: { lh: [-0.11, -0.28, 0.42], rh: [0.09, -0.24, 0.47], lr: Math.PI + 0.45, rr: Math.PI - 0.45, lp: "rest", rp: "rest", headTilt: -0.16, headPitch: 0.1 } }); // «не добегу»: руки прижаты к низу живота
const run = (id: string, L: Look, x: number): Actor => ({ id, m: stand([x, 0], 0.55), sway: -0.1, L: { ...L, eyes: "wide", mouth: "o" }, P: { ...REST, lh: [-0.55, 0.7, 0.45], rh: [0.6, 1.0, 0.35], lp: "wave", rp: "wave" } });
export const Refs: React.FC = () => {
  const f = useCurrentFrame();
  const S: { a: Actor[]; p: V3; l: V3 }[] = [
    { a: [hero(0, 0.15)], p: [0, 1.1, 3.1], l: [0, 0.86, 0] },
    { a: [girl(0, -0.15)], p: [0, 1.1, 3.1], l: [0, 0.86, 0] },
    { a: [hero(-0.72, 0.3), girl(0.72, -0.3)], p: [0, 1.15, 2.9], l: [0, 0.95, 0] },
    { a: [run("cash", CASH, -1.3), run("runner", RUNNER, 0), run("umbr", UMBR, 1.3)], p: [0, 1.2, 3.8], l: [0, 0.85, 0] },
  ];
  const s = S[f];
  return <View t={1} keys={[{ t: 0, p: s.p, l: s.l, fov: 40 }, { t: 2, p: s.p, l: s.l, fov: 40 }]} sun={[2.5, 5, 5]} sunC="#fff3e0" sunI={2.3} sky="#ffffff" ground="#c9c4d6" amb={1.7} bg="#dfe3ea">
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#e3e6ec" roughness={1} /></mesh>
    {s.a.map((a) => <Person key={a.id} a={a} t={1} />)}
  </View>;
};
