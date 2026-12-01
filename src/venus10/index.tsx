// «Wie lange würdest DU auf der Venus überleben?» — 10-минутная 3D-версия. Части VX-p1 …  Рендер: --gl=swangle
import { Composition, registerRoot } from "remotion";
import { P1_FRAMES, VenusXPart1 } from "./part1";

registerRoot(() => (
  <>
    <Composition id="VX-p1" component={VenusXPart1} durationInFrames={P1_FRAMES} fps={30} width={1920} height={1080} />
  </>
));
