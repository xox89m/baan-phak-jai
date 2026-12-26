import type { CharacterId } from '../types';

export type CharacterSoundActivity = 'walk' | 'fly' | 'trick' | 'petting';

export const CHAR_SFX_STORAGE_KEY = 'baan-phak-jai-char-sfx';

/**
 * Independent Web Audio API companion SFX synthesizer for Baan Phak Jai.
 * - Completely decoupled from background music / YouTube player
 * - Auto-unlocks AudioContext on the user's first pointer/key interaction
 * - Gentle, warm, non-intrusive volumes so sounds layer peacefully with Lofi or silence
 */
class CharacterAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private unlockBound = false;
  private lastPlayedAt: Record<string, number> = {};

  constructor() {
    this.enabled = this.loadSavedEnabled();
    this.bindAutoUnlock();
  }

  private loadSavedEnabled(): boolean {
    if (typeof window === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem(CHAR_SFX_STORAGE_KEY);
      if (saved === 'off' || saved === 'false') return false;
      if (saved === 'on' || saved === 'true') return true;
    } catch {
      // ignore storage errors
    }
    return true;
  }

  private bindAutoUnlock(): void {
    if (typeof window === 'undefined' || this.unlockBound) return;
    this.unlockBound = true;

    const unlock = () => {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      if (ctx && ctx.state === 'running') {
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
        window.removeEventListener('touchstart', unlock);
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(CHAR_SFX_STORAGE_KEY, next ? 'on' : 'off');
      } catch {
        // ignore storage errors
      }
    }
    if (next) {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.5);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        // Soft warm pink-tinted noise
        prev = prev * 0.84 + white * 0.16;
        data[i] = prev * 2.2;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public play(
    characterId: CharacterId,
    activity: CharacterSoundActivity,
    options?: { force?: boolean }
  ): void {
    if (!this.enabled) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const force = options?.force ?? false;
    if (ctx.state === 'suspended') {
      if (force) {
        void ctx.resume().catch(() => {});
      } else {
        // Don't queue autonomous SFX while AudioContext is still locked before first user gesture
        return;
      }
    }

    const nowMs = Date.now();
    const key = `${characterId}:${activity}`;
    const cooldownMs = force
      ? 240
      : activity === 'walk' || activity === 'fly'
        ? 4200
        : 2800;

    const last = this.lastPlayedAt[key] ?? 0;
    if (nowMs - last < cooldownMs) return;
    this.lastPlayedAt[key] = nowMs;

    const t = ctx.currentTime + 0.01;

    switch (characterId) {
      case 'dog':
        if (activity === 'walk') this.playDogWalk(ctx, t);
        else if (activity === 'trick') this.playDogBark(ctx, t);
        else if (activity === 'petting') this.playDogPetting(ctx, t);
        break;
      case 'bird':
        if (activity === 'fly') this.playBirdFly(ctx, t);
        else if (activity === 'walk') this.playBirdHop(ctx, t);
        else if (activity === 'trick') this.playBirdChirp(ctx, t);
        else if (activity === 'petting') this.playBirdPetting(ctx, t);
        break;
      case 'hamster':
        if (activity === 'walk') this.playHamsterWalk(ctx, t);
        else if (activity === 'trick') this.playHamsterNibble(ctx, t);
        else if (activity === 'petting') this.playHamsterPetting(ctx, t);
        break;
      case 'cloud':
        if (activity === 'walk' || activity === 'fly') this.playCloudDrift(ctx, t);
        else if (activity === 'trick') this.playCloudSparkle(ctx, t);
        else if (activity === 'petting') this.playCloudPetting(ctx, t);
        break;
    }
  }

  /* ============================================================================
     DOG (น้องหมา): soft paw footsteps, warm cute bark, affectionate happy purr
     ============================================================================ */

  private playDogWalk(ctx: AudioContext, t: number): void {
    const steps = 4;
    for (let i = 0; i < steps; i += 1) {
      const start = t + i * 0.19;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      const baseFreq = i % 2 === 0 ? 158 : 176;
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.exponentialRampToValueAtTime(72, start + 0.075);

      filter.type = 'lowpass';
      filter.frequency.value = 340;

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.085);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.095);
    }
  }

  private playDogBark(ctx: AudioContext, t: number): void {
    // 2 warm adorable small-dog barks ("บ๊อก! โฮ่ง!")
    const barks = [
      { offset: 0, startF: 360, peakF: 610, endF: 255, dur: 0.14, vol: 0.095 },
      { offset: 0.21, startF: 400, peakF: 685, endF: 280, dur: 0.16, vol: 0.105 },
    ];

    barks.forEach((b) => {
      const start = t + b.offset;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(b.startF, start);
      osc.frequency.exponentialRampToValueAtTime(b.peakF, start + 0.042);
      osc.frequency.exponentialRampToValueAtTime(b.endF, start + b.dur);

      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(b.startF * 1.5, start);
      harmonic.frequency.exponentialRampToValueAtTime(b.peakF * 1.45, start + 0.042);
      harmonic.frequency.exponentialRampToValueAtTime(b.endF * 1.3, start + b.dur);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(920, start);
      filter.Q.value = 1.4;

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(b.vol, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + b.dur + 0.02);

      const hGain = ctx.createGain();
      hGain.gain.value = 0.35;

      osc.connect(filter);
      harmonic.connect(hGain);
      hGain.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      harmonic.start(start);
      osc.stop(start + b.dur + 0.03);
      harmonic.stop(start + b.dur + 0.03);
    });
  }

  private playDogPetting(ctx: AudioContext, t: number): void {
    // Soft affectionate happy whimper/purr
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(310, t);
    osc.frequency.exponentialRampToValueAtTime(435, t + 0.18);
    osc.frequency.exponentialRampToValueAtTime(355, t + 0.42);

    lfo.frequency.value = 14;
    lfoGain.gain.value = 9;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.055, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.48);
    lfo.stop(t + 0.48);
  }

  /* ============================================================================
     BIRD (น้องนก): soft wing flutter, light hops, sweet songbird chirp
     ============================================================================ */

  private playBirdFly(ctx: AudioContext, t: number): void {
    if (!this.noiseBuffer) return;
    const flaps = 4;
    for (let i = 0; i < flaps; i += 1) {
      const start = t + i * 0.135;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(460 + i * 35, start);
      filter.frequency.exponentialRampToValueAtTime(760, start + 0.06);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.032);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.115);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start, (i * 0.17) % 0.8, 0.13);
    }
  }

  private playBirdHop(ctx: AudioContext, t: number): void {
    const hops = 3;
    for (let i = 0; i < hops; i += 1) {
      const start = t + i * 0.21;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(340 + i * 25, start);
      osc.frequency.exponentialRampToValueAtTime(520 + i * 30, start + 0.055);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.038, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.075);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.085);
    }
  }

  private playBirdChirp(ctx: AudioContext, t: number): void {
    // Sweet clear 3-note songbird chirp ("จิ๊บ จิ๊บ~ จิ๊บ")
    const notes = [
      { offset: 0, f1: 1580, f2: 2180, f3: 1850, dur: 0.105, vol: 0.06 },
      { offset: 0.145, f1: 1760, f2: 2420, f3: 2040, dur: 0.115, vol: 0.065 },
      { offset: 0.305, f1: 1920, f2: 2620, f3: 2180, dur: 0.14, vol: 0.058 },
    ];

    notes.forEach((n) => {
      const start = t + n.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f1, start);
      osc.frequency.exponentialRampToValueAtTime(n.f2, start + n.dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(n.f3, start + n.dur);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(n.vol, start + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur + 0.015);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + n.dur + 0.025);
    });
  }

  private playBirdPetting(ctx: AudioContext, t: number): void {
    // Short sweet affectionate double-chirp
    const notes = [
      { offset: 0, f1: 1420, f2: 1880, dur: 0.11 },
      { offset: 0.14, f1: 1620, f2: 2080, dur: 0.13 },
    ];
    notes.forEach((n) => {
      const start = t + n.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f1, start);
      osc.frequency.exponentialRampToValueAtTime(n.f2, start + n.dur);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.048, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur + 0.02);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + n.dur + 0.03);
    });
  }

  /* ============================================================================
     HAMSTER (น้องแฮม): tiny scurrying paws, crisp seed nibbles, tiny squeak
     ============================================================================ */

  private playHamsterWalk(ctx: AudioContext, t: number): void {
    const steps = 6;
    for (let i = 0; i < steps; i += 1) {
      const start = t + i * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      const f = 270 + (i % 3) * 32;
      osc.frequency.setValueAtTime(f, start);
      osc.frequency.exponentialRampToValueAtTime(140, start + 0.035);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.034, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.055);
    }
  }

  private playHamsterNibble(ctx: AudioContext, t: number): void {
    // 5 cute crisp sunflower seed crunches ("กรุบ-กรับ-กรุบ-กรับ")
    const bites = [0, 0.11, 0.21, 0.35, 0.46];
    bites.forEach((offset, idx) => {
      const start = t + offset;

      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 2100 + (idx % 2) * 550;
        filter.Q.value = 2.4;

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, start);
        nGain.gain.linearRampToValueAtTime(0.085, start + 0.008);
        nGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.042);

        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(start, (idx * 0.21) % 0.9, 0.05);
      }

      const click = ctx.createOscillator();
      const cGain = ctx.createGain();
      click.type = 'triangle';
      click.frequency.setValueAtTime(760 + (idx % 2) * 140, start);
      click.frequency.exponentialRampToValueAtTime(340, start + 0.028);

      cGain.gain.setValueAtTime(0.0001, start);
      cGain.gain.linearRampToValueAtTime(0.032, start + 0.005);
      cGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.032);

      click.connect(cGain);
      cGain.connect(ctx.destination);
      click.start(start);
      click.stop(start + 0.04);
    });
  }

  private playHamsterPetting(ctx: AudioContext, t: number): void {
    // Tiny soft happy squeak
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1080, t);
    osc.frequency.exponentialRampToValueAtTime(1480, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(1240, t + 0.2);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.045, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.23);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  /* ============================================================================
     CLOUD (น้องเมฆ): gentle breeze + wind chime, warm sparkle shimmer, fluffy chord
     ============================================================================ */

  private playCloudDrift(ctx: AudioContext, t: number): void {
    // Gentle breeze whoosh
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(280, t);
      filter.frequency.exponentialRampToValueAtTime(620, t + 0.42);
      filter.frequency.exponentialRampToValueAtTime(320, t + 0.88);
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.32);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t, 0.1, 0.95);
    }

    // Delicate wind-chime note
    const chime = ctx.createOscillator();
    const cGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(1046.5, t + 0.15); // C6

    cGain.gain.setValueAtTime(0.0001, t + 0.15);
    cGain.gain.linearRampToValueAtTime(0.032, t + 0.19);
    cGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);

    chime.connect(cGain);
    cGain.connect(ctx.destination);
    chime.start(t + 0.15);
    chime.stop(t + 1.0);
  }

  private playCloudSparkle(ctx: AudioContext, t: number): void {
    // Warm twinkling wind-chime arpeggio (G5 -> B5 -> D6)
    const freqs = [783.99, 987.77, 1174.66];
    freqs.forEach((freq, idx) => {
      const start = t + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.044, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.76);
    });
  }

  private playCloudPetting(ctx: AudioContext, t: number): void {
    // Soft fluffy warm major-7th pad chord (F4 + A4 + C5 + E5)
    const freqs = [349.23, 440, 523.25, 659.25];
    freqs.forEach((freq, idx) => {
      const start = t + idx * 0.035;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.024, start + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.78);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.82);
    });
  }
}

export const characterAudio = new CharacterAudioEngine();
