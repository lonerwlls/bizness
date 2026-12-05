// Объёмные (3D) иконки для CS-роликов — бесплатно, моделируем сами в three.js (решение пользователя 5.12.2026: «плоские иконки убого»).
// Использование: <Icon3D kind="helmet" size={360} t={s} /> — прозрачный фон, мягкий свет, контровой свет, лёгкое покачивание.
// Рендер с ThreeCanvas требует флага --gl=swangle (в облаке нет видеокарты).
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

export type IconKind = "helmet" | "vest" | "c4" | "kit" | "ak" | "m4" | "awp" | "pistol" | "knife" | "key" | "mouse" | "monitor" | "grenade" | "flash" | "smoke" | "skull";

const M = (c: string, r = 0.55, m = 0.15) => <meshStandardMaterial color={c} roughness={r} metalness={m} />;
const Box: React.FC<{ p?: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]; rough?: number; metal?: number }> = ({ p = [0, 0, 0], s, c, r = [0, 0, 0], rough, metal }) => (
  <mesh position={p} rotation={r} castShadow><boxGeometry args={s} />{M(c, rough, metal)}</mesh>
);
const Cyl: React.FC<{ p?: [number, number, number]; rt: number; rb?: number; h: number; c: string; r?: [number, number, number]; seg?: number }> = ({ p = [0, 0, 0], rt, rb, h, c, r = [0, 0, 0], seg = 24 }) => (
  <mesh position={p} rotation={r}><cylinderGeometry args={[rt, rb ?? rt, h, seg]} />{M(c)}</mesh>
);

// текстура с надписью (для клавиш, табло бомбы)
const useLabel = (text: string, fg: string, bg: string, w = 256, h = 256, size = 120) => useMemo(() => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `900 ${size}px CsMont, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 6);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}, [text, fg, bg, w, h, size]);

const Rifle: React.FC<{ body: string; wood?: string; long?: boolean; scope?: boolean }> = ({ body, wood = "#8a5a2b", long, scope }) => (
  <group rotation={[0, 0, 0.12]}>
    <Box s={[long ? 2.6 : 2.0, 0.26, 0.16]} c={body} metal={0.5} rough={0.35} />
    <Cyl p={[long ? 1.75 : 1.35, 0.03, 0]} rt={0.05} h={long ? 1.0 : 0.8} c="#222" r={[0, 0, Math.PI / 2]} />
    <Box p={[-1.25, -0.08, 0]} s={[0.7, 0.34, 0.14]} c={wood} r={[0, 0, -0.15]} />
    <Box p={[-0.35, -0.38, 0]} s={[0.18, 0.5, 0.12]} c={wood} r={[0, 0, 0.25]} />
    <Box p={[0.2, -0.42, 0]} s={[0.2, 0.55, 0.12]} c="#333" r={[0, 0, -0.3]} />
    <Box p={[0.75, -0.02, 0]} s={[0.7, 0.22, 0.2]} c={wood} />
    {scope ? <><Cyl p={[0.2, 0.32, 0]} rt={0.12} h={1.1} c="#1b1b1b" r={[0, 0, Math.PI / 2]} /><Cyl p={[0.78, 0.32, 0]} rt={0.16} rb={0.12} h={0.12} c="#1b1b1b" r={[0, 0, Math.PI / 2]} /></> : null}
  </group>
);

const Model: React.FC<{ kind: IconKind; label?: string; on?: boolean }> = ({ kind, label = "E", on }) => {
  const keyTex = useLabel(label, on ? "#1a1200" : "#e8ecf8", on ? "#ffa31a" : "#2a3050", 256, 256, label.length > 3 ? 60 : label.length > 1 ? 90 : 130);
  const c4Tex = useLabel("0:40", "#ff4d4d", "#071007", 256, 128, 80);
  switch (kind) {
    case "helmet": return (
      <group rotation={[0.25, 0, 0]}>
        <mesh><sphereGeometry args={[1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />{M("#5d6b4a", 0.6, 0.2)}</mesh>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.95, 1.18, 40]} />{M("#4b5a3a", 0.6, 0.2)}</mesh>
        <Box p={[0, 0.55, 0.78]} s={[0.36, 0.2, 0.1]} c="#2b2b2b" />
      </group>);
    case "vest": return (
      <group>
        <Box s={[1.5, 1.7, 0.45]} c="#3c4a63" rough={0.8} />
        <Box p={[0, 0.2, 0.25]} s={[1.2, 0.5, 0.12]} c="#2c374c" rough={0.8} />
        <Box p={[-0.45, -0.45, 0.25]} s={[0.4, 0.45, 0.14]} c="#2c374c" /><Box p={[0.45, -0.45, 0.25]} s={[0.4, 0.45, 0.14]} c="#2c374c" />
        <Box p={[-0.5, 1.0, 0]} s={[0.3, 0.5, 0.3]} c="#3c4a63" /><Box p={[0.5, 1.0, 0]} s={[0.3, 0.5, 0.3]} c="#3c4a63" />
      </group>);
    case "c4": return (
      <group rotation={[0.5, 0, 0]}>
        {[-0.6, -0.2, 0.2, 0.6].map((x) => <Cyl key={x} p={[x, 0, 0]} rt={0.2} h={1.5} c="#8a7448" r={[0, 0, 0]} />)}
        <Box p={[0, 0, 0.25]} s={[1.0, 0.5, 0.1]} c="#1c1c1c" />
        <mesh position={[0, 0.05, 0.31]}><planeGeometry args={[0.8, 0.3]} /><meshBasicMaterial map={c4Tex} /></mesh>
        <Box p={[0, -0.6, 0.25]} s={[0.6, 0.15, 0.1]} c="#2a2a2a" />
        <mesh position={[0.35, -0.38, 0.32]}><sphereGeometry args={[0.06, 12, 12]} /><meshBasicMaterial color="#ff3030" /></mesh>
        <mesh position={[-0.3, 0.75, 0.1]} rotation={[0, 0, 0.6]}><torusGeometry args={[0.25, 0.03, 8, 20, Math.PI]} />{M("#d33", 0.5)}</mesh>
        <mesh position={[0.3, 0.75, 0.1]} rotation={[0, 0, -0.4]}><torusGeometry args={[0.22, 0.03, 8, 20, Math.PI]} />{M("#36f", 0.5)}</mesh>
      </group>);
    case "kit": return (
      <group rotation={[0.3, 0, 0]}>
        <Box s={[1.3, 0.9, 0.35]} c="#c23b2a" rough={0.5} />
        <Box p={[0, 0, 0.19]} s={[0.9, 0.55, 0.02]} c="#eee" />
        <Box p={[0, 0, 0.21]} s={[0.12, 0.4, 0.02]} c="#c23b2a" /><Box p={[0, 0, 0.21]} s={[0.4, 0.12, 0.02]} c="#c23b2a" />
        <Box p={[0, 0.55, 0]} s={[0.5, 0.12, 0.12]} c="#222" />
      </group>);
    case "ak": return <Rifle body="#2b2b2b" />;
    case "m4": return <Rifle body="#3a3f44" wood="#2b2f33" />;
    case "awp": return <Rifle body="#3f5a3a" wood="#2f3f2b" long scope />;
    case "pistol": return (
      <group rotation={[0, 0, 0.1]}>
        <Box s={[1.3, 0.32, 0.18]} c="#2d2d2d" metal={0.5} rough={0.35} />
        <Box p={[-0.35, -0.45, 0]} s={[0.32, 0.7, 0.16]} c="#3a2f24" r={[0, 0, 0.2]} />
        <mesh position={[0.05, -0.28, 0]}><torusGeometry args={[0.14, 0.03, 8, 16]} />{M("#2d2d2d")}</mesh>
      </group>);
    case "knife": return (
      <group rotation={[0, 0, 0.5]}>
        <mesh position={[0.62, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.35]}><coneGeometry args={[0.22, 1.3, 4]} />{M("#d9dee8", 0.2, 0.9)}</mesh>
        <Box p={[-0.2, 0, 0]} s={[0.12, 0.45, 0.2]} c="#555" metal={0.6} />
        <Box p={[-0.65, 0, 0]} s={[0.8, 0.22, 0.2]} c="#2a2a2a" rough={0.8} />
      </group>);
    case "key": return (
      <group rotation={[0.55, 0, 0]}>
        <Box s={[1.4, 1.4, 0.55]} c={on ? "#ffa31a" : "#2a3050"} rough={0.4} />
        <mesh position={[0, 0, 0.28]}><planeGeometry args={[1.1, 1.1]} /><meshBasicMaterial map={keyTex} /></mesh>
      </group>);
    case "mouse": return (
      <group rotation={[0.9, 0, 0]}>
        <mesh scale={[0.75, 1.15, 0.45]}><sphereGeometry args={[1, 32, 20]} />{M("#e9edf5", 0.35)}</mesh>
        <Box p={[0, 0.55, 0.38]} s={[0.04, 0.6, 0.06]} c="#9aa3c0" />
        <Cyl p={[0, 0.45, 0.42]} rt={0.07} h={0.18} c="#ffa31a" r={[Math.PI / 2, 0, 0]} />
      </group>);
    case "monitor": return (
      <group>
        <Box s={[2.2, 1.3, 0.12]} c="#15192a" /><mesh position={[0, 0, 0.07]}><planeGeometry args={[2.05, 1.15]} /><meshBasicMaterial color="#6f87ad" /></mesh>
        <Box p={[0, -0.85, 0]} s={[0.15, 0.4, 0.15]} c="#333" /><Box p={[0, -1.05, 0]} s={[0.9, 0.06, 0.45]} c="#333" />
      </group>);
    case "grenade": case "flash": case "smoke": {
      const c = kind === "flash" ? "#d8dde6" : kind === "smoke" ? "#6a7a66" : "#4b5a3a";
      return (
        <group rotation={[0.2, 0, 0.2]}>
          {kind === "grenade" ? <mesh scale={[0.75, 0.9, 0.75]}><sphereGeometry args={[1, 24, 16]} />{M(c, 0.7)}</mesh> : <Cyl rt={0.55} h={1.5} c={c} />}
          <Box p={[0, kind === "grenade" ? 0.95 : 0.85, 0]} s={[0.35, 0.25, 0.35]} c="#666" metal={0.6} />
          <Box p={[0.3, 0.8, 0]} s={[0.12, 0.7, 0.12]} c="#777" metal={0.6} r={[0, 0, -0.4]} />
          <mesh position={[-0.28, 1.05, 0]}><torusGeometry args={[0.13, 0.025, 8, 16]} />{M("#aaa", 0.3, 0.8)}</mesh>
        </group>);
    }
    case "skull": return (
      <group>
        <mesh scale={[1, 1.05, 0.95]}><sphereGeometry args={[0.9, 32, 24]} />{M("#ece6d6", 0.6)}</mesh>
        <Box p={[0, -0.75, 0.25]} s={[0.9, 0.45, 0.6]} c="#ece6d6" />
        <mesh position={[-0.33, 0.05, 0.8]}><sphereGeometry args={[0.22, 16, 12]} /><meshBasicMaterial color="#111" /></mesh>
        <mesh position={[0.33, 0.05, 0.8]}><sphereGeometry args={[0.22, 16, 12]} /><meshBasicMaterial color="#111" /></mesh>
      </group>);
  }
};

export const Icon3D: React.FC<{ kind: IconKind; size?: number; t?: number; label?: string; on?: boolean; spin?: number; glow?: string }> = ({ kind, size = 360, t = 0, label, on, spin = 0.5, glow = "#ffa31a" }) => (
  <div style={{ width: size, height: size, filter: `drop-shadow(0 18px 24px rgba(0,0,0,.55)) drop-shadow(0 0 18px ${glow}55)` }}>
    <ThreeCanvas width={size} height={size} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 5], fov: 35 }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={1.1} color={glow} />
      <pointLight position={[0, -3, 3]} intensity={0.4} color="#7fb6ff" />
      <group rotation={[0, Math.sin(t * spin) * 0.5 - 0.25, 0]} position={[0, Math.sin(t * 1.6) * 0.06, 0]}>
        <Model kind={kind} label={label} on={on} />
      </group>
    </ThreeCanvas>
  </div>
);

// лист для проверки всех иконок
export const IconsSheet: React.FC = () => {
  const kinds: IconKind[] = ["helmet", "vest", "c4", "kit", "ak", "m4", "awp", "pistol", "knife", "key", "mouse", "monitor", "grenade", "flash", "smoke", "skull"];
  return (
    <div style={{ width: 1080, height: 1920, background: "#121726", display: "flex", flexWrap: "wrap", alignContent: "flex-start", gap: 0 }}>
      {kinds.map((k, i) => <div key={k} style={{ width: 360, height: 360, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon3D kind={k} size={330} t={1.2 + i} label={k === "key" ? "E" : undefined} on={k === "key"} /></div>)}
    </div>
  );
};
