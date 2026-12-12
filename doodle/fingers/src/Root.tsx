import React from 'react';
import {AbsoluteFill, Composition, continueRender, delayRender, staticFile} from 'remotion';
import {CharSheet} from './Sheet';
import {Emotions} from './Emotions';
import {ArtTest} from './ArtTest';
import {DUR, Short} from './Short';

const css = document.createElement('style');
css.textContent = `@font-face{font-family:'Rubik';src:url('${staticFile('fonts/Rubik.ttf')}');font-weight:300 900}`;
document.head.appendChild(css);
const useFont = () => {
	const [h] = React.useState(() => delayRender('font', {timeoutInMilliseconds: 60000}));
	React.useEffect(() => {
		let done = false;
		const go = () => {
			if (!done) {
				done = true;
				continueRender(h);
			}
		};
		document.fonts.load("900 40px 'Rubik'").then(go, go);
		setTimeout(go, 15000);
	}, [h]);
};

/* storyboard: frames of the short in a grid (inputProps.frames) */
const Board: React.FC<{frames: number[]}> = ({frames}) => {
	const cols = 8;
	const cw = 1920 / cols;
	const ch = (cw * 16) / 9;
	return (
		<AbsoluteFill style={{background: '#222'}}>
			{frames.map((fr, i) => (
				<div key={i} style={{position: 'absolute', left: (i % cols) * cw, top: Math.floor(i / cols) * ch, width: cw, height: ch, overflow: 'hidden', border: '2px solid #222'}}>
					<div style={{width: 1080, height: 1920, transform: `scale(${cw / 1080})`, transformOrigin: '0 0', position: 'relative'}}>
						<Short frame={fr} />
					</div>
					<div style={{position: 'absolute', left: 6, top: 4, color: '#e33', fontFamily: 'Rubik', fontWeight: 900, fontSize: 22}}>{(fr / 30).toFixed(1)}s</div>
				</div>
			))}
		</AbsoluteFill>
	);
};

export const Root: React.FC = () => {
	useFont();
	return (
		<>
			<Composition id="Short" component={Short} durationInFrames={DUR} fps={30} width={1080} height={1920} />
			<Composition id="Board" component={Board} durationInFrames={1} fps={30} width={1920} height={1920} defaultProps={{frames: [0]}} />
			<Composition id="ArtTest" component={ArtTest} durationInFrames={1} fps={30} width={1920} height={1080} />
			<Composition id="Emotions" component={Emotions} durationInFrames={1} fps={30} width={1920} height={1080} />
			<Composition id="CharSheet" component={CharSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
		</>
	);
};
