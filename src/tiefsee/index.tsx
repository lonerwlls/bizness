// «Wie lange überlebst du im Marianengraben?» — проба. Рендер: --gl=swangle
import { Composition, registerRoot } from "remotion";
import { PROBE_FRAMES, Probe } from "./probe";
import { P1_FRAMES, Part1 } from "./part1";

registerRoot(() => (
  <>
    <Composition id="TS-probe" component={Probe} durationInFrames={PROBE_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="TS-p1" component={Part1} durationInFrames={P1_FRAMES} fps={30} width={1920} height={1080} />
  </>
));
