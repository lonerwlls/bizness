// «Wie lange würdest DU in Ameisengröße überleben?» — части AM-p1 … AM-p6. Рендер: --gl=swangle
import { Composition, registerRoot } from "remotion";
import { AM1, AM2, AM3, AM4, AM5, AM6 } from "./parts";
import { FRAMES } from "./timeline";

const ALL = [AM1, AM2, AM3, AM4, AM5, AM6];
registerRoot(() => (
  <>
    {ALL.map((P, i) => <Composition key={i} id={`AM-p${i + 1}`} component={P} durationInFrames={FRAMES[i]} fps={30} width={1920} height={1080} />)}
  </>
));
