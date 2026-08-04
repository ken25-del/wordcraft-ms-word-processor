import React, { useRef, useEffect, useState, useCallback } from 'react';
import { EditorSettings, SelectionState } from '../types';
import { getRemingtonGailChar } from '../utils/remingtonGailEngine';
import { RulerBar } from './RulerBar';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  FileText,
  Search,
  Scissors,
  Layers,
  Layout,
  AlignLeft
} from 'lucide-react';

interface EditorCanvasProps {
  settings: EditorSettings;
  setSettings?: React.Dispatch<React.SetStateAction<EditorSettings>>;
  editorRef: React.RefObject<HTMLDivElement | null>;
  initialContent?: string;
  onContentChange?: () => void;
  onSelectionChange?: (state: SelectionState) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
  settings,
  setSettings,
  editorRef,
  initialContent,
  onContentChange,
  onSelectionChange,
  onKeyDown
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [wordCount, setWordCount] = useState<number>(0);
  const [charCount, setCharCount] = useState<number>(0);
  const [pageThumbnails, setPageThumbnails] = useState<Array<{ id: number; textSnippet: string }>>([]);

  const savedContentRef = useRef<string>(initialContent || '');

  // Target page height in pixels based on page settings
  const getPageHeightPx = useCallback(() => {
    let baseHeight = 1056; // Standard A4 portrait height in pixels at 96dpi
    if (settings.paperSize === 'letter') baseHeight = 1000;
    if (settings.paperSize === 'legal') baseHeight = 1300;
    if (settings.orientation === 'landscape') baseHeight = 816;
    return baseHeight;
  }, [settings.paperSize, settings.orientation]);

  // Recalculate Pages, Words, and Characters
  const recalculateDocumentMetrics = useCallback(() => {
    if (!editorRef.current) return;

    const el = editorRef.current;
    const text = el.innerText || el.textContent || '';

    // Word & Character count
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    setWordCount(words);
    setCharCount(chars);

    // Calculate Page Breaks & Height Breakdown
    const pageHeightPx = getPageHeightPx();
    const printableHeight = Math.max(600, pageHeightPx - 160);
    const pageBreakElements = el.querySelectorAll('.page-break');
    const manualBreaksCount = pageBreakElements.length;

    let contentHeight = 0;
    if (text.trim()) {
      try {
        const range = document.createRange();
        range.selectNodeContents(el);
        const rect = range.getBoundingClientRect();
        contentHeight = rect.height;
      } catch (e) {
        contentHeight = 0;
      }

      // If rect.height returned 0 due to layout timing, fallback to last child position
      if (contentHeight <= 0) {
        const children = Array.from(el.children) as HTMLElement[];
        if (children.length > 0) {
          const lastChild = children[children.length - 1];
          if (lastChild && typeof lastChild.offsetTop === 'number') {
            contentHeight = lastChild.offsetTop + lastChild.offsetHeight;
          }
        }
      }
    }

    const estimatedHeightPages = Math.max(1, Math.ceil(contentHeight / printableHeight));
    const calculatedPages = Math.max(estimatedHeightPages, manualBreaksCount + 1);

    setTotalPages(calculatedPages);
    setCurrentPage(prev => Math.min(prev, calculatedPages));

    // Build page snippets for sidebar thumbnail view
    const paragraphs = Array.from(el.querySelectorAll('p, h1, h2, h3, li')).map((p: Element) => p.textContent?.trim()).filter(Boolean) as string[];
    const snippets: Array<{ id: number; textSnippet: string }> = [];

    const itemsPerPage = Math.max(1, Math.ceil(paragraphs.length / calculatedPages));
    for (let i = 0; i < calculatedPages; i++) {
      const start = i * itemsPerPage;
      const snippet = paragraphs.slice(start, start + itemsPerPage).join(' ').substring(0, 80) || `Page ${i + 1} Content...`;
      snippets.push({
        id: i + 1,
        textSnippet: snippet
      });
    }
    setPageThumbnails(snippets);
  }, [getPageHeightPx, editorRef]);

  // Keep savedContentRef in sync with initialContent
  useEffect(() => {
    if (initialContent) {
      savedContentRef.current = initialContent;
      if (editorRef.current && editorRef.current.innerHTML !== initialContent) {
        editorRef.current.innerHTML = initialContent;
        recalculateDocumentMetrics();
      }
    }
  }, [initialContent, editorRef, recalculateDocumentMetrics]);

  // Ensure content is preserved when viewMode toggles or DOM node remounts
  useEffect(() => {
    if (editorRef.current) {
      if (!editorRef.current.innerHTML.trim() && savedContentRef.current) {
        editorRef.current.innerHTML = savedContentRef.current;
        recalculateDocumentMetrics();
      }
    }
  }, [settings.viewMode, recalculateDocumentMetrics, editorRef]);

  // Monitor Scroll position to update current page indicator
  const handleContainerScroll = () => {
    if (!containerRef.current) return;
    const pageHeightPx = getPageHeightPx();
    const scrollTop = containerRef.current.scrollTop;
    const computedCurrentPage = Math.min(totalPages, Math.max(1, Math.floor(scrollTop / (pageHeightPx * (settings.zoom / 100) + 20)) + 1));
    setCurrentPage(computedCurrentPage);
  };

  useEffect(() => {
    recalculateDocumentMetrics();
  }, [recalculateDocumentMetrics, settings.margin, settings.orientation, settings.paperSize, settings.lineSpacing]);

  const handleInputContent = () => {
    if (editorRef.current) {
      savedContentRef.current = editorRef.current.innerHTML;
    }
    recalculateDocumentMetrics();
    if (onContentChange) onContentChange();
  };

  // Sync selection state with toolbar buttons
  const handleSelectionUpdate = () => {
    const selection = window.getSelection();
    if (!selection || !editorRef.current) return;

    let isBold = false;
    let isItalic = false;
    let isUnderline = false;
    let isStrikethrough = false;
    let isSubscript = false;
    let isSuperscript = false;
    let fontName = 'Calibri';
    let fontSize = '11pt';
    let align: 'left' | 'center' | 'right' | 'justify' = 'left';

    try {
      isBold = document.queryCommandState('bold');
      isItalic = document.queryCommandState('italic');
      isUnderline = document.queryCommandState('underline');
      isStrikethrough = document.queryCommandState('strikethrough');
      isSubscript = document.queryCommandState('subscript');
      isSuperscript = document.queryCommandState('superscript');

      const alignCenter = document.queryCommandState('justifyCenter');
      const alignRight = document.queryCommandState('justifyRight');
      const alignJustify = document.queryCommandState('justifyFull');

      if (alignCenter) align = 'center';
      else if (alignRight) align = 'right';
      else if (alignJustify) align = 'justify';
      else align = 'left';
    } catch (e) {
      // Ignore command state errors in non-editable context
    }

    if (onSelectionChange) {
      onSelectionChange({
        isBold,
        isItalic,
        isUnderline,
        isStrikethrough,
        isSubscript,
        isSuperscript,
        isBulletList: false,
        isNumberedList: false,
        fontName,
        fontSize,
        color: '#000000',
        align
      });
    }
  };

  // Keyboard Interceptor (including Ctrl+Enter for Page Break & Remington Gail)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onKeyDown) {
      onKeyDown(e);
    }

    // Ctrl+Enter or Cmd+Enter -> Insert Page Break
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      const pageBreakHtml = `<div class="page-break" contenteditable="false"></div><p><br/></p>`;
      document.execCommand('insertHTML', false, pageBreakHtml);
      recalculateDocumentMetrics();
      if (onContentChange) onContentChange();
      return;
    }

    if (!settings.remingtonMode) return;

    // Do not intercept hotkeys
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    // Ignore special keys
    const specialKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Tab', 'Escape', 'Home', 'End', 'PageUp', 'PageDown', 'CapsLock', 'Shift'];
    if (specialKeys.includes(e.key)) return;

    const mappedChar = getRemingtonGailChar(e.key, e.shiftKey);
    if (mappedChar !== null) {
      e.preventDefault();
      document.execCommand('insertText', false, mappedChar);
      handleInputContent();
    }
  };

  // Scroll directly to a target page
  const scrollToPage = (pageNumber: number) => {
    if (!containerRef.current) return;
    const pageHeightPx = getPageHeightPx();
    const zoomFactor = settings.zoom / 100;
    const targetScroll = (pageNumber - 1) * (pageHeightPx * zoomFactor + 24);

    containerRef.current.scrollTo({
      top: targetScroll,
      behavior: 'smooth'
    });
    setCurrentPage(pageNumber);
  };

  // Determine margin padding CSS
  let paddingStyle = 'p-12'; // Default normal (1 inch)
  if (settings.margin === 'narrow') paddingStyle = 'p-6';
  if (settings.margin === 'moderate') paddingStyle = 'p-9';
  if (settings.margin === 'wide') paddingStyle = 'p-16';

  // Paper dimensions & dynamic multipage height
  const basePageHeight = getPageHeightPx();
  const totalCalculatedHeight = Math.max(basePageHeight, totalPages * basePageHeight);

  let maxPaperWidth = 'max-w-[816px]';
  if (settings.orientation === 'landscape') {
    maxPaperWidth = 'max-w-[1056px]';
  }
  const aspectWidth = `${maxPaperWidth}`;

  // Generate page array for rendering page cards in Multipage Mode
  const pageArray = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/70 text-slate-100 relative">
      
      {/* Main Container with Optional Left Page Navigation Sidebar */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Page Navigation Pane / Drawer */}
        {settings.showNavPane && (
          <aside className="w-64 bg-slate-900/90 backdrop-blur-xl border-r border-white/10 flex flex-col z-20 shadow-2xl animate-slideRight select-none">
            <div className="p-3 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-xs text-indigo-300">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>Pages ({totalPages})</span>
              </div>
              <button
                onClick={() => setSettings?.(prev => ({ ...prev, showNavPane: false }))}
                className="text-slate-400 hover:text-white text-xs p-1 rounded hover:bg-white/10"
                title="Close Navigation Pane"
              >
                ✕
              </button>
            </div>

            {/* Page Thumbnails List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {pageThumbnails.map((thumb) => (
                <div
                  key={thumb.id}
                  onClick={() => scrollToPage(thumb.id)}
                  className={`cursor-pointer rounded-lg p-2.5 border transition-all ${
                    currentPage === thumb.id
                      ? 'bg-indigo-600/30 border-indigo-400/60 shadow-lg ring-1 ring-indigo-400/50'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${currentPage === thumb.id ? 'bg-indigo-500 text-white' : 'bg-white/10 text-slate-300'}`}>
                      Page {thumb.id}
                    </span>
                    <span className="text-[10px] text-slate-400">A4</span>
                  </div>
                  <div className="w-full bg-white text-slate-800 p-2 text-[9px] rounded border border-slate-200 h-16 overflow-hidden line-clamp-3 leading-snug shadow-inner font-sans">
                    {thumb.textSnippet}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Central Scrollable Canvas Area */}
        <div
          ref={containerRef}
          onScroll={handleContainerScroll}
          className="flex-1 overflow-auto p-6 md:p-10 flex flex-col items-center justify-start transition-colors duration-200 scroll-smooth"
        >
          {/* Precise Document Ruler */}
          {settings.showRuler && (
            <div
              className={`w-full ${maxPaperWidth} mb-1.5 transition-all duration-200 shrink-0 z-20`}
              style={{
                transform: `scale(${settings.zoom / 100})`,
                transformOrigin: 'top center'
              }}
            >
              <RulerBar
                margin={settings.margin}
                orientation={settings.orientation}
                paperSize={settings.paperSize}
                zoom={100}
              />
            </div>
          )}

          {/* Document Paper Container - Unified to prevent content loss on view mode toggling */}
          <div
            className={`relative w-full ${aspectWidth} transition-all duration-200 shadow-2xl shadow-black/60 border border-slate-300 dark:border-white/20 rounded-md relative flex flex-col`}
            style={{
              backgroundColor: settings.pageBgColor || '#ffffff',
              minHeight: `${totalCalculatedHeight}px`,
              transform: `scale(${settings.zoom / 100})`,
              transformOrigin: 'top center'
            }}
          >
            {/* Watermark Overlay */}
            {settings.watermarkText && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 overflow-hidden select-none">
                <span
                  className="text-slate-300/40 font-bold uppercase tracking-widest text-center whitespace-nowrap transform -rotate-45"
                  style={{ fontSize: 'clamp(40px, 8vw, 90px)' }}
                >
                  {settings.watermarkText}
                </span>
              </div>
            )}

            {/* Page 1 Header Bar */}
            {settings.showHeaderFooter && (
              <div id="page-sheet-1" className="px-8 pt-4 pb-2 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500 select-none bg-slate-50/50">
                <span className="font-medium italic truncate max-w-[300px]">
                  {settings.headerText || settings.title || 'WordCraft Document'}
                </span>
                {settings.showPageNumbers && (
                  <span className="font-mono text-[11px] bg-indigo-50 text-indigo-700 font-bold px-2.5 py-0.5 rounded border border-indigo-200">
                    Page 1 of {totalPages}
                  </span>
                )}
              </div>
            )}

            {/* Editable Primary Document Body */}
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInputContent}
              onKeyDown={handleKeyDown}
              onSelect={handleSelectionUpdate}
              onKeyUp={handleSelectionUpdate}
              onMouseUp={handleSelectionUpdate}
              className={`outline-none min-h-[960px] text-slate-900 leading-relaxed font-sans flex-1 ${paddingStyle}`}
              style={{
                fontFamily: settings.activeFont,
                fontSize: settings.activeFontSize,
                lineHeight: settings.lineSpacing,
                color: settings.textColor || '#000000'
              }}
            />

            {/* Final Footer Bar at Bottom of Document */}
            {settings.showHeaderFooter && (
              <div className="px-8 pb-4 pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 select-none bg-slate-50/50">
                <span className="font-medium">
                  {settings.footerText || 'WordCraft PRO'}
                </span>
                {settings.showPageNumbers && (
                  <span className="font-mono text-[11px] bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded border border-slate-300 font-bold">
                    Page {currentPage} of {totalPages}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Multipage Quick Status Footer Bar */}
      <footer className="bg-slate-900/90 backdrop-blur-xl border-t border-white/10 px-4 py-2 text-xs text-slate-300 flex items-center justify-between select-none z-30 shadow-2xl">
        
        {/* Left: Page Count Navigation Controls */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setSettings?.(prev => ({ ...prev, showNavPane: !prev.showNavPane }))}
            className={`p-1.5 rounded border transition flex items-center gap-1 ${
              settings.showNavPane
                ? 'bg-indigo-600/80 text-white border-indigo-400/50 shadow-sm'
                : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
            }`}
            title="Toggle Page Navigation Pane"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-300" />
            <span className="hidden sm:inline font-medium text-[11px]">Pages Pane</span>
          </button>

          {/* Current Page Navigation Badge & Controls */}
          <div className="flex items-center bg-white/10 border border-white/15 rounded-lg p-0.5 shadow-sm">
            <button
              disabled={currentPage <= 1}
              onClick={() => scrollToPage(currentPage - 1)}
              className="p-1 rounded hover:bg-white/20 disabled:opacity-30 transition"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-[11px] font-bold text-white">
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => scrollToPage(currentPage + 1)}
              className="p-1 rounded hover:bg-white/20 disabled:opacity-30 transition"
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Page Jump Selector */}
          {totalPages > 1 && (
            <div className="hidden md:flex items-center space-x-1 text-[11px]">
              <span className="text-slate-400">Go to:</span>
              <select
                value={currentPage}
                onChange={(e) => scrollToPage(Number(e.target.value))}
                className="bg-slate-800 border border-white/20 rounded px-1.5 py-0.5 text-white font-mono focus:outline-none focus:ring-1 focus:ring-indigo-400"
              >
                {pageArray.map(p => (
                  <option key={p} value={p}>Page {p}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Center: Word Count & Characters */}
        <div className="hidden sm:flex items-center space-x-4 text-[11px] text-slate-300 font-medium">
          <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-md">
            Words: <strong className="text-white font-mono">{wordCount}</strong>
          </span>
          <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-md">
            Characters: <strong className="text-white font-mono">{charCount}</strong>
          </span>
          <span className="uppercase text-[10px] tracking-wider text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded border border-indigo-400/30 font-bold">
            {settings.paperSize.toUpperCase()} &bull; {settings.orientation}
          </span>
        </div>

        {/* Right: View Mode & Zoom Slider Controls */}
        <div className="flex items-center space-x-3">
          
          {/* View Mode Switcher */}
          <div className="hidden lg:flex items-center bg-white/10 border border-white/15 rounded-lg p-0.5 text-[11px]">
            <button
              onClick={() => setSettings?.(prev => ({ ...prev, viewMode: 'pages' }))}
              className={`px-2 py-0.5 rounded font-medium transition ${
                settings.viewMode === 'pages' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
              title="Separate Page Sheets View"
            >
              Multipage
            </button>
            <button
              onClick={() => setSettings?.(prev => ({ ...prev, viewMode: 'continuous' }))}
              className={`px-2 py-0.5 rounded font-medium transition ${
                settings.viewMode === 'continuous' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
              title="Single Continuous Page View"
            >
              Single Sheet
            </button>
          </div>

          {/* Zoom Slider */}
          <div className="flex items-center space-x-1 bg-white/10 border border-white/15 rounded-lg px-2 py-1">
            <button
              onClick={() => setSettings?.(prev => ({ ...prev, zoom: Math.max(50, prev.zoom - 10) }))}
              className="hover:text-white text-slate-300 transition"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] text-white w-10 text-center select-none font-bold">
              {settings.zoom}%
            </span>
            <button
              onClick={() => setSettings?.(prev => ({ ...prev, zoom: Math.min(200, prev.zoom + 10) }))}
              className="hover:text-white text-slate-300 transition"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
