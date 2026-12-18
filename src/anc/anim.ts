// Плавная анимация: эмоции и позы смешиваются, ничего не переключается скачком.
export const ss = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
export const eio = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// гладкий «шум» из синусов — для живых мелких движений
export const noise = (t: number, seed = 0) => (Math.sin(t * 0.9 + seed * 1.7) * 0.5 + Math.sin(t * 2.3 + seed * 3.1) * 0.3 + Math.sin(t * 5.1 + seed * 0.7) * 0.2);

// Параметры лица (все непрерывные)
export type FaceP = {
  open: number;    // раскрытие глаз 0..1.2
  big: number;     // 0 — глаза-точки, 1 — большие белые глаза
  arc: number;     // 0..1 глаза-дуги «^^» (смех)
  browY: number;   // подъём бровей (-1 нахмурен .. 1 удивлён)
  browA: number;   // наклон: + злость (внутрь вниз), - грусть/страх
  browV: number;   // видимость бровей 0..1
  curve: number;   // рот: -1 грусть .. 1 улыбка
  mOpen: number;   // открытость рта 0..1
  mW: number;      // ширина рта
  wavy: number;    // дрожащий рот (страх) 0..1
};
export const FACES: Record<string, FaceP> = {
  neutral: { open: 1, big: 0, arc: 0, browY: 0, browA: 0, browV: 0.25, curve: 0.25, mOpen: 0, mW: 10, wavy: 0 },
  happy:   { open: 0.95, big: 0, arc: 0, browY: 0.25, browA: 0, browV: 0.3, curve: 1, mOpen: 0.05, mW: 16, wavy: 0 },
  laugh:   { open: 0.9, big: 0, arc: 1, browY: 0.4, browA: 0, browV: 0.4, curve: 1, mOpen: 0.85, mW: 20, wavy: 0 },
  shock:   { open: 1.15, big: 1, arc: 0, browY: 1, browA: 0, browV: 1, curve: 0, mOpen: 0.75, mW: 9, wavy: 0 },
  scared:  { open: 1.1, big: 1, arc: 0, browY: 0.6, browA: -0.8, browV: 1, curve: -0.3, mOpen: 0.1, mW: 16, wavy: 1 },
  sad:     { open: 0.8, big: 0, arc: 0, browY: 0.1, browA: -0.9, browV: 1, curve: -0.9, mOpen: 0, mW: 13, wavy: 0 },
  angry:   { open: 0.85, big: 0, arc: 0, browY: -0.6, browA: 1, browV: 1, curve: -0.35, mOpen: 0.05, mW: 14, wavy: 0 },
  think:   { open: 0.9, big: 0, arc: 0, browY: 0.3, browA: -0.3, browV: 0.9, curve: -0.1, mOpen: 0, mW: 9, wavy: 0 },
  tired:   { open: 0.45, big: 0, arc: 0, browY: -0.2, browA: -0.2, browV: 0.6, curve: -0.2, mOpen: 0, mW: 11, wavy: 0 },
  sleep:   { open: 0, big: 0, arc: 0, browY: -0.1, browA: 0, browV: 0.2, curve: 0, mOpen: 0.25, mW: 5, wavy: 0 },
  chew:    { open: 0.95, big: 0, arc: 0, browY: 0.1, browA: 0, browV: 0.3, curve: 0.4, mOpen: 0.3, mW: 11, wavy: 0 },
};
export const mixFace = (a: FaceP, b: FaceP, t: number): FaceP => {
  const o: any = {}; for (const k of Object.keys(a)) o[k] = lerp((a as any)[k], (b as any)[k], t); return o;
};
// Лента эмоций: [[кадр, эмоция], ...]; переход длится dur кадров, с плавным разгоном и торможением
export const faceAt = (f: number, keys: [number, string][], dur = 12): FaceP => {
  let cur = FACES[keys[0][1]];
  for (let i = 1; i < keys.length; i++) {
    const [k, e] = keys[i];
    if (f < k) break;
    cur = mixFace(cur, FACES[e], eio((f - k) / dur));
  }
  return cur;
};
// Лента чисел (позы): [[кадр, значение], ...] — плавно между ключами
export const valAt = (f: number, keys: [number, number][], dur = 14) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [k, x] = keys[i]; if (f < k) break; v = lerp(v, x, eio((f - k) / dur)); }
  return v;
};
// Моргание: плавное прикрытие век, интервалы разные (по зерну)
export const blinkAt = (f: number, seed = 0) => {
  let t = 20 + (seed * 37) % 50;
  for (let i = 0; i < 400 && t <= f + 10; i++) {
    const d = f - t;
    if (d >= -1 && d < 8) return Math.sin(Math.min(1, Math.max(0, (d + 1) / 8)) * Math.PI);
    t += 70 + ((i * 53 + seed * 29) % 90);
  }
  return 0;
};
