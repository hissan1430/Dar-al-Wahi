import { Link } from 'react-router-dom';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { MOCK_DATA } from '../data';
import { ArrowRight, BookOpen, X } from 'lucide-react';
import { useState } from 'react';
import { toCurlyQuotes } from '../utils/typography';
import { getItemPath } from '../utils/slugs';

export function ContinueReadingBanner() {
  const { latestRead } = useReadingProgress();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !latestRead) return null;

  const item = MOCK_DATA.find((d) => d.id === latestRead.documentId);
  if (!item) return null;

  const isPaginatedPdf = item.type === 'pdf' && Boolean(item.pages && item.pages.length > 0);
  if (!isPaginatedPdf) return null;

  if (latestRead.isFinished || !latestRead.currentPage || latestRead.currentPage <= 1) {
    return null;
  }

  return (
    <div className="bg-[#F8F8F8] border border-[#E5E5E5] border-l-2 border-l-[#222222] rounded-[2px] px-4 sm:px-5 py-3.5 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <BookOpen className="w-4 h-4 text-[#8E7B55] shrink-0 mt-0.5 sm:mt-0" />
        <div className="text-left min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#666666] tabular-nums">
            Continue Reading &middot; Page {latestRead.currentPage}
          </div>
          <h4 className="font-heading font-semibold text-[#222222] text-sm sm:text-base mt-0.5 truncate">
            {toCurlyQuotes(item.title)}
          </h4>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
        <Link
          to={`${getItemPath(item)}?resume=true`}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.06em] rounded-[2px] transition-colors"
        >
          <span>Resume</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="p-1.5 text-[#666666] hover:text-[#222222] hover:bg-[#EAEAEA] rounded-[2px] transition-colors cursor-pointer"
          title="Dismiss"
          aria-label="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
