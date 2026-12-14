import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading2,
  Quote,
  AlignRight,
} from 'lucide-react';
import { extractPlainTextFromHtml, sanitizeNoteHtml } from '../hooks/useNotes';

export type EditorTheme = 'light' | 'sepia' | 'dark';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  theme?: EditorTheme;
  lastUpdated?: string | null;
  autoFocus?: boolean;
  hideFooter?: boolean;
}

interface ActiveFormats {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  unorderedList: boolean;
  orderedList: boolean;
  heading: boolean;
  quote: boolean;
  rtl: boolean;
}

const DEFAULT_FORMATS: ActiveFormats = {
  bold: false,
  italic: false,
  underline: false,
  unorderedList: false,
  orderedList: false,
  heading: false,
  quote: false,
  rtl: false,
};

function findClosestBlock(node: Node | null, root: HTMLElement): HTMLElement | null {
  let current: Node | null = node;
  while (current && current !== root) {
    if (current.nodeType === Node.ELEMENT_NODE) {
      const el = current as HTMLElement;
      const tag = el.tagName.toUpperCase();
      if (['P', 'DIV', 'H2', 'H3', 'BLOCKQUOTE', 'LI'].includes(tag)) {
        return el;
      }
    }
    current = current.parentNode;
  }
  return null;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write your study reflections, definitions, or benefits here…',
  className = '',
  theme = 'light',
  lastUpdated = null,
  autoFocus = false,
  hideFooter = false,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string>(value);
  const [formats, setFormats] = useState<ActiveFormats>(DEFAULT_FORMATS);

  // Keep DOM synced when switching between notes or external storage updates
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastEmittedRef.current || (document.activeElement !== el && el.innerHTML !== value)) {
      const safe = sanitizeNoteHtml(value);
      if (el.innerHTML !== safe) {
        el.innerHTML = safe;
      }
      lastEmittedRef.current = value;
    }
  }, [value]);

  useEffect(() => {
    if (autoFocus && editorRef.current) {
      editorRef.current.focus();
    }
  }, [autoFocus]);

  const refreshActiveFormats = useCallback(() => {
    const root = editorRef.current;
    if (!root) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !root.contains(sel.anchorNode)) {
      return;
    }

    const block = findClosestBlock(sel.anchorNode, root);
    const blockTag = block?.tagName.toUpperCase() || '';
    const isRtl =
      block?.getAttribute('dir') === 'rtl' ||
      Boolean(block?.classList.contains('arabic-note-block'));

    try {
      setFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        unorderedList: document.queryCommandState('insertUnorderedList'),
        orderedList: document.queryCommandState('insertOrderedList'),
        heading: blockTag === 'H2' || blockTag === 'H3',
        quote: blockTag === 'BLOCKQUOTE',
        rtl: isRtl,
      });
    } catch {
      // Ignore browser command-state exceptions
    }
  }, []);

  useEffect(() => {
    const handleSelectionChange = () => refreshActiveFormats();
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [refreshActiveFormats]);

  const emitChange = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    const isEffectivelyEmpty = !extractPlainTextFromHtml(html);
    const nextValue = isEffectivelyEmpty ? '' : html;
    lastEmittedRef.current = nextValue;
    onChange(nextValue);
  }, [onChange]);

  const execCommand = (command: string, arg?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, arg);
    emitChange();
    refreshActiveFormats();
  };

  const toggleBlockTag = (targetTag: 'H3' | 'BLOCKQUOTE') => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    const block = sel && sel.rangeCount > 0 ? findClosestBlock(sel.anchorNode, el) : null;
    const currentTag = block?.tagName.toUpperCase();
    document.execCommand('formatBlock', false, currentTag === targetTag ? 'P' : targetTag);
    emitChange();
    refreshActiveFormats();
  };

  const toggleRtlBlock = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;

    let block = findClosestBlock(sel.anchorNode, el);

    if (!block) {
      // Wrap current inline line/empty editor in a clean paragraph block first
      document.execCommand('formatBlock', false, 'P');
      const updatedSel = window.getSelection();
      block = updatedSel && updatedSel.rangeCount > 0 ? findClosestBlock(updatedSel.anchorNode, el) : null;
    }

    if (!block) {
      const p = document.createElement('p');
      p.setAttribute('dir', 'rtl');
      p.className = 'arabic-note-block';
      p.innerHTML = '<br>';
      el.appendChild(p);
      const range = document.createRange();
      range.setStart(p, 0);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
    } else {
      const currentlyRtl =
        block.getAttribute('dir') === 'rtl' || block.classList.contains('arabic-note-block');
      if (currentlyRtl) {
        block.removeAttribute('dir');
        block.classList.remove('arabic-note-block');
      } else {
        block.setAttribute('dir', 'rtl');
        block.classList.add('arabic-note-block');
      }
    }

    emitChange();
    refreshActiveFormats();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const plainText = e.clipboardData.getData('text/plain');
    if (plainText) {
      document.execCommand('insertText', false, plainText);
      emitChange();
    }
  };

  const wordCount = useMemo(() => {
    const plain = extractPlainTextFromHtml(value);
    if (!plain) return 0;
    return plain.split(/\s+/).filter(Boolean).length;
  }, [value]);

  const savedTimeLabel = useMemo(() => {
    if (!lastUpdated) return null;
    const date = new Date(lastUpdated);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }, [lastUpdated]);

  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  const containerBg = isDark
    ? 'bg-[#16171A] text-[#EAEAEA]'
    : isSepia
      ? 'bg-[#FBF8F1] text-[#2A2118]'
      : 'bg-white text-[#292929]';

  const toolbarBg = isDark
    ? 'bg-[#1B1D21] border-[#2C2F36]'
    : isSepia
      ? 'bg-[#F4ECD8] border-[#DFD4BA]'
      : 'bg-[#F8F8F8] border-[#E5E5E5]';

  const dividerColor = isDark
    ? 'bg-[#2E3138]'
    : isSepia
      ? 'bg-[#DFD4BA]'
      : 'bg-[#DFDFDF]';

  const getBtnClass = (active: boolean) => {
    if (active) {
      return isDark
        ? 'bg-[#C9B58C] text-[#16171A]'
        : 'bg-[#222222] text-white';
    }
    return isDark
      ? 'text-[#B5BAC6] hover:bg-white/10 hover:text-white'
      : isSepia
        ? 'text-[#5C4B37] hover:bg-[#EAE0C8] hover:text-[#2A2118]'
        : 'text-[#555555] hover:bg-[#EAEAEA] hover:text-[#222222]';
  };

  const footerBg = isDark
    ? 'bg-[#1B1D21] border-[#2C2F36] text-[#9AA0AC]'
    : isSepia
      ? 'bg-[#F4ECD8] border-[#DFD4BA] text-[#6B5A45]'
      : 'bg-[#FAFAFA] border-[#EEEEEE] text-[#777777]';

  return (
    <div className={`flex flex-col h-full min-h-0 ${containerBg} ${className}`}>
      {/* Clean Single-Row Editorial Formatting Toolbar */}
      <div
        role="toolbar"
        aria-label="Note formatting controls"
        className={`flex items-center gap-1 px-3 py-2 border-b sticky top-0 z-10 overflow-x-auto no-scrollbar shrink-0 ${toolbarBg}`}
      >
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            toggleBlockTag('H3');
          }}
          aria-pressed={formats.heading}
          className={`flex items-center justify-center min-w-[34px] min-h-[34px] p-1.5 rounded-[2px] transition-colors cursor-pointer shrink-0 touch-manipulation ${getBtnClass(formats.heading)}`}
          title="Section Heading"
          aria-label="Toggle section heading"
        >
          <Heading2 className="w-4 h-4" />
        </button>

        <div className={`w-px h-4 mx-1 shrink-0 ${dividerColor}`} aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('bold');
          }}
          aria-pressed={formats.bold}
          className={`flex items-center justify-center min-w-[34px] min-h-[34px] p-1.5 rounded-[2px] transition-colors cursor-pointer shrink-0 touch-manipulation ${getBtnClass(formats.bold)}`}
          title="Bold (Ctrl+B)"
          aria-label="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('italic');
          }}
          aria-pressed={formats.italic}
          className={`flex items-center justify-center min-w-[34px] min-h-[34px] p-1.5 rounded-[2px] transition-colors cursor-pointer shrink-0 touch-manipulation ${getBtnClass(formats.italic)}`}
          title="Italic (Ctrl+I)"
          aria-label="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('underline');
          }}
          aria-pressed={formats.underline}
          className={`flex items-center justify-center min-w-[34px] min-h-[34px] p-1.5 rounded-[2px] transition-colors cursor-pointer shrink-0 touch-manipulation ${getBtnClass(formats.underline)}`}
          title="Underline (Ctrl+U)"
          aria-label="Underline"
        >
          <Underline className="w-4 h-4" />
        </button>

        <div className={`w-px h-4 mx-1 shrink-0 ${dividerColor}`} aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            toggleBlockTag('BLOCKQUOTE');
          }}
          aria-pressed={formats.quote}
          className={`flex items-center justify-center min-w-[34px] min-h-[34px] p-1.5 rounded-[2px] transition-colors cursor-pointer shrink-0 touch-manipulation ${getBtnClass(formats.quote)}`}
          title="Quote Excerpt"
          aria-label="Toggle quote block"
        >
          <Quote className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('insertUnorderedList');
          }}
          aria-pressed={formats.unorderedList}
          className={`flex items-center justify-center min-w-[34px] min-h-[34px] p-1.5 rounded-[2px] transition-colors cursor-pointer shrink-0 touch-manipulation ${getBtnClass(formats.unorderedList)}`}
          title="Bullet List"
          aria-label="Bullet list"
        >
          <List className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand('insertOrderedList');
          }}
          aria-pressed={formats.orderedList}
          className={`flex items-center justify-center min-w-[34px] min-h-[34px] p-1.5 rounded-[2px] transition-colors cursor-pointer shrink-0 touch-manipulation ${getBtnClass(formats.orderedList)}`}
          title="Numbered List"
          aria-label="Numbered list"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <div className={`w-px h-4 mx-1 shrink-0 ${dividerColor}`} aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            toggleRtlBlock();
          }}
          aria-pressed={formats.rtl}
          className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-[2px] text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap touch-manipulation ${getBtnClass(formats.rtl)}`}
          title="Toggle Arabic / Right-to-Left paragraph"
          aria-label="Toggle Arabic right-to-left paragraph"
        >
          <AlignRight className="w-3.5 h-3.5" />
          <span className="font-arabic text-sm leading-none">عربي</span>
        </button>
      </div>

      {/* Editable Writing Canvas */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Study note editor"
          onInput={emitChange}
          onBlur={emitChange}
          onKeyUp={refreshActiveFormats}
          onMouseUp={refreshActiveFormats}
          onPaste={handlePaste}
          className={`rich-text-editor note-rich-text w-full max-w-[72ch] px-5 sm:px-7 py-5 focus:outline-none font-serif text-[16px] leading-[1.78] min-h-[220px] selection:bg-[#B2A07A]/30 ${
            isDark
              ? 'note-editor-dark text-[#EAEAEA]'
              : isSepia
                ? 'note-editor-sepia text-[#2A2118]'
                : 'text-[#292929]'
          }`}
          data-placeholder={placeholder}
        />
      </div>

      {/* Subtle Save & Word Count Footer */}
      {!hideFooter && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-2 border-t text-[11px] font-sans shrink-0 tabular-nums ${footerBg}`}
          aria-live="polite"
        >
          <span>
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
          <span>{savedTimeLabel ? `Saved · ${savedTimeLabel}` : 'Autosaves on this device'}</span>
        </div>
      )}
    </div>
  );
}
