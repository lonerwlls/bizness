// только для проверки части 4 стоп-кадрами
import { Composition, registerRoot } from "remotion";
import { P4_FRAMES, Part4 } from "./part4";
registerRoot(() => <><Composition id="TS-p4" component={Part4} durationInFrames={P4_FRAMES} fps={30} width={1920} height={1080} /></>);
