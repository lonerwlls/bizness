// слова с временем: node scripts/worte.mjs tuer
import fs from "fs"; const s = fs.readFileSync(`src/schnitt/${process.argv[2]}_voice.ts`, "utf8"); console.log(JSON.parse(s.match(/= (\{.*\})/s)[1]).words.map((w) => w.t.toFixed(2) + " " + w.w).join(" | "));
