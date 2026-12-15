import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Clock,
  FileText,
  LayoutGrid,
  Quote,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  formatContentTypeLabel,
  getClassicalBookBySlug,
  getIndexedClassicalBooks,
  getScholarBySlug,
  IndexedClassicalBook,
  normalizeLookupText,
  SOURCE_DISCIPLINES,
  SourceDiscipline,
} from '../utils/archiveIndex';
import { HijriTimelineView } from '../components/HijriTimelineView';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';

export function Sources() {
  const { slug } = useParams<{ slug?: string }>();
  const allBooks = useMemo(() => getIndexedClassicalBooks(), []);
  const activeBook = useMemo(() => getClassicalBookBySlug(slug), [slug]);

  const [discipline, setDiscipline] = useState<'All' | SourceDiscipline>('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'catalog' | 'timeline'>('catalog');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  useEffect(() => {
    document.title = activeBook
      ? `${activeBook.title} — Sources · Dār al-Waḥī`
      : 'Source & Book Index — Dār al-Waḥī';
    return () => {
      document.title = 'Dār al-Waḥī';
    };
  }, [activeBook]);

  const filteredBooks = useMemo(() => {
    const q = normalizeLookupText(query);
    return allBooks.filter((b) => {
      if (discipline !== 'All' && b.discipline !== discipline) return false;
      if (!q) return true;
      const hay = normalizeLookupText(`${b.title} ${b.author} ${b.discipline} ${b.description}`);
      return hay.includes(q) || b.arabicTitle.includes(query.trim());
    });
  }, [allBooks, discipline, query]);

  const disciplineCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allBooks.length };
    for (const d of SOURCE_DISCIPLINES) {
      counts[d] = allBooks.filter((b) => b.discipline === d).length;
    }
    return counts;
  }, [allBooks]);

  if (slug && activeBook) {
    return <SourceDetailView book={activeBook} />;
  }

  return (
    <div className="w-full">
      {/* Masthead */}
      <section className="bg-[#F8F8F8] border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-11 pb-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-7">
            <div className="lg:col-span-7 space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E7B55]">
                <BookMarked className="w-3.5 h-3.5" />
                <span>Classical Bibliography</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">
                Source &amp; Book Index
              </h1>
              <p className="text-sm sm:text-base text-[#555555] max-w-2xl leading-relaxed">
                Explore {allBooks.length} classical compilations of ḥadīth, creed, zuhd, and biography referenced across Dār al-Waḥī. Open any book for its overview and direct jumps to every translation, article, and narration drawn from it.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search classical books or authors…"
                  aria-label="Search classical books"
                  className="w-full h-11 pl-10 pr-9 bg-white border border-[#D8D8D8] focus:border-[#222222] rounded-[2px] text-sm text-[#222222] placeholder-[#888888] focus:outline-none transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#777777] hover:text-[#222222] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Discipline Underline Filter Bar & Catalog / Timeline Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
              <div className="flex items-center gap-6 min-w-max">
                {(['All', ...SOURCE_DISCIPLINES] as const).map((disc) => {
                  const active = discipline === disc;
                  return (
                    <button
                      key={disc}
                      type="button"
                      onClick={() => setDiscipline(disc)}
                      className={`relative py-3 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                        active ? 'text-[#222222]' : 'text-[#666666] hover:text-[#222222]'
                      }`}
                    >
                      <span>{disc === 'All' ? 'All Works' : disc}</span>
                      <span className="ml-1.5 text-[11px] font-normal text-[#8E7B55]">
                        ({disciplineCounts[disc] ?? 0})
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
              aria-label="Classical sources display layout"
              className="inline-flex items-center self-start sm:self-auto mb-3 sm:mb-2 border border-[#D8D8D8] rounded-[2px] bg-white overflow-hidden shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode('catalog')}
                aria-pressed={viewMode === 'catalog'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'catalog'
                    ? 'bg-[#222222] text-white'
                    : 'text-[#666666] hover:text-[#222222]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Catalog</span>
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

      {/* Catalog Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
        {filteredBooks.length === 0 ? (
          <div className="text-center py-14 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px]">
            <p className="text-sm text-[#555555]">No classical sources matched “{query}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDiscipline('All');
              }}
              className="mt-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#222222] underline underline-offset-4 hover:text-[#8E7B55] cursor-pointer"
            >
              Show all classical works
            </button>
          </div>
        ) : viewMode === 'timeline' ? (
          <HijriTimelineView mode="books" books={filteredBooks} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredBooks.map((book) => {
              const quickArchiveLinks = [...book.publications, ...book.mentionedInPublications].slice(
                0,
                2
              );
              const archiveCount = book.publications.length + book.mentionedInPublications.length;

              return (
                <article
                  key={book.slug}
                  className="bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                        {book.discipline}
                      </span>
                      <span
                        dir="rtl"
                        className="font-arabic text-base text-[#555555]"
                      >
                        {book.arabicTitle}
                      </span>
                    </div>

                    <h2 className="font-heading text-xl font-semibold text-[#222222] leading-snug">
                      <Link
                        to={`/sources/${book.slug}`}
                        className="hover:text-[#8E7B55] transition-colors"
                      >
                        {book.title}
                      </Link>
                    </h2>

                    <p className="text-xs font-medium text-[#555555]">
                      {book.author}{' '}
                      <span className="text-[#888888] tabular-nums">({book.authorDeath})</span>
                    </p>

                    <p className="font-serif text-[15px] text-[#4A4A4A] leading-relaxed line-clamp-3">
                      {toCurlyQuotes(book.description)}
                    </p>

                    {/* Direct quick-jump links to relevant archive PDFs/articles/quotes */}
                    {quickArchiveLinks.length > 0 && (
                      <div className="pt-2.5 border-t border-[#F2F0EB] space-y-1.5">
                        <div className="text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#8E7B55]">
                          Jump directly in the archive
                        </div>
                        <div className="flex flex-col gap-1">
                          {quickArchiveLinks.map((pub) => (
                            <Link
                              key={pub.id}
                              to={getItemPath(pub)}
                              className="group/item inline-flex items-baseline justify-between gap-2 text-xs text-[#222222] hover:text-[#8E7B55] transition-colors"
                            >
                              <span className="truncate underline decoration-[#E0D6BE] group-hover/item:decoration-[#8E7B55] underline-offset-4">
                                {toCurlyQuotes(pub.title)}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#777777] group-hover/item:text-[#8E7B55] shrink-0">
                                <span>{formatContentTypeLabel(pub.type)}</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3.5 border-t border-[#EEEEEE] flex flex-wrap items-center justify-between gap-2 text-xs text-[#666666] tabular-nums">
                    <div className="flex items-center gap-3">
                      {archiveCount > 0 && <span>{archiveCount} archive</span>}
                      {book.athar.length > 0 && <span>{book.athar.length} āthār</span>}
                      {book.glossaryTerms.length > 0 && (
                        <span>{book.glossaryTerms.length} glossary</span>
                      )}
                    </div>
                    <Link
                      to={`/sources/${book.slug}`}
                      className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.07em] text-[#222222] hover:text-[#8E7B55] transition-colors"
                    >
                      <span>Inspect ({book.totalEntries})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function SourceDetailView({ book }: { book: IndexedClassicalBook }) {
  // Only link to a scholar page if that scholar exists in the archive-backed directory
  const linkedScholar = useMemo(() => getScholarBySlug(book.authorSlug), [book.authorSlug]);

  return (
    <div className="w-full">
      <section className="bg-[#F8F8F8] border-b border-[#E5E5E5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-5">
          <Link
            to="/sources"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.09em] text-[#666666] hover:text-[#222222] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#8E7B55]" />
            <span>All Classical Sources</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                {book.discipline}
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">
                {book.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-[#555555]">
                <User className="w-3.5 h-3.5 text-[#8E7B55]" />
                {linkedScholar ? (
                  <Link
                    to={`/scholars/${linkedScholar.slug}`}
                    className="font-medium text-[#222222] hover:text-[#8E7B55] underline underline-offset-4"
                  >
                    {book.author}
                  </Link>
                ) : (
                  <span className="font-medium text-[#222222]">{book.author}</span>
                )}
                <span className="text-[#777777] tabular-nums">({book.authorDeath})</span>
              </div>
            </div>

            <div dir="rtl" className="font-arabic text-2xl sm:text-3xl text-[#222222] shrink-0">
              {book.arabicTitle}
            </div>
          </div>

          {/* Concise Historical Book Overview */}
          <div className="border-l-2 border-l-[#B2A07A] pl-4 sm:pl-5 py-1 max-w-3xl">
            <p className="font-serif text-[16px] sm:text-[17px] leading-[1.75] text-[#2F2F2F]">
              {toCurlyQuotes(book.description)}
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 space-y-12">
        {book.publications.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between pb-2.5 border-b border-[#E5E5E5]">
              <h2 className="font-heading text-xl font-semibold text-[#222222] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#8E7B55]" />
                <span>Archive Entries Drawn from This Work</span>
              </h2>
              <span className="text-xs text-[#666666] tabular-nums">
                {book.publications.length}
              </span>
            </div>

            <div className="divide-y divide-[#EEEEEE] border border-[#E5E5E5] rounded-[2px] bg-white">
              {book.publications.map((pub) => (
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

        {book.mentionedInPublications.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between pb-2.5 border-b border-[#E5E5E5]">
              <h2 className="font-heading text-xl font-semibold text-[#222222] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#8E7B55]" />
                <span>Cited in Archive Articles &amp; Studies</span>
              </h2>
              <span className="text-xs text-[#666666] tabular-nums">
                {book.mentionedInPublications.length}
              </span>
            </div>

            <div className="divide-y divide-[#EEEEEE] border border-[#E5E5E5] rounded-[2px] bg-white">
              {book.mentionedInPublications.map((pub) => (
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
                    {pub.summary && (
                      <p className="text-xs text-[#666666] line-clamp-2">
                        {toCurlyQuotes(pub.summary)}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.07em] text-[#222222] group-hover:text-[#8E7B55] shrink-0">
                    <span>Read {formatContentTypeLabel(pub.type)}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {book.athar.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between pb-2.5 border-b border-[#E5E5E5]">
              <h2 className="font-heading text-xl font-semibold text-[#222222] flex items-center gap-2">
                <Quote className="w-4 h-4 text-[#8E7B55]" />
                <span>Transmitted Āthār Citing This Book</span>
              </h2>
              <span className="text-xs text-[#666666] tabular-nums">{book.athar.length}</span>
            </div>

            <div className="space-y-4">
              {book.athar.map((entry) => (
                <article
                  key={entry.id}
                  className="bg-white border border-[#E5E5E5] rounded-[2px] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[#222222]">
                      {entry.speaker}
                      {entry.speakerTitle && (
                        <span className="font-normal text-xs text-[#666666] ml-2">
                          — {entry.speakerTitle}
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#8E7B55]">
                      {entry.category}
                    </span>
                  </div>
                  <p
                    dir="rtl"
                    className="font-arabic text-xl sm:text-2xl leading-[2.2] text-[#222222] text-right bg-[#F8F8F8] border border-[#EEEEEE] rounded-[2px] p-4"
                  >
                    {entry.arabicText}
                  </p>
                  <p className="font-serif text-base leading-relaxed text-[#292929]">
                    “{toCurlyQuotes(entry.englishText)}”
                  </p>
                  <p className="text-xs text-[#666666] italic pt-2 border-t border-[#EEEEEE]">
                    {toCurlyQuotes(entry.source)}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {book.glossaryTerms.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between pb-2.5 border-b border-[#E5E5E5]">
              <h2 className="font-heading text-xl font-semibold text-[#222222] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#8E7B55]" />
                <span>Glossary Entries Referencing This Work</span>
              </h2>
              <span className="text-xs text-[#666666] tabular-nums">
                {book.glossaryTerms.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {book.glossaryTerms.map((term) => (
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
