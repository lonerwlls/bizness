// «Древние люди» — 2D. Рендер обычный (без --gl).
import { Composition, registerRoot } from "remotion";
import { CharSheet, ExprSheet } from "./sheet";
import { Utro, UTRO_FRAMES } from "./utro";
import { ToonSheet, ToonFaces } from "./toonsheet";
import { PupTest } from "./puptest";
import { Utro3, UTRO3_FRAMES } from "./utro3";
import { Utro4, UTRO4_FRAMES } from "./utro4";
import { HeroCompare, HeroEmo, HeroTest } from "./herosheet";
import { Utro2, UTRO2_FRAMES } from "./utro2";
registerRoot(() => (
  <>
    <Composition id="ANC-chars" component={CharSheet} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="ANC-expr" component={ExprSheet} durationInFrames={363} fps={30} width={1920} height={1080} />
    <Composition id="ANC-utro" component={Utro} durationInFrames={UTRO_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="ANC-utro2" component={Utro2} durationInFrames={UTRO2_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="ANC-toon" component={ToonSheet} durationInFrames={270} fps={30} width={1920} height={1080} />
    <Composition id="ANC-toonfaces" component={ToonFaces} durationInFrames={30} fps={30} width={1920} height={1080} />
    <Composition id="ANC-utro3" component={Utro3} durationInFrames={UTRO3_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="ANC-hcmp" component={HeroCompare} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="ANC-hemo" component={HeroEmo} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="ANC-htest" component={HeroTest} durationInFrames={490} fps={30} width={1920} height={1080} />
    <Composition id="ANC-utro4" component={Utro4} durationInFrames={UTRO4_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="ANC-pup" component={PupTest} durationInFrames={420} fps={30} width={1920} height={1080} />
  </>
));
