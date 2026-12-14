import { useEffect, useState } from 'react';
import { X, FileDown, FileText, CheckSquare, Square, Loader2 } from 'lucide-react';
import { exportNotesToPdf, NoteToExport } from '../utils/pdfExport';
import { exportNotesToMarkdown } from '../utils/studyBackup';

interface CompileBookletModalProps {
  isOpen: boolean;
  onClose: () => void;
  notes: NoteToExport[];
}

export function CompileBookletModal({ isOpen, onClose, notes }: CompileBookletModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedIds(notes.map((n) => n.id || n.documentId || n.title));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, notes, onClose]);

  if (!isOpen) return null;

  const getKey = (n: NoteToExport) => n.id || n.documentId || n.title;
  const allSelected = notes.length > 0 && selectedIds.length === notes.length;

  const toggleItem = (key: string) => {
    setSelectedIds((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(notes.map(getKey));
    }
  };

  const chosenNotes = notes.filter((n) => selectedIds.includes(getKey(n)));

  const handleExportPdf = async () => {
    if (chosenNotes.length === 0) return;
    setIsExportingPdf(true);
    try {
      await exportNotesToPdf(chosenNotes);
      onClose();
    } catch (err) {
      console.error('Failed to compile PDF booklet', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportMarkdown = () => {
    if (chosenNotes.length === 0) return;
    exportNotesToMarkdown(chosenNotes);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="compile-booklet-title"
    >
      <div
        className="w-full max-w-xl bg-white border border-[#E5E5E5] rounded-[2px] shadow-xl flex flex-col max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#F8F8F8] border-b border-[#E5E5E5] shrink-0">
          <div>
            <h2 id="compile-booklet-title" className="font-heading text-lg font-semibold text-[#222222]">
              Compile Study Booklet
            </h2>
            <p className="text-xs text-[#666666] mt-0.5">
              Select which notes to combine into a single PDF or Markdown document.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center min-w-[36px] min-h-[36px] text-[#666666] hover:text-[#222222] cursor-pointer"
            aria-label="Close compile dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-[#EEEEEE] flex items-center justify-between bg-white shrink-0">
          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#222222] hover:text-[#8E7B55] cursor-pointer"
          >
            {allSelected ? (
              <CheckSquare className="w-4 h-4 text-[#222222]" />
            ) : (
              <Square className="w-4 h-4 text-[#888888]" />
            )}
            <span>{allSelected ? 'Deselect All' : 'Select All'}</span>
          </button>
          <span className="text-xs text-[#666666] tabular-nums">
            {chosenNotes.length} of {notes.length} selected
          </span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#EEEEEE]">
          {notes.map((note) => {
            const key = getKey(note);
            const checked = selectedIds.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleItem(key)}
                className="w-full px-6 py-3.5 text-left flex items-start gap-3 hover:bg-[#FAFAFA] transition-colors cursor-pointer"
              >
                {checked ? (
                  <CheckSquare className="w-4 h-4 text-[#222222] shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-[#CCCCCC] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#222222] truncate">
                    {note.title}
                  </div>
                  <div className="text-xs text-[#666666] mt-0.5 truncate tabular-nums">
                    {note.category} · Updated{' '}
                    {new Date(note.lastUpdated).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="px-6 py-4 bg-[#F8F8F8] border-t border-[#E5E5E5] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={chosenNotes.length === 0 || isExportingPdf}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-[#F2F2F2] text-[#222222] border border-[#D5D5D5] text-xs font-semibold uppercase tracking-[0.06em] rounded-[2px] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#8E7B55]" />
            <span>Export Markdown</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={chosenNotes.length === 0 || isExportingPdf}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.06em] rounded-[2px] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer tabular-nums"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B2A07A]" />
                <span>Generating PDF…</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5 text-[#B2A07A]" />
                <span>Export PDF ({chosenNotes.length})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
