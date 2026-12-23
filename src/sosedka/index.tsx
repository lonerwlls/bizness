import { Composition, Freeze, registerRoot, useCurrentFrame } from "remotion";
import { END, Sosedka, SosedkaSound } from "./film";
import { Proba } from "./proba";
const N = Math.round(END * 30);
// черновик: каждый 15-й кадр (2 кадра в секунду)
const Draft: React.FC<{ dpr?: number; aa?: boolean }> = (p) => <Freeze frame={useCurrentFrame() * 15}><Sosedka {...p} /></Freeze>;
registerRoot(() => <><Composition id="Sosedka" component={Sosedka} durationInFrames={N} fps={30} width={1920} height={1080} defaultProps={{}} /><Composition id="Sosedka-draft" component={Draft} durationInFrames={Math.floor(N / 15)} fps={2} width={1920} height={1080} defaultProps={{ dpr: 0.4, aa: false }} /><Composition id="Sosedka-sound" component={SosedkaSound} durationInFrames={N} fps={30} width={320} height={180} /><Composition id="Sosedka-proba" component={Proba} durationInFrames={300} fps={30} width={1920} height={1080} /></>);
