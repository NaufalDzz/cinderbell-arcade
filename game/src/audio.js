// 100% offline procedural WebAudio bronze bell & foundry percussion synthesizer.

export class FoundryAudio {
  constructor() { this.ctx = null; this.muted = false; this.master = null; }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.28;
    return this.muted;
  }

  _ok() { return !this.muted && this.ctx && this.ctx.state === 'running'; }

  _tone(type, f0, f1, dur, peak) {
    if (!this._ok()) return;
    const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
    g.gain.setValueAtTime(peak, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  playBell(base = 520, dur = 0.65, peak = 0.45) {
    if (!this._ok()) return;
    const now = this.ctx.currentTime;
    for (const [r, a, d] of [[1, 1, 1], [2, 0.52, 0.78], [2.42, 0.36, 0.62], [3.01, 0.24, 0.48], [4.18, 0.16, 0.32]]) {
      const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      osc.type = r === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(base * r, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak * a, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur * d);
      osc.connect(g); g.connect(this.master);
      osc.start(now); osc.stop(now + dur * d + 0.02);
    }
  }

  playStrike() { this._tone('sawtooth', 240, 88, 0.12, 0.22); }
  playAnvil(s = 0.8) { this._tone('square', 1180, 420, 0.075, 0.18 * s); }
  playParry(c = 1) { this.playBell(Math.min(980, 460 * Math.pow(1.048, Math.min(c, 24))), 0.72, 0.56); this.playAnvil(1.1); }
  playGraze() { this._tone('sine', 920, 1640, 0.07, 0.14); }
  playDash() { this._tone('triangle', 360, 120, 0.14, 0.24); }
  playTollSuper() { this.playBell(185, 1.65, 0.72); this.playBell(370, 1.25, 0.44); }
  playIngot() { this._tone('sine', 880, 1320, 0.13, 0.16); }
  playEnemyBreak() { this.playAnvil(0.65); this._tone('sawtooth', 160, 48, 0.16, 0.24); }
  playHurt() { this._tone('sawtooth', 190, 55, 0.31, 0.38); }
  playWager() { this.playBell(330, 0.55, 0.32); setTimeout(() => this.playBell(495, 0.65, 0.32), 95); }
  playGameOver() { this.playBell(146, 1.8, 0.62); }
}
