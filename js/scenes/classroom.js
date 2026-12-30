// 教室 9x8 公尺
import { Room, THREE, wallTex, woodFloor } from '../room.js';

const def = {
  id: 'classroom', name: '教室', W: 9, D: 8, H: 3.2, radius: 0.4, dust: 0.08, brick: 7, north: true,
  start: { x: 1.1, z: 3.3, yaw: 0.05, pitch: -0.48 }, canister: { x: -0.25, z: 3.35 },
  items: [
    { id: 'memo', name: '摺小的紙條', text: '「放學等我。」背面有人回：「好。」', x: 1.15, z: 1.3, r: 0.17, h: 0.045 },
    { id: 'eraser', name: '半塊橡皮擦', text: '從中間切開的，切口上寫著一半的名字。', x: -1.1, z: 0.2, r: 0.17, h: 0.05 },
    { id: 'plane', name: '紙飛機', text: '機翼上寫著：「給窗邊第三個。」', x: 3.55, z: -0.4, r: 0.22, h: 0.055 },
    { id: 'seat', name: '座位表', text: '有兩個名字被箭頭換過位置，換成隔壁。', x: -1.3, z: -2.2, r: 0.22, h: 0.045 },
    { id: 'flower', name: '畢業胸花', text: '兩朵別在一起，緞帶打了同一個結。', x: -3.3, z: 2.9, r: 0.2, h: 0.055 },
  ],
  build,
};
export default def;

function build(scene, opt) {
  const k = new Room(scene, def, opt), { m, root, D, H } = k, green = k.c(0x5d7466), top = k.wood([176, 142, 100]), pale = k.c(0xd8d2c2);
  for (const z of [-2.5, 0, 2.5]) k.window('x+', z - 0.95, z + 0.95, 1.05, 2.65, { sun: true, nu: 2, nv: 2, col: [1.15, 1.05, 0.85], sky: 0xfff4de, frame: pale });
  k.walls(k.L({ map: wallTex([206, 202, 186], [108, 134, 120], 1.0, { H, lowStyle: 'plain', rail: [84, 104, 92] }) }), { su: 0.5, sv: 1 / H, ceil: k.c(0xb9b5a9), base: k.c(0x4b4a44) });
  k.beamsX(3, H - 0.08, 0.16, 0.2, k.c(0xa8a498)); for (const x of [-2.3, 1.9]) for (const z of [-1.6, 1.6]) { k.box(k.roof, 0.26, 0.05, 1.5, k.c(0x8e8c84), x, H - 0.36, z); for (const s of [-0.6, 0.6]) k.rod(k.roof, [x, H - 0.34, z + s], [x, H, z + s], 0.006, m.dark, 5); }
  // 黑板與講台
  k.poster('z-', -0.2, 1.62, 4.4, 1.2, (c, w, h) => {
    c.fillStyle = '#2f4a3f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(214,226,214,.035)'; c.beginPath(); c.ellipse((i * 137) % w, (i * 71) % h, 90, 16, i, 0, 7); c.fill(); }
    c.strokeStyle = c.fillStyle = 'rgba(236,236,224,.78)'; c.font = `${h * 0.2}px "KaiTi","BiauKai","Noto Sans TC",serif`; c.fillText('最後一堂課', w * 0.07, h * 0.32); c.font = `${h * 0.13}px "KaiTi","BiauKai","Noto Sans TC",serif`; c.fillText('值日生：都來', w * 0.75, h * 0.88);
    c.lineWidth = 3; c.beginPath(); c.arc(w * 0.55, h * 0.45, h * 0.2, 0, 7); c.moveTo(w * 0.55, h * 0.45); c.lineTo(w * 0.55 + h * 0.2, h * 0.45); c.moveTo(w * 0.36, h * 0.7); c.lineTo(w * 0.36 + h * 0.4, h * 0.7); c.lineTo(w * 0.36, h * 0.24); c.closePath(); c.stroke();
  }, { frame: m.wood, px: 220 });
  k.on('z-', -0.2, 0.98, 0.05, (g) => { k.box(g, 4.4, 0.03, 0.09, m.wood, 0, 0, 0); for (const [x, c] of [[-1.2, 0xe9e6dc], [-1.05, 0xd8a59a], [0.8, 0xe9e6dc]]) k.box(g, 0.08, 0.016, 0.016, k.c(c), x, 0.022, 0.01); k.box(g, 0.16, 0.05, 0.06, k.c(0x54606a), 1.5, 0.04, 0); });
  k.on('z-', 3.25, 2.35, 0.03, (g) => { k.cyl(g, 0.19, 0.19, 0.05, m.dark, 0, 0, 0, 30).rotation.x = Math.PI / 2; k.cyl(g, 0.17, 0.17, 0.052, k.c(0xe6e0d0), 0, 0, 0.002, 30).rotation.x = Math.PI / 2; k.rod(g, [0, 0, 0.032], [0.06, 0.07, 0.032], 0.006, m.black, 5); k.rod(g, [0, 0, 0.032], [-0.02, -0.12, 0.032], 0.004, m.black, 5); });
  k.table(2.55, -2.6, 0, 1.35, 0.65, 0.78, { top, leg: m.wood, make: (g, h) => { k.box(g, 1.2, 0.36, 0.03, top, 0, h - 0.24, 0.27); for (const [x, w, i] of [[-0.4, 0.26, 0], [-0.4, 0.24, 1], [-0.38, 0.25, 2]]) k.box(g, w, 0.035, 0.19, k.c([0x6d4438, 0x4e6470, 0x8b7a52][i]), x, h + 0.018 + i * 0.036, -0.02, i * 0.12); }, boxes: [[-0.4, 0, 0.28, 0.24, 0.78, 0.89, 1]] });
  // 課桌椅
  const legs = k.c(0x6e7678);
  for (const x of [-2.2, 0, 2.2]) for (const z of [-0.95, 0.6, 2.15]) {
    const a = ((x * 7 + z * 13) % 1) * 0.09; k.table(x, z, a, 0.68, 0.46, 0.7, { top, leg: legs, t: 0.03, lw: 0.035, skirt: 0.0, make: (g, h) => { k.box(g, 0.6, 0.09, 0.36, k.c(0x7f8a8c), 0, h - 0.09, 0.02); } });
    k.chair(x + 0.03, z + 0.52, Math.PI + a * 2, { seat: top, leg: legs, w: 0.38, h: 0.42, back: 0.78, slats: 2 });
  }
  // 置物櫃、掃具櫃、門
  k.cabinet(-4.28, -0.6, Math.PI / 2, 3.2, 0.4, 1.15, green, { cols: 8, rows: 3, trim: k.c(0x43564b), knob: m.steel }); k.cabinet(-4.22, 3.55, Math.PI / 2, 0.8, 0.5, 1.85, green, { cols: 1, trim: k.c(0x43564b), knob: m.steel });
  k.door('z+', 3.1, 0.95, 2.1, k.c(0x8c9c8e), { frame: pale }); k.poster('z+', -0.9, 1.75, 3.1, 1.1, (c, w, h) => { c.fillStyle = '#a5855a'; c.fillRect(0, 0, w, h); const pal = ['#c96f4a', '#5b7f8c', '#d9b65c', '#7d9465', '#e4dccb']; for (let i = 0; i < 14; i++) { const x = 20 + (i % 7) * (w / 7), y = 16 + (i / 7 | 0) * (h / 2.1); c.save(); c.translate(x, y); c.rotate(((i * 37) % 10 - 5) * 0.012); c.fillStyle = '#ece5d4'; c.fillRect(0, 0, w / 8.6, h / 2.6); c.fillStyle = pal[i % 5]; c.beginPath(); c.arc(w / 17, h / 6, h / 11, 0, 7); c.fill(); c.fillStyle = pal[(i + 2) % 5]; c.fillRect(w / 60, h / 3.8, w / 10.6, h / 16); c.restore(); } }, { frame: m.wood });

  const light = k.glow([-0.72, -0.66, 0.16], { patch: 1 });
  const pap = 'rgba(72,66,58,.9)', items = k.items(def.items, {
    memo(g) { k.note(g, 0.13, 0.17, (c, w, h) => { c.strokeStyle = 'rgba(110,130,150,.45)'; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(0, i * h / 9); c.lineTo(w, i * h / 9); c.stroke(); } c.fillStyle = pap; c.font = '38px "KaiTi","BiauKai",serif'; c.fillText('放學等我。', 30, h * 0.45); c.strokeStyle = 'rgba(0,0,0,.16)'; for (const y of [0.33, 0.66]) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); } }, { curl: 3.2 }); },
    eraser(g) { k.box(g, 0.05, 0.022, 0.034, k.c(0xe7e2d8), 0, 0.012, 0); k.box(g, 0.034, 0.024, 0.036, k.c(0x4f7088), -0.01, 0.012, 0); k.box(g, 0.001, 0.014, 0.02, m.black, 0.0255, 0.012, 0); },
    plane(g) { const p = k.L({ color: 0xe8e2d2, side: THREE.DoubleSide }), tri = (a, b, c) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); q.computeVertexNormals(); k.mesh(g, q, p); }; const n = [0, 0.028, -0.15]; for (const s of [-1, 1]) { tri(n, [s * 0.008, 0.045, 0.11], [s * 0.1, 0.05, 0.11]); tri(n, [s * 0.008, 0.045, 0.11], [0, 0.004, 0.11]); } k.box(g, 0.05, 0.001, 0.004, m.dark, 0.045, 0.051, 0.07, -0.2); },
    seat(g) { k.note(g, 0.27, 0.2, (c, w, h) => { c.strokeStyle = '#7b7364'; for (let i = 0; i < 20; i++) c.strokeRect(18 + (i % 5) * 45, 34 + (i / 5 | 0) * 37, 38, 28); c.fillStyle = pap; for (let i = 0; i < 20; i++) c.fillRect(26 + (i % 5) * 45, 46 + (i / 5 | 0) * 37, 22, 4); c.strokeStyle = '#b1452f'; c.lineWidth = 4; c.beginPath(); c.arc(126, 88, 34, 3.5, 6.0); c.stroke(); c.beginPath(); c.moveTo(148, 78); c.lineTo(161, 80); c.lineTo(158, 66); c.stroke(); }); },
    flower(g) { for (const [x, z, q] of [[-0.028, 0, 0xb4483c], [0.03, 0.012, 0xd9a0a0]]) { for (let i = 0; i < 9; i++) { const a = i * 0.698; k.ball(g, k.c(q), x + Math.cos(a) * 0.02, 0.022, z + Math.sin(a) * 0.02, 0.014, 0.009, 0.014); } k.ball(g, k.c(0xe2c069), x, 0.03, z, 0.01, 0.008, 0.01); } for (const s of [-1, 1]) k.box(g, 0.018, 0.002, 0.1, k.c(0xc9b36a), s * 0.014, 0.008, 0.06, s * 0.18); k.rod(g, [-0.03, 0.008, -0.03], [0.04, 0.008, -0.028], 0.002, m.steel); },
  });
  return k.finish({ paint: woodFloor([184, 158, 120], 0.12), pattern, alpha: 0.82, floorMat: { gloss: 1.1 }, light, items, env: { wall: 0x77796c, floor: 0x9a8566 } });
}

// 地板圖案：全班一起畫的紙飛機，拖著長長的航線
function pattern(p) {
  p.ink('#2f5a70', 0.09); p.dash(0.26, 0.2); p.line([[-4.1, 3.5], [-2.6, 3.0], [-1.0, 3.35], [0.8, 2.9], [2.6, 3.1], [3.6, 2.0], [3.1, 0.7], [1.7, 0.75], [1.5, 2.0], [0.2, 2.2], [-1.6, 1.7], [-2.1, 0.9]]); p.dash();
  p.at(-0.5, -0.75, 0.55, 1.18, () => { p.ink('#2f5a70'); p.fill([[0, -2.35], [2.0, 1.35], [0.42, 0.85]], false); p.fill([[0, -2.35], [-2.0, 1.35], [-0.42, 0.85]], false); p.ink('#b1573c'); p.fill([[0, -2.1], [0.3, 0.95], [0, 1.75], [-0.3, 0.95]], false); });
  p.ink('#c1893a'); p.star(3.4, -2.9, 0.5); p.star(-3.5, -2.9, 0.38); p.star(-3.5, 1.6, 0.42); p.star(3.7, 3.4, 0.28);
  p.ink('#2f5a70', 0.07); for (const [x, y, s] of [[2.7, -1.2, 1], [-3.2, -0.6, 0.85]]) p.at(x, y, 0, s, () => p.line([[-0.7, 0.2], [-0.62, -0.08], [-0.3, -0.12], [-0.1, -0.36], [0.24, -0.3], [0.36, -0.08], [0.66, -0.04], [0.7, 0.2]], true, true));
}
