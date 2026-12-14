import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Highlighter,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { MOCK_DATA, ContentItem } from '../data';
import { HighlightColor, PassageHighlight } from '../hooks/useHighlights';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';

interface StudyHighlightsTabProps {
  highlights: PassageHighlight[];
  onUpdateHighlight: (
    id: string,
    patch: Partial<Pick<PassageHighlight, 'note' | 'color'>>
  ) => void;
  onDeleteHighlight: (id: string) => PassageHighlight | null;
  onRestoreHighlight: (item: PassageHighlight) => void;
}

const COLOR_SWATCHES: { id: HighlightColor; label: string; dotClass: string; quoteBg: string }[] = [
  {
    id: 'gold',
    label: 'Archival Gold',
    dotClass: 'bg-[#C9A85C]',
    quoteBg: 'bg-[#FBF6E8] border-[#E4D5B0]',
  },
  {
    id: 'sage',
    label: 'Olive Sage',
    dotClass: 'bg-[#6F8F72]',
    quoteBg: 'bg-[#F2F7F2] border-[#C9DBC9]',
  },
  {
    id: 'slate',
    label: 'Ink Slate',
    dotClass: 'bg-[#64748B]',
    quoteBg: 'bg-[#F4F6F9] border-[#CFD8E3]',
  },
];

const DOC_MAP = new Map<string, ContentItem>(MOCK_DATA.map((d) => [d.id, d]));

export function StudyHighlightsTab({
  highlights,
  onUpdateHighlight,
  onDeleteHighlight,
  onRestoreHighlight,
}: StudyHighlightsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [colorFilter, setColorFilter] = useState<'all' | HighlightColor>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [undoItem, setUndoItem] = useState<PassageHighlight | null>(null);

  const filteredHighlights = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return highlights.filter((hl) => {
      if (colorFilter !== 'all' && hl.color !== colorFilter) return false;
      if (!q) return true;
      const doc = DOC_MAP.get(hl.documentId);
      const hay = [hl.excerpt, hl.note, hl.sectionLabel, doc?.title, doc?.author, doc?.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [highlights, searchQuery, colorFilter]);

  const handleStartEdit = (hl: PassageHighlight) => {
    setEditingId(hl.id);
    setDraftNote(hl.note);
  };

  const handleSaveEdit = (hlId: string) => {
    onUpdateHighlight(hlId, { note: draftNote });
    setEditingId(null);
    setDraftNote('');
  };

  const handleDelete = (hlId: string) => {
    const removed = onDeleteHighlight(hlId);
    if (removed) {
      setUndoItem(removed);
    }
  };

  if (highlights.length === 0) {
    return (
      <div className="bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] p-10 sm:p-14 text-center max-w-2xl mx-auto space-y-3">
        <Highlighter className="w-7 h-7 text-[#8E7B55] mx-auto" />
        <h2 className="font-heading text-xl font-semibold text-[#222222]">
          No Passage Highlights Yet
        </h2>
        <p className="text-sm text-[#555555] leading-relaxed">
          While reading any quote, poem, or structured essay, select a passage of text and choose{' '}
          <strong className="text-[#222222]">Highlight</strong> to save it here with an optional reflection and a one-click jump back to the exact line.
        </p>
        <div className="pt-2">
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors"
          >
            <span>Explore the Library</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#B2A07A]" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Undo Banner */}
      {undoItem && (
        <div className="bg-[#222222] text-white px-4 py-2.5 rounded-[2px] flex items-center justify-between gap-3 text-xs">
          <span>Passage highlight removed.</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onRestoreHighlight(undoItem);
                setUndoItem(null);
              }}
              className="inline-flex items-center gap-1 font-semibold text-[#B2A07A] hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => setUndoItem(null)}
              aria-label="Dismiss notice"
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Search & Color Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E5E5]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved passages or linked notes…"
            aria-label="Search passage highlights"
            className="w-full h-10 pl-9 pr-8 bg-white border border-[#D8D8D8] focus:border-[#222222] rounded-[2px] text-sm text-[#222222] placeholder-[#888888] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear highlight search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#222222] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#666666] mr-1">
            Color:
          </span>
          <button
            type="button"
            onClick={() => setColorFilter('all')}
            className={`px-2.5 py-1 text-xs font-semibold border rounded-[2px] cursor-pointer transition-colors ${
              colorFilter === 'all'
                ? 'bg-[#222222] text-white border-[#222222]'
                : 'bg-white text-[#555555] border-[#D8D8D8] hover:border-[#222222]'
            }`}
          >
            All
          </button>
          {COLOR_SWATCHES.map((sw) => (
            <button
              key={sw.id}
              type="button"
              onClick={() => setColorFilter(sw.id)}
              title={sw.label}
              aria-label={`Filter by ${sw.label}`}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded-[2px] cursor-pointer transition-colors ${
                colorFilter === sw.id
                  ? 'bg-[#222222] text-white border-[#222222]'
                  : 'bg-white text-[#555555] border-[#D8D8D8] hover:border-[#222222]'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${sw.dotClass}`} aria-hidden="true" />
              <span className="hidden sm:inline">{sw.label.split(' ')[1]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Highlights List */}
      {filteredHighlights.length === 0 ? (
        <div className="text-center py-10 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] text-sm text-[#555555]">
          No highlights matched your filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHighlights.map((hl) => {
            const doc = DOC_MAP.get(hl.documentId);
            const swatch = COLOR_SWATCHES.find((s) => s.id === hl.color) || COLOR_SWATCHES[0];
            const isArabic = /[\u0600-\u06FF]/.test(hl.excerpt);
            const isEditing = editingId === hl.id;
            const jumpHref = doc
              ? `${getItemPath(doc)}?highlight=${encodeURIComponent(hl.id)}`
              : `/viewer/${hl.documentId}?highlight=${encodeURIComponent(hl.id)}`;

            return (
              <article
                key={hl.id}
                className="bg-white border border-[#E5E5E5] rounded-[2px] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#EEEEEE]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#8E7B55]">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${swatch.dotClass}`} />
                      <span>{doc?.category || 'Archive'}</span>
                      {hl.sectionLabel && (
                        <>
                          <span className="text-[#CCCCCC]">&middot;</span>
                          <span className="text-[#666666] truncate">{hl.sectionLabel}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-heading text-base sm:text-lg font-semibold text-[#222222] mt-0.5">
                      {doc ? toCurlyQuotes(doc.title) : `Document #${hl.documentId}`}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={jumpHref}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#222222] hover:bg-[#333333] text-white text-[11px] font-semibold uppercase tracking-[0.07em] rounded-[2px] transition-colors whitespace-nowrap"
                    >
                      <span>Jump to passage</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#B2A07A]" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(hl.id)}
                      title="Delete highlight"
                      aria-label="Delete highlight"
                      className="p-1.5 text-[#777777] hover:text-red-700 border border-transparent hover:border-red-200 rounded-[2px] cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Highlighted Passage Excerpt */}
                <blockquote
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className={`p-4 border rounded-[2px] ${swatch.quoteBg} ${
                    isArabic
                      ? 'font-arabic text-xl leading-[2.1] text-right text-[#222222]'
                      : 'font-serif text-[15.5px] leading-relaxed text-[#222222]'
                  }`}
                >
                  {isArabic ? hl.excerpt : `“${toCurlyQuotes(hl.excerpt)}”`}
                </blockquote>

                {/* Linked Note Section */}
                {isEditing ? (
                  <div className="space-y-2.5">
                    <textarea
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      rows={3}
                      placeholder="Write a personal note or benefit tied to this passage…"
                      className="w-full p-3 text-sm bg-white border border-[#222222] rounded-[2px] focus:outline-none text-[#222222]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {COLOR_SWATCHES.map((sw) => (
                          <button
                            key={sw.id}
                            type="button"
                            onClick={() => onUpdateHighlight(hl.id, { color: sw.id })}
                            className={`w-5 h-5 rounded-full ${sw.dotClass} cursor-pointer ${
                              hl.color === sw.id ? 'ring-2 ring-offset-2 ring-[#222222]' : 'opacity-65 hover:opacity-100'
                            }`}
                            aria-label={`Set color to ${sw.label}`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 text-xs text-[#666666] hover:text-[#222222] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(hl.id)}
                          className="px-3.5 py-1.5 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.07em] rounded-[2px] cursor-pointer"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
                    {hl.note ? (
                      <p className="text-sm text-[#444444] leading-relaxed whitespace-pre-wrap flex-1">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#8E7B55] mr-2">
                          Note:
                        </span>
                        {hl.note}
                      </p>
                    ) : (
                      <p className="text-xs italic text-[#888888]">No linked note added yet.</p>
                    )}

                    <div className="flex items-center gap-3 text-xs shrink-0">
                      <span className="text-[#888888] tabular-nums">
                        {new Date(hl.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(hl)}
                        className="font-semibold text-[#8E7B55] hover:text-[#222222] underline underline-offset-4 cursor-pointer"
                      >
                        {hl.note ? 'Edit note' : 'Add note'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
