import { BellEventKey, CustomSoundMeta, SoundProfile } from '../shared/types';

class BellAudioEngine {
  private ctx: AudioContext | null = null;
  private activeAudioEl: HTMLAudioElement | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  stopAll(): void {
    if (this.activeAudioEl) {
      this.activeAudioEl.pause();
      this.activeAudioEl.currentTime = 0;
      this.activeAudioEl = null;
    }
  }

  async playBell(params: {
    eventKey: BellEventKey | 'manual_test';
    volume: number; // 0..100
    profile?: SoundProfile;
    customSounds?: CustomSoundMeta[];
  }): Promise<void> {
    const gainLevel = Math.min(1, Math.max(0, params.volume / 100));
    if (gainLevel <= 0.01) return;

    this.stopAll();

    // Check if custom uploaded audio exists for this event
    if (
      params.eventKey !== 'manual_test' &&
      params.profile?.bellType === 'custom' &&
      params.customSounds
    ) {
      const custom = params.customSounds.find(
        (c) => c.eventKey === params.eventKey && c.dataUrl
      );
      if (custom?.dataUrl) {
        try {
          const audio = new Audio(custom.dataUrl);
          audio.volume = gainLevel;
          this.activeAudioEl = audio;
          await audio.play();
          return;
        } catch {
          // Fallback to synthesized brass bell if autoplay blocked or corrupted
        }
      }
    }

    const bellType = params.profile?.bellType || 'classic_brass';
    this.playSynthesizedTone(bellType, gainLevel);
  }

  playSynthesizedTone(
    bellType: SoundProfile['bellType'],
    gainLevel: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (bellType === 'westminster_chime') {
      // Gentle 4-note school break chime
      const notes = [659.25, 587.33, 523.25, 392.0];
      notes.forEach((freq, idx) => {
        this.triggerChimeNote(ctx, freq, now + idx * 0.36, 1.35, gainLevel * 0.45);
      });
      return;
    }

    if (bellType === 'soft_tone') {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        this.triggerChimeNote(ctx, freq, now + idx * 0.25, 1.1, gainLevel * 0.4);
      });
      return;
    }

    if (bellType === 'double_school_bell') {
      this.triggerBrassBellStrike(ctx, now, 1.9, gainLevel * 0.65);
      this.triggerBrassBellStrike(ctx, now + 0.9, 2.2, gainLevel * 0.7);
      return;
    }

    // Default classic_brass: rich metallic resonance
    this.triggerBrassBellStrike(ctx, now, 2.5, gainLevel * 0.7);
  }

  private triggerBrassBellStrike(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    amplitude: number
  ): void {
    // Harmonic partials simulating cast bronze/brass school bell
    const partials = [
      { ratio: 1.0, amp: 1.0, decay: duration },
      { ratio: 2.0, amp: 0.65, decay: duration * 0.8 },
      { ratio: 2.4, amp: 0.45, decay: duration * 0.65 },
      { ratio: 3.0, amp: 0.35, decay: duration * 0.55 },
      { ratio: 4.2, amp: 0.22, decay: duration * 0.4 },
    ];
    const baseFreq = 698.46; // F5 resonant bell pitch

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.ratio, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.001, amplitude * p.amp * 0.35),
        startTime + 0.015
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + p.decay);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + p.decay + 0.05);
    });
  }

  private triggerChimeNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    amplitude: number
  ): void {
    const osc = ctx.createOscillator();
    const oscHarm = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    oscHarm.type = 'sine';
    oscHarm.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, amplitude * 0.5),
      startTime + 0.02
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    oscHarm.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    oscHarm.start(startTime);
    osc.stop(startTime + duration + 0.05);
    oscHarm.stop(startTime + duration + 0.05);
  }
}

export const bellAudio = new BellAudioEngine();
