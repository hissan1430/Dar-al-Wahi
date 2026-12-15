import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import {
  formatContentTypeLabel,
  IndexedClassicalBook,
  IndexedScholar,
} from '../utils/archiveIndex';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';

export function parseHijriDeathYear(label: string): number {
  const match = label.match(/(\d{1,4})/);
  return match ? parseInt(match[1], 10) : 9999;
}

function getOrdinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

export function getHijriCentury(year: number): {
  century: number;
  shortLabel: string;
  fullLabel: string;
  spanLabel: string;
} {
  if (!Number.isFinite(year) || year >= 9000) {
    return {
      century: 99,
      shortLabel: 'Undated',
      fullLabel: 'General Classical Period',
      spanLabel: '',
    };
  }
  const century = Math.max(1, Math.ceil(year / 100));
  const start = (century - 1) * 100 + 1;
  const end = century * 100;
  const ord = getOrdinal(century);
  return {
    century,
    shortLabel: `${ord} c. H`,
    fullLabel: `${ord} Century Hijrī`,
    spanLabel: `${start}–${end}H`,
  };
}

interface ScholarTimelineProps {
  mode: 'scholars';
  scholars: IndexedScholar[];
}

interface BooksTimelineProps {
  mode: 'books';
  books: IndexedClassicalBook[];
}

type HijriTimelineViewProps = ScholarTimelineProps | BooksTimelineProps;

export function HijriTimelineView(props: HijriTimelineViewProps) {
  const centuryGroups = useMemo(() => {
    if (props.mode === 'scholars') {
      const sorted = [...props.scholars].sort((a, b) => a.deathYear - b.deathYear);
      const map = new Map<
        number,
        {
          meta: ReturnType<typeof getHijriCentury>;
          scholars: IndexedScholar[];
        }
      >();
      for (const s of sorted) {
        const meta = getHijriCentury(s.deathYear);
        const existing = map.get(meta.century);
        if (existing) {
          existing.scholars.push(s);
        } else {
          map.set(meta.century, { meta, scholars: [s] });
        }
      }
      return Array.from(map.values()).sort((a, b) => a.meta.century - b.meta.century);
    }

    const sortedBooks = [...props.books].sort(
      (a, b) => parseHijriDeathYear(a.authorDeath) - parseHijriDeathYear(b.authorDeath)
    );
    const map = new Map<
      number,
      {
        meta: ReturnType<typeof getHijriCentury>;
        books: IndexedClassicalBook[];
      }
    >();
    for (const b of sortedBooks) {
      const year = parseHijriDeathYear(b.authorDeath);
      const meta = getHijriCentury(year);
      const existing = map.get(meta.century);
      if (existing) {
        existing.books.push(b);
      } else {
        map.set(meta.century, { meta, books: [b] });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.meta.century - b.meta.century);
  }, [props]);

  const scrollToCentury = (century: number) => {
    const el = document.getElementById(`hijri-century-${century}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (centuryGroups.length === 0) return null;

  return (
    <div className="space-y-10">
      {/* Horizontal Hijri Century Jump Rail */}
      <nav
        aria-label="Jump to Hijrī century"
        className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-[2px] px-4 py-3 overflow-x-auto no-scrollbar"
      >
        <div className="flex items-center gap-2 min-w-max">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55] pr-2 mr-1 border-r border-[#DFD8C8] whitespace-nowrap">
            Centuries (H)
          </span>
          {centuryGroups.map((group) => {
            const count =
              'scholars' in group ? group.scholars.length : group.books.length;
            return (
              <button
                key={group.meta.century}
                type="button"
                onClick={() => scrollToCentury(group.meta.century)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#292929] hover:text-[#222222] bg-white hover:bg-[#F3EDE0] border border-[#E2DCCE] hover:border-[#B2A07A] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap tabular-nums"
              >
                <span className="font-semibold">{group.meta.shortLabel}</span>
                <span className="text-[11px] text-[#8E7B55]">({count})</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Chronological Century Sections */}
      <div className="space-y-14">
        {centuryGroups.map((group) => {
          const count = 'scholars' in group ? group.scholars.length : group.books.length;
          return (
            <section
              key={group.meta.century}
              id={`hijri-century-${group.meta.century}`}
              className="scroll-mt-24 space-y-6"
            >
              {/* Century Band Header */}
              <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-[#E5E5E5]">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-xs font-semibold text-[#8E7B55] tabular-nums">
                    {group.meta.spanLabel || 'Timeline'}
                  </span>
                  <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#222222]">
                    {group.meta.fullLabel}
                  </h2>
                </div>
                <span className="text-xs text-[#666666] tabular-nums">
                  {count}{' '}
                  {props.mode === 'scholars'
                    ? count === 1
                      ? 'scholar'
                      : 'scholars'
                    : count === 1
                      ? 'classical work'
                      : 'classical works'}
                </span>
              </div>

              {/* Vertical Timeline Rail */}
              <ol className="relative pl-6 sm:pl-10 space-y-6 before:content-[''] before:absolute before:left-[7px] sm:before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-[#DFD7C5]">
                {'scholars' in group
                  ? group.scholars.map((scholar) => (
                      <li key={scholar.slug} className="relative">
                        {/* Chronological Node Marker */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-[22px] sm:-left-[34px] top-6 w-2.5 h-2.5 rotate-45 bg-white border-[1.5px] border-[#8E7B55]"
                        />

                        <article className="bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-5 sm:p-6 transition-colors">
                          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-[#F0EFEA]">
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-xs">
                              <span className="font-mono font-semibold text-[#8E7B55] tabular-nums">
                                {scholar.deathLabel}
                              </span>
                              <span aria-hidden="true" className="text-[#CCCCCC]">
                                ·
                              </span>
                              <span className="text-[#666666] inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#8E7B55]" />
                                {scholar.city}
                              </span>
                              <span aria-hidden="true" className="text-[#CCCCCC]">
                                ·
                              </span>
                              <span className="text-[#777777]">
                                {scholar.era.replace(/\s*\([^)]*\)/, '')}
                              </span>
                            </div>

                            <span
                              dir="rtl"
                              className="font-arabic text-lg text-[#3A3A3A] shrink-0"
                            >
                              {scholar.arabicName}
                            </span>
                          </div>

                          <div className="pt-3.5 space-y-2.5">
                            <div>
                              <h3 className="font-heading text-xl font-semibold text-[#222222] leading-snug">
                                <Link
                                  to={`/scholars/${scholar.slug}`}
                                  className="hover:text-[#8E7B55] transition-colors"
                                >
                                  {scholar.name}
                                </Link>
                              </h3>
                              <p className="text-xs font-medium text-[#777777] mt-0.5">
                                {scholar.epithet}
                              </p>
                            </div>

                            <p className="font-serif text-[15px] text-[#444444] leading-relaxed max-w-3xl">
                              {toCurlyQuotes(scholar.overview)}
                            </p>

                            <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#666666] tabular-nums">
                                <span className="font-semibold text-[#222222]">
                                  {scholar.publications.length}{' '}
                                  {scholar.publications.length === 1
                                    ? 'archive work'
                                    : 'archive works'}
                                </span>
                                {scholar.authoredBooks.length > 0 && (
                                  <>
                                    <span aria-hidden="true" className="text-[#CCCCCC]">
                                      ·
                                    </span>
                                    <span>
                                      {scholar.authoredBooks.length}{' '}
                                      {scholar.authoredBooks.length === 1
                                        ? 'indexed book'
                                        : 'indexed books'}
                                    </span>
                                  </>
                                )}
                              </div>

                              <Link
                                to={`/scholars/${scholar.slug}`}
                                className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.08em] text-[#222222] hover:text-[#8E7B55] transition-colors"
                              >
                                <span>Open Profile</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        </article>
                      </li>
                    ))
                  : group.books.map((book) => {
                      const quickLinks = [
                        ...book.publications,
                        ...book.mentionedInPublications,
                      ].slice(0, 2);

                      return (
                        <li key={book.slug} className="relative">
                          <span
                            aria-hidden="true"
                            className="absolute -left-[22px] sm:-left-[34px] top-6 w-2.5 h-2.5 rotate-45 bg-white border-[1.5px] border-[#8E7B55]"
                          />

                          <article className="bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-5 sm:p-6 transition-colors">
                            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-[#F0EFEA]">
                              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-xs">
                                <span className="font-mono font-semibold text-[#8E7B55] tabular-nums">
                                  {book.authorDeath}
                                </span>
                                <span aria-hidden="true" className="text-[#CCCCCC]">
                                  ·
                                </span>
                                <span className="font-medium text-[#222222]">{book.author}</span>
                                <span aria-hidden="true" className="text-[#CCCCCC]">
                                  ·
                                </span>
                                <span className="text-[#666666]">{book.discipline}</span>
                              </div>

                              <span
                                dir="rtl"
                                className="font-arabic text-lg text-[#3A3A3A] shrink-0"
                              >
                                {book.arabicTitle}
                              </span>
                            </div>

                            <div className="pt-3.5 space-y-2.5">
                              <h3 className="font-heading text-xl font-semibold text-[#222222] leading-snug">
                                <Link
                                  to={`/sources/${book.slug}`}
                                  className="hover:text-[#8E7B55] transition-colors"
                                >
                                  {book.title}
                                </Link>
                              </h3>

                              <p className="font-serif text-[15px] text-[#444444] leading-relaxed max-w-3xl">
                                {toCurlyQuotes(book.description)}
                              </p>

                              {quickLinks.length > 0 && (
                                <div className="pt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs">
                                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#8E7B55]">
                                    In the Archive:
                                  </span>
                                  {quickLinks.map((pub) => (
                                    <Link
                                      key={pub.id}
                                      to={getItemPath(pub)}
                                      className="inline-flex items-center gap-0.5 text-[#222222] hover:text-[#8E7B55] underline decoration-[#DFD5BC] underline-offset-4 transition-colors"
                                    >
                                      <span>{toCurlyQuotes(pub.title)}</span>
                                      <span className="text-[10.5px] text-[#777777] ml-0.5">
                                        ({formatContentTypeLabel(pub.type)})
                                      </span>
                                      <ArrowUpRight className="w-3 h-3 shrink-0" />
                                    </Link>
                                  ))}
                                </div>
                              )}

                              <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                                <span className="text-[#666666] tabular-nums">
                                  {book.totalEntries}{' '}
                                  {book.totalEntries === 1 ? 'linked reference' : 'linked references'}
                                </span>

                                <Link
                                  to={`/sources/${book.slug}`}
                                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.08em] text-[#222222] hover:text-[#8E7B55] transition-colors"
                                >
                                  <span>Inspect Book</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                            </div>
                          </article>
                        </li>
                      );
                    })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
