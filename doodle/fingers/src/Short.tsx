import React from 'react';
import {AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {Doodle, DFace, DPose, INK, Wobble} from './Doodle';
import {El, SCENES} from './scenes';
import SUBS from './subs.json';

/* «Почему пальцы в воде морщатся» — explainer in the style of the reference shorts: white paper, the
   doodle narrator, clean colour pictures with a thick black outline (Microsoft Fluent Emoji, MIT) and
   custom drawings in the same style; every picture pops in (slam / slide / rise) on its word, the old
   picture fades out under the new one; one-word subtitles. Voice + music + pop sounds: tools/mix.ts. */
export const FPS = 30;
export const DUR = Math.ceil(58.4 * FPS);
const W = 1080;
const RED = '#e8463c';
const BLUE = '#4fb0ee';
const sec = (s: number) => Math.round(s * FPS);
const kk = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));
const sp = (f: number, damping = 11, stiffness = 210) => spring({frame: f, fps: FPS, config: {damping, stiffness}});
const OL = 7; // outline width
let GID = 's'; // id prefix of the shared gradients of the current render

/* ------------------------------------------------------------ custom drawings (same look as the emoji) */
const SkinDefs: React.FC<{id: string}> = ({id}) => (
	<defs>
		<linearGradient id={`${id}-skin`} x1="0" x2="1" y1="0" y2="0">
			<stop offset="0" stopColor="#f6c2a4" />
			<stop offset="0.45" stopColor="#ffdcc6" />
			<stop offset="1" stopColor="#eeb090" />
		</linearGradient>
		<linearGradient id={`${id}-raisin`} x1="0" x2="1" y1="0" y2="1">
			<stop offset="0" stopColor="#9a5a7a" />
			<stop offset="1" stopColor="#4a2236" />
		</linearGradient>
		<linearGradient id={`${id}-tire`} x1="0" x2="1">
			<stop offset="0" stopColor="#2a2a2e" />
			<stop offset="0.5" stopColor="#4a4a52" />
			<stop offset="1" stopColor="#2a2a2e" />
		</linearGradient>
		<linearGradient id={`${id}-water`} x1="0" x2="0" y1="0" y2="1">
			<stop offset="0" stopColor="#7fd0ff" stopOpacity={0.85} />
			<stop offset="1" stopColor="#2f8fd8" stopOpacity={0.85} />
		</linearGradient>
	</defs>
);
/* fingertip, palm side up. wr 0..1 wrinkles, puff 0..1 swelling, shrink 0..1, nerve ok/cut */
const Finger: React.FC<{id: string; wr?: number; puff?: number; shrink?: number; nerve?: 'ok' | 'cut'}> = ({id, wr = 0, puff = 0, shrink = 0, nerve}) => {
	const w = 170 * (1 + puff * 0.4 - shrink * 0.12);
	const top = -170 - w * 0.6;
	return (
		<g strokeLinejoin="round" strokeLinecap="round">
			<path d={`M${-w / 2},320 L${-w / 2},-170 Q${-w / 2},${top} 0,${top} Q${w / 2},${top} ${w / 2},-170 L${w / 2},320`} fill={`url(#${GID}-skin)`} stroke={INK} strokeWidth={OL} />
			<path d={`M${w * 0.18},-160 Q${w * 0.3},${top + 40} ${w * 0.05},${top + 22}`} stroke="#fff" strokeWidth={10} opacity={0.6} fill="none" />
			<path d={`M${-w / 2 + 8},60 q${w / 2 - 8},26 ${w - 16},0 M${-w / 2 + 8},160 q${w / 2 - 8},22 ${w - 16},0`} stroke="#c88a6a" strokeWidth={5} fill="none" />
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<path key={i} d={`M${-w * 0.38},${top + 70 + i * 34} q${w * 0.095},-13 ${w * 0.19},0 t${w * 0.19},0 t${w * 0.19},0 t${w * 0.19},0`} stroke="#a8603e" strokeWidth={5.5} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - kk(wr, i * 0.1, i * 0.1 + 0.5)} />
			))}
			{nerve ? (
				<g strokeWidth={9} fill="none">
					<path d={nerve === 'ok' ? `M0,320 L0,${top + 90}` : `M0,320 L0,150 M0,90 L0,${top + 90}`} stroke="#f2a12c" />
					{nerve === 'cut' ? <path d="M-30,140 l60,-26 M-30,108 l60,-26" stroke={RED} strokeWidth={9} /> : null}
				</g>
			) : null}
		</g>
	);
};
const Raisin: React.FC<{id: string}> = ({id}) => (
	<g stroke={INK} strokeWidth={OL} strokeLinejoin="round">
		<path d="M-120,0 Q-135,-105 -15,-118 Q120,-130 126,-12 Q132,105 0,118 Q-120,124 -120,0 Z" fill={`url(#${GID}-raisin)`} />
		<path d="M-80,-40 q40,-18 80,6 M-66,30 q52,26 104,-8 M-14,-80 q26,40 66,30 M-90,70 q20,10 40,0" stroke="#2a0f1e" strokeWidth={6} fill="none" />
		<path d="M30,-95 q40,10 50,40" stroke="#fff" strokeWidth={9} opacity={0.4} fill="none" />
		<path d="M-6,-118 q-6,-26 14,-38" stroke="#6a8a3a" strokeWidth={9} fill="none" />
	</g>
);
const Zoom: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => (
	<g>
		<clipPath id={`${id}-zc`}>
			<circle r={290} />
		</clipPath>
		<circle r={300} fill="#fff" stroke={INK} strokeWidth={OL} />
		<g clipPath={`url(#${id}-zc)`}>{children}</g>
		<circle r={300} fill="none" stroke={INK} strokeWidth={16} />
		<path d="M-205,215 L-330,345" stroke={INK} strokeWidth={8} strokeDasharray="20 16" />
	</g>
);
const Vessels: React.FC<{id: string; k: number}> = ({id, k}) => (
	<Zoom id={id}>
		<rect x={-320} y={-320} width={640} height={640} fill={`url(#${GID}-skin)`} />
		<path d="M-320,-180 Q0,-210 320,-180" stroke="#c88a6a" strokeWidth={6} fill="none" />
		{[-40, 120].map((y, i) => (
			<g key={i}>
				<path d={`M-320,${y} Q0,${y + (i ? -26 : 26)} 320,${y}`} stroke={INK} strokeWidth={70 - 46 * k + 12} fill="none" />
				<path d={`M-320,${y} Q0,${y + (i ? -26 : 26)} 320,${y}`} stroke="#d8302a" strokeWidth={70 - 46 * k} fill="none" />
				<path d={`M-320,${y - 12 + 8 * k} Q0,${y - 12 + 8 * k + (i ? -26 : 26)} 320,${y - 12 + 8 * k}`} stroke="#ff8a7a" strokeWidth={10 - 6 * k} fill="none" />
			</g>
		))}
		{k > 0.05 ? (
			<g stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round">
				<path d="M0,-150 l0,50 M-18,-118 l18,18 18,-18" />
				<path d="M0,250 l0,-50 M-18,218 l18,-18 18,18" />
			</g>
		) : null}
	</Zoom>
);
const Folds: React.FC<{id: string; k: number}> = ({id, k}) => {
	const top = (x: number) => -120 + Math.sin(x / 30) * 36 * k;
	return (
		<Zoom id={id}>
			<path d={`M-320,${top(-320)} ${Array.from({length: 65}).map((_, i) => `L${-320 + i * 10},${top(-320 + i * 10)}`).join(' ')} L320,320 L-320,320 Z`} fill={`url(#${GID}-skin)`} stroke={INK} strokeWidth={OL} />
			{[60, 180].map((y, i) => (
				<path key={i} d={`M-320,${y} Q0,${y + (i ? -20 : 20)} 320,${y}`} stroke="#d8302a" strokeWidth={22} fill="none" />
			))}
		</Zoom>
	);
};
const Tread: React.FC<{id: string; f: number; water?: number}> = ({id, f, water = -1}) => (
	<g stroke={INK} strokeLinejoin="round">
		<rect x={-210} y={-310} width={420} height={620} rx={48} fill={`url(#${GID}-tire)`} strokeWidth={OL} />
		{Array.from({length: 7}).map((_, i) => (
			<path key={i} d={`M-170,${-250 + i * 82} L0,${-205 + i * 82} L170,${-250 + i * 82}`} stroke="#8a8a92" strokeWidth={24} fill="none" />
		))}
		{water >= 0 && f > water
			? Array.from({length: 10}).map((_, i) => {
					const k = ((f - water) / 20 + i / 10) % 1;
					const side = i % 2 ? 1 : -1;
					const x = side * (230 + 180 * k);
					const y = -260 + (i % 5) * 120 + 30 * k;
					return <path key={i} d={`M${x},${y - 26} q${side * 14},26 0,40 q${-side * 14},-14 0,-40 Z`} fill={BLUE} strokeWidth={4} opacity={1 - k * 0.8} />;
				})
			: null}
	</g>
);
const Water: React.FC<{id: string; f: number}> = ({id, f}) => (
	<g>
		<rect x={-480} y={0} width={960} height={300} fill={`url(#${GID}-water)`} />
		<path d={`M-480,0 ${Array.from({length: 16}).map((_, i) => `q30,${i % 2 ? 16 : -16} 60,0`).join(' ')}`} transform={`translate(${Math.sin(f / 9) * 10},0)`} stroke="#1f6fb0" strokeWidth={8} fill="none" />
	</g>
);
const Nerve: React.FC<{f: number; d: number}> = ({f, d}) => {
	const k = kk(f, 0, d * FPS);
	return (
		<g>
			<path d="M0,0 C-40,160 60,260 20,420" stroke="#f2a12c" strokeWidth={14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, k * 1.6)} />
			<g transform={`translate(${Math.sin(k * 3) * 20 + 10},${420 * k})`}>
				<EmojiImg name="bolt" s={110} />
			</g>
		</g>
	);
};
const handWr: React.FC = () => null;
void handWr;

/* ------------------------------------------------------------ emoji picture with outline */
let OLID = 'ol';
const EmojiImg: React.FC<{name: string; s: number}> = ({name, s}) => <image href={staticFile(`fl/${name}.svg`)} x={-s / 2} y={-s / 2} width={s} height={s} filter={`url(#${OLID})`} />;

/* race of marbles between two bowls; wet = wrinkly hand faster; dry = equal */
const Race: React.FC<{f: number; win?: number; dry?: boolean; t0: number}> = ({f, win, dry, t0}) => {
	const row = (y: number, label: string, period: number, wr: boolean) => {
		const moved = Math.min(6, Math.floor(f / period));
		const k = (f % period) / period;
		const mx = -240 + 480 * k;
		const my = y - 30 - 80 * Math.sin(k * Math.PI);
		return (
			<g>
				<text x={0} y={y - 250} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={56} fill={INK} stroke="#fff" strokeWidth={10} style={{paintOrder: 'stroke'}}>
					{label}
				</text>
				{Array.from({length: 6 - moved}).map((_, i) => (
					<g key={`a${i}`} transform={`translate(${-280 + (i % 3) * 40},${y - 30 - Math.floor(i / 3) * 34})`}>
						<EmojiImg name="blue" s={54} />
					</g>
				))}
				{Array.from({length: moved}).map((_, i) => (
					<g key={`b${i}`} transform={`translate(${200 + (i % 3) * 40},${y - 30 - Math.floor(i / 3) * 34})`}>
						<EmojiImg name="blue" s={54} />
					</g>
				))}
				<g transform={`translate(-240,${y + 40})`}>
					<EmojiImg name="bowl" s={210} />
				</g>
				<g transform={`translate(240,${y + 40})`}>
					<EmojiImg name="bowl" s={210} />
				</g>
				{moved < 6 ? (
					<g>
						<g transform={`translate(${mx},${my})`}>
							<EmojiImg name="blue" s={54} />
						</g>
						<g transform={`translate(${mx + 30},${my - 80})`}>
							<EmojiImg name="pinch" s={150} />
						</g>
						{wr && !dry ? <path d={`M${mx + 10},${my - 120} q8,-6 16,0 t16,0`} stroke="#a8603e" strokeWidth={4} fill="none" /> : null}
					</g>
				) : null}
				{!dry ? (
					<g opacity={0.8}>
						<path d={`M-300,${y - 70} q10,-16 20,0`} stroke={BLUE} strokeWidth={6} fill="none" />
					</g>
				) : null}
			</g>
		);
	};
	const winF = win !== undefined ? sec(win - t0) : 1e9;
	return (
		<g>
			{!dry ? (
				<text x={0} y={-470} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={64} fill={BLUE} stroke="#fff" strokeWidth={10} style={{paintOrder: 'stroke'}}>
					мокрые шарики
				</text>
			) : (
				<text x={0} y={-470} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={64} fill="#a07a3a" stroke="#fff" strokeWidth={10} style={{paintOrder: 'stroke'}}>
					сухие шарики
				</text>
			)}
			{row(-110, 'морщинистые пальцы', dry ? 16 : 12, true)}
			{row(360, 'гладкие пальцы', dry ? 16 : 22, false)}
			{f > winF ? (
				<g transform={`translate(380,-120) scale(${1.45 - 0.45 * sp(f - winF)})`}>
					<EmojiImg name="trophy" s={190} />
				</g>
			) : null}
		</g>
	);
};

/* ------------------------------------------------------------ one element with its entrance */
const Elem: React.FC<{e: El; g: number; id: string}> = ({e, g, id}) => {
	const lf = g - sec(e.t);
	if (lf < 0) return null;
	const enter = e.enter ?? 'slam';
	const k = sp(lf);
	let tx = 0;
	let ty = 0;
	let sc = 1;
	let op = 1;
	let blur = 0;
	if (enter === 'slam') {
		sc = 1.45 - 0.45 * k;
		op = Math.min(1, 0.4 + lf / 2);
		blur = lf < 2 ? 5 : 0;
	} else if (enter === 'left' || enter === 'right') {
		const k2 = sp(lf, 14, 180);
		tx = (enter === 'left' ? -1 : 1) * 900 * (1 - k2);
		blur = lf < 4 ? 6 : 0;
	} else if (enter === 'up' || enter === 'down') {
		const k2 = sp(lf, 13, 190);
		ty = (enter === 'up' ? 1 : -1) * 700 * (1 - k2);
		blur = lf < 4 ? 6 : 0;
	} else if (enter === 'fade') {
		op = kk(lf, 0, 8);
	}
	const p = (e.p ?? {}) as Record<string, any>;
	const T = (v: [number, number] | undefined) => (v ? kk(g, sec(v[0]), sec(v[1])) : 0);
	let body: React.ReactNode = null;
	if (e.kind === 'emoji') {
		let s = e.s;
		if (p.deflate) s = e.s * (1 - 0.45 * T(p.deflate));
		body = (
			<g transform={`rotate(${(e.rot ?? 0) + (p.deflate && T(p.deflate) > 0 && T(p.deflate) < 1 ? Math.sin(lf * 1.7) * 8 : 0)})`}>
				<EmojiImg name={p.name} s={s} />
			</g>
		);
	} else if (e.kind === 'text') {
		body = (
			<text x={0} y={e.s * 0.35} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={e.s} fill={p.c ?? INK} stroke="#fff" strokeWidth={e.s * 0.16} style={{paintOrder: 'stroke'}} transform="rotate(-3)">
				{p.text}
			</text>
		);
	} else if (e.kind === 'hero') {
		const pose: DPose = {...(p.pose ?? {})};
		if (pose && (p.pose as any)?.wave) Object.assign(pose, {hand: [110, -480 + Math.sin(g / 3) * 30], handB: [-70, -150]});
		if (pose && (p.pose as any)?.wag) Object.assign(pose, {hand: [60, -470 + Math.sin(g / 2) * 20], handB: [-70, -150]});
		body = <Doodle x={0} y={0} s={e.s} look="cap" pose={pose} face={p.face as DFace} t={g} facing={(p.facing as 1 | -1) ?? 1} />;
	} else if (e.kind === 'finger') {
		body = (
			<g transform={`scale(${e.s})`}>
				<Finger id={id} wr={p.wrinkled ? 1 : T(p.wr)} puff={p.puffed ? 1 : T(p.puff)} shrink={T(p.shrink)} nerve={p.cutAt !== undefined ? (g > sec(p.cutAt) ? 'cut' : 'ok') : p.nerve} />
			</g>
		);
	} else if (e.kind === 'raisin') body = <g transform={`scale(${e.s})`}><Raisin id={id} /></g>;
	else if (e.kind === 'zoomVessels') body = <Vessels id={id} k={T(p.squeeze)} />;
	else if (e.kind === 'zoomFolds') body = <Folds id={id} k={T(p.fold)} />;
	else if (e.kind === 'tread') body = <g transform={`scale(${e.s})`}><Tread id={id} f={lf} water={p.water !== undefined ? sec(p.water - e.t) : -1} /></g>;
	else if (e.kind === 'ring')
		body = (
			<g fill="none">
				<circle r={e.s} stroke={INK} strokeWidth={30} />
				<circle r={e.s} stroke="#ffd23c" strokeWidth={18} />
			</g>
		);
	else if (e.kind === 'water') body = <Water id={id} f={g} />;
	else if (e.kind === 'nerve') body = <Nerve f={lf} d={p.d ?? 0.8} />;
	else if (e.kind === 'race') body = <Race f={lf} win={p.win} dry={p.dry} t0={e.t} />;
	else if (e.kind === 'handWrinkled')
		body = (
			<g transform={`scale(${e.s})`}>
				<EmojiImg name="hand" s={520} />
				{[[-118, -150], [-48, -200], [26, -205], [100, -150]].map(([x, y], i) => (
					<path key={i} d={`M${x - 18},${y} q9,-7 18,0 t18,0 M${x - 18},${y + 20} q9,-7 18,0 t18,0`} stroke="#a8603e" strokeWidth={5} fill="none" />
				))}
			</g>
		);
	return (
		<g transform={`translate(${e.x + tx},${e.y + ty}) scale(${sc})`} opacity={op} filter={blur ? `url(#${id}-mb)` : undefined}>
			{body}
		</g>
	);
};

/* ------------------------------------------------------------ subtitles */
type Sub = {w: string; s: number; e: number};
const Subtitle: React.FC<{g: number}> = ({g}) => {
	const t = g / FPS;
	const list = SUBS as Sub[];
	let i = -1;
	for (let k = 0; k < list.length; k++) if (list[k].s <= t + 0.02) i = k;
	if (i < 0) return null;
	const sub = list[i];
	if (t > sub.e + 0.6) return null;
	const k = sp(g - sec(sub.s), 12, 180);
	const word = sub.w.replace(/[,.:;!?…]+$/, '').replace(/^[«"]/, '');
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1440, textAlign: 'center'}}>
			<span style={{display: 'inline-block', transform: `scale(${0.8 + 0.2 * k})`, fontFamily: 'Rubik', fontWeight: 900, fontSize: 104, color: '#fff', WebkitTextStroke: '15px #111', paintOrder: 'stroke', letterSpacing: 1}}>{word}</span>
		</div>
	);
};

/* ------------------------------------------------------------ the short */
export const Short: React.FC<{frame?: number}> = ({frame}) => {
	const cur = useCurrentFrame();
	const g = frame ?? cur;
	const id = `s${frame ?? ''}`;
	OLID = `${id}-ol`;
	GID = id;
	let si = 0;
	for (let i = 0; i < SCENES.length; i++) if (sec(SCENES[i].t) <= g) si = i;
	const scene = SCENES[si];
	const prev = si > 0 ? SCENES[si - 1] : null;
	const sinceCut = g - sec(scene.t);
	const prevOp = prev ? 1 - kk(sinceCut, 0, 10) : 0;
	return (
		<AbsoluteFill style={{background: '#fff'}}>
			<svg viewBox={`0 0 ${W} 1920`} width={W} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<Wobble id={`${id}-wob`} t={g} amount={2.6} />
					<filter id={`${id}-ol`} x="-20%" y="-20%" width="140%" height="140%">
						<feMorphology in="SourceAlpha" operator="dilate" radius={7} result="d" />
						<feFlood floodColor={INK} />
						<feComposite in2="d" operator="in" result="o" />
						<feMerge>
							<feMergeNode in="o" />
							<feMergeNode in="SourceGraphic" />
						</feMerge>
					</filter>
					<filter id={`${id}-mb`} x="-30%" y="-30%" width="160%" height="160%">
						<feGaussianBlur stdDeviation="8 2" />
					</filter>
				</defs>
				<SkinDefs id={id} />
				{prev && prevOp > 0 ? (
					<g opacity={prevOp}>
						{prev.els.map((e, i) => (
							<g key={`p${i}`} filter={e.kind === 'hero' ? `url(#${id}-wob)` : undefined}>
								<Elem e={e} g={g} id={`${id}p${i}`} />
							</g>
						))}
					</g>
				) : null}
				{scene.els.map((e, i) => (
					<g key={`c${si}-${i}`} filter={e.kind === 'hero' ? `url(#${id}-wob)` : undefined}>
						<Elem e={e} g={g} id={`${id}c${i}`} />
					</g>
				))}
			</svg>
			<Subtitle g={g} />
			<AbsoluteFill style={{background: '#fff', opacity: interpolate(g, [0, 3], [1, 0], {extrapolateRight: 'clamp'})}} />
		</AbsoluteFill>
	);
};
