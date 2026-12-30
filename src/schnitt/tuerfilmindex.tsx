import { Composition, registerRoot } from "remotion";
import { DAUER, TuerFilm } from "./tuerfilm";
registerRoot(() => <Composition id="Fin-tuerfilm" component={TuerFilm} durationInFrames={Math.round(DAUER * 30)} fps={30} width={1080} height={1920} />);
