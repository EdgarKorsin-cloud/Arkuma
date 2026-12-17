import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { 
  Rocket, 
  Play, 
  RotateCcw, 
  BookOpen, 
  Building2, 
  Sparkles, 
  ShieldCheck, 
  Compass, 
  Volume2, 
  VolumeX,
  ArrowUpCircle,
  FolderArchive,
  Download,
  Upload,
  Maximize2,
  Power,
  Smartphone
} from 'lucide-react';
import { LOWER_DECKS_IMAGES, LowerDecksImage, MiniShipSpriteSVG } from './LowerDecksArt';
import { NavyRankBadge } from './NavyRankBadge';
import { SoundtrackControl } from './SoundtrackControl';
import {
  isStandalonePwa,
  isSteamDesktopRuntime,
  quitDesktopApp,
  toggleAppFullscreen
} from '../utils/platform';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface MainMenuProps {
  onStartNewJourney: () => void;
  onResumeJourney: () => void;
  onOpenCodex: () => void;
  onOpenEarthCommand: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartNewJourney,
  onResumeJourney,
  onOpenCodex,
  onOpenEarthCommand
}) => {
  const { state, soundEnabled, toggleSound, exportSaveJson, importSaveJson } = useGame();
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalledApp, setIsInstalledApp] = useState<boolean>(isStandalonePwa());
  const importInputRef = useRef<HTMLInputElement>(null);
  const isSteamDesktop = isSteamDesktopRuntime();

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalledApp(true);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleExportSave = () => {
    const json = exportSaveJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arkuma-save-day-${state.currentDay}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSaveNotice('Campaign save exported.');
    setTimeout(() => setSaveNotice(null), 3000);
  };

  const handleInstallAndroid = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setIsInstalledApp(true);
      setInstallPrompt(null);
    }
  };

  const canResume = state.inJourney && !state.journeyCompleted;

  return (
    <div className="relative min-h-screen bg-slate-950 flex flex-col justify-between overflow-hidden text-slate-100">
      {/* Background Starfield and Galactic Nebula Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.18),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_80%_60%,rgba(99,102,241,0.15),rgba(0,0,0,0))] pointer-events-none" />
      
      {/* Subtle Grid Lines */}
      <div 
        className="absolute inset-0 opacity-[0.07] pointer-events-none" 
        style={{
          backgroundImage: `linear-gradient(#38bdf8 1px, transparent 1px), linear-gradient(90deg, #38bdf8 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />

      {/* Top Header / Status bar */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-cyan-500 via-sky-600 to-amber-500 p-0.5 shadow-lg shadow-cyan-500/25">
            <div className="w-full h-full bg-slate-950 rounded-[7px] flex items-center justify-center">
              <MiniShipSpriteSVG type={state.ship?.type || 'Science'} className="w-7 h-7" />
            </div>
          </div>
          <div>
            <span className="text-xs font-mono-sci uppercase tracking-widest text-cyan-400 font-semibold block">
              UNITED EARTH DEEP EXPEDITION PROTOCOL
            </span>
            <span className="text-xs text-slate-400 font-mono-sci">
              Standard Temporal Horizon: 1,825 Solar Days (5 Years)
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <NavyRankBadge xp={state.playerXp ?? 0} compact />
          <SoundtrackControl />
          <button
            onClick={() => toggleAppFullscreen().catch(() => {})}
            className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
            title="Toggle Fullscreen (F11)"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={toggleSound}
            className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
            title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      {/* Main Center Content / 2D Animated Hero */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-1">
        {/* Left Column: Title, Synopsis & Primary Actions */}
        <div className="lg:col-span-6 text-left flex flex-col items-start">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded bg-amber-500/15 border border-amber-400/50 text-amber-300 text-xs font-mono-sci mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>SPACE STRATEGY ODYSSEY</span>
          </div>

          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight font-display mb-4">
            <span className="bg-gradient-to-r from-cyan-300 via-sky-100 to-amber-300 bg-clip-text text-transparent drop-shadow-sm">
              ARKUMA
            </span>
          </h1>

          <p className="max-w-xl text-slate-300 text-base mb-7 leading-relaxed font-light">
            Assemble a misfit-yet-elite starship crew, configure modular hull compartments, and navigate a 
            5-year journey across uncharted star systems, planetary frontiers, and 
            enigmatic alien civilizations. Every check and diplomatic hail decides whether you make it back to Earth Command.
          </p>

          {/* Primary Action Buttons */}
          <div className="w-full max-w-md flex flex-col space-y-3">
            {!canResume && state.miaMissions && state.miaMissions.some(m => !m.found) && (
              <div className="px-3 py-2 rounded-lg bg-rose-950/40 border border-rose-700/50 text-rose-200 text-xs font-mono-sci">
                <strong>MIA Alert:</strong> {state.miaMissions.filter(m => !m.found).map(m => m.shipName).join(', ')} &amp; crew unplayable. Survivors may still be located during new surveys and missions.
              </div>
            )}

            {canResume && (
              <button
                onClick={onResumeJourney}
                className="w-full group py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-display font-bold text-base tracking-wide flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/25 transition-all duration-200 transform hover:-translate-y-0.5"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Resume 5-Year Journey</span>
                <span className="text-xs font-mono-sci bg-emerald-950/50 px-2 py-0.5 rounded ml-2">
                  Day {state.currentDay}
                </span>
              </button>
            )}

            <button
              onClick={onStartNewJourney}
              className={`w-full group py-3.5 px-6 rounded-xl text-white font-display font-bold text-base tracking-wide flex items-center justify-center space-x-2 shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 ${
                canResume 
                  ? 'bg-slate-900 border border-cyan-500/40 hover:bg-slate-800 text-cyan-200' 
                  : 'bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-cyan-500/25'
              }`}
            >
              {canResume ? <RotateCcw className="w-5 h-5 text-cyan-400" /> : <Rocket className="w-5 h-5" />}
              <span>{canResume ? 'Commission New Journey' : 'Embark on 5-Year Journey'}</span>
            </button>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={onOpenEarthCommand}
                className="py-2.5 px-4 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 text-xs font-mono-sci flex items-center justify-center space-x-2 transition-colors"
              >
                <Building2 className="w-4 h-4 text-cyan-400" />
                <span>Earth Command</span>
              </button>

              <button
                onClick={onOpenCodex}
                className="py-2.5 px-4 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 text-xs font-mono-sci flex items-center justify-center space-x-2 transition-colors"
              >
                <BookOpen className="w-4 h-4 text-indigo-400" />
                <span>Journey Codex</span>
              </button>
            </div>

            {/* Portable Save Backup, Android Install & Steam Quit Controls */}
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                file.text().then((txt) => {
                  const res = importSaveJson(txt);
                  setSaveNotice(res.message);
                  setTimeout(() => setSaveNotice(null), 4000);
                });
                e.target.value = '';
              }}
            />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleExportSave}
                className="py-1.5 px-3 rounded-lg bg-slate-900/75 border border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-300 text-[11px] font-mono-sci inline-flex items-center space-x-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Save</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="py-1.5 px-3 rounded-lg bg-slate-900/75 border border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-300 text-[11px] font-mono-sci inline-flex items-center space-x-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import Save</span>
              </button>
              {!isInstalledApp && installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallAndroid}
                  className="py-1.5 px-3 rounded-lg bg-cyan-950/70 border border-cyan-500/50 hover:bg-cyan-900/70 text-cyan-200 text-[11px] font-mono-sci inline-flex items-center space-x-1.5 transition-colors"
                >
                  <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Install App</span>
                </button>
              )}
              {isSteamDesktop && (
                <button
                  type="button"
                  onClick={() => quitDesktopApp()}
                  className="py-1.5 px-3 rounded-lg bg-rose-950/60 border border-rose-700/50 hover:bg-rose-900/60 text-rose-200 text-[11px] font-mono-sci inline-flex items-center space-x-1.5 transition-colors"
                >
                  <Power className="w-3.5 h-3.5 text-rose-400" />
                  <span>Quit to Desktop</span>
                </button>
              )}
            </div>
            {saveNotice && (
              <p className="text-[11px] font-mono-sci text-cyan-300">{saveNotice}</p>
            )}
          </div>
        </div>

        {/* Right Column: 2D Animated Fusion Key Art Frame */}
        <div className="lg:col-span-6">
          <div className="relative rounded-2xl overflow-hidden cel-frame bg-slate-900">
            {/* Fusion Tactical Telemetry Bar */}
            <div className="flex items-center justify-between bg-slate-950 px-4 py-2 border-b-2 border-slate-900">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-2.5 rounded-sm bg-amber-400 inline-block" />
                <span className="w-3 h-2.5 rounded-sm bg-cyan-400 inline-block" />
                <span className="text-[10px] font-mono-sci uppercase tracking-widest text-amber-300 font-bold">
                  STARSHIP REGISTRY · ARKUMA-07
                </span>
              </div>
              <span className="text-[10px] font-mono-sci text-cyan-400">2D SECTOR FEED</span>
            </div>

            <div className="aspect-[16/9] w-full relative overflow-hidden">
              <LowerDecksImage
                src={LOWER_DECKS_IMAGES.heroBanner}
                alt="2D animated illustration of Arkuma starcruiser flying past a twin-sun nebula and ringed exoplanet"
                fallbackType="hero"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-mono-sci">
                <span className="px-2.5 py-1 rounded bg-slate-950/85 border border-cyan-500/40 text-cyan-300 font-semibold">
                  360 Systems • 4 Quadrants • 7 Ship Hulls
                </span>
                <span className="px-2 py-1 rounded bg-amber-500/90 text-slate-950 font-bold">
                  HYPERDRIVE READY
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Feature Highlights */}
      <footer className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 border-t border-slate-800/80">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 flex items-start space-x-2.5">
            <Compass className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200 block">360 Star Systems</span>
              <span className="text-slate-400">Chart Arkuma&apos;s Alpha, Beta, Charlie &amp; Delta Quadrants via gateways.</span>
            </div>
          </div>

          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 flex items-start space-x-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200 block">7 Ship Models</span>
              <span className="text-slate-400">Science, Military, and Diplomacy types across Light, Medium, Heavy.</span>
            </div>
          </div>

          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 flex items-start space-x-2.5">
            <FolderArchive className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200 block">Branching Mission Nodes</span>
              <span className="text-slate-400">Tactical checks, fatigue management, and Paragon vs Rogue outcomes.</span>
            </div>
          </div>

          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 flex items-start space-x-2.5">
            <ArrowUpCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200 block">Fleet Upgrades & Fuel</span>
              <span className="text-slate-400">Upgrade shields, engines, and sensors while managing 5-year reserves.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
