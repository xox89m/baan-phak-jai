import type { AmbientPreset } from '../types';

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  private rainSource: AudioBufferSourceNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private rainModTimer: number | null = null;
  private windModTimer: number | null = null;
  private melodyTimer: number | null = null;

  private currentPreset: AmbientPreset = 'off';
  private volume = 0.65;
  private fadeMultiplier = 1;
  private chordIndex = 0;

  // Warm cozy Lo-fi Rhodes chords (Cmaj7 -> Am7 -> Fmaj7 -> G6)
  private readonly lofiChords = [
    [130.81, 261.63, 329.63, 392.0, 493.88], // Cmaj7
    [110.0, 220.0, 261.63, 329.63, 392.0],   // Am7
    [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj9
    [196.0, 246.94, 293.66, 329.63, 392.0],  // G6
  ];

  // Delicate music box lullaby notes (C major pentatonic upper register)
  private readonly musicBoxNotes = [
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.0,  // A5
    1046.5, // C6
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0.0001;
      this.rainGain.connect(this.masterGain);

      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0.0001;
      this.windGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.0001;
      this.musicGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const output = buffer.getChannelData(channel);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        output[i] = pink * 0.04;
      }
    }
    return buffer;
  }

  private startRain(ctx: AudioContext) {
    if (this.rainSource || !this.rainGain) return;

    const source = ctx.createBufferSource();
    source.buffer = this.createPinkNoiseBuffer(ctx, 4);
    source.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 920;
    lowpass.Q.value = 0.5;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 180;

    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(this.rainGain);
    source.start();
    this.rainSource = source;

    if (this.rainModTimer) window.clearInterval(this.rainModTimer);
    this.rainModTimer = window.setInterval(() => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      lowpass.frequency.setTargetAtTime(800 + Math.random() * 340, now, 1.8);
    }, 3500);
  }

  private startNightWind(ctx: AudioContext) {
    if (this.windSource || !this.windGain) return;

    const source = ctx.createBufferSource();
    source.buffer = this.createPinkNoiseBuffer(ctx, 5);
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 340;
    bandpass.Q.value = 1.6;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 620;

    source.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(this.windGain);
    source.start();
    this.windSource = source;

    if (this.windModTimer) window.clearInterval(this.windModTimer);
    let step = 0;
    this.windModTimer = window.setInterval(() => {
      if (!this.ctx) return;
      step += 1;
      const now = this.ctx.currentTime;
      const targetFreq = 260 + Math.sin(step * 0.7) * 110 + Math.random() * 45;
      bandpass.frequency.setTargetAtTime(targetFreq, now, 2.4);
    }, 2800);
  }

  private playWarmVoice(
    freq: number,
    duration: number,
    gainPeak: number,
    delaySec: number,
    style: 'lofi' | 'musicbox'
  ) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime + delaySec;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    if (style === 'lofi') {
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      // Warm gentle chorus detune
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 1.0025, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(980, now);
      filter.frequency.exponentialRampToValueAtTime(480, now + duration);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainPeak, now + 0.14);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    } else {
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    }

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(style === 'lofi' ? 0.4 : 0.14, now);

    osc1.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.1);
    osc2.stop(now + duration + 0.1);
  }

  private startMelodyLoop(style: 'lofi' | 'musicbox') {
    this.stopMelodyLoop();

    const tick = () => {
      if (style === 'lofi') {
        const chord = this.lofiChords[this.chordIndex % this.lofiChords.length];
        this.chordIndex += 1;
        chord.forEach((freq, i) => {
          this.playWarmVoice(freq, 4.6, i === 0 ? 0.06 : 0.048, i * 0.16, 'lofi');
        });
        // Subtle dreamy top melody drop
        const top = this.musicBoxNotes[Math.floor(Math.random() * 4)];
        this.playWarmVoice(top, 2.8, 0.032, 2.2, 'lofi');
      } else {
        // Gentle lullaby 4-note music box phrase
        const baseIdx = (this.chordIndex * 2) % this.musicBoxNotes.length;
        this.chordIndex += 1;
        const phrase = [
          this.musicBoxNotes[baseIdx % this.musicBoxNotes.length],
          this.musicBoxNotes[(baseIdx + 2) % this.musicBoxNotes.length],
          this.musicBoxNotes[(baseIdx + 1) % this.musicBoxNotes.length],
          this.musicBoxNotes[(baseIdx + 3) % this.musicBoxNotes.length],
        ];
        phrase.forEach((freq, i) => {
          this.playWarmVoice(freq, 2.9, 0.045, i * 0.85, 'musicbox');
        });
      }
    };

    tick();
    this.melodyTimer = window.setInterval(tick, style === 'lofi' ? 4600 : 3800);
  }

  private stopMelodyLoop() {
    if (this.melodyTimer) {
      window.clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  public setVolume(nextVolume: number) {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.ctx && this.masterGain && this.currentPreset !== 'off') {
      const now = this.ctx.currentTime;
      const effective = Math.max(0.0001, this.volume * this.fadeMultiplier * 0.9);
      this.masterGain.gain.setTargetAtTime(effective, now, 0.15);
    }
  }

  public setFadeMultiplier(nextFactor: number) {
    this.fadeMultiplier = Math.max(0, Math.min(1, nextFactor));
    if (this.ctx && this.masterGain && this.currentPreset !== 'off') {
      const now = this.ctx.currentTime;
      const effective = Math.max(0.0001, this.volume * this.fadeMultiplier * 0.9);
      this.masterGain.gain.setTargetAtTime(effective, now, 0.12);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setPreset(preset: AmbientPreset) {
    this.currentPreset = preset;

    if (preset === 'off') {
      this.fadeMultiplier = 1;
      this.stopMelodyLoop();
      if (this.ctx && this.masterGain && this.rainGain && this.windGain && this.musicGain) {
        const now = this.ctx.currentTime;
        this.rainGain.gain.setTargetAtTime(0.0001, now, 0.3);
        this.windGain.gain.setTargetAtTime(0.0001, now, 0.3);
        this.musicGain.gain.setTargetAtTime(0.0001, now, 0.3);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.35);
      }
      return;
    }

    this.fadeMultiplier = 1;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.rainGain || !this.windGain || !this.musicGain) return;

    const now = ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(
      Math.max(0.0001, this.volume * this.fadeMultiplier * 0.9),
      now,
      0.4
    );

    // Rain channel
    if (preset === 'rain' || preset === 'lofi-rain') {
      this.startRain(ctx);
      this.rainGain.gain.setTargetAtTime(preset === 'lofi-rain' ? 0.52 : 0.78, now, 0.5);
    } else {
      this.rainGain.gain.setTargetAtTime(0.0001, now, 0.35);
    }

    // Night wind channel
    if (preset === 'nightwind') {
      this.startNightWind(ctx);
      this.windGain.gain.setTargetAtTime(0.85, now, 0.6);
    } else {
      this.windGain.gain.setTargetAtTime(0.0001, now, 0.35);
    }

    // Music channel
    if (preset === 'lofi' || preset === 'lofi-rain') {
      this.musicGain.gain.setTargetAtTime(preset === 'lofi-rain' ? 0.78 : 0.92, now, 0.45);
      this.startMelodyLoop('lofi');
    } else if (preset === 'musicbox') {
      this.musicGain.gain.setTargetAtTime(0.88, now, 0.45);
      this.startMelodyLoop('musicbox');
    } else {
      this.stopMelodyLoop();
      this.musicGain.gain.setTargetAtTime(0.0001, now, 0.35);
    }
  }

  public playHugChime() {
    if (this.currentPreset === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const notes = [392.0, 493.88, 587.33];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.065, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 1.7);
    });
  }

  /** Soft warm 2-note bell notification for Admin when a new user message arrives (works even if ambient music is off) */
  public playAdminNotificationChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const notes = [587.33, 880.0]; // D5 -> A5 warm open fifth bell
      notes.forEach((freq, i) => {
        const now = ctx.currentTime + i * 0.14;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const overtoneGain = ctx.createGain();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * 2, now);
        overtoneGain.gain.setValueAtTime(0.14, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.075, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 0.9);
        overtone.stop(now + 0.9);
      });
    } catch {
      // ignore autoplay block before user interaction
    }
  }

  public playPetChime() {
    if (this.currentPreset === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    // Soft happy two-note warm chime
    const notes = [523.25, 659.25];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 1.2);
    });
  }

  /** Soft adorable puppy bark ("บ๊อก!") synthesized via Web Audio when sound is active */
  public playDogBark() {
    if (this.currentPreset === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    [0, 0.22].forEach((offset, idx) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      const baseFreq = idx === 0 ? 310 : 350;
      osc.frequency.setValueAtTime(baseFreq * 0.85, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.045);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, now + 0.14);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(720, now);
      filter.Q.value = 1.6;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.18);
    });
  }

  /** Delicate songbird chirp ("จิ๊บ~") synthesized via Web Audio when sound is active */
  public playBirdChirp() {
    if (this.currentPreset === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    [0, 0.18].forEach((offset, idx) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = idx === 0 ? 1480 : 1620;
      const peak = idx === 0 ? 2180 : 2360;
      osc.frequency.setValueAtTime(start, now);
      osc.frequency.exponentialRampToValueAtTime(peak, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(start * 1.12, now + 0.12);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.042, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.16);
    });
  }

  /** Gentle crisp hamster seed nibble sound when sound is active */
  public playHamsterMunch() {
    if (this.currentPreset === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    [0, 0.11, 0.22, 0.34].forEach((offset, idx) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640 + (idx % 2) * 140, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.036, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.06);
    });
  }

  /** Cozy warm breeze chime when Nong Mek sips cocoa */
  public playCloudSip() {
    if (this.currentPreset === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    [440, 554.37, 659.25].forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.036, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.9);
    });
  }

  public dispose() {
    this.stopMelodyLoop();
    if (this.rainModTimer) {
      window.clearInterval(this.rainModTimer);
      this.rainModTimer = null;
    }
    if (this.windModTimer) {
      window.clearInterval(this.windModTimer);
      this.windModTimer = null;
    }
    if (this.rainSource) {
      try {
        this.rainSource.stop();
      } catch {
        // already stopped
      }
      this.rainSource = null;
    }
    if (this.windSource) {
      try {
        this.windSource.stop();
      } catch {
        // already stopped
      }
      this.windSource = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
