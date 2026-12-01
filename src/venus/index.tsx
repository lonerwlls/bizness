// Ролик «Wie lange würdest DU auf der Venus überleben?» (немецкий). Части Ven-p1…p7, весь ролик Ven-full.
import { Composition, Series, registerRoot } from "remotion";
import { VenusPart1 } from "./part1";
import { VENUS_PARTS } from "./parts";
import { FRAMES, TOTAL } from "./timeline";

const ALL = [VenusPart1, ...VENUS_PARTS];
const Full = () => (
  <Series>
    {ALL.map((P, i) => <Series.Sequence key={i} durationInFrames={FRAMES[i]}><P fade={i === ALL.length - 1} /></Series.Sequence>)}
  </Series>
);

registerRoot(() => (
  <>
    {ALL.map((P, i) => <Composition key={i} id={`Ven-p${i + 1}`} component={P} durationInFrames={FRAMES[i]} fps={30} width={1920} height={1080} />)}
    <Composition id="Ven-full" component={Full} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
  </>
));
