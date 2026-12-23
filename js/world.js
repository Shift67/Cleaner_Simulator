// 碰撞世界：全部用可旋轉的方盒，給移動、瞄準、吸口避障與家具灰塵外形共用
let nextId = 1;
export class World {
  constructor(w, d, roofAt) { this.w = w; this.d = d; this.roofAt = roofAt; this.boxes = []; this.furniture = []; }

  // boxes: [cx, cz, w, d, y0, y1]，家具區域座標
  add(x, z, rot, boxes, dusty = true) {
    const c = Math.cos(rot), s = Math.sin(rot), f = { id: nextId++, dusty, boxes: [], maxTop: 0 };
    const B = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
    for (const [cx, cz, w, d, y0, y1, noDust] of boxes) {
      const b = { x: x + cx * c + cz * s, z: z - cx * s + cz * c, hw: w / 2, hd: d / 2, c, s, y0, y1, furn: f, noDust };
      f.boxes.push(b); this.boxes.push(b);
      if (noDust) continue;
      f.maxTop = Math.max(f.maxTop, y1);
      const ex = Math.abs(b.hw * c) + Math.abs(b.hd * s), ez = Math.abs(b.hw * s) + Math.abs(b.hd * c);
      B.x0 = Math.min(B.x0, b.x - ex); B.x1 = Math.max(B.x1, b.x + ex); B.z0 = Math.min(B.z0, b.z - ez); B.z1 = Math.max(B.z1, b.z + ez);
    }
    f.bounds = B;
    f.topAt = (px, pz) => {
      let t = -1;
      for (const b of f.boxes) if (!b.noDust && b.y1 > t && this._in(b, px, pz, 0)) t = b.y1;
      return t;
    };
    this.furniture.push(f);
    return f;
  }

  _in(b, x, z, pad) {
    const dx = x - b.x, dz = z - b.z;
    return Math.abs(dx * b.c - dz * b.s) <= b.hw + pad && Math.abs(dx * b.s + dz * b.c) <= b.hd + pad;
  }

  // 這個地板點被家具佔住嗎
  blocked(x, z) { return this.boxes.some((b) => b.y0 < 0.1 && this._in(b, x, z, 0.005)); }

  // 把球推出牆、地板、屋頂和家具
  push(p, r, floor = true) {
    for (let it = 0; it < 2; it++) for (const b of this.boxes) {
      const dx = p.x - b.x, dz = p.z - b.z;
      const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
      const qx = Math.max(-b.hw, Math.min(b.hw, lx)), qz = Math.max(-b.hd, Math.min(b.hd, lz)), qy = Math.max(b.y0, Math.min(b.y1, p.y));
      let ax = lx - qx, ay = p.y - qy, az = lz - qz, D = Math.hypot(ax, ay, az);
      if (D >= r) continue;
      let k;
      if (D > 1e-5) k = (r - D) / D;
      else {
        const ox = b.hw - Math.abs(lx), oz = b.hd - Math.abs(lz), oy = b.y1 - p.y;
        ax = ay = az = 0;
        if (oy < ox && oy < oz) { ay = 1; k = oy + r; } else if (ox < oz) { ax = Math.sign(lx) || 1; k = ox + r; } else { az = Math.sign(lz) || 1; k = oz + r; }
      }
      const mx = ax * k, mz = az * k;
      p.x += mx * b.c + mz * b.s; p.z += -mx * b.s + mz * b.c; p.y += ay * k;
    }
    p.x = Math.max(-this.w / 2 + r, Math.min(this.w / 2 - r, p.x));
    p.z = Math.max(-this.d / 2 + r, Math.min(this.d / 2 - r, p.z));
    if (floor) p.y = Math.max(r, Math.min(this.roofAt(p.x, p.z) - r * 1.15, p.y));
    return p;
  }

  hits(p, r) {
    if (Math.abs(p.x) > this.w / 2 - r || Math.abs(p.z) > this.d / 2 - r || p.y > this.roofAt(p.x, p.z) - r * 1.15) return true;
    return this.boxes.some((b) => {
      const dx = p.x - b.x, dz = p.z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
      return Math.hypot(Math.max(0, Math.abs(lx) - b.hw), Math.max(0, b.y0 - p.y, p.y - b.y1), Math.max(0, Math.abs(lz) - b.hd)) < r;
    });
  }

  // 平面圓形碰撞（玩家、主機、灰塵磚）
  slide(p, r, height) {
    for (let it = 0; it < 3; it++) for (const b of this.boxes) {
      if (b.y0 > height || b.y1 < 0.12) continue;
      const dx = p.x - b.x, dz = p.z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
      const qx = Math.max(-b.hw, Math.min(b.hw, lx)), qz = Math.max(-b.hd, Math.min(b.hd, lz));
      let ax = lx - qx, az = lz - qz, D = Math.hypot(ax, az), k;
      if (D >= r) continue;
      if (D > 1e-5) k = (r - D) / D;
      else {
        const ox = b.hw - Math.abs(lx), oz = b.hd - Math.abs(lz);
        ax = az = 0;
        if (ox < oz) { ax = Math.sign(lx) || 1; k = ox + r; } else { az = Math.sign(lz) || 1; k = oz + r; }
      }
      p.x += (ax * b.c + az * b.s) * k; p.z += (-ax * b.s + az * b.c) * k;
    }
    p.x = Math.max(-this.w / 2 + r, Math.min(this.w / 2 - r, p.x));
    p.z = Math.max(-this.d / 2 + r, Math.min(this.d / 2 - r, p.z));
  }

  // 視線射線，回傳最近的命中
  ray(o, d, max = 30) {
    let t = max, type = null, furn = null;
    if (d.y < -1e-4) { const q = -o.y / d.y; if (q < t) { t = q; type = 'floor'; } }
    if (Math.abs(d.x) > 1e-5) { const q = ((d.x > 0 ? 1 : -1) * this.w / 2 - o.x) / d.x; if (q < t) { t = q; type = 'wall'; } }
    if (Math.abs(d.z) > 1e-5) { const q = ((d.z > 0 ? 1 : -1) * this.d / 2 - o.z) / d.z; if (q < t) { t = q; type = 'wall'; } }
    for (const b of this.boxes) {
      const ox = o.x - b.x, oz = o.z - b.z;
      const O = [ox * b.c - oz * b.s, o.y, ox * b.s + oz * b.c], V = [d.x * b.c - d.z * b.s, d.y, d.x * b.s + d.z * b.c];
      const lo = [-b.hw, b.y0, -b.hd], hi = [b.hw, b.y1, b.hd];
      let a = 1e-4, e = t, ok = true;
      for (let i = 0; i < 3 && ok; i++) {
        if (Math.abs(V[i]) < 1e-7) { if (O[i] < lo[i] || O[i] > hi[i]) ok = false; continue; }
        let q0 = (lo[i] - O[i]) / V[i], q1 = (hi[i] - O[i]) / V[i];
        if (q0 > q1) [q0, q1] = [q1, q0];
        a = Math.max(a, q0); e = Math.min(e, q1);
        if (a > e) ok = false;
      }
      if (ok && a < t) { t = a; type = 'furniture'; furn = b.furn; }
    }
    return { t, type, furn, x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t };
  }
}
