import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {Doodle, DFace, DPose, Look, Wobble} from './Doodle';

const fontCss = document.createElement('style');
fontCss.textContent = `@font-face{font-family:'Rubik';src:url('${staticFile('fonts/Rubik.ttf')}');font-weight:300 900}`;
document.head.appendChild(fontCss);

const LOOKS: [Look, string][] = [
	['tuft', 'А — хохолок и очки'],
	['cap', 'Б — красная кепка'],
	['doctor', 'В — доктор'],
];
const POSES: [DPose, DFace][] = [
	[{hand: [150, -380], handB: [-60, -150]}, {mouth: 'smile', brows: 'up'}],
	[{hand: [110, -470], handB: [-110, -470]}, {mouth: 'o', brows: 'up'}],
	[{hand: [40, -360], handB: [-70, -180], head: 8}, {mouth: 'flat', brows: 'worried', look: [0.6, -0.6]}],
];
export const CharSheet: React.FC = () => {
	const [h] = React.useState(() => delayRender('font'));
	React.useEffect(() => {
		document.fonts.load("800 40px 'Rubik'").then(() => continueRender(h), () => continueRender(h));
	}, [h]);
	return (
		<AbsoluteFill style={{background: '#fff'}}>
			<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
				<defs>
					<Wobble id="wb" t={0} />
				</defs>
				{LOOKS.map(([lk, name], i) => (
					<g key={lk}>
						{POSES.map(([p, fc], j) => (
							<Doodle key={j} x={150 + i * 640 + j * 170} y={900} s={0.85} look={lk} pose={p} face={fc} t={30} filter="wb" />
						))}
						<text x={320 + i * 640} y={1010} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={38} fill="#111">
							{name}
						</text>
					</g>
				))}
			</svg>
		</AbsoluteFill>
	);
};
