// «Wie lange überlebst du auf Io?» Рендер: --gl=swangle
import { Composition, registerRoot } from "remotion";
import { IoPart1, P1_FRAMES } from "./part1";
registerRoot(() => <Composition id="IO-p1" component={IoPart1} durationInFrames={P1_FRAMES} fps={30} width={1920} height={1080} />);
