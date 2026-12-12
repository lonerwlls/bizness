# SHOTS.md — "The Man Who Sold the Eiffel Tower" (21.46 s demo, 515 frames @ 24 fps, 1920x1080)

Shared brief for the three builder agents. The look is defined by
`D:\B-Documents\antigravity-brain\rover-explains-kit\ROVER_EXPLAINS_STYLE_GUIDE.md` + 52 refs in `...\rover-explains-kit\references\`,
and by the measured studies in `refs_study/part1..4` (read every "## Engine rules" section; where a study says the guide is wrong, the study wins).

## Narration (George, British storyteller; word onsets in global frames)
```
n1 In@0 Paris,@5 there@21 is@24 a@27 tower@33 made@39 of@45 seven@51 thousand@60 tons@72 of@82 iron.@87
n2 Millions@104 of@118 people@122 visit@131 it.@138
n3 Only@149 one@160 man@165 ever@177 sold@181 it.@191
n4 His@204 name@214 was@222 Victor@228 Lustig.@237
n5 He@257 did@264 not@267 own@274 the@280 tower.@283
n6 He@299 just@307 had@312 very@318 good@326 stationery.@331      (then a 0.8 s deadpan pause)
n7 So@368 how@382 does@387 a@390 man@394 sell@404 a@408 tower?@411
n8 To@431 answer@436 that,@443 we@457 have@460 to@466 leave@469 Paris.@476   (tail to 515)
```
Facts (keep everything true): Victor Lustig, con man, born 1890 in Bohemia. In 1925 in Paris he posed as a government official
(Ministry of Posts and Telegraphs), used forged official stationery, met scrap-metal dealers at the Hôtel de Crillon, and "sold" the
tower for scrap. The tower's iron weighs ~7,300 tonnes; the City of Paris owned it. He had a scar on his left cheek.

## Engine contract (do not change these files except your own)
- `engine/lib.js` (lead): guide §8 primitives + helpers (`plate`/`framePlate` caching with 64 px overscan, `drawMotes`, `contactShadow`,
  `poly`/`rrect`/`ellipse`, `mix`/`shade`/`rgba`, `pose(f)` = 12 fps quantiser, `popOvershootScale`, `easeOutExpo`, `getShakeOffset`,
  `drawCalloutArrow`, `whiteFlashAlpha`, `getBlinkState`, `text`). Read it first. If you need a new shared helper, put it in YOUR own file.
- `engine/film.js` (lead): the shot table below. Your module exports `export const shots = { <id>: { draw(ctx, lf, S), vignette } }`.
  `lf` = local frame (0-based), `S.dur` = shot length, `S.cue.<name>` = local frame of a word. `vignette` ∈ 'none'|'bright'|'standard'|'dramatic' (film.js draws it after your shot).
- Fonts already loaded via @font-face (`engine/index.html`): Montserrat (100–900), Inter 400/700, Cinzel 400/700/900,
  Playfair Display 700/900/italic 400, Libre Baskerville 700/italic 400, Caveat 400–700. Use only these.
- Deterministic: no Math.random, no Date. Seed with `mulberry32`. Camera/FX/particles move every frame (24 fps);
  character acting (arm poses, head tilts, expression swaps, mouth) changes only on even frames: use `pose(lf)`.
- Cache static layers with `plate()`/`framePlate()` — per-frame cost must stay low (whole film renders in a few minutes).
- Every moving/zooming layer has ≥ 64 px overscan; no black edges ever. No outer black outlines on anything (blueprint exception only).
- NO branding, no subtitles, no title cards, no fade to black.

## Measured corrections already in lib.js (studies beat the guide)
- Vignette modes are recalibrated (space 'none', daylight/documents 'bright', interiors & CUs 'standard', night 'dramatic').
- Callout arrow: `drawCalloutArrow(ctx, p0, p1, p2, { x: <callout x-height px> })` — thickest at the bend, flat tail, narrow triangle head.
  Callout font = **Inter 700** (Inter Bold class), lowercase, tracking ≈ −0.015em, x-height 59–91 px (font size ≈ 1.8× x-height), `#F2EDE6` / `#18161C`.
- `popOvershootScale(f)` = measured 7 f pop (visible from f0). `dollyScale(f, k)` = measured pull-back (k=1 hero → 5.27× at f≈21; k 1.2–1.3 near BG; ~32 sky).
- `whiteFlashAlpha(f)` = measured 15 f dip, hard cut on f7 (not used in this demo unless you need it).
- BG blur on close-ups: σ 0–3 px at most (never 3–8). Wide shots fully sharp.
- Characters: eyes are near-ROUND touching circles spanning 0.84–0.91 of face width, lower-lid skin arc hides bottom 30–40 %;
  creases/brows/mouths are THICK (crease ≈0.018 FW, brow ≈0.045 FW, mouth tapered crescent 0.45 FW wide, 0.04 FW thick, `#221612`).
  Sclera follows scene light (`#F6F2EE` day, `#FADEBE` warm interior, cooler/darker at night). Head 37–40 % of height, legs+shoes ≈ 32 %.
  No contact-shadow ellipses under characters by default (only a soft dark strip under soles in lamp-lit night); props get directional cast shadows.
- Read the full "## Engine rules" in each `refs_study/part*.md` for your area — they are the spec.

## Shared assets (cross-module, signatures are fixed)
- `engine/a_tower.js` → `drawTower(ctx, cx, baseY, height, { grade: 'day'|'dusk'|'night'|'globe', detail })` — **builder A owns**. Currently a stub.
- `engine/b_char.js` → `drawPerson(ctx, x, footY, heightPx, opts)` — **builder B owns**. Currently a stub. opts:
  `{ seed, skin, hair, hairStyle, top, bottom, shoes, hat: 'none'|'fedora'|'beret'|'cap', facing: 'front'|'left'|'right'|'back', mood: 'neutral'|'happy'|'surprised'|'smug'|'awe', child, lf, arm: 'down'|'point'|'wave'|'camera', shadow }`.
  B must keep these names working; A uses it for the tourist crowd. Keep the stub signature even while developing.

## Victor Lustig (character design, builder B)
Adult rig 1:2.5 head-to-height, noseless, touching warm off-white eye ovals, no neck. Slicked-back dark brown hair `#3A2A20` with a side
part and sheen arc; thin dark pencil moustache; small pale scar on his LEFT cheek (two short crossed seams, 2–4 px). Charcoal three-piece
suit (`#3B3F4A` light / `#2C2F38` shadow), white shirt, burgundy tie `#7A2230`, white pocket square, grey homburg/fedora with dark band
(hat optional per shot). Default expression: smug — horizontal half-lid eyelid slabs, small closed smile.

## Shot list (global frames; film.js has the same table)
| id | frames | builder | VO | picture |
|---|---|---|---|---|
| s1_globe | 0–51 | A | "In Paris, there is a tower made of" | Ref 01/02: deep-space master (nebula clouds, 4-pt stars, sun, moon, comet). Flat globe showing Europe/Africa. At `tower` (lf 33) a miniature 2.5D Eiffel Tower pops up out of the globe's crown (easeOutBack) with cream circular smoke puffs and a gold sunburst halo (dashed ring + rays). Slow zoom-in ~2–3 %/s. |
| s2_tower | 51–104 | A | "seven thousand tons of iron." | Daylight Paris, low angle. Low-poly flat-shaded tower (bronze-brown iron, light/shadow facet planes, X-bracing as 2–4 px internal seams), camera tilts up the lattice; far Haussmann rooftops + trees as parallax layers, sky `#9AB7D5`. At `iron` (lf 36) 4-pt white glints flick on rivets. |
| s3_crowd | 104–149 | A | "Millions of people visit it." | Ref 24/30: wide at the tower's base (two legs + arch framing the top), gravel square, 12–20 Tier-2 tourists via `drawPerson` in 2–3 depth rows with soft contact shadows, some looking up/pointing, a few walking (24 fps slide + hop-bob, poses on 2s); pigeons; slow pan. |
| s4_stamp | 149–204 | C | "Only one man ever sold it." | Ref 38: warm wood-panel office; a parchment certificate with double gold border: "CERTIFICATE OF SALE" / "THE EIFFEL TOWER" (ALL-CAPS serif), small rows "7,300 TONNES OF IRON" etc. At `sold` (lf 32) a red `#F73E3E` boxed "SOLD" stamp slams in 2 f at +5.5° with 9 dots + recoil shake. Slow push-in. |
| s5_arrive | 204–228 | B | "His name was" | 1.0 s: medium-wide, grand hotel lobby (marble `#CBC1AF`, gold trim, chandelier, emerald carpet, symmetric 1-point, ref 21/22). Lustig enters from screen-left (walk: smooth slide + hop-bob), tips his hat. Contact shadow. |
| s6_cu | 228–262 | B | "Victor Lustig." | Ref 10–13: chest-up CU of Lustig (smug), lobby BG Gaussian-blurred (CU DOF), warm key. Callout **"victor lustig"** — all-lowercase bare `#F2EDE6`, no box, curved tapered arrow to his head, present from lf 0 (0 f cut-in). One blink. Slow drift. |
| s7_owner | 262–299 | C | "He did not own the tower." | Ref 35: macro of a cream property register, "label = value" rows (upright labels, italic values, `#564E57`), e.g. `structure = Eiffel Tower`, `weight = 7,300 t`, `owner = City of Paris`, `height = 300 m`. At `own` (lf 12) red `#F14E3E` hand-drawn ellipse pops around "City of Paris" (7 f, +25.7 % at f4, small gap at the stroke end like the ref). Slow pan. |
| s8_desk | 299–331 | B | "He just had very good" | Night hotel room, green banker's lamp cone (ref 36/33), Lustig at a desk holds up a letter with an official crest toward camera, cheerful-smug; 5-finger hands. |
| s9_letter | 331–368 | C | "stationery." (+ pause) | Ref 38 macro: the forged letterhead — ornate double gold border, crest, "RÉPUBLIQUE FRANÇAISE" / "MINISTÈRE DES POSTES ET TÉLÉGRAPHES" ALL-CAPS serif, body text as ink lines, Caveat signature, gold wax seal + ribbons. Gold 4-pt glints twinkle; during the deadpan pause three green `#669756` checkmarks pop (staggered 7 f pops) beside "crest / seal / signature". |
| s10_dusk | 368–431 | B | "So how does a man sell a tower?" | Ref 29/15 purple-twilight mood: sunset gradient + plum sky, Lustig full-body small in lower-left third on a stone terrace (Trocadéro), looking up at the huge tower (`drawTower` grade 'dusk') on the right; birds; warm lamps; at `sell` he strokes his chin (pose swap). Slow zoom-in. |
| s11_pullback | 431–515 | A | "To answer that, we have to leave Paris." | Start tight on the tower standing on the globe's crown (same diorama as s1). At `that` (lf 12) 5.27× pull-back over 19 f, easeOutExpo k=3.72 (ref 47), parallax (FG faster than far). Settles on the globe in space (ref 03). ~lf 40: map pin pops — flat French tricolour flag + bare Title-Case **"Paris"** white bold sans (5–6 f easeOutCubic). At `leave` (lf 38) a yellow dotted travel arc (ref 04) draws from Paris east to a red `#F64D3B` dot in Bohemia; hold to the end. |

## Self-check before you report
Render your shots: `node tools/render.mjs stills out/<x>/f_ <frames>` (global frames, e.g. `51,70,90,103`) and tile with
`python tools/sheet.py out/<x> out/<x>_sheet.jpg 3`. LOOK at your stills next to the refs (Read tool on both) and iterate until they
match the ref style: lineless silhouettes, noseless faces with touching off-white eyes, 5-finger hands, floor shadows, motes, palette.
Check motion with dense frame ranges (e.g. `51-103/2`) for pops, holds-on-2s, and edge bleed. Use your own out/ subfolder letter
(A: out/a*, B: out/b*, C: out/c*). Python writes must pass `encoding='utf-8'`.
