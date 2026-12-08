// только для проверки части 2 стоп-кадрами (не мешает рендеру части 1)
import { Composition, registerRoot } from "remotion";
import { P2_FRAMES, Part2 } from "./part2";
registerRoot(() => <Composition id="TS-p2" component={Part2} durationInFrames={P2_FRAMES} fps={30} width={1920} height={1080} />);
