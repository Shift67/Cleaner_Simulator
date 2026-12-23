// 地下車庫 6x7 公尺
import * as THREE from '../../vendor/three.module.min.js';
import { Kit, V3, concreteTex } from '../kit.js';
import { canvasTex, tileNoise } from '../tex.js';

const W = 6, D = 7, H = 2.65;
export default {
  id: 'garage', name: '地下車庫', W, D, radius: 0.35, dust: 0.08,
  start: { x: 1.05, z: 2.75, yaw: 0.12, pitch: -0.45 }, canister: { x: 0.0, z: 1.55 },
  items: [
    { id: 'key', name: '車鑰匙', text: '鑰匙圈是一枚小海螺，湊近還聽得到一點聲音。', x: 0.55, z: 1.0, r: 0.18, h: 0.045 },
    { id: 'map', name: '摺了又摺的地圖', text: '往海邊的路描過很多次，最後一條只畫了一半。', x: 1.55, z: -0.75, r: 0.24, h: 0.045 },
    { id: 'tape', name: '手寫卡帶', text: 'A 面寫「去程」，已經磨花了。B 面寫「回程」，還很新。', x: -1.35, z: 2.1, r: 0.18, h: 0.045 },
    { id: 'photo', name: '拍立得', text: '三個人站在車子前面，背面寫著：「明年換你開。」', x: -2.62, z: -1.6, r: 0.18, h: 0.045 },
    { id: 'pail', name: '小水桶', text: '桶底還有一把沙，沙裡插著一支冰棒棍。', x: 0.7, z: -2.35, r: 0.2, h: 0.085 },
  ],
  build,
};

function build(scene, { mobile }) {
  const k = new Kit(scene, { W, D, H, mobile }), { m, L, root, roof, world } = k;
  k.window('x+', -1.55, 0.95, 1.86, 2.4, { sun: true, nu: 4, nv: 1, col: [1.2, 1.08, 0.86], sky: 0xfff4de });
  const wall = L({ map: concreteTex([176, 172, 164], 4, { band: '#4c5a60' }) });
  k.walls(wall, { su: 0.42, sv: 1 / H, ceil: L({ map: concreteTex([128, 125, 120], 8, { joints: true }) }) });
  for (const z of [-2.2, 0.1, 2.4]) k.box(roof, W, 0.22, 0.26, L({ color: 0x86837d }), 0, H - 0.11, z);
  k.pipe(roof, [[-2.8, 2.3, 3.4], [-2.8, 2.3, -3.3], [2.9, 2.3, -3.3]], 0.045, m.steel); k.pipe(roof, [[-2.62, 2.36, 3.4], [-2.62, 2.36, -3.1], [2.9, 2.36, -3.1]], 0.028, m.rust);
  const tubeM = new THREE.MeshBasicMaterial({ color: 0xeaf2f4, toneMapped: false });
  for (const z of [-1.05, 1.25]) { k.box(roof, 0.16, 0.05, 1.3, m.steel, 0.4, 2.36, z); const t = k.cyl(roof, 0.018, 0.018, 1.2, tubeM, 0.4, 2.32, z, 10); t.rotation.x = Math.PI / 2; t.castShadow = false; }
  // 捲門
  const slat = canvasTex(64, 256, (g) => { for (let y = 0; y < 256; y++) { const v = 118 + 52 * Math.sin((y / 256) * Math.PI * 2 * 4); g.fillStyle = `rgb(${v | 0},${v + 3 | 0},${v + 5 | 0})`; g.fillRect(0, y, 64, 1); } }); slat.wrapS = slat.wrapT = THREE.RepeatWrapping; slat.repeat.set(1, 5);
  k.box(root, 3, 2.15, 0.05, L({ map: slat }), -0.9, 1.08, D / 2 - 0.02); for (const x of [-2.44, 0.64]) k.box(root, 0.09, 2.2, 0.1, m.dark, x, 1.1, D / 2 - 0.04); k.box(root, 3.2, 0.24, 0.24, m.dark, -0.9, 2.28, D / 2 - 0.12);

  // ── 蓋布的舊車 ──
  const hw = 0.89, hl = 2.12, cx = -1.28, cz = -0.95, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const pow = (t, n) => Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(t)), n)), 1 / n);
  const top = (x, z) => {
    if (Math.abs(x) >= hw || Math.abs(z) >= hl) return -1;
    const body = (0.86 + 0.07 * ss(0.6, 2, -z) - 0.09 * ss(0.8, 2.1, z)) * pow(x / hw, 7) * pow(z / hl, 9);
    const cab = 1.42 * (1 - ss(0.35, 1.05, z)) * (1 - ss(1.0, 1.65, -z)) * pow(x / (hw * 0.86), 5);
    const a = 0.05; return Math.log(Math.exp(body / a) + Math.exp(cab / a)) * a;      // 平滑取最大
  };
  const cloth = L({ map: canvasTex(512, 512, (g) => {
    const a = tileNoise(512, 40, 3), b = tileNoise(512, 6, 5), im = g.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const v = 0.84 + a[i] * 0.14 + b[i] * 0.12 + ((i % 3) + ((i / 512 | 0) % 3)) * 0.012; im.data.set([154 * v, 148 * v, 132 * v, 255], i * 4); } g.putImageData(im, 0, 0);
    g.strokeStyle = 'rgba(70,64,54,.55)'; g.lineWidth = 2; for (const x of [170, 342]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  }), side: THREE.DoubleSide });
  const nu = 60, nv = 96, geo = new THREE.PlaneGeometry(1, 1, nu, nv), P = geo.attributes.position, e3 = (t) => Math.sign(t) * (1 - (1 - Math.abs(t)) ** 2.6);
  for (let i = 0; i < P.count; i++) {
    const u = P.getX(i) * 2, v = -P.getY(i) * 2, x = e3(u) * hw * 0.9995, z = e3(v) * hl * 0.9995; let y = Math.max(0.02, top(x, z)); const edge = Math.max(Math.abs(u), Math.abs(v)) > 0.999; if (edge) y = 0.015;
    const lo = 1 - ss(0.1, 0.85, y), f = (Math.sin(z * 11 + Math.sin(z * 3.1)) * 0.5 + Math.sin(x * 13 + 1) * 0.5) * 0.028 * lo, sx = Math.abs(u) > 0.75 ? Math.sign(u) : 0, sz = Math.abs(v) > 0.85 ? Math.sign(v) : 0;
    P.setXYZ(i, x + sx * (f + 0.05 * lo), y + 0.012 * Math.sin(x * 7 + z * 4.3) * (1 - lo), z + sz * (f + 0.05 * lo));
  }
  const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; geo.computeVertexNormals();
  for (let i = 0; i < P.count; i++) geo.attributes.normal.setXYZ(i, -geo.attributes.normal.getX(i), -geo.attributes.normal.getY(i), -geo.attributes.normal.getZ(i));
  if (geo.attributes.normal.getY((nv / 2) * (nu + 1) + nu / 2) < 0) for (let i = 0; i < P.count; i++) geo.attributes.normal.setXYZ(i, -geo.attributes.normal.getX(i), -geo.attributes.normal.getY(i), -geo.attributes.normal.getZ(i));
  else for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
  const car = k.put(cx, cz, 0, [[0, 0, hw * 2 + 0.06, hl * 2 + 0.06, 0, 0.8], [0, -0.32, hw * 1.66, 1.75, 0.8, 1.4]], (g) => {
    const c = k.mesh(g, geo, cloth); c.receiveShadow = true;
  });
  car.topAt = (x, z) => { const t = top(x - cx, z - cz); return t > 0.6 ? t : -1; };

  // 工作檯與工具牆
  k.put(1.75, -3.18, 0, [[0, 0, 2.1, 0.62, 0.84, 0.92], [0, 0, 1.95, 0.44, 0.5, 0.54, 1], ...[-1, 1].flatMap((a) => [-1, 1].map((b) => [a * 0.98, b * 0.25, 0.08, 0.08, 0, 0.84, 1])), [0.72, -0.05, 0.42, 0.26, 0.92, 1.12]], (g) => {
    k.box(g, 2.1, 0.07, 0.62, m.wood, 0, 0.885, 0); k.box(g, 1.95, 0.03, 0.44, m.wood, 0, 0.52, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(g, 0.08, 0.85, 0.08, m.dark, a * 0.98, 0.425, b * 0.25);
    k.box(g, 0.42, 0.16, 0.24, L({ color: 0x7c3a30 }), 0.72, 1.0, -0.05); k.box(g, 0.42, 0.03, 0.25, m.dark, 0.72, 1.09, -0.05); k.box(g, 0.2, 0.02, 0.02, m.steel, 0.72, 1.12, -0.05);
    k.box(g, 0.16, 0.13, 0.2, m.steel, -0.78, 0.985, 0.16); k.box(g, 0.05, 0.16, 0.2, m.steel, -0.78, 1.0, 0.32); k.rod(g, [-0.9, 0.98, 0.4], [-0.66, 0.98, 0.4], 0.009, m.steel);
    for (const [x, c] of [[-0.5, 0x59656b], [-0.32, 0x8b8062]]) k.cyl(g, 0.07, 0.07, 0.16, L({ color: c }), x, 0.615, 0.05);
  });
  const peg = canvasTex(256, 128, (g) => { g.fillStyle = '#6f665a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2f2a25'; for (let y = 4; y < 128; y += 8) for (let x = 4; x < 256; x += 8) g.fillRect(x, y, 2, 2); });
  k.box(root, 2.2, 1.0, 0.03, L({ map: peg }), 1.75, 1.66, -D / 2 + 0.03);
  const T = new THREE.Group(); T.position.set(1.75, 1.66, -D / 2 + 0.07); root.add(T);
  for (let i = 0; i < 6; i++) { const x = -0.95 + i * 0.12, l = 0.22 + i * 0.028; k.box(T, 0.024, l, 0.012, m.steel, x, 0.36 - l / 2, 0); const t = k.mesh(T, new THREE.TorusGeometry(0.022, 0.009, 6, 12, 4.6), m.steel, x, 0.37, 0); t.rotation.z = 0.9; k.mesh(T, new THREE.TorusGeometry(0.018, 0.008, 6, 14), m.steel, x, 0.35 - l, 0); }
  for (let i = 0; i < 5; i++) { const x = -0.12 + i * 0.09; k.cyl(T, 0.014, 0.017, 0.1, L({ color: [0x8b5a2e, 0x3f5562, 0x6d6a3a, 0x8b5a2e, 0x4a4a4c][i] }), x, 0.32, 0); k.cyl(T, 0.005, 0.005, 0.12 + i * 0.012, m.steel, x, 0.21, 0); }
  k.box(T, 0.04, 0.3, 0.025, m.wood, 0.5, 0.18, 0); k.box(T, 0.16, 0.05, 0.045, m.steel, 0.5, 0.35, 0); k.box(T, 0.42, 0.11, 0.004, m.steel, -0.55, -0.24, 0).rotation.z = 0.05; k.box(T, 0.11, 0.13, 0.03, m.wood, -0.28, -0.23, 0);
  const coil = k.mesh(T, new THREE.TorusGeometry(0.14, 0.02, 8, 28), m.rubber, 0.86, 0.2, 0.01); coil.scale.y = 1.15; k.mesh(T, new THREE.TorusGeometry(0.11, 0.018, 8, 28), m.rubber, 0.86, 0.2, 0.03);

  // 輪胎、油桶、鐵架
  k.put(2.6, 1.55, 0, k.round(0.33, 0, 0.62), (g) => { for (let i = 0; i < 3; i++) k.tyre(g, 0.33, 0.2, (i % 2) * 0.02, 0.105 + i * 0.205, (i % 3) * 0.012); });
  k.put(-2.58, 3.02, 0, k.round(0.33, 0, 0.41), (g) => { for (let i = 0; i < 2; i++) k.tyre(g, 0.33, 0.2, i * 0.03, 0.105 + i * 0.205, 0); });
  k.drum(2.64, 3.1, 0x4a5e66);
  k.put(2.72, -1.3, Math.PI / 2, [[0, 0, 1.3, 0.42, 0.52, 0.56, 1], [0, 0, 1.3, 0.42, 0.93, 0.97, 1], [0, 0, 1.3, 0.42, 1.42, 1.46], ...[-1, 1].flatMap((a) => [-1, 1].map((b) => [a * 0.63, b * 0.19, 0.04, 0.04, 0, 1.46, 1])), [-0.3, 0, 0.4, 0.3, 0.56, 0.84, 1], [0.3, 0, 0.3, 0.3, 0.97, 1.25, 1]], (g) => {
    for (const y of [0.54, 0.95, 1.44]) k.box(g, 1.3, 0.03, 0.42, m.steel, 0, y, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(g, 0.035, 1.46, 0.035, m.dark, a * 0.63, 0.73, b * 0.19);
    k.box(g, 0.4, 0.27, 0.3, m.carton, -0.3, 0.695, 0); k.box(g, 0.3, 0.27, 0.3, m.carton, 0.3, 1.1, 0); for (let i = 0; i < 3; i++) k.cyl(g, 0.06, 0.06, 0.17, L({ color: [0x59656b, 0x8b8062, 0x54483d][i] }), 0.12 + i * 0.16, 0.64, 0); k.cyl(g, 0.075, 0.075, 0.2, L({ color: 0x3f4a4f }), -0.3, 1.065, 0);
  });

  const light = k.lights([-0.6, -0.78, 0.13], { sun: 5.4, ground: 0x8d8f8e, sky: 0xd3dde0, fills: [[0.4, 2.1, 0.1, 0xdfeaee, 9]], lv: [0.36, 0.95, 1.6, 3.2, 2.0, 1.0], shaft: 0.024 });
  const items = k.items(this.items, {
    key(g) {
      const r = k.mesh(g, new THREE.TorusGeometry(0.026, 0.003, 8, 24), m.steel, 0, 0.005, 0); r.rotation.x = Math.PI / 2;
      const q = new THREE.Group(); q.position.set(0.03, 0.008, 0.02); q.rotation.y = -0.6; g.add(q); k.cyl(q, 0.021, 0.021, 0.008, m.black, 0.02, 0, 0, 18); k.box(q, 0.07, 0.004, 0.011, m.steel, 0.07, 0, 0); for (let i = 0; i < 4; i++) k.box(q, 0.006, 0.004, 0.006, m.steel, 0.07 + i * 0.01, 0, 0.007);
      const s = new THREE.Group(); s.position.set(-0.045, 0.02, 0); s.rotation.set(0, 0.7, 1.4); g.add(s); for (let i = 0; i < 6; i++) k.mesh(s, new THREE.SphereGeometry(0.021 - i * 0.0032, 14, 10), L({ color: i % 2 ? 0xd8b596 : 0xeedfc9 }), Math.sin(i) * 0.002, i * 0.011, 0).scale.y = 0.6;
    },
    map(g) {
      const t = canvasTex(384, 288, (c) => { c.fillStyle = '#e6dcc3'; c.fillRect(0, 0, 384, 288); c.fillStyle = '#9fb9bd'; c.beginPath(); c.moveTo(250, 0); c.bezierCurveTo(220, 90, 300, 150, 262, 288); c.lineTo(384, 288); c.lineTo(384, 0); c.fill(); c.strokeStyle = '#b8ab8c'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, i * 36); c.bezierCurveTo(90, i * 36 + 30, 150, i * 30, 236, i * 34); c.stroke(); } c.strokeStyle = '#a23c2c'; for (let i = 0; i < 6; i++) { c.lineWidth = 3; c.beginPath(); c.moveTo(34 + i, 246); c.bezierCurveTo(90, 180 + i * 5, 150, 190 - i * 4, 256, 96 + i * 2); c.stroke(); } c.strokeStyle = '#4c4a48'; c.setLineDash([7, 5]); c.beginPath(); c.moveTo(34, 250); c.lineTo(140, 222); c.stroke(); c.setLineDash([]); c.strokeStyle = 'rgba(90,80,60,.4)'; for (const x of [96, 192, 288]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 288); c.stroke(); } });
      const q = new THREE.PlaneGeometry(0.34, 0.25, 4, 1).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.006 + (Math.round(p.getX(i) / 0.085 + 2) % 2) * 0.022); const f = q.toNonIndexed(); f.computeVertexNormals(); k.mesh(g, f, L({ map: t, side: THREE.DoubleSide }));
    },
    tape(g) {
      const t = canvasTex(256, 160, (c) => { c.fillStyle = '#2c2d2f'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#e8dfc8'; c.fillRect(20, 16, 216, 96); c.fillStyle = '#b05a3c'; c.fillRect(20, 58, 216, 14); c.fillStyle = '#2c2d2f'; c.fillRect(70, 64, 116, 36); c.fillStyle = '#ddd'; for (const x of [92, 164]) { c.beginPath(); c.arc(x, 82, 12, 0, 7); c.fill(); } c.fillStyle = '#3a342c'; c.font = '700 28px serif'; c.fillText('去程', 34, 47); c.fillText('A', 206, 47); });
      const b = k.mesh(g, new THREE.BoxGeometry(0.11, 0.013, 0.07), [m.black, m.black, L({ map: t }), m.black, m.black, m.black], 0, 0.008, 0); b.rotation.y = 0.2; k.box(g, 0.115, 0.017, 0.074, L({ color: 0xb9c2c4 }), 0.1, 0.0095, 0.06, 0.7);
    },
    photo(g) {
      const t = canvasTex(176, 208, (c) => { c.fillStyle = '#f0ece2'; c.fillRect(0, 0, 176, 208); c.fillStyle = '#a7bfc4'; c.fillRect(12, 12, 152, 90); c.fillStyle = '#cdb88e'; c.fillRect(12, 100, 152, 60); c.fillStyle = '#5b7680'; c.fillRect(30, 76, 116, 44); c.fillRect(54, 56, 66, 26); c.fillStyle = '#33302c'; for (const [x, h] of [[58, 62], [88, 40], [112, 58]]) { c.fillRect(x - 8, 142 - h + 14, 16, h); c.beginPath(); c.arc(x, 142 - h + 7, 8, 0, 7); c.fill(); } });
      const q = new THREE.PlaneGeometry(0.1, 0.118, 1, 8).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.005 + p.getZ(i) ** 2 * 2.4); q.computeVertexNormals(); k.mesh(g, q, L({ map: t, side: THREE.DoubleSide }));
    },
    pail(g) {
      const c = L({ color: 0xb4513f, side: THREE.DoubleSide }), q = new THREE.Group(); g.add(q); k.mesh(q, new THREE.LatheGeometry([[0, 0], [0.042, 0], [0.056, 0.096], [0.061, 0.098], [0.061, 0.104], [0.055, 0.104]].map((p) => new THREE.Vector2(...p)), 28), c, 0, 0.002, 0);
      k.cyl(q, 0.05, 0.048, 0.01, L({ color: 0xd6bd8c }), 0, 0.066, 0, 24); const h = k.mesh(q, new THREE.TorusGeometry(0.06, 0.003, 6, 20, Math.PI), m.paper, 0, 0.1, 0); h.rotation.x = -1.35; k.box(q, 0.008, 0.06, 0.003, m.wood, 0.01, 0.098, 0.01).rotation.z = 0.25;
    },
  });
  const floorT = k.floor(mobile ? 192 : 256, (g, w, h, PX, r) => {
    const a = tileNoise(512, 7, 3), c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), im = q.createImageData(512, 512);
    for (let i = 0; i < 512 * 512; i++) { const v = 168 + a[i] * 15 + (r() - 0.5) * 5; im.data.set([v, v + 2, v + 2, 255], i * 4); } q.putImageData(im, 0, 0); g.fillStyle = g.createPattern(c, 'repeat'); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) { const v = r() < 0.5 ? 245 : 118 + r() * 50; g.fillStyle = `rgba(${v},${v},${v},.55)`; g.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1 + r() * 2.4); }
    g.strokeStyle = 'rgba(86,90,92,.45)'; g.lineWidth = 2; g.strokeRect(w / 2, -5, w, h * 0.5 + 5); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w / 2, h / 2); g.stroke();
  }, seaRoad);
  const res = k.result({ floorT, floorMat: { roughness: 0.6, gloss: 1.15, grain: 0.3 }, items, light, env: { wall: 0x6b6a66, floor: 0x77797a } });
  return res;
}

// 地板圖案：整片手繪地圖，一條路從家開到海邊
function seaRoad(g, w, h, PX, r) {
  const X = (x) => (x + W / 2) * PX, Y = (z) => (z + D / 2) * PX, blue = '#33667a', dk = '#3a3f44', sun = '#b9573b'; g.lineCap = g.lineJoin = 'round';
  const road = () => { g.beginPath(); g.moveTo(X(2.1), Y(2.75)); g.bezierCurveTo(X(0.2), Y(3.3), X(-0.5), Y(1.9), X(0.6), Y(1.55)); g.bezierCurveTo(X(2.4), Y(1.0), X(2.3), Y(-0.1), X(0.9), Y(-0.35)); g.bezierCurveTo(X(-0.2), Y(-0.6), X(0.0), Y(-1.6), X(1.1), Y(-1.95)); };
  g.strokeStyle = dk; g.lineWidth = 0.42 * PX; road(); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 0.34 * PX; road(); g.stroke(); g.globalCompositeOperation = 'source-over'; g.lineWidth = 0.028 * PX; g.setLineDash([0.13 * PX, 0.13 * PX]); road(); g.stroke(); g.setLineDash([]);
  g.strokeStyle = blue; for (let j = 0; j < 6; j++) { g.lineWidth = (0.075 - j * 0.007) * PX; g.beginPath(); for (let i = 0; i <= 90; i++) { const x = -3 + (i / 90) * 6; g.lineTo(X(x), Y(-2.2 - j * 0.23 + Math.sin(x * 5.2 + j * 1.7) * 0.075)); } g.stroke(); }
  g.fillStyle = g.strokeStyle = sun; g.beginPath(); g.arc(X(-1.55), Y(2.05), 0.42 * PX, 0, 7); g.fill(); g.lineWidth = 0.06 * PX; for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, q = i % 2 ? 0.68 : 0.8; g.beginPath(); g.moveTo(X(-1.55 + Math.cos(a) * 0.52), Y(2.05 + Math.sin(a) * 0.52)); g.lineTo(X(-1.55 + Math.cos(a) * q), Y(2.05 + Math.sin(a) * q)); g.stroke(); }
  // 家
  g.fillStyle = dk; const s = 0.24 * PX, hx = X(2.2), hy = Y(2.45); g.fillRect(hx - s, hy - s * 0.4, s * 2, s * 1.4); g.beginPath(); g.moveTo(hx - s * 1.35, hy - s * 0.35); g.lineTo(hx, hy - s * 1.5); g.lineTo(hx + s * 1.35, hy - s * 0.35); g.fill(); g.globalCompositeOperation = 'destination-out'; g.fillRect(hx - s * 0.25, hy + s * 0.25, s * 0.5, s * 0.8); g.globalCompositeOperation = 'source-over';
  // 海鷗與棕櫚
  g.strokeStyle = dk; g.lineWidth = 0.035 * PX; for (const [x, z, q] of [[0.2, 0.55, 0.2], [0.75, 0.3, 0.14], [2.35, -1.2, 0.18], [1.75, 0.55, 0.13]]) { g.beginPath(); g.arc(X(x - q / 2), Y(z), (q / 2) * PX, 3.3, 6.1); g.arc(X(x + q / 2), Y(z), (q / 2) * PX, 3.3, 6.1); g.stroke(); }
}
