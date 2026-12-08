// «Wie lange überlebst du im Marianengraben?» — проба. Рендер: --gl=swangle
import { Composition, registerRoot } from "remotion";
import { PROBE_FRAMES, Probe } from "./probe";

registerRoot(() => <Composition id="TS-probe" component={Probe} durationInFrames={PROBE_FRAMES} fps={30} width={1920} height={1080} />);
