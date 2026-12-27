// node scripts/weich.mjs stills 20,70,.. | video — проба мягкой манеры
import { bundle } from "@remotion/bundler"; import { renderStill, renderMedia, selectComposition } from "@remotion/renderer"; import path from "path"; import fs from "fs"; import { execFileSync } from "child_process";
const [m, a = "24,62,112,190"] = process.argv.slice(2), o = { chromiumOptions: { gl: "swangle" }, logLevel: "error" }; fs.mkdirSync("out/weich", { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/schnitt/weich.tsx"), publicDir: path.resolve("out/schnitt/pub") }), composition = await selectComposition({ serveUrl, id: "Fin-weich", ...o });
if (m === "video") await renderMedia({ serveUrl, composition, codec: "h264", crf: 17, muted: true, concurrency: 4, outputLocation: "out/weich/v.mp4", ...o });
else { const F = a.split(","); await Promise.all(F.map((f) => renderStill({ serveUrl, composition, frame: +f, output: `out/weich/${f}.png`, ...o }))); execFileSync("ffmpeg", ["-v", "error", "-y", ...F.flatMap((f) => ["-i", `out/weich/${f}.png`]), "-filter_complex", F.map((_, i) => `[${i}]scale=960:-1[a${i}];`).join("") + F.map((_, i) => `[a${i}]`).join("") + `xstack=inputs=${F.length}:layout=${F.map((_, i) => `${(i % 2) * 960}_${Math.floor(i / 2) * 540}`).join("|")}`, "out/weich/sheet.png"]); }
process.exit(0);
