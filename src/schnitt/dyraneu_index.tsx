// проба нового вида № 9: EINTRAG=src/schnitt/dyraneu_index.tsx bash scripts/kurz_blick.sh Fin-dyraneu "1,4,7,10" имя
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DyraProbe } from "./dyra_neu";
registerRoot(() => <Composition id="Fin-dyraneu" component={DyraProbe} durationInFrames={360} fps={30} width={1080} height={1920} />);
