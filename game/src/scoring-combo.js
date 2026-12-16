// Scoring and combo streaks: fast consecutive finds multiply, mistakes and
// hints cost points, and finishing banks a time bonus.
export class ScoreKeeper {
  constructor() { this.reset(); }
  reset() {
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.lastFindAt = -99;
    this.floating = [];
  }
  awardFind(nowSeconds, label) {
    const chained = nowSeconds - this.lastFindAt <= 9;
    this.combo = chained ? this.combo + 1 : 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.lastFindAt = nowSeconds;
    const points = 150 + (this.combo - 1) * 60;
    this.score += points;
    this.floating.push({ text: `+${points}`, label, born: nowSeconds });
    return points;
  }
  penalizeMistake() { this.combo = 0; this.score = Math.max(0, this.score - 50); return -50; }
  penalizeHint() { this.score = Math.max(0, this.score - 75); return -75; }
  bankTimeBonus(secondsLeft) {
    const bonus = Math.max(0, Math.round(secondsLeft)) * 10;
    this.score += bonus;
    return bonus;
  }
  comboLabel() { return this.combo >= 2 ? `COMBO x${this.combo}` : 'COMBO x1'; }
  pruneFloating(nowSeconds) { this.floating = this.floating.filter((f) => nowSeconds - f.born < 2.4); }
}
