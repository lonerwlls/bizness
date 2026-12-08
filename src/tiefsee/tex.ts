// Нарисованные текстуры (детерминированно, без случайных чисел — одинаково во всех вкладках рендера)
import * as THREE from "three";
import { hash } from "../venus10/kit3d";

const memo: Record<string, THREE.Texture> = {};
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep: [number, number] = [1, 1], srgb = true) => {
  if (memo[key]) return memo[key];
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8;
  memo[key] = t; return t;
};

// потёки ржавчины и грязи
const streaks = (g: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number, col: string, a = 0.25) => {
  for (let i = 0; i < n; i++) {
    const x = hash(i, seed) * w, y = hash(i, seed + 1) * h * 0.7, L = 30 + hash(i, seed + 2) * h * 0.35, wd = 1 + hash(i, seed + 3) * 4;
    const gr = g.createLinearGradient(0, y, 0, y + L);
    gr.addColorStop(0, col.replace("A", String(a))); gr.addColorStop(1, col.replace("A", "0"));
    g.fillStyle = gr; g.fillRect(x, y, wd, L);
  }
};

// борт: тёмно-синий, сварные листы, потёки
export const hullTex = () => ctex("hull", 1024, 256, (g, w, h) => {
  g.fillStyle = "#1c2f45"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.015 + hash(i, 1) * 0.03})`; g.fillRect(hash(i, 2) * w, hash(i, 3) * h, 40 + hash(i, 4) * 120, 20 + hash(i, 5) * 60); }
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2;
  for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  streaks(g, w, h, 60, 10, "rgba(120,70,35,A)", 0.35);
  streaks(g, w, h, 40, 20, "rgba(10,12,16,A)", 0.3);
}, [6, 1]);
// подводная часть: красная необрастающая краска
export const redTex = () => ctex("red", 512, 128, (g, w, h) => {
  g.fillStyle = "#7a1f1c"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(30,40,30,${hash(i, 1) * 0.2})`; g.fillRect(hash(i, 2) * w, hash(i, 3) * h, 3 + hash(i, 4) * 12, 2); }
}, [6, 1]);
// надстройка: белая, с рядами иллюминаторов
export const superTex = (rows: number, key: string) => ctex("super" + key, 512, 256, (g, w, h) => {
  g.fillStyle = "#e9ecee"; g.fillRect(0, 0, w, h);
  streaks(g, w, h, 50, 30, "rgba(110,90,70,A)", 0.18);
  for (let r = 0; r < rows; r++) {
    const y = (h / rows) * (r + 0.35);
    for (let x = 18; x < w - 20; x += 42) {
      g.fillStyle = "#1b2630"; g.beginPath(); g.roundRect(x, y, 26, (h / rows) * 0.32, 5); g.fill();
      g.fillStyle = "rgba(160,200,230,0.35)"; g.fillRect(x + 3, y + 3, 9, (h / rows) * 0.12);
    }
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, (h / rows) * (r + 1) - 3, w, 3);
  }
});
// мостик: сплошное тёмное остекление
export const bridgeTex = () => ctex("bridge", 512, 128, (g, w, h) => {
  g.fillStyle = "#e9ecee"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#0f1a24"; g.fillRect(0, h * 0.25, w, h * 0.45);
  for (let x = 0; x < w; x += 48) { g.fillStyle = "#cfd5d8"; g.fillRect(x, h * 0.25, 4, h * 0.45); }
  const gr = g.createLinearGradient(0, h * 0.25, 0, h * 0.7); gr.addColorStop(0, "rgba(180,210,235,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, h * 0.25, w, h * 0.45);
});
// палуба: серая с полосами, разметкой и потертостями
export const deckTex = () => ctex("deck", 512, 512, (g, w, h) => {
  g.fillStyle = "#6f777c"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${hash(i, 1) > 0.5 ? 255 : 0},${hash(i, 1) > 0.5 ? 255 : 0},${hash(i, 1) > 0.5 ? 255 : 0},${0.03 + hash(i, 2) * 0.05})`; g.fillRect(hash(i, 3) * w, hash(i, 4) * h, 6 + hash(i, 5) * 40, 4 + hash(i, 6) * 20); }
  g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2;
  for (let x = 0; x < w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.fillStyle = "rgba(230,190,40,0.8)"; g.fillRect(0, 40, w, 10); g.fillRect(0, h - 50, w, 10);
}, [8, 2]);
// желто-чёрные «осторожно» полосы
export const hazardTex = () => ctex("haz", 256, 64, (g, w, h) => {
  g.fillStyle = "#e9b10f"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#151515";
  for (let x = -h; x < w + h; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 24, 0); g.lineTo(x + 24 - h, h); g.lineTo(x - h, h); g.fill(); }
}, [1, 1]);
// оранжевая краска А-рамы с потёртостями
export const orangeTex = () => ctex("orange", 256, 512, (g, w, h) => {
  g.fillStyle = "#d9651c"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${hash(i, 1) > 0.6 ? "60,40,30" : "255,190,120"},${0.08 + hash(i, 2) * 0.15})`; g.fillRect(hash(i, 3) * w, hash(i, 4) * h, 2 + hash(i, 5) * 14, 2 + hash(i, 6) * 8); }
  streaks(g, w, h, 20, 40, "rgba(90,50,25,A)", 0.3);
});
// капсула: тёмно-серая сталь, сварные швы, заклёпки, потёки, надпись
export const capsuleTex = () => ctex("caps", 2048, 1024, (g, w, h) => {
  g.fillStyle = "#4d565d"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${hash(i, 1) > 0.5 ? "255,255,255" : "0,0,0"},${0.02 + hash(i, 2) * 0.05})`; g.fillRect(hash(i, 3) * w, hash(i, 4) * h, 10 + hash(i, 5) * 60, 6 + hash(i, 6) * 30); }
  // швы и заклёпки
  for (const y of [h * 0.22, h * 0.78]) {
    g.fillStyle = "rgba(25,28,30,0.7)"; g.fillRect(0, y - 4, w, 8);
    for (let x = 8; x < w; x += 32) { g.fillStyle = "#2b3135"; g.beginPath(); g.arc(x, y - 14, 5, 0, 7); g.fill(); g.beginPath(); g.arc(x, y + 14, 5, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.arc(x - 1.5, y - 15.5, 2, 0, 7); g.fill(); }
  }
  for (let x = 0; x < w; x += w / 8) { g.fillStyle = "rgba(25,28,30,0.6)"; g.fillRect(x - 3, h * 0.22, 6, h * 0.56); }
  streaks(g, w, h, 90, 50, "rgba(140,75,30,A)", 0.45);
  streaks(g, w, h, 50, 60, "rgba(15,15,15,A)", 0.35);
  // надпись и полоса
  g.fillStyle = "#e9b10f"; g.fillRect(0, h * 0.45, w, 26);
  g.fillStyle = "#f2f2f2"; g.font = "bold 70px sans-serif"; g.textAlign = "center";
  g.fillText("TIEFSEE · 1", w * 0.58, h * 0.4); g.fillText("TIEFSEE · 1", w * 0.08, h * 0.4);
  g.font = "bold 34px sans-serif"; g.fillStyle = "rgba(240,240,240,0.85)"; g.fillText("MAX. 1100 BAR", w * 0.58, h * 0.62);
});
// скала разреза
export const rockTex = (rep: [number, number] = [6, 3], key = "rock") => ctex(key, 512, 512, (g, w, h) => {
  g.fillStyle = "#2c2520"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { const l = hash(i, 1); g.fillStyle = `rgba(${70 + l * 60},${58 + l * 50},${48 + l * 40},${0.25 + hash(i, 2) * 0.4})`; g.beginPath(); g.ellipse(hash(i, 3) * w, hash(i, 4) * h, 2 + hash(i, 5) * 14, 2 + hash(i, 6) * 6, hash(i, 7) * 3, 0, 7); g.fill(); }
  for (let y = 0; y < h; y += 22) { g.strokeStyle = `rgba(0,0,0,${0.15 + hash(y, 9) * 0.2})`; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x < w; x += 32) g.lineTo(x, y + Math.sin(x / 40 + y) * 4); g.stroke(); }
}, rep);

// мягкое круглое пятно света (для светящихся частиц, медуз, искр)
export const glowTex = () => ctex("glow", 128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, [1, 1]);
// рябь на воде (карта нормалей, бесшовная: целые частоты)
export const rippleTex = () => ctex("ripple", 256, 256, (g, w, h) => {
  const im = g.createImageData(w, h);
  const W = [[3, 1, 0.0], [-2, 5, 1.7], [7, -3, 0.6], [-9, -6, 2.4], [13, 4, 4.1], [5, 14, 3.3]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let dx = 0, dy = 0;
    for (let i = 0; i < W.length; i++) { const [kx, ky, p] = W[i], a = 1 / (1 + i * 0.6); const c = Math.cos((2 * Math.PI * (kx * x + ky * y)) / w + p) * a; dx += c * kx; dy += c * ky; }
    const nx = -dx * 0.05, ny = -dy * 0.05, nz = 1, L = Math.hypot(nx, ny, nz);
    const o = (y * w + x) * 4; im.data[o] = (nx / L * 0.5 + 0.5) * 255; im.data[o + 1] = (ny / L * 0.5 + 0.5) * 255; im.data[o + 2] = (nz / L * 0.5 + 0.5) * 255; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}, [70, 70], false);
// вертикальный градиент толщи воды для разреза
export const waterGradTex = () => ctex("wgrad", 8, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "#2a92b4"); gr.addColorStop(0.08, "#1a6f92"); gr.addColorStop(0.35, "#0d3a5a"); gr.addColorStop(1, "#02080f");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, [1, 1]);
