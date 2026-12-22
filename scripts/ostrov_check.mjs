// Проверка естественности: никто не проходит сквозь мебель, стены и друг друга, камера не внутри людей/мебели, нет рывков.
globalThis.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, width: 1 }), set: () => true }) }) };
import { build } from "esbuild"; import { pathToFileURL } from "url"; import fs from "fs";
const mod = process.argv[2] ?? "film", out = `out/_ochk_${mod}.mjs`; fs.mkdirSync("out", { recursive: true });
await build({ entryPoints: [`src/ostrov/${mod}.tsx`], bundle: true, format: "esm", platform: "node", packages: "external", outfile: out, logLevel: "error" });
const mm = await import(pathToFileURL(out)), SHOTS = mm.SHOTS ?? Object.values(mm).find(Array.isArray); const { camAt } = await (async () => { await build({ entryPoints: ["src/whatif/kit.tsx"], bundle: true, format: "esm", platform: "node", packages: "external", outfile: `out/_okit_${mod}.mjs`, logLevel: "error" }); return import(pathToFileURL(`out/_okit_${mod}.mjs`)); })();
const R = 0.36, bad = new Map(); const add = (k, t, v) => { const b = bad.get(k); if (!b) bad.set(k, [t, t, v]); else { b[1] = t; b[2] = Math.min(b[2], v); } };
const boxD = (x, z, b) => Math.hypot(Math.max(b[0] - x, 0, x - b[1]), Math.max(b[2] - z, 0, z - b[3]));
SHOTS.forEach((s, i) => { let prev = null; for (let t = Math.max(0, s.a - 0.15); t < s.b + 0.15; t += 1 / 30) {
  const as = s.world(t).actors.filter((a) => !a.y && !a.lay), c = camAt(s.keys, t);
  as.forEach((a, j) => { for (const b of s.obst) { const d = boxD(...a.m.p, b); if (d < R) add(`кадр ${i + 1}: ${a.id} сквозь [${b}]`, t, d); }
    as.slice(j + 1).forEach((b) => { const d = Math.hypot(a.m.p[0] - b.m.p[0], a.m.p[1] - b.m.p[1]); if (d < 0.74) add(`кадр ${i + 1}: ${a.id} сквозь ${b.id}`, t, d); });
    const dc = Math.hypot(a.m.p[0] - c.p[0], a.m.p[1] - c.p[2]); if (dc < 0.75 && c.p[1] < 1.75) add(`кадр ${i + 1}: камера вплотную к ${a.id}`, t, dc);
    const q = prev?.find((x) => x.id === a.id); if (q) { const v = Math.hypot(q.m.p[0] - a.m.p[0], q.m.p[1] - a.m.p[1]) * 30, w = Math.abs(Math.atan2(Math.sin(a.m.ry - q.m.ry), Math.cos(a.m.ry - q.m.ry))) * 30; if (v > 8) add(`кадр ${i + 1}: ${a.id} рывок`, t, v); if (w > 9) add(`кадр ${i + 1}: ${a.id} резкий поворот`, t, w); } });
  for (const b of s.obst) if (c.p[1] < b[4] + 0.05 && boxD(c.p[0], c.p[2], b) < 0.06) add(`кадр ${i + 1}: камера в [${b}]`, t, 0);
  prev = as; } });
for (const [k, v] of bad) console.log(k, `${v[0].toFixed(1)}–${v[1].toFixed(1)}с, мин/знач ${v[2].toFixed(2)}`); console.log(bad.size ? `Проблем: ${bad.size}` : "Чисто");
