import React, { useState } from 'react';
import { DocumentVersion, SavedDocument } from '../types';
import {
  History,
  X,
  RotateCcw,
  Eye,
  Trash2,
  CheckCircle2,
  Clock,
  FileText,
  GitCompare,
  Plus,
  Sparkles,
  Tag
} from 'lucide-react';

interface VersionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDoc: SavedDocument | null;
  currentContent: string;
  currentTitle: string;
  onRestoreVersion: (version: DocumentVersion) => void;
  onDeleteVersion: (versionId: string) => void;
  onCreateVersion: (description?: string) => void;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  isOpen,
  onClose,
  currentDoc,
  currentContent,
  currentTitle,
  onRestoreVersion,
  onDeleteVersion,
  onCreateVersion
}) => {
  const [selectedVersion, setSelectedVersion] = useState<DocumentVersion | null>(null);
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [customNote, setCustomNote] = useState<string>('');
  const [restoreSuccessMsg, setRestoreSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const versions = currentDoc?.versions || [];
  // Active version to preview (default to newest if none selected)
  const activePreview = selectedVersion || versions[versions.length - 1] || null;

  // Helper to extract raw text from HTML string for diff comparison
  const stripHtml = (html: string) => {
    const temp = document.createElement('div');
    temp.innerHTML = html || '';
    return temp.innerText || temp.textContent || '';
  };

  const handleManualSaveVersion = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateVersion(customNote.trim() || undefined);
    setCustomNote('');
  };

  const handleRestore = (version: DocumentVersion) => {
    onRestoreVersion(version);
    setRestoreSuccessMsg(`Restored Version v${version.versionNumber} successfully!`);
    setTimeout(() => {
      setRestoreSuccessMsg(null);
    }, 3000);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex items-center justify-center z-50 p-4 select-none animate-fadeIn">
      <div className="bg-slate-900/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/20 w-full max-w-5xl h-[85vh] flex flex-col text-slate-100 overflow-hidden">
        
        {/* Header Bar */}
        <div className="bg-indigo-600/80 backdrop-blur-md text-white p-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-xl border border-white/20">
              <History className="w-5 h-5 text-indigo-200" />
            </div>
            <div>
              <h2 className="font-bold text-base tracking-tight flex items-center gap-2">
                <span>Version History</span>
                <span className="text-xs font-mono bg-white/20 px-2 py-0.5 rounded-full border border-white/20">
                  {currentTitle || 'Untitled'}
                </span>
              </h2>
              <p className="text-xs text-indigo-100/80">
                Track, compare, and restore previous snapshots of your document
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/20 rounded-full transition text-slate-200 hover:text-white"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Alert Banner */}
        {restoreSuccessMsg && (
          <div className="bg-emerald-500/20 border-b border-emerald-400/30 px-4 py-2 text-xs text-emerald-200 flex items-center justify-between shrink-0 animate-fadeIn">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {restoreSuccessMsg}
            </span>
          </div>
        )}

        {/* Modal Main Content Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden bg-slate-950/50">
          
          {/* Left Column (4 cols): Version History Timeline List */}
          <div className="md:col-span-5 lg:col-span-4 border-r border-white/10 p-4 flex flex-col h-full bg-white/5 overflow-hidden">
            
            {/* Create Named Version Box */}
            <form onSubmit={handleManualSaveVersion} className="mb-4 bg-white/5 p-3 rounded-xl border border-white/10 space-y-2 shrink-0">
              <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-indigo-400" />
                <span>Save New Version Snapshot</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Optional note (e.g. Draft 2)"
                  className="flex-1 bg-slate-900/80 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
                <button
                  type="submit"
                  className="bg-indigo-600/80 hover:bg-indigo-600 border border-indigo-400/40 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1 shrink-0 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>
            </form>

            <div className="flex items-center justify-between mb-2 px-1 shrink-0">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Timeline ({versions.length})</span>
              </span>
              {versions.length > 0 && (
                <span className="text-[10px] text-slate-400">Click to preview</span>
              )}
            </div>

            {/* Versions List */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {versions.length === 0 ? (
                <div className="text-center py-10 px-4 bg-white/5 rounded-xl border border-dashed border-white/15 space-y-2">
                  <History className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-300 font-medium">No saved versions yet</p>
                  <p className="text-[11px] text-slate-400">
                    Save your document or click "Save New Version Snapshot" above to create version checkpoints.
                  </p>
                </div>
              ) : (
                [...versions].reverse().map((ver, idx) => {
                  const isSelected = activePreview?.id === ver.id;
                  const isLatest = idx === 0;

                  return (
                    <div
                      key={`${ver.id}-${idx}`}
                      onClick={() => setSelectedVersion(ver)}
                      className={`p-3 rounded-xl border transition cursor-pointer relative group ${
                        isSelected
                          ? 'bg-indigo-600/30 border-indigo-400/60 shadow-lg text-white'
                          : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-md font-mono border ${
                            isLatest
                              ? 'bg-emerald-500/30 text-emerald-300 border-emerald-400/40'
                              : 'bg-white/10 text-slate-200 border-white/15'
                          }`}>
                            v{ver.versionNumber}
                          </span>
                          {isLatest && (
                            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-400/20">
                              Latest
                            </span>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-1 opacity-90 group-hover:opacity-100">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRestore(ver);
                            }}
                            className="p-1 bg-emerald-600/40 hover:bg-emerald-600 text-emerald-200 rounded border border-emerald-400/30 transition text-[10px] flex items-center gap-1 px-1.5"
                            title="Restore this version to editor"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore</span>
                          </button>
                          {versions.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteVersion(ver.id);
                                if (activePreview?.id === ver.id) setSelectedVersion(null);
                              }}
                              className="p-1 hover:bg-red-500/20 text-slate-400 hover:text-red-300 rounded transition"
                              title="Delete version entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Version Details */}
                      <div className="mt-2 text-xs space-y-1">
                        <p className="text-slate-300 font-medium truncate">
                          {ver.description || ver.title || `Snapshot v${ver.versionNumber}`}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>{ver.createdAt}</span>
                          <span className="font-mono">{ver.wordCount} words</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column (7-8 cols): Live Preview / Compare View */}
          <div className="md:col-span-7 lg:col-span-8 p-4 flex flex-col h-full overflow-hidden bg-slate-900/40">
            
            {activePreview ? (
              <div className="flex flex-col h-full space-y-3">
                
                {/* Preview Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white/10 backdrop-blur-md p-2.5 rounded-xl border border-white/15 shrink-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-white bg-indigo-500/30 px-2.5 py-1 rounded-lg border border-indigo-400/40 font-mono">
                      Previewing v{activePreview.versionNumber}
                    </span>
                    <span className="text-xs text-slate-300 hidden sm:inline">
                      {activePreview.createdAt}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCompareMode(!compareMode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition flex items-center gap-1.5 ${
                        compareMode
                          ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm'
                          : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
                      }`}
                    >
                      <GitCompare className="w-3.5 h-3.5" />
                      <span>{compareMode ? 'Exit Diff Mode' : 'Compare with Current'}</span>
                    </button>

                    <button
                      onClick={() => handleRestore(activePreview)}
                      className="bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/40 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 shadow-md"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore This Version</span>
                    </button>
                  </div>
                </div>

                {/* Main Preview Container */}
                <div className="flex-1 overflow-y-auto bg-slate-950 p-4 sm:p-6 rounded-xl border border-white/15 shadow-inner">
                  {compareMode ? (
                    /* Compare Diff View */
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Selected Version Text */}
                        <div className="bg-slate-900/90 p-4 rounded-xl border border-amber-500/30 text-xs text-slate-200 space-y-2">
                          <h4 className="font-bold text-amber-300 uppercase tracking-wider text-[11px] border-b border-amber-500/20 pb-1 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            Version v{activePreview.versionNumber} ({activePreview.createdAt})
                          </h4>
                          <div className="whitespace-pre-wrap font-sans leading-relaxed text-slate-300 max-h-96 overflow-y-auto">
                            {stripHtml(activePreview.content) || <i className="text-slate-500">Empty document</i>}
                          </div>
                        </div>

                        {/* Current Active Editor Text */}
                        <div className="bg-slate-900/90 p-4 rounded-xl border border-indigo-500/30 text-xs text-slate-200 space-y-2">
                          <h4 className="font-bold text-indigo-300 uppercase tracking-wider text-[11px] border-b border-indigo-500/20 pb-1 flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" />
                            Current Editor State (Unsaved/Active)
                          </h4>
                          <div className="whitespace-pre-wrap font-sans leading-relaxed text-slate-300 max-h-96 overflow-y-auto">
                            {stripHtml(currentContent) || <i className="text-slate-500">Empty document</i>}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Rendered HTML Visual Document Preview */
                    <div className="max-w-2xl mx-auto bg-white text-slate-900 p-8 shadow-2xl rounded-sm min-h-[500px]">
                      <div
                        className="prose max-w-none text-sm font-sans"
                        dangerouslySetInnerHTML={{ __html: activePreview.content }}
                      />
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-3">
                <Eye className="w-12 h-12 text-slate-600" />
                <p className="text-sm font-medium">Select a version from the timeline on the left to preview</p>
              </div>
            )}

          </div>

        </div>

        {/* Footer */}
        <div className="p-3.5 bg-slate-900 border-t border-white/10 flex items-center justify-between text-xs shrink-0 text-slate-400">
          <span>
            Versions stored locally in browser storage ({versions.length} total)
          </span>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 font-medium px-4 py-1.5 rounded-lg text-xs transition"
          >
            Close Window
          </button>
        </div>

      </div>
    </div>
  );
};
