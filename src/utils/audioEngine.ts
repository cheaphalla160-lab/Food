// Synthesized cheerful background music, sound effects, and English speech helpers

class SunnyAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicEnabled = true;
  private sfxEnabled = true;
  private isMusicPlaying = false;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public getMusicEnabled() {
    return this.musicEnabled;
  }

  public getSfxEnabled() {
    return this.sfxEnabled;
  }

  // Cheerful C-major marimba/ukulele kitchen melody (~112 BPM eighth-note grid)
  private readonly melodyNotes: (number | null)[] = [
    523.25, null, 659.25, 783.99, 659.25, null, 587.33, 523.25,
    440.0, null, 523.25, 659.25, 587.33, null, null, null,
    349.23, null, 440.0, 523.25, 587.33, null, 523.25, 440.0,
    392.0, null, 493.88, 587.33, 523.25, null, null, null,
  ];

  private readonly bassNotes: (number | null)[] = [
    130.81, null, null, null, 196.0, null, null, null,
    110.0, null, null, null, 164.81, null, null, null,
    174.61, null, null, null, 130.81, null, null, null,
    196.0, null, null, null, 130.81, null, 196.0, null,
  ];

  public startMusic() {
    if (!this.musicEnabled || this.isMusicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isMusicPlaying = true;
    const stepMs = 240; // gentle upbeat groove

    const playStep = () => {
      if (!this.musicEnabled || !this.isMusicPlaying) return;
      const context = this.ensureContext();
      if (!context) return;

      const idx = this.stepIndex % this.melodyNotes.length;
      const mel = this.melodyNotes[idx];
      const bass = this.bassNotes[idx];
      const now = context.currentTime;

      if (mel) {
        this.playPluck(context, mel, now, 0.055, 0.24, 'triangle');
      }
      if (bass) {
        this.playPluck(context, bass, now, 0.04, 0.34, 'sine');
      }
      // Gentle soft shaker on off-beats
      if (idx % 2 === 1) {
        this.playSoftTick(context, now, 0.012);
      }

      this.stepIndex++;
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, stepMs);
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playPluck(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    volume: number,
    duration: number,
    type: OscillatorType
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playSoftTick(ctx: AudioContext, startTime: number, volume: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1400, startTime);
    osc.frequency.exponentialRampToValueAtTime(600, startTime + 0.03);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.035);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.04);
  }

  public playSliceWhoosh(combo = 1) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Blade swish sweep
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = Math.min(720, 420 + combo * 35);
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    // Crisp pop
    this.playPluck(ctx, Math.min(1174, 587 + combo * 55), now + 0.04, 0.11, 0.16, 'sine');
  }

  public playCorrectPlate() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playPluck(ctx, 523.25, now, 0.12, 0.18, 'triangle');
    this.playPluck(ctx, 659.25, now + 0.07, 0.12, 0.2, 'triangle');
    this.playPluck(ctx, 783.99, now + 0.14, 0.14, 0.3, 'sine');
  }

  public playWrongPlate() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playPluck(ctx, 260, now, 0.11, 0.16, 'sine');
    this.playPluck(ctx, 210, now + 0.1, 0.1, 0.2, 'sine');
  }

  public playSpeakSuccess() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playPluck(ctx, n, now + idx * 0.06, 0.11, 0.22, 'triangle');
    });
  }

  public playVictoryFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const fanfare = [
      { f: 523.25, t: 0, d: 0.16 },
      { f: 659.25, t: 0.12, d: 0.16 },
      { f: 783.99, t: 0.24, d: 0.16 },
      { f: 1046.5, t: 0.38, d: 0.45 },
    ];
    fanfare.forEach((n) => {
      this.playPluck(ctx, n.f, now + n.t, 0.14, n.d, 'triangle');
    });
  }

  public speakEnglish(text: string, rate = 0.92): Promise<void> {
    return new Promise((resolve) => {
      if (!this.sfxEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-US';
        utter.rate = rate;
        utter.pitch = 1.06;

        const voices = window.speechSynthesis.getVoices();
        const preferred =
          voices.find((v) => v.lang.startsWith('en-US') && !v.localService) ||
          voices.find((v) => v.lang.startsWith('en-US')) ||
          voices.find((v) => v.lang.startsWith('en'));
        if (preferred) {
          utter.voice = preferred;
        }

        let settled = false;
        const done = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        utter.onend = done;
        utter.onerror = done;
        window.setTimeout(done, 2500);
        window.speechSynthesis.speak(utter);
      } catch {
        resolve();
      }
    });
  }
}

export const audioEngine = new SunnyAudioEngine();

export interface SpeechRecognitionHandle {
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startCategorySpeechCheck(
  expectedText: string,
  onMatch: (heard: string) => void,
  onInterim: (heard: string) => void,
  onEnded: () => void
): SpeechRecognitionHandle | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      continuous: boolean;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
    webkitSpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      continuous: boolean;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
  };

  const RecCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!RecCtor) return null;

  try {
    const rec = new RecCtor();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    rec.continuous = false;

    const normalizedTarget = expectedText.toLowerCase().trim();
    const synonyms: Record<string, string[]> = {
      'fast food': ['fast food', 'fast', 'food'],
      fruits: ['fruits', 'fruit'],
      vegetables: ['vegetables', 'vegetable', 'veggies'],
      nuts: ['nuts', 'nut', 'not', 'knots'],
      grains: ['grains', 'grain', 'green', 'greens'],
    };
    const acceptable = synonyms[normalizedTarget] || [normalizedTarget];

    let matched = false;
    rec.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        for (let j = 0; j < res.length; j++) {
          combined += ' ' + res[j].transcript;
        }
      }
      const heard = combined.toLowerCase().trim();
      onInterim(heard);
      if (!matched && acceptable.some((word) => heard.includes(word))) {
        matched = true;
        onMatch(heard);
        try {
          rec.stop();
        } catch {
          // ignore
        }
      }
    };

    rec.onerror = () => {
      onEnded();
    };
    rec.onend = () => {
      onEnded();
    };
    rec.start();

    return {
      stop: () => {
        try {
          rec.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    return null;
  }
}
