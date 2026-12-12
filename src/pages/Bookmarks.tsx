import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useBookmarks } from '../hooks/useBookmarks';
import { MOCK_DATA } from '../data';
import { ItemCard } from '../components/ItemCard';
import { Bookmark, ArrowRight } from 'lucide-react';

export function Bookmarks() {
  const { bookmarks } = useBookmarks();

  const bookmarkedItems = useMemo(() => {
    const list = MOCK_DATA.filter((item) => bookmarks.includes(item.id));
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
      const pA = typePriority[a.type] ?? 99;
      const pB = typePriority[b.type] ?? 99;
      if (pA !== pB) return pA - pB;
      return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
    });
  }, [bookmarks]);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E5E5E5]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E7B55] mb-1.5">
            Saved Reading List
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222]">
            Bookmarks
          </h1>
          <div className="w-12 h-[2px] bg-[#B2A07A] mt-2.5" aria-hidden="true" />
        </div>
        <span className="text-xs font-medium text-[#666666] tabular-nums">
          {bookmarkedItems.length} {bookmarkedItems.length === 1 ? 'saved item' : 'saved items'}
        </span>
      </header>

      {bookmarkedItems.length === 0 ? (
        <div className="text-center py-20 bg-[#F8F8F8] rounded-[2px] border border-[#E5E5E5] px-6">
          <Bookmark className="w-8 h-8 text-[#B2A07A] mx-auto mb-3 stroke-[1.5]" />
          <h2 className="font-heading text-xl text-[#222222] font-semibold mb-1.5">
            No bookmarks saved yet
          </h2>
          <p className="text-sm text-[#666666] mb-6 max-w-md mx-auto">
            Bookmark any treatise, narration, or poem to keep it ready for study and revision.
          </p>
          <Link
            to="/search"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#222222] hover:bg-[#333333] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors"
          >
            <span>Browse Library</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#B2A07A]" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookmarkedItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
