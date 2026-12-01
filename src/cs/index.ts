// Отдельная точка входа для CS-роликов (общий Root тянет Google Fonts, которые в облаке не грузятся).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Settings1, SETTINGS1_FRAMES } from "./Settings1";
const Root: React.FC = () => React.createElement(Composition, { id: "Cs-settings1", component: Settings1, durationInFrames: SETTINGS1_FRAMES, fps: 30, width: 1080, height: 1920 });
registerRoot(Root);
