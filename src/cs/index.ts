// Отдельная точка входа для CS-роликов (общий Root тянет Google Fonts, которые в облаке не грузятся).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Settings1, SETTINGS1_FRAMES } from "./Settings1";
import { Peek1, PEEK1_FRAMES } from "./Peek1";
import { Tick1, TICK1_FRAMES } from "./Tick1";
import { Ak1, AK1_FRAMES } from "./Ak1";
import { Knife1, KNIFE1_FRAMES } from "./Knife1";
import { Wall1, WALL1_FRAMES } from "./Wall1";
import { Armor1, ARMOR1_FRAMES } from "./Armor1";
import { Bomb1, BOMB1_FRAMES } from "./Bomb1";
import { IconsSheet } from "./Icons3D";
import { Moment1, MOMENT1_FRAMES } from "./Moment1";
const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, { id: "Cs-settings1", component: Settings1, durationInFrames: SETTINGS1_FRAMES, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition, { id: "Cs-peek1", component: Peek1, durationInFrames: PEEK1_FRAMES, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition, { id: "Cs-tick1", component: Tick1, durationInFrames: TICK1_FRAMES, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition, { id: "Cs-ak1", component: Ak1, durationInFrames: AK1_FRAMES, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition, { id: "Cs-knife1", component: Knife1, durationInFrames: KNIFE1_FRAMES, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition, { id: "Cs-wall1", component: Wall1, durationInFrames: WALL1_FRAMES, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition, { id: "Cs-armor1", component: Armor1, durationInFrames: ARMOR1_FRAMES, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition, { id: "Cs-bomb1", component: Bomb1, durationInFrames: BOMB1_FRAMES, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition, { id: "Cs-icons", component: IconsSheet, durationInFrames: 30, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition, { id: "Cs-moment1", component: Moment1, durationInFrames: MOMENT1_FRAMES, fps: 30, width: 1080, height: 1920 }));
registerRoot(Root);
