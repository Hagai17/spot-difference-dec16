// Tiny WebAudio synth: chimes for finds, a soft buzz for mistakes, and a
// lantern-festival arpeggio for clearing a level. No audio files needed.
export class AudioSynth {
  constructor() { this.ctx = null; this.muted = false; }
  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined' && window.AudioContext) {
      this.ctx = new window.AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, start, length, type, gain) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + start);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    osc.connect(amp); amp.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length + 0.02);
  }
  playFind(combo) {
    const base = 660 + Math.min(combo, 8) * 55;
    this.tone(base, 0, 0.16, 'sine', 0.16);
    this.tone(base * 1.5, 0.07, 0.2, 'sine', 0.13);
    this.tone(base * 2, 0.14, 0.24, 'triangle', 0.1);
  }
  playMistake() { this.tone(150, 0, 0.22, 'sawtooth', 0.07); this.tone(118, 0.05, 0.24, 'sawtooth', 0.06); }
  playHint() { this.tone(1046, 0, 0.14, 'triangle', 0.1); this.tone(1568, 0.1, 0.2, 'triangle', 0.08); }
  playWin() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, i * 0.11, 0.34, 'triangle', 0.14)); }
  playLose() { [392, 330, 262].forEach((f, i) => this.tone(f, i * 0.16, 0.3, 'sine', 0.12)); }
  playClick() { this.tone(880, 0, 0.06, 'triangle', 0.06); }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
