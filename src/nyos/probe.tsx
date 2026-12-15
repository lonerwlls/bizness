// пробные кадры мира Nyos
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { Cam, Ready, V } from "../venus10/kit3d";
import { Animal, COW_COLS, G, GOAT_COLS, House, Lake, MOODS, Person, ROAD, Sky, Terrain, Tufts, VX, VZ, heightAt, useEnv, villager } from "./world";

const Env: React.FC = () => { useEnv(); return null; };
const views = [
  { pos: V(700, 260, 700), look: V(0, 0, -200), mood: "morning" },
  { pos: V(VX + 60, heightAt(VX + 60, VZ + 120) + 25, VZ + 120), look: G(VX, VZ - 40), mood: "morning" },
  { pos: G(ROAD(VZ + 10) + 1.5, VZ + 10, 1.7), look: G(ROAD(VZ - 10), VZ - 10, 1.2), mood: "day" },
  { pos: V(360, heightAt(360, 380) + 1.7, 380), look: V(0, 0, 0), mood: "morning" },
  { pos: V(0, 1400, 300), look: V(0, 0, -900), mood: "night" },
];
const Probe: React.FC = () => {
  const f = useCurrentFrame();
  const v = views[f % views.length];
  const houses = Array.from({ length: 14 }, (_, i) => { const z = VZ + 80 - i * 14; const sd = i % 2 ? 1 : -1; const x = ROAD(z) + sd * (9 + (i % 3) * 3); return { x, z, yaw: sd > 0 ? -Math.PI / 2 : Math.PI / 2 }; });
  return (
    <AbsoluteFill>
      <ThreeCanvas shadows width={1920} height={1080} camera={{ fov: 50, near: 0.1, far: 8000 }}>
        <Ready f={f}>
          <Env />
          <Cam pos={v.pos} look={v.look} fov={50} />
          <Sky m={MOODS[v.mood]} center={v.pos} />
          <Terrain />
          <Lake f={f} />
          {houses.map((h, i) => <House key={i} pos={G(h.x, h.z)} yaw={h.yaw} seed={i} />)}
          <Tufts center={G(ROAD(VZ), VZ)} R={30} n={2500} f={f} avoid={(x, z) => Math.abs(x - ROAD(z)) < 3} />
          <Person pos={G(ROAD(VZ - 6) + 0.5, VZ - 6)} yaw={0} phase={1} walk={1} look={villager(1, true)} load="canister" />
          <Person pos={G(ROAD(VZ - 8) - 1, VZ - 8)} yaw={0.4} phase={2} walk={1} look={villager(2, false)} stick />
          <Animal pos={G(ROAD(VZ - 4) + 2, VZ - 4)} yaw={1.2} q={GOAT_COLS[1]} walk={1} phase={1} />
          <Animal pos={G(ROAD(VZ - 14) - 4, VZ - 14)} yaw={2.2} q={COW_COLS[0]} graze={1} />
        </Ready>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
registerRoot(() => <Composition id="NY-probe" component={Probe} durationInFrames={5} fps={30} width={1920} height={1080} />);
