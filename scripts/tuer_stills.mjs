// node scripts/tuer_stills.mjs папка [масштаб] — места и герои Shorts «Tür zu!»
import { bundle } from "@remotion/bundler"; import { selectComposition, renderStill } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const [, , b, s = "0.7"] = process.argv; fs.mkdirSync(`out/neu/${b}`, { recursive: true }); const pub = path.resolve("out/neu/pub"); fs.mkdirSync(pub + "/schnitt/iglu", { recursive: true }); fs.copyFileSync("public/schnitt/iglu/korn.png", pub + "/schnitt/iglu/korn.png");
const o = { serveUrl: await bundle({ entryPoint: path.resolve("src/schnitt/tuerindex.tsx"), publicDir: pub }), chromiumOptions: { gl: "swiftshader" }, logLevel: "error" }, composition = await selectComposition({ ...o, id: "Fin-tuer" });
await Promise.all(["1_prihozhaya", "2_supermarket", "3_sauna"].map((n, i) => renderStill({ ...o, composition, frame: i * 30, output: `out/neu/${b}/${n}.jpg`, imageFormat: "jpeg", jpegQuality: 92, scale: +s }))); process.exit(0);
