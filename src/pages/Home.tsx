import { useState, useMemo } from 'react';
import { MOCK_DATA, CATEGORIES, ContentType } from '../data';
import { ItemCard } from '../components/ItemCard';
import { SearchBar } from '../components/SearchBar';
import { DailyAtharCard } from '../components/DailyAtharCard';
import { ContinueReadingBanner } from '../components/ContinueReadingBanner';
import { PdfCoverPreview } from '../components/PdfCoverPreview';
import { Logo } from '../components/Logo';
import { useReadingStats } from '../hooks/useReadingStats';
import { BookOpen, Clock, TrendingUp, ArrowRight, Users, BookMarked, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toCurlyQuotes } from '../utils/typography';
import { getItemPath } from '../utils/slugs';
import { getIndexedClassicalBooks, getIndexedScholars } from '../utils/archiveIndex';
import { STUDY_TRACKS } from '../data/studyTracks';

type ActiveType = 'all' | ContentType | 'overview';
type TranslatorFilter = 'all' | 'Abu_Talhah' | 'Abu_Mundhir';

const FORMAT_TABS: { id: ActiveType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pdf', label: 'PDFs' },
  { id: 'short treatise', label: 'Treatises' },
  { id: 'quote', label: 'Quotes' },
  { id: 'poem', label: 'Poems' },
  { id: 'article', label: 'Articles' },
  { id: 'video', label: 'Videos' },
  { id: 'audio', label: 'Audios' },
  { id: 'overview', label: 'Stats' },
];

export function Home() {
  const [activeType, setActiveType] = useState<ActiveType>('all');
  const [activeTranslator, setActiveTranslator] = useState<TranslatorFilter>('all');
  const { stats } = useReadingStats();

  // Chronologically newest works for the Featured spotlight strip
  const featuredWorks = useMemo(() => {
    const byNewest = [...MOCK_DATA].sort((a, b) => {
      const dateDiff = new Date(b.dateAdded || 0).getTime() - new Date(a.dateAdded || 0).getTime();
      if (dateDiff !== 0) return dateDiff;
      return Number(b.id) - Number(a.id);
    });

    const lead = byNewest[0];
    // Pick 3 complementary featured items: flagship PDFs and recent quotes/poems
    const flagshipPdfs = byNewest.filter(
      (item) => item.id !== lead?.id && (item.type === 'pdf' || item.type === 'short treatise')
    );
    const otherRecent = byNewest.filter(
      (item) => item.id !== lead?.id && item.type !== 'pdf' && item.type !== 'short treatise'
    );

    const secondary = [
      ...flagshipPdfs.slice(0, 2),
      ...otherRecent.slice(0, 1),
    ].slice(0, 3);

    return { lead, secondary };
  }, []);

  const filteredData = useMemo(() => {
    const list = MOCK_DATA.filter((item) => {
      const matchTranslator = activeTranslator === 'all' || item.translator === activeTranslator;
      const matchTag = activeType === 'all' || item.type === activeType;
      return matchTranslator && matchTag;
    });

    const typePriority: Record<string, number> = {
      pdf: 1,
      'short treatise': 1,
      quote: 2,
      poem: 2,
      article: 2,
      video: 3,
      audio: 3,
    };

    return [...list].sort((a, b) => {
      if (activeType === 'all') {
        const pA = typePriority[a.type] ?? 99;
        const pB = typePriority[b.type] ?? 99;
        if (pA !== pB) {
          return pA - pB;
        }
      }
      const dateDiff = new Date(b.dateAdded || 0).getTime() - new Date(a.dateAdded || 0).getTime();
      if (dateDiff !== 0) return dateDiff;
      return Number(b.id) - Number(a.id);
    });
  }, [activeType, activeTranslator]);

  const formattedTime = useMemo(() => {
    const hours = Math.floor(stats.timeSpentSeconds / 3600);
    const minutes = Math.floor((stats.timeSpentSeconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }, [stats.timeSpentSeconds]);

  const topCategory = useMemo(() => {
    const categories = Object.entries(stats.categoryViews);
    if (categories.length === 0) return 'None yet';
    return categories.sort((a, b) => (b[1] as number) - (a[1] as number))[0][0];
  }, [stats.categoryViews]);

  const showFeaturedSection = activeType === 'all' && activeTranslator === 'all';
  const lead = featuredWorks.lead;
  const leadIsPdf = Boolean(
    lead && (lead.type === 'pdf' || lead.type === 'short treatise') && lead.pdfUrl
  );

  return (
    <div className="w-full">
      {/* Band 1: Compact Editorial Masthead & Library Search */}
      <section className="bg-[#F8F8F8] border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="flex flex-wrap items-center gap-4">
                <Logo variant="banner" theme="dark" />
                <div className="hidden sm:block h-10 w-px bg-[#E5E5E5]" aria-hidden="true" />
                <div className="flex items-center gap-2">
                  <span className="font-brand font-bold text-[15px] text-[#222222] tracking-normal">
                    Dār al-Waḥī
                  </span>
                  <span className="text-[#CCCCCC]" aria-hidden="true">&middot;</span>
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E7B55]">
                    Digital Archive
                  </span>
                </div>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight leading-tight">
                Translations &amp; Classical Āthār
              </h1>
              <p className="text-base text-[#666666] max-w-2xl leading-relaxed">
                Treatises, narrations of the Salaf, and classical works translated with manuscript scans and scholarly references.
              </p>
            </div>

            <div className="lg:col-span-5">
              <SearchBar inputId="editorial-home-search" />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Continue Reading, Athār of the Day & Archive Indexes */}
      <section className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          <ContinueReadingBanner />
          <DailyAtharCard />

          {/* Archival Exploration Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <Link
              to="/scholars"
              className="group bg-[#F8F8F8] hover:bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Ṭabaqāt Index</span>
                  </span>
                  <span className="tabular-nums text-[#666666]">
                    {getIndexedScholars().length} Scholars
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#222222] group-hover:text-[#8E7B55] transition-colors">
                  Scholars &amp; Generations
                </h3>
                <p className="text-xs text-[#666666] leading-relaxed">
                  Browse Companions, Tābiʿīn, and classical Imāms chronologically with all linked works.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#222222] group-hover:text-[#8E7B55]">
                <span>Open Directory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link
              to="/sources"
              className="group bg-[#F8F8F8] hover:bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>Bibliography</span>
                  </span>
                  <span className="tabular-nums text-[#666666]">
                    {getIndexedClassicalBooks().length} Books
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#222222] group-hover:text-[#8E7B55] transition-colors">
                  Source &amp; Book Index
                </h3>
                <p className="text-xs text-[#666666] leading-relaxed">
                  Inspect classical works from Ṣaḥīḥ al-Bukhārī to Kitāb az-Zuhd and every entry cited from them.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#222222] group-hover:text-[#8E7B55]">
                <span>Browse Sources</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link
              to="/tracks"
              className="group bg-[#F8F8F8] hover:bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    <span>Guided Reading</span>
                  </span>
                  <span className="tabular-nums text-[#666666]">
                    {STUDY_TRACKS.length} Tracks
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#222222] group-hover:text-[#8E7B55] transition-colors">
                  Curated Study Tracks
                </h3>
                <p className="text-xs text-[#666666] leading-relaxed">
                  Follow structured sequences uniting glossary foundations, treatises, and primary āthār.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#222222] group-hover:text-[#8E7B55]">
                <span>Start Studying</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Band 3: Featured Publications Spotlight (Editorial Portal Front Page) */}
      {showFeaturedSection && lead && (
        <section className="bg-[#F8F8F8] border-b border-[#E5E5E5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="font-heading text-2xl sm:text-[26px] font-semibold text-[#222222]">
                  Featured Publications
                </h2>
                <div className="w-12 h-[2px] bg-[#B2A07A] mt-2" aria-hidden="true" />
              </div>
              <Link
                to="/search"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#222222] hover:text-[#8E7B55] transition-colors"
              >
                <span>Browse Full Archive</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Lead Editorial Feature */}
            <article className="bg-white border border-[#E5E5E5] rounded-[2px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 mb-6 group">
              <Link
                to={getItemPath(lead)}
                className="lg:col-span-6 bg-[#F2F2F2] aspect-[16/10] lg:aspect-auto lg:min-h-[300px] overflow-hidden block border-b lg:border-b-0 lg:border-r border-[#E5E5E5]"
              >
                {lead.imageUrl ? (
                  <img
                    src={lead.imageUrl}
                    alt={lead.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                ) : leadIsPdf && lead.pdfUrl ? (
                  <PdfCoverPreview
                    pdfUrl={lead.pdfUrl}
                    id={lead.id}
                    title={lead.title}
                    category={lead.category}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 bg-[#222222] text-white">
                    <Logo variant="mark" theme="light" className="w-12 h-20" />
                    <span className="font-brand font-bold text-lg tracking-normal text-[#B2A07A]">
                      Dār al-Waḥī
                    </span>
                  </div>
                )}
              </Link>

              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55] mb-3">
                  <span>Latest Addition</span>
                  <span className="mx-1.5 text-[#CCCCCC]">&middot;</span>
                  <span>{lead.category}</span>
                  <span className="mx-1.5 text-[#CCCCCC]">&middot;</span>
                  <span className="text-[#666666]">
                    {lead.translator === 'Abu_Talhah'
                      ? 'Abū Ṭalḥah al-ʾAfġhānī'
                      : 'Abū Mundhir ar-Ruwāndī'}
                  </span>
                </div>

                <Link to={getItemPath(lead)} className="block mb-3">
                  <h3 className="font-heading text-2xl sm:text-[28px] font-semibold text-[#222222] group-hover:text-[#8E7B55] leading-snug transition-colors">
                    {toCurlyQuotes(lead.title)}
                  </h3>
                </Link>

                {(lead.author || lead.speaker) && (
                  <p className="text-sm font-medium text-[#666666] mb-3">
                    {toCurlyQuotes(lead.author || lead.speaker)}
                  </p>
                )}

                {(lead.summary || lead.englishText) && (
                  <p className="text-sm sm:text-[15px] text-[#555555] leading-relaxed line-clamp-3 mb-6">
                    {toCurlyQuotes(lead.summary || lead.englishText || '')}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EEEEEE]">
                  <span className="text-xs text-[#777777] tabular-nums">
                    {new Date(lead.dateAdded).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                  <Link
                    to={getItemPath(lead)}
                    className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <span>Read Publication</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#B2A07A]" />
                  </Link>
                </div>
              </div>
            </article>

            {/* 3 Secondary Featured Works */}
            {featuredWorks.secondary.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredWorks.secondary.map((item) => (
                  <ItemCard key={`featured-${item.id}`} item={item} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Band 4: Latest Publications & Filterable Catalog */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {/* Catalog Header & Filter Bar */}
          <div className="space-y-5 mb-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl sm:text-[26px] font-semibold text-[#222222]">
                  {activeType === 'overview' ? 'Reading Activity' : 'Latest Publications'}
                </h2>
                <div className="w-12 h-[2px] bg-[#B2A07A] mt-2" aria-hidden="true" />
              </div>

              {/* Translator Segmented Control */}
              {activeType !== 'overview' && (
                <div
                  role="group"
                  aria-label="Filter by translator"
                  className="grid grid-cols-3 sm:inline-flex items-center border border-[#E5E5E5] rounded-[2px] bg-[#F8F8F8] w-full sm:w-auto"
                >
                  {[
                    { id: 'all', label: 'All Translators', shortLabel: 'All' },
                    { id: 'Abu_Talhah', label: 'Abū Ṭalḥah', shortLabel: 'Abū Ṭalḥah' },
                    { id: 'Abu_Mundhir', label: 'Abū Mundhir', shortLabel: 'Abū Mundhir' },
                  ].map((tr) => (
                    <button
                      key={tr.id}
                      id={`home-translator-${tr.id.toLowerCase().replace('_', '-')}`}
                      type="button"
                      onClick={() => setActiveTranslator(tr.id as TranslatorFilter)}
                      className={`min-h-[40px] sm:min-h-0 px-2 sm:px-3 py-2 sm:py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate touch-manipulation ${
                        activeTranslator === tr.id
                          ? 'bg-[#222222] text-white'
                          : 'text-[#666666] hover:text-[#222222]'
                      }`}
                    >
                      <span className="sm:hidden">{tr.shortLabel}</span>
                      <span className="hidden sm:inline">{tr.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Format Underline Tabs */}
            <div className="border-b border-[#E5E5E5] overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
              <div className="flex items-center gap-5 sm:gap-7 min-w-max">
                {FORMAT_TABS.map((tab) => {
                  const active = activeType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={`home-type-${tab.id.replace(/\s+/g, '-')}`}
                      type="button"
                      onClick={() => setActiveType(tab.id)}
                      className={`py-2.5 sm:pt-0 sm:pb-3 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.08em] border-b-2 transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                        active
                          ? 'border-[#B2A07A] text-[#222222]'
                          : 'border-transparent text-[#666666] hover:text-[#222222]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Catalog Content */}
          {activeType === 'overview' ? (
            <div className="max-w-3xl space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#F8F8F8] p-5 rounded-[2px] border border-[#E5E5E5]">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#666666] mb-2">
                    <BookOpen className="w-3.5 h-3.5 text-[#8E7B55]" />
                    <span>Completed</span>
                  </div>
                  <p className="font-heading text-3xl font-semibold text-[#222222] tabular-nums">
                    {stats.readBooks.length}
                  </p>
                </div>

                <div className="bg-[#F8F8F8] p-5 rounded-[2px] border border-[#E5E5E5]">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#666666] mb-2">
                    <Clock className="w-3.5 h-3.5 text-[#8E7B55]" />
                    <span>Reading Time</span>
                  </div>
                  <p className="font-heading text-3xl font-semibold text-[#222222] tabular-nums">
                    {formattedTime}
                  </p>
                </div>

                <div className="bg-[#F8F8F8] p-5 rounded-[2px] border border-[#E5E5E5]">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#666666] mb-2">
                    <TrendingUp className="w-3.5 h-3.5 text-[#8E7B55]" />
                    <span>Top Subject</span>
                  </div>
                  <p
                    className="font-heading text-xl font-semibold text-[#222222] truncate mt-1.5"
                    title={topCategory}
                  >
                    {topCategory}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E5E5E5] rounded-[2px] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-heading font-semibold text-lg text-[#222222]">
                    Classical Glossary &amp; Terminology
                  </h3>
                  <p className="text-sm text-[#666666] mt-0.5">
                    Key theological and juristic definitions according to the Salaf.
                  </p>
                </div>
                <Link
                  to="/glossary"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors whitespace-nowrap"
                >
                  <span>Open Glossary</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B2A07A]" />
                </Link>
              </div>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="text-center py-14 bg-[#F8F8F8] rounded-[2px] border border-[#E5E5E5]">
              <p className="text-[#555555] text-sm">
                No{' '}
                {activeType !== 'all'
                  ? activeType === 'article'
                    ? 'articles'
                    : activeType === 'video'
                      ? 'videos'
                      : activeType === 'audio'
                        ? 'audios'
                        : activeType === 'pdf'
                          ? 'PDFs'
                          : activeType === 'quote'
                            ? 'quotes'
                            : activeType === 'poem'
                              ? 'poems'
                              : 'treatises'
                  : 'publications'}{' '}
                found
                {activeTranslator !== 'all'
                  ? ` for ${activeTranslator === 'Abu_Talhah' ? 'Abū Ṭalḥah' : 'Abū Mundhir'}`
                  : ''}
                .
              </p>
              <div className="mt-4 flex items-center justify-center gap-4">
                {activeType !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setActiveType('all')}
                    className="text-xs font-semibold uppercase tracking-[0.08em] text-[#222222] hover:text-[#8E7B55] underline underline-offset-4 cursor-pointer"
                  >
                    View all formats
                  </button>
                )}
                {activeTranslator !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setActiveTranslator('all')}
                    className="text-xs font-semibold uppercase tracking-[0.08em] text-[#222222] hover:text-[#8E7B55] underline underline-offset-4 cursor-pointer"
                  >
                    View all translators
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-14">
              {CATEGORIES.map((category) => {
                const itemsInCategory = filteredData.filter((item) => item.category === category);
                if (itemsInCategory.length === 0) return null;

                return (
                  <div key={category} className="space-y-6">
                    <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#E5E5E5]">
                      <h3 className="font-heading text-xl sm:text-2xl font-semibold text-[#222222]">
                        {category}
                      </h3>
                      <span className="text-xs font-medium text-[#666666] tabular-nums shrink-0">
                        {itemsInCategory.length}{' '}
                        {itemsInCategory.length === 1 ? 'entry' : 'entries'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {itemsInCategory.map((item) => (
                        <ItemCard key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
