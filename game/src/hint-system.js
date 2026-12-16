// Hint system: a limited lantern-glow that pulses around one unfound
// difference, chosen deterministically from the level seed.
import { mulberry32 } from './rng.js';
export class HintSystem {
  constructor(allowance, seed) {
    this.left = allowance;
    this.rng = mulberry32(seed ^ 0x9e3779b9);
    this.active = null;
    this.activeUntil = 0;
  }
  canHint(nowSeconds) { return this.left > 0 && nowSeconds >= this.activeUntil; }
  requestHint(unfound, nowSeconds) {
    if (!this.canHint(nowSeconds) || unfound.length === 0) return null;
    this.left -= 1;
    this.active = unfound[Math.floor(this.rng() * unfound.length) % unfound.length];
    this.activeUntil = nowSeconds + 3.2;
    return this.active;
  }
  activeHint(nowSeconds) { return nowSeconds < this.activeUntil ? this.active : null; }
  clearIfFound(foundSet) { if (this.active && foundSet.has(this.active.id)) this.activeUntil = 0; }
}
