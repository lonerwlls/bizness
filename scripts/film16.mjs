// длинные фильмы 16:9: node scripts/film16.mjs Fin-luft stills 1,2,3 папка | video ОТ ДО имя
import { bundle } from "@remotion/bundler"; import { renderMedia, renderStill, selectComposition } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const [, , id, m, a, b, n] = process.argv, D = `out/film16/${id}`; fs.mkdirSync(D + "/v", { recursive: true }); if (m === "stills") fs.mkdirSync(`${D}/${b}`, { recursive: true });
const pub = path.resolve("out/tuer/pub"); const o = { serveUrl: await bundle({ entryPoint: path.resolve(process.env.QUELLE || "src", "schnitt/film16index.tsx"), publicDir: pub }), chromiumOptions: { gl: "swiftshader" }, logLevel: "error" }, composition = await selectComposition({ ...o, id });
if (m === "stills") await Promise.all([0, 1, 2, 3].map(async (w) => { for (const [i, t] of a.split(",").entries()) if (i % 4 === w) await renderStill({ ...o, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(+t * 30)), output: `${D}/${b}/${(+t).toFixed(2).padStart(6, "0")}.jpg`, imageFormat: "jpeg", scale: 0.4 }); }));
else await renderMedia({ ...o, composition, codec: "h264", crf: 16, muted: true, concurrency: 4, frameRange: [+a, Math.min(+b, composition.durationInFrames - 1)], outputLocation: `${D}/v/${n}.mp4` });
process.exit(0);
