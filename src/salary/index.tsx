import React from "react";
import { Composition, registerRoot } from "remotion";
import { SalarySample, SAMPLE_END } from "./sample";
import { SalaryV2, V2_END } from "./v2";
import { LookSheet } from "./look";
import { SalaryV3, V3_END } from "./v3";
import { SalaryFull, FULL_END } from "./full3";

const Root: React.FC = () => (
  <>
    <Composition id="Salary-sample" component={SalarySample} durationInFrames={SAMPLE_END} fps={30} width={1080} height={1920} />
    <Composition id="Salary-v2" component={SalaryV2} durationInFrames={V2_END} fps={30} width={1080} height={1920} />
    <Composition id="Salary-look" component={LookSheet} durationInFrames={1} fps={30} width={3240} height={1920} />
    <Composition id="Salary-v3" component={SalaryV3} durationInFrames={V3_END} fps={30} width={1080} height={1920} />
    <Composition id="Salary-full" component={SalaryFull} durationInFrames={FULL_END} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
