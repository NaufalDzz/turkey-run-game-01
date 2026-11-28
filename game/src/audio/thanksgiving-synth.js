/**
 * Procedural Web Audio Thanksgiving soundscape & SFX synthesizer.
 */

export class ThanksgivingSynth {
  constructor() { this.ctx = null; this.muted = false; this.musicTimer = 0; this.stepIdx = 0; }
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (C) try { this.ctx = new C(); } catch { this.ctx = null; }
  }
  toggleMute() { this.muted = !this.muted; }
  tone(freq, dur, type = 'triangle', vol = 0.08, endFreq = null) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, now);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o.connect(g).connect(this.ctx.destination); o.start(now); o.stop(now + dur + 0.02);
  }
  playJump() { this.tone(290, 0.12, 'triangle', 0.09, 580); }
  playFlutter() { this.tone(420, 0.05, 'sine', 0.04, 520); }
  playDash() { this.tone(540, 0.14, 'sawtooth', 0.07, 190); }
  playHide(e) { this.tone(e ? 310 : 420, 0.09, 'sine', 0.06, e ? 190 : 540); }
  playGobble() { this.tone(460, 0.08, 'triangle', 0.09, 640); setTimeout(() => this.tone(580, 0.1, 'triangle', 0.08, 390), 75); }
  playPickup(c) { this.tone(c ? 760 : 590, 0.11, 'sine', 0.07, c ? 1040 : 820); }
  playKnifeThrow() { this.tone(720, 0.11, 'sawtooth', 0.05, 260); }
  playOvenBlast() { this.tone(140, 0.24, 'sawtooth', 0.08, 65); }
  playAlert(u) { this.tone(u ? 520 : 370, 0.16, 'square', 0.06, u ? 680 : 440); }
  playGambit() { this.tone(523, 0.12, 'triangle', 0.08, 784); }
  playRefitSelect() { this.tone(440, 0.14, 'triangle', 0.08, 880); }
  playHit() { this.tone(190, 0.22, 'sawtooth', 0.11, 75); }
  playStageClear() { [440, 554, 659, 880].forEach((f, i) => setTimeout(() => this.tone(f, 0.14, 'triangle', 0.08), i * 85)); }
  playVictory() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, 'triangle', 0.09), i * 110)); }
  playCaught() { [340, 270, 195].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, 'sawtooth', 0.08), i * 120)); }
  updateMusic(dt, mode, intensity) {
    if (this.muted || !this.ctx || mode !== 'playing') return;
    this.musicTimer += dt; if (this.musicTimer < (intensity > 0.7 ? 0.19 : 0.27)) return;
    this.musicTimer = 0;
    this.tone([293.7, 370, 440, 392, 329.6, 440, 493.9, 440][this.stepIdx++ % 8], 0.1, 'triangle', 0.025);
  }
}
