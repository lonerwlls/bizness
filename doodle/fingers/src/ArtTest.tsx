import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

export const OUTLINE = 'drop-shadow(4px 0 0 #111) drop-shadow(-4px 0 0 #111) drop-shadow(0 4px 0 #111) drop-shadow(0 -4px 0 #111)';
const N = ['bathtub', 'car', 'brain', 'grapes', 'foot', 'hand', 'magnifier', 'stopwatch', 'trophy', 'clipboard', 'balloon', 'droplet', 'bolt', 'check', 'cross', 'question', 'clock', 'doctor', 'scientist', 'testtube', 'microscope', 'wave', 'bandage', 'thumbsup', 'pointup', 'rain', 'bubbles', 'bath', 'calendar', 'man', 'bowl', 'raised', 'pinch', 'hourglass', 'tired', 'umbrella', 'books', 'wheel', 'blue', 'stethoscope'];
export const ArtTest: React.FC = () => (
	<AbsoluteFill style={{background: '#fff', flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', padding: 20}}>
		{N.map((n) => (
			<div key={n} style={{width: 186, height: 200, textAlign: 'center', fontSize: 22, fontFamily: 'Rubik'}}>
				<Img src={staticFile(`fl/${n}.svg`)} style={{width: 140, height: 140, filter: OUTLINE}} />
				<div>{n}</div>
			</div>
		))}
	</AbsoluteFill>
);
