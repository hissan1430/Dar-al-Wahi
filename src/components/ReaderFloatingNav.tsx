import React, { useEffect, useState, useRef } from 'react';
import { ArrowUp, List, X, ChevronRight, BookOpen } from 'lucide-react';
import type { ReaderTheme } from '../pages/Viewer';
import type { StructuredArticle } from '../types/article';
import type { StructuredExpandTarget } from './StructuredArticleViewer';
import { toCurlyQuotes } from '../utils/typography';

interface ReaderFloatingNavProps {
  theme: ReaderTheme;
  showProgressBar: boolean;
  structuredArticle?: StructuredArticle;
  onJumpToTarget?: (target: StructuredExpandTarget) => void;
  isReadingMode?: boolean;
}

export function ReaderFloatingNav({
  theme,
  showProgressBar,
  structuredArticle,
  onJumpToTarget,
  isReadingMode = false,
}: ReaderFloatingNavProps) {
  const [progress, setProgress] = useState(0);
  const [showFloatingControls, setShowFloatingControls] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const rafRef = useRef<number | null>(null);

  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  useEffect(() => {
    const updateScrollState = () => {
      rafRef.current = null;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const nextProgress = docHeight > 80 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(nextProgress);
      setShowFloatingControls(scrollTop > 320);
    };

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const sections = structuredArticle?.sections ?? [];
  const chapters = structuredArticle?.chapters ?? [];
  const endnotes = structuredArticle?.endnotes ?? [];
  const hasStructuredToc = Boolean(
    structuredArticle && (sections.length > 0 || chapters.length > 0)
  );

  const scrollToTop = () => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTarget = (partial: Omit<StructuredExpandTarget, 'triggerKey'>) => {
    setDrawerOpen(false);
    onJumpToTarget?.({
      ...partial,
      scrollToTarget: true,
      triggerKey: Date.now(),
    });
  };

  const surfaceClass = isDark
    ? 'bg-[#1D1F25] border-[#333742] text-[#EAEAEA]'
    : isSepia
      ? 'bg-[#FBF8F1] border-[#D8CBB0] text-[#2A2118]'
      : 'bg-white border-[#D6D6D6] text-[#222222]';

  const subtleBorderClass = isDark
    ? 'border-[#2E3138]'
    : isSepia
      ? 'border-[#DFD4BA]'
      : 'border-[#E5E5E5]';

  const mutedTextClass = isDark
    ? 'text-[#9CA3AF]'
    : isSepia
      ? 'text-[#6E5C45]'
      : 'text-[#666666]';

  const goldTextClass = isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]';

  const buttonHoverClass = isDark
    ? 'hover:bg-[#262932] hover:text-white'
    : isSepia
      ? 'hover:bg-[#F3ECDC] hover:text-[#2A2118]'
      : 'hover:bg-[#F5F5F5] hover:text-[#222222]';

  return (
    <>
      {/* Thin Archival Reading Progress Bar (compositor-only scaleX) */}
      {showProgressBar && (
        <div
          aria-hidden="true"
          className={`fixed top-0 left-0 right-0 z-40 h-[2.5px] pointer-events-none print:hidden ${
            isDark ? 'bg-white/5' : isSepia ? 'bg-[#D8CBB0]/40' : 'bg-black/[0.05]'
          }`}
        >
          <div
            className="h-full w-full origin-left bg-[#B2A07A] will-change-transform transition-transform duration-100 ease-out"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      )}

      {/* Discreet Floating Contents & Back-to-Top Controls */}
      {showFloatingControls && !isReadingMode && (
        <div
          className="fixed bottom-[72px] md:bottom-6 right-4 z-30 flex items-center gap-1.5 print:hidden"
          role="navigation"
          aria-label="Reading navigation"
        >
          {hasStructuredToc && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open article contents"
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-[2px] border shadow-md text-[11px] font-semibold uppercase tracking-[0.09em] transition-colors cursor-pointer touch-manipulation ${surfaceClass} ${buttonHoverClass}`}
            >
              <List className={`w-3.5 h-3.5 ${goldTextClass}`} />
              <span>Contents</span>
            </button>
          )}

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            title="Back to top"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-[2px] border shadow-md transition-colors cursor-pointer touch-manipulation ${surfaceClass} ${buttonHoverClass}`}
          >
            <ArrowUp className={`w-4 h-4 ${goldTextClass}`} />
          </button>
        </div>
      )}

      {/* Structured Article Jump-to-Section Sheet / Drawer */}
      {drawerOpen && hasStructuredToc && structuredArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-6 print:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Article table of contents"
            className={`w-full sm:max-w-lg max-h-[80dvh] rounded-t-lg sm:rounded-[2px] border-t sm:border shadow-2xl flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0 ${surfaceClass}`}
          >
            {/* Mobile Drag Indicator */}
            <div className="flex justify-center pt-2 pb-1 sm:hidden shrink-0" aria-hidden="true">
              <div
                className={`w-10 h-1 rounded-full ${
                  isDark ? 'bg-[#3A3E47]' : isSepia ? 'bg-[#D3C6A8]' : 'bg-[#D8D5CE]'
                }`}
              />
            </div>

            {/* Header */}
            <div
              className={`px-4 py-3 border-b flex items-center justify-between gap-3 shrink-0 ${subtleBorderClass}`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className={`w-4 h-4 shrink-0 ${goldTextClass}`} />
                <div className="min-w-0">
                  <div
                    className={`text-[10.5px] font-semibold uppercase tracking-[0.13em] ${goldTextClass}`}
                  >
                    Jump to Section
                  </div>
                  <p className="text-xs font-heading font-semibold truncate">
                    {toCurlyQuotes(structuredArticle.title.replace(/\*+/g, ''))}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close contents"
                className={`p-1.5 rounded-[2px] transition-colors cursor-pointer ${mutedTextClass} ${buttonHoverClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Outline */}
            <div className="overflow-y-auto px-3 py-3 space-y-1">
              <button
                type="button"
                onClick={scrollToTop}
                className={`w-full text-left px-3 py-2.5 rounded-[2px] flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[0.09em] transition-colors cursor-pointer ${mutedTextClass} ${buttonHoverClass}`}
              >
                <span>Top &amp; Introduction</span>
                <ArrowUp className="w-3.5 h-3.5 opacity-60" />
              </button>

              {sections.length > 0 && chapters.length === 0 ? (
                <div className="space-y-1 pt-1">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => handleSelectTarget({ sectionId: section.id })}
                      className={`w-full text-left px-3 py-2.5 rounded-[2px] flex items-start justify-between gap-3 transition-colors cursor-pointer ${buttonHoverClass}`}
                    >
                      <div className="min-w-0">
                        <div
                          className={`text-[10.5px] font-semibold uppercase tracking-[0.12em] ${goldTextClass}`}
                        >
                          Section {section.roman}
                          {section.subtitle ? ` · ${section.subtitle}` : ''}
                        </div>
                        <div className="font-heading text-sm font-semibold leading-snug mt-0.5">
                          {toCurlyQuotes(section.title.replace(/\*+/g, ''))}
                        </div>
                      </div>
                      <ChevronRight className={`w-4 h-4 shrink-0 mt-1 ${mutedTextClass}`} />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  {chapters.map((chapter) => (
                    <div
                      key={chapter.id}
                      className={`border rounded-[2px] overflow-hidden ${subtleBorderClass}`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectTarget({ chapterId: chapter.id })}
                        className={`w-full text-left px-3 py-2.5 flex items-start justify-between gap-2 transition-colors cursor-pointer ${buttonHoverClass}`}
                      >
                        <div className="min-w-0">
                          <span
                            className={`text-[10.5px] font-semibold uppercase tracking-[0.12em] ${goldTextClass}`}
                          >
                            {chapter.roman}
                          </span>
                          <div className="font-heading text-sm font-semibold leading-snug mt-0.5">
                            {toCurlyQuotes(chapter.title.replace(/\*+/g, ''))}
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 shrink-0 mt-1 ${mutedTextClass}`} />
                      </button>

                      {chapter.subchapters.length > 0 && (
                        <div className={`border-t divide-y ${subtleBorderClass}`}>
                          {chapter.subchapters.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() =>
                                handleSelectTarget({
                                  chapterId: chapter.id,
                                  subchapterId: sub.id,
                                })
                              }
                              className={`w-full text-left pl-5 pr-3 py-2 flex items-baseline gap-2 text-xs transition-colors cursor-pointer ${buttonHoverClass}`}
                            >
                              <span
                                className={`font-mono text-[11px] font-semibold tabular-nums shrink-0 ${goldTextClass}`}
                              >
                                {sub.number}
                              </span>
                              <span className="font-heading leading-snug">
                                {toCurlyQuotes(sub.title.replace(/\*+/g, ''))}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {structuredArticle.conclusionParagraphs.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleSelectTarget({ conclusion: true })}
                  className={`w-full text-left px-3 py-2.5 rounded-[2px] flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[0.09em] transition-colors cursor-pointer ${mutedTextClass} ${buttonHoverClass}`}
                >
                  <span>{structuredArticle.conclusionHeading || 'Conclusion'}</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                </button>
              )}

              {endnotes.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleSelectTarget({ endnotes: true })}
                  className={`w-full text-left px-3 py-2.5 rounded-[2px] flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[0.09em] transition-colors cursor-pointer ${mutedTextClass} ${buttonHoverClass}`}
                >
                  <span className="tabular-nums">Endnotes &amp; Sources ({endnotes.length})</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
