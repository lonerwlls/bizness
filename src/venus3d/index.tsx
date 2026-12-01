// 3D-проба для роликов канала (Venus). Рендер: npx remotion render src/venus3d/index.tsx Ven3d-demo out/x.mp4 --gl=swangle
import { Composition, registerRoot } from "remotion";
import { DEMO_FRAMES, Venus3dDemo } from "./demo";

registerRoot(() => <Composition id="Ven3d-demo" component={Venus3dDemo} durationInFrames={DEMO_FRAMES} fps={30} width={1920} height={1080} />);
