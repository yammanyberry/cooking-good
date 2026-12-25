class CookingAudio {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.08, delay = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playAddIngredient(): void {
    this.tone(440, 0.09, 'triangle', 0.07, 0);
    this.tone(587.33, 0.08, 'triangle', 0.05, 0.04);
  }

  playError(): void {
    this.tone(210, 0.14, 'sawtooth', 0.04, 0);
    this.tone(175, 0.18, 'sawtooth', 0.04, 0.08);
  }

  playStartCook(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Soft sizzling noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.35;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.value = 0.08;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  playReadyBell(): void {
    this.tone(1046.5, 0.26, 'sine', 0.09, 0);
    this.tone(1567.98, 0.32, 'sine', 0.06, 0.06);
  }

  playPlate(): void {
    this.tone(659.25, 0.12, 'triangle', 0.07, 0);
    this.tone(783.99, 0.14, 'triangle', 0.06, 0.05);
  }

  playServe(): void {
    this.tone(523.25, 0.12, 'triangle', 0.09, 0);
    this.tone(659.25, 0.12, 'triangle', 0.09, 0.06);
    this.tone(783.99, 0.14, 'triangle', 0.09, 0.12);
    this.tone(1046.5, 0.28, 'triangle', 0.1, 0.18);
  }

  playCustomerLeave(): void {
    this.tone(300, 0.14, 'sawtooth', 0.045, 0);
    this.tone(240, 0.2, 'sawtooth', 0.045, 0.11);
  }

  playUpgrade(): void {
    this.tone(587.33, 0.12, 'triangle', 0.08, 0);
    this.tone(783.99, 0.12, 'triangle', 0.08, 0.07);
    this.tone(987.77, 0.24, 'triangle', 0.09, 0.14);
  }

  playDayComplete(): void {
    this.tone(523.25, 0.16, 'triangle', 0.08, 0);
    this.tone(659.25, 0.16, 'triangle', 0.08, 0.1);
    this.tone(783.99, 0.16, 'triangle', 0.08, 0.2);
    this.tone(1046.5, 0.4, 'triangle', 0.1, 0.3);
  }
}

export const cookingAudio = new CookingAudio();
