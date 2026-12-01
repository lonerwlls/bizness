// Стиль №3 (образец «анкета»): тёмный однотонный фон, один крупный предмет в центре, камера всегда в движении,
// переходы — быстрые «вжух»-пролёты с размытием (призрачные копии), цвет фона = настроение.
import React from "react";
import { AbsoluteFill, interpolate, random, Easing } from "remotion";
import { VOICE } from "./voice_ru";

export const FPS = 30, LEAD = 0.25, W = 1080, H = 1920;
export const INK = "#14101c";
export const WF = (i: number) => Math.round((VOICE.words[i].t + LEAD) * FPS);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.25, 0.9, 0.25, 1);
export const lin = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = ease) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
export const pop = (f: number, at: number, len = 10) => lin(f, at, at + len, 0, 1, Easing.out(Easing.back(1.8)));

// ---------- фон ----------
export const MOOD = {
  blue: ["#2a3550", "#141a2a"], night: ["#1c2238", "#0a0d18"], red: ["#5a1a24", "#1e070c"], green: ["#173d2c", "#07150f"],
  gold: ["#5a4214", "#1c1306"], brown: ["#4a3122", "#1a100a"], dawn: ["#5a3a3a", "#1a1020"], teal: ["#1e3b44", "#0a161a"],
} as const;
export type Mood = keyof typeof MOOD;
export const Bg: React.FC<{ mood: Mood; f: number; dust?: boolean }> = ({ mood, f, dust = true }) => {
  const [a, b] = MOOD[mood];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 60% at 50% 45%, ${a} 0%, ${b} 100%)` }} />
      {dust ? (
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {Array.from({ length: 26 }).map((_, i) => {
            const x = (random("dx" + i) * W + f * (0.3 + random("dv" + i) * 0.5)) % W;
            const y = (random("dy" + i) * H - f * (0.4 + random("dw" + i) * 0.6) + H * 9) % H;
            const r = 2 + random("dr" + i) * 5;
            return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.05 + 0.08 * random("do" + i)} style={{ filter: r > 5 ? "blur(2px)" : undefined }} />;
          })}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
);

// ---------- сцена: свой медленный «дрейф» камеры ----------
export type Drift = { z0?: number; z1?: number; r0?: number; r1?: number; x0?: number; x1?: number; y0?: number; y1?: number; ox?: number; oy?: number };
export const Cam: React.FC<{ f: number; d: number; dr?: Drift; children: React.ReactNode }> = ({ f, d, dr = {}, children }) => {
  const u = Math.min(1, Math.max(0, f / Math.max(1, d)));
  const z = (dr.z0 ?? 1) + ((dr.z1 ?? 1.07) - (dr.z0 ?? 1)) * u;
  const r = (dr.r0 ?? -0.6) + ((dr.r1 ?? 0.6) - (dr.r0 ?? -0.6)) * u;
  const x = (dr.x0 ?? 0) + ((dr.x1 ?? 0) - (dr.x0 ?? 0)) * u, y = (dr.y0 ?? 0) + ((dr.y1 ?? 0) - (dr.y0 ?? 0)) * u;
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${z})`, transformOrigin: `${dr.ox ?? 50}% ${dr.oy ?? 45}%` }}>{children}</AbsoluteFill>
  );
};

// ---------- монтаж с «вжух»-переходами ----------
export type Tr = "left" | "right" | "up" | "down" | "zoom" | "drop";
export type Shot = { at: number; tr?: Tr; render: (f: number, d: number) => React.ReactNode };
const TL = 7; // длина перехода (кадров), середина — на кадре at
const DIR: Record<Exclude<Tr, "zoom" | "drop">, [number, number]> = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

/** призрачные копии вдоль движения = размытие в движении, как в образце */
const Ghosts: React.FC<{ dx: number; dy: number; sc?: number; vx: number; vy: number; vs?: number; children: React.ReactNode }> = ({ dx, dy, sc = 1, vx, vy, vs = 0, children }) => {
  const sp = Math.hypot(vx, vy) + Math.abs(vs) * 900;
  const n = sp > 8 ? 6 : 1;
  return (
    <AbsoluteFill>
      {Array.from({ length: n }).map((_, i) => {
        const k = n === 1 ? 0 : i / (n - 1) - 0.5;
        return (
          <AbsoluteFill key={i} style={{ transform: `translate(${dx - vx * k * 1.6}px,${dy - vy * k * 1.6}px) scale(${sc * (1 - vs * k * 1.6)})`, opacity: n === 1 ? 1 : 0.42, filter: sp > 8 ? `blur(${Math.min(10, sp / 40)}px)` : undefined }}>
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
const offs = (tr: Tr, k: number, out: boolean) => {
  // k: 0..1 — доля пути; out: уходящий план
  if (tr === "zoom") return { dx: 0, dy: 0, sc: out ? 1 + 5 * k * k : 0.4 + 0.6 * k };
  if (tr === "drop") return out ? { dx: 0, dy: -H * k, sc: 1 } : { dx: 0, dy: H * (1 - k), sc: 1 };
  const [ux, uy] = DIR[tr];
  // камера едет в сторону tr → содержимое уезжает в противоположную
  return out ? { dx: -ux * W * 1.15 * k, dy: -uy * H * 1.05 * k, sc: 1 } : { dx: ux * W * 1.15 * (1 - k), dy: uy * H * 1.05 * (1 - k), sc: 1 };
};
export const Edit: React.FC<{ f: number; shots: Shot[]; end: number }> = ({ f, shots, end }) => {
  let i = 0;
  for (let j = 0; j < shots.length; j++) if (f >= shots[j].at) i = j;
  const S = shots[i], next = shots[i + 1];
  const dur = (next ? next.at : end) - S.at;
  const lf = f - S.at;
  // уходим в следующий план?
  const half = TL / 2;
  if (next && next.tr && f >= next.at - half) {
    const k = (f - (next.at - half)) / TL, k2 = (f + 1 - (next.at - half)) / TL;
    const e = Easing.in(Easing.cubic);
    const a = offs(next.tr, e(Math.min(1, k * 2)), true), a2 = offs(next.tr, e(Math.min(1, k2 * 2)), true);
    return <Ghosts dx={a.dx} dy={a.dy} sc={a.sc} vx={a2.dx - a.dx} vy={a2.dy - a.dy} vs={(a2.sc ?? 1) - (a.sc ?? 1)}>{S.render(lf, dur)}</Ghosts>;
  }
  // въезжаем в этот план
  if (S.tr && lf < half) {
    const k = (lf + half) / TL, k2 = (lf + 1 + half) / TL;
    const e = Easing.out(Easing.cubic);
    const t1 = Math.max(0, (k - 0.5) * 2), t2 = Math.max(0, (k2 - 0.5) * 2);
    const a = offs(S.tr, e(t1), false), a2 = offs(S.tr, e(t2), false);
    if (S.tr === "drop") {
      // предмет падает с отскоком
      const b = lin(lf, -half, 10, 0, 1, Easing.out(Easing.bounce));
      return <Ghosts dx={0} dy={H * 0.7 * (1 - b)} vx={0} vy={lf < 0 ? 60 : 0}>{S.render(lf, dur)}</Ghosts>;
    }
    return <Ghosts dx={a.dx} dy={a.dy} sc={a.sc} vx={a2.dx - a.dx} vy={a2.dy - a.dy} vs={(a2.sc ?? 1) - (a.sc ?? 1)}>{S.render(lf, dur)}</Ghosts>;
  }
  return <>{S.render(lf, dur)}</>;
};
/** вспышка-удар: короткий наезд + дрожь в кадрах после at */
export const punch = (f: number, at: number, amt = 0.06) => (f >= at ? interpolate(f - at, [0, 3, 18], [0, amt, amt * 0.4], clamp) : 0);
export const shakeXY = (f: number, at: number, a = 14, len = 9): [number, number] => {
  const k = f - at;
  if (k < 0 || k > len) return [0, 0];
  const s = (k % 2 ? -1 : 1) * a * (1 - k / len);
  return [s, -s * 0.6];
};
