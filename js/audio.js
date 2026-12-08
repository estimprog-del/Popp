// ============================================================
// Popp! · Audio 100 % procedural (Web Audio API)
// Sintetizador de SFX + secuenciador chiptune/synth.
// No se carga ningún archivo externo.
// ============================================================

const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Progresión: Am · F · C · G (4 compases)
const PROGRESSION = [
  { bass: 45, chord: [69, 72, 76] }, // A2 · A4 C5 E5
  { bass: 41, chord: [65, 69, 72] }, // F2 · F4 A4 C5
  { bass: 48, chord: [67, 72, 76] }, // C3 · G4 C5 E5
  { bass: 43, chord: [67, 71, 74] }, // G2 · G4 B4 D5
];

const LEAD_PATTERN = [
  0, null, 1, 2, null, 1, 0, null,
  2, null, 1, 0, null, 2, 1, null,
];

const BASS_PATTERN = [0, null, 0, null, 1, null, 0, null, 0, null, 2, null, 1, null, 0, null];

export class AudioEngine {
  constructor(settings = {}) {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.musicVol = clamp01((settings.musicVol ?? 60) / 100);
    this.sfxVol = clamp01((settings.sfxVol ?? 80) / 100);
    this.muted = Boolean(settings.muted);

    this.musicOn = false;
    this.musicTimer = null;
    this.step = 0;
    this.nextTime = 0;
    this.intensity = 0;
  }

  /** Crea el contexto en el primer gesto del usuario (requisito del navegador). */
  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVol * 0.32;
      this.musicGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVol * 0.6;
      this.sfxGain.connect(this.master);

      this.noiseBuffer = this._makeNoise();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return true;
  }

  _makeNoise() {
    const len = Math.floor(this.ctx.sampleRate * 0.6);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  // ---------- Volumen / silencio ----------
  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02);
    }
  }

  setMusicVolume(v01) {
    this.musicVol = clamp01(v01);
    if (this.musicGain) this.musicGain.gain.setTargetAtTime(this.musicVol * 0.32, this.ctx.currentTime, 0.03);
  }

  setSfxVolume(v01) {
    this.sfxVol = clamp01(v01);
    if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.6, this.ctx.currentTime, 0.03);
  }

  // ---------- Música ----------
  startMusic() {
    if (!this.ensure() || this.musicOn) return;
    this.musicOn = true;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.musicTimer = setInterval(() => this._schedule(), 25);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  setIntensity(n) {
    this.intensity = Math.max(0, Math.min(2, n));
  }

  get tempo() {
    return 104 + this.intensity * 12;
  }

  _schedule() {
    if (!this.musicOn || !this.ctx) return;
    const stepDur = 60 / this.tempo / 4;
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      this._playStep(this.step, this.nextTime);
      this.nextTime += stepDur;
      this.step = (this.step + 1) % 64;
    }
  }

  _playStep(step, time) {
    const bar = Math.floor(step / 16) % 4;
    const pos = step % 16;
    const { bass, chord } = PROGRESSION[bar];

    // Bajo
    const bassOffset = BASS_PATTERN[pos];
    if (bassOffset !== null) {
      this._tone('triangle', midiToFreq(bass + (bassOffset === 2 ? 12 : 0)), time, 0.16, 0.16, this.musicGain);
    }

    // Arpegio principal
    const lead = LEAD_PATTERN[pos];
    if (lead !== null) {
      const octave = bar % 2 === 0 ? 0 : 12;
      this._tone('square', midiToFreq(chord[lead] + octave), time, 0.11, 0.045, this.musicGain);
    }

    // Batería
    if (pos === 0 || pos === 8 || pos === 10) this._kick(time);
    if (pos === 4 || pos === 12) this._snare(time);
    if (pos % 2 === 0) this._hat(time, pos % 4 === 0 ? 0.035 : 0.018);
  }

  _kick(time) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.12);
    g.gain.setValueAtTime(0.35, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
    osc.connect(g).connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.18);
  }

  _snare(time) {
    this._noise(time, 0.1, 0.13, 'bandpass', 1800, this.musicGain);
  }

  _hat(time, vol) {
    this._noise(time, 0.035, vol, 'highpass', 7000, this.musicGain);
  }

  // ---------- SFX ----------
  playSfx(name, opts = {}) {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime + 0.005;
    switch (name) {
      case 'shoot':
        this._tone('square', 940, t, 0.07, 0.10, this.sfxGain, 320);
        this._noise(t, 0.05, 0.05, 'highpass', 3000, this.sfxGain);
        break;
      case 'laser':
        this._tone('sawtooth', 1500, t, 0.06, 0.06, this.sfxGain, 500);
        break;
      case 'pop': {
        const size = opts.size ?? 1;
        const base = [1400, 1050, 760, 520][size] || 900;
        this._tone('triangle', base, t, 0.12, 0.16, this.sfxGain, base * 0.38);
        this._noise(t, 0.09, 0.09, 'highpass', 900 + size * 300, this.sfxGain);
        break;
      }
      case 'bounce':
        this._tone('sine', 220, t, 0.05, 0.05, this.sfxGain, 140);
        break;
      case 'powerup':
        this._tone('square', 660, t, 0.08, 0.09, this.sfxGain);
        this._tone('square', 880, t + 0.07, 0.08, 0.09, this.sfxGain);
        this._tone('square', 1100, t + 0.14, 0.1, 0.09, this.sfxGain);
        break;
      case 'coin':
        this._tone('square', 1046, t, 0.06, 0.08, this.sfxGain);
        this._tone('square', 1568, t + 0.06, 0.12, 0.08, this.sfxGain);
        break;
      case 'oneup':
        [523, 659, 784, 1047].forEach((f, i) => this._tone('square', f, t + i * 0.08, 0.12, 0.09, this.sfxGain));
        break;
      case 'shield':
        this._tone('triangle', 300, t, 0.25, 0.1, this.sfxGain, 900);
        break;
      case 'hurt':
        this._tone('sawtooth', 240, t, 0.45, 0.2, this.sfxGain, 50);
        this._noise(t, 0.35, 0.14, 'lowpass', 900, this.sfxGain);
        break;
      case 'break':
        this._noise(t, 0.16, 0.12, 'bandpass', 700, this.sfxGain);
        this._tone('square', 160, t, 0.12, 0.06, this.sfxGain, 70);
        break;
      case 'levelclear': {
        const seq = [523, 659, 784, 1047, 784, 1047, 1319];
        seq.forEach((f, i) => this._tone('square', f, t + i * 0.11, 0.16, 0.08, this.sfxGain));
        break;
      }
      case 'gameover': {
        const seq = [392, 349, 311, 262, 196];
        seq.forEach((f, i) => this._tone('triangle', f, t + i * 0.18, 0.28, 0.14, this.sfxGain));
        break;
      }
      case 'freeze':
        [1200, 900, 600, 300].forEach((f, i) => this._tone('sine', f, t + i * 0.09, 0.22, 0.07, this.sfxGain));
        break;
      case 'explosion':
        this._noise(t, 0.3, 0.16, 'lowpass', 1200, this.sfxGain);
        this._tone('triangle', 180, t, 0.28, 0.12, this.sfxGain, 60);
        break;
      default:
        break;
    }
  }

  // ---------- Primitivas ----------
  _tone(type, freq, time, dur, vol, dest, freqEnd = null) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), time + dur);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(g).connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  _noise(time, dur, vol, filterType, freq, dest) {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(filter).connect(g).connect(dest);
    src.start(time);
    src.stop(time + dur + 0.02);
  }
}

function clamp01(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(0, n));
}
