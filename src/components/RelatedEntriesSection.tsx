import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookMarked, Users } from 'lucide-react';
import { ContentItem } from '../data';
import { getItemIndexLinks, getRelatedItems } from '../utils/archiveIndex';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';
import type { ReaderTheme } from '../pages/Viewer';

interface RelatedEntriesSectionProps {
  item: ContentItem;
  theme: ReaderTheme;
}

export function RelatedEntriesSection({ item, theme }: RelatedEntriesSectionProps) {
  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  const related = useMemo(() => getRelatedItems(item, 4), [item]);
  const { scholars, books } = useMemo(() => getItemIndexLinks(item), [item]);

  if (related.length === 0 && scholars.length === 0 && books.length === 0) {
    return null;
  }

  const borderClass = isDark
    ? 'border-[#2E3138]'
    : isSepia
      ? 'border-[#DFD4BA]'
      : 'border-[#E5E5E5]';
  const cardBgClass = isDark
    ? 'bg-[#1B1D22] hover:border-[#C9B58C]'
    : isSepia
      ? 'bg-[#FBF8F1] hover:border-[#8E7B55]'
      : 'bg-white hover:border-[#222222]';
  const headingClass = isDark
    ? 'text-white'
    : isSepia
      ? 'text-[#1F170F]'
      : 'text-[#222222]';
  const mutedClass = isDark
    ? 'text-[#9DA3B0]'
    : isSepia
      ? 'text-[#6B5A45]'
      : 'text-[#666666]';
  const goldClass = isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]';

  return (
    <section
      aria-label="Related Entries and Archive Cross-References"
      className={`mt-14 pt-9 border-t space-y-8 print:hidden ${borderClass}`}
    >
      {/* Cross-Index References: Scholars & Classical Sources */}
      {(scholars.length > 0 || books.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scholars.length > 0 && (
            <div className={`p-4 border rounded-[2px] space-y-2.5 ${borderClass}`}>
              <div className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${goldClass}`}>
                <Users className="w-3.5 h-3.5" />
                <span>Indexed Scholars</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                {scholars.map((s) => (
                  <Link
                    key={s.slug}
                    to={`/scholars/${s.slug}`}
                    className={`font-medium underline underline-offset-4 decoration-current/30 hover:decoration-current transition-colors ${headingClass}`}
                  >
                    {s.name}{' '}
                    <span className={`text-xs font-normal tabular-nums ${mutedClass}`}>
                      ({s.deathLabel})
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {books.length > 0 && (
            <div className={`p-4 border rounded-[2px] space-y-2.5 ${borderClass}`}>
              <div className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${goldClass}`}>
                <BookMarked className="w-3.5 h-3.5" />
                <span>Classical Sources</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                {books.map((b) => (
                  <Link
                    key={b.slug}
                    to={`/sources/${b.slug}`}
                    className={`font-medium italic underline underline-offset-4 decoration-current/30 hover:decoration-current transition-colors ${headingClass}`}
                  >
                    {b.title.split(' (')[0]}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Related Readings */}
      {related.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <p className={`text-[11px] font-semibold uppercase tracking-[0.13em] ${goldClass}`}>
                Continue Reading
              </p>
              <h2 className={`font-heading text-xl sm:text-2xl font-semibold mt-0.5 ${headingClass}`}>
                Related Entries in the Archive
              </h2>
            </div>
            <Link
              to="/tracks"
              className={`inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.08em] hover:underline shrink-0 ${goldClass}`}
            >
              <span>Study Tracks</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map(({ item: rel, reason }) => (
              <Link
                key={rel.id}
                to={getItemPath(rel)}
                className={`group border rounded-[2px] p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors ${borderClass} ${cardBgClass}`}
              >
                <div className="space-y-1.5">
                  <div className={`text-[11px] font-semibold uppercase tracking-[0.11em] ${goldClass}`}>
                    <span>{rel.category}</span>
                    <span className="mx-1.5 opacity-40">&middot;</span>
                    <span className={mutedClass}>{reason}</span>
                  </div>
                  <h3 className={`font-heading text-base sm:text-lg font-semibold leading-snug group-hover:text-[#8E7B55] transition-colors ${headingClass}`}>
                    {toCurlyQuotes(rel.title)}
                  </h3>
                  {(rel.author || rel.speaker || rel.citation) && (
                    <p className={`text-xs line-clamp-1 ${mutedClass}`}>
                      {toCurlyQuotes(rel.author || rel.speaker || rel.citation || '')}
                    </p>
                  )}
                </div>

                <div className={`pt-2.5 border-t flex items-center justify-between text-xs ${borderClass}`}>
                  <span className={`uppercase tracking-[0.08em] text-[10.5px] font-semibold ${mutedClass}`}>
                    {rel.type === 'quote' ? 'Athar' : rel.type}
                  </span>
                  <span className={`inline-flex items-center gap-1 font-semibold ${goldClass}`}>
                    <span>Read</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
