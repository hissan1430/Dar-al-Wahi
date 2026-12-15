import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Download,
  AlertCircle,
  FileText,
  Loader2,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Columns2,
  Bookmark,
  BookmarkPlus,
  Check,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { getPdfJs } from '../utils/pdfjs';
import { usePdfBookmarks } from '../hooks/usePdfBookmarks';

interface PdfCanvasViewerProps {
  documentId?: string;
  pdfUrl: string;
  title: string;
  downloadFilename?: string;
  theme?: 'cream' | 'sepia' | 'light' | 'dark';
  initialPage?: number;
  onPageChange?: (page: number, totalPages: number) => void;
  isTwoPageView?: boolean;
  onTwoPageViewChange?: (isTwoPage: boolean) => void;
}

export function PdfCanvasViewer({
  documentId,
  pdfUrl,
  title,
  downloadFilename,
  theme = 'light',
  initialPage,
  onPageChange,
  isTwoPageView: externalTwoPageView,
  onTwoPageViewChange,
}: PdfCanvasViewerProps) {
  const isSepia = theme === 'sepia' || theme === 'cream';
  const isDark = theme === 'dark';

  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(initialPage || 1);
  const [pageInputValue, setPageInputValue] = useState<string>(String(initialPage || 1));
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(800);
  const [zoomMultiplier, setZoomMultiplier] = useState<number>(1);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [isImmersive, setIsImmersive] = useState<boolean>(false);

  const {
    pdfBookmarks,
    upsertPdfBookmark,
    updatePdfBookmarkLabel,
    deletePdfBookmark,
  } = usePdfBookmarks(documentId);
  const [showBookmarkComposer, setShowBookmarkComposer] = useState(false);
  const [showBookmarksDrawer, setShowBookmarksDrawer] = useState(false);
  const [bookmarkLabelDraft, setBookmarkLabelDraft] = useState('');
  const [editingBookmarkId, setEditingBookmarkId] = useState<string | null>(null);
  const [editingBookmarkDraft, setEditingBookmarkDraft] = useState('');

  const [flipState, setFlipState] = useState<{
    direction: 'forward' | 'backward';
    fromLeft: number;
    fromRight: number | null;
    toLeft: number;
    toRight: number | null;
  } | null>(null);
  const [pageSnapshots, setPageSnapshots] = useState<Map<number, string>>(new Map());

  const handlePageRendered = useCallback((pageNum: number, dataUrl: string) => {
    setPageSnapshots((prev) => {
      if (prev.get(pageNum) === dataUrl) return prev;
      const next = new Map(prev);
      next.set(pageNum, dataUrl);
      return next;
    });
  }, []);

  const [internalTwoPageView, setInternalTwoPageView] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dar_alwahi_pdf_two_page') === 'true';
    } catch {
      return false;
    }
  });

  const isTwoPageView = externalTwoPageView !== undefined ? externalTwoPageView : internalTwoPageView;

  const handleToggleTwoPage = (enabled: boolean) => {
    setInternalTwoPageView(enabled);
    try {
      localStorage.setItem('dar_alwahi_pdf_two_page', String(enabled));
    } catch {
      // ignore
    }
    if (onTwoPageViewChange) {
      onTwoPageViewChange(enabled);
    }
  };

  useEffect(() => {
    if (isImmersive) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isImmersive]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setContainerWidth(w);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;
    setLoading(true);
    setError(null);

    const loadDoc = async () => {
      try {
        const pdfjsLib = await getPdfJs();
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        const doc = await loadingTask.promise;
        if (!isCancelled) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          const startPage = initialPage && initialPage >= 1 ? Math.min(initialPage, doc.numPages) : 1;
          setCurrentPage(startPage);
          setPageInputValue(String(startPage));
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Error loading PDF via pdfjs:', err);
        if (!isCancelled) {
          setError(err?.message || 'Failed to load PDF document.');
          setLoading(false);
        }
      }
    };

    loadDoc();
    return () => {
      isCancelled = true;
    };
  }, [pdfUrl]);

  useEffect(() => {
    if (initialPage && initialPage >= 1 && numPages > 0) {
      const bounded = Math.min(initialPage, numPages);
      setCurrentPage(bounded);
      setPageInputValue(String(bounded));
    }
  }, [initialPage, numPages]);

  useEffect(() => {
    if (numPages > 0 && onPageChange) {
      onPageChange(currentPage, numPages);
    }
    setPageInputValue(String(currentPage));
  }, [currentPage, numPages, onPageChange]);

  const isNarrowScreen = containerWidth < 640;
  const canShowTwoPages = isTwoPageView && numPages >= 2 && !isNarrowScreen;
  const leftPage = canShowTwoPages
    ? currentPage % 2 === 1
      ? currentPage
      : Math.max(1, currentPage - 1)
    : currentPage;
  const rightPage = canShowTwoPages ? (leftPage + 1 <= numPages ? leftPage + 1 : null) : null;

  const spreadPadding = isNarrowScreen ? 12 : 24;
  const spineWidth = isNarrowScreen ? 8 : 16;
  const spreadBorder = 4;
  const availableSpreadWidth = Math.max(280, containerWidth - (isNarrowScreen ? 8 : 20));

  const baseSingleWidth = Math.min(
    Math.max(260, containerWidth - (isNarrowScreen ? 4 : 28)),
    840
  );
  const singlePageTargetWidth = Math.round(baseSingleWidth * zoomMultiplier);

  const targetSpreadWidth = Math.min(
    Math.round(1400 * zoomMultiplier),
    Math.max(availableSpreadWidth, Math.round(availableSpreadWidth * zoomMultiplier))
  );
  const twoPageSingleWidth = Math.max(
    140,
    Math.floor((targetSpreadWidth - spreadPadding - spineWidth - spreadBorder) / 2)
  );
  const actualSpreadWidth = twoPageSingleWidth * 2 + spineWidth + spreadPadding + spreadBorder;

  const fileName = downloadFilename || `${title.replace(/\s+/g, '_')}.pdf`;

  const handleZoomIn = () => setZoomMultiplier((prev) => Math.min(prev + 0.15, 1.8));
  const handleZoomOut = () => setZoomMultiplier((prev) => Math.max(prev - 0.15, 0.7));
  const handleZoomReset = () => setZoomMultiplier(1);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handlePrev = useCallback(() => {
    if (loading || flipState) return;
    if (canShowTwoPages) {
      if (leftPage > 1) {
        const prevLeft = Math.max(1, leftPage - 2);
        const prevRight = prevLeft + 1 <= numPages ? prevLeft + 1 : null;
        setFlipState({
          direction: 'backward',
          fromLeft: leftPage,
          fromRight: rightPage,
          toLeft: prevLeft,
          toRight: prevRight,
        });
        setTimeout(() => {
          setCurrentPage(prevLeft);
          setFlipState(null);
        }, 520);
      }
    } else {
      setCurrentPage((prev) => Math.max(prev - 1, 1));
    }
  }, [loading, flipState, canShowTwoPages, leftPage, rightPage, numPages]);

  const handleNext = useCallback(() => {
    if (loading || flipState) return;
    if (canShowTwoPages) {
      if (leftPage + 2 <= numPages) {
        const nextLeft = leftPage + 2;
        const nextRight = nextLeft + 1 <= numPages ? nextLeft + 1 : null;
        setFlipState({
          direction: 'forward',
          fromLeft: leftPage,
          fromRight: rightPage,
          toLeft: nextLeft,
          toRight: nextRight,
        });
        setTimeout(() => {
          setCurrentPage(nextLeft);
          setFlipState(null);
        }, 520);
      }
    } else {
      setCurrentPage((prev) => Math.min(prev + 1, numPages));
    }
  }, [loading, flipState, canShowTwoPages, leftPage, rightPage, numPages]);

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setPageInputValue(val);

    if (timerRef.current) clearTimeout(timerRef.current);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= numPages) {
      timerRef.current = setTimeout(() => {
        setCurrentPage(parsed);
      }, 600);
    }
  };

  const handlePageInputSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    const parsed = parseInt(pageInputValue, 10);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= numPages) {
      setCurrentPage(parsed);
    } else {
      setPageInputValue(String(currentPage));
    }
  };

  const handlePageInputBlur = () => {
    handlePageInputSubmit();
  };

  let toolbarClass = 'bg-white border-[#E5E5E5]';
  let textClass = 'text-[#222222]';
  let iconBtnClass = 'hover:bg-[#F2F2F2] text-[#555555] hover:text-[#222222]';
  let secondaryBg = 'bg-[#F8F8F8] border-[#E5E5E5]';
  let progressBg = 'bg-[#EEEEEE]';

  if (isDark) {
    toolbarClass = 'bg-[#1E2024] border-[#2E3138]';
    textClass = 'text-[#EAEAEA]';
    iconBtnClass = 'hover:bg-white/10 text-[#B0B5BF] hover:text-white';
    secondaryBg = 'bg-[#16171A] border-[#2E3138]';
    progressBg = 'bg-white/10';
  } else if (isSepia) {
    toolbarClass = 'bg-[#FBF8F1] border-[#DFD4BA]';
    textClass = 'text-[#2A2118]';
    iconBtnClass = 'hover:bg-[#EFE6D2] text-[#6B5A45] hover:text-[#2A2118]';
    secondaryBg = 'bg-[#F3ECDC] border-[#DFD4BA]';
    progressBg = 'bg-[#DFD4BA]/60';
  }

  let wrapperClass = 'w-full flex flex-col items-center';
  if (isImmersive) {
    if (isDark) {
      wrapperClass =
        'fixed inset-0 z-50 overflow-y-auto overflow-x-hidden flex flex-col items-center p-3 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-[#16171A]';
    } else if (isSepia) {
      wrapperClass =
        'fixed inset-0 z-50 overflow-y-auto overflow-x-hidden flex flex-col items-center p-3 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-[#F3ECDC]';
    } else {
      wrapperClass =
        'fixed inset-0 z-50 overflow-y-auto overflow-x-hidden flex flex-col items-center p-3 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-[#F8F8F8]';
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape') {
        setIsImmersive(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev]);

  const effectivePageForProgress = canShowTwoPages ? Math.min(numPages, rightPage || leftPage) : currentPage;
  const activeBookmarkPage = canShowTwoPages ? leftPage : currentPage;
  const currentPageBookmark = documentId
    ? pdfBookmarks.find((b) => b.page === activeBookmarkPage)
    : undefined;

  const openBookmarkComposer = () => {
    setBookmarkLabelDraft(currentPageBookmark?.label || '');
    setShowBookmarkComposer((prev) => !prev);
  };

  const handleSavePageBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentId) return;
    upsertPdfBookmark(documentId, activeBookmarkPage, bookmarkLabelDraft);
    setShowBookmarkComposer(false);
  };

  const handleJumpToPdfBookmark = (targetPage: number) => {
    const bounded = Math.max(1, Math.min(targetPage, numPages || targetPage));
    setCurrentPage(bounded);
    setPageInputValue(String(bounded));
    setShowBookmarksDrawer(false);
  };

  return (
    <div ref={containerRef} className={wrapperClass}>
      {/* Reader Toolbar */}
      <div
        className={`relative overflow-hidden w-full ${
          canShowTwoPages ? 'max-w-7xl' : 'max-w-4xl'
        } flex flex-wrap justify-between items-center px-3 sm:px-4 py-2.5 rounded-[2px] mb-6 gap-2 sm:gap-3 border ${toolbarClass}`}
      >
        {/* Reading Progress Rule */}
        <div className={`absolute bottom-0 left-0 w-full h-[2px] ${progressBg}`}>
          <div
            className="h-full bg-[#B2A07A] transition-all duration-300 ease-out"
            style={{ width: `${numPages > 0 ? (effectivePageForProgress / numPages) * 100 : 0}%` }}
          />
        </div>

        {/* Left: Pagination */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrev}
            disabled={(canShowTwoPages ? leftPage <= 1 : currentPage <= 1) || loading}
            className={`min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 rounded-[2px] disabled:opacity-35 transition-colors cursor-pointer ${iconBtnClass}`}
            title="Previous Page (Left Arrow)"
            aria-label="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {loading ? (
            <span className={`font-medium text-xs px-2 ${textClass}`}>Loading...</span>
          ) : (
            <form
              onSubmit={handlePageInputSubmit}
              className="flex items-center gap-1.5 text-xs font-medium tabular-nums"
            >
              <span className={`hidden sm:inline ${textClass} opacity-65`}>
                {canShowTwoPages ? 'Pages' : 'Page'}
              </span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                enterKeyHint="go"
                aria-label="Go to page number"
                title="Type a page number to jump directly"
                value={pageInputValue}
                onChange={handlePageInputChange}
                onFocus={(e) => e.target.select()}
                onBlur={handlePageInputBlur}
                className={`w-11 text-center py-1 px-1 rounded-[2px] border font-semibold text-xs tabular-nums focus:outline-none ${
                  isDark
                    ? 'bg-[#16171A] border-[#3A3E47] text-white focus:border-[#C9B58C]'
                    : isSepia
                      ? 'bg-[#F3ECDC] border-[#D8CBB0] text-[#2A2118] focus:border-[#8E7B55]'
                      : 'bg-[#F8F8F8] border-[#D8D8D8] text-[#222222] focus:border-[#222222]'
                }`}
              />
              <span className={`${textClass} opacity-65`}>
                {canShowTwoPages && rightPage ? `(${leftPage}–${rightPage})` : ''} / {numPages}
              </span>
            </form>
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={(canShowTwoPages ? leftPage + 1 >= numPages : currentPage >= numPages) || loading}
            className={`min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 rounded-[2px] disabled:opacity-35 transition-colors cursor-pointer ${iconBtnClass}`}
            title="Next Page (Right Arrow)"
            aria-label="Next Page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Center: 1-Page / 2-Page Toggle */}
        <div className="hidden sm:flex items-center">
          <div className={`flex items-center rounded-[2px] border overflow-hidden ${secondaryBg}`}>
            <button
              type="button"
              onClick={() => handleToggleTwoPage(false)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                !isTwoPageView
                  ? isDark
                    ? 'bg-[#C9B58C] text-[#16171A]'
                    : 'bg-[#222222] text-white'
                  : `${textClass} opacity-70 hover:opacity-100`
              }`}
              title="Single Page View"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>1-Page</span>
            </button>
            <button
              type="button"
              onClick={() => handleToggleTwoPage(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                isTwoPageView
                  ? isDark
                    ? 'bg-[#C9B58C] text-[#16171A]'
                    : 'bg-[#222222] text-white'
                  : `${textClass} opacity-70 hover:opacity-100`
              }`}
              title="2-Page Spread"
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>2-Pages</span>
            </button>
          </div>
        </div>

        {/* Right: Page Bookmark, Fullscreen, Zoom, Download */}
        <div className="flex items-center gap-1.5">
          {documentId && !loading && (
            <>
              <button
                type="button"
                onClick={openBookmarkComposer}
                className={`min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs font-semibold rounded-[2px] border transition-colors cursor-pointer whitespace-nowrap ${
                  currentPageBookmark
                    ? isDark
                      ? 'bg-[#C9B58C]/15 border-[#C9B58C] text-[#C9B58C]'
                      : 'bg-[#FAF5E9] border-[#B2A07A] text-[#6D5A36]'
                    : `${secondaryBg} ${textClass} hover:border-[#8E7B55]`
                }`}
                title={
                  currentPageBookmark
                    ? `Edit bookmark on page ${activeBookmarkPage}`
                    : `Bookmark page ${activeBookmarkPage} with a label`
                }
                aria-label={
                  currentPageBookmark
                    ? `Edit bookmark on page ${activeBookmarkPage}`
                    : `Bookmark page ${activeBookmarkPage}`
                }
              >
                {currentPageBookmark ? (
                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <BookmarkPlus className="w-3.5 h-3.5" />
                )}
                <span className="hidden md:inline">
                  {currentPageBookmark ? 'Marked' : 'Mark Page'}
                </span>
              </button>

              {pdfBookmarks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowBookmarksDrawer((prev) => !prev)}
                  className={`min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold rounded-[2px] border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                    showBookmarksDrawer
                      ? isDark
                        ? 'bg-[#C9B58C] text-[#16171A] border-[#C9B58C]'
                        : 'bg-[#222222] text-white border-[#222222]'
                      : `${secondaryBg} ${textClass} hover:border-[#8E7B55]`
                  }`}
                  title="View bookmarked pages in this PDF"
                >
                  <span>Pages ({pdfBookmarks.length})</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setIsImmersive(!isImmersive)}
            className={`min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 justify-center p-1.5 rounded-[2px] transition-colors cursor-pointer flex items-center gap-1.5 ${
              isImmersive
                ? 'bg-[#222222] text-white px-2.5 py-1 text-xs font-semibold'
                : iconBtnClass
            }`}
            title={isImmersive ? 'Exit Fullscreen (Esc)' : 'Fullscreen Reader'}
            aria-label={isImmersive ? 'Exit Fullscreen' : 'Fullscreen Reader'}
          >
            {isImmersive ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            {isImmersive && <span className="hidden sm:inline">Exit</span>}
          </button>

          <div className={`flex items-center rounded-[2px] border ${secondaryBg}`}>
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoomMultiplier <= 0.7}
              className={`min-w-[34px] min-h-[34px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 disabled:opacity-35 transition-colors cursor-pointer ${iconBtnClass}`}
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleZoomReset}
              className={`px-1.5 sm:px-2 py-0.5 text-xs font-medium tabular-nums cursor-pointer ${textClass}`}
              title="Reset zoom"
            >
              {Math.round(zoomMultiplier * 100)}%
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoomMultiplier >= 1.8}
              className={`min-w-[34px] min-h-[34px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 disabled:opacity-35 transition-colors cursor-pointer ${iconBtnClass}`}
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <a
            href={pdfUrl}
            download={fileName}
            className={`inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 text-xs font-semibold uppercase tracking-[0.06em] px-2.5 sm:px-3 py-1.5 rounded-[2px] transition-colors ${
              isDark
                ? 'bg-[#C9B58C] text-[#16171A] hover:bg-[#D8C7A4]'
                : 'bg-[#222222] text-white hover:bg-[#333333]'
            }`}
            title="Download PDF file"
            aria-label="Download PDF file"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PDF</span>
          </a>
        </div>
      </div>

      {/* Inline Page Bookmark Composer */}
      {documentId && showBookmarkComposer && (
        <form
          onSubmit={handleSavePageBookmark}
          className={`w-full ${
            canShowTwoPages ? 'max-w-7xl' : 'max-w-4xl'
          } mb-4 p-3.5 sm:p-4 border rounded-[2px] flex flex-col sm:flex-row sm:items-center gap-3 ${toolbarClass}`}
        >
          <div className="flex items-center gap-2 shrink-0">
            <Bookmark className="w-4 h-4 text-[#8E7B55] fill-current" />
            <span className={`text-xs font-semibold uppercase tracking-[0.08em] tabular-nums ${textClass}`}>
              Page {activeBookmarkPage}
            </span>
          </div>
          <input
            type="text"
            value={bookmarkLabelDraft}
            onChange={(e) => setBookmarkLabelDraft(e.target.value)}
            placeholder="Optional label (e.g., Chapter on Ikhlāṣ, key chain of narration…)"
            maxLength={140}
            autoFocus
            className={`flex-1 min-w-0 px-3 py-1.5 text-xs sm:text-sm rounded-[2px] border focus:outline-none ${
              isDark
                ? 'bg-[#16171A] border-[#3A3E47] text-white placeholder-[#888E9B] focus:border-[#C9B58C]'
                : isSepia
                  ? 'bg-[#FBF8F1] border-[#D8CBB0] text-[#2A2118] placeholder-[#8A7760] focus:border-[#8E7B55]'
                  : 'bg-white border-[#D8D8D8] text-[#222222] placeholder-[#888888] focus:border-[#222222]'
            }`}
          />
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              className={`px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.07em] rounded-[2px] cursor-pointer ${
                isDark
                  ? 'bg-[#C9B58C] text-[#16171A] hover:bg-[#D8C7A4]'
                  : 'bg-[#222222] text-white hover:bg-[#333333]'
              }`}
            >
              {currentPageBookmark ? 'Update' : 'Save Mark'}
            </button>
            {currentPageBookmark && (
              <button
                type="button"
                onClick={() => {
                  deletePdfBookmark(currentPageBookmark.id);
                  setShowBookmarkComposer(false);
                }}
                className="px-2.5 py-1.5 text-xs font-medium text-red-700 dark:text-red-400 hover:underline cursor-pointer"
              >
                Remove
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowBookmarkComposer(false)}
              className={`p-1.5 rounded-[2px] cursor-pointer ${iconBtnClass}`}
              aria-label="Close page bookmark form"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      )}

      {/* Saved Pages Drawer for This PDF */}
      {documentId && showBookmarksDrawer && pdfBookmarks.length > 0 && (
        <div
          className={`w-full ${
            canShowTwoPages ? 'max-w-7xl' : 'max-w-4xl'
          } mb-5 border rounded-[2px] overflow-hidden ${toolbarClass}`}
        >
          <div className="px-4 py-2.5 border-b border-current/10 flex items-center justify-between gap-2">
            <span className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]'}`}>
              Bookmarked Pages in This Treatise ({pdfBookmarks.length})
            </span>
            <button
              type="button"
              onClick={() => setShowBookmarksDrawer(false)}
              className={`p-1 cursor-pointer ${iconBtnClass}`}
              aria-label="Close bookmarked pages"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-current/10">
            {pdfBookmarks.map((bm) => {
              const isEditing = editingBookmarkId === bm.id;
              const isCurrent = bm.page === activeBookmarkPage;
              return (
                <div
                  key={bm.id}
                  className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 ${
                    isCurrent
                      ? isDark
                        ? 'bg-[#C9B58C]/10'
                        : 'bg-[#FAF5E9]'
                      : ''
                  }`}
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        updatePdfBookmarkLabel(bm.id, editingBookmarkDraft);
                        setEditingBookmarkId(null);
                      }}
                      className="flex-1 flex items-center gap-2 min-w-0"
                    >
                      <span className="font-mono text-xs font-semibold tabular-nums shrink-0 text-[#8E7B55]">
                        p. {bm.page}
                      </span>
                      <input
                        type="text"
                        value={editingBookmarkDraft}
                        onChange={(e) => setEditingBookmarkDraft(e.target.value)}
                        maxLength={140}
                        autoFocus
                        className={`flex-1 min-w-0 px-2.5 py-1 text-xs rounded-[2px] border focus:outline-none ${
                          isDark
                            ? 'bg-[#16171A] border-[#3A3E47] text-white'
                            : 'bg-white border-[#CCCCCC] text-[#222222]'
                        }`}
                      />
                      <button
                        type="submit"
                        className="p-1 text-[#8E7B55] hover:opacity-80 cursor-pointer"
                        aria-label="Save page label"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingBookmarkId(null)}
                        className={`p-1 cursor-pointer ${iconBtnClass}`}
                        aria-label="Cancel edit"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleJumpToPdfBookmark(bm.page)}
                        className="flex-1 min-w-0 flex items-baseline gap-2.5 text-left cursor-pointer group"
                      >
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#8E7B55] shrink-0">
                          p. {bm.page}
                        </span>
                        <span className={`text-xs sm:text-sm truncate group-hover:underline ${textClass}`}>
                          {bm.label || `Bookmarked page ${bm.page}`}
                        </span>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBookmarkId(bm.id);
                            setEditingBookmarkDraft(bm.label);
                          }}
                          className={`p-1.5 rounded-[2px] cursor-pointer ${iconBtnClass}`}
                          title="Edit label"
                          aria-label={`Edit label for page ${bm.page}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePdfBookmark(bm.id)}
                          className="p-1.5 rounded-[2px] text-red-700/80 dark:text-red-400/80 hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                          title="Remove page bookmark"
                          aria-label={`Remove bookmark on page ${bm.page}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {loading && (
        <div className="py-24 flex flex-col items-center justify-center space-y-3 opacity-70">
          <Loader2 className="w-7 h-7 animate-spin text-[#8E7B55]" />
          <p className="text-sm font-medium">Rendering PDF document...</p>
        </div>
      )}

      {error && (
        <div className="w-full max-w-xl bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] p-6 text-center my-8">
          <AlertCircle className="w-7 h-7 text-[#8E7B55] mx-auto mb-2" />
          <h3 className="font-heading font-semibold text-[#222222] mb-1">Could not render PDF preview</h3>
          <p className="text-sm text-[#666666] mb-4">{error}</p>
          <a
            href={pdfUrl}
            download={fileName}
            className="inline-flex items-center gap-2 text-white bg-[#222222] hover:bg-[#333333] px-4 py-2 rounded-[2px] text-xs font-semibold uppercase tracking-[0.06em] transition-colors"
          >
            <Download className="w-4 h-4 text-[#B2A07A]" />
            <span>Download file directly</span>
          </a>
        </div>
      )}

      {!loading && !error && pdfDoc && (
        <div className="w-full flex flex-col items-center space-y-6 relative min-h-[600px]">
          {canShowTwoPages ? (
            <div className="book-perspective w-full flex flex-col items-center select-none overflow-x-auto pb-2">
              <div
                key={`spread-${leftPage}`}
                className="book-spread relative flex justify-center items-stretch rounded-[2px] shadow-lg p-1.5 sm:p-3 transition-all duration-300 border"
                style={{
                  backgroundColor: isDark ? '#121316' : isSepia ? '#EFE6D2' : '#ECECEC',
                  borderColor: isDark ? '#2E3138' : isSepia ? '#DFD4BA' : '#DCDCDC',
                  width: `${actualSpreadWidth}px`,
                  maxWidth: '100%',
                }}
              >
                {/* Left Page */}
                <div
                  onClick={handlePrev}
                  className={`relative flex flex-col items-center overflow-hidden cursor-pointer border-r ${
                    isDark
                      ? 'bg-[#1E2024] border-[#2E3138]'
                      : isSepia
                        ? 'bg-[#FBF8F1] border-[#DFD4BA]'
                        : 'bg-white border-[#E5E5E5]'
                  }`}
                  style={{ width: `${twoPageSingleWidth}px`, flexShrink: 0 }}
                  title="Click left page to go to previous spread"
                >
                  <PdfPageCanvas
                    key={`left-${flipState ? (flipState.direction === 'forward' ? flipState.fromLeft : flipState.toLeft) : leftPage}`}
                    pdfDoc={pdfDoc}
                    pageNum={
                      flipState
                        ? flipState.direction === 'forward'
                          ? flipState.fromLeft
                          : flipState.toLeft
                        : leftPage
                    }
                    containerWidth={twoPageSingleWidth}
                    theme={theme}
                    onRendered={handlePageRendered}
                  />
                  {flipState?.direction === 'forward' && (
                    <div className="absolute inset-0 bg-black/30 pointer-events-none animate-page-shadow" />
                  )}
                </div>

                {/* Spine */}
                <div
                  className="relative z-20 self-stretch bg-gradient-to-r from-black/20 via-black/5 to-black/20 flex-shrink-0"
                  style={{ width: `${spineWidth}px` }}
                />

                {/* Right Page */}
                <div
                  onClick={() => rightPage && handleNext()}
                  className={`relative flex flex-col items-center overflow-hidden border-l ${
                    (flipState ? flipState.toRight || flipState.fromRight : rightPage) ? 'cursor-pointer' : ''
                  } ${
                    isDark
                      ? 'bg-[#1E2024] border-[#2E3138]'
                      : isSepia
                        ? 'bg-[#FBF8F1] border-[#DFD4BA]'
                        : 'bg-white border-[#E5E5E5]'
                  }`}
                  style={{ width: `${twoPageSingleWidth}px`, flexShrink: 0 }}
                  title={(flipState ? flipState.toRight : rightPage) ? 'Click right page for next spread' : undefined}
                >
                  {(() => {
                    const displayRightPage = flipState
                      ? flipState.direction === 'forward'
                        ? flipState.toRight
                        : flipState.fromRight
                      : rightPage;
                    return displayRightPage ? (
                      <>
                        <PdfPageCanvas
                          key={`right-${displayRightPage}`}
                          pdfDoc={pdfDoc}
                          pageNum={displayRightPage}
                          containerWidth={twoPageSingleWidth}
                          theme={theme}
                          onRendered={handlePageRendered}
                        />
                        {flipState?.direction === 'backward' && (
                          <div className="absolute inset-0 bg-black/30 pointer-events-none animate-page-shadow" />
                        )}
                      </>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-xs opacity-50 italic min-h-[320px]">
                        <p className="font-heading text-sm font-semibold mb-1">End of document</p>
                        <p>Page {flipState?.fromLeft || leftPage} is the final page</p>
                      </div>
                    );
                  })()}
                </div>

                {/* Forward 3D Flipping Leaf */}
                {flipState?.direction === 'forward' && flipState.fromRight && (
                  <div
                    className="absolute z-30 book-page-leaf animate-page-flip-forward pointer-events-none"
                    style={{
                      top: isNarrowScreen ? '6px' : '12px',
                      bottom: isNarrowScreen ? '6px' : '12px',
                      left: `calc(50% + ${spineWidth / 2}px)`,
                      width: `${twoPageSingleWidth}px`,
                      transformOrigin: 'left center',
                    }}
                  >
                    <div
                      className={`book-page-face absolute inset-0 flex flex-col items-center overflow-hidden border-l shadow-2xl ${
                        isDark ? 'bg-[#1E2024] border-[#2E3138]' : isSepia ? 'bg-[#FBF8F1] border-[#DFD4BA]' : 'bg-white border-[#E5E5E5]'
                      }`}
                    >
                      {pageSnapshots.get(flipState.fromRight) ? (
                        <img
                          src={pageSnapshots.get(flipState.fromRight)}
                          alt={`Page ${flipState.fromRight}`}
                          className="w-full h-auto block select-none pointer-events-none"
                          style={{ width: `${twoPageSingleWidth}px` }}
                        />
                      ) : (
                        <PdfPageCanvas
                          pdfDoc={pdfDoc}
                          pageNum={flipState.fromRight}
                          containerWidth={twoPageSingleWidth}
                          theme={theme}
                        />
                      )}
                      <div className="absolute inset-0 bg-linear-to-r from-black/25 via-transparent to-black/10 pointer-events-none" />
                    </div>
                    <div
                      className={`book-page-face absolute inset-0 [transform:rotateY(180deg)] flex flex-col items-center overflow-hidden border-r shadow-2xl ${
                        isDark ? 'bg-[#1E2024] border-[#2E3138]' : isSepia ? 'bg-[#FBF8F1] border-[#DFD4BA]' : 'bg-white border-[#E5E5E5]'
                      }`}
                    >
                      {pageSnapshots.get(flipState.toLeft) ? (
                        <img
                          src={pageSnapshots.get(flipState.toLeft)}
                          alt={`Page ${flipState.toLeft}`}
                          className="w-full h-auto block select-none pointer-events-none"
                          style={{ width: `${twoPageSingleWidth}px` }}
                        />
                      ) : (
                        <PdfPageCanvas
                          pdfDoc={pdfDoc}
                          pageNum={flipState.toLeft}
                          containerWidth={twoPageSingleWidth}
                          theme={theme}
                        />
                      )}
                      <div className="absolute inset-0 bg-linear-to-l from-black/25 via-transparent to-black/10 pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* Backward 3D Flipping Leaf */}
                {flipState?.direction === 'backward' && (
                  <div
                    className="absolute z-30 book-page-leaf animate-page-flip-backward pointer-events-none"
                    style={{
                      top: isNarrowScreen ? '6px' : '12px',
                      bottom: isNarrowScreen ? '6px' : '12px',
                      right: `calc(50% + ${spineWidth / 2}px)`,
                      width: `${twoPageSingleWidth}px`,
                      transformOrigin: 'right center',
                    }}
                  >
                    <div
                      className={`book-page-face absolute inset-0 flex flex-col items-center overflow-hidden border-r shadow-2xl ${
                        isDark ? 'bg-[#1E2024] border-[#2E3138]' : isSepia ? 'bg-[#FBF8F1] border-[#DFD4BA]' : 'bg-white border-[#E5E5E5]'
                      }`}
                    >
                      {pageSnapshots.get(flipState.fromLeft) ? (
                        <img
                          src={pageSnapshots.get(flipState.fromLeft)}
                          alt={`Page ${flipState.fromLeft}`}
                          className="w-full h-auto block select-none pointer-events-none"
                          style={{ width: `${twoPageSingleWidth}px` }}
                        />
                      ) : (
                        <PdfPageCanvas
                          pdfDoc={pdfDoc}
                          pageNum={flipState.fromLeft}
                          containerWidth={twoPageSingleWidth}
                          theme={theme}
                        />
                      )}
                      <div className="absolute inset-0 bg-linear-to-l from-black/25 via-transparent to-black/10 pointer-events-none" />
                    </div>
                    <div
                      className={`book-page-face absolute inset-0 [transform:rotateY(180deg)] flex flex-col items-center overflow-hidden border-l shadow-2xl ${
                        isDark ? 'bg-[#1E2024] border-[#2E3138]' : isSepia ? 'bg-[#FBF8F1] border-[#DFD4BA]' : 'bg-white border-[#E5E5E5]'
                      }`}
                    >
                      {flipState.toRight && pageSnapshots.get(flipState.toRight) ? (
                        <img
                          src={pageSnapshots.get(flipState.toRight)}
                          alt={`Page ${flipState.toRight}`}
                          className="w-full h-auto block select-none pointer-events-none"
                          style={{ width: `${twoPageSingleWidth}px` }}
                        />
                      ) : flipState.toRight ? (
                        <PdfPageCanvas
                          pdfDoc={pdfDoc}
                          pageNum={flipState.toRight}
                          containerWidth={twoPageSingleWidth}
                          theme={theme}
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-linear-to-r from-black/25 via-transparent to-black/10 pointer-events-none" />
                    </div>
                  </div>
                )}
              </div>

              <p className="mt-3 text-xs opacity-60">
                Click either page or use &larr; / &rarr; keys to turn pages
              </p>
            </div>
          ) : (
            <div
              className="w-full overflow-x-auto flex flex-col items-center"
              onTouchStart={(e) => {
                if (e.touches.length === 1 && zoomMultiplier <= 1.05) {
                  touchStartRef.current = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY,
                  };
                } else {
                  touchStartRef.current = null;
                }
              }}
              onTouchEnd={(e) => {
                const start = touchStartRef.current;
                touchStartRef.current = null;
                if (!start || e.changedTouches.length !== 1 || zoomMultiplier > 1.05) return;
                const dx = e.changedTouches[0].clientX - start.x;
                const dy = e.changedTouches[0].clientY - start.y;
                if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                  if (dx < 0) {
                    handleNext();
                  } else {
                    handlePrev();
                  }
                }
              }}
            >
              <div
                className={`border shadow-sm shrink-0 ${
                  isDark ? 'border-[#2E3138]' : isSepia ? 'border-[#DFD4BA]' : 'border-[#E5E5E5]'
                }`}
              >
                <PdfPageCanvas
                  key={`single-${currentPage}`}
                  pdfDoc={pdfDoc}
                  pageNum={currentPage}
                  containerWidth={singlePageTargetWidth}
                  theme={theme}
                  onRendered={handlePageRendered}
                />
              </div>
              {numPages > 1 && (
                <p className="mt-2.5 text-[11.5px] opacity-55 sm:hidden">
                  Swipe left or right to turn pages
                </p>
              )}
            </div>
          )}

          {/* Bottom Pagination Controls */}
          <div className="flex items-center justify-between w-full max-w-2xl mt-4 sm:mt-6 gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={canShowTwoPages ? leftPage <= 1 : currentPage <= 1}
              className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 min-h-[44px] sm:min-h-0 sm:py-2 border rounded-[2px] disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-semibold text-xs uppercase tracking-[0.06em] cursor-pointer ${toolbarClass} ${iconBtnClass}`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous</span>
              <span className="sm:hidden">Prev</span>
            </button>

            <form
              onSubmit={handlePageInputSubmit}
              className="flex items-center gap-1.5 text-xs font-semibold tabular-nums"
            >
              <span className={`hidden sm:inline ${textClass} opacity-65`}>
                {canShowTwoPages ? 'Pages' : 'Page'}
              </span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                enterKeyHint="go"
                aria-label="Jump to page"
                title="Type a page number to jump directly"
                value={pageInputValue}
                onChange={handlePageInputChange}
                onFocus={(e) => e.target.select()}
                onBlur={handlePageInputBlur}
                className={`w-12 text-center py-1.5 sm:py-1 px-1.5 rounded-[2px] border font-semibold text-xs tabular-nums focus:outline-none ${
                  isDark
                    ? 'bg-[#1E2024] border-[#3A3E47] text-white focus:border-[#C9B58C]'
                    : isSepia
                      ? 'bg-[#FBF8F1] border-[#D8CBB0] text-[#2A2118] focus:border-[#8E7B55]'
                      : 'bg-white border-[#D8D8D8] text-[#222222] focus:border-[#222222]'
                }`}
              />
              <span className={`${textClass} opacity-65`}>
                {canShowTwoPages && rightPage ? `(${leftPage}–${rightPage})` : ''} / {numPages}
              </span>
            </form>

            <button
              type="button"
              onClick={handleNext}
              disabled={canShowTwoPages ? leftPage + 1 >= numPages : currentPage >= numPages}
              className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 min-h-[44px] sm:min-h-0 sm:py-2 border rounded-[2px] disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-semibold text-xs uppercase tracking-[0.06em] cursor-pointer ${toolbarClass} ${iconBtnClass}`}
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface PdfPageCanvasProps {
  key?: React.Key;
  pdfDoc: any;
  pageNum: number;
  containerWidth: number;
  theme?: 'cream' | 'sepia' | 'light' | 'dark';
  onRendered?: (pageNum: number, dataUrl: string) => void;
}

function PdfPageCanvas({
  pdfDoc,
  pageNum,
  containerWidth,
  theme = 'light',
  onRendered,
}: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRendered, setIsRendered] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<number>(1.414);

  useEffect(() => {
    let renderTask: any = null;
    let isCancelled = false;
    setIsRendered(false);

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNum);
        if (isCancelled) return;

        const unscaledViewport = page.getViewport({ scale: 1 });
        const ratio = unscaledViewport.height / unscaledViewport.width;
        setAspectRatio(ratio);

        if (!canvasRef.current) return;

        const scale = containerWidth / unscaledViewport.width;
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        const outputScale = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;

        renderTask = page.render({
          canvasContext: context,
          viewport,
          transform: transform || undefined,
        });

        await renderTask.promise;
        if (!isCancelled) {
          setIsRendered(true);
          if (canvasRef.current && onRendered) {
            try {
              const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.82);
              onRendered(pageNum, dataUrl);
            } catch {
              // ignore
            }
          }
        }
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error(`Error rendering page ${pageNum}:`, err);
        }
      }
    };

    renderPage();

    return () => {
      isCancelled = true;
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNum, containerWidth]);

  let filterStyle = 'none';
  if (theme === 'dark') {
    filterStyle = 'invert(0.9) hue-rotate(180deg) brightness(0.95) contrast(1.08)';
  } else if (theme === 'sepia' || theme === 'cream') {
    filterStyle = 'sepia(0.18) contrast(1.02) brightness(0.98)';
  }

  return (
    <div
      className="relative flex justify-center items-center overflow-hidden"
      style={{
        width: `${containerWidth}px`,
        minHeight: `${Math.round(containerWidth * aspectRatio)}px`,
      }}
    >
      {!isRendered && (
        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 bg-[#F8F8F8]/80 z-10">
          <Loader2 className="w-5 h-5 animate-spin text-[#8E7B55]" />
          <span className="text-xs text-[#666666] font-medium tabular-nums">Page {pageNum}</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="transition-opacity duration-200 block select-none pointer-events-none"
        style={{
          filter: filterStyle,
          opacity: isRendered ? 1 : 0,
        }}
      />
    </div>
  );
}
