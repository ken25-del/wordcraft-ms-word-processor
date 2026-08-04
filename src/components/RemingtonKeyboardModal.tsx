import React, { useState } from 'react';
import { VISUAL_KEYBOARD_ROWS } from '../utils/remingtonGailEngine';
import { X, Keyboard, ArrowUp, Info, Check } from 'lucide-react';

interface RemingtonKeyboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertChar: (char: string) => void;
}

export const RemingtonKeyboardModal: React.FC<RemingtonKeyboardModalProps> = ({
  isOpen,
  onClose,
  onInsertChar
}) => {
  const [showShift, setShowShift] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center z-50 p-4 select-none animate-fadeIn">
      <div className="bg-slate-900/90 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/20 w-full max-w-4xl overflow-hidden flex flex-col text-slate-100">
        
        {/* Header */}
        <div className="bg-amber-600/80 backdrop-blur-md text-white p-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center space-x-2">
            <Keyboard className="w-5 h-5 text-amber-300" />
            <h2 className="font-bold text-base tracking-tight">Remington Gail Hindi Keyboard Layout Map</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-full transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 bg-slate-950/40 space-y-4">
          
          {/* Info Banner */}
          <div className="bg-amber-500/10 border border-amber-400/30 rounded-xl p-3.5 text-xs text-amber-200 flex items-start gap-2.5 backdrop-blur-md">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Standard Remington Gail Keyboard for CPCT, High Court & Govt Hindi Exams</p>
              <p className="mt-0.5 text-amber-300/80">
                Turn on <b>Remington Gail Mode</b> in the Hindi tab or header to type directly on your physical keyboard. Click any key below to insert the character.
              </p>
            </div>
          </div>

          {/* Toggle Shift View */}
          <div className="flex items-center justify-between bg-white/10 backdrop-blur-md p-2.5 rounded-xl border border-white/15">
            <span className="text-xs font-semibold text-slate-300">Layout State:</span>
            <button
              onClick={() => setShowShift((prev) => !prev)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg font-bold text-xs transition border ${
                showShift
                  ? 'bg-amber-500/80 text-white border-amber-400/50 shadow-md'
                  : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
              }`}
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Shift Keys: {showShift ? 'ON (उपरी पंक्ति)' : 'OFF (सामान्य)'}</span>
            </button>
          </div>

          {/* Keyboard Layout Grid */}
          <div className="bg-slate-950/80 backdrop-blur-lg p-3 sm:p-4 rounded-xl shadow-inner border border-white/10 space-y-2 overflow-x-auto">
            {VISUAL_KEYBOARD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center space-x-1 sm:space-x-1.5">
                {row.map((k) => {
                  const charToDisplay = showShift ? k.shift : k.normal;
                  return (
                    <button
                      key={k.key}
                      onClick={() => onInsertChar(charToDisplay)}
                      className="group bg-white/10 hover:bg-amber-500 hover:text-slate-900 text-white rounded-lg p-1.5 sm:p-2 min-w-[36px] sm:min-w-[48px] h-[48px] sm:h-[54px] flex flex-col justify-between items-center border border-white/15 transition shadow-md"
                      title={`Press '${k.key}' -> '${charToDisplay}'`}
                    >
                      <span className="text-[9px] font-mono text-slate-400 group-hover:text-slate-900 uppercase">
                        {k.key}
                      </span>
                      <span className="font-bold text-sm sm:text-base text-amber-300 group-hover:text-slate-900">
                        {charToDisplay}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Footer controls */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400">Pressing <b>Shift + Key</b> on keyboard types upper characters.</span>
            <button
              onClick={onClose}
              className="bg-indigo-600/80 hover:bg-indigo-600 border border-indigo-400/40 text-white font-medium px-4 py-2 rounded-lg text-xs transition shadow-md"
            >
              Done / Close
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
