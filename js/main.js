import * as THREE from '../vendor/three.module.min.js';
import { dustDetail, rng, canvasTex } from './tex.js';
import { DustField, FlapPool, FurnitureSheet, TEXEL } from './dust.js';
import { Vacuum } from './vacuum.js';
import { Sound } from './audio.js';
import { Input } from './input.js';
import * as store from './save.js';
import { Guide } from './guide.js';
import attic from './scenes/attic.js';
import garage from './scenes/garage.js';
import warehouse from './scenes/warehouse.js';
import factory from './scenes/factory.js';
import classroom from './scenes/classroom.js';
import library from './scenes/library.js';
import cinema from './scenes/cinema.js';
import station from './scenes/station.js';
import laundry from './scenes/laundry.js';
import bakery from './scenes/bakery.js';
import barber from './scenes/barber.js';
import greenhouse from './scenes/greenhouse.js';
import clocks from './scenes/clocks.js';
import arcade from './scenes/arcade.js';
import pharmacy from './scenes/pharmacy.js';
import dance from './scenes/dance.js';
import photo from './scenes/photo.js';
import ship from './scenes/ship.js';
import observatory from './scenes/observatory.js';

const $ = (id) => document.getElementById(id);
const SCENES = [attic, garage, warehouse, factory, classroom, library, cinema, station, laundry, bakery, barber, greenhouse, clocks, arcade, pharmacy, dance, photo, ship, observatory];
const REACH = 2.9,            // 約等於管口前方 2 公尺
  EYE = 1.6, SPEED = 1.5, BRICK_AREA = 5.5;

const TEST = location.hash.startsWith('#test');
const fail = (t) => { $('loading').hidden = false; $('loadName').textContent = t; };
const canvas = $('view'), input = new Input(canvas), sound = new Sound(), guide = new Guide(input);
const mobile = input.touch;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance', preserveDrawingBuffer: TEST }); } catch (e) { fail('這個瀏覽器無法顯示 3D 畫面，請更新瀏覽器，或開啟硬體加速後再試。'); throw e; }
let ratio = Math.min(devicePixelRatio, mobile ? 1.25 : 1.5);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const camera = new THREE.PerspectiveCamera(75, 1, 0.04, 40);
const detail = dustDetail(mobile ? 256 : 512);
detail.repeat.setScalar(1);

let S = null;              // 目前場景的所有狀態
let state = 'title';       // title | play | paused | sweep | rise | lapse | done
const pl = { x: 0, z: 0, yaw: 0, pitch: 0, eye: EYE, vx: 0, vz: 0, sx: 0, sz: 0 };

function loadScene(def) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x161617);
  scene.environmentIntensity = 0.55;
  const b = def.build(scene, { mobile }); scene.environment = makeEnv(b.env);
  const field = new DustField(scene, { w: def.W, d: def.D, height: def.dust, blocked: (x, z) => b.world.blocked(x, z), bumps: def.items, steps: mobile ? 13 : 22, detail, start: def.start });
  const shared = { uMouth: { value: new THREE.Vector3() }, uAxis: { value: new THREE.Vector3(0, 1, 0) }, uDetail: { value: detail }, uTime: field.uniforms.uTime };
  addFloor(scene, def, b, field);
  const pool = new FlapPool(scene, shared, mobile ? 9 : 16, mobile ? 5 : 8, mobile ? 10 : 14);
  const sheets = new Map(); 
  for (const f of b.world.furniture) if (f.dusty) sheets.set(f, new FurnitureSheet(scene, shared, f, mobile ? 6 : 10, mobile ? 24 : 40));
  const vac = new Vacuum(scene, shared, { mobile });
  S = { def, scene, ...b, field, pool, sheets, vac, bits: new Bits(scene, shared, mobile ? 40 : 110), motes: addMotes(scene, b), bricks: [], bag: 0, load: 0, last: null, dwell: 0, found: new Set(), order: [], queue: [], finished: false, read: new Set(), torn: 0, got: new Set(), best: store.load()[def.id]?.best || 0, checkT: 0, patchClean: 0, near: null };
  pool.onArrive = (f) => arrive(f.area);
  Object.assign(pl, { x: def.start.x, z: def.start.z, yaw: def.start.yaw, pitch: def.start.pitch, sx: def.start.x, sz: def.start.z, vx: 0, vz: 0, eye: EYE });
  vac.place(def.canister.x, def.canister.z, 0.75);
  S.light(0, 0); renderer.shadowMap.needsUpdate = true;
  view(); vac.update(0.016, camera, pl, { on: false, load: 0, aim: null, aspect: camera.aspect }, S.world, field); hud();
}

let envRT = null;         // 只留目前這一關的反射貼圖
function makeEnv({ wall = 0x55504a, floor = 0x8a7a68 } = {}) {
  const s = new THREE.Scene(), m = (c, i = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide });
  s.add(new THREE.Mesh(new THREE.BoxGeometry(6, 3.4, 8), m(wall)));
  const q = (w, h, x, y, z, i, lx, ly, lz, c = 0xffffff) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m(c, i)); p.position.set(x, y, z); p.lookAt(lx, ly, lz); s.add(p); };
  q(6, 8, 0, -1.5, 0, 0.35, 0, 0, 0.01, floor); q(1.8, 1.4, 1.6, 1.55, -0.4, 14, 0, 0, 0, 0xfff1d8); q(1, 1.3, 0, 0.3, -3.8, 8, 0, 0, 0, 0xdfeaf5); q(0.35, 2.2, -2.9, 0.2, 1.4, 4, 0, 0, 0); q(0.25, 2.2, 2.9, 0.2, 1.8, 3, 0, 0, 0);
  const p = new THREE.PMREMGenerator(renderer); envRT?.dispose(); envRT = p.fromScene(s, 0.02); p.dispose(); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); return envRT.texture;
}

function addFloor(scene, def, b, field) {
  const f = { roughness: 0.5, metalness: 0, gloss: 1, grain: 0, ...b.floorMat };
  const m = new THREE.MeshStandardMaterial({ map: b.floorT, roughness: f.roughness, metalness: f.metalness, envMapIntensity: 0.25 });
  const U = { uField: field.uniforms.uField, uRoom: field.uniforms.uRoom, uDetail: { value: detail }, wc: { value: b.windows.map((w) => w.c) }, wu: { value: b.windows.map((w) => w.u) }, wv: { value: b.windows.map((w) => w.v) }, wk: { value: b.windows.map((w) => w.col) }, uGloss: { value: 1 }, uGrain: { value: f.grain } };
  S_gloss = f.gloss;
  S_floor = U;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = 'varying vec3 vFW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = `#define NW ${b.windows.length}\nvarying vec3 vFW; uniform sampler2D uField,uDetail; uniform vec2 uRoom; uniform vec3 wc[NW],wu[NW],wv[NW],wk[NW]; uniform float uGloss,uGrain;
      float fd(vec2 o){ return texture2D(uField,(vFW.xz+o)/uRoom+.5).r; }
      ` + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        float occ=(fd(vec2(.04,0.))+fd(vec2(-.04,0.))+fd(vec2(0.,.04))+fd(vec2(0.,-.04)))*.17+(fd(vec2(.1,.03))+fd(vec2(-.1,-.03))+fd(vec2(-.03,.1))+fd(vec2(.03,-.1)))*.08;
        diffuseColor.rgb*=1.-.85*min(1.,occ); diffuseColor.rgb*=1.+uGrain*.4*(texture2D(uDetail,vFW.xz*vec2(.6,3.7)).r-.5);`)
      .replace('#include <emissivemap_fragment>', `
        vec3 fV=normalize(vFW-cameraPosition); vec4 fd4=texture2D(uDetail,vec2(vFW.x*3.1,vFW.z*.35));
        vec3 fR=normalize(vec3(fV.x+(fd4.r-.5)*.035,-fV.y,fV.z+(fd4.a-.5)*.03)); float fr=.10+.62*pow(1.-max(-fV.y,0.),3.);
        for(int i=0;i<NW;i++){ vec3 n=cross(wu[i],wv[i]); float t=dot(wc[i]-vFW,n)/dot(fR,n); if(t<=0.) continue; vec3 q=vFW+fR*t-wc[i];
          vec2 a=vec2(dot(q,wu[i])/dot(wu[i],wu[i]),dot(q,wv[i])/dot(wv[i],wv[i])); vec2 bl=.05+t*.055/vec2(length(wu[i]),length(wv[i]));
          vec2 e=1.-smoothstep(1.-bl,1.+bl,abs(a)); totalEmissiveRadiance+=wk[i]*e.x*e.y*fr*uGloss*(.75+.5*fd4.r)*(1.-min(1.,occ)); }`);
  };
  const q = new THREE.Mesh(new THREE.PlaneGeometry(def.W, def.D).rotateX(-Math.PI / 2), m); q.receiveShadow = true; scene.add(q);
}
let S_floor = null, S_gloss = 1;

function addMotes(scene, b) {
  const n = mobile ? 24 : 60, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), r = rng(6);
  for (let i = 0; i < n; i++) {
    const { q, dir } = b.beams[i % b.beams.length], a = q[0].clone().lerp(q[1], r()), c = a.add(q[3].clone().sub(q[0]).multiplyScalar(r())); c.addScaledVector(dir, (r() * (c.y - 0.25)) / -dir.y); p.set([c.x, c.y, c.z], i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe9c8, size: 0.012, map: canvasTex(32, 32, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 11, 0, 7); g.fill(); }), transparent: true, opacity: 0.4, depthWrite: false })); b.roof.add(m); return m;
}

// ── 少量碎屑 ──
class Bits {
  constructor(scene, shared, n) {
    this.n = n; this.i = 0; this.p = Array.from({ length: n }, () => ({ t: 1, d: 1, o: new THREE.Vector3(), s: 0 })); this.shared = shared;
    this.m = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshLambertMaterial({ color: 0x34322f }), n); this.m.frustumCulled = false;
    this.q = new THREE.Object3D(); this.q.scale.setScalar(0); this.q.updateMatrix(); for (let i = 0; i < n; i++) this.m.setMatrixAt(i, this.q.matrix); scene.add(this.m);
  }
  emit(x, y, z) { const b = this.p[this.i++ % this.n]; b.o.set(x, y, z); b.t = 0; b.d = 0.32 + Math.random() * 0.4; b.s = 0.003 + Math.random() * 0.0065; b.r = Math.random() * 6; }
  update(dt) {
    const M = this.shared.uMouth.value, A = this.shared.uAxis.value, c = new THREE.Vector3(), a = new THREE.Vector3(), e = new THREE.Vector3();
    this.p.forEach((b, i) => {
      if (b.t >= 1) return; b.t = Math.min(1, b.t + dt / b.d); const s = b.t * b.t;
      c.copy(M).addScaledVector(A, 0.42); c.x += Math.cos(b.r) * 0.13; c.y += Math.sin(b.r * 2) * 0.1; c.z += Math.sin(b.r) * 0.13; e.copy(M).addScaledVector(A, -0.1);
      a.copy(b.o); a.y += Math.sin(Math.min(1, b.t * 3) * 1.57) * 0.07; a.lerp(c, s); c.lerp(e, s); a.lerp(c, s);
      this.q.position.copy(a); this.q.rotation.set(b.r + b.t * 9, b.t * 7, 0); this.q.scale.setScalar(b.t >= 1 ? 0 : b.s); this.q.updateMatrix(); this.m.setMatrixAt(i, this.q.matrix);
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ── 灰塵磚 ──
let brickGeo, brickMat;
function spitBrick() {
  if (!brickGeo) {
    brickGeo = new THREE.BoxGeometry(0.27, 0.19, 0.23, 9, 7, 8); const p = brickGeo.attributes.position, h = (a, b, c) => { const q = Math.sin(a * 91.7 + b * 47.3 + c * 73.1) * 43758.5; return q - Math.floor(q); };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 - h(Math.round(x * 999), Math.round(y * 999), Math.round(z * 999)) * 0.055, e = [Math.abs(x) / 0.135, Math.abs(y) / 0.095, Math.abs(z) / 0.115].filter((q) => q > 0.98).length > 1 ? 0.955 : 1; p.setXYZ(i, x * n * e, y * n * e, z * n * e); }
    brickGeo.computeVertexNormals();
    brickMat = new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, (g) => {
      const r = rng(55); g.fillStyle = '#3d3b39'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '15,14,14' : '120,114,106'},${0.1 + r() * 0.2})`; g.fillRect(0, r() * 256, 256, 2 + r() * 9); }
      for (let i = 0; i < 900; i++) { const s = 40 + r() * 130; g.strokeStyle = `rgba(${s},${s - 3},${s - 7},.5)`; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.lineTo(x + r() * 18 - 9, y + r() * 6 - 3); g.stroke(); }
    }) });
  }
  const c = S.vac.can, a = c.rotation.y, m = new THREE.Mesh(brickGeo, brickMat); m.position.set(c.position.x - Math.sin(a) * 0.3, 0.3, c.position.z - Math.cos(a) * 0.3); m.rotation.y = a + (Math.random() - 0.5) * 0.7; m.receiveShadow = true; S.scene.add(m);
  S.bricks.push({ m, v: new THREE.Vector3(-Math.sin(a) * 0.9, 1.3, -Math.cos(a) * 0.9), w: (Math.random() - 0.5) * 4, live: true, hit: 0 });
}
function updateBricks(dt) {
  for (const b of S.bricks) {
    const p = b.m.position, dx = p.x - pl.x, dz = p.z - pl.z, d = Math.hypot(dx, dz) || 1;
    if (d < 0.42 && p.y < 0.6) { p.x += (dx / d) * (0.42 - d); p.z += (dz / d) * (0.42 - d); S.world.slide(p, 0.16, 0.3); b.live = true; }   // 走過去會推開，不擋路
    if (!b.live) continue;
    b.v.y -= 9.8 * dt; p.addScaledVector(b.v, dt); b.m.rotation.y += b.w * dt; S.world.slide(p, 0.16, 0.3);
    const g = 0.095 + S.field.heightAt(p.x, p.z) * 0.5;
    if (p.y < g) {
      p.y = g; if (b.hit++ === 0) sound.thud();
      if (b.v.y < -0.8) { b.v.y *= -0.22; b.v.x *= 0.5; b.v.z *= 0.5; b.w *= 0.4; } else { b.v.set(b.v.x * 0.7, 0, b.v.z * 0.7); b.w *= 0.6; if (g < 0.1 && Math.hypot(b.v.x, b.v.z) < 0.02) b.live = false; }
    }
  }
}

function arrive(area) {
  S.bag += area; if (area > 0.05) { S.vac.bulge(area); sound.puff(area / 0.4); }
  const need = S.def.brick || BRICK_AREA;
  if (S.bag >= need) { S.bag -= need; spitBrick(); guide.tip('brick', '桶子滿了', '主機會自己吐出壓實的灰塵磚，留著當戰利品'); }
}

// ── 吸 ──
const tmp = [];
function stamp(ax, az, bx, bz) {
  const f = S.field, list = f.clear(ax, az, bx, bz, S.def.radius, tmp);
  if (!list.length) return 0;
  S.pool.spawn(f, list); const area = list.length * TEXEL * TEXEL; S.load = Math.min(1, S.load + area * 3.2);
  if (area > 0.03) sound.rip(area / 0.35);
  const n = Math.min(mobile ? 4 : 9, Math.ceil(area * 40));
  for (let i = 0; i < n; i++) { const k = list[(Math.random() * list.length) | 0]; S.bits.emit(((k % f.nx) + 0.5) * TEXEL - f.w / 2, 0.05, (((k / f.nx) | 0) + 0.5) * TEXEL - f.d / 2); }
  return area;
}

function findAim() {
  const o = camera.position, d = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), h = S.world.ray(o, d);
  const aim = { x: h.x, y: h.y, z: h.z, floor: null, furn: null };
  const hd = Math.hypot(h.x - o.x, h.z - o.z);
  if (h.type === 'furniture' && h.t < REACH + 0.2) aim.furn = h.furn;
  if (h.type === 'floor' ? hd < REACH + 0.5 : h.type && h.y < 0.55 && hd < REACH) {
    const k = Math.min(1, REACH / (hd || 1)); aim.floor = { x: o.x + (h.x - o.x) * k, z: o.z + (h.z - o.z) * k };
  }
  return aim;
}

function suck(dt, on, aim) {
  const u = S.field.uniforms.uSuck.value; let tgt = 0;
  if (on && aim.furn) { const sh = S.sheets.get(aim.furn); if (sh?.tear()) { S.torn++; sh.at = S.field.cleared; S.load = 1; sound.rip(1.2); } }
  if (on && aim.floor) {
    const p = aim.floor; tgt = 1; S.dwell += dt;
    S.vac.awake = true;
    if (!S.last) { stamp(p.x, p.z, p.x, p.z); S.last = { ...p }; S.dwell = 0; }
    else {
      const d = Math.hypot(p.x - S.last.x, p.z - S.last.z);
      if (d > S.def.radius * 0.37 || (S.dwell > 0.11 && d > 0.012)) {
        const n = Math.ceil(d / 0.4), a = S.last;                 // 甩動視角時沿路徑補滿
        for (let i = 0; i < n; i++) stamp(a.x + ((p.x - a.x) * i) / n, a.z + ((p.z - a.z) * i) / n, a.x + ((p.x - a.x) * (i + 1)) / n, a.z + ((p.z - a.z) * (i + 1)) / n);
        S.last = { ...p }; S.dwell = 0;
      }
    }
    u.x = p.x; u.y = p.z;
  } else { S.last = null; S.dwell = 0; }
  u.z = S.def.radius + 0.05; u.w += (tgt - u.w) * (1 - Math.exp(-dt * 12));
}

function checkFound() {
  for (const it of S.items) if (!S.found.has(it.id) && S.field.clearedAround(it.x, it.z, 0.14) > 0.75) {
    S.found.add(it.id); sound.found(); const old = store.load()[S.def.id]?.found; store.save(S.def.id, { found: [...new Set([...(Array.isArray(old) ? old : []), ...S.found])] });
  }
  S.patchClean = S.field.clearedAround(S.patch.x, S.patch.z, 0.6);
  let near = null, bd = 1.35; for (const it of S.items) if (S.found.has(it.id)) { const d = Math.hypot(it.x - pl.x, it.z - pl.z); if (d < bd) { bd = d; near = it; } }
  if (near && state === 'play') S.read.add(near.id);
  award();
  if (near !== S.near) { S.near = near; $('note').classList.toggle('show', !!near && state !== 'title'); if (near) { $('noteName').textContent = near.name; $('noteText').textContent = near.text; } }
}

// ── 目標與星級：三件事各一顆星，拿到就保留 ──
const tornNeed = () => Math.ceil(S.sheets.size * 0.8);
const goals = () => [
  { key: 'done', text: '地板清到 97%', now: `${pctNow()}%`, ok: S.finished },
  { key: 'read', text: '走近看過 5 個物件', now: `${S.read.size} / ${S.items.length}`, ok: S.read.size >= S.items.length },
  { key: 'furn', text: '親手扯掉家具灰塵', now: `${Math.min(S.torn, tornNeed())} / ${tornNeed()}`, ok: S.torn >= tornNeed() },
];
const saved = (id) => { const d = store.load()[id]; return d && typeof d === 'object' ? d : {}; };
function award() {
  for (const g of goals()) if (g.ok && !S.got.has(g.key)) {
    const had = saved(S.def.id)[g.key]; S.got.add(g.key); store.save(S.def.id, { [g.key]: true });
    if (g.key !== 'done' && !had) guide.queue.push({ title: '拿到一顆星', text: [g.text] });
  }
}
function starRow(n) { const e = document.createElement('span'); e.className = 'stars'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', `三顆星中的 ${n} 顆`); for (let i = 0; i < 3; i++) { const s = document.createElement('i'); s.textContent = '★'; if (i < n) s.className = 'on'; e.append(s); } return e; }
const starCount = (d) => ['done', 'read', 'furn'].filter((k) => d[k]).length;

// ── 過關 ──
function beginSweep() {
  state = 'sweep'; S.finished = true; S.sweepT = 0;
  S.queue = S.field.leftovers().sort(() => Math.random() - 0.5).map((l) => ({ l }));
  for (const [, s] of S.sheets) if (!s.gone && s.t < 0) S.queue.push({ s });
  store.save(S.def.id, { done: true });
}
function updateSweep(dt) {
  S.sweepT += dt; const every = Math.max(0.03, Math.min(0.09, 2.2 / (S.queue.length + 1)));
  S.qt = (S.qt || 0) + dt;
  while (S.qt > every && S.queue.length) {
    S.qt -= every; const q = S.queue.pop();
    if (q.s) { q.s.at = S.field.cleared; q.s.tear(); S.load = 1; }
    else { S.field._remove(q.l); S.pool.spawn(S.field, q.l, 0.55); S.load = Math.min(1, S.load + 0.25); }
  }
  if (!S.queue.length && S.pool.items.every((f) => f.t < 0) && [...S.sheets.values()].every((s) => s.gone)) {
    S.qt = (S.qe = (S.qe || 0) + dt) > 0.7 ? 0 : S.qt; if (S.qe > 0.7) { S.qe = 0; beginRise(); }
  } else S.qe = 0;
}
function beginRise() {
  state = 'rise'; S.anim = 0; input.active = false; input.unlock(); input.release(); checkFound();
  S.from = { p: camera.position.clone(), q: camera.quaternion.clone() }; $('ui').classList.add('cine'); guide.suspend(); $('note').classList.remove('show');
}
function overhead() {
  const a = camera.aspect, t = Math.tan((75 * Math.PI) / 360), m = 0.35, long = Math.max(S.def.W, S.def.D) / 2 + m, short = Math.min(S.def.W, S.def.D) / 2 + m, wide = a > 1 && !S.def.north;
  const h = Math.max((wide ? long : short) / (t * a), (wide ? short : long) / t) + 0.9, c = new THREE.PerspectiveCamera(); c.position.set(0, h, 0);
  c.up.set(wide ? -1 : 0, 0, wide ? 0 : -1); c.lookAt(0, 0, 0); return c;
}
function updateCine(dt) {
  S.anim += dt; const o = overhead();
  if (state === 'rise') {
    const k = Math.min(1, S.anim / 2.4), e = k * k * (3 - 2 * k);
    camera.position.lerpVectors(S.from.p, o.position, e); camera.quaternion.slerpQuaternions(S.from.q, o.quaternion, e);
    const inRoof = camera.position.y < S.world.roofAt(camera.position.x, camera.position.z) - 0.35; S.roof.visible = inRoof; S.vac.group.visible = k < 0.12;
    if (k >= 1) { state = 'lapse'; S.anim = -0.5; }
    return;
  }
  camera.position.copy(o.position); camera.quaternion.copy(o.quaternion);
  if (state === 'lapse') {
    const p = Math.max(0, Math.min(1, S.anim / 5)), n = S.field.cleared * p; S.field.replay(p); S.shown = p;
    for (const [, s] of S.sheets) s.show(p < 1 && s.at >= n);
    S.bricks.forEach((b, i) => (b.m.visible = p >= (i + 1) / (S.bricks.length + 1)));
    if (S.anim > 6) { state = 'done'; S.shown = 1; $('done').hidden = false; $('doneName').textContent = S.def.name; const d = saved(S.def.id), miss = goals().filter((g) => !d[g.key]); $('doneStars').replaceChildren(starRow(starCount(d))); $('doneFound').textContent = miss.length ? `還差：${miss.map((g) => g.text).join('、')}` : '三顆星全拿到了'; const nx = SCENES[SCENES.indexOf(S.def) + 1]; $('next').textContent = nx ? `下一個：${nx.name}` : '回主選單'; }
  }
}
function stay() {
  $('done').hidden = true; $('ui').classList.remove('cine'); S.roof.visible = S.vac.group.visible = true; S.near = null; state = 'play'; input.active = true; input.lock();
}

// ── 主迴圈 ──
function view() {
  camera.position.set(pl.x, pl.eye, pl.z); camera.rotation.set(pl.pitch, pl.yaw, 0, 'YXZ'); camera.updateMatrixWorld();
}
function movePlayer(dt) {
  if (!operated) { looked += Math.abs(input.dx) + Math.abs(input.dy); if (looked > 0.35 || input.suck || input.axis().some(Boolean)) { operated = true; $('ctl').classList.remove('show'); } }
  pl.yaw -= input.dx; pl.pitch = Math.max(-1.45, Math.min(1.2, pl.pitch - input.dy)); input.dx = input.dy = 0;
  const [ax, ay] = input.axis(), s = Math.sin(pl.yaw), c = Math.cos(pl.yaw), k = 1 - Math.exp(-dt * 11);
  pl.vx += ((ax * c + ay * s) * SPEED - pl.vx) * k; pl.vz += ((-ax * s + ay * c) * SPEED - pl.vz) * k;
  pl.x += pl.vx * dt; pl.z += pl.vz * dt; S.world.slide(pl, 0.27, 1.7);
  pl.eye += (Math.min(EYE, S.world.roofAt(Math.min(S.def.W / 2, Math.abs(pl.x) + 0.12), pl.z) - 0.14) - pl.eye) * (1 - Math.exp(-dt * 7));
}

function tick(dt) {
  const U = S.field.uniforms; U.uTime.value += dt;
  const live = state === 'play' || state === 'sweep';
  let on = false;
  if (live) {
    movePlayer(dt); view(); const aim = findAim(); on = input.suck || state === 'sweep';
    S.vac.update(dt, camera, pl, { on, load: S.load, aim, aspect: camera.aspect }, S.world, S.field);
    if (state === 'play') suck(dt, input.suck, aim); else { updateSweep(dt); U.uSuck.value.w *= 0.8; }
    $('dot').classList.toggle('far', !aim.floor && !aim.furn);
    if ((S.checkT += dt) > 0.15) { S.checkT = 0; checkFound(); hud(); }
    if (state === 'play' && !S.finished && S.field.ratio >= 0.97) beginSweep();
    if (S.field.ratio > 0.81 && !S.finished) guide.tip('hint', '快清完了', '剩下的灰塵會淡淡發亮，看看角落和家具底下');
    guide.update(dt, { S, pl });
  } else if (state === 'rise' || state === 'lapse' || state === 'done') updateCine(dt);
  else if (state === 'title') { view(); S.vac.update(dt, camera, pl, { on: false, load: 0, aim: findAim(), aspect: camera.aspect }, S.world, S.field); }
  if (state !== 'paused') {
    S.pool.update(dt); for (const [, s] of S.sheets) if (s.update(dt)) arrive(s.area);
    S.bits.update(dt); updateBricks(dt);
    S.load *= Math.exp(-dt * 3.4);
    const r = state === 'lapse' ? S.shown || 0 : S.finished && state !== 'sweep' ? 1 : S.field.ratio;
    S.k = S.k === undefined ? 0 : S.k + (r - S.k) * (1 - Math.exp(-dt * 4)); S.pk = (S.pk || 0) + ((state === 'lapse' ? r : S.patchClean) - (S.pk || 0)) * (1 - Math.exp(-dt * 4));
    S.light(S.k, S.pk); S_floor.uGloss.value = (0.8 + 0.5 * S.k) * S_gloss;
    const hint = live && S.field.ratio > 0.8 ? Math.min(1, (S.field.ratio - 0.8) / 0.06) * 0.05 : 0; U.uHint.value += (hint - U.uHint.value) * (1 - Math.exp(-dt * 2));
    S.motes.rotation.y = Math.sin(U.uTime.value * 0.05) * 0.03; S.motes.position.y = Math.sin(U.uTime.value * 0.11) * 0.05;
  }
  sound.update(dt, on, S.load);
}

let lastPct = '', operated = false, looked = 0;   // operated：第一次操作後收起底部操作提示
const pctNow = () => (S.finished ? 100 : Math.min(99, Math.floor(S.field.ratio * 100)));
function hud() {
  const p = pctNow(), t = p + '|' + S.found.size;
  if (t !== lastPct) { lastPct = t; if (p > S.best) { S.best = p; store.save(S.def.id, { best: p }); } $('pct').textContent = p; $('barFill').style.width = p + '%'; $('goal').textContent = S.finished ? '清乾淨了' : '目標 97%'; $('found').textContent = `${S.found.size} / ${S.items.length}`; }
}

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
let prev = 0, acc = 0, cnt = 0, slow = 0, prevRatio = 0, tuned = false;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - prev) / 1000; prev = now; const dt = Math.min(0.05, Math.max(0.001, raw));
  if (!window.__manual) tick(dt);
  if (state === 'title' && $('home').scrollTop > innerHeight) return;   // 正在看說明，後面的 3D 畫面不用畫
  if (!window.__manual || window.__draw) { renderer.render(S.scene, camera); window.__draw = false; }
  // 跑不動就降解析度
  if (tuned || now < 4000 || raw > 0.5 || document.visibilityState !== 'visible') return;
  acc += raw;
  if (++cnt < 50) return;
  const a = acc / cnt; acc = cnt = 0;
  if (slow && a > slow * 0.93) { ratio = prevRatio; tuned = true; resize(); return; }   // 降了也沒變快（例如省電模式鎖 30fps），還原畫質
  slow = 0;
  if (a > (mobile ? 0.031 : 0.021) && ratio > 0.62) { slow = a; prevRatio = ratio; ratio = Math.max(0.6, ratio * 0.82); resize(); }
}

// ── 介面 ──
const icon = { on: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2"/>', off: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2"/>' };
function mute(v) { sound.mute(v); $('muteIcon').innerHTML = v ? icon.off : icon.on; $('mute').setAttribute('aria-label', v ? '開啟聲音' : '靜音'); }
function touchUI() { document.body.classList.add('touch'); }
function play() { sound.start(); $('home').hidden = true; $('pause').hidden = true; $('hud').hidden = false; if (!operated) { $('ctl').classList.add('show'); } state = S.finished && S.pausedFrom === 'sweep' ? 'sweep' : 'play'; input.active = true; input.lock(); if (S.def === attic) guide.begin(); else if (S.def.radius > 0.45) guide.tip('wide', '吸力加大', '這裡地方大，一次能扯起一公尺寬'); }
function pause() { if (state !== 'play' && state !== 'sweep') return; guide.suspend(); S.pausedFrom = state; state = 'paused'; input.active = false; input.unlock(); input.release(); fillGoals(); $('pause').hidden = false; $('pause').scrollTop = 0; }
function fillGoals() {
  $('panelTitle').textContent = `暫停：${S.def.name}`; $('toHome').lastChild.textContent = S.finished ? '灰塵會重新鋪好' : '進度先留著';
  $('goals').replaceChildren(...goals().map((g) => { const r = document.createElement('div'), t = document.createElement('span'), n = document.createElement('small'), i = document.createElement('i'); i.textContent = '★'; i.className = g.ok ? 'on' : ''; t.textContent = g.text; n.textContent = g.now; r.className = 'stars'; r.append(i, t, n); return r; }));
}
// 回主選單：清到一半的留著，按開始可以接著清；已經過關的就重新鋪好灰塵
function home() {
  if (S.finished) { reload(S.def); return; }
  showHome();
}
function showHome() {
  state = 'title'; S.pausedFrom = null; input.active = false; input.unlock(); input.release(); $('pause').hidden = $('done').hidden = $('hud').hidden = true; $('note').classList.remove('show'); S.near = null; fillScenes();
  const p = pctNow(); $('go').textContent = p ? `繼續：${S.def.name} ${p}%` : `按一下開始：${S.def.name}`; $('home').hidden = false; $('home').scrollTop = 0;
}
function fillScenes() {
  const d = store.load(); $('total').textContent = `目前 ${SCENES.reduce((n, s) => n + starCount(d[s.id] || {}), 0)} / ${SCENES.length * 3} 顆星。`; $('scenes').replaceChildren(...SCENES.map((s) => {
    const b = document.createElement('button'), a = document.createElement('span'), c = document.createElement('small'); a.textContent = s.name;
    const v = d[s.id] || {}; c.textContent = `最佳進度 ${v.done ? 100 : v.best || 0}%，發現 ${Array.isArray(v.found) ? v.found.length : 0} / 5`; a.append(c); b.append(a, starRow(starCount(v))); b.onclick = () => (s === S.def && !S.finished ? play() : restart(s)); return b;
  }));
}
// 先讓「場景名稱」畫出來，再做會卡一下的建場景
function restart(def) { input.lock(); reload(def, play); }
function reload(def, then = showHome) {
  $('loadName').textContent = def.name; $('loading').hidden = false; $('pause').hidden = true; $('done').hidden = true; input.active = false; state = 'paused'; $('home').hidden = true;
  setTimeout(() => { swap(def); then(); $('loading').hidden = true; }, 60);
}
function swap(def) {
  guide.suspend();
  const old = S.scene; old.traverse((o) => { if (o.isLight) o.dispose?.(); if (o.geometry && o.geometry !== brickGeo) o.geometry.dispose(); for (const m of [].concat(o.material || [])) if (m !== brickMat) { m.map?.dispose(); m.dispose(); } });
  for (const q of [...S.pool.items, ...S.sheets.values()]) q.u.uTex.value.dispose(); S.field.tex.dispose();
  $('done').hidden = true; $('ui').classList.remove('cine'); $('note').classList.remove('show'); lastPct = ''; loadScene(def);
}
addEventListener('resize', resize);
input.onTouchMode = touchUI; if (input.touch) touchUI(); input.onLockLost = pause;
$('title').addEventListener('click', play); $('resume').onclick = play; $('pauseBtn').onclick = pause;
// 另一根手指還按著搖桿時，瀏覽器不會送出 click，所以觸控一按下就暫停
$('pauseBtn').addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') pause(); });
$('stay').onclick = stay;
$('next').onclick = () => { const nx = SCENES[SCENES.indexOf(S.def) + 1]; if (nx) restart(nx); else home(); };
$('again').onclick = () => restart(S.def); $('toHome').onclick = home;
$('top').onclick = () => { $('home').scrollTop = 0; $('title').focus({ preventScroll: true }); };
$('more').onclick = (e) => { e.preventDefault(); $('levels').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
$('how').onclick = () => { $('help').hidden = false; $('pause').hidden = true; };
$('helpBack').onclick = () => { $('help').hidden = true; $('pause').hidden = false; };
$('mute').onclick = () => mute(!sound.muted);
addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat) mute(!sound.muted); if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sound.ctx?.suspend?.(); } else sound.ctx?.resume?.(); });
$('replay').onclick = () => { $('help').hidden = true; guide.i = -1; guide.begin(true); play(); };
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail('顯示卡暫時中斷，請重新整理頁面。'); });
mute(false); resize(); loadScene(SCENES.find((s) => location.hash === '#test-' + s.id) || attic); showHome(); $('loading').hidden = true; requestAnimationFrame(frame);
if (TEST) window.__g = { guide, sound, get S() { return S; }, get state() { return state; }, pl, input, tick, camera, renderer, findAim, render: () => renderer.render(S.scene, camera), get ratio() { return ratio; } };
