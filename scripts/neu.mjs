// node scripts/neu.mjs stills 1,2,3 папка | video ОТ ДО имя — проба нового визуала
import { bundle } from "@remotion/bundler"; import { selectComposition, renderStill, renderMedia } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const [, , m, a, b, n] = process.argv; if (m === "stills") fs.mkdirSync(`out/neu/${b}`, { recursive: true });
const pub = path.resolve("out/neu/pub"); fs.mkdirSync(pub + "/schnitt/iglu", { recursive: true }); fs.copyFileSync("public/schnitt/iglu/korn.png", pub + "/schnitt/iglu/korn.png");
const o = { serveUrl: await bundle({ entryPoint: path.resolve("src/schnitt/neuindex.tsx"), publicDir: pub }), chromiumOptions: { gl: "swiftshader" }, logLevel: "error" }, composition = await selectComposition({ ...o, id: "Fin-neu" });
if (m === "stills") await Promise.all([0, 1, 2, 3].map(async (w) => { for (const [i, t] of a.split(",").entries()) if (i % 4 === w) await renderStill({ ...o, composition, frame: Math.round(+t * 30), output: `out/neu/${b}/${t.padStart(5, "0")}.jpg`, imageFormat: "jpeg", scale: 0.5 }); }));
else await renderMedia({ ...o, composition, codec: "h264", crf: 16, muted: true, concurrency: 4, frameRange: [+a, +b], outputLocation: `out/neu/${n}.mp4` });
process.exit(0);
