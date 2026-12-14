import React, { useEffect, useState, useRef } from 'react';
import { Check, Highlighter, MessageSquarePlus, Pencil, Trash2, X } from 'lucide-react';
import type { ReaderTheme } from '../pages/Viewer';
import { HighlightColor, PassageHighlight } from '../hooks/useHighlights';

interface SelectionContextInfo {
  text: string;
  rectTop: number;
  rectBottom: number;
  rectCenterX: number;
  sectionId?: string;
  chapterId?: string;
  subchapterId?: string;
  sectionLabel?: string;
}

interface PassageHighlightToolbarProps {
  containerRef: React.RefObject<HTMLElement | null>;
  theme: ReaderTheme;
  onSaveHighlight: (payload: {
    excerpt: string;
    note?: string;
    color: HighlightColor;
    sectionId?: string;
    chapterId?: string;
    subchapterId?: string;
    sectionLabel?: string;
  }) => void;
}

const SWATCHES: { id: HighlightColor; label: string; dot: string }[] = [
  { id: 'gold', label: 'Gold', dot: 'bg-[#C9A85C]' },
  { id: 'sage', label: 'Sage', dot: 'bg-[#6F8F72]' },
  { id: 'slate', label: 'Slate', dot: 'bg-[#64748B]' },
];

export function PassageHighlightToolbar({
  containerRef,
  theme,
  onSaveHighlight,
}: PassageHighlightToolbarProps) {
  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  const [selectionInfo, setSelectionInfo] = useState<SelectionContextInfo | null>(null);
  const [selectedColor, setSelectedColor] = useState<HighlightColor>('gold');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const isAddingNoteRef = useRef(false);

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
      // Never dismiss or overwrite while the user is composing a linked note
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

      // Ignore selections inside interactive controls or footnote drawers
      if (anchorEl.closest('input, textarea, button, #footnotes-dropdown')) {
        return;
      }

      const text = sel.toString().replace(/\s+/g, ' ').trim();
      if (text.length < 4) {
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

      setSelectionInfo({
        text: text.slice(0, 1200),
        rectTop: rect.top,
        rectBottom: rect.bottom,
        rectCenterX: rect.left + rect.width / 2,
        sectionId: sectionEl?.getAttribute('data-section-id') || undefined,
        chapterId: chapterEl?.getAttribute('data-chapter-id') || undefined,
        subchapterId: subEl?.getAttribute('data-subchapter-id') || undefined,
        sectionLabel,
      });
    };

    const handleMouseUp = (e: MouseEvent | TouchEvent) => {
      // Critical fix: clicking buttons inside the floating toolbar (e.g. "+ Note" or color swatches)
      // must NOT trigger selection re-evaluation or dismiss the toolbar.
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
    setJustSaved(true);
    window.setTimeout(() => {
      setJustSaved(false);
      setSelectionInfo(null);
    }, 850);
  };

  if (!selectionInfo) return null;

  const boxWidth = isAddingNote ? Math.min(350, window.innerWidth - 24) : 284;
  const clampedLeft = Math.max(
    12,
    Math.min(selectionInfo.rectCenterX - boxWidth / 2, window.innerWidth - boxWidth - 12)
  );
  const placeBelow = isAddingNote
    ? selectionInfo.rectTop < 250 && window.innerHeight - selectionInfo.rectBottom > 210
    : selectionInfo.rectTop < 72;
  const computedTop = placeBelow
    ? Math.min(window.innerHeight - 24, selectionInfo.rectBottom + 10)
    : Math.max(64, selectionInfo.rectTop - 10);

  return (
    <div
      ref={toolbarRef}
      style={{
        top: `${computedTop}px`,
        left: `${clampedLeft}px`,
        transform: placeBelow ? undefined : 'translateY(-100%)',
      }}
      className={`fixed z-50 rounded-[2px] border shadow-xl transition-all ${
        isAddingNote ? 'w-[min(350px,calc(100vw-24px))] p-3.5 space-y-2.5' : 'px-2.5 py-1.5'
      } ${
        isDark
          ? 'bg-[#1F2229] border-[#393D47] text-white'
          : isSepia
            ? 'bg-[#2A2118] border-[#4A3B2B] text-[#FBF8F1]'
            : 'bg-[#222222] border-[#333333] text-white'
      }`}
      onMouseDown={(e) => {
        // Keep text selection alive when clicking compact toolbar actions,
        // while allowing full focus inside the note textarea.
        const target = e.target as HTMLElement;
        if (!target.closest('textarea, input')) {
          e.preventDefault();
        }
      }}
    >
      {justSaved ? (
        <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-[#C9B58C]">
          <Check className="w-3.5 h-3.5" />
          <span>Highlighted &amp; Saved</span>
        </div>
      ) : !isAddingNote ? (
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
            <span>+ Note</span>
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#C9B58C]">
              Save Highlight &amp; Linked Note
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
          <p className="text-xs italic text-white/75 line-clamp-2 border-b border-white/10 pb-2">
            “{selectionInfo.text}”
          </p>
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
            placeholder="Write a reflection tied to this passage…"
            className="w-full p-2 text-xs bg-white/10 border border-white/20 rounded-[2px] text-white placeholder-white/50 focus:outline-none focus:border-[#C9B58C]"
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
                Save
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
  onUpdate: (id: string, patch: Partial<Pick<PassageHighlight, 'note' | 'color'>>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

/**
 * Compact anchored popover shown when clicking any colored in-text highlight.
 * Allows reading/editing its linked note, changing highlight color, or removing it.
 */
export function HighlightDetailPopover({
  highlight,
  anchorRect,
  theme,
  onUpdate,
  onDelete,
  onClose,
}: HighlightDetailPopoverProps) {
  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  const [isEditing, setIsEditing] = useState(!highlight.note.trim());
  const [noteDraft, setNoteDraft] = useState(highlight.note);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNoteDraft(highlight.note);
    setIsEditing(!highlight.note.trim());
  }, [highlight.id, highlight.note]);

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

  const popoverWidth = Math.min(350, window.innerWidth - 24);
  const clampedLeft = Math.max(
    12,
    Math.min(anchorRect.left + anchorRect.width / 2 - popoverWidth / 2, window.innerWidth - popoverWidth - 12)
  );
  const spaceBelow = window.innerHeight - anchorRect.bottom;
  const placement: 'above' | 'below' = spaceBelow < 230 && anchorRect.top > 230 ? 'above' : 'below';
  const top = placement === 'below' ? anchorRect.bottom + 10 : anchorRect.top - 10;

  const borderClass = isDark
    ? 'border-[#333741]'
    : isSepia
      ? 'border-[#D8CBB0]'
      : 'border-[#DCDCDC]';
  const mutedClass = isDark ? 'text-[#9DA3B0]' : isSepia ? 'text-[#6B5A45]' : 'text-[#666666]';
  const goldClass = isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]';

  const handleSaveNote = () => {
    onUpdate(highlight.id, { note: noteDraft.trim() });
    setIsEditing(false);
  };

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label="Highlight note and controls"
      style={{
        top: `${top}px`,
        left: `${clampedLeft}px`,
        transform: placement === 'above' ? 'translateY(-100%)' : undefined,
      }}
      className={`fixed z-50 w-[min(350px,calc(100vw-24px))] rounded-[2px] border shadow-xl p-4 space-y-3 ${
        isDark
          ? 'bg-[#1D1F25] border-[#393D47] text-[#EAEAEA]'
          : isSepia
            ? 'bg-[#FBF8F1] border-[#D8CBB0] text-[#2A2118]'
            : 'bg-white border-[#D6D6D6] text-[#222222]'
      }`}
    >
      {/* Top Bar: Color Switcher & Close */}
      <div className={`flex items-center justify-between gap-2 pb-2.5 border-b ${borderClass}`}>
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${goldClass}`}>
            Highlight
          </span>
          <div className="flex items-center gap-1.5 pl-2 border-l border-current/15">
            {SWATCHES.map((sw) => (
              <button
                key={sw.id}
                type="button"
                onClick={() => onUpdate(highlight.id, { color: sw.id })}
                title={`Switch to ${sw.label}`}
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

        <button
          type="button"
          onClick={onClose}
          aria-label="Close highlight popover"
          className={`p-1 rounded-[2px] cursor-pointer ${mutedClass} hover:opacity-100`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Excerpt Preview */}
      <p className={`font-serif text-xs italic line-clamp-2 leading-relaxed ${mutedClass}`}>
        “{highlight.excerpt}”
      </p>

      {/* Note Body or Editor */}
      {isEditing ? (
        <div className="space-y-2">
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
            placeholder="Write a personal note tied to this passage…"
            className={`w-full p-2.5 text-sm font-serif rounded-[2px] border focus:outline-none focus:border-[#B2A07A] ${
              isDark
                ? 'bg-[#16171A] border-[#333741] text-white placeholder-[#7A808D]'
                : isSepia
                  ? 'bg-[#F5EFE0] border-[#DFD4BA] text-[#2A2118] placeholder-[#8A7760]'
                  : 'bg-[#FAFAFA] border-[#DCDCDC] text-[#222222] placeholder-[#888888]'
            }`}
          />
          <div className="flex items-center justify-end gap-2">
            {highlight.note.trim() && (
              <button
                type="button"
                onClick={() => {
                  setNoteDraft(highlight.note);
                  setIsEditing(false);
                }}
                className={`px-2.5 py-1 text-xs font-medium cursor-pointer ${mutedClass}`}
              >
                Cancel
              </button>
            )}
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
      ) : (
        <div
          className={`p-3 rounded-[2px] border text-sm font-serif leading-relaxed whitespace-pre-wrap ${
            isDark
              ? 'bg-[#16171A] border-[#2E3138] text-[#E6E9EF]'
              : isSepia
                ? 'bg-[#F5EFE0] border-[#DFD4BA] text-[#2A2118]'
                : 'bg-[#FAF9F6] border-[#E8E5DE] text-[#2A2A2A]'
          }`}
        >
          {highlight.note}
        </div>
      )}

      {/* Footer Controls */}
      <div className={`pt-2 border-t flex items-center justify-between gap-2 ${borderClass}`}>
        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.07em] cursor-pointer ${goldClass} hover:underline`}
          >
            <Pencil className="w-3 h-3" />
            <span>Edit Note</span>
          </button>
        ) : (
          <span className={`text-[11px] ${mutedClass}`}>Ctrl/⌘ + Enter to save</span>
        )}

        <button
          type="button"
          onClick={() => {
            onDelete(highlight.id);
            onClose();
          }}
          className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-400 hover:underline cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Remove</span>
        </button>
      </div>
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
      // Force reflow so repeat jumps re-trigger animation cleanly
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
