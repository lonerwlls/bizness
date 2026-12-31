import React from "react";
import { Composition, registerRoot } from "remotion";
import { LUFT } from "./luftfilm";
import { HAUS } from "./hausfilm";
import { FLUSS } from "./flussfilm";
const ALLE: [string, { C: React.FC; dauer: number }][] = [["Fin-luft", LUFT], ["Fin-haus", HAUS], ["Fin-fluss", FLUSS]];
registerRoot(() => <>{ALLE.map(([id, f]) => <Composition key={id} id={id} component={f.C} durationInFrames={Math.round(f.dauer * 30)} fps={30} width={1920} height={1080} />)}</>);
