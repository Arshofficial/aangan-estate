// Animated people: every body part of every person is one instance in a shared InstancedMesh,
// so a crowd of a few hundred costs about ten draw calls. Units are feet.
import * as THREE from 'three';

const SKIN = ['#c98e6b', '#b97c57', '#a96d4c', '#d6a184', '#8d5a3b', '#c4865f', '#b5774f'];
const HAIR = ['#16110e', '#1f1712', '#2a1f17', '#17120f'];
const GREY = ['#8f8a84', '#bdb7ae'];
const MEN = ['#f3ead8', '#7a1f2b', '#1f3a5f', '#d9a441', '#2f6f6a', '#e8c9a8', '#ffffff', '#5b3a6b', '#c7663f', '#8a6d3b', '#355c7d'];
const PANTS = ['#f4efe4', '#e7dcc4', '#2b2b2b', '#3b3f4a', '#d8cfbd'];
const WOMEN = ['#c2185b', '#d32f2f', '#f57c00', '#ad1457', '#d4a017', '#2e7d32', '#1565c0', '#e91e63', '#ff8f00', '#6a1b9a', '#00838f', '#c0ca33'];
const pick = (a, r) => a[Math.floor(r() * a.length) % a.length];

// part geometry, each built around its pivot
function geos() {
  const skirt = new THREE.LatheGeometry([[0.001, 0], [0.47, 0], [0.56, -0.8], [0.74, -1.9], [0.92, -2.72], [0.001, -2.72]].map(p => new THREE.Vector2(...p)), 18);
  return {
    legL: new THREE.CapsuleGeometry(0.19, 2.35, 3, 8).translate(0, -1.37, 0),
    legR: new THREE.CapsuleGeometry(0.19, 2.35, 3, 8).translate(0, -1.37, 0),
    torso: new THREE.CapsuleGeometry(0.42, 1.5, 4, 12).translate(0, 1.0, 0),
    armL: new THREE.CylinderGeometry(0.15, 0.11, 2.05, 8).translate(0, -1.0, 0),
    armR: new THREE.CylinderGeometry(0.15, 0.11, 2.05, 8).translate(0, -1.0, 0),
    head: new THREE.SphereGeometry(0.3, 18, 14).scale(0.92, 1.12, 1),
    hair: new THREE.SphereGeometry(0.315, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(0.94, 1.15, 1.02),
    skirt,
    hat: new THREE.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    prop: new THREE.BoxGeometry(1, 1, 1),
  };
}
const PARTS = ['legL', 'legR', 'torso', 'armL', 'armR', 'head', 'hair', 'skirt', 'hat', 'prop'];

export function makePeople(V, seed = 11) {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const list = [];

  // kind: man | woman | child | girl | elder | guard | staff | chef | waiter | priest | bride | groom | photo | tech
  function add(o) {
    const k = o.kind || 'man';
    const p = {
      x: 0, y: 0, z: 0, ry: 0, pose: 'stand', act: 'idle', speed: 3.4, ph: r() * 100, s: 1,
      ...o, kind: k,
    };
    const fem = ['woman', 'girl', 'bride'].includes(k) || (k === 'elder' && r() < 0.5);
    p.fem = o.fem ?? fem;
    if (k === 'child' || k === 'girl') p.s = o.s ?? 0.62 + r() * 0.12;
    else p.s = o.s ?? (p.fem ? 0.93 : 1) * (0.95 + r() * 0.09);
    const c = {};
    c.skin = pick(SKIN, r);
    c.hair = k === 'elder' ? pick(GREY, r) : pick(HAIR, r);
    if (p.fem) { c.top = pick(WOMEN, r); c.low = r() < 0.6 ? c.top : pick(WOMEN, r); }
    else { c.top = pick(MEN, r); c.low = pick(PANTS, r); }
    c.hat = c.top; c.prop = '#c9ccd1';
    const uni = {
      guard: ['#2f3e5c', '#2f3e5c', '#22304a'], staff: [r() < 0.5 ? '#f4f6f8' : '#cfe0f0', '#2b2f36'], tech: ['#3f5f8a', '#2b2f36', '#f2c230'],
      chef: ['#f7f7f4', '#2b2b2b', '#ffffff'], waiter: ['#f5f1e8', '#1b1b1b'], priest: ['#e86f1c', '#f3ead8'],
      bride: ['#b3121f', '#b3121f', '#c41e2a'], groom: ['#efe2c4', '#efe2c4', '#d94a1e'], photo: ['#2b2b2b', '#3b3f4a'],
    }[k];
    if (uni) { c.top = uni[0]; c.low = uni[1]; if (uni[2]) c.hat = uni[2]; }
    if (k === 'photo' || o.prop === 'camera') c.prop = '#1d1f22';
    if (k === 'waiter') c.prop = '#d9dde2';
    p.c = Object.fromEntries(Object.entries({ ...c, ...(o.c || {}) }).map(([a, b]) => [a, new THREE.Color(b)]));
    p.hasHat = ['guard', 'chef', 'groom', 'tech'].includes(k) || o.hat;
    p.kurta = !p.fem && ['man', 'elder', 'child'].includes(k) && r() < 0.55;
    p.skirt = p.fem || k === 'priest' || k === 'groom' || p.kurta;
    if (p.kurta) p.c.low = p.c.top.clone().lerp(new THREE.Color('#ffffff'), 0.15);
    p.bx = V.bx || 0;   // the building offset in force when this person was placed
    if (o.path) prepPath(p);
    list.push(p);
    return p;
  }

  function prepPath(p) {
    const pts = p.path.map(([x, z]) => new THREE.Vector2(x, z));
    if (p.loop !== false) pts.push(pts[0].clone());
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    p._pts = pts; p._cum = cum; p._len = cum[cum.length - 1];
    p.pose = 'walk';
  }

  // helpers for common arrangements
  function circle(cx, cz, n, rad, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.4;
      const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
      add({ kind: r() < 0.5 ? 'woman' : 'man', ...o, x, z, ry: Math.atan2(cx - x, cz - z), act: 'talk' });
    }
  }
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

  let meshes = null;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const root = new THREE.Matrix4(), loc = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const tmp2 = new THREE.Vector2();

  function build(group, mobile) {
    const g = geos();
    const mats = {
      skin: new THREE.MeshStandardMaterial({ roughness: 0.62 }),
      cloth: new THREE.MeshStandardMaterial({ roughness: 0.58, side: THREE.DoubleSide }),
      hair: new THREE.MeshStandardMaterial({ roughness: 0.45 }),
      prop: new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.6 }),
    };
    const matOf = { legL: 'cloth', legR: 'cloth', torso: 'cloth', armL: 'cloth', armR: 'cloth', head: 'skin', hair: 'hair', skirt: 'cloth', hat: 'cloth', prop: 'prop' };
    const colOf = { legL: 'low', legR: 'low', torso: 'top', armL: 'top', armR: 'top', head: 'skin', hair: 'hair', skirt: 'low', hat: 'hat', prop: 'prop' };
    meshes = {};
    for (const k of PARTS) {
      const im = new THREE.InstancedMesh(g[k], mats[matOf[k]], list.length);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.castShadow = k === 'torso' || k === 'skirt' || (!mobile && (k === 'legL' || k === 'legR'));
      im.receiveShadow = false;
      im.frustumCulled = false;
      list.forEach((p, i) => im.setColorAt(i, p.c[colOf[k]]));
      im.instanceColor.needsUpdate = true;
      meshes[k] = im;
      group.add(im);
    }
    // short-sleeved arms show skin for kurta-less outfits
    list.forEach((p, i) => { if (p.fem && !['bride'].includes(p.kind) && i % 3 === 0) { meshes.armL.setColorAt(i, p.c.skin); meshes.armR.setColorAt(i, p.c.skin); } });
    update(0, 0);
  }

  function put(k, i, mat) { meshes[k].setMatrixAt(i, mat); }

  function part(k, i, x, y, z, rx, ry, rz, sx = 1, sy = 1, sz = 1) {
    e.set(rx, ry, rz, 'YXZ'); q.setFromEuler(e); v.set(x, y, z); sc.set(sx, sy, sz);
    loc.compose(v, q, sc); m4.multiplyMatrices(root, loc); put(k, i, m4);
  }

  function update(t, dt, focus, radius = 1e9) {
    if (!meshes) return;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      let x = p.x, z = p.z, ry = p.ry, y = p.y;
      // walkers move along their path
      let f = 0, walking = p.pose === 'walk';
      if (walking) {
        const d = ((t * p.speed + p.ph * 7) % p._len + p._len) % p._len;
        let j = 1; while (j < p._cum.length - 1 && p._cum[j] < d) j++;
        const a = p._pts[j - 1], b = p._pts[j], u = (d - p._cum[j - 1]) / Math.max(1e-6, p._cum[j] - p._cum[j - 1]);
        x = a.x + (b.x - a.x) * u; z = a.y + (b.y - a.y) * u;
        tmp2.subVectors(b, a); ry = Math.atan2(tmp2.x, tmp2.y);
        f = d * (2.2 / p.s);
      }
      if (focus) { const dx = x - focus.x, dz = z - focus.z; if (dx * dx + dz * dz > radius * radius) { for (const k of PARTS) put(k, i, ZERO); continue; } }
      const s = p.s, T = t + p.ph;
      const sit = p.pose === 'sit', floor = p.pose === 'floor';
      let hip = sit ? 1.55 : floor ? 0.42 : 2.75 * s;
      let legA = 0, legB = 0, armA = 0, armB = 0, splay = 0, bob = 0, lean = 0, sway = 0, yaw = 0, head = 0, armOut = 0.08;
      if (walking) {
        legA = Math.sin(f) * 0.48; legB = -legA; armA = -legA * 0.7; armB = legA * 0.7; bob = Math.abs(Math.cos(f)) * 0.09 * s; lean = 0.05;
      } else {
        sway = Math.sin(T * 0.6) * 0.025; yaw = Math.sin(T * 0.23) * 0.18; head = Math.sin(T * 0.37) * 0.35;
        armA = Math.sin(T * 0.9) * 0.03; armB = -armA;
      }
      if (sit) { legA = legB = -1.32; lean = -0.06; armA = armB = -0.55; }
      if (floor) { legA = legB = -1.45; splay = 0.62; armA = armB = -0.7; lean = 0.05; }
      switch (p.act) {
        case 'talk': { const g = Math.max(0, Math.sin(T * 0.8)); armB = -0.3 - g * 0.6; armOut = 0.12; head += Math.sin(T * 1.7) * 0.15; break; }
        case 'work': armA = armB = -1.05 + Math.sin(T * 9) * 0.04; lean = 0.18; head = Math.sin(T * 0.3) * 0.15; break;
        case 'cook': armA = -1.0 + Math.sin(T * 3) * 0.25; armB = -0.9 + Math.cos(T * 2.6) * 0.2; lean = 0.15; break;
        case 'dance': { const b = Math.sin(T * 5); bob = Math.abs(b) * 0.35; armA = -2.6 + Math.sin(T * 2.5) * 0.4; armB = -2.4 + Math.cos(T * 2.5) * 0.4; armOut = 0.45; yaw = Math.sin(T * 1.2) * 0.8; legA = b * 0.25; legB = -b * 0.25; break; }
        case 'clap': armA = armB = -1.2 + Math.abs(Math.sin(T * 7)) * 0.12; armOut = -0.25; break;
        case 'photo': armA = armB = -1.6; armOut = -0.22; head = 0; lean = 0.08; yaw = Math.sin(T * 0.4) * 0.3; break;
        case 'pray': armA = armB = -1.1; armOut = -0.5; head = 0; break;
        case 'offer': armA = -1.0 + Math.max(0, Math.sin(T * 1.3)) * 0.5; armB = -0.8; armOut = -0.2; head = 0; lean = 0.15; break;
        case 'tray': armB = -1.45; armOut = 0.1; break;
        case 'run': if (walking) { legA = Math.sin(f) * 0.8; legB = -legA; armA = -legA; armB = legA; bob = Math.abs(Math.cos(f)) * 0.2 * s; lean = 0.2; } break;
        case 'guard': armA = armB = 0.12; armOut = -0.3; yaw = Math.sin(T * 0.15) * 0.5; head = Math.sin(T * 0.4) * 0.4; break;
      }
      e.set(0, ry + yaw, 0); q.setFromEuler(e); v.set(x - V.ox + p.bx, y + bob, z - V.oz); sc.set(s, s, s);
      root.compose(v, q, sc);
      const H = hip / s;
      const showLegs = !p.skirt || sit || floor || p.kind === 'groom' || p.kind === 'priest' || p.kurta;
      if (showLegs) {
        part('legL', i, 0.24, H, 0, legA, 0, -splay);
        part('legR', i, -0.24, H, 0, legB, 0, splay);
      } else { put('legL', i, ZERO); put('legR', i, ZERO); }
      const tw = p.fem ? 0.9 : 1;
      part('torso', i, 0, H - 0.05, 0, lean, 0, sway, tw, 1, 0.64);
      const sh = H + 1.78;
      part('armL', i, 0.56 * tw, sh, lean * 1.8, armA, 0, armOut);
      part('armR', i, -0.56 * tw, sh, lean * 1.8, armB, 0, -armOut);
      const hy = H + 2.42, hz = lean * 2.5;
      part('head', i, 0, hy, hz, 0, head, 0);
      if (p.fem) part('hair', i, 0, hy + 0.02, hz - 0.06, -0.35, head, 0, 1.05, 1.5, 1.15);
      else part('hair', i, 0, hy + 0.05, hz - 0.02, -0.2, head, 0, 1, 1, 1.03);
      if (p.skirt && !(floor && p.kind !== 'bride')) {
        const flare = p.kind === 'bride' ? 1.5 : p.kind === 'groom' || p.kurta ? 0.8 : p.kind === 'priest' ? 0.75 : 1;
        const len = sit ? 0.6 : floor ? 0.17 : p.kind === 'groom' ? 0.55 : p.kurta ? 0.42 : 1;
        part('skirt', i, 0, H, 0, 0, 0, 0, flare * (floor ? 1.6 : 1), len, flare * (floor ? 1.6 : 1));
      } else put('skirt', i, ZERO);
      if (p.hasHat) {
        const big = p.kind === 'groom' ? 1.12 : p.kind === 'chef' ? 0.9 : 0.95;
        const tall = p.kind === 'chef' ? 1.9 : p.kind === 'groom' ? 1.05 : 0.55;
        part('hat', i, 0, hy + 0.1, hz, 0, head, 0, big, tall, big);
      } else if (p.kind === 'bride') part('hat', i, 0, hy - 0.05, hz - 0.05, -0.15, head, 0, 1.2, 1.5, 1.25);
      else put('hat', i, ZERO);
      if (p.act === 'tray') part('prop', i, -0.75, sh - 0.25, 1.05, 0, 0, 0, 1.4, 0.06, 1.4);
      else if (p.act === 'photo' || p.prop === 'camera') part('prop', i, 0, hy - 0.1, hz + 0.55, 0, 0, 0, 0.55, 0.38, 0.4);
      else if (p.prop === 'plate') part('prop', i, -0.4, sh - 0.9, 0.9, 0, 0, 0, 0.9, 0.05, 0.9);
      else if (p.prop === 'dhol') part('prop', i, 0, H + 0.9, 0.75, 0, 0, Math.PI / 2, 1.3, 0.9, 0.9);
      else put('prop', i, ZERO);
    }
    for (const k of PARTS) meshes[k].instanceMatrix.needsUpdate = true;
  }

  return { add, circle, face, build, update, list, rand: r };
}
