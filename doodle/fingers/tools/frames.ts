import {SCENES} from '../src/scenes.ts';
const fr: number[] = [];
SCENES.forEach((s, i) => {
	const end = i + 1 < SCENES.length ? SCENES[i + 1].t : 58.4;
	fr.push(Math.round((end - 0.15) * 30));
});
console.log(JSON.stringify({frames: fr}));
