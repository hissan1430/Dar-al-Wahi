import { useState, useEffect, useMemo, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  useGlossary,
  getGlossaryInitialLetter,
} from '../hooks/useGlossary';
import { GlossaryCategory, GlossaryTerm } from '../types/glossary';
import { toCurlyQuotes } from '../utils/typography';
import { copyTextToClipboard } from '../utils/clipboard';
import { getItemPath } from '../utils/slugs';
import {
  formatContentTypeLabel,
  getGlossarySourceLinks,
  getRelatedArchiveItemsForGlossaryTerm,
} from '../utils/archiveIndex';
import {
  Search,
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  X,
  Check,
  RotateCcw,
  Copy,
  ArrowUpRight,
  List,
} from 'lucide-react';

const DISCIPLINES: (GlossaryCategory | 'All')[] = [
  'All',
  'ʿAqīdah',
  'Ḥadīth',
  'Sects & Groups',
  'Manhaj',
  'Uṣūl',
  'Fiqh',
  'Tafsīr',
  'Heart-Softeners',
  'General',
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const EMPTY_FORM = {
  term: '',
  arabic: '',
  transliteration: '',
  linguisticRoot: '',
  category: 'ʿAqīdah' as GlossaryCategory,
  definition: '',
  quote: '',
  quoteAttribution: '',
  context: '',
  aliases: '',
  source: '',
};

function formatLexiconQuote(quote: string): string {
  const trimmed = quote.trim();
  if (/^[“‘"]/.test(trimmed)) return trimmed;
  return `“${trimmed}”`;
}

export function Glossary() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    termsById,
    filteredTerms,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedLetter,
    setSelectedLetter,
    categoryCounts,
    availableLetters,
    addTerm,
    updateTerm,
    deleteTerm,
    resetToDefaults,
    totalCount,
  } = useGlossary();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileIndexOpen, setIsMobileIndexOpen] = useState(false);
  const [editingTerm, setEditingTerm] = useState<GlossaryTerm | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [pendingScrollId, setPendingScrollId] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  // Support deep linking via /glossary?term=<id>
  useEffect(() => {
    const targetId = searchParams.get('term');
    if (targetId && termsById.has(targetId)) {
      setSearchQuery('');
      setSelectedCategory('All');
      setSelectedLetter('All');
      setPendingScrollId(targetId);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, termsById, setSearchQuery, setSelectedCategory, setSelectedLetter, setSearchParams]);

  // Execute smooth scroll & subtle highlight once target entry is rendered in DOM
  useEffect(() => {
    if (!pendingScrollId) return;
    const raf = window.requestAnimationFrame(() => {
      const el = document.getElementById(`term-${pendingScrollId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedId(pendingScrollId);
        setPendingScrollId(null);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pendingScrollId, filteredTerms]);

  useEffect(() => {
    if (!highlightedId) return;
    const timer = window.setTimeout(() => setHighlightedId(null), 2200);
    return () => window.clearTimeout(timer);
  }, [highlightedId]);

  useEffect(() => {
    if (!isModalOpen && !isMobileIndexOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setIsMobileIndexOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isModalOpen, isMobileIndexOpen]);

  const jumpToTerm = (id: string) => {
    const currentlyVisible = filteredTerms.some((t) => t.id === id);
    if (!currentlyVisible) {
      setSearchQuery('');
      setSelectedCategory('All');
      setSelectedLetter('All');
    }
    setPendingScrollId(id);
  };

  const isSearching = searchQuery.trim().length > 0;

  // Group entries alphabetically when not actively searching
  const groupedEntries = useMemo(() => {
    if (isSearching) {
      return [{ letter: '', items: filteredTerms }];
    }
    const groups: { letter: string; items: GlossaryTerm[] }[] = [];
    const map = new Map<string, GlossaryTerm[]>();
    for (const item of filteredTerms) {
      const letter = getGlossaryInitialLetter(item.term);
      if (!map.has(letter)) {
        const list: GlossaryTerm[] = [];
        map.set(letter, list);
        groups.push({ letter, items: list });
      }
      map.get(letter)!.push(item);
    }
    return groups;
  }, [filteredTerms, isSearching]);

  const handleOpenAdd = () => {
    setFormData(EMPTY_FORM);
    setEditingTerm(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (term: GlossaryTerm) => {
    setEditingTerm(term);
    setFormData({
      term: term.term,
      arabic: term.arabic || '',
      transliteration: term.transliteration || '',
      linguisticRoot: term.linguisticRoot || '',
      category: term.category,
      definition: term.definition,
      quote: term.quote || '',
      quoteAttribution: term.quoteAttribution || '',
      context: term.context || '',
      aliases: (term.aliases || []).join(', '),
      source: term.source || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.term.trim() || !formData.definition.trim()) return;

    const aliasList = formData.aliases
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      term: toCurlyQuotes(formData.term.trim()),
      arabic: formData.arabic.trim() || undefined,
      transliteration: formData.transliteration.trim()
        ? toCurlyQuotes(formData.transliteration.trim())
        : undefined,
      linguisticRoot: formData.linguisticRoot.trim()
        ? toCurlyQuotes(formData.linguisticRoot.trim())
        : undefined,
      category: formData.category,
      definition: toCurlyQuotes(formData.definition.trim()),
      quote: formData.quote.trim() ? toCurlyQuotes(formData.quote.trim()) : undefined,
      quoteAttribution: formData.quoteAttribution.trim()
        ? toCurlyQuotes(formData.quoteAttribution.trim())
        : undefined,
      context: formData.context.trim() ? toCurlyQuotes(formData.context.trim()) : undefined,
      aliases: aliasList.length > 0 ? aliasList : [formData.term.trim().toLowerCase()],
      source: formData.source.trim() ? toCurlyQuotes(formData.source.trim()) : undefined,
    };

    if (editingTerm) {
      updateTerm(editingTerm.id, payload);
    } else {
      addTerm(payload);
    }

    setIsModalOpen(false);
  };

  const handleCopy = (item: GlossaryTerm) => {
    const lines: string[] = [
      `${item.term}${item.arabic ? ` (${item.arabic})` : ''}`,
      `Discipline: ${item.category}${item.linguisticRoot ? ` · Root: ${item.linguisticRoot}` : ''}`,
      '',
      item.definition,
    ];
    if (item.quote) {
      lines.push('', formatLexiconQuote(item.quote));
      if (item.quoteAttribution) lines.push(`— ${item.quoteAttribution}`);
    }
    if (item.context) {
      lines.push('', `Note: ${item.context}`);
    }
    if (item.source) {
      lines.push('', `Primary Source: ${item.source}`);
    }
    void copyTextToClipboard(lines.join('\n'));
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLetter('All');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
      {/* Editorial Lexicon Masthead */}
      <header className="space-y-5 sm:space-y-6 pb-5 sm:pb-6 border-b border-[#E6E4DF]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#8E7B55] tabular-nums">
              <span>Classical Reference Lexicon</span>
              <span aria-hidden="true">·</span>
              <span>{totalCount} Entries</span>
              <span aria-hidden="true">·</span>
              <span>9 Disciplines</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 sm:gap-x-4 gap-y-1">
              <h1 className="font-heading text-[26px] sm:text-[38px] font-semibold text-[#1E1E1E] leading-tight tracking-[-0.015em]">
                Lexicon of Classical Terms
              </h1>
              <span
                className="font-arabic text-[22px] sm:text-[28px] text-[#8E7B55] font-normal"
                dir="rtl"
              >
                المُعْجَمُ العِلْمِيّ
              </span>
            </div>

            <p className="font-serif text-[15.5px] sm:text-[17px] text-[#555555] leading-relaxed pt-0.5">
              Terminological definitions, Arabic roots, verbatim statements of the Salaf, and
              verified primary sources across creed, ḥadīth criticism, methodology, jurisprudence,
              and exegesis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center justify-center gap-2 px-4 min-h-[40px] bg-[#222222] hover:bg-[#333333] text-white text-[13px] font-medium rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#C9B58C]" />
              <span>Add Entry</span>
            </button>

            {confirmingReset ? (
              <div className="inline-flex items-center gap-1.5 bg-[#F8F7F4] border border-[#DFDCD5] px-2.5 py-1.5 rounded-[2px] text-[12px]">
                <span className="text-[#444444]">Restore defaults?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetToDefaults();
                    resetAllFilters();
                    setConfirmingReset(false);
                  }}
                  className="px-2 py-0.5 bg-[#222222] text-white rounded-[2px] hover:bg-[#333333] cursor-pointer whitespace-nowrap"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-1.5 py-0.5 text-[#666666] hover:text-[#222222] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] text-[13px] text-[#555555] hover:text-[#222222] bg-white border border-[#E2DFD9] hover:border-[#B2A07A] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
                title="Restore default lexicon entries"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Input + Live Summary + Mobile Index Trigger */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (selectedLetter !== 'All') setSelectedLetter('All');
              }}
              placeholder="Search headwords, Arabic, roots, or spellings (e.g. tadlees, taweel)…"
              className="w-full pl-10 pr-16 py-2.5 min-h-[44px] bg-white border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[15px] text-[#222222] placeholder-[#888888] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2 min-h-[36px] text-[13px] text-[#666666] hover:text-[#222222] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-[13px] text-[#666666] tabular-nums shrink-0">
            <div className="flex items-center gap-2">
              <span>
                Showing <strong className="font-semibold text-[#222222]">{filteredTerms.length}</strong>{' '}
                {filteredTerms.length === 1 ? 'entry' : 'entries'}
              </span>
              {isSearching && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8E7B55]">Ranked</span>
                </>
              )}
            </div>

            {filteredTerms.length > 0 && (
              <button
                type="button"
                onClick={() => setIsMobileIndexOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 min-h-[38px] bg-white border border-[#D8D5CE] hover:border-[#222222] text-[#222222] text-[13px] font-medium rounded-[2px] transition-colors cursor-pointer shrink-0"
              >
                <List className="w-3.5 h-3.5 text-[#8E7B55]" />
                <span>Index</span>
              </button>
            )}
          </div>
        </div>

        {/* Discipline Navigation Tabs */}
        <nav
          aria-label="Filter lexicon by discipline"
          className="border-b border-[#E6E4DF] overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          <div className="flex items-center gap-5 sm:gap-6 min-w-max">
            {DISCIPLINES.map((discipline) => {
              const active = selectedCategory === discipline;
              const count = categoryCounts[discipline] ?? 0;
              return (
                <button
                  key={discipline}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(discipline);
                    setSelectedLetter('All');
                  }}
                  className={`py-2.5 text-[14px] border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-baseline gap-1.5 ${
                    active
                      ? 'border-[#8E7B55] text-[#1E1E1E] font-semibold'
                      : 'border-transparent text-[#666666] hover:text-[#1E1E1E]'
                  }`}
                >
                  <span>{discipline}</span>
                  <span
                    className={`text-[12px] tabular-nums ${
                      active ? 'text-[#8E7B55]' : 'text-[#999999]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Alphabetical A–Z Index Strip */}
        <div
          aria-label="Filter lexicon alphabetically"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1"
        >
          <button
            type="button"
            onClick={() => setSelectedLetter('All')}
            className={`px-3 h-9 sm:h-7 sm:px-2.5 text-[13px] rounded-[2px] transition-colors cursor-pointer shrink-0 ${
              selectedLetter === 'All'
                ? 'bg-[#222222] text-white font-medium'
                : 'text-[#555555] hover:text-[#1E1E1E] hover:bg-[#F3F1EC]'
            }`}
          >
            A–Z
          </button>
          <span className="text-[#D8D5CE] mx-1 select-none" aria-hidden="true">
            |
          </span>
          {ALPHABET.map((letter) => {
            const hasItems = availableLetters.has(letter);
            const active = selectedLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                disabled={!hasItems}
                onClick={() => setSelectedLetter(active ? 'All' : letter)}
                className={`min-w-[36px] h-9 sm:min-w-0 sm:w-7 sm:h-7 flex items-center justify-center text-[13px] rounded-[2px] transition-colors shrink-0 ${
                  active
                    ? 'bg-[#8E7B55] text-white font-semibold cursor-pointer'
                    : hasItems
                      ? 'text-[#333333] hover:bg-[#F3F1EC] hover:text-[#1E1E1E] cursor-pointer'
                      : 'text-[#CCCCCC] cursor-default'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Lexicon Workspace */}
      {filteredTerms.length === 0 ? (
        <div className="py-20 text-center border border-[#E6E4DF] bg-[#FAF9F6] rounded-[2px] px-6">
          <BookOpen className="w-7 h-7 text-[#8E7B55] mx-auto mb-3 stroke-[1.5]" />
          <h2 className="font-heading text-xl font-semibold text-[#1E1E1E]">
            No matching entries
          </h2>
          <p className="font-serif text-[16px] text-[#666666] mt-1.5 max-w-md mx-auto">
            No lexicon headwords match your current search or discipline filter. Try searching
            without diacritics or reset the active filters.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-5 px-4 py-2 bg-[#222222] hover:bg-[#333333] text-white text-[13px] font-medium rounded-[2px] transition-colors cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Sticky Lexicon Directory (Desktop) */}
          <aside
            aria-label="Lexicon headword index"
            className="hidden lg:block lg:col-span-4 lg:sticky lg:top-6 border-r border-[#E6E4DF] pr-5"
          >
            <div className="flex items-baseline justify-between pb-3 mb-2 border-b border-[#E6E4DF]">
              <span className="text-[13px] font-semibold text-[#1E1E1E]">Headword Index</span>
              <span className="text-[12px] text-[#777777] tabular-nums">
                {filteredTerms.length} listed
              </span>
            </div>

            <ul className="max-h-[calc(100vh-11rem)] overflow-y-auto divide-y divide-[#F0EEE9] pr-1">
              {filteredTerms.map((item) => {
                const isActive = highlightedId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => jumpToTerm(item.id)}
                      className={`w-full text-left py-2.5 px-2 -mx-2 rounded-[2px] flex items-baseline justify-between gap-3 transition-colors cursor-pointer group ${
                        isActive ? 'bg-[#F6F3EC]' : 'hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span
                          className={`block text-[14.5px] leading-snug truncate transition-colors ${
                            isActive
                              ? 'text-[#8E7B55] font-semibold'
                              : 'text-[#222222] group-hover:text-[#8E7B55]'
                          }`}
                        >
                          {item.term}
                        </span>
                        {selectedCategory === 'All' && (
                          <span className="block text-[11.5px] text-[#888888] mt-0.5">
                            {item.category}
                          </span>
                        )}
                      </div>
                      {item.arabic && (
                        <span
                          className="font-arabic text-[16px] text-[#666666] group-hover:text-[#222222] shrink-0 transition-colors"
                          dir="rtl"
                        >
                          {item.arabic}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Right Continuous Scholarly Lexicon Entries */}
          <div className="lg:col-span-8 space-y-10">
            {groupedEntries.map((group) => (
              <section key={group.letter || 'search-results'} className="space-y-0">
                {group.letter && (
                  <div className="flex items-baseline gap-4 pb-2 border-b border-[#222222]">
                    <h2 className="font-heading text-2xl font-semibold text-[#1E1E1E]">
                      {group.letter}
                    </h2>
                    <span className="text-[12.5px] text-[#777777] tabular-nums">
                      {group.items.length} {group.items.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                )}

                <div className="divide-y divide-[#E6E4DF]">
                  {group.items.map((item) => {
                    const isHighlighted = highlightedId === item.id;
                    const resolvedRelated = (item.relatedTerms || [])
                      .map((relId) => termsById.get(relId))
                      .filter((t): t is GlossaryTerm => Boolean(t));
                    const archiveWorks = getRelatedArchiveItemsForGlossaryTerm(item, 4);
                    const { books: sourceBooks, scholar: attributedScholar } =
                      getGlossarySourceLinks(item);

                    return (
                      <article
                        key={item.id}
                        id={`term-${item.id}`}
                        className={`py-6 sm:py-7 scroll-mt-10 transition-colors duration-500 ${
                          isHighlighted ? 'bg-[#FAF7F0] -mx-4 px-4 rounded-[2px]' : ''
                        }`}
                      >
                        {/* Headword & Vocalized Arabic */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4">
                          <div className="space-y-1 min-w-0">
                            <h3 className="font-heading text-[21px] sm:text-[24px] font-semibold text-[#1E1E1E] leading-snug">
                              {item.term}
                            </h3>

                            {/* Unboxed Typographic Metadata Line */}
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[13px] sm:text-[13.5px] text-[#666666]">
                              <span className="text-[#8E7B55] font-medium">{item.category}</span>
                              {item.transliteration &&
                                item.transliteration.toLowerCase() !== item.term.toLowerCase() && (
                                  <>
                                    <span aria-hidden="true" className="text-[#CCCCCC]">
                                      ·
                                    </span>
                                    <span className="italic text-[#555555]">
                                      {item.transliteration}
                                    </span>
                                  </>
                                )}
                              {item.linguisticRoot && (
                                <>
                                  <span aria-hidden="true" className="text-[#CCCCCC]">
                                    ·
                                  </span>
                                  <span className="text-[#555555]">
                                    <span className="text-[#888888]">Root:</span>{' '}
                                    {item.linguisticRoot}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:gap-1.5 shrink-0 pt-0.5 sm:pt-0">
                            {item.arabic ? (
                              <span
                                className="font-arabic text-[23px] sm:text-[27px] text-[#1E1E1E] leading-tight"
                                dir="rtl"
                              >
                                {item.arabic}
                              </span>
                            ) : (
                              <span className="sm:hidden" />
                            )}

                            {/* Quiet Entry Utility Actions */}
                            <div className="flex items-center gap-0.5 sm:gap-1 -mr-1.5 sm:mr-0">
                              <button
                                type="button"
                                onClick={() => handleCopy(item)}
                                className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 text-[#888888] hover:text-[#1E1E1E] rounded-[2px] transition-colors cursor-pointer"
                                title="Copy entry"
                                aria-label={`Copy ${item.term}`}
                              >
                                {copiedId === item.id ? (
                                  <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-700" />
                                ) : (
                                  <Copy className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEdit(item)}
                                className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 text-[#888888] hover:text-[#1E1E1E] rounded-[2px] transition-colors cursor-pointer"
                                title="Edit entry"
                                aria-label={`Edit ${item.term}`}
                              >
                                <Edit3 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                              </button>

                              {item.isCustom &&
                                (confirmingDeleteId === item.id ? (
                                  <div className="inline-flex items-center gap-1 text-[11.5px] pl-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        deleteTerm(item.id);
                                        setConfirmingDeleteId(null);
                                      }}
                                      className="px-2 py-1 bg-red-700 text-white rounded-[2px] cursor-pointer"
                                    >
                                      Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmingDeleteId(null)}
                                      className="px-1.5 py-1 text-[#666666] hover:text-[#222222] cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmingDeleteId(item.id)}
                                    className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 text-[#888888] hover:text-red-700 rounded-[2px] transition-colors cursor-pointer"
                                    title="Delete custom entry"
                                    aria-label={`Delete ${item.term}`}
                                  >
                                    <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                                  </button>
                                ))}
                            </div>
                          </div>
                        </div>

                        {/* Terminological Definition (EB Garamond book prose) */}
                        <p className="mt-3.5 sm:mt-4 font-serif text-[16.5px] sm:text-[17.5px] leading-[1.8] sm:leading-[1.82] text-[#242424] max-w-[68ch]">
                          {item.definition}
                        </p>

                        {/* Verbatim Classical Quote Block (Archival Hairline Extract — no thick left bars) */}
                        {item.quote && (
                          <figure className="mt-4 sm:mt-5 px-4 sm:px-5 py-3.5 sm:py-4 bg-[#FAF9F6] border-y border-[#E6E4DF]">
                            <blockquote className="font-serif italic text-[15.5px] sm:text-[16.5px] leading-[1.75] sm:leading-[1.78] text-[#1F1F1F] max-w-[64ch]">
                              {formatLexiconQuote(item.quote)}
                            </blockquote>
                            {item.quoteAttribution && (
                              <figcaption className="mt-2 text-[13px] text-[#666666]">
                                —{' '}
                                {attributedScholar ? (
                                  <Link
                                    to={`/scholars/${attributedScholar.slug}`}
                                    className="text-[#222222] hover:text-[#8E7B55] underline decoration-[#D4C7A8] hover:decoration-[#8E7B55] underline-offset-4 transition-colors"
                                  >
                                    {item.quoteAttribution}
                                  </Link>
                                ) : (
                                  item.quoteAttribution
                                )}
                              </figcaption>
                            )}
                          </figure>
                        )}

                        {/* Scholarly Note */}
                        {item.context && (
                          <p className="mt-4 font-serif text-[15.5px] leading-[1.75] text-[#4A4A4A] max-w-[68ch]">
                            <span className="font-heading not-italic font-semibold text-[13.5px] text-[#8E7B55] mr-1.5">
                              Scholarly Note:
                            </span>
                            {item.context}
                          </p>
                        )}

                        {/* Primary Citation, Archive Jump Links & Cross-References */}
                        {(item.source || archiveWorks.length > 0 || resolvedRelated.length > 0) && (
                          <footer className="mt-4 pt-3 border-t border-[#F0EEE9] space-y-2 text-[13px] text-[#666666]">
                            {item.source && (
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 leading-relaxed">
                                <span className="text-[#888888]">Primary Source:</span>
                                <span className="italic text-[#444444]">{item.source}</span>
                                {sourceBooks.length > 0 && (
                                  <span className="inline-flex flex-wrap items-baseline gap-x-2">
                                    {sourceBooks.slice(0, 2).map((book) => (
                                      <Link
                                        key={book.slug}
                                        to={`/sources/${book.slug}`}
                                        className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#8E7B55] hover:text-[#222222] underline decoration-[#D4C7A8] underline-offset-4 transition-colors"
                                      >
                                        <span>Inspect {book.title.split(' (')[0]}</span>
                                        <ArrowUpRight className="w-3 h-3" />
                                      </Link>
                                    ))}
                                  </span>
                                )}
                              </div>
                            )}

                            {archiveWorks.length > 0 && (
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1.5">
                                <span className="text-[#8E7B55] font-medium">In the Archive:</span>
                                {archiveWorks.map((work, idx) => (
                                  <span key={work.id} className="inline-flex items-baseline gap-2">
                                    <Link
                                      to={getItemPath(work)}
                                      className="inline-flex items-baseline gap-1 text-[#222222] hover:text-[#8E7B55] underline decoration-[#D4C7A8] hover:decoration-[#8E7B55] underline-offset-4 transition-colors"
                                    >
                                      <span>{toCurlyQuotes(work.title)}</span>
                                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E7B55] no-underline">
                                        ({formatContentTypeLabel(work.type)})
                                      </span>
                                      <ArrowUpRight className="w-3 h-3 opacity-65 self-center" />
                                    </Link>
                                    {idx < archiveWorks.length - 1 && (
                                      <span aria-hidden="true" className="text-[#CCCCCC]">
                                        ·
                                      </span>
                                    )}
                                  </span>
                                ))}
                              </div>
                            )}

                            {resolvedRelated.length > 0 && (
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                <span className="text-[#888888]">See also:</span>
                                {resolvedRelated.map((rel, idx) => (
                                  <span key={rel.id} className="inline-flex items-baseline gap-2">
                                    <button
                                      type="button"
                                      onClick={() => jumpToTerm(rel.id)}
                                      className="inline-flex items-center gap-0.5 text-[#222222] hover:text-[#8E7B55] underline decoration-[#D4C7A8] hover:decoration-[#8E7B55] underline-offset-4 transition-colors cursor-pointer"
                                    >
                                      <span>{rel.term}</span>
                                      <ArrowUpRight className="w-3 h-3 opacity-60" />
                                    </button>
                                    {idx < resolvedRelated.length - 1 && (
                                      <span aria-hidden="true" className="text-[#CCCCCC]">
                                        ·
                                      </span>
                                    )}
                                  </span>
                                ))}
                              </div>
                            )}
                          </footer>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Headword Index Bottom Sheet */}
      {isMobileIndexOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-label="Lexicon headword index"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMobileIndexOpen(false);
          }}
        >
          <div className="bg-white w-full rounded-t-xl border-t border-[#E6E4DF] shadow-2xl max-h-[78dvh] flex flex-col pb-[env(safe-area-inset-bottom)]">
            <div className="flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-[#D8D5CE]" />
            </div>
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E6E4DF] shrink-0">
              <div>
                <h2 className="font-heading text-lg font-semibold text-[#1E1E1E]">
                  Headword Index
                </h2>
                <p className="text-[12px] text-[#777777] tabular-nums">
                  {filteredTerms.length} {filteredTerms.length === 1 ? 'entry' : 'entries'} listed
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileIndexOpen(false)}
                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-[#555555] hover:text-[#1E1E1E] cursor-pointer"
                aria-label="Close headword index"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ul className="overflow-y-auto overscroll-contain divide-y divide-[#F0EEE9] px-5 py-1">
              {filteredTerms.map((item) => {
                const isActive = highlightedId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileIndexOpen(false);
                        jumpToTerm(item.id);
                      }}
                      className={`w-full min-h-[48px] text-left py-2.5 flex items-baseline justify-between gap-3 transition-colors cursor-pointer ${
                        isActive ? 'text-[#8E7B55] font-semibold' : 'text-[#222222] active:bg-[#FAF9F6]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-[15px] leading-snug truncate">{item.term}</span>
                        {selectedCategory === 'All' && (
                          <span className="block text-[12px] text-[#888888] mt-0.5">
                            {item.category}
                          </span>
                        )}
                      </div>
                      {item.arabic && (
                        <span className="font-arabic text-[18px] text-[#555555] shrink-0" dir="rtl">
                          {item.arabic}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Add / Edit Entry Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lexicon-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="bg-white rounded-t-xl sm:rounded-[2px] max-w-2xl w-full p-5 sm:p-7 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-7 shadow-2xl border-t sm:border border-[#E6E4DF] space-y-5 max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between border-b border-[#E6E4DF] pb-4">
              <div>
                <h3
                  id="lexicon-modal-title"
                  className="font-heading text-xl font-semibold text-[#1E1E1E]"
                >
                  {editingTerm ? 'Edit Lexicon Entry' : 'Add Classical Term'}
                </h3>
                <p className="text-[13px] text-[#666666] mt-0.5">
                  Quotation marks and apostrophes are formatted automatically as curly typography.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center text-[#666666] hover:text-[#1E1E1E] cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#222222] mb-1">
                    Headword (Transliterated)*
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.term}
                    onChange={(e) => setFormData({ ...formData, term: e.target.value })}
                    placeholder="e.g. Taʾwīl"
                    className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[14.5px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#222222] mb-1">
                    Arabic Script (Vocalized)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={formData.arabic}
                    onChange={(e) => setFormData({ ...formData, arabic: e.target.value })}
                    placeholder="التَّأْوِيل"
                    className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[16px] font-arabic text-right focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#222222] mb-1">
                    Transliteration / Pronunciation
                  </label>
                  <input
                    type="text"
                    value={formData.transliteration}
                    onChange={(e) => setFormData({ ...formData, transliteration: e.target.value })}
                    placeholder="e.g. at-Taʾwīl"
                    className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[14.5px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#222222] mb-1">
                    Linguistic Root &amp; Meaning
                  </label>
                  <input
                    type="text"
                    value={formData.linguisticRoot}
                    onChange={(e) => setFormData({ ...formData, linguisticRoot: e.target.value })}
                    placeholder="e.g. ʾ-w-l (أ و ل) — returning to an origin"
                    className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[14.5px] focus:outline-none"
                  />
                </div>
              </div>

              {/* Iframe-safe Discipline Selector */}
              <div>
                <span className="block text-[13px] font-medium text-[#222222] mb-1.5">
                  Discipline
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {DISCIPLINES.filter((d) => d !== 'All').map((d) => {
                    const active = formData.category === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setFormData({ ...formData, category: d as GlossaryCategory })
                        }
                        className={`px-2.5 min-h-[38px] text-[13px] rounded-[2px] border text-left transition-colors cursor-pointer truncate ${
                          active
                            ? 'bg-[#222222] text-white border-[#222222] font-medium'
                            : 'bg-[#FAF9F6] text-[#444444] border-[#E2DFD9] hover:border-[#B2A07A]'
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#222222] mb-1">
                  Terminological Definition*
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.definition}
                  onChange={(e) => setFormData({ ...formData, definition: e.target.value })}
                  placeholder="Provide the precise linguistic and terminological definition…"
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[15px] font-serif focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#222222] mb-1">
                    Verbatim Classical Quote (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.quote}
                    onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                    placeholder="Direct statement of an Imām or prophetic report…"
                    className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[14.5px] font-serif focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#222222] mb-1">
                    Quote Attribution (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.quoteAttribution}
                    onChange={(e) =>
                      setFormData({ ...formData, quoteAttribution: e.target.value })
                    }
                    placeholder="e.g. Imām Aḥmad ibn Ḥanbal (d. 241 AH)"
                    className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[14.5px] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#222222] mb-1">
                  Scholarly Note / Historical Context (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.context}
                  onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                  placeholder="Nuances in usage, distinctions among scholars, or historical background…"
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[14.5px] font-serif focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#222222] mb-1">
                    Primary Classical Source
                  </label>
                  <input
                    type="text"
                    value={formData.source}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                    placeholder="e.g. Al-Lālakāʾī, Sharḥ Uṣūl Iʿtiqād Ahl as-Sunnah, 3/432"
                    className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[14px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#222222] mb-1">
                    Search Aliases (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.aliases}
                    onChange={(e) => setFormData({ ...formData, aliases: e.target.value })}
                    placeholder="e.g. taweel, tawil, ta’wil"
                    className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#D8D5CE] focus:border-[#222222] rounded-[2px] text-[14px] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-[#E6E4DF]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white border border-[#D8D5CE] hover:border-[#222222] text-[#222222] text-[13px] font-medium rounded-[2px] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#222222] hover:bg-[#333333] text-white text-[13px] font-medium rounded-[2px] transition-colors cursor-pointer"
                >
                  {editingTerm ? 'Save Changes' : 'Add Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
