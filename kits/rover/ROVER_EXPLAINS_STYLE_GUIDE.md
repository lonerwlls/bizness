# Rover Explains Lineless 2.5D Diorama & Storybook Explainer — 1:1 Code Replication Specification

> **Drop-in instruction file for Claude.** When given this file, the accompanying `references/` folder (52 reference frames & timing strips extracted across `00:00–12:00` of *The ENTIRE History Of DOCTOR DOOM* by Rover Explains), plus a **Topic** and **Target Duration**, write the 3rd-person deadpan storybook script, generate audio, and render a finished `1920x1080 @ 24fps` lineless 2D/2.5D flat-vector storytelling MP4 replicating this exact visual, dual-cadence animation, and editorial style using **100% pure deterministic code** (SVG / HTML5 Canvas 2D or Three.js flat-shaded low-poly sets — zero stock photos, zero film grain, zero black outer outlines).
>
> **CRITICAL OVERRIDE — ZERO CHANNEL BRANDING, ZERO CTAs & ZERO HARDCODED IP:** Strictly exclude all `Rover Explains` / `@roverexplainsthings` / `@roverexplains` text, watermarks, mascot bugs, and any subscribe/like/sponsor/membership CTA cards or spoken plugs (the source itself has **zero** watermarks and **zero** spoken CTAs across `00:00–12:00` and through its `23:55` ending). Never hardcode Doctor Doom, Latveria, Reed Richards, Fantastic Four, Silver Surfer, or Marvel IP into reusable templates — adapt every protagonist, palace, globe pin, schematic, news broadcast, and chapter arc dynamically to the user's **Topic** and **Target Duration**.

---

## 1. Execution Protocol (Topic + Duration → Finished MP4)

When the user supplies `TOPIC` and `DURATION` (e.g. `"The Entire History of Genghis Khan", 8 minutes` or `"The Rise and Fall of Nikola Tesla", 6 minutes`), execute these 5 phases in strict order:

1. **Inspect References First**: Read the relevant PNGs and timing strips in `./references/` before writing any character rig, environment, map, blueprint, or animation code. Never guess proportions, hex palettes, or cadence from memory.
2. **Write the 3rd-Person Storybook Script (Section 2)**:
   - Target word budget: **`190–196 WPM`** (`target_words = round(duration_minutes * 193)`). Mean **`9.2`** / median **`8.0`** words per sentence (hard cap `<= 24w`), alternating `12–20w` setups with `2–4w` deadpan hammer verdicts (`~12–15%`).
   - Structure: **In-Medias-Res Present-Tense Paradox Hook (`4.5–6%`, `~25–35s`)** starting at the subject's peak (`01`, `02`) → **5 chronological past-tense narrative acts** (`~95s` chapters, zero black-screen title cards!) → **bookend present-tense finale** answering the Hook's riddle.
3. **Generate Audio & Word-Level Timestamps First**:
   - Synthesize a warm, close-mic, unflappable **male baritone** (`F0 ≈ 110–130 Hz`, calm Commonwealth/neutral deadpan delivery, zero yelling) at `~193 WPM` over a **continuous wall-to-wall minimalist piano + warm strings bed** (zero dead silence).
   - Extract word timestamps so every hard cut (`~1.71s` median), `0f` character callout, `7f` red-circle emphasis, `2f` stamp slam, and sub-bass boom locks precisely to narration.
4. **Build Deterministic Pure-Code Dual-Cadence Engine**:
   - **Recommended Stack**: **HTML5 Canvas 2D / SVG** (or **Three.js flat-shaded low-poly sets + 2D vector character planes**) + **Remotion or Puppeteer** deterministic frame stepping (`1920x1080 @ 24.0 fps`, `window.__renderFrame(frame)`) piped to **FFmpeg** (`libx264 -crf 16 -pix_fmt yuv420p -r 24`).
   - **Dual-Cadence Rule**: Drive camera drift, 2.5D parallax, particles, glows, and transitions smoothly at **`24.0 fps` (on 1s)** while stepping internal character puppet poses (arms, hands, tilts, expression swaps) strictly on **`12.0 fps` (on 2s: `Math.floor(frame / 2) * 2`)** (`48`).
   - **Zero `Math.random()`**: Seed all snow/dust motes, starfields, sparkles, and shake offsets via `mulberry32(seed)` indexed by `frame`.
5. **Mandatory Self-Audit Before Delivery**:
   - Extract a `1fps` contact sheet (`ffmpeg -i out.mp4 -vf "fps=1,scale=480:270,tile=4x5" sheet_%02d.jpg`), inspect every tile side-by-side against `./references/`, and verify zero black outer outlines, zero noses, zero dark oval vignettes on daylight shots, loaded `@font-face` fonts, and zero edge-bleed bars during camera drift/shake before delivering.

---

## 2. Exact Script, Pacing & Storytelling Formula (Studied 1:1 from Audio)

### Narrative Voice & Syntax Rules (`2,310` words / `250` sentences across `00:00–12:00`)
- **POV & Tense**: **Strict 3rd-person omniscient storybook chronicler** (`12.7%` 3rd-person pronouns; **ZERO** `"I"`, **ZERO** `"you are born..."`). Use `"we"` **ONLY ONCE** at the Hook→Act 1 rewind bridge (*"To answer that, we have to leave the throne..."*). Use **present tense** strictly in the opening Paradox Hook, timeless status-quo beats, and closing callback; use **simple past tense** across all chronological chapters.
- **Unflappable Deadpan Tone**: `0.0%` exclamation marks, max `1` central mystery question closing the Hook (`0.8%` total questions). Deliver tragedies, cosmic feats, and dry jokes in the exact same calm baritone with concrete Anglo-Saxon fairy-tale phrasing (*"born in a tent"*, *"climbed into the mountains"*) — zero hype, zero jargon, zero publication years/trivia.
- **Signature Rhetorical Moves (Verbatim Cadence Anchors)**:
  1. *Symmetrical Fable Antithesis*: *"Kings are usually born in castles. Victor von Doom was born in a tent."*
  2. *Setup (`12–20w`) → Short-Punch Hammer (`2–4w`)*: *"He could have checked the numbers, or he could throw Reed out of the room. **He threw Reed out of the room.**"* / *"The Beyonder nearly tore him apart. **The machine worked.**"*
  3. *Deadpan Irony / Dry Deflation*: *"All he asks in return is that everybody does exactly what he says forever."* / *"His first plan involved a time machine and some pirate treasure. It went about as well as it sounds."*
  4. *Running Psychological Callback*: Establish a core flaw once, then echo it minutes later (*"He thought carefully about what had gone wrong, and he reached a single conclusion. It was Reed Richards' fault. This time, to be fair, it sort of was."*).
  5. *Sequential `"Therefore / But"` Spine*: Drive momentum via simple causal starters (`He`, `So`, `Then`, `But`, `They`) + escalating anaphora (*"every land, every sea, every star in the sky"*).

### 6-Part Scalable Macro Structure (`33.25 cuts/min` overall, median shot `1.71s`)
1. **In-Medias-Res Paradox Hook (`4.5–6%`, `~25–35s`, `~36 cuts/min`, `~202 WPM`)**: Mythic still-life (`01`, `02`, `21`) → `5w` blunt name drop + sub-boom (`09`) → cosmic scale proof (`07`, `08`, `24`) → glaring central contradiction (`14`) → `1` driving mystery question → `5.27×` world pull-out rewind bridge (`47`) into Act 1.
2. **Act 1 — Humble Origin, Contrast & Founding Wound (`18–20%`, `~28 cuts/min`, `~2.0s` med)**: Origin camp/globe pin (`03`, `23`), contrasting mentors (`10`, `11`), tragic escalation (`41`), founding vow.
3. **Act 2 — Rival, Fatal Flaw & Transformation (`18–22%`, `~28–32 cuts/min`)**: Departure travel (`25`), rival introduction (`12`, `26`, `27`, `34`), rejected correction (`35`, `36`, `51`), catastrophe (`42`), exile & forging (`04`, `28`, `37`, `43`, `50`).
4. **Act 3 — Domain & Deadpan World-Building Breather (`10–12%`, `~32 cuts/min`)**: Name joke (`38`), benevolent tyranny & infrastructure (`22`, `32`), comedic pacing reset.
5. **Act 4 — Escalating Obsession, Hubris & Reversal (`30–35%`, peaking **`42.5 cuts/min`**, `1.42s` med)**: News/rivalry beats (`39`, `40`, `44`), absurd schemes (`17`, `29`, `30`), cosmic heist (`05`, `18`, `19`, `20`), loss & dystopian reversal (`31`).
6. **Act 5 — Climactic Peak & Bookend Callback (`12–15%`, `35 cuts/min`, `1.58s` med)**: Hypothetical dream (`45`), mythic arena (`06`), climactic showcase (`46`, `52`), rapid anaphoric life recap answering the Hook's riddle.

---

## 3. Visual Architecture, Character Anatomy & All 6 Material Shaders

### Hybrid Pipeline Architecture
Composite **lineless 2D flat-vector character cutouts** upright inside **2.5D/3D low-poly flat-shaded dioramas** (faceted props, beveled furniture, soft AO contact shadows, directional floor shadows — **ZERO photo/wood/stone textures**) alongside **Kurzgesagt-adjacent pure-2D vector cutaways** (`01`, `07`, `08`, `45`).

### Unified Lineless Character System (Measured at `1920x1080`)
- **STRICT `0px` Outer Silhouette Rule**: Characters, hair, garments, buildings, and clouds have **ZERO black outer outlines**. Separate overlapping forms via value/hue contrast + soft layer drop shadows (`8–18px` blur, `20–30%` black) + grounded floor contact ellipses (`rgba(20,18,15,0.22–0.30)`).
- **Proportions (One Cohesive Stylized Scale — Never Mix Realistic `1:7` Adults!)**:
  - **Adults (`15`, `16`, `24`)**: **`1 : 2.3–2.7`** head-to-height ratio (head = `36–42%` height, tapered trapezoid torso `~32%`, stubby cylinder legs `~24%`, flat half-oval shoes). **ZERO visible neck** (chin sits directly on collar).
  - **Children / Scaled Mini-Rigs (`13`, `15`, `40`)**: **`1 : 2.0–2.3`** ratio scaled to **`62–70%`** of adult height; babies = tiny round head in white teardrop swaddle.
- **Noseless Signature Face & Eye Engine (`10`–`14`)**:
  - **ZERO NOSES** on all humanoids (only armored metal masks carry a geometric trapezoidal nose bridge `09`).
  - **Touching Oversized White Ovals**: Two vertical-oval scleras (`#F0EBE4` warm off-white, NEVER harsh `#FFFFFF`) kissing at the midline (`60–72%` of face width), flat colored iris (`#6B4423` brown / `#3A7BBF` blue / `#718F57` sage) + centered `#1A1614` pupil + **single crisp `#FFFFFF` catchlight dot locked at 10–11 o'clock**.
  - **Eyelid Slabs (80% of Acting)**: Solid skin-tone polygons slicing across sclera with a **`2–4px` darker-flesh crease** (horizontal = deadpan/smug `10`; inward V = fury `16`; outer-drooping = sorrow `13`, `14`). Floating tapered brow bars (`12–20px` thick in CU).
  - **Mouths (`4` Clean Vector Swaps)**: Curved `#171413` arc (`5–7px` CU `10`, `12`); dark maroon `#3B1A19` open oval; wide `#F4F2EE` toothy grin w/ `3px` tooth grid (`39`); clenched gritted-teeth rectangle w/ vertical + horizontal dividers (`16`, `46`).
  - **5-Fingered Hands (`13`, `15`)**: Distinct thumb + 4 stubby rounded fingers (`0px` outer stroke) + `2–4px` darker-skin inner palm crease.
- **Internal Linework Only (`2–4px`)**: Darker local-hue seams for clothing folds, cuff lines, armor joints, ear C-creases, hair sheen arcs, and stubble (`2–4px`).

### All 6 Character Material Shaders (`16`–`20`, `41`)
| Material Shader | Exact Code Construction | Reference |
|---|---|---|
| **1. Flat Human & Tier-2 Crowd** | Flat skin (`#E5B796` / `#CF9B77` cool / `#F0B17D` warm), `12–15%` darker chin crescent + side clothing shadow band; Tier-2 townsfolk (`24`, `30`) reuse simplified flat-human rigs, while distant parade crowds (`39`) & sentry bots (`31`) simplify to blocky silhouettes / visor slits. | `12`, `13`, `16`, `24`, `30`, `31`, `39` |
| **2. Matte Metallic Armor & Cloth** | Brushed flat steel (`#9EA4AA` / `#B2B3B6`) w/ `2px` corner rivets, dark recessed visor slits w/ `#F5F3DF` pinpoint pupils (vs `#CDEBEF` full slit glow on drones `32`), 3-value cloth folds (`#347C3C` / `#255B2C` / `#0D3816`). | `09`, `16`, `22`, `32` |
| **3. Voronoi-Cracked Rock Creature** | Blocky `1.25×` wide silhouette (`#D98234` / `#EC903D`) overlaid with **`3–4px` dark brown `#4B2411` internal Voronoi crack lines** — still `0px` lineless outer contour! | `17` |
| **4. Hard-Edged Faceted Chrome** | **ZERO blurry metallic gradients!** Stack crisp polygonal bands: steel-blue base (`#8CA4BC`), razor-sharp deep navy right shadow wedge (`#14243C`, ~28% width), pure `#FFFFFF` highlight ribbons + 4-pt star glint. | `18` |
| **5. Depowered Flat Matte Gray** | Strip ALL specular ribbons and shadow wedges down to **100% flat matte `#949AA2`** with exhausted half-lidded eyes to signal instant power drain. | `19` |
| **6. Colossal Boss & Hellfire Silhouette** | Frame-filling `1080px` faceted geometric armor (`#BA8EE1`/`#8056B2`/`#3A3065` + glowing `#D2E8FB` core `20`) OR faceted charcoal silhouette (`#210A07`) w/ additive glowing `#FFF08A` eyes/teeth (`41`). | `20`, `41` |

---

## 4. Dual-Cadence Motion, Camera Physics & Transition Grammar (`24.0 fps`)

### The Dual-Cadence Engine (Empirically Verified across `17,280` Frames — `48`)
- **Layer A — Camera, 2.5D Parallax, Particles, Glows, Speed-Lines & Transitions → TRUE `24.0 fps` (ON 1s)**: `99.87%` active frames, zero global motion blur, zero line boil (`0.0 px`).
- **Layer B — Internal Character Puppet Poses (arms, hands, head tilts, expression swaps) → STRICT `12.0 fps` (ON 2s, 2-frame holds)**: Stabilized character-ROI autocorrelation shows an `8.5×` even-lag sawtooth (`r2 = +0.81` vs `r1 = +0.10`, `[HOLD, SNAP, HOLD, SNAP]`). Quantize character pose clocks via `Math.floor(frame / 2) * 2` (`48`).
- **Character Acting Mechanics**:
  - **ZERO Syllable Lip-Sync (`48`)**: Hold static emotional mouth shapes; swap mouth only on emotional beats (`1–2`/shot).
  - **Exact `4-Frame` (`167ms`) Eye Blinks (`49`)**: Single curved-arc closed eye for `4f` + `1f` reopen, triggered sparsely every `2.5–4.5s` on close-ups/mediums.
  - **Walk & Flight**: Walk = smooth `24fps` root slide (`~39 px/s`) + `±10.1 px` vertical hop-bob + `±4–6°` waddle tilt; Flight = `24fps` `±6–10 px` sinusoidal hover (`~1 Hz`) + vertical white speed-lines + `12fps` upper-body gesture snaps.

### Camera, 2.5D Parallax, Shake & Exact Graphic Curves
- **Continuous Drift (`94.7%` of shots moving; only `5.3%` static)**:
  - *Zoom-In (`32.6%`)*: median **`2.24 %/s`** (`p75: 3.71 %/s`, max `14.1 %/s`) | *Zoom-Out (`24.8%`)*: median **`1.69 %/s`** (`p75: 2.78 %/s`) | *Pan (`72.0%`)*: median **`22.2 px/s`** (`p75: 38.7 px/s`, `p90: 57.7 px/s`).
  - *Dramatic Pull-Back (`47`)*: **`5.27×`** zoom-out over **`19f` (`0.79s`)** using `easeOutExpo(t, k = 3.72)` (`R² = 0.9935`).
- **6-Layer 2.5D Parallax Multipliers**: Sky/Horizon `0.00–0.15×` | Far Architecture `0.25–0.45×` | Midground `0.70–0.85×` | Hero/Ground `1.00×` | Foreground Props/Speed-Lines `1.35–1.80×` | Callouts `1.00×` (hero-locked) (`25`, `47`).
- **Camera Shake & `>= 48px` Overscan**: Sustained thruster rumble (`44`): `4.7–6.0 Hz`, `±8–14 px`; Hard stamp/blast impact (`38`, `42`): `±1.5–10 px`, `6–10 Hz` damped by `exp(-5.5 * dt)` over `5–10f`. **Render ALL drifting/shaking/DOF layers with `>= 48px` overscan bleed** beyond `1920x1080`!

| UI / FX / Transition Element | Exact Frames (`24fps`) | Verified Curve & Mechanics | Reference |
|---|---|---|---|
| **Lowercase Character Callout** | **`0f`** (Frame-0 instant) | Hard-cut presence on first frame of CU (`1.00×` hero plane), zero lag/fade/box | `09`–`13`, `18` |
| **Red-Circle Spec Emphasis** | **`7f`** (`292ms`) | **`+25.7%` peak overshoot at `f4`** (`popOvershootScale`, `R²=0.996` / `easeOutBack s=3.0528`); subtle UI `+10%` uses `s=1.70158` | `35`, `51` |
| **Globe Map Place Pin** | **`5–6f`** (`208–250ms`) | **`easeOutCubic`** scale `0 → 1.0` tracking rotating globe on 1s | `03` |
| **Rubber Stamp Slam** | **`2f`** (`83ms`) + `4f` jolt | `f0: 0%` → `f1: 24%` → **`f2: 100%` impact** at `+5.5°` tilt + 9 clean circular dots + `±1.2px` recoil | `38` |
| **12-Pt Starburst Explosion** | `5f` hold + **`10f`** implode | 2-layer `#FCB14C`/`#FBE1B3` flat starburst implodes exponentially on 1s as `#665C58` smoke expands | `42` |
| **Multi-Target Lightning Cascade** | **`3f`** (`125ms`) stagger | 3-layer polygonal zigzag bolts persist `3–4f`; `1f` instant hero→ash-pile swap on strike frame | `46`, `52` |
| **Hard Cuts (`96.95%`)** | `0f` instant | Primary editorial engine (`381/393` cuts); **ZERO Fade-to-Black (`0.00%`)!** | All |
| **Symmetric Dip-to-White (`0.6%`)** | **`15–16f`** (`0.63s`) | `7f` sine ramp-in → **`1f` `#FFFFFF` apex cut** → `7–8f` cosine-bell ramp-out (globe/dream leaps only) | `45`, `50` |

---

## 5. Color Palettes, Calibrated Optics, Lighting & Vector FX Rules

- **Zero Film Grain & Zero Chromatic Aberration**: Measured flat noise floor `std = 0.04–0.30` (codec only) and `<0.15 px` CA. Never apply grain, grunge, or halftone filters; build richness via crisp geometric details (bricks, rivets, dust motes).
- **Calibrated Gentle Radial Vignette (NEVER Heavy Black Ovals!)**:
  - *High-Key Daylight / Labs / Parchment (`07`, `17`, `26`, `35`, `45`)*: `maxAlpha = 0.00–0.10` (`mode='none'` or `'bright'`).
  - *Standard / Exterior (`03`, `15`, `24`, `30`)*: `maxAlpha = 0.27` (`5%/10%` corner ratios `0.765 / 0.800`, err `<0.002`).
  - *Dim Dramatic Interiors / Night (`22`, `27`, `31`, `32`, `33`)*: `maxAlpha = 0.31` (`5%/10%` ratios `0.696 / 0.725`).
- **Conditional Shallow-DOF Rule**: Wide, establishing, diagram, and action shots (`15`, `21`–`32`, `39`, `40`, `46`) stay **`0px` sharp front-to-back** (depth via desaturated atmospheric layers + directional floor shadows). Apply **`3–8px` Gaussian DOF blur strictly to the distant BG layer on tight hero close-ups (`10`–`14`)**!
- **Universal Ambient Micro-Particles & Practical Light**: Drift sparse `2–5px` circular dust motes/embers/snowflakes at `24fps` across interiors and exteriors (`22`, `23`, `33`, `34`); layer `8–18%` translucent diagonal/trapezoidal volumetric light beams (`22`, `32`, `34`); re-light identical sets for **Day→Night swaps** (`26` → `27`) via cool nocturnal multiply + `#FBC978` amber windows + streetlamp cones (`31`).
- **Signature Flat-Vector FX & Biome Modes**:
  - *3-Layer Flat Fire (`17`, `21`)*: `#F45424` → `#FC7C24` → `#FCB434` sharp organic tongues + diamond embers — never blurry orange blobs!
  - *Stepped Molten Heat (`43`)*: 3 concentric bands (`#FCEAAF → #FC8A37 → #BD4C26`) + blurred circular steam puffs + wavy heat shimmer.
  - *Magic, Hex-Shield & Cosmic FX*: Radial `#B4F8C7` palm bloom + orbiting circles (`29`), `3–4px` `#BBE4FF` geodesic hex dome (`05`), diagonal tapered neon cosmic rays (`44`), circle-chain smoke (`23`), 3-layer polygonal zigzag lightning (`#CDBCFE`/`#FBE5B6`/`#FFFDF0` `46`), pastel lavender/cream dream cloudscape w/ hanging hollow gold stars (`45`).

### Master Sampled Hex Palettes (`1920x1080`)
| Environment / Mode | Primary Sky / Void | Midground / Surface | Accent / Emissive | Reference |
|---|---|---|---|---|
| **Deep Space & Globes** | `#04091A` / `#060B1E` | Nebula `#231C4C`, Ocean `#306BA9`, Land `#82A459` / `#B2AD68` | Atmo `#406FC0`, Sun `#F9A944`, Hex `#6FB8FA`/`#BBE4FF` | `01`–`06` |
| **Marble Palace / Throne** | `#141B17` / `#1B221E` | Marble `#CBC1AF`, Throne `#537C61` / `#739280` | Emerald `#308239`, Gold `#C29E39`/`#EED442`, Glass `#F9D767`/`#7DE066` | `21`, `22` |
| **Daylight Valley & Campus** | `#9AB7D5` / `#8FACCA` | Brick `#A34D38`, Peaks `#96A8C0`/`#D5DDE9`, Grass `#5E6C3F`/`#717E57` | Stone `#E6DFD2`, Awning `#A73927`, Gold Sign `#D4C06E` | `24`–`26`, `28`, `30` |
| **Night / Snow / Dusk** | `#0F1735` / `#46526E` | Snow `#D7D6DB`, Night Brick `#644C43`, Cobbles `#383D4C` | Window `#FBC978`, Campfire `#FA7929`, Rim `#FFBC72`, Lamp `#CBB581` | `10`, `16`, `23`, `27`, `31` |
| **Sunset / Purple Twilight** | `#EEBA84→#F8CB93` / `#694D82` | Horizon `#B26983`, Peaks `#4C3A65`, Stone `#9298A0` | Magic Mint `#B4F8C7`, Gold `#D3AA42` | `15`, `29` |
| **Labs, Bunker & Tech HUD** | `#EFF1F1` (day) / `#20292C` (bunker) | Chalk `#3B5846`, Blueprint `#39527F`/`#2C5C9F`/`#3161A4` | Hazard `#D0A52E`, Live Red `#E83D37`, Check Gold `#FBD766` | `17`, `32`–`34`, `39`, `40` |
| **Documents & Blueprints** | Wood `#513B31` / `#6D5640` | Parchment `#F9E1B5` / `#FCE2B6` / `#DCB175` | Ink `#564E57`, Red Circle `#F14E3E`, Check `#669756`, Stamp `#F73E3E` | `35`–`38` |
| **Pastel Dream & Hellfire** | Dream `#B0CEE1`/`#EBE5DB`; Hell `#F9AA46` | Dream Cloud `#E0D9F0`; Hell Peak `#8B2F17`, Flame `#751816` | Dream Star `#F8E9C1`; Demon `#210A07` + `#FFF08A` | `41`, `45` |

---

## 6. Typography, Callouts, Diegetic UI & Safe Zones

**Strict Local Font Bundling (`@font-face` Required)**: Bundle local `.woff2`/`.ttf` files (e.g. `@fontsource/*`) and declare explicit `@font-face` rules for ALL 4 font roles BEFORE `await document.fonts.ready`. **TRAP**: Per CSS spec, `document.fonts.check()` returns a false-positive `true` when no `@font-face` rule is declared (causing silent system-font fallback in headless Chromium). Verify `FontFace.status === "loaded"` AND confirm typography visually in contact-sheet QC. **ZERO narration subtitles, ZERO chapter title cards.**

- **CSS Fallback Stacks**: Editorial Bold Sans (`"Montserrat", "Poppins", "Inter", "Helvetica Neue", sans-serif`) | Classical Serif (`"Cinzel", "Playfair Display", Georgia, serif`) | Technical/Spec Sans (`"Open Sans", "Inter", Arial, sans-serif`) | Chalk/Whiteboard (`"Caveat", "Patrick Hand", cursive`).

| Typography / UI Mode | Font Role & Strict Casing | Styling, Borders & Contrast Rules | Placement & Safe Bounds | Reference |
|---|---|---|---|---|
| **1. Character Intro Callout** | Bold Geometric Sans, **STRICTLY ALL-LOWERCASE** (`66–136px` tall, tracking `-0.02em`) | **ZERO box, ZERO pill, ZERO outline, ZERO drop shadow!** Bare solid `#F2EDE6` on dark/mid BGs (`10`–`13`, `18`) OR matte `#1B1A1F` on bright BGs (`09`), paired w/ curved tapered `10–14px` arrow + solid triangle tip. *(Never cross bright beams without dark contrast zone!)* | Open negative space opposite subject (`x: 82–720` or mirrored right `1060–1740`, `y: 240–560`); `0f` Frame-0 cut-in | `09`–`13`, `18` |
| **2. Globe / Map Place Pin** | Bold Geometric Sans, **Title Case** (`57–100px` cap height) | Bare `#F8F3EC` / `#FFFFFF` (zero card/stroke), anchored directly right of a flat rectangular flag icon | Tracks rotating globe surface; `5–6f easeOutCubic` pop-in | `03` |
| **3. Diegetic Plaques, Signage & Certificates** | Classical Bold **ALL-CAPS Serif** (`55–176px`), thin inner border rules + corner rivets | Gold `#DEBF5E` on emerald `#21552D` (`30`), crimson `#9F2A33` on framed cream `#F7EBD1` (`31`), engraved stone (`26`), or double-gold-bordered diploma slammed by `+5.5°` boxed `#F73E3E` sans stamp + 9 vector dots (`38`) | Perspective-locked onto world props/walls inside `10%` safe zone | `26`, `30`, `31`, `38` |
| **4. Broadcast HUD, Blueprints & Spec Sheets** | Broadcast = ALL-CAPS bold sans in `#2A2F4E`/`#E83D37` pills (`39`); Spec Sheet = upright `#564E57` labels + italic values + `14px` `#F14E3E` circles / `18px` `#669756` checks (`35`, `36`); Chalkboard = handwritten (`34`) | **SOLE Outlined Exception (`37`)**: in-world parchment technical blueprints deliberately switch to **`24px` `#3A2B21` dark-brown ink outlines** + `7px` `#97361D` crimson dashed guides; Command LCDs (`40`) use `#3161A4` + `4–5px` scanlines + `#FBD766` gold checkmarks | Centered inside `x: 192–1728, y: 108–972` title-safe bounds | `33`–`37`, `39`, `40` |

---

## 7. Audio, Wall-to-Wall Score & Frame-Locked SFX Sync

- **Broadcast Master**: Source runs hot at `-10.2 LUFS` (`LRA 2.8 LU`); target **`-14.0 LUFS` (YouTube clean) or `-11.0 LUFS`**, **`LRA 2.5–3.5 LU`**, brickwall true-peak limiter **`-1.0 dBTP`**, `48 kHz` stereo (`AAC 192 kbps`).
- **Wall-to-Wall Music & Voice Balance**:
  - **ZERO true silence (`0` gaps `<-35 dBFS`)** — run continuous minimalist piano + warm orchestral strings + subtle cello/synth low drone (`-20` to `-22 dBFS`) under dead-center mono baritone VO (`-11.5 dBFS` normalized proportionally) for a steady **`+8.0 to +10.5 dB` voice-to-bed delta** with minimal sidechain pumping (`0 to -2 dB`).
  - **Pause Rhythm**: Standard breaths `0.25–0.55s`; deadpan punchline/irony pauses **`0.80–1.05s`** with subtle `-3 to -5 dB` solo-piano micro-dip (NEVER cartoon boings or record scratches); seamless `0.25–1.50s` musical bridges between acts.
- **Frame-Locked SFX Palette (`0f` Visual Alignment)**:
  1. *Sub-Bass Boom (`35–100 Hz`, `0.4–1.0s`)*: Frame `0` of name drops (`09`), power reveals (`46`), and reversals.
  2. *Wide-Stereo Air Whoosh (`200–4,000 Hz`, `0.20–0.45s`)*: Pull-backs (`47`), Dip-to-White bridges (`50`), flights.
  3. *Mechanical Switch + Rising Power Hum / Broadband Explosion*: Device activations (`33`, `44`) & `12-pt` starburst blasts (`42`).
  4. *Wide Energy Drain / Electric Crackle (`Side/Mid > 1.0`)*: Power-siphoning (`19`), hex impacts (`05`), `3f`-staggered lightning (`52`).
  5. *Tactile Diegetic Foley (`-18` to `-14 dBFS`)*: Forge hammer clangs + fire crackle + sharp white-noise steam hiss (`4–14 kHz`, `43`).

---

## 8. Deterministic Render Recipe & Copy-Ready Code Primitives

Expose `window.__renderFrame(frame)` on a `1920x1080` Canvas/SVG page and encode constant `24.0 fps` BT.709 H.264 (zero grain/vignette FFmpeg filters):
`ffmpeg -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 24 -i - -i audio_master.wav -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -r 24 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -ar 48000 -shortest output_1080p24.mp4`

```javascript
// Rover Explains 1:1 Verified Deterministic 24fps / Dual-Cadence Motion, UI & Optical Primitives
export const FPS = 24, W = 1920, H = 1080;
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const mulberry32 = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// 1. Dual-Cadence Clock: 24fps (1s) camera/FX + strict 12fps (2s) character puppet pose holds (48)
export const getDualClock = (frame) => ({ smoothF: frame, tSec: frame / FPS, poseF: Math.floor(frame / 2) * 2, poseIdx: Math.floor(frame / 2) });

// 2. Analytically Verified Easing Curves
export const easeOutCubic = (t) => 1 - (1 - clamp01(t)) ** 3;                   // 5-6f globe label pin (03)
export const easeInOutQuad = (t) => { const u = clamp01(t); return u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2; };
export const easeOutExpo = (t, k = 3.72) => { const u = clamp01(t); return u <= 0 ? 0 : u >= 1 ? 1 : (1 - Math.exp(-k * u)) / (1 - Math.exp(-k)); }; // 5.27x throne pull-back (47)
// Analytical peak overshoot = 4*s^3 / (27*(s+1)^2): s=1.70158 (+10.0%) | s=2.16429 (+15.0%) | s=3.0528 (+25.66%)
export const easeOutBack = (t, s = 1.70158) => { const u = clamp01(t) - 1; return t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * u ** 3 + s * u ** 2; };
// Exact 7f (292ms) Red-Circle / Annotation Pop-In (R^2=0.996, +25.7% peak at f4 -> 1.0 at f7) (51)
export function popOvershootScale(f, rise = 4, settle = 3, peak = 1.257) {
  if (f <= 0) return 0;
  if (f <= rise) { const u = f / rise; return peak * (1 - (1 - u) ** 2); }
  const sf = f - rise; return sf < settle ? peak + (1 - peak) * easeInOutQuad(sf / settle) : 1;
}

// 3. Eye Blink (exact 4f=167ms closed + 1f reopen) (49) & 15f Symmetric Dip-to-White Bridge (50)
export function getBlinkState(frame, starts) {
  for (const b of starts) { const d = frame - b; if (d >= 0 && d < 4) return "closed"; if (d === 4) return "reopen"; }
  return "open";
}
export function whiteFlashAlpha(localF, rampIn = 7, rampOut = 7) {
  if (localF < 0 || localF >= rampIn + 1 + rampOut) return 0;
  if (localF < rampIn) return Math.sin(((localF + 1) / (rampIn + 1)) * Math.PI * 0.5);
  if (localF === rampIn) return 1.0; // exact single-frame #FFFFFF apex: hard-cut to next scene here!
  return 0.5 * (1 + Math.cos(Math.PI * ((localF - rampIn) / (rampOut + 1))));
}

// 4. Camera Drift (94.7% shots move, ~2.2%/s default) + 2.5D Parallax + Shake + >=48px Overscan Safety
export function getCamera(tSec, durSec, { z0 = 1, z1 = 1.04, x0 = 0, x1 = 0, y0 = 0, y1 = 0, ease = (u) => u } = {}) {
  const e = ease(clamp01(durSec > 0 ? tSec / durSec : 0));
  return { scale: z0 + (z1 - z0) * e, tx: x0 + (x1 - x0) * e, ty: y0 + (y1 - y0) * e };
}
export function applyLayerParallax(ctx, cam, depth = 1.0, shake = { dx: 0, dy: 0 }) {
  const s = Math.max(0.01, cam.scale) ** depth;
  ctx.translate(W * 0.5 + (cam.tx + shake.dx) * depth, H * 0.5 + (cam.ty + shake.dy) * depth);
  ctx.scale(s, s); ctx.translate(-W * 0.5, -H * 0.5);
}
export function getShakeOffset(frame, start, { amp = 10, hz = 8, decay = 5.5, seed = 1337 } = {}) {
  const df = frame - start; if (df < 0) return { dx: 0, dy: 0 };
  const dt = df / FPS, env = Math.exp(-decay * dt); if (env < 0.01) return { dx: 0, dy: 0 };
  const r = mulberry32((seed ^ Math.imul(df + 1, 2654435761)) >>> 0);
  return { dx: amp * env * Math.sin(2 * Math.PI * hz * dt + r() * 0.4), dy: amp * env * Math.cos(2 * Math.PI * hz * 1.13 * dt + r() * 0.4) };
}
export const requiredOverscanPx = ({ maxPan = 60, maxShake = 16, minScale = 1, dofPx = 8, depth = 1 } = {}) => {
  const d = Math.max(1, depth), es = Math.max(0.05, Math.max(0.01, minScale) ** d);
  const zx = es < 1 ? (1 / es - 1) * (W / 2) : 0, zy = es < 1 ? (1 / es - 1) * (H / 2) : 0;
  return { padX: Math.max(48, Math.ceil((maxPan + maxShake) * d + dofPx * 2 + zx)), padY: Math.max(48, Math.ceil((maxPan + maxShake) * d + dofPx * 2 + zy)) };
};

// 5. Lineless Tapered Curved Callout Arrow w/ Bold Triangle Tip (09-13, 18) & Calibrated Gentle Vignette
export function drawCalloutArrow(ctx, p0, p1, p2, { color = "#F2EDE6", w0 = 4.5, w1 = 13, head = 46 } = {}) {
  const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
  const bp = { x: p2.x - Math.cos(ang) * head * 0.72, y: p2.y - Math.sin(ang) * head * 0.72 };
  const L = [], R = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, m = 1 - t, r = 0.5 * (w0 + (w1 - w0) * t);
    const x = m * m * p0.x + 2 * m * t * p1.x + t * t * bp.x, y = m * m * p0.y + 2 * m * t * p1.y + t * t * bp.y;
    const tx = 2 * m * (p1.x - p0.x) + 2 * t * (bp.x - p1.x), ty = 2 * m * (p1.y - p0.y) + 2 * t * (bp.y - p1.y);
    const len = Math.hypot(tx, ty) || 1, nx = -ty / len, ny = tx / len;
    L.push([x + nx * r, y + ny * r]); R.push([x - nx * r, y - ny * r]);
  }
  ctx.save(); ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(p0.x, p0.y, w0 * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(p2.x, p2.y);
  ctx.lineTo(p2.x - Math.cos(ang - 0.48) * head, p2.y - Math.sin(ang - 0.48) * head);
  ctx.lineTo(p2.x - Math.cos(ang + 0.48) * head, p2.y - Math.sin(ang + 0.48) * head);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// Calibrated Vignette: 'none'|'bright'(a=0.10)|'standard'(a=0.27 -> 5%=0.765,10%=0.800)|'dramatic'(a=0.31 -> 0.696,0.725)
export function drawVignette(ctx, mode = "standard") {
  if (mode === "none") return;
  const hd = Math.hypot(W * 0.5, H * 0.5);
  const c = mode === "dramatic" ? { r0: 0.35 * hd, r1: 0.95 * hd, a: 0.31 } : mode === "bright" ? { r0: 0.55 * hd, r1: 1.05 * hd, a: 0.10 } : { r0: 0.50 * hd, r1: 1.00 * hd, a: 0.27 };
  const g = ctx.createRadialGradient(W * 0.5, H * 0.5, c.r0, W * 0.5, H * 0.5, c.r1);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, `rgba(0,0,0,${(c.a * 0.35).toFixed(4)})`); g.addColorStop(1, `rgba(0,0,0,${c.a.toFixed(4)})`);
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
```

---

## 9. Anti-Artifact & Quality Guardrails (10 Zero-Defect Rules)

Every rendered frame MUST pass all 10 binary checks:

1. **Zero Channel Branding, Zero CTAs & Zero Hardcoded IP**: Exclude `Rover Explains`, `@roverexplainsthings`, `@roverexplains`, subscribe/sponsor prompts, and any Doctor Doom / Marvel IP unless explicitly requested by the user.
2. **Strictly `0px` Outer Silhouettes (Blueprint Exception Only)**: Never draw black ink outlines around characters, hair, clothes, clouds, or sets (`09`–`36`); reserve bold `#3A2B21` outlines strictly for in-world parchment technical drawings (`37`).
3. **Noseless `1:2.3–2.7` Faces & 5-Fingered Hands**: Never draw noses on standard humans (`10`–`15`), never use realistic `1:7` proportions, never draw mitten blobs instead of 5-finger hands (`13`), and never use pure `#FFFFFF` sclera (`#F0EBE4` warm off-white).
4. **Dual-Cadence Integrity (`24fps` Camera / `12fps` Poses) + Zero Lip-Sync**: Run camera drift, parallax, particles, and FX smoothly on 1s (`24fps`), step puppet poses strictly on 2s (`12fps` `48`), use exact `4f` eye blinks (`49`), and NEVER animate syllable lip-sync or line boil.
5. **Zero Film Grain & Calibrated Gentle Vignette**: Keep surfaces mathematically smooth (`std < 0.30`); never slap heavy black corner vignettes over daylight/lab/parchment shots (`26`, `35`, `45`) — use calibrated `drawVignette()` (`none`/`bright`/`standard`/`dramatic`).
6. **Conditional DOF Blur + Mandatory `>= 48px` Overscan Bleed**: Keep wide/establishing/diagram shots `0px` sharp (`21`–`32`), apply `3–8px` BG Gaussian blur ONLY on tight hero close-ups (`10`–`14`), and draw every drifting/shaking/blurred layer with `>= 48px` overscan bleed so edges never show black bars.
7. **Hard-Edged Material Shaders & Flat-Vector FX**: Render chrome via crisp polygonal color bands (`18`, never soft metallic gradients), fire via 3-layer sharp polygons (`17`, `21`), molten heat via 3 stepped zones (`43`), explosions via 12-pt flat starbursts (`42`), and lightning via 3-layer polygonal zigzags (`46`, `52`).
8. **Strict Typography & Callout Hygiene**: Keep character callouts **all-lowercase, bare, unboxed, zero-outline** (`09`–`13`, `18`) over high-contrast dark/light zones (`0f` entry), map pins **Title Case + flag** (`03`), and diegetic plaques **ALL-CAPS serif** (`30`, `31`, `38`). Never add narration subtitles or black chapter title cards.
9. **Zero Fade-to-Black & Wall-to-Wall Audio**: Use `97%` hard cuts + rare `15f` Symmetric Dip-to-White bridges (`50`) — **0% fade-to-black** and **0 true silence gaps** in the audio mix (`+8–10 dB` mono baritone over continuous piano/strings).
10. **Mandatory Contact-Sheet & `@font-face` QC**: Bundle local `@font-face` files (never trust `document.fonts.check()` alone), render `ffmpeg -i out.mp4 -vf "fps=1,scale=480:270,tile=4x5" sheet_%02d.jpg`, inspect every tile against `./references/` for font fidelity, lineless silhouettes, floor shadows, dust motes, and zero edge bleed before delivering.

---

## 10. Reference Frame Catalog (`./references/`)

> Note: Source characters and places (*Doctor Doom*, *Latveria*, *Fantastic Four*, *Silver Surfer*) appear in these reference captures strictly as visual-style specimens — replace all IP dynamically with the user's Topic per the Critical Override.

| File | Time | Category | What to Match 1:1 |
|---|---|---|---|
| `01_space_earth_globe_master.png` | `00:00.35` | Space & Globe Master | Deep navy `#04091A`, purple nebulae `#231C4C`, double-ring atmospheric Earth, flat continents, 4-pt diamond stars |
| `02_hook_globe_popout_castle.png` | `00:01.40` | Cold-Open Globe Hook | Miniature 2.5D marble/gold palace popping out of Earth's crown with cream circular smoke puffs & sunburst halo |
| `03_map_globe_latveria_flag_pin.png` | `00:49.80` | Mode 2 Map Pin | Exact Title-Case bare white sans-serif globe label + flat rectangular flag icon (`5–6f easeOutCubic` pop-in) |
| `04_map_globe_dotted_travel_arc.png` | `04:31.14` | Space Travel Globe | Stylized globe w/ straight diagonal night terminator, spiky sun, yellow dotted travel arc → `#F64D3B` target dot |
| `05_space_hex_geodesic_dome_globe.png` | `07:38.60` | Hex Force-Field Globe | Orbital Earth wrapped in crisp `3–4px` `#BBE4FF` cyan geodesic hexagonal energy dome + outer sky-blue bloom |
| `06_space_patchwork_planet_metaphor.png` | `10:52.25` | Visual Metaphor | Conceptual stitched patchwork planet w/ cream cross-stitches, 4-hole gold North Pole button, floating loose patches |
| `07_cutaway_2d_savanna_wildlife.png` | `00:12.47` | Pure-2D Nature Cutaway | Kurzgesagt-adjacent pure-2D lineless wildlife diorama (layered flat silhouettes, concentric sun, golden sky) |
| `08_cutaway_2d_voronoi_mosaic_sun.png` | `00:14.18` | Pure-2D Cosmic Cutaway | Voronoi-polygonal blazing orange/amber star surface w/ dark sunspots & undulating flat-vector coronal loops |
| `09_callout_dark_on_light_mask.png` | `00:06.27` | Mode 1 Dark Callout | Bare `#1B1A1F` all-lowercase bold sans on bright marble wall + curved arrow + brushed steel mask rivets & grille |
| `10_callout_white_on_dark_rim_dof.png` | `00:40.02` | Mode 1 White Callout | Bare `#F4F4F4` lowercase callout + curved white arrow + `#FFBC72` campfire cheek rim + `~7px` CU BG DOF blur |
| `11_callout_right_mirrored_hands.png` | `01:05.89` | Mirrored Right Callout | Right-side negative-space callout mirror + glowing potion bottles + warm apothecary interior w/ subtle CU DOF |
| `12_callout_two_word_cheerful_cu.png` | `02:53.89` | Two-Word Callout CU | Multi-word lowercase bare `#F2EDE6` callout + cheerful curved `#171413` smile arc + blurred daylight columns |
| `13_callout_child_hands_dof_cu.png` | `10:05.29` | Child Rig + 5-Finger Hand | Canonical lineless human face (noseless, touching `#F0EBE4` ovals, upper-left catchlights), 5-finger palm + crease |
| `14_anatomy_scarred_unmasked_eyes.png` | `00:24.18` | Eye / Lid / Scar Anatomy | Close-up eye/iris/catchlight construction, outer-drooping sad skin eyelid slabs, flat crimson blotches & stitched seams |
| `15_anatomy_adult_vs_child_sunset.png` | `10:12.92` | Adult vs Child Scale | Side-by-side Adult (`~2.6` heads) vs Child (`~2.3` heads, `~70%` height) on golden-hour balcony w/ cast floor shadows |
| `16_shader_human_armored_dusk_harbor.png` | `06:00.68` | Shaders 1–2 + Dusk Dock | Flat Human vs Matte Metallic Armor proportions, clenched gritted teeth, twilight navy harbor & warm lanterns |
| `17_shader_voronoi_rock_fire_lab.png` | `06:26.23` | Shader 3 + Fire + Lab | Voronoi-cracked rock creature (`3–4px` `#4B2411` internal cracks, `0px` outer), 3-layer flat fire, elastic gag, high-key lab |
| `18_shader_faceted_chrome_callout.png` | `07:17.23` | Shader 4 Faceted Chrome | Hard-edged polygonal chrome bands (`#8CA4BC`/`#14243C`/`#FFFFFF`, zero soft gradient) + 4-pt glint + lowercase callout |
| `19_shader_depowered_matte_gray_drain.png` | `07:59.20` | Shader 5 Depowered Gray | Instant power-loss shader: all chrome bands stripped to 100% flat matte `#949AA2` + glowing blue energy column |
| `20_shader_colossal_geometric_boss.png` | `07:28.43` | Shader 6 Colossal Boss | Extreme scale contrast: `1080px` faceted violet/lilac geometric titan w/ glowing `#D2E8FB` diamond core vs kneeling hero |
| `21_env_symmetrical_marble_shrine.png` | `00:04.43` | 3D Low-Poly Shrine | Symmetrical 3D low-poly marble architecture, soft AO contact shadows under dais, 3-layer angular orange fire, dust motes |
| `22_env_throne_room_stained_glass.png` | `10:09.00` | Throne Hall + God-Rays | Crisp `0px`-blur 1-point symmetrical Gothic hall, diamond `#F9D767`/`#9DF176` stained glass, diagonal volumetric shafts |
| `23_env_snowy_night_camp_diorama.png` | `00:35.52` | Snowy 3D Camp Diorama | Chevron mountain ridges, faceted barrels/wagon, translucent circle-chain campfire smoke, falling white circular snow dots |
| `24_env_village_crowd_shadows.png` | `00:10.02` | Village Crowd + Shadows | Multi-age Tier-2 villager crowd rig scale, lineless timber houses, soft translucent elliptical ground contact shadows |
| `25_env_multiplane_parallax_wagon.png` | `02:42.07` | 2.5D Parallax Travel | Layered vertical-split pines & peaks, concentric sun w/ rays, horse-drawn wagon + flat-grey circular wheel dust puffs |
| `26_env_campus_daylight_scientia.png` | `02:46.89` | Daylight Campus (Day) | Open high-key daylight exterior (`#A34D38` brick, `#8FACCA` sky, zero black vignette), `SCIENTIA` serif pediment |
| `27_env_campus_night_lighting_swap.png` | `03:08.02` | Day→Night Set Re-Light | Identical `26` campus rig darkened via cool nocturnal multiply (`#644C43`) + `#FBC978` amber windows + lamp glow cone |
| `28_env_tibetan_monastery_snow_mist.png` | `04:40.56` | Mountain Monastery | Symmetrical 2.5D architecture, two-tone vertical-split peaks w/ snow caps, soft horizontal mid-mountain mist band |
| `29_env_purple_twilight_magic_balcony.png` | `07:10.14` | Purple Twilight + Magic | Plum/rose twilight mood (`#694D82`/`#B26983`) + localized radial `#B4F8C7` mint palm magic aura & orbiting orbs |
| `30_env_retro_1984_street_signage.png` | `10:46.50` | Retro Street + Plaques | Mode 3 ALL-CAPS diegetic serif signage (`1984`, `NEWS`, `BAKERY`), directional shadows, dense comic stand & pigeons |
| `31_env_night_curfew_dystopia_lamps.png` | `09:44.54` | Night Curfew Square | Cool slate night grade, warm radial lamp pools, Tier-2 red-visor bots, bordered crimson serif `CURFEW` sign |
| `32_env_industrial_bunker_army_beams.png` | `05:57.10` | Bunker Army + Cones | Dark steel-teal `#20292C` hangar, gold/black hazard striping, 3 overhead volumetric sage cones, repeating drone army |
| `33_prop_workshop_pinned_blueprints.png` | `02:14.85` | Workshop + Blueprints | Dense flat-vector workshop: pinned `#497FAE` white-on-blue schematics, spinning brass clockwork, lantern bloom, motes |
| `34_prop_chalkboard_sunbeams.png` | `02:48.60` | Chalkboard + Sunbeams | Deep `#3B5846` chalkboard w/ `#48604E` erased smears, multi-color physics equations, translucent diagonal window shafts |
| `35_doc_spec_sheet_red_circles.png` | `03:31.85` | Spec Sheet + Red Circles | Macro `#F9E1B5` parchment w/ fold crease, `#564E57` upright/italic values, `3–4px` diagrams, `14px` `#F14E3E` error circles |
| `36_doc_equations_green_checkmarks.png` | `04:15.60` | Equations + Checkmarks | Pinned study board equations under green banker's lamp glow cone + bold `18px` olive-green `#669756` checkmarks |
| `37_doc_blueprint_outlined_exception.png` | `04:56.43` | Outlined Blueprint Rule | **SOLE Outlined Exception**: parchment technical schematic w/ `24px` `#3A2B21` ink outlines + `7px` `#97361D` crimson guides |
| `38_doc_diploma_expelled_stamp.png` | `05:23.43` | Diploma + Vector Stamp | High-contrast serif diploma + double gold border & wax seal slammed by `+5.5°` `#F73E3E` `EXPELLED` stamp + 9 clean dots |
| `39_hud_broadcast_tv_news_live.png` | `06:19.10` | Broadcast TV News HUD | In-world news monitor (`NEWS`, `12:04`, `#E83D37` `• LIVE`, `#2A2F4E` ALL-CAPS ticker) + dual CRT telemetry racks |
| `40_hud_command_blueprint_checklist.png` | `10:37.67` | Blueprint LCD + Mini-Rig | Scanlined `#3161A4` LCD checklist (`4–5px` white icons + `#FBD766` gold checkmarks), 6 telemetry CRTs, `62%` Mini-rig |
| `41_fx_hellfire_silhouette_demon.png` | `01:21.89` | Hellfire Demon FX | High-contrast horror shift: faceted `#210A07` charcoal demon w/ glowing `#FFF08A` eyes/teeth against amber/crimson peaks |
| `42_fx_starburst_explosion_smoke.png` | `03:52.77` | 12-Pt Starburst Blast | Canonical stylized explosion: 2-layer 12-pt `#FCB14C`/`#FBE1B3` flat starburst + symmetric `#665C58` cartoon smoke clouds |
| `43_fx_stepped_molten_heat_shimmer.png` | `05:02.18` | Stepped Molten Heat | 3-zone stepped incandescent metal (`#FCEAAF→#FC8A37→#BD4C26`) + blurred circular steam puffs + vertical heat shimmer |
| `44_fx_cosmic_rocket_neon_rays.png` | `06:22.81` | Cosmic Rays + Rocket | Diagonal tapered neon crystal rays (gold/pink/mint/cyan), pink supernova, hull lightning, retro rocket exhaust |
| `45_mode_pastel_dream_cloudscape.png` | `11:18.17` | Pastel Dream Sequence | Instant "what if / imagine" visual mode: high-key pastel `#EBE5DB`/`#F0F4F6` clouds, sunburst rays, hanging hollow gold stars |
| `46_fx_climactic_lightning_battleworld.png` | `11:57.88` | Polygonal Lightning FX | 3-layer flat-vector zigzag bolts (`#CDBCFE`/`#FBE5B6`/`#FFFDF0`), detached levitation shadow, Battleworld + Golden Castle |
| `47_strip_throne_zoomout_parallax.jpg` | `00:33.00–00:33.58` | **Timing Strip** | `1f` (`24fps`), `5×3`: `5.27×` exponential camera pull-back (`k=3.72`) + 2.5D parallax (`1.5×` FG vs `0.3×` far) + fire |
| `48_strip_dual_cadence_puppet_2s.jpg` | `08:27.38–08:27.83` | **Timing Strip** | `1f` (`24fps`), `4×3`: **Dual-Cadence proof** — smooth `24fps` camera drift over strict `12fps` (`2f`-hold) puppet snaps, zero lip-sync |
| `49_strip_eye_blink_4f_closeup.jpg` | `02:09.42–02:09.88` | **Timing Strip** | `1f` (`24fps`), `4×3`: exact **`4f` (`167ms`) curved-arc eye blink** + `1f` reopen + `24fps` rising green foreground wisps |
| `50_strip_white_flash_globe_bridge.jpg` | `04:31.67–04:32.25` | **Timing Strip** | `1f` (`24fps`), `5×3`: exact **`15f` (`0.625s`) Symmetric Dip-to-White bridge** (`7f` in → `1f` `#FFFFFF` cut → `7f` out) |
| `51_strip_ui_red_circle_overshoot.jpg` | `03:29.96–03:30.42` | **Timing Strip** | `1f` (`24fps`), `4×3`: exact **`7f` (`292ms`) red-circle pop-in** with `+25.7%` peak overshoot (`f4`) settling cleanly at `f7` |
| `52_strip_fx_lightning_stagger_vaporize.jpg` | `11:57.67–11:58.25` | **Timing Strip** | `1f` (`24fps`), `5×3`: exact **`3f` (`125ms`) staggered 4-target lightning cascade** + `1f` instant hero→ash swap + smoke |
