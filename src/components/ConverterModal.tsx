import React, { useState } from 'react';
import { convertKrutiDevToUnicode, convertUnicodeToKrutiDev } from '../utils/krutiDevConverter';
import { X, ArrowRightLeft, Copy, Check, Download, ArrowRight, ArrowLeft } from 'lucide-react';

interface ConverterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertToEditor: (text: string) => void;
}

export const ConverterModal: React.FC<ConverterModalProps> = ({
  isOpen,
  onClose,
  onInsertToEditor
}) => {
  const [krutiText, setKrutiText] = useState('d`fr ns' ); // Sample Kruti Dev string
  const [unicodeText, setUnicodeText] = useState('कृते देव');
  const [copiedKruti, setCopiedKruti] = useState(false);
  const [copiedUnicode, setCopiedUnicode] = useState(false);

  if (!isOpen) return null;

  const handleKrutiChange = (val: string) => {
    setKrutiText(val);
    setUnicodeText(convertKrutiDevToUnicode(val));
  };

  const handleUnicodeChange = (val: string) => {
    setUnicodeText(val);
    setKrutiText(convertUnicodeToKrutiDev(val));
  };

  const copyToClipboard = (text: string, isKruti: boolean) => {
    navigator.clipboard.writeText(text);
    if (isKruti) {
      setCopiedKruti(true);
      setTimeout(() => setCopiedKruti(false), 2000);
    } else {
      setCopiedUnicode(true);
      setTimeout(() => setCopiedUnicode(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center z-50 p-4 select-none animate-fadeIn">
      <div className="bg-slate-900/90 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/20 w-full max-w-4xl overflow-hidden flex flex-col text-slate-100">
        
        {/* Header */}
        <div className="bg-amber-600/80 backdrop-blur-md text-white p-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center space-x-2">
            <ArrowRightLeft className="w-5 h-5 text-amber-300" />
            <h2 className="font-bold text-base tracking-tight">Kruti Dev 010 ↔ Unicode Devanagari Converter</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-full transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dual Sandbox Panes */}
        <div className="p-4 sm:p-6 bg-slate-950/40 grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Pane 1: Kruti Dev 010 Font Box */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 shadow-xl flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-amber-300 uppercase tracking-wider flex items-center gap-1">
                Kruti Dev 010 Font Format
              </span>
              <button
                onClick={() => copyToClipboard(krutiText, true)}
                className="flex items-center gap-1 text-xs text-slate-300 hover:text-amber-300 font-medium"
              >
                {copiedKruti ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKruti ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>

            <textarea
              value={krutiText}
              onChange={(e) => handleKrutiChange(e.target.value)}
              placeholder="Type Kruti Dev ASCII text here..."
              className="w-full h-44 p-3 bg-slate-900/80 border border-white/15 rounded-lg font-kruti-dev text-base text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
            />
            <p className="text-[11px] text-slate-400 mt-1">Rendered using Kruti Dev 010 Web Font</p>
          </div>

          {/* Pane 2: Unicode Devanagari Box */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 shadow-xl flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-indigo-300 uppercase tracking-wider flex items-center gap-1">
                Unicode Devanagari (Mangal/Hind)
              </span>
              <button
                onClick={() => copyToClipboard(unicodeText, false)}
                className="flex items-center gap-1 text-xs text-slate-300 hover:text-indigo-300 font-medium"
              >
                {copiedUnicode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUnicode ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>

            <textarea
              value={unicodeText}
              onChange={(e) => handleUnicodeChange(e.target.value)}
              placeholder="Type Unicode Hindi (Mangal) text here..."
              className="w-full h-44 p-3 bg-slate-900/80 border border-white/15 rounded-lg font-sans text-base text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
              style={{ fontFamily: '"Noto Sans Devanagari", "Mangal", sans-serif' }}
            />
            <p className="text-[11px] text-slate-400 mt-1">Standard Unicode Hindi (Web / DOCX ready)</p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-900/80 backdrop-blur-md border-t border-white/10 flex items-center justify-between">
          <span className="text-xs text-slate-400">Real-time bidirectional conversion engine</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                onInsertToEditor(unicodeText);
                onClose();
              }}
              className="bg-emerald-600/80 hover:bg-emerald-600 border border-emerald-400/40 text-white font-medium px-4 py-2 rounded-lg text-xs transition shadow-md flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Insert Unicode to Document</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
