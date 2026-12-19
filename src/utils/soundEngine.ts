/**
 * Procedural Web Audio synthesizer for luxury subtle birthday sound effects.
 * Zero external audio files required; unlocked exclusively on user gesture.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Soft crystalline harp chime on entrance / button tap */
  playChime(baseFreq = 523.25) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 2];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.055 / (idx + 1), now + idx * 0.065 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 1.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 1.4);
    });
  }

  /** Warm silky whoosh for curtain or prescription paper transitions */
  playCurtainSweep() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.85;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.42);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.82);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.86);
  }

  /** Soft breath puff + twinkling sparkles when extinguishing birthday candles */
  playCandleBlow() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Gentle air puff
    const bufferSize = ctx.sampleRate * 0.65;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
    }
    const puff = ctx.createBufferSource();
    puff.buffer = buffer;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(920, now);
    lowpass.frequency.exponentialRampToValueAtTime(180, now + 0.6);

    const puffGain = ctx.createGain();
    puffGain.gain.setValueAtTime(0.001, now);
    puffGain.gain.linearRampToValueAtTime(0.11, now + 0.08);
    puffGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.64);

    puff.connect(lowpass);
    lowpass.connect(puffGain);
    puffGain.connect(ctx.destination);
    puff.start(now);
    puff.stop(now + 0.65);

    // Follow with warm celebratory chord
    setTimeout(() => this.playCelebrationChord(), 380);
  }

  /** Warm cinematic major-9th celebration chord bloom */
  playCelebrationChord() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);

      gain.gain.setValueAtTime(0.0001, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.032, now + i * 0.05 + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 2.6);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 2.7);
    });
  }

  /** Soft firework pop & sparkle crackle */
  playFireworkBurst() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);

    // High crystalline crackle
    const bufferSize = ctx.sampleRate * 0.42;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() > 0.85 ? (Math.random() * 2 - 1) * (1 - i / bufferSize) : 0;
    }
    const crackle = ctx.createBufferSource();
    crackle.buffer = buffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2400;

    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.045, now + 0.04);
    cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    crackle.connect(hp);
    hp.connect(cGain);
    cGain.connect(ctx.destination);
    crackle.start(now + 0.04);
    crackle.stop(now + 0.46);
  }

  /** Delicate music-box grand finale reveal arpeggio */
  playGrandFinale() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const melody = [392.0, 493.88, 587.33, 659.25, 783.99, 987.77, 1174.66];
    melody.forEach((freq, i) => {
      const t = now + i * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.048, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 2.3);
    });
    setTimeout(() => this.playFireworkBurst(), 240);
    setTimeout(() => this.playFireworkBurst(), 760);
    setTimeout(() => this.playCelebrationChord(), 520);
  }

  /** Soft playful descending two-note nudge when first gift click is playfully denied */
  playGentleDeny() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392.0, 311.13].forEach((freq, i) => {
      const t = now + i * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }
}

export const soundEngine = new SoundEngine();
