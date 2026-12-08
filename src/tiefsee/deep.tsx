// Глубина 1000–6500 м: удильщик, нос лайнера, стены впадины, плиты, камнепад, сжатие сферы, запотевшее окно, капля, струя
import React, { useMemo } from "react";
import * as THREE from "three";
import { V, hash } from "../venus10/kit3d";
import { capsuleTex, ctex, glowTex, rockTex } from "./tex";
import { Rod } from "./ship3d";
import { RI } from "./sea";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const vnoise = (x: number, y: number, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const h = (a: number, b: number) => hash(a * 57.13 + b * 131.7 + s * 17.3, s + 3);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
};
export const fbm = (x: number, y: number, s = 0, oct = 5) => { let a = 0, amp = 0.5, fr = 1; for (let i = 0; i < oct; i++) { a += amp * vnoise(x * fr, y * fr, s + i); amp *= 0.5; fr *= 2.03; } return a; };

// ---------- окружение глубины: чёрная вода, туман, «снег», редкие вспышки ----------
export const Deep: React.FC<{ far?: number; amb?: number; cold?: number }> = ({ far = 22, amb = 0.03, cold = 0 }) => (
  <>
    <color attach="background" args={["#010306"]} />
    <fog attach="fog" args={["#010306", 1.5, far]} />
    <ambientLight intensity={amb} color="#7fa6b8" />
    {cold > 0 && <hemisphereLight args={["#27485a", "#000000", cold]} />}
  </>
);

// ---------- удильщик (длина 1 при s=1; голова к +x) ----------
const anglerTex = () => ctex("angler", 512, 256, (g, w, h) => {
  g.fillStyle = "#2b221d"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const l = hash(i, 11); g.fillStyle = `rgba(${40 + l * 50},${30 + l * 36},${26 + l * 28},${0.3 + hash(i, 12) * 0.4})`; g.beginPath(); g.arc(hash(i, 13) * w, hash(i, 14) * h, 1 + hash(i, 15) * 7, 0, 7); g.fill(); }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(190,180,160,${0.08 + hash(i, 16) * 0.12})`; g.beginPath(); g.arc(hash(i, 17) * w, hash(i, 18) * h, 1 + hash(i, 19) * 2, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2;
  for (let i = 0; i < 30; i++) { g.beginPath(); const y = hash(i, 20) * h; g.moveTo(0, y); for (let x = 0; x < w; x += 24) g.lineTo(x, y + Math.sin(x / 30 + i) * 6); g.stroke(); }
});
export const Angler: React.FC<{ pos: THREE.Vector3; yaw?: number; pitch?: number; f: number; gape?: number; s?: number; lure?: number; glow?: number }> = ({ pos, yaw = 0, pitch = 0, f, gape = 0.15, s = 1, lure = 1, glow = 1 }) => {
  const sw = Math.sin(f * 0.2);
  const teeth = useMemo(() => Array.from({ length: 15 }, (_, i) => ({ ph: -1.2 + (i / 14) * 2.4, L: 0.05 + hash(i, 41) * 0.08, L2: 0.07 + hash(i, 42) * 0.12 })), []);
  const stem = useMemo(() => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0.22, 0.36, 0), V(0.3, 0.82, 0), V(0.66, 0.66, 0)), 24, 0.012, 6, false), []);
  const tailFin = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(-0.15, 0.2, -0.3, 0.22); sh.lineTo(-0.26, 0); sh.lineTo(-0.3, -0.22); sh.quadraticCurveTo(-0.15, -0.2, 0, 0); return new THREE.ShapeGeometry(sh); }, []);
  const skin = <meshStandardMaterial map={anglerTex()} roughness={0.5} metalness={0.05} side={THREE.DoubleSide} />;
  const tooth = <meshStandardMaterial color="#ece6d6" roughness={0.3} emissive="#3a3630" />;
  const bob = Math.sin(f * 0.09) * 0.03;
  return (
    <group position={pos} rotation={[0, yaw, pitch, "YXZ"]} scale={s}>
      {/* верхняя половина головы + нёбо */}
      <mesh position={[0.08, 0, 0]} scale={[0.46, 0.42, 0.34]}><sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />{skin}</mesh>
      <mesh position={[0.08, -0.002, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.45, 0.33, 1]}><circleGeometry args={[1, 40]} /><meshStandardMaterial color="#1a0a0a" roughness={0.6} side={THREE.DoubleSide} /></mesh>
      {teeth.map((t, i) => <mesh key={"u" + i} position={[0.08 + 0.44 * Math.cos(t.ph), -t.L / 2, 0.32 * Math.sin(t.ph)]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.012, t.L, 5]} />{tooth}</mesh>)}
      {/* нижняя челюсть (выдвинута вперёд), открывается вниз */}
      <group position={[-0.28, 0, 0]} rotation={[0, 0, -gape]}>
        <mesh position={[0.4, 0, 0]} scale={[0.52, 0.3, 0.36]}><sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{skin}</mesh>
        <mesh position={[0.4, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5, 0.34, 1]}><circleGeometry args={[1, 40]} /><meshStandardMaterial color="#2b0d0e" roughness={0.6} side={THREE.DoubleSide} /></mesh>
        {teeth.map((t, i) => <mesh key={"l" + i} position={[0.4 + 0.5 * Math.cos(t.ph), t.L2 / 2, 0.34 * Math.sin(t.ph)]} rotation={[0, 0, -0.25 * Math.cos(t.ph)]}><coneGeometry args={[0.013, t.L2, 5]} />{tooth}</mesh>)}
      </group>
      {/* тело и хвост */}
      <mesh position={[-0.2, 0.02, 0]} scale={[0.42, 0.37, 0.3]}><sphereGeometry args={[1, 28, 18]} />{skin}</mesh>
      <mesh position={[-0.58, 0.02, 0]} rotation={[0, 0, Math.PI / 2 + sw * 0.1]}><cylinderGeometry args={[0.07, 0.2, 0.42, 20]} />{skin}</mesh>
      <group position={[-0.78, 0.02, 0]} rotation={[0, sw * 0.5, 0]}><mesh geometry={tailFin}><meshStandardMaterial color="#3b302a" roughness={0.6} transparent opacity={0.85} side={THREE.DoubleSide} /></mesh></group>
      {[-1, 1].map((k) => <mesh key={k} position={[-0.2, -0.12, 0.27 * k]} rotation={[0.6 * k + Math.sin(f * 0.3) * 0.2 * k, 0.4 * k, 0.3]}><circleGeometry args={[0.12, 12, 0, Math.PI]} /><meshStandardMaterial color="#3b302a" side={THREE.DoubleSide} transparent opacity={0.85} /></mesh>)}
      {/* глаза */}
      {[-1, 1].map((k) => <mesh key={"e" + k} position={[0.36, 0.24, 0.2 * k]}><sphereGeometry args={[0.035, 12, 10]} /><meshStandardMaterial color="#b9c7c9" roughness={0.1} emissive="#2a3536" /></mesh>)}
      {/* «удочка» и светящаяся приманка */}
      <mesh geometry={stem}><meshStandardMaterial color="#4a3b33" roughness={0.6} /></mesh>
      <group position={[0.66, 0.62 + bob, 0]}>
        <mesh><sphereGeometry args={[0.04, 16, 12]} /><meshBasicMaterial color={new THREE.Color("#3a4a4a").lerp(new THREE.Color("#d8fdff"), lure)} toneMapped={false} /></mesh>
        <sprite scale={0.7 * lure * glow + 0.01}><spriteMaterial map={glowTex()} color="#7ff6ff" transparent opacity={0.9 * lure} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></sprite>
        {lure > 0.05 && <pointLight intensity={2.2 * lure} distance={1.8} color="#7ff6ff" />}
      </group>
    </group>
  );
};

// маленькая светящаяся рыбка-добыча
export const Prey: React.FC<{ pos: THREE.Vector3; f: number; yaw?: number }> = ({ pos, f, yaw = 0 }) => (
  <group position={pos} rotation={[0, yaw, Math.sin(f * 0.5) * 0.08]} scale={0.12}>
    <mesh scale={[0.5, 0.18, 0.1]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#8a9aa3" metalness={0.6} roughness={0.3} /></mesh>
    <mesh position={[-0.55, 0, 0]} rotation={[0, Math.sin(f * 0.8) * 0.5, Math.PI / 2]}><coneGeometry args={[0.15, 0.25, 4]} /><meshStandardMaterial color="#8a9aa3" /></mesh>
    {[0, 1, 2, 3].map((i) => <sprite key={i} position={[0.3 - i * 0.2, -0.12, 0.1]} scale={0.25}><spriteMaterial map={glowTex()} color="#8ff3ff" transparent blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></sprite>)}
  </group>
);

// ---------- нос затонувшего лайнера (1 ед. = 1 м; форштевень в x=0, корпус к +x) ----------
const linerTex = () => ctex("liner", 2048, 1024, (g, w, h) => {
  // строки канвы снизу вверх по корпусу: y=0 — киль
  g.fillStyle = "#3b2418"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#2a130c"; g.fillRect(0, 0, w, h * 0.3); // подводная часть
  for (let i = 0; i < 2600; i++) { const l = hash(i, 31); g.fillStyle = `rgba(${90 + l * 90},${45 + l * 40},${20 + l * 20},${0.12 + hash(i, 32) * 0.25})`; g.beginPath(); g.ellipse(hash(i, 33) * w, hash(i, 34) * h, 3 + hash(i, 35) * 26, 2 + hash(i, 36) * 10, 0, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 3;
  for (let x = 0; x < w; x += 118) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 60; y < h; y += 92) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let x = 0; x < w; x += 12) for (let y = 60; y < h; y += 92) { g.fillStyle = "rgba(20,10,5,0.5)"; g.fillRect(x, y - 3, 3, 3); }
  // иллюминаторы
  for (const ry of [0.66, 0.78]) for (let x = 40; x < w; x += 58) {
    if (hash(x, ry * 10) < 0.12) continue;
    g.fillStyle = "#1a0f0a"; g.beginPath(); g.arc(x, ry * h, 11, 0, 7); g.fill();
    g.strokeStyle = "rgba(160,110,70,0.6)"; g.lineWidth = 3; g.beginPath(); g.arc(x, ry * h, 13, 0, 7); g.stroke();
  }
  // ржавые «сосульки» вниз (к килю)
  for (let i = 0; i < 260; i++) {
    const x = hash(i, 37) * w, y = h * (0.35 + hash(i, 38) * 0.65), L = 30 + hash(i, 39) * 180;
    const gr = g.createLinearGradient(0, y, 0, y - L); gr.addColorStop(0, "rgba(150,70,25,0.55)"); gr.addColorStop(1, "rgba(150,70,25,0)");
    g.fillStyle = gr; g.fillRect(x, y - L, 3 + hash(i, 40) * 9, L);
  }
}, [1 / 35, 1 / 18]);
const linerDeck = () => ctex("linerdeck", 512, 512, (g, w, h) => {
  g.fillStyle = "#2a1d16"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 10) { g.fillStyle = `rgba(${60 + hash(y, 2) * 40},${40 + hash(y, 3) * 30},25,0.5)`; g.fillRect(0, y, w, 7); }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(10,5,3,${0.2 + hash(i, 5) * 0.5})`; g.beginPath(); g.arc(hash(i, 6) * w, hash(i, 7) * h, 2 + hash(i, 8) * 16, 0, 7); g.fill(); }
}, [1 / 8, 1 / 8]);
export const Liner: React.FC<{ pos: THREE.Vector3; rotY?: number; pitch?: number }> = ({ pos, rotY = 0, pitch = 0 }) => {
  const W = (x: number) => 11 * (1 - Math.pow(1 - Math.min(1, x / 30), 2.2));
  const geo = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (let x = 0.5; x <= 80; x += 0.5) sh.lineTo(x, W(x));
    for (let x = 80; x >= 0.5; x -= 0.5) sh.lineTo(x, -W(x));
    sh.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 18, bevelEnabled: false, curveSegments: 4 });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const tx = linerTex(); tx.offset.set(0, 1 - 1 / 18);
  const rail = useMemo(() => Array.from({ length: 26 }, (_, i) => { const x = 0.6 + i * 1.6; return [x, W(x)] as const; }), []);
  return (
    <group position={pos} rotation={[0, rotY, pitch]}>
      <mesh geometry={geo} material={[new THREE.MeshStandardMaterial({ map: linerDeck(), roughness: 0.95 }), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85, metalness: 0.2 })]} />
      {/* леер по борту (местами погнут) */}
      {[-1, 1].map((k) => rail.map(([x, w], i) => {
        const bent = hash(i, k + 7) < 0.2 ? 0.7 : 0;
        return <Rod key={k + "r" + i} a={V(x, 18, -w * k)} b={V(x + bent * 0.6, 19.1 - bent * 0.5, -w * k - bent * 0.4 * k)} r={0.05} color="#4a2a1a" metal={0.3} seg={4} />;
      }))}
      {[-1, 1].map((k) => <Rod key={"top" + k} a={V(0.6, 19.1, 0)} b={V(rail[25][0], 19.1, -rail[25][1] * k)} r={0.05} color="#4a2a1a" metal={0.3} seg={4} />)}
      {/* якорные шпили, кнехты, упавшая мачта */}
      {[[8, 3], [8, -3], [14, 5], [14, -5]].map(([x, z], i) => <mesh key={"c" + i} position={[x, 18.5, z]}><cylinderGeometry args={[0.6, 0.8, 1, 16]} /><meshStandardMaterial color="#3a2116" roughness={0.9} /></mesh>)}
      <Rod a={V(30, 18.4, 2)} b={V(12, 19.5, -4)} r={0.4} color="#3a2116" metal={0.2} seg={10} />
      {/* якорь в клюзе */}
      <group position={[6, 13, W(6) + 0.2]} rotation={[0, 0, 0.1]}>
        <mesh><boxGeometry args={[0.4, 3.2, 0.3]} /><meshStandardMaterial color="#2a1a12" roughness={0.9} /></mesh>
        <mesh position={[0, -1.6, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.0, 0.18, 8, 16, Math.PI]} /><meshStandardMaterial color="#2a1a12" roughness={0.9} /></mesh>
      </group>
    </group>
  );
};

// ---------- дно с илом ----------
export const Seabed: React.FC<{ y: number; c?: THREE.Vector3; color?: string; R?: number }> = ({ y, c = V(0, 0, 0), color = "#3a3a36", R = 400 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(R * 2, R * 2, 160, 160); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, (fbm(p.getX(i) * 0.04, p.getZ(i) * 0.04, 4) - 0.5) * 3);
    g.computeVertexNormals(); return g;
  }, [R]);
  return <mesh geometry={geo} position={[c.x, y, c.z]}><meshStandardMaterial color={color} roughness={1} map={rockTex([40, 40], "silt")} /></mesh>;
};

// ---------- стены впадины: две скальные стены от y0 вниз на H метров (V-образно) ----------
const wallTex = () => ctex("wallrock2", 512, 512, (g, w, h) => {
  g.fillStyle = "#7a7068"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1600; i++) { const l = hash(i, 21); g.fillStyle = `rgba(${90 + l * 80},${84 + l * 70},${76 + l * 60},${0.3 + hash(i, 22) * 0.4})`; g.beginPath(); g.ellipse(hash(i, 23) * w, hash(i, 24) * h, 2 + hash(i, 25) * 16, 2 + hash(i, 26) * 6, hash(i, 27) * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(20,16,14,${0.2 + hash(i, 28) * 0.4})`; g.beginPath(); g.ellipse(hash(i, 29) * w, hash(i, 30) * h, 2 + hash(i, 31) * 10, 1 + hash(i, 32) * 4, hash(i, 33) * 3, 0, 7); g.fill(); }
  for (let y = 0; y < h; y += 18) { g.strokeStyle = `rgba(0,0,0,${0.2 + hash(y, 9) * 0.25})`; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x < w; x += 32) g.lineTo(x, y + Math.sin(x / 40 + y) * 4); g.stroke(); }
}, [10, 40]);
export const TrenchWalls: React.FC<{ top: number; H?: number; gap?: number; Z?: number }> = ({ top, H = 900, gap = 6.5, Z = 70 }) => {
  const make = (side: number) => {
    const ny = Math.round(H / 2), nz = 90;
    const g = new THREE.PlaneGeometry(Z * 2, H, nz, ny);
    g.rotateY(side * Math.PI / 2); // плоскость смотрит на ±x (лицом к щели)
    const p = g.attributes.position as THREE.BufferAttribute;
    const col: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const yL = p.getY(i), z = p.getZ(i), y = top - H / 2 + yL;
      const depthIn = top - y; // метры ниже кромки
      const strata = Math.floor(y / 7);
      const d = fbm(z * 0.06, y * 0.05, side + 2) * 9 + fbm(z * 0.3, y * 0.25, side + 9, 3) * 2.2 + (hash(strata, side + 4) - 0.5) * 2.5;
      const x = -side * (gap + depthIn * 0.12 - d * 0.7 + Math.max(0, 30 - depthIn) * 0.6);
      p.setXYZ(i, x, y, z);
      const l = 0.55 + fbm(z * 0.1, y * 0.4, side + 5, 3) * 0.6 + (hash(strata, side) - 0.5) * 0.25;
      col.push(l * 0.95, l * 0.88, l * 0.8);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  };
  const L = useMemo(() => make(1), [top, H, gap]); // eslint-disable-line react-hooks/exhaustive-deps
  const R = useMemo(() => make(-1), [top, H, gap]); // eslint-disable-line react-hooks/exhaustive-deps
  const mat = <meshStandardMaterial map={wallTex()} vertexColors roughness={0.95} side={THREE.DoubleSide} />;
  return <><mesh geometry={L}>{mat}</mesh><mesh geometry={R}>{mat}</mesh></>;
};
export const wallX = (side: number, y: number, top: number, gap = 6.5, z = 0) => {
  const depthIn = top - y, strata = Math.floor(y / 7);
  const d = fbm(z * 0.06, y * 0.05, side + 2) * 9 + fbm(z * 0.3, y * 0.25, side + 9, 3) * 2.2 + (hash(strata, side + 4) - 0.5) * 2.5;
  return -side * (gap + depthIn * 0.12 - d * 0.7 + Math.max(0, 30 - depthIn) * 0.6);
};

// ---------- камнепад: камни отрываются от стены и падают, за ними — муть ----------
export const Rockfall: React.FC<{ f: number; t0: number; side: number; top: number; y0: number; n?: number; seed?: number; gap?: number }> = ({ f, t0, side, top, y0, n = 34, seed = 5, gap = 6.5 }) => {
  const geo = useMemo(() => { const g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const k = 0.75 + hash(Math.round(p.getX(i) * 100) + Math.round(p.getY(i) * 37), Math.round(p.getZ(i) * 53)) * 0.45; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; }, []);
  const mesh = useMemo(() => new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#c4b8aa", roughness: 0.95, flatShading: true, map: wallTex(), emissive: "#1c1814" }), n), [geo, n]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const dust: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const z = (hash(i, seed) - 0.5) * 10 + 1, ys = y0 + hash(i, seed + 1) * 18;
    const xs = wallX(side, ys, top, gap, z);
    const st = t0 + hash(i, seed + 2) * 50, tau = Math.max(0, (f - st) / 30);
    const fall = 5 * tau - 5 * (1 - Math.exp(-tau * 1.2)) / 1.2; // разгон до ~5 м/с
    const out = Math.min(1, tau * 0.6) * (1.5 + hash(i, seed + 3) * 3);
    const p = V(xs + side * out, ys - fall, z + Math.sin(tau + i) * 0.3);
    const sc = 0.35 + Math.pow(hash(i, seed + 4), 2) * 1.4;
    e.set(tau * (1 + hash(i, 9)) * 2, tau * hash(i, 8) * 3, tau); q.setFromEuler(e);
    m.compose(p, q, V(sc, sc * 0.8, sc)); mesh.setMatrixAt(i, m);
    if (tau > 0) for (let k = 0; k < 3; k++) {
      const tk = Math.max(0, tau - 0.25 * (k + 1)), fk = 5 * tk - 5 * (1 - Math.exp(-tk * 1.2)) / 1.2;
      const o = Math.min(1, tau * 2) * (0.35 - k * 0.09) * Math.max(0, 1 - tau / 6);
      dust.push(<sprite key={i + "d" + k} position={[xs + side * Math.min(1, tk * 0.6) * 2, ys - fk, z]} scale={sc * (2.5 + k * 1.5)}><spriteMaterial map={glowTex()} color="#a49c8e" transparent opacity={o} depthWrite={false} /></sprite>);
    }
  }
  mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false;
  return <><primitive object={mesh} />{dust}</>;
};

// ---------- стальная сфера, которую сминает давлением (k 0..1) ----------
export const Implode: React.FC<{ pos: THREE.Vector3; k: number }> = ({ pos, k }) => {
  const base = useMemo(() => new THREE.SphereGeometry(1, 72, 54), []);
  const geo = useMemo(() => base.clone(), [base]);
  const bp = base.attributes.position as THREE.BufferAttribute, p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
    const n = 0.5 + 0.5 * Math.sin(4.7 * x + 1.3) * Math.sin(5.3 * y + 0.7) * Math.sin(4.1 * z + 2.1);
    const crease = Math.abs(Math.sin(7 * x + 3 * z) * Math.sin(6 * y - 2 * x));
    const r = 1 - k * (0.35 + 0.35 * n + 0.18 * crease);
    p.setXYZ(i, x * r, y * r, z * r);
  }
  p.needsUpdate = true; geo.computeVertexNormals();
  return (
    <group position={pos}>
      <mesh geometry={geo} frustumCulled={false}><meshStandardMaterial map={capsuleTex()} metalness={0.6} roughness={0.42} /></mesh>
    </group>
  );
};
// пузыри после схлопывания: облако разлетается и всплывает
export const BubbleBurst: React.FC<{ pos: THREE.Vector3; f: number; t0: number; n?: number }> = ({ pos, f, t0, n = 90 }) => {
  const a = (f - t0) / 30;
  if (a <= 0) return null;
  return (<>{Array.from({ length: n }, (_, i) => {
    const dir = V(hash(i, 1) - 0.5, hash(i, 2) - 0.5, hash(i, 3) - 0.5).normalize();
    const sp = 2 + hash(i, 4) * 4, r = sp * (1 - Math.exp(-a * 3)) / 3;
    const p = pos.clone().add(dir.multiplyScalar(r)).add(V(0, a * a * 1.5, 0));
    return <mesh key={i} position={p}><sphereGeometry args={[0.03 + hash(i, 5) * 0.09, 8, 6]} /><meshStandardMaterial color="#e8fbff" transparent opacity={0.7 * Math.max(0, 1 - a / 2.5)} roughness={0.1} /></mesh>;
  })}</>);
};

// ---------- внутри капсулы: запотевание окна (fog 0..1), протёртая полоса (wipe 0..1) ----------
const fogTex = (fog: number, wipe: number) => ctex(`fog_${Math.round(fog * 20)}_${Math.round(wipe * 24)}`, 256, 256, (g, w, h) => {
  const c = w / 2;
  const gr = g.createRadialGradient(c, c, 0, c, c, c);
  const inner = Math.max(0, fog * 1.3 - 0.3), outer = Math.min(1, fog * 1.4);
  gr.addColorStop(0, `rgba(205,214,218,${0.62 * inner})`); gr.addColorStop(0.7, `rgba(205,214,218,${0.7 * Math.min(1, (inner + outer) / 2)})`); gr.addColorStop(1, `rgba(205,214,218,${0.85 * outer})`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const r = 1 + hash(i, 61) * 3.5; g.fillStyle = `rgba(235,242,245,${0.35 * fog})`; g.beginPath(); g.arc(hash(i, 62) * w, hash(i, 63) * h, r, 0, 7); g.fill(); }
  if (wipe > 0) {
    g.globalCompositeOperation = "destination-out";
    g.lineCap = "round"; const x0 = w * 0.12, x1 = w * 0.12 + w * 0.76 * wipe;
    for (const [lw, a] of [[64, 0.25], [52, 0.35], [40, 0.6]] as const) {
      g.lineWidth = lw; g.strokeStyle = `rgba(0,0,0,${a})`;
      g.beginPath(); g.moveTo(x0, h * 0.55); for (let x = x0; x <= x1; x += 6) g.lineTo(x, h * 0.55 - Math.sin(((x - x0) / w) * 3) * 14); g.stroke();
    }
    g.globalCompositeOperation = "source-over";
  }
}, [1, 1], true);
export const WindowFog: React.FC<{ fog: number; wipe?: number }> = ({ fog, wipe = 0 }) => {
  const hz = RI * Math.cos(0.2), hr = RI * Math.sin(0.2);
  if (fog <= 0.01) return null;
  return <mesh position={[0, 0, hz + 0.4]}><circleGeometry args={[hr * 1.06, 48]} /><meshStandardMaterial map={fogTex(fog, wipe)} transparent depthWrite={false} roughness={0.6} emissive="#3a4448" emissiveIntensity={0.4} side={THREE.DoubleSide} /></mesh>;
};
// болт у окна (снизу), на котором висит капля — координаты внутри капсулы
export const BOLT = (() => { const hz = RI * Math.cos(0.2), hr = RI * Math.sin(0.2); return V(0, -hr * 1.32, hz - 0.12); })();
export const Drop: React.FC<{ pos: THREE.Vector3; r?: number; f: number; wob?: number; o?: number }> = ({ pos, r = 0.035, f, wob = 0.02, o = 1 }) => {
  const w = Math.sin(f * 0.35) * wob;
  return (
    <group position={pos}>
      <mesh position={[0, -r * 0.9, 0]} scale={[1 - w, 1.25 + w * 2, 1 - w]}><sphereGeometry args={[r, 32, 24]} /><meshPhysicalMaterial color="#e8f4f8" roughness={0.02} metalness={0} transmission={1} thickness={r * 1.5} ior={1.33} clearcoat={1} specularIntensity={1} transparent opacity={o} /></mesh>
      <sprite position={[-r * 0.35, -r * 0.5, r * 0.6]} scale={r * 0.9}><spriteMaterial map={glowTex()} color="#ffffff" transparent opacity={0.9 * o} depthWrite={false} /></sprite>
    </group>
  );
};
// капельки конденсата на стене вокруг окна; g 0..1 — сколько уже выросло
export const Condensation: React.FC<{ g: number; n?: number }> = ({ g, n = 260 }) => {
  const geo = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const mesh = useMemo(() => new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ color: "#cfe0e6", roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.6, emissive: "#3a4a52", emissiveIntensity: 0.25 }), n), [geo, n]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const th = 0.24 + Math.sqrt(hash(i, 71)) * 0.5, ph = hash(i, 72) * Math.PI * 2;
    const dir = V(Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th));
    const s = (0.006 + Math.pow(hash(i, 73), 2) * 0.022) * sm(hash(i, 74) * 0.8, hash(i, 74) * 0.8 + 0.2, g);
    m.compose(dir.multiplyScalar(RI - 0.012), q, V(s, s, s * 0.5)); mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false;
  return <primitive object={mesh} />;
};

// ---------- красный термос, который режет струя (cut 0..1 — насколько ушла верхняя часть) ----------
export const Thermos: React.FC<{ cut: number }> = ({ cut }) => {
  const red = <meshStandardMaterial color="#d0182a" roughness={0.45} metalness={0.2} />;
  const sl = Math.max(0, cut);
  return (
    <group position={[1.45, -0.55, 1.45]} rotation={[0.1, -0.7, 0.15]}>
      <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.16, 0.16, 0.3, 24]} />{red}</mesh>
      <mesh position={[0, -0.35 + 0.001, 0]}><cylinderGeometry args={[0.16, 0.16, 0.002, 24]} /><meshStandardMaterial color="#1b1b1b" /></mesh>
      <group position={[sl * 0.25, sl * -0.05 - sl * sl * 0.9, sl * 0.15]} rotation={[0, 0, -sl * 0.9]}>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.16, 0.16, 0.4, 24]} />{red}</mesh>
        <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.13, 0.15, 0.14, 24]} /><meshStandardMaterial color="#b9bec1" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.158, 0.158, 0.004, 24]} /><meshStandardMaterial color="#e3e3e3" metalness={0.9} roughness={0.2} /></mesh>
      </group>
      <mesh position={[0, 0.05, 0]}><torusGeometry args={[0.175, 0.02, 6, 24]} /><meshStandardMaterial color="#1b1b1b" /></mesh>
    </group>
  );
};
// тонкая струя воды под давлением: от a к b (len 0..1 — насколько вытянулась)
export const Jet: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; len: number; f: number }> = ({ a, b, len, f }) => {
  if (len <= 0) return null;
  const e = a.clone().lerp(b, len), mid = a.clone().lerp(e, 0.5), L = a.distanceTo(e);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), e.clone().sub(a).normalize());
  return (
    <>
      <mesh position={mid} quaternion={q}><cylinderGeometry args={[0.006, 0.01, L, 8, 1, true]} /><meshBasicMaterial color="#e9f7ff" transparent opacity={0.9} toneMapped={false} /></mesh>
      <mesh position={mid} quaternion={q}><cylinderGeometry args={[0.03, 0.05, L, 10, 1, true]} /><meshBasicMaterial color="#bfe6ff" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      {Array.from({ length: 30 }, (_, i) => { const u = ((i / 30) + f * 0.05) % 1; const s = e.clone().add(V((hash(i, 1) - 0.5) * 0.4 * u, (hash(i, 2) - 0.5) * 0.4 * u, (hash(i, 3) - 0.5) * 0.4 * u)); return <sprite key={i} position={s} scale={0.05 + u * 0.15}><spriteMaterial map={glowTex()} color="#dff4ff" transparent opacity={0.6 * (1 - u)} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>; })}
    </>
  );
};

// ---------- термометр на капсуле: столбик (v 0..1) ----------
export const Thermo: React.FC<{ pos: THREE.Vector3; rot?: [number, number, number]; v: number }> = ({ pos, rot = [0, 0, 0], v }) => (
  <group position={pos} rotation={rot}>
    <mesh><boxGeometry args={[0.09, 0.42, 0.02]} /><meshStandardMaterial color="#cfd5d8" roughness={0.4} metalness={0.5} /></mesh>
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0.025, -0.15 + i * 0.035, 0.012]}><boxGeometry args={[0.02, 0.004, 0.002]} /><meshBasicMaterial color="#222" /></mesh>)}
    <mesh position={[-0.01, 0.0, 0.016]}><cylinderGeometry args={[0.009, 0.009, 0.34, 10]} /><meshPhysicalMaterial color="#ffffff" transparent opacity={0.35} roughness={0.05} clearcoat={1} /></mesh>
    <mesh position={[-0.01, -0.17, 0.016]}><sphereGeometry args={[0.018, 12, 10]} /><meshStandardMaterial color="#d2141e" emissive="#5a0508" /></mesh>
    <mesh position={[-0.01, -0.17 + v * 0.15, 0.016]}><cylinderGeometry args={[0.005, 0.005, Math.max(0.002, v * 0.3), 8]} /><meshStandardMaterial color="#d2141e" emissive="#5a0508" /></mesh>
  </group>
);

// ---------- плиты: тихоокеанская ныряет под филиппинскую (схема-«торт», 1 ед. ≈ 2 км) ----------
const crustTex = (key: string, a: string, b: string) => ctex(key, 256, 256, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) { g.fillStyle = y % 32 ? b : a; g.fillRect(0, y, w, 10 + hash(y, 3) * 6); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${hash(i, 4) * 0.25})`; g.fillRect(hash(i, 5) * w, hash(i, 6) * h, 2 + hash(i, 7) * 8, 2); }
}, [1 / 20, 1 / 20]);
const slabPath = (s: number) => { // осевая линия ныряющей плиты: до x=0 — горизонтально, потом изгиб вниз
  if (s <= 0) return V(s, -3, 0);
  const R = 40, th = Math.min(0.85, s / R);
  const p = V(R * Math.sin(th), -3 - R * (1 - Math.cos(th)), 0);
  if (s > R * 0.85) p.add(V(Math.cos(0.85), -Math.sin(0.85), 0).multiplyScalar(s - R * 0.85));
  return p;
};
export const Plates: React.FC<{ f: number; move: number; quake: number }> = ({ f, move, quake }) => {
  const slab = useMemo(() => {
    const top: THREE.Vector2[] = [], bot: THREE.Vector2[] = [];
    for (let s = -60; s <= 70; s += 1) {
      const p = slabPath(s), q = slabPath(s + 0.5), n = V(-(q.y - p.y), q.x - p.x, 0).normalize();
      top.push(new THREE.Vector2(p.x + n.x * 3, p.y + n.y * 3)); bot.push(new THREE.Vector2(p.x - n.x * 3, p.y - n.y * 3));
    }
    const sh = new THREE.Shape([...top, ...bot.reverse()]);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 30.6, bevelEnabled: false }); g.translate(0, 0, -15.3); return g;
  }, []);
  const upper = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(4, 0.5); sh.lineTo(60, 2); sh.lineTo(60, -14); sh.lineTo(30, -14);
    for (let x = 30; x >= 2; x -= 2) { const p = slabPath(x * 1.05); sh.lineTo(p.x, Math.min(-0.5, p.y + 3.4)); }
    sh.lineTo(4, 0.5);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 30.4, bevelEnabled: false }); g.translate(0, 0, -15.2); return g;
  }, []);
  const ocean = crustTex("crustO", "#3b3f46", "#2c3036"), cont = crustTex("crustC", "#6a5a44", "#584a38");
  const qk = Math.max(0, quake);
  const Q = slabPath(14).add(V(1, 3, 15.4));
  return (
    <group>
      {/* мантия */}
      <mesh position={[0, -45, 0]}><boxGeometry args={[120, 70, 30]} /><meshStandardMaterial color="#8a3a1c" emissive="#5a1e08" emissiveIntensity={0.5} roughness={0.9} /></mesh>
      <mesh geometry={slab}><meshStandardMaterial map={ocean} roughness={0.85} /></mesh>
      <mesh geometry={upper}><meshStandardMaterial map={cont} roughness={0.9} /></mesh>
      {/* вода над плитами */}
      <mesh position={[0, 6, 0]}><boxGeometry args={[120, 12, 30]} /><meshStandardMaterial color="#1d5d86" transparent opacity={0.35} depthWrite={false} /></mesh>
      {/* подводные горы едут на плите к желобу и ныряют под соседнюю */}
      {Array.from({ length: 6 }, (_, i) => {
        const s = -58 + i * 14 + move * 10;
        if (s > 6) return null;
        const p = slabPath(s);
        return <mesh key={i} position={[p.x, p.y + 3, (hash(i, 3) - 0.5) * 20]}><coneGeometry args={[2.2, 2.5 + hash(i, 4) * 2, 8]} /><meshStandardMaterial color="#454a52" roughness={0.9} flatShading /></mesh>;
      })}
      {/* стрелка движения */}
      {[-1, 1].map((k) => { const s = -34 + ((move * 10) % 14); const p = slabPath(s); return (
        <group key={k} position={[p.x, p.y + 4.5, 9 * k]} rotation={[0, 0, -Math.PI / 2]}>
          <mesh position={[0, -2, 0]}><cylinderGeometry args={[0.6, 0.6, 5, 12]} /><meshStandardMaterial color="#FFD60A" emissive="#8a6a00" /></mesh>
          <mesh position={[0, 1.2, 0]}><coneGeometry args={[1.4, 2.4, 16]} /><meshStandardMaterial color="#FFD60A" emissive="#8a6a00" /></mesh>
        </group>); })}
      {/* «ты здесь» — жёлтая точка в желобе */}
      <sprite position={[2.5, -0.2, 15.6]} scale={4 + Math.sin(f * 0.25) * 0.6}><spriteMaterial map={glowTex()} color="#FFD60A" transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
      <mesh position={[2.5, -0.2, 15.6]}><sphereGeometry args={[0.5, 16, 12]} /><meshBasicMaterial color="#FFD60A" toneMapped={false} /></mesh>
      {/* очаг землетрясения: вспышка и волны */}
      {qk > 0 && <>
        <sprite position={Q} scale={6 + qk * 10}><spriteMaterial map={glowTex()} color="#ffcf6a" transparent opacity={Math.min(1, qk) * 0.9} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
        {[0, 1, 2].map((i) => { const r = ((f * 0.4 + i * 6) % 18) + 1; return <mesh key={i} position={Q}><torusGeometry args={[r, 0.15, 6, 48]} /><meshBasicMaterial color="#ffd27a" transparent opacity={Math.min(1, qk) * (1 - r / 19) * 0.8} /></mesh>; })}
      </>}
    </group>
  );
};

// ---------- морской снег: хлопья разной формы, медленно падают и кружатся ----------
const flakeTex = () => ctex("flake", 64, 64, (g, w, h) => {
  for (let i = 0; i < 9; i++) { const gr = g.createRadialGradient(20 + hash(i, 1) * 24, 20 + hash(i, 2) * 24, 0, 20 + hash(i, 1) * 24, 20 + hash(i, 2) * 24, 8 + hash(i, 3) * 8); gr.addColorStop(0, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
}, [1, 1], true);
export type Beam = { p: THREE.Vector3; dir: THREE.Vector3; cos?: number };
// луч прожектора капсулы в мире (rotY — поворот капсулы)
export const capBeam = (S: THREE.Vector3, rotY: number, rotX = 0): Beam => {
  const e = new THREE.Euler(rotX, rotY, 0);
  return { p: S.clone().add(V(0, 0.75, 0.65).applyEuler(e)), dir: V(0, -0.52, 0.85).applyEuler(e).normalize(), cos: 0.86 };
};
export const MarineSnow: React.FC<{ c: THREE.Vector3; f: number; n?: number; B?: number; size?: number; fall?: number; color?: string; o?: number; beam?: Beam }> = ({ c, f, n = 900, B = 14, size = 0.08, fall = 0.004, color = "#e9dcc4", o = 0.85, beam }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr = new Float32Array(n * 3);
  const colr = new Float32Array(n * 3);
  const base = new THREE.Color(color), tmp = V(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const w = (v: number, cc: number) => cc + ((((v - cc) % B) + B * 1.5) % B) - B / 2;
    const ph = hash(i, 4) * 6 + f * 0.02;
    arr[i * 3] = w(hash(i, 1) * 300 + Math.sin(ph) * 0.15, c.x); arr[i * 3 + 1] = w(hash(i, 2) * 300 - f * fall * (0.6 + hash(i, 5)), c.y); arr[i * 3 + 2] = w(hash(i, 3) * 300 + Math.cos(ph) * 0.15, c.z);
    let k = 1;
    if (beam) {
      tmp.set(arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]).sub(beam.p);
      const L = tmp.length(), cs = L > 0 ? tmp.dot(beam.dir) / L : 0;
      k = 0.12 + 0.88 * sm((beam.cos ?? 0.86) - 0.06, (beam.cos ?? 0.86) + 0.04, cs) * Math.max(0, 1 - L / 30);
    }
    colr[i * 3] = base.r * k; colr[i * 3 + 1] = base.g * k; colr[i * 3 + 2] = base.b * k;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colr, 3));
  return <points geometry={geo} frustumCulled={false}><pointsMaterial map={flakeTex()} vertexColors size={size} transparent opacity={o} depthWrite={false} /></points>;
};

// ---------- кольцо-шов внутри капсулы (фланец изнутри) с болтами ----------
export const InnerSeam: React.FC = () => (
  <group>
    <mesh><torusGeometry args={[RI - 0.03, 0.05, 8, 96]} /><meshStandardMaterial color="#4b5155" metalness={0.8} roughness={0.35} /></mesh>
    {Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * (RI - 0.08), Math.sin(a) * (RI - 0.08), 0.07]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#2a2e30" metalness={0.9} /></mesh>; })}
  </group>
);
// выключатель на стене справа от окна
export const SWITCH = V(0.78, -0.5, 2.13);
export const WallSwitch: React.FC<{ on: number }> = ({ on }) => (
  <group position={SWITCH} rotation={[0.2, 0.35, 0]}>
    <mesh><boxGeometry args={[0.16, 0.22, 0.05]} /><meshStandardMaterial color="#2c3033" metalness={0.6} roughness={0.4} /></mesh>
    <mesh position={[0, 0.02, -0.035]} rotation={[on ? -0.4 : 0.4, 0, 0]}><boxGeometry args={[0.04, 0.09, 0.04]} /><meshStandardMaterial color="#c9c9c9" metalness={0.7} roughness={0.3} /></mesh>
    <mesh position={[0, -0.08, -0.027]}><sphereGeometry args={[0.012, 8, 6]} /><meshBasicMaterial color={on ? "#5dff7a" : "#ff4a3a"} toneMapped={false} /></mesh>
    <pointLight position={[0, -0.08, -0.1]} intensity={0.25} distance={0.8} color={on ? "#5dff7a" : "#ff4a3a"} />
  </group>
);
export { lerp, sm };
