import { Composition, registerRoot } from "remotion";
import { Tuer } from "./tuer";
registerRoot(() => <Composition id="Fin-tuer" component={Tuer} durationInFrames={90} fps={30} width={1080} height={1920} />);
