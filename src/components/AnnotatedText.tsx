import { useState, useRef, useEffect, useMemo, type ReactNode } from 'react';
import { useGlossary } from '../hooks/useGlossary';
import { GlossaryTerm } from '../types/glossary';
import { BookOpen, X, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toCurlyQuotes } from '../utils/typography';
import { copyTextToClipboard } from '../utils/clipboard';

interface AnnotatedTextProps {
  text: string;
  className?: string;
  theme?: 'cream' | 'light' | 'dark' | 'sepia';
}

interface TermPopoverState {
  term: GlossaryTerm;
  rect: DOMRect;
}

function formatPopoverQuote(quote: string): string {
  const trimmed = quote.trim();
  if (/^[“‘"]/.test(trimmed)) return trimmed;
  return `“${trimmed}”`;
}

export function AnnotatedText({
  text: rawText,
  className = '',
  theme = 'light',
}: AnnotatedTextProps) {
  const text = useMemo(() => toCurlyQuotes(rawText), [rawText]);
  const { terms } = useGlossary();
  const [activePopover, setActivePopover] = useState<TermPopoverState | null>(null);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isSepia = theme === 'sepia' || theme === 'cream';
  const isDark = theme === 'dark';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePopover(null);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (activePopover) {
        const target = e.target as HTMLElement;
        if (!target.closest('.glossary-popover') && !target.closest('.glossary-trigger')) {
          setActivePopover(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activePopover]);

  const { termLookup, regex } = useMemo(() => {
    const lookup = new Map<string, GlossaryTerm>();
    const patternSet = new Set<string>();

    for (const termObj of terms) {
      const candidates = [termObj.term, ...(termObj.aliases || [])];
      for (const raw of candidates) {
        const cleaned = raw.trim();
        if (cleaned.length < 3) continue;
        const variants = [cleaned, toCurlyQuotes(cleaned)];
        for (const variant of variants) {
          const lower = variant.toLowerCase();
          if (!lookup.has(lower)) {
            lookup.set(lower, termObj);
          }
          patternSet.add(variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        }
      }
    }

    const patterns = Array.from(patternSet).sort((a, b) => b.length - a.length);

    if (patterns.length === 0) {
      return { termLookup: lookup, regex: null };
    }

    try {
      const regexPattern = new RegExp(
        `(?<=^|[^\\p{L}\\p{N}])(${patterns.join('|')})(?=[^\\p{L}\\p{N}]|$)`,
        'gui'
      );
      return { termLookup: lookup, regex: regexPattern };
    } catch {
      return { termLookup: lookup, regex: null };
    }
  }, [terms]);

  const renderedContent = useMemo(() => {
    if (!regex || !text) return text;

    const parts: ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    regex.lastIndex = 0;

    let keyIdx = 0;
    while ((match = regex.exec(text)) !== null) {
      const matchedStr = match[0];
      if (!matchedStr) {
        regex.lastIndex++;
        continue;
      }
      const matchStart = match.index;
      const matchEnd = matchStart + matchedStr.length;

      if (matchStart > lastIndex) {
        parts.push(text.substring(lastIndex, matchStart));
      }

      const termData = termLookup.get(matchedStr.toLowerCase());

      if (termData) {
        parts.push(
          <button
            key={`term-${keyIdx++}`}
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              setCopied(false);
              setActivePopover({ term: termData, rect });
            }}
            className="glossary-trigger inline border-b border-dotted border-[#8E7B55] hover:border-solid hover:bg-[#B2A07A]/15 text-inherit font-medium cursor-help transition-colors px-0.5"
            title={`Lexicon entry: ${termData.term}`}
          >
            {matchedStr}
          </button>
        );
      } else {
        parts.push(matchedStr);
      }

      lastIndex = matchEnd;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts;
  }, [text, regex, termLookup]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {renderedContent}

      {activePopover && (
        <div
          className="glossary-popover fixed z-50 w-[calc(100vw-32px)] max-w-md p-5 rounded-[2px] shadow-2xl border text-left max-h-[80vh] overflow-y-auto"
          style={{
            top: Math.max(16, Math.min(window.innerHeight - 360, activePopover.rect.bottom + 8)),
            left: Math.max(16, Math.min(window.innerWidth - 440, activePopover.rect.left - 24)),
            backgroundColor: isDark ? '#1E2024' : isSepia ? '#FBF8F1' : '#FFFFFF',
            borderColor: isDark ? '#2E3138' : isSepia ? '#DFD4BA' : '#E2DFD9',
            color: isDark ? '#EAEAEA' : isSepia ? '#2A2118' : '#222222',
          }}
        >
          {/* Header */}
          <div
            className={`flex items-start justify-between gap-3 pb-3 mb-3 border-b ${
              isDark ? 'border-[#2E3138]' : isSepia ? 'border-[#E5DAC0]' : 'border-[#E6E4DF]'
            }`}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h4 className="font-heading text-[19px] font-semibold leading-snug">
                  {activePopover.term.term}
                </h4>
                {activePopover.term.arabic && (
                  <span
                    className={`font-arabic text-[20px] ${
                      isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]'
                    }`}
                    dir="rtl"
                  >
                    {activePopover.term.arabic}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-1 text-[12px]">
                <span className={isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]'}>
                  {activePopover.term.category}
                </span>
                {activePopover.term.linguisticRoot && (
                  <>
                    <span aria-hidden="true" className="opacity-40">
                      ·
                    </span>
                    <span className="opacity-75">Root: {activePopover.term.linguisticRoot}</span>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActivePopover(null)}
              className="p-1 opacity-60 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
              aria-label="Close lexicon definition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-3">
            <p className="font-serif text-[15.5px] leading-[1.72]">
              {activePopover.term.definition}
            </p>

            {activePopover.term.quote ? (
              <figure
                className={`px-3.5 py-2.5 border-y ${
                  isDark
                    ? 'bg-white/5 border-[#2E3138]'
                    : isSepia
                      ? 'bg-[#F3ECDC] border-[#E5DAC0]'
                      : 'bg-[#FAF9F6] border-[#E6E4DF]'
                }`}
              >
                <blockquote className="font-serif italic text-[14.5px] leading-[1.68]">
                  {formatPopoverQuote(activePopover.term.quote)}
                </blockquote>
                {activePopover.term.quoteAttribution && (
                  <figcaption className="mt-1 text-[12px] opacity-70">
                    — {activePopover.term.quoteAttribution}
                  </figcaption>
                )}
              </figure>
            ) : (
              activePopover.term.context && (
                <p className="font-serif text-[14px] leading-[1.65] opacity-85">
                  <span className="font-heading font-semibold text-[12.5px] mr-1 opacity-90">
                    Note:
                  </span>
                  {activePopover.term.context}
                </p>
              )
            )}

            {activePopover.term.source && (
              <p className="text-[12px] opacity-70 leading-snug">
                Source: <span className="italic">{activePopover.term.source}</span>
              </p>
            )}
          </div>

          {/* Footer */}
          <div
            className={`mt-3.5 pt-2.5 border-t flex justify-between items-center text-[12.5px] ${
              isDark ? 'border-[#2E3138]' : isSepia ? 'border-[#E5DAC0]' : 'border-[#E6E4DF]'
            }`}
          >
            <Link
              to={`/glossary?term=${encodeURIComponent(activePopover.term.id)}`}
              onClick={() => setActivePopover(null)}
              className={`inline-flex items-center gap-1.5 font-medium hover:underline ${
                isDark ? 'text-[#C9B58C]' : 'text-[#222222]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Open in Lexicon</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                const t = activePopover.term;
                const copyText = `${t.term}${t.arabic ? ` (${t.arabic})` : ''}: ${t.definition}${t.quote ? `\n\n${formatPopoverQuote(t.quote)}${t.quoteAttribution ? ` — ${t.quoteAttribution}` : ''}` : ''}${t.source ? `\n\nSource: ${t.source}` : ''}`;
                void copyTextToClipboard(copyText);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] border text-[12px] font-medium transition-colors cursor-pointer ${
                isDark
                  ? 'border-[#3A3E47] hover:border-[#C9B58C]'
                  : 'border-[#DFDCD5] hover:border-[#222222]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <span>Copy</span>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
