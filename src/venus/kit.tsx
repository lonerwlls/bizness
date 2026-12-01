// Детали ролика «Venus»: облака серной кислоты (процедурные), жар-дымка, планеты, таймлайн.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../eiszeit/kit";

export const vimg = (n: string) => staticFile(`venus/img/${n}`);

// Слоистые жёлто-оранжевые облака. heat 0..1 — от светло-жёлтых (высоко) к тёмно-оранжевым (низко). speed — ветер.
export const Clouds: React.FC<{ heat?: number; speed?: number; dark?: number; seed?: number }> = ({ heat = 0, speed = 1, dark = 0, seed = 1 }) => {
  const f = useCurrentFrame();
  const c1 = `rgb(${interpolate(heat, [0, 1], [245, 200])},${interpolate(heat, [0, 1], [222, 95])},${interpolate(heat, [0, 1], [150, 30])})`;
  const c2 = `rgb(${interpolate(heat, [0, 1], [214, 150])},${interpolate(heat, [0, 1], [170, 55])},${interpolate(heat, [0, 1], [90, 20])})`;
  const layers = [0.35, 0.65, 1];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${c1} 0%, ${c2} 100%)`, overflow: "hidden" }}>
      {layers.map((d, i) => (
        <svg key={i} width={1920 * 2} height={1080} style={{ position: "absolute", left: -((f * speed * (1 + i) * 3 + i * 400) % 1920), top: 0, opacity: 0.55 + 0.15 * i }}>
          <filter id={`cl${i}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency={`${0.0016 * (1 + i)} ${0.004 * (1 + i)}`} numOctaves={4} seed={seed * 7 + i} stitchTiles="stitch" />
            <feColorMatrix type="matrix" values={`0 0 0 0 ${interpolate(heat, [0, 1], [1, 0.95])}  0 0 0 0 ${interpolate(heat, [0, 1], [0.93, 0.5])}  0 0 0 0 ${interpolate(heat, [0, 1], [0.7, 0.15])}  0 0 0 ${2.4 * d} ${-0.95 * d}`} />
          </filter>
          <rect width={1920 * 2} height={1080} filter={`url(#cl${i})`} />
        </svg>
      ))}
      {/* тени между облаками — глубина */}
      <svg width={1920 * 2} height={1080} style={{ position: "absolute", left: -((f * speed * 1.5 + 900) % 1920), top: 0, mixBlendMode: "multiply" }}>
        <filter id="clsh" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0022 0.006" numOctaves={4} seed={seed * 11 + 5} stitchTiles="stitch" />
          <feColorMatrix type="matrix" values={`0 0 0 0 ${interpolate(heat, [0, 1], [0.78, 0.45])}  0 0 0 0 ${interpolate(heat, [0, 1], [0.55, 0.18])}  0 0 0 0 ${interpolate(heat, [0, 1], [0.25, 0.05])}  0 0 0 -2.4 1.25`} />
        </filter>
        <rect width={1920 * 2} height={1080} filter="url(#clsh)" />
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,250,220,0.25) 0%, rgba(255,250,220,0) 35%, rgba(120,50,0,0.25) 100%)" }} />
      <AbsoluteFill style={{ background: `rgba(40,10,0,${dark})` }} />
    </AbsoluteFill>
  );
};

// Дрожание горячего воздуха поверх кадра
export const HeatHaze: React.FC<{ k?: number }> = ({ k = 1 }) => {
  const f = useCurrentFrame();
  if (k <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.35 * k, background: `repeating-linear-gradient(0deg, rgba(255,140,40,0.12) 0px, rgba(255,140,40,0) ${8 + 3 * Math.sin(f / 4)}px, rgba(255,90,20,0.10) ${16 + 3 * Math.cos(f / 5)}px)`, mixBlendMode: "screen" }} />
  );
};

export const Planet: React.FC<{ src: string; x: number; y: number; d: number; rot?: number; glow?: string }> = ({ src, x, y, d, rot = 0, glow = "rgba(255,220,150,0.35)" }) => (
  <Img src={src} style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 0 ${d * 0.06}px ${glow})` }} />
);

// Звёздный фон без фото
export const Stars: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 40%, #10142a 0%, #03040b 75%)" }}>
    <svg width={1920} height={1080}>
      {Array.from({ length: 220 }, (_, i) => <circle key={i} cx={(i * 977) % 1920} cy={(i * 563) % 1080} r={0.6 + ((i * 37) % 10) / 6} fill="white" opacity={0.3 + ((i * 13) % 10) / 14} />)}
    </svg>
  </AbsoluteFill>
);

export { clamp };
