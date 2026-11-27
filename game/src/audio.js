/**
 * Procedural Web Audio synthesizer for autumn banjo/fiddle folk groove
 * and expressive Thanksgiving sound effects (zero external audio files).
 */

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
    this.unlocked = false;
  }

  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.unlocked = true;
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freqStart, freqEnd, duration, type = 'triangle', volume = 0.14, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration, volume = 0.1, filterFreq = 1200) {
    if (this.muted || !this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
  }

  playJump() {
    this.playTone(250, 580, 0.14, 'triangle', 0.14);
    this.playNoise(0.08, 0.06, 1800);
  }

  playFlutter() {
    this.playNoise(0.055, 0.045, 2200);
    this.playTone(340, 420, 0.05, 'sine', 0.04);
  }

  playDash() {
    this.playNoise(0.18, 0.14, 1500);
    this.playTone(620, 260, 0.16, 'sawtooth', 0.09);
    this.playTone(460, 740, 0.12, 'triangle', 0.1, 0.04);
  }

  playGobble() {
    const notes = [520, 660, 470, 620, 430];
    notes.forEach((hz, idx) => {
      this.playTone(hz, hz * 0.88, 0.06, 'sawtooth', 0.085, idx * 0.045);
    });
  }

  playHide(entering) {
    this.playNoise(0.12, 0.08, 900);
    this.playTone(entering ? 320 : 240, entering ? 200 : 380, 0.1, 'triangle', 0.08);
  }

  playPickup(isCranberry = false) {
    if (isCranberry) {
      this.playTone(587, 880, 0.12, 'triangle', 0.13);
      this.playTone(880, 1174, 0.16, 'sine', 0.12, 0.06);
    } else {
      this.playTone(523, 784, 0.1, 'triangle', 0.11);
    }
  }

  playKnifeThrow() {
    this.playNoise(0.14, 0.11, 2800);
    this.playTone(1200, 420, 0.14, 'sine', 0.09);
  }

  playOvenBlast() {
    this.playNoise(0.24, 0.12, 460);
    this.playTone(140, 90, 0.22, 'sawtooth', 0.06);
  }

  playAlert(alerted) {
    if (alerted) {
      this.playTone(360, 720, 0.12, 'sawtooth', 0.13);
      this.playTone(720, 960, 0.14, 'square', 0.09, 0.09);
    } else {
      this.playTone(320, 480, 0.14, 'triangle', 0.1);
    }
  }

  playHit() {
    this.playNoise(0.26, 0.18, 600);
    this.playTone(220, 95, 0.24, 'sawtooth', 0.15);
    this.playGobble();
  }

  playStageClear() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((hz, idx) => {
      this.playTone(hz, hz * 1.01, 0.24, 'triangle', 0.12, idx * 0.08);
    });
  }

  playVictory() {
    const fanfare = [392, 523.25, 659.25, 783.99, 659.25, 1046.5];
    fanfare.forEach((hz, idx) => {
      this.playTone(hz, hz, 0.22, 'triangle', 0.13, idx * 0.095);
    });
  }

  playCaught() {
    const notes = [392, 349.23, 311.13, 246.94];
    notes.forEach((hz, idx) => {
      this.playTone(hz, hz * 0.94, 0.24, 'sawtooth', 0.1, idx * 0.12);
    });
  }

  updateMusic(dt, mode, chaseIntensity) {
    if (this.muted || !this.ctx || mode !== 'playing') return;
    const tempo = chaseIntensity > 0.6 ? 0.145 : 0.2;
    this.musicTimer += dt;
    if (this.musicTimer < tempo) return;
    this.musicTimer -= tempo;

    // Playful D-major / pentatonic autumn banjo pluck pattern
    const banjoScale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 440.0, 369.99];
    const bassLine = [146.83, 146.83, 110.0, 146.83, 164.81, 146.83, 110.0, 146.83];
    const step = this.musicStep % 8;
    const freq = banjoScale[step] * (chaseIntensity > 0.6 ? 1.122 : 1.0);
    this.playTone(freq, freq * 0.99, 0.09, 'triangle', 0.036);
    if (step % 2 === 0) {
      this.playTone(bassLine[step], bassLine[step] * 0.98, 0.13, 'sine', 0.045);
    }
    this.musicStep++;
  }
}
