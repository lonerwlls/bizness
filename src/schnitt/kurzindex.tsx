import React from "react";
import { Composition, registerRoot } from "remotion";
import { LOCH } from "./lochfilm";
import { STUNDE } from "./stundefilm";
import { SIEBEN } from "./siebenfilm";
import { KAMMER } from "./kammerfilm";
const ALLE: [string, { C: React.FC; dauer: number }][] = [["Fin-loch", LOCH], ["Fin-stunde", STUNDE], ["Fin-sieben", SIEBEN], ["Fin-kammer", KAMMER]];
registerRoot(() => <>{ALLE.map(([id, f]) => <Composition key={id} id={id} component={f.C} durationInFrames={Math.round(f.dauer * 30)} fps={30} width={1080} height={1920} />)}</>);
