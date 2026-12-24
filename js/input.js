export class Input {
  constructor(canvas) {
    this.canvas = canvas; this.keys = new Set(); this.dx = this.dy = 0; this.mx = this.my = 0; this.suck = false;
    this.touch = matchMedia('(pointer: coarse)').matches; this.active = false; this.onTouchMode = () => {}; this.onLockLost = () => {};
    this.stick = document.getElementById('stick'); this.nub = document.getElementById('nub'); this.btn = document.getElementById('suck');
    this.move = null; this.look = null;
    addEventListener('keydown', (e) => { if (!e.repeat) this.keys.add(e.code); if (this.active && /^(Arrow|Space)/.test(e.code)) e.preventDefault(); });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.release());
    addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === canvas; if (this.locked) this.nolock = false; if (!this.locked && this.active && !this.touch) this.onLockLost(); });
    addEventListener('mousemove', (e) => { if (this.active && !this.touch && (this.locked || (this.nolock && this.suck))) { this.dx += Math.max(-300, Math.min(300, e.movementX)) * 0.0021; this.dy += Math.max(-300, Math.min(300, e.movementY)) * 0.0021; } });
    canvas.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.moveP(e));
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => this.up(e));
    this.btn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.setSuck(!this.suck); });
  }
  lock() { if (this.touch) return; try { const p = this.canvas.requestPointerLock?.(); p?.catch?.(() => { this.nolock = true; }); } catch { this.nolock = true; } }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  setSuck(on) { this.suck = on; if (on) this.btn.classList.add('used'); this.btn.classList.toggle('on', on); this.btn.setAttribute('aria-pressed', on); }
  release() { this.keys.clear(); this.mx = this.my = 0; this.move = this.look = null; this.setSuck(false); this.stick.hidden = true; }
  down(e) {
    if (e.pointerType === 'touch' && !this.touch) { this.touch = true; this.onTouchMode(); }
    if (!this.active) return;
    if (e.pointerType !== 'touch') { if (!this.locked) this.lock(); if (e.button === 0) this.setSuck(true); return; }
    e.preventDefault();
    if (e.clientX < innerWidth / 2 && !this.move) {
      this.move = { id: e.pointerId, x: e.clientX, y: e.clientY }; this.stick.hidden = false; this.stick.style.left = e.clientX + 'px'; this.stick.style.top = e.clientY + 'px'; this.nub.style.transform = 'none';
    } else if (!this.look) this.look = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  moveP(e) {
    const m = this.move, l = this.look;
    if (m && e.pointerId === m.id) {
      let x = (e.clientX - m.x) / 48, y = (e.clientY - m.y) / 48; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
      this.nub.style.transform = `translate(${x * 40}px,${y * 40}px)`; this.mx = d < 0.12 ? 0 : x; this.my = d < 0.12 ? 0 : y;
    } else if (l && e.pointerId === l.id) { const k = 2.5 / Math.min(innerWidth, innerHeight, 620); this.dx += (e.clientX - l.x) * k; this.dy += (e.clientY - l.y) * k; l.x = e.clientX; l.y = e.clientY; }
  }
  up(e) {
    if (e.pointerType !== 'touch') { if (e.button === 0) this.setSuck(false); return; }
    if (this.move?.id === e.pointerId) { this.move = null; this.mx = this.my = 0; this.stick.hidden = true; }
    if (this.look?.id === e.pointerId) this.look = null;
  }
  axis() {
    const k = this.keys, b = (...a) => (a.some((c) => k.has(c)) ? 1 : 0);
    let x = b('KeyD', 'ArrowRight') - b('KeyA', 'ArrowLeft') + this.mx, y = b('KeyS', 'ArrowDown') - b('KeyW', 'ArrowUp') + this.my;
    const d = Math.hypot(x, y); return d > 1 ? [x / d, y / d] : [x, y];
  }
}
