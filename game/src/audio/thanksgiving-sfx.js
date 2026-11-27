/**
 * Procedural Web Audio autumn banjo groove & Thanksgiving SFX synthesizer.
 */

export class ThanksgivingAudio {
  constructor() { this.ctx = null; this.muted = false; this.musicTimer = 0; this.musicStep = 0; this.unlocked = false; }

  unlock() {
    if (this.unlocked) { if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { this.ctx = new AC(); this.unlocked = true; } catch { this.ctx = null; }
  }

  toggleMute() { this.muted = !this.muted; return this.muted; }

  playTone(f0, f1, dur, type = 'triangle', vol = 0.14, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(); const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, f0), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  playNoise(dur, vol = 0.1, freq = 1200) {
    if (this.muted || !this.ctx) return;
    const sr = this.ctx.sampleRate; const len = Math.max(1, Math.floor(sr * dur));
    const buf = this.ctx.createBuffer(1, len, sr); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const flt = this.ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(flt); flt.connect(g); g.connect(this.ctx.destination); src.start();
  }

  playJump() { this.playTone(250, 590, 0.14, 'triangle', 0.14); this.playNoise(0.08, 0.06, 1800); }
  playFlutter() { this.playNoise(0.05, 0.04, 2200); this.playTone(340, 420, 0.05, 'sine', 0.04); }
  playDash() { this.playNoise(0.18, 0.14, 1500); this.playTone(620, 260, 0.16, 'sawtooth', 0.09); this.playTone(460, 740, 0.12, 'triangle', 0.1, 0.04); }
  playGobble() { [520, 660, 470, 620, 430].forEach((h, i) => this.playTone(h, h * 0.88, 0.06, 'sawtooth', 0.085, i * 0.045)); }
  playHide(e) { this.playNoise(0.12, 0.08, 900); this.playTone(e ? 320 : 240, e ? 200 : 380, 0.1, 'triangle', 0.08); }
  playPickup(c = false) { this.playTone(c ? 587 : 523, c ? 880 : 784, 0.11, 'triangle', 0.12); if (c) this.playTone(880, 1174, 0.16, 'sine', 0.12, 0.06); }
  playKnifeThrow() { this.playNoise(0.14, 0.11, 2800); this.playTone(1200, 420, 0.14, 'sine', 0.09); }
  playOvenBlast() { this.playNoise(0.24, 0.12, 460); this.playTone(140, 90, 0.22, 'sawtooth', 0.06); }
  playAlert(a) { this.playTone(340, a ? 720 : 480, 0.13, a ? 'sawtooth' : 'triangle', 0.12); if (a) this.playTone(720, 960, 0.14, 'square', 0.09, 0.09); }
  playPerkSelect() { [440, 554.37, 659.25, 880].forEach((h, i) => this.playTone(h, h, 0.16, 'triangle', 0.11, i * 0.05)); }
  playHit() { this.playNoise(0.26, 0.18, 600); this.playTone(220, 95, 0.24, 'sawtooth', 0.15); this.playGobble(); }
  playStageClear() { [523.25, 659.25, 783.99, 1046.5].forEach((h, i) => this.playTone(h, h * 1.01, 0.24, 'triangle', 0.12, i * 0.08)); }
  playVictory() { [392, 523.25, 659.25, 783.99, 659.25, 1046.5].forEach((h, i) => this.playTone(h, h, 0.22, 'triangle', 0.13, i * 0.095)); }
  playCaught() { [392, 349.23, 311.13, 246.94].forEach((h, i) => this.playTone(h, h * 0.94, 0.24, 'sawtooth', 0.1, i * 0.12)); }

  updateMusic(dt, mode, chase) {
    if (this.muted || !this.ctx || mode !== 'playing') return;
    const tempo = chase > 0.6 ? 0.145 : 0.2;
    this.musicTimer += dt;
    if (this.musicTimer < tempo) return;
    this.musicTimer -= tempo;
    const banjo = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 440, 369.99];
    const bass = [146.83, 146.83, 110, 146.83, 164.81, 146.83, 110, 146.83];
    const s = this.musicStep++ % 8;
    const f = banjo[s] * (chase > 0.6 ? 1.122 : 1.0);
    this.playTone(f, f * 0.99, 0.09, 'triangle', 0.036);
    if (s % 2 === 0) this.playTone(bass[s], bass[s] * 0.98, 0.13, 'sine', 0.045);
  }
}
