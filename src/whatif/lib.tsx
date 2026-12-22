// Общие помощники частей 3–7.
import React from "react";
import * as THREE from "three";
import { Look, Pose } from "../rr/cast";
import { Actor, Key, M, Mv, Person, REST, V2, V3, cl } from "./kit";
import { CASH, G2, GIRL, HERO, LENA, MAN, UMBR } from "./part1";
import { COAT, NURA, Specs, VIKA } from "./part2";
import { ENV_HOME } from "./part1";
import type { Env } from "./ui";
export const PI = Math.PI;
export const K = (a: number, b: number, p1: V3, l1: V3, p2: V3, l2: V3, f = 44): Key[] => [{ t: a, p: p1, l: l1, fov: f }, { t: b, p: p2, l: l2, fov: f }];
export const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o });
export const ppl = (as: Actor[], t: number) => as.map((a) => <Person key={a.id} a={a} t={t} />);
// путь, пройденный к моменту t при скорости v с плавным стартом за r секунд
export const dist = (t: number, t0: number, v: number, r = 0.5) => { const x = t - t0; return x <= 0 ? 0 : x < r ? (v * x * x) / (2 * r) : v * (x - r / 2); };
const cc = new Map<string, THREE.CatmullRomCurve3>();
// несколько человек по одному пути: s — сколько прошёл этот человек
export const trail = (pts: V2[], s: number, spd: number, seed = 0, idle?: number, k = 1): Mv => {
  const key = JSON.stringify(pts); let c = cc.get(key); if (!c) { c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal"); c.arcLengthDivisions = 400; cc.set(key, c); }
  const L = c.getLength(), u = Math.min(1, Math.max(0, s / L)), q = c.getPointAt(u), g = c.getTangentAt(Math.min(0.999, Math.max(0.001, u))), h = Math.atan2(g.x, g.z);
  const ry = idle === undefined ? h : idle + Math.atan2(Math.sin(h - idle), Math.cos(h - idle)) * k;
  return { p: [q.x, q.z], ry, amt: Math.min(1, spd / 1.3), ph: (s * PI * 2) / (0.95 * Math.max(1, spd / 1.5)) + seed };
};
export const DOC: Look = { skin: "#e6b48c", hair: "#d8d8d6", hairKind: "short", beard: "mustache", top: "#f3f5f7", top2: "#d5dbe2", inner: "#5fa8a0", topKind: "denim", mouth: "flat", eyes: "dot" };
export const NURSE: Look = { skin: "#f3c8a4", hair: "#6a3a22", hairKind: "bob", top: "#6fc0b8", top2: "#ffffff", topKind: "sweater", mouth: "smile", eyes: "dot" };
export const BOSS: Look = { skin: "#e8b08a", hair: "#3a2a20", hairKind: "short", glasses: "square", glassC: "#23262c", top: "#33405a", top2: "#e8ecf2", inner: "#fff", topKind: "denim", mouth: "flat", eyes: "dot" };
export const MOM: Look = { skin: "#e8b48c", hair: "#9a8f88", hairKind: "bob", glasses: "round", glassC: "#8a3a4a", top: "#c98aa8", top2: "#fff0f4", topKind: "sweater", mouth: "smile", eyes: "dot" };
export const GRAN: Look = { skin: "#e9bd98", hair: "#e6e6e2", hairKind: "short", beard: "mustache", top: "#7a6a4a", top2: "#e8dcc4", topKind: "sweater", glasses: "round", glassC: "#4a3a2a", mouth: "flat", eyes: "dot" };
export const INTV: Look = { skin: "#eebf98", hair: "#8a4a2a", hairKind: "pony", top: "#a8506a", top2: "#ffffff", inner: "#ffffff", topKind: "denim", mouth: "smile", eyes: "dot" };
export const WAITER: Look = { skin: "#c98f63", hair: "#1e1a1a", hairKind: "short", glasses: "round", glassC: "#0c0d10", top: "#dfe4ee", top2: "#23262e", inner: "#23262e", topKind: "denim", mouth: "smile", eyes: "dot" };
export const ANCHOR: Look = { skin: "#eebf98", hair: "#4a2f20", hairKind: "short", top: "#2f4a7a", top2: "#fff", inner: "#d8342c", topKind: "denim", mouth: "flat", eyes: "dot" };
export const MEN: Look[] = [MAN, { ...MAN, beard: undefined, hair: "#2b1d18", top: "#8a4a3a" }, { ...ANCHOR, top: "#5a7a4a", inner: "#fff" }, { ...GRAN, top: "#4a5a7a", glasses: undefined }, { ...HERO, hair: "#a24f28", top: "#c9653a", beard: undefined }];
export const FEM: Look[] = [GIRL, CASH, UMBR, G2, NURA, VIKA, { ...GIRL, top: "#5aa06a", hair: "#7a4a2a" }, { ...CASH, top: "#7a6fc0" }, { ...G2, top: "#58b0c0" }];
export const coat = (kids?: React.ReactNode) => <><Specs />{kids}</>;
export { COAT, HERO, LENA };
export const NIGHT: Env = { sun: [-2, 7, 4], sunC: "#8aa4e8", sunI: 0.7, sky: "#8a9cd0", ground: "#3a3448", amb: 0.62, bg: "#12172a" };
export const DAYIN: Env = { ...ENV_HOME, sun: [-1.5, 8, 4], sunI: 1.5, amb: 1.05 };
export const DARK: Env = { sun: [-3, 8, 5], sunC: "#7f9cff", sunI: 1.0, sky: "#7486d8", ground: "#2a2c58", amb: 0.85, bg: "#080a16" };
export const REDL: Env = { sun: [-3, 8, 5], sunC: "#ff9a80", sunI: 0.7, sky: "#c08a90", ground: "#4a2434", amb: 0.65, bg: "#140609" };
export const Laptop: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => <group position={p} rotation={[0, ry, 0]}><mesh position={[0, 0.012, 0]}><boxGeometry args={[0.5, 0.024, 0.34]} /><M c="#8a94a0" r={0.4} /></mesh><group position={[0, 0.02, -0.17]} rotation={[-0.25, 0, 0]}><mesh position={[0, 0.16, 0]}><boxGeometry args={[0.5, 0.32, 0.02]} /><M c="#8a94a0" r={0.4} /></mesh><mesh position={[0, 0.16, 0.012]} userData={{ noShadow: true }}><planeGeometry args={[0.46, 0.28]} /><meshBasicMaterial color="#cfe4ff" /></mesh></group></group>;
export const flat = (t: number, a: number, b: number, x: Look["mouth"] = "smile"): Look["mouth"] => (t > a && t < b ? (Math.floor(t * 7) % 2 ? "o" : "flat") : x);
export { cl };
