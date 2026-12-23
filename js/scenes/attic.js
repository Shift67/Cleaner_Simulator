// 閣樓 6x8 公尺
import * as THREE from '../../vendor/three.module.min.js';
import { World } from '../world.js';
import { rng, canvasTex, plank } from '../tex.js';

const W = 6, D = 8, KNEE = 1.5, RIDGE = 3.6, SL = (RIDGE - KNEE) / 3;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export default {
  id: 'attic', name: '閣樓', W, D, radius: 0.35, dust: 0.08,
  start: { x: 0.15, z: 3.05, yaw: 0.02, pitch: -0.5 }, canister: { x: -1.05, z: 1.35 },
  items: [
    { id: 'scope', name: '黃銅望遠鏡', text: '調焦環磨得發亮，鏡筒上刻著「給小星」。', x: 0.35, z: 1.5, r: 0.24, h: 0.05 },
    { id: 'rocket', name: '木頭火箭', text: '底部有鉛筆字：「等我長大，換我去接你。」', x: -0.95, z: -1.35, r: 0.23, h: 0.085 },
    { id: 'watch', name: '停住的懷錶', text: '停在九點十七分，錶蓋裡夾著一小片夜空的照片。', x: 0.95, z: -2.55, r: 0.17, h: 0.045 },
    { id: 'ticket', name: '一張單程票', text: '目的地被手指磨到看不清楚，只剩下日期。', x: 2.35, z: 0.35, r: 0.19, h: 0.045 },
    { id: 'letters', name: '一疊信', text: '每封都貼好郵票，收件地址只寫：「月亮」。', x: -1.75, z: 3.35, r: 0.22, h: 0.045 },
  ],
  build,
};

function build(scene, { mobile }) {
  const root = new THREE.Group(), roof = new THREE.Group();
  scene.add(root, roof);
  const roofAt = (x) => RIDGE - Math.abs(x) * SL;
  const world = new World(W, D, roofAt);

  // ── 材質 ──
  const board = (base, seed, n = 5) => {
    const t = canvasTex(512, 512, (g, w, h) => {
      const r = rng(seed);
      for (let i = 0; i < n; i++) {
        plank(g, (i * w) / n, 0, w / n, h, base, r);
        g.fillStyle = 'rgba(15,10,6,.65)'; g.fillRect((i * w) / n, 0, 2.5, h);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  const wallT = board([146, 130, 112], 4), oldT = board([134, 98, 64], 9, 3), darkT = board([92, 62, 40], 12, 3);
  const M = (o) => new THREE.MeshLambertMaterial(o);
  const wallM = M({ map: wallT, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }), beamM = M({ map: board([112, 88, 64], 21, 2) });
  const crateM = M({ map: oldT }), darkM = M({ map: darkT }), edgeM = M({ color: 0x4a3626 });
  const metalM = new THREE.MeshStandardMaterial({ color: 0x8a8477, metalness: 0.9, roughness: 0.42 });
  const brassM = new THREE.MeshStandardMaterial({ color: 0xc99a4a, metalness: 1, roughness: 0.28 });

  const box = (g, w, h, d, m, x, y, z, ry = 0) => {
    const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = q.receiveShadow = true; g.add(q); return q;
  };
  const cyl = (g, r0, r1, h, m, x, y, z, seg = 14) => {
    const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
    q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q;
  };

  // ── 牆 ──
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(D, KNEE), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * D * 0.9, uv.getY(i) * KNEE * 0.5);
    const m = new THREE.Mesh(g, wallM);
    m.position.set((s * W) / 2, KNEE / 2, 0); m.rotation.y = (-s * Math.PI) / 2; m.receiveShadow = m.castShadow = true; root.add(m);
    box(root, 0.025, 0.13, D, beamM, s * (W / 2 - 0.012), 0.065, 0);
  }
  const gable = (hole) => {
    const s = new THREE.Shape([[-3, 0], [3, 0], [3, KNEE], [0, RIDGE], [-3, KNEE]].map((p) => new THREE.Vector2(...p)));
    if (hole) s.holes.push(new THREE.Path(hole.map((p) => new THREE.Vector2(...p))));
    const g = new THREE.ShapeGeometry(s), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 0.5);
    return new THREE.Mesh(g, wallM);
  };
  const wx = -0.15, wy = 1.75, ww = 0.5, wh = 0.62;
  const back = gable([[wx - ww, wy - wh], [wx + ww, wy - wh], [wx + ww, wy + wh], [wx - ww, wy + wh]]);
  back.position.z = -D / 2; back.receiveShadow = back.castShadow = true; root.add(back);
  const front = gable(); front.position.z = D / 2; front.rotation.y = Math.PI; front.receiveShadow = true; root.add(front);
  box(root, 6, 0.13, 0.025, beamM, 0, 0.065, -D / 2 + 0.012); box(root, 6, 0.13, 0.025, beamM, 0, 0.065, D / 2 - 0.012);
  // 山牆窗
  const skyM = new THREE.MeshBasicMaterial({ color: 0xdfe8ee, toneMapped: false, shadowSide: THREE.DoubleSide });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww * 2 + 0.3, wh * 2 + 0.3), skyM);
  pane.position.set(wx, wy, -D / 2 - 0.05); pane.castShadow = true; root.add(pane);
  for (const [w, h, x, y] of [[ww * 2 + 0.16, 0.08, 0, wh + 0.03], [ww * 2 + 0.22, 0.08, 0, -wh - 0.03], [0.08, wh * 2, -ww - 0.03, 0], [0.08, wh * 2, ww + 0.03, 0], [0.035, wh * 2, 0, 0], [ww * 2, 0.035, 0, 0.12]])
    box(root, w, h, 0.09, edgeM, wx + x, wy + y, -D / 2 + 0.02).castShadow = false;
  // 小門
  box(root, 0.86, 1.72, 0.05, darkM, 1.2, 0.86, D / 2 - 0.02);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), brassM); knob.position.set(0.86, 0.86, D / 2 - 0.08); root.add(knob);

  // ── 斜屋頂，+x 側開天窗 ──
  const len = Math.hypot(3, RIDGE - KNEE), sk = { z0: -1.28, z1: 0.46, v0: 1.25, v1: 2.5 };
  const slope = (side, hole) => {
    const s = new THREE.Shape([[-4, 0], [4, 0], [4, len], [-4, len]].map((p) => new THREE.Vector2(...p)));
    if (hole) s.holes.push(new THREE.Path([[sk.z0, sk.v0], [sk.z1, sk.v0], [sk.z1, sk.v1], [sk.z0, sk.v1]].map((p) => new THREE.Vector2(...p))));
    const g = new THREE.ShapeGeometry(s), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 0.9, uv.getX(i) * 0.4);
    const p = g.attributes.position, c = 3 / len, n = (RIDGE - KNEE) / len;
    for (let i = 0; i < p.count; i++) { const z = p.getX(i), v = p.getY(i); p.setXYZ(i, side * (3 - v * c), KNEE + v * n, z); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: wallT, color: 0xb9b0a6, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }));
    m.castShadow = true; m.receiveShadow = false; roof.add(m);
  };
  slope(1, true); slope(-1, false);
  const at = (v, z, off = 0) => V3(3 - (v * 3) / len - off * ((RIDGE - KNEE) / len), KNEE + (v * (RIDGE - KNEE)) / len - off * (3 / len), z);
  const ang = Math.atan2(RIDGE - KNEE, 3);
  for (const side of [-1, 1]) for (const z of [-3.7, -2.75, -1.42, 0.6, 1.6, 2.6, 3.7]) {
    const p = at(len / 2, z, 0.05), b = box(roof, len, 0.1, 0.07, beamM, side * p.x, p.y, z);
    b.rotation.z = side * -ang;
  }
  box(roof, 0.09, 0.2, D, beamM, 0, RIDGE - 0.08, 0);
  for (const z of [-2.75, 1.6]) box(roof, 1.9, 0.12, 0.06, beamM, 0, 2.95, z);
  const q = [at(sk.v0, sk.z0), at(sk.v0, sk.z1), at(sk.v1, sk.z1), at(sk.v1, sk.z0)];
  const cen = q.reduce((a, b) => a.add(b), V3(0, 0, 0)).multiplyScalar(0.25);
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5), new THREE.MeshBasicMaterial({ color: 0xfff6e2, toneMapped: false, side: THREE.DoubleSide }));
  sp.position.copy(at(1.875, (sk.z0 + sk.z1) / 2, -0.12)); sp.lookAt(sp.position.clone().add(V3(-SL, -1, 0))); sp.rotateZ(0); roof.add(sp);
  for (const [v, z, lv, lz] of [[sk.v0, -0.41, 0.07, 1.88], [sk.v1, -0.41, 0.07, 1.88], [1.875, sk.z0, 1.25, 0.07], [1.875, sk.z1, 1.25, 0.07], [1.875, -0.41, 1.25, 0.04]]) {
    const p = at(v, z, 0.02), b = box(roof, lv, 0.09, lz, edgeM, p.x, p.y, p.z); b.rotation.z = -ang;
  }

  // ── 光 ──
  const dir = V3(-0.42, -0.9, 0.12).normalize();
  const hemi = new THREE.HemisphereLight(0xcfd9e2, 0x8b7a66, 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe6bd, 5.2);
  sun.position.copy(cen).addScaledVector(dir, -6); sun.target.position.copy(cen); scene.add(sun, sun.target);
  sun.castShadow = true;
  const sc = sun.shadow.camera; sc.left = sc.bottom = -4.6; sc.right = sc.top = 4.6; sc.near = 1; sc.far = 12;
  sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.012;
  const winL = new THREE.PointLight(0xd4e4f2, 5, 9, 1.6); winL.position.set(wx, 1.9, -3.3); scene.add(winL);
  const hit = cen.clone().addScaledVector(dir, -cen.y / dir.y);
  const bounce = new THREE.PointLight(0xffdcae, 0, 8, 1.5); bounce.position.set(hit.x, 0.75, hit.z); scene.add(bounce);

  // 天窗光束：幾片很淡的切面疊起來
  const shaftM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 0.03 } },
    vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vU; varying vec3 vP; uniform float uA; void main(){float e=smoothstep(.5,2.4,distance(vP,cameraPosition))*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x);gl_FragColor=vec4(vec3(1.,.9,.72)*uA*e*(1.-.72*vU.y),1.);}',
  });
  const sg = { p: [], u: [], i: [] }, slices = mobile ? 5 : 9;
  const quad = (a, b) => {
    const n = sg.p.length / 3, fl = (p) => p.clone().addScaledVector(dir, -p.y / dir.y);
    for (const [p, u, v] of [[a, 0, 0], [b, 1, 0], [fl(b), 1, 1], [fl(a), 0, 1]]) { sg.p.push(p.x, p.y, p.z); sg.u.push(u, v); }
    sg.i.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  for (let i = 0; i < slices; i++) {
    const t = (i + 0.5) / slices;
    quad(q[0].clone().lerp(q[3], t), q[1].clone().lerp(q[2], t)); quad(q[0].clone().lerp(q[1], t), q[3].clone().lerp(q[2], t));
  }
  const sG = new THREE.BufferGeometry();
  sG.setAttribute('position', new THREE.Float32BufferAttribute(sg.p, 3)); sG.setAttribute('uv', new THREE.Float32BufferAttribute(sg.u, 2)); sG.setIndex(sg.i);
  const shaft = new THREE.Mesh(sG, shaftM); shaft.renderOrder = 5; roof.add(shaft);

  // ── 家具 ──
  const put = (x, z, rot, boxes, make, dusty) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; root.add(g); make(g);
    return world.add(x, z, rot, boxes, dusty);
  };
  const crate = (x, y, z, s, rot, h = s) => {
    const make = (g) => {
      box(g, s - 0.04, h - 0.03, s - 0.04, crateM, 0, y + h / 2, 0);
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        box(g, 0.07, h, 0.03, edgeM, a * (s / 2 - 0.035), y + h / 2, b * (s / 2 - 0.01));
        box(g, 0.03, h, 0.07, edgeM, a * (s / 2 - 0.01), y + h / 2, b * (s / 2 - 0.035));
      }
      for (const yy of [0.04, h - 0.04]) for (const a of [-1, 1]) { box(g, s, 0.08, 0.03, edgeM, 0, y + yy, a * (s / 2 - 0.008)); box(g, 0.03, 0.08, s, edgeM, a * (s / 2 - 0.008), y + yy, 0); }
    };
    return put(x, z, rot, [[0, 0, s, s, y, y + h]], make);
  };
  crate(-2.6, 0, -3.6, 0.8, 0);
  crate(-2.62, 0.8, -3.64, 0.52, 0.18);
  crate(-1.87, 0, -3.67, 0.66, 0, 0.5);
  // 衣櫃
  put(1.72, -3.72, 0, [[0, 0, 1.2, 0.56, 0, 1.92]], (g) => {
    box(g, 1.16, 1.8, 0.52, darkM, 0, 0.96, 0); box(g, 1.2, 0.07, 0.56, edgeM, 0, 1.885, 0); box(g, 1.2, 0.1, 0.56, edgeM, 0, 0.05, 0);
    for (const s of [-1, 1]) {
      box(g, 0.54, 1.62, 0.03, crateM, s * 0.285, 0.95, 0.265); box(g, 0.4, 0.62, 0.02, darkM, s * 0.285, 1.33, 0.285); box(g, 0.4, 0.62, 0.02, darkM, s * 0.285, 0.55, 0.285);
      cyl(g, 0.014, 0.014, 0.12, brassM, s * 0.05, 0.98, 0.3);
    }
  });
  // 單人沙發
  const fab = M({ color: 0x6d7468 }), fab2 = M({ color: 0x7b8275 });
  put(2.28, -1.55, -1.0, [[0, 0, 0.84, 0.8, 0.0, 0.44], [0, -0.31, 0.84, 0.2, 0.4, 0.98], [-0.35, 0.03, 0.15, 0.7, 0.4, 0.64], [0.35, 0.03, 0.15, 0.7, 0.4, 0.64]], (g) => {
    const soft = (w, h, d, m, x, y, z, r = 0.05) => {
      const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
      s.absarc(a, b, r, 0, 1.571); s.absarc(-a, b, r, 1.571, 3.142); s.absarc(-a, -b, r, 3.142, 4.712); s.absarc(a, -b, r, 4.712, 6.283);
      const e = new THREE.ExtrudeGeometry(s, { depth: d - r * 1.2, bevelThickness: r * 0.6, bevelSize: r * 0.3, bevelOffset: -r * 0.3, bevelSegments: 3, curveSegments: 5 });
      e.translate(0, 0, -(d - r * 1.2) / 2);
      const k = new THREE.Mesh(e, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k);
    };
    soft(0.82, 0.26, 0.78, fab, 0, 0.17, 0); soft(0.56, 0.17, 0.62, fab2, 0, 0.36, 0.06); soft(0.8, 0.62, 0.2, fab, 0, 0.68, -0.3, 0.08);
    soft(0.15, 0.34, 0.7, fab, -0.35, 0.47, 0.03, 0.07); soft(0.15, 0.34, 0.7, fab, 0.35, 0.47, 0.03, 0.07);
    for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(g, 0.025, 0.02, 0.06, edgeM, a * 0.36, 0.03, b * 0.34);
  });
  // 皮箱
  put(-2.7, 0.35, Math.PI / 2, [[0, 0, 0.98, 0.56, 0, 0.52]], (g) => {
    box(g, 0.96, 0.32, 0.54, darkM, 0, 0.17, 0);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.96, 20, 1, false, 0, Math.PI), darkM);
    lid.rotation.set(0, 0, Math.PI / 2); lid.scale.set(0.68, 1, 1); lid.position.y = 0.335; lid.castShadow = true; g.add(lid);
    for (const x of [-0.36, 0.36]) { box(g, 0.05, 0.33, 0.56, metalM, x, 0.17, 0); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.278, 0.278, 0.05, 20, 1, false, 0, Math.PI), metalM); b.rotation.z = Math.PI / 2; b.scale.set(0.68, 1, 1); b.position.set(x, 0.335, 0); g.add(b); }
    box(g, 0.12, 0.1, 0.02, brassM, 0, 0.32, 0.28);
  });
  // 書桌（桌下可清）
  put(2.68, 2.2, -Math.PI / 2, [[0, 0, 1.3, 0.6, 0.7, 0.76], [-0.6, -0.25, 0.06, 0.06, 0, 0.7], [0.6, -0.25, 0.06, 0.06, 0, 0.7], [-0.6, 0.25, 0.06, 0.06, 0, 0.7], [0.6, 0.25, 0.06, 0.06, 0, 0.7], [0.32, -0.05, 0.3, 0.24, 0.76, 0.9]], (g) => {
    box(g, 1.3, 0.05, 0.6, darkM, 0, 0.735, 0); box(g, 1.2, 0.1, 0.5, edgeM, 0, 0.66, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, 0.06, 0.7, 0.06, edgeM, a * 0.6, 0.35, b * 0.25);
    [[0.3, 0x59606a], [0.27, 0x7d6b58], [0.29, 0x50564c]].forEach(([w, c], i) => { box(g, w, 0.042, 0.22, M({ color: c }), 0.32, 0.782 + i * 0.044, -0.05, i * 0.1 - 0.08); });
  });
  // 木椅
  put(1.62, 2.35, 1.35, [[0, 0, 0.42, 0.42, 0.42, 0.47], [0, -0.19, 0.42, 0.05, 0.47, 0.92], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * 0.18, b * 0.18, 0.045, 0.045, 0, 0.42])], (g) => {
    box(g, 0.42, 0.04, 0.42, crateM, 0, 0.45, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, 0.04, b < 0 ? 0.92 : 0.44, 0.04, edgeM, a * 0.18, b < 0 ? 0.46 : 0.22, b * 0.18);
    for (const y of [0.62, 0.75, 0.88]) box(g, 0.36, 0.06, 0.02, crateM, 0, y, -0.18);
  });
  // 搖搖木馬
  const hm = M({ color: 0xa88d6c }), hd = M({ color: 0x54402f });
  put(-2.15, 2.35, 2.2, [[0, 0, 0.26, 0.62, 0.32, 0.56], [0, 0.34, 0.12, 0.26, 0.5, 0.86], [-0.13, 0, 0.05, 0.92, 0, 0.1], [0.13, 0, 0.05, 0.92, 0, 0.1], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * 0.12, b * 0.22, 0.06, 0.07, 0, 0.34])], (g) => {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.4, 6, 16), hm); body.rotation.x = Math.PI / 2; body.position.y = 0.44; body.castShadow = true; g.add(body);
    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.22, 5, 12), hm); neck.position.set(0, 0.62, 0.3); neck.rotation.x = 0.45; neck.castShadow = true; g.add(neck);
    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.15, 5, 12), hm); head.position.set(0, 0.77, 0.42); head.rotation.x = 1.95; head.castShadow = true; g.add(head);
    for (let i = 0; i < 6; i++) box(g, 0.025, 0.09, 0.06, hd, 0, 0.84 - i * 0.055, 0.31 - i * 0.035);
    box(g, 0.24, 0.04, 0.24, hd, 0, 0.56, -0.04);
    cyl(g, 0.012, 0.012, 0.3, hd, 0, 0.74, 0.35).rotation.z = Math.PI / 2;
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) { const l = cyl(g, 0.03, 0.022, 0.36, hm, a * 0.115, 0.21, b * 0.22); l.rotation.x = -b * 0.22; }
      const rk = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.022, 8, 24, 1.05), hd); rk.rotation.y = Math.PI / 2; rk.rotation.order = 'YXZ'; rk.rotation.z = -Math.PI / 2 - 0.525; rk.position.set(a * 0.13, 0.925, 0); rk.castShadow = true; g.add(rk);
    }
    for (const z of [-0.2, 0.2]) box(g, 0.26, 0.02, 0.05, hd, 0, 0.06, z);
  });

  // ── 地板 ──
  const PX = mobile ? 192 : 256;
  const floorT = canvasTex(W * PX, D * PX, (g, w, h) => {
    const r = rng(33), pw = 0.15 * PX;
    for (let x = 0; x < w; x += pw) {
      let y = -r() * 1.6 * PX;
      while (y < h) {
        const l = (1.2 + r() * 1.3) * PX;
        plank(g, x, y, pw + 1, l, [221, 196, 160], r);
        g.fillStyle = 'rgba(70,48,28,.75)'; g.fillRect(x, y, pw, 1.6);
        for (const o of [0.22, 0.78]) { g.fillStyle = 'rgba(60,48,40,.7)'; g.beginPath(); g.arc(x + pw * o, y + 7, 1.6, 0, 7); g.arc(x + pw * o, y + l - 7, 1.6, 0, 7); g.fill(); }
        y += l;
      }
      g.fillStyle = 'rgba(70,48,28,.7)'; g.fillRect(x, 0, 1.8, h);
    }
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    starChart(c.getContext('2d'), w, h, PX, r);
    g.globalAlpha = 0.8; g.drawImage(c, 0, 0); g.globalAlpha = 1;
    // 家具接地陰影與牆角暗部
    g.filter = `blur(${0.045 * PX}px)`; g.fillStyle = 'rgba(38,26,16,.6)';
    for (const b of world.boxes) if (b.y0 < 0.1) {
      g.save(); g.translate((b.x + W / 2) * PX, (b.z + D / 2) * PX); g.rotate(-Math.atan2(b.s, b.c)); g.fillRect(-b.hw * PX, -b.hd * PX, b.hw * 2 * PX, b.hd * 2 * PX); g.restore();
    }
    g.strokeStyle = 'rgba(38,26,16,.55)'; g.lineWidth = 0.08 * PX; g.strokeRect(0, 0, w, h);
    g.filter = 'none';
  });

  // ── 灰塵下的東西 ──
  const props = {
    scope(g) {
      const b = new THREE.Group(); g.add(b); b.rotation.z = Math.PI / 2; b.position.y = 0.036;
      cyl(b, 0.036, 0.036, 0.17, brassM, 0, 0.08, 0, 24); cyl(b, 0.029, 0.029, 0.14, M({ color: 0x4b2f20 }), 0, -0.06, 0, 24); cyl(b, 0.023, 0.023, 0.13, brassM, 0, -0.18, 0, 24);
      for (const [y, r] of [[0.16, 0.04], [0, 0.039], [-0.12, 0.031], [-0.245, 0.027]]) cyl(b, r, r, 0.016, brassM, 0, y, 0, 24);
      cyl(b, 0.03, 0.03, 0.002, new THREE.MeshStandardMaterial({ color: 0x223344, roughness: 0.05, metalness: 0.6 }), 0, 0.169, 0, 24);
    },
    rocket(g) {
      const red = M({ color: 0xb5503c }), pale = M({ color: 0xd9c7a4 }), b = new THREE.Group(); g.add(b); b.rotation.set(0, 0.5, Math.PI / 2 - 0.05); b.position.y = 0.055;
      const pr = [[0, 0.17], [0.02, 0.14], [0.035, 0.1], [0.042, 0.04], [0.042, -0.06], [0.034, -0.11], [0, -0.11]].map((p) => new THREE.Vector2(...p)).reverse();
      const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 24), pale); m.castShadow = true; b.add(m);
      cyl(b, 0.044, 0.044, 0.03, red, 0, 0.03, 0, 24); cyl(b, 0.012, 0.03, 0.05, red, 0, 0.135, 0, 20).scale.set(1.05, 1, 1.05);
      for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3 + 0.5, f = box(b, 0.055, 0.08, 0.01, red, Math.cos(a) * 0.052, -0.09, Math.sin(a) * 0.052); f.rotation.y = -a; }
    },
    watch(g) {
      const face = canvasTex(128, 128, (c) => {
        c.fillStyle = '#efe8d6'; c.fillRect(0, 0, 128, 128); c.translate(64, 64); c.strokeStyle = c.fillStyle = '#2b2620';
        for (let i = 0; i < 12; i++) { c.save(); c.rotate((i * Math.PI) / 6); c.fillRect(-1.5, -52, 3, i % 3 ? 7 : 13); c.restore(); }
        for (const [a, l, w] of [[(9 + 17 / 60) * 30, 27, 4.5], [17 * 6, 41, 3]]) { c.save(); c.rotate((a * Math.PI) / 180); c.fillRect(-w / 2, -l, w, l + 6); c.restore(); }
      });
      cyl(g, 0.055, 0.052, 0.02, brassM, 0, 0.011, 0, 32);
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.046, 32), M({ map: face })); d.rotation.x = -Math.PI / 2; d.position.y = 0.0225; g.add(d);
      const lid = cyl(g, 0.055, 0.055, 0.006, brassM, 0.02, 0.045, -0.086, 32); lid.rotation.x = 1.05;
      cyl(g, 0.009, 0.009, 0.02, brassM, 0, 0.012, 0.063).rotation.x = Math.PI / 2;
      for (let i = 0; i < 17; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.0085, 0.0022, 5, 10), brassM); l.position.set(Math.sin(i * 0.33) * 0.055, 0.004, 0.08 + i * 0.0115); l.rotation.set(Math.PI / 2, 0, i * 0.7); g.add(l); }
    },
    ticket(g) {
      const t = canvasTex(512, 224, (c) => {
        c.fillStyle = '#e4d6b4'; c.fillRect(0, 0, 512, 224); c.strokeStyle = '#6b5638'; c.lineWidth = 4; c.strokeRect(14, 14, 484, 196);
        c.setLineDash([8, 8]); c.beginPath(); c.moveTo(382, 14); c.lineTo(382, 210); c.stroke();
        c.fillStyle = '#5a4630'; c.font = '700 50px sans-serif'; c.fillText('單 程', 40, 84); c.font = '30px sans-serif'; c.fillText('往', 40, 142); c.fillText('10 月 7 日', 40, 190);
        c.fillStyle = 'rgba(110,92,64,.55)'; for (let i = 0; i < 60; i++) c.fillRect(90 + Math.random() * 190, 114 + Math.random() * 30, 14, 4);
        c.save(); c.translate(440, 112); c.rotate(-1.57); c.font = '700 34px monospace'; c.fillStyle = '#5a4630'; c.textAlign = 'center'; c.fillText('0917', 0, 12); c.restore();
      });
      const geo = new THREE.PlaneGeometry(0.24, 0.105, 10, 1).rotateX(-Math.PI / 2), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, 0.006 + 1.1 * p.getX(i) ** 2); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, M({ map: t, side: THREE.DoubleSide })); m.rotation.y = -1.2; m.castShadow = m.receiveShadow = true; g.add(m);
    },
    letters(g) {
      const t = canvasTex(400, 272, (c) => {
        c.fillStyle = '#ece4d2'; c.fillRect(0, 0, 400, 272); c.strokeStyle = 'rgba(120,100,70,.4)'; c.strokeRect(3, 3, 394, 266);
        c.fillStyle = '#46566a'; c.fillRect(318, 22, 60, 72); c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(348, 58, 19, 0, 7); c.fill(); c.fillStyle = '#46566a'; c.beginPath(); c.arc(357, 53, 17, 0, 7); c.fill();
        c.fillStyle = '#4a3c2c'; c.font = '700 46px serif'; c.textAlign = 'center'; c.fillText('月 亮', 200, 166); c.fillRect(130, 186, 140, 2);
      });
      const pm = M({ color: 0xe2d8c2 });
      for (let i = 0; i < 5; i++) { const b = box(g, 0.23, 0.009, 0.156, i === 4 ? [pm, pm, M({ map: t }), pm, pm, pm] : pm, (i % 2) * 0.012, 0.006 + i * 0.0105, (i % 3) * 0.009, 0.5 + i * 0.09); b.castShadow = true; }
    },
  };
  const items = this.items.map((it) => {
    const g = new THREE.Group(); g.position.set(it.x, 0, it.z); g.rotation.y = it.x * 2.1; props[it.id](g); g.scale.setScalar(1.18); root.add(g);
    return { ...it, group: g };
  });

  const e1 = q[1].clone().sub(q[0]).multiplyScalar(0.5), e2 = q[3].clone().sub(q[0]).multiplyScalar(0.5);
  return {
    world, items, roof, floorT, sun, dir,
    windows: [
      { c: V3(wx, wy, -D / 2), u: V3(ww, 0, 0), v: V3(0, wh, 0), col: V3(0.78, 0.88, 0.96) },
      { c: cen, u: e1, v: e2, col: V3(1.25, 1.12, 0.88) },
    ],
    patch: hit,
    beams: [{ q, dir }],
    // k：整體乾淨度，p：光斑下的乾淨度 —— 越清越亮
    light(k, p) {
      hemi.intensity = 0.34 + 1.0 * k; winL.intensity = 2.2 + 3.4 * k; bounce.intensity = 0.15 + 2.2 * p + 1.1 * k; shaftM.uniforms.uA.value = 0.022 + 0.008 * k;
    },
  };
}

// 地板圖案：手繪星圖，一條虛線從小屋通往月亮
function starChart(g, w, h, PX, r) {
  const cx = w * 0.5, cy = h * 0.47, R = 2.35 * PX, ink = '#2f4566';
  g.strokeStyle = g.fillStyle = ink; g.lineCap = 'round';
  const ring = (q, lw) => { g.lineWidth = lw * PX; g.beginPath(); g.arc(cx, cy, q, 0, 7); g.stroke(); };
  ring(R, 0.055); ring(R * 0.94, 0.014); ring(R * 0.62, 0.014); ring(R * 0.3, 0.014);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * 6.2832, k = i % 6 ? 0.965 : 0.9; g.lineWidth = (i % 6 ? 0.01 : 0.022) * PX;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k); g.stroke();
  }
  const star = (x, y, s, n = 5) => {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n - 1.57, q = (i % 2 ? 0.42 : 1) * s * PX; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.closePath(); g.fill();
  };
  const P = (a, q) => [cx + Math.cos(a) * R * q, cy + Math.sin(a) * R * q];
  for (const c of [[[3.4, 0.82], [3.7, 0.72], [3.95, 0.8], [4.2, 0.66], [4.05, 0.5]], [[0.2, 0.8], [0.5, 0.68], [0.75, 0.82], [1.0, 0.7], [1.25, 0.84]], [[5.2, 0.5], [5.55, 0.42], [5.9, 0.52], [5.7, 0.72], [5.35, 0.7], [5.2, 0.5]], [[1.9, 0.45], [2.3, 0.5], [2.6, 0.42]]]) {
    g.lineWidth = 0.014 * PX; g.beginPath(); c.forEach((p) => g.lineTo(...P(...p))); g.stroke();
    c.forEach((p, i) => star(...P(...p), 0.055 + (i % 3) * 0.016));
  }
  for (let i = 0; i < 46; i++) star(...P(r() * 6.28, 0.12 + r() * 0.76), 0.018 + r() * 0.016, 4);
  // 月亮
  const [mx, my] = P(4.75, 0.5), mr = 0.52 * PX;
  g.beginPath(); g.arc(mx, my, mr, 0.6, 5.1); g.quadraticCurveTo(mx - mr * 0.5, my - mr * 0.02, mx + Math.cos(0.6) * mr, my + Math.sin(0.6) * mr); g.fill();
  // 小屋
  const [hx, hy] = P(1.62, 0.74), s = 0.17 * PX;
  g.fillRect(hx - s, hy - s * 0.6, s * 2, s * 1.5); g.beginPath(); g.moveTo(hx - s * 1.4, hy - s * 0.55); g.lineTo(hx, hy - s * 1.8); g.lineTo(hx + s * 1.4, hy - s * 0.55); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.fillRect(hx - s * 0.28, hy - s * 0.1, s * 0.56, s * 0.56); g.globalCompositeOperation = 'source-over';
  g.setLineDash([0.1 * PX, 0.1 * PX]); g.lineWidth = 0.035 * PX;
  g.beginPath(); g.moveTo(hx, hy - s * 2.2); g.bezierCurveTo(cx - R * 0.55, cy + R * 0.2, cx + R * 0.6, cy + R * 0.05, mx + mr * 0.35, my + mr * 1.0); g.stroke(); g.setLineDash([]);
  // 磨損
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 5200; i++) { g.globalAlpha = 0.15 + r() * 0.55; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 5, 2 + r() * 20, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
