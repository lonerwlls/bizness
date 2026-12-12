/* Scenes of the doodle short «Почему пальцы в воде морщатся». Pure data (no React) so tools/mix.ts can read
   the sound cues. Times are seconds of the voice (public/voice.mp3); x, y in the 1080×1920 frame;
   s = size in px for pictures (emoji), scale for the hero. Each element pops in at its own time like in
   the reference shorts: slam (big → overshoot → settle), slide from a side, rise from below. */
export type Enter = 'slam' | 'left' | 'right' | 'up' | 'down' | 'fade' | 'none';
export type El = {t: number; kind: string; x: number; y: number; s: number; enter?: Enter; sound?: 'pop' | 'swish' | 'none'; p?: Record<string, unknown>; rot?: number};
export type Scene = {t: number; els: El[]};

const hero = (t: number, x: number, y: number, s: number, face: Record<string, unknown>, pose: Record<string, unknown> = {}, extra: Record<string, unknown> = {}): El => ({t, kind: 'hero', x, y, s, enter: 'slam', p: {face, pose, ...extra}});
const emoji = (t: number, name: string, x: number, y: number, s: number, enter: Enter = 'slam', rot = 0, p: Record<string, unknown> = {}): El => ({t, kind: 'emoji', x, y, s, enter, rot, p: {name, ...p}});
const text = (t: number, txt: string, x: number, y: number, s = 80, c = '#111', enter: Enter = 'slam'): El => ({t, kind: 'text', x, y, s, enter, sound: 'none', p: {text: txt, c}});

export const SCENES: Scene[] = [
	{t: 0.0, els: [hero(0.0, 540, 1180, 1.1, {eyes: 'happy', mouth: 'laugh'}, {wave: true})]},
	{t: 0.82, els: [hero(0.82, 540, 1300, 1.3, {eyes: 'half', mouth: 'smirk', brows: 'one'}, {hand: [160, -330], handB: [-70, -150]})]},
	{t: 2.06, els: [emoji(2.06, 'bath', 540, 760, 640), emoji(2.86, 'bubbles', 830, 470, 200, 'up')]},
	{t: 3.58, els: [{t: 3.58, kind: 'finger', x: 440, y: 860, s: 1.05, enter: 'slam', p: {puff: [3.9, 5.2]}}, emoji(4.44, 'droplet', 180, 560, 150, 'down'), hero(3.9, 840, 1250, 0.6, {eyes: 'side', mouth: 'wavy', brows: 'one'}, {hand: [40, -380], handB: [-70, -170], head: 8}, {facing: -1}), emoji(4.6, 'question', 860, 560, 150)]},
	{t: 5.58, els: [{t: 5.58, kind: 'finger', x: 440, y: 860, s: 1.05, enter: 'none', sound: 'none', p: {puffed: true}}, emoji(5.62, 'cross', 440, 700, 520), hero(5.96, 840, 1250, 0.6, {eyes: 'half', mouth: 'smirk', brows: 'down'}, {wag: true}, {facing: -1})]},
	{t: 6.56, els: [emoji(6.56, 'clock', 540, 700, 520), text(7.2, '5 минут', 540, 1130, 110, '#e8463c'), emoji(7.9, 'bath', 850, 430, 230, 'right')]},
	{t: 8.32, els: [{t: 8.32, kind: 'finger', x: 420, y: 860, s: 1.1, enter: 'slam', p: {wr: [8.6, 9.6]}}, hero(8.9, 840, 1250, 0.6, {eyes: 'big', mouth: 'scream', brows: 'up'}, {hand: [100, -470], handB: [-100, -470]}, {facing: -1})]},
	{t: 9.8, els: [{t: 9.8, kind: 'finger', x: 280, y: 820, s: 0.9, enter: 'left', p: {wrinkled: true}}, text(9.95, '=', 540, 780, 140, '#111'), {t: 10.06, kind: 'raisin', x: 800, y: 700, s: 1.25, enter: 'slam'}, text(10.3, 'изюм', 800, 930, 80)]},
	{t: 10.76, els: [emoji(10.76, 'hand', 300, 700, 380, 'left'), emoji(11.62, 'foot', 790, 700, 380, 'right'), emoji(11.34, 'check', 300, 1060, 140), emoji(11.95, 'check', 790, 1060, 140)]},
	{t: 12.24, els: [hero(12.24, 500, 1260, 1.15, {eyes: 'side', mouth: 'wavy', brows: 'one', look: [0.2, 0.6]}, {hand: [40, -230], handB: [-120, -200]}), text(12.56, 'живот?', 820, 760, 80), emoji(13.42, 'cross', 820, 920, 160)]},
	{t: 14.24, els: [hero(14.24, 520, 1180, 1.05, {eyes: 'side', mouth: 'flat', brows: 'one', look: [0.6, -0.6]}, {hand: [30, -330], handB: [-60, -230], head: 8}), emoji(14.3, 'question', 820, 560, 260)]},
	{t: 15.3, els: [emoji(15.3, 'brain', 540, 380, 380), {t: 15.58, kind: 'nerve', x: 540, y: 560, s: 1, enter: 'none', sound: 'swish', p: {d: 0.8}}, emoji(16.0, 'hand', 540, 1150, 330, 'up'), text(15.6, 'мозг', 850, 400, 70), text(16.1, 'нерв', 780, 790, 70, '#e08a10')]},
	{t: 17.1, els: [{t: 17.1, kind: 'finger', x: 230, y: 1010, s: 0.62, enter: 'left'}, {t: 17.36, kind: 'zoomVessels', x: 610, y: 640, s: 1, enter: 'slam', p: {squeeze: [17.64, 18.6]}}, text(18.14, 'сосуды сжимаются', 540, 1100, 70, '#e8463c')]},
	{t: 18.9, els: [{t: 18.9, kind: 'finger', x: 320, y: 840, s: 1.0, enter: 'slam', p: {shrink: [19.4, 20.4]}}, emoji(19.2, 'balloon', 790, 650, 380, 'right', 0, {deflate: [19.6, 20.5]}), text(19.62, 'сдуваются', 540, 1230, 80)]},
	{t: 20.58, els: [{t: 20.58, kind: 'finger', x: 230, y: 1010, s: 0.62, enter: 'left', p: {wr: [20.9, 21.8]}}, {t: 20.74, kind: 'zoomFolds', x: 610, y: 640, s: 1, enter: 'slam', p: {fold: [20.96, 21.8]}}, text(21.64, 'кожа в складки', 540, 1100, 70)]},
	{t: 22.58, els: [hero(22.58, 420, 1200, 1.05, {eyes: 'big', mouth: 'o', brows: 'up', look: [0.8, -0.2]}, {hand: [170, -340], handB: [-70, -150]}), emoji(22.9, 'magnifier', 700, 760, 280, 'right', -20)]},
	{t: 24.14, els: [emoji(24.14, 'calendar', 540, 470, 300), text(24.54, '1930-е', 540, 690, 100, '#e8463c'), emoji(25.36, 'doctor', 330, 1050, 380, 'left'), emoji(25.76, 'man', 760, 1060, 330, 'right')]},
	{t: 26.52, els: [{t: 26.52, kind: 'finger', x: 540, y: 760, s: 1.15, enter: 'slam', p: {nerve: 'ok', cutAt: 27.84}}, emoji(27.9, 'bandage', 640, 900, 240, 'right', -30), text(27.9, 'нерв повреждён', 540, 1240, 75, '#e8463c')]},
	{t: 28.76, els: [{t: 28.76, kind: 'water', x: 540, y: 1000, s: 1, enter: 'up'}, {t: 28.8, kind: 'finger', x: 330, y: 760, s: 0.9, enter: 'up', sound: 'none', p: {nerve: 'ok', wr: [29.2, 30.0]}}, {t: 28.95, kind: 'finger', x: 750, y: 760, s: 0.9, enter: 'up', p: {nerve: 'cut'}}, emoji(29.56, 'check', 330, 400, 140), text(29.2, 'нерв цел', 330, 1330, 64), text(29.2, 'повреждён', 750, 1330, 64, '#e8463c')]},
	{t: 30.34, els: [{t: 30.34, kind: 'water', x: 540, y: 1000, s: 1, enter: 'none', sound: 'none'}, {t: 30.34, kind: 'finger', x: 440, y: 760, s: 1.0, enter: 'none', sound: 'none', p: {nerve: 'cut'}}, emoji(30.36, 'cross', 440, 600, 420), hero(30.6, 840, 1250, 0.6, {eyes: 'big', mouth: 'scream', brows: 'up'}, {hand: [100, -470], handB: [-100, -470]}, {facing: -1})]},
	{t: 31.26, els: [emoji(31.26, 'clipboard', 540, 720, 640), emoji(32.32, 'stethoscope', 820, 1060, 260, 'right', 10), text(32.76, 'ТЕСТ', 540, 560, 90), emoji(33.28, 'check', 540, 790, 170)]},
	{t: 35.2, els: [hero(35.2, 540, 1200, 1.05, {eyes: 'side', mouth: 'wavy', brows: 'one', look: [0, -0.3]}, {hand: [130, -190], handB: [-130, -190]}), text(35.4, 'зачем?', 540, 380, 120, '#e8463c')]},
	{t: 36.84, els: [emoji(36.84, 'car', 540, 780, 700, 'left'), {t: 37.46, kind: 'ring', x: 705, y: 985, s: 120, enter: 'slam'}]},
	{t: 38.52, els: [{t: 38.52, kind: 'tread', x: 540, y: 720, s: 1, enter: 'slam', p: {water: 38.98}}, text(38.6, 'протектор', 540, 1180, 90, '#e8463c')]},
	{t: 41.42, els: [{t: 41.42, kind: 'tread', x: 280, y: 720, s: 0.55, enter: 'left'}, text(41.62, '=', 530, 760, 140), {t: 42.06, kind: 'finger', x: 790, y: 800, s: 0.85, enter: 'right', p: {wrinkled: true}}, hero(42.24, 540, 1300, 0.5, {eyes: 'closed', mouth: 'smirk', brows: 'up'}, {hand: [40, -470], handB: [-70, -150]})]},
	{t: 43.16, els: [text(43.3, '2013', 540, 420, 150, '#e8463c'), emoji(44.66, 'scientist', 380, 900, 460, 'left'), emoji(45.1, 'stopwatch', 790, 880, 300, 'right')]},
	{t: 45.94, els: [{t: 45.94, kind: 'race', x: 540, y: 760, s: 1, enter: 'fade', sound: 'swish', p: {win: 49.18}}]},
	{t: 49.88, els: [{t: 49.88, kind: 'race', x: 540, y: 760, s: 1, enter: 'fade', sound: 'swish', p: {dry: true}}, text(51.32, '=', 540, 1180, 150), text(51.78, 'без разницы', 540, 1290, 80)]},
	{t: 52.64, els: [emoji(52.64, 'rain', 540, 330, 420, 'down'), {t: 53.0, kind: 'handWrinkled', x: 420, y: 880, s: 1, enter: 'up'}, text(54.12, 'протектор', 420, 1230, 80, '#e8463c'), hero(54.62, 860, 1250, 0.55, {eyes: 'star', mouth: 'grin'}, {hand: [60, -470], handB: [-70, -150]}, {facing: -1})]},
	{t: 55.66, els: [hero(55.66, 540, 1180, 1.1, {eyes: 'happy', mouth: 'grin'}, {wave: true}), emoji(56.9, 'pointup', 880, 760, 220, 'up')]},
];

/* sound cue of an element (the same rule the renderer uses) */
export const soundOf = (e: El) => e.sound ?? (e.enter === 'slam' ? 'pop' : e.enter === 'left' || e.enter === 'right' || e.enter === 'up' || e.enter === 'down' ? 'swish' : 'none');
