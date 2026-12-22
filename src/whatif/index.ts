// Длинные ролики «Что если…» (горизонталь). Проба: npx remotion render src/whatif/index.ts WhatIf-probe videos/whatif/probe.mp4 --gl=swangle
import { registerRoot } from "remotion";
import { WhatIfRoot } from "./Root";
registerRoot(WhatIfRoot);
