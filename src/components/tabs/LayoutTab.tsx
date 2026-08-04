import React from 'react';
import { EditorSettings, MarginOption, OrientationOption, PaperSizeOption, PageNumberPosition } from '../../types';
import {
  FileText,
  RotateCw,
  Scaling,
  Droplet,
  Stamp,
  Layout,
  AlignLeft,
  Layers,
  Hash
} from 'lucide-react';

interface LayoutTabProps {
  settings: EditorSettings;
  setSettings: React.Dispatch<React.SetStateAction<EditorSettings>>;
}

export const LayoutTab: React.FC<LayoutTabProps> = ({ settings, setSettings }) => {
  return (
    <div className="bg-slate-900/70 backdrop-blur-xl border-b border-white/10 p-2 text-slate-100 select-none animate-fadeIn overflow-x-auto">
      <div className="flex items-center space-x-4 min-w-max text-xs">
        
        {/* Margins Selection */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-white/10">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Scaling className="w-3.5 h-3.5 text-indigo-400" />
            Page Margins
          </label>
          <div className="flex items-center space-x-1">
            {(['normal', 'narrow', 'moderate', 'wide'] as MarginOption[]).map((m) => (
              <button
                key={m}
                onClick={() => setSettings((prev) => ({ ...prev, margin: m }))}
                className={`px-2.5 py-1.5 rounded capitalize font-medium text-xs border transition ${
                  settings.margin === m
                    ? 'bg-indigo-600/80 text-white border-indigo-400/50 shadow-sm'
                    : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Orientation Selection */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-white/10">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <RotateCw className="w-3.5 h-3.5 text-indigo-400" />
            Orientation
          </label>
          <div className="flex items-center space-x-1">
            {(['portrait', 'landscape'] as OrientationOption[]).map((o) => (
              <button
                key={o}
                onClick={() => setSettings((prev) => ({ ...prev, orientation: o }))}
                className={`px-2.5 py-1.5 rounded capitalize font-medium text-xs border transition ${
                  settings.orientation === o
                    ? 'bg-indigo-600/80 text-white border-indigo-400/50 shadow-sm'
                    : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>

        {/* Paper Size */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-white/10">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            Paper Size
          </label>
          <select
            value={settings.paperSize}
            onChange={(e) => setSettings((prev) => ({ ...prev, paperSize: e.target.value as PaperSizeOption }))}
            className="bg-white/10 border border-white/15 rounded px-2 py-1 font-medium text-xs text-white focus:outline-none"
          >
            <option value="a4" className="bg-slate-900 text-slate-200">A4 (210 x 297 mm)</option>
            <option value="letter" className="bg-slate-900 text-slate-200">Letter (8.5 x 11 in)</option>
            <option value="legal" className="bg-slate-900 text-slate-200">Legal (8.5 x 14 in)</option>
          </select>
        </div>

        {/* Header & Footer Customization */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-white/10">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Layout className="w-3.5 h-3.5 text-sky-400" />
            Header & Footer
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              placeholder="Header Text"
              value={settings.headerText}
              onChange={(e) => setSettings((prev) => ({ ...prev, headerText: e.target.value }))}
              className="bg-white/10 border border-white/15 rounded px-2 py-1 text-xs text-white w-[110px] focus:outline-none focus:ring-1 focus:ring-sky-400"
              title="Header text displayed at top of pages"
            />
            <input
              type="text"
              placeholder="Footer Text"
              value={settings.footerText}
              onChange={(e) => setSettings((prev) => ({ ...prev, footerText: e.target.value }))}
              className="bg-white/10 border border-white/15 rounded px-2 py-1 text-xs text-white w-[110px] focus:outline-none focus:ring-1 focus:ring-sky-400"
              title="Footer text displayed at bottom of pages"
            />
            <button
              onClick={() => setSettings((prev) => ({ ...prev, showHeaderFooter: !prev.showHeaderFooter }))}
              className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
                settings.showHeaderFooter
                  ? 'bg-sky-600/80 text-white border-sky-400/50'
                  : 'bg-white/10 text-slate-400 border-white/15'
              }`}
            >
              {settings.showHeaderFooter ? 'Show' : 'Hide'}
            </button>
          </div>
        </div>

        {/* Page Numbering Position */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-white/10">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Hash className="w-3.5 h-3.5 text-indigo-400" />
            Page Numbers
          </label>
          <div className="flex items-center space-x-1">
            {[
              { id: 'bottom-right', label: 'Bottom Right' },
              { id: 'bottom-center', label: 'Bottom Center' },
              { id: 'top-right', label: 'Top Right' },
              { id: 'none', label: 'None' }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setSettings((prev) => ({ ...prev, pageNumberPosition: p.id as PageNumberPosition, showPageNumbers: p.id !== 'none' }))}
                className={`px-2 py-1 rounded font-medium text-[10px] border transition ${
                  settings.pageNumberPosition === p.id
                    ? 'bg-indigo-600 text-white border-indigo-400'
                    : 'bg-white/10 text-slate-300 border-white/15 hover:bg-white/20'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Watermark Setup */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-white/10">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Stamp className="w-3.5 h-3.5 text-amber-400" />
            Page Watermark
          </label>
          <div className="flex items-center space-x-1">
            <input
              type="text"
              placeholder="e.g. DRAFT / गोपनीय"
              value={settings.watermarkText}
              onChange={(e) => setSettings((prev) => ({ ...prev, watermarkText: e.target.value }))}
              className="bg-white/10 border border-white/15 rounded px-2 py-1 text-xs text-white w-[110px] focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
            {settings.watermarkText && (
              <button
                onClick={() => setSettings((prev) => ({ ...prev, watermarkText: '' }))}
                className="text-[10px] text-red-400 font-bold hover:underline px-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Page Background Color */}
        <div className="flex flex-col space-y-1">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Droplet className="w-3.5 h-3.5 text-purple-400" />
            Page Color
          </label>
          <div className="flex items-center space-x-1">
            {[
              { label: 'White', color: '#ffffff' },
              { label: 'Cream', color: '#fffdf5' },
              { label: 'Soft Blue', color: '#f0f7ff' },
              { label: 'Light Slate', color: '#f8fafc' }
            ].map((c) => (
              <button
                key={c.color}
                onClick={() => setSettings((prev) => ({ ...prev, pageBgColor: c.color }))}
                className="w-5 h-5 rounded-full border border-white/30 shadow-sm hover:scale-110 transition"
                style={{ backgroundColor: c.color }}
                title={`Page Color: ${c.label}`}
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
