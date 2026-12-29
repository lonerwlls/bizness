// Герой на белом фоне для обложек (образец для ИИ): npx remotion still src/schnitt/weiss.tsx Fin-weiss <файл>
import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { Held, HeldS, Kopf } from "./unser";
import { Laterne } from "./welt";
const W: React.FC = () => <AbsoluteFill style={{ background: "#fff" }}><svg width={2400} height={1350}><g transform="translate(430 1290) scale(.72)"><Held m="schreck" pose={{ L: [[-400, -1290], [-470, -1510]], R: [[400, -1310], [500, -1540]], hl: "mitt", hr: "mitt" }} /></g>
  <g transform="translate(1180 1290) scale(.72)"><HeldS m="schreck" g={0.15} hand="faust" arm={[[190, -1010], [350, -1190]]} halt={<g transform="translate(418 -1216) scale(1.1)"><Laterne /></g>} /></g>
  <g transform="translate(2010 1130) scale(1.05)"><Kopf m="schreck" /></g></svg></AbsoluteFill>;
registerRoot(() => <Composition id="Fin-weiss" component={W} durationInFrames={1} fps={30} width={2400} height={1350} />);
