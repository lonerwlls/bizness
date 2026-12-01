// «Wie lange würdest DU auf der Venus überleben?» — 10-минутная 3D-версия. Части VX-p1 … VX-p12. Рендер: --gl=swangle
import { Composition, registerRoot } from "remotion";
import { VenusXPart1 } from "./part1";
import { VX2, VX3, VX4, VX5, VX6 } from "./parts2to6";
import { VX7, VX8, VX9, VX10, VX11, VX12 } from "./parts7to12";
import { FRAMES } from "./timeline";

const ALL = [VenusXPart1, VX2, VX3, VX4, VX5, VX6, VX7, VX8, VX9, VX10, VX11, VX12];
registerRoot(() => (
  <>
    {ALL.map((P, i) => <Composition key={i} id={`VX-p${i + 1}`} component={P} durationInFrames={FRAMES[i]} fps={30} width={1920} height={1080} />)}
  </>
));
