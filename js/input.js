// ============================================================
// Popp! · Entrada de teclado y táctil (multitouch)
// ============================================================

const MOVE_LEFT = ['ArrowLeft', 'KeyA'];
const MOVE_RIGHT = ['ArrowRight', 'KeyD'];
const FIRE_KEYS = ['Space', 'ArrowUp', 'KeyW'];
const PAUSE_KEYS = ['KeyP', 'Escape'];

export class Input {
  constructor({ onPause = () => {}, onMute = () => {}, onGesture = () => {} } = {}) {
    this.left = false;
    this.right = false;
    this.fire = false;

    this.onPause = onPause;
    this.onMute = onMute;
    this.onGesture = onGesture;

    this.keys = new Set();
    this.touchEls = {};
    this.touchPointers = { left: new Set(), right: new Set(), fire: new Set() };
    this._bound = false;
    this._gestureFired = false;
  }

  attach(touchElements = {}) {
    if (this._bound) return;
    this._bound = true;
    this.touchEls = touchElements || {};

    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);

    for (const [name, el] of Object.entries(this.touchEls)) {
      if (!el) continue;
      el.addEventListener('pointerdown', (e) => this._onTouchStart(name, el, e));
      el.addEventListener('pointerup', (e) => this._onTouchEnd(name, el, e));
      el.addEventListener('pointercancel', (e) => this._onTouchEnd(name, el, e));
      el.addEventListener('lostpointercapture', (e) => this._onTouchEnd(name, el, e));
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    const gesture = () => {
      if (this._gestureFired) return;
      this._gestureFired = true;
      this.onGesture();
    };
    window.addEventListener('pointerdown', gesture, { once: true });
    window.addEventListener('keydown', gesture, { once: true });
  }

  _onKeyDown = (e) => {
    const target = e.target;
    const tag = target?.tagName;
    const typing = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
    const interactive = typing || tag === 'BUTTON' || tag === 'A';
    if (typing) return;
    // Con un botón/enlace enfocado, Espacio debe activarlo, no disparar.
    if (interactive && FIRE_KEYS.includes(e.code)) return;

    this.keys.add(e.code);

    if (MOVE_LEFT.includes(e.code)) { this.left = true; e.preventDefault(); }
    if (MOVE_RIGHT.includes(e.code)) { this.right = true; e.preventDefault(); }
    if (FIRE_KEYS.includes(e.code)) { this.fire = true; e.preventDefault(); }

    if (!e.repeat) {
      if (PAUSE_KEYS.includes(e.code)) { e.preventDefault(); this.onPause(); }
      if (e.code === 'KeyM') this.onMute();
    }
  };

  _onKeyUp = (e) => {
    this.keys.delete(e.code);
    this.left = MOVE_LEFT.some((k) => this.keys.has(k));
    this.right = MOVE_RIGHT.some((k) => this.keys.has(k));
    this.fire = FIRE_KEYS.some((k) => this.keys.has(k));
  };

  _onBlur = () => this.reset();

  _onTouchStart(name, el, e) {
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch { /* pointer capture opcional */ }
    this.touchPointers[name].add(e.pointerId);
    this._syncTouch(name, el);
  }

  _onTouchEnd(name, el, e) {
    this.touchPointers[name].delete(e.pointerId);
    this._syncTouch(name, el);
  }

  _syncTouch(name, el) {
    const active = this.touchPointers[name].size > 0;
    if (name === 'left') this.left = active;
    if (name === 'right') this.right = active;
    if (name === 'fire') this.fire = active;
    el.classList.toggle('is-pressed', active);
  }

  reset() {
    this.keys.clear();
    this.left = false;
    this.right = false;
    this.fire = false;
    for (const set of Object.values(this.touchPointers)) set.clear();
    for (const el of Object.values(this.touchEls)) {
      if (el) el.classList.remove('is-pressed');
    }
  }
}
