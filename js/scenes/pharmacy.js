// 老藥房 7x7 公尺：整面牆的藥櫃
import { Room, THREE, wallTex, tiles } from '../room.js';

const def = {
  id: 'pharmacy', name: '老藥房', W: 7, D: 7, H: 3.1, radius: 0.35, dust: 0.08,
  start: { x: 0.4, z: 2.8, yaw: 0.05, pitch: -0.48 }, canister: { x: -0.8, z: 2.9 },
  items: [
    { id: 'packet', name: '一包藥粉', text: '紙包上寫：「其實是糖。她怕苦。」', x: 0.5, z: 1.25, r: 0.18, h: 0.045 },
    { id: 'scale', name: '小砝碼', text: '底下墊了一張糖果紙，剛好補足差的那一點。', x: -1.5, z: 0.5, r: 0.17, h: 0.055 },
    { id: 'script', name: '藥單', text: '診斷那一欄寫：「想家。」用法：「每日一顆，配故事。」', x: 1.9, z: -0.35, r: 0.2, h: 0.045 },
    { id: 'jar', name: '糖果罐', text: '標籤是藥名，打開聞起來是橘子。', x: -3.15, z: 2.2, r: 0.2, h: 0.08 },
    { id: 'thanks', name: '小孩的畫', text: '一個穿白袍的人，旁邊寫著：「我好了。」', x: -0.2, z: -2.55, r: 0.21, h: 0.045 },
  ],
  build,
};
export default def;

function build(scene, opt) {
  const k = new Room(scene, def, opt), { m, root, H } = k, oak = k.wood([116, 74, 46]), dk = k.c(0x3a261a), cel = k.c(0x7d9a8c), por = k.c(0xe2dccb), blue = k.c(0x4d6d86);
  k.window('x+', -2.3, -0.5, 1.0, 2.6, { sun: true, nu: 2, nv: 3, col: [1.16, 1.03, 0.8], sky: 0xfff0d6, frame: dk }); k.window('x+', 0.7, 2.5, 1.0, 2.6, { sun: true, nu: 2, nv: 3, col: [1.16, 1.03, 0.8], sky: 0xfff0d6, frame: dk });
  k.walls(k.L({ map: wallTex([196, 188, 160], [116, 142, 128], 1.1, { H, lowStyle: 'panel', rail: [78, 98, 88] }) }), { su: 0.5, sv: 1 / H, ceil: k.c(0xb0a78f), base: dk }); k.beamsX(3, H - 0.09, 0.18, 0.18, k.c(0x5a3e2c));
  const lab = k.L({ map: labels() });
  // 百子櫃：滿滿小抽屜，上層放瓷罐
  const wall = (x, z, r, w) => k.put(x, z, r, [[0, 0, w, 0.46, 0, 2.3]], (g) => {
    k.box(g, w, 1.47, 0.42, oak, 0, 0.735, -0.02); k.box(g, w, 0.8, 0.12, oak, 0, 1.86, -0.17); for (const e of [-1, 1]) k.box(g, 0.035, 0.8, 0.42, oak, e * (w / 2 - 0.0175), 1.86, -0.02); k.box(g, w + 0.04, 0.07, 0.48, dk, 0, 2.27, 0); k.box(g, w, 0.09, 0.46, dk, 0, 0.045, 0); const n = Math.round(w / 0.24), cw = (w - 0.06) / n;
    for (let j = 0; j < 6; j++) for (let i = 0; i < n; i++) { const X = -w / 2 + 0.03 + (i + 0.5) * cw, Y = 0.2 + j * 0.215; k.box(g, cw - 0.016, 0.198, 0.02, oak, X, Y, 0.198); const q = k.mesh(g, new THREE.PlaneGeometry(cw * 0.5, 0.07), lab, X, Y + 0.035, 0.2095); const uv = q.geometry.attributes.uv, a = ((i * 5 + j * 3) % 8) / 8; for (let s = 0; s < 4; s++) uv.setY(s, a + uv.getY(s) / 8); q.castShadow = false; k.ball(g, m.brass, X, Y - 0.045, 0.214, 0.012); }
    k.box(g, w - 0.08, 0.78, 0.02, dk, 0, 1.84, -0.105); for (let j = 0; j < 2; j++) { k.box(g, w - 0.06, 0.025, 0.3, oak, 0, 1.47 + j * 0.38, 0.04); const c = Math.round(w / 0.2); for (let i = 0; i < c; i++) { const X = -w / 2 + 0.12 + i * (w - 0.24) / (c - 1), t = (i * 3 + j) % 5, M = t === 1 ? blue : t === 3 ? cel : por; k.lathe(g, [[0, 0], [0.05, 0], [0.062, 0.05], [0.064, 0.14], [0.045, 0.18], [0.045, 0.19], [0.052, 0.192], [0.05, 0.212], [0.016, 0.224], [0.018, 0.242], [0, 0.248]], M, X, 1.484 + j * 0.38, 0.09, 12); k.box(g, 0.07, 0.05, 0.004, m.paper, X, 1.57 + j * 0.38, 0.153).castShadow = false; } }
  });
  wall(-1.5, -3.25, 0, 3.5); wall(1.7, -3.25, 0, 2.6); wall(-3.25, -0.65, Math.PI / 2, 3.0);
  // 櫃台：天平、研缽
  k.put(0.15, -1.45, 0, [[0, 0, 3.1, 0.62, 0, 1.0]], (g) => { k.box(g, 3.04, 0.94, 0.56, oak, 0, 0.47, 0); k.box(g, 3.1, 0.06, 0.62, dk, 0, 0.97, 0); for (let i = 0; i < 5; i++) { k.box(g, 0.52, 0.64, 0.02, dk, -1.2 + i * 0.6, 0.48, 0.28); k.box(g, 0.46, 0.58, 0.024, oak, -1.2 + i * 0.6, 0.48, 0.282); } k.cyl(g, 0.12, 0.14, 0.03, m.brass, 0.7, 1.015, 0, 26); k.cyl(g, 0.012, 0.016, 0.42, m.brass, 0.7, 1.23, 0, 12); k.box(g, 0.56, 0.014, 0.018, m.brass, 0.7, 1.42, 0).rotation.z = 0.07; for (const s of [-1, 1]) { const y = 1.42 + s * 0.019; for (let i = 0; i < 3; i++) k.rod(g, [0.7 + s * 0.27, y, 0], [0.7 + s * 0.27 + Math.cos(i * 2.09) * 0.08, y - 0.24, Math.sin(i * 2.09) * 0.08], 0.0025, m.brass, 4); k.lathe(g, [[0, 0], [0.06, 0.008], [0.085, 0.02], [0, 0.006]], m.brass, 0.7 + s * 0.27, y - 0.255, 0); } k.lathe(g, [[0, 0], [0.05, 0], [0.045, 0.02], [0.08, 0.1], [0.086, 0.11], [0.074, 0.11], [0.04, 0.03], [0, 0.03]], por, -0.2, 1.0, 0.04); k.rod(g, [-0.2, 1.04, 0.04], [-0.13, 1.19, 0.0], 0.013, por); k.box(g, 0.26, 0.012, 0.2, m.paper, -0.85, 1.006, 0.05, 0.2); k.box(g, 0.2, 0.08, 0.16, blue, 1.25, 1.04, -0.08, -0.2); });
  // 候診椅、磅秤、植物、拉門
  k.bench(3.24, 1.55, -Math.PI / 2, 2.0, { seat: oak, leg: dk, back: 0.9 }); k.table(-2.0, 1.7, 0, 0.9, 0.6, 0.72, { top: oak, leg: dk, make: (g, h) => { k.lathe(g, [[0, 0], [0.07, 0], [0.09, 0.05], [0.08, 0.1], [0.03, 0.115], [0, 0.12]], cel, -0.12, h, 0); k.tube(g, [[-0.04, h + 0.05, 0], [0.02, h + 0.07, 0], [0.03, h + 0.1, 0]], 0.011, cel); for (const x of [0.16, 0.28]) k.lathe(g, [[0, 0], [0.018, 0], [0.03, 0.045], [0.026, 0.045], [0, 0.01]], por, x, h, 0.1); } });
  k.chair(-2.0, 2.4, Math.PI, { seat: oak, leg: dk }); k.pot(3.1, 3.05, 0.22, 0.4, 0x4d6d86, (g, y) => k.leaves(g, 0, y, 0, 16, 0.5, 0x6d7046, 8)); k.door('z+', 0.6, 1.5, 2.2, oak, { double: true, frame: dk, glass: k.c(0xc4c0a8) });
  k.poster('z+', -2.0, 1.95, 0.9, 1.05, (c, w, h) => { c.fillStyle = '#ddd0ae'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a3a2c'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#7a3a2c'; c.font = `900 ${w * 0.21}px "KaiTi","BiauKai","Noto Sans TC",serif`; c.fillText('良藥', w * 0.28, h * 0.34); c.fillText('不苦', w * 0.28, h * 0.6); c.font = `${w * 0.09}px "KaiTi","BiauKai",serif`; c.fillText('本店附贈故事一則', w * 0.14, h * 0.84); }, { frame: dk }); k.pendant(0.1, 0.4, H - 0.7, { kind: 'globe', r: 0.17 });

  const light = k.glow([-0.75, -0.64, 0.12], { patch: 0 }), kai = '"KaiTi","BiauKai",serif', items = k.items(def.items, {
    packet(g) { const p = k.c(0xe6dec8); k.extr(g, [[-0.06, -0.035], [0.06, -0.035], [0.045, 0.04], [-0.045, 0.04]], 0.012, p, 0, 0.003, 0); k.slab(g, 0.085, 0.001, 0.06, p, (c, w, h) => { c.fillStyle = '#7a3a2c'; c.font = `42px ${kai}`; c.fillText('其實是糖', 40, 74); c.fillText('她怕苦', 60, 132); }, { y: 0.0155, z: 0.002 }); for (let i = 0; i < 14; i++) k.ball(g, m.paper, 0.075 + (i % 4) * 0.008, 0.003, -0.02 + (i / 4 | 0) * 0.011, 0.003, 0.002, 0.003); },
    scale(g) { k.lathe(g, [[0, 0.004], [0.022, 0.004], [0.023, 0.034], [0.012, 0.04], [0.008, 0.046], [0.012, 0.052], [0.01, 0.06], [0, 0.062]], m.brass); k.note(g, 0.075, 0.05, (c, w, h) => { c.fillStyle = '#c0703a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ecdcb4'; for (let i = 0; i < 6; i++) c.fillRect(i * 48, 0, 22, h); }, { ry: 0.3, curl: 4, y: 0.003 }); },
    script(g) { k.note(g, 0.15, 0.2, (c, w, h) => { c.fillStyle = '#4d6d86'; c.font = '700 30px serif'; c.fillText('處方箋', 84, 44); c.fillStyle = '#4b4236'; c.font = `26px ${kai}`; ['診斷：想家', '用法：每日一顆', '　　　配故事', '天數：到不哭為止'].forEach((t, i) => { c.fillText(t, 22, 100 + i * 52); c.fillRect(20, 110 + i * 52, w - 40, 1.5); }); }); },
    jar(g) { const gl = k.L({ color: 0xcfdedb, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }); k.lathe(g, [[0, 0.003], [0.042, 0.003], [0.046, 0.012], [0.046, 0.085], [0.036, 0.1], [0.036, 0.108]], gl).castShadow = false; k.lathe(g, [[0, 0.108], [0.04, 0.108], [0.042, 0.116], [0.036, 0.124], [0.01, 0.128], [0.012, 0.14], [0, 0.144]], m.brass); for (let i = 0; i < 22; i++) { const a = i * 2.4, d = 0.03 * Math.sqrt((i % 8) / 8); k.ball(g, k.c([0xd98a3a, 0xc9603a, 0xe0b45a][i % 3]), Math.cos(a) * d, 0.013 + (i / 8 | 0) * 0.017, Math.sin(a) * d, 0.011); } const q = k.mesh(g, new THREE.CylinderGeometry(0.0468, 0.0468, 0.03, 14, 1, true, -0.6, 1.2), k.L({ color: 0xe9e0ca, side: THREE.DoubleSide }), 0, 0.06, 0); q.castShadow = false; },
    thanks(g) { k.note(g, 0.21, 0.16, (c, w, h) => { c.lineCap = 'round'; c.strokeStyle = '#4b5a68'; c.lineWidth = 5; c.strokeRect(74, 70, 46, 72); c.beginPath(); c.arc(97, 46, 22, 0, 7); c.moveTo(74, 86); c.lineTo(50, 112); c.moveTo(120, 86); c.lineTo(148, 104); c.moveTo(86, 142); c.lineTo(86, 170); c.moveTo(108, 142); c.lineTo(108, 170); c.stroke(); c.strokeStyle = '#b1573c'; c.beginPath(); c.arc(168, 96, 14, 0, 7); c.moveTo(168, 110); c.lineTo(168, 144); c.moveTo(168, 120); c.lineTo(150, 106); c.moveTo(168, 144); c.lineTo(158, 168); c.moveTo(168, 144); c.lineTo(178, 168); c.stroke(); c.fillStyle = '#d9a23a'; c.beginPath(); c.arc(222, 34, 17, 0, 7); c.fill(); c.fillStyle = '#4b4236'; c.font = `26px ${kai}`; c.fillText('我好了', 176, 186); }, { curl: 1.6 }); },
  });
  return k.finish({ paint: tiles(0.28, [196, 186, 164], [174, 170, 154]), pattern, alpha: 0.86, floorMat: { gloss: 1.05 }, light, items, env: { wall: 0x72705a, floor: 0x7d7660 } });
}
function labels() { const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#ddd0ae'; g.fillRect(0, 0, 128, 512); g.textAlign = 'center'; g.fillStyle = '#4a2c1e'; g.font = '700 38px "KaiTi","BiauKai","Noto Sans TC",serif'; ['甘草', '陳皮', '薄荷', '桂枝', '紅棗', '菊花', '枸杞', '生薑'].forEach((t, i) => { g.fillText(t, 64, i * 64 + 46); g.strokeStyle = '#7a4a34'; g.lineWidth = 3; g.strokeRect(3, i * 64 + 3, 122, 58); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// 地板圖案：研缽、藥杵與一圈草藥
function pattern(p) {
  const a = '#2f5862', b = '#a2492f', g = '#4c6a42'; p.ink(a, 0.13); p.ring(0, 0, 3.05); p.ink(a, 0.045); p.ring(0, 0, 2.86);
  p.ink(b); p.at(0.55, -0.75, 0.5, 1, () => { p.fill([[-0.17, -1.6], [0.17, -1.6], [0.24, 0.8], [-0.24, 0.8]], false); p.disc(0, -1.62, 0.3, 0.26); });
  p.cut(() => { p.ink('#000'); p.fill([[-1.55, -0.5], [1.55, -0.5], [1.3, 0.9], [-1.3, 0.9]], false); }); p.ink(a); p.fill([[-1.75, -0.45], [1.75, -0.45], [1.72, -0.12], [1.5, 0.75], [0.95, 1.35], [0.55, 1.55], [-0.55, 1.55], [-0.95, 1.35], [-1.5, 0.75], [-1.72, -0.12]], false); p.fill([[-0.6, 1.5], [0.6, 1.5], [1.0, 2.05], [-1.0, 2.05]], false); p.cut(() => { p.ink('#000', 0.07); p.line([[-1.72, -0.1], [1.72, -0.1]], false); p.star(0, 0.68, 0.42, 0.4, 8); });
  for (let i = 0; i < 14; i++) { const t = Math.PI * (0.12 + i * 0.0585) + Math.PI / 2 - 0.12 - 0.0; for (const s of [-1, 1]) { const q = Math.PI / 2 + s * (0.42 + i * 0.165), x = Math.cos(q) * 2.4, y = Math.sin(q) * 2.4; p.ink(i % 4 === 3 ? b : g); if (i % 4 === 3) p.disc(x * 0.93, y * 0.93, 0.13); else p.disc(x, y, 0.25, 0.1, q + (i % 2 ? 0.7 : 2.2)); } }
  p.ink(g, 0.06); p.g.beginPath(); p.g.arc(0, 0, 2.4, Math.PI / 2 + 0.36, Math.PI / 2 + 2.62); p.g.stroke(); p.g.beginPath(); p.g.arc(0, 0, 2.4, Math.PI / 2 - 2.62, Math.PI / 2 - 0.36); p.g.stroke();
  p.ink(b); for (const x of [-1, 1]) for (const y of [-1, 1]) p.star(x * 3.0, y * 3.0, 0.3);
}
