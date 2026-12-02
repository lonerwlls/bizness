import React from "react";
import { Composition, registerRoot } from "remotion";
import { AloneSample, SAMPLE_END } from "./sample";

const Root: React.FC = () => <Composition id="Alone-sample" component={AloneSample} durationInFrames={SAMPLE_END} fps={30} width={1080} height={1920} />;
registerRoot(Root);
