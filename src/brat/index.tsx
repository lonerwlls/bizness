import { Composition, registerRoot } from "remotion";
import { Ch1, TOTAL, FPS, MARKS } from "./ch1";
registerRoot(() => <Composition id="Fin-brat1" component={Ch1} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} defaultProps={{ marks: MARKS }} />);
