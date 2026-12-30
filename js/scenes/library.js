// 圖書館 10x10 公尺
import { Room, THREE, wallTex, herring } from '../room.js';

const def = {
  id: 'library', name: '圖書館', W: 10, D: 10, H: 4, radius: 0.5, dust: 0.085, brick: 9, north: true,
  start: { x: 0.3, z: 4.1, yaw: 0.1, pitch: -0.5 }, canister: { x: -1.1, z: 3.9 },
  items: [
    { id: 'card', name: '借書卡', text: '同兩個名字輪流出現，整整寫滿兩面。', x: 0.35, z: 2.3, r: 0.2, h: 0.045 },
    { id: 'mark', name: '書籤', text: '夾在第 112 頁。上面寫著：「換你說。」', x: -3.75, z: -1.7, r: 0.2, h: 0.045 },
    { id: 'glasses', name: '老花眼鏡', text: '鏡腳纏著線，放在翻開的那一頁正上方。', x: 0.25, z: -1.4, r: 0.22, h: 0.055 },
    { id: 'stamp', name: '還書日期章', text: '停在同一天，再也沒有往後轉過。', x: 4.2, z: -4.1, r: 0.18, h: 0.07 },
    { id: 'bloom', name: '壓乾的花', text: '壓得很平，底下的字剛好是「明天」。', x: -2.6, z: 3.6, r: 0.2, h: 0.045 },
  ],
  build,
};
export default def;

function build(scene, opt) {
  const k = new Room(scene, def, opt), { m, H } = k, oak = k.wood([128, 88, 56]), dk = k.c(0x4a3324), brown = k.c(0x5f4330);
  for (const z of [-3, 0, 3]) k.window('x+', z - 0.75, z + 0.75, 1.55, 3.55, { sun: true, nu: 2, nv: 4, col: [1.15, 1.03, 0.82], sky: 0xfff2da, frame: dk });
  k.walls(k.L({ map: wallTex([166, 158, 134], [104, 72, 48], 1.35, { H, rail: [70, 48, 32] }) }), { su: 0.5, sv: 1 / H, ceil: k.c(0x9c9484), base: dk });
  k.beamsX(4, H - 0.12, 0.24, 0.2, brown); for (const x of [-1.2, 2.3]) for (const z of [-2, 1.6]) k.pendant(x, z, H - 1.1, { col: 0x3f5648, r: 0.24 });
  let v = 0; const fill = (w) => (g, y, h, i) => { v++; const q = 0.62 + ((v * 37) % 30) / 100; k.bookRow(g, (w - 0.1) * q, h * 0.86, 0.2, -(w - 0.1) * (1 - q) / 2, y, 0.02, v); if (q < 0.8) for (let j = 0; j < 3; j++) k.box(g, 0.24, 0.035, 0.18, k.c([0x7a3a2c, 0x3e545c, 0x8c7046][(v + j) % 3]), (w - 0.1) * q / 2 + 0.03, y + 0.018 + j * 0.036, 0.02, j * 0.1); };
  for (const z of [-3.55, -1.05, 1.45]) k.shelves(-4.8, z, Math.PI / 2, 2.4, 0.36, 2.5, 6, oak, fill(2.4), { back: dk });
  for (const z of [-3.05, -0.1]) { k.shelves(-2.33, z, Math.PI / 2, 2.2, 0.32, 1.95, 5, oak, fill(2.2), { back: dk }); k.shelves(-2.67, z, -Math.PI / 2, 2.2, 0.32, 1.95, 5, oak, fill(2.2), { back: dk }); }
  // 梯子
  k.on('x-', 1.45, 0, 0.42, (g) => { for (const s of [-0.22, 0.22]) k.rod(g, [s, 0, 0.5], [s, 2.7, 0.0], 0.022, brown, 8); for (let i = 1; i < 9; i++) k.rod(g, [-0.22, i * 0.3, 0.5 - i * 0.0555], [0.22, i * 0.3, 0.5 - i * 0.0555], 0.015, brown, 8); });
  k.world.add(-4.1, 1.45, Math.PI / 2, [[0, 0, 0.5, 0.1, 0, 0.5, 1]], false);
  // 閱覽桌：綠燈與攤開的書
  const lamp = (g, x, h) => { k.cyl(g, 0.08, 0.09, 0.02, m.brass, x, h + 0.01, 0); k.cyl(g, 0.01, 0.01, 0.3, m.brass, x, h + 0.16, 0, 10); const q = k.cyl(g, 0.075, 0.075, 0.3, k.c(0x3d6650), x, h + 0.32, 0, 20); q.rotation.z = Math.PI / 2; q.scale.set(0.7, 1, 1); };
  for (const z of [-2.35, 0.85]) {
    k.table(2.2, z, 0, 2.3, 1.0, 0.76, { top: oak, leg: brown, lw: 0.09, boxes: [[-0.55, 0, 0.32, 0.16, 0.76, 1.15, 1], [0.55, 0, 0.32, 0.16, 0.76, 1.15, 1]], make: (g, h) => { lamp(g, -0.55, h); lamp(g, 0.55, h); for (const s of [-1, 1]) { const q = k.box(g, 0.15, 0.018, 0.21, m.paper, 0.02 + s * 0.076, h + 0.012, 0.26); q.rotation.z = s * -0.07; } k.box(g, 0.2, 0.04, 0.26, k.c(0x7a3a2c), 0.95, h + 0.02, -0.22, 0.3); } });
    for (const x of [1.6, 2.8]) { k.chair(x, z - 0.72, 0, { seat: oak, leg: brown }); k.chair(x + 0.05, z + 0.74, Math.PI, { seat: oak, leg: brown }); }
  }
  // 目錄櫃、借書台、地球儀、門
  k.cabinet(0.9, -4.72, 0, 1.7, 0.46, 1.25, oak, { cols: 7, rows: 6, trim: dk }); k.cabinet(3.55, 3.55, 0, 1.9, 0.62, 1.05, oak, { cols: 3, trim: dk, make: (g, h) => { k.box(g, 0.3, 0.12, 0.22, m.dark, -0.6, h + 0.06, 0); k.box(g, 0.24, 0.05, 0.17, k.c(0x3e545c), 0.4, h + 0.025, 0.02, 0.2); k.lathe(g, [[0, 0], [0.05, 0], [0.05, 0.012], [0.03, 0.05], [0, 0.056]], m.brass, 0.72, h, 0.1); } });
  k.put(-0.35, -4.45, 0, [[0, 0, 0.5, 0.5, 0, 0.95]], (g) => { for (let i = 0; i < 3; i++) { const a = i * 2.094; k.rod(g, [Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24], [0, 0.45, 0], 0.018, brown); } k.cyl(g, 0.02, 0.02, 0.2, m.brass, 0, 0.5, 0, 10); const t = k.L({ map: globe() }); k.mesh(g, new THREE.SphereGeometry(0.22, 32, 22), t, 0, 0.72, 0).rotation.z = 0.4; const r = k.mesh(g, new THREE.TorusGeometry(0.24, 0.01, 8, 36), m.brass, 0, 0.72, 0); r.rotation.z = 0.4; });
  k.door('z+', 0.3, 1.5, 2.4, brown, { double: true, frame: dk }); k.poster('z-', 3.2, 2.2, 0.9, 1.15, (c, w, h) => { c.fillStyle = '#6d6a55'; c.fillRect(0, 0, w, h); c.fillStyle = '#3e4438'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.62); c.lineTo(w * 0.4, h * 0.42); c.lineTo(w * 0.7, h * 0.66); c.lineTo(w, h * 0.52); c.lineTo(w, h); c.fill(); c.fillStyle = '#d8c08a'; c.beginPath(); c.arc(w * 0.68, h * 0.26, w * 0.1, 0, 7); c.fill(); }, { frame: m.brass });

  const light = k.glow([-0.74, -0.65, 0.12], { patch: 1 }), ink = '#4b4236', items = k.items(def.items, {
    card(g) { k.note(g, 0.1, 0.16, (c, w, h) => { c.strokeStyle = '#a89a78'; for (let i = 0; i < 12; i++) c.strokeRect(14, 40 + i * 29, w - 28, 29); c.font = '22px "KaiTi","BiauKai",serif'; for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#8a4032' : '#36566a'; c.fillText(i % 2 ? '　小　滿' : '　阿　澤', 40, 62 + i * 29); } }, { px: 256, curl: 2 }); },
    mark(g) { k.slab(g, 0.16, 0.03, 0.22, k.c(0x6d4438), (c, w, h) => { c.fillStyle = '#6d4438'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9a45c'; c.lineWidth = 6; c.strokeRect(16, 16, w - 32, h - 32); }); k.slab(g, 0.035, 0.002, 0.2, m.paper, (c, w, h) => { c.fillStyle = ink; c.font = '62px "KaiTi","BiauKai",serif'; [...'換你說'].forEach((t, i) => c.fillText(t, 30 * w / 128, h * 0.3 + i * h * 0.17)); }, { px: 128, x: 0.045, y: 0.033, z: 0.05, ry: 0.1 }); k.tube(g, [[0.04, 0.035, 0.14], [0.05, 0.012, 0.17], [0.03, 0.005, 0.2]], 0.002, k.c(0xb1452f)); },
    glasses(g) { for (const s of [-1, 1]) { const r = k.mesh(g, new THREE.TorusGeometry(0.026, 0.0024, 8, 30), k.c(0x3a2c22), s * 0.032, 0.026, 0); r.rotation.x = 0.12; const l = k.mesh(g, new THREE.CircleGeometry(0.025, 26), k.L({ color: 0xcfdcde, transparent: true, opacity: 0.35, side: THREE.DoubleSide }), s * 0.032, 0.026, 0); l.castShadow = false; k.tube(g, [[s * 0.058, 0.032, 0], [s * 0.062, 0.03, -0.09], [s * 0.054, 0.006, -0.135]], 0.0022, k.c(0x3a2c22)); } k.tube(g, [[-0.008, 0.03, 0], [0, 0.034, 0.003], [0.008, 0.03, 0]], 0.0022, k.c(0x3a2c22)); k.cyl(g, 0.0042, 0.0042, 0.02, k.c(0xb1452f), 0.061, 0.03, -0.05, 10).rotation.x = Math.PI / 2; },
    stamp(g) { k.lathe(g, [[0, 0.055], [0.012, 0.055], [0.01, 0.075], [0.016, 0.1], [0.012, 0.118], [0, 0.12]], m.wood); k.box(g, 0.07, 0.03, 0.03, m.dark, 0, 0.022, 0); k.box(g, 0.05, 0.025, 0.012, m.steel, 0, 0.045, 0); for (let i = 0; i < 4; i++) k.cyl(g, 0.011, 0.011, 0.01, m.rubber, -0.022 + i * 0.015, 0.02, 0.012, 14).rotation.z = Math.PI / 2; k.note(g, 0.09, 0.05, (c, w, h) => { c.fillStyle = '#7a3a4a'; c.font = '700 40px monospace'; c.fillText('11.  2', 50, h * 0.62); }, { z: 0.06, curl: 1 }); },
    bloom(g) { k.note(g, 0.17, 0.23, (c, w, h) => { c.fillStyle = 'rgba(75,66,54,.55)'; for (let i = 0; i < 13; i++) c.fillRect(24, 26 + i * 24, w - 48 - (i % 4) * 14, 5); c.fillStyle = ink; c.font = '700 34px serif'; c.fillText('明天', w * 0.42, h * 0.58); }); for (let i = 0; i < 7; i++) { const a = i * 0.898; k.ball(g, k.c(i % 2 ? 0xa06a86 : 0x8f5c7c), Math.cos(a) * 0.022 - 0.01, 0.012, Math.sin(a) * 0.022 - 0.04, 0.015, 0.0016, 0.009).rotation.y = -a; } k.ball(g, k.c(0xc9a45c), -0.01, 0.013, -0.04, 0.007, 0.002, 0.007); k.tube(g, [[-0.01, 0.011, -0.02], [0.0, 0.01, 0.03], [-0.02, 0.014, 0.08]], 0.0016, k.c(0x66704a)); },
  });
  return k.finish({ paint: herring([176, 142, 100], 0.11), pattern, alpha: 0.84, floorMat: { gloss: 1.05 }, light, items, env: { wall: 0x6a5c48, floor: 0x8a7050 } });
}
function globe() { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#7f9a94'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#c9ad74'; for (const [x, y, a, b, r] of [[50, 44, 26, 18, 0.4], [70, 82, 13, 24, -0.2], [138, 40, 20, 14, 0], [142, 74, 17, 25, 0.1], [192, 42, 36, 20, 0.15], [216, 88, 15, 9, 0]]) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// 地板圖案：一本攤開的大書，鳥從書頁裡飛出來
function pattern(p) {
  const b = '#6e3b2a', n = '#2f5560';
  p.at(0.6, 2.5, 0, 1.12, () => p.flip(() => {
    p.ink(b); p.fill([[0, -0.55], [0.6, -1.05], [1.6, -1.2], [2.9, -0.85], [2.9, 1.05], [1.6, 0.72], [0.6, 0.9], [0, 1.35]], false); p.cut(() => { p.ink('#000', 0.075); for (let i = 0; i < 4; i++) p.line([[0.4, -0.42 + i * 0.33], [1.0, -0.72 + i * 0.35], [1.7, -0.75 + i * 0.36], [2.5, -0.52 + i * 0.36]]); p.ink('#000', 0.05); p.line([[0, -0.6], [0, 1.4]], false); });
  }));
  const bird = (x, y, s, r) => p.at(x, y, r, s, () => { p.ink(n); p.fill([[0, -0.75], [0.17, -0.45], [0.95, -0.72], [1.9, -0.1], [1.05, -0.2], [0.24, 0.2], [0.2, 0.6], [0.42, 1.05], [0, 0.82], [-0.42, 1.05], [-0.2, 0.6], [-0.24, 0.2], [-1.05, -0.2], [-1.9, -0.1], [-0.95, -0.72], [-0.17, -0.45]]); });
  for (const q of [[0.6, 0.45, 0.42, -0.2], [-1.0, -0.6, 0.55, -0.5], [2.6, -0.75, 0.6, 0.5], [0.7, -2.2, 0.85, 0.1], [-3.55, -2.6, 0.5, -0.7], [4.0, -3.0, 0.5, 0.7], [-1.35, -4.0, 0.42, -0.3], [-3.6, 0.6, 0.42, -0.9], [2.6, -4.1, 0.42, 0.3]]) bird(...q);
  p.ink('#b98a3e'); for (const [x, y, s] of [[-0.4, -0.1, 0.15], [1.8, 0.2, 0.17], [-3.6, 2.6, 0.24], [-0.4, -2.9, 0.17], [3.8, -1.3, 0.2], [4.2, 1.9, 0.2], [-3.4, 4.2, 0.2]]) p.star(x, y, s);
}
