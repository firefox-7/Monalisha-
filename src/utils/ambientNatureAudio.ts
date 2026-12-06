export interface BirdNote {
  /** Offset from phrase start in seconds */
  offsetSec: number;
  /** Starting frequency in Hz */
  startHz: number;
  /** Ending frequency in Hz */
  endHz: number;
  /** Note duration in seconds */
  durationSec: number;
  /** Peak relative gain (0..1) */
  peak: number;
}

export interface BirdPhrase {
  id: string;
  notes: readonly BirdNote[];
}

export interface AmbientPlaybackState {
  isMuted: boolean;
  isTriggered: boolean;
  isInView: boolean;
  isTabVisible: boolean;
  isEvening: boolean;
}

/** Very soft whisper-level master gain for distant garden ambience */
export const AMBIENT_TARGET_GAIN = 0.06;

/** Delicate distant birdsong phrases in natural upper-mid registers */
export const BIRD_PHRASES: readonly BirdPhrase[] = [
  {
    id: 'robin-two-note',
    notes: [
      { offsetSec: 0, startHz: 2680, endHz: 3240, durationSec: 0.13, peak: 0.52 },
      { offsetSec: 0.19, startHz: 3180, endHz: 2740, durationSec: 0.17, peak: 0.44 },
    ],
  },
  {
    id: 'finches-triple',
    notes: [
      { offsetSec: 0, startHz: 3320, endHz: 3680, durationSec: 0.09, peak: 0.42 },
      { offsetSec: 0.13, startHz: 3440, endHz: 3820, durationSec: 0.09, peak: 0.48 },
      { offsetSec: 0.27, startHz: 3620, endHz: 3120, durationSec: 0.18, peak: 0.38 },
    ],
  },
  {
    id: 'distant-whistle',
    notes: [
      { offsetSec: 0, startHz: 2380, endHz: 2640, durationSec: 0.24, peak: 0.46 },
      { offsetSec: 0.34, startHz: 2560, endHz: 2260, durationSec: 0.26, peak: 0.36 },
    ],
  },
  {
    id: 'garden-trill',
    notes: [
      { offsetSec: 0, startHz: 2940, endHz: 3360, durationSec: 0.1, peak: 0.44 },
      { offsetSec: 0.14, startHz: 3120, endHz: 3480, durationSec: 0.11, peak: 0.46 },
      { offsetSec: 0.3, startHz: 3380, endHz: 2980, durationSec: 0.16, peak: 0.36 },
    ],
  },
  {
    id: 'soft-call',
    notes: [
      { offsetSec: 0, startHz: 2820, endHz: 3120, durationSec: 0.15, peak: 0.4 },
    ],
  },
];

/**
 * Pure helper resolving the effective target gain based on mute, trigger,
 * viewport visibility, tab visibility, and day/evening state.
 */
export function resolveAmbientVolume(state: AmbientPlaybackState): number {
  if (
    state.isMuted ||
    !state.isTriggered ||
    !state.isInView ||
    !state.isTabVisible
  ) {
    return 0;
  }
  return state.isEvening ? AMBIENT_TARGET_GAIN * 0.72 : AMBIENT_TARGET_GAIN;
}

/**
 * Computes an organic delay between distant bird calls (in ms).
 * Evening mode spaces calls slightly further apart for a calm dusk mood.
 */
export function computeNextChirpDelayMs(
  randomUnit: number,
  isEvening: boolean,
): number {
  const clamped = Math.max(0, Math.min(1, randomUnit));
  const minMs = isEvening ? 3800 : 2100;
  const maxMs = isEvening ? 7600 : 5200;
  return Math.round(minMs + clamped * (maxMs - minMs));
}

/** Picks a bird phrase deterministically from a [0, 1) value */
export function pickBirdPhrase(randomUnit: number): BirdPhrase {
  const clamped = Math.max(0, Math.min(0.9999, randomUnit));
  const index = Math.floor(clamped * BIRD_PHRASES.length);
  return BIRD_PHRASES[index];
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

/**
 * Lightweight, zero-asset procedural Web Audio engine producing a whisper-soft
 * distant garden birdsong and warm leaf-breeze soundscape.
 */
export class AmbientNatureAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private birdBus: GainNode | null = null;
  private chirpTimer: number | null = null;
  private isEvening = false;
  private isPlaying = false;

  private ensureContext(): boolean {
    if (this.ctx) return true;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return false;

    const ctx = new Ctor();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.connect(ctx.destination);

    // 1. Very soft distant breeze bed (pink-ish filtered noise with slow LFO)
    const bufferLength = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferLength, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferLength; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.2;
    }

    const breezeSource = ctx.createBufferSource();
    breezeSource.buffer = noiseBuffer;
    breezeSource.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'lowpass';
    breezeFilter.frequency.setValueAtTime(360, ctx.currentTime);
    breezeFilter.Q.setValueAtTime(0.6, ctx.currentTime);

    const breezeGain = ctx.createGain();
    breezeGain.gain.setValueAtTime(0.24, ctx.currentTime);

    // Slow breath LFO modulating breeze filter cutoff
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(95, ctx.currentTime);
    lfo.connect(lfoDepth);
    lfoDepth.connect(breezeFilter.frequency);
    lfo.start();

    breezeSource.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(masterGain);
    breezeSource.start();

    // 2. Distant birdsong bus with soft lowpass + subtle garden slap-echo
    const birdBus = ctx.createGain();
    birdBus.gain.setValueAtTime(0.85, ctx.currentTime);

    const birdToneFilter = ctx.createBiquadFilter();
    birdToneFilter.type = 'lowpass';
    birdToneFilter.frequency.setValueAtTime(3400, ctx.currentTime);
    birdToneFilter.Q.setValueAtTime(0.5, ctx.currentTime);

    const delay = ctx.createDelay(0.5);
    delay.delayTime.setValueAtTime(0.16, ctx.currentTime);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.18, ctx.currentTime);
    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.22, ctx.currentTime);

    birdBus.connect(birdToneFilter);
    birdToneFilter.connect(masterGain);
    birdToneFilter.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wetGain);
    wetGain.connect(masterGain);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.birdBus = birdBus;
    return true;
  }

  private scheduleNextChirp(initialDelayMs?: number) {
    if (!this.isPlaying || typeof window === 'undefined') return;
    if (this.chirpTimer !== null) {
      window.clearTimeout(this.chirpTimer);
    }

    const delayMs =
      initialDelayMs ?? computeNextChirpDelayMs(Math.random(), this.isEvening);

    this.chirpTimer = window.setTimeout(() => {
      this.chirpTimer = null;
      if (!this.isPlaying) return;
      this.triggerBirdPhrase();
      this.scheduleNextChirp();
    }, delayMs);
  }

  private triggerBirdPhrase() {
    if (!this.ctx || !this.birdBus || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime + 0.03;
    const phrase = pickBirdPhrase(Math.random());
    // Slightly warmer/lower register in evening mode
    const pitchScale = this.isEvening
      ? 0.84 + Math.random() * 0.08
      : 0.94 + Math.random() * 0.14;
    const distanceAttenuation = 0.55 + Math.random() * 0.45;

    let destination: AudioNode = this.birdBus;
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime((Math.random() - 0.5) * 1.1, now);
      panner.connect(this.birdBus);
      destination = panner;
    }

    for (const note of phrase.notes) {
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      osc.type = 'sine';

      const startTime = now + note.offsetSec;
      const endTime = startTime + note.durationSec;
      const peakGain = note.peak * distanceAttenuation;

      osc.frequency.setValueAtTime(note.startHz * pitchScale, startTime);
      osc.frequency.exponentialRampToValueAtTime(
        note.endHz * pitchScale,
        endTime,
      );

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(
        peakGain,
        startTime + note.durationSec * 0.28,
      );
      noteGain.gain.exponentialRampToValueAtTime(0.0001, endTime);

      osc.connect(noteGain);
      noteGain.connect(destination);

      osc.start(startTime);
      osc.stop(endTime + 0.03);
    }
  }

  public sync(state: AmbientPlaybackState) {
    this.isEvening = state.isEvening;
    const targetGain = resolveAmbientVolume(state);

    if (targetGain > 0) {
      if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {
          // Ignore autoplay restriction errors until next explicit user gesture
        });
      }

      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(targetGain, now + 0.9);

      if (!this.isPlaying) {
        this.isPlaying = true;
        // Start with a gentle first chirp soon after fading in
        this.scheduleNextChirp(750);
      }
      return;
    }

    // Muted or paused: ramp smoothly down to 0 and stop chirp scheduling
    this.isPlaying = false;
    if (this.chirpTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.chirpTimer);
      this.chirpTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.35);
    }
  }

  public dispose() {
    this.isPlaying = false;
    if (this.chirpTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.chirpTimer);
      this.chirpTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.birdBus = null;
    }
  }
}
