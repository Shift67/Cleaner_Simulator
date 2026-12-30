// 新場景共用：家具、牆面與地板材質、小物件零件（在 Kit 之上）
import * as THREE from '../vendor/three.module.min.js';
import { Kit, V3, woodTex } from './kit.js';
import { rng, canvasTex, plank, tileNoise } from './tex.js';

const wrap = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const css = ([r, g, b], v = 1, a = 1) => `rgba(${(r * v) | 0},${(g * v) | 0},${(b * v) | 0},${a})`;
const FACE = { 'z-': 0, 'z+': Math.PI, 'x-': Math.PI / 2, 'x+': -Math.PI / 2 };

// 一整面牆的貼圖：上半、下半（牆裙）、分界線。u 每 2 公尺重複，v 剛好一面牆高
export function wallTex(up, low, split, { style = 'plain', lowStyle = 'panel', rail = [90, 70, 52], H = 3, seed = 3 } = {}) {
  const S = 512, a = tileNoise(S, 6, seed), b = tileNoise(S, 46, seed + 3), r = rng(seed), y0 = Math.round(S * (1 - split / H));
  return wrap(canvasTex(S, S, (g) => {
    const im = g.createImageData(S, S);
    for (let i = 0; i < S * S; i++) { const c = (i / S | 0) < y0 || !low ? up : low, v = 0.84 + a[i] * 0.16 + b[i] * 0.09; im.data.set([c[0] * v, c[1] * v, c[2] * v, 255], i * 4); }
    g.putImageData(im, 0, 0);
    if (style === 'stripe') for (let i = 0; i < 16; i += 2) { g.fillStyle = css(up, 0.72, 0.5); g.fillRect(i * 32, 0, 32, y0); }
    if (style === 'dots') for (let y = 12, j = 0; y < y0; y += 32, j++) for (let x = (j % 2) * 16 + 8; x < S; x += 32) { g.fillStyle = css(up, 0.66, 0.65); g.beginPath(); g.ellipse(x, y, 4, 6, 0, 0, 7); g.fill(); }
    const grid = (ya, yb, n, k) => { const s = S / n, sy = (s / 256) * (S / H); g.fillStyle = 'rgba(40,40,42,.42)'; for (let x = 0; x < S; x += s) g.fillRect(x, ya, 1.6, yb - ya); let j = 0; for (let y = yb; y > ya; y -= sy, j++) { g.fillRect(0, y, S, 1.6); if (k) for (let i = 0; i < n; i++) { g.fillStyle = css([255, 255, 255], 1, r() * 0.1); g.fillRect(i * s + 2, Math.max(ya, y - sy + 2), s - 3, sy - 3); g.fillStyle = 'rgba(40,40,42,.42)'; } } };
    if (style === 'tile') grid(0, y0, 12, true);
    if (low) {
      if (lowStyle === 'tile') grid(y0, S, 12, true);
      if (lowStyle === 'panel') for (let i = 0; i < 4; i++) { const x = i * 128, h = S - y0; g.strokeStyle = 'rgba(20,14,10,.5)'; g.lineWidth = 3; g.strokeRect(x + 14, y0 + h * 0.16, 100, h * 0.66); g.strokeStyle = 'rgba(255,240,215,.16)'; g.lineWidth = 1.5; g.strokeRect(x + 17, y0 + h * 0.16 + 3, 94, h * 0.66 - 6); g.fillStyle = 'rgba(20,14,10,.55)'; g.fillRect(x, y0, 2, h); }
      if (lowStyle === 'board') for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(20,14,10,.4)'; g.fillRect(i * 32, y0, 2, S - y0); }
      g.fillStyle = css(rail); g.fillRect(0, y0 - 7, S, 13); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y0 + 6, S, 3);
    }
    for (let i = 0; i < 22; i++) { const x = r() * S, w = 3 + r() * 12, h = 40 + r() * 200, y = r() * S * 0.4; for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(40,30,20,.02)'; g.fillRect(x + k, y, w - k * 2, h - k * 16); } }
  }));
}

// ── 地板 ──
export const woodFloor = (base, pw = 0.13, len = 1.7) => (g, w, h, PX, r) => {
  for (let x = 0, i = 0; x < w; x += pw * PX, i++) for (let y = -r() * len * PX; y < h; y += len * PX) { plank(g, x, y, pw * PX, len * PX, base, r); g.fillStyle = 'rgba(46,30,18,.5)'; g.fillRect(x, y, 1.6, len * PX); g.fillRect(x, y, pw * PX, 1.6); }
};
export const herring = (base, pw = 0.1) => (g, w, h, PX, r) => {
  const a = pw * PX, L = a * 5; g.fillStyle = css(base, 0.7); g.fillRect(0, 0, w, h);
  const n = Math.ceil((w + h) / a); for (let j = -6; j < h / a + 6; j++) for (let i = -2; i < w / (a * 10) + 2; i++) { const x = i * L * 2 + (j % 10) * a, y = j * a; plank(g, x, y, L - 1.2, a - 1.2, base, r, false); plank(g, x + L, y - 4 * a, a - 1.2, L - 1.2, base.map((v) => v * 0.93), r); }
};
export const tiles = (size, c1, c2 = null, grout = 'rgba(70,72,74,.75)') => (g, w, h, PX, r) => {
  const s = size * PX; for (let y = 0, j = 0; y < h; y += s, j++) for (let x = 0, i = 0; x < w; x += s, i++) {
    const c = c2 && (i + j) % 2 ? c2 : c1, v = 0.95 + r() * 0.09; g.fillStyle = css(c, v); g.fillRect(x, y, s, s);
    for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,58,56'},${0.02 + r() * 0.05})`; g.beginPath(); g.ellipse(x + r() * s, y + r() * s, r() * s * 0.4, r() * s * 0.16, r() * 3, 0, 7); g.fill(); }
    g.fillStyle = grout; g.fillRect(x, y, s, 2); g.fillRect(x, y, 2, s); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x + 2, y + 2, s - 2, 1);
  }
};
export const terrazzo = (base, chips = [[120, 92, 78], [90, 96, 98], [222, 214, 200], [150, 132, 104]], slab = 1.5) => (g, w, h, PX, r) => {
  g.fillStyle = css(base); g.fillRect(0, 0, w, h); const n = (w * h) / (PX * PX) * 340;
  for (let i = 0; i < n; i++) { const s = (0.003 + r() * 0.012) * PX; g.fillStyle = css(chips[(r() * chips.length) | 0], 0.9 + r() * 0.2, 0.62); g.beginPath(); g.ellipse(r() * w, r() * h, s, s * (0.4 + r() * 0.5), r() * 3, 0, 7); g.fill(); }
  if (slab) { g.fillStyle = 'rgba(120,96,58,.8)'; for (let x = 0; x < w; x += slab * PX) g.fillRect(x, 0, 2, h); for (let y = 0; y < h; y += slab * PX) g.fillRect(0, y, w, 2); }
};

function bookTexs() {
  const pal = [[122, 58, 44], [62, 84, 92], [94, 96, 62], [140, 112, 70], [70, 58, 72], [160, 148, 122], [54, 60, 58], [128, 82, 52]];
  return [11, 23, 37].map((sd) => canvasTex(512, 128, (g) => {
    const r = rng(sd); g.fillStyle = '#17120e'; g.fillRect(0, 0, 512, 128);
    for (let x = 1; x < 508;) { const w = 10 + r() * 18, h = 88 + r() * 38, c = pal[(r() * pal.length) | 0]; g.fillStyle = css(c, 0.8 + r() * 0.4); g.fillRect(x, 128 - h, w - 1.5, h); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 1, 128 - h, 2, h); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + w - 4, 128 - h, 2.5, h); g.fillStyle = 'rgba(226,200,140,.65)'; g.fillRect(x + 2, 128 - h + 12, w - 5, 2); g.fillRect(x + 2, 108, w - 5, 2); if (r() < 0.6) g.fillRect(x + w * 0.3, 128 - h + 24, w * 0.35, 26); x += w; }
  }));
}

export class Room extends Kit {
  constructor(scene, def, { mobile }) { super(scene, { W: def.W, D: def.D, H: def.H, mobile }); this.def = def; this._c = new Map(); this._b = null; this.big = def.W * def.D > 80; }
  c(hex) { if (!this._c.has(hex)) this._c.set(hex, this.L({ color: hex })); return this._c.get(hex); }
  met(hex, rough = 0.35, metal = 0.85) { const k = hex + '|' + rough + metal; if (!this._c.has(k)) this._c.set(k, this.P({ color: hex, roughness: rough, metalness: metal })); return this._c.get(k); }
  wood(base, n = 3) { const k = 'w' + base; if (!this._c.has(k)) this._c.set(k, this.L({ map: woodTex(base, 9, n) })); return this._c.get(k); }

  // ── 家具 ──
  table(x, z, rot, w, d, h, { top = this.m.wood, leg = this.m.dark, t = 0.05, lw = 0.06, ins = 0.05, boxes = [], make, skirt = 0.08 } = {}) {
    const L = []; for (const a of [-1, 1]) for (const b of [-1, 1]) L.push([a * (w / 2 - ins), b * (d / 2 - ins)]);
    return this.put(x, z, rot, [[0, 0, w, d, h - t, h], ...L.map(([a, b]) => [a, b, lw, lw, 0, h - t, 1]), ...boxes], (g) => {
      this.box(g, w, t, d, top, 0, h - t / 2, 0); for (const [a, b] of L) this.box(g, lw, h - t, lw, leg, a, (h - t) / 2, b);
      if (skirt) for (const s of [-1, 1]) { this.box(g, w - ins * 2, skirt, 0.025, leg, 0, h - t - skirt / 2, s * (d / 2 - ins)); this.box(g, 0.025, skirt, d - ins * 2, leg, s * (w / 2 - ins), h - t - skirt / 2, 0); }
      make?.(g, h);
    });
  }
  // 椅背在 -z，面向 +z
  chair(x, z, rot, { seat = this.m.wood, leg = this.m.dark, w = 0.42, h = 0.45, back = 0.86, slats = 3 } = {}) {
    const q = w / 2 - 0.025, L = [[-q, -q], [q, -q], [-q, q], [q, q]];
    return this.put(x, z, rot, [[0, 0, w, w, h - 0.04, h], [0, -q, w, 0.04, h, back, 1], ...L.map(([a, b]) => [a, b, 0.04, 0.04, 0, h - 0.04, 1])], (g) => {
      this.box(g, w, 0.035, w, seat, 0, h - 0.018, 0); for (const [a, b] of L) this.box(g, 0.034, h - 0.03, 0.034, leg, a, (h - 0.03) / 2, b);
      for (const a of [-q, q]) this.box(g, 0.034, back - h, 0.03, leg, a, (back + h) / 2, -q); for (let i = 0; i < slats; i++) this.box(g, w - 0.05, 0.07, 0.018, seat, 0, back - 0.05 - i * 0.12, -q);
    });
  }
  stool(x, z, r, h, seat, post = this.m.steel) {
    return this.put(x, z, 0, [...this.round(r, h - 0.07, h), [0, 0, 0.07, 0.07, 0.03, h - 0.07, 1], [0, 0, r * 1.5, r * 1.5, 0, 0.03, 1]], (g) => { this.cyl(g, r, r * 0.96, 0.07, seat, 0, h - 0.035, 0, 28); this.cyl(g, 0.028, 0.028, h - 0.08, post, 0, (h - 0.08) / 2, 0, 14); this.cyl(g, r * 0.72, r * 0.78, 0.028, post, 0, 0.014, 0, 28); });
  }
  bench(x, z, rot, w, { d = 0.44, h = 0.44, seat = this.m.wood, leg = this.m.dark, back = 0 } = {}) {
    const n = Math.max(2, Math.round(w / 1.2) + 1), xs = Array.from({ length: n }, (_, i) => -w / 2 + 0.1 + (i * (w - 0.2)) / (n - 1));
    return this.put(x, z, rot, [[0, 0, w, d, h - 0.05, h], ...(back ? [[0, -d / 2 + 0.03, w, 0.06, h, back, 1]] : []), ...xs.map((a) => [a, 0, 0.07, d - 0.06, 0, h - 0.05, 1])], (g) => {
      for (let i = 0; i < 4; i++) this.box(g, w, 0.04, d / 4 - 0.015, seat, 0, h - 0.02, -d / 2 + (i + 0.5) * (d / 4)); for (const a of xs) { this.box(g, 0.06, h - 0.04, 0.05, leg, a, (h - 0.04) / 2, d / 2 - 0.06); this.box(g, 0.06, h - 0.04, 0.05, leg, a, (h - 0.04) / 2, -d / 2 + 0.06); this.box(g, 0.06, 0.05, d - 0.08, leg, a, h - 0.07, 0); }
      if (back) for (let i = 0; i < 3; i++) this.box(g, w, 0.09, 0.03, seat, 0, back - 0.05 - i * 0.125, -d / 2 + 0.03); if (back) for (const a of xs) this.box(g, 0.05, back - h, 0.03, leg, a, (back + h) / 2, -d / 2 + 0.008);
    });
  }
  // 封閉的櫃子：正面在 +z。cols×rows 個門或抽屜
  cabinet(x, z, rot, w, d, h, mat, { cols = 2, rows = 1, trim = this.m.dark, knob = this.m.brass, top, boxes = [], make, dusty = true } = {}) {
    return this.put(x, z, rot, [[0, 0, w, d, 0, h], ...boxes], (g) => {
      this.box(g, w - 0.03, h - 0.03, d - 0.03, mat, 0, h / 2 - 0.015, -0.005); this.box(g, w, 0.035, d, top || mat, 0, h - 0.0175, 0); this.box(g, w - 0.02, 0.07, d - 0.02, trim, 0, 0.035, -0.005);
      const cw = (w - 0.06) / cols, rh = (h - 0.16) / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const X = -w / 2 + 0.03 + (i + 0.5) * cw, Y = 0.09 + (j + 0.5) * rh; this.box(g, cw - 0.02, rh - 0.02, 0.018, mat, X, Y, d / 2 - 0.012); this.box(g, cw - 0.09, rh - 0.09, 0.006, trim, X, Y, d / 2 - 0.004).castShadow = false; this.box(g, cw - 0.11, rh - 0.11, 0.008, mat, X, Y, d / 2 - 0.002); this.mesh(g, new THREE.SphereGeometry(0.013, 10, 8), knob, rows > 1 ? X : X + (i % 2 ? -1 : 1) * (cw / 2 - 0.05), Y, d / 2 + 0.012); }
      make?.(g, h);
    }, dusty);
  }
  // 開放層架：碰撞是一整塊，看起來有層板與內容
  shelves(x, z, rot, w, d, h, n, mat, fill, { back = mat, dusty = true } = {}) {
    return this.put(x, z, rot, [[0, 0, w, d, 0, h]], (g) => {
      const gap = (h - 0.12) / n; this.box(g, w, h, 0.02, back, 0, h / 2, -d / 2 + 0.01); for (const s of [-1, 1]) this.box(g, 0.035, h, d, mat, s * (w / 2 - 0.0175), h / 2, 0); this.box(g, w, 0.04, d, mat, 0, h - 0.02, 0); this.box(g, w - 0.06, 0.08, d - 0.03, mat, 0, 0.04, 0);
      for (let i = 1; i < n; i++) this.box(g, w - 0.06, 0.025, d - 0.03, mat, 0, 0.08 + i * gap - 0.0125, 0);
      for (let i = 0; i < n; i++) fill?.(g, 0.08 + i * gap, gap - 0.035, i);
    }, dusty);
  }
  bookRow(g, w, h, d, x, y, z, v = 0) { this._b ||= bookTexs().map((t) => this.L({ map: t })); const q = this.mesh(g, new THREE.BoxGeometry(w, h, d), this._b[v % 3], x, y + h / 2, z); const uv = q.geometry.attributes.uv; for (let i = 0; i < 24; i++) uv.setX(i, uv.getX(i) * Math.min(1, w / 1)); return q; }
  pendant(x, z, y, { col = 0x2b2c2e, r = 0.2, kind = 'cone' } = {}) {
    const m = this.c(col), b = this._bulb ||= new THREE.MeshBasicMaterial({ color: 0xf3ead2 }); this.rod(this.roof, [x, y + 0.1, z], [x, this.H, z], 0.008, this.m.dark, 6);
    if (kind === 'globe') { const q = this.mesh(this.roof, new THREE.SphereGeometry(r, 24, 18), this.c(0xe9e3d4), x, y, z); q.castShadow = false; this.cyl(this.roof, 0.05, 0.05, 0.06, m, x, y + r, z, 14); } else { this.cyl(this.roof, r * 0.3, r, r * 0.75, m, x, y, z, 26); const q = this.mesh(this.roof, new THREE.SphereGeometry(r * 0.3, 14, 10), b, x, y - r * 0.32, z); q.castShadow = false; }
  }
  beamsX(n, y, hh, dd, mat) { for (let i = 0; i < n; i++) this.box(this.roof, this.W, hh, dd, mat, 0, y, -this.D / 2 + ((i + 0.5) * this.D) / n); }
  // 牆上的畫、海報、告示
  poster(side, u, v, w, h, draw, { frame, px = 256, off = 0.02 } = {}) {
    const p = this._at(side, u, v, -off), t = canvasTex(Math.round(px * Math.max(1, w / h)), Math.round(px * Math.max(1, h / w)), draw), q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.L({ map: t })); q.position.copy(p); q.rotation.y = FACE[side]; q.receiveShadow = true; this.root.add(q);
    if (frame) { const g = new THREE.Group(); g.position.copy(this._at(side, u, v, -off + 0.004)); g.rotation.y = FACE[side]; this.root.add(g); const e = 0.045; for (const s of [-1, 1]) { this.box(g, w + e * 2, e, 0.03, frame, 0, s * (h / 2 + e / 2), 0); this.box(g, e, h, 0.03, frame, s * (w / 2 + e / 2), 0, 0); } }
    return q;
  }
  on(side, u, v, off, make) { const g = new THREE.Group(); g.position.copy(this._at(side, u, v, -off)); g.rotation.y = FACE[side]; this.root.add(g); make(g); return g; }
  door(side, u, w, h, mat, { frame = this.m.dark, double = false, glass } = {}) {
    this.on(side, u, 0, 0.0, (g) => {
      this.box(g, w, h, 0.05, mat, 0, h / 2, 0.02); for (const s of [-1, 1]) this.box(g, 0.09, h + 0.09, 0.09, frame, s * (w / 2 + 0.045), (h + 0.09) / 2, 0.03); this.box(g, w, 0.09, 0.09, frame, 0, h + 0.045, 0.03);
      const n = double ? 2 : 1, pw = w / n; for (let i = 0; i < n; i++) { const X = -w / 2 + (i + 0.5) * pw; for (const [y, hh] of [[h * 0.27, h * 0.38], [h * 0.73, h * 0.4]]) { this.box(g, pw - 0.2, hh, 0.012, frame, X, y, 0.044); this.box(g, pw - 0.23, hh - 0.03, 0.014, glass && y > h / 2 ? glass : mat, X, y, 0.047); } this.mesh(g, new THREE.SphereGeometry(0.03, 14, 10), this.m.brass, X + (double && i ? -1 : 1) * (pw / 2 - 0.08), h * 0.47, 0.09); }
      if (double) this.box(g, 0.012, h, 0.055, frame, 0, h / 2, 0.022);
    });
  }
  leaves(g, x, y, z, n, len, hex, seed = 1, up = 0.8) {
    const r = rng(seed), m = this.c(hex); for (let i = 0; i < n; i++) { const a = r() * 6.283, e = up * (0.4 + r() * 0.9), l = len * (0.6 + r() * 0.5), dx = Math.cos(a) * Math.cos(e), dz = Math.sin(a) * Math.cos(e), dy = Math.sin(e); this.rod(g, [x, y, z], [x + dx * l * 0.6, y + dy * l * 0.6, z + dz * l * 0.6], 0.004, m, 5); const q = this.mesh(g, new THREE.SphereGeometry(1, 8, 6), m, x + dx * l * 0.75, y + dy * l * 0.72, z + dz * l * 0.75); q.scale.set(l * 0.28, 0.006, l * 0.11); q.rotation.set(0, -a, 0); q.rotateZ(e * 0.7 - 0.2); }
  }
  pot(x, z, r, h, hex, plant) { return this.put(x, z, 0, this.round(r, 0, h), (g) => { this.lathe(g, [[0, 0], [r * 0.7, 0], [r * 0.94, h * 0.86], [r, h * 0.86], [r, h], [r * 0.88, h], [r * 0.86, h * 0.9], [0, h * 0.9]], this.c(hex)); plant?.(g, h * 0.9); }); }

  // ── 小物件零件 ──
  lathe(g, pts, m, x = 0, y = 0, z = 0, seg = 28) { return this.mesh(g, new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg), m, x, y, z); }
  tube(g, pts, r, m, closed = false, seg = 40) { return this.mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), closed), seg, r, 7, closed), m); }
  ball(g, m, x, y, z, a, b = a, c = a) { const n = Math.max(a, b, c) < 0.04 ? 12 : 20, q = this.mesh(g, new THREE.SphereGeometry(1, n, n * 0.7 | 0), m, x, y, z); q.scale.set(a, b, c); return q; }
  extr(g, pts, h, m, x = 0, y = 0, z = 0) { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], -p[1]))), q = this.mesh(g, new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), m, x, y, z); q.rotation.x = -Math.PI / 2; return q; }
  // 一張紙：稍微捲起；draw 畫在 px 寬的畫布上
  note(g, w, d, draw, { px = 256, curl = 1.4, y = 0.005, ry = 0, x = 0, z = 0, bg = '#e9e0ca' } = {}) {
    const t = canvasTex(px, Math.round((px * d) / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); draw(c, W, H); }), q = new THREE.PlaneGeometry(w, d, 6, 10).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, y + p.getZ(i) ** 2 * curl + p.getX(i) ** 2 * curl * 0.4); q.computeVertexNormals(); const o = this.mesh(g, q, this.L({ map: t, side: THREE.DoubleSide }), x, 0, z); o.rotation.y = ry; return o;
  }
  // 扁平的板狀物：書、卡片、盒子，上面有圖
  slab(g, w, h, d, side, draw, { px = 256, x = 0, y = 0.003, z = 0, ry = 0, bg = '#e9e0ca' } = {}) {
    const t = canvasTex(px, Math.round((px * d) / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); draw?.(c, W, H); }), o = this.mesh(g, new THREE.BoxGeometry(w, h, d), [side, side, this.L({ map: t }), side, side, side], x, y + h / 2, z); o.rotation.y = ry; return o;
  }

  // ── 完成 ──
  finish({ paint, pattern, alpha = 0.8, floorMat = {}, light, items, env }) {
    const PX = this.big ? (this.mobile ? 112 : 160) : (this.mobile ? 170 : 240), { W, D } = this;
    const floorT = this.floor(PX, paint, (g, w, h, P, r) => { pattern(new Pen(g, w, h, P, W, D, r)); g.setLineDash([]); g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0); }, alpha);
    return this.result({ floorT, floorMat: { roughness: 0.6, gloss: 1.05, grain: 0.3, ...floorMat }, items, light, env });
  }
  glow(dir, o = {}) {   // 依房間大小給合適的光量
    const lv = this.big ? [0.4, 0.78, 4, 6, 3.5, 2.5] : [0.36, 0.92, 1.6, 3.2, 2, 1.1], { W, D, H } = this;
    return this.lights(dir, { sun: 5.2, lv, shaft: this.big ? 0.018 : 0.022, fills: this.big ? [[0, H * 0.7, -D * 0.27, 0xe4e8e6, Math.max(W, D) * 1.1], [0, H * 0.7, D * 0.27, 0xd8e4ee, Math.max(W, D) * 1.1]] : [[0, H * 0.78, 0, 0xe2e8ea, Math.max(W, D) * 1.3]], ...o });
  }
}

// 地板圖案的畫筆：座標單位是公尺，原點在房間中央，-z 是上方
export class Pen {
  constructor(g, w, h, PX, W, D, r) { Object.assign(this, { g, PX, W, D, r }); g.setTransform(PX, 0, 0, PX, w / 2, h / 2); g.lineCap = g.lineJoin = 'round'; }
  ink(c, lw) { this.g.fillStyle = this.g.strokeStyle = c; if (lw) this.g.lineWidth = lw; return this; }
  _p(P, close, smooth) {
    const g = this.g; g.beginPath(); if (!smooth) { P.forEach(([x, y]) => g.lineTo(x, y)); if (close) g.closePath(); return; }
    const n = P.length, at = (i) => (close ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]); g.moveTo(...P[0]);
    for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  }
  fill(P, smooth = true) { this._p(P, true, smooth); this.g.fill(); }
  line(P, smooth = true, close = false) { this._p(P, close, smooth); this.g.stroke(); }
  ring(x, y, r, a = 0, b = Math.PI * 2) { this.g.beginPath(); this.g.arc(x, y, r, a, b); this.g.stroke(); }
  disc(x, y, r, ry = r, rot = 0) { this.g.beginPath(); this.g.ellipse(x, y, r, ry, rot, 0, 7); this.g.fill(); }
  cut(f) { this.g.save(); this.g.globalCompositeOperation = 'destination-out'; f(); this.g.restore(); }
  at(x, y, rot, s, f) { this.g.save(); this.g.translate(x, y); this.g.rotate(rot); this.g.scale(s, Array.isArray(s) ? 1 : s); f(); this.g.restore(); }
  flip(f) { f(); this.g.save(); this.g.scale(-1, 1); f(); this.g.restore(); }
  star(x, y, R, q = 0.45, n = 5, rot = -Math.PI / 2) { this.fill(Array.from({ length: n * 2 }, (_, i) => { const a = rot + (i * Math.PI) / n, k = i % 2 ? R * q : R; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), false); }
  text(t, x, y, size, { w = 900, rot = 0, font = '"Arial Black","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', width } = {}) { const g = this.g; g.save(); g.translate(x, y); g.rotate(rot); g.scale(size / 100, size / 100); g.font = `${w} 100px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (width) { const m = g.measureText(t).width; g.scale((width * 100) / size / m, 1); } g.fillText(t, 0, 0); g.restore(); }
  dash(a, b) { this.g.setLineDash(a ? [a, b] : []); }
}
export { V3, THREE, rng, canvasTex };
