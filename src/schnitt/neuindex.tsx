import { Composition, registerRoot } from "remotion";
import { Neu, DAUER } from "./neu";
registerRoot(() => <Composition id="Fin-neu" component={Neu} durationInFrames={DAUER * 30} fps={30} width={1080} height={1920} />);
