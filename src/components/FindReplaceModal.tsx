import React, { useState } from 'react';
import { X, Search, Replace, ArrowRight } from 'lucide-react';

interface FindReplaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  getContent: () => string;
  setContent: (html: string) => void;
}

export const FindReplaceModal: React.FC<FindReplaceModalProps> = ({
  isOpen,
  onClose,
  getContent,
  setContent
}) => {
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchCount, setMatchCount] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleSearch = () => {
    if (!findText) {
      setMatchCount(0);
      return;
    }

    const currentHtml = getContent();
    const temp = document.createElement('div');
    temp.innerHTML = currentHtml;

    const regex = new RegExp(findText, 'gi');
    const matches = temp.innerText.match(regex);
    setMatchCount(matches ? matches.length : 0);
  };

  const handleReplaceAll = () => {
    if (!findText) return;

    const currentHtml = getContent();
    const temp = document.createElement('div');
    temp.innerHTML = currentHtml;

    const walkNodes = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent) {
        const regex = new RegExp(findText, 'gi');
        node.textContent = node.textContent.replace(regex, replaceText);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        node.childNodes.forEach(walkNodes);
      }
    };

    walkNodes(temp);
    setContent(temp.innerHTML);
    setMatchCount(0);
    alert(`Replaced occurrences of "${findText}" with "${replaceText}".`);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center z-50 p-4 select-none animate-fadeIn">
      <div className="bg-slate-900/90 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/20 w-full max-w-md overflow-hidden flex flex-col text-slate-100">
        
        {/* Header */}
        <div className="bg-indigo-600/80 backdrop-blur-md text-white p-3.5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-indigo-300" />
            <h2 className="font-bold text-sm tracking-tight">Find and Replace</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 bg-slate-950/40 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Find what:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                placeholder="Enter text to find..."
                className="flex-1 bg-white/10 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <button
                onClick={handleSearch}
                className="bg-indigo-600/80 hover:bg-indigo-600 border border-indigo-400/40 text-white font-medium px-3.5 py-1.5 rounded-lg text-xs transition shadow-sm"
              >
                Search
              </button>
            </div>
            {matchCount !== null && (
              <span className="text-[11px] text-slate-400 mt-1 block">
                Found <b>{matchCount}</b> matches in document.
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Replace with:</label>
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Enter replacement text..."
              className="w-full bg-white/10 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-900/80 backdrop-blur-md border-t border-white/10 flex items-center justify-between">
          <button
            onClick={handleReplaceAll}
            className="bg-emerald-600/80 hover:bg-emerald-600 border border-emerald-400/40 text-white font-medium px-4 py-1.5 rounded-lg text-xs transition shadow-md"
          >
            Replace All
          </button>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 font-medium px-4 py-1.5 rounded-lg text-xs transition"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
