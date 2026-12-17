// Web Audio API Procedural Sound Synthesizer & Soundtrack Player for Arkuma
import { ambientAudioManager } from './ambientAudio';

export interface SoundtrackTrack {
  id: string;
  name: string;
  url: string;
  source: 'synth' | 'bundled' | 'uploaded';
}

export interface SoundtrackSnapshot {
  tracks: SoundtrackTrack[];
  currentIndex: number;
  isPlaying: boolean;
  volume: number;
  error: string | null;
}

interface SynthSongConfig {
  id: string;
  name: string;
  bpm: number;
  totalBars: number;
  padFilterHz: number;
  padWaveform: OscillatorType;
  arpWaveform: OscillatorType;
  bassPulse: boolean;
  /** Each chord is an array of MIDI note numbers [bass, pad1, pad2, pad3] */
  chords: number[][];
  /** Offset indices into chord+scale MIDI notes for 8 eighth-note steps per bar (null = rest) */
  arpPattern: (number | null)[];
  shimmerOffsetSemitones: number;
}

const SYNTH_SONGS: SynthSongConfig[] = [
  {
    id: 'synth-uncharted-worlds',
    name: 'Uncharted Worlds',
    bpm: 72,
    totalBars: 16,
    padFilterHz: 780,
    padWaveform: 'sawtooth',
    arpWaveform: 'triangle',
    bassPulse: true,
    // C#m -> A -> E -> B (Mysterious Dorian analog arpeggio)
    chords: [
      [37, 49, 56, 61, 64, 68],
      [33, 45, 52, 57, 61, 64],
      [40, 52, 59, 64, 68, 71],
      [35, 47, 54, 59, 63, 66]
    ],
    arpPattern: [2, 3, 4, 5, 4, 3, 4, 5],
    shimmerOffsetSemitones: 12
  },
  {
    id: 'synth-vigil-void',
    name: 'Vigil in the Void',
    bpm: 62,
    totalBars: 16,
    padFilterHz: 620,
    padWaveform: 'sawtooth',
    arpWaveform: 'sine',
    bassPulse: false,
    // Dm -> Bb -> Gm -> Asus4 (Melancholic cosmic pads + glassy echoes)
    chords: [
      [38, 50, 57, 62, 65, 69],
      [34, 46, 53, 58, 62, 65],
      [31, 43, 50, 55, 58, 62],
      [33, 45, 52, 57, 62, 64]
    ],
    arpPattern: [3, null, 5, 4, null, 2, 4, null],
    shimmerOffsetSemitones: 19
  },
  {
    id: 'synth-sovereign-horizon',
    name: 'Sovereign Horizon',
    bpm: 66,
    totalBars: 16,
    padFilterHz: 520,
    padWaveform: 'sawtooth',
    arpWaveform: 'sawtooth',
    bassPulse: true,
    // F# Phrygian: F#m -> G -> Em -> F#m (Dark ominous Reaper-era tension)
    chords: [
      [30, 42, 49, 54, 57, 61],
      [31, 43, 50, 55, 59, 62],
      [28, 40, 47, 52, 55, 59],
      [30, 42, 49, 54, 57, 60]
    ],
    arpPattern: [1, 2, 4, null, 5, 4, 2, null],
    shimmerOffsetSemitones: 7
  },
  {
    id: 'synth-citadel-nocturne',
    name: 'Citadel Nocturne',
    bpm: 74,
    totalBars: 16,
    padFilterHz: 860,
    padWaveform: 'triangle',
    arpWaveform: 'sine',
    bassPulse: false,
    // Em -> Cmaj7 -> Am9 -> Bsus4 (Serene futuristic station night-watch)
    chords: [
      [40, 52, 59, 64, 67, 71],
      [36, 48, 55, 60, 64, 71],
      [33, 45, 52, 57, 60, 71],
      [35, 47, 54, 59, 64, 66]
    ],
    arpPattern: [2, 4, 5, 3, 4, 5, 3, 2],
    shimmerOffsetSemitones: 12
  },
  {
    id: 'synth-prothean-relay',
    name: 'Prothean Relay Echo',
    bpm: 78,
    totalBars: 16,
    padFilterHz: 740,
    padWaveform: 'sawtooth',
    arpWaveform: 'triangle',
    bassPulse: true,
    // Bm -> G -> D -> F#m (Hypnotic deep-space relay sequence)
    chords: [
      [35, 47, 54, 59, 62, 66],
      [31, 43, 50, 55, 59, 62],
      [38, 50, 57, 62, 66, 69],
      [30, 42, 49, 54, 57, 61]
    ],
    arpPattern: [1, 3, 4, 2, 5, 3, 4, 2],
    shimmerOffsetSemitones: 12
  }
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const bundledAudioModules = import.meta.glob('../assets/audio/*.{mp3,wav,ogg,m4a,flac,webm}', {
  eager: true,
  query: '?url',
  import: 'default'
}) as Record<string, string>;

function formatTrackName(pathOrName: string): string {
  const filename = pathOrName.split('/').pop() || pathOrName;
  return filename
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
}

const DB_NAME = 'arkuma_soundtrack_db';
const STORE_NAME = 'tracks';

interface StoredAudioRecord {
  id: string;
  name: string;
  blob: Blob;
  addedAt: number;
}

function openTrackDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open soundtrack DB'));
  });
}

async function readStoredTracks(): Promise<StoredAudioRecord[]> {
  try {
    const db = await openTrackDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as StoredAudioRecord[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function saveStoredTrack(record: StoredAudioRecord): Promise<void> {
  try {
    const db = await openTrackDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore storage quota errors cleanly
  }
}

async function deleteStoredTrack(id: string): Promise<void> {
  try {
    const db = await openTrackDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore
  }
}

class SoundtrackManager {
  private audio: HTMLAudioElement | null = null;
  private synthCtx: AudioContext | null = null;
  private synthMasterGain: GainNode | null = null;
  private synthDelayInput: GainNode | null = null;
  private synthTimer: number | null = null;
  private synthAdvanceTimeout: number | null = null;
  private activeSynthStops: Array<() => void> = [];
  private tracks: SoundtrackTrack[] = [];
  private currentIndex = 0;
  private isPlaying = false;
  private volume = 0.45;
  private error: string | null = null;
  private mutedByGlobal = false;
  private listeners = new Set<(snap: SoundtrackSnapshot) => void>();
  private initialized = false;

  constructor() {
    const builtInSynthTracks: SoundtrackTrack[] = SYNTH_SONGS.map((song) => ({
      id: song.id,
      name: song.name,
      url: '',
      source: 'synth'
    }));

    const bundled = Object.entries(bundledAudioModules)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([path, url], idx) => ({
        id: `bundled-${idx}-${path}`,
        name: formatTrackName(path),
        url,
        source: 'bundled' as const
      }));

    this.tracks = [...builtInSynthTracks, ...bundled];

    if (typeof window !== 'undefined') {
      const savedVol = localStorage.getItem('ARKUMA_MUSIC_VOL');
      if (savedVol !== null) {
        const parsed = Number(savedVol);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          this.volume = parsed;
        }
      }
      this.hydrateFromIndexedDb();
    }
  }

  private async hydrateFromIndexedDb() {
    if (this.initialized) return;
    this.initialized = true;
    const stored = await readStoredTracks();
    if (stored.length > 0) {
      stored.sort((a, b) => a.addedAt - b.addedAt);
      const uploadedTracks: SoundtrackTrack[] = stored.map((rec) => ({
        id: rec.id,
        name: rec.name,
        url: URL.createObjectURL(rec.blob),
        source: 'uploaded'
      }));
      this.tracks = [...this.tracks, ...uploadedTracks];
      this.emit();
    }
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      const el = new Audio();
      el.preload = 'auto';
      el.volume = this.mutedByGlobal ? 0 : this.volume;
      el.addEventListener('ended', () => {
        this.nextTrack();
      });
      el.addEventListener('error', () => {
        this.error = 'Unable to decode selected audio track.';
        this.isPlaying = false;
        this.emit();
      });
      this.audio = el;
    }
    return this.audio;
  }

  private async ensureSynthBus(): Promise<AudioContext | null> {
    if (typeof window === 'undefined') return null;
    if (!this.synthCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.mutedByGlobal ? 0 : this.volume;
      master.connect(ctx.destination);

      // Cosmic Mass Effect-style warm feedback delay bus
      const delayInput = ctx.createGain();
      delayInput.gain.value = 0.42;
      const delayNode = ctx.createDelay(1.0);
      delayNode.delayTime.value = 0.39;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1650;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.4;

      delayInput.connect(delayNode);
      delayNode.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(delayNode);
      delayFilter.connect(master);

      this.synthCtx = ctx;
      this.synthMasterGain = master;
      this.synthDelayInput = delayInput;
    }

    if (this.synthCtx.state === 'suspended') {
      try {
        await this.synthCtx.resume();
      } catch {
        // Ignore if autoplay blocked until next gesture
      }
    }

    this.syncSynthVolume();
    return this.synthCtx;
  }

  private syncSynthVolume() {
    if (!this.synthCtx || !this.synthMasterGain) return;
    const target = this.mutedByGlobal ? 0 : this.volume;
    this.synthMasterGain.gain.setTargetAtTime(target, this.synthCtx.currentTime, 0.05);
  }

  private stopSynthPlayback() {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.synthAdvanceTimeout !== null) {
      window.clearTimeout(this.synthAdvanceTimeout);
      this.synthAdvanceTimeout = null;
    }
    while (this.activeSynthStops.length > 0) {
      const stopFn = this.activeSynthStops.pop();
      try {
        stopFn?.();
      } catch {
        // Ignore already stopped oscillators
      }
    }
  }

  private scheduleSynthNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    waveform: OscillatorType,
    cutoffHz: number,
    sendDelay: boolean
  ) {
    if (!this.synthMasterGain) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = waveform;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(Math.max(200, cutoffHz * 1.4), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, cutoffHz * 0.55), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.synthMasterGain);
    if (sendDelay && this.synthDelayInput) {
      gain.connect(this.synthDelayInput);
    }

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);

    this.activeSynthStops.push(() => {
      try {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.03);
        osc.stop(now + 0.08);
      } catch {
        // Ignore
      }
    });
  }

  private scheduleSynthPad(
    ctx: AudioContext,
    freqs: number[],
    startTime: number,
    duration: number,
    cutoffHz: number,
    waveform: OscillatorType
  ) {
    if (!this.synthMasterGain) return;
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    filter.type = 'lowpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(cutoffHz * 0.55, startTime);
    filter.frequency.linearRampToValueAtTime(cutoffHz * 1.25, startTime + duration * 0.55);
    filter.frequency.linearRampToValueAtTime(cutoffHz * 0.65, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.085, startTime + Math.min(0.85, duration * 0.25));
    gain.gain.setValueAtTime(0.08, startTime + duration * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    filter.connect(gain);
    gain.connect(this.synthMasterGain);

    const padOscs: OscillatorNode[] = [];
    freqs.forEach((f) => {
      [-7, 7].forEach((detuneCents) => {
        const osc = ctx.createOscillator();
        osc.type = waveform;
        osc.frequency.setValueAtTime(f, startTime);
        osc.detune.setValueAtTime(detuneCents, startTime);
        osc.connect(filter);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.06);
        padOscs.push(osc);
      });
    });

    this.activeSynthStops.push(() => {
      try {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.04);
        padOscs.forEach((o) => {
          try {
            o.stop(now + 0.1);
          } catch {
            // Ignore
          }
        });
      } catch {
        // Ignore
      }
    });
  }

  private async startSynthSong(song: SynthSongConfig, playbackSessionId: number) {
    this.stopSynthPlayback();
    const ctx = await this.ensureSynthBus();
    if (!ctx || !this.isPlaying) return;

    const eighthDuration = 60 / song.bpm / 2; // 8 eighth-notes per 4/4 bar
    const barDuration = eighthDuration * 8;
    const totalSteps = song.totalBars * 8;

    let stepIndex = 0;
    let nextStepTime = ctx.currentTime + 0.06;
    let advanceScheduled = false;

    const tick = () => {
      if (!this.isPlaying || this.tracks[this.currentIndex]?.id !== song.id) {
        this.stopSynthPlayback();
        return;
      }
      // Trim stale cleanup callbacks periodically
      if (this.activeSynthStops.length > 64) {
        this.activeSynthStops.splice(0, this.activeSynthStops.length - 32);
      }

      while (stepIndex < totalSteps && nextStepTime < ctx.currentTime + 0.28) {
        const barIndex = Math.floor(stepIndex / 8);
        const stepInBar = stepIndex % 8;
        const chord = song.chords[barIndex % song.chords.length];

        // Pad chord + deep sub drone at the start of every bar
        if (stepInBar === 0) {
          const padFreqs = [chord[1], chord[2], chord[3]].map(midiToFreq);
          this.scheduleSynthPad(
            ctx,
            padFreqs,
            nextStepTime,
            barDuration * 0.98,
            song.padFilterHz,
            song.padWaveform
          );

          // Sub bass root
          if (!song.bassPulse) {
            this.scheduleSynthNote(
              ctx,
              midiToFreq(chord[0]),
              nextStepTime,
              barDuration * 0.92,
              0.16,
              'sine',
              260,
              false
            );
          }
        }

        // Pulsing analog ME1 bassline (on 8th notes when enabled)
        if (song.bassPulse) {
          const accent = stepInBar % 2 === 0 ? 0.14 : 0.085;
          this.scheduleSynthNote(
            ctx,
            midiToFreq(chord[0]),
            nextStepTime,
            eighthDuration * 0.82,
            accent,
            'sawtooth',
            stepInBar % 4 === 0 ? 340 : 250,
            false
          );
        }

        // Hypnotic arpeggio / melody pluck
        const arpChoice = song.arpPattern[stepInBar];
        if (arpChoice !== null && chord[arpChoice] !== undefined) {
          const arpFreq = midiToFreq(chord[arpChoice]);
          this.scheduleSynthNote(
            ctx,
            arpFreq,
            nextStepTime,
            eighthDuration * 1.35,
            0.09,
            song.arpWaveform,
            1350,
            true
          );
        }

        // Celestial shimmer chime on phrase peaks
        if ((barIndex % 2 === 0 && stepInBar === 0) || (barIndex % 2 === 1 && stepInBar === 4)) {
          const bellNote = chord[4] + song.shimmerOffsetSemitones;
          this.scheduleSynthNote(
            ctx,
            midiToFreq(bellNote),
            nextStepTime,
            eighthDuration * 3.5,
            0.045,
            'sine',
            2200,
            true
          );
        }

        stepIndex += 1;
        nextStepTime += eighthDuration;
      }

      if (stepIndex >= totalSteps && !advanceScheduled) {
        advanceScheduled = true;
        const msUntilEnd = Math.max(150, (nextStepTime - ctx.currentTime) * 1000);
        this.synthAdvanceTimeout = window.setTimeout(() => {
          this.synthAdvanceTimeout = null;
          if (this.isPlaying && this.playbackToken === playbackSessionId) {
            this.nextTrack();
          }
        }, msUntilEnd);
      }
    };

    tick();
    this.synthTimer = window.setInterval(tick, 110);
  }

  private playbackToken = 0;

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }

  getSnapshot(): SoundtrackSnapshot {
    return {
      tracks: [...this.tracks],
      currentIndex: this.currentIndex,
      isPlaying: this.isPlaying,
      volume: this.volume,
      error: this.error
    };
  }

  subscribe(listener: (snap: SoundtrackSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  setGlobalMute(muted: boolean) {
    this.mutedByGlobal = muted;
    if (this.audio) {
      this.audio.volume = muted ? 0 : this.volume;
    }
    this.syncSynthVolume();
  }

  async playTrack(index: number) {
    if (this.tracks.length === 0) return;
    const safeIdx = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
    this.currentIndex = safeIdx;
    this.error = null;
    this.playbackToken += 1;
    const token = this.playbackToken;

    const track = this.tracks[safeIdx];

    if (track.source === 'synth') {
      if (this.audio) {
        this.audio.pause();
      }
      const song = SYNTH_SONGS.find((s) => s.id === track.id) || SYNTH_SONGS[0];
      this.isPlaying = true;
      this.emit();
      await this.startSynthSong(song, token);
      return;
    }

    // Standard bundled / uploaded HTMLAudio track
    this.stopSynthPlayback();
    const el = this.ensureAudio();
    if (!el) return;

    if (el.src !== track.url) {
      el.src = track.url;
    }
    el.volume = this.mutedByGlobal ? 0 : this.volume;

    try {
      await el.play();
      this.isPlaying = true;
    } catch {
      this.isPlaying = false;
      this.error = 'Playback blocked until user interaction.';
    }
    this.emit();
  }

  async togglePlay() {
    if (this.tracks.length === 0) return;

    if (this.isPlaying) {
      this.playbackToken += 1;
      this.stopSynthPlayback();
      if (this.audio) {
        this.audio.pause();
      }
      this.isPlaying = false;
      this.emit();
      return;
    }

    await this.playTrack(this.currentIndex);
  }

  async nextTrack() {
    if (this.tracks.length === 0) return;
    const nextIdx = (this.currentIndex + 1) % this.tracks.length;
    await this.playTrack(nextIdx);
  }

  async prevTrack() {
    if (this.tracks.length === 0) return;
    const prevIdx = (this.currentIndex - 1 + this.tracks.length) % this.tracks.length;
    await this.playTrack(prevIdx);
  }

  setVolume(val: number) {
    const clamped = Math.max(0, Math.min(1, val));
    this.volume = clamped;
    if (typeof window !== 'undefined') {
      localStorage.setItem('ARKUMA_MUSIC_VOL', String(clamped));
    }
    if (this.audio) {
      this.audio.volume = this.mutedByGlobal ? 0 : clamped;
    }
    this.syncSynthVolume();
    this.emit();
  }

  async addUserTracks(files: FileList | File[]) {
    const fileArray = Array.from(files).filter(
      (f) => f.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i.test(f.name)
    );
    if (fileArray.length === 0) {
      this.error = 'No supported audio files selected (MP3, WAV, OGG, M4A, FLAC).';
      this.emit();
      return;
    }

    this.error = null;
    const firstNewIndex = this.tracks.length;

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const id = `user-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`;
      const name = formatTrackName(file.name);
      const url = URL.createObjectURL(file);
      await saveStoredTrack({ id, name, blob: file, addedAt: Date.now() + i });
      this.tracks.push({ id, name, url, source: 'uploaded' });
    }

    this.emit();
    if (!this.isPlaying) {
      await this.playTrack(firstNewIndex);
    }
  }

  async removeTrack(id: string) {
    const idx = this.tracks.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const target = this.tracks[idx];
    if (target.source !== 'uploaded') return;

    URL.revokeObjectURL(target.url);
    await deleteStoredTrack(id);
    this.tracks.splice(idx, 1);

    if (this.tracks.length === 0) {
      this.stopSynthPlayback();
      if (this.audio) {
        this.audio.pause();
        this.audio.removeAttribute('src');
      }
      this.currentIndex = 0;
      this.isPlaying = false;
    } else if (idx === this.currentIndex) {
      this.currentIndex = this.currentIndex % this.tracks.length;
      if (this.isPlaying) {
        await this.playTrack(this.currentIndex);
        return;
      }
    } else if (idx < this.currentIndex) {
      this.currentIndex = Math.max(0, this.currentIndex - 1);
    }
    this.emit();
  }
}

export const soundtrackManager = new SoundtrackManager();

soundtrackManager.subscribe((snap) => {
  ambientAudioManager.setDucked(snap.isPlaying);
});

class SoundManager {
  private ctx: AudioContext | null = null;
  private _enabled: boolean = true;

  get enabled(): boolean {
    return this._enabled;
  }

  set enabled(val: boolean) {
    this._enabled = val;
    soundtrackManager.setGlobalMute(!val);
    ambientAudioManager.setGlobalMute(!val);
  }

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playClick() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {
      // Audio autoplay policy fallback
    }
  }

  playSuccess() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.12, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.25);
      });
    } catch {}
  }

  playFailure() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.35);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    } catch {}
  }

  playWarp() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.4);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.8);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    } catch {}
  }

  playHail() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [440, 554, 659, 880].forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.09, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.22);
      });
    } catch {}
  }

  playDiceRoll() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      for (let i = 0; i < 5; i++) {
        const time = this.ctx.currentTime + i * 0.05;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(400 + Math.random() * 400, time);
        gain.gain.setValueAtTime(0.04, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(time);
        osc.stop(time + 0.04);
      }
    } catch {}
  }
}

export const soundManager = new SoundManager();
