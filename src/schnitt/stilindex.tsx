import React from "react";
import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { Aussen, Ganz, Innen, Stufe } from "./stil";
const w = (X: any) => () => { const f = useCurrentFrame(); return <X f={f + 200} g={f} len={90} />; };
registerRoot(() => <>{([["aussen", w(Aussen)], ["ganz", w(Ganz)], ["innen", w(Innen)], ["stufe", w(Stufe)]] as const).map(([n, C]) => <Composition key={n} id={"Fin-stil-" + n} component={C} durationInFrames={90} fps={30} width={1920} height={1080} />)}</>);
