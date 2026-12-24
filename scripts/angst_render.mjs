// node scripts/angst_render.mjs <Fin-angst1> <outdir> [номера кусков через запятую | all] — рендер кусками по 450 кадров, готовые пропускает
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition, openBrowser } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const [id, dir, which = "all"] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/angst/index.tsx"), publicDir: path.resolve("out/angstpub") });
const b = { serveUrl, chromiumOptions: { gl: "swangle" }, logLevel: "error" }, composition = await selectComposition({ ...b, id }), N = composition.durationInFrames, C = 450;
fs.writeFileSync(`out/${id}_marks.json`, JSON.stringify(composition.props.marks ?? []));
for (let i = 0; i * C < N; i++) { const out = `${dir}/${id}_${String(i).padStart(3, "0")}.mp4`; if (which === "all" ? fs.existsSync(out) : !which.split(",").includes(String(i))) continue; const t = Date.now(); await renderMedia({ ...b, composition, codec: "h264", crf: 18, muted: true, concurrency: 4, frameRange: [i * C, Math.min(N, (i + 1) * C) - 1], outputLocation: dir + "/tmp.mp4" }); fs.renameSync(dir + "/tmp.mp4", out); console.log(id, i, Math.ceil(N / C), Math.round((Date.now() - t) / 1000) + "s"); }
process.exit(0);
