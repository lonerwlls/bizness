import { Composition, Freeze, registerRoot, useCurrentFrame } from "remotion";
import { END, Ostrov, OstrovSound } from "./film";
const N = Math.round(END * 30);
// черновик всего фильма: каждый 6-й кадр (5 кадров в секунду) — scripts/ostrov_draft.sh
const Draft: React.FC = () => <Freeze frame={useCurrentFrame() * 6}><Ostrov /></Freeze>;
registerRoot(() => <><Composition id="Ostrov" component={Ostrov} durationInFrames={N} fps={30} width={1920} height={1080} /><Composition id="Ostrov-draft" component={Draft} durationInFrames={N} fps={5} width={1920} height={1080} /><Composition id="Ostrov-sound" component={OstrovSound} durationInFrames={N} fps={30} width={320} height={180} /></>);
