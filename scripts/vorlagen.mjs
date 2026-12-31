// node scripts/vorlagen.mjs папка — образцы героев для обложек
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const D = process.argv[2]; fs.mkdirSync(D, { recursive: true });
const o = { serveUrl: await bundle({ entryPoint: path.resolve("src/schnitt/vorlagen.tsx"), publicDir: path.resolve("out/tuer/pub") }), chromiumOptions: { gl: "swiftshader" }, logLevel: "error" }, composition = await selectComposition({ ...o, id: "Fin-vorlagen" });
for (const f of [0, 1, 2, 3, 4]) await renderStill({ ...o, composition, frame: f, output: `${D}/${f}.jpg`, imageFormat: "jpeg", jpegQuality: 93 }).catch((e) => console.log(f, String(e).slice(0, 300)));
process.exit(0);
