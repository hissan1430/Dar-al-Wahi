import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Folder,
  FolderPlus,
  Search,
  LayoutList,
  LayoutGrid,
  ArrowRight,
  PenSquare,
  Trash2,
  Check,
  Pencil,
  X,
  RotateCcw,
  FileText,
} from 'lucide-react';
import { MOCK_DATA, ContentItem } from '../data';
import { BookmarkRecord, StudyFolder } from '../hooks/useBookmarks';
import { StudyNote, extractPlainTextFromHtml, hasMeaningfulNoteContent } from '../hooks/useNotes';
import { PdfPageBookmark } from '../hooks/usePdfBookmarks';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { useReadingStats } from '../hooks/useReadingStats';
import { ItemCard } from './ItemCard';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';

interface StudyBookmarksTabProps {
  bookmarkRecords: BookmarkRecord[];
  folders: StudyFolder[];
  notes: StudyNote[];
  pdfBookmarks?: PdfPageBookmark[];
  onToggleBookmark: (id: string) => { added: boolean; removedRecord?: BookmarkRecord };
  onRestoreBookmark: (record: BookmarkRecord) => void;
  onCreateFolder: (name: string) => StudyFolder | null;
  onRenameFolder: (id: string, name: string) => void;
  onDeleteFolder: (id: string) => void;
  onToggleItemFolder: (itemId: string, folderId: string) => void;
  onOpenNoteForDocument: (documentId: string) => void;
  onUpdatePdfBookmarkLabel?: (id: string, label: string) => void;
  onDeletePdfBookmark?: (id: string) => PdfPageBookmark | undefined;
  onRestorePdfBookmark?: (record: PdfPageBookmark) => void;
}

type SmartCollection = 'all' | 'unread' | 'with_notes' | 'pdf_pages';
type SortMode = 'recent' | 'title' | 'category';
type ViewMode = 'list' | 'grid';

function getFormatDisplay(item: ContentItem): string {
  if (item.videos && item.videos.length > 0) return `Series (${item.videos.length})`;
  switch (item.type) {
    case 'pdf':
      return 'PDF Treatise';
    case 'short treatise':
      return 'Treatise';
    case 'quote':
      return 'Athar';
    case 'poem':
      return 'Poem';
    case 'article':
      return 'Article';
    case 'video':
      return 'Video';
    case 'audio':
      return 'Audio';
    default:
      return item.type;
  }
}

export function StudyBookmarksTab({
  bookmarkRecords,
  folders,
  notes,
  pdfBookmarks = [],
  onToggleBookmark,
  onRestoreBookmark,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onToggleItemFolder,
  onOpenNoteForDocument,
  onUpdatePdfBookmarkLabel,
  onDeletePdfBookmark,
  onRestorePdfBookmark,
}: StudyBookmarksTabProps) {
  const { getProgress } = useReadingProgress();
  const { stats } = useReadingStats();

  const [activeCollection, setActiveCollection] = useState<SmartCollection | string>(() =>
    bookmarkRecords.length === 0 && pdfBookmarks.length > 0 ? 'pdf_pages' : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      return localStorage.getItem('dar_al_wahi_bookmarks_view') === 'grid' ? 'grid' : 'list';
    } catch {
      return 'list';
    }
  });

  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [openFolderMenuItemId, setOpenFolderMenuItemId] = useState<string | null>(null);
  const [inlineFolderInput, setInlineFolderInput] = useState('');
  const [editingPdfMarkId, setEditingPdfMarkId] = useState<string | null>(null);
  const [editingPdfMarkLabel, setEditingPdfMarkLabel] = useState('');
  const [undoRecord, setUndoRecord] = useState<{ record: BookmarkRecord; title: string } | null>(
    null
  );
  const [undoPdfMark, setUndoPdfMark] = useState<{
    record: PdfPageBookmark;
    title: string;
  } | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const folderPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('dar_al_wahi_bookmarks_view', viewMode);
    } catch {
      // ignore
    }
  }, [viewMode]);

  useEffect(() => {
    if (
      activeCollection !== 'all' &&
      activeCollection !== 'unread' &&
      activeCollection !== 'with_notes' &&
      activeCollection !== 'pdf_pages' &&
      !folders.some((f) => f.id === activeCollection)
    ) {
      setActiveCollection('all');
    }
  }, [activeCollection, folders]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (folderPopoverRef.current && !folderPopoverRef.current.contains(e.target as Node)) {
        setOpenFolderMenuItemId(null);
        setInlineFolderInput('');
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  const noteByDocId = useMemo(() => {
    const map = new Map<string, StudyNote>();
    for (const n of notes) {
      if (n.documentId && hasMeaningfulNoteContent(n.content)) {
        map.set(n.documentId, n);
      }
    }
    return map;
  }, [notes]);

  const itemMap = useMemo(() => new Map(MOCK_DATA.map((item) => [item.id, item])), []);

  const pdfBookmarksByDocId = useMemo(() => {
    const map = new Map<string, PdfPageBookmark[]>();
    for (const bm of pdfBookmarks) {
      const list = map.get(bm.documentId) || [];
      list.push(bm);
      map.set(bm.documentId, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.page - b.page);
    }
    return map;
  }, [pdfBookmarks]);

  const enrichedPdfBookmarks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pdfBookmarks
      .map((bm) => {
        const item = itemMap.get(bm.documentId);
        if (!item) return null;
        return { bm, item };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
      .filter(({ bm, item }) => {
        if (!q) return true;
        const hay = `${item.title} ${item.author || ''} ${bm.label} page ${bm.page}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => new Date(b.bm.updatedAt).getTime() - new Date(a.bm.updatedAt).getTime());
  }, [pdfBookmarks, itemMap, searchQuery]);

  const enrichedBookmarks = useMemo(() => {
    return bookmarkRecords
      .map((record) => {
        const item = itemMap.get(record.id);
        if (!item) return null;
        const note = noteByDocId.get(item.id);
        const noteSnippet = note ? extractPlainTextFromHtml(note.content) : '';
        const isRead = stats.readBooks.includes(item.id);
        const progress =
          item.type === 'pdf' && item.pages && item.pages.length > 0
            ? getProgress(item.id)
            : undefined;
        return {
          record,
          item,
          note,
          noteSnippet,
          isRead,
          progress,
          pageMarks: pdfBookmarksByDocId.get(item.id) || [],
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [bookmarkRecords, itemMap, noteByDocId, stats.readBooks, getProgress, pdfBookmarksByDocId]);

  const availableCategories = useMemo(
    () => Array.from(new Set(enrichedBookmarks.map((b) => b.item.category))).sort(),
    [enrichedBookmarks]
  );

  const availableFormats = useMemo(
    () => Array.from(new Set(enrichedBookmarks.map((b) => b.item.type))),
    [enrichedBookmarks]
  );

  const counts = useMemo(() => {
    const folderCounts = new Map<string, number>();
    let unreadCount = 0;
    let withNotesCount = 0;

    for (const entry of enrichedBookmarks) {
      if (!entry.isRead) unreadCount++;
      if (entry.note) withNotesCount++;
      for (const fid of entry.record.folderIds) {
        folderCounts.set(fid, (folderCounts.get(fid) || 0) + 1);
      }
    }

    return {
      all: enrichedBookmarks.length,
      unread: unreadCount,
      withNotes: withNotesCount,
      folderCounts,
    };
  }, [enrichedBookmarks]);

  const filteredBookmarks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = enrichedBookmarks.filter((entry) => {
      if (activeCollection === 'unread' && entry.isRead) return false;
      if (activeCollection === 'with_notes' && !entry.note) return false;
      if (activeCollection === 'pdf_pages') return false;
      if (
        activeCollection !== 'all' &&
        activeCollection !== 'unread' &&
        activeCollection !== 'with_notes' &&
        !entry.record.folderIds.includes(activeCollection)
      ) {
        return false;
      }

      if (categoryFilter !== 'all' && entry.item.category !== categoryFilter) return false;
      if (formatFilter !== 'all' && entry.item.type !== formatFilter) return false;

      if (q) {
        const haystack = [
          entry.item.title,
          entry.item.author,
          entry.item.speaker,
          entry.item.category,
          entry.item.summary,
          entry.noteSnippet,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === 'title') {
        return a.item.title.localeCompare(b.item.title);
      }
      if (sortMode === 'category') {
        const catCmp = a.item.category.localeCompare(b.item.category);
        if (catCmp !== 0) return catCmp;
        return a.item.title.localeCompare(b.item.title);
      }
      return new Date(b.record.savedAt).getTime() - new Date(a.record.savedAt).getTime();
    });
  }, [
    enrichedBookmarks,
    activeCollection,
    categoryFilter,
    formatFilter,
    searchQuery,
    sortMode,
  ]);

  const handleCreateFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = onCreateFolder(newFolderName);
    if (created) {
      setNewFolderName('');
      setIsCreatingFolder(false);
      setActiveCollection(created.id);
    }
  };

  const handleRenameSubmit = (folderId: string) => {
    if (renameDraft.trim()) {
      onRenameFolder(folderId, renameDraft);
    }
    setRenamingFolderId(null);
    setRenameDraft('');
  };

  const handleRemoveWithUndo = (item: ContentItem) => {
    const result = onToggleBookmark(item.id);
    if (!result.added && result.removedRecord) {
      setUndoPdfMark(null);
      setUndoRecord({ record: result.removedRecord, title: item.title });
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => setUndoRecord(null), 5500);
    }
  };

  const handleDeletePdfMarkWithUndo = (bm: PdfPageBookmark, title: string) => {
    if (!onDeletePdfBookmark) return;
    const removed = onDeletePdfBookmark(bm.id);
    if (removed) {
      setUndoRecord(null);
      setUndoPdfMark({ record: removed, title });
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => setUndoPdfMark(null), 5500);
    }
  };

  const handleUndo = () => {
    if (undoRecord) {
      onRestoreBookmark(undoRecord.record);
      setUndoRecord(null);
    } else if (undoPdfMark && onRestorePdfBookmark) {
      onRestorePdfBookmark(undoPdfMark.record);
      setUndoPdfMark(null);
    }
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const activeCollectionLabel = useMemo(() => {
    if (activeCollection === 'all') return 'All Saved';
    if (activeCollection === 'unread') return 'Unread & In Progress';
    if (activeCollection === 'with_notes') return 'Saved with Notes';
    if (activeCollection === 'pdf_pages') return 'Labeled PDF Page Bookmarks';
    return folders.find((f) => f.id === activeCollection)?.name || 'Folder';
  }, [activeCollection, folders]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || categoryFilter !== 'all' || formatFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Undo Removal Toast */}
      {(undoRecord || undoPdfMark) && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#222222] text-white rounded-[2px] text-xs"
        >
          <span className="truncate">
            {undoRecord
              ? `Removed “${toCurlyQuotes(undoRecord.title)}” from bookmarks.`
              : `Removed Page ${undoPdfMark!.record.page} mark from “${toCurlyQuotes(undoPdfMark!.title)}”.`}
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.08em] text-[#B2A07A] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
        </div>
      )}

      {enrichedBookmarks.length === 0 && pdfBookmarks.length === 0 ? (
        <div className="text-center py-20 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] px-6">
          <Bookmark className="w-8 h-8 text-[#B2A07A] mx-auto mb-3 stroke-[1.5]" />
          <h2 className="font-heading text-2xl font-semibold text-[#222222] mb-2">
            Your reading list is empty
          </h2>
          <p className="text-sm text-[#666666] mb-6 max-w-md mx-auto leading-relaxed">
            Save any treatise, narration, article, or poem as you browse the archive. Organize them into study folders and keep your reflections attached.
          </p>
          <Link
            to="/search"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors"
          >
            <span>Browse Library</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#B2A07A]" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Rail: Smart Collections & Custom Study Folders */}
          <aside className="lg:col-span-3 space-y-6" aria-label="Bookmark collections and folders">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#666666] px-2.5 pb-1.5">
                Views
              </p>
              {(
                [
                  { id: 'all', label: 'All Saved', count: counts.all },
                  { id: 'unread', label: 'Unread & In Progress', count: counts.unread },
                  { id: 'with_notes', label: 'With Notes', count: counts.withNotes },
                  { id: 'pdf_pages', label: 'PDF Page Marks', count: pdfBookmarks.length },
                ] as const
              ).map((view) => {
                const active = activeCollection === view.id;
                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => setActiveCollection(view.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-[2px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#222222] text-white font-semibold'
                        : 'text-[#292929] hover:bg-[#F5F5F5]'
                    }`}
                  >
                    <span className="truncate">{view.label}</span>
                    <span
                      className={`text-xs tabular-nums ${
                        active ? 'text-[#B2A07A]' : 'text-[#777777]'
                      }`}
                    >
                      {view.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#E5E5E5] space-y-2">
              <div className="flex items-center justify-between px-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#666666]">
                  Study Folders
                </p>
                <button
                  type="button"
                  onClick={() => setIsCreatingFolder((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8E7B55] hover:text-[#222222] transition-colors cursor-pointer"
                  title="Create study folder"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>New</span>
                </button>
              </div>

              {isCreatingFolder && (
                <form onSubmit={handleCreateFolderSubmit} className="px-1 space-y-2">
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="e.g. ʿAqīdah Revision"
                    maxLength={60}
                    autoFocus
                    className="w-full px-2.5 py-2 text-sm bg-white border border-[#CCCCCC] focus:border-[#222222] rounded-[2px] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={!newFolderName.trim()}
                      className="px-3 py-1.5 bg-[#222222] text-white text-xs font-semibold rounded-[2px] disabled:opacity-40 cursor-pointer"
                    >
                      Create
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingFolder(false);
                        setNewFolderName('');
                      }}
                      className="px-2 py-1.5 text-xs text-[#666666] hover:text-[#222222] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {folders.length === 0 && !isCreatingFolder ? (
                <p className="text-xs text-[#777777] px-2.5 leading-relaxed">
                  Group saved works into folders for revision, classes, or memorization.
                </p>
              ) : (
                <ul className="space-y-1">
                  {folders.map((folder) => {
                    const active = activeCollection === folder.id;
                    const count = counts.folderCounts.get(folder.id) || 0;
                    const isRenaming = renamingFolderId === folder.id;

                    return (
                      <li key={folder.id} className="group">
                        {isRenaming ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleRenameSubmit(folder.id);
                            }}
                            className="flex items-center gap-1 px-1 py-1"
                          >
                            <input
                              type="text"
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              maxLength={60}
                              autoFocus
                              className="flex-1 min-w-0 px-2 py-1 text-xs bg-white border border-[#222222] rounded-[2px] focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="p-1.5 text-[#222222] hover:text-[#8E7B55] cursor-pointer"
                              aria-label="Save folder name"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setRenamingFolderId(null)}
                              className="p-1.5 text-[#777777] hover:text-[#222222] cursor-pointer"
                              aria-label="Cancel rename"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        ) : (
                          <div
                            className={`flex items-center justify-between rounded-[2px] transition-colors ${
                              active
                                ? 'bg-[#222222] text-white'
                                : 'text-[#292929] hover:bg-[#F5F5F5]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setActiveCollection(folder.id)}
                              className="flex-1 min-w-0 flex items-center gap-2 px-3 py-2 text-sm text-left cursor-pointer"
                            >
                              <Folder
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  active ? 'text-[#B2A07A]' : 'text-[#8E7B55]'
                                }`}
                              />
                              <span className={`truncate ${active ? 'font-semibold' : ''}`}>
                                {folder.name}
                              </span>
                            </button>

                            <div className="flex items-center gap-0.5 pr-2 shrink-0">
                              <span
                                className={`text-xs tabular-nums mr-1 ${
                                  active ? 'text-[#B2A07A]' : 'text-[#777777]'
                                }`}
                              >
                                {count}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingFolderId(folder.id);
                                  setRenameDraft(folder.name);
                                }}
                                className={`p-1 opacity-70 lg:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer ${
                                  active
                                    ? 'text-white/80 hover:text-white'
                                    : 'text-[#666666] hover:text-[#222222]'
                                }`}
                                title="Rename folder"
                                aria-label={`Rename ${folder.name}`}
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteFolder(folder.id)}
                                className={`p-1 opacity-70 lg:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer ${
                                  active
                                    ? 'text-white/80 hover:text-red-300'
                                    : 'text-[#666666] hover:text-red-700'
                                }`}
                                title="Delete folder (bookmarks remain in All Saved)"
                                aria-label={`Delete ${folder.name}`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>

          {/* Main Reading Desk */}
          <div className="lg:col-span-9 space-y-5">
            {/* Search, Filter, Sort & View Toolbar */}
            <div className="flex flex-col gap-3 pb-4 border-b border-[#E5E5E5]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-semibold text-[#222222]">
                  {activeCollectionLabel}{' '}
                  <span className="font-sans text-xs font-normal text-[#777777] tabular-nums ml-1">
                    (
                    {activeCollection === 'pdf_pages'
                      ? enrichedPdfBookmarks.length
                      : filteredBookmarks.length}
                    )
                  </span>
                </h2>

                <div
                  role="group"
                  aria-label="Bookmark view mode"
                  className="inline-flex items-center border border-[#E5E5E5] rounded-[2px] overflow-hidden bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-[#222222] text-white'
                        : 'text-[#666666] hover:text-[#222222]'
                    }`}
                    aria-pressed={viewMode === 'list'}
                  >
                    <LayoutList className="w-3.5 h-3.5" />
                    <span>List</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-[#222222] text-white'
                        : 'text-[#666666] hover:text-[#222222]'
                    }`}
                    aria-pressed={viewMode === 'grid'}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Grid</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-5 relative">
                  <Search className="w-4 h-4 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter saved titles, scholars, or notes…"
                    aria-label="Filter bookmarks"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#DFDFDF] focus:border-[#222222] rounded-[2px] focus:outline-none"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter by subject"
                  className="sm:col-span-3 px-2.5 py-2 text-xs font-medium bg-white border border-[#DFDFDF] focus:border-[#222222] rounded-[2px] text-[#292929] cursor-pointer"
                >
                  <option value="all">All Subjects</option>
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <select
                  value={formatFilter}
                  onChange={(e) => setFormatFilter(e.target.value)}
                  aria-label="Filter by format"
                  className="sm:col-span-2 px-2.5 py-2 text-xs font-medium bg-white border border-[#DFDFDF] focus:border-[#222222] rounded-[2px] text-[#292929] cursor-pointer"
                >
                  <option value="all">All Formats</option>
                  {availableFormats.map((fmt) => (
                    <option key={fmt} value={fmt}>
                      {fmt === 'quote'
                        ? 'Āthār'
                        : fmt === 'pdf'
                          ? 'PDFs'
                          : fmt.charAt(0).toUpperCase() + fmt.slice(1)}
                    </option>
                  ))}
                </select>

                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  aria-label="Sort bookmarks"
                  className="sm:col-span-2 px-2.5 py-2 text-xs font-medium bg-white border border-[#DFDFDF] focus:border-[#222222] rounded-[2px] text-[#292929] cursor-pointer"
                >
                  <option value="recent">Recently Saved</option>
                  <option value="title">Title A–Z</option>
                  <option value="category">Subject</option>
                </select>
              </div>
            </div>

            {activeCollection === 'pdf_pages' ? (
              enrichedPdfBookmarks.length === 0 ? (
                <div className="text-center py-14 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] px-6">
                  <FileText className="w-7 h-7 text-[#B2A07A] mx-auto mb-2.5 stroke-[1.5]" />
                  <p className="text-sm font-medium text-[#222222]">
                    {searchQuery
                      ? `No PDF page marks matched “${searchQuery}”.`
                      : 'No labeled PDF page bookmarks yet'}
                  </p>
                  <p className="text-xs text-[#666666] mt-1.5 max-w-md mx-auto leading-relaxed">
                    Open any PDF treatise and use “Mark Page” in the reader toolbar to bookmark exact pages with your own chapter or topic labels.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#E5E5E5] border-b border-[#E5E5E5]">
                  {enrichedPdfBookmarks.map(({ bm, item }) => {
                    const itemPath = getItemPath(item);
                    const isEditing = editingPdfMarkId === bm.id;
                    const updatedDate = new Date(bm.updatedAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    });

                    return (
                      <article
                        key={bm.id}
                        className="py-4 first:pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#666666] tabular-nums">
                            <span className="font-mono font-semibold text-[#8E7B55]">
                              Page {bm.page}
                            </span>
                            <span aria-hidden="true" className="text-[#CCCCCC]">
                              ·
                            </span>
                            <span>{item.category}</span>
                            <span aria-hidden="true" className="text-[#CCCCCC]">
                              ·
                            </span>
                            <span>Marked {updatedDate}</span>
                          </div>

                          {isEditing ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                onUpdatePdfBookmarkLabel?.(bm.id, editingPdfMarkLabel);
                                setEditingPdfMarkId(null);
                              }}
                              className="flex items-center gap-2 pt-1 max-w-lg"
                            >
                              <input
                                type="text"
                                value={editingPdfMarkLabel}
                                onChange={(e) => setEditingPdfMarkLabel(e.target.value)}
                                maxLength={140}
                                autoFocus
                                placeholder="Add a short label for this page…"
                                className="flex-1 min-w-0 px-2.5 py-1.5 text-sm bg-white border border-[#222222] rounded-[2px] focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="px-3 py-1.5 bg-[#222222] text-white text-xs font-semibold rounded-[2px] cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPdfMarkId(null)}
                                className="px-2 py-1.5 text-xs text-[#666666] hover:text-[#222222] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </form>
                          ) : (
                            <Link
                              to={`${itemPath}?page=${bm.page}`}
                              className="block group/pdfmark"
                            >
                              <h3 className="font-heading text-lg font-semibold text-[#222222] group-hover/pdfmark:text-[#8E7B55] leading-snug transition-colors">
                                {bm.label
                                  ? toCurlyQuotes(bm.label)
                                  : `Bookmarked Page ${bm.page}`}
                              </h3>
                            </Link>
                          )}

                          <p className="text-xs text-[#666666]">
                            In{' '}
                            <Link
                              to={itemPath}
                              className="text-[#292929] hover:text-[#8E7B55] underline decoration-[#DFD5BC] underline-offset-4"
                            >
                              {toCurlyQuotes(item.title)}
                            </Link>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPdfMarkId(bm.id);
                              setEditingPdfMarkLabel(bm.label);
                            }}
                            className="inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-0 px-2.5 py-1.5 text-xs font-medium border border-[#E5E5E5] hover:border-[#222222] text-[#555555] hover:text-[#222222] bg-white rounded-[2px] transition-colors cursor-pointer"
                            title="Edit page label"
                          >
                            <Pencil className="w-3.5 h-3.5 text-[#8E7B55]" />
                            <span className="hidden sm:inline">Rename</span>
                          </button>

                          <Link
                            to={`${itemPath}?page=${bm.page}`}
                            className="inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-0 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] bg-[#222222] hover:bg-[#333333] text-white rounded-[2px] transition-colors whitespace-nowrap"
                          >
                            <span>Open p. {bm.page}</span>
                            <ArrowRight className="w-3 h-3 text-[#B2A07A]" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDeletePdfMarkWithUndo(bm, item.title)}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 p-1.5 text-[#888888] hover:text-red-700 hover:bg-red-50 rounded-[2px] transition-colors cursor-pointer"
                            title="Remove page mark"
                            aria-label={`Remove page ${bm.page} mark`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            ) : filteredBookmarks.length === 0 ? (
              <div className="text-center py-14 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] px-6">
                <p className="text-sm text-[#555555]">
                  No saved items match your current view or filters.
                </p>
                {(hasActiveFilters || activeCollection !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryFilter('all');
                      setFormatFilter('all');
                      setActiveCollection('all');
                    }}
                    className="mt-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#222222] hover:text-[#8E7B55] underline underline-offset-4 cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredBookmarks.map(({ item }) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              /* Editorial Reading List View: Hairline-separated rows, zero nested card boxes */
              <div className="divide-y divide-[#E5E5E5] border-b border-[#E5E5E5]">
                {filteredBookmarks.map(({ record, item, note, noteSnippet, isRead, progress, pageMarks }) => {
                  const itemPath = getItemPath(item);
                  const hasResume = Boolean(
                    progress && !progress.isFinished && progress.currentPage && progress.currentPage > 1
                  );
                  const itemFolderNames = folders
                    .filter((f) => record.folderIds.includes(f.id))
                    .map((f) => f.name);
                  const savedDate = new Date(record.savedAt).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
                  const isPopoverOpen = openFolderMenuItemId === item.id;

                  return (
                    <article
                      key={item.id}
                      className="py-5 first:pt-2 flex flex-col sm:flex-row sm:items-start justify-between gap-4 group"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        {/* Unboxed Editorial Metadata Line */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#666666] tabular-nums">
                          <span className="font-semibold uppercase tracking-[0.1em] text-[#8E7B55]">
                            {item.category}
                          </span>
                          <span aria-hidden="true" className="text-[#CCCCCC]">
                            ·
                          </span>
                          <span>{getFormatDisplay(item)}</span>
                          <span aria-hidden="true" className="text-[#CCCCCC]">
                            ·
                          </span>
                          <span>Saved {savedDate}</span>
                          {isRead && (
                            <>
                              <span aria-hidden="true" className="text-[#CCCCCC]">
                                ·
                              </span>
                              <span className="text-[#222222] font-semibold">Read</span>
                            </>
                          )}
                          {hasResume && progress?.currentPage && (
                            <>
                              <span aria-hidden="true" className="text-[#CCCCCC]">
                                ·
                              </span>
                              <span className="text-[#222222] font-semibold">
                                Page {progress.currentPage}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Publication Title */}
                        <Link to={itemPath} className="block">
                          <h3 className="font-heading text-lg sm:text-xl font-semibold text-[#222222] group-hover:text-[#8E7B55] leading-snug transition-colors">
                            {toCurlyQuotes(item.title)}
                          </h3>
                        </Link>

                        {/* Author & Folder Assignment Line */}
                        {(item.author || item.speaker || itemFolderNames.length > 0) && (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#666666]">
                            {(item.author || item.speaker) && (
                              <span>{toCurlyQuotes(item.author || item.speaker)}</span>
                            )}
                            {(item.author || item.speaker) && itemFolderNames.length > 0 && (
                              <span aria-hidden="true" className="text-[#CCCCCC]">
                                ·
                              </span>
                            )}
                            {itemFolderNames.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-[#8E7B55]">
                                <Folder className="w-3 h-3" />
                                <span>{itemFolderNames.join(', ')}</span>
                              </span>
                            )}
                          </div>
                        )}

                        {/* Attached Study Note Preview */}
                        {note && noteSnippet && (
                          <button
                            type="button"
                            onClick={() => onOpenNoteForDocument(item.id)}
                            className="mt-2 block text-left w-full py-1.5 text-xs text-[#444444] hover:text-[#222222] transition-colors cursor-pointer"
                            title="Open and edit this note"
                          >
                            <span className="font-semibold text-[#8E7B55] mr-1.5">Note:</span>
                            <span className="line-clamp-2 italic">{noteSnippet}</span>
                          </button>
                        )}

                        {/* Direct Labeled PDF Page Bookmarks */}
                        {pageMarks.length > 0 && (
                          <div className="pt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs">
                            <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#8E7B55]">
                              Marked Pages:
                            </span>
                            {pageMarks.map((pm) => (
                              <Link
                                key={pm.id}
                                to={`${itemPath}?page=${pm.page}`}
                                className="inline-flex items-baseline gap-1 text-[#222222] hover:text-[#8E7B55] underline decoration-[#DFD5BC] underline-offset-4 transition-colors tabular-nums"
                              >
                                <span className="font-mono font-semibold text-[11px] text-[#8E7B55]">
                                  p. {pm.page}
                                </span>
                                {pm.label && (
                                  <span className="truncate max-w-[200px]">
                                    — {toCurlyQuotes(pm.label)}
                                  </span>
                                )}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Quiet Action Cluster */}
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 shrink-0 sm:pt-1">
                        {/* Folder Picker Popover */}
                        <div
                          className="relative"
                          ref={isPopoverOpen ? folderPopoverRef : undefined}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setOpenFolderMenuItemId(isPopoverOpen ? null : item.id)
                            }
                            className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 py-1.5 text-xs font-medium border rounded-[2px] transition-colors cursor-pointer ${
                              record.folderIds.length > 0
                                ? 'border-[#B2A07A] text-[#222222] bg-[#FAF8F4]'
                                : 'border-[#E5E5E5] text-[#555555] hover:border-[#222222] hover:text-[#222222] bg-white'
                            }`}
                            title="Assign to study folders"
                            aria-expanded={isPopoverOpen}
                          >
                            <Folder className="w-3.5 h-3.5 text-[#8E7B55]" />
                            <span className="hidden sm:inline">Folder</span>
                          </button>

                          {isPopoverOpen && (
                            <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-60 bg-white border border-[#E5E5E5] rounded-[2px] shadow-lg z-30 p-2 space-y-1.5">
                              <p className="px-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#666666]">
                                Assign Folders
                              </p>
                              {folders.length === 0 ? (
                                <p className="px-2 py-1 text-xs text-[#777777]">
                                  No folders yet. Create one below.
                                </p>
                              ) : (
                                <div className="max-h-44 overflow-y-auto space-y-0.5">
                                  {folders.map((f) => {
                                    const assigned = record.folderIds.includes(f.id);
                                    return (
                                      <button
                                        key={f.id}
                                        type="button"
                                        onClick={() => onToggleItemFolder(item.id, f.id)}
                                        className="w-full flex items-center justify-between gap-2 px-2 py-1.5 text-xs text-left rounded-[2px] hover:bg-[#F8F8F8] cursor-pointer"
                                      >
                                        <span className="truncate text-[#222222]">{f.name}</span>
                                        {assigned && (
                                          <Check className="w-3.5 h-3.5 text-[#8E7B55] shrink-0" />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const created = onCreateFolder(inlineFolderInput);
                                  if (created) {
                                    onToggleItemFolder(item.id, created.id);
                                    setInlineFolderInput('');
                                  }
                                }}
                                className="pt-1.5 border-t border-[#EEEEEE] flex items-center gap-1"
                              >
                                <input
                                  type="text"
                                  value={inlineFolderInput}
                                  onChange={(e) => setInlineFolderInput(e.target.value)}
                                  placeholder="New folder…"
                                  maxLength={60}
                                  className="flex-1 min-w-0 px-2 py-1 text-xs border border-[#DFDFDF] focus:border-[#222222] rounded-[2px] focus:outline-none"
                                />
                                <button
                                  type="submit"
                                  disabled={!inlineFolderInput.trim()}
                                  className="px-2 py-1 bg-[#222222] text-white text-xs font-semibold rounded-[2px] disabled:opacity-40 cursor-pointer"
                                >
                                  Add
                                </button>
                              </form>
                            </div>
                          )}
                        </div>

                        {/* Jump Straight to Note */}
                        <button
                          type="button"
                          onClick={() => onOpenNoteForDocument(item.id)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 py-1.5 text-xs font-medium border border-[#E5E5E5] hover:border-[#222222] text-[#555555] hover:text-[#222222] bg-white rounded-[2px] transition-colors cursor-pointer"
                          title={note ? 'Edit study note' : 'Add study note'}
                        >
                          <PenSquare className="w-3.5 h-3.5 text-[#8E7B55]" />
                          <span className="hidden sm:inline">{note ? 'Note' : 'Add Note'}</span>
                        </button>

                        {/* Open / Resume Publication */}
                        <Link
                          to={hasResume ? `${itemPath}?resume=true` : itemPath}
                          className="inline-flex items-center justify-center gap-1 min-h-[38px] sm:min-h-0 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] bg-[#222222] hover:bg-[#333333] text-white rounded-[2px] transition-colors whitespace-nowrap"
                        >
                          <span>{hasResume ? 'Resume' : 'Open'}</span>
                          <ArrowRight className="w-3 h-3 text-[#B2A07A]" />
                        </Link>

                        {/* Remove Bookmark (with Undo) */}
                        <button
                          type="button"
                          onClick={() => handleRemoveWithUndo(item)}
                          className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 p-1.5 text-[#888888] hover:text-red-700 hover:bg-red-50 rounded-[2px] transition-colors cursor-pointer"
                          title="Remove from bookmarks"
                          aria-label={`Remove ${item.title} from bookmarks`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
