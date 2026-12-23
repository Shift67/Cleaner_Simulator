// 工業桶式吸塵器：圓形大吸口、蛇腹粗管、雙手、不鏽鋼主機
import * as THREE from '../vendor/three.module.min.js';

const NP = 30, NB = 4, RH = 0.112;
const v = () => new THREE.Vector3();
const ORANGE = 0xe8701a;

const HOSE_VS = /* glsl */`
uniform vec3 uP[${NP}]; uniform vec3 uN[${NP}];
uniform float uLen, uTime, uOn; uniform vec2 uB[${NB}];
vec3 hT,hN,hB,hC;
float hoseR(float m){
  float c=abs(sin(m*68.)); float r=${RH}-.017*pow(1.-c,1.6);
  for(int i=0;i<${NB};i++){ float d=(m-uB[i].x)/.13; r+=uB[i].y*exp(-d*d); }
  return r;
}
void hoseFrame(float s){
  float f=clamp(s,0.,.9999)*float(${NP - 1}); int i=int(f); float u=f-float(i);
  vec3 b=uP[i], c=uP[i+1], a=i>0?uP[i-1]:2.*b-c, d=i<${NP - 2}?uP[i+2]:2.*c-b;
  hC=.5*((2.*b)+(c-a)*u+(2.*a-5.*b+4.*c-d)*u*u+(3.*b-a-3.*c+d)*u*u*u);
  hT=normalize(.5*((c-a)+(2.*a-5.*b+4.*c-d)*2.*u+(3.*b-a-3.*c+d)*3.*u*u));
  hN=mix(uN[i],uN[i+1],u); hN=normalize(hN-hT*dot(hN,hT)); hB=cross(hT,hN);
}
`;

export class Vacuum {
  constructor(scene, shared, { mobile }) {
    this.shared = shared;
    this.mouth = shared.uMouth.value; this.axis = shared.uAxis.value;
    this.reach = 1; this.time = 0; this.pull = 0;
    this.bulges = [];
    this.group = new THREE.Group(); scene.add(this.group);
    this._mouth(); this._hose(mobile); this._hands();
    this.can = this._canister(); scene.add(this.can);
    this.canV = v(); this.awake = false; this.canY = 0;
  }

  _mouth() {
    const g = (this.head = new THREE.Group()); this.group.add(g);
    const L = (pts, m) => { const q = new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 48), m); g.add(q); return q; };
    const rub = new THREE.MeshStandardMaterial({ color: 0x232325, roughness: 0.42, metalness: 0.05 });
    L([[0.106, -0.2], [0.122, -0.19], [0.124, -0.12], [0.134, -0.09], [0.152, -0.028], [0.16, -0.012], [0.166, 0.002], [0.163, 0.015], [0.154, 0.019], [0.146, 0.012], [0.143, -0.004]], rub);
    L([[0.126, -0.18], [0.1305, -0.178], [0.1305, -0.148], [0.126, -0.146]], new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.5 }));
    // 管內：往深處變成全黑
    const inner = []; for (let i = 0; i <= 26; i++) { const t = i / 26; inner.push([0.143 - 0.042 * Math.min(1, t * 1.8) - (i % 2) * 0.006, -0.004 - t * 0.36]); }
    const im = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, vertexColors: true }), im2 = L(inner, im);
    const p = im2.geometry.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const d = Math.max(0, 1 + p.getY(i) / 0.17), k = 0.02 * d * d * (Math.hypot(p.getX(i), p.getZ(i)) % 0.012 > 0.006 ? 1 : 0.55); col[i * 3] = col[i * 3 + 1] = k; col[i * 3 + 2] = k * 1.03; }
    im2.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide })); cap.rotation.x = -Math.PI / 2; cap.position.y = -0.34; g.add(cap);
  }

  _hose(mobile) {
    const rings = mobile ? 420 : 620, sides = mobile ? 14 : 22, pos = [], nor = [], idx = [];
    for (let i = 0; i <= rings; i++) for (let j = 0; j <= sides; j++) { pos.push(i / rings, (j / sides) * Math.PI * 2, 0); nor.push(0, 1, 0); }
    for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m = new THREE.MeshStandardMaterial({ color: 0x1d1d1f, roughness: 0.4, metalness: 0.08, side: THREE.DoubleSide });
    this.hu = { uP: { value: Array.from({ length: NP }, v) }, uN: { value: Array.from({ length: NP }, v) }, uLen: { value: 3 }, uTime: { value: 0 }, uOn: { value: 0 }, uB: { value: Array.from({ length: NB }, () => new THREE.Vector2(-9, 0)) } };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.hu);
      s.vertexShader = HOSE_VS + s.vertexShader
        .replace('#include <beginnormal_vertex>', /* glsl */`
          float hu=position.x, hm=hu<.62?hu/.62*1.7:1.7+(hu-.62)/.38*max(.1,uLen-1.7);
          float hq=hm+uOn*.006*sin(hm*13.-uTime*38.);              // 蛇腹伸縮
          hoseFrame(hm/uLen);
          float hr=hoseR(hq), sl=(hoseR(hq+.002)-hoseR(hq-.002))/.004;
          vec3 rad=hN*cos(position.y)+hB*sin(position.y);
          vec3 objectNormal=normalize(rad-hT*sl);`)
        .replace('#include <begin_vertex>', 'vec3 transformed=hC+rad*hr;');
    };
    this.hose = new THREE.Mesh(g, m); this.hose.frustumCulled = false; this.group.add(this.hose);
    this.curve = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, v), false, 'centripetal');
  }

  _hands() {
    const glove = new THREE.MeshStandardMaterial({ color: 0x55534f, roughness: 0.85 }), pad = new THREE.MeshStandardMaterial({ color: 0x33312f, roughness: 0.9 }), sleeve = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.95 });
    const make = (mir) => {
      // 區域座標：Y 沿管子，手掌在 +X，四指繞過 +Z 側
      const g = new THREE.Group(), R = RH + 0.008;
      const arc = (r, y, a0, len, m) => {
        const pts = []; for (let i = 0; i <= 8; i++) { const a = a0 + (len * i) / 8; pts.push(new THREE.Vector3(Math.cos(a) * R, y + Math.sin(i * 0.4) * 0.002, Math.sin(a) * R * mir)); }
        const q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, r, 9), m); g.add(q);
        const e = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), m); e.position.copy(pts[8]); g.add(e);
        const k = new THREE.Mesh(new THREE.SphereGeometry(r * 1.13, 9, 7), pad); k.position.copy(pts[2]).multiplyScalar(1).setY(y); g.add(k);
      };
      for (let i = 0; i < 4; i++) arc(0.0165 - (i === 3 ? 0.002 : 0), (i - 1.5) * 0.034, 0.25, [1.55, 1.75, 1.7, 1.45][i], glove);
      arc(0.0185, 0.075, -0.15, -1.15, glove);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), glove); palm.scale.set(0.034, 0.078, 0.058); palm.position.set(R + 0.012, 0, 0.004 * mir); g.add(palm);
      const back = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), pad); back.scale.set(0.02, 0.05, 0.036); back.position.set(R + 0.032, 0, 0.006 * mir); g.add(back);
      const arm = new THREE.Group(); this.group.add(arm);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.043, 0.09, 18), pad); cuff.position.y = 0.075; arm.add(cuff);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.046, 0.5, 18), sleeve); fore.position.y = 0.34; arm.add(fore);
      const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 10), glove); arm.add(wrist);
      this.group.add(g);
      return { g, arm };
    };
    this.handL = make(1); this.handR = make(-1);
  }

  _canister() {
    const g = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0xd3d6d8, metalness: 1, roughness: 0.2 });
    const black = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.45, metalness: 0.1 });
    const orange = new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.42 });
    const add = (geo, m, x = 0, y = 0, z = 0, p = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); p.add(q); return q; };
    const lathe = (pts, m) => add(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 48), m);
    // 桶身與橫向壓紋
    const b = [[0, 0.12], [0.185, 0.12], [0.2, 0.13]];
    for (let y = 0.15; y < 0.555; y += 0.006) {
      let r = 0.2;
      for (const c of [0.2, 0.245, 0.29, 0.43, 0.475]) r += 0.008 * Math.exp(-(((y - c) / 0.0105) ** 2));
      b.push([r, y]);
    }
    b.push([0.206, 0.56], [0.206, 0.575], [0.198, 0.578]);
    lathe(b, steel);
    lathe([[0.2, 0.572], [0.216, 0.576], [0.216, 0.612], [0.2, 0.616]], orange);
    lathe([[0.206, 0.612], [0.212, 0.63], [0.204, 0.7], [0.176, 0.755], [0.12, 0.785], [0, 0.792]], black);
    for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.004, 0.045, 0.012), new THREE.MeshBasicMaterial({ color: 0x050505 }), Math.cos(-0.4 + i * 0.1 + 2) * 0.205, 0.665, Math.sin(-0.4 + i * 0.1 + 2) * 0.205).rotation.y = -(-0.4 + i * 0.1 + 2);
    const handle = add(new THREE.TorusGeometry(0.09, 0.014, 10, 24, Math.PI), black, 0, 0.77, 0); handle.scale.y = 0.75;
    for (const s of [-1, 1]) { const l = add(new THREE.BoxGeometry(0.035, 0.1, 0.018), steel, s * 0.216, 0.585, 0); l.rotation.y = Math.PI / 2; }
    // 進氣口
    const port = add(new THREE.CylinderGeometry(0.118, 0.13, 0.12, 28), black, 0, 0.4, 0.22); port.rotation.x = Math.PI / 2;
    const pr = add(new THREE.TorusGeometry(0.122, 0.012, 10, 32), orange, 0, 0.4, 0.27); pr.rotation.x = 0;
    // 後方壓塊出口
    add(new THREE.BoxGeometry(0.28, 0.2, 0.06), black, 0, 0.27, -0.2); add(new THREE.BoxGeometry(0.22, 0.14, 0.01), new THREE.MeshBasicMaterial({ color: 0x080808 }), 0, 0.27, -0.232);
    lathe([[0.02, 0.1], [0.225, 0.1], [0.232, 0.112], [0.225, 0.126], [0.18, 0.128]], black);
    this.wheels = [];
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.785, w = new THREE.Group(); w.position.set(Math.cos(a) * 0.2, 0.045, Math.sin(a) * 0.2); g.add(w);
      const q = add(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 18), black, 0, 0, 0, w); q.rotation.z = Math.PI / 2;
      const h = add(new THREE.CylinderGeometry(0.02, 0.02, 0.033, 12), steel, 0, 0, 0, w); h.rotation.z = Math.PI / 2;
      add(new THREE.BoxGeometry(0.05, 0.05, 0.05), black, 0, 0.045, 0, w); this.wheels.push(w);
    }
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float d=length(u);gl_FragColor=vec4(0.,0.,0.,.62*smoothstep(1.,.45,d));}' }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.006; sh.renderOrder = 1; this.canShadow = sh; g.add(sh);
    g.traverse((q) => { if (q.isMesh && q !== sh) q.castShadow = false; });
    return g;
  }

  place(x, z, yaw = 0.6) { this.can.position.set(x, 0, z); this.can.rotation.y = yaw; this.awake = false; this.canV.set(0, 0, 0); }

  bulge(size) { this.bulges.push({ m: 0.05, a: Math.min(0.062, 0.02 + size * 0.11) }); if (this.bulges.length > NB) this.bulges.shift(); }

  update(dt, cam, player, { on, load, aim, aspect }, world, field) {
    this.time += dt; const T = this.time;
    this.pull += ((on ? 1 : 0) - this.pull) * (1 - Math.exp(-dt * 9));
    const half = 0.767 * aspect, portrait = aspect < 1;
    const jit = this.pull * (0.0025 + load * 0.0075);
    const j = (a, b) => Math.sin(T * a) * Math.sin(T * b + 1.3) * jit;
    // 吸口在鏡頭右下，朝畫面中央；只有管子抖，鏡頭不動
    const lx = portrait ? Math.max(0.13, half * 0.42) : Math.min(0.47, half * 0.4), ly = portrait ? -0.43 : -0.385, lz = -1.02;
    const right = v().set(1, 0, 0).applyQuaternion(cam.quaternion), up = v().set(0, 1, 0).applyQuaternion(cam.quaternion), fwd = v().set(0, 0, -1).applyQuaternion(cam.quaternion);
    const P = (x, y, z) => cam.position.clone().addScaledVector(right, x).addScaledVector(up, y).addScaledVector(fwd, -z);
    const anchor = P(0.16, -0.36, -0.1), want = P(lx + j(83, 47) - 0.02 * this.pull, ly + j(97, 53) - 0.012 * this.pull, lz - 0.05 * this.pull + j(71, 61));
    // 管口離牆或家具太近就往身體縮
    const probe = v(); let r = 1;
    for (; r > 0.12; r -= 0.06) { probe.lerpVectors(anchor, want, r); if (probe.y > 0.2 && !world.hits(probe, 0.18)) break; }
    this.reach = r < this.reach ? Math.max(r, this.reach - dt * 9) : Math.min(r, this.reach + dt * 3.2);
    this.mouth.lerpVectors(anchor, want, Math.min(this.reach, r + 0.03));
    world.push(this.mouth, 0.185);
    const A = v().addScaledVector(right, -0.8).addScaledVector(up, 0.2).addScaledVector(fwd, -0.36);
    if (aim) A.addScaledVector(v().set(aim.x, aim.y, aim.z).sub(this.mouth).normalize(), 0.42);
    A.normalize();
    this.axis.lerp(A, this._init ? 1 - Math.exp(-dt * 16) : 1).normalize(); this._init = true;
    this.head.position.copy(this.mouth); this.head.quaternion.setFromUnitVectors(v().set(0, 1, 0), this.axis);
    const yaw = player.yaw, hip = v().set(player.x + Math.cos(yaw) * 0.36 + Math.sin(yaw) * 0.12, 0.72, player.z - Math.sin(yaw) * 0.36 + Math.cos(yaw) * 0.12);

    this._follow(dt, player, world, field);
    const c = this.can.position, cy = this.can.rotation.y, fx = Math.sin(cy), fz = Math.cos(cy);
    const port = v().set(c.x + fx * 0.26, c.y + 0.4, c.z + fz * 0.26), port2 = v().set(c.x + fx * 0.52, c.y + 0.36, c.z + fz * 0.52);
    const pts = this.curve.points, M = this.mouth, back = (d, dn) => M.clone().addScaledVector(this.axis, -d).addScaledVector(up, -dn);
    pts[0].copy(back(0.15, 0)); pts[1].copy(back(0.3, 0.004));
    pts[2].copy(P(Math.min(lx + 0.33, portrait ? 0.5 : 0.8), ly - 0.13, -0.66)); pts[3].copy(P(Math.min(lx + 0.2, portrait ? 0.42 : 0.66), ly - 0.32, -0.3));
    pts[2].lerp(pts[1], 1 - Math.min(1, this.reach + 0.15));
    for (const q of [pts[1], pts[2], pts[3]]) world.push(q, 0.125);
    pts[4].copy(hip); world.push(pts[4], 0.12);
    pts[5].set((hip.x * 2 + port2.x) / 3, 0.24, (hip.z * 2 + port2.z) / 3); pts[6].set((hip.x + port2.x * 2) / 3, 0.17, (hip.z + port2.z * 2) / 3);
    pts[5].y += field.heightAt(pts[5].x, pts[5].z) * 0.6; pts[6].y += field.heightAt(pts[6].x, pts[6].z) * 0.6;
    pts[7].copy(port2); pts[8].copy(port);
    this.curve.updateArcLengths();
    const U = this.hu.uP.value, N = this.hu.uN.value, len = this.curve.getLength(), t0 = v(), t1 = v();
    for (let i = 0; i < NP; i++) this.curve.getPointAt(i / (NP - 1), U[i]);
    N[0].copy(up).addScaledVector(this.axis, -up.dot(this.axis)).normalize();
    for (let i = 1; i < NP; i++) {
      t0.subVectors(U[Math.min(NP - 1, i + 1)], U[i - 1]).normalize(); t1.copy(N[i - 1]).addScaledVector(t0, -N[i - 1].dot(t0)); N[i].copy(t1.normalize());
    }
    this.hu.uLen.value = len; this.hu.uTime.value = T; this.hu.uOn.value = this.pull * (0.35 + load * 0.9);
    for (const b of this.bulges) b.m += dt * 5.2;
    this.bulges = this.bulges.filter((b) => b.m < len);
    this.hu.uB.value.forEach((q, i) => { const b = this.bulges[i]; b ? q.set(b.m, b.a) : q.set(-9, 0); });

    // 雙手
    const hand = (h, m, roll, elbow) => {
      const p = this.curve.getPointAt(Math.min(0.9, m / len)), tg = this.curve.getTangentAt(Math.min(0.9, m / len));
      const X = elbow.clone().sub(p); X.addScaledVector(tg, -X.dot(tg)).normalize().applyAxisAngle(tg, roll);
      h.g.position.copy(p); h.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, tg, v().crossVectors(X, tg)));
      h.arm.position.copy(p).addScaledVector(X, RH + 0.03);
      h.arm.quaternion.setFromUnitVectors(v().set(0, 1, 0), elbow.sub(h.arm.position).normalize());
    };
    hand(this.handL, 0.27, -0.2, P(portrait ? -0.12 : -0.02, -0.72, -0.42));
    hand(this.handR, 0.62, 0.1, P(lx + 0.42, -0.6, 0.05));
  }

  _follow(dt, pl, world, field) {
    const p = this.can.position, yaw = pl.yaw;
    const bx = Math.sin(yaw), bz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    if (!this.awake) { if (Math.hypot(pl.x - pl.sx, pl.z - pl.sz) > 0.6) this.awake = true; }
    let ax = 0, az = 0;
    const dx = p.x - pl.x, dz = p.z - pl.z, d = Math.hypot(dx, dz) || 1e-3;
    if (this.awake) {
      // 側後方兩個候選位置，挑沒被擋住又比較近的
      let best = null, bs = 1e9;
      for (const s of [1, -1]) {
        const q = v().set(pl.x + bx * 0.95 + rx * 0.6 * s, 0, pl.z + bz * 0.95 + rz * 0.6 * s), o = q.clone();
        world.slide(q, 0.26, 0.8); const e = q.distanceTo(o) * 2 + Math.hypot(q.x - p.x, q.z - p.z) * 0.6 + (s < 0 ? 0.15 : 0);
        if (e < bs) { bs = e; best = q; }
      }
      const tx = best.x - p.x, tz = best.z - p.z, td = Math.hypot(tx, tz);
      if (td > 0.3) { const sp = Math.min(2.6, td * 1.9) / td; ax = tx * sp; az = tz * sp; }
      const crossing = d < 0.8;                                    // 繞開玩家，不從腳邊擠過去
      if (crossing) { const k = (0.8 - d) * 7; ax += (dx / d) * k + (dz / d) * 0.8; az += (dz / d) * k - (dx / d) * 0.8; }
    }
    const k = 1 - Math.exp(-dt * 7); this.canV.x += (ax - this.canV.x) * k; this.canV.z += (az - this.canV.z) * k;
    p.x += this.canV.x * dt; p.z += this.canV.z * dt;
    world.slide(p, 0.26, 0.8);
    this.canY += (field.heightAt(p.x, p.z) * 0.45 - this.canY) * (1 - Math.exp(-dt * 6)); p.y = this.canY; this.canShadow.position.y = 0.006 - this.canY;
    if (this.awake) {
      const want = Math.atan2(pl.x - p.x, pl.z - p.z); let a = want - this.can.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); this.can.rotation.y += a * (1 - Math.exp(-dt * 4));
    }
  }
}
