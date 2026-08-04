import React, { useRef } from 'react';
import { EditorSettings, SavedDocument } from '../../types';
import { parseDocxFile, exportToDocx } from '../../utils/docxExporter';
import { exportToPdf } from '../../utils/pdfExporter';
import {
  FilePlus,
  Upload,
  Download,
  Save,
  FileText,
  Trash2,
  Clock,
  CheckCircle2,
  FileCode,
  FileSpreadsheet,
  History
} from 'lucide-react';

interface FileTabProps {
  settings: EditorSettings;
  setSettings: React.Dispatch<React.SetStateAction<EditorSettings>>;
  getContent: () => string;
  setContent: (html: string) => void;
  savedDocs: SavedDocument[];
  onSave: () => void;
  onOpenHistory?: () => void;
  onLoadDoc: (doc: SavedDocument) => void;
  onDeleteDoc: (id: string) => void;
  editorRef: React.RefObject<HTMLDivElement | null>;
  onClose?: () => void;
}

export const FileTab: React.FC<FileTabProps> = ({
  settings,
  setSettings,
  getContent,
  setContent,
  savedDocs,
  onSave,
  onOpenHistory,
  onLoadDoc,
  onDeleteDoc,
  editorRef,
  onClose
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Upload handler for DOCX, TXT, HTML
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    const docTitle = file.name.replace(/\.[^/.]+$/, "");

    try {
      if (extension === 'docx') {
        const arrayBuffer = await file.arrayBuffer();
        const html = await parseDocxFile(arrayBuffer);
        setContent(html);
        setSettings((prev) => ({ ...prev, title: docTitle }));
      } else if (extension === 'txt') {
        const text = await file.text();
        const formattedHtml = text.split('\n').map((line) => `<p>${line || '&nbsp;'}</p>`).join('');
        setContent(formattedHtml);
        setSettings((prev) => ({ ...prev, title: docTitle }));
      } else if (extension === 'html' || extension === 'htm') {
        const html = await file.text();
        setContent(html);
        setSettings((prev) => ({ ...prev, title: docTitle }));
      } else {
        alert('Supported file formats are .docx, .txt, and .html');
      }
      if (onClose) onClose();
    } catch (err: any) {
      alert(`Error opening file: ${err.message || 'Could not parse document'}`);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Export handlers
  const handleExportDocx = async () => {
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
    if (!editorRef.current) return;
    try {
      await exportToPdf(editorRef.current, `${settings.title || 'Document'}.pdf`);
    } catch (err) {
      alert('Failed to export PDF.');
    }
  };

  const handleExportTxt = () => {
    const temp = document.createElement('div');
    temp.innerHTML = getContent();
    const text = temp.innerText || temp.textContent || '';
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${settings.title || 'Document'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportHtml = () => {
    const html = getContent();
    const fullHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${settings.title}</title><style>body { font-family: Calibri, sans-serif; padding: 40px; line-height: 1.6; }</style></head><body>${html}</body></html>`;
    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${settings.title || 'Document'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Sample Templates
  const loadTemplate = (type: 'blank' | 'hindi-letter' | 'english-letter' | 'hindi-biodata') => {
    if (type === 'blank') {
      setContent('<p>Start typing your document here...</p>');
      setSettings((prev) => ({ ...prev, title: 'Untitled Document' }));
    } else if (type === 'hindi-letter') {
      setContent(`
        <h2 style="text-align: center; font-family: 'Mangal', sans-serif;"><b>सेवा में,</b></h2>
        <p style="font-family: 'Mangal', sans-serif;">श्रीमान सचिव महोदय,<br/>उच्च न्यायालय, भोपाल (म.प्र.)</p>
        <p style="font-family: 'Mangal', sans-serif;"><b>विषय:</b> सहायक ग्रेड-3 एवं स्टेनो-टाइपिस्ट परीक्षा आवेदन पत्र।</p>
        <p style="font-family: 'Mangal', sans-serif;"><b>महोदय,</b></p>
        <p style="font-family: 'Mangal', sans-serif; text-indent: 40px;">सविनय निवेदन है कि प्रार्थी ने कम्प्यूटर डिप्लोमा एवं सीपीसीटी (CPCT) परीक्षा उत्तीर्ण कर ली है। Remington Gail एवं Kruti Dev 010 में हिन्दी टाइपिंग गति 40 शब्द प्रति मिनट प्राप्त है।</p>
        <p style="font-family: 'Mangal', sans-serif; text-indent: 40px;">अतः आपसे विनम्र प्रार्थना है कि मेरा आवेदन स्वीकार करने की कृपा करें।</p>
        <br/>
        <p style="text-align: right; font-family: 'Mangal', sans-serif;"><b>भवदीय</b><br/>आवेदक: विकास शर्मा<br/>दिनांक: 04 अगस्त 2026</p>
      `);
      setSettings((prev) => ({ ...prev, title: 'हिन्दी आवेदन पत्र (Official Letter)' }));
    } else if (type === 'english-letter') {
      setContent(`
        <h2 style="text-align: center;"><b>BUSINESS MEMORANDUM</b></h2>
        <p><b>TO:</b> All Department Heads<br/><b>FROM:</b> Executive Office<br/><b>DATE:</b> August 4, 2026<br/><b>SUBJECT:</b> Quarter 3 Strategic Operations & System Upgrades</p>
        <hr/>
        <p>Please be advised that all team documentation must now be synchronized using WordCraft Web Application. High fidelity DOCX file uploads and exports are fully supported.</p>
        <p>Key updates include:</p>
        <ul>
          <li>Full support for English & Hindi Fonts (Kruti Dev & Remington Gail)</li>
          <li>Offline PWA Installability and local state sync</li>
          <li>A4 Print Ready PDF Generation</li>
        </ul>
        <p>Sincerely,<br/><b>Operations Management</b></p>
      `);
      setSettings((prev) => ({ ...prev, title: 'Business Memorandum' }));
    } else if (type === 'hindi-biodata') {
      setContent(`
        <h1 style="text-align: center; font-family: 'Noto Sans Devanagari', sans-serif;"><b>जीवन परिचय (BIODATA)</b></h1>
        <hr/>
        <table border="1" style="width: 100%; border-collapse: collapse; font-family: 'Noto Sans Devanagari', sans-serif;" cellpadding="8">
          <tr><td><b>नाम:</b></td><td>अमित कुमार गुप्ता</td></tr>
          <tr><td><b>पिता का नाम:</b></td><td>श्री रामेश्वर गुप्ता</td></tr>
          <tr><td><b>जन्म तिथि:</b></td><td>15 अगस्त 1998</td></tr>
          <tr><td><b>शैक्षणिक योग्यता:</b></td><td>B.Sc. (Computer Science), CPCT Passed</td></tr>
          <tr><td><b>टाइपिंग कौशल:</b></td><td>Kruti Dev 010 (45 WPM), Remington Gail (40 WPM), English (50 WPM)</td></tr>
          <tr><td><b>मोबाइल:</b></td><td>+91 98765 43210</td></tr>
          <tr><td><b>पता:</b></td><td>इन्दौर, मध्य प्रदेश</td></tr>
        </table>
      `);
      setSettings((prev) => ({ ...prev, title: 'जीवन परिचय (Biodata)' }));
    }
    if (onClose) onClose();
  };

  return (
    <div className="bg-slate-900/70 backdrop-blur-xl border-b border-white/10 p-3 text-slate-100 animate-fadeIn">
      <div className="max-w-7xl mx-auto flex items-center justify-between pb-2 mb-3 border-b border-white/10">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-emerald-400" />
          <span>File Menu & Document Tools</span>
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-xs font-semibold flex items-center gap-1 transition shadow-sm"
            title="Close File Menu"
          >
            <span>Close Menu</span>
            <span className="text-emerald-400 font-bold">✕</span>
          </button>
        )}
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Column 1: Document Operations & Upload */}
        <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/15 shadow-xl space-y-2.5">
          <h3 className="font-semibold text-xs text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <FilePlus className="w-3.5 h-3.5 text-indigo-400" />
            File Operations & Upload
          </h3>
          
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={onSave}
              className="flex items-center justify-center gap-2 bg-emerald-600/80 hover:bg-emerald-600 border border-emerald-400/40 text-white font-medium px-3 py-2 rounded-lg text-xs transition shadow-md"
            >
              <Save className="w-4 h-4" />
              <span>Save Draft</span>
            </button>

            {onOpenHistory && (
              <button
                onClick={onOpenHistory}
                className="flex items-center justify-center gap-2 bg-amber-600/80 hover:bg-amber-600 border border-amber-400/40 text-white font-medium px-3 py-2 rounded-lg text-xs transition shadow-md"
              >
                <History className="w-4 h-4 text-amber-200" />
                <span>Version History</span>
              </button>
            )}

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 bg-indigo-600/80 hover:bg-indigo-600 border border-indigo-400/40 text-white font-medium px-3 py-2 rounded-lg text-xs transition shadow-md col-span-2 sm:col-span-1"
            >
              <Upload className="w-4 h-4" />
              <span>Upload File</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".docx,.txt,.html,.htm"
              className="hidden"
            />
          </div>

          <p className="text-[11px] text-slate-400 italic">
            Upload .docx, .txt, or .html documents to open & edit.
          </p>

          <div className="pt-2 border-t border-white/10">
            <span className="text-xs font-semibold text-slate-300 block mb-1.5">Templates:</span>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                onClick={() => loadTemplate('blank')}
                className="text-left px-2.5 py-1.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/10 text-slate-200 truncate"
              >
                + Blank Doc
              </button>
              <button
                onClick={() => loadTemplate('hindi-letter')}
                className="text-left px-2.5 py-1.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 truncate font-medium"
              >
                📜 हिन्दी आवेदन पत्र
              </button>
              <button
                onClick={() => loadTemplate('english-letter')}
                className="text-left px-2.5 py-1.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/10 text-slate-200 truncate"
              >
                📝 Business Memo
              </button>
              <button
                onClick={() => loadTemplate('hindi-biodata')}
                className="text-left px-2.5 py-1.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 truncate font-medium"
              >
                📋 हिन्दी Biodata
              </button>
            </div>
          </div>
        </div>

        {/* Column 2: Export & Download Formats */}
        <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/15 shadow-xl space-y-2.5">
          <h3 className="font-semibold text-xs text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            Save & Export Document
          </h3>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handleExportDocx}
              className="flex items-center gap-2 p-2.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-medium transition"
            >
              <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
              <span>Word (.docx)</span>
            </button>

            <button
              onClick={handleExportPdf}
              className="flex items-center gap-2 p-2.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-200 text-xs font-medium transition"
            >
              <FileText className="w-4 h-4 text-red-400" />
              <span>PDF (.pdf)</span>
            </button>

            <button
              onClick={handleExportTxt}
              className="flex items-center gap-2 p-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-xs font-medium transition"
            >
              <FileCode className="w-4 h-4 text-slate-300" />
              <span>Plain Text (.txt)</span>
            </button>

            <button
              onClick={handleExportHtml}
              className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-xs font-medium transition"
            >
              <FileCode className="w-4 h-4 text-amber-400" />
              <span>Web Page (.html)</span>
            </button>
          </div>
        </div>

        {/* Column 3: Saved Documents History */}
        <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/15 shadow-xl space-y-2.5 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-xs text-slate-300 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Recent Drafts ({savedDocs.length})
            </h3>

            {savedDocs.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">No saved drafts found yet. Click "Save Draft" to store version snapshots.</p>
            ) : (
              <div className="max-h-[110px] overflow-y-auto space-y-1.5 pr-1">
                {savedDocs.map((doc, idx) => (
                  <div
                    key={`${doc.id}-${idx}`}
                    className="flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition text-xs"
                  >
                    <button
                      onClick={() => onLoadDoc(doc)}
                      className="text-left font-medium text-slate-200 hover:text-white truncate flex-1 mr-2"
                      title={`Load: ${doc.title}`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="truncate">📄 {doc.title}</span>
                        {doc.versions && doc.versions.length > 0 && (
                          <span className="text-[9px] font-mono bg-indigo-500/40 text-indigo-200 px-1.5 py-0.2 rounded border border-indigo-400/30">
                            v{doc.versions.length}
                          </span>
                        )}
                      </div>
                      <span className="block text-[10px] font-normal text-slate-400">{doc.updatedAt} • {doc.wordCount} words</span>
                    </button>
                    <button
                      onClick={() => onDeleteDoc(doc.id)}
                      className="text-slate-400 hover:text-red-400 p-1 rounded"
                      title="Delete Draft"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
