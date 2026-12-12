import React from 'react';

/* The doodle narrator: a marker-drawn stickman on white paper. Lines "boil" (re-jitter every 3 frames)
   like a hand-drawn animation. Local coords: feet at (0,0), head centre at (0,-430), head radius 80. */
export const INK = '#111';
export type Look = 'tuft' | 'cap' | 'doctor';
export type DPose = {hand?: [number, number]; handB?: [number, number]; step?: number; lean?: number; head?: number};
export type Eyes = 'dot' | 'happy' | 'big' | 'half' | 'closed' | 'star' | 'heart' | 'x' | 'side';
export type DFace = {
	mouth?: 'smile' | 'grin' | 'o' | 'flat' | 'frown' | 'talk' | 'laugh' | 'smirk' | 'wavy' | 'teeth' | 'tongue' | 'scream';
	eyes?: Eyes;
	brows?: 'up' | 'down' | 'worried' | 'none' | 'one';
	look?: [number, number];
	wink?: boolean;
	sweat?: boolean;
	blush?: boolean;
	tear?: boolean;
	anger?: boolean;
	talk?: number;
};

/* the "boiling" hand-drawn line filter (put one per svg, seed changes every 3 frames) */
export const Wobble: React.FC<{id: string; t: number; amount?: number}> = ({id, t, amount = 3.2}) => (
	<filter id={id} x="-10%" y="-10%" width="120%" height="120%">
		<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={Math.floor(t / 3) % 7} result="n" />
		<feDisplacementMap in="SourceGraphic" in2="n" scale={amount} xChannelSelector="R" yChannelSelector="G" />
	</filter>
);

const limb = (a: [number, number], b: [number, number], bend: number) => {
	const mx = (a[0] + b[0]) / 2;
	const my = (a[1] + b[1]) / 2;
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const len = Math.hypot(dx, dy) || 1;
	return `M${a[0]},${a[1]} Q${mx + (-dy / len) * bend},${my + (dx / len) * bend} ${b[0]},${b[1]}`;
};

export const Doodle: React.FC<{x: number; y: number; s?: number; look?: Look; pose?: DPose; face?: DFace; t: number; filter?: string; facing?: 1 | -1}> = ({x, y, s = 1, look = 'tuft', pose = {}, face = {}, t, filter, facing = 1}) => {
	const HX = 0;
	const HY = -430;
	const R = 80;
	const neck: [number, number] = [0, HY + R];
	const hip: [number, number] = [0, -170];
	const sh: [number, number] = [0, -300];
	const hand = pose.hand ?? [70, -150];
	const handB = pose.handB ?? [-70, -150];
	const st = pose.step ?? 0;
	const lean = pose.lean ?? 0;
	const [lx, ly] = face.look ?? [0.15, 0];
	const talk = face.talk ?? 0;
	const mouth = talk > 0.45 ? 'talk' : talk > 0.15 ? 'o' : face.mouth ?? 'smile';
	const blink = !face.wink && (t + 17) % 97 < 4;
	const brows = face.brows ?? 'none';
	const ex = lx * 10;
	const ey = ly * 8;
	return (
		<g transform={`translate(${x},${y}) scale(${s * facing},${s})`} filter={filter ? `url(#${filter})` : undefined} stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
			{/* legs */}
			<path d={limb(hip, [-34 - st * 40, -4], 6)} />
			<path d={limb(hip, [34 + st * 40, -4], -6)} />
			<g transform={`rotate(${lean},${hip[0]},${hip[1]})`}>
				{/* body + arms */}
				<path d={`M${neck[0]},${neck[1]} L${hip[0]},${hip[1]}`} />
				<path d={limb(sh, handB, -14)} />
				<path d={limb(sh, hand, 14)} />
				{/* head */}
				<g transform={`rotate(${(pose.head ?? 0) + talk * 5 * Math.sin(t / 3)},${HX},${HY + R})`}>
					<circle cx={HX} cy={HY} r={R} fill="#fff" />
					{/* eyes */}
					{(() => {
						const E = face.eyes ?? 'dot';
						const pos: [number, number][] = [[HX - 28, HY - 6], [HX + 28, HY - 6]];
						if (face.wink) return (
							<>
								<path d={`M${HX - 40},${HY - 6} q12,-12 24,0`} />
								<circle cx={HX + 28 + ex} cy={HY - 6 + ey} r={10} fill={INK} stroke="none" />
							</>
						);
						if (blink && (E === 'dot' || E === 'big' || E === 'side')) return pos.map(([x0, y0], i) => <path key={i} d={`M${x0 - 12},${y0} l24,0`} />);
						return pos.map(([x0, y0], i) => {
							if (E === 'happy') return <path key={i} d={`M${x0 - 14},${y0 + 4} q14,-18 28,0`} />;
							if (E === 'closed') return <path key={i} d={`M${x0 - 14},${y0} q14,10 28,0`} />;
							if (E === 'half') return (
								<g key={i}>
									<circle cx={x0 + ex} cy={y0 + 4} r={10} fill={INK} stroke="none" />
									<path d={`M${x0 - 16},${y0 - 2} l32,0`} strokeWidth={8} />
								</g>
							);
							if (E === 'big') return (
								<g key={i}>
									<circle cx={x0} cy={y0 - 4} r={22} fill="#fff" strokeWidth={6} />
									<circle cx={x0 + ex * 0.8} cy={y0 - 4 + ey} r={6} fill={INK} stroke="none" />
								</g>
							);
							if (E === 'side') return <circle key={i} cx={x0 + 12} cy={y0} r={9} fill={INK} stroke="none" />;
							if (E === 'x') return <path key={i} d={`M${x0 - 11},${y0 - 11} l22,22 M${x0 + 11},${y0 - 11} l-22,22`} strokeWidth={7} />;
							if (E === 'star') return <path key={i} d={`M${x0},${y0 - 20} l6,13 14,2 -10,10 3,14 -13,-7 -13,7 3,-14 -10,-10 14,-2 Z`} fill="#ffd23c" strokeWidth={4} />;
							if (E === 'heart') return <path key={i} d={`M${x0},${y0 + 14} l-16,-16 q-8,-12 4,-18 q8,-3 12,6 q4,-9 12,-6 q12,6 4,18 Z`} fill="#e8463c" strokeWidth={4} />;
							return <circle key={i} cx={x0 + ex} cy={y0 + ey} r={10} fill={INK} stroke="none" />;
						});
					})()}
					{brows === 'up' ? <path d={`M${HX - 44},${HY - 36} q14,-10 28,-2 M${HX + 16},${HY - 38} q14,-8 28,2`} strokeWidth={7} /> : null}
					{brows === 'down' ? <path d={`M${HX - 44},${HY - 38} l28,10 M${HX + 44},${HY - 38} l-28,10`} strokeWidth={7} /> : null}
					{brows === 'worried' ? <path d={`M${HX - 44},${HY - 28} l28,-10 M${HX + 44},${HY - 28} l-28,-10`} strokeWidth={7} /> : null}
					{brows === 'one' ? <path d={`M${HX - 44},${HY - 30} l28,0 M${HX + 16},${HY - 40} q14,-12 28,-2`} strokeWidth={7} /> : null}
					{/* mouth */}
					{mouth === 'smile' ? <path d={`M${HX - 26},${HY + 26} q26,22 52,0`} /> : null}
					{mouth === 'grin' ? <path d={`M${HX - 30},${HY + 22} q30,40 60,0 Z`} fill={INK} /> : null}
					{mouth === 'laugh' ? (
						<g>
							<path d={`M${HX - 36},${HY + 16} q36,56 72,0 Z`} fill={INK} />
							<path d={`M${HX - 16},${HY + 38} q16,10 32,0`} stroke="#e8463c" strokeWidth={8} />
						</g>
					) : null}
					{mouth === 'o' ? <ellipse cx={HX + 2} cy={HY + 34} rx={10} ry={13} fill={INK} stroke="none" /> : null}
					{mouth === 'scream' ? <ellipse cx={HX + 2} cy={HY + 40} rx={18} ry={26} fill={INK} stroke="none" /> : null}
					{mouth === 'talk' ? <ellipse cx={HX + 2} cy={HY + 34} rx={20} ry={16} fill={INK} stroke="none" /> : null}
					{mouth === 'flat' ? <path d={`M${HX - 22},${HY + 32} l44,0`} /> : null}
					{mouth === 'frown' ? <path d={`M${HX - 24},${HY + 40} q24,-18 48,0`} /> : null}
					{mouth === 'smirk' ? <path d={`M${HX - 22},${HY + 34} q22,6 44,-12`} /> : null}
					{mouth === 'wavy' ? <path d={`M${HX - 30},${HY + 34} q7.5,-10 15,0 t15,0 t15,0 t15,0`} strokeWidth={7} /> : null}
					{mouth === 'teeth' ? (
						<g>
							<rect x={HX - 30} y={HY + 22} width={60} height={22} rx={6} fill="#fff" strokeWidth={6} />
							<path d={`M${HX - 30},${HY + 33} l60,0 M${HX - 10},${HY + 22} l0,22 M${HX + 10},${HY + 22} l0,22`} strokeWidth={4} />
						</g>
					) : null}
					{mouth === 'tongue' ? (
						<g>
							<path d={`M${HX - 26},${HY + 24} q26,22 52,0`} />
							<path d={`M${HX + 2},${HY + 32} q2,22 14,18 q10,-4 4,-20`} fill="#f58aa0" strokeWidth={5} />
						</g>
					) : null}
					{face.blush ? (
						<g stroke="none" fill="#f58aa0" opacity={0.6}>
							<ellipse cx={HX - 50} cy={HY + 18} rx={14} ry={8} />
							<ellipse cx={HX + 50} cy={HY + 18} rx={14} ry={8} />
						</g>
					) : null}
					{face.tear ? <path d={`M${HX - 30},${HY + 8} q-8,18 0,24 q8,-6 0,-24 Z`} fill="#7cc8ff" strokeWidth={4} /> : null}
					{face.sweat ? <path d={`M${HX + 64},${HY - 30} q-8,16 0,20 q8,-4 0,-20 Z`} fill="#7cc8ff" strokeWidth={4} /> : null}
					{face.anger ? <path d={`M${HX + 58},${HY - 70} l10,10 M${HX + 78},${HY - 70} l-10,10 M${HX + 58},${HY - 50} l10,-10 M${HX + 78},${HY - 50} l-10,-10`} stroke="#e8463c" strokeWidth={7} /> : null}
					{/* the look */}
					{look === 'tuft' ? (
						<g>
							<path d={`M${HX - 6},${HY - R + 2} q-10,-40 -34,-46 M${HX + 4},${HY - R + 2} q4,-48 22,-60 M${HX + 12},${HY - R + 4} q22,-28 48,-24`} strokeWidth={8} />
							<circle cx={HX - 28} cy={HY - 6} r={26} strokeWidth={6} />
							<circle cx={HX + 28} cy={HY - 6} r={26} strokeWidth={6} />
							<path d={`M${HX - 2},${HY - 8} l4,0`} strokeWidth={6} />
						</g>
					) : null}
					{look === 'cap' ? (
						<g>
							<path d={`M${HX - 79},${HY - 42} Q${HX - 76},${HY - 116} ${HX},${HY - 116} Q${HX + 76},${HY - 116} ${HX + 79},${HY - 42} Z`} fill="#e8463c" />
							<path d={`M${HX - 66},${HY - 52} L${HX - 160},${HY - 46} Q${HX - 166},${HY - 32} ${HX - 150},${HY - 30} L${HX - 66},${HY - 36} Z`} fill="#e8463c" strokeWidth={6} />
						</g>
					) : null}
					{look === 'doctor' ? (
						<g>
							<path d={`M${HX - 78},${HY - 30} Q${HX},${HY - 70} ${HX + 78},${HY - 30}`} strokeWidth={7} />
							<circle cx={HX - 4} cy={HY - 58} r={24} fill="#cfe8f7" strokeWidth={6} />
							<circle cx={HX - 4} cy={HY - 58} r={9} fill="#fff" strokeWidth={4} />
						</g>
					) : null}
				</g>
				{look === 'doctor' ? <path d={`M-30,${neck[1] + 6} q-6,70 30,90 q36,-20 30,-90 M0,${neck[1] + 96} l0,26`} strokeWidth={6} stroke="#3a8ad8" /> : null}
				{look === 'doctor' ? <circle cx={0} cy={neck[1] + 128} r={9} fill="#3a8ad8" strokeWidth={4} /> : null}
			</g>
		</g>
	);
};
