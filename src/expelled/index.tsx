import React from "react";
import { Composition, registerRoot } from "remotion";
import { ExpelledSample, SAMPLE_END } from "./sample";

const Root: React.FC = () => <Composition id="Expelled-sample" component={ExpelledSample} durationInFrames={SAMPLE_END} fps={30} width={1080} height={1920} />;
registerRoot(Root);
