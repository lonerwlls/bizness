// Образцы героев для обложек: светлый фон, одна картинка на обложку, без надписей
import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { Defs } from "./neu";
import { D2 } from "./tuerfilm";
import { DS } from "./tuer";
import { VDefs } from "./vol";
import { Mabey } from "./helden11";
import { Jule, Koch5 } from "./helden58";
import { BueSte, KopfP, MANN } from "./mann";
import { OmaN } from "./oma_neu";
import { Schirm } from "./oma";
import { Act, HERO, SVG } from "../spur/w";
const F: React.FC<{ x: number; y: number; s: number; children: React.ReactNode }> = ({ x, y, s, children }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "#f3efe6" }}><svg width={1920} height={1080}><DS /><Defs /><D2 /><VDefs /><defs><clipPath id="vkl"><rect x={1180} y={0} width={740} height={1080} /></clipPath></defs>{children}</svg></AbsoluteFill>;
const Drei: React.FC<{ H: React.FC<any> }> = ({ H }) => <G><F x={270} y={1040} s={0.55}><H m="ruhig" /></F><F x={850} y={1040} s={0.55}><H m="schreck" L={[[-470, -1090], [-520, -1360]]} R={[[470, -1090], [520, -1360]]} offen /></F><g clipPath="url(#vkl)"><F x={1560} y={2390} s={1.27}><H m="schreck" /></F></g></G>;
const Gum: React.FC = () => <G><F x={250} y={1040} s={0.55}><OmaN m="lieb" /></F><F x={760} y={1040} s={0.5}><OmaN m="schreck" L={[[-470, -1090], [-520, -1360]]} R={[[470, -1080], [484, -1360]]} faust lampe halt={<g transform="translate(486 -1450) rotate(-2) scale(.6)"><Schirm /></g>} /></F>
  <F x={530} y={110} s={1.02}><BueSte typ={MANN} kopf={<g transform="translate(981 397) scale(.73)"><g strokeWidth={9}><KopfP typ={MANN} m="schreck" /></g></g>} /></F></G>;
const Stamm: React.FC = () => <AbsoluteFill style={{ background: "#f3efe6" }}><SVG>{[<Act key="a" id="va" x={270} y={1040} s={0.6} g={0} e="calm" {...HERO} />, <Act key="b" id="vb" x={860} y={1040} s={0.6} g={0} e="scared" {...HERO} />, <Act key="c" id="vc" x={1500} y={1180} s={0.95} g={0} e="scared" {...HERO} />]}</SVG></AbsoluteFill>;
const Alle: React.FC = () => [<Gum key={0} />, <Drei key={1} H={Koch5} />, <Drei key={2} H={Jule} />, <Drei key={3} H={Mabey} />, <Stamm key={4} />][useCurrentFrame()];
registerRoot(() => <Composition id="Fin-vorlagen" component={Alle} durationInFrames={5} fps={30} width={1920} height={1080} />);
