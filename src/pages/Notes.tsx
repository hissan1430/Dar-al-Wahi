import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAllNotes } from '../hooks/useNotes';
import { MOCK_DATA } from '../data';
import {
  PenTool,
  Trash2,
  ArrowRight,
  Share2,
  Download,
  Check,
  CheckSquare,
  Square,
  Loader2,
  FileDown,
} from 'lucide-react';
import { exportNotesToPdf, NoteToExport } from '../utils/pdfExport';
import { copyTextToClipboard } from '../utils/clipboard';
import { getItemPathById } from '../utils/slugs';

export function Notes() {
  const { notes, deleteNote } = useAllNotes();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [exportingNoteId, setExportingNoteId] = useState<string | null>(null);

  const notesWithMeta: NoteToExport[] = notes
    .map((note) => {
      const doc = MOCK_DATA.find((d) => d.id === note.documentId);
      return {
        documentId: note.documentId,
        content: note.content,
        lastUpdated: note.lastUpdated,
        title: doc?.title || 'Unknown Document',
        category: doc?.category || 'Unknown Category',
        author: doc?.author || doc?.speaker || 'Unknown',
        citation: doc?.citation || 'Dār al-Waḥī Library',
      };
    })
    .filter((n) => n.content.trim().length > 0)
    .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());

  useEffect(() => {
    if (notesWithMeta.length > 0 && selectedIds.length === 0) {
      setSelectedIds(notesWithMeta.map((n) => n.documentId));
    }
  }, [notes.length]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === notesWithMeta.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(notesWithMeta.map((n) => n.documentId));
    }
  };

  const handleExportSelected = async () => {
    const notesToExport = notesWithMeta.filter((n) => selectedIds.includes(n.documentId));
    if (notesToExport.length === 0) return;

    setIsExporting(true);
    try {
      await exportNotesToPdf(notesToExport);
    } catch (err) {
      console.error('Failed to export notes', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportSingle = async (note: NoteToExport, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setExportingNoteId(note.documentId);
    try {
      await exportNotesToPdf([note]);
    } catch (err) {
      console.error('Failed to export single note', err);
    } finally {
      setExportingNoteId(null);
    }
  };

  const handleShare = async (note: NoteToExport) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = note.content;
    const plainText = tempDiv.textContent || tempDiv.innerText || '';

    const shareText = `Notes on: ${note.title}\nBy: ${note.author}\n\n${plainText.trim()}\n\nReference: ${note.citation}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Notes: ${note.title}`,
          text: shareText,
        });
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          fallbackCopy(note.documentId, shareText);
        }
      }
    } else {
      fallbackCopy(note.documentId, shareText);
    }
  };

  const fallbackCopy = (id: string, text: string) => {
    void copyTextToClipboard(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const allSelected = notesWithMeta.length > 0 && selectedIds.length === notesWithMeta.length;
  const someSelected = selectedIds.length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8 print:max-w-none">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E5E5] print:hidden">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E7B55] mb-1.5">
            Personal Study Notebook
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222]">
            My Notes
          </h1>
          <div className="w-12 h-[2px] bg-[#B2A07A] mt-2.5" aria-hidden="true" />
        </div>

        {notesWithMeta.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleSelectAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#292929] bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] transition-colors cursor-pointer tabular-nums"
            >
              {allSelected ? (
                <>
                  <CheckSquare className="w-4 h-4 text-[#222222]" />
                  <span>Deselect All</span>
                </>
              ) : (
                <>
                  <Square className="w-4 h-4 text-[#888888]" />
                  <span>
                    Select All ({selectedIds.length}/{notesWithMeta.length})
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportSelected}
              disabled={!someSelected || isExporting}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2 font-semibold text-xs uppercase tracking-[0.06em] rounded-[2px] transition-colors cursor-pointer tabular-nums ${
                someSelected && !isExporting
                  ? 'bg-[#222222] text-white hover:bg-[#333333]'
                  : 'bg-[#EEEEEE] text-[#999999] cursor-not-allowed'
              }`}
              title={
                someSelected
                  ? `Export ${selectedIds.length} selected notes to PDF`
                  : 'Select at least one note to export'
              }
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-[#B2A07A]" />
                  <span>Export PDF ({selectedIds.length})</span>
                </>
              )}
            </button>
          </div>
        )}
      </header>

      {notesWithMeta.length === 0 ? (
        <div className="text-center py-20 bg-[#F8F8F8] rounded-[2px] border border-[#E5E5E5] px-6 print:hidden">
          <PenTool className="w-8 h-8 text-[#B2A07A] mx-auto mb-3 stroke-[1.5]" />
          <p className="font-heading text-xl text-[#222222] font-semibold mb-1.5">
            No study notes yet
          </p>
          <p className="text-sm text-[#666666] max-w-md mx-auto">
            Open the Notes panel inside any treatise, quote, or poem to record reflections and export them as a PDF.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {notesWithMeta.map((note) => {
            const isSelected = selectedIds.includes(note.documentId);
            const isSingleExporting = exportingNoteId === note.documentId;

            return (
              <article
                key={note.documentId}
                className={`bg-white border rounded-[2px] p-4 sm:p-6 transition-colors ${
                  isSelected ? 'border-[#B2A07A]' : 'border-[#E5E5E5]'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleSelect(note.documentId)}
                      className="flex items-center justify-center min-w-[36px] min-h-[36px] -ml-2 -mt-1 flex-shrink-0 text-[#888888] hover:text-[#222222] transition-colors cursor-pointer touch-manipulation"
                      title={isSelected ? 'Exclude from bulk export' : 'Include in bulk export'}
                      aria-label="Toggle note selection"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#222222]" />
                      ) : (
                        <Square className="w-4 h-4 text-[#CCCCCC]" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-semibold uppercase tracking-[0.1em]">
                        <span className="text-[#8E7B55]">{note.category}</span>
                        <span className="text-[#777777] font-normal normal-case tracking-normal text-xs tabular-nums">
                          {new Date(note.lastUpdated).toLocaleDateString('en-GB', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>

                      <h2 className="font-heading text-lg sm:text-xl font-semibold text-[#222222] mb-1">
                        {note.title}
                      </h2>
                      <p className="text-xs text-[#666666] mb-3.5">By {note.author}</p>

                      <div className="bg-[#F8F8F8] border border-[#E5E5E5] p-3.5 sm:p-5 rounded-[2px]">
                        <div
                          className="note-rich-text rich-text-editor text-[#292929] text-sm leading-relaxed break-words"
                          dangerouslySetInnerHTML={{ __html: note.content }}
                        />
                      </div>

                      <p className="mt-3 text-xs text-[#666666] italic">Reference: {note.citation}</p>
                    </div>
                  </div>

                  <div className="flex flex-row sm:flex-col items-center justify-end sm:justify-start gap-1.5 sm:gap-1 pt-3 sm:pt-0 sm:pl-3 border-t sm:border-t-0 sm:border-l border-[#EEEEEE] flex-shrink-0 print:hidden">
                    <button
                      type="button"
                      onClick={(e) => handleExportSingle(note, e)}
                      disabled={isSingleExporting}
                      className="flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 p-2 text-[#666666] hover:text-[#222222] hover:bg-[#F8F8F8] rounded-[2px] transition-colors cursor-pointer touch-manipulation"
                      title="Export note to PDF"
                      aria-label="Export note to PDF"
                    >
                      {isSingleExporting ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#8E7B55]" />
                      ) : (
                        <FileDown className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShare(note)}
                      className="flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 p-2 text-[#666666] hover:text-[#222222] hover:bg-[#F8F8F8] rounded-[2px] transition-colors cursor-pointer touch-manipulation"
                      title="Share or Copy note"
                      aria-label="Share or Copy note"
                    >
                      {copiedId === note.documentId ? (
                        <Check className="w-4 h-4 text-emerald-700" />
                      ) : (
                        <Share2 className="w-4 h-4" />
                      )}
                    </button>

                    <Link
                      to={getItemPathById(note.documentId)}
                      className="flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 p-2 text-[#666666] hover:text-[#222222] hover:bg-[#F8F8F8] rounded-[2px] transition-colors touch-manipulation"
                      title="Open publication"
                      aria-label="Open publication"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => deleteNote(note.documentId)}
                      className="flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 p-2 text-[#888888] hover:text-red-700 hover:bg-red-50 rounded-[2px] transition-colors cursor-pointer touch-manipulation"
                      title="Delete note"
                      aria-label="Delete note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
