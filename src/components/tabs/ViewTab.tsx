import React from 'react';
import { EditorSettings, MultipageViewMode } from '../../types';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Ruler,
  Volume2,
  Moon,
  Sun,
  Printer,
  Eye,
  Layers,
  LayoutGrid
} from 'lucide-react';

interface ViewTabProps {
  settings: EditorSettings;
  setSettings: React.Dispatch<React.SetStateAction<EditorSettings>>;
  getContent?: () => string;
  onPrint?: () => void;
  onOpenHistory?: () => void;
}

export const ViewTab: React.FC<ViewTabProps> = ({
  settings,
  setSettings,
  getContent = () => '',
  onPrint = () => window.print(),
  onOpenHistory
}) => {
  // Text-to-Speech (Read Aloud)
  const speakDocument = () => {
    if (!('speechSynthesis' in window)) {
      alert('Text to speech is not supported in this browser.');
      return;
    }

    window.speechSynthesis.cancel();

    const temp = document.createElement('div');
    temp.innerHTML = getContent();
    const text = temp.innerText || temp.textContent || '';

    if (!text.trim()) {
      alert('Document is empty.');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    // Auto detect Hindi or English
    if (/[\u0900-\u097F]/.test(text)) {
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-US';
    }

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div className="bg-slate-900/70 backdrop-blur-xl border-b border-white/10 p-2 text-slate-100 select-none animate-fadeIn overflow-x-auto">
      <div className="flex items-center space-x-4 min-w-max text-xs">
        
        {/* Multipage & View Layout Options */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-white/10">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <LayoutGrid className="w-3.5 h-3.5 text-indigo-400" />
            Multipage Layout
          </span>

          <div className="flex items-center space-x-1.5">
            {[
              { id: 'pages', label: 'Multipage Sheets' },
              { id: 'continuous', label: 'Single Sheet' }
            ].map((v) => (
              <button
                key={v.id}
                onClick={() => setSettings((prev) => ({ ...prev, viewMode: v.id as MultipageViewMode }))}
                className={`px-2.5 py-1.5 rounded font-medium text-xs border transition ${
                  settings.viewMode === v.id
                    ? 'bg-indigo-600/90 text-white border-indigo-400/60 shadow-sm font-bold'
                    : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
                }`}
              >
                {v.label}
              </button>
            ))}

            <button
              onClick={() => setSettings((prev) => ({ ...prev, showNavPane: !prev.showNavPane }))}
              className={`px-2.5 py-1.5 rounded flex items-center gap-1 font-medium text-xs border transition ${
                settings.showNavPane
                  ? 'bg-indigo-600/90 text-white border-indigo-400/60 shadow-sm font-bold'
                  : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
              }`}
              title="Toggle left Pages Navigation sidebar"
            >
              <Layers className="w-3.5 h-3.5 text-indigo-300" />
              <span>Pages Pane: {settings.showNavPane ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-white/10">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <ZoomIn className="w-3.5 h-3.5 text-indigo-400" />
            Canvas Zoom ({settings.zoom}%)
          </span>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setSettings((prev) => ({ ...prev, zoom: Math.max(50, prev.zoom - 10) }))}
              className="p-1.5 rounded bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            {[75, 100, 125, 150].map((z) => (
              <button
                key={z}
                onClick={() => setSettings((prev) => ({ ...prev, zoom: z }))}
                className={`px-2 py-1 rounded text-xs font-medium border transition ${
                  settings.zoom === z
                    ? 'bg-indigo-600/80 text-white border-indigo-400/50 shadow-sm'
                    : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
                }`}
              >
                {z}%
              </button>
            ))}

            <button
              onClick={() => setSettings((prev) => ({ ...prev, zoom: Math.min(200, prev.zoom + 10) }))}
              className="p-1.5 rounded bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Display Options */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-white/10">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-indigo-400" />
            Document Options
          </span>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setSettings((prev) => ({ ...prev, showRuler: !prev.showRuler }))}
              className={`px-2.5 py-1.5 rounded flex items-center gap-1 font-medium text-xs border transition ${
                settings.showRuler
                  ? 'bg-indigo-600/80 text-white border-indigo-400/50 shadow-sm'
                  : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>Ruler: {settings.showRuler ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => setSettings((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
              className={`px-2.5 py-1.5 rounded flex items-center gap-1 font-medium text-xs border transition ${
                settings.darkMode
                  ? 'bg-indigo-500/40 text-indigo-200 border-indigo-400/50 shadow-sm'
                  : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
              }`}
            >
              {settings.darkMode ? <Moon className="w-3.5 h-3.5 text-amber-400" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              <span>Dark Canvas</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="px-2.5 py-1.5 rounded bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200 font-medium text-xs flex items-center gap-1 transition"
            >
              <Maximize2 className="w-3.5 h-3.5 text-slate-300" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>

        {/* Read Aloud & Print */}
        <div className="flex flex-col space-y-1">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            Audio & Print
          </span>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={speakDocument}
              className="px-2.5 py-1.5 rounded bg-emerald-600/80 hover:bg-emerald-600 border border-emerald-400/40 text-white font-medium text-xs flex items-center gap-1 transition shadow-sm"
              title="Read document out loud using Web Speech TTS"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Read Aloud</span>
            </button>

            <button
              onClick={stopSpeech}
              className="px-2 py-1.5 rounded bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200 text-xs"
            >
              Stop
            </button>

            <button
              onClick={onPrint}
              className="px-2.5 py-1.5 rounded bg-indigo-600/80 hover:bg-indigo-600 border border-indigo-400/40 text-white font-medium text-xs flex items-center gap-1 transition shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Document</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
