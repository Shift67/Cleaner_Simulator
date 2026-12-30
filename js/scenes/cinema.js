// 老戲院 10x12 公尺
import { Room, THREE, wallTex, terrazzo } from '../room.js';

const def = {
  id: 'cinema', name: '老戲院', W: 10, D: 12, H: 5, radius: 0.5, dust: 0.085, brick: 11, north: true,
  start: { x: 0, z: 5.1, yaw: 0, pitch: -0.5 }, canister: { x: -1.3, z: 5.0 },
  items: [
    { id: 'stub', name: '兩張票根', text: '7 排 8 號、7 排 9 號。只有一張被撕過。', x: 0.1, z: 2.4, r: 0.2, h: 0.045 },
    { id: 'cap', name: '帶位員的帽子', text: '帽沿裡縫著一張小紙條：「7 排 8 號別賣。」', x: -4.3, z: 1.1, r: 0.24, h: 0.085 },
    { id: 'reel', name: '一小捲底片', text: '只有十幾格，是同一個人笑著回頭。', x: 4.35, z: 4.7, r: 0.22, h: 0.06 },
    { id: 'corn', name: '爆米花盒', text: '大份的，旁邊放了兩張紙巾。', x: -0.2, z: -1.15, r: 0.2, h: 0.085 },
    { id: 'kerchief', name: '手帕', text: '角落繡著名字，折得整整齊齊，像是準備要還。', x: 2.4, z: -3.1, r: 0.2, h: 0.045 },
  ],
  build,
};
export default def;

function build(scene, opt) {
  const k = new Room(scene, def, opt), { m, root, D, H } = k, red = k.c(0x7d2f2a), red2 = k.c(0x5d221f), gold = m.brass, dk = k.c(0x33231c);
  for (const z of [-1.6, 1.4, 4.2]) k.window('x+', z - 0.8, z + 0.8, 2.7, 4.3, { sun: true, nu: 2, nv: 2, col: [1.2, 1.02, 0.78], sky: 0xffefd2, frame: dk });
  k.window('x-', 2.6, 4.2, 2.7, 4.3, { nu: 2, nv: 2, frame: dk });
  k.walls(k.L({ map: wallTex([142, 92, 74], [84, 48, 38], 1.5, { H, style: 'stripe', rail: [150, 116, 66] }) }), { su: 0.5, sv: 1 / H, ceil: k.c(0x6d5a4e), base: dk });
  for (const z of [-3, 0, 3]) for (const s of [-1, 1]) { k.box(root, 0.18, H, 0.34, k.c(0x8c6a52), s * 4.91, H / 2, z - 0.1); k.box(root, 0.24, 0.16, 0.44, gold, s * 4.88, 1.6, z - 0.1); k.box(root, 0.26, 0.2, 0.48, k.c(0x9c7a5e), s * 4.87, H - 0.1, z - 0.1); }
  k.beamsX(4, H - 0.1, 0.2, 0.26, k.c(0x7c6450));
  // 舞台、銀幕、布幕
  k.put(0, -5.2, 0, [[0, 0, 8.6, 1.55, 0, 0.55]], (g) => { k.box(g, 8.6, 0.05, 1.55, m.wood, 0, 0.525, 0); k.box(g, 8.5, 0.5, 1.5, dk, 0, 0.25, 0); for (let i = 0; i < 9; i++) k.box(g, 0.7, 0.3, 0.02, k.c(0x6a4a34), -3.76 + i * 0.94, 0.26, 0.76); k.box(g, 8.6, 0.03, 0.03, gold, 0, 0.53, 0.77); });
  k.poster('z-', 0, 2.5, 5.4, 3.0, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.6); g.addColorStop(0, '#d9d3c4'); g.addColorStop(1, '#a19a8a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,60,50,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * 0.7, 0); c.lineTo(w * 0.66, h * 0.22); c.lineTo(w * 0.72, h * 0.4); c.stroke(); }, { frame: m.black, off: 0.08, px: 200 });
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(1.7, 4.1, 60, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setX(i, x * (y < -0.9 ? 1 : 0.8 + 0.2 * Math.min(1, Math.abs(y + 0.9) / 2.9))); p.setZ(i, Math.sin(x * 23) * 0.06); } g.computeVertexNormals(); k.mesh(root, g, k.L({ color: 0x7d2f2a, side: THREE.DoubleSide }), s * 3.6, 2.6, -D / 2 + 0.32); }
  for (let i = 0; i < 9; i++) { const q = k.cyl(root, 0.52, 0.52, 0.1, red, -4 + i, H - 0.32, -D / 2 + 0.42, 22); q.rotation.x = Math.PI / 2; q.scale.set(1, 1, 0.8); } k.box(root, 9.4, 0.34, 0.2, red2, 0, H - 0.2, -D / 2 + 0.42);
  // 座椅：每三張一組
  const seats = (x, z) => k.put(x, z, Math.PI, [[0, 0.02, 1.92, 0.5, 0, 0.47], [0, -0.24, 1.92, 0.12, 0.47, 1.05]], (g) => {
    for (let i = 0; i < 4; i++) { k.box(g, 0.05, 0.6, 0.46, dk, -0.93 + i * 0.62, 0.3, 0); k.box(g, 0.07, 0.03, 0.42, m.wood, -0.93 + i * 0.62, 0.62, 0.02); }
    for (let i = 0; i < 3; i++) { const X = -0.62 + i * 0.62; k.box(g, 0.54, 0.11, 0.44, red, X, 0.41, 0.03); k.box(g, 0.5, 0.05, 0.4, red2, X, 0.33, 0.03); k.box(g, 0.54, 0.58, 0.1, red, X, 0.7, -0.24).rotation.x = -0.06; { const c = k.cyl(g, 0.27, 0.27, 0.1, red, X, 0.96, -0.255, 24); c.rotation.x = Math.PI / 2; c.scale.z = 0.36; } k.cyl(g, 0.035, 0.035, 0.012, gold, X, 0.86, -0.3, 16).rotation.x = Math.PI / 2; }
  });
  for (const x of [-2.15, 2.15]) for (const z of [-2.0, -0.25, 1.5, 3.25]) seats(x, z);
  // 爆米花車、紅龍柱、放映窗
  k.put(-4.35, 4.95, Math.PI / 2, [[0, 0, 1.0, 0.62, 0, 0.9], [0, 0, 0.9, 0.55, 0.9, 1.75, 1]], (g) => { k.box(g, 1.0, 0.7, 0.62, red, 0, 0.53, 0); k.box(g, 1.02, 0.05, 0.64, gold, 0, 0.88, 0); for (const a of [-1, 1]) { const w = k.mesh(g, new THREE.TorusGeometry(0.2, 0.02, 8, 26), gold, a * 0.3, 0.2, 0.33); for (let i = 0; i < 4; i++) k.box(g, 0.38, 0.014, 0.014, gold, a * 0.3, 0.2, 0.33).rotation.z = i * 0.785; for (const b of [-1, 1]) k.box(g, 0.03, 0.8, 0.03, gold, a * 0.44, 1.3, b * 0.26); } k.box(g, 1.0, 0.05, 0.66, red, 0, 1.72, 0); k.box(g, 0.9, 0.16, 0.5, red, 0, 1.82, 0); k.box(g, 0.84, 0.18, 0.46, k.c(0xe2cf9a), 0, 1.0, 0); k.cyl(g, 0.13, 0.11, 0.18, m.steel, 0, 1.48, 0); });
  for (const [x, z] of [[1.1, 4.45], [2.6, 4.45]]) k.put(x, z, 0, [[0, 0, 0.26, 0.26, 0, 0.05], [0, 0, 0.06, 0.06, 0.05, 0.95, 1]], (g) => { k.cyl(g, 0.15, 0.16, 0.035, gold, 0, 0.018, 0, 26); k.cyl(g, 0.022, 0.022, 0.92, gold, 0, 0.48, 0, 14); k.ball(g, gold, 0, 0.96, 0, 0.042); }, false);
  k.tube(root, [[1.1, 0.86, 4.45], [1.45, 0.66, 4.45], [1.85, 0.58, 4.45], [2.25, 0.66, 4.45], [2.6, 0.86, 4.45]], 0.025, red); k.world.add(1.85, 4.45, 0, [[0, 0, 1.4, 0.06, 0.54, 0.88, 1]], false);
  k.on('z+', 1.7, 3.6, 0, (g) => { k.box(g, 0.7, 0.42, 0.06, dk, 0, 0, 0.02); k.box(g, 0.5, 0.26, 0.07, m.black, 0, 0, 0.025); }); k.door('z+', 0, 1.7, 2.5, red2, { double: true, frame: gold });
  k.poster('z+', -2.6, 1.95, 0.95, 1.4, (c, w, h) => { c.fillStyle = '#28424c'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9b56a'; c.beginPath(); c.arc(w * 0.5, h * 0.36, w * 0.28, 0, 7); c.fill(); c.fillStyle = '#1b262b'; c.beginPath(); c.moveTo(0, h * 0.8); c.quadraticCurveTo(w * 0.5, h * 0.55, w, h * 0.8); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.fillStyle = '#e8dfca'; c.font = `700 ${w * 0.17}px serif`; c.fillText('回頭那一刻', w * 0.08, h * 0.92); }, { frame: gold });

  const light = k.glow([-0.72, -0.68, 0.1], { patch: 1 }), items = k.items(def.items, {
    stub(g) { const d = (n, tear) => (c, w, h) => { c.fillStyle = '#d7b77e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7d2f2a'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = '#5a2a22'; c.font = '700 36px serif'; c.fillText(`7 排 ${n} 號`, 40, h * 0.6); if (tear) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(w - 34, 0, 3, h); } }; k.note(g, 0.12, 0.055, d(8), { ry: 0.25, x: -0.02, z: -0.03, curl: 2 }); k.note(g, 0.09, 0.055, d(9, 1), { ry: -0.2, x: 0.02, z: 0.04, curl: 3 }); },
    cap(g) { k.lathe(g, [[0.084, 0.004], [0.09, 0.004], [0.092, 0.066], [0.085, 0.075], [0, 0.077]], red); k.lathe(g, [[0.091, 0.012], [0.0935, 0.012], [0.0935, 0.03], [0.091, 0.03]], gold); k.ball(g, gold, 0, 0.078, 0, 0.007); k.note(g, 0.05, 0.03, (c, w, h) => { c.fillStyle = '#4b3a2c'; c.font = '700 40px serif'; c.fillText('7排8號', 50, h * 0.65); }, { x: 0.12, z: 0.07, ry: 0.5 }); k.tube(g, [[-0.09, 0.012, 0], [-0.11, 0.004, 0.06], [-0.05, 0.004, 0.11], [0.05, 0.004, 0.11], [0.09, 0.012, 0.01]], 0.003, m.black); },
    reel(g) { const r = k.cyl(g, 0.045, 0.045, 0.02, k.c(0x2a2420), 0, 0.012, 0, 30); k.cyl(g, 0.012, 0.012, 0.024, m.steel, 0, 0.013, 0, 16); const t = (c, w, h) => { c.fillStyle = '#2a2420'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const x = i * w / 8; c.fillStyle = '#b98c58'; c.fillRect(x + 6, h * 0.22, w / 8 - 10, h * 0.56); c.fillStyle = '#3c2a1e'; c.beginPath(); c.arc(x + w / 16 + i - 2, h * 0.44, h * 0.1, 0, 7); c.fill(); c.fillRect(x + w / 24, h * 0.56, w / 24, h * 0.2); c.fillStyle = '#d9cdb4'; for (const y of [0.06, 0.86]) for (const q of [0.15, 0.6]) c.fillRect(x + q * w / 8, h * y, 8, h * 0.08); } }; k.note(g, 0.2, 0.035, t, { px: 512, x: 0.13, z: 0.03, ry: 0.3, curl: 1.8 }); r.receiveShadow = true; },
    corn(g) { const b = new THREE.Group(); b.rotation.z = 1.35; b.position.set(0, 0.045, 0); g.add(b); const q = new THREE.CylinderGeometry(0.058, 0.044, 0.13, 4, 1, true); k.mesh(b, q, k.L({ map: stripe(), side: THREE.DoubleSide }), 0, 0, 0).rotation.y = 0.785; for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 0.05 + (i % 6) * 0.018; k.ball(g, k.c(i % 3 ? 0xe9dcb4 : 0xd9b86a), -0.07 - Math.abs(Math.cos(a)) * d, 0.01, Math.sin(a) * d, 0.011, 0.009, 0.01); } for (const s of [-1, 1]) k.note(g, 0.07, 0.07, (c, w, h) => { c.strokeStyle = 'rgba(120,120,110,.4)'; c.strokeRect(12, 12, w - 24, h - 24); }, { bg: '#e6e2d6', x: 0.05 + s * 0.02, z: 0.1 + s * 0.015, ry: s * 0.2 }); },
    kerchief(g) { k.slab(g, 0.14, 0.012, 0.14, k.c(0xdcd6c6), (c, w, h) => { c.fillStyle = '#dfd9ca'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8aa0a6'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#7d2f2a'; c.font = 'italic 700 44px "KaiTi","BiauKai",serif'; c.fillText('月　如', w * 0.45, h * 0.84); }); k.box(g, 0.13, 0.008, 0.068, k.c(0xe4decf), 0.0, 0.019, -0.03); },
  });
  return k.finish({ paint: terrazzo([178, 170, 158]), pattern, alpha: 0.84, floorMat: { gloss: 1.15 }, light, items, env: { wall: 0x6a4a3c, floor: 0x7a746c } });
}
function stripe() { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#a33a2e' : '#e6dcc6'; g.fillRect(i * 16, 0, 16, 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// 地板圖案：巨大的底片盤，底片一路捲到門口
function pattern(p) {
  const a = '#54302a', b = '#2f4d58', cy = -0.6, R = 3.7; p.ink(a, 0.34); p.ring(0, cy, R); p.ink(a, 0.08); p.ring(0, cy, R - 0.38);
  p.ink(a); p.disc(0, cy, R - 0.62); p.cut(() => { p.ink('#000'); for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * 1.2566; p.disc(Math.cos(t) * 1.85, cy + Math.sin(t) * 1.85, 0.86); } p.disc(0, cy, 0.42); for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + (i + 0.5) * 1.2566; p.disc(Math.cos(t) * 2.55, cy + Math.sin(t) * 2.55, 0.17); } });
  p.ink(b); p.star(0, cy, 0.34); for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * 1.2566; p.star(Math.cos(t) * 1.85, cy + Math.sin(t) * 1.85, 0.46); }
  const F = [[3.6, 0.4], [3.4, 2.6], [1.4, 3.75], [-1.4, 3.6], [-3.2, 4.2], [-4.9, 5.7]]; p.ink(b, 0.9); p.line(F); p.cut(() => { p.ink('#000', 0.52); p.dash(0.5, 0.62); p.line(F); p.dash(); }); p.ink('#d8cdb8', 0.09); p.dash(0.01, 0.2); p.dash();
}
