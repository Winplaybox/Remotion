/**
 * Complete procedural Web Audio API sound & music engine:
 * - Dynamic speed-reactive Engine RPM + Turbo whine
 * - City-Pop / Synthwave music loop
 * - Full SFX: UI click, Lane Steer/Drift whoosh, Near-Miss doppler, Pickup chime,
 *   Milestone fanfare, Nitro Shockwave boom, and Collision impact crunch.
 */
export class RetroSynthAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;

  private muted = false;
  private paused = false;
  private masterVol = 0.85;
  private sfxVol = 0.8;
  private running = false;
  private stepIndex = 0;
  private timerId: number | null = null;
  private turboActive = false;

  private readonly bassNotes = [73.42, 73.42, 87.31, 73.42, 98.0, 98.0, 110.0, 82.41];
  private readonly leadNotes = [293.66, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66, 261.63];

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 2600;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.effectiveGain();

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Continuous low-level engine oscillator (muted when in menus/paused)
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 55;
      const engFilter = this.ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 320;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineOsc.connect(engFilter);
      engFilter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);
      this.engineOsc.start();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.updateGain();
  }

  public setPaused(pause: boolean): void {
    this.paused = pause;
    this.updateGain();
    if (pause) this.setEngineActive(false, 0, false);
  }

  public setVolumes(master: number, sfx: number): void {
    this.masterVol = Math.max(0, Math.min(1, master));
    this.sfxVol = Math.max(0, Math.min(1, sfx));
    this.updateGain();
  }

  public setTurbo(active: boolean): void {
    this.turboActive = active;
    if (this.filter && this.ctx) {
      this.filter.frequency.setTargetAtTime(active ? 5400 : 2400, this.ctx.currentTime, 0.08);
    }
  }

  public setEngineActive(active: boolean, kmh: number, turbo: boolean): void {
    if (!this.ctx || !this.engineOsc || !this.engineGain) return;
    const now = this.ctx.currentTime;
    if (!active || this.muted || this.paused) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }
    const targetFreq = 48 + Math.max(0, kmh - 140) * 0.42 + (turbo ? 35 : 0);
    this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
    this.engineGain.gain.setTargetAtTime((turbo ? 0.085 : 0.05) * this.sfxVol, now, 0.08);
  }

  public startMusic(): void {
    this.unlock();
    if (this.running) return;
    this.running = true;
    const tick = () => {
      if (!this.running) return;
      if (!this.paused && !this.muted && this.ctx && this.ctx.state === 'running') {
        this.playStep(this.stepIndex);
        this.stepIndex = (this.stepIndex + 1) % this.bassNotes.length;
      }
      const intervalMs = this.turboActive ? 135 : 175;
      this.timerId = window.setTimeout(tick, intervalMs);
    };
    tick();
  }

  public stopMusic(): void {
    this.running = false;
    this.setEngineActive(false, 0, false);
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public playUiClick(): void {
    if (!this.canPlaySfx()) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.04);
    gain.gain.setValueAtTime(0.08 * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playSteerWhoosh(): void {
    if (!this.canPlaySfx()) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.11);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.11);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14 * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);
    noise.start(now);
  }

  public playNearMiss(combo: number): void {
    if (!this.canPlaySfx()) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 460 + Math.min(combo, 8) * 55;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.14);

    gain.gain.setValueAtTime(0.18 * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playMilestone(): void {
    if (!this.canPlaySfx()) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.14 * this.sfxVol, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.2);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.22);
    });
  }

  public playPickup(): void {
    if (!this.canPlaySfx()) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.setValueAtTime(1046.5, now + 0.05);

    gain.gain.setValueAtTime(0.14 * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playShockwave(): void {
    if (!this.canPlaySfx()) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.35);

    gain.gain.setValueAtTime(0.22 * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playCrash(): void {
    if (!this.canPlaySfx()) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.32);

    gain.gain.setValueAtTime(0.28 * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.36);

    // Metallic crunch noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.22 * this.sfxVol, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(nGain);
    nGain.connect(this.masterGain!);
    noise.start(now);
  }

  private playStep(step: number): void {
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const bassFreq = this.bassNotes[step] ?? 73.42;

    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = 'sawtooth';
    bass.frequency.setValueAtTime(bassFreq, now);
    bassGain.gain.setValueAtTime(0.11, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    bass.connect(bassGain);
    bassGain.connect(this.filter!);
    bass.start(now);
    bass.stop(now + 0.15);

    if (step % 2 === 0) {
      const leadFreq = this.leadNotes[step] ?? 293.66;
      const lead = ctx.createOscillator();
      const leadGain = ctx.createGain();
      lead.type = 'square';
      lead.frequency.setValueAtTime(this.turboActive ? leadFreq * 2 : leadFreq, now);
      leadGain.gain.setValueAtTime(0.035, now);
      leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      lead.connect(leadGain);
      leadGain.connect(this.filter!);
      lead.start(now);
      lead.stop(now + 0.14);
    }
  }

  private canPlaySfx(): boolean {
    this.unlock();
    return Boolean(this.ctx && this.masterGain && !this.muted && !this.paused);
  }

  private effectiveGain(): number {
    return this.muted || this.paused ? 0 : 0.55 * this.masterVol;
  }

  private updateGain(): void {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.effectiveGain(), this.ctx.currentTime, 0.03);
    }
  }
}
