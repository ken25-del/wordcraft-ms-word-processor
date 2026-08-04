import React from 'react';
import { EditorSettings } from '../../types';
import { convertKrutiDevToUnicode, convertUnicodeToKrutiDev } from '../../utils/krutiDevConverter';
import {
  Keyboard,
  ArrowRightLeft,
  Mic,
  MicOff,
  Sparkles,
  Type,
  BookOpen,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';

interface HindiTabProps {
  settings?: EditorSettings;
  setSettings?: React.Dispatch<React.SetStateAction<EditorSettings>>;
  getContent?: () => string;
  setContent?: (html: string) => void;
  execCommand?: (command: string, value?: string) => void;
  onOpenKeyboardModal?: () => void;
  onOpenConverterModal?: () => void;
}

export const HindiTab: React.FC<HindiTabProps> = ({
  settings,
  setSettings,
  getContent = () => '',
  setContent,
  execCommand,
  onOpenKeyboardModal,
  onOpenConverterModal
}) => {
  const runExec = (cmd: string, val: string = '') => {
    if (execCommand) {
      execCommand(cmd, val);
    } else {
      document.execCommand(cmd, false, val);
    }
  };
  // Convert full document from Kruti Dev 010 to Unicode Devanagari
  const handleDocKrutiToUnicode = () => {
    const currentHtml = getContent();
    const temp = document.createElement('div');
    temp.innerHTML = currentHtml;

    // Convert text inside all text nodes
    const walkNodes = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent) {
        node.textContent = convertKrutiDevToUnicode(node.textContent);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        node.childNodes.forEach(walkNodes);
      }
    };

    walkNodes(temp);
    setContent(temp.innerHTML);
    setSettings((prev) => ({ ...prev, activeFont: '"Noto Sans Devanagari", "Mangal", sans-serif' }));
  };

  // Convert full document from Unicode Devanagari to Kruti Dev 010
  const handleDocUnicodeToKruti = () => {
    const currentHtml = getContent();
    const temp = document.createElement('div');
    temp.innerHTML = currentHtml;

    const walkNodes = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent) {
        node.textContent = convertUnicodeToKrutiDev(node.textContent);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        node.childNodes.forEach(walkNodes);
      }
    };

    walkNodes(temp);
    if (setContent) setContent(temp.innerHTML);
    if (setSettings) setSettings((prev) => ({ ...prev, activeFont: '"Kruti Dev 010", custom-kruti-dev, sans-serif' }));
  };

  // Convert Selection Only
  const handleSelectedTextConvert = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      alert('Please select text in the document first to convert.');
      return;
    }

    const selectedText = selection.toString();
    const converted = convertKrutiDevToUnicode(selectedText);
    runExec('insertText', converted);
  };

  // Insert Hindi Matra / Conjunct
  const insertHindiChar = (char: string) => {
    runExec('insertText', char);
  };

  // Toggle Voice Dictation
  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser. Please try Google Chrome or Edge.');
      return;
    }

    if (settings?.isListening) {
      if (setSettings) setSettings((prev) => ({ ...prev, isListening: false }));
    } else {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            transcript += event.results[i][0].transcript;
          }
        }
        if (transcript) {
          runExec('insertText', ' ' + transcript);
        }
      };

      recognition.onerror = () => {
        if (setSettings) setSettings((prev) => ({ ...prev, isListening: false }));
      };

      recognition.onend = () => {
        setSettings((prev) => ({ ...prev, isListening: false }));
      };

      recognition.start();
      setSettings((prev) => ({ ...prev, isListening: true }));
    }
  };

  return (
    <div className="bg-amber-950/40 backdrop-blur-xl border-b border-amber-400/20 p-2.5 text-slate-100 select-none animate-fadeIn overflow-x-auto">
      <div className="flex items-center space-x-4 min-w-max text-xs">
        
        {/* Section 1: Remington Gail Engine & Keyboard Map */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-amber-400/20">
          <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
            <Keyboard className="w-3.5 h-3.5 text-amber-400" />
            Remington Gail Typing Engine
          </span>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSettings((prev) => ({ ...prev, remingtonMode: !prev.remingtonMode }))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold text-xs transition backdrop-blur-md shadow-sm border ${
                settings.remingtonMode
                  ? 'bg-amber-500/80 text-white border-amber-300 animate-pulse'
                  : 'bg-white/10 border-white/15 text-amber-200 hover:bg-white/20'
              }`}
            >
              <span>Remington Gail: {settings.remingtonMode ? 'ACTIVE (हिन्दी)' : 'OFF'}</span>
            </button>

            <button
              onClick={() => setSettings((prev) => ({ ...prev, showRemingtonKeyboard: !prev.showRemingtonKeyboard }))}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/10 border border-amber-400/30 hover:bg-white/20 text-amber-200 font-medium text-xs transition"
              title="Show Remington Gail Keyboard Layout Visualizer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              <span>Keymap Guide</span>
            </button>
          </div>
        </div>

        {/* Section 2: Kruti Dev 010 <-> Unicode Converter */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-amber-400/20">
          <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
            <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
            Kruti Dev 010 Font Converter
          </span>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={handleDocKrutiToUnicode}
              className="px-2.5 py-1.5 rounded bg-white/10 border border-amber-400/30 hover:bg-white/20 text-amber-100 font-medium text-xs transition"
              title="Convert full doc from Kruti Dev 010 to Unicode Devanagari (Mangal)"
            >
              Kruti Dev ➔ Unicode
            </button>

            <button
              onClick={handleDocUnicodeToKruti}
              className="px-2.5 py-1.5 rounded bg-white/10 border border-amber-400/30 hover:bg-white/20 text-amber-100 font-medium text-xs transition"
              title="Convert full doc from Unicode Devanagari to Kruti Dev 010 string"
            >
              Unicode ➔ Kruti Dev
            </button>

            <button
              onClick={onOpenConverterModal}
              className="px-2.5 py-1.5 rounded bg-amber-600/80 hover:bg-amber-600 border border-amber-400/40 text-white font-medium text-xs transition shadow-sm"
              title="Open dual pane converter sandbox"
            >
              Converter Sandbox
            </button>
          </div>
        </div>

        {/* Section 3: Voice Dictation in Hindi */}
        <div className="flex flex-col space-y-1 pr-3 border-r border-amber-400/20">
          <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
            <Mic className="w-3.5 h-3.5 text-red-400" />
            Hindi Voice Typing
          </span>

          <button
            onClick={toggleListening}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold text-xs transition border ${
              settings.isListening
                ? 'bg-red-600/80 text-white border-red-400 animate-pulse'
                : 'bg-white/10 border-amber-400/30 hover:bg-white/20 text-slate-200'
            }`}
          >
            {settings.isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            <span>{settings.isListening ? 'Listening (बोलिए...)' : 'Start Hindi Voice'}</span>
          </button>
        </div>

        {/* Section 4: Quick Hindi Matra & Conjunct Palette */}
        <div className="flex flex-col space-y-1">
          <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">Quick Conjuncts & Halant</span>
          <div className="flex items-center gap-1">
            {['क्', 'ख्', 'ग्', 'घ्', 'च्छ', 'द्व', 'क्ष', 'त्र', 'ज्ञ', 'श्र', 'दृ', 'रू', 'ह्र', '्'].map((ch) => (
              <button
                key={ch}
                onClick={() => insertHindiChar(ch)}
                className="px-1.5 py-1 bg-white/10 border border-amber-400/30 hover:bg-amber-500/30 rounded font-semibold text-amber-200 text-xs transition"
                title={`Insert ${ch}`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
