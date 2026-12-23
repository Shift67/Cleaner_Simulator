// 倉庫 12x16 公尺
import * as THREE from '../../vendor/three.module.min.js';
import { Kit, corrugatedTex, concreteTex } from '../kit.js';
import { canvasTex, rng } from '../tex.js';

const W = 12, D = 16, H = 5.2;
export default {
  id: 'warehouse', name: '倉庫', W, D, radius: 0.5, dust: 0.085, brick: 13, north: true,
  start: { x: 0.4, z: 6.6, yaw: 0.06, pitch: -0.52 }, canister: { x: -1.0, z: 4.7 },
  items: [
    { id: 'torch', name: '手電筒', text: '電池還剩一點點。握把纏了膠布，剛好是一隻手的寬度。', x: 1.7, z: 4.4, r: 0.22, h: 0.06 },
    { id: 'log', name: '值班簿', text: '每晚都寫「無異狀」。最後一頁寫：「牠今天帶了三隻來。」', x: -2.9, z: 1.7, r: 0.26, h: 0.05 },
    { id: 'can', name: '空罐頭', text: '魚肉口味，洗得很乾淨，底部壓著一張小紙墊。', x: 4.75, z: -6.6, r: 0.2, h: 0.075 },
    { id: 'bell', name: '鈴鐺項圈', text: '自己做的，繩子放得很鬆，像是留了長大的空間。', x: 0.25, z: -3.0, r: 0.18, h: 0.05 },
    { id: 'badge', name: '識別證', text: '職稱是夜間管理。背面用膠帶貼著一小撮橘色的毛。', x: 4.4, z: 2.3, r: 0.18, h: 0.045 },
  ],
  build,
};

function build(scene, { mobile }) {
  const k = new Kit(scene, { W, D, H, mobile }), { m, L, root, roof } = k, r = rng(17);
  for (const z of [-4.9, 0.1, 5.1]) k.window('x+', z - 1.3, z + 1.3, 3.25, 4.55, { sun: true, nu: 4, nv: 2, col: [1.15, 1.04, 0.84], sky: 0xfff4de });
  k.window('z-', -2.2, 2.2, 3.4, 4.5, { nu: 6, nv: 2 });
  k.walls(L({ map: corrugatedTex([156, 162, 164], 4) }), { su: 0.5, sv: 0.38, ceil: L({ map: corrugatedTex([104, 108, 110], 5) }), base: L({ color: 0x55585a }) });
  const st = L({ color: 0x5b6265 });
  for (const z of [-7.9, -4.0 + 1.6, 2.6, 7.9]) { for (const s of [-1, 1]) k.box(root, 0.14, H, 0.2, st, s * (W / 2 - 0.05), H / 2, z).castShadow = false; }
  for (const z of [-7.9, -2.4, 2.6, 7.9]) { k.box(roof, W, 0.1, 0.12, st, 0, H - 0.08, z); k.box(roof, W, 0.08, 0.1, st, 0, H - 0.62, z); for (let i = 0; i < 12; i++) k.rod(roof, [-W / 2 + i, H - (i % 2 ? 0.1 : 0.62), z], [-W / 2 + i + 1, H - (i % 2 ? 0.62 : 0.1), z], 0.022, st, 6); }
  for (const x of [-3, 1.5]) for (const z of [-4.5, 0.2, 5]) { k.cyl(roof, 0.1, 0.27, 0.2, m.dark, x, H - 0.95, z, 20); k.rod(roof, [x, H - 0.85, z], [x, H, z], 0.012, m.dark, 6); }
  // 大門
  const slat = canvasTex(64, 256, (g) => { for (let y = 0; y < 256; y++) { const v = 112 + 40 * Math.sin((y / 256) * Math.PI * 8); g.fillStyle = `rgb(${v | 0},${v + 4 | 0},${v + 6 | 0})`; g.fillRect(0, y, 64, 1); } }); slat.wrapT = THREE.RepeatWrapping; slat.repeat.set(1, 6);
  k.box(root, 3.6, 3.3, 0.06, L({ map: slat }), 0, 1.65, D / 2 - 0.03); for (const x of [-1.86, 1.86]) k.box(root, 0.12, 3.4, 0.12, m.dark, x, 1.7, D / 2 - 0.05); k.box(root, 3.9, 0.3, 0.3, m.dark, 0, 3.45, D / 2 - 0.15);

  // ── 貨架：鋼架不積灰，每疊貨各自一片灰 ──
  const post = L({ color: 0x3e5866 }), beam = L({ color: 0x9a9c98 }), deck = L({ color: 0x7d8284 });
  const rack = (x, z, bays, fill) => {
    const len = bays * 1.8, boxes = [], c = Math.PI / 2;
    for (let i = 0; i <= bays; i++) for (const b of [-1, 1]) boxes.push([-len / 2 + i * 1.8, b * 0.41, 0.08, 0.08, 0, 2.75, 1]);
    for (const y of [0.98, 1.92]) boxes.push([0, 0, len, 0.88, y, y + 0.09, 1]);
    k.put(x, z, c, boxes, (g) => {
      for (let i = 0; i <= bays; i++) { const X = -len / 2 + i * 1.8; for (const b of [-1, 1]) k.box(g, 0.07, 2.75, 0.07, post, X, 1.375, b * 0.41); for (let j = 0; j < 4; j++) k.rod(g, [X, 0.25 + j * 0.6, j % 2 ? 0.4 : -0.4], [X, 0.85 + j * 0.6, j % 2 ? -0.4 : 0.4], 0.013, post, 6); }
      for (const y of [0.98, 1.92]) { for (const b of [-1, 1]) k.box(g, len, 0.09, 0.05, beam, 0, y + 0.045, b * 0.41); k.box(g, len, 0.02, 0.8, deck, 0, y + 0.08, 0); }
    }, false);
    for (let i = 0; i < bays; i++) for (const [j, y] of [[0, 0], [1, 1.07], [2, 2.01]]) {
      const t = fill[i][j]; if (!t) continue; const zz = z - (-len / 2 + 0.9 + i * 1.8), w = 0.78 + r() * 0.06, h = j === 2 ? 0.45 + r() * 0.35 : 0.5 + r() * 0.12;
      if (t === 1) k.put(x, zz, c, [[0, 0, 1.12, w, y, y + 0.135 + h]], (g) => { k.palletMesh(g, 0, y, 0, 1.12, w); k.box(g, 0.53, h, w - 0.05, m.carton, -0.275, y + 0.135 + h / 2, 0); k.box(g, 0.53, h, w - 0.05, m.carton, 0.275, y + 0.135 + h / 2, 0); });
      else { const s = 0.42 + r() * 0.12; k.carton(x + (r() - 0.5) * 0.1, zz + 0.32, y, s, h * 0.85, 0.52, r() * 0.2 - 0.1); k.carton(x, zz - 0.36, y, 0.5, h * 0.6, 0.48, r() * 0.16 - 0.08); }
    }
  };
  rack(-5.5, -3.4, 4, [[1, 1, 2], [1, 2, 0], [0, 1, 1], [1, 0, 2]]);
  rack(-2.5, -4.6, 3, [[1, 1, 0], [0, 2, 1], [1, 1, 2]]);
  rack(2.55, -4.9, 3, [[0, 1, 1], [1, 2, 0], [1, 0, 2]]);
  // 棧板區
  k.pallets(5.3, 5.3, 0.0, 6); k.pallets(5.28, 7.42, 0, 3);
  k.put(-5.2, 5.9, Math.PI / 2, [[0, 0, 1.2, 1, 0, 0.14], [0, 0, 1.1, 0.9, 0.14, 0.95]], (g) => { k.palletMesh(g, 0, 0, 0); for (let i = 0; i < 4; i++) k.box(g, 0.54, 0.4, 0.44, m.carton, (i % 2 - 0.5) * 0.55, 0.34, ((i >> 1) - 0.5) * 0.45); for (let i = 0; i < 4; i++) k.box(g, 0.54, 0.4, 0.44, m.carton, (i % 2 - 0.5) * 0.55, 0.745, ((i >> 1) - 0.5) * 0.45); });
  k.carton(-5.55, 2.35, 0, 0.7, 0.6, 0.7); k.carton(-5.6, 2.35, 0.6, 0.45, 0.4, 0.45, 0.25);
  k.drum(5.6, -7.55, 0x51646b); k.drum(-5.62, 7.6, 0x6d5a48); k.drum(-4.98, 7.62, 0x51646b);
  // 手動油壓車
  const yl = L({ color: 0x8a8b86 });
  k.put(-0.3, -6.7, 1.25, [[-0.17, 0.2, 0.16, 1.15, 0, 0.1], [0.17, 0.2, 0.16, 1.15, 0, 0.1], [0, -0.46, 0.5, 0.22, 0, 0.34], [0, -0.56, 0.1, 0.1, 0.34, 1.15, 1]], (g) => {
    for (const s of [-1, 1]) { k.box(g, 0.16, 0.05, 1.15, yl, s * 0.17, 0.075, 0.2); k.cyl(g, 0.035, 0.035, 0.1, m.black, s * 0.17, 0.036, 0.62, 14).rotation.z = Math.PI / 2; }
    k.box(g, 0.5, 0.2, 0.2, yl, 0, 0.2, -0.44); k.cyl(g, 0.05, 0.05, 0.26, m.steel, 0, 0.26, -0.52); for (const s of [-1, 1]) k.cyl(g, 0.085, 0.085, 0.05, m.black, s * 0.08, 0.086, -0.56, 18).rotation.z = Math.PI / 2; k.rod(g, [0, 0.3, -0.54], [0, 1.08, -0.62], 0.02, yl); const h = k.mesh(g, new THREE.TorusGeometry(0.1, 0.014, 8, 20), m.black, 0, 1.15, -0.63); h.scale.set(1.3, 0.8, 1);
  });

  const light = k.lights([-0.74, -0.66, 0.1], { sun: 5.4, ground: 0x93989b, sky: 0xd2dce2, fills: [[0, 3.2, -4.5, 0xd4e4f2, 15], [-1, 3.4, 4, 0xe4e4dc, 15]], patch: 1, lv: [0.4, 0.75, 4, 6, 3.5, 2.5], shaft: 0.02 });
  const items = k.items(this.items, {
    torch(g) { const b = new THREE.Group(); b.rotation.z = Math.PI / 2; b.position.y = 0.036; g.add(b); k.cyl(b, 0.021, 0.021, 0.16, m.steel, 0, -0.03, 0, 22); k.cyl(b, 0.034, 0.022, 0.045, m.steel, 0, 0.07, 0, 24); k.cyl(b, 0.036, 0.036, 0.016, m.dark, 0, 0.1, 0, 24); k.cyl(b, 0.03, 0.03, 0.003, k.P({ color: 0xdfe6e8, metalness: 0.5, roughness: 0.1 }), 0, 0.108, 0, 24); k.cyl(b, 0.0235, 0.0235, 0.07, L({ color: 0xcfc8b8 }), 0, -0.05, 0, 22); k.box(b, 0.01, 0.018, 0.008, m.black, 0, 0.022, 0.022); },
    log(g) {
      const t = canvasTex(256, 352, (c) => { c.fillStyle = '#e9e0ca'; c.fillRect(0, 0, 256, 352); c.fillStyle = '#4b4236'; c.font = '20px serif'; for (let i = 0; i < 9; i++) c.fillText(i < 7 ? '無異狀' : i === 7 ? '牠今天帶了' : '三隻來。', 34, 52 + i * 34); c.strokeStyle = 'rgba(80,110,130,.4)'; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(16, 60 + i * 34); c.lineTo(240, 60 + i * 34); c.stroke(); } });
      const pg = L({ map: t }); k.box(g, 0.35, 0.008, 0.245, L({ color: 0x3f4b45 }), 0, 0.004, 0); for (const s of [-1, 1]) { const b = k.mesh(g, new THREE.BoxGeometry(0.165, 0.014, 0.23), [m.paper, m.paper, pg, m.paper, m.paper, m.paper], s * 0.084, 0.015, 0); b.rotation.z = s * -0.05; } k.rod(g, [-0.05, 0.028, 0.02], [0.08, 0.028, 0.07], 0.004, m.black);
    },
    can(g) { const lab = canvasTex(256, 64, (c) => { c.fillStyle = '#8fa9ab'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#e9e2d0'; for (const x of [40, 168]) { c.beginPath(); c.ellipse(x + 20, 32, 30, 13, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + 44, 32); c.lineTo(x + 66, 18); c.lineTo(x + 66, 46); c.fill(); } }); k.box(g, 0.14, 0.004, 0.14, m.paper, 0, 0.003, 0); k.mesh(g, new THREE.CylinderGeometry(0.042, 0.042, 0.05, 28, 1, true), L({ map: lab }), 0, 0.032, 0); k.mesh(g, new THREE.LatheGeometry([[0, 0.008], [0.039, 0.008], [0.039, 0.062], [0.044, 0.062], [0.044, 0.056]].map((p) => new THREE.Vector2(...p)), 28), k.P({ color: 0xc8cccd, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide })); const l = k.cyl(g, 0.039, 0.039, 0.002, m.steel, -0.05, 0.078, 0, 28); l.rotation.z = -1.2; },
    bell(g) { const t = k.mesh(g, new THREE.TorusGeometry(0.052, 0.0055, 8, 36), L({ color: 0x9c4a38 }), 0, 0.006, 0); t.rotation.x = Math.PI / 2; t.scale.set(1, 0.88, 1); k.mesh(g, new THREE.SphereGeometry(0.017, 18, 14), m.brass, 0.062, 0.017, 0); k.box(g, 0.022, 0.002, 0.005, m.black, 0.066, 0.031, 0); k.box(g, 0.02, 0.008, 0.012, m.steel, -0.052, 0.008, 0); },
    badge(g) { const t = canvasTex(256, 164, (c) => { c.fillStyle = '#eceae3'; c.fillRect(0, 0, 256, 164); c.fillStyle = '#3e5866'; c.fillRect(0, 0, 256, 34); c.fillStyle = '#b9c2c4'; c.fillRect(18, 50, 74, 96); c.fillStyle = '#5a5148'; c.beginPath(); c.arc(55, 86, 18, 0, 7); c.fill(); c.fillRect(30, 110, 50, 36); c.fillStyle = '#2e2d2b'; c.font = '700 24px sans-serif'; c.fillText('夜間管理', 110, 82); c.font = '18px sans-serif'; c.fillText('K-17', 110, 112); c.fillStyle = '#9a978f'; c.fillRect(110, 126, 110, 8); }); k.mesh(g, new THREE.BoxGeometry(0.12, 0.004, 0.077), [m.paper, m.paper, L({ map: t }), m.paper, m.paper, m.paper], 0, 0.004, 0); const c = new THREE.CatmullRomCurve3([[-0.06, 0.006, 0], [-0.11, 0.006, -0.05], [-0.2, 0.006, -0.02], [-0.21, 0.006, 0.07], [-0.13, 0.006, 0.08], [-0.06, 0.007, 0.004]].map((p) => new THREE.Vector3(...p))); k.mesh(g, new THREE.TubeGeometry(c, 40, 0.004, 6), L({ color: 0x3e5866 })); },
  });
  const floorT = k.floor(mobile ? 112 : 160, k.metal, number, 0.82);
  return k.result({ floorT, floorMat: { roughness: 0.6, gloss: 1.05, grain: 0.35, metalness: 0.12 }, items, light, env: { wall: 0x6a7073, floor: 0x7d8285 } });
}

// 地板圖案：巨大的褪色編號，以及一串不請自來的腳印
function number(g, w, h, PX, r) {
  const X = (x) => (x + W / 2) * PX, Y = (z) => (z + D / 2) * PX, ink = '#33566a';
  g.fillStyle = g.strokeStyle = ink; g.lineWidth = 0.13 * PX; g.strokeRect(X(-4.3), Y(-0.9), 8.7 * PX, 6.9 * PX);
  g.save(); g.translate(X(0.05), Y(2.4)); g.scale(1, 1.28); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${3.05 * PX}px "Arial Black",Impact,"Noto Sans TC",sans-serif`; const tw = g.measureText('K-17').width; g.scale((7.7 * PX) / tw, 1); g.fillText('K-17', 0, 0); g.restore();
  // 噴漆模板的斷橋
  g.globalCompositeOperation = 'destination-out'; g.fillRect(X(-4.1), Y(2.18), 8.3 * PX, 0.12 * PX); g.globalCompositeOperation = 'source-over';
  // 走道線與箭頭
  g.fillStyle = '#7a7f82'; for (const x of [-4.4, -0.1]) for (let z = -7.6; z < -1.4; z += 0.9) g.fillRect(X(x), Y(z), 0.1 * PX, 0.55 * PX);
  g.fillStyle = ink; g.beginPath(); g.moveTo(X(0.35), Y(-2.2)); g.lineTo(X(1.45), Y(-2.2)); g.lineTo(X(0.9), Y(-3.1)); g.fill(); g.fillRect(X(0.72), Y(-2.25), 0.36 * PX, 0.95 * PX);
  // 貓腳印
  g.fillStyle = '#2d2b29'; let px = 4.9, pz = 6.4;
  for (let i = 0; i < 58; i++) {
    const a = 3.6 + Math.sin(i * 0.17) * 0.75 + 0.12; px += Math.sin(a) * 0.2; pz += Math.cos(a) * 0.2; if (pz < -7 || Math.abs(px) > 5.6) break;
    g.save(); g.translate(X(px + (i % 2 ? 0.05 : -0.05) * Math.cos(a)), Y(pz - (i % 2 ? 0.05 : -0.05) * Math.sin(a))); g.rotate(Math.PI - a); const s = 0.026 * PX; g.beginPath(); g.ellipse(0, 0, s * 1.15, s * 0.9, 0, 0, 7); g.fill(); for (const [x, y] of [[-1.3, -1.0], [-0.48, -1.75], [0.48, -1.75], [1.3, -1.0]]) { g.beginPath(); g.ellipse(x * s, y * s, s * 0.4, s * 0.52, 0, 0, 7); g.fill(); } g.restore();
  }
}
