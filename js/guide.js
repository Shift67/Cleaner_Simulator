// 分步教學：做到了才換下一步，不擋操作、可以跳過
import * as store from './save.js';
const $ = (id) => document.getElementById(id);
const K = (t) => ({ key: t });

export class Guide {
  constructor(input) {
    this.input = input; const d = store.load()._guide || {}; this.finished = !!d.done; this.tips = new Set(Array.isArray(d.tips) ? d.tips : []); this.i = -1; this.t = 0; this.wait = 0; this.queue = []; this.showing = null;
    $('skip').addEventListener('click', () => this.skip()); addEventListener('keydown', (e) => { if (e.code === 'KeyH' && !e.repeat && this.active) this.skip(); });
  }
  get active() { return this.i >= 0; }
  begin(force) { if ((this.finished && !force) || this.active) return; this.i = 0; this.enter = null; this.wait = 0.6; }
  steps() {
    const t = this.input.touch;
    return [
      { title: '看看四周', text: t ? ['在畫面', K('右半邊'), '拖曳，轉動視角'] : ['移動', K('滑鼠'), '，轉動視角'], start: (c) => ({ y: c.pl.yaw, p: c.pl.pitch, a: 0 }), done: (c, s) => { s.a += Math.abs(c.pl.yaw - s.y) + Math.abs(c.pl.pitch - s.p); s.y = c.pl.yaw; s.p = c.pl.pitch; return s.a / 0.7; } },
      { title: '把灰塵扯起來', text: t ? ['視角朝下，點右下角的', K('圓鈕'), '，開始吸'] : ['視角朝下，對著地板', K('按住左鍵')], start: (c) => c.S.field.cleared, done: (c, s) => (c.S.field.cleared - s) / 300 },
      { title: '撕出一長條', text: t ? ['吸力開著，慢慢轉動視角，把灰塵連續撕開'] : ['左鍵', K('按住不放'), '，慢慢轉動視角，把灰塵連續撕開'], start: (c) => c.S.field.cleared, done: (c, s) => (c.S.field.cleared - s) / 3000 },
      { title: '走過去', text: t ? ['在畫面', K('左半邊'), '拖曳，走動'] : ['用', K('W'), K('A'), K('S'), K('D'), '走動'], start: (c) => ({ x: c.pl.x, z: c.pl.z }), done: (c, s) => Math.hypot(c.pl.x - s.x, c.pl.z - s.z) / 1.1 },
      { title: '家具上也有灰塵', text: ['走近家具或箱子，瞄準它吸，整片會一次扯掉'], start: () => 0, done: (c) => ([...c.S.sheets.values()].some((s) => s.gone || s.t >= 0) ? 1 : 0) },
      { title: '灰塵底下藏著東西', text: ['找地板上微微鼓起的地方，扯開看看'], start: () => 0, done: (c) => (c.S.found.size ? 1 : 0) },
      { title: '慢慢來就好', text: ['清到 97%，剩下的會自己飛進來。沒有時間限制'], start: () => 0, done: (c, s, t) => t / 5.5, last: true },
    ];
  }
  render(s, tip) {
    $('gTitle').textContent = s.title; $('gText').replaceChildren(...s.text.map((p) => { if (typeof p === 'string') return document.createTextNode(p); const k = document.createElement('kbd'); k.textContent = p.key; return k; }));
    $('gStep').textContent = tip ? '' : `${this.i + 1} / ${this.steps().length}`; $('skip').textContent = this.input.touch ? '跳過教學' : '按 H 跳過教學'; $('skip').hidden = !!tip || !!s.last; $('gBar').style.transform = 'scaleX(0)'; $('gBar').parentElement.hidden = !!tip || !!s.last;
    $('guide').classList.remove('ok'); $('guide').classList.add('show');
  }
  hide() { $('guide').classList.remove('show', 'ok'); this.showing = null; }
  _save() { store.save('_guide', { done: this.finished, tips: [...this.tips] }); }
  skip() { this.i = -1; this.finished = true; this._save(); this.hide(); }
  // 情境提示：每種只出現一次
  tip(id, title, text) { if (this.tips.has(id)) return; this.tips.add(id); this._save(); this.queue.push({ title, text: [text] }); }
  update(dt, c) {
    if (this.wait > 0) { this.wait -= dt; if (this.wait > 0) return; if (this.active) { const L = this.steps(); if (this.enter !== null && this.passed) { this.i++; this.passed = false; this.enter = null; if (this.i >= L.length) { this.i = -1; this.finished = true; this._save(); this.hide(); return; } } } }
    if (this.active) {
      const s = this.steps()[this.i]; if (this.enter === null || this.enter === undefined) { this.enter = s.start(c); this.t = 0; this.render(s); }
      this.t += dt; const p = Math.min(1, s.done(c, this.enter, this.t)); $('gBar').style.transform = `scaleX(${p})`;
      if (p >= 1 && this.t > 0.8) { this.passed = true; this.wait = s.last ? 0.01 : 0.75; $('guide').classList.add('ok'); }
      return;
    }
    if (this.showing) { if ((this.showing.t -= dt) <= 0) this.hide(); } else if (this.queue.length) { this.showing = this.queue.shift(); this.showing.t = 5; this.render(this.showing, true); }
  }
  // 換場景或過關動畫時收起，下次回到遊戲重新顯示目前步驟
  suspend() { this.enter = null; this.passed = false; this.wait = 0.4; this.hide(); }
}
