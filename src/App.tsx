import React, { useState, useEffect, useRef } from 'react';
import { ActiveRibbonTab, EditorSettings, SavedDocument, DocumentVersion, SelectionState } from './types';
import { HeaderRibbon } from './components/HeaderRibbon';
import { FileTab } from './components/tabs/FileTab';
import { HomeTab } from './components/tabs/HomeTab';
import { InsertTab } from './components/tabs/InsertTab';
import { LayoutTab } from './components/tabs/LayoutTab';
import { HindiTab } from './components/tabs/HindiTab';
import { ViewTab } from './components/tabs/ViewTab';
import { EditorCanvas } from './components/EditorCanvas';
import { RemingtonKeyboardModal } from './components/RemingtonKeyboardModal';
import { ConverterModal } from './components/ConverterModal';
import { FindReplaceModal } from './components/FindReplaceModal';
import { VersionHistoryModal } from './components/VersionHistoryModal';
import { handleRemingtonKeyDown } from './utils/remingtonGailEngine';

const STORAGE_KEY = 'wordcraft_saved_docs_v2';

const INITIAL_CONTENT = `
  <h1 style="text-align: center; color: #1e293b; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;"><b>Welcome to WordCraft MS Word Processor</b></h1>
  <p style="text-align: center; color: #64748b; font-size: 14px;"><i>Full-featured document editor with Hindi Kruti Dev & Remington Gail typing support and Document Version History.</i></p>
  <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
  <p style="font-size: 16px; line-height: 1.6;">WordCraft is a high-performance, web-based word processor designed for standard documentation, official government application letters, CPCT typing practice, and dual English/Hindi typography.</p>
  <h3 style="color: #334155; margin-top: 16px;">Key Capabilities & Features:</h3>
  <ul style="line-height: 1.8;">
    <li><b>Document Version History:</b> Every time you save (Ctrl+S or Save Draft), a new version snapshot is created. You can preview, compare diffs, and restore previous versions at any time!</li>
    <li><b>Remington Gail & Kruti Dev Typing:</b> Enable Remington Gail mode to type Hindi natively on standard keyboards for MP CPCT, High Court & Govt exams.</li>
    <li><b>Kruti Dev ↔ Unicode Converter:</b> Convert Kruti Dev 010 text to standard Unicode Devanagari (Mangal) in real-time.</li>
    <li><b>Rich Document Export:</b> Seamless export to <b>.docx</b>, <b>PDF</b>, <b>.txt</b>, and <b>.html</b> formats.</li>
  </ul>
  <p style="margin-top: 16px;"><i>Start typing your document below or load a template from the File tab!</i></p>
`;

export default function App() {
  // App Settings
  const [settings, setSettings] = useState<EditorSettings>({
    title: 'Welcome Document',
    activeFont: 'Calibri',
    activeFontSize: '16px',
    textColor: '#1e293b',
    highlightColor: 'transparent',
    align: 'left',
    lineSpacing: '1.5',
    margin: 'normal',
    orientation: 'portrait',
    paperSize: 'a4',
    watermarkText: '',
    pageBgColor: '#ffffff',
    zoom: 100,
    remingtonMode: false,
    showRemingtonKeyboard: false,
    showRuler: true,
    showFindReplace: false,
    darkMode: true,
    isListening: false,
    headerText: 'WordCraft Document',
    footerText: 'Page',
    showHeaderFooter: true,
    showPageNumbers: true,
    pageNumberPosition: 'bottom-right',
    viewMode: 'pages',
    showNavPane: false
  });

  const [activeTab, setActiveTab] = useState<ActiveRibbonTab>('home');
  const [currentDocId, setCurrentDocId] = useState<string>('default-doc-1');
  const [savedDocs, setSavedDocs] = useState<SavedDocument[]>([]);
  const [showVersionHistory, setShowVersionHistory] = useState<boolean>(false);
  const [showConverterModal, setShowConverterModal] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // PWA Install Prompt
  const [pwaInstallable, setPwaInstallable] = useState<boolean>(false);
  const deferredPromptRef = useRef<any>(null);

  // Canvas Editor Ref
  const editorRef = useRef<HTMLDivElement | null>(null);

  // Load Saved Documents on Initial Mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: SavedDocument[] = JSON.parse(stored);
        const seenIds = new Set<string>();
        const sanitized = parsed.map((doc, idx) => {
          let uniqueId = doc.id || `doc-${Date.now()}-${idx}`;
          if (seenIds.has(uniqueId)) {
            uniqueId = `${uniqueId}-${idx}-${Math.random().toString(36).substring(2, 6)}`;
          }
          seenIds.add(uniqueId);
          return {
            ...doc,
            id: uniqueId
          };
        });
        setSavedDocs(sanitized);
      } else {
        // Initialize default initial saved document
        const initialDoc: SavedDocument = {
          id: 'default-doc-1',
          title: 'Welcome Document',
          content: INITIAL_CONTENT,
          updatedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          wordCount: 140,
          font: 'Calibri',
          versions: [
            {
              id: 'ver-init-1',
              versionNumber: 1,
              title: 'Welcome Document',
              content: INITIAL_CONTENT,
              createdAt: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
              wordCount: 140,
              description: 'Initial Document Template'
            }
          ]
        };
        setSavedDocs([initialDoc]);
        localStorage.setItem(STORAGE_KEY, JSON.stringify([initialDoc]));
      }
    } catch (e) {
      console.error('Failed to load saved docs', e);
    }
  }, []);

  // Save docs to localStorage whenever savedDocs changes
  const updateSavedDocsStorage = (docs: SavedDocument[]) => {
    setSavedDocs(docs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    } catch (e) {
      console.error('LocalStorage write failed', e);
    }
  };

  // Helper to get raw HTML content from editor
  const getContent = (): string => {
    return editorRef.current ? editorRef.current.innerHTML : '';
  };

  // Helper to set raw HTML content into editor
  const setContent = (html: string) => {
    if (editorRef.current) {
      editorRef.current.innerHTML = html;
    }
  };

  // Toast Helper
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 3200);
  };

  // Calculate current word count
  const calculateWordCount = (html: string): number => {
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const text = temp.innerText || temp.textContent || '';
    const words = text.trim().split(/\s+/).filter(Boolean);
    return words.length;
  };

  // SAVE DOCUMENT FUNCTION (Creates a new version snapshot each time!)
  const handleSaveDoc = (customNote?: string) => {
    const currentHtml = getContent();
    const wordCount = calculateWordCount(currentHtml);
    const nowTimestamp = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });

    setSavedDocs((prevDocs) => {
      const existingDocIndex = prevDocs.findIndex((d) => d.id === currentDocId);

      if (existingDocIndex >= 0) {
        const existingDoc = prevDocs[existingDocIndex];
        const existingVersions = existingDoc.versions || [];
        const nextVersionNum = existingVersions.length + 1;

        const newVersion: DocumentVersion = {
          id: `ver-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          versionNumber: nextVersionNum,
          title: settings.title || 'Untitled Document',
          content: currentHtml,
          createdAt: nowTimestamp,
          wordCount,
          description: customNote || `Snapshot v${nextVersionNum}`
        };

        const updatedDoc: SavedDocument = {
          ...existingDoc,
          title: settings.title || 'Untitled Document',
          content: currentHtml,
          updatedAt: nowTimestamp,
          wordCount,
          font: settings.activeFont,
          versions: [...existingVersions, newVersion]
        };

        const newDocs = [...prevDocs];
        newDocs[existingDocIndex] = updatedDoc;
        updateSavedDocsStorage(newDocs);
        showToast(`Saved! Created Version v${nextVersionNum}`);
        return newDocs;
      } else {
        // Create new document entry
        const newDocId = `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        setCurrentDocId(newDocId);

        const initialVersion: DocumentVersion = {
          id: `ver-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          versionNumber: 1,
          title: settings.title || 'Untitled Document',
          content: currentHtml,
          createdAt: nowTimestamp,
          wordCount,
          description: customNote || 'Initial Version v1'
        };

        const newDoc: SavedDocument = {
          id: newDocId,
          title: settings.title || 'Untitled Document',
          content: currentHtml,
          updatedAt: nowTimestamp,
          wordCount,
          font: settings.activeFont,
          versions: [initialVersion]
        };

        const newDocs = [newDoc, ...prevDocs];
        updateSavedDocsStorage(newDocs);
        showToast(`Saved new document as Version v1!`);
        return newDocs;
      }
    });
  };

  // Restore Version Handler
  const handleRestoreVersion = (version: DocumentVersion) => {
    setContent(version.content);
    setSettings((prev) => ({
      ...prev,
      title: version.title || prev.title
    }));
    showToast(`Restored Version v${version.versionNumber} to Editor!`);
  };

  // Delete Version Handler
  const handleDeleteVersion = (versionId: string) => {
    setSavedDocs((prevDocs) => {
      const docIndex = prevDocs.findIndex((d) => d.id === currentDocId);
      if (docIndex < 0) return prevDocs;

      const doc = prevDocs[docIndex];
      const updatedVersions = (doc.versions || []).filter((v) => v.id !== versionId);

      const updatedDoc = {
        ...doc,
        versions: updatedVersions
      };

      const newDocs = [...prevDocs];
      newDocs[docIndex] = updatedDoc;
      updateSavedDocsStorage(newDocs);
      showToast('Version removed from timeline');
      return newDocs;
    });
  };

  // Load an existing document draft from File tab list
  const handleLoadDoc = (doc: SavedDocument) => {
    setCurrentDocId(doc.id);
    setContent(doc.content);
    setSettings((prev) => ({
      ...prev,
      title: doc.title,
      activeFont: doc.font || prev.activeFont
    }));
    setActiveTab('home');
    showToast(`Loaded document: "${doc.title}"`);
  };

  // Delete document draft
  const handleDeleteDoc = (id: string) => {
    const newDocs = savedDocs.filter((d) => d.id !== id);
    updateSavedDocsStorage(newDocs);
    showToast('Draft deleted');
  };

  // Selection State Tracking
  const [selectionState, setSelectionState] = useState<SelectionState>({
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
  });

  const updateSelectionState = () => {
    try {
      setSelectionState({
        isBold: document.queryCommandState('bold'),
        isItalic: document.queryCommandState('italic'),
        isUnderline: document.queryCommandState('underline'),
        isStrikethrough: document.queryCommandState('strikethrough'),
        isSubscript: document.queryCommandState('subscript'),
        isSuperscript: document.queryCommandState('superscript'),
        isBulletList: document.queryCommandState('insertUnorderedList'),
        isNumberedList: document.queryCommandState('insertOrderedList'),
        fontName: document.queryCommandValue('fontName') || 'Calibri',
        fontSize: document.queryCommandValue('fontSize') || '16px',
        color: document.queryCommandValue('foreColor') || '#1e293b',
        align: document.queryCommandState('justifyCenter') ? 'center' : document.queryCommandState('justifyRight') ? 'right' : document.queryCommandState('justifyFull') ? 'justify' : 'left'
      });
    } catch (e) {
      // ignore
    }
  };

  const execCommand = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
    updateSelectionState();
  };

  useEffect(() => {
    const handleSelectionChange = () => {
      updateSelectionState();
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, []);

  // Undo / Redo executing document commands
  const handleUndo = () => {
    execCommand('undo');
  };

  const handleRedo = () => {
    execCommand('redo');
  };

  const handlePrint = () => {
    window.print();
  };

  // Remington Gail Keyboard Interception
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (settings.remingtonMode) {
      handleRemingtonKeyDown(e);
    }
  };

  // Global Keyboard Shortcuts (Ctrl+S, Ctrl+Z, Ctrl+Y, Ctrl+F, Ctrl+H, Ctrl+P)
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key.toLowerCase() === 's') {
          e.preventDefault();
          handleSaveDoc();
        } else if (e.key.toLowerCase() === 'h') {
          e.preventDefault();
          setShowVersionHistory((prev) => !prev);
        } else if (e.key.toLowerCase() === 'f') {
          e.preventDefault();
          setSettings((prev) => ({ ...prev, showFindReplace: true }));
        } else if (e.key.toLowerCase() === 'p') {
          e.preventDefault();
          handlePrint();
        }
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [currentDocId, settings.title]);

  // Handle PWA Installation Event
  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e;
      setPwaInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstallPwa = async () => {
    if (deferredPromptRef.current) {
      deferredPromptRef.current.prompt();
      const choice = await deferredPromptRef.current.userChoice;
      if (choice.outcome === 'accepted') {
        setPwaInstallable(false);
      }
      deferredPromptRef.current = null;
    }
  };

  // Get active current document object
  const activeDocument = savedDocs.find((d) => d.id === currentDocId) || null;
  const currentVersionCount = activeDocument?.versions?.length || 0;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans antialiased">
      
      {/* Top Header Ribbon Navigation Bar */}
      <HeaderRibbon
        settings={settings}
        setSettings={setSettings}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSave={() => handleSaveDoc()}
        onPrint={handlePrint}
        onOpenHistory={() => setShowVersionHistory(true)}
        versionCount={currentVersionCount}
        pwaInstallable={pwaInstallable}
        onInstallPwa={handleInstallPwa}
      />

      {/* Sub Ribbon Action Toolbars per Tab */}
      <div className="bg-slate-900/90 backdrop-blur-lg border-b border-white/10 p-2 shadow-xl shrink-0 z-10">
        {activeTab === 'file' && (
          <FileTab
            settings={settings}
            setSettings={setSettings}
            getContent={getContent}
            setContent={setContent}
            savedDocs={savedDocs}
            onSave={() => handleSaveDoc()}
            onOpenHistory={() => setShowVersionHistory(true)}
            onLoadDoc={handleLoadDoc}
            onDeleteDoc={handleDeleteDoc}
            editorRef={editorRef}
            onClose={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'home' && (
          <HomeTab
            settings={settings}
            setSettings={setSettings}
            selectionState={selectionState}
            execCommand={execCommand}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onOpenFindReplace={() => setSettings((prev) => ({ ...prev, showFindReplace: true }))}
            getContent={getContent}
            setContent={setContent}
            onSave={() => handleSaveDoc()}
            onOpenHistory={() => setShowVersionHistory(true)}
            editorRef={editorRef}
          />
        )}

        {activeTab === 'insert' && (
          <InsertTab
            settings={settings}
            setSettings={setSettings}
            execCommand={execCommand}
            setContent={setContent}
            getContent={getContent}
          />
        )}

        {activeTab === 'layout' && (
          <LayoutTab
            settings={settings}
            setSettings={setSettings}
          />
        )}

        {activeTab === 'hindi' && (
          <HindiTab
            settings={settings}
            setSettings={setSettings}
            getContent={getContent}
            setContent={setContent}
            execCommand={execCommand}
            onOpenKeyboardModal={() => setSettings((prev) => ({ ...prev, showRemingtonKeyboard: true }))}
            onOpenConverterModal={() => setShowConverterModal(true)}
          />
        )}

        {activeTab === 'view' && (
          <ViewTab
            settings={settings}
            setSettings={setSettings}
            getContent={getContent}
            onPrint={handlePrint}
            onOpenHistory={() => setShowVersionHistory(true)}
          />
        )}
      </div>

      {/* Main Canvas Page & Editor Viewport */}
      <EditorCanvas
        settings={settings}
        setSettings={setSettings}
        editorRef={editorRef}
        initialContent={INITIAL_CONTENT}
        onKeyDown={handleKeyDown}
        onSelectionChange={(st) => setSelectionState(st)}
      />

      {/* Global Toast Alert Banner */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-indigo-600/90 text-white border border-indigo-400/50 backdrop-blur-xl px-4 py-2.5 rounded-xl shadow-2xl font-medium text-xs flex items-center gap-2 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Version History Modal */}
      <VersionHistoryModal
        isOpen={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        currentDoc={activeDocument}
        currentContent={getContent()}
        currentTitle={settings.title}
        onRestoreVersion={handleRestoreVersion}
        onDeleteVersion={handleDeleteVersion}
        onCreateVersion={(note) => handleSaveDoc(note)}
      />

      {/* Remington Gail Virtual Keyboard Visual Map Modal */}
      <RemingtonKeyboardModal
        isOpen={settings.showRemingtonKeyboard}
        onClose={() => setSettings((prev) => ({ ...prev, showRemingtonKeyboard: false }))}
        onInsertChar={(char) => {
          document.execCommand('insertText', false, char);
        }}
      />

      {/* Kruti Dev ↔ Unicode Devanagari Converter Modal */}
      <ConverterModal
        isOpen={showConverterModal}
        onClose={() => setShowConverterModal(false)}
        onInsertUnicodeToDoc={(unicodeText) => {
          document.execCommand('insertText', false, unicodeText);
          showToast('Inserted converted Unicode text into document');
        }}
      />

      {/* Find & Replace Modal */}
      <FindReplaceModal
        isOpen={settings.showFindReplace}
        onClose={() => setSettings((prev) => ({ ...prev, showFindReplace: false }))}
        getContent={getContent}
        setContent={setContent}
      />

    </div>
  );
}
