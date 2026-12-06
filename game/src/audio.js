// Synthesised harbour ambience and feedback sounds. No audio files, no
// network: waves are filtered noise, gulls and chimes are small oscillators.
export class HarbourAudio {
  constructor() { this.ctx = null; this.muted = false; this.master = null; }
  ensure() {
    if (this.ctx || this.muted) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.waves();
    } catch { this.ctx = null; }
  }
  waves() {
    const ctx = this.ctx, len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    const gain = ctx.createGain(); gain.gain.value = 0.16;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.09;
    lfo.connect(lfoGain); lfoGain.connect(gain.gain);
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start(); lfo.start();
  }
  tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  click() { this.tone(660, 0.07, 'triangle', 0.08, 520); }
  step() { this.tone(120 + Math.random() * 40, 0.06, 'sine', 0.03, 80); }
  pickup() { this.tone(523, 0.14, 'triangle', 0.13); this.tone(784, 0.2, 'triangle', 0.13, null, 0.09); }
  unlock() { this.tone(392, 0.1, 'square', 0.05); this.tone(587, 0.22, 'triangle', 0.13, null, 0.1); }
  creak() { this.tone(140, 0.5, 'sawtooth', 0.035, 88); }
  purr() { for (let i = 0; i < 6; i++) this.tone(58, 0.16, 'sine', 0.12, 50, i * 0.17); }
  gull() { this.tone(1180, 0.28, 'sine', 0.05, 760); this.tone(1240, 0.24, 'sine', 0.04, 820, 0.3); }
  match() { this.tone(1900, 0.12, 'sawtooth', 0.03, 900); this.tone(880, 0.4, 'sine', 0.08, 1320, 0.12); }
  fanfare() {
    for (const [f, d] of [[392, 0], [523, 0.16], [659, 0.32], [784, 0.5], [1047, 0.78]]) {
      this.tone(f, 0.7, 'triangle', 0.14, null, d);
      this.tone(f / 2, 0.9, 'sine', 0.1, null, d);
    }
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    if (!this.muted) this.ensure();
    return this.muted;
  }
}
