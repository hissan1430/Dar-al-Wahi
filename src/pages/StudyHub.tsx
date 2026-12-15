import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { HardDriveDownload } from 'lucide-react';
import { useBookmarks, BookmarkRecord, StudyFolder } from '../hooks/useBookmarks';
import { useAllNotes, StudyNote, hasMeaningfulNoteContent } from '../hooks/useNotes';
import { useHighlights, PassageHighlight } from '../hooks/useHighlights';
import { usePdfBookmarks, PdfPageBookmark } from '../hooks/usePdfBookmarks';
import { useFlashcards, FlashcardProgressMap } from '../hooks/useFlashcards';
import { StudyBookmarksTab } from '../components/StudyBookmarksTab';
import { StudyNotesTab } from '../components/StudyNotesTab';
import { StudyHighlightsTab } from '../components/StudyHighlightsTab';
import { StudyFlashcardsTab } from '../components/StudyFlashcardsTab';
import { StudyBackupModal } from '../components/StudyBackupModal';

export type StudyTab = 'bookmarks' | 'notes' | 'highlights' | 'flashcards';

interface StudyHubProps {
  defaultTab?: StudyTab;
}

export function StudyHub({ defaultTab = 'bookmarks' }: StudyHubProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const noteParam = searchParams.get('note');

  const resolvedInitialTab: StudyTab =
    tabParam === 'notes'
      ? 'notes'
      : tabParam === 'highlights'
        ? 'highlights'
        : tabParam === 'flashcards'
          ? 'flashcards'
          : tabParam === 'bookmarks'
            ? 'bookmarks'
            : defaultTab;

  const [activeTab, setActiveTab] = useState<StudyTab>(resolvedInitialTab);
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(noteParam);
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  const {
    bookmarkRecords,
    folders,
    toggleBookmark,
    restoreBookmark,
    createFolder,
    renameFolder,
    deleteFolder,
    toggleItemFolder,
    importBookmarkState,
  } = useBookmarks();

  const {
    notes,
    createStandaloneNote,
    upsertDocumentNote,
    updateNote,
    deleteNote,
    restoreNote,
    importNotes,
  } = useAllNotes();

  const {
    allHighlights,
    updateHighlight,
    deleteHighlight,
    restoreHighlight,
    importHighlights,
  } = useHighlights();

  const {
    allPdfBookmarks,
    updatePdfBookmarkLabel,
    deletePdfBookmark,
    restorePdfBookmark,
    importPdfBookmarks,
  } = usePdfBookmarks();

  const {
    progress: flashcardProgress,
    markCard,
    resetDeckProgress,
    importFlashcardProgress,
  } = useFlashcards();

  const masteredFlashcardsCount = useMemo(
    () =>
      Object.keys(flashcardProgress).filter((id) => flashcardProgress[id]?.status === 'mastered')
        .length,
    [flashcardProgress]
  );

  // Keep active tab synced when navigating directly between /study, /bookmarks, and /notes
  useEffect(() => {
    if (
      tabParam === 'notes' ||
      tabParam === 'bookmarks' ||
      tabParam === 'highlights' ||
      tabParam === 'flashcards'
    ) {
      setActiveTab(tabParam);
    } else if (location.pathname === '/notes') {
      setActiveTab('notes');
    } else if (location.pathname === '/bookmarks') {
      setActiveTab('bookmarks');
    }
  }, [tabParam, location.pathname]);

  useEffect(() => {
    if (noteParam) {
      setFocusedNoteId(noteParam);
      setActiveTab('notes');
    }
  }, [noteParam]);

  useEffect(() => {
    document.title =
      activeTab === 'notes'
        ? 'Study Notes — Dār al-Waḥī'
        : activeTab === 'flashcards'
          ? 'Flashcards — Study Desk · Dār al-Waḥī'
          : 'Study Desk — Dār al-Waḥī';
    return () => {
      document.title = 'Dār al-Waḥī';
    };
  }, [activeTab]);

  const activeNotesCount = useMemo(
    () => notes.filter((n) => !n.documentId || hasMeaningfulNoteContent(n.content)).length,
    [notes]
  );

  const handleTabSwitch = (nextTab: StudyTab) => {
    setActiveTab(nextTab);
    if (nextTab === 'highlights' || nextTab === 'flashcards') {
      navigate(`/study?tab=${nextTab}`, { replace: true });
    } else if (location.pathname === '/bookmarks' && nextTab === 'notes') {
      navigate('/notes', { replace: true });
    } else if (location.pathname === '/notes' && nextTab === 'bookmarks') {
      navigate('/bookmarks', { replace: true });
    } else if (location.pathname === '/study') {
      navigate(`/study?tab=${nextTab}`, { replace: true });
    }
  };

  const handleOpenNoteForDocument = (documentId: string) => {
    const existing = notes.find(
      (n) => n.documentId === documentId || n.id === `doc:${documentId}`
    );
    const target = existing || upsertDocumentNote(documentId, '');
    setFocusedNoteId(target.id);
    setActiveTab('notes');
    if (location.pathname === '/bookmarks') {
      navigate(`/notes?note=${encodeURIComponent(target.id)}`);
    } else {
      navigate(`/study?tab=notes&note=${encodeURIComponent(target.id)}`, { replace: true });
    }
  };

  const handleImportBackup = (
    incomingBookmarks: BookmarkRecord[],
    incomingFolders: StudyFolder[],
    incomingNotes: StudyNote[],
    incomingHighlights: PassageHighlight[],
    incomingPdfBookmarks: PdfPageBookmark[],
    incomingFlashcards: FlashcardProgressMap,
    mode: 'merge' | 'replace'
  ) => {
    importBookmarkState(incomingBookmarks, incomingFolders, mode);
    importNotes(incomingNotes, mode);
    importHighlights(incomingHighlights, mode);
    importPdfBookmarks(incomingPdfBookmarks, mode);
    importFlashcardProgress(incomingFlashcards, mode);
  };

  return (
    <div className="w-full">
      {/* Editorial Study Hub Header Band */}
      <section className="bg-[#F8F8F8] border-b border-[#E5E5E5] print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E7B55] mb-1.5">
                Personal Study
              </p>
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">
                Study Desk
              </h1>
              <p className="text-xs sm:text-sm text-[#666666] mt-2 tabular-nums">
                {bookmarkRecords.length} {bookmarkRecords.length === 1 ? 'saved work' : 'saved works'}
                <span aria-hidden="true" className="mx-2 text-[#CCCCCC]">
                  ·
                </span>
                {activeNotesCount} {activeNotesCount === 1 ? 'study note' : 'study notes'}
                <span aria-hidden="true" className="mx-2 text-[#CCCCCC]">
                  ·
                </span>
                {allHighlights.length} {allHighlights.length === 1 ? 'highlight' : 'highlights'}
                {allPdfBookmarks.length > 0 && (
                  <>
                    <span aria-hidden="true" className="mx-2 text-[#CCCCCC]">
                      ·
                    </span>
                    {allPdfBookmarks.length}{' '}
                    {allPdfBookmarks.length === 1 ? 'PDF page mark' : 'PDF page marks'}
                  </>
                )}
                {folders.length > 0 && (
                  <>
                    <span aria-hidden="true" className="mx-2 text-[#CCCCCC]">
                      ·
                    </span>
                    {folders.length} {folders.length === 1 ? 'folder' : 'folders'}
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsBackupOpen(true)}
                className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 bg-white hover:bg-[#F2F2F2] text-[#222222] border border-[#D8D8D8] hover:border-[#222222] text-xs font-semibold uppercase tracking-[0.07em] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
              >
                <HardDriveDownload className="w-3.5 h-3.5 text-[#8E7B55]" />
                <span>Backup / Restore</span>
              </button>
            </div>
          </div>

          {/* Underline Tab Bar */}
          <div
            role="tablist"
            aria-label="Study workspace sections"
            className="flex items-center gap-6 sm:gap-7 overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              role="tab"
              id="study-tab-bookmarks"
              aria-selected={activeTab === 'bookmarks'}
              aria-controls="study-panel-bookmarks"
              onClick={() => handleTabSwitch('bookmarks')}
              className={`relative py-3 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.09em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                activeTab === 'bookmarks'
                  ? 'text-[#222222]'
                  : 'text-[#666666] hover:text-[#222222]'
              }`}
            >
              <span>Bookmarks</span>
              <span className="ml-1.5 text-[11px] font-normal text-[#8E7B55]">
                ({bookmarkRecords.length + allPdfBookmarks.length})
              </span>
              {activeTab === 'bookmarks' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B2A07A]"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              role="tab"
              id="study-tab-notes"
              aria-selected={activeTab === 'notes'}
              aria-controls="study-panel-notes"
              onClick={() => handleTabSwitch('notes')}
              className={`relative py-3 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.09em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                activeTab === 'notes'
                  ? 'text-[#222222]'
                  : 'text-[#666666] hover:text-[#222222]'
              }`}
            >
              <span>Notes</span>
              <span className="ml-1.5 text-[11px] font-normal text-[#8E7B55]">
                ({activeNotesCount})
              </span>
              {activeTab === 'notes' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B2A07A]"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              role="tab"
              id="study-tab-highlights"
              aria-selected={activeTab === 'highlights'}
              aria-controls="study-panel-highlights"
              onClick={() => handleTabSwitch('highlights')}
              className={`relative py-3 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.09em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                activeTab === 'highlights'
                  ? 'text-[#222222]'
                  : 'text-[#666666] hover:text-[#222222]'
              }`}
            >
              <span>Highlights</span>
              <span className="ml-1.5 text-[11px] font-normal text-[#8E7B55]">
                ({allHighlights.length})
              </span>
              {activeTab === 'highlights' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B2A07A]"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              role="tab"
              id="study-tab-flashcards"
              aria-selected={activeTab === 'flashcards'}
              aria-controls="study-panel-flashcards"
              onClick={() => handleTabSwitch('flashcards')}
              className={`relative py-3 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.09em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                activeTab === 'flashcards'
                  ? 'text-[#222222]'
                  : 'text-[#666666] hover:text-[#222222]'
              }`}
            >
              <span>Flashcards</span>
              {masteredFlashcardsCount > 0 && (
                <span className="ml-1.5 text-[11px] font-normal text-[#8E7B55]">
                  ({masteredFlashcardsCount} mastered)
                </span>
              )}
              {activeTab === 'flashcards' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B2A07A]"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Main Workspace Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'bookmarks' ? (
          <div
            role="tabpanel"
            id="study-panel-bookmarks"
            aria-labelledby="study-tab-bookmarks"
          >
            <StudyBookmarksTab
              bookmarkRecords={bookmarkRecords}
              folders={folders}
              notes={notes}
              pdfBookmarks={allPdfBookmarks}
              onToggleBookmark={toggleBookmark}
              onRestoreBookmark={restoreBookmark}
              onCreateFolder={createFolder}
              onRenameFolder={renameFolder}
              onDeleteFolder={deleteFolder}
              onToggleItemFolder={toggleItemFolder}
              onOpenNoteForDocument={handleOpenNoteForDocument}
              onUpdatePdfBookmarkLabel={updatePdfBookmarkLabel}
              onDeletePdfBookmark={deletePdfBookmark}
              onRestorePdfBookmark={restorePdfBookmark}
            />
          </div>
        ) : activeTab === 'notes' ? (
          <div
            role="tabpanel"
            id="study-panel-notes"
            aria-labelledby="study-tab-notes"
          >
            <StudyNotesTab
              notes={notes}
              initialSelectedNoteId={focusedNoteId}
              onCreateStandaloneNote={createStandaloneNote}
              onUpdateNote={updateNote}
              onDeleteNote={deleteNote}
              onRestoreNote={restoreNote}
            />
          </div>
        ) : activeTab === 'highlights' ? (
          <div
            role="tabpanel"
            id="study-panel-highlights"
            aria-labelledby="study-tab-highlights"
          >
            <StudyHighlightsTab
              highlights={allHighlights}
              onUpdateHighlight={updateHighlight}
              onDeleteHighlight={deleteHighlight}
              onRestoreHighlight={restoreHighlight}
            />
          </div>
        ) : (
          <div
            role="tabpanel"
            id="study-panel-flashcards"
            aria-labelledby="study-tab-flashcards"
          >
            <StudyFlashcardsTab
              highlights={allHighlights}
              progress={flashcardProgress}
              onMarkCard={markCard}
              onResetDeck={resetDeckProgress}
            />
          </div>
        )}
      </div>

      <StudyBackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        bookmarks={bookmarkRecords}
        folders={folders}
        notes={notes}
        highlights={allHighlights}
        pdfBookmarks={allPdfBookmarks}
        flashcardProgress={flashcardProgress}
        onImport={handleImportBackup}
      />
    </div>
  );
}
