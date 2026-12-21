// input.js — floating joystick (left half), drag-to-look (right half), keyboard + mouse for desktop.
export class Input {
  constructor(el) {
    this.jx = 0; this.jy = 0; this.lookDX = 0; this.lookDY = 0; this.looking = false; this.swipe = 0; this.keys = {}; this.onKey = null; this.touch = false;
    const stick = document.getElementById('stick'), knob = document.getElementById('knob');
    let joyId = null, cx = 0, cy = 0, lookId = null, lx = 0, ly = 0;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') this.touch = true;
      if (e.pointerType !== 'mouse' && e.clientX < innerWidth / 2 && joyId === null) {
        joyId = e.pointerId; cx = e.clientX; cy = e.clientY; stick.style.left = cx - 65 + 'px'; stick.style.top = cy - 65 + 'px';
      } else if (lookId === null) { lookId = e.pointerId; lx = e.clientX; ly = e.clientY; this.looking = true; }
    });
    addEventListener('pointermove', e => {
      if (e.pointerId === joyId) {
        let dx = (e.clientX - cx) / 55, dy = (e.clientY - cy) / 55; const len = Math.hypot(dx, dy); if (len > 1) { dx /= len; dy /= len; }
        this.jx = dx; this.jy = dy; knob.style.transform = `translate(${dx * 40}px,${dy * 40}px)`;
      } else if (e.pointerId === lookId) {
        this.lookDX += e.clientX - lx; this.lookDY += e.clientY - ly; lx = e.clientX; ly = e.clientY;
      }
    });
    // any finger dragging anywhere counts as a "swipe" (used for Presley's telekinesis)
    const last = new Map();
    addEventListener('pointerdown', e => last.set(e.pointerId, [e.clientX, e.clientY]), true);
    addEventListener('pointermove', e => { const p = last.get(e.pointerId); if (p) { this.swipe += Math.hypot(e.clientX - p[0], e.clientY - p[1]); p[0] = e.clientX; p[1] = e.clientY; } }, true);
    for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => last.delete(e.pointerId), true);
    const up = e => {
      if (e.pointerId === joyId) { joyId = null; this.jx = this.jy = 0; knob.style.transform = ''; stick.style.left = ''; stick.style.top = ''; }
      if (e.pointerId === lookId) { lookId = null; this.looking = false; }
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('keydown', e => { if (!e.repeat) this.onKey?.(e.code); this.keys[e.code] = true; if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); });
    addEventListener('keyup', e => { this.keys[e.code] = false; });
    addEventListener('blur', () => { this.keys = {}; });
    // no page zoom of any kind: pinch (iPad), double-tap, and trackpad pinch on a Mac (arrives as ctrl+wheel)
    for (const ev of ['gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'dblclick']) addEventListener(ev, e => e.preventDefault(), { passive: false });
    addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
    document.addEventListener('touchmove', e => { if (!e.target.closest?.('#panelBox')) e.preventDefault(); }, { passive: false });
  }
  move() {                                                   // x: right, y: back (toward the camera)
    const k = this.keys;
    let x = this.jx + ((k.KeyD || k.ArrowRight) ? 1 : 0) - ((k.KeyA || k.ArrowLeft) ? 1 : 0);
    let y = this.jy + ((k.KeyS || k.ArrowDown) ? 1 : 0) - ((k.KeyW || k.ArrowUp) ? 1 : 0);
    const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }
    return [x, y, Math.min(len, 1)];
  }
  takeLook() { const r = [this.lookDX, this.lookDY]; this.lookDX = this.lookDY = 0; return r; }
  takeSwipe() { const s = this.swipe; this.swipe = 0; return s; }
}
