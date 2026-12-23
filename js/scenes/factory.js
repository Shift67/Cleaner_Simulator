// 廢棄工廠 14x14 公尺
import * as THREE from '../../vendor/three.module.min.js';
import { Kit, brickTex, concreteTex } from '../kit.js';
import { canvasTex } from '../tex.js';

const W = 14, D = 14, H = 5.4;
export default {
  id: 'factory', name: '廢棄工廠', W, D, radius: 0.5, dust: 0.085, brick: 13, north: true,
  start: { x: 0.5, z: 5.7, yaw: 0.05, pitch: -0.52 }, canister: { x: -1.0, z: 3.8 },
  items: [
    { id: 'card', name: '打卡紙', text: '每天都是同一分鐘到。旁邊那一格也是。', x: 1.7, z: 3.3, r: 0.2, h: 0.045 },
    { id: 'glove', name: '一隻工作手套', text: '掌心補過兩次，兩次的線顏色不一樣。', x: -4.2, z: 3.9, r: 0.24, h: 0.055 },
    { id: 'box', name: '雙層便當盒', text: '蓋子上刻了兩個名字，第二個比較新。', x: 3.4, z: -5.7, r: 0.24, h: 0.085 },
    { id: 'whistle', name: '銅哨子', text: '下班用的。最後一次吹得特別長，全廠都聽見了。', x: -1.7, z: -2.7, r: 0.18, h: 0.055 },
    { id: 'ring', name: '小齒輪', text: '十二個齒，內圈磨得很圓很亮，剛好是一根手指的粗細。', x: 5.7, z: 1.2, r: 0.18, h: 0.045 },
  ],
  build,
};

function build(scene, { mobile }) {
  const k = new Kit(scene, { W, D, H, mobile }), { m, L, root, roof } = k;
  for (const x of [-4.5, 0, 4.5]) k.window('z-', x - 1.35, x + 1.35, 1.9, 4.5, { sun: true, nu: 4, nv: 5, col: [1.12, 1.03, 0.86], sky: 0xfff4de });
  k.window('x+', 1.2, 4.2, 2.9, 4.4, { nu: 4, nv: 3 });
  k.walls(L({ map: brickTex([150, 104, 84], 4) }), { su: 0.5, sv: 0.5, ceil: L({ map: concreteTex([98, 96, 92], 8, { joints: true }) }), base: L({ color: 0x4d4a47 }) });
  const iron = L({ color: 0x474d50 }), grn = L({ color: 0x5f7268 }), grn2 = L({ color: 0x4c5c54 }), grey = L({ color: 0x8a8f8e });
  for (const z of [-3.5, 0, 3.5]) { k.box(roof, W, 0.34, 0.09, iron, 0, H - 0.2, z); for (const y of [H - 0.04, H - 0.37]) k.box(roof, W, 0.04, 0.24, iron, 0, y, z); }
  // 管線
  k.pipe(root, [[-6.8, 3.4, 6.7], [-6.8, 3.4, -6.75], [-6.3, 3.4, -6.75], [-6.3, 0.15, -6.75]], 0.1, grey); k.pipe(root, [[6.8, 0.2, -5.4], [6.8, 2.4, -5.4], [6.8, 2.4, 6.75], [1.8, 2.4, 6.75], [1.8, 4.9, 6.75]], 0.075, m.rust); k.pipe(roof, [[-6.7, 4.7, 5.2], [0, 4.7, 5.2], [0, 4.7, -6.6]], 0.16, grey);
  for (const z of [-3, 1, 4.5]) { k.mesh(root, new THREE.TorusGeometry(0.105, 0.02, 8, 20), iron, -6.8, 3.4, z); const w = k.mesh(root, new THREE.TorusGeometry(0.13, 0.014, 8, 24), L({ color: 0x8c4334 }), 6.66, 2.4, z); w.rotation.y = Math.PI / 2; k.rod(root, [6.66, 2.27, z], [6.66, 2.53, z], 0.01, iron, 6); k.rod(root, [6.66, 2.4, z - 0.13], [6.66, 2.4, z + 0.13], 0.01, iron, 6); }
  k.world.add(-6.3, -6.75, 0, [[0, 0, 0.24, 0.24, 0, 3.4, 1]], false); k.world.add(6.8, -5.4, 0, [[0, 0, 0.18, 0.18, 0, 2.4, 1]], false);
  // 大門
  k.box(root, 2.6, 2.9, 0.08, iron, -2.6, 1.45, D / 2 - 0.04); for (let i = 0; i < 5; i++) k.box(root, 0.05, 2.9, 0.05, m.dark, -3.7 + i * 0.55, 1.45, D / 2 - 0.09);

  // ── 沖床 ──
  k.put(-3.4, -4.7, 0.0, [[0, 0, 1.7, 1.3, 0, 0.75], [0, -0.35, 1.7, 0.6, 0.75, 2.0, 1], [0, 0, 1.7, 1.3, 2.0, 2.85]], (g) => {
    k.box(g, 1.7, 0.22, 1.3, m.dark, 0, 0.11, 0); k.box(g, 1.56, 0.55, 1.2, grn, 0, 0.48, 0); k.box(g, 1.2, 0.06, 0.8, m.steel, 0, 0.78, 0.15); for (const s of [-1, 1]) k.box(g, 0.3, 1.3, 0.6, grn, s * 0.68, 1.4, -0.33); k.box(g, 1.7, 0.85, 1.3, grn, 0, 2.425, 0); k.box(g, 1.5, 0.05, 0.03, grn2, 0, 2.6, 0.655);
    k.box(g, 0.72, 0.5, 0.6, m.steel, 0, 1.75, 0.15); k.box(g, 0.5, 0.12, 0.45, m.dark, 0, 1.44, 0.15); k.cyl(g, 0.07, 0.07, 0.6, m.steel, -0.25, 2.0, 0.15); k.cyl(g, 0.07, 0.07, 0.6, m.steel, 0.25, 2.0, 0.15);
    const w = k.mesh(g, new THREE.TorusGeometry(0.46, 0.07, 10, 36), grn2, 0.93, 2.3, 0); w.rotation.y = Math.PI / 2; for (let i = 0; i < 3; i++) k.box(g, 0.04, 0.86, 0.07, grn2, 0.93, 2.3, 0).rotation.x = (i * Math.PI) / 3; k.cyl(g, 0.1, 0.1, 0.2, m.steel, 0.92, 2.3, 0).rotation.z = Math.PI / 2;
    for (const [x, c] of [[-0.5, 0x8c4334], [-0.36, 0x3d5c48]]) k.cyl(g, 0.035, 0.035, 0.03, L({ color: c }), x, 0.6, 0.615, 16).rotation.x = Math.PI / 2;
  });
  // ── 車床 ──
  k.put(5.0, -2.3, Math.PI / 2 + 0.0, [[-0.95, 0, 0.8, 0.8, 0, 1.45], [0.55, 0, 2.2, 0.7, 0, 0.95], [1.35, 0, 0.36, 0.4, 0.95, 1.25]], (g) => {
    k.box(g, 0.78, 1.42, 0.76, grn, -0.95, 0.71, 0); k.box(g, 0.8, 0.05, 0.8, grn2, -0.95, 1.42, 0); k.box(g, 2.2, 0.62, 0.56, grn, 0.55, 0.36, 0); k.box(g, 2.25, 0.08, 0.7, m.dark, 0.55, 0.71, 0); for (const s of [-1, 1]) k.box(g, 2.2, 0.1, 0.1, m.steel, 0.55, 0.85, s * 0.17);
    k.cyl(g, 0.21, 0.21, 0.14, m.steel, -0.48, 1.12, 0, 28).rotation.z = Math.PI / 2; k.cyl(g, 0.05, 0.05, 1.5, m.steel, 0.35, 1.12, 0, 18).rotation.z = Math.PI / 2; k.box(g, 0.34, 0.36, 0.34, grn, 1.35, 1.07, 0); k.box(g, 0.4, 0.12, 0.62, grey, 0.4, 0.94, 0.02); k.box(g, 0.14, 0.14, 0.2, m.steel, 0.4, 1.06, 0.16);
    const w = k.mesh(g, new THREE.TorusGeometry(0.11, 0.014, 8, 24), m.steel, 0.4, 0.82, 0.38); for (let i = 0; i < 3; i++) { k.cyl(g, 0.03, 0.03, 0.03, m.black, -1.15 + i * 0.2, 1.25, 0.39).rotation.x = Math.PI / 2; } k.rod(g, [0.3, 0.82, 0.38], [0.5, 0.82, 0.38], 0.009, m.steel, 6);
  });
  // ── 儲槽 ──
  k.put(5.95, -5.95, 0, k.round(0.72, 0, 2.3), (g) => { for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; k.cyl(g, 0.05, 0.05, 0.4, iron, Math.cos(a) * 0.55, 0.2, Math.sin(a) * 0.55, 10); } k.cyl(g, 0.7, 0.7, 1.9, grey, 0, 1.3, 0, 40); k.cyl(g, 0.3, 0.7, 0.22, grey, 0, 0.26, 0, 40).rotation.x = Math.PI; k.cyl(g, 0.68, 0.7, 0.06, grey, 0, 2.27, 0, 40); for (const y of [0.45, 1.3, 2.2]) { const t = k.mesh(g, new THREE.TorusGeometry(0.71, 0.022, 8, 40), iron, 0, y, 0); t.rotation.x = Math.PI / 2; } k.cyl(g, 0.09, 0.09, 0.05, m.brass, -0.5, 1.6, 0.5, 20).rotation.set(Math.PI / 2, 0, 0.78); k.cyl(g, 0.6, 0.6, 0.35, m.dark, 0, 0.19, 0, 28); });
  // ── 輸送帶（底下可清）──
  const cv = [[0, 0, 4.4, 0.72, 0.7, 0.86]]; for (const x of [-2.05, 0, 2.05]) for (const s of [-1, 1]) cv.push([x, s * 0.3, 0.07, 0.07, 0, 0.7, 1]);
  k.put(4.5, 4.55, 0, cv, (g) => {
    k.box(g, 4.2, 0.1, 0.56, m.rubber, 0, 0.8, 0); for (const s of [-1, 1]) k.box(g, 4.4, 0.14, 0.05, grn, 0, 0.78, s * 0.335); for (const x of [-2.1, 2.1]) k.cyl(g, 0.07, 0.07, 0.6, m.steel, x, 0.78, 0, 18).rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) k.cyl(g, 0.03, 0.03, 0.6, m.steel, -1.8 + i * 0.45, 0.7, 0, 10).rotation.x = Math.PI / 2;
    for (const x of [-2.05, 0, 2.05]) { for (const s of [-1, 1]) k.box(g, 0.06, 0.72, 0.06, iron, x, 0.36, s * 0.3); k.box(g, 0.05, 0.05, 0.6, iron, x, 0.35, 0); }
  });
  // ── 控制台 ──
  const panel = canvasTex(256, 192, (c) => { c.fillStyle = '#707976'; c.fillRect(0, 0, 256, 192); for (let i = 0; i < 3; i++) { c.fillStyle = '#e7e2d3'; c.beginPath(); c.arc(50 + i * 78, 54, 30, 0, 7); c.fill(); c.strokeStyle = '#26282a'; c.lineWidth = 4; c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(50 + i * 78, 54); c.lineTo(50 + i * 78 - 18, 42 + i * 14); c.stroke(); } for (let i = 0; i < 10; i++) { c.fillStyle = ['#2b2d2f', '#8c4334', '#3d5c48'][i % 3]; c.beginPath(); c.arc(34 + (i % 5) * 46, 118 + (i / 5 | 0) * 42, 11, 0, 7); c.fill(); } });
  k.put(-0.2, -6.62, 0, [[0, 0, 1.3, 0.6, 0, 1.05]], (g) => { k.box(g, 1.3, 0.95, 0.56, grn, 0, 0.475, 0); k.box(g, 1.3, 0.1, 0.6, grn2, 0, 1.0, 0); const p = k.mesh(g, new THREE.PlaneGeometry(1.1, 0.62), L({ map: panel }), 0, 0.6, 0.285); p.castShadow = false; });
  // ── 鐵樓梯與平台 ──
  const sx = -6.35, stair = [], n = 11; for (let i = 0; i < n; i++) { const y = 0.24 * (i + 1); stair.push([0, 2.9 - i * 0.3, 1.0, 0.27, y - 0.04, y, 1]); }
  stair.push([0, -1.85, 1.2, 2.9, 2.62, 2.7, 1]); for (const z of [-0.5, -3.2]) for (const x of [-0.5, 0.5]) stair.push([x, z, 0.09, 0.09, 0, 2.62, 1]);
  k.put(sx, 0, 0, stair, (g) => {
    for (let i = 0; i < n; i++) k.box(g, 1.0, 0.035, 0.27, iron, 0, 0.24 * (i + 1) - 0.02, 2.9 - i * 0.3);
    for (const s of [-1, 1]) { const b = k.box(g, 0.045, 0.2, Math.hypot(3.3, 2.64) + 0.1, grey, s * 0.52, 1.38, 1.4); b.rotation.x = Math.atan2(2.64, 3.3); }
    k.box(g, 1.2, 0.07, 2.9, iron, 0, 2.66, -1.85); for (const z of [-0.5, -3.2]) for (const x of [-0.5, 0.5]) k.box(g, 0.085, 2.62, 0.085, grey, x, 1.31, z);
    for (const y of [0.5, 0.95]) { k.rod(g, [0.53, 0.24 + y, 2.95], [0.53, 2.7 + y, -0.35], 0.02, grey, 8); k.rod(g, [0.57, 2.7 + y, -0.4], [0.57, 2.7 + y, -3.28], 0.02, grey, 8); } for (let i = 0; i < 4; i++) k.rod(g, [0.53, 0.3 + i * 0.8, 2.9 - i], [0.53, 1.2 + i * 0.8, 2.9 - i], 0.018, grey, 8); for (const z of [-0.4, -1.85, -3.28]) k.rod(g, [0.57, 2.7, z], [0.57, 3.65, z], 0.018, grey, 8);
  }, false);
  // ── 散件 ──
  k.drum(-6.5, 6.5, 0x51646b); k.drum(-5.86, 6.54, 0x6d5a48); k.drum(6.55, 6.5, 0x5a6058);
  const crate = (x, z, s, rot) => k.put(x, z, rot, [[0, 0, s, s, 0, s]], (g) => { k.box(g, s - 0.03, s - 0.03, s - 0.03, m.wood, 0, s / 2, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(g, 0.07, s, 0.07, m.dark, a * (s / 2 - 0.035), s / 2, b * (s / 2 - 0.035)); k.box(g, s, 0.07, 0.03, m.dark, 0, s / 2 + a * (s / 2 - 0.035), b * (s / 2 - 0.012)); } });
  crate(-6.6, -5.9, 0.76, 0); crate(2.3, -6.6, 0.78, 0);
  const gear = (g, R, T, h, mt, x, y, z) => { const s = new THREE.Shape(); for (let i = 0; i < T * 4; i++) { const a = ((i + 0.5) / (T * 4)) * Math.PI * 2, q = i % 4 < 2 ? R : R * 0.86; s.lineTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); const o = new THREE.Path(); o.absarc(0, 0, R * 0.28, 0, 6.2832, true); s.holes.push(o); const q = k.mesh(g, new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 24 }), mt, x, y, z); q.rotation.x = -Math.PI / 2; return q; };
  k.put(-3.7, 0.9, 0.4, [[0, 0, 1.0, 1.0, 0, 0.17], [0.05, 0, 0.62, 0.62, 0.17, 0.31]], (g) => { gear(g, 0.56, 20, 0.16, m.rust, 0, 0.004, 0); gear(g, 0.36, 14, 0.13, iron, 0.05, 0.17, 0); });

  const light = k.lights([0.13, -0.66, 0.74], { sun: 5.2, ground: 0x969a9b, sky: 0xd2dce2, fills: [[0, 3.6, -5.2, 0xe4e8e6, 16], [2, 3.5, 3.5, 0xd4e4f2, 15]], patch: 1, lv: [0.4, 0.78, 4, 6, 3.5, 2.5], shaft: 0.017 });
  const items = k.items(this.items, {
    card(g) { const t = canvasTex(176, 360, (c) => { c.fillStyle = '#e8dcbb'; c.fillRect(0, 0, 176, 360); c.fillStyle = '#54462f'; c.font = '700 22px sans-serif'; c.fillText('出 勤 卡', 44, 34); c.strokeStyle = '#9a8a66'; for (let i = 0; i < 14; i++) { c.strokeRect(12, 50 + i * 21, 76, 21); c.strokeRect(88, 50 + i * 21, 76, 21); } c.font = '15px monospace'; c.fillStyle = '#4b5a72'; for (let i = 0; i < 13; i++) { c.fillText('07:52', 26, 66 + i * 21); c.fillText('07:52', 102, 66 + i * 21); } }); const q = new THREE.PlaneGeometry(0.095, 0.195, 1, 8).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.005 + p.getZ(i) ** 2 * 1.2); q.computeVertexNormals(); k.mesh(g, q, L({ map: t, side: THREE.DoubleSide })).rotation.y = 0.4; },
    glove(g) { const c = L({ color: 0xb9ab8c }), cap = (r, l, x, z, a) => { const q = k.mesh(g, new THREE.CapsuleGeometry(r, l, 5, 12), c, x, 0.016, z); q.rotation.set(Math.PI / 2, 0, a); q.scale.z = 0.72; }; k.mesh(g, new THREE.SphereGeometry(1, 18, 12), c, 0, 0.019, 0).scale.set(0.05, 0.019, 0.056); for (let i = 0; i < 4; i++) cap(0.0125, 0.055 - Math.abs(i - 1.4) * 0.008, -0.036 + i * 0.024, -0.082 + Math.abs(i - 1.4) * 0.007, (i - 1.5) * 0.1); cap(0.013, 0.04, 0.06, -0.015, 0.9); k.box(g, 0.088, 0.026, 0.06, L({ color: 0x5b5f60 }), 0, 0.015, 0.07); for (const [x, z, q] of [[-0.012, 0.008, 0x8c4334], [0.018, -0.014, 0x3e5866]]) for (let i = 0; i < 4; i++) k.box(g, 0.003, 0.002, 0.014, L({ color: q }), x + i * 0.007, 0.0385 - Math.abs(x + i * 0.007) * 0.05, z); },
    box(g) { const al = k.P({ color: 0xc9cdce, metalness: 0.85, roughness: 0.34 }); const o = (y, h) => { const s = new THREE.Shape(), a = 0.075, b = 0.048; s.absarc(a - b, 0, b, -1.571, 1.571); s.absarc(-a + b, 0, b, 1.571, 4.712); const q = k.mesh(g, new THREE.ExtrudeGeometry(s, { depth: h, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 14 }), al, 0, y, 0); q.rotation.x = -Math.PI / 2; }; o(0.004, 0.032); o(0.043, 0.032); o(0.081, 0.009); for (const s of [-1, 1]) k.box(g, 0.004, 0.075, 0.02, m.dark, s * 0.08, 0.046, 0); const t = canvasTex(192, 96, (c) => { c.clearRect(0, 0, 192, 96); c.strokeStyle = '#5e6365'; c.lineWidth = 3; for (const [y, a] of [[34, 0.45], [66, 1]]) { c.globalAlpha = a; c.beginPath(); c.moveTo(48, y); for (let i = 1; i < 9; i++) c.lineTo(48 + i * 11, y + (i % 2 ? -10 : 7) * (y > 50 ? 1 : 0.8)); c.stroke(); } }); const p = k.mesh(g, new THREE.PlaneGeometry(0.14, 0.07), new THREE.MeshLambertMaterial({ map: t, transparent: true }), 0, 0.0945, 0); p.rotation.x = -Math.PI / 2; p.castShadow = false; },
    whistle(g) { const b = new THREE.Group(); b.position.y = 0.021; g.add(b); k.cyl(b, 0.02, 0.02, 0.024, m.brass, 0, 0, 0, 24).rotation.x = Math.PI / 2; k.box(b, 0.055, 0.014, 0.022, m.brass, 0.032, 0.013, 0); k.box(b, 0.012, 0.004, 0.018, m.black, 0.018, 0.021, 0); const r = k.mesh(b, new THREE.TorusGeometry(0.012, 0.002, 6, 16), m.steel, -0.03, 0.002, 0); r.rotation.x = 0.5; const c = new THREE.CatmullRomCurve3([[-0.04, -0.01, 0], [-0.09, -0.017, 0.03], [-0.13, -0.017, -0.02], [-0.08, -0.017, -0.07], [-0.02, -0.017, -0.06]].map((p) => new THREE.Vector3(...p))); k.mesh(b, new THREE.TubeGeometry(c, 30, 0.0035, 6), L({ color: 0x4a3426 })); },
    ring(g) { gear(g, 0.034, 12, 0.012, k.P({ color: 0xb9bdbe, metalness: 0.9, roughness: 0.4 }), 0, 0.003, 0); const t = k.mesh(g, new THREE.TorusGeometry(0.0125, 0.0036, 10, 28), m.brass, 0, 0.012, 0); t.rotation.x = Math.PI / 2; },
  });
  const floorT = k.floor(mobile ? 112 : 160, k.metal, emblem, 0.8);
  return k.result({ floorT, floorMat: { roughness: 0.6, gloss: 0.95, grain: 0.35, metalness: 0.12 }, items, light, env: { wall: 0x6e6058, floor: 0x7d8285 } });
}

// 地板圖案：廠徽，大齒輪裡一隻燕子
function emblem(g, w, h, PX) {
  const cx = w * 0.5 + 0.2 * PX, cy = h * 0.5 + 0.25 * PX, R = 4.05 * PX, ink = '#5d3a30', T = 24; g.fillStyle = g.strokeStyle = ink;
  g.beginPath(); for (let i = 0; i < T * 4; i++) { const a = ((i + 0.5) / (T * 4)) * Math.PI * 2, q = i % 4 < 2 ? R : R * 0.9; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); g.moveTo(cx + R * 0.79, cy); g.arc(cx, cy, R * 0.79, 0, 7, true); g.fill('evenodd');
  g.lineWidth = 0.05 * PX; g.beginPath(); g.arc(cx, cy, R * 0.74, 0, 7); g.stroke();
  const p = (x, y) => [cx + x * R * 0.66, cy + y * R * 0.66];
  // 俯衝的燕子：鐮刀形長翼、分岔的尾羽
  const half = (q) => {
    const c = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(...p(a[i] * q, a[i + 1])); g.bezierCurveTo(...o); };
    g.beginPath(); g.moveTo(...p(0, -0.72)); c(0.11 , -0.7, 0.15, -0.56, 0.15, -0.44); c(0.45, -0.62, 0.8, -0.42, 1.04, 0.12); c(0.76, -0.12, 0.44, -0.12, 0.17, 0.1); c(0.15, 0.3, 0.17, 0.42, 0.2, 0.52); c(0.27, 0.7, 0.36, 0.84, 0.5, 0.98); c(0.3, 0.9, 0.12, 0.74, 0, 0.5); g.closePath(); g.fill();
  };
  g.save(); g.translate(cx, cy); g.rotate(0.42); g.translate(-cx, -cy); half(1); half(-1); g.fillRect(cx - 2, p(0, -0.7)[1], 4, p(0, 0.5)[1] - p(0, -0.7)[1]); g.restore();
  // 通道警示線
  g.fillStyle = '#6f7476'; for (let i = 0; i < 22; i++) { g.fillRect((0.9 + i * 0.57) * PX, 0.95 * PX, 0.32 * PX, 0.09 * PX); g.fillRect((0.9 + i * 0.57) * PX, h - 0.95 * PX, 0.32 * PX, 0.09 * PX); }
}
