// 灰塵：高度場加清除遮罩（著色器逐像素步進出厚度斷面），以及被扯走時的變形灰塵片
import * as THREE from '../vendor/three.module.min.js';
import { rng } from './tex.js';

export const TEXEL = 0.025;      // 畫面遮罩解析度（公尺）
export const HMAX = 0.17;        // 灰塵最高處
const FT = 72;                   // 單片灰塵貼圖邊長（格）

const COMMON = /* glsl */`
#define WARP vec2(.055,.035)
uniform sampler2D uDetail;
vec3 dustColor(vec3 p, float hn, vec4 d, vec4 d2){
  float strata = .5+.5*sin(p.y*330.+d.b*7.);
  vec3 c = mix(vec3(.020,.0195,.0205), vec3(.088,.085,.084), smoothstep(.15,.95,d.r));
  c = mix(c, vec3(.19,.184,.178), d.g*d.g*.55);
  c *= .62+.76*d2.a;
  float sec = 1.-smoothstep(.45,.85,hn);                  // 斷面：一層一層壓實的灰
  c = mix(c, mix(vec3(.050,.048,.047), vec3(.165,.155,.145), strata*strata)*(.7+.6*d.r), sec*.85);
  return c*(.5+.5*smoothstep(0.,.4,hn));
}
`;

const FIELD_VS = `varying vec3 vWP;\n`;
const FIELD_FS = COMMON + /* glsl */`
varying vec3 vWP;
uniform sampler2D uField;
uniform vec2 uRoom;
uniform float uTop, uHint, uTime;
uniform vec4 uSuck;               // xz 位置、半徑、強度
uniform mat4 projectionMatrix;
float gLod;
float fieldH(vec2 p){
  vec4 d = textureLod(uDetail, p*1.02, gLod);
  vec4 f = textureLod(uField, (p+(d.ba-.5)*WARP)/uRoom+.5, 0.);
  float m = f.r + (d.b-.5)*.62*step(.004,f.r)*step(f.r,.996);
  float e = smoothstep(.36,.56,m);
  float dd = (distance(p,uSuck.xy)-uSuck.z)/.13;
  float l = uSuck.w*exp(-dd*dd)*(.022+.012*sin(uTime*46.+p.x*31.+p.y*27.));
  return min(e*(f.g*${HMAX}+(d.r-.5)*.034+l), uTop-.002);
}
`;
const FIELD_MARCH = /* glsl */`
  vec3 rd = normalize(vWP-cameraPosition);
  float dist = distance(vWP,cameraPosition);
  gLod = max(0., log2(dist*.9));
  vec3 stp = rd*(uTop/float(STEPS))/max(-rd.y,.04);
  vec3 mp = vWP, prev = vWP;
  bool hit = false;
  for(int i=0;i<STEPS;i++){
    prev = mp; mp += stp;
    if(mp.y < fieldH(mp.xz)-.0025){ hit = true; break; }
    if(mp.y < 0.) break;
  }
  if(!hit) discard;
  vec3 a=prev,b=mp;
  for(int i=0;i<5;i++){ vec3 m=(a+b)*.5; if(m.y<fieldH(m.xz)-.0025) b=m; else a=m; }
  mp=b;
  const float E=.007;
  float hx=fieldH(mp.xz+vec2(E,0.))-fieldH(mp.xz-vec2(E,0.));
  float hz=fieldH(mp.xz+vec2(0.,E))-fieldH(mp.xz-vec2(0.,E));
  vec3 dN=normalize(vec3(-hx,2.*E,-hz));
  vec4 dt=textureLod(uDetail,mp.xz*1.02,gLod), dt2=textureLod(uDetail,mp.xz*.23+.37,0.);
  float hn=mp.y/max(.02,textureLod(uField,mp.xz/uRoom+.5,0.).g*${HMAX});
  diffuseColor.rgb=dustColor(mp,hn,dt,dt2);
  float fuzz=pow(1.-max(dot(dN,-rd),0.),3.);
  diffuseColor.rgb+=vec3(.05,.049,.047)*fuzz;
  vec4 cp=projectionMatrix*viewMatrix*vec4(mp,1.);
  gl_FragDepth=clamp(cp.z/cp.w*.5+.5,0.,1.);
`;

export class DustField {
  constructor(scene, { w, d, height = 0.08, blocked, bumps = [], steps, detail, start, seed = 5 }) {
    this.w = w; this.d = d;
    this.nx = Math.round(w / TEXEL); this.nz = Math.round(d / TEXEL);
    const N = this.nx * this.nz, r = rng(seed);
    this.N = N;
    this.data = new Uint8Array(N * 2);
    this.rag = new Float32Array(N);       // 每格的撕裂偏移：以「塊」為單位，邊緣才會是碎裂毛邊
    this.order = new Uint32Array(N);      // 清除順序，過關縮時用
    this.cleared = 0;
    this._height(height, bumps, r);
    this._clumps(r);

    // 5 公分乾淨度網格
    this.cx = Math.round(w / 0.05); this.cz = Math.round(d / 0.05);
    this.left = new Uint8Array(this.cx * this.cz);
    this.open = new Uint8Array(this.cx * this.cz);
    this.total = 0; this.clean = 0;
    for (let j = 0; j < this.cz; j++) for (let i = 0; i < this.cx; i++) {
      const x = (i + 0.5) * 0.05 - w / 2, z = (j + 0.5) * 0.05 - d / 2, k = j * this.cx + i;
      this.left[k] = 4;
      if (!blocked(x, z)) this.open[k] = 1;
    }
    this._dropSlivers(start);
    this.total = this.open.reduce((a, b) => a + b, 0);

    const t = this.tex = new THREE.DataTexture(this.data, this.nx, this.nz, THREE.RGFormat);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.unpackAlignment = 1;
    t.needsUpdate = true;

    this.uniforms = {
      uField: { value: t }, uDetail: { value: detail }, uRoom: { value: new THREE.Vector2(w, d) },
      uTop: { value: HMAX }, uHint: { value: 0 }, uTime: { value: 0 }, uSuck: { value: new THREE.Vector4(0, 0, 0.35, 0) },
    };
    const mat = new THREE.MeshLambertMaterial();
    mat.defines = { STEPS: steps };
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.uniforms);
      s.vertexShader = FIELD_VS + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = FIELD_FS + s.fragmentShader
        .replace('#include <clipping_planes_fragment>', FIELD_MARCH)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(dN,0.)).xyz);')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(.95,.36,.08)*uHint*(.5+.5*sin(uTime*2.6))*(.4+.6*dt.r);');
    };
    const geo = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.y = HMAX;
    this.mesh.receiveShadow = true;
    this.mesh.renderOrder = 2;
    scene.add(this.mesh);
  }

  // 家具與牆之間封死的夾縫看不到也吸不到，不算進乾淨度：
  // 只留下 25 公分見方的空間能從起點一路滑過去的地板
  _dropSlivers(start) {
    const { cx, cz, open } = this, fit = new Uint8Array(cx * cz), seen = new Uint8Array(cx * cz), keep = new Uint8Array(cx * cz);
    for (let j = 2; j < cz - 2; j++) for (let i = 2; i < cx - 2; i++) {
      let ok = 1;
      for (let b = -2; b <= 2 && ok; b++) for (let a = -2; a <= 2; a++) if (!open[(j + b) * cx + i + a]) { ok = 0; break; }
      fit[j * cx + i] = ok;
    }
    const s = Math.floor((start.z + this.d / 2) / 0.05) * cx + Math.floor((start.x + this.w / 2) / 0.05), q = [s]; seen[s] = 1;
    while (q.length) {
      const k = q.pop();
      for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) keep[k + b * cx + a] = 1;
      for (const n of [k - 1, k + 1, k - cx, k + cx]) if (fit[n] && !seen[n]) { seen[n] = 1; q.push(n); }
    }
    this.open = keep;
  }

  _height(h0, bumps, r) {
    const G = 24, g = new Float32Array((G + 1) * (G + 1)).map(() => r());
    const { nx, nz, data } = this;
    const S = (u, v) => {
      const x = Math.min(G - 1e-3, u * G), y = Math.min(G - 1e-3, v * G), i = x | 0, j = y | 0;
      let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const q = (m, n) => g[n * (G + 1) + m];
      return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
    };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = (i + 0.5) * TEXEL - this.w / 2, z = (j + 0.5) * TEXEL - this.d / 2;
      let h = h0 * (0.8 + 0.4 * S(i / nx, j / nz));
      const edge = Math.min(this.w / 2 - Math.abs(x), this.d / 2 - Math.abs(z));
      h += 0.022 * Math.exp(-edge / 0.12);                       // 牆邊積得比較厚
      for (const b of bumps) {
        const q = ((x - b.x) ** 2 + (z - b.z) ** 2) / (b.r * b.r);
        if (q < 6) h += b.h * Math.exp(-q);
      }
      const k = (j * nx + i) * 2;
      data[k] = 255;
      data[k + 1] = Math.min(255, (h / HMAX) * 255);
    }
  }

  _clumps(r) {
    const C = 0.115, gx = Math.ceil(this.w / C) + 3, gz = Math.ceil(this.d / C) + 3;
    const px = [], pz = [], pv = [];
    for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++) {
      px.push((i - 1 + r()) * C); pz.push((j - 1 + r()) * C); pv.push(r());
    }
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) {
      const x = i * TEXEL + (r() - 0.5) * 0.02, z = j * TEXEL + (r() - 0.5) * 0.02;
      const ci = Math.floor(x / C) + 1, cj = Math.floor(z / C) + 1;
      let best = 9, bv = 0;
      for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
        const ii = ci + a, jj = cj + b;
        if (ii < 0 || jj < 0 || ii >= gx || jj >= gz) continue;
        const k = jj * gx + ii, q = (px[k] - x) ** 2 + (pz[k] - z) ** 2;
        if (q < best) { best = q; bv = pv[k]; }
      }
      this.rag[j * this.nx + i] = (bv - 0.5) * 0.15 + (r() - 0.5) * 0.025;
    }
  }

  get ratio() { return this.clean / this.total; }

  // 清掉線段 a→b 周圍半徑 R 內的灰塵，回傳這次新清掉的格子
  clear(ax, az, bx, bz, R, out) {
    out.length = 0;
    const { nx, nz, data, rag } = this, m = R + 0.1, hw = this.w / 2, hd = this.d / 2;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - m + hw) / TEXEL)), i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + m + hw) / TEXEL));
    const j0 = Math.max(0, Math.floor((Math.min(az, bz) - m + hd) / TEXEL)), j1 = Math.min(nz - 1, Math.ceil((Math.max(az, bz) + m + hd) / TEXEL));
    const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1e-9;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * nx + i;
      if (!data[k * 2]) continue;
      const x = (i + 0.5) * TEXEL - hw, z = (j + 0.5) * TEXEL - hd;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L));
      if (Math.hypot(x - ax - dx * t, z - az - dz * t) + rag[k] < R) out.push(k);
    }
    this._remove(out);
    return out;
  }

  _remove(list) {
    for (const k of list) {
      this.data[k * 2] = 0;
      this.order[this.cleared++] = k;
      const c = ((k / this.nx | 0) >> 1) * this.cx + ((k % this.nx) >> 1);
      if (--this.left[c] === 0 && this.open[c]) this.clean++;
    }
    if (list.length) this.tex.needsUpdate = true;
  }

  // 剩餘灰塵依區塊分組，給最後的自動清掃
  leftovers(span = 1.1) {
    const n = Math.floor(span / TEXEL), map = new Map();
    for (let k = 0; k < this.N; k++) if (this.data[k * 2]) {
      const key = ((k / this.nx | 0) / n | 0) * 1000 + ((k % this.nx) / n | 0);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(k);
    }
    return [...map.values()];
  }

  // 半徑內已清除的比例
  clearedAround(x, z, R) {
    const n = Math.ceil(R / TEXEL), ci = Math.round((x + this.w / 2) / TEXEL), cj = Math.round((z + this.d / 2) / TEXEL);
    let a = 0, b = 0;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      if (i * i + j * j > n * n) continue;
      const I = ci + i, J = cj + j;
      if (I < 0 || J < 0 || I >= this.nx || J >= this.nz) continue;
      b++; if (!this.data[(J * this.nx + I) * 2]) a++;
    }
    return b ? a / b : 1;
  }

  heightAt(x, z) {
    const i = Math.floor((x + this.w / 2) / TEXEL), j = Math.floor((z + this.d / 2) / TEXEL);
    if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) return 0;
    const k = (j * this.nx + i) * 2;
    return this.data[k] ? (this.data[k + 1] / 255) * HMAX : 0;
  }

  // 縮時：把畫面還原到清除進度 p（0..1）
  replay(p) {
    const n = Math.floor(this.cleared * p);
    if (this._rp === undefined || n < this._rp) {
      for (let k = 0; k < this.N; k++) this.data[k * 2] = 255;
      this._rp = 0;
    }
    for (; this._rp < n; this._rp++) this.data[this.order[this._rp] * 2] = 0;
    this.tex.needsUpdate = true;
  }
}

// ───────── 飛行灰塵片 ─────────
const SHEET_VS = /* glsl */`
uniform vec3 uMouth, uAxis, uCtr, uOff, uScale;
uniform vec2 uTexO, uTexS;
uniform float uT, uRad, uThick;
uniform sampler2D uTex, uDetail;
attribute float aL;
varying vec3 vRest, vPos; varying vec2 vUvT; varying float vL, vS;
vec3 rot(vec3 v, vec3 k, float a){ float c=cos(a),s=sin(a); return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c); }
vec3 dustFly(vec3 r, float L){
  vUvT=(r.xz-uTexO)/uTexS;
  vec4 tx=textureLod(uTex,vUvT,0.);
  vec4 d=textureLod(uDetail,r.xz*1.02,1.);
  float h=(tx.g*${HMAX}+(d.r-.5)*.034)*L;
  vRest=vec3(r.x,h,r.z); vL=L; vS=0.;
  if(uT<=0.) return r+vec3(0.,h,0.);
  vec2 dir=normalize(uMouth.xz-uCtr.xz+1e-4);
  vec3 off=r-uCtr;
  float lag=clamp(.5-.5*dot(off.xz,dir)/uRad,0.,1.);       // 0 靠近吸口，1 最遠端
  float ed=clamp(length(off.xz)/uRad,0.,1.);
  // 一、邊緣翹起並繃緊
  float k1=smoothstep(0.,.26,uT-lag*.07);
  float wob=sin(uT*70.+off.x*19.+off.z*23.);
  vec3 p1=r+vec3(dir.x,0.,dir.y)*k1*.07*(1.-lag);
  p1.y+=h+k1*((1.-lag)*(1.-lag)*.30+ed*ed*ed*.10+wob*.010);
  // 二、近端先走，遠端被拖著，整片拉長後擠進管口
  float s=clamp((uT-.32-lag*.24)/.44,0.,1.); vS=s; s=s*s*(1.7-.7*s);
  float tw=s*s*3.4;
  vec3 o2=rot(off,uAxis,tw);
  o2-=uAxis*dot(o2,uAxis)*.75;
  float cr=min(1.,.33/uRad);
  vec3 C=uMouth+uAxis*(.42+.1*lag)+o2*cr*1.15;
  vec3 I=uMouth-uAxis*.22+o2*cr*.34;
  vec3 p=mix(mix(p1,C,s),mix(C,I,s),s);
  float w=s*(1.-s)*4.;
  p+=normalize(uAxis+vec3(.01,.6,.02))*sin(dot(off,vec3(17.,9.,-21.))+uT*24.)*.035*w;
  p+=(cross(normalize(p-uMouth+1e-3),uAxis)*.6+vec3(0.,.8,0.))*(L-.5)*.055*w;
  return p;
}
`;
const SHEET_FS = COMMON + /* glsl */`
uniform sampler2D uTex; uniform float uHint, uTime; uniform vec2 uTexS;
varying vec3 vRest, vPos; varying vec2 vUvT; varying float vL, vS;
`;

let quadCache = {};
function shellGeometry(n, layers) {
  const key = n + ':' + layers;
  if (quadCache[key]) return quadCache[key];
  const pos = [], L = [], idx = [], nor = [];
  for (let l = 0; l < layers; l++) for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    pos.push(i / n, 0, j / n); nor.push(0, 1, 0); L.push((l + 0.35) / (layers - 0.65 + 0.35));
  }
  const m = n + 1;
  for (let l = 0; l < layers; l++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = l * m * m + j * m + i;
    idx.push(a, a + m, a + 1, a + 1, a + m, a + m + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aL', new THREE.Float32BufferAttribute(L, 1));
  g.setIndex(idx);
  return (quadCache[key] = g);
}

function sheetMaterial(u) {
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = SHEET_VS + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=dustFly(position*uScale+uOff,aL); vPos=transformed;');
    s.fragmentShader = SHEET_FS + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', /* glsl */`
        if(vUvT.x<0.||vUvT.y<0.||vUvT.x>1.||vUvT.y>1.) discard;
        vec4 dt=texture2D(uDetail,vRest.xz*1.02), dt2=textureLod(uDetail,vRest.xz*.23+.37,0.);
        vec4 tx=textureLod(uTex,vUvT+(dt.ba-.5)*WARP/uTexS,0.);
        float m=tx.r+(dt.b-.5)*.62*step(.004,tx.r)*step(tx.r,.996);
        if(m<.40+.12*vL) discard;
        if(vL>.55 && dt.r<(vL-.55)*1.25) discard;
        if(vS>0. && dt.b<vS*.42) discard;
        diffuseColor.rgb=dustColor(vRest,vL,dt,dt2);`)
      .replace('#include <normal_fragment_begin>', /* glsl */`#include <normal_fragment_begin>
        vec3 gN=normalize(cross(dFdx(vPos),dFdy(vPos)));
        if(dot(gN,cameraPosition-vPos)<0.) gN=-gN;
        float gx=texture2D(uDetail,vRest.xz*1.02+vec2(.0072,0.)).r-dt.r, gz=texture2D(uDetail,vRest.xz*1.02+vec2(0.,.0072)).r-dt.r;
        vec3 dn=vec3(-gx,0.,-gz)*4.2;
        gN=normalize(mix(vec3(0.,1.,0.),gN,smoothstep(0.,.25,vS))+dn);
        diffuseColor.rgb+=vec3(.05,.049,.047)*pow(1.-max(dot(gN,normalize(cameraPosition-vPos)),0.),3.);
        normal=normalize((viewMatrix*vec4(gN,0.)).xyz);`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(.95,.36,.08)*uHint*(.5+.5*sin(uTime*2.6))*(.4+.6*dt.r);');
  };
  mat.customProgramCacheKey = () => 'dust-sheet';
  return mat;
}

function sheetUniforms(shared, data, n, m) {
  const tex = new THREE.DataTexture(data, n, m, THREE.RGFormat);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return {
    uMouth: shared.uMouth, uAxis: shared.uAxis, uDetail: shared.uDetail, uTime: shared.uTime, uHint: { value: 0 },
    uCtr: { value: new THREE.Vector3() }, uOff: { value: new THREE.Vector3() }, uScale: { value: new THREE.Vector3(1, 1, 1) },
    uTexO: { value: new THREE.Vector2() }, uTexS: { value: new THREE.Vector2() },
    uT: { value: 0 }, uRad: { value: 0.4 }, uTex: { value: tex },
  };
}

// 固定數量、重複使用的地板灰塵片
export class FlapPool {
  constructor(scene, shared, count, layers, grid) {
    this.items = [];
    this.onArrive = () => {};
    for (let i = 0; i < count; i++) {
      const data = new Uint8Array(FT * FT * 2), u = sheetUniforms(shared, data, FT, FT);
      const mesh = new THREE.Mesh(shellGeometry(grid, layers), sheetMaterial(u));
      mesh.frustumCulled = false; mesh.visible = false; mesh.receiveShadow = true;
      scene.add(mesh);
      this.items.push({ data, u, mesh, t: -1, dur: 0.34, area: 0 });
    }
  }

  spawn(field, list, dur = 0.34) {
    if (list.length < 3) return null;
    let f = this.items.find((q) => q.t < 0);
    if (!f) {
      f = this.items.reduce((a, b) => (a.t / a.dur > b.t / b.dur ? a : b));
      this.onArrive(f);
    }
    let i0 = 1e9, i1 = -1, j0 = 1e9, j1 = -1;
    for (const k of list) {
      const i = k % field.nx, j = (k / field.nx) | 0;
      if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j;
    }
    i0--; j0--;
    const { data, u } = f;
    data.fill(0);
    // 高度也要鋪滿，邊緣取樣時才不會塌下去
    for (let b = 0; b < FT; b++) for (let a = 0; a < FT; a++) {
      const i = Math.max(0, Math.min(field.nx - 1, i0 + a)), j = Math.max(0, Math.min(field.nz - 1, j0 + b));
      data[(b * FT + a) * 2 + 1] = field.data[(j * field.nx + i) * 2 + 1];
    }
    for (const k of list) {
      const a = (k % field.nx) - i0, b = ((k / field.nx) | 0) - j0;
      if (a < FT && b < FT) data[(b * FT + a) * 2] = 255;
    }
    u.uTex.value.needsUpdate = true;
    const x0 = i0 * TEXEL - field.w / 2, z0 = j0 * TEXEL - field.d / 2;
    const sx = Math.min(FT, i1 - i0 + 2) * TEXEL, sz = Math.min(FT, j1 - j0 + 2) * TEXEL;
    u.uTexO.value.set(x0, z0); u.uTexS.value.set(FT * TEXEL, FT * TEXEL);
    u.uOff.value.set(x0, 0.003, z0); u.uScale.value.set(sx, 1, sz);
    u.uCtr.value.set(x0 + sx / 2, 0.04, z0 + sz / 2);
    u.uRad.value = Math.max(0.12, Math.hypot(sx, sz) / 2);
    f.t = 0; f.dur = dur; f.area = list.length * TEXEL * TEXEL;
    u.uT.value = 1e-4;
    f.mesh.visible = true;
    return f;
  }

  update(dt) {
    for (const f of this.items) {
      if (f.t < 0) continue;
      f.t += dt;
      f.u.uT.value = Math.max(1e-4, f.t / f.dur);
      if (f.t >= f.dur) { f.t = -1; f.mesh.visible = false; this.onArrive(f); }
    }
  }
  reset() { for (const f of this.items) { f.t = -1; f.mesh.visible = false; } }
}

// 家具上的一整片灰塵：依家具外形垂降
export class FurnitureSheet {
  constructor(scene, shared, furn, layers, grid) {
    const pad = 0.05, { x0, x1, z0, z1 } = furn.bounds;
    const X0 = x0 - pad, Z0 = z0 - pad, W = x1 - x0 + pad * 2, D = z1 - z0 + pad * 2;
    const nx = Math.ceil(W / TEXEL) + 1, nz = Math.ceil(D / TEXEL) + 1, r = rng(furn.id * 77 + 3);
    const top = new Float32Array(nx * nz).fill(-1);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) top[j * nx + i] = furn.topAt(X0 + (i / (nx - 1)) * W, Z0 + (j / (nz - 1)) * D);
    const data = new Uint8Array(nx * nz * 2), near = (i, j, R) => {
      let best = 99, h = -1;
      for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
        const I = i + a, J = j + b;
        if (I < 0 || J < 0 || I >= nx || J >= nz) continue;
        const t = top[J * nx + I], q = a * a + b * b;
        if (t > 0 && q < best) { best = q; h = t; }
      }
      return [Math.sqrt(best), h];
    };
    const H = new Float32Array(nx * nz);
    let area = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, [q, h] = near(i, j, 3);
      H[k] = h < 0 ? -1 : h - (q > 0 ? Math.min(0.09, 0.012 + q * 0.018) : 0);
      // 高低落差處不積灰，避免拉出尖刺
      let lo = 9, hi = 0;
      for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const t = top[Math.max(0, Math.min(nz - 1, j + b)) * nx + Math.max(0, Math.min(nx - 1, i + a))]; if (t > 0) { lo = Math.min(lo, t); hi = Math.max(hi, t); } }
      const on = q < 1.2 + r() * 0.9 && hi - lo < 0.16;
      data[k * 2] = on ? 255 : 0; area += on ? 1 : 0;
      data[k * 2 + 1] = ((q > 0 ? 0.03 : 0.055 + 0.012 * Math.sin(i * 0.31) * Math.cos(j * 0.27)) / HMAX) * 255;
    }
    const flat = new Set(furn.boxes.filter((b) => !b.noDust && b.y1 > 0.2).map((b) => b.y1)).size < 2;
    const n = flat ? 14 : grid, g = shellGeometry(n, layers).clone(), p = g.attributes.position;
    const hAt = (u, v) => {
      const i = Math.round(u * (nx - 1)), j = Math.round(v * (nz - 1));
      const h = H[j * nx + i];
      return h >= 0 ? h : furn.maxTop - 0.1;
    };
    for (let k = 0; k < p.count; k++) {
      const u = p.getX(k), v = p.getZ(k);
      p.setXYZ(k, X0 + u * W, hAt(u, v) + 0.004, Z0 + v * D);
    }
    this.u = sheetUniforms(shared, data, nx, nz);
    this.u.uTexO.value.set(X0 - TEXEL / 2, Z0 - TEXEL / 2); this.u.uTexS.value.set(W + TEXEL, D + TEXEL);
    this.u.uCtr.value.set(X0 + W / 2, furn.maxTop, Z0 + D / 2);
    this.u.uRad.value = Math.hypot(W, D) / 2;
    this.mesh = new THREE.Mesh(g, sheetMaterial(this.u));
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    scene.add(this.mesh);
    this.area = area * TEXEL * TEXEL; this.t = -1; this.gone = false; this.dur = 0.5; this.at = 0;
  }
  tear() { if (this.t < 0 && !this.gone) { this.t = 0; return true; } return false; }
  update(dt) {
    if (this.t < 0) return false;
    this.t += dt;
    this.u.uT.value = Math.max(1e-4, this.t / this.dur);
    if (this.t >= this.dur) { this.t = -1; this.gone = true; this.mesh.visible = false; return true; }
    return false;
  }
  show(on) { this.u.uT.value = 0; this.mesh.visible = on; }
}
