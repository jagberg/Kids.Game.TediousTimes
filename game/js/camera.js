// camera.js — over-the-shoulder follow camera that won't go through walls, plus scripted "film" shots.
import * as THREE from 'three';
import { damp, clamp } from './gfx.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export class CameraRig {
  constructor(camera) {
    this.cam = camera; this.yaw = 0; this.pitch = .25; this.dist = 4.2; this.cur = 4.2; this.mode = 'follow'; this.shake = 0; this.roll = 0; this.bob = 0;
    this.pos = V(0, 2, 4); this.look = V(0, 1.2, 0); this.fov = 60; this.baseFov = 60; this.tw = null; this.t = 0;
  }
  // Where the follow camera wants to be; pulls in when something tall is in the way.
  followPos(target, blocked, ceil, out) {
    const sx = Math.sin(this.yaw), cz = Math.cos(this.yaw); let d = .5;
    for (let s = .5; s <= this.dist + .001; s += .2) { if (blocked(target.x + sx * (s + .25), target.z + cz * (s + .25))) break; d = s; }
    return [d, out];
  }
  update(dt, target, blocked, ceil, focusY = 1.2) {
    this.t += dt; const c = this.cam;
    if (this.mode === 'follow') {
      const [d] = this.followPos(target, blocked, ceil);
      this.cur = d < this.cur ? damp(this.cur, d, 18, dt) : damp(this.cur, d, 3, dt);
      // when a wall squeezes the camera in close, sink towards shoulder height instead of staring down at the top of Malina's head
      const squeeze = 1 - clamp(this.cur / this.dist, 0, 1), h = Math.min(ceil - .3, (this.base ?? 1.4) + this.pitch * 2.2 * (1 - squeeze * .55) + squeeze * .3);
      this.pos.set(target.x + Math.sin(this.yaw) * this.cur, h, target.z + Math.cos(this.yaw) * this.cur);
      const ld = this.lead || 0; this.look.set(target.x - Math.sin(this.yaw) * ld, focusY + ld * .06, target.z - Math.cos(this.yaw) * ld);       // lead: look past Malina, down the carriage (Chapter Six)
      c.position.lerp(this.pos, 1 - Math.exp(-9 * dt)); this._l = (this._l || this.look.clone()).lerp(this.look, 1 - Math.exp(-14 * dt));
      this.fov = damp(this.fov, this.baseFov, 4, dt);
    } else {
      const tw = this.tw;
      if (tw) {
        tw.t = Math.min(1, tw.t + dt / tw.dur); const k = tw.t * tw.t * (3 - 2 * tw.t);
        this.pos.lerpVectors(tw.p0, tw.p1, k); this.look.lerpVectors(tw.l0, tw.l1, k); this.fov = tw.f0 + (tw.f1 - tw.f0) * k;
        if (tw.t >= 1) { this.tw = null; tw.res(); }
      }
      c.position.copy(this.pos); (this._l ||= this.look.clone()).copy(this.look);
    }
    if (this.shake > .001) { c.position.x += (Math.random() - .5) * this.shake; c.position.y += (Math.random() - .5) * this.shake; this.shake *= Math.exp(-5 * dt); }
    if (Math.abs(c.fov - this.fov) > .01) { c.fov = this.fov; c.updateProjectionMatrix(); }
    c.lookAt(this._l);
    if (this.roll) c.rotateZ(this.roll); if (this.bob) c.position.y += this.bob;       // aboard the train (Chapter Six): a small lean and bump, never enough to feel ill
  }
  snap(target) { this.cur = this.dist; this.cam.position.set(target.x + Math.sin(this.yaw) * this.dist, (this.base ?? 1.4) + this.pitch * 2.2, target.z + Math.cos(this.yaw) * this.dist); const ld = this.lead || 0; this._l = V(target.x - Math.sin(this.yaw) * ld, 1.2 + ld * .06, target.z - Math.cos(this.yaw) * ld); }
  // Film shots. cut() jumps; move() glides and resolves when it arrives.
  cut(pos, look, fov = 50) { this.mode = 'cine'; this.tw?.res(); this.tw = null; this.pos.set(...pos); this.look.set(...look); this._l = this.look.clone(); this.fov = fov; }   // (a move() straight after a cut starts from the new view, not from the last one)
  move(pos, look, dur = 2, fov = 50) {
    this.tw?.res();
    const p0 = this.mode === 'cine' ? this.pos.clone() : this.cam.position.clone(), l0 = (this._l || this.look).clone(); this.mode = 'cine';
    const p1 = V(...pos), l1 = V(...look);
    // turning right round would sweep the lens across floor and walls: cut there instead (with a little drift), like a film does
    if (l0.clone().sub(p0).normalize().dot(l1.clone().sub(p1).normalize()) < -.15) { p0.lerpVectors(p1, p0, .06); l0.copy(l1); this.fov = fov; }
    return new Promise(res => { this.tw = { p0, p1, l0, l1, f0: this.fov, f1: fov, t: 0, dur, res }; });
  }
  release() { this.tw?.res(); this.tw = null; this.mode = 'follow'; }
}
