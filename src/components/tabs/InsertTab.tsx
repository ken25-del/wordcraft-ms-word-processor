import React, { useRef } from 'react';
import { EditorSettings } from '../../types';
import {
  Table as TableIcon,
  Image as ImageIcon,
  Minus,
  Calendar,
  Link,
  Smile,
  Scissors,
  Bookmark,
  FileCheck2,
  Tag
} from 'lucide-react';

interface InsertTabProps {
  settings?: EditorSettings;
  setSettings?: React.Dispatch<React.SetStateAction<EditorSettings>>;
  execCommand?: (command: string, value?: string) => void;
  onOpenTableModal?: () => void;
  setContent?: (html: string) => void;
  getContent?: () => string;
}

export const InsertTab: React.FC<InsertTabProps> = ({
  execCommand,
  onOpenTableModal
}) => {
  const imageInputRef = useRef<HTMLInputElement>(null);

  const runExec = (cmd: string, val: string = '') => {
    if (execCommand) {
      execCommand(cmd, val);
    } else {
      document.execCommand(cmd, false, val);
    }
  };

  // Local Image Upload Handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      if (src) {
        const imgHtml = `<div style="text-align: center; margin: 15px 0;"><img src="${src}" style="max-width: 80%; height: auto; border-radius: 4px; border: 1px solid #cbd5e1; display: inline-block;" alt="Inserted image" /></div>`;
        runExec('insertHTML', imgHtml);
      }
    };
    reader.readAsDataURL(file);

    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  // Insert Symbol / Hindi Character
  const insertSymbol = (sym: string) => {
    runExec('insertText', sym);
  };

  // Insert Date & Time
  const insertDateTime = () => {
    const now = new Date();
    const formatted = now.toLocaleDateString('hi-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }) + ' (' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ')';
    runExec('insertText', formatted);
  };

  // Insert Page Break
  const insertPageBreak = () => {
    const pageBreakHtml = `<div class="page-break" contenteditable="false"></div><p><br/></p>`;
    runExec('insertHTML', pageBreakHtml);
  };

  // Insert Hyperlink
  const insertLink = () => {
    const url = prompt('Enter URL (e.g. https://example.com):');
    if (url) {
      runExec('createLink', url);
    }
  };

  return (
    <div className="bg-slate-900/70 backdrop-blur-xl border-b border-white/10 p-2 text-slate-100 select-none animate-fadeIn overflow-x-auto">
      <div className="flex items-center space-x-4 min-w-max text-xs">
        
        {/* Table & Image */}
        <div className="flex items-center space-x-2 pr-3 border-r border-white/10">
          <button
            onClick={onOpenTableModal}
            className="flex flex-col items-center justify-center bg-white/10 border border-white/15 hover:bg-white/20 p-2 rounded-lg text-slate-200 min-w-[65px] transition"
          >
            <TableIcon className="w-5 h-5 text-indigo-400 mb-1" />
            <span className="text-[11px] font-medium">Table</span>
          </button>

          <button
            onClick={() => imageInputRef.current?.click()}
            className="flex flex-col items-center justify-center bg-white/10 border border-white/15 hover:bg-white/20 p-2 rounded-lg text-slate-200 min-w-[65px] transition"
          >
            <ImageIcon className="w-5 h-5 text-emerald-400 mb-1" />
            <span className="text-[11px] font-medium">Picture</span>
          </button>
          <input
            type="file"
            ref={imageInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
        </div>

        {/* Page Structure Elements */}
        <div className="flex items-center space-x-2 pr-3 border-r border-white/10">
          <button
            onClick={insertPageBreak}
            className="flex flex-col items-center justify-center bg-white/10 border border-white/15 hover:bg-white/20 p-2 rounded-lg text-slate-200 min-w-[70px] transition"
            title="Insert Page Break"
          >
            <Scissors className="w-4 h-4 text-purple-400 mb-1" />
            <span className="text-[11px] font-medium">Page Break</span>
          </button>

          <button
            onClick={() => runExec('insertHorizontalRule')}
            className="flex flex-col items-center justify-center bg-white/10 border border-white/15 hover:bg-white/20 p-2 rounded-lg text-slate-200 min-w-[65px] transition"
            title="Horizontal Divider Line"
          >
            <Minus className="w-4 h-4 text-slate-300 mb-1" />
            <span className="text-[11px] font-medium">Line</span>
          </button>

          <button
            onClick={insertDateTime}
            className="flex flex-col items-center justify-center bg-white/10 border border-white/15 hover:bg-white/20 p-2 rounded-lg text-slate-200 min-w-[70px] transition"
            title="Insert Current Date & Time"
          >
            <Calendar className="w-4 h-4 text-amber-400 mb-1" />
            <span className="text-[11px] font-medium">Date & Time</span>
          </button>

          <button
            onClick={insertLink}
            className="flex flex-col items-center justify-center bg-white/10 border border-white/15 hover:bg-white/20 p-2 rounded-lg text-slate-200 min-w-[65px] transition"
            title="Add Web Hyperlink"
          >
            <Link className="w-4 h-4 text-indigo-400 mb-1" />
            <span className="text-[11px] font-medium">Link</span>
          </button>
        </div>

        {/* Symbols & Hindi Quick Characters */}
        <div className="flex flex-col space-y-1">
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Quick Symbols & Matras</span>
          <div className="flex items-center gap-1">
            {['₹', '।', '॥', 'ॐ', '©', '®', '™', '°', '±', '÷', '×', '§', '•', '★'].map((sym) => (
              <button
                key={sym}
                onClick={() => insertSymbol(sym)}
                className="w-6 h-6 bg-white/10 border border-white/15 hover:bg-indigo-500/30 hover:border-indigo-400/50 rounded font-bold text-slate-200 text-xs flex items-center justify-center transition"
                title={`Insert ${sym}`}
              >
                {sym}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
