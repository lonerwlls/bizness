// node scripts/helden11.mjs папка [масштаб]
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const D = process.argv[2], scale = +(process.argv[3] ?? 0.6); fs.mkdirSync(D, { recursive: true });
const o = { serveUrl: await bundle({ entryPoint: path.resolve("src/schnitt/helden11index.tsx"), publicDir: path.resolve("out/tuer/pub") }), chromiumOptions: { gl: "swiftshader" }, logLevel: "error" }, composition = await selectComposition({ ...o, id: "Fin-helden11" });
await Promise.all([0, 1].map((f) => renderStill({ ...o, composition, frame: f, output: `${D}/${f}.jpg`, imageFormat: "jpeg", jpegQuality: 92, scale })));
process.exit(0);
