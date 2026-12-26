import type { CharacterId } from '../types';

export type CharacterSoundActivity = 'walk' | 'fly' | 'trick' | 'petting';

export const CHAR_SFX_STORAGE_KEY = 'baan-phak-jai-char-sfx';

interface SoundSpec {
  url: string;
  volume: number; // Soft, non-intrusive range 0.35 - 0.48
  playbackRate?: number;
}

const SOUND_FILES = {
  dogBark: '/sounds/dog-bark.wav',
  birdChirp: '/sounds/bird-chirp.wav',
  birdWing: '/sounds/bird-wing.wav',
  hamsterSqueak: '/sounds/hamster-squeak.wav',
  hamsterNibble: '/sounds/hamster-nibble.wav',
  cloudChime: '/sounds/cloud-chime.wav',
} as const;

const ALL_SOUND_URLS: string[] = Object.values(SOUND_FILES);

function resolveSoundSpec(
  characterId: CharacterId,
  activity: CharacterSoundActivity
): SoundSpec | null {
  switch (characterId) {
    case 'dog':
      if (activity === 'trick') {
        return { url: SOUND_FILES.dogBark, volume: 0.46, playbackRate: 1.0 };
      }
      if (activity === 'petting') {
        return { url: SOUND_FILES.dogBark, volume: 0.35, playbackRate: 1.05 };
      }
      return null;

    case 'bird':
      if (activity === 'trick') {
        return { url: SOUND_FILES.birdChirp, volume: 0.45, playbackRate: 1.0 };
      }
      if (activity === 'fly') {
        return { url: SOUND_FILES.birdWing, volume: 0.42, playbackRate: 1.0 };
      }
      if (activity === 'petting') {
        return { url: SOUND_FILES.birdChirp, volume: 0.36, playbackRate: 1.04 };
      }
      return null;

    case 'hamster':
      if (activity === 'trick') {
        return { url: SOUND_FILES.hamsterNibble, volume: 0.45, playbackRate: 1.0 };
      }
      if (activity === 'petting') {
        return { url: SOUND_FILES.hamsterSqueak, volume: 0.40, playbackRate: 1.0 };
      }
      return null;

    case 'cloud':
      if (activity === 'trick') {
        return { url: SOUND_FILES.cloudChime, volume: 0.43, playbackRate: 1.0 };
      }
      if (activity === 'petting') {
        return { url: SOUND_FILES.cloudChime, volume: 0.38, playbackRate: 1.05 };
      }
      if (activity === 'walk' || activity === 'fly') {
        return { url: SOUND_FILES.cloudChime, volume: 0.35, playbackRate: 0.96 };
      }
      return null;
  }
}

/**
 * Companion WAV Sound Engine for Baan Phak Jai.
 * - Plays authentic recorded WAV clips from /sounds/*.wav via AudioContext (decodeAudioData + cache)
 * - Gracefully falls back to HTMLAudioElement (new Audio(url)) if Web Audio decoding fails
 * - Completely decoupled from background music / YouTube player
 * - Gentle volumes (0.35 - 0.48) so companion voices blend warmly with ambient audio
 */
class CharacterAudioEngine {
  private ctx: AudioContext | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private loadingPromises = new Map<string, Promise<AudioBuffer | null>>();
  private preloaded = false;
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
        void ctx.resume().then(() => {
          this.preloadAll();
        }).catch(() => {});
      } else if (ctx && ctx.state === 'running') {
        this.preloadAll();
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
        void ctx.resume().then(() => {
          this.preloadAll();
        }).catch(() => {});
      } else if (ctx) {
        this.preloadAll();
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
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  private preloadAll(): void {
    if (this.preloaded || !this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.preloaded = true;
    for (const url of ALL_SOUND_URLS) {
      void this.loadBuffer(ctx, url);
    }
  }

  private async loadBuffer(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(url);
    if (cached) return cached;

    const inFlight = this.loadingPromises.get(url);
    if (inFlight) return inFlight;

    const promise = (async () => {
      try {
        const response = await fetch(url, { cache: 'force-cache' });
        if (!response.ok) return null;
        const arrayBuffer = await response.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
        this.bufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.loadingPromises.delete(url);
      }
    })();

    this.loadingPromises.set(url, promise);
    return promise;
  }

  private playBuffer(ctx: AudioContext, buffer: AudioBuffer, spec: SoundSpec): void {
    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      if (spec.playbackRate && spec.playbackRate !== 1) {
        source.playbackRate.value = spec.playbackRate;
      }

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      const targetVol = Math.max(0.05, Math.min(0.48, spec.volume));
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(targetVol, now + 0.012);

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
    } catch {
      this.playHtmlFallback(spec);
    }
  }

  private playHtmlFallback(spec: SoundSpec): void {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    try {
      const audio = new Audio(spec.url);
      audio.volume = Math.max(0.05, Math.min(0.48, spec.volume));
      if (spec.playbackRate && spec.playbackRate !== 1) {
        audio.playbackRate = spec.playbackRate;
      }
      void audio.play().catch(() => {});
    } catch {
      // ignore playback restriction errors
    }
  }

  public play(
    characterId: CharacterId,
    activity: CharacterSoundActivity,
    options?: { force?: boolean }
  ): void {
    if (!this.enabled || typeof window === 'undefined') return;

    const spec = resolveSoundSpec(characterId, activity);
    if (!spec) return;

    const force = options?.force ?? false;
    const nowMs = Date.now();
    const key = `${characterId}:${activity}`;
    const cooldownMs = force
      ? 280
      : activity === 'walk' || activity === 'fly'
        ? 5200
        : 3400;

    const last = this.lastPlayedAt[key] ?? 0;
    if (nowMs - last < cooldownMs) return;
    this.lastPlayedAt[key] = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) {
      if (force) {
        this.playHtmlFallback(spec);
      }
      return;
    }

    if (ctx.state === 'suspended') {
      if (!force) {
        // Wait for user interaction before playing autonomous ambient companion SFX
        return;
      }
      void ctx
        .resume()
        .then(() => this.playWithContext(ctx, spec))
        .catch(() => {
          this.playHtmlFallback(spec);
        });
      return;
    }

    void this.playWithContext(ctx, spec);
  }

  private async playWithContext(ctx: AudioContext, spec: SoundSpec): Promise<void> {
    if (!this.enabled) return;
    const cached = this.bufferCache.get(spec.url);
    if (cached) {
      this.playBuffer(ctx, cached, spec);
      return;
    }

    const decoded = await this.loadBuffer(ctx, spec.url);
    if (!this.enabled) return;

    if (decoded) {
      this.playBuffer(ctx, decoded, spec);
    } else {
      this.playHtmlFallback(spec);
    }
  }
}

export const characterAudio = new CharacterAudioEngine();
