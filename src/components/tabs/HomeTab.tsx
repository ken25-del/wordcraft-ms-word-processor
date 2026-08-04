import React, { useRef } from 'react';
import { EditorSettings, SelectionState } from '../../types';
import { SUPPORTED_FONTS, FONT_SIZES } from '../../utils/fontStyles';
import { parseDocxFile, exportToDocx } from '../../utils/docxExporter';
import { exportToPdf } from '../../utils/pdfExporter';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Indent,
  Outdent,
  Highlighter,
  Palette,
  Search,
  RemoveFormatting,
  Type,
  Subscript,
  Superscript,
  ChevronDown,
  Upload,
  Save,
  History,
  FileDown,
  FileText,
  FileSpreadsheet,
  PlusSquare
} from 'lucide-react';

interface HomeTabProps {
  settings: EditorSettings;
  setSettings: React.Dispatch<React.SetStateAction<EditorSettings>>;
  selectionState?: SelectionState;
  execCommand?: (command: string, value?: string) => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onOpenFindReplace?: () => void;
  getContent?: () => string;
  setContent?: (html: string) => void;
  onSave?: () => void;
  onOpenHistory?: () => void;
  editorRef?: React.RefObject<HTMLDivElement | null>;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  settings,
  setSettings,
  selectionState,
  execCommand,
  onOpenFindReplace,
  getContent,
  setContent,
  onSave,
  onOpenHistory,
  editorRef
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentSelection = selectionState || {
    isBold: false,
    isItalic: false,
    isUnderline: false,
    isStrikethrough: false,
    isSubscript: false,
    isSuperscript: false,
    isBulletList: false,
    isNumberedList: false,
    fontName: 'Calibri',
    fontSize: '16px',
    color: '#1e293b',
    align: 'left'
  };

  const runExecCommand = (command: string, value: string = '') => {
    if (execCommand) {
      execCommand(command, value);
    } else {
      document.execCommand(command, false, value);
    }
  };

  // Case transformation helper
  const transformCase = (type: 'upper' | 'lower' | 'title') => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const selectedText = selection.toString();
    let newText = selectedText;

    if (type === 'upper') newText = selectedText.toUpperCase();
    if (type === 'lower') newText = selectedText.toLowerCase();
    if (type === 'title') {
      newText = selectedText.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
    }

    runExecCommand('insertText', newText);
  };

  // Upload handler for DOCX, TXT, HTML
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    const docTitle = file.name.replace(/\.[^/.]+$/, '');

    try {
      if (extension === 'docx') {
        const arrayBuffer = await file.arrayBuffer();
        const html = await parseDocxFile(arrayBuffer);
        if (setContent) setContent(html);
        setSettings((prev) => ({ ...prev, title: docTitle }));
      } else if (extension === 'txt') {
        const text = await file.text();
        const formattedHtml = text.split('\n').map((line) => `<p>${line || '&nbsp;'}</p>`).join('');
        if (setContent) setContent(formattedHtml);
        setSettings((prev) => ({ ...prev, title: docTitle }));
      } else if (extension === 'html' || extension === 'htm') {
        const html = await file.text();
        if (setContent) setContent(html);
        setSettings((prev) => ({ ...prev, title: docTitle }));
      } else {
        alert('Supported file formats are .docx, .txt, and .html');
      }
    } catch (err: any) {
      alert(`Error opening file: ${err.message || 'Could not parse document'}`);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Export handlers
  const handleExportDocx = async () => {
    if (!getContent) return;
    try {
      const html = getContent();
      const blob = await exportToDocx(html, settings.title);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${settings.title || 'Document'}.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to export .docx file.');
    }
  };

  const handleExportPdf = async () => {
    if (!editorRef?.current) return;
    try {
      await exportToPdf(editorRef.current, settings.title);
    } catch (err) {
      alert('Failed to generate PDF');
    }
  };

  const handleExportTxt = () => {
    if (!getContent) return;
    const html = getContent();
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const text = temp.innerText || temp.textContent || '';
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${settings.title || 'Document'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleInsertPageBreak = () => {
    const pageBreakHtml = `<div class="page-break" contenteditable="false"></div><p><br/></p>`;
    runExecCommand('insertHTML', pageBreakHtml);
  };

  return (
    <div className="bg-slate-900/70 backdrop-blur-xl border-b border-white/10 p-2 text-slate-100 select-none animate-fadeIn overflow-x-auto">
      {/* Hidden File Input for Document Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".docx,.txt,.html,.htm"
        onChange={handleFileUpload}
        className="hidden"
      />

      <div className="flex items-center space-x-3 min-w-max text-xs">
        
        {/* Group 1: Font Controls */}
        <div className="flex flex-col space-y-1.5 pr-3 border-r border-white/10">
          <div className="flex items-center space-x-1.5">
            {/* Font Family Selector */}
            <select
              value={settings.activeFont}
              onChange={(e) => {
                const fontVal = e.target.value;
                setSettings((prev) => ({ ...prev, activeFont: fontVal }));
                runExecCommand('fontName', fontVal);
              }}
              className="bg-white/10 border border-white/15 hover:border-white/30 rounded px-2 py-1 font-medium text-white focus:outline-none focus:ring-1 focus:ring-indigo-400 max-w-[170px]"
              title="Font Family (English & Hindi)"
            >
              <optgroup label="Hindi Fonts" className="bg-slate-900 text-slate-200">
                {SUPPORTED_FONTS.filter((f) => f.category === 'hindi').map((f) => (
                  <option key={f.id} value={f.family}>
                    {f.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="English Fonts" className="bg-slate-900 text-slate-200">
                {SUPPORTED_FONTS.filter((f) => f.category !== 'hindi').map((f) => (
                  <option key={f.id} value={f.family}>
                    {f.name}
                  </option>
                ))}
              </optgroup>
            </select>

            {/* Font Size Selector */}
            <select
              value={settings.activeFontSize}
              onChange={(e) => {
                const sz = e.target.value;
                setSettings((prev) => ({ ...prev, activeFontSize: sz }));
                const pt = parseInt(sz);
                let cmdSz = '3';
                if (pt <= 10) cmdSz = '1';
                else if (pt <= 12) cmdSz = '2';
                else if (pt <= 14) cmdSz = '3';
                else if (pt <= 18) cmdSz = '4';
                else if (pt <= 24) cmdSz = '5';
                else if (pt <= 36) cmdSz = '6';
                else cmdSz = '7';
                runExecCommand('fontSize', cmdSz);
              }}
              className="bg-white/10 border border-white/15 hover:border-white/30 rounded px-2 py-1 font-medium text-white focus:outline-none focus:ring-1 focus:ring-indigo-400 w-[65px]"
              title="Font Size"
            >
              {FONT_SIZES.map((sz) => (
                <option key={sz} value={sz} className="bg-slate-900 text-slate-200">
                  {sz}
                </option>
              ))}
            </select>

            {/* Case Change */}
            <div className="relative group">
              <button
                className="p-1 rounded bg-white/10 border border-white/15 hover:bg-white/20 flex items-center gap-0.5 text-white"
                title="Change Case"
              >
                <Type className="w-3.5 h-3.5 text-slate-200" />
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              <div className="absolute left-0 top-full hidden group-hover:block bg-slate-900/90 backdrop-blur-xl border border-white/15 shadow-2xl rounded py-1 z-30 min-w-[130px]">
                <button
                  onClick={() => transformCase('upper')}
                  className="w-full text-left px-3 py-1 hover:bg-white/10 text-xs text-slate-200"
                >
                  UPPERCASE
                </button>
                <button
                  onClick={() => transformCase('lower')}
                  className="w-full text-left px-3 py-1 hover:bg-white/10 text-xs text-slate-200"
                >
                  lowercase
                </button>
                <button
                  onClick={() => transformCase('title')}
                  className="w-full text-left px-3 py-1 hover:bg-white/10 text-xs text-slate-200"
                >
                  Capitalize Words
                </button>
              </div>
            </div>

            {/* Clear Formatting */}
            <button
              onClick={() => runExecCommand('removeFormat')}
              className="p-1 rounded bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200"
              title="Clear All Formatting"
            >
              <RemoveFormatting className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Formatting Buttons Row */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => runExecCommand('bold')}
              className={`p-1.5 rounded transition ${
                currentSelection.isBold ? 'bg-indigo-500/40 text-indigo-200 font-bold border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Bold (Ctrl+B)"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('italic')}
              className={`p-1.5 rounded transition ${
                currentSelection.isItalic ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Italic (Ctrl+I)"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('underline')}
              className={`p-1.5 rounded transition ${
                currentSelection.isUnderline ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Underline (Ctrl+U)"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('strikeThrough')}
              className={`p-1.5 rounded transition ${
                currentSelection.isStrikethrough ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Strikethrough"
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('subscript')}
              className={`p-1.5 rounded transition ${
                currentSelection.isSubscript ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Subscript"
            >
              <Subscript className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('superscript')}
              className={`p-1.5 rounded transition ${
                currentSelection.isSuperscript ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Superscript"
            >
              <Superscript className="w-3.5 h-3.5" />
            </button>

            {/* Text Color */}
            <div className="flex items-center bg-white/10 border border-white/15 rounded p-0.5" title="Font Text Color">
              <Palette className="w-3.5 h-3.5 text-slate-300 ml-1" />
              <input
                type="color"
                value={settings.textColor}
                onChange={(e) => {
                  const col = e.target.value;
                  setSettings((prev) => ({ ...prev, textColor: col }));
                  runExecCommand('foreColor', col);
                }}
                className="w-5 h-5 cursor-pointer bg-transparent border-none p-0"
              />
            </div>

            {/* Text Highlight Color */}
            <div className="flex items-center bg-white/10 border border-white/15 rounded p-0.5" title="Highlight Color">
              <Highlighter className="w-3.5 h-3.5 text-amber-400 ml-1" />
              <input
                type="color"
                value={settings.highlightColor}
                onChange={(e) => {
                  const col = e.target.value;
                  setSettings((prev) => ({ ...prev, highlightColor: col }));
                  runExecCommand('hiliteColor', col);
                }}
                className="w-5 h-5 cursor-pointer bg-transparent border-none p-0"
              />
            </div>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase text-center block tracking-widest">Font</span>
        </div>

        {/* Group 2: Paragraph & Alignment Controls */}
        <div className="flex flex-col space-y-1.5 pr-3 border-r border-white/10">
          <div className="flex items-center space-x-1">
            <button
              onClick={() => runExecCommand('insertUnorderedList')}
              className="p-1.5 rounded bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200"
              title="Bullet List"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('insertOrderedList')}
              className="p-1.5 rounded bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200"
              title="Numbered List"
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('outdent')}
              className="p-1.5 rounded bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200"
              title="Decrease Indent"
            >
              <Outdent className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('indent')}
              className="p-1.5 rounded bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200"
              title="Increase Indent"
            >
              <Indent className="w-3.5 h-3.5" />
            </button>

            {/* Line Spacing */}
            <select
              value={settings.lineSpacing}
              onChange={(e) => {
                const sp = e.target.value;
                setSettings((prev) => ({ ...prev, lineSpacing: sp }));
                const selection = window.getSelection();
                if (selection && selection.anchorNode) {
                  const parent = selection.anchorNode.parentElement;
                  if (parent) parent.style.lineHeight = sp;
                }
              }}
              className="bg-white/10 border border-white/15 hover:border-white/30 rounded px-1.5 py-1 text-xs focus:outline-none text-white"
              title="Line Spacing"
            >
              <option value="1.0" className="bg-slate-900 text-slate-200">1.0</option>
              <option value="1.15" className="bg-slate-900 text-slate-200">1.15</option>
              <option value="1.5" className="bg-slate-900 text-slate-200">1.5</option>
              <option value="2.0" className="bg-slate-900 text-slate-200">2.0</option>
              <option value="2.5" className="bg-slate-900 text-slate-200">2.5</option>
            </select>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => runExecCommand('justifyLeft')}
              className={`p-1.5 rounded transition ${
                currentSelection.align === 'left' ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Align Left (Ctrl+L)"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('justifyCenter')}
              className={`p-1.5 rounded transition ${
                currentSelection.align === 'center' ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Align Center (Ctrl+E)"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('justifyRight')}
              className={`p-1.5 rounded transition ${
                currentSelection.align === 'right' ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Align Right (Ctrl+R)"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => runExecCommand('justifyFull')}
              className={`p-1.5 rounded transition ${
                currentSelection.align === 'justify' ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-400/50 shadow-sm' : 'bg-white/10 border border-white/15 hover:bg-white/20 text-slate-200'
              }`}
              title="Justify (Ctrl+J)"
            >
              <AlignJustify className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase text-center block tracking-widest">Paragraph</span>
        </div>

        {/* Group 3: Search & Replace */}
        <div className="flex flex-col space-y-1.5 pr-3 border-r border-white/10 justify-between">
          <button
            onClick={onOpenFindReplace}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-2 rounded text-slate-200 font-medium transition shadow-sm h-[58px]"
            title="Find & Replace Text (Ctrl+F)"
          >
            <Search className="w-4 h-4 text-indigo-400" />
            <span>Find & Replace</span>
          </button>
          <span className="text-[10px] text-slate-400 font-semibold uppercase text-center block tracking-widest">Editing</span>
        </div>

        {/* Group 4: Quick Document / File Actions */}
        <div className="flex flex-col space-y-1.5 pr-3 border-r border-white/10">
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-200 px-2.5 py-1 rounded font-medium transition shadow-sm"
              title="Upload / Open Document (.docx, .txt, .html)"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>Upload</span>
            </button>

            {onSave && (
              <button
                onClick={onSave}
                className="flex items-center gap-1.5 bg-indigo-600/40 hover:bg-indigo-600/60 border border-indigo-400/50 text-indigo-200 px-2.5 py-1 rounded font-medium transition shadow-sm"
                title="Save Draft Snapshot (Ctrl+S)"
              >
                <Save className="w-3.5 h-3.5 text-indigo-300" />
                <span>Save</span>
              </button>
            )}

            {onOpenHistory && (
              <button
                onClick={onOpenHistory}
                className="flex items-center gap-1 bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 px-2 py-1 rounded font-medium transition shadow-sm"
                title="View Document Version Timeline (Ctrl+H)"
              >
                <History className="w-3.5 h-3.5 text-amber-400" />
                <span>History</span>
              </button>
            )}
          </div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase text-center block tracking-widest">Document</span>
        </div>

        {/* Group 5: Quick Export Shortcuts */}
        <div className="flex flex-col space-y-1.5 pr-3 border-r border-white/10">
          <div className="flex items-center space-x-1.5">
            <button
              onClick={handleExportDocx}
              className="flex items-center gap-1 bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 text-blue-200 px-2 py-1 rounded font-medium transition shadow-sm"
              title="Export as Word (.docx)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" />
              <span>DOCX</span>
            </button>
            <button
              onClick={handleExportPdf}
              className="flex items-center gap-1 bg-rose-600/30 hover:bg-rose-600/50 border border-rose-400/40 text-rose-200 px-2 py-1 rounded font-medium transition shadow-sm"
              title="Export or Print as PDF"
            >
              <FileDown className="w-3.5 h-3.5 text-rose-400" />
              <span>PDF</span>
            </button>
            <button
              onClick={handleExportTxt}
              className="flex items-center gap-1 bg-amber-600/30 hover:bg-amber-600/50 border border-amber-400/40 text-amber-200 px-2 py-1 rounded font-medium transition shadow-sm"
              title="Export as Plain Text (.txt)"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>TXT</span>
            </button>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase text-center block tracking-widest">Export</span>
        </div>

        {/* Group 6: Quick Page Break Shortcut */}
        <div className="flex flex-col space-y-1.5 justify-between">
          <button
            onClick={handleInsertPageBreak}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/15 px-2.5 py-2 rounded text-slate-200 font-medium transition shadow-sm h-[58px]"
            title="Insert Page Break (Ctrl+Enter)"
          >
            <PlusSquare className="w-4 h-4 text-indigo-400" />
            <div className="flex flex-col text-left">
              <span className="text-xs">Page Break</span>
              <span className="text-[9px] text-slate-400 font-mono">Ctrl+Enter</span>
            </div>
          </button>
          <span className="text-[10px] text-slate-400 font-semibold uppercase text-center block tracking-widest">Page</span>
        </div>

      </div>
    </div>
  );
};
