import { Link, useNavigate } from 'react-router-dom';
import { ContentItem } from '../data';
import { Bookmark, Play, ArrowRight, Download } from 'lucide-react';
import { useBookmarks } from '../hooks/useBookmarks';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { CollectionCardModal } from './CollectionCardModal';
import { PdfCoverPreview } from './PdfCoverPreview';
import { toCurlyQuotes } from '../utils/typography';
import { canExportAsCard } from '../utils/collectionCardGenerator';
import { getItemPath } from '../utils/slugs';
import React, { useState } from 'react';

interface ItemCardProps {
  item: ContentItem;
  key?: React.Key;
}

export function ItemCard({ item }: ItemCardProps) {
  const navigate = useNavigate();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { getProgress } = useReadingProgress();
  const [showCardModal, setShowCardModal] = useState(false);

  const bookmarked = isBookmarked(item.id);
  const isSeries = Boolean(item.videos && item.videos.length > 0);
  const isPdf = (item.type === 'pdf' || item.type === 'short treatise') && Boolean(item.pdfUrl);
  const hasPreviewBanner = Boolean(item.imageUrl || isPdf);

  const isPaginatedPdf = item.type === 'pdf' && Boolean(item.pages && item.pages.length > 0);
  const progress = isPaginatedPdf ? getProgress(item.id) : undefined;
  const hasProgress = Boolean(
    isPaginatedPdf &&
      progress &&
      !progress.isFinished &&
      progress.currentPage &&
      progress.currentPage > 1
  );

  const itemPath = getItemPath(item);
  const canMakeCard = canExportAsCard(item);

  const getFormatLabel = () => {
    if (isSeries) return `Series (${item.videos!.length} Lessons)`;
    switch (item.type) {
      case 'pdf':
        return 'PDF Treatise';
      case 'short treatise':
        return 'Treatise';
      case 'quote':
        return 'Athar';
      case 'poem':
        return 'Poem';
      case 'article':
        return 'Article';
      case 'video':
        return 'Video';
      case 'audio':
        return 'Audio';
      default:
        return item.type;
    }
  };

  const getReadText = () => {
    if (isSeries) return 'Watch Series';
    switch (item.type) {
      case 'video':
        return 'Watch';
      case 'audio':
        return 'Listen';
      case 'article':
        return 'Read Article';
      case 'pdf':
      case 'short treatise':
        return 'Read PDF';
      case 'poem':
        return 'Read Poem';
      default:
        return 'Read';
    }
  };

  const formattedDate = new Date(item.dateAdded).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <>
      <article className="bg-white border border-[#E5E5E5] hover:border-[#B2A07A] rounded-[2px] hover:shadow-[0_5px_18px_rgba(0,0,0,0.06)] transition-all duration-200 flex flex-col justify-between overflow-hidden group h-full">
        {/* Clean Unobstructed Media Frame */}
        {hasPreviewBanner && (
          <div
            onClick={() => navigate(itemPath)}
            className="relative w-full aspect-[16/10] bg-[#F8F8F8] border-b border-[#E5E5E5] overflow-hidden cursor-pointer shrink-0"
          >
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                loading="lazy"
              />
            ) : isPdf && item.pdfUrl ? (
              <PdfCoverPreview
                pdfUrl={item.pdfUrl}
                id={item.id}
                title={item.title}
                category={item.category}
              />
            ) : null}

            {/* Clean centered play affordance for video items only */}
            {item.type === 'video' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/15 group-hover:bg-black/25 transition-colors pointer-events-none">
                <div className="w-11 h-11 rounded-[2px] bg-[#222222]/90 border border-[#B2A07A]/60 text-white flex items-center justify-center">
                  <Play className="w-4 h-4 fill-white translate-x-0.5" />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Editorial Body */}
        <div className="p-5 flex flex-col flex-1">
          {/* Unboxed Editorial Kicker */}
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8E7B55] truncate">
              <span>{item.category}</span>
              <span className="mx-1.5 text-[#CCCCCC]">&middot;</span>
              <span className="text-[#666666]">{getFormatLabel()}</span>
            </div>

            <div className="flex items-center gap-0.5 -mr-1.5 shrink-0">
              {canMakeCard && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowCardModal(true);
                  }}
                  className="flex items-center justify-center min-w-[36px] min-h-[36px] text-[#888888] hover:text-[#222222] transition-colors rounded-[2px] cursor-pointer touch-manipulation"
                  title="Save as Card"
                  aria-label="Save as Card"
                >
                  <Download className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleBookmark(item.id);
                }}
                className="flex items-center justify-center min-w-[36px] min-h-[36px] text-[#888888] hover:text-[#8E7B55] transition-colors rounded-[2px] cursor-pointer touch-manipulation"
                title={bookmarked ? 'Remove Bookmark' : 'Add Bookmark'}
                aria-label="Toggle Bookmark"
              >
                <Bookmark
                  className={`w-4 h-4 sm:w-3.5 sm:h-3.5 transition-colors ${
                    bookmarked ? 'text-[#B2A07A] fill-[#B2A07A]' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Playfair Display Title */}
          <Link to={itemPath} className="block mb-2">
            <h3
              className="font-heading text-[18px] font-semibold text-[#222222] group-hover:text-[#8E7B55] line-clamp-2 leading-snug transition-colors"
              title={toCurlyQuotes(item.title)}
            >
              {toCurlyQuotes(item.title)}
            </h3>
          </Link>

          {/* Author / Scholar Attribution */}
          {(item.author || item.speaker) && (
            <p
              className="text-xs font-medium text-[#666666] mb-2.5 truncate"
              title={toCurlyQuotes(item.author || item.speaker)}
            >
              {toCurlyQuotes(item.author || item.speaker)}
            </p>
          )}

          {/* Excerpt */}
          {(item.summary || item.englishText) && (
            <p className="text-sm text-[#555555] leading-relaxed mb-4 line-clamp-2">
              {toCurlyQuotes(item.summary || item.englishText || '')}
            </p>
          )}

          {/* Footer Action Row */}
          <div className="mt-auto pt-3.5 border-t border-[#EEEEEE] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-[#777777] tabular-nums">
              <span>{formattedDate}</span>
              {hasProgress && progress?.currentPage && (
                <>
                  <span className="text-[#CCCCCC]">&middot;</span>
                  <span className="text-[#222222] font-semibold">p. {progress.currentPage}</span>
                </>
              )}
            </div>

            {hasProgress ? (
              <Link
                to={`${itemPath}?resume=true`}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.06em] text-white bg-[#222222] hover:bg-[#333333] px-2.5 py-1 rounded-[2px] transition-colors"
              >
                <span>Resume</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            ) : (
              <Link
                to={itemPath}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.06em] text-[#222222] group-hover:text-[#8E7B55] transition-colors"
              >
                <span>{getReadText()}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </article>

      {canMakeCard && (
        <CollectionCardModal
          item={item}
          isOpen={showCardModal}
          onClose={() => setShowCardModal(false)}
        />
      )}
    </>
  );
}
