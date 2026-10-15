import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { generateUnityCSharpCode } from '../utils/unityExport';
import JSZip from 'jszip';
import { 
  Code, 
  X, 
  Upload, 
  Download, 
  Copy, 
  Check, 
  FileCode, 
  Sparkles, 
  FolderArchive, 
  HelpCircle,
  Layers,
  FileJson,
  FileArchive,
  Image as ImageIcon,
  CheckCircle2,
  RefreshCw,
  FolderOpen,
  Terminal
} from 'lucide-react';
import { soundManager } from '../utils/sound';

interface AssetManagerModalProps {
  onClose: () => void;
}

interface ExtractedAsset {
  filename: string;
  url: string;
  type: 'image' | 'audio' | 'data';
  sizeBytes: number;
}

export const AssetManagerModal: React.FC<AssetManagerModalProps> = ({ onClose }) => {
  const { state, updateCustomCrewAvatar } = useGame();
  const [activeTab, setActiveTab] = useState<'zip' | 'share' | 'unity' | 'json'>('zip');
  const [selectedScript, setSelectedScript] = useState<string>('CrewMember.cs');
  const [copied, setCopied] = useState<boolean>(false);

  // Zipped archive extraction states
  const [extractedAssets, setExtractedAssets] = useState<ExtractedAsset[]>([]);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [zipExtractStatus, setZipExtractStatus] = useState<string | null>(null);

  const unityScripts = generateUnityCSharpCode();

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    soundManager.playClick();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadScript = (filename: string, content: string) => {
    soundManager.playSuccess();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAllJson = () => {
    soundManager.playSuccess();
    const exportBundle = {
      gameName: 'Arkuma',
      version: '1.0.0',
      currentState: state,
      unityCompatible: true
    };
    const blob = new Blob([JSON.stringify(exportBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'arkuma_game_data.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  // Process uploaded .zip archive via JSZip
  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    setZipExtractStatus(`Decompressing ${file.name}...`);
    soundManager.playClick();

    try {
      const zip = new JSZip();
      const loadedZip = await zip.loadAsync(file);
      const assetsList: ExtractedAsset[] = [];

      const entries = Object.keys(loadedZip.files);
      for (const relativePath of entries) {
        const zipEntry = loadedZip.files[relativePath];
        if (zipEntry.dir) continue; // skip folders

        const lowerName = relativePath.toLowerCase();
        const isImage = lowerName.endsWith('.png') || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.webp') || lowerName.endsWith('.svg');
        const isAudio = lowerName.endsWith('.mp3') || lowerName.endsWith('.wav') || lowerName.endsWith('.ogg');

        if (isImage) {
          const blob = await zipEntry.async('blob');
          const dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });

          assetsList.push({
            filename: relativePath.split('/').pop() || relativePath,
            url: dataUrl,
            type: 'image',
            sizeBytes: blob.size
          });
        } else if (isAudio) {
          const blob = await zipEntry.async('blob');
          const url = URL.createObjectURL(blob);
          assetsList.push({
            filename: relativePath.split('/').pop() || relativePath,
            url,
            type: 'audio',
            sizeBytes: blob.size
          });
        }
      }

      setExtractedAssets(assetsList);
      setIsExtracting(false);
      setZipExtractStatus(`Successfully unpacked ${assetsList.length} assets from ${file.name}!`);
      soundManager.playSuccess();
    } catch (err) {
      console.error(err);
      setIsExtracting(false);
      setZipExtractStatus('Failed to unpack .zip file. Please verify it is a valid zip archive.');
      soundManager.playFailure();
    }
  };

  const assignAssetToCrew = (crewId: string, assetUrl: string) => {
    updateCustomCrewAvatar(crewId, assetUrl);
    soundManager.playSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400">
              <FolderArchive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                Asset Sharing & Unity C# Engine Studio
              </h2>
              <span className="text-xs font-mono-sci text-slate-400">
                Direct .ZIP File Dropper, Chat Sharing Guide, and Unity Core Scripts
              </span>
            </div>
          </div>

          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 border-b border-slate-800 bg-slate-950/40 flex space-x-2 overflow-x-auto">
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('zip'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'zip'
                ? 'border-cyan-400 text-cyan-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileArchive className="w-3.5 h-3.5 text-cyan-400" />
            <span>Zipped Asset Dropper & Unpacker</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('share'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'share'
                ? 'border-sky-400 text-sky-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
            <span>Chat Sharing Instructions</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('unity'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'unity'
                ? 'border-indigo-400 text-indigo-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-3.5 h-3.5 text-indigo-400" />
            <span>Unity C# Scripts ({Object.keys(unityScripts).length})</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('json'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'json'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileJson className="w-3.5 h-3.5 text-amber-400" />
            <span>Export Campaign JSON</span>
          </button>
        </div>

        {/* TAB 1: ZIPPED ASSET DROPPER & EXTRACTOR */}
        {activeTab === 'zip' && (
          <div className="p-5 overflow-y-auto space-y-5 flex-1">
            {/* Quick Upload Box */}
            <div className="bg-slate-950/70 border-2 border-dashed border-cyan-500/40 rounded-2xl p-6 text-center hover:border-cyan-400 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-700/60 flex items-center justify-center text-cyan-400 mx-auto mb-3">
                <FileArchive className="w-6 h-6" />
              </div>

              <h3 className="text-base font-display font-bold text-white mb-1">
                Drop your Zipped Asset Archive (.zip) Here
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto mb-4 font-sans">
                Supports archives containing PNG, JPG, WebP, SVG portraits, ship hull sprites, planet textures, and audio cues. The assets are decompressed directly into the game.
              </p>

              <label className="inline-flex items-center space-x-2 py-2.5 px-5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-mono-sci text-xs font-bold cursor-pointer shadow-lg shadow-cyan-600/25 transition-all">
                <Upload className="w-4 h-4" />
                <span>Select & Unpack .ZIP File</span>
                <input
                  type="file"
                  accept=".zip,application/zip,application/x-zip-compressed"
                  className="hidden"
                  onChange={handleZipUpload}
                />
              </label>

              {isExtracting && (
                <div className="mt-3 text-xs font-mono-sci text-cyan-400 flex items-center justify-center space-x-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Unpacking archive contents...</span>
                </div>
              )}

              {zipExtractStatus && !isExtracting && (
                <div className="mt-3 text-xs font-mono-sci text-emerald-400 flex items-center justify-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{zipExtractStatus}</span>
                </div>
              )}
            </div>

            {/* Extracted Asset Gallery */}
            {extractedAssets.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-sci uppercase text-slate-400 font-semibold">
                    Extracted Assets ({extractedAssets.length})
                  </span>
                  <span className="text-[10px] font-mono-sci text-cyan-400">
                    Click "Assign to Officer" to apply live
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {extractedAssets.map((asset, idx) => (
                    <div
                      key={`asset-${idx}`}
                      className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-col justify-between"
                    >
                      <div>
                        {/* Preview */}
                        <div className="w-full h-28 bg-slate-900 rounded-lg border border-slate-800 overflow-hidden flex items-center justify-center mb-2">
                          {asset.type === 'image' ? (
                            <img src={asset.url} alt={asset.filename} className="w-full h-full object-contain" />
                          ) : (
                            <span className="text-xs font-mono-sci text-slate-400">Audio Clip: {asset.filename}</span>
                          )}
                        </div>

                        <span className="text-xs font-bold text-white block truncate mb-1" title={asset.filename}>
                          {asset.filename}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono-sci block mb-2">
                          {Math.round(asset.sizeBytes / 1024)} KB
                        </span>
                      </div>

                      {/* Assignment Quick Buttons */}
                      {asset.type === 'image' && (
                        <div className="pt-2 border-t border-slate-800/80">
                          <span className="text-[10px] font-mono-sci text-slate-400 block mb-1">
                            Assign to Crew:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {state.crew.slice(0, 4).map(c => (
                              <button
                                key={c.id}
                                onClick={() => assignAssetToCrew(c.id, asset.url)}
                                className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-cyan-950 hover:text-cyan-300 text-slate-400 text-[9px] font-mono-sci border border-slate-800"
                              >
                                {c.name.split(' ')[0]}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CHAT SHARING INSTRUCTIONS */}
        {activeTab === 'share' && (
          <div className="p-5 overflow-y-auto space-y-5 flex-1">
            {/* Guide Card */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-start space-x-3">
                <Terminal className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-bold text-white text-base">
                    How to Share Zipped Files with Me in Chat
                  </h3>
                  <div className="text-xs text-slate-300 space-y-3 mt-2 font-sans leading-relaxed">
                    <p>
                      <strong>Step 1: Attach or Drag & Drop into Chat</strong><br />
                      Click the attachment icon (paperclip / plus icon) in the chat input or drag your <code className="text-cyan-300 font-mono-sci">assets.zip</code> file directly into the conversation text area.
                    </p>
                    <p>
                      <strong>Step 2: Send a message specifying the archive</strong><br />
                      Once attached, simply write: <em>"Here are the game assets in assets.zip"</em>.
                    </p>
                    <p>
                      <strong>Step 3: Automated Server Unpacking</strong><br />
                      Because I have command-line execution capability in this environment, I will run:
                      <code className="block bg-slate-900 p-2 rounded text-cyan-300 font-mono-sci text-[11px] my-1 border border-slate-800">
                        unzip -o assets.zip -d public/assets/
                      </code>
                      This automatically unpacks all textures, sprites, portraits, and audio files into the project. I will then immediately connect them to your ship models, crew cards, and galaxy map.
                    </p>
                    <p>
                      <strong>Alternative: In-App Dropper (Tab 1)</strong><br />
                      If you prefer not to upload via chat, switch to the <strong>"Zipped Asset Dropper"</strong> tab above, and drop your <code className="text-cyan-300 font-mono-sci">.zip</code> file directly in your browser. It uses browser-native JSZip to extract and render assets live!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: UNITY C# CORE SCRIPTS */}
        {activeTab === 'unity' && (
          <div className="p-5 overflow-y-auto flex-1 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center space-x-2">
                {Object.keys(unityScripts).map((fname) => (
                  <button
                    key={fname}
                    onClick={() => { soundManager.playClick(); setSelectedScript(fname); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono-sci transition-colors flex items-center space-x-1.5 ${
                      selectedScript === fname
                        ? 'bg-indigo-600 text-white font-bold shadow'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <FileCode className="w-3.5 h-3.5" />
                    <span>{fname}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleCopyCode(unityScripts[selectedScript])}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-mono-sci text-slate-300 flex items-center space-x-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>

                <button
                  onClick={() => handleDownloadScript(selectedScript, unityScripts[selectedScript])}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono-sci font-bold flex items-center space-x-1.5 shadow"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .cs</span>
                </button>
              </div>
            </div>

            {/* Code Viewer */}
            <div className="flex-1 bg-slate-950 rounded-xl border border-slate-800 p-4 font-mono-sci text-xs text-indigo-200 overflow-x-auto max-h-[46vh]">
              <pre>{unityScripts[selectedScript]}</pre>
            </div>
          </div>
        )}

        {/* TAB 4: JSON CAMPAIGN DATA EXPORT */}
        {activeTab === 'json' && (
          <div className="p-5 overflow-y-auto space-y-4 flex-1">
            <div className="bg-amber-950/30 border border-amber-800/50 p-4 rounded-xl">
              <div className="flex items-start space-x-3">
                <FileJson className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-bold text-white text-base">
                    Full Campaign JSON Data Bundle
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Download all 30 Star Systems, planetary orbits, ship configuration, crew profiles, 9 mission archetypes, and civilization alignments to ingest directly into Unity ScriptableObjects or SQLite database.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleDownloadAllJson}
              className="py-3 px-6 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white font-display font-bold text-sm flex items-center space-x-2 shadow-lg shadow-amber-600/20"
            >
              <Download className="w-4 h-4" />
              <span>Download arkuma_game_data.json</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
