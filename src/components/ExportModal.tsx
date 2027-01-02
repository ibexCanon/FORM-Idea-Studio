import React, { useState, useEffect } from 'react';
import {
  Download,
  Copy,
  Check,
  X,
  FileText,
  Printer,
  RefreshCw
} from 'lucide-react';
import { useProject } from '../context/ProjectContext.tsx';
import { api } from '../lib/api.ts';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const { currentProject } = useProject();
  const [markdown, setMarkdown] = useState('');
  const [filename, setFilename] = useState('project-dossier.md');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && currentProject) {
      setLoading(true);
      api.getExport(currentProject.id)
        .then(res => {
          setMarkdown(res.markdown);
          setFilename(res.filename);
        })
        .catch(err => {
          console.error('Failed to generate export:', err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen, currentProject]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !currentProject) return null;

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${currentProject.title} — Form Dossier</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; max-width: 800px; margin: 40px auto; padding: 20px; color: #111; }
              h1, h2, h3 { font-family: -apple-system, sans-serif; font-weight: 700; }
              table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              pre { background: #f8f8f8; padding: 12px; border-radius: 4px; }
            </style>
          </head>
          <body>
            <pre style="white-space: pre-wrap; font-family: sans-serif;">${markdown.replace(/</g, '&lt;')}</pre>
            <script>window.onload = function() { window.print(); }</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[85vh] w-full max-w-4xl flex-col rounded-2xl border border-[#E6E6E3] bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6E6E3] px-6 py-4 bg-[#FAF9F6]">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A55]">
                Export &amp; Dossier
              </span>
            </div>
            <h2 id="export-modal-title" className="text-base font-bold text-[#121211] mt-0.5">
              Project Development Dossier — {currentProject.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white hover:bg-[#F6F6F4] px-3 py-1.5 text-xs font-medium text-[#121211] transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white hover:bg-[#F6F6F4] px-3 py-1.5 text-xs font-medium text-[#121211] transition-colors"
            >
              <Printer className="h-3.5 w-3.5 text-[#5C5A55]" aria-hidden="true" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#121211] hover:bg-neutral-800 text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download .md</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close export modal"
              className="ml-2 rounded-md p-1.5 text-[#5C5A55] hover:text-[#121211] hover:bg-[#F0F0EE]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Content Preview */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#FBFBFA]">
          {loading ? (
            <div className="flex h-full flex-col items-center justify-center">
              <RefreshCw className="h-6 w-6 animate-spin text-[#1D4ED8]" />
              <p className="mt-2 text-xs text-[#6B6964]">Generating dossier from verified project records...</p>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs font-mono text-xs leading-relaxed whitespace-pre-wrap select-text text-[#2B2A27]">
              {markdown}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
