/**
 * Optional procedural Web Audio ambient soundscape (strictly OFF by default).
 * Uses gentle filtered breeze and soft chime/hearth harmonics without relying on
 * unverified external audio files.
 */
export class AudioController {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this.masterGain = null;
    this.noiseSource = null;
    this.filter = null;
    this.chimeTimer = null;
    this.currentSection = 'arrival';
    this.currentTime = 'day';
  }

  toggle() {
    if (this.enabled) {
      this.disable();
    } else {
      this.enable();
    }
    return this.enabled;
  }

  enable() {
    if (this.enabled) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      // Soft mountain breeze (filtered pink-ish noise)
      const bufferSize = this.ctx.sampleRate * 3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
      }

      this.noiseSource = this.ctx.createBufferSource();
      this.noiseSource.buffer = noiseBuffer;
      this.noiseSource.loop = true;

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 380;

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.value = 0.26;

      this.noiseSource.connect(this.filter);
      this.filter.connect(noiseGain);
      noiseGain.connect(this.masterGain);
      this.noiseSource.start();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.enabled = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.45, now, 0.4);
    this._scheduleAmbientNote();
  }

  disable() {
    this.enabled = false;
    if (this.chimeTimer) {
      clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.2);
    }
  }

  setContext(sectionId, timeMode) {
    this.currentSection = sectionId;
    this.currentTime = timeMode;
    if (!this.ctx || !this.filter) return;
    const freq = sectionId === 'inside' ? 220 : timeMode === 'evening' ? 300 : 420;
    this.filter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.5);
  }

  playSoftBell(freq = 528) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.5);
  }

  _scheduleAmbientNote() {
    if (!this.enabled) return;
    const notes = this.currentTime === 'evening' ? [392, 440, 523.25] : [440, 523.25, 587.33, 659.25];
    const pick = notes[Math.floor(Math.random() * notes.length)];
    this.playSoftBell(pick);
    this.chimeTimer = setTimeout(() => this._scheduleAmbientNote(), 7000 + Math.random() * 5000);
  }
}
