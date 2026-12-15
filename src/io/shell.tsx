// Общая оболочка для частей 2–4 ролика про Io: монтаж по секундам озвучки, HUD, звук.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BatteryHud, Grain } from "../eiszeit/kit";
import { HudTimer } from "../eiszeit/parts";
import { Visor } from "../sgr/space";
import { Ready } from "./kit";

export const AUDIO_ONLY = !!(getInputProps() as { audioOnly?: boolean }).audioOnly;
export const LEAD = 6;
export const FPS = 30;
export const ipc = (x: number, a: number[], b: number[]) => interpolate(x, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * (3 - 2 * t) });
export const linc = (x: number, a: number[], b: number[]) => interpolate(x, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// таймер «ÜBERLEBT» по секундам озвучки — общий для всех частей
export const DEATH = 384.34;
export const timerAt = (vs: number) => {
  if (vs < 62.6) return 0;
  if (vs < 93.2) return (vs - 62.6) * 12;
  if (vs < DEATH) return 367 + ((vs - 93.2) / (DEATH - 93.2)) ** 1.15 * (14400 - 367);
  return 14400;
};
export const batteryAt = (vs: number) => linc(vs, [76.9, 93.2, 414], [97, 95, 71]);
export const o2At = (vs: number) => Math.round(linc(vs, [0, 93.2, 414], [99, 97, 88]));

export type Shot = { at: number; r: (f: number, vs: number) => React.ReactNode; visor?: boolean };
export type Sfx = { at: number; src: string; vol?: number; len?: number };

export const makePart = (o: { start: number; end: number; shots: Shot[]; sfx: Sfx[]; overlay?: (f: number, vs: number) => React.ReactNode; music?: (N: number) => React.ReactNode; hideTimer?: (vs: number) => boolean }) => {
  const N = Math.round((o.end - o.start + 1.0) * FPS) + LEAD;
  const s2f = (s: number) => Math.round((s - o.start) * FPS) + LEAD;
  const C: React.FC = () => {
    const f = useCurrentFrame();
    const vs = o.start + (f - LEAD) / FPS;
    let k = 0;
    while (k + 1 < o.shots.length && f >= s2f(o.shots[k + 1].at)) k++;
    const shot = o.shots[k];
    const cuts = o.shots.slice(1).map((s) => s2f(s.at));
    const flash = Math.max(0, ...cuts.map((c) => interpolate(f, [c - 5, c, c + 5], [0, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        {!AUDIO_ONLY && (
          <ThreeCanvas shadows width={1920} height={1080} gl={{ antialias: true }} camera={{ fov: 50, near: 0.05, far: 30000 }}>
            <Ready f={f}>{shot.r(f, vs)}</Ready>
          </ThreeCanvas>
        )}
        {o.overlay?.(f, vs)}
        <AbsoluteFill style={{ background: "#000", opacity: flash }} />
        {shot.visor && <Visor o2={`${o2At(vs)} %`} />}
        {!(o.hideTimer?.(vs)) && <HudTimer sec={timerAt(vs)} stopped={vs >= DEATH} />}
        <BatteryHud appear={0} pct={batteryAt(vs)} />
        <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)" }} />
        <Grain />
        <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [0, 12, N - 15, N], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
        <Sequence from={LEAD}><Audio src={staticFile("io/voice.mp3")} startFrom={Math.round(o.start * FPS)} endAt={Math.round((o.end + 0.3) * FPS)} /></Sequence>
        {o.music ? o.music(N) : <Audio src={staticFile("ameise/music/Lightless_Dawn.mp3")} startFrom={Math.round(o.start * FPS)} volume={(x) => 0.16 * interpolate(x, [0, 20, N - 30, N], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />}
        {o.sfx.map((s, j) => <Sequence key={j} from={s2f(s.at)} durationInFrames={s.len ?? 45}><Audio src={staticFile(s.src)} volume={s.vol ?? 0.2} /></Sequence>)}
      </AbsoluteFill>
    );
  };
  return { C, N, s2f };
};
