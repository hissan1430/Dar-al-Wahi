import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useParams, Link, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  FileText,
  Download,
  CheckCircle,
  Circle,
  PenSquare,
  X,
  RotateCcw,
  ArrowUpRight,
  BookOpen,
  Image as ImageIcon,
  Play,
  ListVideo,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  Columns2,
  Copy,
  Check,
  Link2,
  Folder,
  Type,
  Highlighter,
  Trash2,
  ArrowDown,
} from 'lucide-react';
import { useBookmarks } from '../hooks/useBookmarks';
import { useReadingStats } from '../hooks/useReadingStats';
import { useNotes } from '../hooks/useNotes';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { useReadingMode } from '../context/ReadingModeContext';
import { useHighlights } from '../hooks/useHighlights';
import { usePdfBookmarks } from '../hooks/usePdfBookmarks';
import {
  useReaderPreferences,
  getArabicTypographyStyle,
  getEnglishTypographyStyle,
  TextScaleOption,
  LineSpacingOption,
} from '../hooks/useReaderPreferences';
import { PdfCanvasViewer } from '../components/PdfCanvasViewer';
import { RichTextEditor } from '../components/RichTextEditor';
import { AnnotatedText } from '../components/AnnotatedText';
import { CollectionCardModal } from '../components/CollectionCardModal';
import {
  StructuredArticleViewer,
  StructuredExpandTarget,
} from '../components/StructuredArticleViewer';
import {
  PassageHighlightToolbar,
  HighlightDetailPopover,
  scrollToSavedHighlightMark,
} from '../components/PassageHighlightTools';
import { RelatedEntriesSection } from '../components/RelatedEntriesSection';
import { ReaderFloatingNav } from '../components/ReaderFloatingNav';
import { ReaderTrackBar } from '../components/ReaderTrackBar';
import { applyHighlightsToHtml, findHighlightRangesInText } from '../utils/highlightText';
import { toCurlyQuotes, toCurlyHtml } from '../utils/typography';
import { copyTextToClipboard } from '../utils/clipboard';
import { canExportAsCard } from '../utils/collectionCardGenerator';
import { findItemBySlugOrId, getItemPath } from '../utils/slugs';

export type ReaderTheme = 'light' | 'sepia' | 'dark';

function renderFormattedTitle(title: string): React.ReactNode {
  const parts = title.split(/(\*[^*]+\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
      <em key={idx} className="italic">
        {toCurlyQuotes(part.slice(1, -1))}
      </em>
    ) : (
      <React.Fragment key={idx}>{toCurlyQuotes(part)}</React.Fragment>
    )
  );
}

export function Viewer() {
  const { slug, id } = useParams<{ slug?: string; id?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const shouldResumeParam = searchParams.get('resume') === 'true';
  const [linkCopied, setLinkCopied] = useState(false);
  const [showFolderMenu, setShowFolderMenu] = useState(false);
  const [newViewerFolderName, setNewViewerFolderName] = useState('');
  const folderMenuRef = useRef<HTMLDivElement>(null);

  const {
    isBookmarked,
    toggleBookmark,
    folders,
    createFolder,
    toggleItemFolder,
    getItemFolders,
  } = useBookmarks();
  const { stats, markAsRead, unmarkAsRead, addTime, recordCategoryView } = useReadingStats();
  const { getProgress, updateProgress } = useReadingProgress();

  // Default to crisp editorial Light mode, supporting Light, Sepia, and Dark
  const [theme, setTheme] = useState<ReaderTheme>(() => {
    try {
      const saved = localStorage.getItem('dar_alwahi_reader_theme_v2');
      if (saved === 'light' || saved === 'sepia' || saved === 'dark') {
        return saved;
      }
      const legacy = localStorage.getItem('dar_alwahi_reader_theme');
      if (legacy === 'dark') return 'dark';
      if (legacy === 'sepia') return 'sepia';
    } catch {
      // ignore
    }
    return 'light';
  });

  useEffect(() => {
    try {
      localStorage.setItem('dar_alwahi_reader_theme_v2', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'arabic' | 'clean' | 'citation'>('idle');
  const [showCopyMenu, setShowCopyMenu] = useState(false);
  const [showTypographyMenu, setShowTypographyMenu] = useState(false);
  const [showHighlightsPanel, setShowHighlightsPanel] = useState(false);
  const [structuredExpandTarget, setStructuredExpandTarget] =
    useState<StructuredExpandTarget | null>(null);
  const [activeHighlightPopover, setActiveHighlightPopover] = useState<{
    highlightId: string;
    rect: DOMRect;
    initialEditing?: boolean;
  } | null>(null);
  const [removedHighlightUndo, setRemovedHighlightUndo] = useState<
    import('../hooks/useHighlights').PassageHighlight | null
  >(null);
  const undoToastTimerRef = useRef<number | null>(null);
  const [activeHtmlFootnote, setActiveHtmlFootnote] = useState<{
    fnId: string;
    label: string;
    htmlContent: string;
    top: number;
    left: number;
    placement: 'above' | 'below';
  } | null>(null);
  const copyMenuRef = useRef<HTMLDivElement>(null);
  const typographyMenuRef = useRef<HTMLDivElement>(null);
  const articleContentRef = useRef<HTMLElement>(null);
  const htmlFootnotePopoverRef = useRef<HTMLDivElement>(null);
  const htmlFootnoteGlowTimerRef = useRef<number | null>(null);

  const { prefs, updatePref, resetPrefs } = useReaderPreferences();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (copyMenuRef.current && !copyMenuRef.current.contains(e.target as Node)) {
        setShowCopyMenu(false);
      }
      if (folderMenuRef.current && !folderMenuRef.current.contains(e.target as Node)) {
        setShowFolderMenu(false);
      }
      if (typographyMenuRef.current && !typographyMenuRef.current.contains(e.target as Node)) {
        setShowTypographyMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'compact'>(() => {
    try {
      const saved = localStorage.getItem('dar_alwahi_quote_font_size');
      return saved === 'large' || saved === 'compact' ? saved : 'normal';
    } catch {
      return 'normal';
    }
  });

  const handleFontSizeChange = (size: 'normal' | 'large' | 'compact') => {
    setFontSize(size);
    updatePref('englishScale', size);
    updatePref('arabicScale', size);
    try {
      localStorage.setItem('dar_alwahi_quote_font_size', size);
    } catch {
      // ignore
    }
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [textPageInputValue, setTextPageInputValue] = useState<string>('1');
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [initialPdfPage, setInitialPdfPage] = useState<number | undefined>(undefined);
  const [showNotes, setShowNotes] = useState(false);
  const [resumeBannerDismissed, setResumeBannerDismissed] = useState(false);
  const [resumedNotice, setResumedNotice] = useState<string | null>(null);
  const [showCardModal, setShowCardModal] = useState<boolean>(false);

  const [flipState, setFlipState] = useState<{
    direction: 'forward' | 'backward';
    fromLeft: number;
    fromRight: number | null;
    toLeft: number;
    toRight: number | null;
  } | null>(null);

  const { isReadingMode, toggleReadingMode } = useReadingMode();

  const [isTwoPageView, setIsTwoPageView] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dar_alwahi_pdf_two_page') === 'true';
    } catch {
      return false;
    }
  });

  const [isWideForSpread, setIsWideForSpread] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );

  useEffect(() => {
    const onResize = () => setIsWideForSpread(window.innerWidth >= 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!showNotes) return;
    const isSmall = window.innerWidth < 1024;
    const prevOverflow = isSmall ? document.body.style.overflow : null;
    if (isSmall) {
      document.body.style.overflow = 'hidden';
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowNotes(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      if (prevOverflow !== null) {
        document.body.style.overflow = prevOverflow;
      }
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showNotes]);

  const handleToggleTwoPage = (enabled: boolean) => {
    setIsTwoPageView(enabled);
    try {
      localStorage.setItem('dar_alwahi_pdf_two_page', String(enabled));
    } catch {
      // ignore
    }
  };

  const item = useMemo(() => findItemBySlugOrId(slug || id), [slug, id]);
  const canonicalPath = item ? getItemPath(item) : '';
  const canMakeCard = item ? canExportAsCard(item) : false;
  const bookmarked = item ? isBookmarked(item.id) : false;
  const isRead = item ? stats.readBooks.includes(item.id) : false;
  const { pdfBookmarks: documentPdfBookmarks } = usePdfBookmarks(item?.id);

  // Canonicalize legacy /viewer/:id or mismatched prefixes to the clean descriptive URL
  useEffect(() => {
    if (!item || !canonicalPath) return;
    if (location.pathname !== canonicalPath) {
      navigate(`${canonicalPath}${location.search}${location.hash}`, { replace: true });
    }
  }, [item, canonicalPath, location.pathname, location.search, location.hash, navigate]);

  // Keep browser tab title synced to the active publication
  useEffect(() => {
    if (!item) return;
    const rawTitle = item.structuredArticle?.title || item.title;
    const cleanTitle = toCurlyQuotes(rawTitle.replace(/\*+/g, ''));
    document.title = `${cleanTitle} — Dār al-Waḥī`;
    return () => {
      document.title = 'Dār al-Waḥī';
    };
  }, [item]);

  const {
    highlights: documentHighlights,
    addHighlight,
    updateHighlight,
    deleteHighlight,
    restoreHighlight,
  } = useHighlights(item?.id || '');

  const handleRemoveHighlight = useCallback(
    (hlId: string) => {
      const removed = deleteHighlight(hlId);
      if (removed) {
        setRemovedHighlightUndo(removed);
        if (undoToastTimerRef.current) {
          window.clearTimeout(undoToastTimerRef.current);
        }
        undoToastTimerRef.current = window.setTimeout(() => {
          setRemovedHighlightUndo(null);
        }, 6500);
      }
      setActiveHighlightPopover((prev) => (prev?.highlightId === hlId ? null : prev));
    },
    [deleteHighlight]
  );

  const renderedHtml = useMemo(() => {
    if (!item?.htmlText) return '';
    return applyHighlightsToHtml(toCurlyHtml(item.htmlText), documentHighlights);
  }, [item?.htmlText, documentHighlights]);

  const { noteContent, lastUpdated: noteLastUpdated, saveNote } = useNotes(item?.id || '');
  const savedProgress = item?.id ? getProgress(item.id) : undefined;
  const itemFolderIds = item ? getItemFolders(item.id) : [];

  const highlightParam = searchParams.get('highlight');

  const jumpToSavedHighlight = useCallback(
    (hlId: string) => {
      const target = documentHighlights.find((h) => h.id === hlId);
      if (!target) return;

      if (item?.structuredArticle) {
        setStructuredExpandTarget({
          sectionId: target.sectionId,
          chapterId: target.chapterId,
          subchapterId: target.subchapterId,
          triggerKey: Date.now(),
        });
        window.setTimeout(() => {
          scrollToSavedHighlightMark(articleContentRef.current, target.id, target.excerpt);
        }, 360);
      } else {
        window.setTimeout(() => {
          scrollToSavedHighlightMark(articleContentRef.current, target.id, target.excerpt);
        }, 80);
      }
    },
    [documentHighlights, item?.structuredArticle]
  );

  useEffect(() => {
    if (!highlightParam || documentHighlights.length === 0) return;
    jumpToSavedHighlight(highlightParam);
  }, [highlightParam, documentHighlights.length, jumpToSavedHighlight]);

  // Reset active popovers when navigating to another publication
  useEffect(() => {
    setActiveHighlightPopover(null);
    setActiveHtmlFootnote(null);
  }, [item?.id]);

  // Dismiss HTML footnote popover on outside click or Escape
  useEffect(() => {
    if (!activeHtmlFootnote) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (htmlFootnotePopoverRef.current?.contains(target)) return;
      if (target.closest('[data-fn-target]')) return;
      if (target.closest('sup')?.textContent?.trim() === '*') return;
      setActiveHtmlFootnote(null);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveHtmlFootnote(null);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeHtmlFootnote]);

  // Clear any pending footnote glow timer on unmount
  useEffect(() => {
    return () => {
      if (htmlFootnoteGlowTimerRef.current) {
        window.clearTimeout(htmlFootnoteGlowTimerRef.current);
      }
    };
  }, []);

  const handleJumpToHtmlFootnote = useCallback((fnId: string) => {
    setActiveHtmlFootnote(null);
    const details = document.getElementById('footnotes-dropdown') as HTMLDetailsElement | null;
    if (details) details.open = true;

    window.setTimeout(() => {
      const el = document.getElementById(fnId);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('footnote-glow-pulse');
      void el.offsetWidth;
      el.classList.add('footnote-glow-pulse');
      if (htmlFootnoteGlowTimerRef.current) {
        window.clearTimeout(htmlFootnoteGlowTimerRef.current);
      }
      htmlFootnoteGlowTimerRef.current = window.setTimeout(() => {
        el.classList.remove('footnote-glow-pulse');
      }, 3000);
    }, 65);
  }, []);

  // Clear any pending undo toast timer on unmount
  useEffect(() => {
    return () => {
      if (undoToastTimerRef.current) {
        window.clearTimeout(undoToastTimerRef.current);
      }
    };
  }, []);

  // Sync unified `.passage-mark-active` across ALL segments of the currently open highlight
  useEffect(() => {
    const root = articleContentRef.current;
    if (!root) return;
    root.querySelectorAll('mark.passage-mark-active').forEach((el) => {
      el.classList.remove('passage-mark-active');
    });
    const activeId = activeHighlightPopover?.highlightId;
    if (!activeId) return;
    root
      .querySelectorAll(`mark[data-highlight-id="${CSS.escape(activeId)}"]`)
      .forEach((el) => el.classList.add('passage-mark-active'));
  }, [activeHighlightPopover?.highlightId, documentHighlights]);

  const handleArticleMouseOver = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const root = articleContentRef.current;
    if (!root) return;
    const markEl = (e.target as HTMLElement).closest('mark[data-highlight-id]') as HTMLElement | null;
    const hlId = markEl?.getAttribute('data-highlight-id');
    if (!hlId) return;
    root
      .querySelectorAll(`mark[data-highlight-id="${CSS.escape(hlId)}"]`)
      .forEach((el) => el.classList.add('passage-mark-hovered'));
  }, []);

  const handleArticleMouseOut = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const root = articleContentRef.current;
    if (!root) return;
    const markEl = (e.target as HTMLElement).closest('mark[data-highlight-id]') as HTMLElement | null;
    const hlId = markEl?.getAttribute('data-highlight-id');
    if (!hlId) return;
    const related = e.relatedTarget as HTMLElement | null;
    const nextMark = related?.closest?.('mark[data-highlight-id]') as HTMLElement | null;
    if (nextMark?.getAttribute('data-highlight-id') === hlId) return;
    root
      .querySelectorAll(`mark[data-highlight-id="${CSS.escape(hlId)}"]`)
      .forEach((el) => el.classList.remove('passage-mark-hovered'));
  }, []);

  const handleArticleClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed) return;

      const target = e.target as HTMLElement;
      if (target.closest('button, a, sup, .glossary-trigger, input, textarea')) return;

      const markEl = target.closest('mark[data-highlight-id]') as HTMLElement | null;
      if (!markEl) return;

      const hlId = markEl.getAttribute('data-highlight-id');
      if (!hlId) return;
      if (!documentHighlights.some((h) => h.id === hlId)) return;

      setActiveHtmlFootnote(null);
      setActiveHighlightPopover({
        highlightId: hlId,
        rect: markEl.getBoundingClientRect(),
        initialEditing: false,
      });
    },
    [documentHighlights]
  );

  const renderArabicParagraph = useCallback(
    (para: string): React.ReactNode => {
      if (documentHighlights.length === 0) return para;
      const ranges = findHighlightRangesInText(para, documentHighlights);
      if (ranges.length === 0) return para;

      const nodes: React.ReactNode[] = [];
      let cursor = 0;
      ranges.forEach((r, idx) => {
        if (r.start > cursor) {
          nodes.push(
            <React.Fragment key={`ar-t-${idx}`}>{para.slice(cursor, r.start)}</React.Fragment>
          );
        }
        const hasNote = Boolean(r.highlight.note.trim());
        nodes.push(
          <mark
            key={`ar-m-${r.highlight.id}-${idx}`}
            className="passage-mark"
            data-highlight-id={r.highlight.id}
            data-highlight-color={r.highlight.color}
            data-has-note={hasNote ? 'true' : undefined}
            title={
              hasNote
                ? 'Click to view or edit highlight note'
                : 'Click to add a note or edit highlight'
            }
          >
            {para.slice(r.start, r.end)}
          </mark>
        );
        cursor = r.end;
      });
      if (cursor < para.length) {
        nodes.push(<React.Fragment key="ar-tail">{para.slice(cursor)}</React.Fragment>);
      }
      return nodes;
    },
    [documentHighlights]
  );

  const englishTypographyStyle = useMemo(
    () => getEnglishTypographyStyle(prefs.englishScale, prefs.lineSpacing),
    [prefs.englishScale, prefs.lineSpacing]
  );
  const arabicTypographyStyle = useMemo(
    () => getArabicTypographyStyle(prefs.arabicScale, prefs.lineSpacing),
    [prefs.arabicScale, prefs.lineSpacing]
  );

  const handleCopyShareLink = () => {
    if (!item || !canonicalPath) return;
    const shareUrl = `${window.location.origin}${canonicalPath}`;
    void copyTextToClipboard(shareUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2200);
  };

  const handleCopyArabic = () => {
    if (!item?.arabicText) return;
    void copyTextToClipboard(item.arabicText);
    setCopyFeedback('arabic');
    setTimeout(() => setCopyFeedback('idle'), 2200);
  };

  const handleCopyCleanArabic = () => {
    if (!item?.arabicText) return;
    const clean = item.arabicText
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      .replace(/[إأآا]/g, 'ا')
      .replace(/ـ/g, '');
    void copyTextToClipboard(clean);
    setCopyFeedback('clean');
    setTimeout(() => setCopyFeedback('idle'), 2200);
  };

  const handleCopyCitation = () => {
    if (!item) return;
    const pageUrl = `${window.location.origin}${getItemPath(item)}`;
    if (item.structuredArticle) {
      const cleanTitle = toCurlyQuotes(item.structuredArticle.title.replace(/\*+/g, ''));
      const formatted = `${cleanTitle}\nAuthor: ${item.structuredArticle.author}\nDate: ${item.structuredArticle.publicationDate}\n[Dār al-Waḥī — ${pageUrl}]`;
      void copyTextToClipboard(formatted);
      setCopyFeedback('citation');
      setTimeout(() => setCopyFeedback('idle'), 2200);
      return;
    }
    const arabic = item.arabicText ? `${item.arabicText}\n\n` : '';
    const cleanEnglish =
      item.englishText ||
      (item.htmlText ? item.htmlText.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim() : '');
    const english = cleanEnglish ? `“${toCurlyQuotes(cleanEnglish)}”\n\n` : '';
    const authorOrSpeaker = item.speaker || item.author ? `— ${item.speaker || item.author}\n` : '';
    const source = item.citation ? `Reference: ${item.citation}\n` : '';
    const translatorName =
      item.translatorName ||
      (item.translator === 'Abu_Mundhir' ? 'Abū Mundhir ar-Ruwāndī' : 'Abū Ṭalḥah al-ʾAfġhānī');
    const translator = item.translator && item.translator !== 'None' ? `Translator: ${translatorName}\n` : '';
    const formatted = `${arabic}${english}${authorOrSpeaker}${source}${translator}[Dār al-Waḥī — ${pageUrl}]`;
    void copyTextToClipboard(formatted);
    setCopyFeedback('citation');
    setTimeout(() => setCopyFeedback('idle'), 2200);
  };

  const handlePdfPageChange = useCallback(
    (page: number, total: number) => {
      if (!item || !item.pages || item.pages.length === 0) return;
      setCurrentPage(page);
      updateProgress({
        documentId: item.id,
        currentPage: page,
        totalPages: total || item.pages.length,
        progressPercent: Math.round((page / (total || item.pages.length)) * 100),
      });
    },
    [item, updateProgress]
  );

  const handleResume = () => {
    if (!savedProgress || !item) return;
    if (item.type === 'pdf' && item.pages && item.pages.length > 0 && savedProgress.currentPage) {
      setCurrentPage(savedProgress.currentPage);
      setInitialPdfPage(savedProgress.currentPage);
      setResumedNotice(`Resumed at Page ${savedProgress.currentPage}`);
    }
    setResumeBannerDismissed(true);
    setTimeout(() => setResumedNotice(null), 3500);
  };

  const handleStartFromBeginning = () => {
    setCurrentPage(1);
    setInitialPdfPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setResumeBannerDismissed(true);
    if (item && item.type === 'pdf' && item.pages && item.pages.length > 0) {
      updateProgress({
        documentId: item.id,
        currentPage: 1,
        totalPages: item.pages.length,
        progressPercent: Math.round((1 / item.pages.length) * 100),
        isFinished: false,
      });
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);

    if (item) {
      recordCategoryView(item.category);
    }

    const pageParam = searchParams.get('page');
    const parsedPage = pageParam ? parseInt(pageParam, 10) : NaN;
    const hasPdfOrPages = Boolean(item && (item.pdfUrl || (item.pages && item.pages.length > 0)));
    const isPaginatedPdf = item && item.type === 'pdf' && Boolean(item.pdfUrl || (item.pages && item.pages.length > 0));

    if (hasPdfOrPages && !Number.isNaN(parsedPage) && parsedPage >= 1) {
      const clampedPage =
        !item?.pdfUrl && item?.pages && item.pages.length > 0
          ? Math.min(parsedPage, item.pages.length)
          : parsedPage;
      setInitialPdfPage(clampedPage);
      setCurrentPage(clampedPage);
      setResumeBannerDismissed(true);
      const matchedMark = documentPdfBookmarks.find((b) => b.page === clampedPage);
      setResumedNotice(
        matchedMark?.label
          ? `Opened at Page ${clampedPage} — ${matchedMark.label}`
          : `Opened at Page ${clampedPage}`
      );
      window.setTimeout(() => setResumedNotice(null), 3500);
    } else if (isPaginatedPdf && savedProgress && savedProgress.currentPage && savedProgress.currentPage > 1) {
      if (shouldResumeParam) {
        handleResume();
      } else {
        setInitialPdfPage(1);
        setCurrentPage(1);
      }
    } else {
      setInitialPdfPage(1);
      setCurrentPage(1);
    }

    const lessonParam = searchParams.get('lesson');
    if (lessonParam && item?.videos && item.videos.length > 0) {
      const idx = item.videos.findIndex((v) => v.lessonNumber === parseInt(lessonParam, 10));
      if (idx !== -1) {
        setActiveVideoIndex(idx);
      }
    } else {
      setActiveVideoIndex(0);
    }
  }, [slug, id, item?.id, searchParams]);

  useEffect(() => {
    if (!item || item.type !== 'pdf' || !item.pages || item.pages.length === 0) return;
    updateProgress({
      documentId: item.id,
      currentPage,
      totalPages: item.pages.length,
      progressPercent: Math.round((currentPage / item.pages.length) * 100),
    });
  }, [currentPage, item, updateProgress]);

  useEffect(() => {
    setTextPageInputValue(String(currentPage));
  }, [currentPage]);

  const handleTextPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setTextPageInputValue(val);
    const parsed = parseInt(val, 10);
    const total = item?.pages?.length || 0;
    if (!isNaN(parsed) && parsed >= 1 && parsed <= total) {
      setCurrentPage(parsed);
    }
  };

  const handleTextPageInputBlur = () => {
    const parsed = parseInt(textPageInputValue, 10);
    const total = item?.pages?.length || 0;
    if (!isNaN(parsed) && parsed >= 1 && parsed <= total) {
      setCurrentPage(parsed);
    } else {
      setTextPageInputValue(String(currentPage));
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        addTime(5);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [addTime]);

  const pages = item?.pages || [];
  const canShowTextTwoPages = isTwoPageView && isWideForSpread && pages.length >= 2;
  const textLeftPage = canShowTextTwoPages
    ? currentPage % 2 === 1
      ? currentPage
      : Math.max(1, currentPage - 1)
    : currentPage;
  const textRightPage = canShowTextTwoPages
    ? textLeftPage + 1 <= pages.length
      ? textLeftPage + 1
      : null
    : null;

  const handleTextNext = useCallback(() => {
    if (flipState) return;
    const totalPages = item?.pages?.length || 0;
    if (canShowTextTwoPages) {
      const left = currentPage % 2 === 1 ? currentPage : Math.max(1, currentPage - 1);
      const right = left + 1 <= totalPages ? left + 1 : null;
      if (left + 2 <= totalPages) {
        const nextLeft = left + 2;
        const nextRight = nextLeft + 1 <= totalPages ? nextLeft + 1 : null;
        setFlipState({
          direction: 'forward',
          fromLeft: left,
          fromRight: right,
          toLeft: nextLeft,
          toRight: nextRight,
        });
        setTimeout(() => {
          setCurrentPage(nextLeft);
          setFlipState(null);
        }, 520);
        return;
      }
    }
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  }, [item?.pages?.length, canShowTextTwoPages, currentPage, flipState]);

  const handleTextPrev = useCallback(() => {
    if (flipState) return;
    const totalPages = item?.pages?.length || 0;
    if (canShowTextTwoPages) {
      const left = currentPage % 2 === 1 ? currentPage : Math.max(1, currentPage - 1);
      const right = left + 1 <= totalPages ? left + 1 : null;
      if (left > 1) {
        const prevLeft = Math.max(1, left - 2);
        const prevRight = prevLeft + 1 <= totalPages ? prevLeft + 1 : null;
        setFlipState({
          direction: 'backward',
          fromLeft: left,
          fromRight: right,
          toLeft: prevLeft,
          toRight: prevRight,
        });
        setTimeout(() => {
          setCurrentPage(prevLeft);
          setFlipState(null);
        }, 520);
        return;
      }
    }
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  }, [item?.pages?.length, canShowTextTwoPages, currentPage, flipState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      const totalPages = item?.pages?.length || 0;
      if (totalPages > 0 && !item?.pdfUrl) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleTextNext();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleTextPrev();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, handleTextNext, handleTextPrev]);

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-heading font-semibold text-[#222222]">Publication not found</h1>
        <p className="text-sm text-[#666666] mt-2">
          The requested treatise or narration could not be located in the archive.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 mt-6 px-4 py-2 bg-[#222222] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Archive</span>
        </Link>
      </div>
    );
  }

  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';
  const downloadFileName = item.pdfUrl ? item.pdfUrl.split('/').pop() : `${item.title.replace(/\s+/g, '_')}.pdf`;
  const translatorDisplay =
    item.translatorName ||
    (item.translator === 'Abu_Mundhir' ? 'Abū Mundhir ar-Ruwāndī' : 'Abū Ṭalḥah al-ʾAfġhānī');

  // Theme surface classes for the entire reader page
  const pageBgClass = isDark
    ? 'dark bg-[#16171A] text-[#EAEAEA]'
    : isSepia
      ? 'reader-sepia bg-[#FBF8F1] text-[#2A2118]'
      : 'bg-white text-[#292929]';

  const headerBandClass = isDark
    ? 'bg-[#1C1E22] border-[#2E3138]'
    : isSepia
      ? 'bg-[#F3ECDC] border-[#E0D5BC]'
      : 'bg-[#F8F8F8] border-[#E5E5E5]';

  const subtleBorderClass = isDark
    ? 'border-[#2E3138]'
    : isSepia
      ? 'border-[#E0D5BC]'
      : 'border-[#E5E5E5]';

  const mutedTextClass = isDark
    ? 'text-[#A0A5B1]'
    : isSepia
      ? 'text-[#6B5A45]'
      : 'text-[#666666]';

  const goldTextClass = isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]';

  const utilityBtnClass = isDark
    ? 'border-[#333740] bg-[#16171A] text-[#D7DBE2] hover:border-[#C9B58C] hover:text-white'
    : isSepia
      ? 'border-[#D9CCB0] bg-[#FBF8F1] text-[#2A2118] hover:border-[#8E7B55]'
      : 'border-[#E5E5E5] bg-white text-[#292929] hover:border-[#222222]';

  const canShowReaderThemes = item.type !== 'video';
  const isTextReadable = item.type !== 'pdf' && item.type !== 'video' && item.type !== 'audio';
  const hasBilingualSections = Boolean(
    item.arabicText && !item.interleaved && (item.englishText || item.htmlText) && !item.structuredArticle && !item.pdfUrl
  );

  const activeHighlightObj = activeHighlightPopover
    ? documentHighlights.find((h) => h.id === activeHighlightPopover.highlightId) ?? null
    : null;

  const showArabicBlock =
    !hasBilingualSections || prefs.bilingualMode === 'both' || prefs.bilingualMode === 'arabic';
  const showEnglishBlock =
    !hasBilingualSections || prefs.bilingualMode === 'both' || prefs.bilingualMode === 'english';
  const isSideBySideBilingual =
    hasBilingualSections && prefs.bilingualMode === 'both' && prefs.bilingualLayout === 'side-by-side';

  return (
    <div className={`w-full min-h-[calc(100vh-4rem)] transition-colors duration-200 ${pageBgClass}`}>
      {/* Editorial Article Header Band */}
      <div className={`border-b ${headerBandClass}`}>
        <div
          className={`mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 ${
            isReadingMode ? 'max-w-5xl' : showNotes || isTwoPageView ? 'max-w-7xl' : 'max-w-4xl'
          }`}
        >
          {/* Breadcrumb & Personal Actions Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className={`flex items-center gap-2 text-xs font-medium ${mutedTextClass}`}>
              <Link
                to="/"
                className={`inline-flex items-center gap-1.5 hover:underline ${
                  isDark ? 'text-[#D7DBE2] hover:text-white' : 'text-[#222222]'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Library</span>
              </Link>
              <span className="opacity-40">/</span>
              <Link
                to={`/search?category=${encodeURIComponent(item.category)}`}
                className="hover:underline"
              >
                {item.category}
              </Link>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => (isRead ? unmarkAsRead(item.id) : markAsRead(item.id))}
                className={`inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 px-2.5 py-1.5 rounded-[2px] border text-xs font-medium transition-colors cursor-pointer ${
                  isRead
                    ? isDark
                      ? 'border-[#C9B58C] text-[#C9B58C] bg-[#C9B58C]/10'
                      : 'border-[#8E7B55] text-[#8E7B55] bg-[#B2A07A]/10'
                    : utilityBtnClass
                }`}
                title={isRead ? 'Marked as read' : 'Mark as read'}
                aria-label={isRead ? 'Marked as read' : 'Mark as read'}
              >
                {isRead ? <CheckCircle className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isRead ? 'Read' : 'Mark Read'}</span>
              </button>

              <button
                type="button"
                onClick={toggleReadingMode}
                className={`inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 px-2.5 py-1.5 rounded-[2px] border text-xs font-medium transition-colors cursor-pointer ${utilityBtnClass}`}
                title="Toggle distraction-free Reading Mode"
                aria-label="Toggle distraction-free Reading Mode"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Focus</span>
              </button>

              {!isReadingMode && isTextReadable && (
                <button
                  type="button"
                  onClick={() => setShowHighlightsPanel((prev) => !prev)}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 py-1.5 rounded-[2px] border text-xs font-medium transition-colors cursor-pointer ${
                    showHighlightsPanel
                      ? isDark
                        ? 'bg-[#C9B58C] text-[#16171A] border-[#C9B58C]'
                        : 'bg-[#222222] text-white border-[#222222]'
                      : documentHighlights.length > 0
                        ? isDark
                          ? 'border-[#C9B58C] text-[#C9B58C] bg-[#C9B58C]/10'
                          : 'border-[#8E7B55] text-[#8E7B55] bg-[#B2A07A]/10'
                        : utilityBtnClass
                  }`}
                  title="Saved passage highlights for this work"
                >
                  <Highlighter className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Highlights</span>
                  {documentHighlights.length > 0 && (
                    <span className="text-[11px] font-semibold tabular-nums">
                      ({documentHighlights.length})
                    </span>
                  )}
                </button>
              )}

              {!isReadingMode && (
                <button
                  type="button"
                  onClick={() => setShowNotes(!showNotes)}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 py-1.5 rounded-[2px] border text-xs font-medium transition-colors cursor-pointer ${
                    showNotes
                      ? isDark
                        ? 'bg-[#C9B58C] text-[#16171A] border-[#C9B58C]'
                        : 'bg-[#222222] text-white border-[#222222]'
                      : utilityBtnClass
                  }`}
                  title="Toggle Personal Notes"
                >
                  <PenSquare className="w-3.5 h-3.5" />
                  <span>Notes</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyShareLink}
                className={`inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 px-2.5 py-1.5 rounded-[2px] border text-xs font-medium transition-colors cursor-pointer ${
                  linkCopied
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : utilityBtnClass
                }`}
                title="Copy direct link to this page"
                aria-label="Copy direct link to this page"
              >
                {linkCopied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{linkCopied ? 'Link Copied' : 'Share Link'}</span>
              </button>

              <div className="relative flex items-center" ref={folderMenuRef}>
                <button
                  type="button"
                  onClick={() => toggleBookmark(item.id)}
                  className={`min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 rounded-[2px] border transition-colors cursor-pointer ${utilityBtnClass}`}
                  title={bookmarked ? 'Remove Bookmark' : 'Bookmark this publication'}
                  aria-label="Toggle Bookmark"
                >
                  <Bookmark
                    className={`w-4 h-4 ${bookmarked ? 'text-[#B2A07A] fill-[#B2A07A]' : ''}`}
                  />
                </button>

                {bookmarked && (
                  <button
                    type="button"
                    onClick={() => setShowFolderMenu((prev) => !prev)}
                    className={`ml-1 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-[2px] border text-xs font-medium transition-colors cursor-pointer ${
                      itemFolderIds.length > 0
                        ? isDark
                          ? 'border-[#C9B58C] text-[#C9B58C] bg-[#C9B58C]/10'
                          : 'border-[#8E7B55] text-[#8E7B55] bg-[#B2A07A]/10'
                        : utilityBtnClass
                    }`}
                    title="Organize into study folders"
                    aria-label="Organize into study folders"
                    aria-expanded={showFolderMenu}
                  >
                    <Folder className="w-3.5 h-3.5" />
                    {itemFolderIds.length > 0 && (
                      <span className="text-[11px] tabular-nums">{itemFolderIds.length}</span>
                    )}
                  </button>
                )}

                {showFolderMenu && bookmarked && (
                  <div
                    className={`absolute right-0 top-full mt-1.5 w-60 max-w-[calc(100vw-2rem)] border rounded-[2px] shadow-lg z-50 p-2 space-y-1.5 text-xs ${
                      isDark
                        ? 'bg-[#1E2024] border-[#2E3138] text-[#EAEAEA]'
                        : isSepia
                          ? 'bg-[#FBF8F1] border-[#DFD4BA] text-[#2A2118]'
                          : 'bg-white border-[#E5E5E5] text-[#292929]'
                    }`}
                  >
                    <p className={`px-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.1em] ${mutedTextClass}`}>
                      Study Folders
                    </p>
                    {folders.length === 0 ? (
                      <p className={`px-2 py-1 text-xs ${mutedTextClass}`}>
                        Create your first study folder below.
                      </p>
                    ) : (
                      <div className="max-h-44 overflow-y-auto space-y-0.5">
                        {folders.map((folder) => {
                          const assigned = itemFolderIds.includes(folder.id);
                          return (
                            <button
                              key={folder.id}
                              type="button"
                              onClick={() => toggleItemFolder(item.id, folder.id)}
                              className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 text-left rounded-[2px] cursor-pointer ${
                                isDark
                                  ? 'hover:bg-white/5'
                                  : isSepia
                                    ? 'hover:bg-[#F1E8D2]'
                                    : 'hover:bg-[#F8F8F8]'
                              }`}
                            >
                              <span className="truncate">{folder.name}</span>
                              {assigned && <Check className={`w-3.5 h-3.5 shrink-0 ${goldTextClass}`} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const created = createFolder(newViewerFolderName);
                        if (created) {
                          toggleItemFolder(item.id, created.id);
                          setNewViewerFolderName('');
                        }
                      }}
                      className={`pt-1.5 border-t ${subtleBorderClass} flex items-center gap-1`}
                    >
                      <input
                        type="text"
                        value={newViewerFolderName}
                        onChange={(e) => setNewViewerFolderName(e.target.value)}
                        placeholder="New folder…"
                        maxLength={60}
                        className={`flex-1 min-w-0 px-2 py-1 text-xs border rounded-[2px] focus:outline-none ${
                          isDark
                            ? 'bg-[#16171A] border-[#343842] text-white placeholder-[#7B8291]'
                            : isSepia
                              ? 'bg-[#F4ECD8] border-[#DFD4BA] text-[#2A2118]'
                              : 'bg-white border-[#DFDFDF] text-[#222222]'
                        }`}
                      />
                      <button
                        type="submit"
                        disabled={!newViewerFolderName.trim()}
                        className={`px-2 py-1 text-xs font-semibold rounded-[2px] disabled:opacity-40 cursor-pointer ${
                          isDark
                            ? 'bg-[#C9B58C] text-[#16171A]'
                            : 'bg-[#222222] text-white'
                        }`}
                      >
                        Add
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Article Kicker & Headline */}
          <div className="space-y-2.5">
            <div className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${goldTextClass}`}>
              <span>{item.category}</span>
              <span className="mx-1.5 opacity-40">&middot;</span>
              <span className={mutedTextClass}>
                {item.videos && item.videos.length > 0
                  ? `Series (${item.videos.length} Lessons)`
                  : item.type === 'quote'
                    ? 'Athar'
                    : item.type}
              </span>
              {item.translator && item.translator !== 'None' && !item.structuredArticle && (
                <>
                  <span className="mx-1.5 opacity-40">&middot;</span>
                  <span className={mutedTextClass}>
                    {item.type === 'video' ? 'Curated by ' : 'Translated by '}
                    {translatorDisplay}
                  </span>
                </>
              )}
              {item.structuredArticle && (
                <>
                  <span className="mx-1.5 opacity-40">&middot;</span>
                  <span className={mutedTextClass}>Scholarly Essay</span>
                </>
              )}
            </div>

            <h1
              className={`font-heading text-2xl sm:text-4xl font-semibold leading-tight tracking-tight ${
                isDark ? 'text-white' : isSepia ? 'text-[#1F170F]' : 'text-[#222222]'
              }`}
            >
              {item.structuredArticle
                ? renderFormattedTitle(item.structuredArticle.title)
                : toCurlyQuotes(item.title)}
            </h1>

            {item.structuredArticle ? (
              <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-base pt-1 ${mutedTextClass}`}>
                <span className={`font-medium ${isDark ? 'text-[#E6E8EE]' : isSepia ? 'text-[#2A2118]' : 'text-[#333333]'}`}>
                  By {item.structuredArticle.author}
                </span>
                <span className="opacity-40">&middot;</span>
                <time dateTime={item.dateAdded} className="tabular-nums">
                  {item.structuredArticle.publicationDate}
                </time>
              </div>
            ) : (
              (item.author || item.speaker) && (
                <p className={`text-sm sm:text-base font-medium ${mutedTextClass}`}>
                  {toCurlyQuotes(item.author || item.speaker)}
                </p>
              )
            )}
          </div>

          {/* Reader Control Toolbar */}
          <div
            className={`mt-6 pt-4 border-t ${subtleBorderClass} flex flex-wrap items-center justify-between gap-3`}
          >
            {/* Left Group: Theme + Font Scale + Spread */}
            <div className="flex flex-wrap items-center gap-2.5">
              {canShowReaderThemes && (
                <div
                  role="group"
                  aria-label="Reader theme"
                  className={`inline-flex items-center border rounded-[2px] overflow-hidden ${subtleBorderClass}`}
                >
                  {(
                    [
                      { id: 'light', label: 'Light' },
                      { id: 'sepia', label: 'Sepia' },
                      { id: 'dark', label: 'Dark' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setTheme(mode.id)}
                      className={`px-3 min-h-[36px] sm:min-h-0 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        theme === mode.id
                          ? isDark
                            ? 'bg-[#C9B58C] text-[#16171A]'
                            : 'bg-[#222222] text-white'
                          : isDark
                            ? 'bg-[#16171A] text-[#A0A5B1] hover:text-white'
                            : isSepia
                              ? 'bg-[#FBF8F1] text-[#6B5A45] hover:text-[#2A2118]'
                              : 'bg-white text-[#666666] hover:text-[#222222]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              )}

              {isTextReadable && (
                <div className="relative" ref={typographyMenuRef}>
                  <button
                    type="button"
                    onClick={() => setShowTypographyMenu((prev) => !prev)}
                    aria-expanded={showTypographyMenu}
                    className={`inline-flex items-center gap-1.5 px-3 min-h-[36px] sm:min-h-0 py-1.5 rounded-[2px] border text-xs font-semibold transition-colors cursor-pointer ${
                      showTypographyMenu
                        ? isDark
                          ? 'bg-[#C9B58C] text-[#16171A] border-[#C9B58C]'
                          : 'bg-[#222222] text-white border-[#222222]'
                        : utilityBtnClass
                    }`}
                    title="Adjust Arabic & English typography and line spacing"
                  >
                    <Type className="w-3.5 h-3.5" />
                    <span>Typography</span>
                    <ChevronDown className="w-3 h-3 opacity-60" />
                  </button>

                  {showTypographyMenu && (
                    <div
                      className={`absolute left-0 mt-1.5 w-72 max-w-[calc(100vw-2rem)] border rounded-[2px] shadow-xl z-50 p-4 space-y-4 text-xs ${
                        isDark
                          ? 'bg-[#1E2024] border-[#343842] text-[#EAEAEA]'
                          : isSepia
                            ? 'bg-[#FBF8F1] border-[#DFD4BA] text-[#2A2118]'
                            : 'bg-white border-[#E5E5E5] text-[#222222]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${goldTextClass}`}>
                          Reading Typography
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            resetPrefs();
                            handleFontSizeChange('normal');
                          }}
                          className={`text-[11px] hover:underline cursor-pointer ${mutedTextClass}`}
                        >
                          Reset
                        </button>
                      </div>

                      {/* English Size */}
                      <div className="space-y-1.5">
                        <span className={`block text-[11px] font-medium ${mutedTextClass}`}>
                          English Text Size
                        </span>
                        <div className={`grid grid-cols-4 border rounded-[2px] overflow-hidden ${subtleBorderClass}`}>
                          {(
                            [
                              { id: 'compact', label: 'S' },
                              { id: 'normal', label: 'M' },
                              { id: 'large', label: 'L' },
                              { id: 'xlarge', label: 'XL' },
                            ] as { id: TextScaleOption; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                updatePref('englishScale', opt.id);
                                if (opt.id !== 'xlarge') setFontSize(opt.id);
                              }}
                              className={`py-1.5 font-semibold cursor-pointer transition-colors ${
                                prefs.englishScale === opt.id
                                  ? isDark
                                    ? 'bg-[#C9B58C] text-[#16171A]'
                                    : 'bg-[#222222] text-white'
                                  : mutedTextClass
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Arabic Script Size */}
                      <div className="space-y-1.5">
                        <span className={`block text-[11px] font-medium ${mutedTextClass}`}>
                          Arabic Script Size
                        </span>
                        <div className={`grid grid-cols-4 border rounded-[2px] overflow-hidden ${subtleBorderClass}`}>
                          {(
                            [
                              { id: 'compact', label: 'ص' },
                              { id: 'normal', label: 'م' },
                              { id: 'large', label: 'ك' },
                              { id: 'xlarge', label: 'ك+' },
                            ] as { id: TextScaleOption; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updatePref('arabicScale', opt.id)}
                              className={`py-1.5 font-semibold cursor-pointer transition-colors ${
                                prefs.arabicScale === opt.id
                                  ? isDark
                                    ? 'bg-[#C9B58C] text-[#16171A]'
                                    : 'bg-[#222222] text-white'
                                  : mutedTextClass
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Line Spacing */}
                      <div className="space-y-1.5">
                        <span className={`block text-[11px] font-medium ${mutedTextClass}`}>
                          Line Spacing
                        </span>
                        <div className={`grid grid-cols-3 border rounded-[2px] overflow-hidden ${subtleBorderClass}`}>
                          {(
                            [
                              { id: 'compact', label: 'Tight' },
                              { id: 'comfortable', label: 'Standard' },
                              { id: 'relaxed', label: 'Relaxed' },
                            ] as { id: LineSpacingOption; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updatePref('lineSpacing', opt.id)}
                              className={`py-1.5 font-semibold cursor-pointer transition-colors ${
                                prefs.lineSpacing === opt.id
                                  ? isDark
                                    ? 'bg-[#C9B58C] text-[#16171A]'
                                    : 'bg-[#222222] text-white'
                                  : mutedTextClass
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {hasBilingualSections && (
                <div
                  role="group"
                  aria-label="Language display mode"
                  className={`inline-flex items-center border rounded-[2px] overflow-hidden ${subtleBorderClass}`}
                >
                  {(
                    [
                      { id: 'both', label: 'Bilingual' },
                      { id: 'arabic', label: 'Arabic' },
                      { id: 'english', label: 'English' },
                    ] as const
                  ).map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => updatePref('bilingualMode', lang.id)}
                      className={`px-2.5 min-h-[36px] sm:min-h-0 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        prefs.bilingualMode === lang.id
                          ? isDark
                            ? 'bg-[#C9B58C] text-[#16171A]'
                            : 'bg-[#222222] text-white'
                          : isDark
                            ? 'bg-[#16171A] text-[#A0A5B1] hover:text-white'
                            : isSepia
                              ? 'bg-[#FBF8F1] text-[#6B5A45] hover:text-[#2A2118]'
                              : 'bg-white text-[#666666] hover:text-[#222222]'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              )}

              {hasBilingualSections && prefs.bilingualMode === 'both' && (
                <div
                  role="group"
                  aria-label="Bilingual layout"
                  className={`hidden lg:inline-flex items-center border rounded-[2px] overflow-hidden ${subtleBorderClass}`}
                >
                  <button
                    type="button"
                    onClick={() => updatePref('bilingualLayout', 'stacked')}
                    className={`px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      prefs.bilingualLayout === 'stacked'
                        ? isDark
                          ? 'bg-[#C9B58C] text-[#16171A]'
                          : 'bg-[#222222] text-white'
                        : mutedTextClass
                    }`}
                  >
                    Stacked
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePref('bilingualLayout', 'side-by-side')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      prefs.bilingualLayout === 'side-by-side'
                        ? isDark
                          ? 'bg-[#C9B58C] text-[#16171A]'
                          : 'bg-[#222222] text-white'
                        : mutedTextClass
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    <span>Parallel</span>
                  </button>
                </div>
              )}

              {pages.length > 1 && !item.pdfUrl && (
                <div
                  className={`hidden sm:inline-flex items-center border rounded-[2px] overflow-hidden ${subtleBorderClass}`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTwoPage(false)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      !isTwoPageView
                        ? isDark
                          ? 'bg-[#C9B58C] text-[#16171A]'
                          : 'bg-[#222222] text-white'
                        : `${mutedTextClass}`
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>1-Page</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleTwoPage(true)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      isTwoPageView
                        ? isDark
                          ? 'bg-[#C9B58C] text-[#16171A]'
                          : 'bg-[#222222] text-white'
                        : `${mutedTextClass}`
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    <span>2-Pages</span>
                  </button>
                </div>
              )}
            </div>

            {/* Right Group: Copy, Card, PDF, YouTube */}
            <div className="flex flex-wrap items-center gap-2">
              {(item.type === 'quote' || item.type === 'poem' || item.arabicText || item.englishText) &&
                !item.pdfUrl && (
                  <div className="relative" ref={copyMenuRef}>
                    <button
                      type="button"
                      onClick={() => setShowCopyMenu((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-3 min-h-[36px] sm:min-h-0 py-1.5 rounded-[2px] border text-xs font-semibold transition-colors cursor-pointer ${
                        copyFeedback !== 'idle'
                          ? 'bg-emerald-800 text-white border-emerald-800'
                          : utilityBtnClass
                      }`}
                      title="Copy narration or citation"
                    >
                      {copyFeedback !== 'idle' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                          <ChevronDown className="w-3 h-3 opacity-60" />
                        </>
                      )}
                    </button>

                    {showCopyMenu && (
                      <div
                        className={`absolute left-0 sm:left-auto sm:right-0 mt-1 w-60 max-w-[calc(100vw-2rem)] border rounded-[2px] shadow-lg z-50 py-1 text-xs ${
                          isDark
                            ? 'bg-[#1E2024] border-[#2E3138] text-[#EAEAEA]'
                            : isSepia
                              ? 'bg-[#FBF8F1] border-[#DFD4BA] text-[#2A2118]'
                              : 'bg-white border-[#E5E5E5] text-[#292929]'
                        }`}
                      >
                        {item.arabicText && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                handleCopyArabic();
                                setShowCopyMenu(false);
                              }}
                              className={`w-full px-3.5 py-2.5 sm:py-2 text-left flex items-center justify-between cursor-pointer ${
                                isDark ? 'hover:bg-white/5' : 'hover:bg-[#F8F8F8]'
                              }`}
                            >
                              <span>Arabic with Tashkeel</span>
                              <span className={`font-arabic text-sm ${goldTextClass}`}>مع التشكيل</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                handleCopyCleanArabic();
                                setShowCopyMenu(false);
                              }}
                              className={`w-full px-3.5 py-2.5 sm:py-2 text-left flex items-center justify-between cursor-pointer ${
                                isDark ? 'hover:bg-white/5' : 'hover:bg-[#F8F8F8]'
                              }`}
                            >
                              <span>Plain Arabic</span>
                              <span className={`font-arabic text-sm ${mutedTextClass}`}>مجرد</span>
                            </button>
                            <div className={`my-1 border-t ${subtleBorderClass}`} />
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            handleCopyCitation();
                            setShowCopyMenu(false);
                          }}
                          className={`w-full px-3.5 py-2.5 sm:py-2 text-left flex items-center justify-between cursor-pointer ${
                            isDark ? 'hover:bg-white/5' : 'hover:bg-[#F8F8F8]'
                          }`}
                        >
                          <span>Complete Citation</span>
                          <span className={`text-[10px] uppercase tracking-wider ${mutedTextClass}`}>
                            Full Ref
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

              {canMakeCard && (
                <button
                  type="button"
                  onClick={() => setShowCardModal(true)}
                  className={`inline-flex items-center gap-1.5 px-3 min-h-[36px] sm:min-h-0 py-1.5 rounded-[2px] border text-xs font-semibold transition-colors cursor-pointer ${utilityBtnClass}`}
                  title="Download high-resolution presentation card"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#8E7B55]" />
                  <span>Save Card</span>
                </button>
              )}

              {item.type === 'video' && item.youtubeId && (
                <a
                  href={`https://www.youtube.com/watch?v=${item.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border text-xs font-semibold transition-colors ${utilityBtnClass}`}
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#8E7B55]" />
                  <span>YouTube</span>
                </a>
              )}

              {item.pdfUrl && (
                <button
                  type="button"
                  onClick={async (e) => {
                    e.preventDefault();
                    try {
                      const response = await fetch(item.pdfUrl!);
                      const blob = await response.blob();
                      const url = window.URL.createObjectURL(blob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = downloadFileName;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      window.URL.revokeObjectURL(url);
                    } catch (err) {
                      console.error('Download failed', err);
                      const fallbackLink = document.createElement('a');
                      fallbackLink.href = item.pdfUrl!;
                      fallbackLink.download = downloadFileName;
                      document.body.appendChild(fallbackLink);
                      fallbackLink.click();
                      document.body.removeChild(fallbackLink);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[2px] text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#C9B58C] text-[#16171A] hover:bg-[#D8C7A4]'
                      : 'bg-[#222222] text-white hover:bg-[#333333]'
                  }`}
                  title="Download original PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Article & Optional Notes Layout */}
      <div
        className={`mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 ${
          isReadingMode
            ? 'max-w-5xl'
            : showNotes || isTwoPageView || isSideBySideBilingual
              ? 'max-w-7xl'
              : 'max-w-4xl'
        }`}
      >
        {/* Resumed Toast Notice */}
        {resumedNotice && (
          <div className="mb-6 bg-[#222222] text-white border border-[#B2A07A]/50 px-4 py-2.5 rounded-[2px] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#B2A07A]" />
              <span className="font-medium">{resumedNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setResumedNotice(null)}
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Resume Banner for Paginated PDFs */}
        {item.type === 'pdf' &&
          item.pages &&
          item.pages.length > 0 &&
          savedProgress &&
          !resumeBannerDismissed &&
          !resumedNotice &&
          savedProgress.currentPage &&
          savedProgress.currentPage > 1 && (
            <div
              className={`mb-6 border border-l-2 border-l-[#B2A07A] rounded-[2px] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${headerBandClass}`}
            >
              <div>
                <p className="text-sm font-semibold">Pick up where you left off</p>
                <p className={`text-xs mt-0.5 tabular-nums ${mutedTextClass}`}>
                  You previously reached Page {savedProgress.currentPage}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleStartFromBeginning}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[2px] border transition-colors cursor-pointer ${utilityBtnClass}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Start over</span>
                </button>
                <button
                  type="button"
                  onClick={handleResume}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#222222] text-white text-xs font-semibold uppercase tracking-[0.06em] rounded-[2px] hover:bg-[#333333] transition-colors cursor-pointer"
                >
                  <span>Resume</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#B2A07A]" />
                </button>
                <button
                  type="button"
                  onClick={() => setResumeBannerDismissed(true)}
                  className={`p-1.5 cursor-pointer ${mutedTextClass}`}
                  aria-label="Dismiss"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        {/* Saved Passage Highlights Drawer for Current Document */}
        {showHighlightsPanel && isTextReadable && (
          <div
            className={`mb-8 border rounded-[2px] p-4 sm:p-5 space-y-4 print:hidden ${subtleBorderClass} ${
              isDark ? 'bg-[#1B1D22]' : isSepia ? 'bg-[#F3ECDC]' : 'bg-[#F8F8F8]'
            }`}
          >
            <div className={`flex items-center justify-between gap-3 pb-3 border-b ${subtleBorderClass}`}>
              <div>
                <h2 className="font-heading text-base font-semibold flex items-center gap-2">
                  <Highlighter className={`w-4 h-4 ${goldTextClass}`} />
                  <span>Saved Passages in This Work ({documentHighlights.length})</span>
                </h2>
                <p className={`text-xs mt-0.5 ${mutedTextClass}`}>
                  Select any text below to highlight a new passage and attach a note.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  to="/study?tab=highlights"
                  className={`text-xs font-semibold hover:underline ${goldTextClass}`}
                >
                  All Highlights
                </Link>
                <button
                  type="button"
                  onClick={() => setShowHighlightsPanel(false)}
                  aria-label="Close highlights panel"
                  className={`p-1 cursor-pointer ${mutedTextClass}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {documentHighlights.length === 0 ? (
              <p className={`text-xs italic ${mutedTextClass}`}>
                No passages saved yet. Highlight any sentence in the text below to save it with an optional note.
              </p>
            ) : (
              <div className="space-y-3">
                {documentHighlights.map((hl) => {
                  const isArabic = /[\u0600-\u06FF]/.test(hl.excerpt);
                  return (
                    <div
                      key={hl.id}
                      className={`p-3.5 border rounded-[2px] space-y-2 ${subtleBorderClass} ${
                        isDark ? 'bg-[#16171A]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => jumpToSavedHighlight(hl.id)}
                          dir={isArabic ? 'rtl' : 'ltr'}
                          className={`text-left flex-1 hover:opacity-80 cursor-pointer ${
                            isArabic
                              ? 'font-arabic text-lg leading-relaxed text-right'
                              : 'font-serif text-sm leading-relaxed'
                          }`}
                        >
                          {isArabic ? hl.excerpt : `“${toCurlyQuotes(hl.excerpt)}”`}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveHighlight(hl.id)}
                          aria-label="Remove highlight"
                          className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-[2px] border transition-colors cursor-pointer shrink-0 ${
                            isDark
                              ? 'border-red-400/35 text-red-300 hover:bg-red-500/15'
                              : 'border-red-200 text-red-700 hover:bg-red-50'
                          }`}
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                      {hl.note && (
                        <p className={`text-xs leading-relaxed whitespace-pre-wrap ${mutedTextClass}`}>
                          <span className={`font-semibold mr-1.5 ${goldTextClass}`}>Note:</span>
                          {hl.note}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={mutedTextClass}>{hl.sectionLabel || 'Highlighted passage'}</span>
                        <button
                          type="button"
                          onClick={() => jumpToSavedHighlight(hl.id)}
                          className={`font-semibold uppercase tracking-[0.07em] hover:underline cursor-pointer ${goldTextClass}`}
                        >
                          Jump to passage
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Primary Reading Column */}
          <article
            ref={articleContentRef}
            onClick={handleArticleClick}
            onMouseOver={handleArticleMouseOver}
            onMouseOut={handleArticleMouseOut}
            className="flex-1 min-w-0 w-full"
          >
            {/* Editorial Overview Note */}
            {item.summary && !item.structuredArticle && (
              <div
                className={`mb-8 p-4 sm:p-5 border-l-2 border-l-[#B2A07A] border ${subtleBorderClass} rounded-[2px] text-sm leading-relaxed ${
                  isDark ? 'bg-[#1C1E22]' : isSepia ? 'bg-[#F3ECDC]' : 'bg-[#F8F8F8]'
                }`}
              >
                <span className={`font-semibold uppercase tracking-[0.08em] text-[11px] block mb-1 ${goldTextClass}`}>
                  Overview
                </span>
                <p className={isDark ? 'text-[#D7DBE2]' : isSepia ? 'text-[#3A2E22]' : 'text-[#444444]'}>
                  {renderArabicParagraph(toCurlyQuotes(item.summary))}
                </p>
              </div>
            )}

            {/* Video / Video Series */}
            {item.type === 'video' && (item.youtubeId || (item.videos && item.videos.length > 0)) ? (
              <div className="space-y-6">
                {item.videos && item.videos.length > 0 ? (
                  <>
                    <div
                      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border rounded-[2px] ${headerBandClass}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8E7B55] shrink-0 tabular-nums">
                          Lesson {item.videos[activeVideoIndex]?.lessonNumber || activeVideoIndex + 1} /{' '}
                          {item.videos.length}
                        </span>
                        <h2 className="font-heading text-base font-semibold truncate">
                          {item.videos[activeVideoIndex]?.title || item.title}
                        </h2>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveVideoIndex((prev) => Math.max(0, prev - 1))}
                          disabled={activeVideoIndex === 0}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-[2px] border disabled:opacity-35 cursor-pointer ${utilityBtnClass}`}
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>Prev</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveVideoIndex((prev) => Math.min(item.videos!.length - 1, prev + 1))
                          }
                          disabled={activeVideoIndex === item.videos.length - 1}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-[2px] bg-[#222222] text-white hover:bg-[#333333] disabled:opacity-35 cursor-pointer"
                        >
                          <span>Next</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="w-full aspect-video bg-black border border-[#E5E5E5] rounded-[2px] overflow-hidden">
                      <iframe
                        key={item.videos[activeVideoIndex]?.id || item.youtubeId}
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${
                          item.videos[activeVideoIndex]?.id || item.youtubeId
                        }`}
                        title={item.videos[activeVideoIndex]?.title || item.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    <div className={`border rounded-[2px] overflow-hidden ${subtleBorderClass}`}>
                      <div
                        className={`px-4 py-3 border-b flex items-center justify-between ${headerBandClass}`}
                      >
                        <div className="flex items-center gap-2">
                          <ListVideo className="w-4 h-4 text-[#8E7B55]" />
                          <h3 className="font-heading text-sm font-semibold">
                            Course Playlist ({item.videos.length} Lessons)
                          </h3>
                        </div>
                        {item.playlistUrl && (
                          <a
                            href={item.playlistUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-[#8E7B55] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Open on YouTube</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <div className={`divide-y ${isDark ? 'divide-[#2E3138]' : 'divide-[#EEEEEE]'}`}>
                        {item.videos.map((vid, idx) => {
                          const isActive = idx === activeVideoIndex;
                          return (
                            <button
                              key={vid.id}
                              type="button"
                              onClick={() => setActiveVideoIndex(idx)}
                              className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                isActive
                                  ? isDark
                                    ? 'bg-[#C9B58C]/10 text-[#C9B58C]'
                                    : 'bg-[#F8F8F8] text-[#222222] border-l-2 border-l-[#B2A07A]'
                                  : isDark
                                    ? 'hover:bg-white/5 text-[#D7DBE2]'
                                    : 'hover:bg-[#FAFAFA] text-[#444444]'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-xs font-mono tabular-nums opacity-60 w-6 shrink-0">
                                  {isActive ? (
                                    <Play className="w-3.5 h-3.5 fill-current text-[#8E7B55]" />
                                  ) : (
                                    String(vid.lessonNumber).padStart(2, '0')
                                  )}
                                </span>
                                <span className={`text-sm truncate ${isActive ? 'font-semibold' : ''}`}>
                                  {vid.title}
                                </span>
                              </div>
                              <span className="text-[11px] uppercase tracking-wider font-semibold text-[#8E7B55] shrink-0">
                                {isActive ? 'Playing' : 'Play'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="w-full aspect-video bg-black border border-[#E5E5E5] rounded-[2px] overflow-hidden">
                    <iframe
                      className="w-full h-full border-0"
                      src={`https://www.youtube.com/embed/${item.youtubeId}`}
                      title={item.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                )}

                {(item.htmlText || item.englishText) && (
                  <div className={`border p-6 sm:p-8 rounded-[2px] ${subtleBorderClass}`}>
                    {item.htmlText ? (
                      <div
                        className="text-base sm:text-lg leading-relaxed mobile-quote-container"
                        dangerouslySetInnerHTML={{ __html: renderedHtml }}
                      />
                    ) : (
                      <div className="text-base sm:text-lg whitespace-pre-wrap leading-relaxed">
                        <AnnotatedText
                          text={item.englishText || ''}
                          theme={theme}
                          highlights={documentHighlights}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : item.type === 'audio' && item.soundcloudUrl ? (
              <div className="space-y-6">
                <div className={`border rounded-[2px] overflow-hidden ${subtleBorderClass}`}>
                  <iframe
                    width="100%"
                    height="166"
                    scrolling="no"
                    frameBorder="no"
                    allow="autoplay"
                    src={item.soundcloudUrl}
                  />
                </div>
                {(item.htmlText || item.englishText) && (
                  <div className={`border p-6 sm:p-8 rounded-[2px] ${subtleBorderClass}`}>
                    {item.htmlText ? (
                      <div
                        className="text-base sm:text-lg leading-relaxed mobile-quote-container"
                        dangerouslySetInnerHTML={{ __html: renderedHtml }}
                      />
                    ) : (
                      <div className="text-base sm:text-lg whitespace-pre-wrap leading-relaxed">
                        <AnnotatedText
                          text={item.englishText || ''}
                          theme={theme}
                          highlights={documentHighlights}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : item.pdfUrl ? (
              <PdfCanvasViewer
                documentId={item.id}
                pdfUrl={item.pdfUrl}
                title={item.title}
                downloadFilename={downloadFileName}
                theme={theme}
                initialPage={initialPdfPage}
                onPageChange={handlePdfPageChange}
                isTwoPageView={isTwoPageView}
                onTwoPageViewChange={handleToggleTwoPage}
              />
            ) : pages.length > 0 ? (
              /* Paginated Text Viewer (1-page & 2-page spread) */
              <div className="space-y-6">
                {canShowTextTwoPages ? (
                  <div className="book-perspective w-full flex flex-col items-center select-none overflow-x-auto pb-2">
                    <div
                      key={`text-spread-${textLeftPage}`}
                      className="book-spread relative flex justify-center items-stretch rounded-[2px] shadow-md p-2 sm:p-4 border w-full"
                      style={{
                        backgroundColor: isDark ? '#121316' : isSepia ? '#EFE6D2' : '#ECECEC',
                        borderColor: isDark ? '#2E3138' : isSepia ? '#DFD4BA' : '#DCDCDC',
                      }}
                    >
                      {/* Left Folio */}
                      <div
                        onClick={handleTextPrev}
                        className={`relative flex-1 flex flex-col justify-between p-5 sm:p-8 overflow-hidden cursor-pointer border-r min-h-[520px] ${
                          isDark
                            ? 'bg-[#1E2024] border-[#2E3138]'
                            : isSepia
                              ? 'bg-[#FBF8F1] border-[#DFD4BA]'
                              : 'bg-white border-[#E5E5E5]'
                        }`}
                      >
                        <div className="prose max-w-none text-sm sm:text-base leading-relaxed">
                          <AnnotatedText
                            text={
                              pages[
                                (flipState
                                  ? flipState.direction === 'forward'
                                    ? flipState.fromLeft
                                    : flipState.toLeft
                                  : textLeftPage) - 1
                              ]
                            }
                            theme={theme}
                            highlights={documentHighlights}
                          />
                        </div>
                        <div className="pt-4 border-t border-current/10 text-[11px] font-mono opacity-60 text-center tabular-nums">
                          {flipState
                            ? flipState.direction === 'forward'
                              ? flipState.fromLeft
                              : flipState.toLeft
                            : textLeftPage}
                        </div>
                      </div>

                      <div className="relative z-20 w-2.5 sm:w-4 self-stretch bg-gradient-to-r from-black/20 via-black/5 to-black/20 flex-shrink-0" />

                      {/* Right Folio */}
                      <div
                        onClick={() => textRightPage && handleTextNext()}
                        className={`relative flex-1 flex flex-col justify-between p-5 sm:p-8 overflow-hidden border-l min-h-[520px] ${
                          textRightPage ? 'cursor-pointer' : ''
                        } ${
                          isDark
                            ? 'bg-[#1E2024] border-[#2E3138]'
                            : isSepia
                              ? 'bg-[#FBF8F1] border-[#DFD4BA]'
                              : 'bg-white border-[#E5E5E5]'
                        }`}
                      >
                        {(() => {
                          const displayRight = flipState
                            ? flipState.direction === 'forward'
                              ? flipState.toRight
                              : flipState.fromRight
                            : textRightPage;
                          return displayRight ? (
                            <>
                              <div className="prose max-w-none text-sm sm:text-base leading-relaxed">
                                <AnnotatedText
                                  text={pages[displayRight - 1]}
                                  theme={theme}
                                  highlights={documentHighlights}
                                />
                              </div>
                              <div className="pt-4 border-t border-current/10 text-[11px] font-mono opacity-60 text-center tabular-nums">
                                {displayRight}
                              </div>
                            </>
                          ) : (
                            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs opacity-50 italic">
                              <p className="font-heading text-base font-semibold mb-1">End of document</p>
                              <p>Page {flipState?.fromLeft || textLeftPage} is the final page</p>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`border px-5 py-7 sm:p-10 min-h-[520px] rounded-[2px] ${subtleBorderClass} ${
                      isDark ? 'bg-[#1C1E22]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'
                    }`}
                  >
                    <div
                      key={currentPage}
                      className="max-w-none whitespace-pre-wrap"
                      style={{
                        fontSize:
                          fontSize === 'compact' ? '0.95rem' : fontSize === 'large' ? '1.22rem' : '1.06rem',
                        lineHeight:
                          fontSize === 'compact' ? '1.65' : fontSize === 'large' ? '2.0' : '1.8',
                      }}
                    >
                      <AnnotatedText
                        text={pages[currentPage - 1]}
                        theme={theme}
                        highlights={documentHighlights}
                      />
                    </div>
                  </div>
                )}

                {/* Text Pagination */}
                <div
                  className={`flex justify-between items-center gap-2 text-xs pt-4 border-t ${subtleBorderClass} ${mutedTextClass}`}
                >
                  <button
                    type="button"
                    onClick={handleTextPrev}
                    disabled={canShowTextTwoPages ? textLeftPage <= 1 : currentPage === 1}
                    className="inline-flex items-center justify-center gap-1 px-3 min-h-[42px] sm:min-h-0 sm:py-1.5 border border-current/20 rounded-[2px] disabled:opacity-30 cursor-pointer font-semibold uppercase tracking-[0.06em]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Previous</span>
                    <span className="sm:hidden">Prev</span>
                  </button>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleTextPageInputBlur();
                    }}
                    className="flex items-center gap-1.5 tabular-nums"
                  >
                    <span className="hidden sm:inline">
                      {canShowTextTwoPages ? 'Pages' : 'Page'}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={textPageInputValue}
                      onChange={handleTextPageInputChange}
                      onFocus={(e) => e.target.select()}
                      onBlur={handleTextPageInputBlur}
                      className={`w-11 text-center py-1 px-1 rounded-[2px] border font-semibold text-xs ${
                        isDark
                          ? 'bg-[#1E2024] border-[#3A3E47] text-white'
                          : isSepia
                            ? 'bg-[#F3ECDC] border-[#D8CBB0] text-[#2A2118]'
                            : 'bg-[#F8F8F8] border-[#D8D8D8] text-[#222222]'
                      }`}
                    />
                    <span>
                      {canShowTextTwoPages && textRightPage ? `(${textLeftPage}–${textRightPage})` : ''} /{' '}
                      {pages.length}
                    </span>
                  </form>
                  <button
                    type="button"
                    onClick={handleTextNext}
                    disabled={
                      canShowTextTwoPages ? textLeftPage + 1 >= pages.length : currentPage === pages.length
                    }
                    className="inline-flex items-center justify-center gap-1 px-3 min-h-[42px] sm:min-h-0 sm:py-1.5 border border-current/20 rounded-[2px] disabled:opacity-30 cursor-pointer font-semibold uppercase tracking-[0.06em]"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : item.structuredArticle ? (
              <div className="space-y-8">
                {item.imageUrl && (
                  <figure
                    className={`border rounded-[2px] overflow-hidden ${subtleBorderClass} ${
                      isDark ? 'bg-[#1C1E22]' : isSepia ? 'bg-[#F3ECDC]' : 'bg-[#F8F8F8]'
                    }`}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full max-h-[460px] object-cover block"
                    />
                  </figure>
                )}
                <StructuredArticleViewer
                  article={item.structuredArticle}
                  theme={theme}
                  fontSize={fontSize}
                  englishScale={prefs.englishScale}
                  arabicScale={prefs.arabicScale}
                  lineSpacing={prefs.lineSpacing}
                  expandTarget={structuredExpandTarget}
                  highlights={documentHighlights}
                />
              </div>
            ) : item.type === 'quote' || item.englishText || item.htmlText ? (
              /* Clean Editorial Quote, Poem & Article Layout */
              <div className="space-y-8">
                {/* Manuscript Scan(s) Gallery Frame */}
                {item.scanImages && item.scanImages.length > 0 ? (
                  <div className="space-y-4">
                    {item.scanImages.map((scanUrl, sIdx) => (
                      <figure
                        key={sIdx}
                        className={`p-3 sm:p-5 border rounded-[2px] flex justify-center ${
                          isDark
                            ? 'bg-[#1C1E22] border-[#2E3138]'
                            : isSepia
                              ? 'bg-[#F3ECDC] border-[#E0D5BC]'
                              : 'bg-[#F8F8F8] border-[#E5E5E5]'
                        }`}
                      >
                        <img
                          src={scanUrl}
                          alt={`${item.title} - Scan ${sIdx + 1}`}
                          className="max-h-[680px] w-auto max-w-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </figure>
                    ))}
                  </div>
                ) : (
                  item.imageUrl && (
                    <figure
                      className={`p-3 sm:p-5 border rounded-[2px] flex justify-center ${
                        isDark
                          ? 'bg-[#1C1E22] border-[#2E3138]'
                          : isSepia
                            ? 'bg-[#F3ECDC] border-[#E0D5BC]'
                            : 'bg-[#F8F8F8] border-[#E5E5E5]'
                      }`}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="max-h-[540px] w-auto max-w-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </figure>
                  )
                )}

                {/* Bilingual / Monolingual Text Container */}
                <div
                  className={
                    isSideBySideBilingual
                      ? 'grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start'
                      : 'space-y-8'
                  }
                >
                  {/* Arabic Matn Block */}
                  {item.arabicText && !item.interleaved && showArabicBlock && (
                    <div
                      className={`p-5 sm:p-8 border-y sm:border rounded-[2px] font-arabic ${
                        isSideBySideBilingual ? 'lg:order-2' : ''
                      } ${
                        isDark
                          ? 'bg-[#1C1E22] border-[#2E3138] text-[#F2ECE1]'
                          : isSepia
                            ? 'bg-[#F3ECDC] border-[#E0D5BC] text-[#1F170F]'
                            : 'bg-[#F8F8F8] border-[#E5E5E5] text-[#222222]'
                      }`}
                      style={arabicTypographyStyle}
                      dir="rtl"
                    >
                      {item.arabicText.split(/\n\n+/).map((para, pIdx) => {
                        const isPoemVerse = para.includes('...') || para.includes('…');
                        return (
                          <div
                            key={pIdx}
                            className={`${pIdx > 0 ? 'mt-4 sm:mt-5' : ''} ${
                              isPoemVerse ? 'text-center' : 'text-right'
                            } whitespace-pre-wrap`}
                          >
                            {renderArabicParagraph(para)}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* English Editorial Body */}
                  {showEnglishBlock && (
                    <div
                      className={`mobile-quote-container ${isSideBySideBilingual ? 'lg:order-1' : ''}`}
                      style={englishTypographyStyle}
                    >
                      {item.htmlText ? (
                        <div
                          className="font-serif tracking-normal leading-relaxed [&_*]:!text-[1em] [&_blockquote]:!text-[1.03em] [&_.text-xs]:!text-[0.82em] [&_.text-sm]:!text-[0.92em] [&_sup]:!text-[0.72em]"
                          style={{ fontSize: 'inherit', lineHeight: 'inherit' }}
                          onClick={(e) => {
                            const target = e.target as HTMLElement;
                            const closeBtn = target.closest('[data-fn-action="close"]');
                            if (closeBtn) {
                              const details = document.getElementById(
                                'footnotes-dropdown'
                              ) as HTMLDetailsElement | null;
                              if (details) details.open = false;
                              return;
                            }

                            const openFootnotePopover = (
                              triggerEl: HTMLElement,
                              fnId: string,
                              label: string,
                              htmlContent: string
                            ) => {
                              const rect = triggerEl.getBoundingClientRect();
                              const popoverWidth = Math.min(360, window.innerWidth - 24);
                              const left = Math.max(
                                12,
                                Math.min(
                                  rect.left + rect.width / 2 - popoverWidth / 2,
                                  window.innerWidth - popoverWidth - 12
                                )
                              );
                              const spaceBelow = window.innerHeight - rect.bottom;
                              const placement: 'above' | 'below' =
                                spaceBelow < 220 && rect.top > 220 ? 'above' : 'below';
                              const top = placement === 'below' ? rect.bottom + 8 : rect.top - 8;

                              setActiveHighlightPopover(null);
                              setActiveHtmlFootnote({
                                fnId,
                                label,
                                htmlContent,
                                top,
                                left,
                                placement,
                              });
                            };

                            const fnTrigger = target.closest('[data-fn-target]') as HTMLElement | null;
                            if (fnTrigger) {
                              e.stopPropagation();
                              const fnId = fnTrigger.getAttribute('data-fn-target');
                              if (fnId) {
                                const fnEl = document.getElementById(fnId);
                                if (fnEl) {
                                  const numMatch = fnId.match(/\d+/);
                                  const label = numMatch ? `Footnote ${numMatch[0]}` : 'Footnote';
                                  openFootnotePopover(fnTrigger, fnId, label, fnEl.innerHTML);
                                } else {
                                  handleJumpToHtmlFootnote(fnId);
                                }
                              }
                              return;
                            }

                            // Support inline asterisk translator notes (e.g. * ʿabīr)
                            const supEl = target.closest('sup') as HTMLElement | null;
                            if (supEl && supEl.textContent?.trim() === '*') {
                              const container = e.currentTarget as HTMLElement;
                              const paragraphs = Array.from(container.querySelectorAll('p'));
                              const asteriskNote = paragraphs.find((p) =>
                                (p.textContent || '').trim().startsWith('*')
                              );
                              if (asteriskNote) {
                                e.stopPropagation();
                                if (!asteriskNote.id) {
                                  asteriskNote.id = 'fn-asterisk-note';
                                }
                                openFootnotePopover(
                                  supEl,
                                  asteriskNote.id,
                                  'Translator’s Note',
                                  asteriskNote.innerHTML
                                );
                              }
                            }
                          }}
                          dangerouslySetInnerHTML={{ __html: renderedHtml }}
                        />
                      ) : (
                        item.englishText && (
                          <AnnotatedText
                            text={item.englishText}
                            theme={theme}
                            highlights={documentHighlights}
                            className="font-serif whitespace-pre-wrap tracking-normal"
                          />
                        )
                      )}
                    </div>
                  )}
                </div>

                {/* Secondary Visual Explanations / Diagrams */}
                {item.secondaryImages && item.secondaryImages.length > 0 && (
                  <div className={`space-y-4 pt-6 border-t ${subtleBorderClass}`}>
                    {item.secondaryImages.map((secImg, sIdx) => (
                      <figure
                        key={sIdx}
                        className={`flex flex-col items-center p-4 rounded-[2px] border ${
                          isDark
                            ? 'bg-[#1C1E22] border-[#2E3138]'
                            : isSepia
                              ? 'bg-[#F3ECDC] border-[#E0D5BC]'
                              : 'bg-[#F8F8F8] border-[#E5E5E5]'
                        }`}
                      >
                        <img
                          src={secImg.url}
                          alt={secImg.caption || item.title}
                          className="max-h-[480px] w-auto max-w-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                        {secImg.caption && (
                          <figcaption className={`mt-3 text-center text-xs italic max-w-xl ${mutedTextClass}`}>
                            {toCurlyQuotes(secImg.caption)}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                )}

                {/* Grounded Scholarly Citation Footer */}
                {(item.citation || item.author || (item.translator && item.translator !== 'None')) && (
                  <footer
                    className={`mt-10 pt-6 border-t ${subtleBorderClass} flex flex-col sm:flex-row items-start sm:items-baseline justify-between gap-4 text-xs sm:text-sm`}
                  >
                    {item.citation && (
                      <div>
                        <span
                          className={`font-semibold uppercase tracking-[0.1em] text-[11px] mr-2 ${goldTextClass}`}
                        >
                          Reference:
                        </span>
                        <span className="font-heading italic font-medium">
                          {toCurlyQuotes(item.citation)}
                        </span>
                      </div>
                    )}

                    <div className={`flex items-center gap-4 flex-wrap text-xs ${mutedTextClass}`}>
                      {item.author && (
                        <span>
                          Author:{' '}
                          <strong className={isDark ? 'text-white' : 'text-[#222222]'}>
                            {toCurlyQuotes(item.author)}
                          </strong>
                        </span>
                      )}
                      {item.translator && item.translator !== 'None' && (
                        <span>
                          Translator:{' '}
                          <strong className={isDark ? 'text-white' : 'text-[#222222]'}>
                            {translatorDisplay}
                          </strong>
                        </span>
                      )}
                    </div>
                  </footer>
                )}
              </div>
            ) : (
              <div
                className={`w-full aspect-[16/9] border rounded-[2px] flex flex-col items-center justify-center p-8 ${subtleBorderClass} ${mutedTextClass}`}
              >
                <FileText className="w-12 h-12 mb-3 opacity-40" />
                <p className="font-heading text-lg font-semibold">Document Content</p>
                <p className="text-sm mt-1">Preview is being prepared.</p>
              </div>
            )}

            {/* Continuous Study Track Progression Bar */}
            <ReaderTrackBar
              documentId={item.id}
              trackSlugParam={searchParams.get('track')}
              theme={theme}
            />

            {/* Related Entries & Archive Cross-References */}
            <RelatedEntriesSection item={item} theme={theme} />
          </article>

          {/* Personal Notes Panel (Bottom Sheet on Mobile/Tablet, Sticky Side Panel on Desktop) */}
          {showNotes && !isReadingMode && (
            <div
              className="fixed inset-0 z-50 lg:static lg:inset-auto lg:z-auto flex items-end lg:block bg-black/50 lg:bg-transparent lg:w-[340px] xl:w-[380px] flex-shrink-0"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowNotes(false);
              }}
            >
              <aside
                className={`w-full rounded-t-xl lg:rounded-[2px] border-t lg:border overflow-hidden flex flex-col h-[75dvh] lg:h-[calc(100vh-130px)] lg:sticky lg:top-20 pb-[env(safe-area-inset-bottom)] lg:pb-0 shadow-2xl lg:shadow-none ${
                  isDark
                    ? 'bg-[#16171A] text-[#EAEAEA] border-[#2C2F36]'
                    : isSepia
                      ? 'bg-[#FBF8F1] text-[#2A2118] border-[#DFD4BA]'
                      : 'bg-white text-[#292929] border-[#E5E5E5]'
                }`}
              >
                <div
                  className={`flex justify-center pt-2 pb-1 lg:hidden shrink-0 ${
                    isDark ? 'bg-[#1B1D21]' : isSepia ? 'bg-[#F4ECD8]' : 'bg-[#F8F8F8]'
                  }`}
                  aria-hidden="true"
                >
                  <div
                    className={`w-10 h-1 rounded-full ${
                      isDark ? 'bg-[#3A3E47]' : isSepia ? 'bg-[#D3C6A8]' : 'bg-[#D8D5CE]'
                    }`}
                  />
                </div>
                <div
                  className={`px-4 py-3 border-b flex justify-between items-center shrink-0 ${
                    isDark
                      ? 'bg-[#1B1D21] border-[#2C2F36]'
                      : isSepia
                        ? 'bg-[#F4ECD8] border-[#DFD4BA]'
                        : 'bg-[#F8F8F8] border-[#E5E5E5]'
                  }`}
                >
                  <h3
                    className={`font-heading font-semibold text-sm flex items-center gap-2 ${
                      isDark ? 'text-white' : isSepia ? 'text-[#2A2118]' : 'text-[#222222]'
                    }`}
                  >
                    <PenSquare className={`w-4 h-4 ${goldTextClass}`} />
                    <span>Personal Notes</span>
                  </h3>
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/notes?note=${encodeURIComponent(`doc:${item.id}`)}`}
                      className={`text-xs font-semibold hover:underline ${goldTextClass}`}
                    >
                      Open in Study Desk
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShowNotes(false)}
                      className={`min-w-[36px] min-h-[36px] lg:min-w-0 lg:min-h-0 flex items-center justify-center p-1 cursor-pointer ${mutedTextClass}`}
                      aria-label="Close notes"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 relative min-h-0">
                  <RichTextEditor
                    value={noteContent}
                    onChange={saveNote}
                    theme={theme}
                    lastUpdated={noteLastUpdated}
                    placeholder="Add your personal reflections, definitions, or toggle عربي for Arabic text…"
                    className="absolute inset-0"
                  />
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>

      {isTextReadable && (
        <PassageHighlightToolbar
          containerRef={articleContentRef}
          theme={theme}
          highlights={documentHighlights}
          onSaveHighlight={(payload) => {
            addHighlight({
              documentId: item.id,
              ...payload,
            });
          }}
          onUpdateHighlight={updateHighlight}
          onDeleteHighlight={handleRemoveHighlight}
          onOpenHighlightNote={(hlId, rect) => {
            setActiveHtmlFootnote(null);
            setActiveHighlightPopover({
              highlightId: hlId,
              rect,
              initialEditing: true,
            });
          }}
        />
      )}

      {activeHighlightPopover && activeHighlightObj && (
        <HighlightDetailPopover
          highlight={activeHighlightObj}
          anchorRect={activeHighlightPopover.rect}
          theme={theme}
          initialEditing={activeHighlightPopover.initialEditing}
          onUpdate={updateHighlight}
          onDelete={handleRemoveHighlight}
          onClose={() => setActiveHighlightPopover(null)}
        />
      )}

      {removedHighlightUndo && (
        <div
          role="status"
          className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#222222] text-white border border-[#B2A07A]/50 px-4 py-2.5 rounded-[2px] shadow-xl flex items-center gap-4 text-xs"
        >
          <span>Highlight removed.</span>
          <button
            type="button"
            onClick={() => {
              restoreHighlight(removedHighlightUndo);
              setRemovedHighlightUndo(null);
            }}
            className="inline-flex items-center gap-1 font-semibold text-[#C9B58C] hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setRemovedHighlightUndo(null)}
            aria-label="Dismiss notice"
            className="text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {activeHtmlFootnote && (
        <div
          ref={htmlFootnotePopoverRef}
          role="dialog"
          aria-label={activeHtmlFootnote.label}
          style={{
            top: `${activeHtmlFootnote.top}px`,
            left: `${activeHtmlFootnote.left}px`,
            transform: activeHtmlFootnote.placement === 'above' ? 'translateY(-100%)' : undefined,
          }}
          className={`fixed z-50 w-[min(360px,calc(100vw-24px))] rounded-[2px] border shadow-xl p-4 space-y-3 ${
            isDark
              ? 'bg-[#1D1F25] border-[#393D47] text-[#EAEAEA]'
              : isSepia
                ? 'bg-[#FBF8F1] border-[#D8CBB0] text-[#2A2118]'
                : 'bg-white border-[#D6D6D6] text-[#222222]'
          }`}
        >
          <div className={`flex items-center justify-between gap-2 pb-2 border-b ${subtleBorderClass}`}>
            <span className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${goldTextClass}`}>
              {activeHtmlFootnote.label}
            </span>
            <button
              type="button"
              onClick={() => setActiveHtmlFootnote(null)}
              aria-label="Close footnote"
              className={`p-0.5 cursor-pointer ${mutedTextClass} hover:opacity-100`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div
            className="text-xs sm:text-sm font-serif leading-relaxed max-h-[45vh] overflow-y-auto pr-1 [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: activeHtmlFootnote.htmlContent }}
          />
          <div className={`pt-2 border-t flex items-center justify-between gap-2 ${subtleBorderClass}`}>
            <button
              type="button"
              onClick={() => handleJumpToHtmlFootnote(activeHtmlFootnote.fnId)}
              className={`inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] hover:underline cursor-pointer ${goldTextClass}`}
            >
              <ArrowDown className="w-3 h-3" />
              <span>Jump to footnote</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveHtmlFootnote(null)}
              className={`text-[11px] font-medium cursor-pointer ${mutedTextClass} hover:underline`}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <ReaderFloatingNav
        theme={theme}
        showProgressBar={isTextReadable}
        structuredArticle={item.structuredArticle}
        onJumpToTarget={setStructuredExpandTarget}
        isReadingMode={isReadingMode}
      />

      {canMakeCard && (
        <CollectionCardModal
          item={item}
          isOpen={showCardModal}
          onClose={() => setShowCardModal(false)}
        />
      )}
    </div>
  );
}
