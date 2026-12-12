# Rover-Explains-style storybook explainer kit

A lineless 2D/2.5D flat-vector "storybook explainer" style, rebuilt entirely in code (Canvas 2D).
Give it a topic and a target length, and it produces a 1920x1080, 24 fps MP4 with narration, music and sound effects.

## What's inside
| Folder | Contents |
|---|---|
| `ROVER_EXPLAINS_STYLE_GUIDE.md` | The style spec: script formula, character anatomy, motion timing, palettes, typography, audio, guardrails. |
| `references/` | 52 reference frames and timing strips the guide cites (`01`–`52`). |
| `engine/` | The working engine that renders the demo. Start with `engine/README.md`. |
| `engine/refs_study/` | Pixel measurements of every reference. Each file ends with "Engine rules". **Where they disagree with the guide, the measurements win.** |
| `demo/final.mp4` | 21.5 s demo: "The Man Who Sold the Eiffel Tower". |

## Using it with an AI agent
Give the agent `ROVER_EXPLAINS_STYLE_GUIDE.md`, the `references/` folder and the "Engine rules" sections of `engine/refs_study/part1-4`.
Then give it a **Topic** and a **Duration**. The engine in `engine/` is a worked example it can copy from or extend.

## Running the engine
Requirements:
- Node 18+ with `npm i puppeteer-core` inside `engine/`.
- Google Chrome. The path is set in `tools/render.mjs`; edit it on Mac or Linux.
- ffmpeg on PATH.
- Python 3 with numpy and requests.
- An ElevenLabs API key for the narration: `set ELEVENLABS_API_KEY=...` (Windows) or `export ELEVENLABS_API_KEY=...`.

Steps:
1. Edit `script.json` (lines, voice id, tempo, pauses).
2. `python tools/vo_el.py`
3. `python tools/assemble.py`. This prints word timings; set the shot cuts in `engine/film.js`.
4. Write or adjust the shots in `engine/shots_*.js`.
5. `node tools/render.mjs video out/picture.mp4`
6. `python tools/audio.py`
7. `ffmpeg -i out/picture.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/final.mp4`

The included `audio/` folder already holds the demo's narration, so steps 5–7 work without a key.

The reference frames come from an existing YouTube channel and are for style study only. The guide says to leave out all channel branding and any Marvel characters.
