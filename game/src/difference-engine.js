// Difference engine: owns the found set, hit-testing clicks against the
// hidden changes, and the remaining counter the HUD and judge both read.
export class DifferenceEngine {
  constructor(differences) {
    this.differences = differences;
    this.found = new Set();
    this.mistakes = [];
  }
  get totalCount() { return this.differences.length; }
  get foundCount() { return this.found.size; }
  get remainingCount() { return this.totalCount - this.foundCount; }
  get isComplete() { return this.remainingCount === 0; }
  alteredFlags() { return new Set(this.differences.map((d) => d.id)); }
  unfound() { return this.differences.filter((d) => !this.found.has(d.id)); }
  hitTest(panelX, panelY) {
    let best = null, bestDist = Infinity;
    for (const d of this.unfound()) {
      const dist = Math.hypot(panelX - d.x, panelY - d.y);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    }
    return best;
  }
  alreadyFoundAt(panelX, panelY) {
    return this.differences.some((d) => this.found.has(d.id) && Math.hypot(panelX - d.x, panelY - d.y) <= d.r);
  }
  claim(difference) {
    if (!difference || this.found.has(difference.id)) return false;
    this.found.add(difference.id);
    return true;
  }
  recordMistake(panelX, panelY, side) { this.mistakes.push({ x: panelX, y: panelY, side }); }
  progressDots() { return this.differences.map((d) => this.found.has(d.id)); }
}
