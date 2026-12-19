// Dresses the estate for a wedding evening: materials, planting, décor, lights, interiors and people.
// Everything is in plan feet, through ctx.V(x, y, z).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export function dressWorld(c) {
  const { V, mat, S, box, cyl, seg, sign, gG, gF, gH, site, deco, W, D, P, C1, C2, F2, HX0, HX1, HZ0, HH, PX0, PX1, PZ0, PZ1, BX, SZ0, SZ1, SZM, sx, sd: SD, EN, PK, PKD } = c;
  const pp = c.people;
  let sd = 5; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const live = [], anim = [], lights = {};
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

  // ---------- procedural textures (world-scaled through userData.wuv)
  function tex(n, draw) {
    const cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d'); draw(x, n);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  const dots = (x, n, k, a, sz = 2, light = false) => { for (let i = 0; i < k; i++) { x.fillStyle = light && r() < 0.5 ? `rgba(255,255,255,${r() * a})` : `rgba(0,0,0,${r() * a})`; x.fillRect(r() * n, r() * n, sz, sz); } };
  const grassT = tex(512, (x, n) => {
    x.fillStyle = '#56742f'; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 70; i++) { const px = r() * n, py = r() * n, rad = 15 + r() * 60; for (const [dx, dy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { x.fillStyle = hsl(68 + r() * 26, 38, 22 + r() * 16, 0.16); x.beginPath(); x.arc(px + dx, py + dy, rad, 0, 7); x.fill(); } }
    for (let i = 0; i < 16000; i++) { x.fillStyle = hsl(62 + r() * 48, 32 + r() * 26, 16 + r() * 30, 0.45 + r() * 0.5); x.fillRect(r() * n, r() * n, 1.3, 2 + r() * 5); }
  });
  const paveT = tex(512, (x, n) => {
    x.fillStyle = '#6f6a61'; x.fillRect(0, 0, n, n); const h = n / 16, w = n / 8;
    for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const v = r(); x.fillStyle = hsl(28 + v * 14, 10 + v * 12, 52 + v * 14); x.fillRect(i * w + (j % 2) * w / 2 + 1.5, j * h + 1.5, w - 3, h - 3); }
    dots(x, n, 4000, 0.09, 2, true);
  });
  const asphT = tex(512, (x, n) => { x.fillStyle = '#3a3c40'; x.fillRect(0, 0, n, n); dots(x, n, 26000, 0.1, 1.5, true); });
  const earthT = tex(256, (x, n) => { x.fillStyle = '#b9ad93'; x.fillRect(0, 0, n, n); dots(x, n, 9000, 0.1, 2, true); });
  const woodT = tex(512, (x, n) => {
    const h = n / 8;
    for (let j = 0; j < 8; j++) {
      const v = r(); x.fillStyle = hsl(24 + v * 9, 34 + v * 12, 30 + v * 11); x.fillRect(0, j * h, n, h);
      for (let k = 0; k < 40; k++) { x.strokeStyle = `rgba(40,20,10,${0.05 + r() * 0.1})`; x.lineWidth = 1; x.beginPath(); const y = j * h + r() * h; x.moveTo(0, y); x.bezierCurveTo(n * 0.3, y + r() * 6 - 3, n * 0.6, y + r() * 6 - 3, n, y); x.stroke(); }
      x.fillStyle = 'rgba(20,10,5,.55)'; x.fillRect(0, j * h, n, 2); x.fillRect(r() * n, j * h, 2, h);
    }
  });
  const marbleT = tex(1024, (x, n) => {
    x.fillStyle = '#efe9df'; x.fillRect(0, 0, n, n);
    for (let k = 0; k < 30; k++) { let px = r() * n, py = r() * n; x.strokeStyle = `rgba(${120 + r() * 40},${108 + r() * 30},${96 + r() * 30},${0.1 + r() * 0.25})`; x.lineWidth = 0.6 + r() * 2.2; x.beginPath(); x.moveTo(px, py); for (let i = 0; i < 40; i++) { px += (r() - 0.3) * 30; py += (r() - 0.5) * 30; x.lineTo(px, py); } x.stroke(); }
    x.strokeStyle = 'rgba(150,130,100,.5)'; x.lineWidth = 2; for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(i * n / 2, 0); x.lineTo(i * n / 2, n); x.stroke(); x.beginPath(); x.moveTo(0, i * n / 2); x.lineTo(n, i * n / 2); x.stroke(); }
  });
  const tileT = tex(512, (x, n) => {
    const g = n / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = r(); x.fillStyle = hsl(34, 20 + v * 8, 80 + v * 7); x.fillRect(i * g, j * g, g, g); }
    dots(x, n, 3000, 0.06);
    x.strokeStyle = 'rgba(130,110,85,.55)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * g, 0); x.lineTo(i * g, n); x.stroke(); x.beginPath(); x.moveTo(0, i * g); x.lineTo(n, i * g); x.stroke(); }
  });
  const plasterT = tex(256, (x, n) => { x.fillStyle = '#f2efe9'; x.fillRect(0, 0, n, n); dots(x, n, 7000, 0.035, 2, true); });
  const stoneT = tex(256, (x, n) => { x.fillStyle = '#b8b0a2'; x.fillRect(0, 0, n, n); dots(x, n, 6000, 0.12, 2, true); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, n - 3, n, 3); });
  const use = (m, t, w, col = 0xffffff, ro) => { m.map = t; m.color.set(col); m.userData.wuv = w; if (ro != null) m.roughness = ro; m.needsUpdate = true; };
  use(mat.grass, grassT, 18, 0xffffff, 0.95); use(mat.pave, paveT, 9); use(mat.floorOut, paveT, 9); use(mat.road, asphT, 14, 0xffffff, 0.9); use(mat.earth, earthT, 40);
  use(mat.deck, woodT, 9, 0xffffff, 0.72); use(mat.hallFloor, marbleT, 14, 0xffffff, 0.16); use(mat.floorIn, tileT, 8, 0xffffff, 0.28);
  use(mat.white, plasterT, 10, 0xffffff, 0.9); use(mat.inner, plasterT, 10, 0xf6eee2, 0.9);
  for (const k of ['white', 'inner', 'soffit', 'floorIn', 'hallFloor', 'stair', 'cloth', 'plinth']) mat[k].envMapIntensity = 0.45; use(mat.plinth, stoneT, 6); use(mat.stair, tileT, 6, 0xf3eadb, 0.35);
  Object.assign(mat.glass, { opacity: 0.3, roughness: 0.03, metalness: 0.25, envMapIntensity: 2.4 }); mat.glass.color.set(0x8fb2c2);
  mat.span.color.set(0x1b262e); mat.win.color.set(0x1d2a33); mat.water.color.set(0x24414a); mat.water.roughness = 0.04; mat.water.metalness = 0.4;
  mat.pool.color.set(0x5ec4dc); mat.pool.roughness = 0.4; mat.pool.metalness = 0; mat.leaf.flatShading = false;
  mat.bulb.color.setRGB(3.4, 2.1, 0.85);
  const glow = (r_, g_, b_) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r_, g_, b_) });
  const lantern = glow(2.6, 1.7, 0.75), screen = glow(1.3, 1.7, 2.3), panelGlow = glow(1.9, 1.8, 1.6), ledR = glow(5, .4, .3), ledG = glow(.5, 5, .8);
  const brass = S(0xc8962f, { metalness: 0.85, roughness: 0.28 }), dark = S(0x24272b, { metalness: 0.5, roughness: 0.45 });
  const brick = S(0x99492b, { roughness: 0.9 }), fabric = S(0xfdfaf2, { roughness: 0.92, side: THREE.DoubleSide });
  const goldFab = S(0xf0d9a6, { roughness: 0.8, side: THREE.DoubleSide }), velvet = S(0x7a1626, { roughness: 0.95 }), cream = S(0xece3d0, { roughness: 0.9 });
  const steel = S(0xc9ccd1, { metalness: 0.9, roughness: 0.22 }), mirror = S(0xdfe6ea, { metalness: 1, roughness: 0.02 }), linen = S(0xffffff, { roughness: 0.95 });

  // ---------- planting
  const blob = (() => {
    let g = new THREE.IcosahedronGeometry(1, 2); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.17 * Math.sin(x * 6.3 + 1.1) * Math.sin(y * 5.7 + 0.3) * Math.sin(z * 6.1 + 2.2) + 0.07 * Math.sin(x * 13 + y * 11 + z * 9); p.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals(); return g;
  })();
  const leafT = tex(256, (x, n) => { x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, n, n); for (let i = 0; i < 2600; i++) { const l = 30 + r() * 70; x.fillStyle = `rgb(${l},${l},${l})`; x.beginPath(); x.ellipse(r() * n, r() * n, 2 + r() * 5, 1 + r() * 2.5, r() * 3, 0, 7); x.fill(); } });
  const LEAF = [0x5d8a3e, 0x6b9646, 0x547f39, 0x77a04c, 0x628c40].map(cl => { const m = S(cl, { roughness: 0.9, map: leafT }); m.userData.wuv = 2.5; return m; });
  const trunkG = new THREE.CylinderGeometry(0.3, 0.6, 1, 9).translate(0, 0.5, 0);
  function tree(x, z, s = 1) {
    const h = (7 + r() * 3) * s, tr = new THREE.Mesh(trunkG, mat.trunk); tr.scale.set(s, h, s); tr.position.copy(V(x, 0, z)); tr.castShadow = true; deco.add(tr);
    const lm = LEAF[(r() * LEAF.length) | 0], n = 6 + ((r() * 3) | 0);
    for (let i = 0; i < 3; i++) { const a = r() * 6.28; seg(deco, [x, h * 0.65, z], [x + Math.cos(a) * 2.4 * s, h + 0.6 * s, z + Math.sin(a) * 2.4 * s], 0.17 * s, mat.trunk); }
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, d = i ? (1.6 + r() * 2.6) * s : 0, k = (i ? 2.3 + r() * 1.7 : 3.7) * s, b = new THREE.Mesh(blob, lm);
      b.scale.set(k, k * (0.72 + r() * 0.25), k); b.position.copy(V(x + Math.cos(a) * d, h + (i ? (r() * 2.6 - 0.5) * s : 1.4 * s), z + Math.sin(a) * d)); b.rotation.set(r() * 3, r() * 3, 0); b.castShadow = true; deco.add(b);
    }
  }
  function column(x, z, s = 1) { // ashoka: tall and narrow
    const tr = new THREE.Mesh(trunkG, mat.trunk); tr.scale.set(0.6 * s, 4 * s, 0.6 * s); tr.position.copy(V(x, 0, z)); deco.add(tr);
    const lm = LEAF[0]; for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(blob, lm); const k = (2.2 - i * 0.32) * s; b.scale.set(k, k * 1.6, k); b.position.copy(V(x + (r() - 0.5) * 0.6, (4.5 + i * 3.4) * s, z + (r() - 0.5) * 0.6)); b.castShadow = true; deco.add(b); }
  }
  const frondG = (() => {
    const L = 8.5, n = 12, pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const u = i / n, w = 1.55 * Math.sin(Math.PI * Math.min(1, u * 1.12)) * (1 - u * 0.35) + 0.04, y = -u * u * 3.6 + u * 0.9, z = u * L; pos.push(-w, y - 0.25 * w, z, 0, y + 0.12, z, w, y - 0.25 * w, z); }
    for (let i = 0; i < n; i++) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  })();
  const palmLeaf = S(0x4f7d2e, { roughness: 0.8, side: THREE.DoubleSide }), palmTrunk = S(0x8a7660, { roughness: 0.95 });
  function palm(x, z, s = 1) {
    const h = (15 + r() * 5) * s, lean = (r() - 0.5) * 0.12; let top = [x, 0, z];
    for (let i = 0; i < 7; i++) { const nx = x + Math.sin(lean) * h * (i + 1) / 7 * (i / 7), ny = h * (i + 1) / 7; seg(deco, top, [nx, ny, z], (0.55 - i * 0.04) * s, palmTrunk); top = [nx, ny, z]; }
    for (let i = 0; i < 11; i++) { const f = new THREE.Mesh(frondG, palmLeaf); f.position.copy(V(top[0], top[1], top[2])); f.rotation.order = 'YXZ'; f.rotation.y = i / 11 * 6.28 + r() * 0.3; f.rotation.x = -0.25 - r() * 0.4; f.scale.setScalar(s * (0.85 + r() * 0.3)); f.castShadow = true; deco.add(f); }
  }
  function shrub(x, z, k = 1.6) { const b = new THREE.Mesh(blob, LEAF[(r() * 5) | 0]); b.scale.set(k, k * 0.7, k); b.position.copy(V(x, k * 0.45, z)); b.castShadow = true; deco.add(b); }
  for (let z = PZ0 + 40; z < 84; z += 21) if (z < -92 || z > -62) tree(PX0 + 8, z, 0.95 + r() * 0.15); else column(PX0 + 4, z, 1);
  for (const z of [-56, -36]) tree(PX0 + 8, z, 1);
  for (const z of [-140, -160, -174]) tree(PX1 - 7, z, 1);
  for (const [x, z, s] of [[-33, 40, 0.9], [-33, 64, 0.9], [-34, -100, 1], [-34, -128, 1], [8, -132, 0.6]]) tree(x, z, s);
  for (const z of [-90, -60, -30, 0, 20]) column(60.2, z, 0.9);
  for (const z of [68, 82, 96]) palm(25.5, z, 0.95);
  for (const z of [68, 82]) palm(51.5, z, 0.95);
  palm(21, 124, 0.8);
  // garden: clipped balls at the hedge corners and path ends, roses in the beds, lanterns along the paths
  for (const [x, z] of [[-29.5, 52.5], [-5.5, 52.5], [-29.5, 81.5], [-5.5, 81.5], [-20, 52.5], [-15, 52.5], [-20, 81.5], [-15, 81.5], [-29.5, 64.5], [-29.5, 69.5], [-5.5, 64.5], [-5.5, 69.5]]) shrub(x, z, 1.25);
  V.bx = BX; for (let x = -4; x < 34; x += 3.2) shrub(x, 43.6, 1.2);
  for (let z = HZ0 + 5; z < -5; z += 4.5) shrub(HX0 - 2.2, z, 1.3); V.bx = 0;
  for (let x = PX0 + 3; x < -8; x += 3.5) shrub(x, PZ1 - 2.2, 1.3);
  for (let x = PX0 + 2; x < PX1 - 2; x += 3.3) if (x < 40 || x > 44) shrub(x, PZ0 + 2.2, 1.4);

  // ---------- instanced flowers and fairy lights (collected, built at the end)
  const FL = [], LB = [];
  const C = { mar: 0xf29a1f, yel: 0xf7c22e, red: 0xc8102e, wht: 0xfdfbf3, pnk: 0xe86a92, ros: 0xb0123a, grn: 0x3f7a2b, org: 0xe8641a };
  const fl = (x, y, z, col, s = 1) => FL.push([x + V.bx, y, z, col, s]);
  function garland(a, b, sag, cols, step = 0.26, s = 1) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / step)); for (let i = 0; i <= n; i++) { const u = i / n; fl(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u, cols[i % cols.length], s); } }
  function strand(x, y, z, len, cols, step = 0.26) { for (let k = 0; k * step < len; k++) fl(x, y - k * step, z, cols[k % cols.length], 0.9); }
  function ball(x, y, z, rad, cols, n = 60) { for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 6.28, q = Math.sqrt(1 - u * u); fl(x + q * Math.cos(a) * rad, y + u * rad, z + q * Math.sin(a) * rad, cols[i % cols.length], 1.1); } }
  function lights_(a, b, sag, step = 1.05) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / step)); for (let i = 0; i <= n; i++) { const u = i / n; LB.push([a[0] + (b[0] - a[0]) * u + V.bx, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]); } }
  function lamp(x, z, h = 11) { cyl(deco, x, 0, h, z, 0.14, dark, 8); box(deco, x - 0.45, x + 0.45, h, h + 1.3, z - 0.45, z + 0.45, lantern, false); box(deco, x - 0.6, x + 0.6, h + 1.3, h + 1.55, z - 0.6, z + 0.6, dark); }
  function urn(x, z, y = 0) { cyl(deco, x, y, y + 2.6, z, 0.9, brass, 18); ball(x, y + 3.4, z, 1.1, [C.mar, C.yel, C.red], 34); }

  // ---------- the main gate: floral arch, strands, lights along the road
  for (let a = 0; a <= Math.PI + 1e-6; a += Math.PI / 150) for (const [rr, cl, dz] of [[11.6, C.mar, 1.6], [11.32, C.yel, 1.6], [11.88, C.red, 1.6], [11.6, C.mar, 1.32], [11.6, C.yel, 1.88]]) fl(38.25 + Math.cos(a) * rr, 11 + Math.sin(a) * rr * 0.55, PZ1 + dz, cl, 1.1);
  for (let x = 28.8; x < 48.3; x += 1.9) strand(x, 9.3, PZ1 + 1.45, 0.9 + ((x * 7) % 3) * 0.35, [C.mar, C.yel, C.mar, C.red]);
  for (let x = 27; x < 53.5; x += 2.65) garland([x, 10.9, PZ1 + 1.5], [x + 2.65, 10.9, PZ1 + 1.5], 0.55, [C.mar, C.yel]);
  for (const x of [27.75, 49]) for (let k = 0; k < 260; k++) { const a = k * 0.42; fl(x + Math.cos(a) * 0.9, k * 0.037, PZ1 + 0.35 + Math.sin(a) * 1.05, ((k / 6) | 0) % 2 ? C.mar : C.wht, 1); }
  urn(25, PZ1 + 4); urn(55.5, PZ1 + 4); urn(31, PZ1 - 4); urn(46, PZ1 - 4);
  for (let z = 66; z < PZ1 - 3; z += 14) { lamp(27.8, z, 12); lamp(49.2, z, 12); lights_([27.8, 12.6, z], [49.2, 12.6, z + 7], 1.6); lights_([49.2, 12.6, z + 7], [27.8, 12.6, z + 14], 1.6); }
  for (let z = 66; z < PZ1; z += 7) { for (const x of [28.2, 48.8]) box(deco, x - 0.25, x + 0.25, 0, 1.6, z - 0.25, z + 0.25, lantern, false); }
  for (const x of [0, 10, 20]) lamp(x, 99, 10);
  for (const x of [-4, 8]) lamp(x, 119, 10);
  // parking lot lights
  for (let x = PX0 + 6; x < PX1; x += 22) lamp(x, PK + PKD + 1.5, 14);

  // ---------- forecourt canopy of lights from the parapet, the facade toran and entrance (moves with the block)
  V.bx = BX;
  for (let x = 1; x < 36; x += 3.5) { lights_([x, 26.6, D + 0.5], [x + 1.5, 13.5, 61.5], 2.2); }
  for (let x = 0; x <= 56; x += 8) lamp(x, 62, 13);
  for (let x = 40; x < 56; x += 4) lights_([x, 13.5, 46], [x + 2, 13.5, 61.5], 1.4);
  garland([0, 11.9, D + 0.5], [36.5, 11.9, D + 0.5], 0, [C.mar, C.yel], 0.35);
  for (let x = 0.5; x < 36.5; x += 3) garland([x, 11.8, D + 0.55], [x + 3, 11.8, D + 0.55], 0.9, [C.mar, C.red, C.yel]);
  for (let z = EN - 1.5; z < D + 1; z += 2.2) garland([W + 5.9, 14, z], [W + 5.9, 14, z + 2.2], 0.8, [C.mar, C.yel]);
  for (let z = EN - 1.4; z < D + 1; z += 1.6) strand(W + 5.95, 13.6, z, 0.8 + (z * 3 % 0.8), [C.yel, C.mar]);
  urn(W + 11, D + 3); urn(W + 11, EN - 3);
  { const t = tex(512, (x, n) => { const cx = n / 2; const ring = (rad, k, col, pr) => { for (let i = 0; i < k; i++) { const a = i / k * 6.28; x.fillStyle = col; x.beginPath(); x.ellipse(cx + Math.cos(a) * rad, cx + Math.sin(a) * rad, pr, pr * 0.45, a, 0, 7); x.fill(); } };
      x.clearRect(0, 0, n, n); x.fillStyle = '#f7f2e8'; x.beginPath(); x.arc(cx, cx, cx - 4, 0, 7); x.fill();
      ring(220, 36, '#d81b60', 26); ring(180, 24, '#f9a825', 30); ring(130, 18, '#2e7d32', 26); ring(85, 12, '#1565c0', 24); ring(45, 8, '#e65100', 20); x.fillStyle = '#c62828'; x.beginPath(); x.arc(cx, cx, 22, 0, 7); x.fill(); });
    const rg = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, depthWrite: false });
    for (const [x, y, z, s] of [[W + 2.8, P + 0.08, 37.3, 4.2], [20, P + 0.06, 37.4, 5.5], [HX1 + 2.3, P + 0.06, -6, 3.6]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(s / 2, 40), rg); m.rotation.x = -Math.PI / 2; m.position.copy(V(x, y, z)); m.receiveShadow = true; deco.add(m); }
  }

  // ---------- east drive to the hall: lights and the hall's fairy-light facade
  for (let z = 40; z > -92; z -= 16) { lamp(43, z, 12); lights_([43, 12.6, z], [58.6, 12.6, z - 8], 1.6); lights_([58.6, 12.6, z - 8], [43, 12.6, z - 16], 1.6); }
  for (let z = HZ0 + 1.5; z < -1; z += 2.4) { if ((z > -49 && z < -39) || (z > -11 && z < -1)) continue; for (let y = HH + 2.4; y > 4; y -= 1.15) LB.push([HX1 + 0.45 + V.bx, y, z]); }
  for (const [z0, z1] of [[-48, -40], [-10, -2]]) { for (let z = z0; z < z1; z += 2) garland([HX1 + 0.6, P + 9.3, z], [HX1 + 0.6, P + 9.3, z + 2], 0.7, [C.mar, C.red, C.yel]); urn(HX1 + 6.5, z0 - 1.8); urn(HX1 + 6.5, z1 + 1.8); }

  V.bx = 0;
  // ---------- pond with lotus and floating diyas
  for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = Math.sqrt(r()); const x = 11 + Math.cos(a) * 10.5 * d, z = 81 + Math.sin(a) * 7.2 * d; if (i % 3) { fl(x, 0.66, z, i % 2 ? C.pnk : C.wht, 2.6); fl(x + 0.6, 0.56, z, C.grn, 4); } else { cyl(deco, x, 0.5, 0.75, z, 0.35, brass, 10); box(deco, x - 0.12, x + 0.12, 0.75, 1.15, z - 0.12, z + 0.12, lantern, false); } }
  for (let a = 0; a < 6.28; a += 0.26) { const x = 11 + Math.cos(a) * 15.2, z = 81 + Math.sin(a) * 11.2; box(deco, x - 0.2, x + 0.2, 0, 1.2, z - 0.2, z + 0.2, lantern, false); }

  // ---------- garden: roses on the beds, lanterns at the path edges, a garland ring on the fountain
  for (const [x0, x1, z0, z1] of [[-28, -20.1, 54, 64.4], [-14.9, -7, 54, 64.4], [-28, -20.1, 69.6, 80], [-14.9, -7, 69.6, 80]]) for (let x = x0 + 0.7; x < x1 - 0.4; x += 0.75) for (let z = z0 + 0.7; z < z1 - 0.4; z += 0.75) fl(x + (r() - 0.5) * 0.4, 0.78 + r() * 0.12, z + (r() - 0.5) * 0.4, [C.ros, C.pnk, C.wht, C.yel, C.red][(((x - x0) / 2.2) | 0) % 5], 1.15 + r() * 0.4);
  for (const z of [55, 60, 74, 79]) for (const x of [-19.6, -15.4]) box(deco, x - 0.2, x + 0.2, 0, 1.1, z - 0.2, z + 0.2, lantern, false);
  for (const x of [-27, -23, -12, -8]) for (const z of [65.1, 68.9]) box(deco, x - 0.2, x + 0.2, 0, 1.1, z - 0.2, z + 0.2, lantern, false);
  for (let a = 0; a < 6.28; a += 0.21) fl(-17.5 + Math.cos(a) * 2.5, 0.95, 67 + Math.sin(a) * 2.5, a % 0.42 < 0.21 ? C.mar : C.yel, 1.2);

  // ---------- gatehouse interiors: guard, power and surveillance rooms
  box(gH, 58, 61, 0.6, 3.2, 116.5, 119.5, mat.wood); cyl(gH, 59, 0.6, 2.2, 118, 0.6, dark, 10);
  for (let z = 106.6; z < 115; z += 2.1) { box(gH, 60.3, 61.3, 0.6, 7, z, z + 1.9, S(0x7d848c, { metalness: 0.5, roughness: 0.5 })); for (const y of [5.6, 6.2]) box(gH, 60.25, 60.3, y, y + 0.2, z + 0.4, z + 0.6, y > 6 ? ledR : ledG, false); }
  { const t = tex(512, (x, n) => { x.fillStyle = '#05080c'; x.fillRect(0, 0, n, n); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const px = i * n / 4 + 4, py = j * n / 3 + 4, w = n / 4 - 8, h = n / 3 - 8; const g = x.createLinearGradient(px, py, px, py + h); g.addColorStop(0, hsl(205, 25, 28 + r() * 14)); g.addColorStop(1, hsl(90, 12, 16 + r() * 10)); x.fillStyle = g; x.fillRect(px, py, w, h); for (let k = 0; k < 5; k++) { x.fillStyle = `rgba(255,240,210,${0.15 + r() * 0.3})`; x.fillRect(px + r() * w, py + h * 0.4 + r() * h * 0.5, 4 + r() * 10, 8 + r() * 14); } x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '12px sans-serif'; x.fillText('CAM ' + (i + j * 4 + 1), px + 6, py + 16); } });
    const sm = new THREE.MeshBasicMaterial({ map: t }); sm.color.setRGB(1.4, 1.4, 1.4);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 4.6), sm); m.position.copy(V(61.15, 5.3, 100.6)); m.rotation.y = -Math.PI / 2; deco.add(m);
    box(gH, 57.8, 59.6, 0.6, 3.1, 97.5, 103.5, mat.wood);
  }
  for (const [x, y, z, w] of [[57.5, 9.8, 118, 2], [57.5, 9.8, 110, 3], [57.5, 9.8, 100.5, 3]]) box(gH, x - w / 2, x + w / 2, y - 0.15, y, z - 0.6, z + 0.6, panelGlow, false);

  // ---------- reception, office and owner's suite
  const desk = (x0, x1, z0, z1, h = 2.6, m = mat.wood) => { box(gH, x0, x1, 0.6, 0.6 + h - 0.15, z0, z1, m); box(gH, x0 - 0.1, x1 + 0.1, 0.6 + h - 0.15, 0.6 + h, z0 - 0.1, z1 + 0.1, cream); };
  const monitor = (x, z, ry) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 0.08), dark); b.position.y = 0.55; const s_ = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.92), screen); s_.position.set(0, 0.55, 0.05); g.add(b, s_); g.position.copy(V(x, 3.25, z)); g.rotation.y = ry; deco.add(g); };
  const chair = (x, z, ry, g = deco, y = 0.6) => { const o = new THREE.Group(); const s_ = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 1.5), dark); s_.position.y = 1.45; const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 0.18), dark); b.position.set(0, 2.4, -0.7); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 6), steel); l.position.y = 0.7; o.add(s_, b, l); o.position.copy(V(x, y, z)); o.rotation.y = ry; g.add(o); };
  const sofa = (x0, x1, z0, z1, m = cream, y = 0.6, back = 'z0') => { box(gH, x0, x1, y, y + 1.6, z0, z1, m); if (back === 'z0') box(gH, x0, x1, y + 1.6, y + 3, z0, z0 + 0.7, m); else if (back === 'x0') box(gH, x0, x1 >= x0 + 0.7 ? x0 + 0.7 : x1, y + 1.6, y + 3, z0, z1, m); else if (back === 'z1') box(gH, x0, x1, y + 1.6, y + 3, z1 - 0.7, z1, m); };
  const plant = (x, z, y = 0.6) => { cyl(deco, x, y, y + 1.6, z, 0.55, S(0xe9e4da), 14); const b = new THREE.Mesh(blob, LEAF[1]); b.scale.set(1, 1.5, 1); b.position.copy(V(x, y + 3, z)); deco.add(b); };
  desk(-15.6, -13.4, 108, 115.5, 3.4, S(0x6e4a2f, { roughness: 0.5 })); monitor(-14.6, 111.5, -Math.PI / 2); chair(-16.6, 111.5, Math.PI / 2);
  { const s_ = sign(gH, 'Vedara Resort', 7.5, 1.2, -17.75, 7.2, 111.8, Math.PI / 2, '#5a1424', '#f2c46b'); s_.material.emissive = new THREE.Color(1, 1, 1); s_.material.emissiveMap = s_.material.map; s_.material.emissiveIntensity = 0.9; }
  box(gH, -17.85, -17.75, 3.8, 9, 107.5, 116, S(0x7a1f2b, { roughness: 0.7 }));
  sofa(-12, -8.6, 92.6, 99, cream, 0.6, 'x0'); box(gH, -11, -9.6, 0.6, 2, 100.5, 102, mat.wood);
  plant(-9.2, 116.8); plant(-17, 93.2);
  for (const [x0, x1, z0, z1, mx, mz, ry, cx, cz, cr] of [[-26, -22.8, 93, 96.5, -24.4, 94.8, 0, -24.4, 97.6, Math.PI], [-22.3, -19, 93, 96.5, -20.6, 94.8, 0, -20.6, 97.6, Math.PI], [-26, -22.8, 113.5, 117, -24.4, 115.2, Math.PI, -24.4, 112.4, 0], [-22.3, -19, 113.5, 117, -20.6, 115.2, Math.PI, -20.6, 112.4, 0]]) { desk(x0, x1, z0, z1); monitor(mx, mz, ry + Math.PI); chair(cx, cz, cr); }
  box(gH, -26.6, -25, 0.6, 6, 99, 102.5, S(0x8f969d, { metalness: 0.4, roughness: 0.5 }));
  desk(-33.6, -31, 96.5, 103.5, 2.7, S(0x4a2f1f, { roughness: 0.4 })); monitor(-32.8, 98.2, Math.PI / 2); chair(-34.5, 100, Math.PI / 2); chair(-29.6, 98.8, -Math.PI / 2); chair(-29.6, 101.6, -Math.PI / 2);
  box(gH, -35.9, -35, 0.6, 8.5, 102.5, 109, mat.wood); for (let y = 2; y < 8.5; y += 1.6) box(gH, -35.85, -35.1, y, y + 1.1, 102.7, 108.8, S(0x8a3b2b + ((y * 1000) | 0) % 3 * 0x101000));
  sofa(-35.4, -28.4, 92.5, 95.3, velvet); box(gH, -34.5, -29, 0.62, 0.66, 96, 109, S(0x8c6b4f, { roughness: 1 }), false);
  plant(-28.2, 108.5);
  for (const [x, z] of [[-13, 98], [-13, 112], [-22.5, 98], [-22.5, 112], [-31.5, 100]]) box(gH, x - 1.6, x + 1.6, 11.75, 11.85, z - 1.6, z + 1.6, panelGlow, false);

  V.bx = BX;
  // ---------- ground floor: the puja hall set for a havan
  const K = [20, 27];
  for (const [a, b, cc, d] of [[-1.6, 1.6, -1.6, -1.2], [-1.6, 1.6, 1.2, 1.6], [-1.6, -1.2, -1.2, 1.2], [1.2, 1.6, -1.2, 1.2]]) box(gG, K[0] + a, K[0] + b, P, P + 0.9, K[1] + cc, K[1] + d, brick);
  box(gG, K[0] - 1.2, K[0] + 1.2, P, P + 0.4, K[1] - 1.2, K[1] + 1.2, S(0x3a2618));
  for (const [x0, x1, z0, z1, col] of [[17, 23, 29.4, 31.6, 0x8a1c2a], [17, 23, 22.4, 24.6, 0xc76b1c], [14.6, 16.8, 23.5, 30.5, 0x2f5e3a], [23.2, 25.4, 23.5, 30.5, 0x8a1c2a]]) box(gG, x0, x1, P, P + 0.06, z0, z1, S(col, { roughness: 1 }), false);
  for (let a = 0; a < 6.28; a += 6.28 / 18) { const x = K[0] + Math.cos(a) * 3.4, z = K[1] + Math.sin(a) * 3.4; if (Math.abs(Math.sin(a)) > 0.82) continue; cyl(gG, x, P, P + 0.18, z, 0.22, brass, 10); box(gG, x - 0.06, x + 0.06, P + 0.18, P + 0.45, z - 0.06, z + 0.06, lantern, false); }
  for (const [x, z] of [[16.2, 32], [23.8, 32]]) { cyl(gG, x, P, P + 1.4, z, 0.55, brass, 16); fl(x, P + 1.8, z, 0x5c3b1e, 1.8); for (let k = 0; k < 6; k++) fl(x + Math.cos(k) * 0.5, P + 1.55, z + Math.sin(k) * 0.5, C.grn, 1); }
  for (const x of [12.2, 27.8]) { cyl(gG, x, P, P + 4.5, 33, 0.12, brass, 8); cyl(gG, x, P + 4.5, P + 4.7, 33, 0.7, brass, 14); for (let k = 0; k < 5; k++) box(gG, x + Math.cos(k * 1.25) * 0.55 - 0.05, x + Math.cos(k * 1.25) * 0.55 + 0.05, P + 4.7, P + 5, 33 + Math.sin(k * 1.25) * 0.55 - 0.05, 33 + Math.sin(k * 1.25) * 0.55 + 0.05, lantern, false); }
  for (let z = 16; z < 41; z += 4) garland([10.5, 11.2, z], [29.5, 11.2, z + 2], 1.2, [C.mar, C.yel]);
  box(gG, 10.5, 29.8, C1 - 0.1, C1 - 0.02, 15, 41, mat.soffit, false);
  // front room and guest room
  sofa(1, 8.5, 26, 28.6, S(0xc9b79c)); box(gG, 3, 7, P, P + 1.5, 31, 33.5, mat.wood);
  box(gG, 1, 6.5, P, P + 2, 1, 7.5, linen); box(gG, 0.7, 6.8, P, P + 3.6, 0.6, 1.2, mat.wood);

  // ---------- first floor: lounge where the bride gets ready, rooms, open family area
  box(gF, 0.5, 2.2, F2, F2 + 2.8, 34.5, 39.5, mat.wood); { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.4), mirror); m.position.copy(V(0.46, F2 + 5.4, 37)); m.rotation.y = Math.PI / 2; deco.add(m); box(gF, 0.38, 0.44, F2 + 3, F2 + 7.8, 34.9, 39.1, brass); }
  for (let k = 0; k < 14; k++) box(gF, 0.55, 0.7, F2 + 3.2 + (k % 7) * 0.65, F2 + 3.4 + (k % 7) * 0.65, k < 7 ? 34.8 : 39.1, k < 7 ? 34.95 : 39.25, lantern, false);
  chair(4.4, 37, -Math.PI / 2, deco, F2);
  sofa(7.6, 9.9, 34, 40.5, S(0xb48a6a), F2, 'x0');
  for (const z of [10, 23]) { box(gF, 1, 7.5, F2, F2 + 2, z - 3, z + 3, linen); box(gF, 0.7, 1.2, F2, F2 + 4, z - 3.2, z + 3.2, mat.wood); box(gF, 1.4, 2.6, F2 + 2, F2 + 2.6, z - 2.4, z + 2.4, S(0xd9c3a5)); }
  sofa(13, 20, 36.8, 39.5, S(0xc9b79c), F2, 'z1'); box(gF, 14.5, 18.5, F2, F2 + 1.4, 32.5, 35, mat.wood);
  sofa(22, 28, 36.8, 39.5, S(0x8c5a3c), F2, 'z1');
  for (const z of [7, 15, 26]) box(gF, 15, 25, C2 - 0.12, C2 - 0.04, z - 0.5, z + 0.5, panelGlow, false);
  for (let x = 12; x < 29; x += 4) garland([x, F2 + 9.6, 41], [x + 4, F2 + 9.6, 41], 0.9, [C.mar, C.yel]);

  // ---------- the marriage hall: drapes, seating, centrepieces, mandap, flower wall
  for (let z = HZ0 + 6, k = 0; z < -4; z += 9.5, k++) {
    const g = new THREE.PlaneGeometry(HX1 - HX0, 6.5, 36, 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = (x + (HX1 - HX0) / 2) / (HX1 - HX0); p.setZ(i, -2.6 * Math.sin(Math.PI * u) - 0.25 * Math.sin(x * 2.1) * Math.sin(Math.PI * u)); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, k % 2 ? goldFab : fabric); m.rotation.x = -Math.PI / 2; m.position.copy(V(HC(), HH - 0.4, z)); deco.add(m);
  }
  function HC() { return (HX0 + HX1) / 2; }
  for (let z = HZ0 + 4; z < -3; z += 10) for (const x of [HX0 + 0.55, HX1 - 0.55]) { box(deco, x - 0.12, x + 0.12, 8.5, 9.4, z - 0.5, z + 0.5, lantern, false); }
  // chandeliers: rings of crystals around the existing lamps
  for (const z of [-12, -31, -46]) for (const [rad, y, n] of [[2.6, HH - 3, 22], [1.9, HH - 3.9, 16], [1.2, HH - 4.6, 10]]) for (let i = 0; i < n; i++) { const a = i / n * 6.28; LB.push([24.5 + Math.cos(a) * rad, y, z + Math.sin(a) * rad]); }
  // round tables: gold chairs, centrepieces
  const TBL = []; for (const x of [19, 30]) for (const z of [-46, -37.6, -24.4, -15.8, -7.2]) TBL.push([x, z]);
  { const cg = new THREE.BoxGeometry(1.35, 0.22, 1.35), bg = new THREE.BoxGeometry(1.35, 2, 0.16), cm = S(0xd2a64a, { metalness: 0.75, roughness: 0.32 });
    const n = TBL.length * 6, seat = new THREE.InstancedMesh(cg, cm, n), back = new THREE.InstancedMesh(bg, cm, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s1 = new THREE.Vector3(1, 1, 1); let i = 0;
    for (const [tx, tz] of TBL) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + 0.52, x = tx + Math.cos(a) * 3.75, z = tz + Math.sin(a) * 3.75, ry = face(x, z, tx, tz); e.set(0, ry, 0); q.setFromEuler(e);
      m4.compose(V(x, P + 1.45, z), q, s1); seat.setMatrixAt(i, m4); const bx = x - Math.sin(ry) * 0.68, bz = z - Math.cos(ry) * 0.68; m4.compose(V(bx, P + 2.55, bz), q, s1); back.setMatrixAt(i, m4); i++;
      if (r() < 0.72) pp.add({ kind: r() < 0.5 ? 'woman' : r() < 0.15 ? 'child' : r() < 0.2 ? 'elder' : 'man', pose: 'sit', x, z, y: P, ry, act: r() < 0.5 ? 'talk' : 'idle' }); }
    seat.castShadow = back.castShadow = true; live.push(seat, back);
    for (const [tx, tz] of TBL) { cyl(deco, tx, P + 2.6, P + 4.4, tz, 0.12, S(0xdde7ea, { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.6 }), 10); ball(tx, P + 5, tz, 0.7, [C.wht, C.pnk, C.wht, C.ros], 90); for (const [dx, dz] of [[1.1, 0.6], [-1.1, 0.6], [0, -1.2]]) box(deco, tx + dx - 0.1, tx + dx + 0.1, P + 2.6, P + 3.1, tz + dz - 0.1, tz + dz + 0.1, lantern, false); box(deco, tx - 2.62, tx + 2.62, P + 1.6, P + 2.62, tz - 0.7, tz + 0.7, goldFab, false); }
  }
  // aisle flower stands and petals on the carpet
  for (let x = 17; x <= 33; x += 4) for (const dz of [-4.2, 4.2]) { cyl(deco, x, P, P + 3.4, SZM + dz, 0.08, brass, 8); ball(x, P + 3.9, SZM + dz, 0.5, [C.wht, C.pnk, C.wht], 70); }
  for (let z = SZ0 + 0.4; z < SZ1 - 0.3; z += 1.4) garland([sx + SD + 0.2, P + 3.5, z], [sx + SD + 0.2, P + 3.5, z + 1.4], 0.45, [C.mar, C.yel, C.wht]);
  for (let i = 0; i < 260; i++) fl(15 + r() * 19, P + 0.1, SZM + (r() - 0.5) * 3.6, r() < 0.6 ? C.ros : C.pnk, 0.6);
  // flower wall on the backdrop: white arch in pink and rose
  for (let y = 5.6; y < HH - 1.2; y += 0.34) for (let z = SZ0 + 4.5; z < SZ1 - 4.5; z += 0.34) { const d = Math.hypot(z - SZM, (y - 5.6) * 1.25); fl(sx + 1.05, y, z, d < 8.6 && d > 7 ? C.wht : d <= 7 ? (((y * 3 + z) | 0) % 5 ? 0xf7e9ee : C.wht) : (((y * 2 + z * 3) | 0) % 3 ? C.pnk : C.ros), 1.05); }
  // mandap: four flower-wrapped pillars, canopy, garlands
  const MX = 4.2, MY = P + 3.6, MH = 8.4;
  for (const [x, z] of [[MX - 5, SZM - 5], [MX - 5, SZM + 5], [MX + 5, SZM - 5], [MX + 5, SZM + 5]]) { cyl(deco, x, MY, MY + MH, z, 0.32, cream, 16); for (const y of [MY + 0.3, MY + MH - 0.3]) cyl(deco, x, y - 0.2, y + 0.2, z, 0.45, brass, 16); for (let k = 0; k < 300; k++) { const a = k * 0.42; fl(x + Math.cos(a) * 0.42, MY + 0.6 + k * 0.025, z + Math.sin(a) * 0.42, ((k / 5) | 0) % 3 ? C.mar : C.wht, 1); } urn(x + (x < MX ? -1.2 : 1.2), z + (z < SZM ? -1.2 : 1.2), MY); }
  box(deco, MX - 5.4, MX + 5.4, MY + MH, MY + MH + 0.5, SZM - 5.4, SZM + 5.4, cream);
  { const g = new THREE.PlaneGeometry(10.4, 10.4, 12, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -1.4 * Math.cos(x / 10.4 * Math.PI) * Math.cos(y / 10.4 * Math.PI)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, goldFab); m.rotation.x = Math.PI / 2; m.position.copy(V(MX, MY + MH - 0.05, SZM)); deco.add(m); }
  for (const [a, b] of [[[MX - 5, 0, SZM - 5], [MX + 5, 0, SZM - 5]], [[MX + 5, 0, SZM - 5], [MX + 5, 0, SZM + 5]], [[MX + 5, 0, SZM + 5], [MX - 5, 0, SZM + 5]], [[MX - 5, 0, SZM + 5], [MX - 5, 0, SZM - 5]]]) { a[1] = b[1] = MY + MH - 0.2; for (let u = 0; u < 1; u += 0.25) { const p0 = a.map((v, i) => v + (b[i] - v) * u), p1 = a.map((v, i) => v + (b[i] - v) * (u + 0.25)); garland(p0, p1, 0.8, [C.mar, C.yel, C.red]); } }
  for (let k = 0; k < 24; k++) { const a = k / 24 * 6.28; strand(MX + Math.cos(a) * 4.6, MY + MH - 0.3, SZM + Math.sin(a) * 4.6, 2.2 + (k % 3) * 0.5, [C.wht, C.mar]); }
  for (const [a, b] of [[-1.2, -0.8], [0.8, 1.2]]) for (const [cc, d] of [[-1.2, 1.2]]) { box(deco, MX + a, MX + b, MY, MY + 0.8, SZM + cc, SZM + d, brass); box(deco, MX + cc, MX + d, MY, MY + 0.8, SZM + a, SZM + b, brass); }
  for (const [x, z] of [[-1, SZM - 11], [-1, SZM + 11], [7.5, SZ0 + 3], [7.5, SZ1 - 3]]) box(deco, x - 1.5, x + 1.5, MY, MY + 1.6, z - 2.5, z + 2.5, velvet);

  V.bx = 0;
  // ---------- kitchen, pool, bar: life at the north end
  for (const [x, z] of [[-30.8, -172.5]]) box(gH, x - 1.8, x + 1.8, 10.4, 10.5, z - 1.8, z + 1.8, panelGlow, false);
  for (const [x, z, h] of [[-34, -177.1, 3.6], [-31.5, -177.1, 3.6], [-29, -177.1, 3.6]]) { cyl(deco, x, h, h + 1.1, z, 0.6, steel, 14); }
  { const wm = new THREE.MeshPhysicalMaterial({ color: 0x46b7d6, roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.62, envMapIntensity: 1.8 }); const w = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), wm); w.rotation.x = -Math.PI / 2; w.position.copy(V(17, 0.46, -160)); deco.add(w);
    for (let i = 0; i < 20; i++) { const x = 3 + r() * 28, z = -169 + r() * 18; if (i % 2) { cyl(deco, x, 0.42, 0.6, z, 0.4, linen, 12); box(deco, x - 0.1, x + 0.1, 0.6, 0.95, z - 0.1, z + 0.1, lantern, false); } else fl(x, 0.5, z, C.ros, 2); } }
  for (let x = 4; x < 42; x += 3) lights_([x, 9.3, -146], [x + 1.5, 9.3, -131], 1);
  for (const z of [-176.5, -130.5]) lights_([-6, 9, z], [42, 9, z], 2.5);
  // fire pit flames
  // open-sided tents with buffet counters on the tent ground
  function tent(x0, x1, z0, z1) {
    const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, H = 10;
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 10))) for (const z of [z0, z1]) cyl(deco, x, 0, H, z, 0.22, linen, 10);
    for (const x of [x0, x1]) for (let z = z0 + 9; z < z1 - 1; z += 9) cyl(deco, x, 0, H, z, 0.22, linen, 10);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1, true), new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.9, side: THREE.DoubleSide }));
    rf.rotation.y = Math.PI / 4; rf.scale.set(x1 - x0 + 1, 5, z1 - z0 + 1); rf.position.copy(V(xm, H + 2.5, zm)); rf.castShadow = true; deco.add(rf);
    for (const z of [z0, z1]) for (let x = x0; x < x1; x += 2.5) garland([x, H - 0.1, z], [x + 2.5, H - 0.1, z], 0.6, [C.wht, C.mar]);
    for (let x = x0 + 3; x < x1 - 2; x += 4) lights_([x, H + 3.5, zm - (z1 - z0) / 2 + 2], [x, H + 3.5, zm + (z1 - z0) / 2 - 2], 1.5);
    const cl = Math.min(x1 - x0 - 6, 30);
    box(deco, xm - cl / 2, xm + cl / 2, 0, 3, z0 + 3, z0 + 5.5, linen);
    for (let x = xm - cl / 2 + 1.5; x < xm + cl / 2 - 1; x += 3) cyl(deco, x, 3, 3.9, z0 + 4.25, 0.75, steel, 16);
    return { xm, zm, cl };
  }
  const TA = tent(-30, 4, -88, -68), TB = tent(8, 30, -87, -70);   // clear of the east drive (x 33.5+)

  // ---------- a few cars driving past on the public road
  function carMesh(col) {
    const g = new THREE.Group(), bm = S(col, { metalness: 0.6, roughness: 0.28 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(14, 2.2, 6), bm); body.position.y = 2; const cab = new THREE.Mesh(new THREE.BoxGeometry(7.4, 1.8, 5.5), mat.win); cab.position.set(-0.6, 3.9, 0);
    g.add(body, cab); const wg = new THREE.CylinderGeometry(1.1, 1.1, 0.6, 16); for (const [a, d] of [[-4.5, 3], [4.5, 3], [-4.5, -3], [4.5, -3]]) { const w = new THREE.Mesh(wg, dark); w.rotation.x = Math.PI / 2; w.position.set(a, 1.1, d); g.add(w); }
    for (const d of [-2, 2]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 1.1), glow(8, 7, 5)); h.position.set(7.05, 2.4, d); const t = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 1.1), glow(5, 0.2, 0.2)); t.position.set(-7.05, 2.4, d); g.add(h, t); }
    g.traverse(o => { o.castShadow = true; }); return g;
  }
  const traffic = [[0xe8e8e8, 30, 1], [0x2b3f63, -18, 1], [0x8a1c1c, 22, -1], [0x333333, -26, -1]].map(([col, v, dir]) => { const g = carMesh(col); g.userData.v = v; g.userData.x = r() * 600 - 200; g.userData.z = dir > 0 ? PK + 39 : PK + 52; g.rotation.y = v > 0 ? 0 : Math.PI; live.push(g); return g; });
  anim.push((t, dt) => { for (const g of traffic) { g.userData.x += g.userData.v * dt; if (g.userData.x > 420) g.userData.x = -320; if (g.userData.x < -320) g.userData.x = 420; g.position.copy(V(g.userData.x, 0, g.userData.z)); } });

  // ---------- fire: havan, agni on the mandap, fire pit (flicker + light)
  const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 3.6, 0.8), transparent: true, opacity: 0.92, depthWrite: false });
  const flameM2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(10, 7, 2.5), transparent: true, opacity: 0.85, depthWrite: false });
  const flameG = new THREE.ConeGeometry(0.5, 1.6, 10).translate(0, 0.8, 0);
  function fire(x, y, z, s, light) {
    const fs = []; for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(flameG, i < 3 ? flameM : flameM2); f.position.copy(V(x + (r() - 0.5) * s * 0.7, y, z + (r() - 0.5) * s * 0.7)); f.userData.k = r() * 10; f.userData.s = s * (i < 3 ? 1 : 0.6); live.push(f); fs.push(f); }
    let L = null; if (light) { L = new THREE.PointLight(0xff8a3c, light, 0, 2); L.position.copy(V(x, y + 2.2, z)); live.push(L); }
    anim.push(t => { for (const f of fs) { const k = f.userData.k, s_ = f.userData.s; f.scale.set(s_ * (0.8 + 0.2 * Math.sin(t * 13 + k)), s_ * (0.8 + 0.45 * Math.abs(Math.sin(t * 9.7 + k * 2))), s_ * (0.8 + 0.2 * Math.cos(t * 11 + k))); f.rotation.y = t * 2 + k; } if (L) L.intensity = light * (0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 7.3)); });
    return L;
  }
  V.bx = BX; lights.havan = fire(K[0], P + 0.4, K[1], 1.4, 140);
  lights.agni = fire(MX, MY + 0.8, SZM, 0.9, 90); V.bx = 0;
  fire(24, 1.9, -138.5, 1.1, 0);
  // hall and stage light
  V.bx = BX;
  for (const [x, z] of [[18, -20], [26, -44]]) { const L = new THREE.PointLight(0xffd4a0, 900, 0, 2); L.position.copy(V(x, HH - 2.5, z)); live.push(L); }
  { const s_ = new THREE.SpotLight(0xfff0dc, 2600, 0, 0.42, 0.55, 2); s_.position.copy(V(22, HH - 1, SZM)); s_.target.position.copy(V(MX, MY + 2, SZM)); live.push(s_, s_.target); lights.stage = s_; }

  // ---------- petal shower over the mandap
  { const n = c.mobile ? 160 : 320, g = new THREE.PlaneGeometry(0.32, 0.22), m = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.7 });
    const im = new THREE.InstancedMesh(g, m, n), st = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
    for (let i = 0; i < n; i++) { st.push([MX - 7 + r() * 18 + V.bx, MY + r() * 9, SZM - 7 + r() * 14, r() * 10, 0.6 + r() * 0.8]); im.setColorAt(i, col.set([C.ros, C.red, C.mar, C.pnk, C.yel][i % 5])); }
    im.frustumCulled = false; live.push(im);
    anim.push((t, dt) => { for (let i = 0; i < n; i++) { const p = st[i]; p[1] -= p[4] * dt; if (p[1] < MY - 0.2) { p[1] = MY + 9; } e.set(t * 2 + p[3], t * 1.3 + p[3], t + p[3] * 2); q.setFromEuler(e); v.copy(V(p[0] + Math.sin(t + p[3]) * 0.6, p[1], p[2] + Math.cos(t * 0.8 + p[3]) * 0.6)); m4.compose(v, q, s1); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; });
  }

  V.bx = 0;
  // ---------- people
  const A = pp.add;
  // gate and gatehouse
  A({ kind: 'guard', x: 46.5, z: 116.5, ry: 0, act: 'guard' });
  A({ kind: 'guard', x: 51.5, z: 112.5, ry: -Math.PI / 2, act: 'guard' });
  A({ kind: 'guard', pose: 'sit', x: 59.6, z: 118, ry: -Math.PI / 2, y: 0.6, act: 'work' });
  A({ kind: 'tech', x: 59, z: 110.5, ry: Math.PI / 2, y: 0.6, act: 'work' });
  A({ kind: 'staff', pose: 'sit', x: 57.2, z: 100.6, ry: Math.PI / 2, y: 0.6, act: 'work' });
  A({ kind: 'staff', x: 41, z: 127, ry: Math.PI, act: 'talk' }); A({ kind: 'staff', x: 34, z: 130, ry: 2.5, act: 'idle' });
  // guests walking in from the parking and the gate, along the road and forecourt
  for (let i = 0; i < 10; i++) A({ kind: ['woman', 'man', 'woman', 'elder', 'child', 'man', 'woman', 'girl', 'man', 'woman'][i], path: [[36.5, 128], [36.5, 72], [30, 57], [12, 53], [20, 58], [41, 64], [41, 128], [20, 140], [12, 138], [30, 131]], speed: i === 4 || i === 7 ? 3.8 : 3, ph: i * 9.3 });
  V.bx = BX; for (let i = 0; i < 6; i++) A({ kind: i % 2 ? 'man' : 'woman', path: [[51, 44], [51, -58], [47.5, -58], [47.5, 44]], speed: 3, ph: i * 13 });
  for (let i = 0; i < 2; i++) A({ kind: 'waiter', act: 'tray', path: [[0, 49], [32, 49], [32, 58], [0, 58]], speed: 2.4, ph: i * 18 }); V.bx = 0;
  // lawn groups by the pond and front lawn
  pp.circle(11, 66.4, 4, 2.4); pp.circle(-1, 95.5, 3, 2.1); pp.circle(-33, 86, 5, 3.1); pp.circle(22, 96, 3, 2.2); pp.circle(-33.5, 48, 4, 2.4);
  for (const [x, z] of [[-23, 69.6], [-12, 69.6]]) for (const dx of [-0.7, 0.7]) A({ kind: dx < 0 ? 'elder' : 'woman', x: x + dx, z, y: 1, ry: Math.PI, pose: 'sit', act: 'talk' });
  for (let i = 0; i < 2; i++) A({ kind: i ? 'man' : 'woman', path: [[-17.5, 54], [-17.5, 80], [-8, 67], [-27, 67]], speed: 2.2, ph: i * 11 });
  for (let i = 0; i < 3; i++) A({ kind: i ? 'child' : 'girl', act: 'run', speed: 7.5, ph: i * 5, path: [...Array(16)].map((_, k) => [11 + Math.cos(k / 16 * 6.28) * 16.6, 81 + Math.sin(k / 16 * 6.28) * 12.6]) });
  // family photo on the forecourt in front of the glass facade
  V.bx = BX;
  A({ kind: 'photo', x: 18, z: 57, ry: Math.PI, act: 'photo' });
  for (const [x, k] of [[15, 'elder'], [16.6, 'woman'], [18.2, 'man'], [19.8, 'woman'], [21.4, 'man'], [17.4, 'child']]) A({ kind: k, x, z: k === 'child' ? 49.6 : 48.4, ry: 0, act: 'idle' });
  // dhol and dancers by the entrance
  A({ kind: 'man', x: 46, z: 50, ry: -1.2, act: 'dance', prop: 'dhol', c: { top: '#d94a1e' } });
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; A({ kind: i % 2 ? 'man' : 'woman', x: 50 + Math.cos(a) * 4, z: 52 + Math.sin(a) * 4, ry: face(50 + Math.cos(a) * 4, 52 + Math.sin(a) * 4, 50, 52), act: 'dance', ph: i * 1.7 }); }
  V.bx = 0;
  // reception, office and suite
  A({ kind: 'staff', fem: true, pose: 'sit', x: -16.6, z: 111.5, ry: Math.PI / 2, y: 0.6, act: 'work', c: { top: '#7a1f2b' } });
  A({ kind: 'man', x: -11.6, z: 111.8, ry: -Math.PI / 2, y: 0.6, act: 'talk' }); A({ kind: 'woman', x: -11.4, z: 110, ry: -Math.PI / 2 + 0.3, y: 0.6, act: 'idle' });
  A({ kind: 'man', pose: 'sit', x: -10.4, z: 96.2, ry: -Math.PI / 2, y: 0.6, act: 'idle' });
  for (const [x, z, ry] of [[-24.4, 97.6, Math.PI], [-20.6, 97.6, Math.PI], [-24.4, 112.4, 0], [-20.6, 112.4, 0]]) A({ kind: r() < 0.5 ? 'staff' : 'staff', fem: r() < 0.5, pose: 'sit', x, z, ry, y: 0.6, act: 'work' });
  A({ kind: 'staff', x: -25.6, z: 104.6, ry: 1.2, y: 0.6, act: 'talk' });
  A({ kind: 'man', pose: 'sit', x: -34.5, z: 100, ry: Math.PI / 2, y: 0.6, act: 'talk', c: { top: '#1f2a3a', low: '#1f2a3a' } });
  A({ kind: 'man', pose: 'sit', x: -29.6, z: 98.8, ry: -Math.PI / 2, y: 0.6, act: 'idle' }); A({ kind: 'woman', pose: 'sit', x: -29.6, z: 101.6, ry: -Math.PI / 2, y: 0.6, act: 'talk' });
  // puja hall: priest, couple and family round the havan
  V.bx = BX;
  A({ kind: 'priest', pose: 'floor', x: K[0], z: K[1] - 3.4, y: P, ry: 0, act: 'offer' });
  A({ kind: 'man', pose: 'floor', x: K[0] - 1, z: K[1] + 3.3, y: P, ry: Math.PI, act: 'offer', c: { top: '#f1e3c6' } }); A({ kind: 'woman', pose: 'floor', x: K[0] + 1, z: K[1] + 3.3, y: P, ry: Math.PI, act: 'pray', c: { top: '#c2185b', low: '#c2185b' } });
  for (const [x, z] of [[K[0] - 3.6, K[1] + 1.2], [K[0] - 3.6, K[1] - 1.2], [K[0] + 3.6, K[1] + 1.2], [K[0] + 3.6, K[1] - 1.2]]) A({ kind: r() < 0.5 ? 'woman' : 'elder', pose: 'floor', x, z, y: P, ry: face(x, z, K[0], K[1]), act: 'pray' });
  A({ kind: 'woman', x: 13, z: 35, y: P, ry: 0.9, act: 'talk' }); A({ kind: 'man', x: 14.6, z: 36.2, y: P, ry: -2.3, act: 'talk' }); A({ kind: 'child', x: 25.5, z: 35.5, y: P, ry: -2.4, act: 'idle' });
  A({ kind: 'woman', pose: 'sit', x: 4, z: 27.4, y: P, ry: 0, act: 'talk' }); A({ kind: 'elder', pose: 'sit', x: 6.5, z: 27.4, y: P, ry: 0, act: 'idle' });
  // first floor: bride getting ready, family in the lounge
  A({ kind: 'bride', pose: 'sit', x: 4.4, z: 37, y: F2, ry: -Math.PI / 2 + 0.5, act: 'idle' });
  A({ kind: 'woman', x: 3.2, z: 35.2, y: F2, ry: 0.6, act: 'work' }); A({ kind: 'woman', x: 6, z: 38.6, y: F2, ry: -2.2, act: 'talk' }); A({ kind: 'girl', x: 6.6, z: 35, y: F2, ry: -1, act: 'clap' });
  A({ kind: 'elder', pose: 'sit', x: 8.6, z: 38.5, y: F2, ry: -Math.PI / 2, act: 'talk' });
  A({ kind: 'man', pose: 'sit', x: 16.5, z: 38, y: F2, ry: Math.PI, act: 'talk' }); A({ kind: 'woman', pose: 'sit', x: 24, z: 38, y: F2, ry: Math.PI, act: 'idle' }); A({ kind: 'elder', pose: 'sit', x: 26, z: 38, y: F2, ry: Math.PI, act: 'talk' });
  pp.circle(21, 24, 3, 2.2, { y: F2 });
  for (let i = 0; i < 2; i++) A({ kind: 'child', act: 'run', speed: 6, ph: i * 3, y: F2, path: [[13, 18], [27, 18], [27, 31], [13, 31]] });
  // marriage hall: couple taking the pheras, priest, family on stage, guests, photographers, waiters
  const ring = [...Array(16)].map((_, k) => [MX + Math.cos(k / 16 * 6.28) * 2.7, SZM + Math.sin(k / 16 * 6.28) * 2.7]);
  A({ kind: 'groom', path: ring, speed: 0.9, ph: 0, y: MY });
  A({ kind: 'bride', path: ring, speed: 0.9, ph: -0.36, y: MY });
  A({ kind: 'priest', pose: 'floor', x: MX - 4, z: SZM - 3.8, y: MY, ry: face(MX - 4, SZM - 3.8, MX, SZM), act: 'offer' });
  for (const [x, z] of [[-1, SZM - 12.5], [-1, SZM - 9.5], [-1, SZM + 9.5], [-1, SZM + 12.5]]) A({ kind: r() < 0.5 ? 'elder' : 'woman', pose: 'sit', x: x + 0.2, z, y: MY + 0.1, ry: Math.PI / 2, act: 'clap' });
  for (const [x, z] of [[8.2, SZM + 6.8], [9.4, SZM + 7.6], [8.2, SZM - 6.8], [9.4, SZM - 7.8]]) A({ kind: r() < 0.6 ? 'woman' : 'man', x, z, y: MY, ry: -1.6, act: 'clap' });
  A({ kind: 'photo', x: 15.6, z: SZM + 3.5, y: P, ry: -Math.PI / 2 - 0.3, act: 'photo' }); A({ kind: 'photo', x: 7.6, z: SZM - 10.5, y: MY, ry: -1.1, act: 'photo' });
  for (let i = 0; i < 16; i++) { const x = 10.8 + r() * 3, z = SZM + (i % 2 ? 1 : -1) * (5.6 + r() * 8.5); A({ kind: r() < 0.55 ? 'woman' : r() < 0.2 ? 'child' : 'man', x, z, y: P, ry: face(x, z, MX, SZM) + (r() - 0.5) * 0.4, act: r() < 0.5 ? 'clap' : 'idle' }); }
  for (let i = 0; i < 4; i++) A({ kind: 'waiter', act: 'tray', path: [[24.5, -48], [24.5, -4], [35.2, -4], [35.2, -48]], speed: 2.2, ph: i * 24, y: P });
  V.bx = 0;
  // north end: chefs, bar, chill zone, pool, tents
  for (const [x, z, ry] of [[-31, -175.3, Math.PI], [-34, -171.7, -Math.PI / 2], [-26.6, -171.7, Math.PI / 2]]) A({ kind: 'chef', x, z, y: 0.6, ry, act: 'cook' });
  A({ kind: 'staff', x: 35.5, z: -136, y: 0.6, ry: Math.PI, act: 'work', c: { top: '#1b1b1b' } });
  for (const x of [31.5, 34, 36.5, 39]) if (x !== 36.5) A({ kind: r() < 0.5 ? 'woman' : 'man', pose: 'sit', x, z: -142.3, y: 2.05, ry: Math.PI, act: 'talk' });
  for (const [x, z, ry] of [[9, -143, 0], [13, -143, 0], [17, -143, 0], [7.4, -139, Math.PI / 2], [7.4, -135.5, Math.PI / 2]]) A({ kind: r() < 0.5 ? 'woman' : 'man', pose: 'sit', x, z, y: 0.65, ry, act: 'talk' });
  pp.circle(24, -138.5, 4, 3.6, { y: 0.6 });
  for (const [x, z] of [[33.5, -158], [33.5, -164]]) A({ kind: r() < 0.5 ? 'woman' : 'man', x, z, y: 0.6, ry: -Math.PI / 2, act: 'talk' });
  for (const T_ of [TA, TB]) { for (let x = T_.xm - T_.cl / 2 + 2; x < T_.xm + T_.cl / 2 - 1; x += 5) A({ kind: 'chef', x, z: (T_ === TA ? -88 : -87) + 1.8, ry: 0, act: 'cook' }); for (let i = 0; i < (T_ === TA ? 9 : 5); i++) { const x = T_.xm + (r() - 0.5) * T_.cl, z = T_.zm + (r() - 0.2) * 6; A({ kind: r() < 0.5 ? 'woman' : r() < 0.2 ? 'child' : 'man', x, z, ry: r() * 6.28, act: r() < 0.5 ? 'talk' : 'idle', prop: 'plate' }); } }

  // ---------- build the instanced flowers and fairy lights
  { const g = new THREE.IcosahedronGeometry(0.15, 1), m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), im = new THREE.InstancedMesh(g, m, FL.length), m4 = new THREE.Matrix4(), col = new THREE.Color(), q = new THREE.Quaternion(), s_ = new THREE.Vector3();
    FL.forEach(([x, y, z, cl, s], i) => { s_.setScalar(s); m4.compose(V(x, y, z), q, s_); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(cl)); }); im.castShadow = false; live.push(im); }
  { const g = new THREE.SphereGeometry(0.13, 6, 4), im = new THREE.InstancedMesh(g, mat.bulb, LB.length), m4 = new THREE.Matrix4();
    LB.forEach(([x, y, z], i) => { m4.makeTranslation(x - c.OX, y, z - c.OZ); im.setMatrixAt(i, m4); }); live.push(im); }

  console.log('[load] flowers', FL.length, 'bulbs', LB.length);
  return { live, anim, lights, stats: { flowers: FL.length, bulbs: LB.length } };
}
