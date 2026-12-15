// «Wie lange überlebst du auf Io?» Рендер: --gl=swangle
import { Composition, registerRoot } from "remotion";
import { IoPart1, P1_FRAMES } from "./part1";
import { IoPart2, P2_FRAMES } from "./part2";
import { IoPart3, P3_FRAMES } from "./part3";
import { IoPart4, P4_FRAMES } from "./part4";
registerRoot(() => (
  <>
    <Composition id="IO-p1" component={IoPart1} durationInFrames={P1_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="IO-p2" component={IoPart2} durationInFrames={P2_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="IO-p3" component={IoPart3} durationInFrames={P3_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="IO-p4" component={IoPart4} durationInFrames={P4_FRAMES} fps={30} width={1920} height={1080} />
  </>
));
