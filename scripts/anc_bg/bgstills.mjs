import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer"; import path from "path";
const serveUrl = await bundle({ entryPoint: path.resolve("src/kepka/index.tsx"), publicDir: path.resolve("out/bg/pub") });
await Promise.all(["photo", "oil", "pencil", "mist"].map(async (bg) => { const inputProps = { bg }; const composition = await selectComposition({ serveUrl, id: "K-bg", inputProps }); await renderStill({ serveUrl, composition, inputProps, output: `out/bg/hero_${bg}.png`, frame: 0, logLevel: "error" }); console.log("ok", bg); }));
