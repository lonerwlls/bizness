import { Composition, registerRoot } from "remotion";
import { END, Ostrov, OstrovSound } from "./film";
registerRoot(() => <><Composition id="Ostrov" component={Ostrov} durationInFrames={Math.round(END * 30)} fps={30} width={1920} height={1080} /><Composition id="Ostrov-sound" component={OstrovSound} durationInFrames={Math.round(END * 30)} fps={30} width={320} height={180} /></>);
