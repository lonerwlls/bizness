// node scripts/tuer.mjs stills 1,2,3 папка | video ОТ ДО имя (кадры) — Shorts «Tür zu!»
import { bundle } from "@remotion/bundler"; import { selectComposition, renderStill, renderMedia } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const [, , m, a, b, n] = process.argv; fs.mkdirSync("out/tuer/v", { recursive: true }); if (m === "stills") fs.mkdirSync(`out/tuer/${b}`, { recursive: true });
const pub = path.resolve("out/tuer/pub"); fs.mkdirSync(pub + "/schnitt/iglu", { recursive: true }); fs.copyFileSync("public/schnitt/iglu/korn.png", pub + "/schnitt/iglu/korn.png");
fs.copyFileSync("public/towers/fonts/Montserrat-latin.woff2", pub + "/mo.woff2");
const o = { serveUrl: await bundle({ entryPoint: path.resolve("src/schnitt/tuerfilmindex.tsx"), publicDir: pub }), chromiumOptions: { gl: "swiftshader" }, logLevel: "error" }, composition = await selectComposition({ ...o, id: "Fin-tuerfilm" });
if (m === "stills") await Promise.all([0, 1, 2, 3].map(async (w) => { for (const [i, t] of a.split(",").entries()) if (i % 4 === w) await renderStill({ ...o, composition, frame: Math.round(+t * 30), output: `out/tuer/${b}/${t.padStart(5, "0")}.jpg`, imageFormat: "jpeg", scale: 0.4 }); }));
else await renderMedia({ ...o, composition, codec: "h264", crf: 16, muted: true, concurrency: 2, frameRange: [+a, Math.min(+b, composition.durationInFrames - 1)], outputLocation: `out/tuer/v/${n}.mp4` });
process.exit(0);
