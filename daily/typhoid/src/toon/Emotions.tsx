import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HAND} from '../kit/ui';
import {CAST} from './cast';
import {Face, Pose, Toon} from './Toon';

/* reference sheet for the toon-characters skill: the same character with every emotion and gesture */
const FACES: [string, Face][] = [
	['calm', {mouth: 'closed', brows: 'flat'}],
	['smile', {mouth: 'smile', brows: 'up'}],
	['grin', {mouth: 'grin', brows: 'up'}],
	['sly', {mouth: 'smirk', brows: 'sly', lids: 'sly'}],
	['shock "o"', {mouth: 'o', brows: 'up'}],
	['worried', {mouth: 'frown', brows: 'worried', sweat: true}],
	['angry', {mouth: 'wide', brows: 'down'}],
	['tired / sad', {mouth: 'frown', brows: 'worried', lids: 'sleepy'}],
	['$ eyes', {mouth: 'grin', dollar: true}],
	['talking', {mouth: 'open', brows: 'up'}],
];
const POSES: [string, Pose][] = [
	['hands on hips', {hand: [72, -86], handB: [-72, -86]}],
	['finger up', {hand: [40, -300], handB: [-72, -86]}],
	['both up', {hand: [90, -250], handB: [-90, -250]}],
	['shrug', {hand: [120, -170], handB: [-120, -170]}],
	['holds item', {hand: [100, -170], handB: [-72, -86]}],
	['arms crossed', {hand: [40, -150], handB: [-40, -150]}],
	['walking', {step: 0.8, hand: [44, -110], handB: [-44, -110]}],
	['running', {step: 1, hand: [80, -70], handB: [-90, -200], lean: 14}],
	['sitting', {sit: 1, hand: [80, -110], handB: [40, -120]}],
	['leaning in', {hand: [150, -200], handB: [-60, -110], lean: 10}],
];
export const ToonEmotions: React.FC = () => (
	<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #3a3f55 0%, #15161f 90%)'}}>
		<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
			{FACES.map(([n, face], i) => (
				<g key={n}>
					<Toon id={'em' + i} r={CAST.soperBare} x={110 + i * 190} y={470} s={0.78} t={30} face={{...face, blink: false, look: [0.3, -0.1]}} pose={{hand: [72, -86], handB: [-72, -86]}} />
					<text x={110 + i * 190} y={515} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={30} fill="#f2d27a">{n}</text>
				</g>
			))}
			{POSES.map(([n, pose], i) => (
				<g key={n}>
					<Toon id={'po' + i} r={CAST.mary} x={110 + i * 190} y={pose.sit ? 970 : 1000} s={0.78} t={30} face={{mouth: 'smile', brows: 'up', blink: false}} pose={pose} />
					<text x={110 + i * 190} y={1050} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={30} fill="#f2d27a">{n}</text>
				</g>
			))}
		</svg>
	</AbsoluteFill>
);
