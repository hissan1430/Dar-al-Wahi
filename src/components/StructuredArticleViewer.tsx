import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { ChevronDown, ChevronsUpDown, ChevronsDownUp, X, ArrowDown } from 'lucide-react';
import {
  StructuredArticle,
  ArticleBlock,
  ArticleWideTableBlock,
} from '../types/article';
import type { ReaderTheme } from '../pages/Viewer';
import type { LineSpacingOption, TextScaleOption } from '../hooks/useReaderPreferences';
import { getArabicTypographyStyle, getEnglishTypographyStyle } from '../hooks/useReaderPreferences';
import type { PassageHighlight } from '../hooks/useHighlights';
import { buildHighlightCharMask, findHighlightRangesInText } from '../utils/highlightText';

export interface StructuredExpandTarget {
  sectionId?: string;
  chapterId?: string;
  subchapterId?: string;
  conclusion?: boolean;
  endnotes?: boolean;
  scrollToTarget?: boolean;
  triggerKey: number;
}

interface StructuredArticleViewerProps {
  article: StructuredArticle;
  theme: ReaderTheme;
  fontSize: 'compact' | 'normal' | 'large';
  englishScale?: TextScaleOption;
  arabicScale?: TextScaleOption;
  lineSpacing?: LineSpacingOption;
  expandTarget?: StructuredExpandTarget | null;
  highlights?: PassageHighlight[];
}

interface CitationOrigin {
  anchorId: string;
  chapterId?: string;
  subchapterId?: string;
  sectionId?: string;
}

interface ActiveFootnotePopover {
  noteNumber: number;
  origin: CitationOrigin;
  top: number;
  left: number;
  placement: 'above' | 'below';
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

// Matches inline Arabic quotations («...») or Arabic script runs without touching trailing Latin punctuation or (ﷺ)
const INLINE_ARABIC_REGEX =
  /(«[^»]*[\u0600-\u06FF][^»]*»|[\u0600-\u06FF][\u0600-\u06FF\s\u064B-\u065F\u0670\u06D6-\u06ED،؛؟:!]*[\u0600-\u06FF\u064B-\u065F\u0670!؟]|[\u0600-\u06FF]+)/g;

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

  const scanText = (
    text: string,
    chapterId?: string,
    subchapterId?: string,
    sectionId?: string
  ) => {
    const scope = subchapterId || sectionId || 'top';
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
          sectionId,
        };
      }
    }
  };

  const scanBlock = (
    block: ArticleBlock,
    chapterId?: string,
    subchapterId?: string,
    sectionId?: string
  ) => {
    switch (block.type) {
      case 'paragraph':
      case 'subheading':
        scanText(block.text, chapterId, subchapterId, sectionId);
        break;
      case 'scripture':
        scanText(block.translation, chapterId, subchapterId, sectionId);
        break;
      case 'quote':
        block.paragraphs.forEach((p) => scanText(p, chapterId, subchapterId, sectionId));
        break;
      case 'list':
        block.items.forEach((it) => {
          scanText(it.text, chapterId, subchapterId, sectionId);
          it.subItems?.forEach((s) => scanText(s, chapterId, subchapterId, sectionId));
          it.orderedSubItems?.forEach((s) => scanText(s.text, chapterId, subchapterId, sectionId));
          it.quotes?.forEach((q) => {
            if (q.intro) scanText(q.intro, chapterId, subchapterId, sectionId);
            scanText(q.text, chapterId, subchapterId, sectionId);
          });
          if (it.scripture) {
            scanText(it.scripture.translation, chapterId, subchapterId, sectionId);
          }
          it.paragraphs?.forEach((p) => scanText(p, chapterId, subchapterId, sectionId));
        });
        break;
      case 'ordered-list':
        block.items.forEach((it) => {
          if (it.title) scanText(it.title, chapterId, subchapterId, sectionId);
          if (it.text) scanText(it.text, chapterId, subchapterId, sectionId);
          it.subItems?.forEach((s) => scanText(s, chapterId, subchapterId, sectionId));
          if (it.scripture) {
            scanText(it.scripture.translation, chapterId, subchapterId, sectionId);
          }
          it.paragraphs?.forEach((p) => scanText(p, chapterId, subchapterId, sectionId));
        });
        break;
      case 'ordered-narrations':
        block.items.forEach((n) => {
          scanText(n.heading, chapterId, subchapterId, sectionId);
          scanText(n.intro, chapterId, subchapterId, sectionId);
          scanText(n.quote, chapterId, subchapterId, sectionId);
          scanText(n.commentary, chapterId, subchapterId, sectionId);
        });
        break;
      case 'table':
      case 'wide-table':
        block.headers.forEach((h) => scanText(h, chapterId, subchapterId, sectionId));
        block.rows.forEach((r) =>
          r.forEach((cell) => scanText(cell, chapterId, subchapterId, sectionId))
        );
        break;
      case 'callout':
        scanText(block.title, chapterId, subchapterId, sectionId);
        block.blocks.forEach((inner) => scanBlock(inner, chapterId, subchapterId, sectionId));
        break;
    }
  };

  article.introParagraphs.forEach((p) => scanText(p));
  if (article.introTable) {
    scanBlock(article.introTable);
  }

  (article.chapters ?? []).forEach((ch) => {
    ch.subchapters.forEach((sub) => {
      sub.blocks.forEach((block) => scanBlock(block, ch.id, sub.id, undefined));
    });
  });

  (article.sections ?? []).forEach((sec) => {
    sec.blocks.forEach((block) => scanBlock(block, undefined, undefined, sec.id));
  });

  article.conclusionParagraphs.forEach((p) => scanText(p));

  return firstOrigins;
}

/**
 * Deterministic recursive-descent inline parser for **bold**, *italic*, nested
 * ***bold-italic*** combinations, inline Arabic typography, and clickable
 * Unicode superscript citations (¹–⁶⁶).
 */
function renderInlineTokens(
  input: string,
  options: {
    interactiveCitations: boolean;
    keyPrefix: string;
    chapterId?: string;
    subchapterId?: string;
    sectionId?: string;
    occurrenceTracker?: Record<number, number>;
    highlightedAnchorId: string | null;
    onCitationClick?: (
      noteNumber: number,
      origin: CitationOrigin,
      triggerEl: HTMLElement
    ) => void;
    citationBtnClass: string;
    citationActiveClass: string;
    strongTextClass: string;
    highlights?: PassageHighlight[];
  }
): React.ReactNode[] {
  const {
    interactiveCitations,
    keyPrefix,
    chapterId,
    subchapterId,
    sectionId,
    occurrenceTracker,
    highlightedAnchorId,
    onCitationClick,
    citationBtnClass,
    citationActiveClass,
    strongTextClass,
    highlights = [],
  } = options;

  // Build visible-character highlight mask across markdown (**bold** / *italic*) boundaries
  const visiblePlain = input.replace(/\*+/g, '');
  const highlightMask =
    highlights.length > 0 ? buildHighlightCharMask(visiblePlain, highlights) : null;

  let pos = 0;
  let visibleCursor = 0;
  let nodeIdx = 0;

  const renderArabicAwareText = (text: string, baseKey: string): React.ReactNode => {
    if (!/[\u0600-\u06FF]/.test(text)) {
      return <React.Fragment key={baseKey}>{text}</React.Fragment>;
    }
    const arabicParts = text.split(INLINE_ARABIC_REGEX);
    return (
      <React.Fragment key={baseKey}>
        {arabicParts.map((chunk, idx) => {
          if (!chunk) return null;
          if (/[\u0600-\u06FF]/.test(chunk)) {
            return (
              <span
                key={`${baseKey}-ar-${idx}`}
                dir="rtl"
                className="font-arabic text-[1.12em] leading-none [unicode-bidi:isolate]"
              >
                {chunk}
              </span>
            );
          }
          return <React.Fragment key={`${baseKey}-la-${idx}`}>{chunk}</React.Fragment>;
        })}
      </React.Fragment>
    );
  };

  const renderMaskedText = (
    text: string,
    startVisibleIdx: number,
    baseKey: string
  ): React.ReactNode => {
    if (!highlightMask || !text) {
      return renderArabicAwareText(text, baseKey);
    }

    const runs: { text: string; hl: PassageHighlight | null }[] = [];
    let currentHl = highlightMask[startVisibleIdx] ?? null;
    let buf = '';

    for (let i = 0; i < text.length; i++) {
      const hl = highlightMask[startVisibleIdx + i] ?? null;
      if (hl !== currentHl) {
        if (buf) runs.push({ text: buf, hl: currentHl });
        buf = text[i];
        currentHl = hl;
      } else {
        buf += text[i];
      }
    }
    if (buf) runs.push({ text: buf, hl: currentHl });

    if (runs.length === 1 && !runs[0].hl) {
      return renderArabicAwareText(text, baseKey);
    }

    return (
      <React.Fragment key={baseKey}>
        {runs.map((run, rIdx) => {
          const content = renderArabicAwareText(run.text, `${baseKey}-r-${rIdx}`);
          if (!run.hl) return content;
          return (
            <mark
              key={`${baseKey}-m-${rIdx}`}
              className="passage-mark"
              data-highlight-id={run.hl.id}
              data-highlight-color={run.hl.color}
              data-has-note={run.hl.note.trim() ? 'true' : 'false'}
              title={
                run.hl.note.trim()
                  ? 'Click to view or edit highlight note'
                  : 'Click to add a note or edit highlight'
              }
            >
              {content}
            </mark>
          );
        })}
      </React.Fragment>
    );
  };

  const renderPlainSegment = (segment: string, segKey: string): React.ReactNode => {
    const segStartVisible = visibleCursor;
    visibleCursor += segment.length;

    if (!interactiveCitations || !SUPERSCRIPT_REGEX.test(segment)) {
      SUPERSCRIPT_REGEX.lastIndex = 0;
      return renderMaskedText(segment, segStartVisible, segKey);
    }
    SUPERSCRIPT_REGEX.lastIndex = 0;

    const parts = segment.split(SUPERSCRIPT_REGEX);
    let localOffset = 0;
    return (
      <React.Fragment key={segKey}>
        {parts.map((part, idx) => {
          if (!part) return null;
          const partStartVisible = segStartVisible + localOffset;
          localOffset += part.length;
          if (/^[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(part)) {
            const noteNum = parseSuperscriptNumber(part);
            if (!Number.isFinite(noteNum)) return part;
            const scope = subchapterId || sectionId || 'top';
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
                  onCitationClick?.(
                    noteNum,
                    { anchorId, chapterId, subchapterId, sectionId },
                    e.currentTarget
                  );
                }}
                aria-label={`View footnote ${noteNum}`}
                title={`View footnote [${noteNum}]`}
                className={`inline align-baseline px-0.5 mx-[1px] rounded-[2px] font-sans font-semibold text-[0.88em] leading-none transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B2A07A] ${
                  isHighlighted ? citationActiveClass : citationBtnClass
                }`}
              >
                {part}
              </button>
            );
          }
          return renderMaskedText(part, partStartVisible, `${segKey}-txt-${idx}`);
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
  englishScale,
  arabicScale,
  lineSpacing = 'comfortable',
  expandTarget,
  highlights = [],
}: StructuredArticleViewerProps) {
  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  const chapters = article.chapters ?? [];
  const sections = article.sections ?? [];
  const endnotes = article.endnotes ?? [];
  const isSingleLevel = sections.length > 0 && chapters.length === 0;

  const endnotesByNumber = useMemo(() => {
    const map = new Map<number, string>();
    for (const note of endnotes) {
      map.set(note.number, note.text);
    }
    return map;
  }, [endnotes]);

  // All collapsible chapters, subchapters, and single-level dossiers start collapsed by default
  const [openChapters, setOpenChapters] = useState<Set<string>>(() => new Set());
  const [openSubchapters, setOpenSubchapters] = useState<Set<string>>(() => new Set());
  const [openSections, setOpenSections] = useState<Set<string>>(() => new Set());
  const [activePopover, setActivePopover] = useState<ActiveFootnotePopover | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Reset open accordion panels when navigating between structured articles
  useEffect(() => {
    setOpenChapters(new Set());
    setOpenSubchapters(new Set());
    setOpenSections(new Set());
    setActivePopover(null);
  }, [article.title]);

  // Auto-expand requested section/chapter/subchapter (or jump from Contents drawer)
  useEffect(() => {
    if (!expandTarget) return;

    if (expandTarget.conclusion) {
      window.requestAnimationFrame(() => {
        document
          .getElementById('article-conclusion')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    if (expandTarget.endnotes) {
      window.requestAnimationFrame(() => {
        document
          .getElementById('endnotes-sources')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    if (expandTarget.sectionId) {
      setOpenSections((prev) => new Set(prev).add(expandTarget.sectionId!));
    }
    if (expandTarget.chapterId) {
      setOpenChapters((prev) => new Set(prev).add(expandTarget.chapterId!));
    }
    if (expandTarget.subchapterId) {
      setOpenSubchapters((prev) => new Set(prev).add(expandTarget.subchapterId!));
    }

    // If no specific section was stored, expand all so text highlight scroll can locate it
    if (!expandTarget.sectionId && !expandTarget.chapterId && !expandTarget.subchapterId) {
      if (isSingleLevel) {
        setOpenSections(new Set(sections.map((s) => s.id)));
      } else {
        setOpenChapters(new Set(chapters.map((c) => c.id)));
        setOpenSubchapters(new Set(chapters.flatMap((c) => c.subchapters.map((s) => s.id))));
      }
      return;
    }

    if (expandTarget.scrollToTarget) {
      const delay = expandTarget.subchapterId ? 160 : 60;
      const timer = window.setTimeout(() => {
        let el: HTMLElement | null = null;
        if (expandTarget.sectionId) {
          el = document.getElementById(expandTarget.sectionId);
        } else if (expandTarget.subchapterId) {
          el = document.querySelector(
            `[data-subchapter-id="${CSS.escape(expandTarget.subchapterId)}"]`
          );
        } else if (expandTarget.chapterId) {
          el = document.querySelector(
            `[data-chapter-id="${CSS.escape(expandTarget.chapterId)}"]`
          );
        }
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, delay);
      return () => window.clearTimeout(timer);
    }
  }, [expandTarget, isSingleLevel, sections, chapters]);

  // Dismiss inline footnote popover on outside click or Escape
  useEffect(() => {
    if (!activePopover) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (popoverRef.current?.contains(target)) return;
      if (target.closest(`#${CSS.escape(activePopover.origin.anchorId)}`)) return;
      setActivePopover(null);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePopover(null);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePopover]);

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
    () => chapters.reduce((acc, ch) => acc + ch.subchapters.length, 0),
    [chapters]
  );

  const allExpanded = isSingleLevel
    ? sections.length > 0 && openSections.size === sections.length
    : chapters.length > 0 &&
      openChapters.size === chapters.length &&
      openSubchapters.size === totalSubchapters;

  const handleToggleAll = () => {
    if (isSingleLevel) {
      if (allExpanded) {
        setOpenSections(new Set());
      } else {
        setOpenSections(new Set(sections.map((s) => s.id)));
      }
      return;
    }

    if (allExpanded) {
      setOpenChapters(new Set());
      setOpenSubchapters(new Set());
    } else {
      setOpenChapters(new Set(chapters.map((c) => c.id)));
      setOpenSubchapters(new Set(chapters.flatMap((c) => c.subchapters.map((s) => s.id))));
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

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const handleJumpToSection = useCallback((sectionId: string) => {
    setOpenSections((prev) => {
      if (prev.has(sectionId)) return prev;
      const next = new Set(prev);
      next.add(sectionId);
      return next;
    });
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  const handleJumpToEndnote = useCallback((noteNumber: number, origin: CitationOrigin) => {
    lastOriginRef.current[noteNumber] = origin;
    setActivePopover(null);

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

  const handleCitationClick = useCallback(
    (noteNumber: number, origin: CitationOrigin, triggerEl: HTMLElement) => {
      lastOriginRef.current[noteNumber] = origin;

      // Toggle closed if clicking the same active citation
      if (
        activePopover &&
        activePopover.noteNumber === noteNumber &&
        activePopover.origin.anchorId === origin.anchorId
      ) {
        setActivePopover(null);
        return;
      }

      if (!endnotesByNumber.has(noteNumber)) {
        handleJumpToEndnote(noteNumber, origin);
        return;
      }

      const rect = triggerEl.getBoundingClientRect();
      const popoverWidth = Math.min(380, window.innerWidth - 32);
      const preferredLeft = rect.left + rect.width / 2 - popoverWidth / 2;
      const clampedLeft = Math.max(
        16,
        Math.min(preferredLeft, window.innerWidth - popoverWidth - 16)
      );

      const spaceBelow = window.innerHeight - rect.bottom;
      const placement: 'above' | 'below' = spaceBelow < 220 && rect.top > 220 ? 'above' : 'below';
      const top = placement === 'below' ? rect.bottom + 10 : rect.top - 10;

      setActivePopover({
        noteNumber,
        origin,
        top,
        left: clampedLeft,
        placement,
      });
    },
    [activePopover, endnotesByNumber, handleJumpToEndnote]
  );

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
      if (origin.sectionId && !openSections.has(origin.sectionId)) {
        needsExpand = true;
        setOpenSections((prev) => {
          if (prev.has(origin.sectionId!)) return prev;
          const next = new Set(prev);
          next.add(origin.sectionId!);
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
    [defaultOrigins, openChapters, openSubchapters, openSections]
  );

  // Typography scale matched to Viewer preferences
  const effectiveEnglishScale: TextScaleOption = englishScale || fontSize;
  const effectiveArabicScale: TextScaleOption = arabicScale || fontSize;

  const bodySizeStyle = useMemo(
    () => getEnglishTypographyStyle(effectiveEnglishScale, lineSpacing),
    [effectiveEnglishScale, lineSpacing]
  );

  const arabicSizeStyle = useMemo(
    () => getArabicTypographyStyle(effectiveArabicScale, lineSpacing),
    [effectiveArabicScale, lineSpacing]
  );

  // Theme-aware archival color tokens
  const borderClass = isDark
    ? 'border-[#2E3138]'
    : isSepia
      ? 'border-[#DFD4BA]'
      : 'border-[#E5E5E5]';
  const dividerClass = isDark
    ? 'divide-[#2E3138]'
    : isSepia
      ? 'divide-[#DFD4BA]'
      : 'divide-[#E5E5E5]';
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

  // Scoped occurrence trackers so collapsing/expanding other sections never shifts anchor IDs
  const scopeTrackers: Record<string, Record<number, number>> = {};
  const getScopeTracker = (scope: string) => {
    if (!scopeTrackers[scope]) scopeTrackers[scope] = {};
    return scopeTrackers[scope];
  };

  const renderText = (
    text: string,
    keyPrefix: string,
    ctx?: { chapterId?: string; subchapterId?: string; sectionId?: string },
    interactive = true
  ) =>
    renderInlineTokens(text, {
      interactiveCitations: interactive && endnotes.length > 0,
      keyPrefix,
      chapterId: ctx?.chapterId,
      subchapterId: ctx?.subchapterId,
      sectionId: ctx?.sectionId,
      occurrenceTracker:
        interactive && endnotes.length > 0
          ? getScopeTracker(ctx?.subchapterId || ctx?.sectionId || 'top')
          : undefined,
      highlightedAnchorId,
      onCitationClick: handleCitationClick,
      citationBtnClass,
      citationActiveClass,
      strongTextClass,
      highlights,
    });

  const renderHighlightedArabic = (arabicText: string, keyBase: string): React.ReactNode => {
    if (highlights.length === 0) return arabicText;
    const ranges = findHighlightRangesInText(arabicText, highlights);
    if (ranges.length === 0) return arabicText;
    const nodes: React.ReactNode[] = [];
    let cursor = 0;
    ranges.forEach((r, idx) => {
      if (r.start > cursor) {
        nodes.push(
          <React.Fragment key={`${keyBase}-at-${idx}`}>
            {arabicText.slice(cursor, r.start)}
          </React.Fragment>
        );
      }
      const hasNote = Boolean(r.highlight.note.trim());
      nodes.push(
        <mark
          key={`${keyBase}-am-${r.highlight.id}-${idx}`}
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
          {arabicText.slice(r.start, r.end)}
        </mark>
      );
      cursor = r.end;
    });
    if (cursor < arabicText.length) {
      nodes.push(
        <React.Fragment key={`${keyBase}-atail`}>{arabicText.slice(cursor)}</React.Fragment>
      );
    }
    return nodes;
  };

  const renderScriptureFrame = (
    arabic: string,
    translation: string,
    keyBase: string,
    ctx?: { chapterId?: string; subchapterId?: string; sectionId?: string }
  ) => (
    <div
      key={keyBase}
      className={`my-5 border rounded-[2px] overflow-hidden ${borderClass} ${elevatedSurfaceClass}`}
    >
      <div
        dir="rtl"
        className={`px-4 py-5 sm:px-7 sm:py-6 font-arabic text-right whitespace-pre-line border-r-2 border-r-[#B2A07A] ${
          isDark ? 'text-[#F4EFE4]' : isSepia ? 'text-[#1F170F]' : 'text-[#1E1E1E]'
        }`}
        style={arabicSizeStyle}
      >
        {renderHighlightedArabic(arabic, `${keyBase}-ar`)}
      </div>
      <div
        className={`px-4 py-3.5 sm:px-7 sm:py-4 border-t font-serif whitespace-pre-line ${borderClass} ${
          isDark
            ? 'bg-[#181A1E] text-[#D7DBE2]'
            : isSepia
              ? 'bg-[#FBF8F1] text-[#3A2E22]'
              : 'bg-white text-[#333333]'
        }`}
      >
        {renderText(translation, `${keyBase}-tr`, ctx)}
      </div>
    </div>
  );

  const renderWideTable = (
    table: ArticleWideTableBlock,
    keyBase: string,
    ctx?: { chapterId?: string; subchapterId?: string; sectionId?: string }
  ) => {
    // Render 6-column comparative overviews as a spacious, uncramped archival ledger
    // so multi-clause dates, burial locations, and preservation notes never wrap tightly
    if (table.headers.length === 6) {
      const innerHairline = isDark
        ? 'border-[#272A30]'
        : isSepia
          ? 'border-[#E6DCC6]'
          : 'border-[#ECECEC]';

      return (
        <div
          key={keyBase}
          className={`my-7 border rounded-[2px] overflow-hidden ${borderClass} ${
            isDark ? 'bg-[#191B1F]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'
          }`}
        >
          {table.title && (
            <div
              className={`px-4 py-3.5 sm:px-6 sm:py-4 border-b flex flex-wrap items-baseline justify-between gap-2 ${borderClass} ${elevatedSurfaceClass}`}
            >
              <div className="space-y-0.5">
                <div
                  className={`font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] ${goldTextClass}`}
                >
                  Chronological Summary
                </div>
                <h3 className={`font-heading text-base sm:text-[19px] font-semibold ${headingTextClass}`}>
                  {renderText(table.title, `${keyBase}-title`, ctx, false)}
                </h3>
              </div>
              <span className={`font-sans text-xs tabular-nums ${mutedTextClass}`}>
                {table.rows.length} {table.rows.length === 1 ? 'Entry' : 'Entries'}
              </span>
            </div>
          )}

          <div className={`divide-y ${dividerClass}`}>
            {table.rows.map((row, rIdx) => {
              const linkedSection = isSingleLevel ? sections[rIdx] : undefined;
              const romanLabel = linkedSection?.roman || String(rIdx + 1);

              return (
                <div
                  key={`${keyBase}-ledger-${rIdx}`}
                  className={`px-4 py-4 sm:px-6 sm:py-5 ${
                    rIdx % 2 === 1
                      ? isDark
                        ? 'bg-white/[0.02]'
                        : isSepia
                          ? 'bg-[#F5EFE0]/55'
                          : 'bg-[#FAFAFA]/85'
                      : ''
                  }`}
                >
                  {/* Top Band: Imām Name + Lifespan & Lunar Age */}
                  <div
                    className={`flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1.5 pb-3.5 border-b ${innerHairline}`}
                  >
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${goldTextClass}`}
                      >
                        {romanLabel}.
                      </span>
                      {linkedSection ? (
                        <button
                          type="button"
                          onClick={() => handleJumpToSection(linkedSection.id)}
                          title={`Open dossier for ${row[0].replace(/\*+/g, '')}`}
                          className={`text-left font-heading text-[17px] sm:text-[18.5px] font-semibold leading-snug transition-colors cursor-pointer hover:text-[#8E7B55] focus:outline-none focus-visible:underline ${headingTextClass}`}
                        >
                          {renderText(row[0], `${keyBase}-td-${rIdx}-0`, ctx, false)}
                        </button>
                      ) : (
                        <div
                          className={`font-heading text-[17px] sm:text-[18.5px] font-semibold leading-snug ${headingTextClass}`}
                        >
                          {renderText(row[0], `${keyBase}-td-${rIdx}-0`, ctx)}
                        </div>
                      )}
                    </div>

                    <div
                      className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 font-sans text-[12.5px] sm:text-[13px] tabular-nums ${mutedTextClass}`}
                    >
                      <span>
                        <span className="uppercase tracking-[0.06em] text-[10.5px] font-semibold mr-1.5">
                          {renderText(table.headers[1], `${keyBase}-lh1-${rIdx}`, ctx, false)}:
                        </span>
                        <span className={`font-medium ${headingTextClass}`}>
                          {renderText(row[1], `${keyBase}-td-${rIdx}-1`, ctx)}
                        </span>
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        &middot;
                      </span>
                      <span>
                        <span className="uppercase tracking-[0.06em] text-[10.5px] font-semibold mr-1.5">
                          {renderText(table.headers[3], `${keyBase}-lh3-${rIdx}`, ctx, false)}:
                        </span>
                        <span className={`font-medium ${headingTextClass}`}>
                          {renderText(row[3], `${keyBase}-td-${rIdx}-3`, ctx)}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Middle Band: Spacious Date of Death & Place of Burial */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5 pt-3.5">
                    <div className="space-y-1">
                      <div
                        className={`font-sans text-[10.5px] font-semibold uppercase tracking-[0.11em] ${goldTextClass}`}
                      >
                        {renderText(table.headers[2], `${keyBase}-lh2-${rIdx}`, ctx, false)}
                      </div>
                      <div className={`font-serif text-[15px] sm:text-[15.5px] leading-snug tabular-nums ${bodyTextClass}`}>
                        {renderText(row[2], `${keyBase}-td-${rIdx}-2`, ctx)}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div
                        className={`font-sans text-[10.5px] font-semibold uppercase tracking-[0.11em] ${goldTextClass}`}
                      >
                        {renderText(table.headers[4], `${keyBase}-lh4-${rIdx}`, ctx, false)}
                      </div>
                      <div className={`font-serif text-[15px] sm:text-[15.5px] leading-snug ${bodyTextClass}`}>
                        {renderText(row[4], `${keyBase}-td-${rIdx}-4`, ctx)}
                      </div>
                    </div>
                  </div>

                  {/* Lower Band: Full-Width Janāzah Preservation Note */}
                  <div className={`pt-3.5 mt-3.5 border-t space-y-1 ${innerHairline}`}>
                    <div
                      className={`font-sans text-[10.5px] font-semibold uppercase tracking-[0.11em] ${mutedTextClass}`}
                    >
                      {renderText(table.headers[5], `${keyBase}-lh5-${rIdx}`, ctx, false)}
                    </div>
                    <div className={`font-serif text-[14.5px] sm:text-[15px] leading-relaxed ${bodyTextClass}`}>
                      {renderText(row[5], `${keyBase}-td-${rIdx}-5`, ctx)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div key={keyBase} className="my-6 space-y-2.5">
        {table.title && (
          <div className="flex items-baseline justify-between gap-3">
            <h3 className={`font-heading text-base sm:text-lg font-semibold ${headingTextClass}`}>
              {renderText(table.title, `${keyBase}-title`, ctx, false)}
            </h3>
            <span className={`text-[11px] sm:hidden ${mutedTextClass}`}>Scroll horizontally &rarr;</span>
          </div>
        )}
        <div
          className={`border rounded-[2px] overflow-x-auto ${borderClass} ${
            isDark ? 'bg-[#191B1F]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'
          }`}
        >
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className={`border-b ${borderClass} ${elevatedSurfaceClass}`}>
                {table.headers.map((header, hIdx) => (
                  <th
                    key={`${keyBase}-th-${hIdx}`}
                    className={`px-4 py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.09em] align-top ${goldTextClass} ${
                      hIdx < table.headers.length - 1 ? `border-r ${borderClass}` : ''
                    }`}
                  >
                    {renderText(header, `${keyBase}-th-${hIdx}`, ctx, false)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${dividerClass}`}>
              {table.rows.map((row, rIdx) => (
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
                  {row.map((cell, cIdx) => (
                    <td
                      key={`${keyBase}-td-${rIdx}-${cIdx}`}
                      className={`px-4 py-3 align-top font-serif text-[14.5px] leading-relaxed tabular-nums ${
                        cIdx === 0 ? headingTextClass : bodyTextClass
                      } ${cIdx < row.length - 1 ? `border-r ${borderClass}` : ''}`}
                    >
                      {renderText(cell, `${keyBase}-td-${rIdx}-${cIdx}`, ctx)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderBlock = (
    block: ArticleBlock,
    blockIdx: number,
    scopeId: string,
    ctx?: { chapterId?: string; subchapterId?: string; sectionId?: string }
  ): React.ReactNode => {
    const keyBase = `${scopeId}-blk-${blockIdx}`;

    switch (block.type) {
      case 'paragraph':
        return (
          <p key={keyBase} className={`font-serif ${bodyTextClass}`}>
            {renderText(block.text, keyBase, ctx)}
          </p>
        );

      case 'subheading':
        return (
          <h3
            key={keyBase}
            className={`font-heading text-[18px] sm:text-[21px] font-semibold leading-snug pt-4 first:pt-0 pb-1.5 border-b ${borderClass} ${headingTextClass}`}
          >
            {renderText(block.text, keyBase, ctx, false)}
          </h3>
        );

      case 'scripture':
        return renderScriptureFrame(block.arabic, block.translation, keyBase, ctx);

      case 'quote':
        return (
          <blockquote
            key={keyBase}
            className={`my-5 border-l-2 border-l-[#B2A07A] pl-4 sm:pl-6 py-3 sm:py-4 pr-3 sm:pr-5 rounded-r-[2px] space-y-3.5 font-serif ${surfaceClass} ${bodyTextClass}`}
          >
            {block.paragraphs.map((para, pIdx) => (
              <p key={`${keyBase}-q-${pIdx}`}>
                {renderText(para, `${keyBase}-q-${pIdx}`, ctx)}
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
                    {renderText(listItem.text, `${keyBase}-li-${lIdx}`, ctx)}
                  </div>

                  {listItem.subItems && listItem.subItems.length > 0 && (
                    <ul className="space-y-2 pl-3 sm:pl-5 border-l border-[#B2A07A]/35">
                      {listItem.subItems.map((subItem, sIdx) => (
                        <li
                          key={`${keyBase}-li-${lIdx}-sub-${sIdx}`}
                          className={`font-serif text-[0.96em] ${bodyTextClass}`}
                        >
                          {renderText(subItem, `${keyBase}-li-${lIdx}-sub-${sIdx}`, ctx)}
                        </li>
                      ))}
                    </ul>
                  )}

                  {listItem.orderedSubItems && listItem.orderedSubItems.length > 0 && (
                    <ol className="space-y-2.5 pt-1 pl-1">
                      {listItem.orderedSubItems.map((subItem) => (
                        <li
                          key={`${keyBase}-li-${lIdx}-osub-${subItem.number}`}
                          className="flex items-start gap-2.5"
                        >
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums pt-[0.28em] shrink-0 ${goldTextClass}`}
                          >
                            {subItem.number}.
                          </span>
                          <div className={`font-serif text-[0.96em] flex-1 min-w-0 ${bodyTextClass}`}>
                            {renderText(
                              subItem.text,
                              `${keyBase}-li-${lIdx}-osub-${subItem.number}`,
                              ctx
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}

                  {listItem.scripture &&
                    renderScriptureFrame(
                      listItem.scripture.arabic,
                      listItem.scripture.translation,
                      `${keyBase}-li-${lIdx}-scr`,
                      ctx
                    )}

                  {listItem.quotes && listItem.quotes.length > 0 && (
                    <div className="space-y-3 pt-1">
                      {listItem.quotes.map((q, qIdx) => (
                        <div key={`${keyBase}-li-${lIdx}-q-${qIdx}`} className="space-y-2">
                          {q.intro && (
                            <p className={`font-serif ${bodyTextClass}`}>
                              {renderText(q.intro, `${keyBase}-li-${lIdx}-qi-${qIdx}`, ctx)}
                            </p>
                          )}
                          <blockquote
                            className={`border-l-2 border-l-[#B2A07A] pl-4 sm:pl-5 py-2.5 pr-3 rounded-r-[2px] font-serif ${surfaceClass} ${bodyTextClass}`}
                          >
                            {renderText(q.text, `${keyBase}-li-${lIdx}-qt-${qIdx}`, ctx)}
                          </blockquote>
                        </div>
                      ))}
                    </div>
                  )}

                  {listItem.paragraphs && listItem.paragraphs.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      {listItem.paragraphs.map((para, pIdx) => (
                        <p
                          key={`${keyBase}-li-${lIdx}-p-${pIdx}`}
                          className={`font-serif ${bodyTextClass}`}
                        >
                          {renderText(para, `${keyBase}-li-${lIdx}-p-${pIdx}`, ctx)}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        );

      case 'ordered-list':
        return (
          <ol key={keyBase} className="my-4 space-y-4">
            {block.items.map((item) => (
              <li key={`${keyBase}-oli-${item.number}`} className="flex items-start gap-3">
                <span
                  className={`font-mono text-xs font-semibold tabular-nums pt-[0.35em] shrink-0 ${goldTextClass}`}
                >
                  {String(item.number).padStart(2, '0')}.
                </span>
                <div className="flex-1 min-w-0 space-y-2.5">
                  {item.title && (
                    <div className={`font-serif ${headingTextClass}`}>
                      {renderText(item.title, `${keyBase}-oli-${item.number}-ti`, ctx)}
                    </div>
                  )}
                  {item.text && (
                    <p className={`font-serif ${bodyTextClass}`}>
                      {renderText(item.text, `${keyBase}-oli-${item.number}-tx`, ctx)}
                    </p>
                  )}
                  {item.scripture &&
                    renderScriptureFrame(
                      item.scripture.arabic,
                      item.scripture.translation,
                      `${keyBase}-oli-${item.number}-scr`,
                      ctx
                    )}
                  {item.subItems && item.subItems.length > 0 && (
                    <ul className="space-y-2 pl-3 sm:pl-5 border-l border-[#B2A07A]/35">
                      {item.subItems.map((subItem, sIdx) => (
                        <li
                          key={`${keyBase}-oli-${item.number}-sub-${sIdx}`}
                          className={`font-serif text-[0.96em] ${bodyTextClass}`}
                        >
                          {renderText(subItem, `${keyBase}-oli-${item.number}-sub-${sIdx}`, ctx)}
                        </li>
                      ))}
                    </ul>
                  )}
                  {item.paragraphs && item.paragraphs.length > 0 && (
                    <div className="space-y-2.5">
                      {item.paragraphs.map((para, pIdx) => (
                        <p
                          key={`${keyBase}-oli-${item.number}-p-${pIdx}`}
                          className={`font-serif ${bodyTextClass}`}
                        >
                          {renderText(para, `${keyBase}-oli-${item.number}-p-${pIdx}`, ctx)}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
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
                    {renderText(item.heading, `${keyBase}-nar-${item.number}-h`, ctx)}
                  </div>
                </div>
                <p className={`font-serif ${bodyTextClass}`}>
                  {renderText(item.intro, `${keyBase}-nar-${item.number}-in`, ctx)}
                </p>
                <blockquote
                  className={`border-l-2 border-l-[#B2A07A] pl-4 py-2.5 pr-3 rounded-r-[2px] font-serif ${surfaceClass} ${bodyTextClass}`}
                >
                  {renderText(item.quote, `${keyBase}-nar-${item.number}-q`, ctx)}
                </blockquote>
                <p className={`font-serif text-[0.96em] ${mutedTextClass}`}>
                  {renderText(item.commentary, `${keyBase}-nar-${item.number}-c`, ctx)}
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
                        {renderText(header, `${keyBase}-th-${hIdx}`, ctx)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className={`divide-y ${dividerClass}`}>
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
                        {renderText(row[0], `${keyBase}-td-${rIdx}-0`, ctx)}
                      </td>
                      <td
                        className={`px-5 py-3.5 align-top font-serif text-[0.94em] ${bodyTextClass}`}
                      >
                        {renderText(row[1], `${keyBase}-td-${rIdx}-1`, ctx)}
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
                      {renderText(block.headers[0], `${keyBase}-mh0-${rIdx}`, ctx, false)}
                    </div>
                    <div className={`font-serif text-[0.95em] ${bodyTextClass}`}>
                      {renderText(row[0], `${keyBase}-m0-${rIdx}`, ctx, false)}
                    </div>
                  </div>
                  <div className={`px-4 py-3 ${surfaceClass}`}>
                    <div
                      className={`text-[10px] font-semibold uppercase tracking-[0.1em] mb-1 ${mutedTextClass}`}
                    >
                      {renderText(block.headers[1], `${keyBase}-mh1-${rIdx}`, ctx, false)}
                    </div>
                    <div className={`font-serif text-[0.95em] ${bodyTextClass}`}>
                      {renderText(row[1], `${keyBase}-m1-${rIdx}`, ctx, false)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'wide-table':
        return renderWideTable(block, keyBase, ctx);

      case 'callout': {
        const isCaution = block.variant === 'caution';
        const calloutBoxClass = isCaution
          ? isDark
            ? 'bg-[#221E17] border-[#4A3D28]'
            : isSepia
              ? 'bg-[#F3E9D2] border-[#D4BD94]'
              : 'bg-[#FBF7EE] border-[#E2D2B5]'
          : isDark
            ? 'bg-[#1B1E23] border-[#2E323B]'
            : isSepia
              ? 'bg-[#F3ECDC] border-[#D9CCB0]'
              : 'bg-[#F7F6F2] border-[#E2DFD5]';

        const calloutKickerClass = isCaution
          ? isDark
            ? 'text-[#DFB675]'
            : 'text-[#8C5B1A]'
          : goldTextClass;

        const calloutKickerLabel = isCaution
          ? 'Critical Audit & Caution'
          : 'Takhrīj & Source Verification';

        return (
          <aside
            key={keyBase}
            aria-label={block.title.replace(/\*+/g, '')}
            className={`my-6 border rounded-[2px] p-4 sm:p-6 space-y-4 ${calloutBoxClass}`}
          >
            <div className={`pb-3 border-b space-y-1 ${isCaution ? (isDark ? 'border-[#3E3321]' : isSepia ? 'border-[#DFCBA5]' : 'border-[#E9DEC8]') : borderClass}`}>
              <div
                className={`text-[10.5px] font-sans font-semibold uppercase tracking-[0.14em] ${calloutKickerClass}`}
              >
                {calloutKickerLabel}
              </div>
              <h4
                className={`font-heading text-[16.5px] sm:text-[18.5px] font-semibold leading-snug ${headingTextClass}`}
              >
                {renderText(block.title, `${keyBase}-ctitle`, ctx, false)}
              </h4>
            </div>
            <div className="space-y-4">
              {block.blocks.map((innerBlock, innerIdx) =>
                renderBlock(innerBlock, innerIdx, `${keyBase}-in`, ctx)
              )}
            </div>
          </aside>
        );
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Optional Centered Classical Arabic Basmalah */}
      {article.basmalah && (
        <div className={`pb-6 border-b text-center ${borderClass}`}>
          <p
            dir="rtl"
            className={`font-arabic text-2xl sm:text-[30px] leading-relaxed tracking-normal ${
              isDark ? 'text-[#EDE5D4]' : isSepia ? 'text-[#2B2014]' : 'text-[#222222]'
            }`}
          >
            {renderHighlightedArabic(article.basmalah, 'basmalah')}
          </p>
        </div>
      )}

      {/* Always-Visible Opening Overview */}
      <section aria-label="Introduction" className="space-y-5" style={bodySizeStyle}>
        {article.introParagraphs.map((para, idx) => (
          <p key={`intro-${idx}`} className={`font-serif ${bodyTextClass}`}>
            {renderText(para, `intro-${idx}`)}
          </p>
        ))}

        {/* Optional Always-Visible Comparative Overview Table */}
        {article.introTable && renderWideTable(article.introTable, 'intro-table')}
      </section>

      {/* Expand All / Collapse All Control Bar Directly Above Section I / Chapter I */}
      {(chapters.length > 0 || sections.length > 0) && (
        <div
          className={`pt-6 border-t flex flex-wrap items-center justify-between gap-3 ${borderClass}`}
        >
          <div className="space-y-0.5">
            <div className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${goldTextClass}`}>
              {article.sectionsLabel || 'Structured Contents'}
            </div>
            <p className={`text-xs ${mutedTextClass}`}>
              {article.sectionsSublabel ||
                (isSingleLevel
                  ? `${sections.length} Imām Dossiers · Select an Imām to read his verified historical account`
                  : `${chapters.length} Chapters · ${totalSubchapters} Sections · Select a chapter to reveal its sections`)}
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
      )}

      {/* Single-Level Collapsible Dossiers (e.g., Six Imāms I–VI, no nested subchapters) */}
      {isSingleLevel && (
        <section aria-label="Historical Accounts" className="space-y-3">
          {sections.map((section) => {
            const isOpen = openSections.has(section.id);

            return (
              <div
                key={section.id}
                id={section.id}
                data-section-id={section.id}
                data-section-label={`Section ${section.roman}: ${section.title.replace(/\*+/g, '')}`}
                className={`scroll-mt-24 border rounded-[2px] transition-colors ${borderClass} ${
                  isDark ? 'bg-[#1A1C20]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${section.id}-panel`}
                  onClick={() => toggleSection(section.id)}
                  className={`w-full text-left px-4 py-4 sm:px-6 sm:py-4.5 min-h-[60px] flex items-center justify-between gap-4 border-b transition-colors duration-200 cursor-pointer touch-manipulation ${
                    isOpen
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
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${goldTextClass}`}
                      >
                        Section {section.roman}
                      </span>
                      {section.subtitle && (
                        <>
                          <span className={`text-[11px] ${mutedTextClass}`} aria-hidden="true">
                            &middot;
                          </span>
                          <span className={`text-[11.5px] ${mutedTextClass}`}>
                            {section.subtitle}
                          </span>
                        </>
                      )}
                    </div>
                    <h2
                      className={`font-heading text-base sm:text-[19px] font-semibold leading-snug ${headingTextClass}`}
                    >
                      {renderText(
                        section.title,
                        `${section.id}-title`,
                        { sectionId: section.id },
                        false
                      )}
                    </h2>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`w-8 h-8 rounded-[2px] border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                      isOpen
                        ? isDark
                          ? 'border-[#C9B58C] text-[#C9B58C] bg-[#C9B58C]/10'
                          : 'border-[#8E7B55] text-[#8E7B55] bg-[#B2A07A]/10'
                        : `${borderClass} ${mutedTextClass}`
                    }`}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {/* Animated Single-Level Dossier Content Container */}
                <div
                  id={`${section.id}-panel`}
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100 visible'
                      : 'grid-rows-[0fr] opacity-0 invisible'
                  }`}
                >
                  <div className="overflow-hidden min-h-0">
                    <div
                      className={`px-4 py-5 sm:px-7 sm:py-6 space-y-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        isOpen ? 'translate-y-0' : '-translate-y-1.5'
                      } ${isDark ? 'bg-[#16171A]' : isSepia ? 'bg-[#FBF8F1]' : 'bg-white'}`}
                      style={bodySizeStyle}
                    >
                      {section.blocks.map((block, bIdx) =>
                        renderBlock(block, bIdx, section.id, { sectionId: section.id })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Nested Collapsible Chapters (I–V) & Subchapters (1.1–5.4) */}
      {chapters.length > 0 && (
        <section aria-label="Article Chapters" className="space-y-3">
          {chapters.map((chapter) => {
            const isChapterOpen = openChapters.has(chapter.id);

            return (
              <div
                key={chapter.id}
                data-chapter-id={chapter.id}
                data-section-label={`${chapter.roman}: ${chapter.title.replace(/\*+/g, '')}`}
                className={`scroll-mt-24 border rounded-[2px] transition-colors ${borderClass} ${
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
                      {renderText(
                        chapter.title,
                        `${chapter.id}-title`,
                        { chapterId: chapter.id },
                        false
                      )}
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
                            data-subchapter-id={subchapter.id}
                            data-section-label={`${subchapter.number} ${subchapter.title.replace(/\*+/g, '')}`}
                            className={`scroll-mt-24 border rounded-[2px] overflow-hidden transition-colors duration-200 ${borderClass} ${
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
                                    { chapterId: chapter.id, subchapterId: subchapter.id },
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
                                    isSubOpen
                                      ? 'rotate-90 scale-y-0 opacity-0'
                                      : 'rotate-0 scale-y-100 opacity-100'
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
                                    renderBlock(block, bIdx, subchapter.id, {
                                      chapterId: chapter.id,
                                      subchapterId: subchapter.id,
                                    })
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
      )}

      {/* Always-Visible Concluding Remarks & Colophon */}
      <section
        id="article-conclusion"
        aria-label={article.conclusionHeading || 'Conclusion'}
        className={`scroll-mt-24 pt-8 border-t space-y-5 ${borderClass}`}
        style={bodySizeStyle}
      >
        <div className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${goldTextClass}`}>
          {article.conclusionHeading || 'Conclusion'}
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

      {/* Always-Expanded Endnotes & Sources (when present) */}
      {endnotes.length > 0 && (
        <section
          id="endnotes-sources"
          aria-label="Endnotes and Sources"
          className={`scroll-mt-24 pt-8 border-t ${borderClass}`}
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
            {endnotes.map((note) => {
              const isHighlighted = highlightedEndnote === note.number;
              return (
                <li
                  key={note.number}
                  id={`endnote-${note.number}`}
                  className={`scroll-mt-24 flex items-start gap-3 px-3 py-2 rounded-[2px] text-sm leading-relaxed transition-all duration-300 ${
                    isHighlighted
                      ? 'footnote-glow-pulse'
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
                    {renderText(note.text, `endnote-${note.number}`, undefined, false)}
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
      )}
      {/* Inline Anchored Footnote Popover */}
      {activePopover && endnotesByNumber.has(activePopover.noteNumber) && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={`Footnote ${activePopover.noteNumber}`}
          style={{
            top: `${activePopover.top}px`,
            left: `${activePopover.left}px`,
            transform: activePopover.placement === 'above' ? 'translateY(-100%)' : undefined,
          }}
          className={`fixed z-50 w-[min(380px,calc(100vw-2rem))] border rounded-[2px] shadow-xl p-4 space-y-3 ${
            isDark
              ? 'bg-[#1D1F25] border-[#393D47] text-[#EAEAEA]'
              : isSepia
                ? 'bg-[#FBF8F1] border-[#D8CBB0] text-[#2A2118]'
                : 'bg-white border-[#D6D6D6] text-[#222222]'
          }`}
        >
          <div className={`flex items-center justify-between gap-2 pb-2 border-b ${borderClass}`}>
            <span className={`text-[11px] font-semibold uppercase tracking-[0.13em] tabular-nums ${goldTextClass}`}>
              Footnote {activePopover.noteNumber}
            </span>
            <button
              type="button"
              onClick={() => setActivePopover(null)}
              aria-label="Close footnote preview"
              className={`p-1 rounded-[2px] transition-colors cursor-pointer ${mutedTextClass} hover:opacity-100`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className={`font-serif text-sm leading-relaxed max-h-56 overflow-y-auto pr-1 ${bodyTextClass}`}>
            {renderText(
              endnotesByNumber.get(activePopover.noteNumber) || '',
              `popover-fn-${activePopover.noteNumber}`,
              undefined,
              false
            )}
          </div>

          <div className={`pt-2 border-t flex items-center justify-between gap-2 ${borderClass}`}>
            <button
              type="button"
              onClick={() => handleJumpToEndnote(activePopover.noteNumber, activePopover.origin)}
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${goldTextClass} hover:underline`}
            >
              <span>Jump to full endnotes</span>
              <ArrowDown className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => setActivePopover(null)}
              className={`text-[11px] font-medium cursor-pointer ${mutedTextClass} hover:underline`}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
