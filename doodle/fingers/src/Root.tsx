import React from 'react';
import {Composition} from 'remotion';
import {CharSheet} from './Sheet';

export const Root: React.FC = () => (
	<>
		<Composition id="CharSheet" component={CharSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
	</>
);
