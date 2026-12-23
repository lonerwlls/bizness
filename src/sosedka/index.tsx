import { Composition, registerRoot } from "remotion";
import { DUR, Proba } from "./proba";
registerRoot(() => <Composition id="Sosedka-proba" component={Proba} durationInFrames={DUR * 30} fps={30} width={1920} height={1080} />);
