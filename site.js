// The live film: renderer, golden-hour light, grading, the Welcome tour, the hero loop and the gallery stills.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { buildWorld } from './world.js';

{
const $ = id => document.getElementById(id);
const qs = new URLSearchParams(location.search);
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loadMsg = $('loadmsg'), loadBar = $('loadbar');
const T0 = performance.now();
const step = (msg, f) => { console.log('[load]', msg, Math.round(performance.now() - T0) + 'ms'); loadMsg.textContent = msg; loadBar.style.width = Math.round(f * 100) + '%'; return new Promise(r => setTimeout(r, 20)); };

const canvas = $('film');
if (window.vedaraNo3D) throw new Error('3D film skipped');
canvas.addEventListener('webglcontextlost', () => window.vedaraStills('graphics context lost'));
let renderer;
// a second, plainer attempt helps on machines where the high-performance GPU is unavailable
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch { try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false }); } catch (e) { window.vedaraStills('WebGL unavailable'); throw e; } }
let pr = Math.min(devicePixelRatio, mobile ? 1.5 : 1.75);
renderer.setPixelRatio(pr);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.56;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.3, 20000); scene.add(camera);

// ---- golden hour sky and light
const sky = new Sky(); sky.scale.setScalar(9000); scene.add(sky);
const su = sky.material.uniforms; su.turbidity.value = 9; su.rayleigh.value = 2.8; su.mieCoefficient.value = 0.006; su.mieDirectionalG.value = 0.88;
const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 8.5), THREE.MathUtils.degToRad(-50));
su.sunPosition.value.copy(sunDir);
await step('Setting the evening light', 0.08);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(scene, 0, 0.1, 20000).texture;
scene.fog = new THREE.FogExp2(0xb98d6c, 0.00042);
const hemi = new THREE.HemisphereLight(0xa9c1e0, 0x5e4a35, 0.55); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb070, 3.4);
sun.castShadow = true; sun.shadow.mapSize.set(mobile ? 1536 : 2048, mobile ? 1536 : 2048);
Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 230, bottom: -230, near: 50, far: 1500 });
sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.12;
scene.add(sun, sun.target);
const fill = new THREE.PointLight(0xffe1c0, 0, 0, 2); fill.position.set(0, 1.5, 0); camera.add(fill);

await step('Laying out the grounds and raising the walls', 0.2);
const world = buildWorld(scene, { mobile });
const V = world.V;
{ const t = V(10, 0, -30); sun.target.position.copy(t); sun.position.copy(t).addScaledVector(sunDir, 700); }
await step('Inviting ' + world.count + ' guests', 0.55);

// ---- post: bloom on lights, filmic tone map, then grain, vignette and a soft lens fringe
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: mobile ? 0 : 2 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
let ao = null; if (!mobile) { ao = new GTAOPass(scene, camera, 4, 4); ao.updateGtaoMaterial({ radius: 2.2, distanceExponent: 1.4, thickness: 2, scale: 1.1, samples: 12 }); ao.blendIntensity = 0.85; composer.addPass(ao); }
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.32, 1.6); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, grain: { value: 0.05 }, lb: { value: 0 }, fade: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float time,grain,lb,fade;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 d=vUv-.5;float r2=dot(d,d);
   vec3 c=vec3(texture2D(tDiffuse,vUv+d*.0022).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-d*.0022).b);
   c*=mix(1.,smoothstep(.62,.05,r2),.42);
   c=mix(c,c*vec3(1.03,1.,.95),.6);
   c=(c-.5)*1.05+.5;
   c+=(h(vUv*vec2(1733.,977.)+fract(time*3.7))-.5)*grain;
   float bar=step(vUv.y,lb)+step(1.-lb,vUv.y);
   gl_FragColor=vec4(mix(c*(1.-fade),vec3(0.),bar),1.);}`,
});
composer.addPass(grade);

function size() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  composer.setPixelRatio(pr); composer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = Math.min(74, Math.max(40, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(29)) / camera.aspect))));
  camera.updateProjectionMatrix();
}
new ResizeObserver(size).observe(canvas); size();

// Shots: each is a continuous camera move; the film cuts (with a soft dip) between shots.
// Plan-feet keyframes: [time, camera x,y,z, look-at x,y,z]
const SP = 0.84;
const SHOTS_RAW = [
  [ // arrival, gate, gatehouse, reception, office, grounds, facade, entrance, puja hall
    [0, 95, 70, 245, 32, 8, 112], [7, 62, 24, 190, 38, 9, 121], [13, 40, 9, 152, 38.5, 9, 121],
    [19, 38.5, 6.5, 128, 38.5, 6.5, 100], [23.5, 41.5, 6.5, 113.5, 60, 4.6, 110], [28.5, 43.5, 6.5, 101, 60, 4.6, 100.2],
    [33, 33, 6.2, 106, 0, 6, 105], [39, 6, 6.4, 105.5, -12, 5.5, 105.5], [44, -10.5, 6, 105, -15.5, 4.6, 111.5],
    [49.5, -20.5, 5.8, 105, -24, 4, 113.5], [54.5, -25.6, 5.8, 104.8, -33, 4.2, 100.5],
    [59.5, -12, 6.2, 105, 6, 6, 101], [64.5, -6, 8.5, 99, 11, 1.5, 80], [71, 1, 12, 75, -18, 1, 65],
    [78, 12, 9, 70, 18, 13, 41], [84, 41, 9.5, 57, 39.5, 8, 37.3], [89, 49, 7, 37.4, 36.5, 7, 37.3],
    [93, 35, 7, 37.3, 24, 5, 32], [98.5, 28, 6.6, 33.5, 20, 3, 26.5], [104.5, 25.5, 5.8, 21.5, 18, 3, 28.5],
  ],
  [ // upstairs: the open lounge and the bride getting ready
    [105, 31, 18.4, 38.5, 15, 17, 33], [110.5, 17.5, 18.2, 31, 4.4, 16.3, 37], [116, 21, 18.3, 34, 9, 16.5, 39],
    [121.5, 27, 18.5, 33, 18, 17.5, 45], [126, 31, 18.6, 34.5, 24, 17, 48],
  ],
  [ // back down past the havan, out along the drive, into the hall for the pheras, out into the night
    [126.5, 32.4, 7, 38.3, 18, 4, 27], [131, 45, 7, 37, 50, 6.5, 18],
    [137, 50.5, 7.2, 6, 40, 7, -6], [141.5, 42, 7.2, -6, 30, 7, -8], [146, 32, 7.8, -9, 14, 6, -30], [152, 30, 8.5, -31, 4.2, 8, -31],
    [160, 19, 8.4, -31.3, 4.2, 7.4, -31], [167, 15.5, 10, -21, 4.2, 7, -31], [173.5, 15.5, 10, -41, 4.2, 7, -31],
    [179, 25, 12, -47, 6, 6, -28], [185, 41, 9.5, -52, 52, 14, -120], [192, 78, 46, -92, 12, 3, -150],
    [200, 70, 95, -215, 12, 0, -70], [209, -70, 150, 60, 12, 0, -40], [215, -95, 185, 95, 12, 0, -40],
  ],
];
// keyframes at the building (facade, entrance, puja hall, upstairs, the drive and the marriage hall) follow the block's offset in the plot
{ const BX = world.ctx.BX, sh = k => { k[1] += BX; k[4] += BX; };
  SHOTS_RAW[0].forEach(k => { if (k[0] >= 78) sh(k); }); SHOTS_RAW[1].forEach(sh); SHOTS_RAW[2].forEach(k => { if (k[0] <= 185) sh(k); }); }
const SHOTS_ = SHOTS_RAW.map(keys => {
  keys = keys.map(k => [k[0] * SP, ...k.slice(1)]);
  const pos = new THREE.CatmullRomCurve3(keys.map(k => V(k[1], k[2], k[3])), false, 'catmullrom', 0.35);
  const tgt = new THREE.CatmullRomCurve3(keys.map(k => V(k[4], k[5], k[6])), false, 'catmullrom', 0.35);
  const TT = keys.map(k => k[0]), UU = keys.map((_, i) => i / (keys.length - 1)), n = TT.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((UU[i + 1] - UU[i]) / (TT[i + 1] - TT[i]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (d[i - 1] + d[i]) / ((2 * d[i] + d[i - 1]) / d[i - 1] + (d[i] + 2 * d[i - 1]) / d[i]);
  m[0] = 0; m[n - 1] = 0;
  const param = t => { if (t <= TT[0]) return 0; if (t >= TT[n - 1]) return 1; let i = 0; while (TT[i + 1] < t) i++;
    const h = TT[i + 1] - TT[i], s = (t - TT[i]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * UU[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * UU[i + 1] + (s3 - s2) * h * m[i + 1]; };
  return { t0: TT[0], t1: TT[n - 1], pos, tgt, param };
});
const DUR = SHOTS_[SHOTS_.length - 1].t1;
const CHAPTERS = [
  [0, 'The arrival', 'A walled 30,000 sq ft estate, with parking along the front'],
  [17, 'Through the gate', 'Guard room, power room and surveillance, right of the entrance'],
  [32, 'Reception and owner’s suite', 'Where every booking and arrangement begins'],
  [58, 'The grounds', 'Lawns, the lotus pond, the garden and the glass-fronted house'],
  [88, 'Puja and havan hall', 'The ground-floor hall, set for a havan'],
  [105, 'The residences', 'Family rooms, a lounge and the bride getting ready upstairs'],
  [133, 'The ceremony', 'A 2,400 sq ft pillar-free marriage hall'],
  [183, 'After dark', 'Pool deck, bar, kitchen and the tent ground'],
].map(c => [c[0] * SP, c[1], c[2]]);
const _p = new THREE.Vector3(), _t = new THREE.Vector3(), _s = new THREE.Vector3();
function handheld(t, a) { return _s.set(Math.sin(t * 0.9) * 0.6 + Math.sin(t * 2.3 + 1) * 0.3, Math.sin(t * 1.3 + 2) * 0.5 + Math.sin(t * 3.1) * 0.2, Math.sin(t * 1.1 + 4) * 0.6 + Math.sin(t * 2.7) * 0.25).multiplyScalar(a); }
let dip = 0;
function tourCam(t) {
  let k = 0; while (k < SHOTS_.length - 1 && t >= SHOTS_[k + 1].t0) k++;
  const sh = SHOTS_[k], u = sh.param(t); sh.pos.getPoint(u, _p); sh.tgt.getPoint(u, _t);
  const near = Math.min(...SHOTS_.slice(1).map(x => Math.abs(t - x.t0))); dip = Math.max(0, 1 - near / 0.45);
  _p.add(handheld(t, 0.09)); _t.add(handheld(t * 0.8 + 5, 0.22));
  camera.position.copy(_p); camera.lookAt(_t); camera.rotateZ(Math.sin(t * 0.37) * 0.004);
}
const BOXES = [[0, 36.5, 0, 41.5, 27], [-13.5, 36.5, -100, 0, 15], [-36, -8, 92, 118, 12], [53.5, 61.5, 95.75, 120.75, 10], [-37.8, -9.8, -178.5, -150.5, 11]];
function inside(p) { const x = p.x + V.ox, z = p.z + V.oz; return BOXES.some(b => x > b[0] && x < b[1] && z > b[2] && z < b[3] && p.y < b[4]); }
let fillK = 0;

// ---- fireworks over the finale
const FW = (() => {
  const n = mobile ? 900 : 1800, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = new Float32Array(n * 3), born = new Float32Array(n).fill(-99);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size: mobile ? 1.6 : 1.3, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
  const palette = [[6, 3.4, 1], [6, 1.6, 2.4], [3.5, 5, 6], [6, 5, 2.5], [5, 5, 5]];
  let next = 0, lastBurst = -9;
  function burst(t) {
    const c = palette[(Math.random() * palette.length) | 0], o = V(-10 + Math.random() * 60, 120 + Math.random() * 50, -170 + Math.random() * 110), k = n / 6;
    for (let j = 0; j < k; j++) { const i = next; next = (next + 1) % n; const u = Math.random() * 2 - 1, a = Math.random() * 6.28, q = Math.sqrt(1 - u * u), sp = 22 + Math.random() * 8;
      pos.set([o.x, o.y, o.z], i * 3); vel.set([q * Math.cos(a) * sp, u * sp, q * Math.sin(a) * sp], i * 3); col.set(c, i * 3); born[i] = t; }
  }
  return {
    update(t, dt, on) {
      if (on && t - lastBurst > 1.4) { burst(t); lastBurst = t; }
      for (let i = 0; i < n; i++) { const age = t - born[i]; if (age < 0 || age > 3.2) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0; continue; }
        vel[i * 3 + 1] -= 9 * dt; for (let a = 0; a < 3; a++) { vel[i * 3 + a] *= 1 - 1.1 * dt; pos[i * 3 + a] += vel[i * 3 + a] * dt; }
        const f = Math.max(0, 1 - age / 3.2) ** 1.5; col[i * 3] *= f > 0 ? 0.985 : 0; col[i * 3 + 1] *= 0.985; col[i * 3 + 2] *= 0.985; }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
    },
  };
})();

// ---- the hero: a slow drone orbit around the estate, lights on
const HC = V(8, 0, -25);
function heroCam(t) {
  const a = -0.9 + t * 0.028, R = mobile ? 300 : 255;
  camera.position.set(HC.x + Math.cos(a) * R, 92 + Math.sin(t * 0.11) * 12, HC.z + Math.sin(a) * R);
  _t.copy(HC).setY(6); camera.lookAt(_t);
}

// ---- gallery stills, rendered from the same world
const SHOTS = {
  gate: [[60, 16, 178], [38, 9, 118]], hall: [[32, 9, -8], [4.2, 7, -31]], mandap: [[15, 8.5, -24], [4.2, 7.5, -31]], puja: [[27.5, 7, 35.5], [20, 3, 27]],
  bride: [[10, 18.2, 34], [3.5, 15.8, 38.5]], office: [[-9.5, 6.2, 99], [-16, 4.5, 111]], facade: [[32, 8, 92], [18, 12, 41]], pool: [[-6, 13, -134], [26, 1, -160]],
  aerial: [[-120, 175, 120], [10, 0, -30]], gatehouse: [[46, 6.5, 99], [60, 4.5, 111]], tents: [[30, 13, -104], [-2, 4, -78]], pond: [[-7, 8, 99], [11, 1, 80]], garden: [[-4, 9, 86], [-18, 1, 64]],
};
for (const k of ['hall', 'mandap', 'puja', 'bride', 'facade']) { SHOTS[k][0][0] += world.ctx.BX; SHOTS[k][1][0] += world.ctx.BX; }
async function renderStills() {
  const imgs = [...document.querySelectorAll('img[data-shot]')]; if (!imgs.length) return;
  const w = mobile ? 760 : 1200, h = Math.round(w * 0.66), keep = pr;
  pr = 1; renderer.setPixelRatio(1); renderer.setSize(w, h, false); composer.setPixelRatio(1); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = 46; camera.updateProjectionMatrix(); grade.uniforms.lb.value = 0;
  const done = {};
  for (const img of imgs) {
    if (window.vedaraNo3D) return;
    const id = img.dataset.shot; if (!SHOTS[id]) continue;
    if (!done[id]) {
      const [p, q] = SHOTS[id]; camera.position.copy(V(...p)); camera.lookAt(V(...q));
      fill.intensity = inside(camera.position) ? 20 : 0; world.people.update(30, 0); world.anim.forEach(f => f(30, 0.016));
      composer.render(0.016);
      done[id] = await new Promise(res => canvas.toBlob(b => res(URL.createObjectURL(b)), 'image/jpeg', 0.88));
    }
    img.src = done[id]; img.closest('figure')?.classList.add('ready');
  }
  pr = keep; size();
}
await step('Lighting up and framing the shots', 0.8);
await renderStills();
await step('Ready', 1);
$('loader').classList.add('done');

// ---- playback state
const tourEl = $('tour'), capT = $('captitle'), capS = $('capsub'), prog = $('progfill'), playBtn = $('tplay'), chapEl = $('tchapters');
chapEl.innerHTML = CHAPTERS.map((c, i) => `<button type="button" data-i="${i}" title="${c[1]}"><span>${c[1]}</span></button>`).join('');
let mode = 'hero', tt = 0, paused = false, clock = 0, last = performance.now(), visible = true, chapter = -1;
const scrub = qs.get('t'); if (scrub != null) { mode = 'tour'; tt = +scrub; paused = true; document.body.classList.add('touring'); tourEl.hidden = false; }
if (scrub != null) window.seek = v => { tt = v; return renderer.info.render.calls + ' calls, ' + (renderer.info.render.triangles / 1e6).toFixed(2) + 'M tris'; };
function setChapter(i) { if (i === chapter) return; chapter = i; const c = CHAPTERS[i]; tourEl.classList.remove('cap-on'); void tourEl.offsetWidth; capT.textContent = c[1]; capS.textContent = c[2]; tourEl.classList.add('cap-on');
  [...chapEl.children].forEach((b, k) => b.classList.toggle('on', k === i)); }
function startTour() {
  mode = 'tour'; tt = 0; paused = false; chapter = -1; document.body.classList.add('touring'); tourEl.hidden = false; playBtn.textContent = 'Pause'; size();
  document.documentElement.requestFullscreen?.().catch(() => {});
}
function endTour() {
  mode = 'hero'; document.body.classList.remove('touring'); tourEl.hidden = true; grade.uniforms.lb.value = 0; size();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  $('estate').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
}
$('welcome').addEventListener('click', startTour);
$('replay')?.addEventListener('click', () => { scrollTo({ top: 0 }); startTour(); });
$('texit').addEventListener('click', endTour);
playBtn.addEventListener('click', () => { paused = !paused; playBtn.textContent = paused ? 'Play' : 'Pause'; });
chapEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tt = CHAPTERS[+b.dataset.i][0] + 0.01; });
addEventListener('keydown', e => { if (mode !== 'tour') return; if (e.key === 'Escape') endTour(); if (e.key === ' ') { e.preventDefault(); playBtn.click(); } if (e.key === 'ArrowRight') tt = Math.min(DUR, tt + 8); if (e.key === 'ArrowLeft') tt = Math.max(0, tt - 8); });
document.addEventListener('fullscreenchange', () => size());
new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe($('top'));

let slow = 0, frames = 0;
function frame(now) {
  if (window.vedaraNo3D) return;
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (mode === 'sheet') return;
  if (!visible && mode !== 'tour') return;
  if (document.hidden) return;
  if (!paused || mode !== 'tour') clock += dt * (still && mode === 'hero' ? 0.25 : 1);
  if (mode === 'tour') {
    if (!paused) tt += dt;
    if (tt >= DUR) { endTour(); return; }
    tourCam(tt); grade.uniforms.fade.value = dip;
    let ci = 0; for (let i = 0; i < CHAPTERS.length; i++) if (tt >= CHAPTERS[i][0]) ci = i; setChapter(ci);
    prog.style.width = (tt / DUR * 100).toFixed(2) + '%';
    grade.uniforms.lb.value = camera.aspect > 1.5 ? Math.max(0, (1 - camera.aspect / 2.1) / 2) * Math.min(1, tt / 2) : 0;
  } else { heroCam(clock); grade.uniforms.fade.value = 0; }
  fillK += ((inside(camera.position) ? 1 : 0) - fillK) * Math.min(1, dt * 2.5);
  fill.intensity = 20 * fillK;
  world.people.update(clock, dt);
  for (const f of world.anim) f(clock, dt);
  FW.update(clock, dt, mode === 'hero' || (mode === 'tour' && tt > DUR - 30 * SP));
  grade.uniforms.time.value = clock;
  composer.render(dt);
  if (!window._st) { window._st = 1; console.log('[load] frame', renderer.info.render.calls, 'calls', (renderer.info.render.triangles / 1e6).toFixed(2) + 'M tris'); }
  // keep phones smooth: drop resolution when frames run long
  frames++; if (dt > 0.03) slow++;
  if (frames >= 90) { if (slow > 45 && pr > 0.8) { pr = Math.max(0.75, pr - 0.15); size(); } frames = slow = 0; }
}
requestAnimationFrame(frame);

// test aid: ?sheet=t1,t2,… renders those film moments into one grid for review
if (qs.get('sheet')) {
  const ts = qs.get('sheet').split(',').map(Number), cols = 3, tw = Math.floor(innerWidth / cols), th = Math.round(tw * 9 / 16);
  const box = document.createElement('div'); box.style.cssText = `position:fixed;inset:0;z-index:99;background:#000;display:grid;grid-template-columns:repeat(${cols},${tw}px);align-content:start;font:12px sans-serif;color:#fff`;
  document.body.append(box); mode = 'sheet';
  pr = 1; renderer.setPixelRatio(1); renderer.setSize(tw * 2, th * 2, false); composer.setPixelRatio(1); composer.setSize(tw * 2, th * 2);
  camera.aspect = 16 / 9; camera.fov = 42; camera.updateProjectionMatrix(); grade.uniforms.lb.value = 0;
  for (const t of ts) {
    tourCam(t); fill.intensity = inside(camera.position) ? 20 : 0; world.people.update(t, 0); for (const f of world.anim) f(t, 0.016); FW.update(t, 0.016, t > DUR - 30 * SP);
    composer.render(0.016);
    const c2 = document.createElement('canvas'); c2.width = tw; c2.height = th; c2.getContext('2d').drawImage(canvas, 0, 0, tw, th);
    const d = document.createElement('div'); d.style.position = 'relative'; d.append(c2); const l = document.createElement('b'); l.textContent = 't=' + t; l.style.cssText = 'position:absolute;left:4px;top:2px;background:#000a;padding:1px 4px'; d.append(l); box.append(d);
  }
}
}
