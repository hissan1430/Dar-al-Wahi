import { useState, useEffect, useRef, useMemo, type KeyboardEvent } from 'react';
import { Loader2, Search, Clock, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MOCK_DATA, ContentItem } from '../data';
import { SmartSearchEngine } from '../utils/smartSearch';
import { toCurlyQuotes } from '../utils/typography';
import { getItemPath } from '../utils/slugs';

interface SearchBarProps {
  initialQuery?: string;
  onSearch?: (query: string) => void;
  isSearching?: boolean;
  inputId?: string;
}

// Shared lightweight engine instance for instant search-as-you-type suggestions
let sharedSuggestionEngine: SmartSearchEngine | null = null;
function getSuggestionEngine(): SmartSearchEngine {
  if (!sharedSuggestionEngine) {
    sharedSuggestionEngine = new SmartSearchEngine(MOCK_DATA);
  }
  return sharedSuggestionEngine;
}

function getShortTypeLabel(item: ContentItem): string {
  if (item.videos && item.videos.length > 0) return `Series (${item.videos.length})`;
  switch (item.type) {
    case 'pdf':
      return 'PDF';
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
}

export function SearchBar({
  initialQuery = '',
  onSearch,
  isSearching = false,
  inputId,
}: SearchBarProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showDiacriticsPad, setShowDiacriticsPad] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const ARABIC_DIACRITICS = [
    { char: 'َ', label: 'Fatḥah' },
    { char: 'ُ', label: 'Ḍammah' },
    { char: 'ِ', label: 'Kasrah' },
    { char: 'ْ', label: 'Sukūn' },
    { char: 'ّ', label: 'Shaddah' },
    { char: 'ً', label: 'Tanwīn Fatḥ' },
    { char: 'ٌ', label: 'Tanwīn Ḍamm' },
    { char: 'ٍ', label: 'Tanwīn Kasr' },
    { char: 'ـ', label: 'Kashīdah' },
    { char: 'ء', label: 'Hamzah' },
    { char: 'آ', label: 'Alif Maddah' },
    { char: 'إ', label: 'Hamzah Below' },
    { char: 'أ', label: 'Hamzah Above' },
  ];

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const savedSearches = localStorage.getItem('recentSearches');
    if (savedSearches) {
      try {
        setRecentSearches(JSON.parse(savedSearches));
      } catch {
        console.error('Failed to parse recent searches');
      }
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
        setShowDiacriticsPad(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Instant smart suggestions as the user types
  const liveSuggestions = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return [];
    return getSuggestionEngine()
      .search(trimmed, 5)
      .map((match) => match.item);
  }, [searchQuery]);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchQuery]);

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const newRecent = [
        trimmed,
        ...prev.filter((q) => q.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 5);
      localStorage.setItem('recentSearches', JSON.stringify(newRecent));
      return newRecent;
    });
  };

  const handleSearch = (queryToSearch = searchQuery) => {
    const trimmed = queryToSearch.trim();
    if (!trimmed) {
      if (onSearch) onSearch('');
      return;
    }

    saveRecentSearch(trimmed);
    setIsSearchFocused(false);
    setShowDiacriticsPad(false);

    if (onSearch) {
      onSearch(trimmed);
    } else {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleSelectSuggestion = (item: ContentItem) => {
    saveRecentSearch(searchQuery.trim() || item.title);
    setIsSearchFocused(false);
    setShowDiacriticsPad(false);
    navigate(getItemPath(item));
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    if (onSearch) onSearch('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsSearchFocused(false);
      setShowDiacriticsPad(false);
      return;
    }

    if (liveSuggestions.length > 0 && isSearchFocused && !showDiacriticsPad) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev < liveSuggestions.length - 1 ? prev + 1 : 0));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : liveSuggestions.length - 1));
        return;
      }
      if (e.key === 'Enter' && highlightedIndex >= 0 && liveSuggestions[highlightedIndex]) {
        e.preventDefault();
        handleSelectSuggestion(liveSuggestions[highlightedIndex]);
        return;
      }
    }

    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const insertDiacritic = (char: string) => {
    if (inputRef.current) {
      const start = inputRef.current.selectionStart ?? searchQuery.length;
      const end = inputRef.current.selectionEnd ?? searchQuery.length;
      const updated = searchQuery.slice(0, start) + char + searchQuery.slice(end);
      setSearchQuery(updated);
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.setSelectionRange(start + char.length, start + char.length);
        }
      }, 0);
    } else {
      setSearchQuery((prev) => prev + char);
    }
  };

  const showLiveDropdown =
    isSearchFocused && !showDiacriticsPad && searchQuery.trim().length >= 2 && liveSuggestions.length > 0;
  const showRecentDropdown =
    isSearchFocused && !showDiacriticsPad && searchQuery.trim().length < 2 && recentSearches.length > 0;

  return (
    <div ref={searchContainerRef} className="w-full relative z-30">
      <div className="flex items-stretch border border-[#D8D8D8] focus-within:border-[#222222] bg-white rounded-[2px] transition-colors min-h-[44px]">
        <div className="pl-3 sm:pl-3.5 flex items-center pointer-events-none text-[#666666]">
          <Search className="h-4 w-4" />
        </div>
        <input
          id={inputId}
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsSearchFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search treatises, āthār, scholars…"
          className="flex-1 min-w-0 px-2.5 sm:px-3 py-2.5 bg-transparent text-[#292929] text-base sm:text-sm placeholder-[#888888] focus:outline-none"
          autoComplete="off"
        />

        <div className="flex items-center gap-0.5 sm:gap-1 pr-1 py-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowDiacriticsPad((prev) => !prev)}
            className={`min-h-[36px] min-w-[36px] px-2 py-1.5 text-sm sm:text-xs rounded-[2px] transition-colors cursor-pointer font-arabic touch-manipulation flex items-center justify-center ${
              showDiacriticsPad
                ? 'bg-[#222222] text-[#B2A07A]'
                : 'text-[#666666] hover:text-[#222222] hover:bg-[#F8F8F8]'
            }`}
            title="Arabic Harakāt & Tashkeel Toolbar (لوحة التشكيل)"
            aria-label="Toggle Arabic diacritics keyboard"
          >
            َـِـُ
          </button>

          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#666666] hover:text-[#222222] hover:bg-[#F8F8F8] rounded-[2px] transition-colors cursor-pointer touch-manipulation"
              aria-label="Clear search"
            >
              <X className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSearch()}
            disabled={isSearching || !searchQuery.trim()}
            className="flex items-center justify-center gap-1.5 min-h-[36px] px-3 sm:px-4 py-1.5 bg-[#222222] hover:bg-[#333333] text-white rounded-[2px] disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-semibold text-xs uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap touch-manipulation"
            aria-label="Submit search"
          >
            {isSearching ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4 sm:hidden text-[#B2A07A]" />
            )}
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </div>

      {/* Arabic Diacritics Toolbar */}
      {showDiacriticsPad && (
        <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-white border border-[#E5E5E5] rounded-[2px] shadow-md z-50">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#EEEEEE] text-[11px] text-[#666666] font-medium">
            <span>Arabic Tashkeel &amp; Diacritics (انقر لإدراج الحركات)</span>
            <button
              type="button"
              onClick={() => setShowDiacriticsPad(false)}
              className="text-[#666666] hover:text-[#222222] p-0.5 cursor-pointer"
              aria-label="Close diacritics pad"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 font-arabic" dir="rtl">
            {ARABIC_DIACRITICS.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => insertDiacritic(item.char)}
                title={item.label}
                className="w-8 h-8 rounded-[2px] bg-[#F8F8F8] hover:bg-[#222222] hover:text-white border border-[#E5E5E5] text-lg text-[#222222] flex items-center justify-center transition-colors cursor-pointer"
              >
                {item.char}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live Smart Suggestions Dropdown */}
      {showLiveDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E5E5E5] rounded-[2px] shadow-md overflow-hidden flex flex-col text-left z-50 max-h-[60dvh] overflow-y-auto">
          <div className="px-4 py-2 bg-[#F8F8F8] border-b border-[#E5E5E5] text-[11px] font-semibold text-[#666666] uppercase tracking-[0.1em]">
            Matching Publications
          </div>
          {liveSuggestions.map((item, idx) => {
            const isHighlighted = idx === highlightedIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSuggestion(item)}
                onMouseEnter={() => setHighlightedIndex(idx)}
                className={`flex flex-col gap-0.5 w-full px-4 py-2.5 text-left transition-colors cursor-pointer border-b border-[#F2F2F2] ${
                  isHighlighted ? 'bg-[#F8F8F8]' : 'hover:bg-[#F8F8F8]'
                }`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8E7B55]">
                  {item.category} &middot; {getShortTypeLabel(item)}
                </span>
                <span className="text-sm font-semibold text-[#222222] line-clamp-1">
                  {toCurlyQuotes(item.title)}
                </span>
                {(item.author || item.citation) && (
                  <span className="text-xs text-[#666666] line-clamp-1">
                    {toCurlyQuotes(item.author || item.citation || '')}
                  </span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleSearch()}
            className="flex items-center justify-between w-full px-4 py-2.5 bg-[#F8F8F8] hover:bg-[#F0F0F0] text-xs font-semibold text-[#222222] transition-colors cursor-pointer"
          >
            <span className="truncate">See all results for “{searchQuery.trim()}”</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#8E7B55] shrink-0 ml-2" />
          </button>
        </div>
      )}

      {/* Recent Searches Dropdown */}
      {showRecentDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E5E5E5] rounded-[2px] shadow-md overflow-hidden flex flex-col text-left z-50">
          <div className="px-4 py-2 bg-[#F8F8F8] border-b border-[#E5E5E5] text-[11px] font-semibold text-[#666666] uppercase tracking-[0.1em]">
            Recent Searches
          </div>
          {recentSearches.map((term, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setSearchQuery(term);
                handleSearch(term);
              }}
              className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-[#F8F8F8] transition-colors text-[#292929] text-sm text-left cursor-pointer border-b border-[#F2F2F2] last:border-b-0"
            >
              <Clock className="w-3.5 h-3.5 text-[#8E7B55] shrink-0" />
              <span className="truncate">{term}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
