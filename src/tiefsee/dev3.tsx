// только для проверки частей 3–4 стоп-кадрами
import { Composition, registerRoot } from "remotion";
import { P3_FRAMES, Part3 } from "./part3";
registerRoot(() => <><Composition id="TS-p3" component={Part3} durationInFrames={P3_FRAMES} fps={30} width={1920} height={1080} /></>);
