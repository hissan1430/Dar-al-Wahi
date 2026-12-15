import React, { useEffect, useRef, useState } from 'react';
import { X, Download, Upload, Check, AlertCircle } from 'lucide-react';
import { BookmarkRecord, StudyFolder } from '../hooks/useBookmarks';
import { StudyNote } from '../hooks/useNotes';
import { PassageHighlight } from '../hooks/useHighlights';
import { PdfPageBookmark } from '../hooks/usePdfBookmarks';
import { FlashcardProgressMap } from '../hooks/useFlashcards';
import {
  BackupParseResult,
  exportStudyBackupJson,
  parseStudyBackupJson,
} from '../utils/studyBackup';

interface StudyBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookmarks: BookmarkRecord[];
  folders: StudyFolder[];
  notes: StudyNote[];
  highlights: PassageHighlight[];
  pdfBookmarks?: PdfPageBookmark[];
  flashcardProgress?: FlashcardProgressMap;
  onImport: (
    bookmarks: BookmarkRecord[],
    folders: StudyFolder[],
    notes: StudyNote[],
    highlights: PassageHighlight[],
    pdfBookmarks: PdfPageBookmark[],
    flashcardProgress: FlashcardProgressMap,
    mode: 'merge' | 'replace'
  ) => void;
}

export function StudyBackupModal({
  isOpen,
  onClose,
  bookmarks,
  folders,
  notes,
  highlights,
  pdfBookmarks = [],
  flashcardProgress = {},
  onImport,
}: StudyBackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsedBackup, setParsedBackup] = useState<BackupParseResult | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setParsedBackup(null);
    setImportError(null);
    setStatusMessage(null);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExport = () => {
    exportStudyBackupJson(bookmarks, folders, notes, highlights, pdfBookmarks, flashcardProgress);
    setStatusMessage('Backup file downloaded to your device.');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setStatusMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseStudyBackupJson(text);
      if ('error' in result) {
        setParsedBackup(null);
        setImportError(result.error);
      } else {
        setParsedBackup(result);
      }
    } catch {
      setParsedBackup(null);
      setImportError('Unable to read the selected file.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleApplyImport = (mode: 'merge' | 'replace') => {
    if (!parsedBackup) return;
    onImport(
      parsedBackup.bundle.bookmarks,
      parsedBackup.bundle.folders,
      parsedBackup.bundle.notes,
      parsedBackup.bundle.highlights || [],
      parsedBackup.bundle.pdfBookmarks || [],
      parsedBackup.bundle.flashcardProgress || {},
      mode
    );
    setStatusMessage(
      mode === 'merge'
        ? 'Backup merged with your local study library.'
        : 'Study library restored from backup.'
    );
    setParsedBackup(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-backup-title"
    >
      <div
        className="w-full max-w-lg bg-white border border-[#E5E5E5] rounded-[2px] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#F8F8F8] border-b border-[#E5E5E5]">
          <div>
            <h2 id="study-backup-title" className="font-heading text-lg font-semibold text-[#222222]">
              Backup &amp; Restore Study Data
            </h2>
            <p className="text-xs text-[#666666] mt-0.5">
              Your bookmarks, folders, and notes stay private on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center min-w-[36px] min-h-[36px] text-[#666666] hover:text-[#222222] cursor-pointer"
            aria-label="Close backup dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Export Section */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-heading text-base font-semibold text-[#222222]">
                Export Local Backup
              </h3>
              <span className="text-xs text-[#666666] tabular-nums text-right">
                {bookmarks.length} saved · {pdfBookmarks.length} page marks · {notes.length} notes ·{' '}
                {highlights.length} highlights
              </span>
            </div>
            <p className="text-sm text-[#555555] leading-relaxed">
              Save a portable JSON copy of your reading list, folders, labeled PDF pages, study notes, highlights, and flashcard mastery so you can archive or transfer them to another device.
            </p>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#B2A07A]" />
              <span>Download Backup (.json)</span>
            </button>
          </section>

          <hr className="border-[#E5E5E5]" />

          {/* Restore Section */}
          <section className="space-y-3">
            <h3 className="font-heading text-base font-semibold text-[#222222]">
              Restore from File
            </h3>
            <p className="text-sm text-[#555555] leading-relaxed">
              Choose a previously exported Dār al-Waḥī backup file. You can safely merge it with your current library or replace everything.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
              id="study-backup-file-input"
            />

            {!parsedBackup && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#F8F8F8] text-[#222222] border border-[#D5D5D5] hover:border-[#222222] text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#8E7B55]" />
                <span>Choose Backup File</span>
              </button>
            )}

            {importError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-200 text-red-900 text-xs rounded-[2px]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                <span>{importError}</span>
              </div>
            )}

            {parsedBackup && (
              <div className="p-4 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] space-y-3">
                <div className="text-xs text-[#222222] space-y-1">
                  <p className="font-semibold">Backup verified and ready to restore:</p>
                  <p className="text-[#555555] tabular-nums">
                    {parsedBackup.summary.bookmarksCount} bookmarks ·{' '}
                    {parsedBackup.summary.pdfBookmarksCount} page marks ·{' '}
                    {parsedBackup.summary.foldersCount} folders ·{' '}
                    {parsedBackup.summary.notesCount} notes ·{' '}
                    {parsedBackup.summary.highlightsCount} highlights
                    {parsedBackup.summary.flashcardsCount > 0 &&
                      ` · ${parsedBackup.summary.flashcardsCount} flashcard records`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleApplyImport('merge')}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.06em] rounded-[2px] transition-colors cursor-pointer"
                  >
                    <span>Merge with Existing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyImport('replace')}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white hover:bg-red-50 text-red-800 border border-red-200 text-xs font-semibold uppercase tracking-[0.06em] rounded-[2px] transition-colors cursor-pointer"
                  >
                    <span>Replace All</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setParsedBackup(null)}
                    className="px-3 py-2 text-xs text-[#666666] hover:text-[#222222] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          {statusMessage && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 px-3.5 py-2.5 bg-[#222222] text-white text-xs rounded-[2px]"
            >
              <Check className="w-3.5 h-3.5 text-[#B2A07A] shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
