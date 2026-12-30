// 自助洗衣店 7x8 公尺
import { Room, THREE, wallTex, tiles } from '../room.js';

const def = {
  id: 'laundry', name: '自助洗衣店', W: 7, D: 8, H: 2.9, radius: 0.35, dust: 0.08, north: true,
  start: { x: 0.9, z: 3.2, yaw: 0.05, pitch: -0.48 }, canister: { x: -0.3, z: 3.3 },
  items: [
    { id: 'sock', name: '一隻條紋襪', text: '洗得很軟，腳跟補了一顆小愛心。', x: 1.1, z: 1.4, r: 0.2, h: 0.05 },
    { id: 'memo', name: '撿到的便條', text: '「另一隻在我這裡，週三晚上都在。」', x: -1.55, z: -1.5, r: 0.18, h: 0.045 },
    { id: 'coin', name: '兩枚代幣', text: '疊在一起，用橡皮筋綁著。', x: 2.6, z: -0.7, r: 0.16, h: 0.045 },
    { id: 'button', name: '藍色鈕扣', text: '縫線換過了，顏色跟原本不一樣。', x: -1.5, z: 2.0, r: 0.16, h: 0.045 },
    { id: 'peg', name: '木衣夾', text: '夾著兩張電影票，日期都是週三。', x: 0.6, z: -2.4, r: 0.19, h: 0.05 },
  ],
  build,
};
export default def;

function build(scene, opt) {
  const k = new Room(scene, def, opt), { m, D, H } = k, wh = k.c(0xd6d6d0), blue = k.c(0x5b8291), blue2 = k.c(0x3f606e), chrome = m.steel, glass = k.met(0x26323a, 0.12, 0.6);
  k.window('x+', -1.7, 0.4, 0.9, 2.3, { sun: true, nu: 3, nv: 1, col: [1.15, 1.06, 0.88], sky: 0xfff5e2, frame: blue2 }); k.window('x+', 1.2, 3.0, 0.9, 2.3, { sun: true, nu: 3, nv: 1, col: [1.15, 1.06, 0.88], sky: 0xfff5e2, frame: blue2 });
  k.walls(k.L({ map: wallTex([206, 212, 206], [126, 164, 172], 1.15, { H, lowStyle: 'tile', rail: [92, 128, 138] }) }), { su: 0.5, sv: 1 / H, ceil: k.c(0xb5b9b4), base: blue2 });
  const tube = new THREE.MeshBasicMaterial({ color: 0xeaf2f4, toneMapped: false }); for (const x of [-1.6, 1.3]) for (const z of [-1.8, 1.4]) { k.box(k.roof, 0.18, 0.05, 1.3, wh, x, H - 0.05, z); const t = k.cyl(k.roof, 0.02, 0.02, 1.2, tube, x, H - 0.1, z, 8); t.rotation.x = Math.PI / 2; t.castShadow = false; }
  const door = (g, y, z, r) => { k.mesh(g, new THREE.TorusGeometry(r, 0.03, 10, 34), chrome, 0, y, z); const q = k.ball(g, glass, 0, y, z - 0.005, r - 0.01, r - 0.01, 0.05); q.castShadow = false; k.box(g, 0.03, 0.09, 0.03, m.dark, r + 0.01, y, z + 0.02); };
  for (let i = 0; i < 6; i++) k.put(-3.12, -2.55 + i * 0.75, Math.PI / 2, [[0, 0, 0.72, 0.7, 0, 0.98]], (g) => { k.box(g, 0.7, 0.96, 0.66, wh, 0, 0.48, -0.01); k.box(g, 0.7, 0.16, 0.02, blue, 0, 0.87, 0.325); door(g, 0.45, 0.33, 0.21); k.cyl(g, 0.03, 0.03, 0.03, m.dark, 0.22, 0.87, 0.345, 16).rotation.x = Math.PI / 2; k.box(g, 0.14, 0.05, 0.01, m.black, -0.2, 0.87, 0.34); k.box(g, 0.66, 0.05, 0.02, m.dark, 0, 0.04, 0.32); });
  for (let i = 0; i < 4; i++) k.put(-1.5 + i * 0.85 + 1.0, -3.6, 0, [[0, 0, 0.82, 0.72, 0, 2.0]], (g) => { k.box(g, 0.8, 1.98, 0.68, blue, 0, 0.99, -0.01); for (const y of [0.52, 1.46]) { k.box(g, 0.74, 0.9, 0.02, wh, 0, y, 0.33); door(g, y, 0.35, 0.26); k.box(g, 0.2, 0.05, 0.02, m.black, -0.2, y + 0.38, 0.345); } });
  // 摺衣桌、椅子、洗衣籃推車、販賣機
  k.table(0.55, -0.35, 0, 2.0, 0.8, 0.86, { top: wh, leg: chrome, lw: 0.045, make: (g, h) => { for (let i = 0; i < 4; i++) k.box(g, 0.34 - i * 0.012, 0.045, 0.28, k.c([0x8fa9ad, 0xd8cdb4, 0xb4705c, 0xdad9d0][i]), -0.55, h + 0.024 + i * 0.047, 0, i * 0.03); }, boxes: [[-0.55, 0, 0.36, 0.3, 0.86, 1.05, 1]] });
  for (let i = 0; i < 3; i++) k.chair(3.1, 1.15 + i * 0.62, -Math.PI / 2, { seat: k.c([0xc0704c, 0x5b8291, 0xc0704c][i]), leg: chrome, w: 0.44, slats: 3 });
  k.put(2.45, -2.2, 0.35, [[0, 0, 0.78, 0.5, 0.26, 0.78], ...[-1, 1].flatMap((a) => [-1, 1].map((b) => [a * 0.34, b * 0.2, 0.05, 0.05, 0, 0.26, 1]))], (g) => { for (let j = 0; j < 5; j++) for (const s of [-1, 1]) { k.rod(g, [-0.38, 0.28 + j * 0.12, s * 0.24], [0.38, 0.28 + j * 0.12, s * 0.24], 0.005, chrome, 5); k.rod(g, [s * 0.38, 0.28 + j * 0.12, -0.24], [s * 0.38, 0.28 + j * 0.12, 0.24], 0.005, chrome, 5); } for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.rod(g, [-0.38 + i * 0.095, 0.27, s * 0.24], [-0.38 + i * 0.095, 0.77, s * 0.24], 0.004, chrome, 5); k.box(g, 0.76, 0.02, 0.48, blue2, 0, 0.27, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.rod(g, [a * 0.34, 0.06, b * 0.2], [a * 0.34, 0.28, b * 0.2], 0.01, chrome, 6); k.ball(g, m.black, a * 0.34, 0.035, b * 0.2, 0.035, 0.035, 0.018); } k.ball(g, k.c(0xd6cfbd), 0, 0.42, 0, 0.32, 0.16, 0.2); });
  k.cabinet(-3.15, 3.35, Math.PI / 2, 0.85, 0.6, 1.8, k.c(0xc0704c), { cols: 1, rows: 4, trim: k.c(0x8a4a30), knob: chrome }); k.pot(3.1, 3.55, 0.2, 0.34, 0xb0a890, (g, y) => k.leaves(g, 0, y, 0, 14, 0.42, 0x73764a, 7));
  k.door('z+', 0.9, 1.0, 2.15, blue, { frame: blue2, glass: k.c(0xb4c4c6) }); k.poster('z+', -1.3, 1.75, 1.5, 0.75, (c, w, h) => { c.fillStyle = '#e2dcc8'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f606e'; c.font = `900 ${h * 0.26}px "Noto Sans TC","PingFang TC",sans-serif`; c.fillText('洗衣須知', w * 0.08, h * 0.32); c.font = `700 ${h * 0.12}px "Noto Sans TC","PingFang TC",sans-serif`; c.fillText('一、口袋請掏乾淨', w * 0.08, h * 0.56); c.fillText('二、落單的襪子請放桌上', w * 0.08, h * 0.76); c.strokeStyle = '#c0704c'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20); }, { frame: blue2 });

  const light = k.glow([-0.7, -0.68, 0.14], { patch: 0 }), items = k.items(def.items, {
    sock(g) { const cols = [0xc0704c, 0xe0d6bf]; const P = (t) => (t < 0.55 ? [0.01, -0.1 + t * 0.19] : [0.01 + (t - 0.55) * 0.17, 0.005 + Math.sin((t - 0.55) * 2.4) * 0.03]); for (let i = 0; i < 22; i++) { const [x, z] = P(i / 21), [x2, z2] = P((i + 0.5) / 21); const q = k.ball(g, k.c(cols[(i >> 1) % 2]), x, 0.014, z, 0.03, 0.013, 0.012); q.rotation.y = -Math.atan2(z2 - z, x2 - x) + Math.PI / 2; } k.ball(g, k.c(0xb1452f), 0.004, 0.026, 0.03, 0.007, 0.003, 0.007); k.ball(g, k.c(0xb1452f), 0.015, 0.026, 0.03, 0.007, 0.003, 0.007); k.ball(g, k.c(0xb1452f), 0.0095, 0.026, 0.037, 0.007, 0.003, 0.008); },
    memo(g) { k.note(g, 0.12, 0.12, (c, w, h) => { c.fillStyle = '#4b4236'; c.font = '34px "KaiTi","BiauKai",serif'; ['另一隻', '在我這裡，', '週三晚上都在。'].forEach((t, i) => c.fillText(t, 16, 66 + i * 58)); }, { bg: '#e0cf8c', curl: 3 }); },
    coin(g) { for (let i = 0; i < 2; i++) { k.cyl(g, 0.024, 0.024, 0.005, m.brass, i * 0.002, 0.005 + i * 0.0055, 0, 30); } const r = k.mesh(g, new THREE.TorusGeometry(0.014, 0.0014, 6, 26), m.brass, 0.002, 0.0135, 0); r.rotation.x = Math.PI / 2; k.box(g, 0.05, 0.0015, 0.003, k.c(0xa8523c), 0.001, 0.0142, 0); k.box(g, 0.0015, 0.013, 0.003, k.c(0xa8523c), 0.0265, 0.0075, 0); k.box(g, 0.0015, 0.013, 0.003, k.c(0xa8523c), -0.0245, 0.0075, 0); },
    button(g) { k.lathe(g, [[0, 0.004], [0.024, 0.004], [0.027, 0.007], [0.027, 0.01], [0.023, 0.0105], [0.02, 0.0075], [0, 0.0075]], k.c(0x4c7f96)); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(g, 0.003, 0.003, 0.001, m.black, a * 0.006, 0.0078, b * 0.006, 10); k.box(g, 0.016, 0.0016, 0.003, k.c(0xb1452f), 0, 0.0086, 0, 0.785); k.box(g, 0.016, 0.0016, 0.003, k.c(0xb1452f), 0, 0.0088, 0, -0.785); k.tube(g, [[0.006, 0.008, 0.006], [0.03, 0.006, 0.02], [0.05, 0.003, 0.0], [0.07, 0.003, 0.02]], 0.0008, k.c(0xb1452f)); },
    peg(g) { for (const s of [-1, 1]) { const b = k.box(g, 0.09, 0.007, 0.012, m.wood, 0, 0.016 + s * 0.006, 0); b.rotation.z = s * 0.05; } const r = k.mesh(g, new THREE.TorusGeometry(0.007, 0.0014, 6, 14), chrome, 0.004, 0.016, 0); k.ball(g, chrome, 0.004, 0.024, 0, 0.004, 0.002, 0.007); const d = (c, w, h) => { c.fillStyle = '#d9b06a'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a2a22'; c.font = '700 42px serif'; c.fillText('週三 晚場', 28, h * 0.62); }; k.note(g, 0.09, 0.042, d, { x: -0.07, z: 0.005, ry: 0.15, y: 0.014, curl: 1 }); k.note(g, 0.09, 0.042, d, { x: -0.07, z: -0.004, ry: -0.1, y: 0.017, curl: 1 }); r.castShadow = false; },
  });
  return k.finish({ paint: tiles(0.3, [186, 192, 190], [166, 182, 186]), pattern, alpha: 0.85, floorMat: { gloss: 1.2 }, light, items, env: { wall: 0x76827f, floor: 0x808a8a } });
}

// 地板圖案：一雙大襪子和滿地泡泡
function pattern(p) {
  const sock = (c, d) => { const S = [[-0.62, -2.05], [0.62, -2.05], [0.62, 0.3], [1.55, 0.98], [1.62, 1.75], [1.0, 2.05], [0.1, 1.75], [-0.55, 1.05], [-0.66, 0.2]]; p.ink(c); p.fill(S, false); p.line(S, false, true); p.g.save(); p._p(S, true, false); p.g.clip(); p.cut(() => { p.ink('#000', 0.17); for (let i = 0; i < 4; i++) p.line([[-1, -1.15 + i * 0.42], [1.4, -1.15 + i * 0.42]], false); }); p.ink(d); p.fill([[0.95, 0.4], [2, 0.6], [2, 2.4], [0.95, 2.4]], false); p.disc(-0.35, 1.0, 0.42); p.g.restore(); p.ink(d); p.fill([[-0.74, -2.25], [0.74, -2.25], [0.74, -1.75], [-0.74, -1.75]], false); };
  p.ink('#345a6c', 0.12); p.at(-0.75, -0.1, 0.16, 0.95, () => sock('#345a6c', '#b1573c')); p.at(1.5, 1.05, -0.2, [-0.95, 0.95], () => sock('#345a6c', '#b1573c'));
  p.at(-0.2, 0, 0, 1, () => {}); const B = [[-1.9, -1.9, 0.34], [-2.35, -0.6, 0.2], [2.9, -1.5, 0.42], [2.2, -2.5, 0.26], [0.75, -2.6, 0.32], [-0.6, -3.0, 0.2], [-2.3, 1.7, 0.36], [-1.8, 2.8, 0.26], [-0.2, 2.9, 0.38], [0.6, 3.5, 0.2], [2.6, 3.3, 0.4], [3.05, 0.2, 0.24], [3.0, 2.2, 0.2], [-2.8, 3.4, 0.22], [1.55, -1.75, 0.18]];
  for (const [x, y, r] of B) { p.ink('#4f8596', 0.075); p.ring(x, y, r); p.ink('#4f8596', 0.06); p.ring(x, y, r * 0.62, 3.5, 4.5); }
}
