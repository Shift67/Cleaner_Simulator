// 火車站候車室 12x9 公尺
import { Room, THREE, wallTex, tiles } from '../room.js';

const def = {
  id: 'station', name: '火車站', W: 12, D: 9, H: 4.4, radius: 0.5, dust: 0.085, brick: 10, north: true,
  start: { x: 0.2, z: 3.7, yaw: 0.05, pitch: -0.5 }, canister: { x: -1.2, z: 3.5 },
  items: [
    { id: 'scarf', name: '織到一半的圍巾', text: '織針還插在上面，兩種顏色輪流換。', x: 1.6, z: 2.6, r: 0.24, h: 0.06 },
    { id: 'pass', name: '一疊月台票', text: '日期一天都沒有漏。', x: -2.6, z: -2.6, r: 0.2, h: 0.055 },
    { id: 'flask', name: '保溫瓶', text: '有兩個杯蓋，只有一個有刮痕。', x: -0.1, z: 0.35, r: 0.22, h: 0.075 },
    { id: 'tag', name: '行李牌', text: '寄件人和收件人是同一個姓。', x: 4.3, z: -0.7, r: 0.2, h: 0.045 },
    { id: 'toy', name: '小木火車', text: '車底刻著：「下次就坐真的。」', x: -5.0, z: 3.6, r: 0.22, h: 0.075 },
  ],
  build,
};
export default def;

function build(scene, opt) {
  const k = new Room(scene, def, opt), { m, root, W, D, H } = k, oak = k.wood([134, 96, 62]), grn = k.c(0x3f5a50), grn2 = k.c(0x2f443c), cream = k.c(0xcfc5a8), dk = k.c(0x3b2c22);
  for (const x of [-3.9, 3.9]) k.window('z+', x - 1.1, x + 1.1, 1.3, 3.6, { nu: 3, nv: 4, frame: grn2 });
  for (const z of [-2.4, 0.4, 3.0]) k.window('x+', z - 0.9, z + 0.9, 1.9, 3.9, { sun: true, nu: 3, nv: 3, col: [1.15, 1.03, 0.82], sky: 0xfff2da, frame: grn2 });
  k.walls(k.L({ map: wallTex([196, 186, 158], [78, 104, 92], 1.3, { H, lowStyle: 'tile', rail: [58, 80, 70] }) }), { su: 0.5, sv: 1 / H, ceil: k.c(0xa9a28e), base: dk });
  for (const x of [-4, 0, 4]) { k.box(k.roof, 0.16, 0.26, D, grn, x, H - 0.13, 0); } k.beamsX(3, H - 0.3, 0.1, 0.12, grn2); for (const x of [-3, 3]) for (const z of [-1.4, 1.8]) k.pendant(x, z, H - 1.15, { kind: 'globe', r: 0.17 });
  // 售票口與時刻表
  k.put(0.1, -4.1, 0, [[0, 0, 4.6, 0.8, 0, 2.55]], (g) => {
    k.box(g, 4.6, 0.98, 0.76, oak, 0, 0.49, 0); k.box(g, 4.7, 0.06, 0.9, m.wood, 0, 1.0, 0.04); k.box(g, 4.6, 1.5, 0.5, grn, 0, 1.78, -0.1); k.box(g, 4.75, 0.09, 0.86, grn2, 0, 2.52, 0);
    for (const x of [-1.5, 0, 1.5]) { k.box(g, 0.94, 1.02, 0.03, m.brass, x, 1.62, 0.152); k.box(g, 0.86, 0.94, 0.034, m.black, x, 1.62, 0.153); for (let i = 0; i < 6; i++) k.cyl(g, 0.008, 0.008, 0.94, m.brass, x - 0.35 + i * 0.14, 1.62, 0.18, 8); k.cyl(g, 0.16, 0.16, 0.036, k.c(0x20201f), x, 1.18, 0.156, 24).rotation.x = Math.PI / 2; k.box(g, 0.7, 0.8, 0.02, dk, x, 0.48, 0.385); }
  });
  k.poster('z-', 0.1, 3.3, 2.9, 0.95, (c, w, h) => { c.fillStyle = '#26302c'; c.fillRect(0, 0, w, h); c.font = `700 ${h * 0.12}px "Noto Sans TC","PingFang TC",sans-serif`; const T = ['海口', '南坡', '月見', '稻埕', '終點']; for (let i = 0; i < 5; i++) { c.fillStyle = i === 2 ? '#e2a24a' : '#d9d2bc'; c.fillText(T[i], w * 0.05, h * (0.18 + i * 0.18)); c.fillText(['07:10', '08:25', '09:40', '15:05', '18:30'][i], w * 0.32, h * (0.18 + i * 0.18)); c.fillText(i === 2 ? '誤點' : '準時', w * 0.68, h * (0.18 + i * 0.18)); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(w * 0.03, h * (0.215 + i * 0.18), w * 0.94, 2); } }, { frame: m.brass, px: 200 });
  k.on('x-', -0.4, 3.1, 0.06, (g) => { const f = k.L({ map: dial() }); k.cyl(g, 0.52, 0.52, 0.09, dk, 0, 0, -0.02, 40).rotation.x = Math.PI / 2; k.mesh(g, new THREE.CircleGeometry(0.46, 40), f, 0, 0, 0.03); k.mesh(g, new THREE.TorusGeometry(0.48, 0.03, 10, 44), m.brass, 0, 0, 0.03); });
  // 長椅（背對背）、行李、磅秤、推車
  for (const x of [-2.9, 2.7]) { k.bench(x, 0.62, 0, 2.5, { seat: oak, leg: grn2, back: 0.92 }); k.bench(x, 0.14, Math.PI, 2.5, { seat: oak, leg: grn2, back: 0.92 }); }
  k.bench(-5.7, 0.8, Math.PI / 2, 2.2, { seat: oak, leg: grn2, back: 0.92 });
  const bag = (g, x, y, z, w, h, d, c, r = 0) => { k.box(g, w, h, d, k.c(c), x, y + h / 2, z, r); const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = r; g.add(q); for (const s of [-0.28, 0.28]) k.box(q, 0.035, h + 0.008, d + 0.01, dk, w * s, h / 2, 0); k.box(q, 0.12, 0.025, 0.03, dk, 0, h * 0.6, d / 2 + 0.018); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(q, 0.05, 0.05, 0.012, m.brass, a * (w / 2 - 0.025), h / 2 + b * (h / 2 - 0.025), d / 2); };
  k.put(5.15, -3.55, 0, [[0, 0, 1.15, 0.72, 0, 0.98]], (g) => { bag(g, 0, 0, 0, 1.1, 0.42, 0.66, 0x6b4a32); bag(g, -0.06, 0.42, 0, 0.86, 0.32, 0.5, 0x4c5a4a, 0.08); bag(g, 0.08, 0.74, 0, 0.6, 0.24, 0.4, 0x8a5c3a, -0.12); });
  k.put(5.45, -1.75, -0.2, [[0, 0, 0.8, 0.42, 0, 0.56]], (g) => bag(g, 0, 0, 0, 0.78, 0.54, 0.34, 0x7a3a2c));
  k.put(-5.35, -3.7, 0.0, [[0, 0.12, 0.7, 0.7, 0, 0.2], [0, -0.28, 0.4, 0.16, 0.2, 1.5, 1]], (g) => { k.box(g, 0.66, 0.16, 0.66, grn, 0, 0.09, 0.12); k.box(g, 0.6, 0.02, 0.6, m.steel, 0, 0.18, 0.12); k.box(g, 0.14, 1.1, 0.1, grn, 0, 0.7, -0.28); k.cyl(g, 0.24, 0.24, 0.12, grn, 0, 1.35, -0.28, 32).rotation.x = Math.PI / 2; k.cyl(g, 0.2, 0.2, 0.125, cream, 0, 1.35, -0.277, 32).rotation.x = Math.PI / 2; k.rod(g, [0, 1.35, -0.21], [0.1, 1.46, -0.21], 0.006, m.black, 5); });
  k.put(-5.25, -1.6, Math.PI / 2, [[0, 0, 1.3, 0.72, 0.28, 0.36], ...[-1, 1].flatMap((a) => [-1, 1].map((b) => [a * 0.45, b * 0.3, 0.26, 0.06, 0, 0.28, 1])), [-0.66, 0, 0.05, 0.7, 0.36, 1.05, 1]], (g) => { k.box(g, 1.3, 0.05, 0.72, oak, 0, 0.33, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(g, 0.13, 0.13, 0.05, m.black, a * 0.45, 0.13, b * 0.3, 20).rotation.x = Math.PI / 2; for (const b of [-1, 1]) k.rod(g, [-0.64, 0.33, b * 0.3], [-0.68, 1.02, b * 0.3], 0.018, grn2); k.rod(g, [-0.68, 1.02, -0.3], [-0.68, 1.02, 0.3], 0.018, grn2); });
  k.pot(5.6, 4.1, 0.24, 0.42, 0x7a5a44, (g, y) => k.leaves(g, 0, y, 0, 16, 0.5, 0x66683c, 4)); k.door('z+', 0.2, 1.9, 2.7, grn, { double: true, frame: grn2, glass: k.c(0xa9b8b4) });

  const light = k.glow([-0.76, -0.62, 0.14], { patch: 1 }), items = k.items(def.items, {
    scarf(g) { const t = k.L({ map: knit() }); for (let i = 0; i < 4; i++) k.box(g, 0.11, 0.012, 0.075, t, (i % 2) * 0.006, 0.008 + i * 0.011, i * 0.004); k.box(g, 0.1, 0.008, 0.12, t, 0.02, 0.006, 0.1, 0.25); for (const s of [-1, 1]) { k.rod(g, [-0.09, 0.05, 0.02 + s * 0.02], [0.13, 0.058, -0.02 * s], 0.003, m.wood); k.ball(g, m.wood, -0.09, 0.05, 0.02 + s * 0.02, 0.007); } k.ball(g, k.c(0xa8523c), -0.12, 0.034, 0.08, 0.034); for (let i = 0; i < 4; i++) { const r = k.mesh(g, new THREE.TorusGeometry(0.034, 0.003, 6, 24), k.c(0x8f4030), -0.12, 0.034, 0.08); r.rotation.set(i * 0.8, i * 1.1, 0); } k.tube(g, [[-0.1, 0.01, 0.06], [-0.06, 0.004, 0.05], [-0.04, 0.03, 0.02]], 0.0022, k.c(0xa8523c)); },
    pass(g) { for (let i = 0; i < 9; i++) k.box(g, 0.075, 0.004, 0.045, m.paper, Math.sin(i * 2) * 0.004, 0.003 + i * 0.0045, Math.cos(i * 3) * 0.003, Math.sin(i) * 0.08); k.slab(g, 0.075, 0.004, 0.045, m.paper, (c, w, h) => { c.fillStyle = '#d9c79a'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f5a50'; c.font = '700 44px serif'; c.fillText('月台票', 58, h * 0.5); c.font = '700 26px monospace'; c.fillText('12.23', 86, h * 0.82); }, { y: 0.043 }); k.tube(g, [[-0.04, 0.02, -0.026], [0.04, 0.052, 0], [-0.04, 0.02, 0.026], [-0.041, 0.004, 0]], 0.0016, k.c(0xa8523c), true); },
    flask(g) { const b = new THREE.Group(); b.rotation.z = Math.PI / 2; b.position.y = 0.036; g.add(b); k.lathe(b, [[0, -0.1], [0.033, -0.1], [0.035, -0.094], [0.035, 0.06], [0.026, 0.075], [0.026, 0.09], [0, 0.09]], k.c(0x7a3a2c)); k.lathe(b, [[0.0355, -0.02], [0.0358, -0.02], [0.0358, 0.015], [0.0355, 0.015]], cream); for (const [x, z] of [[-0.15, 0.04], [-0.13, -0.045]]) k.lathe(g, [[0, 0.003], [0.024, 0.003], [0.029, 0.04], [0.026, 0.04], [0.022, 0.007], [0, 0.007]], m.steel, x, 0, z); },
    tag(g) { k.extr(g, [[-0.07, -0.035], [0.05, -0.035], [0.075, -0.012], [0.075, 0.012], [0.05, 0.035], [-0.07, 0.035]], 0.004, k.c(0x8a5c3a), 0, 0.003, 0); k.slab(g, 0.1, 0.001, 0.05, m.paper, (c, w, h) => { c.fillStyle = '#4b4236'; c.font = '30px "KaiTi","BiauKai",serif'; c.fillText('寄　陳　海　生', 18, h * 0.42); c.fillText('收　陳　小　滿', 18, h * 0.82); }, { x: -0.012, y: 0.007 }); k.tube(g, [[0.065, 0.008, 0], [0.11, 0.004, 0.02], [0.14, 0.004, -0.02], [0.1, 0.004, -0.03], [0.065, 0.008, 0]], 0.0022, dk); },
    toy(g) { const r = k.c(0xa8523c), b = k.c(0x3f5a62); k.box(g, 0.1, 0.012, 0.045, m.wood, 0, 0.022, 0); k.cyl(g, 0.019, 0.019, 0.06, r, -0.018, 0.047, 0, 20).rotation.z = Math.PI / 2; k.box(g, 0.036, 0.05, 0.042, b, 0.03, 0.053, 0); k.box(g, 0.044, 0.006, 0.05, r, 0.03, 0.081, 0); k.cyl(g, 0.008, 0.006, 0.026, b, -0.034, 0.075, 0, 14); for (const x of [-0.034, 0, 0.034]) for (const s of [-1, 1]) k.cyl(g, 0.014, 0.014, 0.008, m.wood, x, 0.015, s * 0.027, 18).rotation.x = Math.PI / 2; },
  });
  return k.finish({ paint: tiles(0.4, [186, 178, 158], [164, 160, 146]), pattern, alpha: 0.86, floorMat: { gloss: 1.05 }, light, items, env: { wall: 0x767460, floor: 0x7f7a6a } });
}
function dial() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#e8e1cd'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#26211c'; g.translate(128, 128); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * 0.10472); g.fillRect(-(i % 5 ? 1 : 4), -118, i % 5 ? 2 : 8, i % 5 ? 8 : 22); g.restore(); } g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(-52, -36); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(-78, 54); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function knit() { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (y >> 2) % 2 ? '#a8523c' : '#d8c08a'; g.fillRect(x * 8, y * 8, 8, 8); g.strokeStyle = 'rgba(40,20,10,.4)'; g.beginPath(); g.moveTo(x * 8, y * 8); g.lineTo(x * 8 + 4, y * 8 + 7); g.lineTo(x * 8 + 8, y * 8); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// 地板圖案：蒸汽火車頭與一大團煙
function pattern(p) {
  const a = '#2f4a44', b = '#9a4a34'; p.ink(a);
  p.fill([[-4.1, -0.55], [0.7, -0.55], [0.7, 1.0], [-4.1, 1.0]], false); p.disc(-4.1, 0.22, 0.36, 0.78); p.fill([[0.7, -1.7], [2.7, -1.7], [2.7, 1.35], [0.7, 1.35]], false); p.fill([[0.4, -2.0], [3.05, -2.0], [3.05, -1.7], [0.4, -1.7]], false);
  p.fill([[-3.7, -1.45], [-3.05, -1.45], [-3.15, -0.5], [-3.6, -0.5]], false); p.fill([[-3.95, -1.65], [-2.8, -1.65], [-2.8, -1.42], [-3.95, -1.42]], false); p.disc(-1.75, -0.6, 0.42); p.disc(-0.55, -0.6, 0.3);
  p.fill([[-4.4, 1.0], [2.9, 1.0], [2.9, 1.35], [-4.4, 1.35]], false); p.fill([[-4.4, 1.3], [-5.35, 2.3], [-4.0, 2.3], [-3.9, 1.3]], false);
  p.cut(() => { p.ink('#000'); p.fill([[1.05, -1.35], [2.35, -1.35], [2.35, -0.25], [1.05, -0.25]], false); p.ink('#000', 0.07); for (const x of [-3.0, -1.7, -0.4]) p.line([[x, -0.55], [x, 1.0]], false); });
  p.ink(b, 0.16); for (const [x, r] of [[-2.9, 0.62], [-1.35, 0.62], [0.2, 0.62], [1.95, 0.78]]) { p.ring(x, 2.45 - r, r); p.ink(b, 0.07); for (let i = 0; i < 4; i++) p.line([[x + Math.cos(i * 0.785) * r, 2.45 - r + Math.sin(i * 0.785) * r], [x - Math.cos(i * 0.785) * r, 2.45 - r - Math.sin(i * 0.785) * r]], false); p.ink(b, 0.16); } p.ink(b, 0.15); p.line([[-2.9, 1.95], [0.2, 1.95]], false);
  p.ink(a, 0.1); p.line([[-5.8, 2.6], [5.8, 2.6]], false); p.line([[-5.8, 2.95], [5.8, 2.95]], false); p.ink(a, 0.16); for (let i = 0; i < 24; i++) p.line([[-5.7 + i * 0.5, 2.5], [-5.7 + i * 0.5, 3.05]], false);
  p.ink('#5d6a6c'); for (const [x, y, r] of [[-3.2, -2.2, 0.34], [-2.6, -2.75, 0.46], [-1.6, -3.0, 0.6], [-0.35, -3.0, 0.7], [1.0, -2.9, 0.62], [2.3, -3.0, 0.56], [3.4, -2.85, 0.5], [4.4, -2.5, 0.42], [5.1, -2.0, 0.32], [-2.0, -2.35, 0.42], [-0.9, -2.45, 0.5]]) p.disc(x, y, r);
}
