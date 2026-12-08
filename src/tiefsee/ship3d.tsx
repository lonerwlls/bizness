// Исследовательское судно (корма −x, нос +x, ватерлиния y=0, палуба y=3.4) — с тенями и деталями
import React, { useMemo } from "react";
import * as THREE from "three";
import { bridgeTex, deckTex, hazardTex, hullTex, orangeTex, redTex, superTex, ctex } from "./tex";

export const DECK_Y = 3.4;
export const SHEAVE = new THREE.Vector3(-24.6, 10.3, 0); // блок на А-раме, откуда свисает трос

// контур корпуса сверху: плоская корма, прямые борта, острый нос
const outline = (k: number, x0 = -22, x1 = 24) => {
  const s = new THREE.Shape();
  const hw = 5 * k;
  s.moveTo(x0, -hw * 0.92); s.lineTo(8, -hw);
  s.bezierCurveTo(16, -hw, 21, -hw * 0.55, x1, 0);
  s.bezierCurveTo(21, hw * 0.55, 16, hw, 8, hw);
  s.lineTo(x0, hw * 0.92); s.lineTo(x0, -hw * 0.92);
  return s;
};
const slab = (shape: THREE.Shape, y0: number, y1: number) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: 24 });
  g.rotateX(Math.PI / 2); g.translate(0, y1, 0);
  return g;
};
export const Rod: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; color?: string; map?: THREE.Texture; metal?: number; seg?: number }> = ({ a, b, r, color = "#ffffff", map, metal = 0.3, seg = 10 }) => {
  const d = b.clone().sub(a), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} castShadow receiveShadow><cylinderGeometry args={[r, r, L, seg]} /><meshStandardMaterial color={color} map={map} metalness={metal} roughness={0.55} /></mesh>;
};
const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; color?: string; map?: THREE.Texture; rough?: number; metal?: number; rot?: [number, number, number] }> = ({ p, s, color = "#ffffff", map, rough = 0.6, metal = 0.1, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={color} map={map} roughness={rough} metalness={metal} /></mesh>
);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const nameTex = () => ctex("name", 1024, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = "#f4f4f4"; g.font = "bold 92px sans-serif"; g.textBaseline = "middle"; g.fillText("TIEFSEE  ·  FORSCHUNG", 10, h / 2);
});
const ribTex = (c: string, key: string) => ctex("rib" + key, 256, 128, (g, w, h) => {
  g.fillStyle = c; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 12) { g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x, 0, 4, h); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(x + 5, 0, 2, h); }
});

// перила: стойки + два прутка вдоль отрезка
const Rail: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; h?: number }> = ({ a, b, h = 1 }) => {
  const n = Math.max(2, Math.round(a.distanceTo(b) / 1.4));
  return (
    <>
      {Array.from({ length: n + 1 }, (_, i) => { const p = a.clone().lerp(b, i / n); return <Rod key={i} a={p} b={p.clone().add(V(0, h, 0))} r={0.035} color="#dfe3e5" seg={6} />; })}
      <Rod a={a.clone().add(V(0, h, 0))} b={b.clone().add(V(0, h, 0))} r={0.04} color="#dfe3e5" seg={6} />
      <Rod a={a.clone().add(V(0, h * 0.5, 0))} b={b.clone().add(V(0, h * 0.5, 0))} r={0.03} color="#dfe3e5" seg={6} />
    </>
  );
};

export const Ship: React.FC<{ f: number; heave: number; roll: number; children?: React.ReactNode }> = ({ f, heave, roll, children }) => {
  const geo = useMemo(() => {
    const outer = outline(1), inner = outline(0.96, -21.85, 23.4);
    const bw = outline(1); bw.holes.push(new THREE.Path(inner.getPoints(48)));
    return { red: slab(outline(0.86, -21.2, 23), -2.6, 0.25), hull: slab(outer, 0.25, DECK_Y), bulwark: slab(bw, DECK_Y, DECK_Y + 1.0), deck: slab(inner, DECK_Y, DECK_Y + 0.05) };
  }, []);
  const ht = hullTex(), rt = redTex(), dt = deckTex(), ot = orangeTex(), hz = hazardTex();
  const radar = f * 0.12;
  const aBase = [-3, 3].map((z) => ({ b: V(-19.6, DECK_Y, z), t: V(-24.6, 10.5, z) }));
  return (
    <group position={[0, heave, 0]} rotation={[roll, 0, roll * 0.4]}>
      {/* корпус */}
      <mesh geometry={geo.red} castShadow receiveShadow><meshStandardMaterial map={rt} roughness={0.8} /></mesh>
      <mesh geometry={geo.hull} castShadow receiveShadow><meshStandardMaterial map={ht} roughness={0.55} metalness={0.25} /></mesh>
      <mesh geometry={geo.bulwark} castShadow receiveShadow><meshStandardMaterial color="#eef0f1" roughness={0.5} /></mesh>
      <mesh geometry={geo.deck} receiveShadow><meshStandardMaterial map={dt} roughness={0.85} /></mesh>
      {/* белая полоса и название на бортах */}
      {[1, -1].map((sd) => (
        <group key={sd}>
          <mesh position={[0, 2.7, sd * 5.02]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]}><planeGeometry args={[30, 0.25]} /><meshStandardMaterial color="#f1f1f1" roughness={0.5} /></mesh>
          <mesh position={[sd > 0 ? 9 : 9, 1.6, sd * 5.03]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]}><planeGeometry args={[10, 1.25]} /><meshStandardMaterial map={nameTex()} transparent roughness={0.5} /></mesh>
        </group>
      ))}
      {/* надстройка */}
      <Box p={[8, DECK_Y + 1.5, 0]} s={[13, 3, 8.4]} map={superTex(2, "a")} rough={0.5} />
      <Box p={[8.6, DECK_Y + 4.3, 0]} s={[10.5, 2.6, 7.6]} map={superTex(1, "b")} rough={0.5} />
      <Box p={[9.4, DECK_Y + 6.7, 0]} s={[7.5, 2.2, 9.6]} map={bridgeTex()} rough={0.35} />
      <Box p={[9.4, DECK_Y + 7.9, 0]} s={[8, 0.2, 10]} color="#dfe3e5" />
      <Rail a={V(5.4, DECK_Y + 8, -5)} b={V(13.4, DECK_Y + 8, -5)} /><Rail a={V(5.4, DECK_Y + 8, 5)} b={V(13.4, DECK_Y + 8, 5)} />
      <Rail a={V(1.5, DECK_Y + 3, -4.2)} b={V(1.5, DECK_Y + 3, 4.2)} />
      {/* дымовая труба */}
      <mesh position={[2.4, DECK_Y + 6.2, 0]} castShadow><cylinderGeometry args={[1.1, 1.5, 3.6, 4, 1]} /><meshStandardMaterial color="#e9ecee" roughness={0.5} /></mesh>
      <mesh position={[2.4, DECK_Y + 8.2, 0]} castShadow><cylinderGeometry args={[1.05, 1.1, 0.6, 4, 1]} /><meshStandardMaterial color="#141414" roughness={0.7} /></mesh>
      <mesh position={[2.4, DECK_Y + 7.2, 0]}><cylinderGeometry args={[1.32, 1.36, 0.5, 4, 1]} /><meshStandardMaterial color="#1d5fa8" roughness={0.5} /></mesh>
      {/* мачта: радар, антенны, огни */}
      <Rod a={V(10, DECK_Y + 8, 0)} b={V(10, DECK_Y + 16, 0)} r={0.18} color="#e3e6e8" />
      <Rod a={V(10, DECK_Y + 13, -2.2)} b={V(10, DECK_Y + 13, 2.2)} r={0.1} color="#e3e6e8" />
      <Box p={[10, DECK_Y + 11.2, 0]} s={[1.8, 0.12, 1.8]} color="#d0d4d6" />
      <mesh position={[10, DECK_Y + 12, 0]} castShadow><sphereGeometry args={[0.6, 24, 16]} /><meshStandardMaterial color="#f5f5f5" roughness={0.4} /></mesh>
      <group position={[10, DECK_Y + 14.2, 0]} rotation={[0, radar, 0]}><Box p={[0, 0, 0]} s={[3.2, 0.22, 0.25]} color="#2a2f33" /></group>
      {[-1.8, 1.8].map((z) => <Rod key={z} a={V(10, DECK_Y + 13, z)} b={V(10, DECK_Y + 15.5, z)} r={0.03} color="#cccccc" seg={6} />)}
      <mesh position={[10, DECK_Y + 16.1, 0]}><sphereGeometry args={[0.12, 10, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={[9.4, DECK_Y + 7.2, 4.85]}><sphereGeometry args={[0.12, 10, 8]} /><meshBasicMaterial color="#35ff6a" /></mesh>
      <mesh position={[9.4, DECK_Y + 7.2, -4.85]}><sphereGeometry args={[0.12, 10, 8]} /><meshBasicMaterial color="#ff3434" /></mesh>
      {/* спасательные шлюпки на шлюпбалках */}
      {[1, -1].map((sd) => (
        <group key={"lb" + sd} position={[5, DECK_Y + 4.1, sd * 4.75]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.85, 4, 8, 16]} /><meshStandardMaterial color="#f06a12" roughness={0.45} /></mesh>
          <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[3.2, 0.5, 1.2]} /><meshStandardMaterial color="#f06a12" roughness={0.45} /></mesh>
          {[-1.8, 1.8].map((x) => <Rod key={x} a={V(x, -1.2, -sd * 0.9)} b={V(x, 1.2, sd * 0.2)} r={0.09} color="#d9dde0" />)}
        </group>
      ))}
      {/* лабораторные контейнеры */}
      <Box p={[-5, DECK_Y + 1.3, -2.2]} s={[6, 2.6, 2.4]} map={ribTex("#2f6fb0", "b")} rough={0.55} metal={0.2} />
      <Box p={[-5, DECK_Y + 1.3, 2.3]} s={[6, 2.6, 2.4]} map={ribTex("#e8e8e4", "w")} rough={0.55} metal={0.2} />
      <Box p={[-5, DECK_Y + 2.65, -2.2]} s={[6.05, 0.1, 2.45]} color="#245a90" />
      {/* лебёдка с намотанным тросом */}
      <Box p={[-12, DECK_Y + 0.6, 0]} s={[2.4, 1.2, 3.6]} color="#3b4247" metal={0.5} />
      <mesh position={[-12, DECK_Y + 1.8, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.9, 0.9, 2.8, 24]} /><meshStandardMaterial color="#1b1d1f" roughness={0.4} metalness={0.6} /></mesh>
      {[-1.5, 1.5].map((z) => <mesh key={z} position={[-12, DECK_Y + 1.8, z]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[1.25, 1.25, 0.15, 24]} /><meshStandardMaterial color="#d9651c" roughness={0.5} /></mesh>)}
      <Rod a={V(-12, DECK_Y + 2.7, 0)} b={SHEAVE.clone().add(V(0.4, 0.3, 0))} r={0.03} color="#1a1a1a" metal={0.6} seg={6} />
      {/* А-рама: балки, гидроцилиндры, блок */}
      {aBase.map(({ b, t }, i) => (
        <group key={"af" + i}>
          <Rod a={b} b={t} r={0.32} map={ot} seg={8} />
          <Rod a={b} b={b.clone().lerp(t, 0.12)} r={0.34} map={hz} seg={8} />
          <Rod a={V(-15.8, DECK_Y, b.z)} b={b.clone().lerp(t, 0.55)} r={0.12} color="#c9ced1" metal={0.8} />
          <Box p={[b.x, DECK_Y + 0.15, b.z]} s={[1.2, 0.3, 1.2]} color="#3b4247" metal={0.5} />
        </group>
      ))}
      <Rod a={V(-24.6, 10.5, -3.3)} b={V(-24.6, 10.5, 3.3)} r={0.36} map={ot} seg={8} />
      <group position={SHEAVE.toArray()}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.45, 0.45, 0.2, 24]} /><meshStandardMaterial color="#d9651c" roughness={0.5} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.45, 0.06, 8, 24]} /><meshStandardMaterial color="#222" metalness={0.6} /></mesh>
      </group>
      {/* кнехты и прожектор */}
      {[-9.5, -0.5].map((x) => [-4, 4].map((z) => <mesh key={x + "_" + z} position={[x, DECK_Y + 0.35, z]} castShadow><cylinderGeometry args={[0.22, 0.25, 0.7, 12]} /><meshStandardMaterial color="#202426" metalness={0.6} roughness={0.4} /></mesh>))}
      <Box p={[-24.6, 10.95, 1.5]} s={[0.4, 0.3, 0.4]} color="#2a2f33" />
      {children}
    </group>
  );
};
