import { MissionDifficulty, QuadrantId } from '../types/game';

export type AmbientPhase =
  | 'standby'
  | 'exploration'
  | 'shipboard'
  | 'mission_early'
  | 'mission_mid'
  | 'mission_climax'
  | 'mission_complete'
  | 'anomaly'
  | 'danger';

export interface AmbientAudioContextState {
  phase: AmbientPhase;
  quadrant: QuadrantId;
  hullPct: number;
  stressPct: number;
  fuelPct: number;
  missionDifficulty?: MissionDifficulty;
}

export interface AmbientAudioSnapshot {
  enabled: boolean;
  active: boolean;
  phase: AmbientPhase;
  phaseLabel: string;
  volume: number;
  ducked: boolean;
}

interface PhaseAcousticProfile {
  label: string;
  baseRootHz: number;
  subIntervalRatio: number; // e.g. 1.5 = fifth, 1.414 = tritone, 1.189 = minor third
  padWaveform: OscillatorType;
  padFilterHz: number;
  padFilterQ: number;
  subGain: number;
  padGain: number;
  noiseGain: number;
  noiseCenterHz: number;
  breathRateHz: number;
  filterSweepRateHz: number;
  detuneCents: number;
  pulseIntervalMs: number;
  pulseKind: 'sonar' | 'engine' | 'tactical' | 'shimmer' | 'heartbeat' | 'resolve';
}

const PHASE_PROFILES: Record<AmbientPhase, PhaseAcousticProfile> = {
  standby: {
    label: 'Docked · Standby',
    baseRootHz: 36.71, // D1
    subIntervalRatio: 1.5,
    padWaveform: 'triangle',
    padFilterHz: 140,
    padFilterQ: 1.4,
    subGain: 0,
    padGain: 0,
    noiseGain: 0,
    noiseCenterHz: 120,
    breathRateHz: 0.06,
    filterSweepRateHz: 0.04,
    detuneCents: 5,
    pulseIntervalMs: 8000,
    pulseKind: 'sonar'
  },
  exploration: {
    label: 'Deep Void Drift',
    baseRootHz: 36.71, // D1 (36.7Hz)
    subIntervalRatio: 1.5, // A1 (55Hz)
    padWaveform: 'triangle',
    padFilterHz: 210,
    padFilterQ: 2.1,
    subGain: 0.34,
    padGain: 0.16,
    noiseGain: 0.12,
    noiseCenterHz: 135,
    breathRateHz: 0.075,
    filterSweepRateHz: 0.045,
    detuneCents: 8,
    pulseIntervalMs: 7200,
    pulseKind: 'sonar'
  },
  shipboard: {
    label: 'Reactor & Hull Hum',
    baseRootHz: 43.65, // F1
    subIntervalRatio: 1.5, // C2
    padWaveform: 'triangle',
    padFilterHz: 185,
    padFilterQ: 1.8,
    subGain: 0.32,
    padGain: 0.14,
    noiseGain: 0.15,
    noiseCenterHz: 105,
    breathRateHz: 0.11,
    filterSweepRateHz: 0.055,
    detuneCents: 6,
    pulseIntervalMs: 5600,
    pulseKind: 'engine'
  },
  mission_early: {
    label: 'Orbital Insertion',
    baseRootHz: 41.2, // E1
    subIntervalRatio: 1.5, // B1
    padWaveform: 'sawtooth',
    padFilterHz: 235,
    padFilterQ: 2.6,
    subGain: 0.36,
    padGain: 0.15,
    noiseGain: 0.13,
    noiseCenterHz: 155,
    breathRateHz: 0.13,
    filterSweepRateHz: 0.07,
    detuneCents: 9,
    pulseIntervalMs: 4400,
    pulseKind: 'tactical'
  },
  mission_mid: {
    label: 'Surface Operations',
    baseRootHz: 38.89, // Eb1
    subIntervalRatio: 1.498, // Bb1
    padWaveform: 'sawtooth',
    padFilterHz: 270,
    padFilterQ: 3.1,
    subGain: 0.38,
    padGain: 0.17,
    noiseGain: 0.16,
    noiseCenterHz: 180,
    breathRateHz: 0.16,
    filterSweepRateHz: 0.095,
    detuneCents: 11,
    pulseIntervalMs: 3400,
    pulseKind: 'tactical'
  },
  mission_climax: {
    label: 'Critical Extraction',
    baseRootHz: 34.65, // C#1
    subIntervalRatio: 1.414, // Tritone pressure
    padWaveform: 'sawtooth',
    padFilterHz: 320,
    padFilterQ: 3.8,
    subGain: 0.42,
    padGain: 0.19,
    noiseGain: 0.19,
    noiseCenterHz: 215,
    breathRateHz: 0.23,
    filterSweepRateHz: 0.13,
    detuneCents: 14,
    pulseIntervalMs: 2400,
    pulseKind: 'heartbeat'
  },
  mission_complete: {
    label: 'Shuttle Ascent',
    baseRootHz: 43.65, // F1
    subIntervalRatio: 1.5, // C2
    padWaveform: 'triangle',
    padFilterHz: 250,
    padFilterQ: 1.7,
    subGain: 0.3,
    padGain: 0.18,
    noiseGain: 0.08,
    noiseCenterHz: 145,
    breathRateHz: 0.08,
    filterSweepRateHz: 0.05,
    detuneCents: 7,
    pulseIntervalMs: 5200,
    pulseKind: 'resolve'
  },
  anomaly: {
    label: 'Anomaly Resonance',
    baseRootHz: 32.7, // C1
    subIntervalRatio: 1.189, // Minor 3rd mysterious swell
    padWaveform: 'sine',
    padFilterHz: 295,
    padFilterQ: 4.2,
    subGain: 0.37,
    padGain: 0.2,
    noiseGain: 0.15,
    noiseCenterHz: 230,
    breathRateHz: 0.14,
    filterSweepRateHz: 0.12,
    detuneCents: 17,
    pulseIntervalMs: 3900,
    pulseKind: 'shimmer'
  },
  danger: {
    label: 'Threat Lock · Red Alert',
    baseRootHz: 30.87, // B0 deep sub
    subIntervalRatio: 1.414, // Tritone ominous interval
    padWaveform: 'sawtooth',
    padFilterHz: 340,
    padFilterQ: 4.0,
    subGain: 0.44,
    padGain: 0.2,
    noiseGain: 0.2,
    noiseCenterHz: 195,
    breathRateHz: 0.28,
    filterSweepRateHz: 0.16,
    detuneCents: 16,
    pulseIntervalMs: 1950,
    pulseKind: 'heartbeat'
  }
};

const QUADRANT_PITCH_MULTIPLIER: Record<QuadrantId, number> = {
  alpha: 1.0,
  beta: 0.94387, // -1 semitone
  charlie: 0.8909, // -2 semitones
  delta: 0.8409 // -3 semitones (deepest frontier)
};

function createBrownNoiseBuffer(ctx: AudioContext, seconds: number = 6): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0;
  for (let i = 0; i < frameCount; i++) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.025 * white) / 1.025;
    data[i] = lastOut * 3.2;
  }

  // Crossfade loop boundary (~120ms) for zero click on wrap
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.12), Math.floor(frameCount / 4));
  for (let i = 0; i < fadeSamples; i++) {
    const t = i / fadeSamples;
    const tailIdx = frameCount - fadeSamples + i;
    const blended = data[i] * t + data[tailIdx] * (1 - t);
    data[i] = blended;
  }

  return buffer;
}

class AmbientSpaceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private echoInput: GainNode | null = null;

  // Sub-bass drone nodes
  private subOsc1: OscillatorNode | null = null;
  private subOsc2: OscillatorNode | null = null;
  private subFilter: BiquadFilterNode | null = null;
  private subGainNode: GainNode | null = null;

  // Dark harmonic pad nodes
  private padOscA: OscillatorNode | null = null;
  private padOscB: OscillatorNode | null = null;
  private padOscC: OscillatorNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private padGainNode: GainNode | null = null;

  // Cosmic brown-noise rumble nodes
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseBandpass: BiquadFilterNode | null = null;
  private noiseLowpass: BiquadFilterNode | null = null;
  private noiseGainNode: GainNode | null = null;

  // LFO modulators
  private breathLfo: OscillatorNode | null = null;
  private breathLfoGain: GainNode | null = null;
  private filterLfo: OscillatorNode | null = null;
  private filterLfoGain: GainNode | null = null;

  private pulseTimeout: number | null = null;
  private gestureAttached = false;
  private nodesBuilt = false;

  private enabled = true;
  private mutedByGlobal = false;
  private ducked = false;
  private volume = 0.52;
  private contextState: AmbientAudioContextState = {
    phase: 'standby',
    quadrant: 'alpha',
    hullPct: 100,
    stressPct: 10,
    fuelPct: 100
  };

  private listeners = new Set<(snap: AmbientAudioSnapshot) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      const savedEnabled = localStorage.getItem('ARKUMA_AMBIENT_ENABLED');
      if (savedEnabled === 'false') {
        this.enabled = false;
      }
      const savedVol = localStorage.getItem('ARKUMA_AMBIENT_VOL');
      if (savedVol !== null) {
        const parsed = Number(savedVol);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          this.volume = parsed;
        }
      }
      this.attachUnlockListeners();
    }
  }

  private attachUnlockListeners() {
    if (this.gestureAttached || typeof window === 'undefined') return;
    this.gestureAttached = true;

    const unlock = () => {
      if (this.shouldPlayAudio()) {
        this.ensureEngineStarted().then(() => {
          this.applyProfileTargets(false);
        });
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private shouldPlayAudio(): boolean {
    return this.enabled && !this.mutedByGlobal && this.contextState.phase !== 'standby';
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }

  getSnapshot(): AmbientAudioSnapshot {
    const profile = PHASE_PROFILES[this.contextState.phase] || PHASE_PROFILES.standby;
    const isRunning =
      this.shouldPlayAudio() &&
      this.ctx !== null &&
      this.ctx.state === 'running' &&
      this.nodesBuilt;

    return {
      enabled: this.enabled,
      active: isRunning,
      phase: this.contextState.phase,
      phaseLabel: profile.label,
      volume: this.volume,
      ducked: this.ducked
    };
  }

  subscribe(listener: (snap: AmbientAudioSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  setGlobalMute(muted: boolean) {
    this.mutedByGlobal = muted;
    this.syncOutputMix();
    if (!muted && this.shouldPlayAudio()) {
      this.ensureEngineStarted().then(() => this.applyProfileTargets(false));
    }
    this.emit();
  }

  setDucked(ducked: boolean) {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    this.syncOutputMix();
    this.emit();
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('ARKUMA_AMBIENT_ENABLED', String(enabled));
    }
    if (enabled && this.shouldPlayAudio()) {
      this.ensureEngineStarted().then(() => this.applyProfileTargets(false));
    } else {
      this.syncOutputMix();
      this.stopPulseLoop();
    }
    this.emit();
  }

  toggleEnabled() {
    this.setEnabled(!this.enabled);
  }

  setVolume(val: number) {
    const clamped = Math.max(0, Math.min(1, val));
    this.volume = clamped;
    if (typeof window !== 'undefined') {
      localStorage.setItem('ARKUMA_AMBIENT_VOL', String(clamped));
    }
    this.syncOutputMix();
    this.emit();
  }

  updateContext(next: AmbientAudioContextState) {
    const prevPhase = this.contextState.phase;
    const phaseChanged = prevPhase !== next.phase;
    const quadrantChanged = this.contextState.quadrant !== next.quadrant;
    const hullDelta = Math.abs(this.contextState.hullPct - next.hullPct);
    const stressDelta = Math.abs(this.contextState.stressPct - next.stressPct);

    this.contextState = { ...next };

    if (!this.shouldPlayAudio()) {
      this.syncOutputMix();
      this.stopPulseLoop();
      if (phaseChanged) {
        this.emit();
      }
      return;
    }

    this.ensureEngineStarted().then(() => {
      this.applyProfileTargets(phaseChanged);
      if (phaseChanged && prevPhase !== 'standby') {
        if (
          next.phase === 'danger' ||
          next.phase === 'anomaly' ||
          next.phase === 'mission_early' ||
          next.phase === 'mission_climax'
        ) {
          this.triggerPhaseTransitionSwell(next.phase);
        }
      }
      if (phaseChanged || quadrantChanged || hullDelta >= 8 || stressDelta >= 8) {
        this.emit();
      }
    });
  }

  private async ensureEngineStarted(): Promise<boolean> {
    if (typeof window === 'undefined') return false;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        // Blocked until user interaction
        return false;
      }
    }

    if (!this.nodesBuilt) {
      this.buildAudioGraph(this.ctx);
    }

    this.syncOutputMix();
    this.ensurePulseLoop();
    return this.ctx.state === 'running';
  }

  private buildAudioGraph(ctx: AudioContext) {
    if (this.nodesBuilt) return;
    this.nodesBuilt = true;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.03;
    compressor.release.value = 0.25;

    const master = ctx.createGain();
    master.gain.value = 0;

    const duck = ctx.createGain();
    duck.gain.value = this.ducked ? 0.42 : 1.0;

    duck.connect(master);
    master.connect(compressor);
    compressor.connect(ctx.destination);

    // Dark cosmic delay bus for sparse sonar / anomaly shimmer events
    const echoIn = ctx.createGain();
    echoIn.gain.value = 0.45;
    const echoDelay = ctx.createDelay(2.0);
    echoDelay.delayTime.value = 0.62;
    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 460;
    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = 0.44;

    echoIn.connect(echoDelay);
    echoDelay.connect(echoFilter);
    echoFilter.connect(echoFeedback);
    echoFeedback.connect(echoDelay);
    echoFilter.connect(duck);

    // Layer 1: Sub-bass fundamental + fifth/tritone undertone
    const subFilter = ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.value = 150;
    subFilter.Q.value = 1.2;

    const subGain = ctx.createGain();
    subGain.gain.value = 0.0001;

    const subOsc1 = ctx.createOscillator();
    subOsc1.type = 'sine';
    subOsc1.frequency.value = 36.71;

    const subOsc2 = ctx.createOscillator();
    subOsc2.type = 'triangle';
    subOsc2.frequency.value = 55.06;

    const subOsc2Gain = ctx.createGain();
    subOsc2Gain.gain.value = 0.55;

    subOsc1.connect(subFilter);
    subOsc2.connect(subOsc2Gain);
    subOsc2Gain.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(duck);

    // Layer 2: Detuned dark low-frequency harmonic pad
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 220;
    padFilter.Q.value = 2.2;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.0001;

    const padOscA = ctx.createOscillator();
    padOscA.type = 'triangle';
    padOscA.frequency.value = 73.42;
    padOscA.detune.value = -8;

    const padOscB = ctx.createOscillator();
    padOscB.type = 'triangle';
    padOscB.frequency.value = 73.42;
    padOscB.detune.value = 8;

    const padOscC = ctx.createOscillator();
    padOscC.type = 'sine';
    padOscC.frequency.value = 110.13;

    padOscA.connect(padFilter);
    padOscB.connect(padFilter);
    padOscC.connect(padFilter);
    padFilter.connect(padGain);
    padGain.connect(duck);

    // Layer 3: Deep space Brownian noise wind / hull vibration
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = createBrownNoiseBuffer(ctx, 6);
    noiseSource.loop = true;

    const noiseBandpass = ctx.createBiquadFilter();
    noiseBandpass.type = 'bandpass';
    noiseBandpass.frequency.value = 140;
    noiseBandpass.Q.value = 1.6;

    const noiseLowpass = ctx.createBiquadFilter();
    noiseLowpass.type = 'lowpass';
    noiseLowpass.frequency.value = 280;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.0001;

    noiseSource.connect(noiseBandpass);
    noiseBandpass.connect(noiseLowpass);
    noiseLowpass.connect(noiseGain);
    noiseGain.connect(duck);

    // LFO 1: Slow breathing amplitude modulation on sub-bass
    const breathLfo = ctx.createOscillator();
    breathLfo.type = 'sine';
    breathLfo.frequency.value = 0.08;
    const breathLfoGain = ctx.createGain();
    breathLfoGain.gain.value = 0.06;
    breathLfo.connect(breathLfoGain);
    breathLfoGain.connect(subGain.gain);

    // LFO 2: Slow filter cutoff sweep on dark harmonic pad & noise
    const filterLfo = ctx.createOscillator();
    filterLfo.type = 'sine';
    filterLfo.frequency.value = 0.05;
    const filterLfoGain = ctx.createGain();
    filterLfoGain.gain.value = 55;
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(padFilter.frequency);
    filterLfoGain.connect(noiseBandpass.frequency);

    // Start continuous oscillators & loop buffer
    subOsc1.start();
    subOsc2.start();
    padOscA.start();
    padOscB.start();
    padOscC.start();
    noiseSource.start();
    breathLfo.start();
    filterLfo.start();

    this.masterGain = master;
    this.duckGain = duck;
    this.echoInput = echoIn;

    this.subOsc1 = subOsc1;
    this.subOsc2 = subOsc2;
    this.subFilter = subFilter;
    this.subGainNode = subGain;

    this.padOscA = padOscA;
    this.padOscB = padOscB;
    this.padOscC = padOscC;
    this.padFilter = padFilter;
    this.padGainNode = padGain;

    this.noiseSource = noiseSource;
    this.noiseBandpass = noiseBandpass;
    this.noiseLowpass = noiseLowpass;
    this.noiseGainNode = noiseGain;

    this.breathLfo = breathLfo;
    this.breathLfoGain = breathLfoGain;
    this.filterLfo = filterLfo;
    this.filterLfoGain = filterLfoGain;
  }

  private syncOutputMix() {
    if (!this.ctx || !this.masterGain || !this.duckGain) return;
    const now = this.ctx.currentTime;
    const activeTarget = this.shouldPlayAudio() ? this.volume : 0;
    const duckTarget = this.ducked ? 0.42 : 1.0;

    this.masterGain.gain.setTargetAtTime(activeTarget, now, 0.45);
    this.duckGain.gain.setTargetAtTime(duckTarget, now, 0.35);
  }

  private applyProfileTargets(immediatePhaseTransition: boolean) {
    if (!this.ctx || !this.nodesBuilt) return;

    const now = this.ctx.currentTime;
    const tau = immediatePhaseTransition ? 0.85 : 0.6;
    const profile = PHASE_PROFILES[this.contextState.phase] || PHASE_PROFILES.exploration;
    const quadMult = QUADRANT_PITCH_MULTIPLIER[this.contextState.quadrant] ?? 1.0;

    // Tension modifiers from live ship hull & crew stress
    const lowHullFactor = Math.max(0, (45 - this.contextState.hullPct) / 45); // 0 to 1 when hull < 45%
    const highStressFactor = Math.max(0, (this.contextState.stressPct - 55) / 45); // 0 to 1 when stress > 55%
    const tension = Math.min(1, lowHullFactor * 0.65 + highStressFactor * 0.55);

    const diffBoost =
      this.contextState.missionDifficulty === 'Hard'
        ? 1.08
        : this.contextState.missionDifficulty === 'Easy'
        ? 0.92
        : 1.0;

    const rootHz = profile.baseRootHz * quadMult;
    const secondRatio = tension > 0.65 ? Math.min(profile.subIntervalRatio, 1.414) : profile.subIntervalRatio;

    // Update oscillators smoothly
    this.subOsc1?.frequency.setTargetAtTime(rootHz, now, tau);
    this.subOsc2?.frequency.setTargetAtTime(rootHz * secondRatio, now, tau);
    this.subFilter?.frequency.setTargetAtTime(145 + tension * 55, now, tau);
    this.subGainNode?.gain.setTargetAtTime(profile.subGain * (1 + tension * 0.14), now, tau);

    if (this.padOscA && this.padOscB && this.padOscC) {
      if (this.padOscA.type !== profile.padWaveform) {
        this.padOscA.type = profile.padWaveform;
        this.padOscB.type = profile.padWaveform;
      }
      this.padOscA.frequency.setTargetAtTime(rootHz * 2, now, tau);
      this.padOscB.frequency.setTargetAtTime(rootHz * 2, now, tau);
      this.padOscC.frequency.setTargetAtTime(rootHz * secondRatio * 2, now, tau);

      const detune = profile.detuneCents + tension * 7;
      this.padOscA.detune.setTargetAtTime(-detune, now, tau);
      this.padOscB.detune.setTargetAtTime(detune, now, tau);
    }

    const cutoff = Math.max(120, profile.padFilterHz * diffBoost - lowHullFactor * 45);
    this.padFilter?.frequency.setTargetAtTime(cutoff, now, tau);
    this.padFilter?.Q.setTargetAtTime(profile.padFilterQ + tension * 0.8, now, tau);
    this.padGainNode?.gain.setTargetAtTime(profile.padGain, now, tau);

    this.noiseBandpass?.frequency.setTargetAtTime(profile.noiseCenterHz, now, tau);
    this.noiseLowpass?.frequency.setTargetAtTime(240 + tension * 90, now, tau);
    this.noiseGainNode?.gain.setTargetAtTime(profile.noiseGain * (1 + tension * 0.25), now, tau);

    this.breathLfo?.frequency.setTargetAtTime(profile.breathRateHz + tension * 0.08, now, tau);
    this.breathLfoGain?.gain.setTargetAtTime(0.05 + tension * 0.05, now, tau);
    this.filterLfo?.frequency.setTargetAtTime(profile.filterSweepRateHz + tension * 0.05, now, tau);
    this.filterLfoGain?.gain.setTargetAtTime(45 + tension * 45, now, tau);

    this.syncOutputMix();
    this.ensurePulseLoop();
  }

  private triggerPhaseTransitionSwell(phase: AmbientPhase) {
    if (!this.ctx || !this.duckGain || !this.shouldPlayAudio()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const startHz = phase === 'danger' ? 110 : phase === 'anomaly' ? 155 : 92;
    const endHz = phase === 'danger' ? 32 : phase === 'anomaly' ? 54 : 38;

    osc.type = phase === 'anomaly' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + 1.35);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(phase === 'danger' ? 280 : 230, now);
    filter.frequency.exponentialRampToValueAtTime(85, now + 1.35);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.duckGain);
    if (this.echoInput) {
      gain.connect(this.echoInput);
    }

    osc.start(now);
    osc.stop(now + 1.5);
  }

  private ensurePulseLoop() {
    if (typeof window === 'undefined') return;
    if (!this.shouldPlayAudio()) {
      this.stopPulseLoop();
      return;
    }
    if (this.pulseTimeout !== null) return;

    const scheduleNext = () => {
      if (!this.shouldPlayAudio()) {
        this.pulseTimeout = null;
        return;
      }
      this.emitAtmosphericPulse();
      const profile = PHASE_PROFILES[this.contextState.phase] || PHASE_PROFILES.exploration;
      const jitter = 0.85 + Math.random() * 0.3;
      const stressSpeedup = this.contextState.stressPct > 70 ? 0.82 : 1.0;
      const delayMs = Math.max(1400, Math.round(profile.pulseIntervalMs * jitter * stressSpeedup));
      this.pulseTimeout = window.setTimeout(scheduleNext, delayMs);
    };

    const initialProfile = PHASE_PROFILES[this.contextState.phase] || PHASE_PROFILES.exploration;
    this.pulseTimeout = window.setTimeout(scheduleNext, Math.min(2400, initialProfile.pulseIntervalMs * 0.5));
  }

  private stopPulseLoop() {
    if (this.pulseTimeout !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.pulseTimeout);
      this.pulseTimeout = null;
    }
  }

  private emitAtmosphericPulse() {
    if (!this.ctx || !this.duckGain || this.ctx.state !== 'running' || !this.shouldPlayAudio()) {
      return;
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const profile = PHASE_PROFILES[this.contextState.phase] || PHASE_PROFILES.exploration;
    const quadMult = QUADRANT_PITCH_MULTIPLIER[this.contextState.quadrant] ?? 1.0;
    const rootHz = profile.baseRootHz * quadMult;

    if (profile.pulseKind === 'heartbeat') {
      // Double low-frequency sub-thump (lub-dub) for red alert / extraction climax
      [0, 0.34].forEach((offset, idx) => {
        if (!this.duckGain) return;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 58 : 49, now + offset);
        osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.32);

        filter.type = 'lowpass';
        filter.frequency.value = 140;

        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.16, now + offset + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.42);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.duckGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.45);
      });
      return;
    }

    if (profile.pulseKind === 'shimmer') {
      // Eerie low-mid glassy anomaly harmonic swell into dark echo bus
      const ratios = [3, 3 * 1.189, 4];
      const pick = ratios[Math.floor(Math.random() * ratios.length)];
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(rootHz * pick, now);
      osc.frequency.linearRampToValueAtTime(rootHz * pick * 0.985, now + 2.2);

      filter.type = 'lowpass';
      filter.frequency.value = 340;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.duckGain);
      if (this.echoInput) gain.connect(this.echoInput);

      osc.start(now);
      osc.stop(now + 2.5);
      return;
    }

    if (profile.pulseKind === 'tactical') {
      // Sub-harmonic away-team telemetry thrum
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(rootHz * 2, now);
      osc.frequency.exponentialRampToValueAtTime(rootHz * 1.5, now + 0.55);

      filter.type = 'lowpass';
      filter.frequency.value = 190;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.duckGain);
      if (this.echoInput) gain.connect(this.echoInput);

      osc.start(now);
      osc.stop(now + 0.9);
      return;
    }

    if (profile.pulseKind === 'resolve') {
      // Warm resolved fifth sub-swell
      [2, 3].forEach((mult) => {
        if (!this.duckGain) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(rootHz * mult, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.45);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
        osc.connect(gain);
        gain.connect(this.duckGain);
        if (this.echoInput) gain.connect(this.echoInput);
        osc.start(now);
        osc.stop(now + 2.1);
      });
      return;
    }

    // Default 'sonar' or 'engine': distant deep-space echo ping / warp core swell
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const basePing = profile.pulseKind === 'engine' ? rootHz * 2 : rootHz * 3.5;
    osc.frequency.setValueAtTime(basePing, now);
    osc.frequency.exponentialRampToValueAtTime(basePing * 0.72, now + 1.1);

    filter.type = 'lowpass';
    filter.frequency.value = 260;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.duckGain);
    if (this.echoInput) gain.connect(this.echoInput);

    osc.start(now);
    osc.stop(now + 1.4);
  }
}

export const ambientAudioManager = new AmbientSpaceAudioEngine();
