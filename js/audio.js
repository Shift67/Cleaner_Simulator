// 全部即時合成，不載入音檔
export class Sound {
  constructor() { this.ctx = null; this.muted = false; this.rpm = 0; this.load = 0; }

  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = (this.ctx = new AC());
    this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : 0.8;
    const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5;
    this.master.connect(cp).connect(c.destination);
    const n = c.sampleRate * 2, b = (this.noise = c.createBuffer(1, n, c.sampleRate)), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const osc = (type, g) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; a.gain.value = g; o.connect(a); o.start(); return [o, a]; };
    const loop = () => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.start(0, Math.random()); return s; };
    const flt = (type, f, q) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
    const gain = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
    // 馬達
    this.o1 = osc('sawtooth', 0.5); this.o2 = osc('sawtooth', 0.32); this.o3 = osc('triangle', 0.5);
    this.mf = flt('lowpass', 300, 0.8); this.mg = gain(0);
    for (const o of [this.o1, this.o2, this.o3]) o[1].connect(this.mf);
    this.mf.connect(this.mg).connect(this.master);
    // 氣流
    this.af = flt('bandpass', 900, 0.6); this.ag = gain(0); loop().connect(this.af).connect(this.ag).connect(this.master);
    // 吸空的空洞風聲
    this.wf = flt('bandpass', 420, 7); this.wf2 = flt('bandpass', 960, 9); this.wg = gain(0);
    const s = loop(); s.connect(this.wf).connect(this.wg); s.connect(this.wf2).connect(this.wg); this.wg.connect(this.master);
    // 灰塵摩擦的悶響
    this.df = flt('lowpass', 240, 1.2); this.dg = gain(0); loop().connect(this.df).connect(this.dg).connect(this.master);
  }

  mute(v) { this.muted = v; if (this.ctx) this.master.gain.setTargetAtTime(v ? 0 : 0.8, this.ctx.currentTime, 0.03); }

  update(dt, on, load) {
    this.rpm += on ? (1 - this.rpm) * (1 - Math.exp(-dt / 0.4)) : -this.rpm * (1 - Math.exp(-dt / 0.75));
    this.load += (load - this.load) * (1 - Math.exp(-dt / 0.07));
    if (!this.ctx) return;
    const t = this.ctx.currentTime, r = this.rpm, l = this.load * r, T = 0.03;
    const f = 38 + r * 148 - l * 42;
    this.o1[0].frequency.setTargetAtTime(f, t, T); this.o2[0].frequency.setTargetAtTime(f * 2.013, t, T); this.o3[0].frequency.setTargetAtTime(f * 5.02, t, T);
    this.mf.frequency.setTargetAtTime(160 + r * r * 1500 * (1 - 0.8 * l), t, T);
    this.mg.gain.setTargetAtTime(Math.min(1, r * 1.6) * 0.14, t, T);
    this.af.frequency.setTargetAtTime(500 + r * 1500 * (1 - 0.7 * l), t, T);
    this.ag.gain.setTargetAtTime(r * r * 0.16 * (1 - 0.6 * l), t, T);
    this.wf.frequency.setTargetAtTime(330 + r * 130 + Math.sin(t * 2.1) * 34, t, T); this.wf2.frequency.setTargetAtTime(800 + r * 240 + Math.sin(t * 1.3) * 60, t, T);
    this.wg.gain.setTargetAtTime(r * r * (1 - Math.min(1, this.load * 1.6)) * 0.5, t, 0.08);
    this.dg.gain.setTargetAtTime(l * 0.7, t, T);
  }

  _burst(type, f0, f1, q, vol, dur) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  _tone(type, f0, f1, vol, dur, at = 0) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  puff(size) { const s = Math.min(1, size); this._burst('lowpass', 900, 130, 2.2, 0.25 + s * 0.75, 0.13 + s * 0.12); this._tone('sine', 130, 48, 0.2 + s * 0.5, 0.16 + s * 0.08); }
  rip(size) { this._burst('bandpass', 700, 2300, 0.9, 0.06 + Math.min(1, size) * 0.16, 0.12); }
  thud() { this._tone('sine', 92, 34, 0.95, 0.34); this._burst('lowpass', 420, 90, 1, 0.8, 0.22); }
  found() { this._tone('triangle', 523, 522, 0.2, 0.7); this._tone('triangle', 784, 783, 0.15, 0.95, 0.09); }
}
