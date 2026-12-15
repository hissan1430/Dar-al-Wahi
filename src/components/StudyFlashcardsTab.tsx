import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  Layers,
  BookOpen,
  Highlighter,
  RefreshCw,
} from 'lucide-react';
import { GLOSSARY_PART_1 } from '../data/glossaryPart1';
import { GLOSSARY_PART_2 } from '../data/glossaryPart2';
import { MOCK_DATA } from '../data';
import { PassageHighlight } from '../hooks/useHighlights';
import { FlashcardProgressMap, FlashcardStatus } from '../hooks/useFlashcards';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';

interface StudyFlashcardsTabProps {
  highlights: PassageHighlight[];
  progress: FlashcardProgressMap;
  onMarkCard: (cardId: string, status: FlashcardStatus) => void;
  onResetDeck: (cardIds?: string[]) => void;
}

type DeckSource = 'glossary' | 'highlights' | 'all';
type StatusFilter = 'all' | 'unmastered' | 'review' | 'mastered';

interface StudyFlashcard {
  id: string;
  source: 'glossary' | 'highlight';
  category: string;
  frontPrimary: string;
  frontArabic?: string;
  frontSublabel?: string;
  backPrimary: string;
  backSecondary?: string;
  referenceLabel?: string;
  href: string;
  hrefLabel: string;
}

const ALL_GLOSSARY = [...GLOSSARY_PART_1, ...GLOSSARY_PART_2];
const GLOSSARY_CATEGORIES = Array.from(new Set(ALL_GLOSSARY.map((g) => g.category))).sort();

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function StudyFlashcardsTab({
  highlights,
  progress,
  onMarkCard,
  onResetDeck,
}: StudyFlashcardsTabProps) {
  const [deckSource, setDeckSource] = useState<DeckSource>('glossary');
  const [glossaryCategory, setGlossaryCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [shuffleOrder, setShuffleOrder] = useState<string[] | null>(null);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const itemMap = useMemo(() => new Map(MOCK_DATA.map((item) => [item.id, item])), []);

  const allCards = useMemo<StudyFlashcard[]>(() => {
    const glossaryCards: StudyFlashcard[] = ALL_GLOSSARY.map((term) => ({
      id: `gloss:${term.id}`,
      source: 'glossary',
      category: term.category,
      frontPrimary: term.term,
      frontArabic: term.arabic,
      frontSublabel: term.category,
      backPrimary: term.definition,
      backSecondary: term.quote ? `“${term.quote}”${term.quoteAttribution ? ` — ${term.quoteAttribution}` : ''}` : undefined,
      referenceLabel: term.source,
      href: `/glossary?term=${encodeURIComponent(term.id)}`,
      hrefLabel: 'Open in Glossary',
    }));

    const highlightCards: StudyFlashcard[] = highlights.map((hl) => {
      const doc = itemMap.get(hl.documentId);
      const docTitle = doc ? toCurlyQuotes(doc.title) : 'Archive Entry';
      const authorLine = doc?.author || doc?.speaker || doc?.category || 'Highlight';
      const hasNote = hl.note.trim().length > 0;
      return {
        id: `hl:${hl.id}`,
        source: 'highlight',
        category: doc?.category || 'Highlights',
        frontPrimary: `“${toCurlyQuotes(hl.excerpt)}”`,
        frontSublabel: hl.sectionLabel ? `${docTitle} · ${hl.sectionLabel}` : docTitle,
        backPrimary: hasNote
          ? hl.note.trim()
          : `Highlighted from ${docTitle} (${authorLine}). Add a personal reflection on this passage in the reader to turn it into an active study prompt.`,
        backSecondary: hasNote ? `${docTitle} — ${authorLine}` : doc?.citation,
        referenceLabel: doc?.citation,
        href: doc
          ? `${getItemPath(doc)}?highlight=${encodeURIComponent(hl.id)}`
          : '/study?tab=highlights',
        hrefLabel: 'Jump to Passage',
      };
    });

    return [...glossaryCards, ...highlightCards];
  }, [highlights, itemMap]);

  // Cards scoped to selected deck source + glossary category (before mastery filter)
  const scopedCards = useMemo(() => {
    return allCards.filter((card) => {
      if (deckSource === 'glossary') {
        if (card.source !== 'glossary') return false;
        if (glossaryCategory !== 'All' && card.category !== glossaryCategory) return false;
      } else if (deckSource === 'highlights') {
        if (card.source !== 'highlight') return false;
      }
      return true;
    });
  }, [allCards, deckSource, glossaryCategory]);

  const deckStats = useMemo(() => {
    let mastered = 0;
    let review = 0;
    let unseen = 0;
    for (const c of scopedCards) {
      const rec = progress[c.id];
      if (!rec) unseen++;
      else if (rec.status === 'mastered') mastered++;
      else review++;
    }
    const percent = scopedCards.length > 0 ? Math.round((mastered / scopedCards.length) * 100) : 0;
    return { total: scopedCards.length, mastered, review, unseen, percent };
  }, [scopedCards, progress]);

  const filteredDeck = useMemo(() => {
    const base = scopedCards.filter((card) => {
      const rec = progress[card.id];
      if (statusFilter === 'mastered') return rec?.status === 'mastered';
      if (statusFilter === 'review') return rec?.status === 'review';
      if (statusFilter === 'unmastered') return rec?.status !== 'mastered';
      return true;
    });

    if (!shuffleOrder) return base;
    const rank = new Map<string, number>(shuffleOrder.map((id, idx) => [id, idx]));
    return [...base].sort((a, b) => (rank.get(a.id) ?? 99999) - (rank.get(b.id) ?? 99999));
  }, [scopedCards, progress, statusFilter, shuffleOrder]);

  // Clamp card index whenever deck changes
  useEffect(() => {
    setIsFlipped(false);
    setCardIndex((prev) => {
      if (filteredDeck.length === 0) return 0;
      return Math.min(prev, filteredDeck.length - 1);
    });
  }, [filteredDeck.length, deckSource, glossaryCategory, statusFilter]);

  const currentCard = filteredDeck[cardIndex] ?? null;
  const currentRecord = currentCard ? progress[currentCard.id] : undefined;

  const goPrev = useCallback(() => {
    if (filteredDeck.length <= 1) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + filteredDeck.length) % filteredDeck.length);
  }, [filteredDeck.length]);

  const goNext = useCallback(() => {
    if (filteredDeck.length <= 1) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % filteredDeck.length);
  }, [filteredDeck.length]);

  const handleGrade = useCallback(
    (status: FlashcardStatus) => {
      if (!currentCard) return;
      onMarkCard(currentCard.id, status);
      setSessionReviewed((c) => c + 1);
      setIsFlipped(false);
      // Advance smoothly to next card if still present in current filtered view
      if (filteredDeck.length > 1) {
        const willBeRemoved =
          (statusFilter === 'unmastered' && status === 'mastered') ||
          (statusFilter === 'review' && status === 'mastered') ||
          (statusFilter === 'mastered' && status === 'review');
        if (!willBeRemoved) {
          setCardIndex((prev) => (prev + 1) % filteredDeck.length);
        }
      }
    },
    [currentCard, filteredDeck.length, onMarkCard, statusFilter]
  );

  // Keyboard shortcuts for focused study sessions
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!currentCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === '1' && isFlipped) {
        e.preventDefault();
        handleGrade('review');
      } else if (e.key === '2' && isFlipped) {
        e.preventDefault();
        handleGrade('mastered');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, isFlipped, goNext, goPrev, handleGrade]);

  const handleToggleShuffle = () => {
    setIsFlipped(false);
    setCardIndex(0);
    if (shuffleOrder) {
      setShuffleOrder(null);
    } else {
      setShuffleOrder(shuffleArray(scopedCards.map((c) => c.id)));
    }
  };

  const handleConfirmReset = () => {
    onResetDeck(scopedCards.map((c) => c.id));
    setSessionReviewed(0);
    setCardIndex(0);
    setIsFlipped(false);
    setConfirmReset(false);
  };

  return (
    <div className="space-y-8">
      {/* Top Deck Selector & Mastery Overview */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#E5E5E5]">
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8E7B55]">
            Active Recall · Local Study Progress
          </p>

          {/* Segmented Deck Selector */}
          <div
            role="group"
            aria-label="Flashcard deck source"
            className="inline-flex flex-wrap items-center border border-[#D8D8D8] rounded-[2px] bg-white overflow-hidden"
          >
            {(
              [
                {
                  id: 'glossary',
                  label: 'Glossary Terms',
                  count: ALL_GLOSSARY.length,
                  icon: BookOpen,
                },
                {
                  id: 'highlights',
                  label: 'Your Highlights',
                  count: highlights.length,
                  icon: Highlighter,
                },
                {
                  id: 'all',
                  label: 'Combined',
                  count: ALL_GLOSSARY.length + highlights.length,
                  icon: Layers,
                },
              ] as const
            ).map((opt, idx) => {
              const Icon = opt.icon;
              const active = deckSource === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDeckSource(opt.id);
                    setShuffleOrder(null);
                    setCardIndex(0);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    idx > 0 ? 'border-l border-[#E5E5E5]' : ''
                  } ${
                    active
                      ? 'bg-[#222222] text-white'
                      : 'text-[#555555] hover:text-[#222222] hover:bg-[#FAFAFA]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#C9B58C]' : 'text-[#8E7B55]'}`} />
                  <span>{opt.label}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
                      active ? 'text-[#C9B58C]' : 'text-[#888888]'
                    }`}
                  >
                    ({opt.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mastery Progress Metric */}
        <div className="w-full lg:w-80 space-y-2">
          <div className="flex items-baseline justify-between text-xs tabular-nums">
            <span className="font-semibold text-[#222222]">
              {deckStats.mastered} of {deckStats.total} mastered
            </span>
            <span className="text-[#666666]">
              {deckStats.review} to review · {deckStats.percent}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-[#ECEAE4] rounded-[1px] overflow-hidden">
            <div
              className="h-full bg-[#8E7B55] transition-all duration-300"
              style={{ width: `${deckStats.percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter & Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {deckSource === 'glossary' && (
            <select
              value={glossaryCategory}
              onChange={(e) => {
                setGlossaryCategory(e.target.value);
                setShuffleOrder(null);
                setCardIndex(0);
              }}
              aria-label="Filter glossary deck by subject"
              className="px-3 py-2 text-xs font-medium bg-white border border-[#D8D8D8] focus:border-[#222222] rounded-[2px] text-[#222222] cursor-pointer focus:outline-none"
            >
              <option value="All">All Glossary Disciplines ({ALL_GLOSSARY.length})</option>
              {GLOSSARY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}

          <div
            role="group"
            aria-label="Filter cards by mastery status"
            className="inline-flex items-center border border-[#D8D8D8] rounded-[2px] bg-white overflow-hidden"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'unmastered', label: 'To Learn' },
                { id: 'review', label: 'Review Again' },
                { id: 'mastered', label: 'Mastered' },
              ] as const
            ).map((st, idx) => {
              const active = statusFilter === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st.id);
                    setCardIndex(0);
                  }}
                  className={`px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    idx > 0 ? 'border-l border-[#E5E5E5]' : ''
                  } ${
                    active
                      ? 'bg-[#F5EFE0] text-[#222222] font-semibold'
                      : 'text-[#666666] hover:text-[#222222]'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleShuffle}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-[2px] border transition-colors cursor-pointer whitespace-nowrap ${
              shuffleOrder
                ? 'bg-[#222222] text-white border-[#222222]'
                : 'bg-white text-[#292929] border-[#D8D8D8] hover:border-[#222222]'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{shuffleOrder ? 'Shuffled' : 'Shuffle'}</span>
          </button>

          {deckStats.mastered + deckStats.review > 0 &&
            (confirmReset ? (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FAF7F0] border border-[#D8CBB0] rounded-[2px] text-xs">
                <span className="text-[#222222]">Reset deck?</span>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-[#666666] hover:text-[#222222] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#666666] hover:text-[#222222] bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Progress</span>
              </button>
            ))}
        </div>
      </div>

      {/* Main Flashcard Stage */}
      {!currentCard ? (
        <div className="text-center py-16 px-6 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px] max-w-2xl mx-auto">
          <h3 className="font-heading text-xl font-semibold text-[#222222]">
            {deckSource === 'highlights' && highlights.length === 0
              ? 'No highlighted passages yet'
              : statusFilter === 'unmastered'
                ? 'Every card in this deck is mastered'
                : 'No flashcards match this filter'}
          </h3>
          <p className="text-sm text-[#666666] mt-2 leading-relaxed max-w-md mx-auto">
            {deckSource === 'highlights' && highlights.length === 0
              ? 'Select text inside any quote, treatise, or article to save a highlight and optionally attach a note — it will appear here automatically for revision.'
              : 'Adjust your status filter above or reset deck progress to review these cards again.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {statusFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="px-4 py-2 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] cursor-pointer"
              >
                Show All Cards
              </button>
            )}
            {deckSource === 'highlights' && highlights.length === 0 && (
              <button
                type="button"
                onClick={() => setDeckSource('glossary')}
                className="px-4 py-2 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] cursor-pointer"
              >
                Practice Glossary Terms
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-5">
          {/* Card Header Metadata */}
          <div className="flex items-center justify-between text-xs text-[#666666] tabular-nums">
            <span>
              Card <strong className="text-[#222222]">{cardIndex + 1}</strong> of{' '}
              {filteredDeck.length}
              {sessionReviewed > 0 && (
                <>
                  <span aria-hidden="true" className="mx-2 text-[#CCCCCC]">
                    ·
                  </span>
                  <span>{sessionReviewed} reviewed this session</span>
                </>
              )}
            </span>
            <span className="font-medium">
              {currentRecord?.status === 'mastered'
                ? 'Mastered'
                : currentRecord?.status === 'review'
                  ? 'Marked for review'
                  : 'New card'}
            </span>
          </div>

          {/* Interactive Archival Study Card */}
          <div
            role="button"
            tabIndex={0}
            aria-label={isFlipped ? 'Showing answer. Click to return to front.' : 'Showing prompt. Click to reveal answer.'}
            onClick={() => setIsFlipped((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
            className={`group relative w-full min-h-[320px] sm:min-h-[360px] rounded-[2px] border p-7 sm:p-11 flex flex-col justify-between transition-colors cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8E7B55] ${
              isFlipped
                ? 'bg-[#FBF9F4] border-[#D6C9AD]'
                : 'bg-white border-[#DFDFDF] hover:border-[#222222]'
            }`}
          >
            {/* Card Top Bar */}
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#ECEAE4]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8E7B55]">
                <span>{isFlipped ? 'Definition & Notes' : 'Prompt'}</span>
                {currentCard.frontSublabel && (
                  <>
                    <span className="mx-1.5 text-[#CCCCCC]">·</span>
                    <span className="text-[#666666]">{currentCard.frontSublabel}</span>
                  </>
                )}
              </div>
              <span className="text-[11px] font-medium text-[#777777] shrink-0">
                {isFlipped ? 'Click to flip back' : 'Click or press Space to reveal'}
              </span>
            </div>

            {/* Card Center Content */}
            {!isFlipped ? (
              <div className="py-8 sm:py-10 text-center space-y-4">
                {currentCard.frontArabic && (
                  <p
                    dir="rtl"
                    className="font-arabic text-3xl sm:text-4xl text-[#222222] leading-[1.9]"
                  >
                    {currentCard.frontArabic}
                  </p>
                )}
                <h2
                  className={
                    currentCard.source === 'glossary'
                      ? 'font-heading text-2xl sm:text-3xl font-semibold text-[#222222] tracking-tight'
                      : 'font-serif text-lg sm:text-xl italic text-[#222222] leading-relaxed max-w-2xl mx-auto line-clamp-6'
                  }
                >
                  {currentCard.frontPrimary}
                </h2>
              </div>
            ) : (
              <div className="py-6 space-y-5 text-left">
                {currentCard.source === 'glossary' && (
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-heading text-xl font-semibold text-[#222222]">
                      {currentCard.frontPrimary}
                    </h3>
                    {currentCard.frontArabic && (
                      <span dir="rtl" className="font-arabic text-xl text-[#555555]">
                        {currentCard.frontArabic}
                      </span>
                    )}
                  </div>
                )}

                <p className="font-serif text-[16px] sm:text-[17.5px] leading-[1.78] text-[#292929]">
                  {toCurlyQuotes(currentCard.backPrimary)}
                </p>

                {currentCard.backSecondary && (
                  <p className="pt-3 border-t border-[#E6DFCE] font-serif text-sm italic text-[#555555] leading-relaxed">
                    {toCurlyQuotes(currentCard.backSecondary)}
                  </p>
                )}
              </div>
            )}

            {/* Card Footer Reference / Action */}
            <div className="pt-4 border-t border-[#ECEAE4] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#666666] truncate max-w-[65%]">
                {isFlipped && currentCard.referenceLabel
                  ? `Source: ${toCurlyQuotes(currentCard.referenceLabel)}`
                  : currentCard.source === 'glossary'
                    ? 'Classical Terminology'
                    : 'Saved Highlight'}
              </span>
              <Link
                to={currentCard.href}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 font-semibold text-[#8E7B55] hover:text-[#222222] transition-colors shrink-0"
              >
                <span>{currentCard.hrefLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Action & Navigation Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                disabled={filteredDeck.length <= 1}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-white hover:bg-[#FAFAFA] border border-[#D8D8D8] hover:border-[#222222] text-xs font-semibold text-[#222222] rounded-[2px] disabled:opacity-35 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={filteredDeck.length <= 1}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-white hover:bg-[#FAFAFA] border border-[#D8D8D8] hover:border-[#222222] text-xs font-semibold text-[#222222] rounded-[2px] disabled:opacity-35 transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {!isFlipped ? (
              <button
                type="button"
                onClick={() => setIsFlipped(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors cursor-pointer"
              >
                <span>Reveal Answer</span>
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleGrade('review')}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white hover:bg-[#FAF5EB] text-[#7A5B2B] border border-[#D8C7A4] hover:border-[#8E7B55] text-xs font-semibold uppercase tracking-[0.07em] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Review Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGrade('mastered')}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.07em] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5 text-[#C9B58C]" />
                  <span>Mastered</span>
                </button>
              </div>
            )}
          </div>

          <p className="hidden sm:block text-center text-[11px] text-[#888888]">
            Shortcuts: Space to flip · ← / → to navigate · 1 (Review again) or 2 (Mastered) when flipped
          </p>
        </div>
      )}
    </div>
  );
}
