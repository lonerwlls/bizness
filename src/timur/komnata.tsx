// «Запертая комната» — ролик с Тимуром (~73 с). Правила: docs/rules_visual_timur.md, docs/shorts_structure.txt
// Озвучка пользователя: public/timur/komnata/voice.mp3, тайминги: komnata.voice.ts
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Avatar, CAST, Hand, Look, Pose, rbox } from "../rr/cast";
import { VOICE } from "./komnata.voice";
import * as T from "./tex";

export const FPS = 30;
const W = VOICE.words;
const nrm = (w: string) => w.toLowerCase().replace(/ё/g, "е");
const at = (w: string, n = 1) => {
  let k = 0;
  for (const x of W) if (nrm(x.w) === nrm(w) && ++k === n) return x.t;
  throw new Error("нет слова " + w);
};
const fr = (s: number) => Math.round(s * FPS);
export const KOMNATA_END = VOICE.dur + 1.3;
const cl = (v: number, a: number, b: number, x: number, y: number) => interpolate(v, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type V3 = [number, number, number];
const lerp3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)] as V3;

// ---------- персонажи ----------
const TIMUR: Look = { ...CAST[1].L, hat: "none", mouth: "flat", eyes: "dot" };
const TIM = (e: Partial<Look> = {}): Look => ({ ...TIMUR, ...e });
const MOM: Look = { skin: "#c88b5e", hair: "#2a1e1a", hairKind: "bob", top: "#7a4a5a", top2: "#e8dccb", topKind: "sweater", mouth: "smile", eyes: "dot" };
const MOMx = (e: Partial<Look> = {}): Look => ({ ...MOM, ...e });
const TWIN: Look = { ...CAST[1].L, hat: "none", glasses: undefined, top: "#4a5160", top2: "#d0d4da", topKind: "hoodie", eyes: "wide", mouth: "flat", gaze: [0, -0.3] };

// ---------- база ----------
const M: React.FC<{ c: string; r?: number; map?: THREE.Texture; e?: string; ei?: number; side?: THREE.Side }> = ({ c, r = 0.85, map, e, ei = 1, side }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0} map={map} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} side={side} />
);
const B: React.FC<{ p: V3; s: V3; c: string; map?: THREE.Texture; r?: number; rot?: V3; e?: string; ei?: number }> = ({ p, s, c, map, r, rot, e, ei }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><M c={c} map={map} r={r} e={e} ei={ei} /></mesh>
);
const Shadowed: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => { g.current?.traverse((o) => { if ((o as THREE.Mesh).isMesh && !(o as THREE.Mesh).userData.noShadow) { o.castShadow = true; o.receiveShadow = true; } }); });
  return <group ref={g}>{children}</group>;
};
type Key = { t: number; p: V3; l: V3; fov?: number };
const camAt = (keys: Key[], t: number) => {
  if (t <= keys[0].t) return { p: new THREE.Vector3(...keys[0].p), l: new THREE.Vector3(...keys[0].l), fov: keys[0].fov ?? 50 };
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1];
  const u = Math.min(1, (t - a.t) / (b.t - a.t));
  const k = 0.55 * u + 0.45 * ease(u);
  return { p: new THREE.Vector3(...a.p).lerp(new THREE.Vector3(...b.p), k), l: new THREE.Vector3(...a.l).lerp(new THREE.Vector3(...b.l), k), fov: (a.fov ?? 50) + ((b.fov ?? 50) - (a.fov ?? 50)) * k };
};
const Cam: React.FC<{ keys: Key[]; t: number }> = ({ keys, t }) => {
  const { camera } = useThree();
  const c = camAt(keys, t);
  camera.position.copy(c.p); camera.lookAt(c.l);
  (camera as THREE.PerspectiveCamera).fov = c.fov; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};
const Chair: React.FC<{ p: V3; ry?: number; c?: string }> = ({ p, ry = 0, c = "#5a3b26" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.46, 0]} s={[0.44, 0.05, 0.44]} c={c} />
    <B p={[0, 0.8, -0.2]} s={[0.44, 0.6, 0.05]} c={c} />
    {[[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([x, z], i) => <B key={i} p={[x, 0.22, z]} s={[0.045, 0.44, 0.045]} c={c} />)}
  </group>
);

// торт со свечами; fire 0..1 — горят ли свечи
const Cake: React.FC<{ p: V3; fire: number; n?: number; seed?: number; t: number; cut?: boolean }> = ({ p, fire, n = 5, seed = 0, t, cut }) => (
  <group position={p}>
    <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.22, 0.22, 0.02, 32]} /><M c="#e9e6df" r={0.3} /></mesh>
    <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.17, 0.17, 0.14, 32, 1, false, 0, cut ? Math.PI * 1.65 : Math.PI * 2]} /><M c="#f5e6d0" r={0.7} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.165, 0]}><cylinderGeometry args={[0.172, 0.172, 0.02, 32, 1, false, 0, cut ? Math.PI * 1.65 : Math.PI * 2]} /><M c="#e2708a" r={0.6} side={THREE.DoubleSide} /></mesh>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + seed, x = Math.cos(a) * 0.1, z = Math.sin(a) * 0.1;
      const fl = 1 + Math.sin(t * 23 + i * 2.1) * 0.12;
      return (
        <group key={i} position={[x, 0.2, z]}>
          <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.008, 0.008, 0.07, 8]} /><M c={["#7fc4ff", "#ffd36a", "#ff8fb0"][i % 3]} r={0.5} /></mesh>
          {fire > 0.02 && <mesh position={[0, 0.085, 0]} scale={[fire, fire * fl, fire]} userData={{ noShadow: true }}><sphereGeometry args={[0.014, 10, 8]} /><meshBasicMaterial color="#ffd98a" toneMapped={false} /></mesh>}
        </group>
      );
    })}
    {fire > 0.02 && <pointLight position={[0, 0.4, 0]} color="#ffb060" intensity={2.2 * fire * (1 + Math.sin(t * 17) * 0.08)} distance={3} decay={1.6} />}
  </group>
);
// дымок от задутых свечей
const Smoke: React.FC<{ p: V3; t: number; t0: number }> = ({ p, t, t0 }) => {
  const u = t - t0;
  if (u < 0 || u > 1.8) return null;
  return (
    <group position={p}>
      {Array.from({ length: 8 }).map((_, i) => {
        const v = u - i * 0.08; if (v < 0) return null;
        return <mesh key={i} position={[Math.sin(v * 4 + i) * 0.03, 0.28 + v * 0.35, Math.cos(i) * 0.05]} userData={{ noShadow: true }}><sphereGeometry args={[0.02 + v * 0.03, 8, 6]} /><meshBasicMaterial color="#cfc8bf" transparent opacity={Math.max(0, 0.35 - v * 0.2)} depthWrite={false} /></mesh>;
      })}
    </group>
  );
};

// ---------- нарисованные вещи (холсты) ----------
const FONT = "'Liberation Sans', 'DejaVu Sans', sans-serif";
const hf = (px: number, wt = 400) => `italic ${wt} ${px}px 'DejaVu Serif', serif`;
const MINT = "#6ff0c8";
const rr = (x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const useCanvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const { c, tex } = useMemo(() => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return { c, tex };
  }, [w, h]);
  draw(c.getContext("2d")!); tex.needsUpdate = true;
  return tex;
};
// малыш: круглая голова, закрытые глаза, хохолок
const baby = (x: CanvasRenderingContext2D, cx: number, cy: number, r: number, look = 0) => {
  x.fillStyle = "#e8eef6"; rr(x, cx - r * 1.2, cy + r * 0.7, r * 2.4, r * 1.9, r * 0.8); x.fill(); // кофточка
  x.fillStyle = "#cf9a72"; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.beginPath(); x.arc(cx - r * 0.98, cy + r * 0.05, r * 0.2, 0, 7); x.arc(cx + r * 0.98, cy + r * 0.05, r * 0.2, 0, 7); x.fill();
  x.strokeStyle = "#2a1c16"; x.lineWidth = r * 0.07; x.lineCap = "round";
  x.beginPath(); x.moveTo(cx - r * 0.1, cy - r * 0.95); x.quadraticCurveTo(cx + r * 0.25, cy - r * 1.3, cx + r * 0.05 + look, cy - r * 1.15); x.stroke();
  for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * 0.38, cy - r * 0.02, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
  x.fillStyle = "rgba(230,110,110,0.35)"; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * 0.55, cy + r * 0.3, r * 0.16, 0, 7); x.fill(); }
  x.beginPath(); x.arc(cx, cy + r * 0.38, r * 0.12, 0.1 * Math.PI, 0.9 * Math.PI); x.stroke();
};
// фото двух одинаковых малышей
const twinsPhoto = (x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number) => {
  x.fillStyle = "#f4efe6"; x.fillRect(X, Y, w, h);
  const g = x.createLinearGradient(X, Y, X, Y + h); g.addColorStop(0, "#8fb0c8"); g.addColorStop(1, "#c9b79a");
  x.fillStyle = g; x.fillRect(X + w * 0.05, Y + w * 0.05, w * 0.9, h - w * 0.18);
  const r = w * 0.13;
  baby(x, X + w * 0.3, Y + h * 0.45, r); baby(x, X + w * 0.7, Y + h * 0.45, r);
};
// альбом: на каждом фото край отрезан; на одном осталась чужая ладошка
const drawAlbum = (x: CanvasRenderingContext2D, light: [number, number], hi: number) => {
  const Wd = 1024, H = 720;
  x.fillStyle = "#5b2f2a"; x.fillRect(0, 0, Wd, H);
  for (const px of [24, 524]) { x.fillStyle = "#efe6d4"; x.fillRect(px, 24, 476, H - 48); }
  x.fillStyle = "rgba(0,0,0,0.25)"; x.fillRect(504, 24, 16, H - 48);
  const photo = (X: number, Y: number, w: number, h: number, cutL: boolean, special: boolean, seed: number) => {
    x.save(); x.translate(X, Y); x.rotate((T.rnd(seed) - 0.5) * 0.06);
    // обрезано ножницами: кривой край
    x.beginPath();
    const cut = (k: number) => (cutL ? 0 : w) + (cutL ? 1 : -1) * (w * 0.18 + Math.sin(k * 9 + seed) * 4);
    if (cutL) { x.moveTo(cut(0), 0); x.lineTo(w, 0); x.lineTo(w, h); for (let k = 1; k >= 0; k -= 0.1) x.lineTo(cut(k), h * k); }
    else { x.moveTo(0, 0); for (let k = 0; k <= 1; k += 0.1) x.lineTo(cut(k), h * k); x.lineTo(0, h); }
    x.closePath(); x.save(); x.clip();
    x.fillStyle = "#f7f3ea"; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ["#9cb7c9", "#c8a98f", "#a8c29a"][seed % 3]); g.addColorStop(1, "#d8c7a8");
    x.fillStyle = g; x.fillRect(12, 12, w - 24, h - 40);
    const bx = cutL ? w * 0.62 : w * 0.38;
    baby(x, bx, h * 0.45, w * 0.17, 2);
    if (special) {
      // его ручка тянется к краю — и держит чужую маленькую ладонь
      x.fillStyle = "#cf9a72"; x.strokeStyle = "#cf9a72"; x.lineWidth = w * 0.07; x.lineCap = "round";
      const ex = cutL ? w * 0.25 : w * 0.78;
      x.beginPath(); x.moveTo(bx + (cutL ? -1 : 1) * w * 0.12, h * 0.62); x.lineTo(ex, h * 0.66); x.stroke();
      x.fillStyle = "#c48f68"; x.beginPath(); x.ellipse(ex + (cutL ? -1 : 1) * w * 0.05, h * 0.665, w * 0.06, w * 0.045, 0, 0, 7); x.fill();
      x.strokeStyle = "#b7825c"; x.lineWidth = 3; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(ex + (cutL ? -1 : 1) * w * (0.02 + k * 0.025), h * 0.64); x.lineTo(ex + (cutL ? -1 : 1) * w * (0.02 + k * 0.025), h * 0.69); x.stroke(); }
    }
    x.restore();
    x.strokeStyle = "rgba(0,0,0,0.2)"; x.lineWidth = 2; x.stroke();
    if (special && hi > 0) { x.strokeStyle = `rgba(111,240,200,${hi})`; x.lineWidth = 6; x.stroke(); }
    x.restore();
  };
  photo(60, 60, 200, 260, false, false, 1); photo(275, 95, 190, 240, true, false, 2);
  photo(80, 380, 210, 270, true, false, 3); photo(560, 70, 220, 285, false, true, 4);
  photo(795, 110, 190, 245, true, false, 5); photo(600, 400, 210, 260, false, false, 6);
  x.fillStyle = "#3b2a20"; x.font = hf(30); x.fillText("Первый год", 330, 420);
  // фонарик телефона: всё вне пятна тонет в темноте
  const g = x.createRadialGradient(light[0], light[1], 60, light[0], light[1], 560);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.55, "rgba(0,0,0,0.35)"); g.addColorStop(1, "rgba(0,0,0,0.88)");
  x.fillStyle = g; x.fillRect(0, 0, Wd, H);
};
// бирки из роддома
const drawTags = (x: CanvasRenderingContext2D, hi: number, pen: number) => {
  x.fillStyle = "#4a3a30"; x.fillRect(0, 0, 1024, 720);
  x.fillStyle = "#efe6d4"; x.fillRect(20, 20, 984, 680);
  const tag = (Y: number, rot: number, time: string, wgt: string, mine: boolean) => {
    x.save(); x.translate(512, Y); x.rotate(rot);
    x.fillStyle = "#dfe9f2"; rr(x, -440, -26, 880, 52, 26); x.fill(); // ремешок
    x.fillStyle = "#f6f2ff"; rr(x, -360, -125, 720, 250, 26); x.fill();
    x.strokeStyle = "#9db6d6"; x.lineWidth = 4; x.stroke();
    x.fillStyle = "#c9d6e6"; x.beginPath(); x.arc(-410, 0, 12, 0, 7); x.fill();
    x.fillStyle = "#1e2a4a"; x.font = hf(72, 600); x.fillText("Мальчик", -320, -45);
    x.font = hf(64); x.fillText("4 марта", -320, 35); x.fillText(time, 80, 35);
    x.font = hf(48); x.fillText(wgt, -320, 100);
    if (hi > 0) { x.strokeStyle = `rgba(111,240,200,${hi})`; x.lineWidth = 7; x.beginPath(); x.ellipse(-205, 15, 140, 52, 0, 0, 7); x.stroke(); }
    if (mine && pen > 0) { x.fillStyle = `rgba(40,50,140,${pen})`; x.font = hf(70, 600); x.fillText("Тимур", 70, 108); }
    x.restore();
  };
  tag(190, -0.03, "06:10", "3100 г", true);
  tag(520, 0.04, "06:25", "2900 г", false);
};
// письмо «Саше», вернулось
const drawLetter = (x: CanvasRenderingContext2D, stamp: number) => {
  x.fillStyle = "#e9dfc9"; x.fillRect(0, 0, 1024, 640);
  x.strokeStyle = "#c9b892"; x.lineWidth = 6; x.strokeRect(14, 14, 996, 612);
  x.fillStyle = "#c46a5a"; x.fillRect(820, 50, 150, 180); x.fillStyle = "#e9dfc9"; x.fillRect(835, 65, 120, 150);
  x.fillStyle = "#6a8ab0"; x.beginPath(); x.arc(895, 140, 40, 0, 7); x.fill();
  x.fillStyle = "#2a2a4a"; x.font = hf(64); x.fillText("Саше", 420, 360);
  x.font = hf(38); x.fillText("С днём рождения, сынок", 330, 430);
  x.fillText("от мамы", 600, 490);
  if (stamp > 0) {
    x.save(); x.translate(300, 200); x.rotate(-0.18); x.globalAlpha = stamp;
    x.strokeStyle = "#7a3fae"; x.lineWidth = 8; rr(x, -230, -70, 460, 140, 16); x.stroke();
    x.fillStyle = "#7a3fae"; x.font = `800 58px ${FONT}`; x.textAlign = "center"; x.fillText("ВОЗВРАТ", 0, -5);
    x.font = `600 30px ${FONT}`; x.fillText("адресат не найден", 0, 45); x.textAlign = "left";
    x.restore();
  }
};
const drawWallPhoto = (x: CanvasRenderingContext2D) => { x.fillStyle = "#6b4a32"; x.fillRect(0, 0, 512, 400); twinsPhoto(x, 26, 26, 460, 348); };
// лицо брата на аватарке: как у Тимура, только без очков
const face = (x: CanvasRenderingContext2D, cx: number, cy: number, R: number) => {
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip();
  const g = x.createLinearGradient(cx, cy - R, cx, cy + R); g.addColorStop(0, "#3a4a66"); g.addColorStop(1, "#1a2030"); x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 2);
  x.fillStyle = "#4a5160"; x.beginPath(); x.ellipse(cx, cy + R * 1.05, R * 0.85, R * 0.55, 0, 0, 7); x.fill();
  const r = R * 0.55, hy = cy - R * 0.05;
  x.fillStyle = "#c88b5e"; rr(x, cx - r, hy - r * 0.95, r * 2, r * 1.9, r * 0.75); x.fill();
  x.beginPath(); x.arc(cx - r * 1.02, hy + r * 0.05, r * 0.2, 0, 7); x.arc(cx + r * 1.02, hy + r * 0.05, r * 0.2, 0, 7); x.fill();
  x.fillStyle = "#1c1a1a"; rr(x, cx - r * 1.04, hy - r * 1.12, r * 2.08, r * 0.62, r * 0.4); x.fill();
  for (const s of [-1, 1]) {
    x.fillStyle = "#f7f4ee"; x.beginPath(); x.ellipse(cx + s * r * 0.4, hy + r * 0.05, r * 0.2, r * 0.25, 0, 0, 7); x.fill();
    x.fillStyle = "#14131a"; x.beginPath(); x.arc(cx + s * r * 0.4, hy + r * 0.08, r * 0.1, 0, 7); x.fill();
    x.fillStyle = "#fff"; x.beginPath(); x.arc(cx + s * r * 0.4 + r * 0.04, hy + r * 0.03, r * 0.03, 0, 7); x.fill();
    x.fillStyle = "rgba(230,110,110,0.35)"; x.beginPath(); x.arc(cx + s * r * 0.62, hy + r * 0.42, r * 0.14, 0, 7); x.fill();
  }
  x.strokeStyle = "#5a2c1e"; x.lineWidth = r * 0.07; x.lineCap = "round"; x.beginPath(); x.arc(cx, hy + r * 0.4, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
  x.restore();
};

// ---------- экран телефона ----------
const statusBar = (x: CanvasRenderingContext2D, time: string, bat = "61%") => {
  x.fillStyle = "#e8ecf2"; x.font = `600 24px ${FONT}`; x.fillText(time, 40, 48);
  x.fillText(bat, 440, 48); rr(x, 230, 18, 80, 32, 16); x.fillStyle = "#000"; x.fill();
};
const wrap = (x: CanvasRenderingContext2D, s: string, w: number) => {
  const out: string[] = []; let cur = "";
  for (const word of s.split(" ")) { const tr = cur ? cur + " " + word : word; if (x.measureText(tr).width > w && cur) { out.push(cur); cur = word; } else cur = tr; }
  if (cur) out.push(cur); return out;
};
// публикация: фото малышей + подпись «Ищу брата»
const drawPost = (x: CanvasRenderingContext2D, typed: number, sent: number, views: number) => {
  x.fillStyle = "#0f1217"; x.fillRect(0, 0, 540, 1170);
  statusBar(x, "23:12");
  x.fillStyle = "#eef1f5"; x.font = `700 30px ${FONT}`; x.fillText(sent > 0 ? "Публикация" : "Новая публикация", 30, 125);
  twinsPhoto(x, 30, 160, 480, 380);
  const cap = "Ищу брата. Мы близнецы, родились 4 марта. Его зовут Саша. Помогите найти";
  const n = Math.floor(cap.length * typed);
  x.font = `28px ${FONT}`; x.fillStyle = "#eef1f5";
  wrap(x, cap.slice(0, n) + (typed < 1 && Math.floor(typed * 40) % 2 ? "|" : ""), 470).forEach((s, i) => x.fillText(s, 34, 600 + i * 38));
  if (sent <= 0) {
    rr(x, 30, 1050, 480, 80, 40); x.fillStyle = typed >= 1 ? "#3fbf8f" : "#2a3038"; x.fill();
    x.fillStyle = "#fff"; x.font = `700 30px ${FONT}`; x.textAlign = "center"; x.fillText("Опубликовать", 270, 1101); x.textAlign = "left";
  } else {
    x.globalAlpha = Math.min(1, sent * 2);
    x.fillStyle = MINT; x.font = `700 28px ${FONT}`; x.fillText("✓ Опубликовано", 34, 790);
    x.fillStyle = "#8a93a3"; x.font = `26px ${FONT}`; x.fillText(`👁 ${views}   ↻ ${Math.floor(views / 9)}`, 34, 840);
    x.globalAlpha = 1;
  }
};
// уведомление → чат с братом → его профиль крупно
const drawMsg = (x: CanvasRenderingContext2D, t: number, tBan: number, mode: "ban" | "chat" | "profile", msgAt: number, hi: number) => {
  x.fillStyle = "#0f1217"; x.fillRect(0, 0, 540, 1170);
  statusBar(x, "00:14");
  if (mode === "ban") {
    twinsPhoto(x, 30, 160, 480, 380);
    x.fillStyle = "#8a93a3"; x.font = `26px ${FONT}`; x.fillText(`👁 ${Math.round(cl(t, tBan - 3, tBan, 900, 2400))}   ↻ ${Math.round(cl(t, tBan - 3, tBan, 100, 310))}`, 34, 600);
    const k = cl(t, tBan, tBan + 0.35, 0, 1);
    if (k > 0) {
      const y = lerp(-170, 80, ease(k));
      rr(x, 20, y, 500, 150, 28); x.fillStyle = "rgba(44,50,62,0.98)"; x.fill();
      face(x, 80, y + 75, 42);
      x.fillStyle = "#eef1f5"; x.font = `700 27px ${FONT}`; x.fillText("Саша", 140, y + 60);
      x.fillStyle = "#8a93a3"; x.font = `21px ${FONT}`; x.fillText("сейчас", 430, y + 60);
      x.fillStyle = "#eef1f5"; x.font = `26px ${FONT}`; x.fillText("Новое сообщение", 140, y + 105);
    }
    return;
  }
  if (mode === "profile") {
    face(x, 270, 420, 220);
    x.fillStyle = "#eef1f5"; x.font = `700 44px ${FONT}`; x.textAlign = "center"; x.fillText("Саша", 270, 720);
    x.fillStyle = "#8a93a3"; x.font = `26px ${FONT}`; x.fillText("17 лет · был(а) в сети только что", 270, 765); x.textAlign = "left";
    return;
  }
  // чат
  x.fillStyle = "#171b22"; x.fillRect(0, 70, 540, 100);
  x.fillStyle = "#9aa3b2"; x.font = `40px ${FONT}`; x.fillText("‹", 22, 134);
  face(x, 92, 120, 34);
  x.fillStyle = "#eef1f5"; x.font = `700 29px ${FONT}`; x.fillText("Саша", 140, 112);
  x.fillStyle = MINT; x.font = `22px ${FONT}`; x.fillText("в сети", 140, 144);
  const k = cl(t, msgAt - 0.05, msgAt + 0.25, 0, 1);
  if (k > 0) {
    x.globalAlpha = k; const y = 470 - ease(k) * 40;
    rr(x, 24, y, 400, 120, 24); x.fillStyle = "#23272f"; x.fill();
    if (hi > 0) { x.strokeStyle = `rgba(111,240,200,${hi})`; x.lineWidth = 4; rr(x, 20, y - 4, 408, 128, 27); x.stroke(); }
    x.fillStyle = "#eef1f5"; x.font = `30px ${FONT}`; x.fillText("Привет.", 46, y + 48); x.fillText("Я тоже тебя ищу", 46, y + 90);
    x.fillStyle = "rgba(230,235,240,0.55)"; x.font = `19px ${FONT}`; x.fillText("00:14", 360, y + 108);
    x.globalAlpha = 1;
  }
  x.fillStyle = "#171b22"; x.fillRect(0, 1060, 540, 110);
  rr(x, 24, 1080, 492, 60, 30); x.fillStyle = "#23272f"; x.fill();
  x.fillStyle = "#6b7383"; x.font = `24px ${FONT}`; x.fillText("Сообщение", 54, 1118);
};

// ---------- квартира ----------
// кухня (z 0…3.6) → коридор (x ±0.65, z 0…−6) → запертая комната слева (x −3.6…−0.65, z −4.8…−1.6); входная дверь в конце коридора
const LD = { x: -1.0, z0: -3.45, w: 0.9 }; // запертая дверь: петли на z0, створка тянется к +z
type World = {
  t: number;
  night?: number; // 0 вечер (свет в кухне), 1 ночь (темно, только щель)
  morning?: number; // утро: свет из окна запертой комнаты
  cakes?: { fire: number; second: boolean; smoke0?: number };
  roomCake?: boolean; // торт на столике в комнате (вчерашний, свечи догорели)
  lockDoor?: number; // 0 закрыта … 1 открыта
  key?: { in: boolean; turn: number };
  under?: number; // свет свечей из-под запертой двери
  front?: number; // входная дверь 0…1
  timur?: { p: V3; ry: number; L: Look; P: Pose; sit?: boolean } | null;
  mom?: { p: V3; ry: number; L: Look; P: Pose; cake?: boolean; bag?: boolean } | null;
};
const ChildCrib: React.FC<{ p: V3; ry?: number; blanket: string }> = ({ p, ry = 0, blanket }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[[-0.6, -0.33], [0.6, -0.33], [-0.6, 0.33], [0.6, 0.33]].map(([x, z], i) => <B key={i} p={[x, 0.5, z]} s={[0.06, 1.0, 0.06]} c="#efe9df" />)}
    {[0.3, 0.92].map((y) => [-0.33, 0.33].map((z) => <B key={y + "" + z} p={[0, y, z]} s={[1.2, 0.05, 0.05]} c="#efe9df" />))}
    {[-0.33, 0.33].map((z) => Array.from({ length: 11 }).map((_, i) => <B key={z + "s" + i} p={[-0.5 + i * 0.1, 0.61, z]} s={[0.025, 0.6, 0.025]} c="#efe9df" />))}
    {[-0.6, 0.6].map((x) => <B key={x} p={[x, 0.61, 0]} s={[0.04, 0.6, 0.62]} c="#efe9df" />)}
    <B p={[0, 0.36, 0]} s={[1.14, 0.1, 0.6]} c="#f4f1ea" r={1} />
    <mesh position={[0.2, 0.44, 0]} geometry={rbox(0.6, 0.06, 0.52, 0.03)}><M c={blanket} r={1} /></mesh>
    <mesh position={[-0.38, 0.45, 0]} geometry={rbox(0.26, 0.07, 0.4, 0.03)}><M c="#ffffff" r={1} /></mesh>
  </group>
);
const Dust: React.FC<{ t: number; on: number }> = ({ t, on }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const n = 260, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = -3.4 + T.rnd(i) * 2.6 + Math.sin(t * 0.3 + i) * 0.05;
    pos[i * 3 + 1] = 0.3 + ((T.rnd(i + 7) * 2.4 + t * 0.03 * (0.5 + T.rnd(i + 3))) % 2.4);
    pos[i * 3 + 2] = -4.4 + T.rnd(i + 11) * 2.6 + Math.cos(t * 0.25 + i) * 0.05;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return <points geometry={geo}><pointsMaterial size={0.025} map={T.softDot()} transparent depthWrite={false} color="#fff1d0" opacity={0.75 * on} /></points>;
};
const WallPhoto: React.FC<{ p: V3; ry: number; s?: number }> = ({ p, ry, s = 1 }) => {
  const tex = useCanvasTex(512, 400, drawWallPhoto);
  return <mesh position={p} rotation={[0, ry, 0]} scale={s}><planeGeometry args={[0.64, 0.5]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>;
};
const SC = 0.6;
// рот «говорит»: чередуем закрытый и круглый
const talk = (t: number, a: number, b: number): Look["mouth"] => (t > a && t < b && Math.floor(t * 7) % 2 ? "o" : "flat");
const Person: React.FC<{ q: { p: V3; ry: number; L: Look; P: Pose }; t: number; children?: React.ReactNode }> = ({ q, t, children }) => (
  <group position={q.p} rotation={[0, q.ry, 0]} scale={SC}>
    <Avatar L={q.L} P={q.P} t={t * 30} />
    {children}
  </group>
);
const Apartment: React.FC<{ w: World }> = ({ w }) => {
  const { t } = w;
  const wallT = useMemo(() => T.wallpaper([3, 1.5]), []), floorT = useMemo(() => T.parquet([1, 4]), []);
  const night = w.night ?? 0, morning = w.morning ?? 0, lockA = (w.lockDoor ?? 0) * 1.35, frontA = (w.front ?? 0) * 1.2;
  const corr = "#8a8478";
  return (
    <group>
      {/* ---- кухня ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.8]} receiveShadow><planeGeometry args={[4, 3.6]} /><M c="#ffffff" map={T.tile([4, 4])} r={0.5} /></mesh>
      <B p={[0, 2.9, 1.8]} s={[4, 0.1, 3.6]} c="#5a5650" />
      <B p={[0, 1.45, 3.6]} s={[4, 2.9, 0.1]} c="#b9a98a" />
      <B p={[-2, 1.45, 1.8]} s={[0.1, 2.9, 3.6]} c="#b9a98a" />
      <B p={[2, 0.45, 1.8]} s={[0.1, 0.9, 3.6]} c="#b9a98a" />
      <B p={[2, 2.55, 1.8]} s={[0.1, 0.7, 3.6]} c="#b9a98a" />
      <B p={[2, 1.55, 0.6]} s={[0.1, 1.3, 1.2]} c="#b9a98a" />
      <B p={[2, 1.55, 3.0]} s={[0.1, 1.3, 1.2]} c="#b9a98a" />
      <mesh position={[2.3, 1.55, 1.8]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.3, 1.3]} /><meshBasicMaterial color={new THREE.Color("#0d1424").lerp(new THREE.Color("#8fa6c8"), morning)} /></mesh>
      <B p={[1.96, 1.55, 1.8]} s={[0.04, 1.3, 0.05]} c="#e9e4da" />
      <B p={[-1.5, 1.45, 0]} s={[1.0, 2.9, 0.1]} c="#b9a98a" />
      <B p={[1.5, 1.45, 0]} s={[1.0, 2.9, 0.1]} c="#b9a98a" />
      <B p={[0, 2.55, 0]} s={[2.0, 0.7, 0.1]} c="#b9a98a" />
      {/* стол, стулья, плита, холодильник */}
      <B p={[0, 0.74, 1.9]} s={[1.3, 0.05, 0.85]} c="#e6dccb" r={0.6} />
      {[[-0.58, 1.55], [0.58, 1.55], [-0.58, 2.25], [0.58, 2.25]].map(([x, z], i) => <B key={i} p={[x, 0.36, z]} s={[0.05, 0.72, 0.05]} c="#6b4a32" />)}
      <Chair p={[-0.95, 0, 1.9]} ry={Math.PI / 2} c="#6b4a32" />
      <Chair p={[0, 0, 2.65]} ry={Math.PI} c="#6b4a32" />
      <B p={[-1.6, 0.9, 3.15]} s={[0.7, 1.8, 0.65]} c="#e4e4e0" r={0.4} />
      <B p={[1.55, 0.45, 3.2]} s={[0.75, 0.9, 0.6]} c="#c8c0ae" />
      <B p={[0.75, 0.45, 3.2]} s={[0.75, 0.9, 0.6]} c="#9c8f7a" />
      {/* магнит-фото на холодильнике: мама и Тимур, только вдвоём */}
      <mesh position={[-1.6, 1.3, 2.81]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.2, 0.15]} /><M c="#d9cdb3" /></mesh>
      {w.cakes && <>
        <Cake p={[0.05, 0.765, 1.85]} fire={w.cakes.fire} t={t} n={6} />
        {w.cakes.second && <Cake p={[-0.38, 0.765, 1.75]} fire={w.cakes.fire} t={t} n={5} seed={0.5} />}
        {w.cakes.smoke0 !== undefined && <Smoke p={[0.05, 0.765, 1.85]} t={t} t0={w.cakes.smoke0} />}
      </>}
      {/* лампа над столом */}
      <mesh position={[0, 2.35, 1.9]}><coneGeometry args={[0.32, 0.28, 24, 1, true]} /><meshStandardMaterial color="#e08a3c" emissive="#ffb066" emissiveIntensity={1.2 * (1 - night)} side={THREE.DoubleSide} /></mesh>
      <B p={[0, 2.65, 1.9]} s={[0.015, 0.5, 0.015]} c="#222" />
      {night < 1 && <mesh position={[0, 2.25, 1.9]}><sphereGeometry args={[0.08, 12, 8]} /><meshBasicMaterial color="#fff2d0" transparent opacity={1 - night} /></mesh>}
      <pointLight position={[0, 2.05, 1.9]} color="#ffad5c" intensity={8 * (1 - night)} distance={8} decay={1.5} castShadow={night < 0.5} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />

      {/* ---- коридор ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -3]} receiveShadow><planeGeometry args={[2.0, 6]} /><M c="#ffffff" map={floorT} r={0.6} /></mesh>
      <B p={[0, 2.9, -3]} s={[2.0, 0.1, 6]} c="#4a4642" />
      {/* левая стена с проёмом запертой двери */}
      <B p={[LD.x - 0.05, 1.45, (LD.z0 - 6) / 2]} s={[0.1, 2.9, 6 + LD.z0]} c={corr} map={wallT} />
      <B p={[LD.x - 0.05, 1.45, (LD.z0 + LD.w) / 2]} s={[0.1, 2.9, -(LD.z0 + LD.w)]} c={corr} map={wallT} />
      <B p={[LD.x - 0.05, 2.6, LD.z0 + LD.w / 2]} s={[0.1, 0.6, LD.w]} c={corr} map={wallT} />
      <B p={[LD.x + 0.02, 1.15, LD.z0 - 0.04]} s={[0.05, 2.3, 0.08]} c="#d8cfbf" />
      <B p={[LD.x + 0.02, 1.15, LD.z0 + LD.w + 0.04]} s={[0.05, 2.3, 0.08]} c="#d8cfbf" />
      <B p={[LD.x + 0.02, 2.32, LD.z0 + LD.w / 2]} s={[0.05, 0.08, LD.w + 0.16]} c="#d8cfbf" />
      <group position={[LD.x - 0.02, 0, LD.z0 + LD.w]} rotation={[0, lockA, 0]}>
        <B p={[0, 1.12, -LD.w / 2]} s={[0.05, 2.2, LD.w]} c="#c9b99c" />
        <B p={[0.03, 1.55, -LD.w / 2]} s={[0.01, 0.75, 0.66]} c="#bba98b" />
        <B p={[0.03, 0.6, -LD.w / 2]} s={[0.01, 0.75, 0.66]} c="#bba98b" />
        {/* ручка и замок со стороны коридора */}
        <mesh position={[0.06, 1.02, -LD.w + 0.1]} geometry={rbox(0.035, 0.035, 0.16, 0.015)}><meshStandardMaterial color="#d6b26a" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0.035, 0.88, -LD.w + 0.1]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.02, 14]} /><meshStandardMaterial color="#c9a45e" metalness={0.8} roughness={0.3} /></mesh>
        {w.key?.in && (
          <group position={[0.05, 0.88, -LD.w + 0.1]} rotation={[w.key.turn * Math.PI / 2, 0, 0]}>
            <B p={[0.04, 0, 0]} s={[0.08, 0.012, 0.018]} c="#e0c47a" />
            <mesh position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.025, 0.008, 8, 16]} /><meshStandardMaterial color="#e0c47a" metalness={0.85} roughness={0.25} /></mesh>
            <mesh position={[0.135, -0.01, 0]} rotation={[0, 0, 0.3]}><torusGeometry args={[0.014, 0.003, 6, 12]} /><meshStandardMaterial color="#cfcfcf" metalness={0.8} roughness={0.3} /></mesh>
          </group>
        )}
      </group>
      {/* правая стена коридора: дверь в комнату Тимура, вешалка */}
      <B p={[1.05, 1.45, -3]} s={[0.1, 2.9, 6]} c={corr} map={wallT} />
      <B p={[0.99, 1.1, -1.4]} s={[0.04, 2.2, 0.85]} c="#b9a98a" />
      <B p={[0.95, 1.7, -4.6]} s={[0.06, 0.06, 0.8]} c="#5a3b26" />
      <mesh position={[0.87, 1.2, -4.4]} geometry={rbox(0.12, 0.9, 0.42, 0.06)}><M c="#3c4a5e" /></mesh>
      {/* входная дверь */}
      <B p={[-0.78, 1.45, -6.05]} s={[0.45, 2.9, 0.1]} c={corr} />
      <B p={[0.78, 1.45, -6.05]} s={[0.45, 2.9, 0.1]} c={corr} />
      <B p={[0, 2.55, -6.05]} s={[1.1, 0.7, 0.1]} c={corr} />
      <mesh position={[0, 1.1, -6.3]}><planeGeometry args={[0.9, 2.2]} /><meshBasicMaterial color={new THREE.Color("#2a2620").lerp(new THREE.Color("#a89a80"), morning)} /></mesh>
      <group position={[-0.45, 0, -5.98]} rotation={[0, frontA, 0]}>
        <B p={[0.45, 1.1, 0]} s={[0.9, 2.2, 0.06]} c="#5d3a28" />
        <mesh position={[0.8, 1.05, 0.05]} geometry={rbox(0.14, 0.035, 0.035, 0.015)}><meshStandardMaterial color="#c9a45e" metalness={0.8} roughness={0.3} /></mesh>
      </group>
      {/* свет: лампа в коридоре (вечер/утро), ночью почти темно */}
      <mesh position={[0, 2.82, -2.2]}><sphereGeometry args={[0.07, 12, 8]} /><meshBasicMaterial color="#fff0c8" transparent opacity={1 - night} /></mesh>
      <pointLight position={[0, 2.6, -2.2]} color="#ffc27a" intensity={5 * (1 - night) + 0.6 * morning} distance={6} decay={1.5} castShadow={night < 0.5} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      {night > 0 && <pointLight position={[0.3, 1.6, -1.0]} color="#5a6f9a" intensity={3 * night} distance={5} decay={1.4} />}
      {/* свет свечей из-под запертой двери */}
      {(w.under ?? 0) > 0 && <>
        <mesh position={[LD.x + 0.08, 0.004, LD.z0 + LD.w / 2]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noShadow: true }}><planeGeometry args={[0.3, 0.95]} /><meshBasicMaterial map={T.softDot()} color="#ffae5c" transparent opacity={(w.under ?? 0) * (0.4 + Math.sin(t * 13) * 0.05)} depthWrite={false} toneMapped={false} /></mesh>
        <mesh position={[LD.x + 0.03, 0.012, LD.z0 + LD.w / 2]} rotation={[0, Math.PI / 2, 0]} userData={{ noShadow: true }}><planeGeometry args={[LD.w - 0.06, 0.018]} /><meshBasicMaterial color="#ffc070" transparent opacity={(w.under ?? 0) * 0.95} toneMapped={false} /></mesh>
        <pointLight position={[LD.x + 0.35, 0.05, LD.z0 + LD.w / 2]} color="#ffa04a" intensity={(w.under ?? 0) * (0.3 + Math.sin(t * 11) * 0.04)} distance={1.4} />
        <mesh position={[LD.x + 0.04, 0.9, LD.z0 + 0.1]} userData={{ noShadow: true }}><sphereGeometry args={[0.006, 6, 4]} /><meshBasicMaterial color="#ffcf8a" toneMapped={false} /></mesh>
      </>}

      {/* ---- запертая комната ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.3, 0.001, -3.2]} receiveShadow><planeGeometry args={[2.7, 3.2]} /><M c="#ffffff" map={T.parquet([2, 2])} r={0.7} /></mesh>
      <B p={[-2.3, 2.9, -3.2]} s={[2.7, 0.1, 3.2]} c="#5a564f" />
      <B p={[-3.65, 1.45, -3.2]} s={[0.1, 2.9, 3.2]} c="#d9c9b0" />
      <B p={[-2.3, 1.45, -4.85]} s={[2.7, 2.9, 0.1]} c="#d9c9b0" />
      {/* стена с окном (z −1.6): из окна утром падает луч */}
      <B p={[-1.5, 1.45, -1.55]} s={[0.9, 2.9, 0.1]} c="#d9c9b0" />
      <B p={[-3.3, 1.45, -1.55]} s={[0.7, 2.9, 0.1]} c="#d9c9b0" />
      <B p={[-2.45, 0.45, -1.55]} s={[1.0, 0.9, 0.1]} c="#d9c9b0" />
      <B p={[-2.45, 2.55, -1.55]} s={[1.0, 0.7, 0.1]} c="#d9c9b0" />
      <mesh position={[-2.45, 1.55, -1.3]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.0, 1.3]} /><meshBasicMaterial color={new THREE.Color("#121a2c").lerp(new THREE.Color("#f2e3c2"), morning)} toneMapped={false} /></mesh>
      <B p={[-2.45, 1.55, -1.53]} s={[0.04, 1.3, 0.04]} c="#e9e4da" />
      {/* обои с зайчиками-пятнами и ковёр */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.3, 0.004, -3.2]}><planeGeometry args={[1.6, 1.2]} /><M c="#ffffff" map={T.carpet()} r={1} /></mesh>
      <ChildCrib p={[-3.15, 0, -2.35]} ry={Math.PI / 2} blanket="#9cc0e6" />
      <ChildCrib p={[-3.15, 0, -4.1]} ry={Math.PI / 2} blanket="#9cc0e6" />
      <WallPhoto p={[-3.59, 1.6, -3.22]} ry={Math.PI / 2} s={1.2} />
      {/* столик под фото: вчерашний торт, свечи догорели */}
      <B p={[-3.3, 0.35, -3.22]} s={[0.45, 0.7, 0.45]} c="#8a6a4a" />
      {w.roomCake && <Cake p={[-3.3, 0.7, -3.22]} fire={0} t={t} n={1} cut />}
      {/* полка: стопка писем */}
      <B p={[-1.75, 1.15, -4.65]} s={[0.8, 0.04, 0.3]} c="#6b4a32" />
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-1.75 + (T.rnd(i) - 0.5) * 0.03, 1.18 + i * 0.012, -4.62]} rotation={[0, (T.rnd(i + 4) - 0.5) * 0.25, 0]}><boxGeometry args={[0.3, 0.01, 0.18]} /><M c={i % 2 ? "#e9dfc9" : "#efe6d2"} /></mesh>
      ))}
      <mesh position={[-1.75, 1.3, -4.63]} rotation={[0, 0, 0]}><boxGeometry args={[0.26, 0.004, 0.02]} /><M c="#8a6a4a" /></mesh>
      {/* мягкий мишка на полке */}
      <group position={[-1.3, 1.27, -4.62]}>
        <mesh><sphereGeometry args={[0.09, 14, 10]} /><M c="#b98a5a" r={1} /></mesh>
        <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.065, 14, 10]} /><M c="#b98a5a" r={1} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.05, 0.18, 0]}><sphereGeometry args={[0.025, 8, 6]} /><M c="#b98a5a" r={1} /></mesh>)}
      </group>
      {/* утро: солнце в окно комнаты, пыль в луче */}
      {morning > 0 && <>
        <spotLight position={[-2.45, 2.2, 0.6]} color="#ffe0a8" intensity={60 * morning} distance={9} decay={1.4} angle={0.45} penumbra={0.5} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} target-position={[-2.6, 0, -3.6]} />
        <pointLight position={[-2.2, 1.8, -3.0]} color="#ffd9a0" intensity={3 * morning} distance={5} decay={1.4} />
        <Dust t={t} on={morning * (w.lockDoor ?? 0)} />
      </>}
      {(w.lockDoor ?? 0) === 0 && morning === 0 && <pointLight position={[-2.2, 1.2, -3.2]} color="#ffa04a" intensity={(w.under ?? 0) * 2} distance={3} />}

      {/* ---- люди ---- */}
      {w.timur && <Person q={w.timur} t={t} />}
      {w.mom && (
        <Person q={w.mom} t={t + 40}>
          {w.mom.cake && <group position={[0, 0.3, 0.68]} scale={1 / SC}><Cake p={[0, 0, 0]} fire={1} t={t} n={5} seed={0.5} /></group>}
          {w.mom.bag && <mesh position={[0.55, 0.0, 0.0]} geometry={rbox(0.12, 0.42, 0.36, 0.05)}><M c="#3a2a24" /></mesh>}
        </Person>
      )}
    </group>
  );
};
const Lights: React.FC<{ night?: number; morning?: number }> = ({ night = 0, morning = 0 }) => (
  <>
    <color attach="background" args={["#07090f"]} />
    <fog attach="fog" args={["#0a0e17", 6, 18]} />
    <hemisphereLight args={["#3a4d78", "#1a120c", 0.9 + morning * 0.8 - night * 0.3]} />
    <ambientLight color="#2a3350" intensity={0.5} />
  </>
);
const Scene: React.FC<{ keys: Key[]; w: World; bright?: number }> = ({ keys, w, bright = 1.25 }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ filter: `brightness(${bright}) contrast(1.04)` }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 50, near: 0.03, far: 80 }}>
        <Cam keys={keys} t={w.t} /><Lights night={w.night} morning={w.morning} />
        <Shadowed><Apartment w={w} /></Shadowed>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// комната Тимура ночью — фон для альбома/телефона (размыта)
const BedroomBg: React.FC<{ t: number; screen?: number }> = ({ t, screen = 0.7 }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ filter: "blur(16px) brightness(0.9)", transform: "scale(1.08)" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 55, near: 0.05, far: 60 }}>
        <Cam keys={[{ t: 0, p: [0, 1.3, 1.6], l: [0.3, 0.9, -2], fov: 55 }, { t: 100, p: [0.2, 1.3, 1.5], l: [0.3, 0.9, -2], fov: 55 }]} t={t} />
        <color attach="background" args={["#07090f"]} />
        <hemisphereLight args={["#3a4d78", "#1a120c", 0.8]} />
        <pointLight position={[0, 1.1, 0.6]} color="#cfe0ff" intensity={2.5 * screen} distance={4} />
        <B p={[0, 1.45, -2]} s={[5, 2.9, 0.1]} c="#5a6378" map={T.wallpaper([3, 1.5])} />
        <B p={[-1.6, 1.6, -1.94]} s={[1.0, 1.2, 0.02]} c="#0e1526" />
        <mesh position={[-1.6, 1.6, -1.92]}><planeGeometry args={[0.9, 1.1]} /><meshStandardMaterial map={T.facade(6, 6, 2)} emissiveMap={T.facadeEmissive(6, 6, 2)} emissive="#ffffff" emissiveIntensity={1.2} color="#40485a" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6, 6]} /><M c="#3a2a20" /></mesh>
        <mesh position={[0, 0.5, -0.2]} geometry={rbox(2.4, 0.5, 2.2, 0.2)}><M c="#ffffff" map={T.plaid()} /></mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
// вещь в руках (вид от первого лица): плоскость с холстом и две кисти по бокам
const InHands: React.FC<{ tex: THREE.Texture; size: [number, number]; lift: number; push: number; look?: V3; phone?: boolean; L?: Look; glow?: string }> = ({ tex, size, lift, push, look = [0, 0, 0], phone, L = TIM(), glow = "#ffe2b0" }) => {
  const { width, height } = useVideoConfig();
  const [w, h] = size;
  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true }} camera={{ fov: 40, near: 0.05, far: 20 }}>
      <Cam keys={[{ t: 0, p: [look[0] * push, look[1] * push, 3.3 - push * 1.1], l: [look[0] * push, look[1] * push, 0], fov: 40 }]} t={0} />
      <hemisphereLight args={["#ffd7a8", "#1a2236", 0.7]} />
      <pointLight position={[0, 0.3, 1.4]} color={glow} intensity={2.2} distance={4} />
      <directionalLight position={[3, 2, 2]} color="#ffb066" intensity={0.8} />
      <group position={[0, -0.35 * (1 - lift), 0]} rotation={[-0.14 + 0.25 * (1 - lift), 0, 0.03]}>
        {phone ? <mesh geometry={rbox(w + 0.06, h + 0.06, 0.08, 0.1)}><M c="#14151a" r={0.25} /></mesh> : <mesh position={[0, 0, -0.02]} geometry={rbox(w + 0.04, h + 0.04, 0.04, 0.02)}><M c="#4a2622" r={0.8} /></mesh>}
        <mesh position={[0, 0, 0.041]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        <group position={[-w / 2 - 0.06, -h * 0.2, 0.05]} rotation={[0, 0.5, -0.15]} scale={1.45}><Hand L={L} pose="rest" side={-1} /></group>
        <group position={[w / 2 + 0.02, -h * 0.38, 0.07]} rotation={[0, -0.4, 0.35]} scale={1.45}><Hand L={L} pose="thumb" side={1} /></group>
      </group>
    </ThreeCanvas>
  );
};
const CanvasShot: React.FC<{ t: number; cw: number; ch: number; draw: (x: CanvasRenderingContext2D) => void; size: [number, number]; lift: number; push: number; look?: V3; phone?: boolean; bg: React.ReactNode; glow?: string }> = ({ cw, ch, draw, bg, ...p }) => {
  const tex = useCanvasTex(cw, ch, draw);
  return <AbsoluteFill>{bg}<InHands tex={tex} {...p} /></AbsoluteFill>;
};

// брат в другом городе: тёмная комната, лицо в свете телефона
const TwinShot: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const { width, height } = useVideoConfig();
  const u = t - t0;
  const P: Pose = { lh: [-0.2, 0.42, 0.5], rh: [0.2, 0.38, 0.52], lp: "rest", rp: "thumb" };
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }} camera={{ fov: 40, near: 0.05, far: 60 }}>
        <Cam keys={[{ t: 0, p: [0.5, 1.5, 2.6], l: [0, 1.4, 0], fov: 40 }, { t: 3, p: [0.15, 1.55, 1.5], l: [0, 1.5, 0], fov: 34 }]} t={u} />
        <color attach="background" args={["#05070c"]} />
        <hemisphereLight args={["#2a3a60", "#0a0806", 0.5]} />
        <B p={[0, 1.45, -1.2]} s={[5, 2.9, 0.1]} c="#2c3346" />
        <mesh position={[1.3, 1.6, -1.14]}><planeGeometry args={[0.9, 1.1]} /><meshStandardMaterial map={T.facade(6, 6, 7)} emissiveMap={T.facadeEmissive(6, 6, 7)} emissive="#ffffff" emissiveIntensity={1.3} color="#40485a" /></mesh>
        <group position={[0, 0.75, 0]} scale={0.8}>
          <Avatar L={TWIN} P={P} t={0} still />
          <group position={[0, 0.5, 0.56]} rotation={[-0.9, 0, 0]}>
            <mesh geometry={rbox(0.2, 0.4, 0.025, 0.03)}><M c="#16171b" r={0.3} /></mesh>
            <mesh position={[0, 0, 0.014]}><planeGeometry args={[0.18, 0.37]} /><meshBasicMaterial color="#b8d0ff" toneMapped={false} /></mesh>
          </group>
        </group>
        <pointLight position={[0, 1.2, 0.8]} color="#c8d8ff" intensity={0.9} distance={2.2} />
        <pointLight position={[-1.2, 2.0, 1.4]} color="#ffb066" intensity={2.2} distance={5} />
        <directionalLight position={[1.5, 2, 2]} color="#ffcf9a" intensity={0.8} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ---------- HUD и субтитры ----------
const KEY = new Set(["торта", "нельзя", "семнадцать", "вдвоем", "заперта", "вещи", "плачет", "саша", "саши", "нет", "альбом", "отрезан", "ладонь",
  "руку", "бирки", "мальчик", "марта", "него", "ключ", "кроватки", "одинаковых", "писем", "вернулись", "брат", "близнец", "исчез", "брата", "лицо", "тоже"].map(nrm));
const norm = (w: string) => nrm(w).replace(/[^\p{L}\d]/gu, "");
const PHRASES = (() => {
  const out: { i0: number; i1: number }[] = []; let s = 0;
  W.forEach((w, i) => { const len = i - s + 1; if (w.end || w.pause || len >= 3 || (i + 1 < W.length && W[i + 1].t - w.e > 0.45)) { out.push({ i0: s, i1: i }); s = i + 1; } });
  return out;
})();
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const ph = PHRASES.find((p, k) => t >= W[p.i0].t - 0.05 && (k + 1 >= PHRASES.length || t < W[PHRASES[k + 1].i0].t - 0.05) && t < W[p.i1].e + 0.6);
  if (!ph) return null;
  const words = W.slice(ph.i0, ph.i1 + 1);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: t >= at("в", 5) - 0.1 && t < at("утром") - 0.1 ? 1690 : 1250, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 84, lineHeight: 1.08, textTransform: "uppercase", letterSpacing: -1 }}>
      {words.map((w, i) => {
        const a = cl(t, w.t - 0.04, w.t + 0.08, 0, 1);
        return <span key={i} style={{ display: "inline-block", marginRight: 22, opacity: a, transform: `translateY(${(1 - a) * 18}px) scale(${0.9 + 0.1 * a})`, color: KEY.has(norm(w.w)) ? MINT : "#ffffff", textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.85)" }}>{w.w}</span>;
      })}
    </div>
  );
};
const hms = (s: number) => { s = Math.floor(s); return [Math.floor(s / 3600) % 24, Math.floor((s % 3600) / 60), s % 60].map((v) => String(v).padStart(2, "0")).join(":"); };
const Hud: React.FC<{ t: number; place: string; clock: number }> = ({ place, clock }) => (
  <>
    <div style={{ position: "absolute", left: 54, top: 70, fontFamily: "'DejaVu Sans Mono', monospace", fontSize: 26, letterSpacing: 3, color: "#e9a654", opacity: 0.9 }}>{place}</div>
    <div style={{ position: "absolute", right: 54, top: 58, fontFamily: "'DejaVu Sans Mono', monospace", fontSize: 50, color: "#f1ede6", textShadow: "0 0 12px rgba(0,0,0,0.8)" }}>{hms(clock)}</div>
  </>
);

// ---------- склейка-пролёт ----------
const OV = 6;
const Shot: React.FC<{ a: number; b: number; children: (t: number) => React.ReactNode; first?: boolean; last?: boolean; dir?: number }> = ({ a, b, children, first, last, dir = 1 }) => {
  const from = fr(a) - (first ? 0 : OV), to = fr(b) + (last ? 0 : OV);
  return <Sequence from={from} durationInFrames={to - from} layout="none"><ShotInner from={from} len={to - from} first={first} last={last} dir={dir}>{children}</ShotInner></Sequence>;
};
const ShotInner: React.FC<{ from: number; len: number; first?: boolean; last?: boolean; dir: number; children: (t: number) => React.ReactNode }> = ({ from, len, first, last, dir, children }) => {
  const f = useCurrentFrame();
  const t = (f + from) / FPS;
  const inK = first ? 1 : cl(f, 0, OV * 2, 0, 1);
  const outK = last ? 0 : cl(f, len - OV * 2, len, 0, 1);
  const blur = (1 - inK) * 26 + outK * 26;
  const dy = (1 - ease(inK)) * 260 * dir - ease(outK) * 260 * dir;
  return <AbsoluteFill style={{ filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transform: `translateY(${dy}px) scale(${1 + blur * 0.004})`, opacity: first ? 1 : Math.min(1, inK * 1.6) }}>{children(t)}</AbsoluteFill>;
};

// ---------- сюжет ----------
const S = () => ({
  carry: at("один"), seventeen: at("тимуру"), locked: at("одна"), night: at("в", 3), face: at("никакого"),
  album: at("ночью"), tags: at("в", 5), morning: at("утром"), inside: at("внутри"), mom: at("за", 3),
  post: at("той"), msg: at("через"), hello: at("привет"), twin: at("ищу", 2),
});
const hm = (h: number, m: number) => h * 3600 + m * 60;
// позы
const P_REST: Pose = { lh: [-0.5, 0.05, 0.3], rh: [0.5, 0.05, 0.3], lp: "rest", rp: "rest" };
const P_TABLE: Pose = { lh: [-0.3, 0.12, 0.55], rh: [0.3, 0.12, 0.55], lp: "rest", rp: "rest" };
const P_CAKE: Pose = { lh: [-0.26, 0.36, 0.55], rh: [0.26, 0.36, 0.55], lp: "rest", rp: "rest" };

export const Komnata: React.FC<{ end?: number }> = ({ end = KOMNATA_END }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const x = S();
  const shots: { a: number; b: number; place: string; clock: number; dir?: number; r: (t: number) => React.ReactNode }[] = [];
  const add = (a: number, b: number, place: string, clock: number, r: (t: number) => React.ReactNode, dir = 1) => shots.push({ a, b, place, clock, r, dir });
  const KIT = "КВАРТИРА · КУХНЯ", COR = "КВАРТИРА · КОРИДОР";

  // 1. два торта на столе; мама берёт второй
  const blow = at("семнадцать") + 0.25;
  const timurSit = (L: Look) => ({ p: [0, 0.75, 2.62] as V3, ry: Math.PI, L, P: P_TABLE });
  add(0, x.carry, KIT, hm(21, 40), (tt) => <Scene w={{ t: tt, cakes: { fire: 1, second: true }, timur: timurSit(TIM({ mouth: "smile" })),
    mom: { p: [-0.75, 0.92, 1.5], ry: Math.PI / 2 + 0.3, L: MOMx(), P: { lh: [-0.3, 0.2, 0.5], rh: [0.3, 0.2, 0.5], lp: "rest", rp: "rest" } } }} keys={[
    { t: 0, p: [0.2, 1.65, 0.45], l: [-0.1, 1.15, 2.3], fov: 52 },
    { t: at("два"), p: [0.25, 1.45, 0.75], l: [-0.15, 0.85, 1.85], fov: 44 },
    { t: x.carry + 0.3, p: [0.05, 1.5, 0.55], l: [-0.6, 1.1, 1.6], fov: 46 },
  ]} />);
  // 2. мама уносит торт по коридору к запертой двери
  add(x.carry, x.seventeen, COR, hm(21, 40) + 4, (tt) => {
    const k = ease(cl(tt, x.carry - 0.1, at("нельзя") + 0.2, 0, 1));
    const p = lerp3([0.2, 0.92, -0.3], [-0.4, 0.92, -2.95], k);
    return <Scene w={{ t: tt, night: 0.35, mom: { p, ry: Math.PI + ease(cl(tt, at("комнату") - 0.3, at("нельзя"), 0, 1)) * Math.PI / 2, L: MOMx({ mouth: "flat" }), P: P_CAKE, cake: true } }} keys={[
      { t: x.carry - 0.1, p: [0.6, 1.75, 1.7], l: [0, 1.1, -2], fov: 50 },
      { t: x.seventeen + 0.2, p: [0.75, 1.6, 0.0], l: [-0.6, 1.0, -3.1], fov: 46 },
    ]} />;
  });
  // 3. Тимур задувает свечи; мама рядом — их двое
  add(x.seventeen, x.locked, KIT, hm(21, 41), (tt) => <Scene w={{ t: tt, cakes: { fire: tt < blow ? 1 : cl(tt, blow, blow + 0.25, 1, 0), second: false, smoke0: blow },
    timur: timurSit(TIM({ mouth: tt > blow - 0.5 && tt < blow + 0.3 ? "o" : "smile", eyes: tt > blow - 0.5 && tt < blow + 0.3 ? "closed" : "dot" })),
    mom: { p: [-0.75, 0.92, 1.75], ry: Math.PI / 2 + 0.2, L: MOMx({ mouth: tt > at("вдвоем") ? "flat" : "smile" }), P: { lh: [-0.3, 0.2, 0.5], rh: [0.3, 0.2, 0.5], lp: "rest", rp: "rest" } } }} keys={[
    { t: x.seventeen - 0.2, p: [0.3, 1.5, 0.55], l: [0, 1.2, 2.6], fov: 44 },
    { t: blow + 0.3, p: [0.2, 1.45, 0.85], l: [0, 1.25, 2.6], fov: 40 },
    { t: at("вдвоем"), p: [1.3, 1.95, 0.35], l: [-0.35, 1.0, 2.1], fov: 54 },
    { t: x.locked + 0.2, p: [1.1, 2.0, 0.2], l: [-0.4, 1.0, 2.0], fov: 56 },
  ]} />);
  // 4. дверь всегда заперта: мама поворачивает ключ и прячет его
  add(x.locked, x.night, COR, hm(21, 47), (tt) => {
    const turn = ease(cl(tt, at("заперта") - 0.3, at("заперта") + 0.3, 0, 1));
    const out = tt > at("мама", 2) + 0.2;
    const hand: V3 = out ? lerp3([0.33, -0.07, 0.72], [0.45, -0.05, 0.3], ease(cl(tt, at("мама", 2) + 0.2, at("говорит") + 0.3, 0, 1))) : [0.33, -0.07, 0.72];
    const spin = ease(cl(tt, at("говорит") - 0.1, at("там") + 0.1, 0, 1));
    return <Scene w={{ t: tt, night: 0.25, key: { in: !out, turn }, mom: { p: [-0.5, 0.92, -3.55], ry: -Math.PI / 2 + spin * (Math.PI / 2 + 0.23), L: MOMx({ mouth: talk(tt, at("там") - 0.1, at("вещи") + 0.4) }), P: { lh: [-0.45, 0.05, 0.3], rh: hand, lp: "rest", rp: "rest" } },
      timur: { p: [0.8, 0.92, -1.9], ry: -Math.PI * 0.8, L: TIM({ eyes: "wide", gaze: [0, 0] }), P: P_REST } }} keys={[
      { t: x.locked - 0.2, p: [0.4, 1.75, 0.3], l: [-0.8, 1.0, -3.2], fov: 46 },
      { t: at("заперта"), p: [-0.3, 1.05, -2.7], l: [-0.95, 0.88, -3.35], fov: 30 },
      { t: at("мама", 2), p: [-0.25, 1.1, -2.65], l: [-0.95, 0.85, -3.35], fov: 30 },
      { t: at("там"), p: [0.2, 1.75, -1.0], l: [-0.5, 1.5, -3.55], fov: 38 },
      { t: x.night + 0.2, p: [0.1, 1.72, -1.3], l: [-0.5, 1.52, -3.55], fov: 34 },
    ]} />;
  });
  // 5. ночью Тимур подходит к двери; под дверью свет свечи
  add(x.night, x.face, "НОЧЬ · КОРИДОР", hm(0, 12), (tt) => {
    const k = ease(cl(tt, x.night - 0.1, at("двери") + 0.4, 0, 1));
    return <Scene bright={1.4} w={{ t: tt, night: 1, under: 1, timur: { p: lerp3([0.5, 0.92, -0.8], [-0.2, 0.92, -2.0], k), ry: lerp(Math.PI, Math.PI + 0.67, k), L: TIM({ eyes: "wide", gaze: [0, -0.2], mouth: "flat" }), P: P_REST } }} keys={[
      { t: x.night - 0.1, p: [0.85, 1.6, -0.9], l: [-0.6, 0.9, -3.0], fov: 46 },
      { t: at("двери"), p: [0.7, 1.45, -1.3], l: [-0.85, 0.7, -3.0], fov: 44 },
      { t: at("шепчет"), p: [0.55, 0.55, -2.3], l: [-1.0, 0.2, -3.0], fov: 46 },
      { t: x.face + 0.2, p: [0.35, 0.45, -2.5], l: [-1.0, 0.15, -3.0], fov: 42 },
    ]} />;
  });
  // 6. лицо Тимура в свете из-под двери
  add(x.face, x.album, "НОЧЬ · КОРИДОР", hm(0, 12) + 7, (tt) => <Scene bright={1.75} w={{ t: tt, night: 1, under: 1, timur: { p: [-0.2, 0.92, -2.0], ry: Math.PI + 0.67, L: TIM({ eyes: "wide", gaze: [0, 0], mouth: "o" }), P: P_REST } }} keys={[
    { t: x.face - 0.2, p: [-0.82, 1.35, -2.95], l: [-0.2, 1.55, -2.0], fov: 46 },
    { t: x.album + 0.2, p: [-0.75, 1.45, -2.75], l: [-0.2, 1.57, -2.0], fov: 38 },
  ]} />);
  // 7. детский альбом под фонариком
  add(x.album, x.tags, "НОЧЬ · КОМНАТА ТИМУРА", hm(1, 30), (tt) => {
    const lx = lerp(260, 700, ease(cl(tt, at("каждом"), at("одном") + 0.3, 0, 1))), ly = lerp(330, 280, ease(cl(tt, at("каждом"), at("одном"), 0, 1)));
    const zoom = ease(cl(tt, at("одном"), at("руку"), 0, 1));
    return <CanvasShot t={tt} cw={1024} ch={720} size={[1.6, 1.125]} lift={ease(cl(tt, x.album - 0.2, x.album + 0.6, 0, 1))} push={zoom * 1.2} look={[0.35, 0.2, 0]}
      draw={(c) => drawAlbum(c, [lx, ly], cl(tt, at("ладонь"), at("ладонь") + 0.3, 0, 1))} bg={<BedroomBg t={tt} screen={0.3} />} />;
  });
  // 8. две бирки из роддома
  add(x.tags, x.morning, "НОЧЬ · КОМНАТА ТИМУРА", hm(1, 34), (tt) => {
    const second = at("второй");
    return <CanvasShot t={tt} cw={1024} ch={720} size={[1.6, 1.125]} lift={1} push={tt < second ? lerp(0.2, 0.7, ease(cl(tt, x.tags, second, 0, 1))) : lerp(0.6, 0.85, ease(cl(tt, second, at("как"), 0, 1)))}
      look={tt < second ? [0, 0.3, 0] : [-0.2, -0.05, 0]} draw={(c) => drawTags(c, cl(tt, at("марта"), at("марта") + 0.3, 0, 1), cl(tt, at("его", 2), at("его", 2) + 0.3, 0, 1))} bg={<BedroomBg t={tt} screen={0.3} />} />;
  });
  // 9. утро: мама уходит, ключ остался в двери
  add(x.morning, x.inside, "УТРО · КОРИДОР", hm(8, 5), (tt) => {
    const k = ease(cl(tt, x.morning - 0.1, at("работу") + 0.2, 0, 1));
    const fr0 = at("работу") + 0.1;
    const front = cl(tt, x.morning + 0.3, fr0, 0, 1) * (1 - cl(tt, fr0 + 0.2, fr0 + 0.6, 0, 1));
    return <Scene w={{ t: tt, night: 0.4, morning: 0.6, key: { in: true, turn: 1 }, front,
      mom: k < 0.98 ? { p: lerp3([0, 0.92, -2.0], [0, 0.92, -6.4], k), ry: Math.PI, L: MOMx({ mouth: "flat" }), P: P_REST, bag: true } : null }} keys={[
      { t: x.morning - 0.2, p: [0.3, 1.6, 0.8], l: [0, 1.2, -5], fov: 50 },
      { t: at("забывает"), p: [0.2, 1.3, -2.0], l: [-0.9, 0.9, -3.3], fov: 40 },
      { t: x.inside + 0.2, p: [-0.3, 1.02, -2.75], l: [-0.95, 0.88, -3.35], fov: 30 },
    ]} />;
  });
  // 10. внутри: кроватки, фото, письма
  add(x.inside, x.mom, "УТРО · ЗАПЕРТАЯ КОМНАТА", hm(8, 7), (tt) => {
    const open = ease(cl(tt, x.inside - 0.2, x.inside + 0.9, 0, 1));
    const letter = at("вернулись") - 0.25;
    const room: World = { t: tt, morning: 1, lockDoor: open, key: { in: true, turn: 1 }, roomCake: true, night: 0.5 };
    if (tt >= letter) return <CanvasShot t={tt} cw={1024} ch={640} size={[1.6, 1.0]} lift={ease(cl(tt, letter - 0.1, letter + 0.4, 0, 1))} push={cl(tt, letter, x.mom, 0.2, 0.7)} draw={(c) => drawLetter(c, cl(tt, at("вернулись") + 0.15, at("вернулись") + 0.35, 0, 1))}
      bg={<AbsoluteFill style={{ filter: "blur(16px)" }}><Scene w={room} keys={[{ t: 0, p: [-1.4, 1.5, -3.6], l: [-1.75, 1.2, -4.7], fov: 50 }, { t: 100, p: [-1.4, 1.5, -3.6], l: [-1.75, 1.2, -4.7], fov: 50 }]} /></AbsoluteFill>} glow="#ffe8c0" />;
    return <Scene w={room} keys={[
      { t: x.inside - 0.2, p: [0.25, 1.5, -2.5], l: [-1.5, 1.2, -3.0], fov: 46 },
      { t: at("кроватки"), p: [-0.9, 1.5, -2.9], l: [-3.1, 0.7, -3.2], fov: 50 },
      { t: at("фото", 2), p: [-1.6, 1.55, -3.05], l: [-3.6, 1.5, -3.22], fov: 44 },
      { t: at("одинаковых"), p: [-2.6, 1.6, -3.2], l: [-3.6, 1.58, -3.22], fov: 36 },
      { t: at("полке"), p: [-1.5, 1.6, -3.6], l: [-1.7, 1.2, -4.7], fov: 42 },
      { t: letter + 0.1, p: [-1.65, 1.45, -4.1], l: [-1.75, 1.18, -4.65], fov: 36 },
    ]} />;
  });
  // 11. мама в дверях: «это твой брат»
  add(x.mom, x.post, "УТРО · ЗАПЕРТАЯ КОМНАТА", hm(8, 9), (tt) => {
    const turn = ease(cl(tt, x.mom, at("мамы") + 0.3, 0, 1));
    const cry = tt > at("исчез") - 0.2;
    return <Scene w={{ t: tt, morning: 1, lockDoor: 1, key: { in: true, turn: 1 }, roomCake: true, night: tt > at("отец") ? 0.6 : 0,
      timur: { p: [-2.4, 0.92, -3.2], ry: lerp(-Math.PI / 2, Math.PI / 2 - 0.2, turn), L: TIM({ eyes: "wide", gaze: [0, 0], mouth: tt > at("брат") ? "o" : "flat" }), P: P_REST },
      mom: { p: [-0.65, 0.92, -3.0], ry: -Math.PI / 2 - 0.15, L: MOMx({ mouth: cry ? "flat" : talk(tt, at("это") - 0.1, at("исчез") + 0.3), eyes: cry ? "closed" : "dot" }), P: { lh: [-0.35, 0.1, 0.35], rh: [0.2, 0.42, 0.5], lp: "rest", rp: "rest", headTilt: cry ? 0.15 : 0 } } }} keys={[
      { t: x.mom - 0.2, p: [-3.2, 1.85, -4.2], l: [-0.65, 1.45, -3.0], fov: 46 },
      { t: at("брат"), p: [-2.35, 1.75, -3.95], l: [-0.65, 1.55, -3.0], fov: 40 },
      { t: at("когда"), p: [-2.1, 1.72, -3.85], l: [-0.65, 1.55, -3.0], fov: 38 },
      { t: at("отец") - 0.25, p: [-1.9, 1.7, -3.8], l: [-0.65, 1.55, -3.0], fov: 36 },
      { t: at("отец") + 0.2, p: [-1.12, 1.92, -3.95], l: [-2.4, 1.5, -3.2], fov: 46 },
      { t: x.post + 0.2, p: [-1.15, 1.9, -3.85], l: [-2.4, 1.5, -3.2], fov: 42 },
    ]} />;
  });
  // 12. той же ночью: публикация «Ищу брата»
  add(x.post, x.msg, "НОЧЬ · КОМНАТА ТИМУРА", hm(23, 12), (tt) => {
    const typed = cl(tt, at("с", 3) - 0.6, at("брата", 1) + 0.2, 0, 1), sent = cl(tt, at("брата") + 0.5, at("брата") + 0.8, 0, 1);
    return <CanvasShot t={tt} cw={540} ch={1170} phone size={[0.72, 1.56]} lift={ease(cl(tt, x.post - 0.2, x.post + 0.5, 0, 1))} push={cl(tt, x.post, x.msg, 0, 0.5)} glow="#b8d0ff"
      draw={(c) => drawPost(c, typed, sent, Math.round(cl(tt, at("брата") + 0.6, x.msg, 0, 120)))} bg={<BedroomBg t={tt} />} />;
  });
  // 13. через час: сообщение → лицо на аватарке
  add(x.msg, x.hello, "НОЧЬ · КОМНАТА ТИМУРА", hm(0, 14), (tt) => {
    const ban = at("приходит") - 0.1, prof = at("аватарки") - 0.1;
    const mode = tt < at("с", 4) ? "ban" : tt < prof ? "chat" : "profile";
    return <CanvasShot t={tt} cw={540} ch={1170} phone size={[0.72, 1.56]} lift={1} push={mode === "profile" ? cl(tt, prof, x.hello, 0.6, 1.1) : 0.5} look={mode === "profile" ? [0, 0.35, 0] : [0, 0, 0]} glow="#b8d0ff"
      draw={(c) => drawMsg(c, tt, ban, mode, 999, 0)} bg={<BedroomBg t={tt} />} />;
  });
  // 14. «Привет. Я тоже тебя ищу»
  add(x.hello, x.twin, "НОЧЬ · КОМНАТА ТИМУРА", hm(0, 14) + 9, (tt) => <CanvasShot t={tt} cw={540} ch={1170} phone size={[0.72, 1.56]} lift={1} push={cl(tt, x.hello, x.twin, 0.5, 0.8)} look={[0, 0.15, 0]} glow="#b8d0ff"
    draw={(c) => drawMsg(c, tt, 0, "chat", x.hello - 0.1, cl(tt, at("тоже"), at("тоже") + 0.2, 0, 1))} bg={<BedroomBg t={tt} />} />);
  // 15. где-то в другом городе брат смотрит на его фото
  add(x.twin, end, "ДРУГОЙ ГОРОД", hm(0, 14) + 12, (tt) => <TwinShot t={tt} t0={x.twin - 0.2} />);

  const cur = shots.find((s) => t >= s.a - 0.1 && t < s.b) ?? shots[shots.length - 1];
  return (
    <AbsoluteFill style={{ background: "#05060a" }}>
      <style>{`@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-latin.woff2")}) format("woff2");}
@font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("towers/fonts/Montserrat-cyrillic.woff2")}) format("woff2");unicode-range:U+0400-04FF;}`}</style>
      {shots.filter((s) => s.a < end).map((s, i, arr) => (
        <Shot key={i} a={s.a} b={Math.min(s.b, end)} first={i === 0} last={i === arr.length - 1 || s.b >= end} dir={s.dir}>{s.r}</Shot>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,60,90,0.18), rgba(10,14,24,0) 40%, rgba(60,40,20,0.1))", mixBlendMode: "soft-light", pointerEvents: "none" }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 300px 120px rgba(0,0,0,0.72)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.16, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <Img src={staticFile("towers/grain.png")} style={{ position: "absolute", width: 1600, height: 2800, left: -(T.rnd(f) * 500), top: -(T.rnd(f + 1) * 860) }} />
      </AbsoluteFill>
      <Hud t={t} place={cur.place} clock={cur.clock + (t - cur.a)} />
      <Subs t={t} />
      <Sounds end={end} />
    </AbsoluteFill>
  );
};

// звуки — только на заметное действие, редко. Музыки нет, щелчков нет.
const Sounds: React.FC<{ end: number }> = ({ end }) => {
  const x = S();
  const s = (file: string, t: number, v: number, key: string) => t < end ? <Sequence key={key} from={fr(t)} layout="none"><Audio src={staticFile(file)} volume={v} /></Sequence> : null;
  const sfx = (n: string) => "salary/sfx/" + n;
  return (
    <>
      <Audio src={staticFile("timur/komnata/voice.mp3")} volume={(f) => cl(f, fr(end) - 8, fr(end), 1, 0)} />
      {/* шаги мамы с тортом по коридору */}
      {[0.2, 0.92, 1.3].map((d, i) => s(sfx(["01", "02", "03"][i] + "-footstep.ogg"), x.carry + d, 0.22, "mc" + i))}
      {/* задул свечи */}
      {s(sfx("breath.wav"), at("семнадцать") + 0.1, 0.35, "blow")}
      {/* ключ в замке — один раз */}
      {s(sfx("switch_01.ogg"), at("заперта") - 0.05, 0.25, "lock")}
      {/* шаги Тимура ночью */}
      {[0.15, 0.7, 1.25].map((d, i) => s(sfx(["03", "01", "04"][i] + "-footstep.ogg"), x.night + d, 0.2, "tn" + i))}
      {/* страница альбома */}
      {s(sfx("paper_01.ogg"), x.album + 0.25, 0.35, "page")}
      {/* мама уходит: хлопает входная дверь */}
      {s(sfx("door_close_01.ogg"), at("работу") + 0.6, 0.4, "front")}
      {/* дверь комнаты открывается */}
      {s(sfx("door_open.ogg"), x.inside - 0.2, 0.35, "open")}
      {/* одно уведомление */}
      {s(sfx("ding1.ogg"), at("приходит") - 0.05, 0.25, "ding")}
    </>
  );
};
