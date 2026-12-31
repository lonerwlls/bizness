// список для пробы новых Shorts (EINTRAG=src/schnitt/kurzneu.tsx): основной kurzindex не трогаем, пока идёт рендер
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DYRA } from "./dyrafilm";
import { ARBUZ } from "./arbuzfilm";
import { LUFT6 } from "./luft6film";
const ALLE: [string, { C: React.FC; dauer: number }][] = [["Fin-dyra", DYRA], ["Fin-arbuz", ARBUZ], ["Fin-luft6", LUFT6]];
registerRoot(() => <>{ALLE.map(([id, f]) => <Composition key={id} id={id} component={f.C} durationInFrames={Math.round(f.dauer * 30)} fps={30} width={1080} height={1920} />)}</>);
