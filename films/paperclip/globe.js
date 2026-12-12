// Builder A — flat 2D space plate + low-poly globe (part1 engine rules 1–12).
import { W, H, mulberry32, circle, ellipse, poly, framePlate } from '../../kits/rover/engine/engine/lib.js';

// ---------------- map data (lon, lat) — simplified straight-edged coastlines ----------------
const EURASIA = [[-9, 43], [-9.3, 39], [-8.9, 37], [-6, 36.5], [-2, 36.7], [0, 38.5], [0.5, 40.5], [3, 42], [3.2, 43.3], [4.5, 43.4], [7, 43.6], [8.5, 44.3], [10, 44], [11, 42.5], [13, 41.2], [15.6, 40], [16, 38], [17, 39], [18.5, 40.2], [16, 41.5], [13.5, 43.6], [12.3, 45.2], [13.7, 45.6], [15, 44.5], [17, 43], [19.5, 41.8], [19.4, 40.3], [21, 38.5], [22.5, 36.5], [23, 38], [24, 38.2], [22.8, 40.5], [26, 40.7], [26.3, 39], [27.3, 37], [29, 36.6], [32, 36.1], [36, 36.7], [36, 35], [35, 33], [34.3, 31.3], [34.9, 29.5], [35, 28], [37, 25], [39, 21], [42.5, 15], [43.4, 12.6], [45, 12.8], [49, 14], [52, 15.5], [55, 17], [57.5, 19], [58.5, 21], [59.8, 22.5], [56.5, 24.5], [56, 26.2], [54, 24.2], [51.5, 24.5], [51, 26], [50, 26.5], [48, 29.5], [50, 30], [52, 27.8], [56, 27], [58, 25.6], [62, 25.2], [66.5, 25.4], [68, 23.5], [70, 21], [72.8, 19], [73.5, 16], [75, 12], [77, 8], [78, 8.3], [79.8, 10.3], [80.3, 13.5], [82, 16.5], [85, 19.5], [87, 21.5], [89, 22], [91, 22.5], [92, 21], [94, 18], [97, 16.5], [98, 10], [100, 6.5], [103.5, 1.5], [106, 10], [109, 12], [109, 21], [115, 22.5], [120, 27], [122, 31], [121, 37], [122, 40], [125, 40], [130, 43], [135, 45], [140, 50], [141, 53], [137, 54], [140, 58], [150, 59], [160, 61], [170, 65], [180, 66], [180, 70], [160, 70], [140, 72], [130, 71], [113, 73.5], [105, 77.5], [95, 76], [80, 73], [70, 73], [68, 69], [60, 69], [55, 68], [44, 68], [41, 67], [33, 69.4], [28, 71], [24, 71], [19, 70], [15, 68.5], [12, 66], [10, 64], [5, 62], [5, 59], [7, 58], [10, 59], [11.5, 58.3], [12.5, 56.3], [14, 55.5], [16.5, 56.5], [18.5, 59.5], [17.5, 61], [19, 63.5], [21.5, 65], [25.3, 65.2], [25, 64], [21.5, 63], [21.3, 61], [23, 60], [30, 60], [28, 59.4], [23.5, 59.3], [24, 58], [21.5, 57], [21, 55.5], [19.5, 54.4], [14.2, 54], [11, 54], [10.5, 56], [10.5, 57.6], [8.5, 57], [8.2, 55], [8.5, 53.6], [7, 53.5], [5, 53], [4, 51.5], [2, 51], [1.5, 50], [-1.5, 49.7], [-1.8, 48.6], [-4.6, 48.5], [-2.5, 47.2], [-1.2, 46], [-1.5, 44], [-1.8, 43.4], [-4, 43.5], [-8, 43.7]];
const AFRICA = [[-5.9, 35.8], [-2, 35.1], [3, 36.8], [10, 37.3], [11, 35.5], [10, 34], [11.5, 33], [15, 32.3], [19, 30.3], [20, 31], [20, 32.5], [23, 32.6], [25, 31.6], [29, 30.9], [32.3, 31.3], [32.6, 29.9], [33.5, 27.5], [35, 24], [37, 21], [38.6, 18], [39.7, 15.3], [41.6, 13.5], [43.3, 12.0], [44.5, 10.4], [48, 11.2], [51.2, 11.8], [51, 10.4], [49, 6], [46, 2], [42, -1], [40, -3], [39.3, -5], [39.5, -8], [40.5, -11], [40.5, -15], [37, -18], [35.3, -22], [35.5, -24], [33, -26], [32.5, -28.5], [30.5, -31], [27.5, -33.5], [22, -34.1], [18.5, -34.2], [18, -32], [16.5, -28.6], [15, -27], [14.5, -22.5], [11.8, -17], [12.5, -13], [13.5, -11], [12.3, -6], [9, -1], [9.5, 3.8], [8.5, 4.5], [6, 4.3], [4.5, 6.3], [1, 6], [-2, 4.8], [-4.5, 5.2], [-7.5, 4.4], [-9, 5], [-11.5, 6.9], [-13.3, 9], [-15, 11], [-16.7, 12.5], [-17.2, 14.7], [-16.5, 16.5], [-16.2, 19.5], [-17, 21], [-15, 24], [-13, 27.6], [-10, 29.5], [-9.7, 31.5], [-8.5, 33.3], [-6.8, 34]];
const ISLANDS = [
  [[-5.7, 50], [1.4, 51.2], [1.7, 52.7], [0, 53.5], [-1.5, 55], [-2, 57.6], [-3.5, 58.6], [-5, 58.6], [-6.2, 56.5], [-5, 55], [-3, 54.5], [-4.5, 53.2], [-4.2, 52.3], [-5.3, 51.7], [-3, 51.3]],
  [[-6, 52.2], [-6.1, 54], [-7.5, 55.2], [-10, 54.2], [-10.3, 52], [-9.5, 51.5]],
  [[-24, 65.5], [-22, 66.4], [-16, 66.5], [-13.5, 65], [-18, 63.4], [-22.5, 63.8]],
  [[-45, 60], [-40, 65], [-32, 68], [-22, 70.5], [-20, 75], [-18, 80], [-35, 83], [-60, 82], [-70, 78], [-58, 75], [-54, 70], [-53, 66], [-48, 61]],
  [[12.4, 38], [15.6, 38.2], [15.1, 36.7], [12.4, 37.6]], [[8.4, 41], [9.8, 41], [9.6, 39], [8.4, 39]], [[8.6, 42.9], [9.4, 42.9], [9.3, 41.4], [8.7, 41.6]],
  [[23.5, 35.5], [26.3, 35.3], [26, 35], [23.6, 35.2]], [[32.3, 35], [34.6, 35.6], [34, 34.6], [32.6, 34.6]],
  [[44, -25], [47, -25], [50.5, -15.5], [49.3, -12], [47, -15], [44, -17], [43.5, -22]], [[79.8, 9.7], [81.9, 7.5], [81, 6], [80, 6.2]],
  [[10, 79], [18, 80.3], [27, 80], [22, 78], [16, 76.6], [12, 78]],
];
const NAMERICA = [[-168,65],[-162,70],[-150,71],[-140,69.5],[-128,70],[-115,68.5],[-100,68],[-95,72],[-85,70],[-82,66],[-88,64],[-94,59],[-92,57],[-85,55],[-80,52],[-79,55],[-77,60],[-72,61],[-65,60],[-62,56],[-57,52],[-60,47],[-65,45],[-70,43],[-70,41.5],[-74,40.5],[-76,38],[-76,35],[-81,31],[-80,25.5],[-82,27],[-84,30],[-89,30],[-94,29.5],[-97,27],[-97.5,22],[-95,18.5],[-91,19],[-90,21],[-87,21.5],[-88,16],[-84,15],[-83,10],[-79,9],[-80,7.5],[-85,10],[-87,13],[-92,14.5],[-97,16],[-105,20],[-106,23],[-110,24],[-112,29],[-114.5,31],[-112,26],[-110,23],[-115,28],[-117,32.5],[-121,35],[-124,40],[-124,46],[-123,49],[-130,54.5],[-135,58],[-140,60],[-147,61],[-152,59],[-158,57],[-164,55],[-158,58.5],[-162,60],[-166,62]];
const NA_ISLANDS = [[[-80,63],[-73,62],[-65,66],[-68,70],[-78,72.5],[-88,73],[-90,70],[-82,68]], [[-59,47.5],[-53,46.5],[-52.5,49.5],[-56,51.5]], [[-120,72],[-105,73],[-95,76],[-110,77],[-122,75]], [[-100,74],[-85,74.5],[-80,78],[-95,79]]];
const NA_PLAINS = [[[-112,54],[-98,54],[-96,48],[-104,44],[-112,46]], [[-102,40],[-95,40],[-96,33],[-103,33]]];
const NA_DESERT = [[[-117,36],[-110,37],[-107,32],[-112,31],[-116,32.5]]];
const NA_FOREST = [[[-95,52],[-80,50],[-70,50],[-68,47],[-78,46],[-90,48]], [[-130,62],[-115,62],[-110,58],[-125,57]]];
const SEAS = [
  [[28, 41.5], [28.5, 43.5], [29.6, 45.2], [30.5, 46.5], [33, 46], [32.5, 45.4], [33.5, 44.5], [35.5, 45], [36.5, 45.3], [38, 47], [39.5, 47], [38, 45.5], [37.5, 44.5], [40, 43.4], [41.6, 41.6], [39, 41], [36, 41.6], [34, 42], [31, 41.2], [29, 41.2]],
  [[47, 45.5], [49, 46.5], [51.5, 47], [53, 46.8], [53, 45], [51.3, 44.5], [52.7, 41.5], [54, 40.5], [53.5, 38], [51, 37], [49, 37.6], [49.5, 40.5], [48, 42], [47.5, 43], [47, 44.5]],
];
const DESERT = [
  [[-16, 27], [-10, 29.5], [-2, 31], [9, 31.5], [20, 29.5], [30, 30.5], [33, 27], [37, 20], [34, 15], [25, 14], [15, 14.5], [5, 15.5], [-5, 16], [-16.5, 18]],
  [[36, 29], [39, 32], [47, 30], [50, 26], [56, 23], [55, 18], [45, 15], [42, 17], [38, 24]],
  [[50, 36], [55, 38.5], [62, 40], [66, 42], [70, 41], [66, 35], [62, 28], [56, 28], [52, 31]],
  [[16, -18], [25, -18], [27, -26], [18, -29], [15, -24]],
];
const STEPPE = [[[50, 48], [60, 50.5], [75, 51], [82, 47], [72, 43], [58, 43.5], [51, 45]], [[-5, 16], [5, 15.5], [15, 14.5], [25, 14], [34, 15], [36, 11], [25, 10], [10, 11], [-5, 12], [-14, 14]]];
const FOREST = [[[9, 4], [18, 4], [28, 3], [30, -2], [28, -8], [18, -8], [12, -4]], [[30, 60], [45, 61], [60, 62], [70, 64], [66, 68], [50, 67], [40, 65], [32, 63]]];
const DESERT_FACETS = [[[-8, 22], [2, 26], [6, 21], [-4, 18.5]], [[12, 24], [22, 27], [26, 22], [16, 19]], [[44, 22], [50, 21], [48, 17.5], [43, 19]]];
const GRASS_FACETS = [[[18, 51], [30, 53], [33, 49], [22, 47.5]], [[36, 56], [46, 57.5], [48, 53], [38, 52]], [[-2, 47], [4, 48.8], [5, 45.5], [0, 44.5]]];
const ICE = (() => { const a = []; for (let lon = -60; lon <= 180; lon += 12) a.push([lon, 80 + ((lon / 12) & 1 ? 1.6 : -0.6)]); a.push([180, 90], [-60, 90]); return a; })();
const RIVERS = [
  [[31, 31], [31.2, 27], [32.5, 24], [33, 20], [32.5, 16], [32.5, 12], [31.5, 9], [31, 5], [32, 2], [33, 0]],
  [[9, 48], [13, 48.3], [17, 48], [19, 47.5], [19, 45], [22.5, 44.5], [25, 43.7], [28, 44.5], [29.5, 45.2]],
  [[9, 47.6], [8, 49], [7, 51], [6, 52], [4.5, 52]], [[36, 57], [42, 56.5], [48, 55.8], [49, 53], [46, 49], [47.5, 46.3]],
  [[12.4, -6], [16, -4], [18, 0], [22, 2], [25, 0.5], [26, -5]], [[-10, 11], [-4, 14], [0, 16.5], [4, 13], [6, 8], [6.5, 4.5]],
  [[38.5, 38.7], [40, 36], [44, 33], [47.5, 30.5]], [[75, 35], [72, 31], [70, 27], [67.5, 24]], [[2.3, 48.9], [0, 47.4], [-2, 47.2]],
];
const MOUNT_RANGES = [[-122,-112,40,58,14], [-112,-106,34,44,6], [6, 11, 45.6, 47, 7], [-1, 2.5, 42.5, 43, 3], [-6, 2, 31, 34, 5], [40, 48, 42, 43.5, 5], [8, 17, 61, 68, 6], [19, 26, 46, 49, 4],
  [47, 55, 29, 34, 4], [75, 92, 28, 34, 7], [37, 40, 8, 12, 3], [30, 42, 38, 40, 4], [59, 60.5, 52, 65, 4], [20, 23, 41.5, 43, 2], [12, 15, 43, 44.5, 2]];
const TREE_ZONES = [[-95,-70,46,52,12], [-130,-112,56,62,6], [-90,-78,33,40,5], [20, 50, 51, 60, 34], [8, 20, 48, 54, 14], [12, 28, 0, 5, 14], [25, 45, 6, 12, 10], [-2, 6, 44, 49, 8]];
const OCEAN_BOXES = [[-70,-40,28,44,10], [-150,-128,25,48,8], [-60,-45,50,58,4], [-38, -12, 5, 46, 22], [3, 20, 34, 39, 6], [55, 78, -10, 15, 10], [-15, 5, -5, 3, 5], [-25, 5, -32, -6, 10], [-20, -8, 48, 62, 6], [26, 34, 32.5, 35, 2]];
const CLOUDS = [[-18, 56, 1.0], [6, 58, 0.7], [27, 55, 0.9], [40, 47, 1.0], [56, 40, 1.1], [64, 52, 0.8], [8, 7, 1.0], [33, -10, 1.0], [48, 19, 0.7], [-28, 28, 0.9],
  [70, 30, 0.8], [-6, 70, 1.1], [22, -24, 0.8], [80, 12, 0.9], [-22, 8, 0.7], [17, 28, 0.6]];

export const PLACES = { montreal: [-73.57, 45.5], kipling: [-102.63, 50.1], yahk: [-116.1, 49.08], phoenix: [-112.07, 33.45] };

// ---------------- projection ----------------
const D2R = Math.PI / 180;
export function makeProj(G) {
  const { cx, cy, R, lon0 = 15, lat0 = 28, mapZoom = 1 } = G, Rm = R * 0.8775 * mapZoom, sp0 = Math.sin(lat0 * D2R), cp0 = Math.cos(lat0 * D2R);
  return (lon, lat) => {
    const p = lat * D2R, dl = (lon - lon0) * D2R, cp = Math.cos(p), sp = Math.sin(p), cd = Math.cos(dl);
    const cosc = sp0 * sp + cp0 * cp * cd;
    let x = cp * Math.sin(dl), y = cp0 * sp - sp0 * cp * cd;
    if (cosc < 0) { const l = Math.hypot(x, y) || 1; x /= l; y /= l; }
    return [cx + Rm * x, cy - Rm * y, cosc];
  };
}
// sun direction (screen, unit), upper-right
const SUN = [Math.cos(40 * D2R), -Math.sin(40 * D2R)];

function projPoly(ctx, pr, pts) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) { const [x, y] = pr(pts[i][0], pts[i][1]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.closePath();
}
function fillProj(ctx, pr, pts, col) { projPoly(ctx, pr, pts); ctx.fillStyle = col; ctx.fill(); }

// precomputed seeded glyph lists
const GLYPHS = (() => {
  const r = mulberry32(4242), mts = [], trees = [], waves = [];
  for (const [a, b, c, d, n] of MOUNT_RANGES) for (let i = 0; i < n; i++) mts.push([a + r() * (b - a), c + r() * (d - c), 0.8 + r() * 0.5]);
  for (const [a, b, c, d, n] of TREE_ZONES) for (let i = 0; i < n; i++) { const lon = a + r() * (b - a), lat = c + r() * (d - c); for (let k = 0; k < 3; k++) trees.push([lon + (r() - 0.5) * 2.2, lat + (r() - 0.5) * 1.2, 0.7 + r() * 0.5]); }
  for (const [a, b, c, d, n] of OCEAN_BOXES) for (let i = 0; i < n; i++) waves.push([a + r() * (b - a), c + r() * (d - c), 0.7 + r() * 0.6]);
  return { mts, trees, waves };
})();

// local tangent frame at a projected point: rotate so +x is tangential, squash radially by cosc
function tangentFrame(ctx, G, x, y, cosc) {
  const dx = x - G.cx, dy = y - G.cy; let ang = Math.atan2(dy, dx) + Math.PI / 2;
  if (ang > Math.PI) ang -= 2 * Math.PI; if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.scale(1, Math.max(0.25, cosc));
}

function drawMap(ctx, G, pr, { ice = true } = {}) {
  const R = G.R, s = R / 291;
  ctx.fillStyle = '#2D6CAB'; ctx.fillRect(G.cx - R * 1.1, G.cy - R * 1.1, R * 2.2, R * 2.2);
  // wave dashes
  ctx.fillStyle = '#4585C4';
  for (const [lon, lat, k] of GLYPHS.waves) { const [x, y, c] = pr(lon, lat); if (c < 0.05) continue; ctx.save(); tangentFrame(ctx, G, x, y, c); ctx.rotate(Math.PI / 2); { const z = G.mapZoom || 1; ctx.fillRect(-0.035 * R * k / z, -0.004 * R / Math.sqrt(z), 0.07 * R * k / z, 0.008 * R / Math.sqrt(z)); } ctx.restore(); }
  if (ice) fillProj(ctx, pr, ICE, '#E2EAF2');
  for (const P of [EURASIA, AFRICA, ...ISLANDS, NAMERICA, ...NA_ISLANDS]) fillProj(ctx, pr, P, '#7AA15A');
  for (const P of NA_FOREST) fillProj(ctx, pr, P, '#6A9454');
  for (const P of NA_PLAINS) fillProj(ctx, pr, P, '#B2AD66');
  for (const P of NA_DESERT) fillProj(ctx, pr, P, '#C7A459');
  for (const P of GRASS_FACETS) fillProj(ctx, pr, P, '#88AC62');
  for (const P of FOREST) fillProj(ctx, pr, P, '#6A9454');
  for (const P of STEPPE) fillProj(ctx, pr, P, '#B2AD66');
  for (const P of DESERT) fillProj(ctx, pr, P, '#C7A459');
  for (const P of DESERT_FACETS) fillProj(ctx, pr, P, '#D6B973');
  fillProj(ctx, pr, ISLANDS[3], '#E2EAF2');
  for (const P of SEAS) fillProj(ctx, pr, P, '#2D6CAB');
  // rivers
  ctx.strokeStyle = '#3B78BA'; ctx.lineWidth = Math.max(1.2, 0.0075 * R); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const L of RIVERS) { ctx.beginPath(); L.forEach(([lon, lat], i) => { const [x, y] = pr(lon, lat); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
  // trees: tiny dark triangles
  for (const [lon, lat, k] of GLYPHS.trees) {
    const [x, y, c] = pr(lon, lat); if (c < 0.12) continue; const w = 0.011 * R * k, h = 0.02 * R * k * (0.5 + 0.5 * c);
    poly(ctx, [[x - w, y], [x + w, y], [x, y - h]], '#3E6B3C'); poly(ctx, [[x, y], [x + w, y], [x, y - h]], '#30562F');
  }
  // mountains: two-tone triangles + snow caps
  for (const [lon, lat, k] of GLYPHS.mts) {
    const [x, y, c] = pr(lon, lat); if (c < 0.12) continue; const w = 0.02 * R * k, h = 0.045 * R * k * (0.45 + 0.55 * c);
    poly(ctx, [[x - w, y], [x, y], [x, y - h]], '#8E9A7A'); poly(ctx, [[x, y], [x + w, y], [x, y - h]], '#5D6656');
    poly(ctx, [[x - w * 0.36, y - h * 0.64], [x + w * 0.36, y - h * 0.64], [x + w * 0.12, y - h * 0.56], [x, y - h * 0.66], [x, y - h]], '#F4F6F8');
  }
}
function drawGlobeCloud(ctx, G, pr, lon, lat, k) {
  const [x, y, c] = pr(lon, lat); if (c < -0.05) return;
  const w = 0.17 * G.R * k, band = w * 0.08;
  ctx.save(); tangentFrame(ctx, G, x, y, Math.max(0.62, c));
  const lobes = [[-0.34, -0.02, 0.2], [-0.1, -0.1, 0.27], [0.18, -0.05, 0.23], [0.4, 0.0, 0.15], [-0.52, 0.0, 0.12]];
  const shape = (dy, col, clipY) => {
    ctx.save(); ctx.beginPath(); ctx.rect(-w, -w, 2 * w, w + clipY); ctx.clip();
    ctx.fillStyle = col; ctx.beginPath(); for (const [lx, ly, lr] of lobes) { ctx.moveTo(lx * w + lr * w, ly * w + dy); ctx.arc(lx * w, ly * w + dy, lr * w, 0, Math.PI * 2); } ctx.fill(); ctx.restore();
  };
  shape(2, '#A9D0F6', 2);
  shape(0, '#BCC2CA', 0);
  shape(-band, '#F1F2F5', -band);
  ctx.restore();
}
// Draw the whole globe. G = { cx, cy, R, lon0, lat0, mapZoom }
export function drawGlobe(ctx, G, { clouds = true, over } = {}) {
  const { cx, cy, R } = G, pr = makeProj(G);
  ctx.save();
  circle(ctx, cx, cy, R, '#1C2E71');
  circle(ctx, cx + SUN[0] * 0.01 * R, cy + SUN[1] * 0.01 * R, 0.953 * R, '#3D6CBD');
  circle(ctx, cx + SUN[0] * 0.02 * R, cy + SUN[1] * 0.02 * R, 0.905 * R, '#78B3FA');
  // pale lit-side sliver between inner and mid bands
  const sa = Math.atan2(SUN[1], SUN[0]);
  ctx.strokeStyle = '#B0D4FF'; ctx.lineWidth = 0.016 * R; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx + SUN[0] * 0.02 * R, cy + SUN[1] * 0.02 * R, 0.905 * R - 0.004 * R, sa - 1.0, sa + 1.0); ctx.stroke();
  // planet disc
  const pcx = cx + SUN[0] * 0.0225 * R, pcy = cy + SUN[1] * 0.0225 * R, pR = 0.8775 * R;
  ctx.save(); ctx.beginPath(); ctx.arc(pcx, pcy, pR, 0, Math.PI * 2); ctx.clip();
  drawMap(ctx, G, pr);
  if (clouds) for (const [lon, lat, k] of CLOUDS) drawGlobeCloud(ctx, G, pr, lon, lat, k);
  // terminator: two straight parallel lines perpendicular to the sun vector; multiply tiers
  const nx = SUN[0], ny = SUN[1], tx = -ny, ty = nx, L = R * 3;
  const halfPlane = (d0, d1, col) => {
    const a0 = [cx - nx * d0 * R, cy - ny * d0 * R], a1 = [cx - nx * d1 * R, cy - ny * d1 * R];
    poly(ctx, [[a0[0] + tx * L, a0[1] + ty * L], [a0[0] - tx * L, a0[1] - ty * L], [a1[0] - tx * L, a1[1] - ty * L], [a1[0] + tx * L, a1[1] + ty * L]], col);
  };
  ctx.globalCompositeOperation = 'multiply';
  halfPlane(0.08, 0.30, 'rgb(214,216,222)');
  halfPlane(0.30, 3, 'rgb(115,128,148)');
  ctx.globalCompositeOperation = 'source-over';
  if (over) over(ctx, pr);
  ctx.restore();
  ctx.restore();
  return pr;
}

// ---------------- space plate ----------------
function nebula(ctx, seed, x0, x1, y0, y1, base, lobe, extra, specks = 0) {
  const r = mulberry32(seed), circles = [], w = x1 - x0, h = y1 - y0, n = Math.round(6 + w / 45);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), rad = 25 + r() * 60 * Math.min(1, h / 160);
    const bulge = Math.sin(Math.PI * t);
    circles.push([x0 + rad * 0.8 + t * (w - rad * 1.6), y0 + h * 0.62 - bulge * h * (0.15 + r() * 0.25) + (r() - 0.5) * h * 0.2, Math.min(rad + bulge * 25, h * 0.5)]);
  }
  ctx.fillStyle = base; ctx.beginPath(); for (const [x, y, rr] of circles) { ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, Math.PI * 2); } ctx.fill();
  ctx.fillStyle = lobe; ctx.beginPath(); for (const [x, y, rr] of circles) { const r2 = rr * 0.84; ctx.moveTo(x + r2, y - 22); ctx.arc(x, y - 22, r2, 0, Math.PI * 2); } ctx.fill();
  ctx.fillStyle = extra;
  for (let i = 0; i < circles.length; i += 2) { const [x, y, rr] = circles[i]; circle(ctx, x + rr * 0.15, y - 30, rr * 0.5, extra); }
  if (specks) { const r2 = mulberry32(seed + 9); for (let i = 0; i < specks; i++) { const [x, y, rr] = circles[Math.floor(r2() * circles.length)]; const a = r2() * 6.28, d = Math.sqrt(r2()) * rr; ctx.globalAlpha = 0.5 + r2() * 0.5; circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.6 + r2() * 1.1, '#D2D6E6'); } ctx.globalAlpha = 1; }
}
function diamond(ctx, x, y, s, col) { poly(ctx, [[x, y - s], [x + s * 0.62, y], [x, y + s], [x - s * 0.62, y]], col); }
export function sparkle(ctx, x, y, s, col) { // 4-point concave star, s = half tip-to-tip
  ctx.beginPath(); const k = 0.16;
  ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * k, y - s * k, x + s, y); ctx.quadraticCurveTo(x + s * k, y + s * k, x, y + s);
  ctx.quadraticCurveTo(x - s * k, y + s * k, x - s, y); ctx.quadraticCurveTo(x - s * k, y - s * k, x, y - s); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function stars(ctx, seed, avoid) {
  const r = mulberry32(seed);
  for (let i = 0; i < 650; i++) { const x = r() * (W + 160) - 80, y = r() * (H + 160) - 80; ctx.globalAlpha = 0.35 + r() * 0.5; circle(ctx, x, y, 0.5 + r() * 1.3, r() < 0.5 ? '#F8F8FF' : '#D2D6E6'); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 100; i++) { const x = r() * (W + 160) - 80, y = r() * (H + 160) - 80, s = 2.5 + r() * 3.2; circle(ctx, x, y, s * 0.5, '#FFFFFF'); if (r() < 0.3) { ctx.globalAlpha = 0.12; circle(ctx, x, y, s * 0.8, '#FBF0D8'); ctx.globalAlpha = 1; } }
  for (let i = 0; i < 18; i++) { const x = r() * (W + 100) - 50, y = r() * (H + 100) - 50, s = 6.5 + r() * 3; const g = ctx.createRadialGradient(x, y, 0, x, y, s * 1.6); g.addColorStop(0, 'rgba(251,240,216,0.28)'); g.addColorStop(1, 'rgba(251,240,216,0)'); ctx.fillStyle = g; ctx.fillRect(x - s * 2, y - s * 2, s * 4, s * 4); diamond(ctx, x, y, s, '#FBF0D8'); }
}
export const SPARKLES = (() => { const r = mulberry32(77), a = []; for (let i = 0; i < 7; i++) a.push([r() * W, r() * H, 12 + r() * 5, r() * 6.28]); return a; })();

export function drawSun(ctx, x, y, R) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, R * 0.8, x, y, R * 2.2); g.addColorStop(0, 'rgba(60,50,40,0.35)'); g.addColorStop(1, 'rgba(60,50,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 2.2, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 14; i++) {
    const a = i * Math.PI * 2 / 14 - 0.03, long = i % 2 === 0, len = long ? 2.15 * R : 1.4 * R, bw = (long ? 0.11 : 0.06) * R;
    const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    poly(ctx, [[x + ca * R * 0.8 + px * bw, y + sa * R * 0.8 + py * bw], [x + ca * len, y + sa * len], [x + ca * R * 0.8 - px * bw, y + sa * R * 0.8 - py * bw]], '#F6D57D');
  }
  circle(ctx, x, y, R, '#F0963F'); circle(ctx, x, y, 0.77 * R, '#F8C461'); circle(ctx, x, y, 0.56 * R, '#FAEEC5');
  ctx.restore();
}
export function drawMoon(ctx, x, y, R, phase = 0.35) {
  circle(ctx, x, y, R, '#3A3E6E');
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.beginPath(); ctx.ellipse(x + R * phase, y, R, R, 0, 0, Math.PI * 2); ctx.fillStyle = '#E6E2D6'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  for (const [dx, dy, rr] of [[0.25, -0.35, 0.22], [0.55, 0.1, 0.18], [0.15, 0.3, 0.2], [0.6, -0.45, 0.12], [-0.05, 0.0, 0.12], [0.35, 0.55, 0.12]]) circle(ctx, x + dx * R, y + dy * R, rr * R, dx > 0.4 ? '#CECABE' : '#C6C2B6');
  ctx.restore();
}
export function drawSaturn(ctx, x, y, R) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.22);
  ctx.strokeStyle = '#EAD9B8'; ctx.lineWidth = R * 0.07; ctx.beginPath(); ctx.ellipse(0, 0, R * 2.1, R * 0.36, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.save(); ctx.clip();
  ctx.fillStyle = '#C68A6A'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
  for (const [o, h, c] of [[-0.6, 0.22, '#B67656'], [-0.1, 0.16, '#C28A66'], [0.25, 0.2, '#B67656'], [0.62, 0.14, '#A86A4E']]) { ctx.fillStyle = c; ctx.fillRect(-R, o * R, 2 * R, h * R); }
  ctx.globalAlpha = 0.55; ctx.fillStyle = '#4A2E5E'; ctx.beginPath(); ctx.ellipse(-R * 0.55, 0, R * 0.9, R * 1.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.strokeStyle = '#F1E4C6'; ctx.lineWidth = R * 0.07; ctx.beginPath(); ctx.ellipse(0, 0, R * 2.1, R * 0.36, 0, 0, Math.PI); ctx.stroke();
  ctx.lineWidth = R * 0.03; ctx.strokeStyle = '#D9C49C'; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.85, R * 0.29, 0, 0, Math.PI); ctx.stroke();
  ctx.restore();
}
export function drawComet(ctx, hx, hy, tx, ty, r) {
  const a = Math.atan2(ty - hy, tx - hx), L = Math.hypot(tx - hx, ty - hy), px = -Math.sin(a), py = Math.cos(a);
  poly(ctx, [[hx + px * r * 1.1, hy + py * r * 1.1], [tx, ty], [hx - px * r * 1.1, hy - py * r * 1.1]], '#3E62AA');
  poly(ctx, [[hx + px * r * 0.5, hy + py * r * 0.5], [hx + Math.cos(a) * L * 0.62 + px * r * 0.4, hy + Math.sin(a) * L * 0.62 + py * r * 0.4], [hx - px * r * 0.3, hy - py * r * 0.3]], '#8FB0EE');
  ctx.globalAlpha = 0.35; circle(ctx, hx, hy, r * 1.8, '#FEEACE'); ctx.globalAlpha = 1; circle(ctx, hx, hy, r, '#FEEACE');
}

// Cached space layers. layout: 's1' (ref 01) | 's11' (ref 03/04-like, globe large and low)
export function spaceSky(layout) {
  return framePlate('a_sky_' + layout, (c) => {
    c.fillStyle = '#060A1E'; c.fillRect(-64, -64, W + 128, H + 128);
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(4,9,26,0)'); g.addColorStop(1, 'rgba(3,8,26,0.9)');
    c.fillStyle = g; c.fillRect(-64, -64, W + 128, H + 128);
    stars(c, layout === 's1' ? 101 : 202);
  });
}
export function spaceNebula(layout) {
  return framePlate('a_neb_' + layout, (c) => {
    if (layout === 's1') {
      nebula(c, 1, 585, 955, 45, 225, '#1A1646', '#261E4E', '#2A2254');
      nebula(c, 2, 215, 660, 255, 510, '#121642', '#1E224A', '#22264E', 420);
      nebula(c, 3, 1520, 1865, 350, 530, '#0E2242', '#162A4A', '#1A2E50');
      nebula(c, 4, 970, 1315, 395, 600, '#131A44', '#1C2250', '#20264F', 60);
      nebula(c, 5, 1140, 1520, 690, 985, '#16183F', '#1E1E4C', '#232352', 160);
      nebula(c, 6, -60, 370, 820, 1040, '#0E2242', '#162A4A', '#1A2E50');
    } else {
      nebula(c, 11, 380, 900, -40, 110, '#1A1646', '#261E4E', '#2A2254');
      nebula(c, 12, -80, 380, 120, 420, '#121642', '#1E224A', '#22264E', 380);
      nebula(c, 13, 1580, 2000, 250, 470, '#0E2242', '#162A4A', '#1A2E50');
      nebula(c, 14, 1350, 1800, 600, 880, '#16183F', '#1E1E4C', '#232352', 200);
      nebula(c, 15, 60, 560, 640, 900, '#131A44', '#1C2250', '#20264F', 90);
    }
  });
}
export function spaceProps(layout) {
  return framePlate('a_props_' + layout, (c) => {
    if (layout === 's1') { drawSun(c, 1537, 231, 44); drawMoon(c, 540, 402, 45); drawSaturn(c, 228, 850, 42); }
    else { drawSun(c, 1690, 150, 72); drawMoon(c, 250, 300, 62); drawSaturn(c, 1790, 860, 46); }
  });
}
