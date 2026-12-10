import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Toon } from "../toon/Toon";
import { CAST } from "./cast";
export const Sheet: React.FC = () => {
  const f = useCurrentFrame();
  const ids = Object.keys(CAST);
  return (
    <AbsoluteFill style={{ background: "#e9e2d2" }}>
      <svg width={1080} height={1920}>
        {ids.map((k, i) => (
          <Toon key={k} id={"s" + k} r={CAST[k]} x={200 + (i % 3) * 340} y={700 + Math.floor(i / 3) * 800} s={1.6} t={f}
            face={{ mouth: (["smile", "grin", "wide", "o", "smirk"] as const)[i], brows: (["flat", "up", "down", "worried", "sly"] as const)[i] }}
            pose={i === 4 ? { hand: [100, -170], handB: [-72, -86] } : i === 3 ? { sit: 1 } : {}} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
