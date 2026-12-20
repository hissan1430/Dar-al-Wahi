import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Clock,
  LayoutGrid,
  MapPin,
  Quote,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  formatContentTypeLabel,
  getIndexedScholars,
  getScholarBySlug,
  IndexedScholar,
  normalizeLookupText,
  SCHOLAR_ERAS,
  ScholarEra,
} from '../utils/archiveIndex';
import { HijriTimelineView } from '../components/HijriTimelineView';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';

export function Scholars() {
  const { slug } = useParams<{ slug?: string }>();
  const allScholars = useMemo(() => getIndexedScholars(), []);
  const activeScholar = useMemo(() => getScholarBySlug(slug), [slug]);

  const [selectedEra, setSelectedEra] = useState<'All' | ScholarEra>('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'directory' | 'timeline'>('directory');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  useEffect(() => {
    document.title = activeScholar
      ? `${activeScholar.name} (${activeScholar.deathLabel}) — Scholars · Dār al-Waḥī`
      : 'Scholars & Ṭabaqāt — Dār al-Waḥī';
    return () => {
      document.title = 'Dār al-Waḥī';
    };
  }, [activeScholar]);

  const filteredScholars = useMemo(() => {
    const q = normalizeLookupText(query);
    return allScholars.filter((s) => {
      if (selectedEra !== 'All' && s.era !== selectedEra) return false;
      if (!q) return true;
      const hay = normalizeLookupText(
        `${s.name} ${s.epithet} ${s.overview} ${s.city} ${s.deathLabel} ${s.era}`
      );
      return hay.includes(q) || s.arabicName.includes(query.trim());
    });
  }, [allScholars, selectedEra, query]);

  const groupedByEra = useMemo(() => {
    return SCHOLAR_ERAS.map((era) => ({
      era,
      scholars: filteredScholars.filter((s) => s.era === era),
    })).filter((g) => g.scholars.length > 0);
  }, [filteredScholars]);

  const eraCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allScholars.length };
    for (const era of SCHOLAR_ERAS) {
      counts[era] = allScholars.filter((s) => s.era === era).length;
    }
    return counts;
  }, [allScholars]);

  const activeEras = useMemo(
    () => SCHOLAR_ERAS.filter((era) => (eraCounts[era] ?? 0) > 0),
    [eraCounts]
  );

  if (slug && activeScholar) {
    return <ScholarDetailView scholar={activeScholar} />;
  }

  return (
    <div className="w-full">
      {/* Masthead */}
      <section className="bg-[#F8F8F8] border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-11 pb-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-7">
            <div className="lg:col-span-7 space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E7B55]">
                <Users className="w-3.5 h-3.5" />
                <span>Ṭabaqāt &amp; Biographical Index</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">
                Scholars of the Archive
              </h1>
              <p className="text-sm sm:text-base text-[#555555] max-w-2xl leading-relaxed">
                Chronological directory of {allScholars.length} Companions, Tābiʿīn, and scholars represented with published treatises, translations, poems, or quotes in our library.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter scholars by name, city, or era…"
                  aria-label="Filter scholars"
                  className="w-full h-11 pl-10 pr-9 bg-white border border-[#D8D8D8] focus:border-[#222222] rounded-[2px] text-sm text-[#222222] placeholder-[#888888] focus:outline-none transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear filter"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#777777] hover:text-[#222222] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Era Underline Filter Bar & Directory / Timeline Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
              <div className="flex items-center gap-6 min-w-max">
                {(['All', ...activeEras] as const).map((era) => {
                  const active = selectedEra === era;
                  const shortLabel =
                    era === 'All'
                      ? 'All Eras'
                      : era.replace(/\s*\([^)]*\)/, '');
                  return (
                    <button
                      key={era}
                      type="button"
                      onClick={() => setSelectedEra(era)}
                      className={`relative py-3 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                        active ? 'text-[#222222]' : 'text-[#666666] hover:text-[#222222]'
                      }`}
                    >
                      <span>{shortLabel}</span>
                      <span className="ml-1.5 text-[11px] font-normal text-[#8E7B55]">
                        ({eraCounts[era] ?? 0})
                      </span>
                      {active && (
                        <span
                          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B2A07A]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              role="group"
              aria-label="Scholars display layout"
              className="inline-flex items-center self-start sm:self-auto mb-3 sm:mb-2 border border-[#D8D8D8] rounded-[2px] bg-white overflow-hidden shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode('directory')}
                aria-pressed={viewMode === 'directory'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'directory'
                    ? 'bg-[#222222] text-white'
                    : 'text-[#666666] hover:text-[#222222]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Directory</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                aria-pressed={viewMode === 'timeline'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border-l border-[#E5E5E5] transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'timeline'
                    ? 'bg-[#222222] text-white'
                    : 'text-[#666666] hover:text-[#222222]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Hijrī Timeline</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Chronological Ṭabaqāt Listings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
        {groupedByEra.length === 0 ? (
          <div className="text-center py-14 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px]">
            <p className="text-sm text-[#555555]">No scholars matched “{query}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedEra('All');
              }}
              className="mt-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#222222] underline underline-offset-4 hover:text-[#8E7B55] cursor-pointer"
            >
              Reset directory filters
            </button>
          </div>
        ) : viewMode === 'timeline' ? (
          <HijriTimelineView mode="scholars" scholars={filteredScholars} />
        ) : (
          <div className="space-y-12">
            {groupedByEra.map((group, gIdx) => (
              <section key={group.era} className="space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-[#E5E5E5]">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-semibold text-[#8E7B55] tabular-nums">
                      0{gIdx + 1}
                    </span>
                    <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#222222]">
                      {group.era}
                    </h2>
                  </div>
                  <span className="text-xs text-[#666666] tabular-nums">
                    {group.scholars.length}{' '}
                    {group.scholars.length === 1 ? 'scholar' : 'scholars'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.scholars.map((scholar) => (
                    <Link
                      key={scholar.slug}
                      to={`/scholars/${scholar.slug}`}
                      className="group bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-5 flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55] tabular-nums">
                            {scholar.deathLabel}
                          </span>
                          <span
                            dir="rtl"
                            className="font-arabic text-base text-[#555555] group-hover:text-[#222222] transition-colors"
                          >
                            {scholar.arabicName}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-heading text-lg font-semibold text-[#222222] group-hover:text-[#8E7B55] leading-snug transition-colors">
                            {scholar.name}
                          </h3>
                          <p className="text-xs font-medium text-[#777777] mt-0.5">
                            {scholar.epithet}
                          </p>
                        </div>

                        <p className="font-serif text-[14.5px] text-[#4A4A4A] leading-relaxed line-clamp-3">
                          {toCurlyQuotes(scholar.overview)}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-between gap-2 text-[11px] text-[#666666]">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-[#8E7B55] shrink-0" />
                          <span className="truncate">{scholar.city}</span>
                        </span>
                        <span className="font-semibold text-[#222222] tabular-nums shrink-0">
                          {scholar.publications.length}{' '}
                          {scholar.publications.length === 1 ? 'archive work' : 'archive works'}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Cross-Navigation Strip */}
        <div className="mt-14 pt-8 border-t border-[#E5E5E5] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/sources"
            className="group bg-[#F8F8F8] hover:bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-5 flex items-center justify-between gap-4 transition-colors"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                Classical Bibliography
              </p>
              <p className="font-heading text-lg font-semibold text-[#222222] mt-1">
                Browse Source &amp; Book Index
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#8E7B55] group-hover:translate-x-0.5 transition-transform shrink-0" />
          </Link>

          <Link
            to="/glossary"
            className="group bg-[#F8F8F8] hover:bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-5 flex items-center justify-between gap-4 transition-colors"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                Reference Lexicon
              </p>
              <p className="font-heading text-lg font-semibold text-[#222222] mt-1">
                Explore Glossary of Terms
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#8E7B55] group-hover:translate-x-0.5 transition-transform shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function ScholarDetailView({ scholar }: { scholar: IndexedScholar }) {
  return (
    <div className="w-full">
      {/* Header Band */}
      <section className="bg-[#F8F8F8] border-b border-[#E5E5E5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-5">
          <Link
            to="/scholars"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.09em] text-[#666666] hover:text-[#222222] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#8E7B55]" />
            <span>All Scholars (Ṭabaqāt)</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                <span>{scholar.era}</span>
                <span className="text-[#CCCCCC]">&middot;</span>
                <span className="tabular-nums">{scholar.deathLabel}</span>
                <span className="text-[#CCCCCC]">&middot;</span>
                <span className="text-[#666666]">{scholar.city}</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">
                {scholar.name}
              </h1>
              <p className="text-sm sm:text-base text-[#555555]">{scholar.epithet}</p>
            </div>

            <div
              dir="rtl"
              className="font-arabic text-2xl sm:text-3xl text-[#222222] shrink-0"
            >
              {scholar.arabicName}
            </div>
          </div>

          {/* Concise Historical Overview */}
          <div className="border-l-2 border-l-[#B2A07A] pl-4 sm:pl-5 py-1 max-w-3xl">
            <p className="font-serif text-[16px] sm:text-[17px] leading-[1.75] text-[#2F2F2F]">
              {toCurlyQuotes(scholar.overview)}
            </p>
          </div>

          <div className="pt-4 border-t border-[#E5E5E5] flex flex-wrap items-center gap-5 text-xs text-[#666666] tabular-nums">
            <span>
              <strong className="text-[#222222]">{scholar.publications.length}</strong> Archive{' '}
              {scholar.publications.length === 1 ? 'Publication' : 'Publications'}
            </span>
            {scholar.authoredBooks.length > 0 && (
              <span>
                <strong className="text-[#222222]">{scholar.authoredBooks.length}</strong> Indexed{' '}
                {scholar.authoredBooks.length === 1 ? 'Classical Book' : 'Classical Books'}
              </span>
            )}
            {scholar.athar.length > 0 && (
              <span>
                <strong className="text-[#222222]">{scholar.athar.length}</strong>{' '}
                {scholar.athar.length === 1 ? 'Athar Narration' : 'Āthār Narrations'}
              </span>
            )}
            {scholar.glossaryTerms.length > 0 && (
              <span>
                <strong className="text-[#222222]">{scholar.glossaryTerms.length}</strong> Glossary{' '}
                {scholar.glossaryTerms.length === 1 ? 'Reference' : 'References'}
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 space-y-12">
        {/* Publications in Archive */}
        {scholar.publications.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between pb-2.5 border-b border-[#E5E5E5]">
              <h2 className="font-heading text-xl font-semibold text-[#222222] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#8E7B55]" />
                <span>Archive Publications &amp; Translations</span>
              </h2>
              <span className="text-xs text-[#666666] tabular-nums">
                {scholar.publications.length}
              </span>
            </div>

            <div className="divide-y divide-[#EEEEEE] border border-[#E5E5E5] rounded-[2px] bg-white">
              {scholar.publications.map((pub) => (
                <Link
                  key={pub.id}
                  to={getItemPath(pub)}
                  className="group p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFAFA] transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#8E7B55]">
                      <span>{formatContentTypeLabel(pub.type)}</span>
                      <span className="mx-1.5 text-[#CCCCCC]">&middot;</span>
                      <span className="text-[#666666]">{pub.category}</span>
                    </div>
                    <h3 className="font-heading text-base sm:text-lg font-semibold text-[#222222] group-hover:text-[#8E7B55] transition-colors">
                      {toCurlyQuotes(pub.title)}
                    </h3>
                    {pub.citation && (
                      <p className="text-xs text-[#666666] italic">
                        {toCurlyQuotes(pub.citation)}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.07em] text-[#222222] group-hover:text-[#8E7B55] shrink-0">
                    <span>Open {formatContentTypeLabel(pub.type)}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Authored Classical Works in Source Index */}
        {scholar.authoredBooks.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between pb-2.5 border-b border-[#E5E5E5]">
              <h2 className="font-heading text-xl font-semibold text-[#222222] flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-[#8E7B55]" />
                <span>Authored Classical Works in the Bibliography</span>
              </h2>
              <span className="text-xs text-[#666666] tabular-nums">
                {scholar.authoredBooks.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {scholar.authoredBooks.map((book) => (
                <Link
                  key={book.slug}
                  to={`/sources/${book.slug}`}
                  className="group bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#8E7B55]">
                        {book.discipline}
                      </span>
                      <span dir="rtl" className="font-arabic text-base text-[#555555]">
                        {book.arabicTitle}
                      </span>
                    </div>
                    <h3 className="font-heading text-base font-semibold text-[#222222] group-hover:text-[#8E7B55] transition-colors">
                      {book.title}
                    </h3>
                    <p className="font-serif text-[14px] text-[#555555] line-clamp-2 leading-relaxed">
                      {toCurlyQuotes(book.description)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#222222] group-hover:text-[#8E7B55]">
                    <span>Inspect Book Index</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Daily Athar Narrations */}
        {scholar.athar.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between pb-2.5 border-b border-[#E5E5E5]">
              <h2 className="font-heading text-xl font-semibold text-[#222222] flex items-center gap-2">
                <Quote className="w-4 h-4 text-[#8E7B55]" />
                <span>Transmitted Āthār</span>
              </h2>
              <span className="text-xs text-[#666666] tabular-nums">
                {scholar.athar.length}
              </span>
            </div>

            <div className="space-y-4">
              {scholar.athar.map((entry) => (
                <article
                  key={entry.id}
                  className="bg-white border border-[#E5E5E5] rounded-[2px] p-5 sm:p-6 space-y-4"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                    {entry.category}
                  </div>
                  <p
                    dir="rtl"
                    className="font-arabic text-xl sm:text-2xl leading-[2.2] text-[#222222] text-right bg-[#F8F8F8] border border-[#EEEEEE] rounded-[2px] p-4 sm:p-5"
                  >
                    {entry.arabicText}
                  </p>
                  <p className="font-serif text-base sm:text-[17px] leading-relaxed text-[#292929]">
                    “{toCurlyQuotes(entry.englishText)}”
                  </p>
                  <p className="text-xs text-[#666666] pt-3 border-t border-[#EEEEEE]">
                    <span className="font-semibold uppercase tracking-[0.08em] text-[#8E7B55] mr-1.5">
                      Reference:
                    </span>
                    <span className="italic">{toCurlyQuotes(entry.source)}</span>
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Glossary Entries */}
        {scholar.glossaryTerms.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between pb-2.5 border-b border-[#E5E5E5]">
              <h2 className="font-heading text-xl font-semibold text-[#222222] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#8E7B55]" />
                <span>Cited in the Classical Glossary</span>
              </h2>
              <span className="text-xs text-[#666666] tabular-nums">
                {scholar.glossaryTerms.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {scholar.glossaryTerms.map((term) => (
                <Link
                  key={term.id}
                  to={`/glossary?term=${encodeURIComponent(term.id)}`}
                  className="group bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-4 space-y-2 transition-colors"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#8E7B55]">
                      {term.category}
                    </span>
                    <span dir="rtl" className="font-arabic text-base text-[#555555]">
                      {term.arabic}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-semibold text-[#222222] group-hover:text-[#8E7B55] transition-colors">
                    {term.term}
                  </h3>
                  <p className="text-xs text-[#555555] line-clamp-2 leading-relaxed">
                    {toCurlyQuotes(term.definition)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
