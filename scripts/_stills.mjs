import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve(`src/${process.env.ENTRY || "garage"}/index.tsx`) });
const comp = await selectComposition({ serveUrl, id: process.env.COMP || "Garage-full" });
for (const f of frames) {
  await renderStill({ composition: comp, serveUrl, output: `${process.env.OD || "out/gs"}/f${String(f).padStart(4, "0")}.jpg`, frame: f, imageFormat: "jpeg", scale: 0.4 });
}
console.log("ok");
