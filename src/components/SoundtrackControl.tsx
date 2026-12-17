import React, { useEffect, useRef, useState } from 'react';
import {
  Music,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Upload,
  Trash2,
  X,
  AudioWaveform
} from 'lucide-react';
import { soundManager, soundtrackManager, SoundtrackSnapshot } from '../utils/sound';
import { ambientAudioManager, AmbientAudioSnapshot } from '../utils/ambientAudio';

export const SoundtrackControl: React.FC = () => {
  const [snap, setSnap] = useState<SoundtrackSnapshot>(soundtrackManager.getSnapshot());
  const [ambientSnap, setAmbientSnap] = useState<AmbientAudioSnapshot>(ambientAudioManager.getSnapshot());
  const [isOpen, setIsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubTrack = soundtrackManager.subscribe(setSnap);
    const unsubAmbient = ambientAudioManager.subscribe(setAmbientSnap);
    return () => {
      unsubTrack();
      unsubAmbient();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  const currentTrack = snap.tracks[snap.currentIndex];

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => {
          soundManager.playClick();
          setIsOpen((prev) => !prev);
        }}
        className={`p-1.5 rounded-lg border transition-colors flex items-center space-x-1.5 ${
          snap.isPlaying
            ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300'
            : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40'
        }`}
        title={
          currentTrack
            ? `Soundtrack: ${currentTrack.name} (${snap.isPlaying ? 'Playing' : 'Paused'})`
            : 'Soundtrack Player'
        }
      >
        <Music className="w-4 h-4" />
        <span className="hidden xl:inline text-[11px] font-mono-sci max-w-[100px] truncate">
          {snap.isPlaying && currentTrack ? currentTrack.name : 'Music'}
        </span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            soundtrackManager.addUserTracks(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3.5 z-50 text-slate-100">
          <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-800">
            <div className="flex items-center space-x-1.5">
              <Music className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-display font-bold text-white">
                Shipboard Soundtrack
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
              aria-label="Close soundtrack panel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Deep Space Low-Frequency Ambient Soundscape */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 mb-2.5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5">
                  <AudioWaveform className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="text-[11px] font-semibold text-white truncate">
                    Space Soundscape
                  </span>
                </div>
                <span className="text-[10px] font-mono-sci text-indigo-300/90 truncate block">
                  {ambientSnap.phaseLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  ambientAudioManager.toggleEnabled();
                }}
                className={`px-2 py-1 rounded text-[10px] font-mono-sci font-bold border transition-colors shrink-0 ${
                  ambientSnap.enabled
                    ? 'bg-indigo-600/80 border-indigo-400/60 text-white hover:bg-indigo-500'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {ambientSnap.enabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center space-x-2 text-[10px] font-mono-sci text-slate-400">
              <span>Amb</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(ambientSnap.volume * 100)}
                onChange={(e) => ambientAudioManager.setVolume(Number(e.target.value) / 100)}
                className="flex-1 accent-indigo-500 h-1.5 cursor-pointer"
                aria-label="Ambient soundscape volume"
              />
              <span className="tabular-nums w-8 text-right">{Math.round(ambientSnap.volume * 100)}</span>
            </div>
          </div>

          {snap.tracks.length === 0 ? (
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-center mb-3">
              <p className="text-xs text-slate-300 mb-1">No audio tracks loaded yet.</p>
              <p className="text-[11px] text-slate-400">
                Add MP3, WAV, OGG, M4A, or FLAC files to play your expedition soundtrack.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 mb-2.5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono-sci uppercase text-cyan-400 block">
                      {snap.isPlaying ? 'NOW PLAYING · LOOPING' : 'READY · LOOP 5 TRACKS'}
                    </span>
                    <span className="text-xs font-semibold text-white truncate block">
                      {currentTrack?.name || 'Select a track'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => soundtrackManager.prevTrack()}
                      className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300"
                      title="Previous track"
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => soundtrackManager.togglePlay()}
                      className="p-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white"
                      title={snap.isPlaying ? 'Pause' : 'Play'}
                    >
                      {snap.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => soundtrackManager.nextTrack()}
                      className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300"
                      title="Next track"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-[10px] font-mono-sci text-slate-400">
                  <span>Vol</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(snap.volume * 100)}
                    onChange={(e) => soundtrackManager.setVolume(Number(e.target.value) / 100)}
                    className="flex-1 accent-cyan-500 h-1.5 cursor-pointer"
                    aria-label="Soundtrack volume"
                  />
                  <span className="tabular-nums w-8 text-right">{Math.round(snap.volume * 100)}</span>
                </div>
              </div>

              <div className="max-h-36 overflow-y-auto space-y-1 mb-2.5 pr-1">
                {snap.tracks.map((track, idx) => {
                  const active = idx === snap.currentIndex;
                  return (
                    <div
                      key={track.id}
                      className={`flex items-center justify-between px-2 py-1.5 rounded text-xs transition-colors ${
                        active
                          ? 'bg-cyan-950/60 border border-cyan-600/50 text-cyan-200'
                          : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => soundtrackManager.playTrack(idx)}
                        className="flex-1 text-left truncate pr-2 font-mono-sci text-[11px]"
                      >
                        {idx + 1}. {track.name}
                      </button>
                      {track.source === 'uploaded' && (
                        <button
                          type="button"
                          onClick={() => soundtrackManager.removeTrack(track.id)}
                          className="p-1 text-slate-500 hover:text-rose-400"
                          title="Remove track"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {snap.error && (
            <p className="text-[11px] text-rose-400 font-mono-sci mb-2">{snap.error}</p>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono-sci font-semibold text-cyan-300 flex items-center justify-center space-x-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Add Audio Files</span>
          </button>
        </div>
      )}
    </div>
  );
};
