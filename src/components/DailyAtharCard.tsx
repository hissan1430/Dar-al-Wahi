import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDailyAthar, formatAtharDate } from '../data/dailyAthar';
import { AtharShareModal } from './AtharShareModal';
import { Share2, Copy, Check, ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import { toCurlyQuotes } from '../utils/typography';
import { copyTextToClipboard } from '../utils/clipboard';
import { getAtharIndexLinks } from '../utils/archiveIndex';

function renderAtharNote(text: string) {
  const parts = toCurlyQuotes(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#292929]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function DailyAtharCard() {
  const athar = getDailyAthar();
  const todayFormatted = formatAtharDate();
  const { scholar: linkedScholar, book: linkedBook } = useMemo(
    () => getAtharIndexLinks(athar),
    [athar]
  );

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('dar_daily_athar_collapsed');
      return stored !== null ? stored === 'true' : false;
    } catch {
      return false;
    }
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('dar_daily_athar_collapsed', String(next));
      } catch {
        // ignore storage error
      }
      return next;
    });
  };

  const handleCopy = () => {
    const noteLine = athar.note ? `\nNote: ${athar.note.replace(/\*\*/g, '')}` : '';
    const formatted = `${athar.arabicText}\n\n“${athar.englishText}”\n\n— ${athar.speaker}${athar.speakerTitle ? ` (${athar.speakerTitle})` : ''}\nReference: ${athar.source}${noteLine}\n\n[Dār al-Waḥī]`;
    void copyTextToClipboard(formatted);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (isCollapsed) {
    return (
      <div
        id="daily-athar-collapsed-bar"
        className="bg-[#F8F8F8] border border-[#E5E5E5] border-l-2 border-l-[#B2A07A] rounded-[2px] px-4 sm:px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors hover:border-[#CCCCCC]"
      >
        <button
          id="daily-athar-expand-full-trigger"
          type="button"
          onClick={toggleCollapse}
          className="flex-1 flex items-center gap-2.5 cursor-pointer text-left overflow-hidden min-w-0"
          title="Expand Athār of the Day"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55] shrink-0">
            Athār of the Day
          </span>
          <span className="text-[#CCCCCC] hidden sm:inline">&middot;</span>
          <span className="text-xs font-semibold text-[#222222] truncate hidden sm:inline">
            {toCurlyQuotes(athar.speaker)}
          </span>
          <span className="text-[#CCCCCC] hidden md:inline">&middot;</span>
          <span className="text-xs text-[#666666] italic truncate hidden md:inline">
            “{toCurlyQuotes(athar.englishText.slice(0, 64))}…”
          </span>
        </button>

        <button
          id="daily-athar-show-btn"
          type="button"
          onClick={toggleCollapse}
          className="inline-flex items-center gap-1.5 px-3 min-h-[36px] sm:min-h-0 py-1 text-xs font-semibold text-[#222222] hover:text-[#8E7B55] border border-[#E5E5E5] bg-white rounded-[2px] transition-colors shrink-0 cursor-pointer"
          title="Show Athār of the Day"
        >
          <span>Expand</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <>
      <section
        id="daily-athar-card"
        aria-label="Athār of the Day"
        className="bg-[#F8F8F8] border border-[#E5E5E5] border-t-2 border-t-[#B2A07A] rounded-[2px] p-5 sm:p-7 text-left"
      >
        {/* Top Metadata & Utility Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E5E5E5]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
            <span className="text-[#8E7B55]">Athār of the Day</span>
            <span className="text-[#CCCCCC]">&middot;</span>
            <span className="text-[#666666] font-medium normal-case tracking-normal text-xs">
              {todayFormatted}
            </span>
            <span className="text-[#CCCCCC]">&middot;</span>
            <span className="text-[#222222]">{athar.category}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="daily-athar-copy-btn"
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 min-h-[36px] sm:min-h-0 py-1 bg-white hover:border-[#222222] text-[#292929] text-xs font-medium rounded-[2px] transition-colors cursor-pointer border border-[#E5E5E5]"
              title="Copy narration & citation"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-emerald-700 font-semibold">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#666666]" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              id="daily-athar-share-btn"
              type="button"
              onClick={() => setIsShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 min-h-[36px] sm:min-h-0 py-1 bg-[#222222] hover:bg-[#333333] text-white text-xs font-medium rounded-[2px] transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#B2A07A]" />
              <span>Share Card</span>
            </button>

            <button
              id="daily-athar-minimize-btn"
              type="button"
              onClick={toggleCollapse}
              className="inline-flex items-center justify-center gap-1 min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 px-2.5 py-1 bg-white hover:border-[#222222] text-[#666666] hover:text-[#222222] text-xs font-medium rounded-[2px] transition-colors cursor-pointer border border-[#E5E5E5]"
              title="Minimize Athār of the Day"
              aria-label="Minimize Athār of the Day"
            >
              <span className="hidden sm:inline">Hide</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Narration Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          <div className="lg:col-span-6 lg:order-2 text-right">
            <p
              dir="rtl"
              className="font-arabic text-xl sm:text-[23px] leading-[2.25] font-normal text-[#222222]"
            >
              {athar.arabicText}
            </p>
          </div>

          <div className="lg:col-span-6 lg:order-1 space-y-4">
            <p className="font-serif text-[17px] sm:text-[19px] text-[#292929] leading-[1.78]">
              “{toCurlyQuotes(athar.englishText)}”
            </p>

            <div className="pt-3 border-t border-[#E5E5E5] space-y-1 text-xs">
              <div className="text-[#222222]">
                {linkedScholar ? (
                  <Link
                    to={`/scholars/${linkedScholar.slug}`}
                    className="font-heading font-semibold text-sm text-[#222222] hover:text-[#8E7B55] underline decoration-[#D4C7A8] underline-offset-4 transition-colors"
                  >
                    {toCurlyQuotes(athar.speaker)}
                  </Link>
                ) : (
                  <span className="font-heading font-semibold text-sm">
                    {toCurlyQuotes(athar.speaker)}
                  </span>
                )}
                {athar.speakerTitle && (
                  <span className="text-[#666666] ml-1.5 italic">
                    — {toCurlyQuotes(athar.speakerTitle)}
                  </span>
                )}
              </div>
              <div className="text-[#666666] flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span>
                  Reference:{' '}
                  <span className="text-[#292929] font-medium">{toCurlyQuotes(athar.source)}</span>
                </span>
                {linkedBook && (
                  <Link
                    to={`/sources/${linkedBook.slug}`}
                    className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#8E7B55] hover:text-[#222222] underline decoration-[#D4C7A8] underline-offset-4 transition-colors"
                  >
                    <span>View in Sources</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
              {athar.note && (
                <p className="text-[11px] text-[#666666] leading-[1.55] pt-1.5">
                  <span className="font-semibold uppercase tracking-[0.08em] text-[#8E7B55] mr-1.5">
                    Note:
                  </span>
                  {renderAtharNote(athar.note)}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <AtharShareModal
        athar={athar}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </>
  );
}
