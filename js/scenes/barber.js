// 理髮廳 6x8 公尺
import { Room, THREE, wallTex, tiles } from '../room.js';

const def = {
  id: 'barber', name: '理髮廳', W: 6, D: 8, H: 2.9, radius: 0.35, dust: 0.08,
  start: { x: 0.4, z: 3.3, yaw: 0.05, pitch: -0.48 }, canister: { x: -0.7, z: 3.3 },
  items: [
    { id: 'lock', name: '一小撮胎毛', text: '綁著紅線，紙包上寫著「第一次，沒哭」。', x: 0.6, z: 1.7, r: 0.18, h: 0.045 },
    { id: 'comb', name: '黑色扁梳', text: '缺了兩根齒，柄上刻著店名第一個字。', x: -0.9, z: -0.45, r: 0.19, h: 0.045 },
    { id: 'pic', name: '泛黃的照片', text: '小男孩坐在墊高的椅子上，後面的人笑得比他開心。', x: 1.3, z: -1.1, r: 0.2, h: 0.045 },
    { id: 'book', name: '預約簿', text: '每個月同一天、同一個名字，寫了三十年。', x: -1.6, z: 2.6, r: 0.22, h: 0.055 },
    { id: 'invite', name: '喜帖', text: '「請務必來。頭髮也想請您剪。」', x: 0.3, z: -3.2, r: 0.2, h: 0.045 },
  ],
  build,
};
export default def;

function build(scene, opt) {
  const k = new Room(scene, def, opt), { m, root, W, D, H } = k, mint = k.c(0x7fa392), cream = k.c(0xddd6c2), dk = k.c(0x3c3a36), red = k.c(0xa23f33), oak = k.wood([140, 98, 64]);
  k.window('x+', -1.2, 0.8, 0.95, 2.4, { sun: true, nu: 3, nv: 1, col: [1.15, 1.04, 0.84], sky: 0xfff2dc, frame: cream }); k.window('x+', 1.6, 3.2, 0.95, 2.4, { sun: true, nu: 2, nv: 1, col: [1.15, 1.04, 0.84], sky: 0xfff2dc, frame: cream });
  k.walls(k.L({ map: wallTex([210, 204, 184], [112, 150, 134], 1.1, { H, lowStyle: 'tile', rail: [78, 108, 96] }) }), { su: 0.5, sv: 1 / H, ceil: k.c(0xb6b2a2), base: dk });
  for (const z of [-1.8, 0.4, 2.4]) k.pendant(-0.6, z, H - 0.6, { kind: 'globe', r: 0.13 });
  // 鏡台三組：檯面懸空，椅子三張
  const mir = k.met(0xaebbbd, 0.08, 1);
  for (let i = 0; i < 3; i++) {
    const z = -2.4 + i * 1.75; k.put(-2.78, z, Math.PI / 2, [[0, 0, 1.45, 0.42, 0.56, 0.84]], (g) => { k.box(g, 1.45, 0.05, 0.42, cream, 0, 0.815, 0); k.box(g, 1.4, 0.22, 0.38, oak, 0, 0.68, -0.01); for (const s of [-0.35, 0.35]) { k.box(g, 0.62, 0.16, 0.015, m.wood, s, 0.68, 0.185); k.ball(g, m.brass, s, 0.68, 0.2, 0.013); } const B = [[0x3f6f64, 0.15, 0.03], [0xa23f33, 0.19, 0.026], [0xc9b88e, 0.12, 0.035]]; B.forEach(([c, h, r], j) => { k.cyl(g, r, r, h, k.c(c), -0.5 + j * 0.1, 0.84 + h / 2, -0.06, 16); k.cyl(g, r * 0.4, r * 0.5, 0.04, m.steel, -0.5 + j * 0.1, 0.86 + h, -0.06, 12); }); k.box(g, 0.24, 0.02, 0.16, k.c(0xe4e0d4), 0.42, 0.85, 0.05, 0.2); });
    k.on('x-', z, 1.55, 0.02, (g) => { const q = k.box(g, 1.1, 1.05, 0.03, mir, 0, 0, 0); q.castShadow = false; for (const s of [-1, 1]) { k.box(g, 0.05, 1.15, 0.05, m.brass, s * 0.57, 0, 0.005); k.box(g, 1.18, 0.05, 0.05, m.brass, 0, s * 0.55, 0.005); } });
    k.put(-1.65, z, -Math.PI / 2 + (i - 1) * 0.16, [[0, 0, 0.6, 0.56, 0.36, 0.56], [0, -0.3, 0.54, 0.12, 0.56, 1.12, 1], [-0.33, 0.02, 0.09, 0.46, 0.56, 0.74, 1], [0.33, 0.02, 0.09, 0.46, 0.56, 0.74, 1], [0, 0, 0.12, 0.12, 0.05, 0.36, 1], [0, 0, 0.5, 0.5, 0, 0.05, 1], [0, 0.46, 0.4, 0.14, 0.2, 0.26, 1]], (g) => {
      k.cyl(g, 0.27, 0.29, 0.045, m.steel, 0, 0.023, 0, 30); k.cyl(g, 0.055, 0.065, 0.34, m.steel, 0, 0.21, 0, 18); k.box(g, 0.56, 0.13, 0.52, red, 0, 0.48, 0); k.box(g, 0.6, 0.05, 0.56, m.steel, 0, 0.39, 0); const b = k.box(g, 0.5, 0.56, 0.1, red, 0, 0.84, -0.3); b.rotation.x = -0.1; k.box(g, 0.28, 0.16, 0.08, red, 0, 1.2, -0.34); for (const s of [-1, 1]) { k.box(g, 0.07, 0.05, 0.44, dk, s * 0.33, 0.72, 0.02); k.rod(g, [s * 0.33, 0.7, 0.18], [s * 0.3, 0.42, 0.18], 0.014, m.steel); k.rod(g, [s * 0.33, 0.7, -0.14], [s * 0.3, 0.42, -0.14], 0.014, m.steel); k.rod(g, [s * 0.14, 0.4, 0.26], [s * 0.14, 0.24, 0.46], 0.012, m.steel); } k.box(g, 0.38, 0.03, 0.14, m.steel, 0, 0.235, 0.46); });
  }
  // 洗髮台、等候長椅、櫃台、旋轉燈、衣帽架
  k.put(1.6, -3.55, 0, [[0, 0, 1.1, 0.7, 0, 0.88]], (g) => { k.box(g, 1.06, 0.7, 0.62, mint, 0, 0.35, -0.02); k.lathe(g, [[0, 0.0], [0.2, 0.0], [0.34, 0.16], [0.36, 0.2], [0.32, 0.2], [0.19, 0.04], [0, 0.04]], cream, 0, 0.68, 0.02); k.tube(g, [[0.0, 0.7, -0.28], [0, 1.12, -0.28], [0, 1.16, -0.18], [0, 1.08, -0.1]], 0.014, m.steel); });
  k.bench(2.68, -1.0, -Math.PI / 2, 2.0, { seat: oak, leg: dk, back: 0.88 }); k.put(2.68, 0.55, -Math.PI / 2, [[0, 0, 0.6, 0.4, 0.0, 0.5]], (g) => { k.box(g, 0.6, 0.04, 0.4, oak, 0, 0.48, 0); k.box(g, 0.54, 0.44, 0.34, dk, 0, 0.23, 0); for (let i = 0; i < 4; i++) k.box(g, 0.26, 0.012, 0.19, k.c([0xa23f33, 0x4f7088, 0xd0c39c, 0x3f6f64][i]), 0.02, 0.507 + i * 0.012, 0, i * 0.17); });
  k.cabinet(2.1, 2.75, 0, 1.4, 0.55, 1.05, mint, { cols: 3, trim: k.c(0x55786a), top: oak, make: (g, h) => { k.box(g, 0.32, 0.18, 0.28, m.dark, 0.35, h + 0.09, 0); k.box(g, 0.24, 0.02, 0.32, m.paper, -0.25, h + 0.01, 0, 0.2); } });
  k.put(-2.62, 3.55, 0, [...k.round(0.2, 0, 0.06), [0, 0, 0.06, 0.06, 0.06, 1.75, 1]], (g) => { k.cyl(g, 0.19, 0.21, 0.05, dk, 0, 0.025, 0, 24); k.cyl(g, 0.022, 0.026, 1.7, oak, 0, 0.88, 0, 14); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.tube(g, [[0, 1.6, 0], [Math.cos(a) * 0.14, 1.62, Math.sin(a) * 0.14], [Math.cos(a) * 0.17, 1.74, Math.sin(a) * 0.17]], 0.011, oak); } }, false);
  k.on('z+', -1.15, 2.05, 0.16, (g) => { const t = k.L({ map: pole() }); k.cyl(g, 0.09, 0.09, 0.62, t, 0, 0, 0, 24); for (const s of [-1, 1]) { k.cyl(g, 0.11, 0.11, 0.06, m.steel, 0, s * 0.34, 0, 24); k.ball(g, m.steel, 0, s * 0.39, 0, 0.07); k.rod(g, [0, s * 0.34, 0], [0, s * 0.34, -0.16], 0.02, m.steel); } });
  k.door('z+', 0.2, 1.0, 2.15, mint, { frame: k.c(0x55786a), glass: k.c(0xb9c4bc) }); k.poster('z-', -0.9, 1.75, 0.8, 1.05, (c, w, h) => { c.fillStyle = '#d9cfb6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = w * (0.28 + (i % 2) * 0.44), y = h * (0.27 + (i >> 1) * 0.42); c.fillStyle = '#c89a76'; c.beginPath(); c.ellipse(x, y, w * 0.11, h * 0.11, 0, 0, 7); c.fill(); c.fillStyle = '#2c2622'; c.beginPath(); c.ellipse(x, y - h * 0.05, w * (0.125 + i * 0.008), h * (0.075 + (i % 3) * 0.012), (i - 1.5) * 0.12, Math.PI, 0); c.fill(); c.fillRect(x - w * 0.12, y - h * 0.06, w * 0.03, h * 0.05); c.fillRect(x + w * 0.09, y - h * 0.06, w * 0.03, h * 0.05); } c.fillStyle = '#8a3a2e'; c.font = `700 ${h * 0.055}px serif`; c.fillText('今天想剪哪一款', w * 0.2, h * 0.93); }, { frame: m.brass });

  const light = k.glow([-0.72, -0.67, 0.14], { patch: 0 }), items = k.items(def.items, {
    lock(g) { k.note(g, 0.13, 0.11, (c, w, h) => { c.fillStyle = '#5a4636'; c.font = '28px "KaiTi","BiauKai",serif'; c.fillText('第一次，沒哭', 40, h - 24); }, { bg: '#e6d9bc', curl: 2.6 }); for (let i = 0; i < 9; i++) k.tube(g, [[-0.035, 0.012 + (i % 3) * 0.002, -0.02 + i * 0.0025], [0, 0.014, -0.012 + (i % 4) * 0.001], [0.03, 0.013, -0.026 + i * 0.005], [0.042, 0.011, -0.03 + i * 0.006]], 0.0011, k.c(0x4a3224), false, 14); k.cyl(g, 0.005, 0.005, 0.006, red, 0, 0.0145, -0.011, 12).rotation.z = Math.PI / 2; for (const s of [-1, 1]) k.tube(g, [[0, 0.018, -0.011], [s * 0.012, 0.022, -0.02], [s * 0.004, 0.018, -0.026], [0, 0.018, -0.011]], 0.0012, red); },
    comb(g) { const b = k.c(0x1f1e1d); k.box(g, 0.17, 0.006, 0.013, b, 0, 0.006, -0.012); k.box(g, 0.05, 0.006, 0.012, b, -0.105, 0.006, -0.012); for (let i = 0; i < 34; i++) if (i !== 20 && i !== 21) k.box(g, 0.0028, 0.0045, 0.026, b, -0.08 + i * 0.0049, 0.006, 0.006); k.box(g, 0.016, 0.0005, 0.004, m.brass, -0.105, 0.0095, -0.012); },
    pic(g) { k.note(g, 0.13, 0.17, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#a58a62'; c.fillRect(16, 16, w - 32, h - 62); c.fillStyle = '#6a5238'; c.fillRect(70, 190, 116, 82); c.fillRect(60, 160, 18, 100); c.fillStyle = '#e0c9a0'; c.beginPath(); c.arc(128, 146, 26, 0, 7); c.fill(); c.fillRect(98, 170, 60, 60); c.fillStyle = '#3a2a1e'; c.beginPath(); c.arc(128, 136, 26, Math.PI, 0); c.fill(); c.fillStyle = '#d8bd92'; c.beginPath(); c.arc(168, 78, 26, 0, 7); c.fill(); c.fillStyle = '#efe6cf'; c.fillRect(146, 104, 50, 84); c.strokeStyle = '#3a2a1e'; c.lineWidth = 3; c.beginPath(); c.arc(168, 80, 13, 0.2, 2.9); c.stroke(); }, { curl: 2.4 }); },
    book(g) { k.slab(g, 0.19, 0.022, 0.25, k.c(0x35463f), null); for (const s of [-1, 1]) k.note(g, 0.17, 0.23, (c, w, h) => { c.fillStyle = '#4b5a68'; c.font = '19px "KaiTi","BiauKai",serif'; for (let i = 0; i < 11; i++) { c.fillStyle = 'rgba(120,100,80,.4)'; c.fillRect(16, 38 + i * 28, w - 32, 1.5); if (i % 2 === 0) { c.fillStyle = '#4b5a68'; c.fillText(`${i + 1} 月 8 日　阿昌`, 26, 33 + i * 28 + 1); } } }, { x: s * 0.004, y: 0.026, z: s * 0.002, ry: s * 0.03, curl: 0.5 }); k.rod(g, [0.02, 0.036, 0.08], [0.1, 0.034, -0.02], 0.0035, red); },
    invite(g) { k.slab(g, 0.13, 0.004, 0.18, k.c(0xa23f33), (c, w, h) => { c.fillStyle = '#a8443a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b56a'; c.lineWidth = 5; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#d9b56a'; c.beginPath(); c.arc(w / 2, h * 0.36, 44, 0, 7); c.fill(); c.fillStyle = '#a8443a'; c.font = '700 52px serif'; c.textAlign = 'center'; c.fillText('喜', w / 2, h * 0.41); c.fillStyle = '#d9b56a'; c.font = '26px "KaiTi","BiauKai",serif'; c.fillText('請務必來', w / 2, h * 0.72); }); k.note(g, 0.1, 0.05, (c, w, h) => { c.fillStyle = '#4b4236'; c.font = '27px "KaiTi","BiauKai",serif'; c.fillText('頭髮也想請您剪', 26, h * 0.6); }, { x: 0.05, y: 0.01, z: 0.09, ry: 0.35, curl: 1.4 }); },
  });
  return k.finish({ paint: tiles(0.5, [198, 194, 182], [96, 112, 106]), pattern, alpha: 0.95, floorMat: { gloss: 1.2 }, light, items, env: { wall: 0x7d8578, floor: 0x76786f } });
}
function pole() { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#e6e0d2'; g.fillRect(0, 0, 128, 128); g.lineWidth = 20; for (let i = -2; i < 4; i++) { g.strokeStyle = i & 1 ? '#a23f33' : '#3f6170'; g.beginPath(); g.moveTo(-20, i * 64 + 10); g.lineTo(148, i * 64 - 74 + 10); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// 地板圖案：交叉的剪刀與梳子
function pattern(p) {
  const a = '#8c3b30', b = '#d8bd86'; p.ink('#c9c0a6'); p.disc(0, -0.2, 2.75, 3.3); p.ink(a, 0.13); p._p; p.g.beginPath(); p.g.ellipse(0, -0.2, 2.62, 3.17, 0, 0, 7); p.g.stroke(); p.ink(a, 0.045); p.g.beginPath(); p.g.ellipse(0, -0.2, 2.42, 2.97, 0, 0, 7); p.g.stroke();
  for (const s of [-1, 1]) p.at(0, 0.1, s * 0.3, [s, 1], () => { p.ink('#33514a'); p.fill([[-0.02, -2.55], [0.22, -0.4], [0.2, 0.3], [-0.17, 0.3], [-0.2, -0.3]], false); p.line; p.ink('#33514a', 0.17); p.line([[0, 0.2], [0.05, 0.8], [0.12, 1.05]]); p.g.beginPath(); p.g.ellipse(0.22, 1.55, 0.36, 0.55, -0.15, 0, 7); p.g.stroke(); });
  p.ink(b); p.disc(0, 0.05, 0.12); p.ink(a); p.star(0, -2.55 + 0.15, 0.24); for (const s of [-1, 1]) { p.star(s * 1.75, -0.2, 0.28); p.star(s * 1.35, 1.25, 0.16); p.star(s * 1.45, -1.5, 0.16); }
  p.ink(a); for (const x of [-1, 1]) for (const y of [-1, 1]) p.star(x * 2.55, y * 3.55, 0.26);
}
