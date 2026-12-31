// Procedural Web Audio API sound engine (zero external audio dependencies)
import { SceneId } from '../game/types';

class DetectiveAudio {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private rainNode: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private musicGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private rainStarted = false;
  private musicStarted = false;
  private currentScene: SceneId = 1;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private targetRainVolume(): number {
    // Louder on exterior / rain-window scenes (1, 2, 8); attenuated indoors (3, 4, 5, 6, 7)
    if (this.currentScene === 1 || this.currentScene === 8) return 0.06;
    if (this.currentScene === 2) return 0.045;
    return 0.018;
  }

  private targetRainFreq(): number {
    if (this.currentScene === 1 || this.currentScene === 8) return 1180;
    if (this.currentScene === 2) return 940;
    return 520;
  }

  public setSceneAmbience(scene: SceneId): void {
    this.currentScene = scene;
    if (!this.ctx || !this.rainGain || !this.rainFilter) return;
    const targetVol = this.muted ? 0 : this.targetRainVolume();
    this.rainGain.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.45);
    this.rainFilter.frequency.setTargetAtTime(this.targetRainFreq(), this.ctx.currentTime, 0.45);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.ctx) return;
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(muted ? 0 : this.targetRainVolume(), this.ctx.currentTime, 0.14);
    }
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(muted ? 0 : 0.16, this.ctx.currentTime, 0.18);
    }
  }

  public unlockAndStartRain(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.rainStarted) {
      this.rainStarted = true;

      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      // Soft pink noise simulating steady Bogota rain
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.18) * 0.28;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = this.targetRainFreq();
      filter.Q.value = 0.48;

      const gain = ctx.createGain();
      gain.gain.value = this.muted ? 0 : this.targetRainVolume();

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.rainNode = source;
      this.rainFilter = filter;
      this.rainGain = gain;
    }

    this.startSuspenseMusic();
  }

  private startSuspenseMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.musicStarted) return;
    this.musicStarted = true;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.16;
    master.connect(ctx.destination);
    this.musicGain = master;

    const bassRoots = [73.42, 58.27, 49.0, 55.0]; // Dm, Bb, Gm, A7
    const melodyPattern: (number | null)[] = [
      293.66, null, 349.23, null, 440.0, null, 466.16, 440.0,
      349.23, null, 293.66, null, 233.08, null, 293.66, null,
      293.66, null, 392.0, null, 440.0, 392.0, 349.23, null,
      329.63, null, 277.18, null, 220.0, null, null, null,
    ];

    const stepMs = 420;

    const playTick = () => {
      if (!this.ctx || !this.musicGain || this.muted || this.ctx.state !== 'running') {
        this.musicStep = (this.musicStep + 1) % melodyPattern.length;
        return;
      }

      const now = this.ctx.currentTime;
      const step = this.musicStep;

      if (step % 8 === 0) {
        const barIdx = Math.floor(step / 8) % bassRoots.length;
        const freq = bassRoots[barIdx];

        [1, 1.498].forEach((mult, idx) => {
          const osc = this.ctx!.createOscillator();
          const filter = this.ctx!.createBiquadFilter();
          const g = this.ctx!.createGain();

          osc.type = idx === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq * mult, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(240, now);
          filter.frequency.linearRampToValueAtTime(340, now + 1.4);
          filter.frequency.linearRampToValueAtTime(210, now + 3.2);

          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.08, now + 0.55);
          g.gain.exponentialRampToValueAtTime(0.001, now + 3.35);

          osc.connect(filter);
          filter.connect(g);
          g.connect(this.musicGain!);
          osc.start(now);
          osc.stop(now + 3.4);
        });
      }

      if (step % 2 === 0) {
        const tickOsc = this.ctx.createOscillator();
        const tickGain = this.ctx.createGain();
        tickOsc.type = 'sine';
        tickOsc.frequency.setValueAtTime(step % 4 === 0 ? 920 : 740, now);
        tickOsc.frequency.exponentialRampToValueAtTime(180, now + 0.025);
        tickGain.gain.setValueAtTime(step % 4 === 0 ? 0.03 : 0.016, now);
        tickGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.03);
        tickOsc.connect(tickGain);
        tickGain.connect(this.musicGain);
        tickOsc.start(now);
        tickOsc.stop(now + 0.035);
      }

      const note = melodyPattern[step];
      if (note !== null) {
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(note * 2, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1250, now);
        filter.frequency.exponentialRampToValueAtTime(380, now + 1.1);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.15, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 1.25);

        const overGain = this.ctx.createGain();
        overGain.gain.value = 0.04;

        osc.connect(filter);
        overtone.connect(overGain);
        overGain.connect(filter);
        filter.connect(g);
        g.connect(this.musicGain);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 1.3);
        overtone.stop(now + 1.3);
      }

      this.musicStep = (this.musicStep + 1) % melodyPattern.length;
    };

    playTick();
    this.musicTimer = window.setInterval(playTick, stepMs);
  }

  public playClick(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.055);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playKeypadClick(digit?: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Crisp metallic safe button click + subtle tone pitch shift per digit
    const baseFreq = 520 + (typeof digit === 'number' ? digit * 38 : 160);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.045);

    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 1400;
    filt.Q.value = 1.6;

    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playPencilWrite(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Three short graphite scratching bursts mimicking writing digits in notebook
    [0, 0.14, 0.28].forEach((offset, idx) => {
      const t = now + offset;
      const len = Math.floor(ctx.sampleRate * 0.11);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.25;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2600 + idx * 350;
      filter.Q.value = 1.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t);
    });
  }

  public playPaper(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const length = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = Math.sin((i / length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.36;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1400;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  public playBarBell(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Gentle vintage shop-door brass chime when entering El bar clandestino
    const now = ctx.currentTime;
    [1318.5, 1760].forEach((freq, i) => {
      const t = now + i * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  public playMagnifierFind(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const t = now + idx * 0.1;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  public playFootsteps(steps = 4): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    for (let i = 0; i < steps; i++) {
      const t = now + i * 0.24;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 115 : 102, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.09);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);

      const len = Math.floor(ctx.sampleRate * 0.06);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let j = 0; j < len; j++) {
        d[j] = (Math.random() * 2 - 1) * (1 - j / len);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 900 + i * 80;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.06, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      noise.connect(filt);
      filt.connect(ng);
      ng.connect(ctx.destination);
      noise.start(t);
    }
  }

  public playAlarm(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [460, 310, 460, 310];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1100;

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.155);
    });
  }

  public playSuccess(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playSafeOpen(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Heavy turning bolts ratchet + metallic clunk
    [0, 0.11, 0.24].forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const cg = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(160 - idx * 28, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.13);
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 380;
      cg.gain.setValueAtTime(0.14, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(filt);
      filt.connect(cg);
      cg.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });

    setTimeout(() => this.playSuccess(), 320);
  }

  public playBriefcaseOpen(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Double brass latch click-clack before golden chord
    [0, 0.11].forEach((offset, idx) => {
      const t = now + offset;
      const latch = ctx.createOscillator();
      const lg = ctx.createGain();
      latch.type = 'triangle';
      latch.frequency.setValueAtTime(idx === 0 ? 760 : 540, t);
      latch.frequency.exponentialRampToValueAtTime(190, t + 0.05);
      lg.gain.setValueAtTime(0.16, t);
      lg.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      latch.connect(lg);
      lg.connect(ctx.destination);
      latch.start(t);
      latch.stop(t + 0.07);
    });

    // Golden victory arpeggio
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    chord.forEach((freq, idx) => {
      const t = now + 0.18 + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.88);
    });
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicStarted = false;
    this.musicStep = 0;

    if (this.rainNode) {
      try {
        this.rainNode.stop();
      } catch {
        // already stopped
      }
      this.rainNode = null;
    }
    this.rainStarted = false;
  }
}

export const audio = new DetectiveAudio();
