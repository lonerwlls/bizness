import React from "react";
import { Composition, registerRoot } from "remotion";
import { LOCH } from "./lochfilm";
import { STUNDE } from "./stundefilm";
import { SIEBEN } from "./siebenfilm";
import { KAMMER } from "./kammerfilm";
import { LUFT6 } from "./luft6film";
const ALLE: [string, { C: React.FC; dauer: number }][] = [["Fin-loch", LOCH], ["Fin-stunde", STUNDE], ["Fin-sieben", SIEBEN], ["Fin-kammer", KAMMER], ["Fin-luft6", LUFT6]];
registerRoot(() => <>{ALLE.map(([id, f]) => <Composition key={id} id={id} component={f.C} durationInFrames={Math.round(f.dauer * 30)} fps={30} width={1080} height={1920} />)}</>);
