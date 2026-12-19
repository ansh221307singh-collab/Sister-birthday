/**
 * Procedural polyphonic "Happy Birthday — Dear Sister Aakansha" music-box & warm piano
 * synthesizer using the Web Audio API.
 * - Zero external audio URLs, zero 404s, instant 0 kB load.
 * - Includes real-time AnalyserNode FFT output for genuine bar visualization.
 */

interface NoteEvent {
  note: number; // MIDI note
  start: number; // beats
  dur: number; // beats
  vel?: number;
}

interface ChordEvent {
  notes: number[];
  start: number;
  dur: number;
}

const TEMPO_BPM = 104;
const BEAT = 60 / TEMPO_BPM; // ~0.577s per beat

// Heartfelt F-Major arrangement of "Happy Birthday to You" (24 beats = ~13.8s seamless loop)
const MELODY: NoteEvent[] = [
  // Phrase 1: Hap-py birth-day to you
  { note: 60, start: 0.0, dur: 0.72, vel: 0.75 }, // C4
  { note: 60, start: 0.75, dur: 0.25, vel: 0.62 }, // C4
  { note: 62, start: 1.0, dur: 1.0, vel: 0.82 }, // D4
  { note: 60, start: 2.0, dur: 1.0, vel: 0.8 }, // C4
  { note: 65, start: 3.0, dur: 1.0, vel: 0.92 }, // F4
  { note: 64, start: 4.0, dur: 1.9, vel: 0.85 }, // E4

  // Phrase 2: Hap-py birth-day to you
  { note: 60, start: 6.0, dur: 0.72, vel: 0.76 }, // C4
  { note: 60, start: 6.75, dur: 0.25, vel: 0.62 }, // C4
  { note: 62, start: 7.0, dur: 1.0, vel: 0.82 }, // D4
  { note: 60, start: 8.0, dur: 1.0, vel: 0.8 }, // C4
  { note: 67, start: 9.0, dur: 1.0, vel: 0.94 }, // G4
  { note: 65, start: 10.0, dur: 1.9, vel: 0.88 }, // F4

  // Phrase 3: Hap-py birth-day dear sis-ter
  { note: 60, start: 12.0, dur: 0.72, vel: 0.8 }, // C4
  { note: 60, start: 12.75, dur: 0.25, vel: 0.68 }, // C4
  { note: 72, start: 13.0, dur: 1.0, vel: 1.0 }, // C5
  { note: 69, start: 14.0, dur: 1.0, vel: 0.92 }, // A4
  { note: 65, start: 15.0, dur: 1.0, vel: 0.86 }, // F4
  { note: 64, start: 16.0, dur: 1.0, vel: 0.82 }, // E4
  { note: 62, start: 17.0, dur: 1.4, vel: 0.84 }, // D4

  // Phrase 4: Hap-py birth-day to you
  { note: 70, start: 18.0, dur: 0.72, vel: 0.92 }, // Bb4
  { note: 70, start: 18.75, dur: 0.25, vel: 0.72 }, // Bb4
  { note: 69, start: 19.0, dur: 1.0, vel: 0.95 }, // A4
  { note: 65, start: 20.0, dur: 1.0, vel: 0.88 }, // F4
  { note: 67, start: 21.0, dur: 1.0, vel: 0.9 }, // G4
  { note: 65, start: 22.0, dur: 2.4, vel: 0.96 }, // F4 warm hold
];

const CHORDS: ChordEvent[] = [
  { notes: [41, 53, 57, 60], start: 1.0, dur: 2.9 }, // Fmaj
  { notes: [48, 52, 55, 58], start: 4.0, dur: 2.9 }, // C7
  { notes: [48, 52, 55, 58], start: 7.0, dur: 2.9 }, // C7
  { notes: [41, 53, 57, 60], start: 10.0, dur: 2.9 }, // Fmaj
  { notes: [41, 53, 57, 63], start: 13.0, dur: 2.0 }, // F7
  { notes: [46, 53, 58, 62], start: 15.0, dur: 3.0 }, // Bbmaj
  { notes: [48, 53, 57, 60], start: 19.0, dur: 1.9 }, // F/C
  { notes: [48, 52, 55, 58], start: 21.0, dur: 1.0 }, // C7
  { notes: [41, 53, 57, 60, 64], start: 22.0, dur: 2.8 }, // Fmaj9 final bloom
];

const TOTAL_BEATS = 25.2;
const TOTAL_DURATION = TOTAL_BEATS * BEAT;

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class BirthdaySongPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private activeNodes: AudioNode[] = [];
  private loopTimer: number | null = null;
  private progressTimer: number | null = null;

  private _isPlaying = false;
  private _loop = true;
  private _volume = 0.65;
  private _muted = false;
  private _cycleStartTime = 0;
  private _listeners = new Set<() => void>();

  public subscribe(fn: () => void): () => void {
    this._listeners.add(fn);
    return () => {
      this._listeners.delete(fn);
    };
  }

  private emit() {
    this._listeners.forEach((fn) => fn());
  }

  public get isPlaying() {
    return this._isPlaying;
  }

  public get loop() {
    return this._loop;
  }

  public get volume() {
    return this._volume;
  }

  public get duration() {
    return TOTAL_DURATION;
  }

  public get progress(): number {
    if (!this._isPlaying || !this.ctx) return 0;
    const elapsed = Math.max(0, this.ctx.currentTime - this._cycleStartTime);
    return Math.min(1, (elapsed % TOTAL_DURATION) / TOTAL_DURATION);
  }

  public get currentTime(): number {
    return this.progress * TOTAL_DURATION;
  }

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 4;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this._muted ? 0 : this._volume * 0.36;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.82;
        this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

        comp.connect(this.masterGain);
        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setVolume(v: number) {
    this._volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx && !this._muted) {
      this.masterGain.gain.setTargetAtTime(this._volume * 0.36, this.ctx.currentTime, 0.04);
    }
    this.emit();
  }

  public setMuted(m: boolean) {
    this._muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : this._volume * 0.36, this.ctx.currentTime, 0.04);
    }
    this.emit();
  }

  public toggleLoop() {
    this._loop = !this._loop;
    this.emit();
  }

  public getLevels(barCount = 24): number[] {
    if (!this._isPlaying || !this.analyser || !this.freqData) {
      return Array(barCount).fill(0.14);
    }
    this.analyser.getByteFrequencyData(this.freqData);
    const out: number[] = [];
    for (let i = 0; i < barCount; i++) {
      const idx = Math.floor((i / barCount) * this.freqData.length * 0.72);
      const val = (this.freqData[idx] || 0) / 255;
      out.push(0.12 + val * 0.88);
    }
    return out;
  }

  private scheduleCycle() {
    const ctx = this.ctx;
    const dest = this.masterGain;
    if (!ctx || !dest) return;

    const base = ctx.currentTime + 0.06;
    this._cycleStartTime = base;

    // 1. Warm sustained chords + bass note
    CHORDS.forEach((ch) => {
      const t0 = base + ch.start * BEAT;
      const dur = ch.dur * BEAT;

      ch.notes.forEach((midi, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(midiToFreq(midi), t0);

        filter.type = 'lowpass';
        filter.frequency.value = idx === 0 ? 520 : 1200;

        const peak = idx === 0 ? 0.16 : 0.065;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(peak, t0 + 0.09);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.35);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(t0);
        osc.stop(t0 + dur + 0.4);
        this.activeNodes.push(osc);
      });
    });

    // 2. Expressive music-box / celesta melody with delicate upper bell shimmer
    MELODY.forEach((n) => {
      const t0 = base + n.start * BEAT;
      const dur = n.dur * BEAT;
      const freq = midiToFreq(n.note);
      const vel = n.vel ?? 0.85;

      // Fundamental warm tone
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.28 * vel, t0 + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.52);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(t0);
      osc.stop(t0 + dur + 0.58);
      this.activeNodes.push(osc);

      // Octave sparkle chime (subtle music-box character)
      const bell = ctx.createOscillator();
      const bellGain = ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * 2, t0);

      bellGain.gain.setValueAtTime(0.0001, t0);
      bellGain.gain.linearRampToValueAtTime(0.065 * vel, t0 + 0.014);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(0.85, dur + 0.25));

      bell.connect(bellGain);
      bellGain.connect(dest);
      bell.start(t0);
      bell.stop(t0 + Math.min(0.9, dur + 0.3));
      this.activeNodes.push(bell);
    });

    if (this.loopTimer) clearTimeout(this.loopTimer);
    this.loopTimer = window.setTimeout(() => {
      this.activeNodes = [];
      if (!this._isPlaying) return;
      if (this._loop) {
        this.scheduleCycle();
      } else {
        this.stop();
      }
    }, Math.round(TOTAL_DURATION * 1000) + 80);
  }

  public play() {
    if (this._isPlaying) return;
    const ctx = this.ensureGraph();
    if (!ctx) return;

    this._isPlaying = true;
    this.scheduleCycle();
    if (this.progressTimer) clearInterval(this.progressTimer);
    this.progressTimer = window.setInterval(() => this.emit(), 120);
    this.emit();
  }

  public stop() {
    this._isPlaying = false;
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.progressTimer) {
      clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
    this.activeNodes.forEach((node) => {
      try {
        (node as OscillatorNode).stop();
        node.disconnect();
      } catch {
        // node already stopped
      }
    });
    this.activeNodes = [];
    this.emit();
  }

  public toggle() {
    if (this._isPlaying) this.stop();
    else this.play();
  }
}

export const birthdaySong = new BirthdaySongPlayer();
