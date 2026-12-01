// Sunpetal Acres — all sound is synthesized live with WebAudio.
// No audio files, no network: soft plips for planting, a splash for
// watering, a chime for harvest, and a gentle music loop.
export class GardenAudio {
  constructor() {
    this.context = null;
    this.musicTimer = null;
    this.muted = false;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.context) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.context = new AC();
    }
    if (this.context.state === 'suspended') void this.context.resume();
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stopMusic();
    else this.startMusic();
  }

  // One short oscillator blip: frequency, length, wave shape, volume.
  tone(freq, seconds, type, volume, when = 0) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  // A little filtered noise burst, for the watering splash.
  splash() {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime;
    const len = Math.floor(this.context.sampleRate * 0.25);
    const buffer = this.context.createBuffer(1, len, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.context.createBufferSource();
    src.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.25, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
    src.connect(filter).connect(gain).connect(this.context.destination);
    src.start(t0);
  }

  plant() { this.tone(520, 0.12, 'sine', 0.18); this.tone(780, 0.14, 'sine', 0.12, 0.06); }
  water() { this.splash(); this.tone(300, 0.2, 'sine', 0.08); }
  harvest() { this.tone(880, 0.15, 'triangle', 0.16); this.tone(1174, 0.2, 'triangle', 0.14, 0.08); }
  coin() { this.tone(1320, 0.1, 'square', 0.06); this.tone(1760, 0.18, 'square', 0.05, 0.07); }
  error() { this.tone(180, 0.16, 'sawtooth', 0.07); }
  newDay() { this.tone(392, 0.2, 'sine', 0.12); this.tone(523, 0.25, 'sine', 0.12, 0.1); }

  // A slow, sunny arpeggio: C major pentatonic, one soft note a beat.
  startMusic() {
    if (!this.context || this.muted || this.musicTimer !== null) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1];
    this.musicTimer = window.setInterval(() => {
      const note = scale[pattern[this.musicStep % pattern.length]];
      this.tone(note, 0.9, 'sine', 0.045);
      if (this.musicStep % 8 === 0) this.tone(note / 2, 1.6, 'triangle', 0.03);
      this.musicStep += 1;
    }, 620);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
