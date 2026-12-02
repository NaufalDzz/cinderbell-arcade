// 100% offline procedural WebAudio synthesizer for bronze bell harmonics, chain arcs, and foundry impacts.
export class FoundryAudio {
  constructor() { this.ctx = null; this.muted = false; this.master = null; }
  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = 0.26; this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  toggleMute() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : 0.26; return this.muted; }
  _ok() { return !this.muted && this.ctx && this.ctx.state === 'running'; }
  _tone(type, f0, f1, dur, peak) {
    if (!this._ok()) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  playBell(base = 480, dur = 0.72, peak = 0.44) {
    if (!this._ok()) return;
    const t = this.ctx.currentTime;
    for (const [r, a, d] of [[1, 1, 1], [2, 0.5, 0.78], [2.42, 0.34, 0.6], [3.01, 0.22, 0.46], [4.16, 0.14, 0.3]]) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = r === 1 ? 'triangle' : 'sine'; o.frequency.setValueAtTime(base * r, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak * a, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur * d);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur * d + 0.02);
    }
  }
  playStrike() { this._tone('sawtooth', 240, 86, 0.12, 0.2); }
  playAnvil(s = 0.8) { this._tone('square', 1180, 420, 0.075, 0.16 * s); }
  playParry(c = 1) { this.playBell(Math.min(960, 450 * Math.pow(1.045, Math.min(c, 24))), 0.78, 0.54); this.playAnvil(1.1); }
  playHarmonicChain(h = 2) { for (let i = 0; i < h; i++) setTimeout(() => this.playBell(540 + i * 145, 0.55, 0.34), i * 55); }
  playQuench() { this._tone('triangle', 640, 180, 0.22, 0.2); }
  playGraze() { this._tone('sine', 960, 1720, 0.065, 0.12); }
  playDash() { this._tone('triangle', 380, 125, 0.14, 0.22); }
  playTollSuper() { this.playBell(185, 1.65, 0.7); this.playBell(370, 1.25, 0.42); }
  playIngot() { this._tone('sine', 880, 1340, 0.12, 0.15); }
  playEnemyBreak() { this.playAnvil(0.65); this._tone('sawtooth', 160, 48, 0.15, 0.22); }
  playHurt() { this._tone('sawtooth', 185, 52, 0.3, 0.36); }
  playWager() { this.playBell(330, 0.55, 0.3); setTimeout(() => this.playBell(495, 0.65, 0.3), 90); }
  playGameOver() { this.playBell(146, 1.8, 0.6); }
}
