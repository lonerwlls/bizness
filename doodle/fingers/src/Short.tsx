import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import {Doodle, DFace, DPose, INK, Wobble} from './Doodle';
import SUBS from './subs.json';

/* «Почему пальцы в воде морщатся» — doodle explainer, 1080×1920, white paper, marker drawings,
   a new drawing on every key word, one-word subtitles. Voice: public/voice.mp3 (mixed in after render). */
export const FPS = 30;
export const DUR = Math.ceil(58.4 * FPS);
const W = 1080;
const RED = '#e8463c';
const BLUE = '#5ab4f0';
const SKIN = '#fde3cf';
const sec = (s: number) => Math.round(s * FPS);
const kk = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));
const pop = (f: number, t = 0) => spring({frame: f - t, fps: FPS, config: {damping: 12, stiffness: 180}});
const SW = {stroke: INK, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

/* ------------------------------------------------------------ small drawings */
const Hero: React.FC<{x?: number; y?: number; s?: number; pose?: DPose; face?: DFace; t: number; facing?: 1 | -1}> = ({x = 540, y = 1180, s = 1.05, pose, face, t, facing}) => (
	<Doodle x={x} y={y} s={s} look="cap" pose={pose} face={face} t={t} facing={facing} />
);
const Q: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = INK}) => (
	<text x={x} y={y} fontFamily="Rubik" fontWeight={900} fontSize={170 * s} fill={c} textAnchor="middle">
		?
	</text>
);
const Cross: React.FC<{x: number; y: number; r: number; k: number}> = ({x, y, r, k}) => (
	<g {...SW} stroke={RED} strokeWidth={22}>
		<path d={`M${x - r},${y - r} L${x - r + 2 * r * Math.min(1, k * 2)},${y - r + 2 * r * Math.min(1, k * 2)}`} />
		{k > 0.5 ? <path d={`M${x + r},${y - r} L${x + r - 2 * r * (k * 2 - 1)},${y - r + 2 * r * (k * 2 - 1)}`} /> : null}
	</g>
);
const Check: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
	<path d={`M${x - 40 * s},${y} l${30 * s},${32 * s} l${60 * s},${-70 * s}`} {...SW} stroke="#2fae4f" strokeWidth={18} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
);
/* a big fingertip seen from the front: pad at the top; wrinkles k 0..1; puff = swelling */
const Finger: React.FC<{x: number; y: number; s?: number; wr?: number; puff?: number; broken?: boolean}> = ({x, y, s = 1, wr = 0, puff = 0, broken}) => {
	const w = 150 * (1 + puff * 0.45);
	return (
		<g transform={`translate(${x},${y}) scale(${s})`} {...SW}>
			<path d={`M${-w / 2},300 L${-w / 2},${-120} Q${-w / 2},${-120 - w * 0.75} 0,${-120 - w * 0.75} Q${w / 2},${-120 - w * 0.75} ${w / 2},-120 L${w / 2},300`} fill={SKIN} />
			<path d={`M${-w * 0.3},-40 q${w * 0.3},18 ${w * 0.6},0`} strokeWidth={5} fill="none" opacity={0.6} />
			{[0, 1, 2, 3, 4].map((i) => (
				<path key={i} d={`M${-w * 0.36},${-160 + i * 40} q${w * 0.12},-14 ${w * 0.24},0 t${w * 0.24},0 t${w * 0.24},0`} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - kk(wr, i * 0.12, i * 0.12 + 0.5)} />
			))}
			{broken !== undefined ? (
				<g strokeWidth={7} stroke={broken ? '#999' : '#f2a12c'}>
					<path d={broken ? 'M0,300 L0,190 M0,150 L0,40' : 'M0,300 L0,-60'} strokeDasharray={broken ? undefined : '1 0'} />
					{broken ? <path d="M-24,180 l48,-20 M-24,160 l48,-20" stroke={RED} strokeWidth={8} /> : null}
				</g>
			) : null}
		</g>
	);
};
const Water: React.FC<{y: number; x0?: number; x1?: number; t: number}> = ({y, x0 = 120, x1 = 960, t}) => (
	<g>
		<rect x={x0} y={y} width={x1 - x0} height={260} fill={BLUE} opacity={0.35} />
		<path d={`M${x0},${y} ${Array.from({length: 12}).map((_, i) => `q${(x1 - x0) / 24},${i % 2 ? 14 : -14} ${(x1 - x0) / 12},0`).join(' ')}`} {...SW} stroke="#2a7ab8" strokeWidth={7} fill="none" transform={`translate(${Math.sin(t / 8) * 8},0)`} />
	</g>
);
const Tub: React.FC<{t: number}> = ({t}) => (
	<g {...SW}>
		<path d="M140,820 L940,820 L900,1060 Q880,1110 820,1110 L260,1110 Q200,1110 180,1060 Z" fill="#fff" />
		<rect x={110} y={790} width={860} height={40} rx={18} fill="#fff" />
		<path d="M230,1110 l-20,50 M850,1110 l20,50" />
		<path d="M150,800 Q340,770 540,800 T930,800" stroke={BLUE} fill="none" strokeWidth={8} />
		{/* the hand sticking out */}
		<path d={`M600,800 L600,${600 + Math.sin(t / 10) * 6} q0,-30 26,-30 q26,0 26,30 L652,690 q0,-40 26,-40 q26,0 26,40 L704,800`} fill={SKIN} />
		{[0, 1, 2].map((i) => (
			<circle key={i} cx={300 + i * 120} cy={760 - ((t * 2 + i * 40) % 120)} r={16} fill="#fff" stroke={BLUE} strokeWidth={5} />
		))}
	</g>
);
const Clock: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => {
	const a = Math.min(f / 30, 1) * (Math.PI * 2 * (5 / 60)) * 12;
	return (
		<g transform={`translate(${x},${y})`} {...SW}>
			<circle r={230} fill="#fff" />
			{Array.from({length: 12}).map((_, i) => (
				<path key={i} d={`M${Math.sin((i * Math.PI) / 6) * 190},${-Math.cos((i * Math.PI) / 6) * 190} L${Math.sin((i * Math.PI) / 6) * 210},${-Math.cos((i * Math.PI) / 6) * 210}`} strokeWidth={8} />
			))}
			<path d={`M0,0 L${Math.sin(a) * 170},${-Math.cos(a) * 170}`} strokeWidth={12} />
			<path d={`M0,0 L${Math.sin(a / 12) * 110},${-Math.cos(a / 12) * 110}`} strokeWidth={16} />
			<path d={`M0,0 L0,-170 A170,170 0 0 1 ${Math.sin(a) * 170},${-Math.cos(a) * 170} Z`} fill={RED} opacity={0.25} stroke="none" />
		</g>
	);
};
const Raisin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} {...SW}>
		<path d="M-90,0 Q-100,-80 -10,-90 Q90,-100 95,-10 Q100,80 0,90 Q-90,95 -90,0 Z" fill="#7a3f5a" />
		<path d="M-60,-30 q30,-14 60,4 M-50,20 q40,20 80,-6 M-10,-60 q20,30 50,24" strokeWidth={6} stroke="#3a1828" fill="none" />
	</g>
);
const Hand: React.FC<{x: number; y: number; s?: number; wr?: boolean}> = ({x, y, s = 1, wr}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} {...SW}>
		<path d="M-90,160 L-90,-10 L-100,-150 q0,-26 22,-26 q22,0 24,26 L-46,-40 L-46,-200 q0,-26 24,-26 q24,0 24,26 L2,-40 L4,-210 q0,-26 24,-26 q24,0 24,26 L52,-40 L60,-170 q2,-24 24,-24 q22,0 22,24 L104,10 Q104,80 80,120 L70,160 Z" fill={SKIN} />
		<path d="M-90,40 Q-160,0 -170,-50 q-6,-22 16,-28 q30,-4 50,40 L-90,0" fill={SKIN} />
		{wr
			? [-77, -22, 28, 82].map((fx, i) => (
					<path key={i} d={`M${fx - 16},${-170 - (i === 2 ? 10 : 0)} q8,-6 16,0 t16,0 M${fx - 16},${-150 - (i === 2 ? 10 : 0)} q8,-6 16,0 t16,0`} strokeWidth={4} fill="none" />
				))
			: null}
	</g>
);
const Foot: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} {...SW}>
		<path d="M-70,-160 Q-90,40 -60,140 Q-40,190 30,180 Q90,170 80,100 Q70,0 60,-160 Z" fill={SKIN} />
		{[0, 1, 2, 3, 4].map((i) => (
			<g key={i}>
				<circle cx={-56 + i * 30} cy={-180 + (i === 0 ? -6 : i * 4)} r={i === 0 ? 20 : 14} fill={SKIN} />
				<path d={`M${-66 + i * 30},${-184 + i * 4} q5,-4 10,0 t10,0`} strokeWidth={3.5} fill="none" />
			</g>
		))}
	</g>
);
const Brain: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} {...SW}>
		<path d="M-120,10 Q-140,-90 -50,-110 Q0,-150 60,-110 Q140,-100 130,0 Q140,80 60,90 Q0,120 -60,90 Q-140,90 -120,10 Z" fill="#f7b7c8" />
		<path d="M-70,-60 q30,20 10,50 M10,-90 q-20,40 20,60 q30,20 10,60 M70,-40 q-30,20 0,50" strokeWidth={6} fill="none" />
	</g>
);
const Bolt: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<path transform={`translate(${x},${y}) scale(${s})`} d="M10,-60 L-30,10 L0,10 L-14,70 L34,-10 L4,-10 Z" fill="#ffd23c" {...SW} strokeWidth={6} />
);
/* skin cross-section with blood vessels that squeeze (k 0..1) and a skin surface that folds */
const Section: React.FC<{k: number; fold: number}> = ({k, fold}) => {
	const top = (x: number) => 720 + Math.sin(x / 34) * 26 * fold - 40 * k;
	return (
		<g {...SW}>
			<path d={`M120,${top(120)} ${Array.from({length: 85}).map((_, i) => `L${120 + i * 10},${top(120 + i * 10)}`).join(' ')} L960,1140 L120,1140 Z`} fill={SKIN} />
			{[860, 980].map((y, i) => (
				<path key={i} d={`M120,${y} Q540,${y + (i ? -30 : 30)} 960,${y}`} stroke="#c8302a" strokeWidth={60 - 40 * k} fill="none" />
			))}
			{[860, 980].map((y, i) => (
				<path key={`o${i}`} d={`M120,${y} Q540,${y + (i ? -30 : 30)} 960,${y}`} stroke={RED} strokeWidth={46 - 34 * k} fill="none" opacity={0.9} />
			))}
		</g>
	);
};
const Car: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} {...SW}>
		<path d="M-300,40 L-300,-40 Q-280,-80 -200,-90 L-120,-170 Q-90,-190 40,-190 Q110,-190 150,-120 L270,-90 Q320,-80 320,-20 L320,40 Z" fill={RED} />
		<path d="M-100,-150 L-60,-100 L120,-100 L90,-160 Z" fill="#cfe8f7" strokeWidth={6} />
		<circle cx={-170} cy={50} r={70} fill="#333" />
		<circle cx={180} cy={50} r={70} fill="#333" />
		<circle cx={-170} cy={50} r={26} fill="#ccc" />
		<circle cx={180} cy={50} r={26} fill="#ccc" />
	</g>
);
const Tread: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} {...SW}>
		<rect x={-200} y={-300} width={400} height={600} rx={40} fill="#3a3a3a" />
		{Array.from({length: 7}).map((_, i) => (
			<path key={i} d={`M-170,${-250 + i * 80} L0,${-210 + i * 80} L170,${-250 + i * 80}`} stroke="#777" strokeWidth={22} fill="none" />
		))}
		{/* water squeezed out sideways */}
		{Array.from({length: 6}).map((_, i) => {
			const k = ((f / 18 + i / 6) % 1);
			const side = i % 2 ? 1 : -1;
			return <path key={`d${i}`} d={`M${side * (200 + 120 * k)},${-200 + i * 80} q${side * 10},20 0,30 q${-side * 10},-10 0,-30 Z`} fill={BLUE} stroke="#2a7ab8" strokeWidth={4} opacity={1 - k} transform={`scale(${1 + k})`} />;
		})}
	</g>
);
const Bowl: React.FC<{x: number; y: number; n: number; wet?: boolean}> = ({x, y, n, wet}) => (
	<g transform={`translate(${x},${y})`} {...SW}>
		{Array.from({length: n}).map((_, i) => (
			<circle key={i} cx={-60 + (i % 4) * 40} cy={-20 - Math.floor(i / 4) * 34} r={20} fill={wet ? '#9fd6ff' : '#f2c94c'} strokeWidth={5} />
		))}
		<path d="M-130,-10 L130,-10 Q120,90 0,90 Q-120,90 -130,-10 Z" fill="#fff" />
		{wet ? <path d="M-110,10 q20,10 40,0 t40,0 t40,0 t40,0 t40,0" stroke={BLUE} strokeWidth={6} fill="none" /> : null}
	</g>
);
const Label: React.FC<{x: number; y: number; text: string; s?: number; c?: string; k?: number; rot?: number}> = ({x, y, text, s = 1, c = INK, k = 1, rot = -3}) => (
	<text x={x} y={y} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={110 * s} fill={c} transform={`rotate(${rot},${x},${y}) translate(${x},${y}) scale(${k}) translate(${-x},${-y})`}>
		{text}
	</text>
);
const Arrow: React.FC<{x0: number; y0: number; x1: number; y1: number; k?: number; c?: string}> = ({x0, y0, x1, y1, k = 1, c = INK}) => {
	const x = x0 + (x1 - x0) * k;
	const y = y0 + (y1 - y0) * k;
	const a = Math.atan2(y1 - y0, x1 - x0);
	return (
		<g {...SW} stroke={c} fill="none">
			<path d={`M${x0},${y0} L${x},${y}`} />
			{k > 0.9 ? <path d={`M${x - Math.cos(a - 0.5) * 50},${y - Math.sin(a - 0.5) * 50} L${x},${y} L${x - Math.cos(a + 0.5) * 50},${y - Math.sin(a + 0.5) * 50}`} /> : null}
		</g>
	);
};

/* small handwritten caption inside a drawing */
const Txt: React.FC<{x: number; y: number; text: string; s?: number; c?: string; k?: number}> = ({x, y, text, s = 1, c = INK, k = 1}) => (
	<text x={x} y={y} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={58 * s} fill={c} opacity={Math.min(1, k * 1.5)} transform={`translate(${x},${y}) scale(${0.8 + 0.2 * Math.min(k, 1)}) translate(${-x},${-y})`}>
		{text}
	</text>
);
/* magnifier bubble: a circle with a line to the spot it magnifies; children drawn inside (clipped) */
const Zoom: React.FC<{cx: number; cy: number; r: number; fx: number; fy: number; id: string; children: React.ReactNode}> = ({cx, cy, r, fx, fy, id, children}) => (
	<g>
		<path d={`M${fx},${fy} L${cx - r * 0.7},${cy + r * 0.7}`} {...SW} strokeDasharray="18 14" />
		<circle cx={fx} cy={fy} r={30} {...SW} fill="none" />
		<clipPath id={id}>
			<circle cx={cx} cy={cy} r={r - 6} />
		</clipPath>
		<circle cx={cx} cy={cy} r={r} fill="#fff" {...SW} />
		<g clipPath={`url(#${id})`}>{children}</g>
		<circle cx={cx} cy={cy} r={r} fill="none" {...SW} strokeWidth={12} />
	</g>
);
const Balloon: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
	<g transform={`translate(${x},${y})`} {...SW}>
		<ellipse cx={0} cy={0} rx={110 - 50 * k} ry={140 - 60 * k} fill={RED} />
		<path d={`M0,${140 - 60 * k} l-12,22 l24,0 Z`} fill={RED} strokeWidth={6} />
		<path d={`M0,${162 - 60 * k} q-20,50 10,100`} strokeWidth={5} fill="none" />
		{k > 0.2 ? <path d={`M${120 - 40 * k},-40 q30,-10 50,10 M${120 - 40 * k},0 q40,0 60,20`} strokeWidth={6} fill="none" opacity={0.6} /> : null}
	</g>
);
const Stopwatch: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => {
	const a = (f / 30) * Math.PI;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`} {...SW}>
			<rect x={-16} y={-120} width={32} height={26} rx={6} fill="#fff" />
			<circle r={95} fill="#fff" />
			<path d={`M0,0 L${Math.sin(a) * 70},${-Math.cos(a) * 70}`} stroke={RED} strokeWidth={10} />
			<circle r={8} fill={INK} />
		</g>
	);
};
const Trophy: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
	<g transform={`translate(${x},${y}) scale(${k})`} {...SW}>
		<path d="M-60,-80 L60,-80 L50,-10 Q40,30 0,36 Q-40,30 -50,-10 Z" fill="#ffd23c" />
		<path d="M-60,-64 q-40,0 -36,30 q4,26 40,20 M60,-64 q40,0 36,30 q-4,26 -40,20" fill="none" strokeWidth={7} />
		<rect x={-14} y={36} width={28} height={30} fill="#ffd23c" />
		<rect x={-44} y={66} width={88} height={24} rx={4} fill="#ffd23c" />
	</g>
);
/* a hand that carries a marble from bowl A to bowl B, period p frames */
const Carry: React.FC<{x0: number; x1: number; y: number; f: number; p: number; wr?: boolean}> = ({x0, x1, y, f, p, wr}) => {
	const k = (f % p) / p;
	const x = x0 + (x1 - x0) * k;
	const yy = y - 120 * Math.sin(k * Math.PI);
	return (
		<g>
			<circle cx={x} cy={yy + 40} r={20} fill="#9fd6ff" {...SW} strokeWidth={5} />
			<g transform={`translate(${x},${yy - 40}) rotate(180) scale(0.42)`}>
				<Hand x={0} y={0} wr={wr} />
			</g>
		</g>
	);
};

/* ------------------------------------------------------------ beats (a new drawing on each key word) */
type Beat = {t: number; C: React.FC<{f: number; g: number}>};
const mini = {x: 800, y: 1240, s: 0.62};
const BEATS: Beat[] = [
	{t: 0.0, C: ({g}) => <Hero t={g} pose={{hand: [110, -480 + Math.sin(g / 3) * 30], handB: [-70, -150]}} face={{eyes: 'happy', mouth: 'laugh'}} />},
	{t: 0.82, C: ({g}) => <Hero t={g} s={1.25} y={1320} pose={{hand: [160, -330], handB: [-70, -150]}} face={{eyes: 'half', mouth: 'smirk', brows: 'one', look: [0.3, 0.1]}} />},
	{t: 2.06, C: ({g, f}) => (
		<g>
			<Tub t={g} />
			<Txt x={540} y={1260} text="пальцы в ванной" k={pop(f, 6)} />
		</g>
	)},
	{t: 3.58, C: ({f, g}) => (
		<g>
			<Finger x={460} y={820} s={1.1} puff={kk(f, 0, 30)} />
			<Txt x={460} y={1210} text="разбухают?" k={pop(f, 10)} />
			<Hero {...mini} t={g} pose={{hand: [40, -380], handB: [-70, -170], head: 8}} face={{eyes: 'side', mouth: 'wavy', brows: 'one'}} facing={-1} />
			{f > 16 ? <Q x={800} y={560} s={0.8} /> : null}
		</g>
	)},
	{t: 5.58, C: ({f, g}) => (
		<g>
			<Finger x={460} y={820} s={1.1} puff={1} />
			<Cross x={460} y={700} r={220} k={kk(f, 6, 16)} />
			<Hero {...mini} t={g} pose={{hand: [60, -470 + Math.sin(g / 2) * 20], handB: [-70, -150]}} face={{eyes: 'half', mouth: 'smirk', brows: 'down'}} facing={-1} />
		</g>
	)},
	{t: 6.56, C: ({f}) => (
		<g>
			<Clock x={540} y={760} f={f} />
			<Label x={540} y={1130} text="5 минут" k={pop(f, 8)} />
		</g>
	)},
	{t: 8.32, C: ({f, g}) => (
		<g>
			<Finger x={440} y={820} s={1.2} wr={kk(f, 4, 40)} />
			<Txt x={440} y={1230} text="морщины!" c={RED} k={pop(f, 24)} />
			<Hero {...mini} t={g} pose={{hand: [100, -470], handB: [-100, -470]}} face={{eyes: 'big', mouth: 'scream', brows: 'up'}} facing={-1} />
		</g>
	)},
	{t: 9.8, C: ({f, g}) => (
		<g>
			<Finger x={300} y={820} s={0.95} wr={1} />
			<Label x={540} y={720} text="=" />
			<g transform={`translate(780,660) scale(${pop(f)})`}>
				<Raisin x={0} y={0} s={1.3} />
			</g>
			<Txt x={780} y={880} text="изюм" k={pop(f, 6)} />
			<Hero x={780} y={1250} s={0.5} t={g} pose={{hand: [90, -200], handB: [-90, -200]}} face={{eyes: 'happy', mouth: 'laugh', blush: true}} />
		</g>
	)},
	{t: 10.76, C: ({f}) => (
		<g>
			<g transform={`translate(330,760) scale(${pop(f)})`}>
				<Hand x={0} y={0} s={1.1} wr />
			</g>
			<g transform={`translate(780,760) scale(${pop(f, 10)})`}>
				<Foot x={0} y={0} s={1.15} />
			</g>
			<Check x={330} y={1080} k={kk(f, 6, 14)} />
			<Check x={780} y={1080} k={kk(f, 16, 24)} />
			<Txt x={540} y={1240} text="только руки и ноги" k={pop(f, 12)} />
		</g>
	)},
	{t: 12.24, C: ({f, g}) => (
		<g>
			<Hero t={g} s={1.15} y={1260} pose={{hand: [40, -230], handB: [-120, -200]}} face={{eyes: 'side', mouth: 'wavy', brows: 'one', look: [0.2, 0.6]}} />
			<Txt x={760} y={760} text="живот?" k={pop(f, 6)} />
			{f > 20 ? <Cross x={760} y={900} r={60} k={kk(f, 20, 28)} /> : null}
		</g>
	)},
	{t: 14.24, C: ({f, g}) => (
		<g>
			<Hero t={g} pose={{hand: [30, -330], handB: [-60, -230], head: 8}} face={{eyes: 'side', mouth: 'flat', brows: 'one', look: [0.6, -0.6]}} />
			<g transform={`translate(800,560) scale(${pop(f)})`}>
				<Q x={0} y={0} s={1.3} c={RED} />
			</g>
		</g>
	)},
	{t: 15.3, C: ({f}) => {
		const k = kk(f, 4, 26);
		return (
			<g>
				<Brain x={540} y={400} s={1.3} />
				<Txt x={790} y={400} text="мозг" />
				<path d="M540,540 C500,700 600,800 560,960" {...SW} stroke="#f2a12c" strokeWidth={12} fill="none" />
				<Txt x={760} y={760} text="нерв" c="#d88a10" />
				<Bolt x={540 + Math.sin(k * 3) * 20} y={560 + 400 * k} s={1.1} />
				<g transform="translate(560,1180) scale(0.85)">
					<Hand x={0} y={0} />
				</g>
				{f > 26 ? <Txt x={300} y={980} text="сжать!" c={RED} k={pop(f, 26)} /> : null}
			</g>
		);
	}},
	{t: 17.1, C: ({f}) => {
		const k = kk(f, 8, 40);
		return (
			<g>
				<Finger x={250} y={980} s={0.7} />
				<Zoom cx={610} cy={640} r={300} fx={250} fy={860} id="z1">
					<rect x={300} y={300} width={720} height={700} fill={SKIN} />
					{[540, 700].map((y, i) => (
						<g key={i}>
							<path d={`M300,${y} Q660,${y + (i ? -30 : 30)} 1020,${y}`} stroke="#9a2420" strokeWidth={76 - 52 * k} fill="none" />
							<path d={`M300,${y} Q660,${y + (i ? -30 : 30)} 1020,${y}`} stroke={RED} strokeWidth={60 - 42 * k} fill="none" />
						</g>
					))}
					<Arrow x0={660} y0={400} x1={660} y1={490} k={kk(f, 10, 18)} />
					<Arrow x0={660} y0={860} x1={660} y1={760} k={kk(f, 10, 18)} />
				</Zoom>
				<Txt x={560} y={1080} text="сосуды сжимаются" c={RED} k={pop(f, 12)} />
			</g>
		);
	}},
	{t: 18.9, C: ({f}) => (
		<g>
			<Finger x={330} y={820} s={1.1 - 0.15 * kk(f, 0, 30)} />
			<g transform="translate(760,640) scale(1.5) translate(-760,-640)"><Balloon x={760} y={640} k={kk(f, 0, 30)} /></g>
			<Txt x={540} y={1230} text="подушечка сдувается" k={pop(f, 8)} />
		</g>
	)},
	{t: 20.58, C: ({f}) => {
		const fold = kk(f, 0, 24);
		const top = (x: number) => 480 + Math.sin(x / 34) * 34 * fold;
		return (
			<g>
				<Finger x={250} y={980} s={0.7} wr={fold} />
				<Zoom cx={610} cy={640} r={300} fx={250} fy={860} id="z2">
					<path d={`M300,${top(300)} ${Array.from({length: 73}).map((_, i) => `L${300 + i * 10},${top(300 + i * 10)}`).join(' ')} L1020,1000 L300,1000 Z`} fill={SKIN} {...SW} />
					{[640, 780].map((y, i) => (
						<path key={i} d={`M300,${y} Q660,${y + (i ? -30 : 30)} 1020,${y}`} stroke={RED} strokeWidth={18} fill="none" />
					))}
				</Zoom>
				<Txt x={560} y={1080} text="кожа в складки" k={pop(f, 10)} />
			</g>
		);
	}},
	{t: 22.58, C: ({f, g}) => (
		<g>
			<Hero t={g} x={420} pose={{hand: [170, -340], handB: [-70, -150]}} face={{eyes: 'big', mouth: 'o', brows: 'up', look: [0.8, -0.2]}} />
			<g transform={`translate(${420 + 170 * 1.05 + 50},${1180 - 340 * 1.05 - 30}) scale(${pop(f)})`} {...SW}>
				<circle r={70} fill="#e6f4ff" />
				<path d="M50,50 L130,130" strokeWidth={22} />
			</g>
		</g>
	)},
	{t: 24.14, C: ({f, g}) => (
		<g>
			<Label x={540} y={430} text="1930-е" k={pop(f)} c={RED} />
			<Doodle x={330} y={1220} s={0.95} look="doctor" t={g} pose={{hand: [150, -300], handB: [-70, -150]}} face={{mouth: 'talk', brows: 'up', look: [0.8, 0], talk: Math.abs(Math.sin(g / 4)) * 0.6}} />
			<Doodle x={770} y={1220} s={0.95} look="tuft" t={g + 20} facing={-1} pose={{hand: [100, -280], handB: [-70, -150]}} face={{eyes: 'big', mouth: 'wavy', brows: 'worried', sweat: true}} />
			<rect x={770 - 100 * 0.95 - 20} y={1220 - 280 * 0.95 - 20} width={40} height={40} rx={8} fill="#fff" {...SW} strokeWidth={6} />
			<Txt x={540} y={560} text="врачи" k={pop(f, 8)} />
		</g>
	)},
	{t: 26.52, C: ({f}) => (
		<g>
			<Finger x={540} y={720} s={1.2} broken={f > 14} />
			{f > 14 ? <Txt x={540} y={1180} text="нерв повреждён" c={RED} k={pop(f, 14)} /> : null}
		</g>
	)},
	{t: 28.76, C: ({f, g}) => (
		<g>
			<Water y={1000} t={g} />
			<Finger x={330} y={720} s={0.95} wr={kk(f, 4, 30)} broken={false} />
			<Finger x={750} y={720} s={0.95} wr={0} broken />
			<Txt x={330} y={1320} text="нерв цел" s={0.8} />
			<Txt x={750} y={1320} text="повреждён" s={0.8} c={RED} />
			{f > 30 ? <Check x={330} y={420} k={kk(f, 30, 38)} /> : null}
		</g>
	)},
	{t: 30.34, C: ({f, g}) => (
		<g>
			<Water y={1000} t={g} />
			<Finger x={440} y={720} s={1.05} wr={0} broken />
			<Cross x={440} y={560} r={150} k={kk(f, 0, 10)} />
			<Hero {...mini} t={g} pose={{hand: [100, -470], handB: [-100, -470]}} face={{eyes: 'big', mouth: 'scream', brows: 'up'}} facing={-1} />
		</g>
	)},
	{t: 31.26, C: ({f}) => (
		<g {...SW}>
			<rect x={190} y={300} width={700} height={880} rx={20} fill="#fff" />
			<rect x={420} y={270} width={240} height={70} rx={14} fill="#bbb" />
			<text x={540} y={440} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={72} fill={INK} stroke="none">
				ТЕСТ
			</text>
			<g transform="translate(320,700) scale(0.42)">
				<Finger x={0} y={0} wr={1} />
			</g>
			<text x={420} y={660} fontFamily="Rubik" fontWeight={800} fontSize={50} fill={INK} stroke="none">
				морщится
			</text>
			<text x={420} y={720} fontFamily="Rubik" fontWeight={800} fontSize={40} fill="#2fae4f" stroke="none">
				нерв в порядке
			</text>
			<Check x={820} y={760} s={0.8} k={kk(f, 16, 26)} />
			{f > 34 ? (
				<g>
					<g transform="translate(320,1000) scale(0.42)">
						<Finger x={0} y={0} />
					</g>
					<text x={420} y={960} fontFamily="Rubik" fontWeight={800} fontSize={50} fill={INK} stroke="none">
						гладкий
					</text>
					<text x={420} y={1020} fontFamily="Rubik" fontWeight={800} fontSize={40} fill={RED} stroke="none">
						нерв повреждён
					</text>
					<Cross x={820} y={1070} r={30} k={kk(f, 40, 48)} />
				</g>
			) : null}
		</g>
	)},
	{t: 35.2, C: ({f, g}) => (
		<g>
			<Hero t={g} pose={{hand: [130, -190], handB: [-130, -190]}} face={{eyes: 'side', mouth: 'wavy', brows: 'one', look: [0, -0.3]}} />
			<Txt x={540} y={300} text="зачем?" c={RED} s={1.4} k={pop(f, 4)} />
		</g>
	)},
	{t: 36.84, C: ({f}) => (
		<g transform={`translate(${-600 * (1 - Math.min(1, pop(f)))},0)`}>
			<Car x={540} y={820} s={1.3} />
		</g>
	)},
	{t: 38.52, C: ({f}) => (
		<g>
			<Tread x={540} y={720} f={f} s={1.0} />
			<Txt x={540} y={1180} text="протектор" c={RED} k={pop(f, 6)} />
		</g>
	)},
	{t: 41.42, C: ({f, g}) => (
		<g>
			<g transform="translate(270,700) scale(0.55)">
				<Tread x={0} y={0} f={f} />
			</g>
			<Label x={520} y={740} text="=" />
			<Finger x={760} y={780} s={0.85} wr={1} />
			<Hero x={540} y={1300} s={0.5} t={g} pose={{hand: [40, -470], handB: [-70, -150]}} face={{eyes: 'closed', mouth: 'smirk', brows: 'up'}} />
		</g>
	)},
	{t: 43.16, C: ({f, g}) => (
		<g>
			<Label x={540} y={430} text="2013" k={pop(f)} c={RED} />
			<Doodle x={430} y={1220} s={1.0} look="tuft" t={g} pose={{hand: [150, -300], handB: [-70, -150]}} face={{mouth: 'smile', brows: 'up', look: [0.8, 0]}} />
			<Stopwatch x={740} y={830} f={f} s={1.1} />
			<Txt x={540} y={560} text="эксперимент" k={pop(f, 8)} />
		</g>
	)},
	{t: 45.94, C: ({f}) => (
		<g>
			<Txt x={540} y={330} text="морщинистые пальцы" s={0.9} />
			<Bowl x={250} y={620} n={6} wet />
			<Bowl x={830} y={620} n={Math.min(8, Math.floor(f / 14))} wet />
			<Carry x0={250} x1={830} y={560} f={f} p={14} wr />
			<Txt x={540} y={790} text="гладкие пальцы" s={0.9} />
			<Bowl x={250} y={1080} n={6} wet />
			<Bowl x={830} y={1080} n={Math.min(8, Math.floor(f / 24))} wet />
			<Carry x0={250} x1={830} y={1020} f={f} p={24} />
			{f > 60 ? <Trophy x={540} y={600} k={pop(f, 60)} /> : null}
			{f > 60 ? <Txt x={540} y={720} text="быстрее!" c="#2fae4f" k={pop(f, 62)} /> : null}
		</g>
	)},
	{t: 49.88, C: ({f}) => {
		const n = Math.min(8, Math.floor(f / 7));
		return (
			<g>
				<Txt x={540} y={360} text="сухие шарики" />
				<Bowl x={300} y={620} n={8 - n} />
				<Bowl x={780} y={620} n={n} />
				<Bowl x={300} y={960} n={8 - n} />
				<Bowl x={780} y={960} n={n} />
				<Label x={540} y={1180} text="=" s={1.2} k={pop(f, 30)} rot={0} />
				<Txt x={540} y={1250} text="без разницы" k={pop(f, 34)} />
			</g>
		);
	}},
	{t: 52.64, C: ({f, g}) => (
		<g>
			{Array.from({length: 14}).map((_, i) => (
				<path key={i} d={`M${100 + ((i * 137) % 880)},${200 + ((g * 14 + i * 90) % 700)} l-14,40`} {...SW} stroke={BLUE} strokeWidth={8} />
			))}
			<Hand x={420} y={860} s={1.3} wr />
			<Txt x={420} y={1200} text="протектор" c={RED} k={pop(f, 20)} />
			<Hero x={860} y={1250} s={0.55} t={g} pose={{hand: [60, -470], handB: [-70, -150]}} face={{eyes: 'star', mouth: 'grin'}} facing={-1} />
		</g>
	)},
	{t: 55.66, C: ({g}) => (
		<g>
			<Hero t={g} pose={{hand: [110, -480 + Math.sin(g / 3) * 30], handB: [-70, -150]}} face={{eyes: 'happy', mouth: 'grin'}} />
			<Arrow x0={900} y0={1100} x1={900} y1={700} k={kk(g % 40, 0, 20)} />
		</g>
	)},
];

/* ------------------------------------------------------------ subtitles */
type Sub = {w: string; s: number; e: number};
const Subtitle: React.FC<{f: number}> = ({f}) => {
	const t = f / FPS;
	const list = SUBS as Sub[];
	let i = -1;
	for (let k = 0; k < list.length; k++) if (list[k].s <= t + 0.02) i = k;
	if (i < 0) return null;
	const sub = list[i];
	if (t > sub.e + 0.6) return null;
	const k = pop(f, sec(sub.s));
	const word = sub.w.replace(/[,.:;!?…]+$/, '').replace(/^[«"]/, '');
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center'}}>
			<span style={{display: 'inline-block', transform: `scale(${0.8 + 0.2 * k})`, fontFamily: 'Rubik', fontWeight: 900, fontSize: 112, color: '#fff', WebkitTextStroke: '16px #111', paintOrder: 'stroke', letterSpacing: 1}}>{word}</span>
		</div>
	);
};

export const Short: React.FC<{frame?: number}> = ({frame}) => {
	const cur = useCurrentFrame();
	const g = frame ?? cur;
	let bi = 0;
	for (let i = 0; i < BEATS.length; i++) if (sec(BEATS[i].t) <= g) bi = i;
	const b = BEATS[bi];
	const f = g - sec(b.t);
	const k = pop(f);
	const B = b.C;
	return (
		<AbsoluteFill style={{background: '#fff'}}>
			<svg viewBox={`0 0 ${W} 1920`} width={W} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<Wobble id={`wob${frame ?? ""}`} t={g} amount={3.4} />
				</defs>
				<g filter={`url(#wob${frame ?? ""})`} transform={`translate(540,780) scale(${1.08 + 0.12 * k}) rotate(${(1 - k) * -3}) translate(-540,-800)`}>
					<B f={f} g={g} />
				</g>
			</svg>
			<Subtitle f={g} />
			<AbsoluteFill style={{background: '#fff', opacity: interpolate(g, [0, 3], [1, 0], {extrapolateRight: 'clamp'})}} />
		</AbsoluteFill>
	);
};
export const BEAT_TIMES = BEATS.map((b) => b.t);
