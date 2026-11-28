// Procedural WebAudio sound effects for turkey dash, knife whoosh, oven blast, and victory fanfare.
export class SoundSynth {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx || typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) this.ctx = new AC();
  }

  tone(freq, endFreq, dur, type = 'triangle', gainVal = 0.08) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  playDash() { this.tone(360, 740, 0.14, 'sine', 0.09); }
  playPickup() { this.tone(520, 880, 0.12, 'triangle', 0.08); }
  playHit() { this.tone(210, 75, 0.24, 'sawtooth', 0.11); }
  playAlert() { this.tone(440, 620, 0.18, 'square', 0.06); }
  playWin() {
    this.tone(440, 660, 0.18, 'triangle', 0.09);
    setTimeout(() => this.tone(660, 880, 0.25, 'triangle', 0.09), 140);
  }
}
