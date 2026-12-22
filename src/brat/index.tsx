import { Composition, registerRoot } from "remotion";
import { Ch1, TOTAL, FPS, MARKS } from "./ch1";
import { Ch2, TOTAL2, MARKS2 } from "./ch2";
import { Ch3, TOTAL3, MARKS3 } from "./film";
import { Chars } from "./chars";
const P = { fps: FPS, width: 1920, height: 1080 };
registerRoot(() => <><Composition id="Fin-brat1" component={Ch1} durationInFrames={TOTAL} {...P} defaultProps={{ marks: MARKS }} /><Composition id="Fin-brat2" component={Ch2} durationInFrames={TOTAL2} {...P} defaultProps={{ marks: MARKS2 }} /><Composition id="Fin-brat3" component={Ch3} durationInFrames={TOTAL3} {...P} defaultProps={{ marks: MARKS3 }} /><Composition id="Fin-bratchars" component={Chars} durationInFrames={4} {...P} defaultProps={{ marks: {} }} /></>);
