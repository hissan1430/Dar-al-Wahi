import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  BookOpen,
  FileDown,
  FileText,
  Copy,
  Check,
  Trash2,
  ArrowLeft,
  ArrowUpRight,
  Loader2,
  RotateCcw,
  PenTool,
  Layers,
} from 'lucide-react';
import { CATEGORIES, MOCK_DATA } from '../data';
import {
  StudyNote,
  extractPlainTextFromHtml,
  hasMeaningfulNoteContent,
} from '../hooks/useNotes';
import { RichTextEditor } from './RichTextEditor';
import { CompileBookletModal } from './CompileBookletModal';
import { exportNotesToPdf, NoteToExport } from '../utils/pdfExport';
import { exportNotesToMarkdown } from '../utils/studyBackup';
import { copyTextToClipboard } from '../utils/clipboard';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';

interface StudyNotesTabProps {
  notes: StudyNote[];
  initialSelectedNoteId?: string | null;
  onCreateStandaloneNote: (title?: string, category?: string) => StudyNote;
  onUpdateNote: (
    noteId: string,
    patch: Partial<Pick<StudyNote, 'title' | 'category' | 'content'>>
  ) => void;
  onDeleteNote: (noteId: string) => StudyNote | null;
  onRestoreNote: (note: StudyNote) => void;
}

type NoteScopeFilter = 'all' | 'linked' | 'standalone';

const NOTE_SUBJECTS = ['General Study', ...CATEGORIES];

export function StudyNotesTab({
  notes,
  initialSelectedNoteId = null,
  onCreateStandaloneNote,
  onUpdateNote,
  onDeleteNote,
  onRestoreNote,
}: StudyNotesTabProps) {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(initialSelectedNoteId);
  const [mobileShowEditor, setMobileShowEditor] = useState<boolean>(Boolean(initialSelectedNoteId));
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState<NoteScopeFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExportingSinglePdf, setIsExportingSinglePdf] = useState(false);
  const [showCompileModal, setShowCompileModal] = useState(false);
  const [deletedUndo, setDeletedUndo] = useState<{ note: StudyNote; label: string } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const docMap = useMemo(() => new Map(MOCK_DATA.map((d) => [d.id, d])), []);

  // Resolve metadata for every note
  const enrichedNotes = useMemo(() => {
    return notes
      .map((note) => {
        const linkedDoc = note.documentId ? docMap.get(note.documentId) : undefined;
        const isLinked = Boolean(note.documentId);
        const title = isLinked
          ? linkedDoc?.title || note.title || 'Linked Publication'
          : note.title?.trim() || 'Untitled Study Note';
        const category = isLinked
          ? linkedDoc?.category || note.category || 'General Study'
          : note.category || 'General Study';
        const author = isLinked ? linkedDoc?.author || linkedDoc?.speaker || '' : 'Personal Study Note';
        const citation = isLinked
          ? linkedDoc?.citation || 'Dār al-Waḥī Digital Archive'
          : 'Personal Study Notebook · Dār al-Waḥī';
        const plainPreview = extractPlainTextFromHtml(note.content);

        return {
          note,
          linkedDoc,
          isLinked,
          title,
          category,
          author,
          citation,
          plainPreview,
          hasContent: hasMeaningfulNoteContent(note.content),
        };
      })
      // Keep standalone notes (even while freshly created & empty) and linked notes that have content or are currently active
      .filter((entry) => !entry.isLinked || entry.hasContent || entry.note.id === selectedNoteId)
      .sort(
        (a, b) =>
          new Date(b.note.lastUpdated).getTime() - new Date(a.note.lastUpdated).getTime()
      );
  }, [notes, docMap, selectedNoteId]);

  useEffect(() => {
    if (initialSelectedNoteId) {
      setSelectedNoteId(initialSelectedNoteId);
      setMobileShowEditor(true);
    }
  }, [initialSelectedNoteId]);

  // Auto-select first note on desktop if selection is empty or deleted
  useEffect(() => {
    if (enrichedNotes.length === 0) {
      setSelectedNoteId(null);
      setMobileShowEditor(false);
      return;
    }
    if (!selectedNoteId || !enrichedNotes.some((e) => e.note.id === selectedNoteId)) {
      setSelectedNoteId(enrichedNotes[0].note.id);
    }
  }, [enrichedNotes, selectedNoteId]);

  useEffect(() => {
    setConfirmDeleteId(null);
  }, [selectedNoteId]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedNotes.filter((entry) => {
      if (scopeFilter === 'linked' && !entry.isLinked) return false;
      if (scopeFilter === 'standalone' && entry.isLinked) return false;
      if (subjectFilter !== 'all' && entry.category !== subjectFilter) return false;

      if (q) {
        const haystack = `${entry.title} ${entry.category} ${entry.author} ${entry.plainPreview}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedNotes, scopeFilter, subjectFilter, searchQuery]);

  const activeEntry = useMemo(
    () => enrichedNotes.find((e) => e.note.id === selectedNoteId) || null,
    [enrichedNotes, selectedNoteId]
  );

  const exportableNotes: NoteToExport[] = useMemo(
    () =>
      enrichedNotes
        .filter((e) => e.hasContent)
        .map((e) => ({
          id: e.note.id,
          documentId: e.note.documentId,
          title: e.title,
          author: e.author,
          category: e.category,
          content: e.note.content,
          citation: e.citation,
          lastUpdated: e.note.lastUpdated,
        })),
    [enrichedNotes]
  );

  const handleNewStandaloneNote = () => {
    const created = onCreateStandaloneNote(
      'Untitled Study Note',
      subjectFilter !== 'all' ? subjectFilter : 'General Study'
    );
    setSelectedNoteId(created.id);
    setScopeFilter('all');
    setSearchQuery('');
    setMobileShowEditor(true);
  };

  const handleCopyActive = () => {
    if (!activeEntry) return;
    const text = [
      activeEntry.title,
      activeEntry.author ? `${activeEntry.author}` : '',
      '',
      activeEntry.plainPreview,
      '',
      `Reference: ${activeEntry.citation}`,
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\n');

    void copyTextToClipboard(text);
    setCopiedId(activeEntry.note.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportActivePdf = async () => {
    if (!activeEntry) return;
    setIsExportingSinglePdf(true);
    try {
      await exportNotesToPdf([
        {
          id: activeEntry.note.id,
          documentId: activeEntry.note.documentId,
          title: activeEntry.title,
          author: activeEntry.author,
          category: activeEntry.category,
          content: activeEntry.note.content,
          citation: activeEntry.citation,
          lastUpdated: activeEntry.note.lastUpdated,
        },
      ]);
    } catch (err) {
      console.error('Failed to export note PDF', err);
    } finally {
      setIsExportingSinglePdf(false);
    }
  };

  const handleExportActiveMarkdown = () => {
    if (!activeEntry) return;
    exportNotesToMarkdown([
      {
        id: activeEntry.note.id,
        documentId: activeEntry.note.documentId,
        title: activeEntry.title,
        author: activeEntry.author,
        category: activeEntry.category,
        content: activeEntry.note.content,
        citation: activeEntry.citation,
        lastUpdated: activeEntry.note.lastUpdated,
      },
    ]);
  };

  const handleConfirmDelete = () => {
    if (!activeEntry) return;
    const removed = onDeleteNote(activeEntry.note.id);
    if (removed) {
      setDeletedUndo({ note: removed, label: activeEntry.title });
      setConfirmDeleteId(null);
      setMobileShowEditor(false);
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => setDeletedUndo(null), 6000);
    }
  };

  const handleUndoDelete = () => {
    if (!deletedUndo) return;
    onRestoreNote(deletedUndo.note);
    setSelectedNoteId(deletedUndo.note.id);
    setDeletedUndo(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  return (
    <div className="space-y-5">
      {/* Undo Delete Toast */}
      {deletedUndo && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#222222] text-white rounded-[2px] text-xs"
        >
          <span className="truncate">Deleted note “{toCurlyQuotes(deletedUndo.label)}”.</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.08em] text-[#B2A07A] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
        </div>
      )}

      {enrichedNotes.length === 0 ? (
        <div className="text-center py-20 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] px-6">
          <PenTool className="w-8 h-8 text-[#B2A07A] mx-auto mb-3 stroke-[1.5]" />
          <h2 className="font-heading text-2xl font-semibold text-[#222222] mb-2">
            Your study notebook is empty
          </h2>
          <p className="text-sm text-[#666666] mb-6 max-w-md mx-auto leading-relaxed">
            Record reflections inside any treatise or narration, or start a standalone study note right here with full English and Arabic RTL support.
          </p>
          <button
            type="button"
            onClick={handleNewStandaloneNote}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#B2A07A]" />
            <span>New Study Note</span>
          </button>
        </div>
      ) : (
        /* Master-Detail Editorial Notebook Container — single elevation, hairline divided */
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E5E5E5] rounded-[2px] bg-white min-h-[620px] overflow-hidden">
          {/* Left Index Pane */}
          <aside
            aria-label="Study notes index"
            className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E5E5E5] bg-[#FAFAFA] flex flex-col min-h-0 ${
              mobileShowEditor ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Top Index Controls */}
            <div className="p-4 border-b border-[#E5E5E5] bg-white space-y-3 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleNewStandaloneNote}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-[#B2A07A]" />
                  <span>New Note</span>
                </button>

                {exportableNotes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCompileModal(true)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 bg-white hover:bg-[#F8F8F8] text-[#222222] border border-[#DFDFDF] hover:border-[#222222] text-xs font-semibold rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
                    title="Compile multiple notes into a PDF or Markdown booklet"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#8E7B55]" />
                    <span>Booklet</span>
                  </button>
                )}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes…"
                  aria-label="Search study notes"
                  className="w-full pl-8 pr-3 py-2 text-sm bg-[#F8F8F8] focus:bg-white border border-[#E5E5E5] focus:border-[#222222] rounded-[2px] focus:outline-none transition-colors"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label="Filter note type"
                  className="inline-flex items-center border border-[#E5E5E5] rounded-[2px] overflow-hidden bg-white"
                >
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'linked', label: 'Linked' },
                      { id: 'standalone', label: 'Standalone' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setScopeFilter(tab.id)}
                      className={`px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        scopeFilter === tab.id
                          ? 'bg-[#222222] text-white'
                          : 'text-[#666666] hover:text-[#222222]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  aria-label="Filter notes by subject"
                  className="max-w-[130px] px-2 py-1 text-[11px] font-medium bg-white border border-[#E5E5E5] rounded-[2px] text-[#292929] cursor-pointer truncate"
                >
                  <option value="all">All Subjects</option>
                  {NOTE_SUBJECTS.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Scrollable Note Index List */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#EAEAEA] max-h-[640px]">
              {filteredNotes.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#777777]">
                  No notes match your search.
                </div>
              ) : (
                filteredNotes.map((entry) => {
                  const isActive = entry.note.id === selectedNoteId;
                  const formattedDate = new Date(entry.note.lastUpdated).toLocaleDateString(
                    'en-GB',
                    {
                      day: 'numeric',
                      month: 'short',
                    }
                  );

                  return (
                    <button
                      key={entry.note.id}
                      type="button"
                      onClick={() => {
                        setSelectedNoteId(entry.note.id);
                        setMobileShowEditor(true);
                      }}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer block ${
                        isActive ? 'bg-white' : 'hover:bg-[#F3F3F3]'
                      }`}
                      aria-current={isActive ? 'true' : undefined}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] mb-1 tabular-nums">
                        <span className="font-semibold uppercase tracking-[0.09em] text-[#8E7B55] truncate">
                          {entry.category}
                          {!entry.isLinked && (
                            <span className="text-[#888888] font-normal normal-case tracking-normal">
                              {' '}
                              · Standalone
                            </span>
                          )}
                        </span>
                        <span className="text-[#777777] shrink-0">{formattedDate}</span>
                      </div>

                      <div
                        className={`font-heading text-[16px] font-semibold leading-snug line-clamp-1 ${
                          isActive ? 'text-[#8E7B55]' : 'text-[#222222]'
                        }`}
                      >
                        {toCurlyQuotes(entry.title)}
                      </div>

                      <p className="text-xs text-[#666666] mt-1 line-clamp-2 leading-relaxed">
                        {entry.plainPreview || 'Empty note — click to start writing…'}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Live Editor Pane */}
          <section
            aria-label="Active note editor"
            className={`lg:col-span-8 flex flex-col min-h-[560px] bg-white ${
              mobileShowEditor ? 'flex' : 'hidden lg:flex'
            }`}
          >
            {activeEntry ? (
              <>
                {/* Mobile Back Bar */}
                <div className="lg:hidden flex items-center justify-between px-4 py-2.5 bg-[#F8F8F8] border-b border-[#E5E5E5]">
                  <button
                    type="button"
                    onClick={() => setMobileShowEditor(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#222222] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>All Notes</span>
                  </button>
                  <span className="text-[11px] text-[#777777] uppercase tracking-[0.1em]">
                    {activeEntry.isLinked ? 'Publication Note' : 'Standalone'}
                  </span>
                </div>

                {/* Note Context Header */}
                <div className="px-5 sm:px-7 py-5 border-b border-[#E5E5E5] space-y-3 shrink-0">
                  {activeEntry.isLinked ? (
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.11em]">
                        <span className="text-[#8E7B55]">
                          {activeEntry.category} · Linked Publication
                        </span>
                        {activeEntry.linkedDoc && (
                          <Link
                            to={getItemPath(activeEntry.linkedDoc)}
                            className="inline-flex items-center gap-1 text-[#222222] hover:text-[#8E7B55] transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Open Publication</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>

                      <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#222222] leading-snug">
                        {toCurlyQuotes(activeEntry.title)}
                      </h2>
                      {activeEntry.author && (
                        <p className="text-xs text-[#666666]">
                          {toCurlyQuotes(activeEntry.author)}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8E7B55]">
                          <span>Subject</span>
                          <select
                            value={activeEntry.category}
                            onChange={(e) =>
                              onUpdateNote(activeEntry.note.id, { category: e.target.value })
                            }
                            className="font-sans text-xs font-medium normal-case tracking-normal text-[#222222] bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#222222] rounded-[2px] px-2 py-1 cursor-pointer"
                          >
                            {NOTE_SUBJECTS.map((subj) => (
                              <option key={subj} value={subj}>
                                {subj}
                              </option>
                            ))}
                          </select>
                        </label>
                        <span className="text-[11px] text-[#777777] uppercase tracking-[0.1em]">
                          Standalone Note
                        </span>
                      </div>

                      <input
                        type="text"
                        value={activeEntry.note.title ?? ''}
                        onChange={(e) =>
                          onUpdateNote(activeEntry.note.id, { title: e.target.value })
                        }
                        placeholder="Note title…"
                        aria-label="Study note title"
                        className="w-full font-heading text-xl sm:text-2xl font-semibold text-[#222222] bg-transparent border-b border-transparent hover:border-[#E5E5E5] focus:border-[#B2A07A] pb-1 focus:outline-none transition-colors"
                      />
                    </div>
                  )}

                  {/* Clean Note Actions Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyActive}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#444444] hover:text-[#222222] bg-[#F8F8F8] hover:bg-[#EFEFEF] border border-[#E5E5E5] rounded-[2px] transition-colors cursor-pointer"
                      >
                        {copiedId === activeEntry.note.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#8E7B55]" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleExportActivePdf}
                        disabled={isExportingSinglePdf || !activeEntry.hasContent}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#444444] hover:text-[#222222] bg-[#F8F8F8] hover:bg-[#EFEFEF] border border-[#E5E5E5] rounded-[2px] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        {isExportingSinglePdf ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#8E7B55]" />
                        ) : (
                          <FileDown className="w-3.5 h-3.5 text-[#8E7B55]" />
                        )}
                        <span>PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleExportActiveMarkdown}
                        disabled={!activeEntry.hasContent}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#444444] hover:text-[#222222] bg-[#F8F8F8] hover:bg-[#EFEFEF] border border-[#E5E5E5] rounded-[2px] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#8E7B55]" />
                        <span>Markdown</span>
                      </button>
                    </div>

                    {/* Safe Two-Step Delete */}
                    <div>
                      {confirmDeleteId === activeEntry.note.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={handleConfirmDelete}
                            className="px-2.5 py-1.5 text-xs font-semibold bg-red-700 hover:bg-red-800 text-white rounded-[2px] transition-colors cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 text-xs text-[#666666] hover:text-[#222222] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(activeEntry.note.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#777777] hover:text-red-700 hover:bg-red-50 rounded-[2px] transition-colors cursor-pointer"
                          title="Delete this note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live Editorial Rich Text Editor */}
                <div key={activeEntry.note.id} className="flex-1 flex flex-col min-h-[380px]">
                  <RichTextEditor
                    value={activeEntry.note.content}
                    onChange={(html) => onUpdateNote(activeEntry.note.id, { content: html })}
                    lastUpdated={activeEntry.note.lastUpdated}
                    placeholder="Record definitions, chains of narration, reflections, or toggle عربي for Arabic text…"
                  />
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-[#777777]">
                <p className="text-sm">Select a note from the list or start a new study note.</p>
              </div>
            )}
          </section>
        </div>
      )}

      <CompileBookletModal
        isOpen={showCompileModal}
        onClose={() => setShowCompileModal(false)}
        notes={exportableNotes}
      />
    </div>
  );
}
