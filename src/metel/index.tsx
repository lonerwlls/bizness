import { Composition, Freeze, registerRoot, useCurrentFrame } from "remotion";
import { END, Metel, MetelSound } from "./film";
const N = Math.round(END * 30);
// черновик: каждый 15-й кадр (2 кадра в секунду)
const Draft: React.FC<{ dpr?: number; aa?: boolean }> = (p) => <Freeze frame={useCurrentFrame() * 15}><Metel {...p} /></Freeze>;
registerRoot(() => <><Composition id="Metel" component={Metel} durationInFrames={N} fps={30} width={1920} height={1080} defaultProps={{}} /><Composition id="Metel-draft" component={Draft} durationInFrames={N} fps={2} width={1920} height={1080} defaultProps={{ dpr: 0.4, aa: false }} /><Composition id="Metel-sound" component={MetelSound} durationInFrames={N} fps={30} width={320} height={180} /></>);
