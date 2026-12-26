import { Composition, registerRoot } from "remotion";
import { Blatt, CoverFigur, Wach } from "./held";
registerRoot(() => <><Composition id="Fin-held" component={Blatt} durationInFrames={1} fps={30} width={2100} height={1500} />
  <Composition id="Fin-igluwach" component={Wach} durationInFrames={1} fps={30} width={1400} height={1300} />
  {([0, 1, 2] as const).map((k) => <Composition key={k} id={"Fin-iglucover" + k} component={CoverFigur} defaultProps={{ k }} durationInFrames={1} fps={30} width={1400} height={1600} />)}</>);
