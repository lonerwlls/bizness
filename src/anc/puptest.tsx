// Проверка «куклы» Гоши: эмоции, моргание, разговор, жесты, ходьба.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, Img, delayRender, continueRender } from "remotion";
import { Puppet, GOSHA, KID, puppetUrls } from "./puppet";
import { faceAt, valAt, eio } from "./anim";

export const usePreload = (urls: string[]) => {
  const [h] = useState(() => delayRender("rig-images"));
  useEffect(() => { Promise.all(urls.map(u => new Promise(res => { const i = new Image(); i.onload = i.onerror = () => res(0); i.src = u; }))).then(() => continueRender(h)); }, [h]);
};
export const PupTest: React.FC = () => {
  const f = useCurrentFrame();
  usePreload([...puppetUrls(GOSHA), ...puppetUrls(KID)]);
  const emos = ["neutral", "happy", "laugh", "shock", "scared", "sad", "angry", "think", "tired", "sleep"];
  const face = faceAt(f, emos.map((e, i) => [i * 24, e] as [number, string]), 9);
  const talk = f > 250 && f < 330 ? Math.max(0, Math.sin(f * 0.9) * 0.5 + Math.sin(f * 0.37) * 0.3) : 0;
  const wave = valAt(f, [[0, 0], [250, 1], [320, 0]], 10);
  const wk = eio((f - 340) / 60);
  const x = 700 + wk * 420;
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: "#8fd0f5" }} />
    <Img src={staticFile("anc/bg/camp_k.png")} style={{ position: "absolute", width: 1920, height: 1080 }} />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      <Puppet x={x} y={1040} s={2.6} f={f} face={f < 250 ? face : faceAt(f, [[0, "happy"]])} talk={talk} blinkOff={3}
        pose={{ handR: wave > 0.01 ? [250 + Math.sin(f * 0.5) * 40 * wave, -1000 * wave - 300 * (1 - wave)] : undefined, walk: f > 340 ? (x - 700) * 0.02 : undefined, stride: f > 340 && f < 400 ? 1 : 0 }} />
      <Puppet x={1400 - wk * 200} y={1040} s={1.8} f={f} rig={KID} flip face={f < 250 ? faceAt(f + 12, emos.map((e, i) => [i * 24, e] as [number, string]), 9) : faceAt(f, [[0, "laugh"]])} talk={talk * 0.7} blinkOff={7}
        pose={{ walk: f > 340 ? -wk * 200 * 0.03 : undefined, stride: f > 340 && f < 400 ? 1 : 0, handL: wave > 0.01 ? [-200, -900 * wave - 300 * (1 - wave)] : undefined }} />
    </svg>
  </AbsoluteFill>;
};
