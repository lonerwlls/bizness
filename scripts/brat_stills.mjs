// node scripts/brat_stills.mjs <outdir> <scale> [кадры…]  — без кадров: пишет только разметку marks.json
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path"; import { execSync } from "child_process";
const [outdir, scale, ...fr] = process.argv.slice(2), CH = process.env.CH || "1"; fs.mkdirSync(outdir, { recursive: true });
execSync("mkdir -p out/bratpub/anc && touch public/anc/brat/mix2.wav public/anc/brat/mix3.wav && rsync -a --delete public/anc/brat/ out/bratpub/anc/brat/ || (rm -rf out/bratpub/anc/brat && cp -r public/anc/brat out/bratpub/anc/brat)");
const serveUrl = await bundle({ entryPoint: path.resolve("src/brat/index.tsx"), publicDir: path.resolve("out/bratpub") });
const o = { serveUrl, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 120000, logLevel: "error" };
const composition = await selectComposition({ ...o, id: "Fin-brat" + CH }); const m = composition.props.marks;
fs.writeFileSync(`out/brat_marks${CH === "1" ? "" : CH}.json`, JSON.stringify(m)); console.log(JSON.stringify(m));
const q = fr.map((x) => (/^\d+$/.test(x) ? +x : (([k, d]) => m[k] + +(d || 0))(x.split("+"))));
const run = async (list) => { for (const f of list) { try { await renderStill({ ...o, composition, output: `${outdir}/${String(f).padStart(4, "0")}.png`, frame: Math.min(f, composition.durationInFrames - 1), scale: +scale }); } catch (e) { console.log("ERR", f, String(e).slice(0, 300)); } } };
await Promise.all([run(q.filter((_, i) => i % 2 === 0)), run(q.filter((_, i) => i % 2))]);
