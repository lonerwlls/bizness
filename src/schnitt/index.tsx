import { Composition, registerRoot } from "remotion";
import { Blatt } from "./held";
registerRoot(() => <Composition id="Fin-held" component={Blatt} durationInFrames={1} fps={30} width={2100} height={1500} />);
