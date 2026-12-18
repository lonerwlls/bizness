// «Древние люди» — 2D. Рендер обычный (без --gl).
import { Composition, registerRoot } from "remotion";
import { CharSheet, ExprSheet } from "./sheet";
registerRoot(() => (
  <>
    <Composition id="ANC-chars" component={CharSheet} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="ANC-expr" component={ExprSheet} durationInFrames={363} fps={30} width={1920} height={1080} />
  </>
));
