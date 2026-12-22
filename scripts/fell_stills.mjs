// node scripts/fell_stills.mjs <outdir> <scale> Fin-deer:0,5,10 Fin-crawl:3,…
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition, openBrowser } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const [dir, scale, ...a] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync("out/empty", { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/fell/index.tsx"), publicDir: path.resolve(process.env.PUB || "out/empty") }), o = { serveUrl, puppeteerInstance: await openBrowser("chrome"), logLevel: "error" }, jobs = [];
for (const q of a) { const [id, fr] = q.split(":"), composition = await selectComposition({ ...o, id }); for (const f of fr.split(",")) jobs.push([id, composition, +f]); }
await Promise.all([0, 1, 2].map(async (w) => { for (let i = w; i < jobs.length; i += 3) { const [id, composition, frame] = jobs[i]; try { await renderStill({ ...o, composition, frame, scale: +scale, output: `${dir}/${id}_${String(frame).padStart(4, "0")}.png` }); } catch (e) { console.log("ERR", id, frame, String(e).slice(0, 300)); } } })); process.exit(0);
