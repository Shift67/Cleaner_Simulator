// 程序生成的貼圖與雜訊，不使用任何外部圖檔
import * as THREE from '../vendor/three.module.min.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 可無縫拼接的 value noise
export function tileNoise(size, cells, seed) {
  const r = rng(seed), g = new Float32Array(cells * cells);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cells, y0 = Math.floor(fy), v = fy - y0, vv = v * v * (3 - 2 * v);
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, x0 = Math.floor(fx), u = fx - x0, uu = u * u * (3 - 2 * u);
      const x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
      const a = g[y0 * cells + x0], b = g[y0 * cells + x1], c = g[y1 * cells + x0], d = g[y1 * cells + x1];
      out[y * size + x] = (a + (b - a) * uu) * (1 - vv) + (c + (d - c) * uu) * vv;
    }
  }
  return out;
}

// 灰塵細節：R 起伏與絨毛高度、G 纖維、B 毛邊雜訊、A 大塊色差
export function dustDetail(size = 512) {
  const oct = (list, seed) => {
    const o = new Float32Array(size * size);
    let sum = 0;
    list.forEach(([c, w], i) => {
      const n = tileNoise(size, c, seed + i * 17);
      sum += w;
      for (let k = 0; k < o.length; k++) o[k] += n[k] * w;
    });
    for (let k = 0; k < o.length; k++) o[k] /= sum;
    return o;
  };
  const lumps = oct([[7, 1], [15, 0.9], [34, 0.8], [80, 0.55], [190, 0.35]], 3);
  const rag = oct([[14, 0.8], [30, 1], [64, 0.8], [140, 0.5]], 91);
  const big = oct([[3, 1], [6, 0.6], [13, 0.4]], 47);
  // 纖維用 canvas 畫彎曲細線，跨邊界重複畫一次保持無縫
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000';
  g.fillRect(0, 0, size, size);
  const r = rng(8);
  for (let i = 0; i < 1500; i++) {
    const x = r() * size, y = r() * size, a = r() * 6.28, l = 10 + r() * 46, b = (r() - 0.5) * 2.6;
    const s = 60 + r() * 195;
    g.strokeStyle = `rgba(${s},${s},${s},${0.35 + r() * 0.5})`;
    g.lineWidth = 0.7 + r() * 1.1;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const X = x + ox, Y = y + oy;
      if (X < -70 || X > size + 70 || Y < -70 || Y > size + 70) continue;
      g.beginPath();
      g.moveTo(X, Y);
      g.quadraticCurveTo(X + Math.cos(a) * l * 0.5, Y + Math.sin(a) * l * 0.5, X + Math.cos(a + b) * l, Y + Math.sin(a + b) * l);
      g.stroke();
    }
  }
  const fib = g.getImageData(0, 0, size, size).data;
  const d = new Uint8Array(size * size * 4);
  const st = (v, lo, hi) => Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  for (let k = 0; k < size * size; k++) {
    const f = fib[k * 4] / 255;
    d[k * 4] = 255 * Math.min(1, st(lumps[k], 0.24, 0.8) * 0.82 + f * 0.3);
    d[k * 4 + 1] = 255 * f;
    d[k * 4 + 2] = 255 * st(rag[k], 0.22, 0.78);
    d[k * 4 + 3] = 255 * st(big[k], 0.2, 0.8);
  }
  const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// 木紋長條：在指定範圍內畫一片木板
export function plank(g, x, y, w, h, base, r, vertical = true) {
  const [R, G, B] = base, j = (r() - 0.5) * 26;
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = `rgb(${R + j | 0},${G + j * 0.92 | 0},${B + j * 0.8 | 0})`;
  g.fillRect(x, y, w, h);
  const across = vertical ? w : h, along = vertical ? h : w, n = Math.ceil(across / 2.2);
  const ph = r() * 9, amp = 1.5 + r() * 4;
  for (let i = 0; i < n; i++) {
    const p = (i + r() * 0.8) * (across / n), dark = r() < 0.72, a = 0.03 + r() * 0.13;
    g.strokeStyle = dark ? `rgba(${R * 0.42 | 0},${G * 0.35 | 0},${B * 0.25 | 0},${a})` : `rgba(255,246,226,${a * 0.8})`;
    g.lineWidth = 0.5 + r() * 1.4;
    g.beginPath();
    for (let s = 0; s <= 12; s++) {
      const q = (s / 12) * along, o = p + Math.sin(ph + s * 0.7 + i * 0.05) * amp;
      vertical ? g.lineTo(x + o, y + q) : g.lineTo(x + q, y + o);
    }
    g.stroke();
  }
  if (r() < 0.3) {
    const kx = x + w * (0.25 + r() * 0.5), ky = y + h * (0.15 + r() * 0.7);
    for (let k = 5; k > 0; k--) {
      g.fillStyle = `rgba(${R * 0.4 | 0},${G * 0.32 | 0},${B * 0.22 | 0},.14)`;
      g.beginPath();
      g.ellipse(kx, ky, k * (vertical ? 1.3 : 2.4), k * (vertical ? 2.4 : 1.3), 0, 0, 7);
      g.fill();
    }
  }
  g.restore();
}
