# rover-explains — lineless 2.5D storybook explainer engine (pure Canvas 2D)

Built from `D:\B-Documents\antigravity-brain\rover-explains-kit\ROVER_EXPLAINS_STYLE_GUIDE.md` + its 52 references.
Four study agents measured every reference (`refs_study/part1..4`, each ends in "## Engine rules"); where the guide and the pixels disagree, the engine follows the pixels.

**Demo:** "The Man Who Sold the Eiffel Tower" (Victor Lustig), 21.46 s, 1920x1080 @ 24 fps → `out/final.mp4`.
11 shots: globe + tower pop-up, daylight tower tilt, tourist crowd, SOLD stamp certificate, hotel-lobby entrance, CU with "victor lustig" callout,
red-circled property register, desk with forged letter, letterhead with green checks, dusk terrace question, 5.27× pull-back to globe + Paris pin + travel arc.
Three builder agents wrote the shots in parallel from `SHOTS.md` (A = globe/tower/crowd, B = character rig + Lustig shots, C = documents).

## Pipeline
1. `script.json` — lines, voice (ElevenLabs `eleven_v4`, George `JBFqnCBsd6RMkjVDRZzb`, warm British storyteller), per-line `tempo`/`gap_after`, facts.
2. `python tools/vo_el.py` → `audio/lines/*.mp3` + word timings (key read from `video-creator/.env`).
3. `python tools/assemble.py` → `audio/vo.wav`, `audio/timeline.json`; prints word onsets. Cut shots on them in `engine/film.js` SHOTS.
4. `node tools/render.mjs stills out/<dir>/f_ 20,45,200` (or `a-b/step`) + `python tools/sheet.py out/<dir> out/<dir>_sheet.jpg 3`.
5. `node tools/render.mjs video out/picture.mp4` (~75 s) — also writes `out/info.json`.
6. `python tools/audio.py` → `out/mix.wav`: synthesised minimalist piano (Dm–Bb–F–C arpeggios, 84 bpm) + string pad + cello drone, wall-to-wall;
   strings dip 4 dB under the deadpan pause; frame-locked SFX (sub-boom on the name drop, stamp slam, pops, ticks, chimes, pull-back whoosh, crowd murmur);
   −14 LUFS, −1 dBTP, voice ≈ 9 dB over the bed, zero silence gaps. Edit `CUES` when shots change.
7. `ffmpeg -i out/picture.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/final.mp4`
8. QC: `ffmpeg -i out/final.mp4 -vf "fps=1,scale=480:270,tile=4x6" -frames:v 1 out/qc/sheet_01.jpg`

## Engine
- `engine/lib.js` — guide §8 primitives corrected to the studies: measured pop (`popOvershootScale`, visible from f0), perspective-dolly pull-back
  (`dollyD`/`dollyScale`, 5.27× at ~f21), cosine dip-to-white (cut on apex f7), recalibrated vignette modes, callout arrow thickest at the bend;
  plus `plate`/`framePlate` caches (64 px overscan), `drawMotes`, `pose()` (12 fps acting), colour/path helpers.
- `film.js` shot table (global frames + word cues), `main.js` font verification (`FontFace.status`), `index.html` @font-face for all fonts in `engine/fonts`
  (Inter = callout/map/spec sans, Montserrat, Cinzel, Playfair Display, Libre Baskerville, Caveat).
- A: `a_tower.js` (`drawTower`, grades day/dusk/night/globe), `a_globe.js` (space plate, orthographic globe), `a_paris.js`, `shots_a.js`.
- B: `b_char.js` (`drawPerson` Tier-2 rig with seeded variety + `drawLustig`, `drawHand`, `drawHead`), `shots_b.js`, `b_test.html/.mjs` crowd/pose tester.
- C: `c_docs.js` (documents, wallpaper, lamp, red ellipse, checks, glints), `shots_c.js`.
- `node_modules` is a junction to `magnates-doc/node_modules` (puppeteer-core). Chrome at the default Windows path.

## Where the guide is wrong (from the studies)
- Eyes are near-round touching circles spanning 0.84–0.91 of face width (not 60–72 % vertical ovals); creases/brows/mouths are ~3× thicker.
- Background blur on close-ups is σ 0–3 px (often sharp), not 3–8 px. Vignette is much gentler (daylight corners ~0.94, interiors ~0.86).
- Pull-back is a near-constant-speed perspective dolly, not easeOutExpo. Dip-to-white ramps out symmetrically (cosine), cut on the apex.
- Red circle: open ellipse with an ~18 px gap at 1–2 o'clock, visible from f0. Stamp is +6.3°, opaque, 15 px border. Checkmarks 15 px stroke.
- Starburst is 9-fold 3-layer; lightning bolts live 5 f; molten heat has 5–6 bands; LCD scanlines every 10.7 px.
- Callout font reads as Inter Bold (not Montserrat); light callouts are #F2EDE6.
