// Zero-dependency Web Audio synthesizer evoking warm acoustic Tanpura / temple drone & soft chimes per culture.
export class CeremonialAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscNodes: OscillatorNode[] = [];
  private filterNode: BiquadFilterNode | null = null;
  private playing = false;
  private baseHz = 130.81; // C3
  private intervals: number[] = [1, 1.5, 2, 2.5];

  public configure(baseHz: number, intervals: number[]): void {
    this.baseHz = baseHz;
    this.intervals = intervals;
    if (this.ctx && this.oscNodes.length > 0) {
      const now = this.ctx.currentTime;
      this.oscNodes.forEach((osc, i) => {
        const ratio = this.intervals[i % this.intervals.length] ?? 1;
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(40, this.baseHz * ratio),
          now + 0.85,
        );
      });
    }
  }

  private ensureInit(): void {
    if (this.ctx) return;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    this.ctx = new AudioCtor();

    this.filterNode = this.ctx.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.setValueAtTime(420, this.ctx.currentTime);
    this.filterNode.Q.setValueAtTime(1.2, this.ctx.currentTime);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

    this.filterNode.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Subtle slow breathing LFO on filter cutoff (evokes acoustic resonance)
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(140, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(this.filterNode.frequency);
    lfo.start();

    this.oscNodes = this.intervals.slice(0, 4).map((ratio, idx) => {
      const osc = this.ctx!.createOscillator();
      const voiceGain = this.ctx!.createGain();
      osc.type = idx === 0 ? 'triangle' : idx === 1 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(this.baseHz * ratio, this.ctx!.currentTime);
      osc.detune.setValueAtTime((idx - 1.5) * 3.5, this.ctx!.currentTime);
      voiceGain.gain.setValueAtTime(idx === 0 ? 0.24 : 0.11, this.ctx!.currentTime);
      osc.connect(voiceGain);
      voiceGain.connect(this.filterNode!);
      osc.start();
      return osc;
    });
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public start(): boolean {
    this.ensureInit();
    if (!this.ctx || !this.masterGain) return false;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.playing = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.14, now + 1.1);
    return true;
  }

  public stop(): boolean {
    if (!this.ctx || !this.masterGain) {
      this.playing = false;
      return false;
    }
    this.playing = false;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    return false;
  }

  public toggle(): boolean {
    return this.playing ? this.stop() : this.start();
  }

  public playChime(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.baseHz * 4, now);
    osc.frequency.exponentialRampToValueAtTime(this.baseHz * 3.98, now + 1.6);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.1, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    osc.connect(env);
    env.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.85);
  }
}

export const sharedAudioEngine = new CeremonialAudioEngine();
