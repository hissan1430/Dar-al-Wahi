import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { ChevronDown, ChevronsUpDown, ChevronsDownUp } from 'lucide-react';
import {
  StructuredArticle,
  ArticleBlock,
  ArticleChapter,
  ArticleSubchapter,
} from '../types/article';
import type { ReaderTheme } from '../pages/Viewer';

interface StructuredArticleViewerProps {
  article: StructuredArticle;
  theme: ReaderTheme;
  fontSize: 'compact' | 'normal' | 'large';
}

interface CitationOrigin {
  anchorId: string;
  chapterId?: string;
  subchapterId?: string;
}

const SUPERSCRIPT_DIGIT_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
};

const SUPERSCRIPT_REGEX = /([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g;

function parseSuperscriptNumber(sup: string): number {
  const digits = Array.from(sup)
    .map((ch) => SUPERSCRIPT_DIGIT_MAP[ch] ?? '')
    .join('');
  return parseInt(digits, 10);
}

/**
 * Collects all text fields in deterministic render order to map each endnote
 * number to its first occurrence anchor ID (for fallback ↩ jumps).
 */
function buildDefaultCitationOrigins(article: StructuredArticle): Record<number, CitationOrigin> {
  const firstOrigins: Record<number, CitationOrigin> = {};
  const scopeCounts: Record<string, Record<number, number>> = {};

  const scanText = (text: string, chapterId?: string, subchapterId?: string) => {
    const scope = subchapterId || 'top';
    if (!scopeCounts[scope]) scopeCounts[scope] = {};
    const counts = scopeCounts[scope];

    const matches = text.matchAll(SUPERSCRIPT_REGEX);
    for (const m of matches) {
      const noteNum = parseSuperscriptNumber(m[1]);
      if (!Number.isFinite(noteNum)) continue;
      const occ = (counts[noteNum] || 0) + 1;
      counts[noteNum] = occ;
      if (!firstOrigins[noteNum]) {
        firstOrigins[noteNum] = {
          anchorId: `cite-${scope}-${noteNum}-${occ}`,
          chapterId,
          subchapterId,
        };
      }
    }
  };

  article.introParagraphs.forEach((p) => scanText(p));

  article.chapters.forEach((ch) => {
    ch.subchapters.forEach((sub) => {
      sub.blocks.forEach((block) => {
        switch (block.type) {
          case 'paragraph':
            scanText(block.text, ch.id, sub.id);
            break;
          case 'scripture':
            scanText(block.translation, ch.id, sub.id);
            break;
          case 'quote':
            block.paragraphs.forEach((p) => scanText(p, ch.id, sub.id));
            break;
          case 'list':
            block.items.forEach((it) => {
              scanText(it.text, ch.id, sub.id);
              it.subItems?.forEach((s) => scanText(s, ch.id, sub.id));
              it.quotes?.forEach((q) => {
                if (q.intro) scanText(q.intro, ch.id, sub.id);
                scanText(q.text, ch.id, sub.id);
              });
            });
            break;
          case 'ordered-narrations':
            block.items.forEach((n) => {
              scanText(n.heading, ch.id, sub.id);
              scanText(n.intro, ch.id, sub.id);
              scanText(n.quote, ch.id, sub.id);
              scanText(n.commentary, ch.id, sub.id);
            });
            break;
          case 'table':
            block.headers.forEach((h) => scanText(h, ch.id, sub.id));
            block.rows.forEach((r) => r.forEach((cell) => scanText(cell, ch.id, sub.id)));
            break;
        }
      });
    });
  });

  article.conclusionParagraphs.forEach((p) => scanText(p));

  return firstOrigins;
}

/**
 * Deterministic recursive-descent inline parser for **bold**, *italic*, nested
 * ***bold-italic*** combinations, and clickable Unicode superscript citations (¹–⁶⁶).
 */
function renderInlineTokens(
  input: string,
  options: {
    interactiveCitations: boolean;
    keyPrefix: string;
    chapterId?: string;
    subchapterId?: string;
    occurrenceTracker?: Record<number, number>;
    highlightedAnchorId: string | null;
    onCitationClick?: (noteNumber: number, origin: CitationOrigin) => void;
    citationBtnClass: string;
    citationActiveClass: string;
    strongTextClass: string;
  }
): React.ReactNode[] {
  const {
    interactiveCitations,
    keyPrefix,
    chapterId,
    subchapterId,
    occurrenceTracker,
    highlightedAnchorId,
    onCitationClick,
    citationBtnClass,
    citationActiveClass,
    strongTextClass,
  } = options;

  let pos = 0;
  let nodeIdx = 0;

  const renderPlainSegment = (segment: string, segKey: string): React.ReactNode => {
    if (!interactiveCitations || !SUPERSCRIPT_REGEX.test(segment)) {
      SUPERSCRIPT_REGEX.lastIndex = 0;
      return <React.Fragment key={segKey}>{segment}</React.Fragment>;
    }
    SUPERSCRIPT_REGEX.lastIndex = 0;

    const parts = segment.split(SUPERSCRIPT_REGEX);
    return (
      <React.Fragment key={segKey}>
        {parts.map((part, idx) => {
          if (!part) return null;
          if (/^[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(part)) {
            const noteNum = parseSuperscriptNumber(part);
            if (!Number.isFinite(noteNum)) return part;
            const scope = subchapterId || 'top';
            const occ = occurrenceTracker
              ? (occurrenceTracker[noteNum] = (occurrenceTracker[noteNum] || 0) + 1)
              : 1;
            const anchorId = `cite-${scope}-${noteNum}-${occ}`;
            const isHighlighted = highlightedAnchorId === anchorId;

            return (
              <button
                key={`${segKey}-sup-${idx}`}
                id={anchorId}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCitationClick?.(noteNum, { anchorId, chapterId, subchapterId });
                }}
                aria-label={`Jump to endnote ${noteNum}`}
                title={`View source [${noteNum}]`}
                className={`inline-flex items-baseline align-baseline px-0.5 mx-[1px] rounded-[2px] font-sans font-semibold text-[0.88em] leading-none transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B2A07A] ${
                  isHighlighted ? citationActiveClass : citationBtnClass
                }`}
              >
                {part}
              </button>
            );
          }
          return <React.Fragment key={`${segKey}-txt-${idx}`}>{part}</React.Fragment>;
        })}
      </React.Fragment>
    );
  };

  const parseUntil = (stopAt: '' | '*' | '**'): React.ReactNode[] => {
    const nodes: React.ReactNode[] = [];
    let buffer = '';

    const flushBuffer = () => {
      if (buffer.length > 0) {
        nodes.push(renderPlainSegment(buffer, `${keyPrefix}-t-${nodeIdx++}`));
        buffer = '';
      }
    };

    while (pos < input.length) {
      const rest = input.slice(pos);

      // Closing delimiter check
      if (stopAt === '*' && rest.startsWith('***')) {
        // Closes the inner italic, leaving ** for the enclosing bold
        flushBuffer();
        pos += 1;
        return nodes;
      }
      if (stopAt === '*' && rest.startsWith('*') && !rest.startsWith('**')) {
        flushBuffer();
        pos += 1;
        return nodes;
      }
      if (stopAt === '**' && rest.startsWith('**') && !rest.startsWith('***')) {
        flushBuffer();
        pos += 2;
        return nodes;
      }

      // Opening bold (** or ***)
      if (stopAt !== '**' && rest.startsWith('**')) {
        // Verify there is a closing ** ahead
        const afterOpen = input.indexOf('**', pos + 2);
        if (afterOpen !== -1) {
          flushBuffer();
          pos += 2;
          const children = parseUntil('**');
          nodes.push(
            <strong key={`${keyPrefix}-b-${nodeIdx++}`} className={`font-bold ${strongTextClass}`}>
              {children}
            </strong>
          );
          continue;
        }
      }

      // Opening italic (*)
      if (stopAt !== '*' && rest.startsWith('*') && !rest.startsWith('**')) {
        const afterOpen = input.indexOf('*', pos + 1);
        if (afterOpen !== -1) {
          flushBuffer();
          pos += 1;
          const children = parseUntil('*');
          nodes.push(
            <em key={`${keyPrefix}-i-${nodeIdx++}`} className="italic">
              {children}
            </em>
          );
          continue;
        }
      }

      buffer += input[pos];
      pos += 1;
    }

    flushBuffer();
    return nodes;
  };

  return parseUntil('');
}

export function StructuredArticleViewer({
  article,
  theme,
  fontSize,
}: StructuredArticleViewerProps) {
  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  // Chapters and subchapters both start strictly collapsed by default (abuiyaad.com style)
  const [openChapters, setOpenChapters] = useState<Set<string>>(() => new Set());
  const [openSubchapters, setOpenSubchapters] = useState<Set<string>>(() => new Set());

  // Track the exact citation clicked for each endnote so ↩ jumps back accurately
  const defaultOrigins = useMemo(() => buildDefaultCitationOrigins(article), [article]);
  const lastOriginRef = useRef<Record<number, CitationOrigin>>({});

  const [highlightedEndnote, setHighlightedEndnote] = useState<number | null>(null);
  const [highlightedAnchorId, setHighlightedAnchorId] = useState<string | null>(null);
  const endnoteTimerRef = useRef<number | null>(null);
  const anchorTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (endnoteTimerRef.current) window.clearTimeout(endnoteTimerRef.current);
      if (anchorTimerRef.current) window.clearTimeout(anchorTimerRef.current);
    };
  }, []);

  const totalSubchapters = useMemo(
    () => article.chapters.reduce((acc, ch) => acc + ch.subchapters.length, 0),
    [article.chapters]
  );

  const allExpanded =
    openChapters.size === article.chapters.length && openSubchapters.size === totalSubchapters;

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenChapters(new Set());
      setOpenSubchapters(new Set());
    } else {
      setOpenChapters(new Set(article.chapters.map((c) => c.id)));
      setOpenSubchapters(
        new Set(article.chapters.flatMap((c) => c.subchapters.map((s) => s.id)))
      );
    }
  };

  const toggleChapter = (chapterId: string) => {
    setOpenChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapterId)) {
        next.delete(chapterId);
      } else {
        next.add(chapterId);
      }
      return next;
    });
  };

  const toggleSubchapter = (subchapterId: string) => {
    setOpenSubchapters((prev) => {
      const next = new Set(prev);
      if (next.has(subchapterId)) {
        next.delete(subchapterId);
      } else {
        next.add(subchapterId);
      }
      return next;
    });
  };

  const handleJumpToEndnote = useCallback((noteNumber: number, origin: CitationOrigin) => {
    lastOriginRef.current[noteNumber] = origin;

    const targetEl = document.getElementById(`endnote-${noteNumber}`);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    setHighlightedEndnote(noteNumber);
    if (endnoteTimerRef.current) window.clearTimeout(endnoteTimerRef.current);
    endnoteTimerRef.current = window.setTimeout(() => {
      setHighlightedEndnote(null);
    }, 2400);
  }, []);

  const handleReturnToCitation = useCallback(
    (noteNumber: number) => {
      const origin = lastOriginRef.current[noteNumber] || defaultOrigins[noteNumber];
      if (!origin) return;

      let needsExpand = false;
      if (origin.chapterId && !openChapters.has(origin.chapterId)) {
        needsExpand = true;
        setOpenChapters((prev) => {
          if (prev.has(origin.chapterId!)) return prev;
          const next = new Set(prev);
          next.add(origin.chapterId!);
          return next;
        });
      }
      if (origin.subchapterId && !openSubchapters.has(origin.subchapterId)) {
        needsExpand = true;
        setOpenSubchapters((prev) => {
          if (prev.has(origin.subchapterId!)) return prev;
          const next = new Set(prev);
          next.add(origin.subchapterId!);
          return next;
        });
      }

      // Allow accordion expansion transition to settle before scrolling to exact citation
      const delay = needsExpand ? 320 : 40;
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const anchorEl = document.getElementById(origin.anchorId);
          if (anchorEl) {
            anchorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setHighlightedAnchorId(origin.anchorId);
            if (anchorTimerRef.current) window.clearTimeout(anchorTimerRef.current);
            anchorTimerRef.current = window.setTimeout(() => {
              setHighlightedAnchorId(null);
            }, 2400);
          }
        }, delay);
      });
    },
    [defaultOrigins, openChapters, openSubchapters]
  );

  // Typography scale matched to Viewer A- / A / A+ control
  const bodySizeStyle = useMemo(
    () => ({
      fontSize:
        fontSize === 'compact' ? '0.98rem' : fontSize === 'large' ? '1.26rem' : '1.1rem',
      lineHeight:
        fontSize === 'compact' ? '1.72' : fontSize === 'large' ? '1.98' : '1.85',
    }),
    [fontSize]
  );

  const arabicSizeStyle = useMemo(
    () => ({
      fontSize:
        fontSize === 'compact' ? '1.35rem' : fontSize === 'large' ? '2.05rem' : '1.68rem',
      lineHeight:
        fontSize === 'compact' ? '2.15' : fontSize === 'large' ? '2.55' : '2.35',
      wordSpacing: '0.04em',
    }),
    [fontSize]
  );

  // Theme-aware archival color tokens
  const borderClass = isDark
    ? 'border-[#2E3138]'
    : isSepia
      ? 'border-[#DFD4BA]'
      : 'border-[#E5E5E5]';
  const surfaceClass = isDark
    ? 'bg-[#1C1E22]'
    : isSepia
      ? 'bg-[#F5EFE0]'
      : 'bg-[#FAFAFA]';
  const elevatedSurfaceClass = isDark
    ? 'bg-[#21242A]'
    : isSepia
      ? 'bg-[#F3ECDC]'
      : 'bg-[#F8F8F8]';
  const headingTextClass = isDark
    ? 'text-white'
    : isSepia
      ? 'text-[#1F170F]'
      : 'text-[#222222]';
  const bodyTextClass = isDark
    ? 'text-[#DFE3EA]'
    : isSepia
      ? 'text-[#2F2419]'
      : 'text-[#2B2B2B]';
  const mutedTextClass = isDark
    ? 'text-[#9DA3B0]'
    : isSepia
      ? 'text-[#6B5A45]'
      : 'text-[#666666]';
  const goldTextClass = isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]';

  const citationBtnClass = isDark
    ? 'text-[#C9B58C] hover:text-white hover:bg-[#C9B58C]/15'
    : isSepia
      ? 'text-[#8E7B55] hover:text-[#1F170F] hover:bg-[#B2A07A]/20'
      : 'text-[#8E7B55] hover:text-[#222222] hover:bg-[#B2A07A]/15';

  const citationActiveClass = isDark
    ? 'bg-[#C9B58C] text-[#16171A] ring-2 ring-[#C9B58C]/40'
    : 'bg-[#B2A07A] text-white ring-2 ring-[#B2A07A]/40';

  const strongTextClass = isDark
    ? 'text-white'
    : isSepia
      ? 'text-[#1A130C]'
      : 'text-[#141414]';

  // Subchapter-scoped occurrence trackers so collapsing/expanding other sections never shifts anchor IDs
  const scopeTrackers: Record<string, Record<number, number>> = {};
  const getScopeTracker = (scope: string) => {
    if (!scopeTrackers[scope]) scopeTrackers[scope] = {};
    return scopeTrackers[scope];
  };

  const renderText = (
    text: string,
    keyPrefix: string,
    chapterId?: string,
    subchapterId?: string,
    interactive = true
  ) =>
    renderInlineTokens(text, {
      interactiveCitations: interactive,
      keyPrefix,
      chapterId,
      subchapterId,
      occurrenceTracker: interactive ? getScopeTracker(subchapterId || 'top') : undefined,
      highlightedAnchorId,
      onCitationClick: handleJumpToEndnote,
      citationBtnClass,
      citationActiveClass,
      strongTextClass,
    });

  const renderBlock = (
    block: ArticleBlock,
    blockIdx: number,
    chapter: ArticleChapter,
    subchapter: ArticleSubchapter
  ) => {
    const keyBase = `${subchapter.id}-blk-${blockIdx}`;

    switch (block.type) {
      case 'paragraph':
        return (
          <p key={keyBase} className={`font-serif ${bodyTextClass}`}>
            {renderText(block.text, keyBase, chapter.id, subchapter.id)}
          </p>
        );

      case 'scripture':
        return (
          <div
            key={keyBase}
            className={`my-5 border rounded-[2px] overflow-hidden ${borderClass} ${elevatedSurfaceClass}`}
          >
            <div
              dir="rtl"
              className={`px-4 py-5 sm:px-7 sm:py-6 font-arabic text-right border-r-2 border-r-[#B2A07A] ${
                isDark ? 'text-[#F4EFE4]' : isSepia ? 'text-[#1F170F]' : 'text-[#1E1E1E]'
              }`}
              style={arabicSizeStyle}
            >
              {block.arabic}
            </div>
            <div
              className={`px-4 py-3.5 sm:px-7 sm:py-4 border-t font-serif ${borderClass} ${
                isDark
                  ? 'bg-[#181A1E] text-[#D7DBE2]'
                  : isSepia
                    ? 'bg-[#FBF8F1] text-[#3A2E22]'
                    : 'bg-white text-[#333333]'
              }`}
            >
              {renderText(block.translation, `${keyBase}-tr`, chapter.id, subchapter.id)}
            </div>
          </div>
        );

      case 'quote':
        return (
          <blockquote
            key={keyBase}
            className={`my-5 border-l-2 border-l-[#B2A07A] pl-4 sm:pl-6 py-3 sm:py-4 pr-3 sm:pr-5 rounded-r-[2px] space-y-3.5 font-serif ${surfaceClass} ${bodyTextClass}`}
          >
            {block.paragraphs.map((para, pIdx) => (
              <p key={`${keyBase}-q-${pIdx}`}>
                {renderText(para, `${keyBase}-q-${pIdx}`, chapter.id, subchapter.id)}
              </p>
            ))}
          </blockquote>
        );

      case 'list':
        return (
          <ul key={keyBase} className="my-4 space-y-3.5 pl-1">
            {block.items.map((listItem, lIdx) => (
              <li key={`${keyBase}-li-${lIdx}`} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[0.62em] w-1.5 h-1.5 rounded-full bg-[#B2A07A] shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-2.5">
                  <div className={`font-serif ${bodyTextClass}`}>
                    {renderText(listItem.text, `${keyBase}-li-${lIdx}`, chapter.id, subchapter.id)}
                  </div>

                  {listItem.subItems && listItem.subItems.length > 0 && (
                    <ul className="space-y-2 pl-3 sm:pl-5 border-l border-[#B2A07A]/35">
                      {listItem.subItems.map((subItem, sIdx) => (
                        <li
                          key={`${keyBase}-li-${lIdx}-sub-${sIdx}`}
                          className={`font-serif text-[0.96em] ${bodyTextClass}`}
                        >
                          {renderText(
                            subItem,
                            `${keyBase}-li-${lIdx}-sub-${sIdx}`,
                            chapter.id,
                            subchapter.id
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {listItem.quotes && listItem.quotes.length > 0 && (
                    <div className="space-y-3 pt-1">
                      {listItem.quotes.map((q, qIdx) => (
                        <div key={`${keyBase}-li-${lIdx}-q-${qIdx}`} className="space-y-2">
                          {q.intro && (
                            <p className={`font-serif ${bodyTextClass}`}>
                              {renderText(
                                q.intro,
                                `${keyBase}-li-${lIdx}-qi-${qIdx}`,
                                chapter.id,
                                subchapter.id
                              )}
                            </p>
                          )}
                          <blockquote
                            className={`border-l-2 border-l-[#B2A07A] pl-4 sm:pl-5 py-2.5 pr-3 rounded-r-[2px] font-serif ${surfaceClass} ${bodyTextClass}`}
                          >
                            {renderText(
                              q.text,
                              `${keyBase}-li-${lIdx}-qt-${qIdx}`,
                              chapter.id,
                              subchapter.id
                            )}
                          </blockquote>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        );

      case 'ordered-narrations':
        return (
          <ol key={keyBase} className="my-5 space-y-5">
            {block.items.map((item) => (
              <li
                key={`${keyBase}-nar-${item.number}`}
                className={`border rounded-[2px] p-4 sm:p-5 space-y-2.5 ${borderClass} ${
                  isDark ? 'bg-[#191B1F]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'
                }`}
              >
                <div className="flex items-baseline gap-2.5">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${goldTextClass}`}
                  >
                    {String(item.number).padStart(2, '0')}.
                  </span>
                  <div className={`font-serif ${headingTextClass}`}>
                    {renderText(
                      item.heading,
                      `${keyBase}-nar-${item.number}-h`,
                      chapter.id,
                      subchapter.id
                    )}
                  </div>
                </div>
                <p className={`font-serif ${bodyTextClass}`}>
                  {renderText(
                    item.intro,
                    `${keyBase}-nar-${item.number}-in`,
                    chapter.id,
                    subchapter.id
                  )}
                </p>
                <blockquote
                  className={`border-l-2 border-l-[#B2A07A] pl-4 py-2.5 pr-3 rounded-r-[2px] font-serif ${surfaceClass} ${bodyTextClass}`}
                >
                  {renderText(
                    item.quote,
                    `${keyBase}-nar-${item.number}-q`,
                    chapter.id,
                    subchapter.id
                  )}
                </blockquote>
                <p className={`font-serif text-[0.96em] ${mutedTextClass}`}>
                  {renderText(
                    item.commentary,
                    `${keyBase}-nar-${item.number}-c`,
                    chapter.id,
                    subchapter.id
                  )}
                </p>
              </li>
            ))}
          </ol>
        );

      case 'table':
        return (
          <div key={keyBase} className="my-6">
            {/* Desktop / Tablet Institutional Table */}
            <div className={`hidden sm:block border rounded-[2px] overflow-hidden ${borderClass}`}>
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className={`border-b ${borderClass} ${elevatedSurfaceClass}`}>
                    {block.headers.map((header, hIdx) => (
                      <th
                        key={`${keyBase}-th-${hIdx}`}
                        className={`w-1/2 px-5 py-3.5 font-heading text-sm font-semibold align-top ${
                          hIdx === 0
                            ? `${headingTextClass} border-r ${borderClass}`
                            : headingTextClass
                        }`}
                      >
                        {renderText(header, `${keyBase}-th-${hIdx}`, chapter.id, subchapter.id)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-[#2E3138]' : isSepia ? 'divide-[#DFD4BA]' : 'divide-[#E5E5E5]'}`}>
                  {block.rows.map((row, rIdx) => (
                    <tr
                      key={`${keyBase}-tr-${rIdx}`}
                      className={
                        rIdx % 2 === 1
                          ? isDark
                            ? 'bg-white/[0.02]'
                            : isSepia
                              ? 'bg-[#F5EFE0]/60'
                              : 'bg-[#FAFAFA]'
                          : ''
                      }
                    >
                      <td
                        className={`px-5 py-3.5 align-top font-serif text-[0.94em] border-r ${borderClass} ${bodyTextClass}`}
                      >
                        {renderText(row[0], `${keyBase}-td-${rIdx}-0`, chapter.id, subchapter.id)}
                      </td>
                      <td
                        className={`px-5 py-3.5 align-top font-serif text-[0.94em] ${bodyTextClass}`}
                      >
                        {renderText(row[1], `${keyBase}-td-${rIdx}-1`, chapter.id, subchapter.id)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Responsive Stacked Comparison Cards */}
            <div className="sm:hidden space-y-3">
              {block.rows.map((row, rIdx) => (
                <div
                  key={`${keyBase}-mob-${rIdx}`}
                  className={`border rounded-[2px] overflow-hidden ${borderClass} ${
                    isDark ? 'bg-[#191B1F]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'
                  }`}
                >
                  <div className={`px-4 py-3 border-b ${borderClass}`}>
                    <div
                      className={`text-[10px] font-semibold uppercase tracking-[0.1em] mb-1 ${goldTextClass}`}
                    >
                      {renderText(block.headers[0], `${keyBase}-mh0-${rIdx}`, chapter.id, subchapter.id, false)}
                    </div>
                    <div className={`font-serif text-[0.95em] ${bodyTextClass}`}>
                      {renderText(row[0], `${keyBase}-m0-${rIdx}`, chapter.id, subchapter.id, false)}
                    </div>
                  </div>
                  <div className={`px-4 py-3 ${surfaceClass}`}>
                    <div
                      className={`text-[10px] font-semibold uppercase tracking-[0.1em] mb-1 ${mutedTextClass}`}
                    >
                      {renderText(block.headers[1], `${keyBase}-mh1-${rIdx}`, chapter.id, subchapter.id, false)}
                    </div>
                    <div className={`font-serif text-[0.95em] ${bodyTextClass}`}>
                      {renderText(row[1], `${keyBase}-m1-${rIdx}`, chapter.id, subchapter.id, false)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* Always-Visible Opening Overview */}
      <section aria-label="Introduction" className="space-y-5" style={bodySizeStyle}>
        {article.introParagraphs.map((para, idx) => (
          <p key={`intro-${idx}`} className={`font-serif ${bodyTextClass}`}>
            {renderText(para, `intro-${idx}`)}
          </p>
        ))}
      </section>

      {/* Expand All / Collapse All Control Bar Directly Above Chapter I */}
      <div
        className={`pt-6 border-t flex flex-wrap items-center justify-between gap-3 ${borderClass}`}
      >
        <div className="space-y-0.5">
          <div className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${goldTextClass}`}>
            Structured Contents
          </div>
          <p className={`text-xs ${mutedTextClass}`}>
            {article.chapters.length} Chapters &middot; {totalSubchapters} Sections &middot; Select a
            chapter to reveal its sections
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAll}
          className={`inline-flex items-center gap-2 px-3.5 min-h-[40px] py-1.5 rounded-[2px] border text-xs font-semibold uppercase tracking-[0.07em] transition-colors cursor-pointer touch-manipulation ${
            isDark
              ? 'border-[#333740] bg-[#1C1E22] text-[#E6E8EE] hover:border-[#C9B58C] hover:text-white'
              : isSepia
                ? 'border-[#D9CCB0] bg-[#F3ECDC] text-[#2A2118] hover:border-[#8E7B55]'
                : 'border-[#DCDCDC] bg-[#F8F8F8] text-[#222222] hover:border-[#222222] hover:bg-white'
          }`}
        >
          {allExpanded ? (
            <>
              <ChevronsDownUp className="w-3.5 h-3.5 text-[#8E7B55]" />
              <span>Collapse All</span>
            </>
          ) : (
            <>
              <ChevronsUpDown className="w-3.5 h-3.5 text-[#8E7B55]" />
              <span>Expand All</span>
            </>
          )}
        </button>
      </div>

      {/* Nested Collapsible Chapters (I–V) & Subchapters (1.1–5.4) */}
      <section aria-label="Article Chapters" className="space-y-3">
        {article.chapters.map((chapter) => {
          const isChapterOpen = openChapters.has(chapter.id);

          return (
            <div
              key={chapter.id}
              className={`border rounded-[2px] transition-colors ${borderClass} ${
                isDark ? 'bg-[#1A1C20]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'
              }`}
            >
              {/* Main Chapter Header Bar */}
              <button
                type="button"
                aria-expanded={isChapterOpen}
                aria-controls={`${chapter.id}-panel`}
                onClick={() => toggleChapter(chapter.id)}
                className={`w-full text-left px-4 py-4 sm:px-6 sm:py-4.5 min-h-[56px] flex items-center justify-between gap-4 border-b transition-colors duration-200 cursor-pointer touch-manipulation ${
                  isChapterOpen
                    ? isDark
                      ? 'bg-[#21242A] border-[#2E3138]'
                      : isSepia
                        ? 'bg-[#F3ECDC] border-[#DFD4BA]'
                        : 'bg-[#F8F8F8] border-[#E5E5E5]'
                    : isDark
                      ? 'border-transparent hover:bg-[#21242A]/70'
                      : isSepia
                        ? 'border-transparent hover:bg-[#F5EFE0]'
                        : 'border-transparent hover:bg-[#FAFAFA]'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${goldTextClass}`}
                    >
                      {chapter.roman}
                    </span>
                    <span className={`text-[11px] ${mutedTextClass}`}>
                      &middot; {chapter.subchapters.length}{' '}
                      {chapter.subchapters.length === 1 ? 'section' : 'sections'}
                    </span>
                  </div>
                  <h2
                    className={`font-heading text-base sm:text-[19px] font-semibold leading-snug ${headingTextClass}`}
                  >
                    {renderText(chapter.title, `${chapter.id}-title`, chapter.id, undefined, false)}
                  </h2>
                </div>

                <span
                  aria-hidden="true"
                  className={`w-8 h-8 rounded-[2px] border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                    isChapterOpen
                      ? isDark
                        ? 'border-[#C9B58C] text-[#C9B58C] bg-[#C9B58C]/10'
                        : 'border-[#8E7B55] text-[#8E7B55] bg-[#B2A07A]/10'
                      : `${borderClass} ${mutedTextClass}`
                  }`}
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isChapterOpen ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>

              {/* Animated Nested Subchapters Container */}
              <div
                id={`${chapter.id}-panel`}
                aria-hidden={!isChapterOpen}
                className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isChapterOpen
                    ? 'grid-rows-[1fr] opacity-100 visible'
                    : 'grid-rows-[0fr] opacity-0 invisible'
                }`}
              >
                <div className="overflow-hidden min-h-0">
                  <div
                    className={`p-3 sm:p-4 space-y-2.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isChapterOpen ? 'translate-y-0' : '-translate-y-1.5'
                    }`}
                  >
                    {chapter.subchapters.map((subchapter) => {
                      const isSubOpen = openSubchapters.has(subchapter.id);

                      return (
                        <div
                          key={subchapter.id}
                          className={`border rounded-[2px] overflow-hidden transition-colors duration-200 ${borderClass} ${
                            isSubOpen ? 'border-l-2 border-l-[#B2A07A]' : ''
                          }`}
                        >
                          <button
                            type="button"
                            tabIndex={isChapterOpen ? 0 : -1}
                            aria-expanded={isSubOpen}
                            aria-controls={`${subchapter.id}-content`}
                            onClick={() => toggleSubchapter(subchapter.id)}
                            className={`w-full text-left px-3.5 py-3 sm:px-5 sm:py-3.5 min-h-[48px] flex items-center justify-between gap-3 border-b transition-colors duration-200 cursor-pointer touch-manipulation ${
                              isSubOpen
                                ? isDark
                                  ? 'bg-[#22252C] border-[#2E3138]'
                                  : isSepia
                                    ? 'bg-[#F5EFE0] border-[#DFD4BA]'
                                    : 'bg-[#FAFAFA] border-[#E5E5E5]'
                                : isDark
                                  ? 'bg-[#17191D] border-transparent hover:bg-[#1F2228]'
                                  : isSepia
                                    ? 'bg-[#FDFBF6] border-transparent hover:bg-[#F5EFE0]/70'
                                    : 'bg-white border-transparent hover:bg-[#FAFAFA]'
                            }`}
                          >
                            <div className="flex items-baseline gap-2.5 min-w-0">
                              <span
                                className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${goldTextClass}`}
                              >
                                {subchapter.number}
                              </span>
                              <h3
                                className={`font-heading text-[15px] sm:text-[17px] font-semibold leading-snug ${headingTextClass}`}
                              >
                                {renderText(
                                  subchapter.title,
                                  `${subchapter.id}-title`,
                                  chapter.id,
                                  subchapter.id,
                                  false
                                )}
                              </h3>
                            </div>

                            <span
                              aria-hidden="true"
                              className={`relative w-5 h-5 flex items-center justify-center shrink-0 transition-colors duration-200 ${
                                isSubOpen ? goldTextClass : mutedTextClass
                              }`}
                            >
                              <span className="block w-3 h-[1.5px] bg-current rounded-full" />
                              <span
                                className={`absolute block w-[1.5px] h-3 bg-current rounded-full transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                  isSubOpen ? 'rotate-90 scale-y-0 opacity-0' : 'rotate-0 scale-y-100 opacity-100'
                                }`}
                              />
                            </span>
                          </button>

                          {/* Animated Subchapter Content Container */}
                          <div
                            id={`${subchapter.id}-content`}
                            aria-hidden={!isSubOpen}
                            className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                              isSubOpen
                                ? 'grid-rows-[1fr] opacity-100 visible'
                                : 'grid-rows-[0fr] opacity-0 invisible'
                            }`}
                          >
                            <div className="overflow-hidden min-h-0">
                              <div
                                className={`px-4 py-5 sm:px-7 sm:py-6 space-y-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                                  isSubOpen ? 'translate-y-0' : '-translate-y-1.5'
                                } ${
                                  isDark ? 'bg-[#16171A]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'
                                }`}
                                style={bodySizeStyle}
                              >
                                {subchapter.blocks.map((block, bIdx) =>
                                  renderBlock(block, bIdx, chapter, subchapter)
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Always-Visible Concluding Remarks & Colophon */}
      <section
        aria-label="Conclusion"
        className={`pt-8 border-t space-y-5 ${borderClass}`}
        style={bodySizeStyle}
      >
        <div className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${goldTextClass}`}>
          Conclusion
        </div>

        {article.conclusionParagraphs.map((para, idx) => (
          <p key={`conclusion-${idx}`} className={`font-serif ${bodyTextClass}`}>
            {renderText(para, `conclusion-${idx}`)}
          </p>
        ))}

        {/* Author & Date Attribution Block */}
        <div
          className={`mt-6 p-4 sm:p-5 border-l-2 border-l-[#B2A07A] border rounded-[2px] text-sm space-y-1 ${borderClass} ${elevatedSurfaceClass}`}
        >
          <p className={headingTextClass}>
            <span className="font-semibold">Authored by:</span> {article.author}
          </p>
          <p className={mutedTextClass}>
            <span className={`font-semibold ${headingTextClass}`}>Date:</span>{' '}
            {article.colophonDate}
          </p>
        </div>
      </section>

      {/* Always-Expanded Endnotes & Sources */}
      <section
        id="endnotes-sources"
        aria-label="Endnotes and Sources"
        className={`pt-8 border-t ${borderClass}`}
      >
        <div className="mb-5">
          <div className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${goldTextClass}`}>
            References &amp; Documentation
          </div>
          <h2 className={`font-heading text-xl sm:text-2xl font-semibold mt-1 ${headingTextClass}`}>
            Endnotes &amp; Sources
          </h2>
        </div>

        <ol className="space-y-2">
          {article.endnotes.map((note) => {
            const isHighlighted = highlightedEndnote === note.number;
            return (
              <li
                key={note.number}
                id={`endnote-${note.number}`}
                className={`scroll-mt-24 flex items-start gap-3 px-3 py-2 rounded-[2px] text-sm leading-relaxed transition-colors duration-300 ${
                  isHighlighted
                    ? isDark
                      ? 'bg-[#C9B58C]/20 ring-1 ring-[#C9B58C]/60'
                      : 'bg-[#B2A07A]/20 ring-1 ring-[#B2A07A]/60'
                    : isDark
                      ? 'hover:bg-white/[0.03]'
                      : isSepia
                        ? 'hover:bg-[#F3ECDC]/70'
                        : 'hover:bg-[#FAFAFA]'
                }`}
              >
                <span
                  className={`font-mono text-xs font-semibold tabular-nums w-7 pt-0.5 shrink-0 ${goldTextClass}`}
                >
                  {note.number}.
                </span>
                <div className={`flex-1 min-w-0 font-serif ${bodyTextClass}`}>
                  {renderText(note.text, `endnote-${note.number}`, undefined, undefined, false)}
                </div>
                <button
                  type="button"
                  onClick={() => handleReturnToCitation(note.number)}
                  title={`Return to citation ${note.number} in text`}
                  aria-label={`Return to citation ${note.number} in text`}
                  className={`inline-flex items-center justify-center min-w-[28px] min-h-[28px] px-1.5 rounded-[2px] text-sm font-medium leading-none shrink-0 transition-colors cursor-pointer touch-manipulation ${
                    isDark
                      ? 'text-[#C9B58C]/85 hover:text-white hover:bg-white/10'
                      : 'text-[#8E7B55] hover:text-[#222222] hover:bg-black/5'
                  }`}
                >
                  <span aria-hidden="true">↩</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
