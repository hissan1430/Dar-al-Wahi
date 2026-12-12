import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { MOCK_DATA, Translator, CATEGORIES, ContentType } from '../data';
import { ItemCard } from '../components/ItemCard';
import { SearchBar } from '../components/SearchBar';
import { Columns, LayoutGrid, LayoutList, X, ChevronDown, Check } from 'lucide-react';
import { useAllNotes } from '../hooks/useNotes';
import { SmartSearchEngine } from '../utils/smartSearch';

type Tag = 'all' | ContentType;

const TAG_TABS: { id: Tag; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pdf', label: 'PDFs' },
  { id: 'short treatise', label: 'Treatises' },
  { id: 'quote', label: 'Quotes' },
  { id: 'poem', label: 'Poems' },
  { id: 'article', label: 'Articles' },
  { id: 'video', label: 'Videos' },
  { id: 'audio', label: 'Audios' },
];

export function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const navigate = useNavigate();
  const { notes } = useAllNotes();

  const activeTranslator = (searchParams.get('translator') as Translator | 'all') || 'all';
  const activeTag = (searchParams.get('tag') as Tag) || 'all';
  const activeCategory = searchParams.get('category') || 'all';

  const [isSearching, setIsSearching] = useState(false);
  const [semanticResultIds, setSemanticResultIds] = useState<string[] | null>(null);
  const [gridCols, setGridCols] = useState<1 | 2 | 3>(3);
  const [isSubjectMenuOpen, setIsSubjectMenuOpen] = useState(false);
  const subjectMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (subjectMenuRef.current && !subjectMenuRef.current.contains(event.target as Node)) {
        setIsSubjectMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsSubjectMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === 'all' || !value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    setSearchParams(params);
  };

  const searchEngine = useMemo(() => {
    return new SmartSearchEngine(MOCK_DATA, notes);
  }, [notes]);

  useEffect(() => {
    if (!query.trim()) {
      setSemanticResultIds(null);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    const timeoutId = setTimeout(() => {
      const results = searchEngine.search(query);
      setSemanticResultIds(results.map((r) => r.item.id));
      setIsSearching(false);
    }, 40);

    return () => clearTimeout(timeoutId);
  }, [query, searchEngine]);

  const handleSearch = (newQuery: string) => {
    const params = new URLSearchParams(searchParams);
    if (newQuery) {
      params.set('q', newQuery);
      setSearchParams(params);
    } else {
      params.delete('q');
      setSearchParams(params);
    }
  };

  const filteredData = MOCK_DATA.filter((item) => {
    const matchTranslator = activeTranslator === 'all' || item.translator === activeTranslator;
    const matchTag = activeTag === 'all' || item.type === activeTag;
    const matchCategory = activeCategory === 'all' || item.category === activeCategory;

    if (semanticResultIds !== null) {
      return semanticResultIds.includes(item.id) && matchTranslator && matchTag && matchCategory;
    }

    return matchTranslator && matchTag && matchCategory;
  });

  const displayData = [...filteredData];
  if (semanticResultIds !== null) {
    displayData.sort((a, b) => {
      const idxA = semanticResultIds.indexOf(a.id);
      const idxB = semanticResultIds.indexOf(b.id);
      return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
    });
  } else {
    displayData.sort((a, b) => {
      const dateDiff = new Date(b.dateAdded || 0).getTime() - new Date(a.dateAdded || 0).getTime();
      if (dateDiff !== 0) return dateDiff;
      return Number(b.id) - Number(a.id);
    });
  }

  return (
    <div className="space-y-8">
      {/* Page Masthead */}
      <header className="pb-6 border-b border-[#E5E5E5] space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E7B55] mb-1.5">
              Complete Catalog
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222]">
              Library &amp; Search
            </h1>
            <div className="w-12 h-[2px] bg-[#B2A07A] mt-2.5" aria-hidden="true" />
          </div>

          <div className="lg:col-span-6">
            <SearchBar initialQuery={query} onSearch={handleSearch} isSearching={isSearching} />
          </div>
        </div>

        {/* Format Tabs */}
        <div className="border-b border-[#E5E5E5] overflow-x-auto no-scrollbar pt-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-5 sm:gap-6 min-w-max">
            {TAG_TABS.map((tab) => {
              const active = activeTag === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`search-filter-tag-${tab.id.replace(/\s+/g, '-')}`}
                  type="button"
                  onClick={() => updateFilter('tag', tab.id)}
                  className={`py-2.5 sm:pt-1 sm:pb-3 text-xs font-semibold uppercase tracking-[0.08em] border-b-2 transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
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

        {/* Secondary Controls: Subject, Translator, Layout */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            {/* Custom Anchored Subject Dropdown */}
            <div ref={subjectMenuRef} className="relative w-full sm:w-auto">
              <button
                type="button"
                aria-label="Filter by subject"
                aria-haspopup="listbox"
                aria-expanded={isSubjectMenuOpen}
                onClick={() => setIsSubjectMenuOpen((prev) => !prev)}
                className={`inline-flex items-center justify-between gap-2.5 w-full sm:w-auto sm:min-w-[156px] min-h-[42px] sm:min-h-0 px-3 py-2 sm:py-1.5 border rounded-[2px] text-xs font-semibold transition-colors cursor-pointer touch-manipulation ${
                  isSubjectMenuOpen || activeCategory !== 'all'
                    ? 'bg-white border-[#222222] text-[#222222]'
                    : 'bg-[#F8F8F8] border-[#E5E5E5] text-[#222222] hover:border-[#BDBDBD]'
                }`}
              >
                <span className="truncate">
                  {activeCategory === 'all' ? 'All Subjects' : activeCategory}
                </span>
                <ChevronDown
                  className={`w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#666666] transition-transform duration-150 shrink-0 ${
                    isSubjectMenuOpen ? 'rotate-180 text-[#222222]' : ''
                  }`}
                />
              </button>

              {isSubjectMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Subjects"
                  className="absolute left-0 top-full mt-1 w-full sm:w-56 max-h-[60dvh] overflow-y-auto bg-white border border-[#E5E5E5] rounded-[2px] shadow-md py-1 z-40"
                >
                  {['all', ...CATEGORIES].map((cat) => {
                    const isSelected = activeCategory === cat;
                    const label = cat === 'all' ? 'All Subjects' : cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          updateFilter('category', cat);
                          setIsSubjectMenuOpen(false);
                        }}
                        className={`flex items-center justify-between w-full min-h-[40px] sm:min-h-0 px-3.5 py-2.5 sm:py-2 text-left text-xs transition-colors cursor-pointer touch-manipulation ${
                          isSelected
                            ? 'bg-[#222222] text-white font-semibold'
                            : 'text-[#292929] hover:bg-[#F8F8F8]'
                        }`}
                      >
                        <span className="truncate">{label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#B2A07A] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Translator Segmented Toggle */}
            <div className="grid grid-cols-3 sm:inline-flex items-center border border-[#E5E5E5] rounded-[2px] bg-[#F8F8F8] w-full sm:w-auto">
              {[
                { id: 'all', label: 'All Translators', shortLabel: 'All' },
                { id: 'Abu_Talhah', label: 'Abū Ṭalḥah', shortLabel: 'Abū Ṭalḥah' },
                { id: 'Abu_Mundhir', label: 'Abū Mundhir', shortLabel: 'Abū Mundhir' },
              ].map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => updateFilter('translator', tr.id)}
                  className={`min-h-[42px] sm:min-h-0 px-2 sm:px-3 py-2 sm:py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate touch-manipulation ${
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

            {(query || activeCategory !== 'all' || activeTag !== 'all' || activeTranslator !== 'all') && (
              <button
                type="button"
                onClick={() => navigate('/search')}
                className="inline-flex items-center justify-center sm:justify-start gap-1 min-h-[38px] sm:min-h-0 px-2.5 py-1.5 text-xs font-medium text-[#666666] hover:text-[#222222] cursor-pointer self-start sm:self-auto"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-[#666666] tabular-nums">
              {semanticResultIds !== null && !isSearching
                ? `${displayData.length} result${displayData.length !== 1 ? 's' : ''} for “${query}”`
                : `${displayData.length} publication${displayData.length !== 1 ? 's' : ''}`}
            </span>

            <div className="hidden sm:flex items-center border border-[#E5E5E5] rounded-[2px] bg-white">
              <button
                type="button"
                onClick={() => setGridCols(1)}
                title="1 column"
                className={`p-1.5 transition-colors cursor-pointer ${
                  gridCols === 1 ? 'bg-[#222222] text-white' : 'text-[#666666] hover:text-[#222222]'
                }`}
              >
                <LayoutList className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setGridCols(2)}
                title="2 columns"
                className={`p-1.5 transition-colors cursor-pointer ${
                  gridCols === 2 ? 'bg-[#222222] text-white' : 'text-[#666666] hover:text-[#222222]'
                }`}
              >
                <Columns className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setGridCols(3)}
                title="3 columns"
                className={`p-1.5 transition-colors cursor-pointer ${
                  gridCols === 3 ? 'bg-[#222222] text-white' : 'text-[#666666] hover:text-[#222222]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Results Grid */}
      {displayData.length === 0 ? (
        <div className="text-center py-16 bg-[#F8F8F8] border border-[#E5E5E5] rounded-[2px]">
          <p className="font-heading text-lg text-[#222222] font-semibold">
            No matching publications found
          </p>
          <p className="text-sm text-[#666666] mt-1">
            Try adjusting your keywords, diacritics, or active filters.
          </p>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="mt-4 px-4 py-2 bg-[#222222] text-white text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] hover:bg-[#333333] cursor-pointer"
          >
            View All Publications
          </button>
        </div>
      ) : (
        <div
          className={`grid gap-6 ${
            gridCols === 1
              ? 'grid-cols-1 max-w-3xl'
              : gridCols === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {displayData.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
