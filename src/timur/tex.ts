// Нарисованные текстуры (canvas) для роликов с Тимуром: обои, ковёр, плед, паркет, окна панельки, экраны телефона.
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();
const mk = (key: string, w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  if (cache.has(key)) return cache.get(key)!;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  cache.set(key, t); return t;
};
// детерминированный шум
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const wallpaper = (rep: [number, number]) => mk("wall" + rep, 256, 256, (x) => {
  x.fillStyle = "#8f9a8c"; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = "rgba(60,70,58,0.35)"; x.lineWidth = 4;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const cx = 64 + i * 128, cy = 64 + j * 128;
    x.beginPath(); x.moveTo(cx, cy - 46); x.lineTo(cx + 34, cy); x.lineTo(cx, cy + 46); x.lineTo(cx - 34, cy); x.closePath(); x.stroke();
    x.fillStyle = "rgba(240,230,200,0.18)"; x.beginPath(); x.arc(cx, cy, 10, 0, Math.PI * 2); x.fill();
  }
  x.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 256; i += 16) x.fillRect(i, 0, 3, 256);
}, rep);

export const carpet = () => mk("carpet", 512, 384, (x) => {
  x.fillStyle = "#7e1f22"; x.fillRect(0, 0, 512, 384);
  x.strokeStyle = "#2d1a3a"; x.lineWidth = 22; x.strokeRect(14, 14, 484, 356);
  x.strokeStyle = "#d8b061"; x.lineWidth = 5; x.strokeRect(30, 30, 452, 324);
  const dia = (cx: number, cy: number, r: number, c: string) => { x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r * 0.8, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r * 0.8, cy); x.closePath(); x.fill(); };
  dia(256, 192, 120, "#2d1a3a"); dia(256, 192, 92, "#b8423a"); dia(256, 192, 60, "#d8b061"); dia(256, 192, 34, "#2d1a3a");
  for (const [cx, cy] of [[90, 90], [422, 90], [90, 294], [422, 294]]) { dia(cx, cy, 40, "#d8b061"); dia(cx, cy, 22, "#2d1a3a"); }
  for (let i = 0; i < 1200; i++) { x.fillStyle = `rgba(0,0,0,${rnd(i) * 0.12})`; x.fillRect(rnd(i + 3) * 512, rnd(i + 7) * 384, 3, 3); }
});

export const plaid = () => mk("plaid", 256, 256, (x) => {
  x.fillStyle = "#3e5a86"; x.fillRect(0, 0, 256, 256);
  x.fillStyle = "rgba(220,170,80,0.55)"; for (let i = 0; i < 256; i += 64) { x.fillRect(i + 20, 0, 18, 256); x.fillRect(0, i + 20, 256, 18); }
  x.fillStyle = "rgba(20,25,45,0.45)"; for (let i = 0; i < 256; i += 64) { x.fillRect(i + 46, 0, 8, 256); x.fillRect(0, i + 46, 256, 8); }
  for (let i = 0; i < 2000; i++) { x.fillStyle = `rgba(255,255,255,${rnd(i) * 0.06})`; x.fillRect(rnd(i + 1) * 256, rnd(i + 2) * 256, 2, 2); }
}, [2, 2]);

export const parquet = (rep: [number, number]) => mk("parq" + rep, 512, 512, (x) => {
  for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) {
    const off = (i % 2) * 64, y = i * 32, sx = j * 128 + off - 64;
    x.fillStyle = `hsl(28, 40%, ${30 + rnd(i * 9 + j) * 8}%)`; x.fillRect(sx, y, 128, 32); x.fillRect(sx + 512, y, 128, 32);
    x.strokeStyle = "rgba(20,10,5,0.5)"; x.lineWidth = 2; x.strokeRect(sx, y, 128, 32);
    x.strokeStyle = "rgba(255,220,180,0.06)"; x.beginPath(); x.moveTo(sx + 4, y + 12); x.bezierCurveTo(sx + 40, y + 8, sx + 80, y + 20, sx + 124, y + 14); x.stroke();
  }
}, rep);

export const tile = (rep: [number, number]) => mk("tile" + rep, 128, 128, (x) => {
  x.fillStyle = "#c9c1a8"; x.fillRect(0, 0, 128, 128);
  x.fillStyle = "#b98a5a"; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64);
  x.strokeStyle = "rgba(40,30,20,0.4)"; x.lineWidth = 2; x.strokeRect(0, 0, 64, 64); x.strokeRect(64, 64, 64, 64);
}, rep);

// фасад панельки: окна, часть горит тёплым, окно Тимура — холодный свет телефона
export const facade = (cols: number, rows: number, seed: number, special?: [number, number]) => mk(`fac${cols}_${rows}_${seed}`, cols * 64, rows * 64, (x) => {
  x.fillStyle = "#59606c"; x.fillRect(0, 0, cols * 64, rows * 64);
  for (let r = 0; r < rows; r++) {
    x.fillStyle = "rgba(0,0,0,0.12)"; x.fillRect(0, r * 64 + 60, cols * 64, 4);
    for (let c = 0; c < cols; c++) {
      const v = rnd(seed * 100 + r * 31 + c);
      const sp = special && special[0] === c && special[1] === rows - 1 - r;
      x.fillStyle = sp ? "#8fb6e8" : v < 0.12 ? "#f0b25e" : v < 0.16 ? "#d98d4a" : "#1c222d";
      x.fillRect(c * 64 + 14, r * 64 + 14, 36, 36);
      x.fillStyle = "rgba(0,0,0,0.5)"; x.fillRect(c * 64 + 31, r * 64 + 14, 2, 36);
      if (c % 3 === 1) { x.fillStyle = "#4b515c"; x.fillRect(c * 64 + 8, r * 64 + 44, 48, 14); }
    }
  }
});
export const facadeEmissive = (cols: number, rows: number, seed: number, special?: [number, number]) => mk(`face${cols}_${rows}_${seed}`, cols * 64, rows * 64, (x) => {
  x.fillStyle = "#000"; x.fillRect(0, 0, cols * 64, rows * 64);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = rnd(seed * 100 + r * 31 + c);
    const sp = special && special[0] === c && special[1] === rows - 1 - r;
    if (sp) { x.fillStyle = "#6f9ad8"; x.fillRect(c * 64 + 14, r * 64 + 14, 36, 36); }
    else if (v < 0.16) { x.fillStyle = v < 0.12 ? "#f0a24e" : "#b86a30"; x.fillRect(c * 64 + 14, r * 64 + 14, 36, 36); }
  }
});

export const snowGround = () => mk("snow", 256, 256, (x) => {
  x.fillStyle = "#9aa6b8"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(255,255,255,${rnd(i) * 0.25})`; x.beginPath(); x.arc(rnd(i + 1) * 256, rnd(i + 2) * 256, rnd(i + 3) * 3, 0, 7); x.fill(); }
}, [12, 12]);

export const softDot = () => mk("dot", 64, 64, (x) => {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
});

// размытый силуэт человека (тень на стене)
export const silhouette = () => mk("sil", 256, 512, (x) => {
  x.filter = "blur(10px)"; x.fillStyle = "#000";
  x.beginPath(); x.ellipse(128, 90, 40, 52, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(50, 512); x.lineTo(56, 220); x.quadraticCurveTo(70, 160, 128, 152); x.quadraticCurveTo(186, 160, 200, 220); x.lineTo(206, 512); x.closePath(); x.fill();
  // длинные руки вдоль тела
  x.fillRect(30, 220, 24, 230); x.fillRect(202, 220, 24, 230);
});
