// 場景共用零件：牆窗、光束、箱子、貼圖、合併靜態網格
import * as THREE from '../vendor/three.module.min.js';
import { World } from './world.js';
import { rng, canvasTex, plank, tileNoise } from './tex.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const wrap = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// ── 牆面貼圖 ──
export function concreteTex([R, G, B], seed, { joints = false, band } = {}) {
  const S = 512, a = tileNoise(S, 5, seed), b = tileNoise(S, 19, seed + 1), c = tileNoise(S, 90, seed + 2), r = rng(seed);
  return wrap(canvasTex(S, S, (g) => {
    const im = g.createImageData(S, S);
    for (let i = 0; i < S * S; i++) { const v = 0.8 + a[i] * 0.2 + b[i] * 0.13 + c[i] * 0.09; im.data.set([R * v, G * v, B * v, 255], i * 4); }
    g.putImageData(im, 0, 0);
    if (band) { g.globalAlpha = 0.75; g.fillStyle = band; g.fillRect(0, S * 0.62, S, S * 0.38); g.globalAlpha = 1; }
    for (let i = 0; i < 26; i++) { const x = r() * S, w = 3 + r() * 14, h = 60 + r() * 260; const y = r() * S * 0.5; for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(30,26,22,.022)'; g.fillRect(x + k, y, w - k * 2, h - k * 20); } }
    if (joints) { g.fillStyle = 'rgba(25,24,23,.5)'; g.fillRect(0, 0, S, 3); g.fillRect(0, 0, 3, S); for (const [x, y] of [[60, 60], [452, 60], [60, 452], [452, 452]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
  }));
}
export function corrugatedTex([R, G, B], seed) {
  const r = rng(seed);
  return wrap(canvasTex(512, 512, (g) => {
    for (let x = 0; x < 512; x++) { const v = 0.86 + 0.13 * Math.sin((x / 512) * Math.PI * 2 * 8); g.fillStyle = `rgb(${R * v | 0},${G * v | 0},${B * v | 0})`; g.fillRect(x, 0, 1, 512); }
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() < 0.4 ? '104,62,36' : '30,32,33'},${0.04 + r() * 0.1})`; g.fillRect(r() * 512, r() * 380, 2 + r() * 12, 30 + r() * 190); }
    g.fillStyle = 'rgba(20,20,20,.45)'; g.fillRect(0, 0, 512, 3);
  }));
}
export function brickTex([R, G, B], seed) {
  const r = rng(seed);
  return wrap(canvasTex(512, 512, (g) => {
    g.fillStyle = '#6d675f'; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) {
      const v = 0.72 + r() * 0.4, x = i * 64 + (j % 2) * 32; g.fillStyle = `rgb(${R * v | 0},${G * v | 0},${B * v | 0})`;
      g.fillRect(x + 2, j * 32 + 2, 60, 28); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 2, j * 32 + 26, 60, 4);
      if (i === -1 && j % 2) { g.fillStyle = `rgb(${R * v | 0},${G * v | 0},${B * v | 0})`; g.fillRect(512 - 30, j * 32 + 2, 32, 28); }
    }
    for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(210,204,192,${r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 4 + r() * 40, 2 + r() * 12); }
  }));
}
export function woodTex(base, seed, n = 3) {
  return wrap(canvasTex(512, 512, (g, w, h) => { const r = rng(seed); for (let i = 0; i < n; i++) { plank(g, (i * w) / n, 0, w / n, h, base, r); g.fillStyle = 'rgba(15,10,6,.65)'; g.fillRect((i * w) / n, 0, 2.5, h); } }));
}
function cartonTex() {
  return wrap(canvasTex(256, 256, (g) => {
    const r = rng(71); g.fillStyle = '#a98558'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 3) { g.fillStyle = `rgba(80,54,28,${0.02 + r() * 0.06})`; g.fillRect(0, i, 256, 1); }
    g.fillStyle = 'rgba(206,182,140,.75)'; g.fillRect(108, 0, 40, 256); g.fillStyle = 'rgba(60,40,22,.55)'; g.fillRect(0, 0, 256, 3); g.fillRect(0, 253, 256, 3); g.fillRect(0, 0, 3, 256); g.fillRect(253, 0, 3, 256);
    g.strokeStyle = 'rgba(52,36,22,.7)'; g.lineWidth = 3; g.strokeRect(26, 176, 50, 46); g.beginPath(); g.moveTo(51, 214); g.lineTo(51, 184); g.moveTo(41, 194); g.lineTo(51, 184); g.lineTo(61, 194); g.stroke();
  }));
}

export class Kit {
  constructor(scene, { W, D, H, mobile }) {
    Object.assign(this, { scene, W, D, H, mobile });
    this.root = new THREE.Group(); this.roof = new THREE.Group(); scene.add(this.root, this.roof);
    this.world = new World(W, D, () => H);
    this.holes = { 'x+': [], 'x-': [], 'z+': [], 'z-': [] }; this.wins = [];
    const L = (o) => new THREE.MeshLambertMaterial(o), P = (o) => new THREE.MeshStandardMaterial(o);
    this.L = L; this.P = P;
    this.m = {
      steel: P({ color: 0xa9adaf, metalness: 0.9, roughness: 0.38 }), dark: L({ color: 0x2b2c2e }), black: L({ color: 0x161617 }), brass: P({ color: 0xc99a4a, metalness: 1, roughness: 0.28 }),
      wood: L({ map: woodTex([150, 118, 80], 9) }), carton: L({ map: cartonTex() }), rust: L({ color: 0x74503a }), paper: L({ color: 0xe2d8c2 }), rubber: L({ color: 0x1f1f20 }),
    };
  }
  mesh(g, geo, m, x = 0, y = 0, z = 0) { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; }
  box(g, w, h, d, m, x, y, z, ry = 0) { const q = this.mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z); q.rotation.y = ry; return q; }
  cyl(g, r0, r1, h, m, x, y, z, seg = 20) { return this.mesh(g, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z); }
  // 兩點之間的桿子
  rod(g, a, b, r, m, seg = 10) { const A = V3(...a), B = V3(...b), q = this.mesh(g, new THREE.CylinderGeometry(r, r, A.distanceTo(B), seg), m); q.position.copy(A).add(B).multiplyScalar(0.5); q.quaternion.setFromUnitVectors(V3(0, 1, 0), B.sub(A).normalize()); return q; }
  pipe(g, pts, r, m) { const c = new THREE.CurvePath(); const P = pts.map((p) => V3(...p)); let a = P[0]; for (let i = 1; i < P.length; i++) { const last = i === P.length - 1, d = P[i].clone().sub(P[i - 1]).normalize(), e = last ? P[i] : P[i].clone().addScaledVector(d, -r * 2.4); c.add(new THREE.LineCurve3(a, e)); if (!last) { const n = P[i + 1].clone().sub(P[i]).normalize(); a = P[i].clone().addScaledVector(n, r * 2.4); c.add(new THREE.QuadraticBezierCurve3(e, P[i], a)); } } return this.mesh(g, new THREE.TubeGeometry(c, pts.length * 26, r, 12), m); }
  put(x, z, rot, boxes, make, dusty = true) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; this.root.add(g); make?.(g); return this.world.add(x, z, rot, boxes, dusty); }
  round(r, y0, y1, noDust) { return [[0, 0, r * 2, r * 0.76, y0, y1, noDust], [0, 0, r * 0.76, r * 2, y0, y1, noDust], [0, 0, r * 1.5, r * 1.4, y0, y1, noDust]]; }

  _at(side, u, v, off = 0) { const s = side[1] === '+' ? 1 : -1; return side[0] === 'x' ? V3(s * (this.W / 2 + off), v, u) : V3(u, v, s * (this.D / 2 + off)); }
  // 牆上開窗；sun 表示陽光由此進來
  window(side, u0, u1, v0, v1, { sun = false, nu = 2, nv = 2, col = [0.78, 0.88, 0.96], sky = 0xdfe8ee, frame = this.m.dark } = {}) {
    this.holes[side].push([u0, u1, v0, v1]);
    const c = this._at(side, (u0 + u1) / 2, (v0 + v1) / 2), w = u1 - u0, h = v1 - v0, isX = side[0] === 'x';
    const bar = (lu, lv, u, v) => { const p = this._at(side, u, v, 0.0); return this.box(this.root, isX ? 0.1 : lu, lv, isX ? lu : 0.1, frame, p.x, p.y, p.z); };
    bar(w + 0.14, 0.08, (u0 + u1) / 2, v0 - 0.03); bar(w + 0.14, 0.08, (u0 + u1) / 2, v1 + 0.03); bar(0.08, h, u0 - 0.03, (v0 + v1) / 2); bar(0.08, h, u1 + 0.03, (v0 + v1) / 2);
    for (let i = 1; i < nu; i++) bar(0.04, h, u0 + (w * i) / nu, (v0 + v1) / 2); for (let i = 1; i < nv; i++) bar(w, 0.04, (u0 + u1) / 2, v0 + (h * i) / nv);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.6, h + 0.6), new THREE.MeshBasicMaterial({ color: sky, toneMapped: false, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }));
    pane.position.copy(this._at(side, (u0 + u1) / 2, (v0 + v1) / 2, 0.09)); if (isX) pane.rotation.y = Math.PI / 2; pane.castShadow = !sun; this.root.add(pane);
    const W = { c, u: isX ? V3(0, 0, w / 2) : V3(w / 2, 0, 0), v: V3(0, h / 2, 0), col: V3(...col), sun, q: [this._at(side, u0, v0), this._at(side, u1, v0), this._at(side, u1, v1), this._at(side, u0, v1)] };
    this.wins.push(W); return W;
  }
  walls(mat, { su = 0.5, sv = 0.5, ceil, base } = {}) {
    mat.side = mat.shadowSide = THREE.DoubleSide;
    for (const side of Object.keys(this.holes)) {
      const l = (side[0] === 'x' ? this.D : this.W) / 2, s = new THREE.Shape([[-l, 0], [l, 0], [l, this.H], [-l, this.H]].map((p) => new THREE.Vector2(...p)));
      for (const [a, b, c, d] of this.holes[side]) s.holes.push(new THREE.Path([[a, c], [b, c], [b, d], [a, d]].map((p) => new THREE.Vector2(...p))));
      const g = new THREE.ShapeGeometry(s), p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i), q = this._at(side, u, v); p.setXYZ(i, q.x, q.y, q.z); uv.setXY(i, u * su, v * sv); }
      g.computeVertexNormals(); this.mesh(this.root, g, mat);
      if (base) { const q = this._at(side, 0, 0.06, -0.012); side[0] === 'x' ? this.box(this.root, 0.024, 0.12, this.D, base, q.x, q.y, q.z) : this.box(this.root, this.W, 0.12, 0.024, base, q.x, q.y, q.z); }
    }
    ceil.side = ceil.shadowSide = THREE.DoubleSide;
    const g = new THREE.PlaneGeometry(this.W + 0.4, this.D + 0.4), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * this.W * su, uv.getY(i) * this.D * sv);
    const c = this.mesh(this.roof, g, ceil, 0, this.H, 0); c.rotation.x = Math.PI / 2; c.receiveShadow = false;
  }
  // 太陽、天光、窗光、光束
  lights(dir, { sun = 5, tint = 0xffe6bd, sky = 0xcfd9e2, ground = 0x8b857c, fills = [], patch, lv, shaft = 0.02 }) {
    const { scene, W, D, H, mobile } = this, d = V3(...dir).normalize(), R = Math.hypot(W, D, H) / 2 + 0.3;
    const hemi = new THREE.HemisphereLight(sky, ground, 1), s = new THREE.DirectionalLight(tint, sun); scene.add(hemi, s, s.target);
    s.target.position.set(0, H / 2, 0); s.position.copy(s.target.position).addScaledVector(d, -R - 2); s.castShadow = true;
    const c = s.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 0.5; c.far = R * 2 + 4; s.shadow.mapSize.setScalar(mobile ? (W > 8 ? 1536 : 1024) : (W > 8 ? 3072 : 2048)); s.shadow.bias = -0.0008; s.shadow.normalBias = 0.02;
    const fl = fills.map(([x, y, z, col, dist]) => { const p = new THREE.PointLight(col, 1, dist, 1.4); p.position.set(x, y, z); scene.add(p); return p; });
    const sw = this.wins.filter((w) => w.sun), n = mobile ? 4 : 7, sg = { p: [], u: [], i: [] }, land = (p) => p.clone().addScaledVector(d, -p.y / d.y);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uA: { value: shaft } },
      vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vU; varying vec3 vP; uniform float uA; void main(){float e=smoothstep(.5,2.4,distance(vP,cameraPosition))*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x);gl_FragColor=vec4(vec3(1.,.9,.72)*uA*e*(1.-.78*vU.y),1.);}' });
    const quad = (a, b) => { const k = sg.p.length / 3; for (const [p, u, v] of [[a, 0, 0], [b, 1, 0], [land(b), 1, 1], [land(a), 0, 1]]) { sg.p.push(p.x, p.y, p.z); sg.u.push(u, v); } sg.i.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    for (const { q } of sw) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; quad(q[0].clone().lerp(q[3], t), q[1].clone().lerp(q[2], t)); quad(q[0].clone().lerp(q[1], t), q[3].clone().lerp(q[2], t)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sg.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(sg.u, 2)); g.setIndex(sg.i);
    const beam = new THREE.Mesh(g, m); beam.renderOrder = 5; beam.frustumCulled = false; this.roof.add(beam);
    const hit = land(sw[patch ?? 0].c), bounce = new THREE.PointLight(0xffdcae, 0, Math.max(W, D), 1.4); bounce.position.set(hit.x, 1, hit.z); scene.add(bounce);
    this.patch = hit; this.beams = sw.map((w) => ({ q: w.q, dir: d })); this.sun = s;
    // lv = [天光髒, 天光增量, 補光髒, 補光增量, 光斑反彈, 整體反彈]
    return (k, p) => { hemi.intensity = lv[0] + lv[1] * k; for (const f of fl) f.intensity = lv[2] + lv[3] * k; bounce.intensity = 0.1 + lv[4] * p + lv[5] * k; m.uniforms.uA.value = shaft * (1 + 0.4 * k); };
  }
  // 地板畫布：材質 → 圖案 → 接地陰影
  floor(PX, paint, pattern, alpha = 0.8, sh = '24,25,27') {
    const { W, D, world } = this;
    return canvasTex(W * PX, D * PX, (g, w, h) => {
      const r = rng(33); paint(g, w, h, PX, r);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); pattern(q, w, h, PX, r); wear(q, w, h, PX, r); g.globalAlpha = alpha; g.drawImage(c, 0, 0); g.globalAlpha = 1;
      g.fillStyle = `rgba(${sh},.09)`; g.strokeStyle = `rgba(${sh},.08)`;
      for (const b of world.boxes) if (b.y0 < 0.1) { g.save(); g.translate((b.x + W / 2) * PX, (b.z + D / 2) * PX); g.rotate(-Math.atan2(b.s, b.c)); for (let k = 7; k > 0; k--) { const e = k * 0.013; g.fillRect((-b.hw - e) * PX, (-b.hd - e) * PX, (b.hw + e) * 2 * PX, (b.hd + e) * 2 * PX); } g.restore(); }
      for (let k = 1; k < 8; k++) { g.lineWidth = k * 0.026 * PX; g.strokeRect(0, 0, w, h); }
    });
  }
  metal(g, w, h, PX, r) {
    const pw = 1.5 * PX, ph = 1 * PX;
    for (let j = 0, y = 0; y < h; y += ph, j++) for (let x = -(j % 2) * pw * 0.5; x < w; x += pw) {
      const v = 166 + r() * 26; g.fillStyle = `rgb(${v | 0},${v + 3 | 0},${v + 5 | 0})`; g.fillRect(x, y, pw, ph);
      for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '90,96,102'},${0.03 + r() * 0.08})`; g.fillRect(x + r() * pw * 0.8, y + r() * ph, pw * (0.1 + r() * 0.4), 1); }
      g.fillStyle = 'rgba(52,56,60,.85)'; g.fillRect(x, y, pw, 2); g.fillRect(x, y, 2, ph); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 2, y + 2, pw - 2, 1); g.fillRect(x + 2, y + 2, 1, ph - 2);
      const s = 0.014 * PX, o = 0.055 * PX, dot = (X, Y) => { g.fillStyle = 'rgba(70,75,80,.75)'; g.beginPath(); g.arc(X + s * 0.35, Y + s * 0.35, s * 1.15, 0, 7); g.fill(); g.fillStyle = 'rgba(236,239,241,.95)'; g.beginPath(); g.arc(X, Y, s, 0, 7); g.fill(); };
      for (let q = o; q < pw; q += (pw - 2 * o) / 6) { dot(x + q, y + o); dot(x + q, y + ph - o); } for (let q = 1; q < 4; q++) { dot(x + o, y + o + ((ph - 2 * o) * q) / 4); dot(x + pw - o, y + o + ((ph - 2 * o) * q) / 4); }
    }
  }
  items(list, props) {
    return list.map((it) => { const g = new THREE.Group(); g.position.set(it.x, 0, it.z); g.rotation.y = it.ry ?? it.x * 2.1; props[it.id](g); g.scale.setScalar(this.W > 8 ? 1.5 : 1.25); this.scene.add(g); return { ...it, group: g }; });
  }
  // 同材質的靜態物件合併成一個網格，減少繪製次數
  bake() {
    for (const top of [this.root, this.roof]) {
      top.updateMatrixWorld(true); const by = new Map();
      top.traverse((o) => { if (o.isMesh && !Array.isArray(o.material) && !o.material.isShaderMaterial && !o.material.isMeshBasicMaterial) { const k = o.material.uuid + o.castShadow + o.receiveShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(o); } });
      for (const L of by.values()) {
        if (L.length < 2) continue;
        let nv = 0, ni = 0; for (const o of L) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
        const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni); let a = 0, b = 0; const v = V3(), nm = new THREE.Matrix3();
        for (const o of L) {
          const { position: p, normal: n, uv } = o.geometry.attributes, ix = o.geometry.index; nm.getNormalMatrix(o.matrixWorld);
          for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(P, (a + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (a + i) * 3); if (uv) { U[(a + i) * 2] = uv.getX(i); U[(a + i) * 2 + 1] = uv.getY(i); } }
          if (ix) for (let i = 0; i < ix.count; i++) I[b++] = a + ix.getX(i); else for (let i = 0; i < p.count; i++) I[b++] = a + i;
          a += p.count; o.geometry.dispose(); o.removeFromParent();
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(I, 1));
        const q = new THREE.Mesh(g, L[0].material); q.castShadow = L[0].castShadow; q.receiveShadow = L[0].receiveShadow; top.add(q);
      }
    }
  }
  result(o) {
    this.bake();
    return { world: this.world, roof: this.roof, sun: this.sun, patch: this.patch, beams: this.beams, windows: this.wins.slice(0, 4), ...o };
  }

  // ── 常用物件 ──
  tyre(g, r, w, x, y, z, tilt = 0) {
    const pts = [[r * 0.58, -w * 0.4], [r * 0.7, -w / 2], [r * 0.93, -w * 0.46], [r, -w * 0.3], [r, w * 0.3], [r * 0.93, w * 0.46], [r * 0.7, w / 2], [r * 0.58, w * 0.4], [r * 0.58, -w * 0.4]].map((p) => new THREE.Vector2(...p));
    const q = this.mesh(g, new THREE.LatheGeometry(pts, 32), this.m.rubber, x, y, z); q.rotation.z = tilt;
    for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, b = this.box(q, 0.02, w * 0.5, 0.03, this.m.black, Math.cos(a) * r, 0, Math.sin(a) * r); b.rotation.y = -a; }
    return q;
  }
  carton(x, z, y, w, h, d, rot = 0) { return this.put(x, z, rot, [[0, 0, w, d, y, y + h]], (g) => this.box(g, w, h, d, this.m.carton, 0, y + h / 2, 0)); }
  palletMesh(g, x, y, z, w = 1.2, d = 1) {
    const m = this.m.wood; for (const k of [-1, 0, 1]) this.box(g, 0.1, 0.09, d, m, x + k * (w / 2 - 0.05), y + 0.065, z);
    for (let i = 0; i < 7; i++) this.box(g, w, 0.022, 0.1, m, x, y + 0.121, z - d / 2 + 0.05 + (i * (d - 0.1)) / 6); for (const k of [-1, 0, 1]) this.box(g, w, 0.02, 0.1, m, x, y + 0.01, z + k * (d / 2 - 0.05));
  }
  pallets(x, z, rot, n) { return this.put(x, z, rot, [[0, 0, 1.2, 1, 0, n * 0.135]], (g) => { for (let i = 0; i < n; i++) { const s = new THREE.Group(); s.rotation.y = (i * 1.7 % 1 - 0.5) * 0.06; g.add(s); this.palletMesh(s, 0, i * 0.135, 0); } }); }
  drum(x, z, col, r = 0.29, h = 0.88) {
    const m = this.L({ color: col });
    return this.put(x, z, 0, this.round(r, 0, h), (g) => { this.cyl(g, r - 0.008, r - 0.008, h, m, 0, h / 2, 0, 28); for (const y of [0.02, h * 0.34, h * 0.67, h - 0.02]) { const t = this.mesh(g, new THREE.TorusGeometry(r - 0.004, 0.012, 6, 28), m, 0, y, 0); t.rotation.x = Math.PI / 2; } });
  }
}

function wear(g, w, h, PX, r) {
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 5200; i++) { g.globalAlpha = 0.12 + r() * 0.5; g.beginPath(); g.ellipse(r() * w, r() * h, (0.006 + r() * 0.025) * PX, (0.006 + r() * 0.07) * PX, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
