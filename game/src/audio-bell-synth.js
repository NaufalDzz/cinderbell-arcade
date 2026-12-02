// 100% offline procedural WebAudio synthesizer for bronze bell harmonics, chain arcs, and foundry impacts.

export class FoundryAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.26;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.26;
    return this.muted;
  }

  _ok() { return !this.muted && this.ctx && this.ctx.state === 'running'; }

  _tone(type, f0, f1, dur, peak) {
    if (!this._ok()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
    g.gain.setValueAtTime(peak, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playBell(base = 480, dur = 0.72, peak = 0.44) {
    if (!this._ok()) return;
    const now = this.ctx.currentTime;
    const partials = [[1, 1, 1], [2.0, 0.5, 0.78], [2.42, 0.34, 0.6], [3.01, 0.22, 0.46], [4.16, 0.14, 0.3]];
    for (const [r, a, d] of partials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = r === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(base * r, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak * a, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur * d);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + dur * d + 0.02);
    }
  }

  playStrike() { this._tone('sawtooth', 240, 86, 0.12, 0.2); }
  playAnvil(s = 0.8) { this._tone('square', 1180, 420, 0.075, 0.16 * s); }
  playParry(chain = 1) {
    this.playBell(Math.min(960, 450 * Math.pow(1.045, Math.min(chain, 24))), 0.78, 0.54);
    this.playAnvil(1.1);
  }
  playHarmonicChain(hops = 2) {
    for (let i = 0; i < hops; i++) {
      setTimeout(() => this.playBell(540 + i * 145, 0.55, 0.34), i * 55);
    }
  }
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
