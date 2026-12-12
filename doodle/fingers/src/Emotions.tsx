import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DFace, Doodle, Wobble} from './Doodle';

const E: [string, DFace][] = [
	['рассказывает', {mouth: 'talk', brows: 'up'}],
	['улыбка', {mouth: 'smile', brows: 'up'}],
	['хохочет', {eyes: 'happy', mouth: 'laugh', blush: true}],
	['шок', {eyes: 'big', mouth: 'scream', brows: 'up'}],
	['удивлён', {mouth: 'o', brows: 'up'}],
	['хитрый', {eyes: 'half', mouth: 'smirk', brows: 'one'}],
	['не понял', {mouth: 'wavy', brows: 'one', eyes: 'side'}],
	['страшно', {eyes: 'big', mouth: 'wavy', brows: 'worried', sweat: true}],
	['злится', {mouth: 'teeth', brows: 'down', anger: true}],
	['грустит', {eyes: 'closed', mouth: 'frown', brows: 'worried', tear: true}],
	['восторг', {eyes: 'star', mouth: 'grin'}],
	['влюблён', {eyes: 'heart', mouth: 'smile', blush: true}],
	['подмигнул', {wink: true, mouth: 'tongue'}],
	['ошалел', {eyes: 'x', mouth: 'wavy'}],
	['скучно', {eyes: 'half', mouth: 'flat'}],
	['гордый', {eyes: 'closed', mouth: 'smirk', brows: 'up'}],
];
export const Emotions: React.FC = () => (
	<AbsoluteFill style={{background: '#fff'}}>
		<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
			<defs>
				<Wobble id="we" t={0} />
			</defs>
			{E.map(([n, fc], i) => {
				const x = 130 + (i % 8) * 237;
				const y = i < 8 ? 450 : 970;
				return (
					<g key={n}>
						<Doodle x={x} y={y} s={0.62} look="cap" face={fc} t={30} filter="we" pose={{hand: [70, -150], handB: [-70, -150]}} />
						<text x={x} y={y + 55} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={34} fill="#111">
							{n}
						</text>
					</g>
				);
			})}
		</svg>
	</AbsoluteFill>
);
