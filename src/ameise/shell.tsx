// Оболочка части «Ameisengröße»: 3D-сцены и вставки настоящих видео, голос, музыка (Kevin MacLeod), атмосферные звуки, HUD.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame } from "remotion";
const IP = getInputProps() as { audioOnly?: boolean; noGrain?: boolean; dpr?: number };
const AUDIO_ONLY = !!IP.audioOnly; // рендер одного звука без 3D
import { BatteryHud } from "../eiszeit/kit";
import { HudTimer } from "../eiszeit/parts";
import { Ready, cl } from "../venus10/kit3d";
import { FRAMES, LEAD, MUSIC, MUSIC_START, OFF, STORY, batteryAt } from "./timeline";
import { useEnv } from "./world";

export type Shot = {
  from: number;
  render?: (f: number) => React.ReactNode; // 3D-сцена
  video?: { src: string; start: number; label?: string; z0?: number; z1?: number; x?: number; y?: number; rate?: number }; // настоящая съёмка
  flash?: "black" | "white" | "none";
  blur?: (f: number) => number; // размытие (px)
  grade?: string; // CSS-фильтр цветокоррекции
  shake?: (f: number) => number; // тряска (px)
};
export type Snd = { at: number; src: string; vol?: number; len?: number; rate?: number };
export type Amb = { src: string; vol: number; from?: number; to?: number; fade?: number };

const Env: React.FC = () => { useEnv(); return null; };
// Лёгкое плёночное зерно: слабее и меняется реже, чтобы картинка не «мерцала» после сжатия
const SoftGrain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.12 }}>
    <svg width={1920} height={1080}>
      <filter id="sg"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={1} seed={Math.floor(f / 3) % 5} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={1920} height={1080} filter="url(#sg)" />
    </svg>
  </AbsoluteFill>
);

export const AmShell: React.FC<{ i: number; shots: Shot[]; fade?: boolean; overlay?: (f: number) => React.ReactNode; sfx?: Snd[]; amb?: Amb[]; timer0?: number; musicVol?: number; noHud?: boolean }> = ({ i, shots, fade, overlay, sfx = [], amb = [], timer0, musicVol = 0.17, noHud }) => {
  const f = useCurrentFrame();
  const N = FRAMES[i];
  let k = 0;
  while (k + 1 < shots.length && f >= shots[k + 1].from) k++;
  const shot = shots[k];
  const next = shots[k + 1]?.from ?? N;
  const cut = shots.slice(1).map((s) => ({ c: s.from, kind: s.flash ?? "black" }));
  const flashB = Math.max(0, ...cut.filter((x) => x.kind === "black").map((x) => interpolate(f, [x.c - 5, x.c, x.c + 5], [0, 0.8, 0], cl)));
  const flashW = Math.max(0, ...cut.filter((x) => x.kind === "white").map((x) => interpolate(f, [x.c - 8, x.c, x.c + 10], [0, 1, 0], cl)));
  const st = STORY[i];
  const sec = st ? interpolate(f, [0, N], st, cl) : timer0 !== undefined && f >= timer0 ? (f - timer0) / 30 : null;
  const blur = shot.blur ? shot.blur(f) : 0;
  const sh = shot.shake ? shot.shake(f) : 0;
  // плавная «ручная» тряска без мелкого дрожания от кадра к кадру
  const tx = sh ? (Math.sin(f * 0.9) + Math.sin(f * 0.37) * 0.5) * sh * 0.7 : 0, ty = sh ? (Math.cos(f * 0.7) + Math.sin(f * 0.29) * 0.5) * sh * 0.7 : 0;
  const v = shot.video;
  const vz = v ? interpolate(f, [shot.from, next], [v.z0 ?? 1.04, v.z1 ?? 1.14], cl) : 1;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: `${blur > 0.05 ? `blur(${blur}px) ` : ""}${shot.grade ?? ""}`, transform: `translate(${tx}px,${ty}px) scale(${sh ? 1.03 : 1})` }}>
        {!AUDIO_ONLY && <ThreeCanvas width={1920} height={1080} dpr={IP.dpr ?? 0.75} gl={{ antialias: true }} camera={{ fov: 62, near: 0.05, far: 100000 }}>
          <Env />
          <Ready f={f}>{shot.render ? shot.render(f) : null}</Ready>
        </ThreeCanvas>}
        {v && !AUDIO_ONLY && (
          <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
            <Sequence from={shot.from} durationInFrames={next - shot.from + 2}>
              <AbsoluteFill style={{ transform: `scale(${vz}) translate(${(v.x ?? 0) * (vz - 1) * 300}px, ${(v.y ?? 0) * (vz - 1) * 300}px)` }}>
                <OffthreadVideo src={staticFile(`ameise/stock/${v.src}.mp4`)} startFrom={Math.round(v.start * 30)} playbackRate={v.rate ?? 1} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </AbsoluteFill>
            </Sequence>
            {v.label && (
              <div style={{ position: "absolute", left: 70, bottom: 60, fontFamily: "IceMont", fontWeight: 800, fontSize: 30, letterSpacing: 2, color: "white", background: "rgba(14,22,34,0.75)", padding: "10px 22px", borderRadius: 12, borderLeft: "6px solid #FFD60A", opacity: interpolate(f, [shot.from + 4, shot.from + 12], [0, 1], cl) }}>{v.label}</div>
            )}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      {overlay && overlay(f)}
      <AbsoluteFill style={{ background: "#000", opacity: flashB }} />
      <AbsoluteFill style={{ background: "#fff8e6", opacity: flashW }} />
      {!noHud && sec !== null && <HudTimer sec={sec} stopped={i === 5 && f > N - 60} />}
      {!noHud && <BatteryHud appear={-100} pct={batteryAt(OFF[i] + f)} />}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%)" }} />
      {!IP.noGrain && <SoftGrain f={f} />}
      {fade && <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [N - 14, N], [0, 1], cl) }} />}
      <Sequence from={LEAD}><Audio src={staticFile(`ameise/p${i + 1}/voice.mp3`)} /></Sequence>
      <Audio src={staticFile(`ameise/music/${MUSIC[i]}.mp3`)} startFrom={MUSIC_START[i] * 30} volume={(x) => musicVol * interpolate(x, [0, 20, N - 25, N], [0, 1, 1, 0], cl)} />
      {amb.map((a, j) => (
        <Sequence key={"a" + j} from={a.from ?? 0} durationInFrames={(a.to ?? N) - (a.from ?? 0)}>
          <Audio src={staticFile(`ameise/sfx/${a.src}.mp3`)} loop volume={(x) => a.vol * interpolate(x, [0, a.fade ?? 15, (a.to ?? N) - (a.from ?? 0) - (a.fade ?? 15), (a.to ?? N) - (a.from ?? 0)], [0, 1, 1, 0], cl)} />
        </Sequence>
      ))}
      {sfx.map((s, j) => (
        <Sequence key={"s" + j} from={Math.max(0, s.at)} durationInFrames={s.len ?? 60}>
          <Audio src={staticFile(`ameise/sfx/${s.src}.mp3`)} volume={s.vol ?? 0.25} playbackRate={s.rate ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
// Шаги: звук на каждом шаге ходьбы (кадры от t0 до t1, период шага ≈ π/(0.2+0.12·run) кадров)
export const stepSounds = (t0: number, t1: number, run = 0, vol = 0.14, src = "steps_gravel"): Snd[] => {
  const per = Math.PI / (0.2 + run * 0.12);
  const out: Snd[] = [];
  for (let t = t0 + per / 2; t < t1; t += per) out.push({ at: Math.round(t), src, vol, len: 12 });
  return out;
};
