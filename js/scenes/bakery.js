// 麵包店 7x7 公尺
import { Room, THREE, wallTex, tiles } from '../room.js';

const def = {
  id: 'bakery', name: '麵包店', W: 7, D: 7, H: 2.9, radius: 0.35, dust: 0.08, north: true,
  start: { x: 0.6, z: 2.8, yaw: 0.1, pitch: -0.48 }, canister: { x: -0.6, z: 2.9 },
  items: [
    { id: 'recipe', name: '手寫食譜', text: '「糖減半，她不愛太甜。」減半兩個字畫了三條線。', x: 0.3, z: 1.45, r: 0.2, h: 0.045 },
    { id: 'cutter', name: '星形餅乾模', text: '有一個角被壓彎，又小心扳了回來。', x: -2.6, z: 1.2, r: 0.18, h: 0.055 },
    { id: 'candle', name: '數字蠟燭', text: '一個 7、一個 0，都還沒有點過。', x: 2.4, z: 0.35, r: 0.19, h: 0.05 },
    { id: 'ribbon', name: '蛋糕緞帶', text: '剪好了長度，卻一直沒有打結。', x: -1.6, z: -1.3, r: 0.2, h: 0.05 },
    { id: 'order', name: '訂單存根', text: '取貨日那一格寫著：「等她回來。」', x: 2.7, z: -2.6, r: 0.18, h: 0.045 },
  ],
  build,
};
export default def;

function build(scene, opt) {
  const k = new Room(scene, def, opt), { m, root, D, H } = k, oak = k.wood([168, 122, 78]), cream = k.c(0xdccfb2), brk = k.c(0x8a4f36), dk = k.c(0x4a3226), crust = k.c(0xb0713a), crust2 = k.c(0xc99150);
  k.window('x+', -1.9, -0.1, 0.95, 2.4, { sun: true, nu: 2, nv: 2, col: [1.18, 1.03, 0.8], sky: 0xfff0d6, frame: dk }); k.window('x+', 1.0, 2.6, 0.95, 2.4, { sun: true, nu: 2, nv: 2, col: [1.18, 1.03, 0.8], sky: 0xfff0d6, frame: dk });
  k.walls(k.L({ map: wallTex([222, 206, 174], [152, 92, 66], 1.1, { H, lowStyle: 'tile', rail: [96, 58, 42] }) }), { su: 0.5, sv: 1 / H, ceil: k.c(0xb9ab92), base: dk });
  k.beamsX(3, H - 0.09, 0.18, 0.16, k.c(0x6b4a34)); for (const x of [-1.4, 1]) k.pendant(x, 0.9, H - 0.75, { col: 0x8a4f36, r: 0.17 });
  const loaf = (g, x, y, z, s = 1, r = 0) => { const q = k.ball(g, crust, x, y + 0.035 * s, z, 0.11 * s, 0.05 * s, 0.05 * s); q.rotation.y = r; for (let i = -1; i < 2; i++) k.box(g, 0.012, 0.004, 0.05 * s, crust2, x + i * 0.05 * s * Math.cos(r), y + 0.082 * s, z - i * 0.05 * s * Math.sin(r), r + 0.5); }, bun = (g, x, y, z, s = 1) => k.ball(g, crust2, x, y + 0.03 * s, z, 0.05 * s, 0.036 * s, 0.05 * s);
  // 磚窯
  k.put(-2.35, -2.72, 0, [[0, 0, 2.1, 1.3, 0, 2.0]], (g) => { const b = brick(k); k.box(g, 2.06, 1.98, 1.26, b, 0, 0.99, 0); k.box(g, 2.1, 0.07, 1.3, dk, 0, 1.96, 0); k.box(g, 1.2, 0.08, 0.1, cream, 0, 0.92, 0.66); const a = k.cyl(g, 0.46, 0.46, 0.06, dk, 0, 1.12, 0.63, 36); a.rotation.x = Math.PI / 2; k.box(g, 0.92, 0.2, 0.064, dk, 0, 1.05, 0.63); const c = k.cyl(g, 0.38, 0.38, 0.07, m.black, 0, 1.13, 0.632, 36); c.rotation.x = Math.PI / 2; k.box(g, 0.76, 0.16, 0.074, m.black, 0, 1.05, 0.632); k.box(g, 0.7, 0.34, 0.04, m.dark, 0, 0.42, 0.63); k.box(g, 0.16, 0.03, 0.05, m.brass, 0, 0.5, 0.67); });
  k.box(root, 0.7, H - 1.98, 0.7, brick(k), -2.35, 1.98 + (H - 1.98) / 2, -2.95);
  // 櫃台與玻璃櫃、麵包架
  k.put(1.75, -1.15, 0, [[0, 0, 2.5, 0.62, 0, 1.02], [0.45, 0.02, 1.4, 0.48, 1.02, 1.4, 1]], (g) => { k.box(g, 2.46, 0.96, 0.56, cream, 0, 0.48, 0); k.box(g, 2.5, 0.05, 0.62, oak, 0, 0.995, 0); for (let i = 0; i < 5; i++) k.box(g, 0.42, 0.66, 0.02, brk, -0.98 + i * 0.49, 0.5, 0.285); const gl = k.L({ color: 0xdfe8e6, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }); const q = k.box(g, 1.4, 0.36, 0.46, gl, 0.45, 1.2, 0.02); q.castShadow = false; for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(g, 0.018, 0.36, 0.018, m.brass, 0.45 + a * 0.7, 1.2, 0.02 + b * 0.23); k.box(g, 1.42, 0.02, 0.48, oak, 0.45, 1.39, 0.02); loaf(g, 0.05, 1.03, 0.05, 1, 0.3); loaf(g, 0.36, 1.03, 0.0, 1.1, -0.2); for (let i = 0; i < 4; i++) bun(g, 0.62 + (i % 2) * 0.13, 1.03, -0.04 + (i >> 1) * 0.13, 1.1); k.box(g, 0.34, 0.16, 0.26, m.dark, -0.85, 1.1, 0); k.box(g, 0.3, 0.02, 0.1, k.c(0xc9bfa6), -0.85, 1.19, 0.05); });
  k.shelves(-3.26, 0.35, Math.PI / 2, 2.0, 0.42, 1.9, 4, oak, (g, y, h, i) => { for (let j = 0; j < 5; j++) (i + j) % 3 ? loaf(g, -0.78 + j * 0.39, y, 0.02, 1.15, 0.9 + j * 0.2) : [0, 1, 2].forEach((q) => bun(g, -0.86 + j * 0.39 + q * 0.09, y, 0.03 * (q % 2), 1)); }, { back: dk });
  // 工作台、擀麵棍、麵粉袋、攪拌桶
  k.table(-0.95, 0.35, 0.03, 1.9, 0.85, 0.84, { top: oak, leg: dk, lw: 0.08, make: (g, h) => { const r = k.cyl(g, 0.033, 0.033, 0.36, m.wood, -0.4, h + 0.034, 0.1, 18); r.rotation.set(0, 0.5, Math.PI / 2); k.lathe(g, [[0, 0.004], [0.09, 0.004], [0.16, 0.11], [0.15, 0.11], [0.08, 0.02], [0, 0.02]], cream, 0.45, h, 0); k.box(g, 0.3, 0.03, 0.22, m.dark, 0.06, h + 0.015, 0.2, 0.1); for (let i = 0; i < 4; i++) bun(g, -0.0 + (i % 2) * 0.12, h + 0.03, 0.16 + (i >> 1) * 0.09, 0.8); } });
  const sack = (g, x, y, z, r, c = 0xd2c6a6) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = r; g.add(q); k.ball(q, k.c(c), 0, 0.27, 0, 0.23, 0.29, 0.17); k.ball(q, k.c(c), 0, 0.56, 0, 0.1, 0.06, 0.07); k.cyl(q, 0.07, 0.07, 0.02, brk, 0, 0.52, 0, 16); k.cyl(q, 0.08, 0.08, 0.01, brk, 0, 0.3, 0.166, 24).rotation.x = Math.PI / 2; };
  k.put(3.12, -2.02 - 0.0, 0.1, [[0, 0, 0.46, 0.4, 0, 0.56]], (g) => sack(g, 0, 0, 0, -1.2)); k.put(-3.1, 2.95, 0.4, [[0, 0, 0.46, 0.36, 0, 0.56]], (g) => sack(g, 0, 0, 0, 0, 0xc4b794)); k.put(-2.5, 3.05, 0, [[0, 0, 0.46, 0.36, 0, 0.56]], (g) => sack(g, 0, 0, 0, 0.1));
  k.table(2.35, 2.0, 0, 0.8, 0.8, 0.74, { top: cream, leg: dk, lw: 0.05, make: (g, h) => { k.lathe(g, [[0, 0], [0.07, 0], [0.075, 0.008], [0, 0.008]], cream, 0.1, h, 0.1); bun(g, 0.1, h + 0.008, 0.1, 0.9); k.lathe(g, [[0, 0], [0.03, 0], [0.036, 0.08], [0.033, 0.08], [0, 0.01]], brk, -0.16, h, -0.08); } }); k.chair(1.62, 2.0, Math.PI / 2, { seat: oak, leg: dk }); k.chair(2.38, 2.75, Math.PI, { seat: oak, leg: dk });
  k.door('z+', 0.6, 1.0, 2.15, brk, { frame: dk, glass: k.c(0xb9c0b4) }); k.poster('z-', 0.5, 2.05, 1.5, 0.95, (c, w, h) => { c.fillStyle = '#2c332f'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(236,228,206,.86)'; c.font = `${h * 0.135}px "KaiTi","BiauKai","Noto Sans TC",serif`; ['今日出爐', '鄉村麵包　早上七點', '紅豆小圓　早上九點', '生日蛋糕　請先預訂'].forEach((t, i) => c.fillText(t, w * 0.08, h * (0.22 + i * 0.22))); }, { frame: oak });

  const light = k.glow([-0.74, -0.64, 0.14], { patch: 0 }), items = k.items(def.items, {
    recipe(g) { k.note(g, 0.16, 0.2, (c, w, h) => { c.fillStyle = '#5a4636'; c.font = '24px "KaiTi","BiauKai",serif'; ['麵粉　三百', '蛋　　四顆', '奶油　八十', '糖　　減半', '烤到有香味為止'].forEach((t, i) => c.fillText(t, 26, 52 + i * 48)); c.strokeStyle = '#b1452f'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(96, 204 + i * 7); c.lineTo(152, 202 + i * 7); c.stroke(); } c.fillStyle = 'rgba(150,100,50,.2)'; c.beginPath(); c.arc(190, 240, 38, 0, 7); c.fill(); }); },
    cutter(g) { const P = []; for (let i = 0; i <= 10; i++) { const a = i * 0.6283 - 1.57, r = i % 2 ? 0.026 : i === 4 ? 0.048 : 0.058; P.push([Math.cos(a) * r, Math.sin(a) * r]); } for (let i = 0; i < 10; i++) { const [a, b] = [P[i], P[i + 1]], q = k.box(g, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.001, 0.026, 0.0018, m.steel, (a[0] + b[0]) / 2, 0.016, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0])); q.castShadow = true; } },
    candle(g) { const w = k.c(0xe7ddc4), r = k.c(0xb1573c); k.box(g, 0.05, 0.014, 0.014, w, -0.045, 0.01, -0.035); k.box(g, 0.075, 0.014, 0.014, w, -0.032, 0.01, 0.0, 1.15); k.tube(g, [[0.045, 0.01, -0.035], [0.07, 0.01, 0], [0.045, 0.01, 0.036], [0.02, 0.01, 0]], 0.0075, w, true); for (const x of [-0.05, 0.045]) { k.rod(g, [x, 0.01, 0.034], [x - 0.004, 0.006, 0.085], 0.0022, m.wood); k.rod(g, [x, 0.012, -0.036], [x, 0.014, -0.052], 0.001, m.black); } for (let i = 0; i < 4; i++) k.ball(g, r, 0.045 + Math.cos(i * 1.57) * 0.024, 0.017, Math.sin(i * 1.57) * 0.035, 0.003); },
    ribbon(g) { const r = k.L({ color: 0xb1573c, side: THREE.DoubleSide }), n = 60, q = new THREE.PlaneGeometry(1, 1, n, 1), p = q.attributes.position; for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const t = i / n, a = t * 15, R = 0.02 + t * 0.055, id = j * (n + 1) + i, o = j * 0.018, e = Math.max(0, t - 0.8) * 0.5; p.setXYZ(id, Math.cos(a) * R + e, 0.003 + o, Math.sin(a) * R + e * 0.7); } q.computeVertexNormals(); k.mesh(g, q, r); },
    order(g) { k.note(g, 0.12, 0.16, (c, w, h) => { c.fillStyle = '#8a4f36'; c.font = '700 30px "Noto Sans TC","PingFang TC",serif'; c.fillText('蛋糕訂單', 22, 44); c.strokeStyle = '#b09a78'; for (let i = 0; i < 4; i++) c.strokeRect(20, 66 + i * 58, w - 40, 58); c.fillStyle = '#4b4236'; c.font = '27px "KaiTi","BiauKai",serif'; ['八吋　一個', '字：生日快樂', '取貨日', '　等她回來。'].forEach((t, i) => c.fillText(t, 32, 104 + i * 58)); }, { bg: '#ecd9b6', curl: 3 }); },
  });
  return k.finish({ paint: tiles(0.35, [192, 176, 146], [172, 140, 112]), pattern, alpha: 0.86, floorMat: { gloss: 1.05 }, light, items, env: { wall: 0x8a7458, floor: 0x8a7a60 } });
}
function brick(k) { if (k._bk) return k._bk; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#6a5c4e'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const v = 0.8 + ((x * 7 + y * 13 + 40) % 9) * 0.045; g.fillStyle = `rgb(${156 * v | 0},${88 * v | 0},${62 * v | 0})`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.repeat.set(2, 2); return (k._bk = k.L({ map: t })); }

// 地板圖案：三層大蛋糕，頂上是一根蠟燭
function pattern(p) {
  const a = '#8f4a36', b = '#c08a42', c = '#5a6a5c';
  const tier = (y, w, h, col) => { p.ink(col); p.fill([[-w, y], [w, y], [w, y + h], [-w, y + h]], false); p.ink(b); const n = Math.round(w * 2 / 0.42), s = w * 2 / n; for (let i = 0; i < n; i++) p.disc(-w + (i + 0.5) * s, y + 0.1, s * 0.5, 0.3); p.fill([[-w, y - 0.1], [w, y - 0.1], [w, y + 0.12], [-w, y + 0.12]], false); p.cut(() => { p.ink('#000', 0.05); p.line([[-w, y + h], [w, y + h]], false); }); };
  p.ink(c); p.disc(0, 2.62, 3.15, 0.34); tier(1.15, 2.6, 1.4, a); tier(-0.3, 1.85, 1.35, c); tier(-1.6, 1.15, 1.2, a);
  p.ink(b); p.fill([[-0.14, -2.75], [0.14, -2.75], [0.14, -1.7], [-0.14, -1.7]], false); p.ink('#c0622f'); p.fill([[0, -3.35], [0.2, -3.0], [0.13, -2.8], [-0.13, -2.8], [-0.2, -3.0]]);
  p.cut(() => { p.ink('#000'); for (let i = 0; i < 6; i++) p.star(-2.1 + i * 0.84, 2.05, 0.24); for (let i = 0; i < 5; i++) p.disc(-1.4 + i * 0.7, 0.52, 0.14); for (let i = 0; i < 3; i++) p.star(-0.7 + i * 0.7, -0.92, 0.2); });
  p.ink(b); for (const [x, y, s] of [[-2.4, -2.4, 0.36], [2.3, -2.7, 0.3], [-2.9, -0.6, 0.22], [2.9, -0.4, 0.26], [1.7, -1.5, 0.18], [-1.75, -1.4, 0.18]]) p.star(x, y, s);
}
