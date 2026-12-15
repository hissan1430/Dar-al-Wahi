import React, { useEffect, useState, useRef } from 'react';
import {
  Check,
  Highlighter,
  MessageSquarePlus,
  Pencil,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import type { ReaderTheme } from '../pages/Viewer';
import { HighlightColor, PassageHighlight } from '../hooks/useHighlights';
import { toCurlyQuotes } from '../utils/typography';

interface SelectionContextInfo {
  text: string;
  rect: DOMRect;
  rectTop: number;
  rectBottom: number;
  rectCenterX: number;
  sectionId?: string;
  chapterId?: string;
  subchapterId?: string;
  sectionLabel?: string;
  /** Non-null when the user's current selection sits inside or overlaps an existing highlight */
  overlappingHighlightId?: string;
}

interface PassageHighlightToolbarProps {
  containerRef: React.RefObject<HTMLElement | null>;
  theme: ReaderTheme;
  highlights: PassageHighlight[];
  onSaveHighlight: (payload: {
    excerpt: string;
    note?: string;
    color: HighlightColor;
    sectionId?: string;
    chapterId?: string;
    subchapterId?: string;
    sectionLabel?: string;
  }) => void;
  onUpdateHighlight: (
    id: string,
    patch: Partial<Pick<PassageHighlight, 'note' | 'color'>>
  ) => void;
  onDeleteHighlight: (id: string) => void;
  onOpenHighlightNote: (highlightId: string, anchorRect: DOMRect) => void;
}

const SWATCHES: { id: HighlightColor; label: string; dot: string; accentBorder: string }[] = [
  { id: 'gold', label: 'Gold', dot: 'bg-[#C9A85C]', accentBorder: 'border-l-[#C9A85C]' },
  { id: 'sage', label: 'Sage', dot: 'bg-[#6F8F72]', accentBorder: 'border-l-[#6F8F72]' },
  { id: 'slate', label: 'Slate', dot: 'bg-[#64748B]', accentBorder: 'border-l-[#64748B]' },
];

function normalizeQuick(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u02BC\u02BB]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Detects whether a browser selection range touches or sits inside an existing
 * highlighted passage `<mark data-highlight-id="...">` inside `container`.
 */
function findOverlappingHighlightId(
  range: Range,
  selectedText: string,
  container: HTMLElement,
  highlights: PassageHighlight[]
): string | undefined {
  if (highlights.length === 0) return undefined;

  const validIds = new Set(highlights.map((h) => h.id));

  // 1. Direct DOM ancestor check (start/end endpoints inside a <mark>)
  const checkNode = (node: Node | null): string | undefined => {
    if (!node) return undefined;
    const el = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    const mark = el?.closest('mark[data-highlight-id]') as HTMLElement | null;
    const id = mark?.getAttribute('data-highlight-id') || undefined;
    return id && validIds.has(id) ? id : undefined;
  };

  const fromStart = checkNode(range.startContainer);
  if (fromStart) return fromStart;
  const fromEnd = checkNode(range.endContainer);
  if (fromEnd) return fromEnd;
  const fromCommon = checkNode(range.commonAncestorContainer);
  if (fromCommon) return fromCommon;

  // 2. Range intersection check across marks inside container
  const marks = container.querySelectorAll<HTMLElement>('mark[data-highlight-id]');
  for (let i = 0; i < marks.length; i++) {
    const m = marks[i];
    try {
      if (range.intersectsNode(m)) {
        const id = m.getAttribute('data-highlight-id');
        if (id && validIds.has(id)) return id;
      }
    } catch {
      // ignore detached range edge cases
    }
  }

  // 3. Normalized substring fallback (selection matches or sits strictly inside a saved excerpt)
  const normSel = normalizeQuick(selectedText);
  if (normSel.length >= 4) {
    for (const hl of highlights) {
      const normEx = normalizeQuick(hl.excerpt);
      if (normEx === normSel || (normSel.length >= 8 && normEx.includes(normSel))) {
        return hl.id;
      }
    }
  }

  return undefined;
}

export function PassageHighlightToolbar({
  containerRef,
  theme,
  highlights,
  onSaveHighlight,
  onUpdateHighlight,
  onDeleteHighlight,
  onOpenHighlightNote,
}: PassageHighlightToolbarProps) {
  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  const [selectionInfo, setSelectionInfo] = useState<SelectionContextInfo | null>(null);
  const [selectedColor, setSelectedColor] = useState<HighlightColor>('gold');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<'saved' | 'removed' | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const isAddingNoteRef = useRef(false);
  const highlightsRef = useRef(highlights);
  highlightsRef.current = highlights;

  const openNoteComposer = () => {
    isAddingNoteRef.current = true;
    setIsAddingNote(true);
  };

  const closeToolbar = () => {
    isAddingNoteRef.current = false;
    setIsAddingNote(false);
    setNoteDraft('');
    setSelectionInfo(null);
  };

  useEffect(() => {
    const readCurrentSelection = () => {
      if (isAddingNoteRef.current) return;

      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setSelectionInfo(null);
        return;
      }

      const container = containerRef.current;
      if (!container) return;

      const range = sel.getRangeAt(0);
      const commonNode = range.commonAncestorContainer;
      const anchorEl =
        commonNode.nodeType === Node.ELEMENT_NODE
          ? (commonNode as HTMLElement)
          : commonNode.parentElement;

      if (!anchorEl || !container.contains(anchorEl)) {
        setSelectionInfo(null);
        return;
      }

      if (anchorEl.closest('input, textarea, button, #footnotes-dropdown')) {
        return;
      }

      const text = sel.toString().replace(/\s+/g, ' ').trim();
      if (text.length < 2) {
        setSelectionInfo(null);
        return;
      }

      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        setSelectionInfo(null);
        return;
      }

      const sectionEl = anchorEl.closest('[data-section-id]') as HTMLElement | null;
      const chapterEl = anchorEl.closest('[data-chapter-id]') as HTMLElement | null;
      const subEl = anchorEl.closest('[data-subchapter-id]') as HTMLElement | null;

      const sectionLabel =
        subEl?.getAttribute('data-section-label') ||
        sectionEl?.getAttribute('data-section-label') ||
        chapterEl?.getAttribute('data-section-label') ||
        undefined;

      const overlappingHighlightId = findOverlappingHighlightId(
        range,
        text,
        container,
        highlightsRef.current
      );

      setSelectionInfo({
        text: text.slice(0, 1200),
        rect,
        rectTop: rect.top,
        rectBottom: rect.bottom,
        rectCenterX: rect.left + rect.width / 2,
        sectionId: sectionEl?.getAttribute('data-section-id') || undefined,
        chapterId: chapterEl?.getAttribute('data-chapter-id') || undefined,
        subchapterId: subEl?.getAttribute('data-subchapter-id') || undefined,
        sectionLabel,
        overlappingHighlightId,
      });
    };

    const handleMouseUp = (e: MouseEvent | TouchEvent) => {
      if (e.target instanceof Node && toolbarRef.current?.contains(e.target)) {
        return;
      }
      if (isAddingNoteRef.current) return;
      window.setTimeout(readCurrentSelection, 25);
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (e.target instanceof Node && toolbarRef.current?.contains(e.target)) {
        return;
      }
      if (isAddingNoteRef.current) {
        closeToolbar();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeToolbar();
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchend', handleMouseUp);
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchend', handleMouseUp);
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [containerRef]);

  const commitSave = (withNote: string) => {
    if (!selectionInfo) return;
    onSaveHighlight({
      excerpt: selectionInfo.text,
      note: withNote,
      color: selectedColor,
      sectionId: selectionInfo.sectionId,
      chapterId: selectionInfo.chapterId,
      subchapterId: selectionInfo.subchapterId,
      sectionLabel: selectionInfo.sectionLabel,
    });
    window.getSelection()?.removeAllRanges();
    isAddingNoteRef.current = false;
    setIsAddingNote(false);
    setNoteDraft('');
    setStatusFeedback('saved');
    window.setTimeout(() => {
      setStatusFeedback(null);
      setSelectionInfo(null);
    }, 850);
  };

  const commitRemoveExisting = (hlId: string) => {
    onDeleteHighlight(hlId);
    window.getSelection()?.removeAllRanges();
    setStatusFeedback('removed');
    window.setTimeout(() => {
      setStatusFeedback(null);
      setSelectionInfo(null);
    }, 800);
  };

  if (!selectionInfo) return null;

  const overlappingHighlight = selectionInfo.overlappingHighlightId
    ? highlights.find((h) => h.id === selectionInfo.overlappingHighlightId) ?? null
    : null;

  const boxWidth = isAddingNote
    ? Math.min(370, window.innerWidth - 24)
    : overlappingHighlight
      ? 330
      : 300;
  const clampedLeft = Math.max(
    12,
    Math.min(selectionInfo.rectCenterX - boxWidth / 2, window.innerWidth - boxWidth - 12)
  );
  const placeBelow = isAddingNote
    ? selectionInfo.rectTop < 270 && window.innerHeight - selectionInfo.rectBottom > 220
    : selectionInfo.rectTop < 72;
  const computedTop = placeBelow
    ? Math.min(window.innerHeight - 24, selectionInfo.rectBottom + 10)
    : Math.max(64, selectionInfo.rectTop - 10);

  const isSelectionArabic = /[\u0600-\u06FF]/.test(selectionInfo.text);

  return (
    <div
      ref={toolbarRef}
      style={{
        top: `${computedTop}px`,
        left: `${clampedLeft}px`,
        transform: placeBelow ? undefined : 'translateY(-100%)',
      }}
      className={`fixed z-50 rounded-[2px] border shadow-xl transition-all ${
        isAddingNote ? 'w-[min(370px,calc(100vw-24px))] p-3.5 space-y-2.5' : 'px-2.5 py-1.5'
      } ${
        isDark
          ? 'bg-[#1F2229] border-[#393D47] text-white'
          : isSepia
            ? 'bg-[#2A2118] border-[#4A3B2B] text-[#FBF8F1]'
            : 'bg-[#222222] border-[#333333] text-white'
      }`}
      onMouseDown={(e) => {
        const target = e.target as HTMLElement;
        if (!target.closest('textarea, input')) {
          e.preventDefault();
        }
      }}
    >
      {statusFeedback ? (
        <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-[#C9B58C]">
          <Check className="w-3.5 h-3.5" />
          <span>{statusFeedback === 'removed' ? 'Highlight Removed' : 'Passage Highlighted'}</span>
        </div>
      ) : overlappingHighlight && !isAddingNote ? (
        /* Existing Highlight Mode: Prevents nested single-word notes & gives 1-click Remove */
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 pr-2 border-r border-white/15">
            {SWATCHES.map((sw) => (
              <button
                key={sw.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateHighlight(overlappingHighlight.id, { color: sw.id });
                  window.getSelection()?.removeAllRanges();
                  setSelectionInfo(null);
                }}
                title={`Switch passage highlight to ${sw.label}`}
                aria-label={`Switch passage highlight to ${sw.label}`}
                className={`w-4 h-4 rounded-full ${sw.dot} cursor-pointer transition-transform ${
                  overlappingHighlight.color === sw.id
                    ? 'ring-2 ring-white scale-110'
                    : 'opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const rect = selectionInfo.rect;
              window.getSelection()?.removeAllRanges();
              setSelectionInfo(null);
              onOpenHighlightNote(overlappingHighlight.id, rect);
            }}
            className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-white hover:text-[#C9B58C] transition-colors cursor-pointer whitespace-nowrap"
            title="View or edit the note attached to this full highlighted passage"
          >
            <StickyNote className="w-3.5 h-3.5 text-[#C9B58C]" />
            <span>{overlappingHighlight.note.trim() ? 'Passage Note' : '+ Passage Note'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              commitRemoveExisting(overlappingHighlight.id);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-red-300 hover:text-red-200 border-l border-white/15 pl-2.5 transition-colors cursor-pointer whitespace-nowrap"
            title="Remove this highlight"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Remove</span>
          </button>
        </div>
      ) : !isAddingNote ? (
        /* New Passage Selection Mode */
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 pr-2 border-r border-white/15">
            {SWATCHES.map((sw) => (
              <button
                key={sw.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedColor(sw.id);
                }}
                title={`${sw.label} highlight`}
                aria-label={`${sw.label} highlight`}
                className={`w-4 h-4 rounded-full ${sw.dot} cursor-pointer transition-transform ${
                  selectedColor === sw.id ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              commitSave('');
            }}
            className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-white hover:text-[#C9B58C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Highlighter className="w-3.5 h-3.5 text-[#C9B58C]" />
            <span>Highlight</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openNoteComposer();
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-white/90 hover:text-[#C9B58C] border-l border-white/15 pl-2.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>+ Passage Note</span>
          </button>
        </div>
      ) : (
        /* Full-Passage Note Composer */
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#C9B58C]">
              Note for Highlighted Passage
            </span>
            <button
              type="button"
              onClick={closeToolbar}
              aria-label="Cancel highlight"
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div
            dir={isSelectionArabic ? 'rtl' : 'ltr'}
            className={`max-h-24 overflow-y-auto px-2.5 py-2 bg-white/5 border-l-2 border-l-[#C9B58C] rounded-[2px] text-xs leading-relaxed text-white/85 ${
              isSelectionArabic ? 'font-arabic text-base text-right' : 'font-serif italic'
            }`}
          >
            {isSelectionArabic ? selectionInfo.text : `“${toCurlyQuotes(selectionInfo.text)}”`}
          </div>
          <textarea
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                commitSave(noteDraft);
              }
            }}
            rows={3}
            autoFocus
            placeholder="Write a reflection or benefit tied to this entire passage…"
            className="w-full p-2.5 text-xs bg-white/10 border border-white/20 rounded-[2px] text-white placeholder-white/50 focus:outline-none focus:border-[#C9B58C]"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {SWATCHES.map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => setSelectedColor(sw.id)}
                  className={`w-4 h-4 rounded-full ${sw.dot} cursor-pointer ${
                    selectedColor === sw.id ? 'ring-2 ring-white scale-110' : 'opacity-65 hover:opacity-100'
                  }`}
                  aria-label={`Select ${sw.label}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeToolbar}
                className="px-2 py-1 text-xs text-white/70 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => commitSave(noteDraft)}
                className="px-3 py-1 bg-[#C9B58C] hover:bg-[#D8C7A4] text-[#16171A] text-xs font-semibold uppercase tracking-[0.07em] rounded-[2px] cursor-pointer"
              >
                Save Highlight
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

interface HighlightDetailPopoverProps {
  highlight: PassageHighlight;
  anchorRect: DOMRect;
  theme: ReaderTheme;
  initialEditing?: boolean;
  onUpdate: (id: string, patch: Partial<Pick<PassageHighlight, 'note' | 'color'>>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

/**
 * Full-passage popover shown when clicking any part of a colored in-text highlight.
 * Displays the entire highlighted passage, lets the reader switch color or remove
 * the highlight in one click, and cleanly attaches/edits/clears a passage-level note.
 */
export function HighlightDetailPopover({
  highlight,
  anchorRect,
  theme,
  initialEditing = false,
  onUpdate,
  onDelete,
  onClose,
}: HighlightDetailPopoverProps) {
  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  const [isEditing, setIsEditing] = useState(initialEditing);
  const [noteDraft, setNoteDraft] = useState(highlight.note);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNoteDraft(highlight.note);
    setIsEditing(initialEditing);
  }, [highlight.id, highlight.note, initialEditing]);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (popoverRef.current?.contains(target)) return;
      if (target.closest(`mark[data-highlight-id="${CSS.escape(highlight.id)}"]`)) return;
      onClose();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [highlight.id, onClose]);

  const popoverWidth = Math.min(390, window.innerWidth - 24);
  const clampedLeft = Math.max(
    12,
    Math.min(
      anchorRect.left + anchorRect.width / 2 - popoverWidth / 2,
      window.innerWidth - popoverWidth - 12
    )
  );
  const spaceBelow = window.innerHeight - anchorRect.bottom;
  const placement: 'above' | 'below' = spaceBelow < 280 && anchorRect.top > 280 ? 'above' : 'below';
  const top =
    placement === 'below'
      ? Math.min(window.innerHeight - 24, anchorRect.bottom + 10)
      : Math.max(76, anchorRect.top - 10);

  const borderClass = isDark
    ? 'border-[#333741]'
    : isSepia
      ? 'border-[#D8CBB0]'
      : 'border-[#DCDCDC]';
  const mutedClass = isDark ? 'text-[#9DA3B0]' : isSepia ? 'text-[#6B5A45]' : 'text-[#666666]';
  const goldClass = isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]';

  const activeSwatch = SWATCHES.find((s) => s.id === highlight.color) || SWATCHES[0];
  const isArabic = /[\u0600-\u06FF]/.test(highlight.excerpt);
  const hasNote = Boolean(highlight.note.trim());

  const handleSaveNote = () => {
    onUpdate(highlight.id, { note: noteDraft.trim() });
    setIsEditing(false);
  };

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label="Highlighted passage controls and note"
      style={{
        top: `${top}px`,
        left: `${clampedLeft}px`,
        transform: placement === 'above' ? 'translateY(-100%)' : undefined,
      }}
      className={`fixed z-50 w-[min(390px,calc(100vw-24px))] rounded-[2px] border shadow-xl p-4 space-y-3 ${
        isDark
          ? 'bg-[#1D1F25] border-[#393D47] text-[#EAEAEA]'
          : isSepia
            ? 'bg-[#FBF8F1] border-[#D8CBB0] text-[#2A2118]'
            : 'bg-white border-[#D6D6D6] text-[#222222]'
      }`}
    >
      {/* Top Bar: Passage Label, Color Switcher & Instant Remove */}
      <div className={`flex items-center justify-between gap-2 pb-2.5 border-b ${borderClass}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className={`text-[11px] font-semibold uppercase tracking-[0.11em] ${goldClass}`}>
            Highlighted Passage
          </span>
          <div className="flex items-center gap-1.5 pl-2 border-l border-current/15">
            {SWATCHES.map((sw) => (
              <button
                key={sw.id}
                type="button"
                onClick={() => onUpdate(highlight.id, { color: sw.id })}
                title={`Switch highlight to ${sw.label}`}
                aria-label={`Switch highlight color to ${sw.label}`}
                className={`w-3.5 h-3.5 rounded-full ${sw.dot} cursor-pointer transition-transform ${
                  highlight.color === sw.id
                    ? isDark
                      ? 'ring-2 ring-white scale-110'
                      : 'ring-2 ring-[#222222] scale-110'
                    : 'opacity-65 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              onDelete(highlight.id);
              onClose();
            }}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-[2px] border transition-colors cursor-pointer ${
              isDark
                ? 'border-red-400/35 text-red-300 hover:bg-red-500/15'
                : 'border-red-200 text-red-700 hover:bg-red-50'
            }`}
            title="Remove this highlight completely"
          >
            <Trash2 className="w-3 h-3" />
            <span>Remove</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close highlight popover"
            className={`p-1 rounded-[2px] cursor-pointer ${mutedClass} hover:opacity-100`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Full Scrollable Highlighted Passage Preview */}
      <div
        dir={isArabic ? 'rtl' : 'ltr'}
        className={`max-h-28 overflow-y-auto px-3 py-2 border-l-2 rounded-[2px] leading-relaxed ${activeSwatch.accentBorder} ${
          isDark
            ? 'bg-[#16171A] text-[#D7DBE3]'
            : isSepia
              ? 'bg-[#F3ECDC] text-[#3B2F21]'
              : 'bg-[#F8F8F8] text-[#333333]'
        } ${isArabic ? 'font-arabic text-lg text-right' : 'font-serif text-[13px] italic'}`}
      >
        {isArabic ? highlight.excerpt : `“${toCurlyQuotes(highlight.excerpt)}”`}
      </div>

      {/* Passage Note Section */}
      {isEditing ? (
        <div className="space-y-2">
          <label className={`block text-[10.5px] font-semibold uppercase tracking-[0.1em] ${mutedClass}`}>
            Passage Note
          </label>
          <textarea
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                handleSaveNote();
              }
            }}
            rows={3}
            autoFocus
            placeholder="Write a personal note or benefit tied to this entire passage…"
            className={`w-full p-2.5 text-sm font-serif rounded-[2px] border focus:outline-none focus:border-[#B2A07A] ${
              isDark
                ? 'bg-[#16171A] border-[#333741] text-white placeholder-[#7A808D]'
                : isSepia
                  ? 'bg-[#F5EFE0] border-[#DFD4BA] text-[#2A2118] placeholder-[#8A7760]'
                  : 'bg-[#FAFAFA] border-[#DCDCDC] text-[#222222] placeholder-[#888888]'
            }`}
          />
          <div className="flex items-center justify-between gap-2">
            <span className={`text-[11px] ${mutedClass}`}>Ctrl/⌘ + Enter to save</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setNoteDraft(highlight.note);
                  setIsEditing(false);
                }}
                className={`px-2.5 py-1 text-xs font-medium cursor-pointer ${mutedClass} hover:underline`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveNote}
                className={`px-3 py-1 text-xs font-semibold uppercase tracking-[0.07em] rounded-[2px] cursor-pointer ${
                  isDark
                    ? 'bg-[#C9B58C] text-[#16171A] hover:bg-[#D8C7A4]'
                    : 'bg-[#222222] text-white hover:bg-[#333333]'
                }`}
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      ) : hasNote ? (
        <div className="space-y-2">
          <div
            className={`p-3 rounded-[2px] border text-sm font-serif leading-relaxed whitespace-pre-wrap max-h-36 overflow-y-auto ${
              isDark
                ? 'bg-[#16171A] border-[#2E3138] text-[#E6E9EF]'
                : isSepia
                  ? 'bg-[#F5EFE0] border-[#DFD4BA] text-[#2A2118]'
                  : 'bg-[#FAF9F6] border-[#E8E5DE] text-[#2A2A2A]'
            }`}
          >
            {highlight.note}
          </div>
          <div className={`pt-1 flex items-center justify-between gap-2`}>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.07em] cursor-pointer ${goldClass} hover:underline`}
            >
              <Pencil className="w-3 h-3" />
              <span>Edit Note</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdate(highlight.id, { note: '' })}
              className={`text-xs font-medium cursor-pointer ${mutedClass} hover:underline`}
            >
              Clear Note
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border text-xs font-semibold transition-colors cursor-pointer ${
              isDark
                ? 'border-[#393D47] bg-[#16171A] text-[#C9B58C] hover:border-[#C9B58C]'
                : isSepia
                  ? 'border-[#D8CBB0] bg-[#F3ECDC] text-[#2A2118] hover:border-[#8E7B55]'
                  : 'border-[#DCDCDC] bg-[#FAF9F6] text-[#222222] hover:border-[#222222]'
            }`}
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-[#8E7B55]" />
            <span>Add Note to Passage</span>
          </button>
          {highlight.sectionLabel && (
            <span className={`text-[11px] truncate max-w-[160px] ${mutedClass}`}>
              {highlight.sectionLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Scrolls directly to the rendered colored `<mark>` for a saved highlight and pulses it.
 * Falls back to block-level excerpt search if no inline mark is found.
 */
export function scrollToSavedHighlightMark(
  container: HTMLElement | null,
  highlightId: string,
  excerpt: string
): boolean {
  if (!container) return false;

  const marks = Array.from(
    container.querySelectorAll<HTMLElement>(`mark[data-highlight-id="${CSS.escape(highlightId)}"]`)
  );

  if (marks.length > 0) {
    marks[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    marks.forEach((m) => {
      m.classList.remove('passage-mark-pulse');
      void m.offsetWidth;
      m.classList.add('passage-mark-pulse');
    });
    window.setTimeout(() => {
      marks.forEach((m) => m.classList.remove('passage-mark-pulse'));
    }, 2200);
    return true;
  }

  return scrollToPassageExcerpt(container, excerpt);
}

/**
 * Finds the first text node containing a snippet of the saved excerpt inside `container`,
 * scrolls smoothly to its parent block, and briefly pulses a soft gold outline.
 */
export function scrollToPassageExcerpt(
  container: HTMLElement | null,
  excerpt: string
): boolean {
  if (!container || !excerpt) return false;

  const cleanTarget = excerpt.replace(/\s+/g, ' ').trim();
  const probe = cleanTarget.slice(0, Math.min(36, cleanTarget.length)).toLowerCase();
  if (!probe) return false;

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_ELEMENT);
  let bestEl: HTMLElement | null = null;

  let current = walker.nextNode() as HTMLElement | null;
  while (current) {
    const tag = current.tagName;
    if (
      tag === 'P' ||
      tag === 'BLOCKQUOTE' ||
      tag === 'LI' ||
      tag === 'DIV' ||
      tag === 'TD'
    ) {
      const normalized = (current.textContent || '').replace(/\s+/g, ' ').toLowerCase();
      if (normalized.includes(probe)) {
        if (!bestEl || current.textContent!.length <= bestEl.textContent!.length) {
          bestEl = current;
        }
      }
    }
    current = walker.nextNode() as HTMLElement | null;
  }

  if (!bestEl) return false;

  bestEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const prevOutline = bestEl.style.outline;
  const prevBg = bestEl.style.backgroundColor;
  const prevTransition = bestEl.style.transition;

  bestEl.style.transition = 'background-color 0.35s ease, outline-color 0.35s ease';
  bestEl.style.backgroundColor = 'rgba(178, 160, 122, 0.24)';
  bestEl.style.outline = '1px solid rgba(178, 160, 122, 0.75)';

  window.setTimeout(() => {
    if (!bestEl) return;
    bestEl.style.backgroundColor = prevBg;
    bestEl.style.outline = prevOutline;
    window.setTimeout(() => {
      if (bestEl) bestEl.style.transition = prevTransition;
    }, 400);
  }, 2400);

  return true;
}
