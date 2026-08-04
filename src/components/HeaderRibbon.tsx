import React from 'react';
import { ActiveRibbonTab, EditorSettings } from '../types';
import {
  FileText,
  Download,
  Save,
  Undo,
  Redo,
  Printer,
  Sparkles,
  HelpCircle,
  Smartphone,
  Keyboard,
  Languages,
  History
} from 'lucide-react';

interface HeaderRibbonProps {
  settings: EditorSettings;
  setSettings: React.Dispatch<React.SetStateAction<EditorSettings>>;
  activeTab: ActiveRibbonTab;
  setActiveTab: (tab: ActiveRibbonTab) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onPrint: () => void;
  onOpenHistory: () => void;
  versionCount?: number;
  pwaInstallable: boolean;
  onInstallPwa: () => void;
}

export const HeaderRibbon: React.FC<HeaderRibbonProps> = ({
  settings,
  setSettings,
  activeTab,
  setActiveTab,
  onUndo,
  onRedo,
  onSave,
  onPrint,
  onOpenHistory,
  versionCount = 0,
  pwaInstallable,
  onInstallPwa
}) => {
  const handleTabClick = (tab: ActiveRibbonTab) => {
    if (activeTab === tab) {
      // Toggle back to 'home' tab if clicking the already open tab
      setActiveTab('home');
    } else {
      setActiveTab(tab);
    }
  };

  return (
    <header className="bg-slate-900/80 backdrop-blur-xl text-white select-none border-b border-white/10 shadow-2xl">
      {/* Top Application Header / Quick Access Bar */}
      <div className="flex items-center justify-between px-3.5 py-2 text-xs border-b border-white/10">
        {/* Left: App Logo & Document Name */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 font-semibold text-sm bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg border border-white/15 shadow-sm tracking-wide">
            <FileText className="w-4 h-4 text-indigo-400" />
            <span className="font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">WordCraft</span>
            <span className="text-[10px] bg-indigo-500/30 text-indigo-200 px-1.5 py-0.5 rounded border border-indigo-400/30 font-mono">PRO</span>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={settings.title}
              onChange={(e) => setSettings((prev) => ({ ...prev, title: e.target.value }))}
              className="bg-white/5 hover:bg-white/10 focus:bg-white/15 border border-white/10 focus:border-indigo-400/50 focus:outline-none px-2.5 py-1 rounded-md font-medium text-white max-w-[180px] sm:max-w-[260px] truncate transition"
              title="Click to rename document"
            />
            <span className="text-slate-400 text-[10px] hidden sm:inline">Saved locally</span>
          </div>

          {/* Quick Access Actions */}
          <div className="hidden sm:flex items-center space-x-1 border-l border-white/15 pl-3">
            <button
              onClick={onSave}
              title="Save Document (Ctrl+S)"
              className="p-1.5 hover:bg-white/15 rounded-md text-slate-300 hover:text-white transition flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5 text-emerald-400" />
            </button>
            <button
              onClick={onOpenHistory}
              title="Document Version History"
              className="p-1.5 hover:bg-white/15 rounded-md text-slate-300 hover:text-white transition flex items-center gap-1 relative"
            >
              <History className="w-3.5 h-3.5 text-indigo-300" />
              {versionCount > 0 && (
                <span className="text-[9px] font-bold font-mono bg-indigo-500 text-white px-1 rounded-full leading-none">
                  v{versionCount}
                </span>
              )}
            </button>
            <button
              onClick={onUndo}
              title="Undo (Ctrl+Z)"
              className="p-1.5 hover:bg-white/15 rounded-md text-slate-300 hover:text-white transition"
            >
              <Undo className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onRedo}
              title="Redo (Ctrl+Y)"
              className="p-1.5 hover:bg-white/15 rounded-md text-slate-300 hover:text-white transition"
            >
              <Redo className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onPrint}
              title="Print Document (Ctrl+P)"
              className="p-1.5 hover:bg-white/15 rounded-md text-slate-300 hover:text-white transition"
            >
              <Printer className="w-3.5 h-3.5 text-indigo-300" />
            </button>
          </div>
        </div>

        {/* Right: Remington Status Indicator & PWA Install */}
        <div className="flex items-center space-x-2">
          {/* Remington Gail Quick Toggle Badge */}
          <button
            onClick={() => setSettings((prev) => ({ ...prev, remingtonMode: !prev.remingtonMode }))}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition backdrop-blur-md shadow-sm border ${
              settings.remingtonMode
                ? 'bg-amber-500/30 text-amber-200 border-amber-400/50 animate-pulse font-bold'
                : 'bg-white/10 text-slate-300 border-white/15 hover:bg-white/20'
            }`}
            title="Toggle Remington Gail Hindi typing layout"
          >
            <Keyboard className="w-3.5 h-3.5 text-amber-300" />
            <span>Remington Gail: {settings.remingtonMode ? 'ON (हिन्दी)' : 'OFF'}</span>
          </button>

          {/* PWA Install Button */}
          {pwaInstallable && (
            <button
              onClick={onInstallPwa}
              className="hidden md:flex items-center gap-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 font-medium px-3 py-1 rounded-full text-xs transition backdrop-blur-md"
              title="Install WordCraft as a Desktop/Mobile App"
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Install App</span>
            </button>
          )}
        </div>
      </div>

      {/* Ribbon Navigation Tabs Header */}
      <div className="flex items-center space-x-1 px-3.5 pt-1.5 text-xs bg-black/20">
        <button
          onClick={() => handleTabClick('file')}
          className={`px-3.5 py-1.5 font-bold uppercase rounded-t-lg tracking-wider transition border-t border-x flex items-center gap-1.5 ${
            activeTab === 'file'
              ? 'bg-emerald-600/80 text-white border-emerald-400/40 backdrop-blur-md shadow-md'
              : 'text-slate-300 border-transparent hover:bg-white/10 hover:text-white'
          }`}
          title={activeTab === 'file' ? 'Click to close File menu' : 'Open File menu'}
        >
          <span>File</span>
          {activeTab === 'file' && <span className="text-[10px] opacity-70">✕</span>}
        </button>
        <button
          onClick={() => handleTabClick('home')}
          className={`px-4 py-1.5 font-medium rounded-t-lg transition border-t border-x ${
            activeTab === 'home'
              ? 'bg-white/20 text-white font-semibold border-white/20 backdrop-blur-md shadow-md'
              : 'text-slate-300 border-transparent hover:bg-white/10 hover:text-white'
          }`}
        >
          Home
        </button>
        <button
          onClick={() => handleTabClick('insert')}
          className={`px-4 py-1.5 font-medium rounded-t-lg transition border-t border-x ${
            activeTab === 'insert'
              ? 'bg-white/20 text-white font-semibold border-white/20 backdrop-blur-md shadow-md'
              : 'text-slate-300 border-transparent hover:bg-white/10 hover:text-white'
          }`}
        >
          Insert
        </button>
        <button
          onClick={() => handleTabClick('layout')}
          className={`px-4 py-1.5 font-medium rounded-t-lg transition border-t border-x ${
            activeTab === 'layout'
              ? 'bg-white/20 text-white font-semibold border-white/20 backdrop-blur-md shadow-md'
              : 'text-slate-300 border-transparent hover:bg-white/10 hover:text-white'
          }`}
        >
          Page Layout
        </button>
        <button
          onClick={() => handleTabClick('hindi')}
          className={`px-4 py-1.5 font-medium rounded-t-lg transition flex items-center gap-1.5 border-t border-x ${
            activeTab === 'hindi'
              ? 'bg-amber-500/30 text-amber-200 font-bold border-amber-400/50 backdrop-blur-md shadow-md'
              : 'text-amber-300/80 border-transparent hover:bg-amber-500/15 hover:text-amber-200'
          }`}
        >
          <Languages className="w-3.5 h-3.5 text-amber-400" />
          <span>Hindi Tools</span>
        </button>
        <button
          onClick={() => handleTabClick('view')}
          className={`px-4 py-1.5 font-medium rounded-t-lg transition border-t border-x ${
            activeTab === 'view'
              ? 'bg-white/20 text-white font-semibold border-white/20 backdrop-blur-md shadow-md'
              : 'text-slate-300 border-transparent hover:bg-white/10 hover:text-white'
          }`}
        >
          View
        </button>
      </div>
    </header>
  );
};
