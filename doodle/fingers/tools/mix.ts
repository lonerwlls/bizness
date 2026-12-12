// Sound of the doodle short: the user's voice + quiet music (Kevin MacLeod "Investigations", CC BY 4.0)
// + a pop-in sound (freesound 824189, CC0) on every slam and a swish (freesound 364638, CC0) on every slide.
// node tools/mix.ts -> out/mix.wav
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {SCENES, soundOf} from '../src/scenes.ts';
const SR = 48000;
const DUR = 58.4;
const dec = (p: string) => {
	const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], {maxBuffer: 1 << 30});
	return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4);
};
const n = Math.round(DUR * SR);
const out = new Float32Array(n);
const voice = dec('public/voice.mp3');
const music = dec('public/music.mp3');
const pop = dec('public/sfx/popin.mp3');
const swish = dec('public/sfx/swish.mp3');
const rms = (a: Float32Array) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);
const vr = rms(voice);
const mg = (vr / rms(music)) * 0.16;
for (let i = 0; i < n; i++) {
	const fade = Math.min(1, i / (0.3 * SR), (n - i) / (1.5 * SR));
	out[i] = (voice[i] ?? 0) + (music[i] ?? 0) * mg * fade;
}
const add = (clip: Float32Array, t: number, gain: number, lead: number) => {
	const s0 = Math.round((t - lead) * SR);
	for (let i = 0; i < clip.length; i++) if (s0 + i >= 0 && s0 + i < n) out[s0 + i] += clip[i] * gain;
};
const pg = (vr / rms(pop.subarray(Math.round(0.1 * SR), Math.round(0.25 * SR)))) * 0.35;
const sg = (vr / rms(swish)) * 0.25;
let last = -1;
for (const sc of SCENES)
	for (const e of sc.els) {
		const k = soundOf(e);
		if (k === 'none' || e.t - last < 0.12) continue;
		last = e.t;
		if (k === 'pop') add(pop, e.t, pg, 0.15);
		else add(swish, e.t, sg, 0.25);
	}
let peak = 0;
for (const x of out) peak = Math.max(peak, Math.abs(x));
const g = peak > 0.95 ? 0.95 / peak : 1;
const pcm = Buffer.alloc(n * 2);
for (let i = 0; i < n; i++) pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(out[i] * g * 32767))), i * 2);
const hdr = Buffer.alloc(44);
hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12);
hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SR, 24);
hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
writeFileSync('out/mix.wav', Buffer.concat([hdr, pcm]));
console.log('mix ok');
