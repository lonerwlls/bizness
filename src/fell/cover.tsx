// Образец для обложки «одна шуба на двоих» (ИИ доделывает свет). Кадр 0 — белый фон, 1 — метель
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EMO, Guy, Face } from "../kepka/guy";
import { Runa } from "./runa";
import { Bg } from "./w";
import { rn } from "./rig";
const INK = "#171717";
// меховой воротник: полоса вдоль линии с рваным нижним и верхним краем
const norm = (p: number[][], i: number) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; };
const band = (p: number[][], up: number, dn: number) => { const e = (d: number, j: number, sd: number) => p.map((q, i) => { const n = norm(p, i), h = d + (i % 2 ? j : 0) * (0.6 + rn(i, sd) * 0.7); return [q[0] + n[0] * h, q[1] + n[1] * h]; }); return "M " + [...e(-up, -22, 5), ...e(dn, 46, 9).reverse()].map((q) => q.join(" ")).join(" L ") + " Z"; };
const curve = (a: number[], c: number[], b: number[], n = 22) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, q = 1 - t; return [q * q * a[0] + 2 * q * t * c[0] + t * t * b[0], q * q * a[1] + 2 * q * t * c[1] + t * t * b[1]]; });
export const CoverRef: React.FC = () => { const f = useCurrentFrame(), S = 1.0, Y = 1385;
  const him: Face = { ...EMO.smirk, lid: 0.26, side: 0.15, browY: 14, w: 74, yl: 4, yr: -34, kt: 30, kb: 30 };
  const her: Face = { ...EMO.smirk, lid: 0.4, side: -1, browY: 8, w: 58, yl: -22, yr: 2, kt: 20, kb: 20 };
  const top = curve([130, 1120], [250, 700], [600, 715]).concat(curve([600, 715], [960, 850], [1320, 715]).slice(1), curve([1320, 715], [1670, 700], [1790, 1120]).slice(1));
  const inn = curve([960, 815], [930, 950], [890, 1200], 6);
  return <AbsoluteFill style={{ background: "#fff" }}>{f === 1 && <Bg bg="plain_storm" z={1.2} blur={4} />}
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
      <defs><linearGradient id="cf" x1="0" x2="1"><stop offset="0" stopColor="#b98a58" /><stop offset="0.55" stopColor="#99703f" /><stop offset="1" stopColor="#6d4c2c" /></linearGradient></defs>
      <g transform="translate(960 1125) scale(0.84) translate(-960 -1080)">
      <Guy outfit="ancient" look="hero" id="cvh" x={655} y={Y} s={S} f={10} still shadow={false} face={him} turn={0.25} tilt={5} />
      <Runa id="cvr" x={1275} y={Y} s={S} f={10} still shadow={false} face={her} turn={-0.7} tilt={-5} />
      {[[505, 560, 5], [835, 590, 5], [1085, 575, -5], [1405, 545, -5]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={50} ry={26} fill="#f0706a" opacity={0.38} transform={`rotate(${r} ${x} ${y})`} />)}
      <path d={`M ${top.map((q) => q.join(" ")).join(" L ")} L 1790 1200 L 130 1200 Z`} fill="url(#cf)" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      {Array.from({ length: 90 }, (_, i) => { const x = 230 + rn(i, 1) * 1460, y = 880 + rn(i, 2) * 190; return <path key={i} d={`M ${x} ${y} q ${-5 + rn(i, 3) * 10} 14 ${-3 + rn(i, 4) * 6} 30`} stroke="#5d3f22" strokeWidth={5} opacity={0.55} fill="none" strokeLinecap="round" />; })}
      <path d={`M ${inn.map((q) => q.join(" ")).join(" L ")}`} stroke={INK} strokeWidth={11} fill="none" />
      <path d={band(top, 8, 62)} fill="#eadcc0" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
      {top.map((q, i) => { const n = norm(top, i); return i % 2 ? <path key={i} d={`M ${q[0] + n[0] * 14} ${q[1] + n[1] * 14} L ${q[0] + n[0] * 58} ${q[1] + n[1] * 58}`} stroke="#b9a582" strokeWidth={6} strokeLinecap="round" /> : null; })}
      {[[845, 800, 8], [1085, 798, -8]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-48} y={-34} width={96} height={78} rx={34} fill="#151515" />{[-22, 0, 22].map((k) => <path key={k} d={`M ${k} 6 L ${k} 36`} stroke="#4a4a4a" strokeWidth={5} strokeLinecap="round" />)}</g>)}
</g></svg></AbsoluteFill>; };
