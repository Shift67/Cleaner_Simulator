// 溫室 8x10 公尺：玻璃長窗，枯掉的植物
import { Room, THREE, wallTex, tiles } from '../room.js';

const def = {
  id: 'greenhouse', name: '溫室', W: 8, D: 10, H: 3.4, radius: 0.42, dust: 0.08, brick: 8, north: true,
  start: { x: 0.0, z: 4.2, yaw: 0.02, pitch: -0.48 }, canister: { x: 1.2, z: 4.2 },
  items: [
    { id: 'label', name: '植物名牌', text: '學名劃掉了，改寫成一個人的小名。', x: -0.8, z: 2.2, r: 0.18, h: 0.045 },
    { id: 'seeds', name: '種子紙袋', text: '「春天再打開。」封口還是完整的。', x: 1.0, z: 0.2, r: 0.2, h: 0.05 },
    { id: 'glove', name: '園藝手套', text: '一大一小，套在一起放著。', x: -0.9, z: -1.6, r: 0.22, h: 0.055 },
    { id: 'can', name: '小澆水壺', text: '壺底貼著一張紙：「每天一次，拜託你了。」', x: 3.45, z: -4.3, r: 0.22, h: 0.085 },
    { id: 'sprout', name: '一顆綠芽', text: '沒有人澆水，它自己長出來了。', x: -3.4, z: 3.9, r: 0.18, h: 0.075 },
  ],
  build,
};
export default def;

function build(scene, opt) {
  const k = new Room(scene, def, opt), { m, root, W, D, H } = k, white = k.c(0xcfd3c6), gr = k.c(0x4f6354), terra = 0xa9643f, stone = k.c(0x8f8c80), dry = 0x8a7a42, dry2 = 0x6f6a3a;
  for (const z of [-2.5, 2.5]) k.window('x+', z - 2.1, z + 2.1, 0.75, 3.1, { sun: true, nu: 6, nv: 3, col: [1.12, 1.08, 0.86], sky: 0xf6f7e2, frame: white });
  k.window('x-', -4.4, 4.4, 0.75, 3.1, { nu: 11, nv: 3, col: [0.7, 0.85, 0.9], sky: 0xdfeae6, frame: white }); k.window('z-', -3.2, 3.2, 0.75, 3.1, { nu: 8, nv: 3, col: [0.7, 0.85, 0.9], sky: 0xdfeae6, frame: white });
  k.walls(k.L({ map: wallTex([196, 194, 176], [150, 146, 128], 0.7, { H, lowStyle: 'tile', rail: [112, 112, 98] }) }), { su: 0.5, sv: 1 / H, ceil: k.c(0xb9c0b0), base: k.c(0x6b6a5e) });
  for (let i = 0; i < 9; i++) k.box(k.roof, W, 0.07, 0.05, white, 0, H - 0.04, -D / 2 + (i + 0.5) * D / 9); for (const x of [-2.4, 0, 2.4]) k.box(k.roof, 0.08, 0.12, D, gr, x, H - 0.07, 0);
  for (let i = 0; i < 5; i++) { const x = [-2.4, 0, 2.4, -2.4, 2.4][i], z = [-3, -0.6, -1.4, 1.6, 2.4][i], y = H - 1.0; k.rod(k.roof, [x, H, z], [x, y + 0.14, z], 0.006, m.dark, 5); k.lathe(k.roof, [[0, 0], [0.09, 0.0], [0.15, 0.14], [0.13, 0.14], [0, 0.11]], k.c(terra), x, y, z); k.leaves(k.roof, x, y + 0.13, z, 12, 0.36, i % 2 ? dry : dry2, 5 + i, 0.15); }
  // 花台：架高的長桌擺滿盆栽
  const potOn = (g, x, y, z, r, i) => { k.lathe(g, [[0, 0], [r * 0.7, 0], [r * 0.95, r * 1.3], [r * 1.05, r * 1.3], [r * 1.05, r * 1.6], [r * 0.9, r * 1.6], [0, r * 1.4]], k.c(i % 4 === 1 ? 0xb9ad94 : terra), x, y, z); if (i % 5 !== 3) k.leaves(g, x, y + r * 1.4, z, 9, 0.24 + (i % 3) * 0.06, i % 2 ? dry : dry2, 20 + i, 0.8); };
  for (const [x, z, w, n] of [[-3.05, -1.5, 5.6, 9], [2.9, 0.7, 5.0, 8]]) k.table(x, z, Math.PI / 2, w, 0.8, 0.78, { top: white, leg: gr, lw: 0.07, t: 0.06, boxes: [[0, 0, 0.07, 0.7, 0, 0.72, 1], [0, 0, w - 0.3, 0.5, 0.78, 1.0, 1]], make: (g, h) => { k.box(g, 0.07, h, 0.7, gr, 0, h / 2, 0); for (let i = 0; i < n; i++) potOn(g, -w / 2 + 0.35 + i * (w - 0.7) / (n - 1), h, (i % 2 - 0.5) * 0.3, 0.09 + (i % 3) * 0.02, i + (x > 0 ? 7 : 0)); } });
  // 中央噴泉水盆
  k.put(0, -3.0, 0, [...k.round(0.85, 0, 0.42), [0, 0, 0.3, 0.3, 0.42, 1.0, 1]], (g) => { k.lathe(g, [[0, 0.02], [0.82, 0.02], [0.85, 0.1], [0.8, 0.14], [0.82, 0.36], [0.87, 0.42], [0.72, 0.42], [0.7, 0.24], [0, 0.22]], stone, 0, 0, 0, 40); k.lathe(g, [[0, 0.2], [0.14, 0.2], [0.09, 0.5], [0.12, 0.82], [0.36, 0.94], [0.38, 0.99], [0.3, 0.99], [0.08, 0.9], [0, 0.9]], stone); k.ball(g, stone, 0, 1.03, 0, 0.1, 0.14, 0.1); });
  k.bench(-0.2, 1.15, 0, 1.6, { seat: white, leg: gr, back: 0.86 }); k.pot(3.5, -2.7, 0.26, 0.46, terra, (g, y) => k.leaves(g, 0, y, 0, 18, 0.62, dry, 3)); k.pot(-3.4, 2.6, 0.3, 0.5, 0xb9ad94, (g, y) => { k.rod(g, [0, y, 0], [0.04, y + 0.75, 0], 0.025, m.wood, 8); k.leaves(g, 0.04, y + 0.7, 0, 20, 0.5, dry2, 9); }); k.pot(3.45, 3.95, 0.24, 0.42, terra, (g, y) => k.leaves(g, 0, y, 0, 14, 0.52, dry2, 13));
  k.table(-2.35, 4.5, 0, 1.5, 0.62, 0.86, { top: m.wood, leg: gr, make: (g, h) => { for (let i = 0; i < 3; i++) potOn(g, -0.5 + i * 0.24, h, -0.08, 0.075, 3); k.rod(g, [0.3, h + 0.02, 0.1], [0.55, h + 0.02, -0.05], 0.014, m.wood); k.box(g, 0.09, 0.006, 0.14, m.steel, 0.23, h + 0.018, 0.13, 1.0); } });
  k.door('z+', 0.9, 1.1, 2.3, gr, { frame: white, glass: k.c(0xc3cfc4) });

  const light = k.glow([-0.74, -0.65, 0.12], { patch: 1, lv: [0.4, 1.0, 1.9, 3.4, 1.8, 0.95] }), items = k.items(def.items, {
    label(g) { const b = new THREE.Group(); b.rotation.x = 0.1; b.position.y = 0.012; g.add(b); k.slab(b, 0.11, 0.005, 0.07, m.wood, (c, w, h) => { c.fillStyle = '#d8c7a0'; c.fillRect(0, 0, w, h); c.fillStyle = '#4b4236'; c.font = 'italic 25px serif'; c.fillText('Rosa sp.', 76, 58); c.strokeStyle = '#a23f33'; c.lineWidth = 4; c.beginPath(); c.moveTo(66, 50); c.lineTo(188, 48); c.stroke(); c.font = '46px "KaiTi","BiauKai",serif'; c.fillText('小　朵', 66, 122); }); k.box(b, 0.014, 0.005, 0.12, m.wood, 0, 0.002, 0.09); },
    seeds(g) { k.slab(g, 0.11, 0.01, 0.16, k.c(0xd9c8a2), (c, w, h) => { c.fillStyle = '#dccba6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4f6a4c'; c.lineWidth = 7; c.beginPath(); c.moveTo(128, 250); c.quadraticCurveTo(120, 180, 128, 120); c.stroke(); c.fillStyle = '#b1573c'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(128 + Math.cos(i * 1.047) * 28, 108 + Math.sin(i * 1.047) * 28, 19, 13, i * 1.047, 0, 7); c.fill(); } c.fillStyle = '#4b4236'; c.font = '36px "KaiTi","BiauKai",serif'; c.fillText('春天再打開', 38, 316); }); k.box(g, 0.112, 0.003, 0.03, k.c(0xb39a6a), 0, 0.0145, -0.066); for (let i = 0; i < 5; i++) k.ball(g, m.dark, 0.08 + (i % 2) * 0.014, 0.004, 0.02 + i * 0.013, 0.004, 0.003, 0.003); },
    glove(g) { const G = (c, x, y, z, s, r) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = r; q.scale.setScalar(s); g.add(q); const mm = k.c(c); k.ball(q, mm, 0, 0.012, 0, 0.04, 0.012, 0.05); k.box(q, 0.07, 0.016, 0.055, k.c(0xb1573c), 0, 0.011, 0.065); for (let i = 0; i < 4; i++) { const f = k.ball(q, mm, -0.03 + i * 0.02, 0.012, -0.07 + Math.abs(i - 1.6) * 0.008, 0.0105, 0.009, 0.038); f.rotation.y = (1.5 - i) * 0.09; } const t = k.ball(q, mm, 0.05, 0.012, -0.01, 0.011, 0.009, 0.034); t.rotation.y = -0.7; }; G(0x7d8a5e, 0, 0, 0, 1, 0.2); G(0xd2bf8c, 0.012, 0.022, 0.01, 0.62, 0.3); },
    can(g) { const c = k.c(0x5f8272); k.lathe(g, [[0, 0.003], [0.055, 0.003], [0.055, 0.1], [0.05, 0.1], [0.05, 0.012], [0, 0.012]], c); k.rod(g, [0.05, 0.03, 0], [0.13, 0.115, 0], 0.008, c); const r = k.cyl(g, 0.022, 0.009, 0.02, m.brass, 0.137, 0.123, 0, 18); r.rotation.z = -0.75; k.tube(g, [[-0.05, 0.09, 0], [-0.1, 0.1, 0], [-0.095, 0.04, 0], [-0.054, 0.025, 0]], 0.005, c); k.tube(g, [[-0.05, 0.1, 0], [0, 0.145, 0], [0.05, 0.1, 0]], 0.005, c); },
    sprout(g) { const e = k.c(0x4f3a28), v = k.c(0x5f9a45); for (let i = 0; i < 9; i++) k.ball(g, e, Math.cos(i * 0.7) * 0.035, 0.005, Math.sin(i * 0.7) * 0.032, 0.022, 0.012, 0.02); k.ball(g, e, 0, 0.007, 0, 0.032, 0.014, 0.03); k.tube(g, [[0, 0.01, 0], [0.004, 0.05, 0.002], [-0.002, 0.085, 0]], 0.0032, v); for (const s of [-1, 1]) { const l = k.ball(g, v, s * 0.026, 0.092, 0, 0.026, 0.003, 0.013); l.rotation.z = s * 0.45; } const l = k.ball(g, k.c(0x7ab35a), 0, 0.1, 0.004, 0.006, 0.014, 0.005); l.rotation.x = 0.2; },
  });
  return k.finish({ paint: tiles(0.5, [180, 172, 150], [168, 162, 144]), pattern, alpha: 0.84, floorMat: { gloss: 0.95 }, light, items, env: { wall: 0x7f8672, floor: 0x7d7a66 } });
}

// 地板圖案：從門口長到最裡面的一株大花
function pattern(p) {
  const g = '#3f6448', r = '#b1573c', y = '#c39a3e'; p.ink(g, 0.24); p.line([[-0.6, 4.7], [0.3, 3.4], [-0.35, 2.1], [0.2, 0.9], [0, -0.4]]);
  const leaf = (x, y0, rot, s) => p.at(x, y0, rot, s, () => { p.ink(g); p.fill([[0, 0], [0.55, -0.5], [1.4, -0.52], [2.3, 0], [1.4, 0.45], [0.5, 0.4]]); p.cut(() => { p.ink('#000', 0.05); p.line([[0.2, 0], [2.0, -0.02]], false); for (let i = 0; i < 4; i++) { p.line([[0.55 + i * 0.36, 0], [0.8 + i * 0.36, -0.3]], false); p.line([[0.55 + i * 0.36, 0], [0.8 + i * 0.36, 0.27]], false); } }); });
  leaf(0.1, 3.35, -0.45, 1.25); leaf(-0.2, 2.4, Math.PI + 0.45, 1.3); leaf(0.05, 1.3, -0.5, 1.15); leaf(0.1, 0.5, Math.PI + 0.55, 1.05); leaf(-0.1, 4.0, Math.PI + 0.25, 0.95);
  for (let i = 0; i < 12; i++) p.at(0, -1.9, i * 0.5236, 1, () => { p.ink(i % 2 ? r : '#c9774f'); p.fill([[0, -0.7], [0.5, -1.35], [0.42, -2.2], [0, -2.6], [-0.42, -2.2], [-0.5, -1.35]]); p.cut(() => { p.ink('#000', 0.05); p.line([[0, -1.0], [0, -2.1]], false); }); });
  p.cut(() => { p.ink('#000'); p.disc(0, -1.9, 1.02); }); p.ink(y); p.disc(0, -1.9, 0.92); p.cut(() => { p.ink('#000'); for (let i = 0; i < 46; i++) { const a = i * 2.4, d = Math.sqrt(i / 46) * 0.8; p.disc(Math.cos(a) * d, -1.9 + Math.sin(a) * d, 0.04); } });
  const bee = (x, y0, rot) => p.at(x, y0, rot, 0.9, () => { p.ink('#5d6f74'); p.disc(-0.1, -0.3, 0.16, 0.3, -0.3); p.disc(0.2, -0.3, 0.16, 0.3, 0.3); p.ink(y); p.disc(0, 0, 0.4, 0.24); p.ink('#3a3630', 0.08); for (const d of [-0.16, 0.02, 0.2]) p.line([[d, -0.2], [d, 0.2]], false); }); bee(3.1, -4.1, 0.3); bee(-3.1, -4.2, -0.4); bee(3.2, 1.8, -0.2); bee(-2.9, 1.0, 0.4);
}
