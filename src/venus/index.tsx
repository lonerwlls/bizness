// Ролик «Wie lange würdest DU auf der Venus überleben?» (немецкий). Части Ven-p1…, весь ролик Ven-full.
import { Composition, registerRoot } from "remotion";
import { VenusPart1 } from "./part1";
import { FRAMES } from "./timeline";

registerRoot(() => (
  <>
    <Composition id="Ven-p1" component={VenusPart1} durationInFrames={FRAMES[0]} fps={30} width={1920} height={1080} />
  </>
));
