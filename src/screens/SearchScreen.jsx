import { useState, useMemo } from 'react';
import { GENRE_LIST, LANGUAGE_LABELS, PAGE_SIZE } from '../constants/index.js';
import { INITIAL_CATALOG } from '../data/catalog.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { useTmdbSearch } from '../hooks/useTmdbCatalog.js';
import { isTmdbEnabled } from '../services/dataSources.js';
import SvgIcon from '../components/common/SvgIcon.jsx';
import ContentCard from '../components/cards/ContentCard.jsx';

const SEARCH_TYPES = [
  { id: 'all', label: 'All' },
  { id: 'movie', label: 'Movies' },
  { id: 'series', label: 'TV Series' },
  { id: 'documentary', label: 'Docs' },
];

const SearchScreen = ({
  familySafeMode,
  availabilityMap,
  subscribedProviders,
  watchlistIds,
  onToggleWatchlist,
  onOpenTitleDetail,
  onPlayDirect,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 250);
  const [searchType, setSearchType] = useState('all');
  const [searchGenre, setSearchGenre] = useState('ALL');
  const [searchYear, setSearchYear] = useState('');
  const [searchLanguage, setSearchLanguage] = useState('ALL');
  const [searchMinRating, setSearchMinRating] = useState(0);
  const [searchSortBy, setSearchSortBy] = useState('popularity');
  const [searchMySubsOnly, setSearchMySubsOnly] = useState(false);
  const [searchPage, setSearchPage] = useState(1);
  const [tmdbSearchPage, setTmdbSearchPage] = useState(1);

  const tmdbOn = isTmdbEnabled();

  const { items: tmdbItems, totalPages: tmdbTotalPages, loading: tmdbLoading } = useTmdbSearch(
    tmdbOn ? debouncedSearchQuery : '',
    tmdbSearchPage
  );

  const filteredSearchItems = useMemo(() => {
    const baseItems = tmdbOn && debouncedSearchQuery.trim() ? tmdbItems : INITIAL_CATALOG;

    const filtered = baseItems.filter((item) => {
      if (familySafeMode && item.contentRating === 'R') return false;
      if (!tmdbOn || !debouncedSearchQuery.trim()) {
        if (debouncedSearchQuery.trim()) {
          const q = debouncedSearchQuery.toLowerCase();
          const match =
            item.title.toLowerCase().includes(q) ||
            (item.synopsis || '').toLowerCase().includes(q) ||
            (item.genres || []).some((g) => g.toLowerCase().includes(q));
          if (!match) return false;
        }
      }
      if (searchType !== 'all') {
        const mapped = searchType === 'series' ? 'series' : searchType;
        if (item.type !== mapped) return false;
      }
      if (searchGenre !== 'ALL' && !(item.genres || []).includes(searchGenre)) return false;
      if (searchYear.trim() && String(item.releaseYear) !== searchYear.trim()) return false;
      if (searchLanguage !== 'ALL' && item.originalLanguage !== searchLanguage) return false;
      if (searchMinRating > 0 && item.rating < searchMinRating) return false;
      if (searchMySubsOnly) {
        const offers = availabilityMap[item.id]?.offers || [];
        const hasMySub = offers.some(
          (o) => o.access_type === 'subscription' && subscribedProviders.includes(o.provider_id)
        );
        if (!hasMySub) return false;
      }
      return true;
    });

    if (!tmdbOn || !debouncedSearchQuery.trim()) {
      return [...filtered].sort((a, b) => {
        if (searchSortBy === 'rating') return b.rating - a.rating;
        if (searchSortBy === 'year') return b.releaseYear - a.releaseYear;
        return (b.popularity || 0) - (a.popularity || 0);
      });
    }
    return filtered;
  }, [
    tmdbOn,
    tmdbItems,
    familySafeMode,
    debouncedSearchQuery,
    searchType,
    searchGenre,
    searchYear,
    searchLanguage,
    searchMinRating,
    searchSortBy,
    searchMySubsOnly,
    availabilityMap,
    subscribedProviders,
  ]);

  const totalSearchPages =
    tmdbOn && debouncedSearchQuery.trim()
      ? tmdbTotalPages
      : Math.max(1, Math.ceil(filteredSearchItems.length / PAGE_SIZE));

  const paginatedSearchItems = useMemo(() => {
    if (tmdbOn && debouncedSearchQuery.trim()) return filteredSearchItems;
    const safePage = Math.min(searchPage, totalSearchPages);
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSearchItems.slice(start, start + PAGE_SIZE);
  }, [filteredSearchItems, searchPage, totalSearchPages, tmdbOn, debouncedSearchQuery]);

  const resetPage = () => {
    setSearchPage(1);
    setTmdbSearchPage(1);
  };

  const clearAll = () => {
    setSearchQuery('');
    setSearchType('all');
    setSearchGenre('ALL');
    setSearchYear('');
    setSearchLanguage('ALL');
    setSearchMinRating(0);
    setSearchSortBy('popularity');
    setSearchMySubsOnly(false);
    resetPage();
  };

  const hasActiveFilters =
    searchQuery ||
    searchType !== 'all' ||
    searchGenre !== 'ALL' ||
    searchYear ||
    searchLanguage !== 'ALL' ||
    searchMinRating > 0 ||
    searchMySubsOnly;

  return (
    <div className="space-y-6 px-4 sm:px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Explore &amp; Search</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Filter by format, genre, language, rating, or titles included in your subscriptions.
          </p>
        </div>
        <span className="text-xs font-medium text-zinc-400 tabular-nums">
          {tmdbLoading ? 'Searching…' : `${filteredSearchItems.length} title${filteredSearchItems.length === 1 ? '' : 's'}`}
        </span>
      </div>

      {/* Search + Type Segmented Control */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <SvgIcon name="search" className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              resetPage();
            }}
            placeholder="Search movies, TV shows, genres, or keywords..."
            aria-label="Search movies and TV shows"
            className="w-full min-h-[46px] rounded-2xl bg-[#121216] border border-white/10 focus:border-white/30 pl-11 pr-10 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                resetPage();
              }}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
            >
              <SvgIcon name="x" className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-[#121216] border border-white/[0.08] gap-1 self-start">
          {SEARCH_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSearchType(t.id);
                resetPage();
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                searchType === t.id
                  ? 'bg-white text-black shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <select
          value={searchGenre}
          onChange={(e) => {
            setSearchGenre(e.target.value);
            resetPage();
          }}
          aria-label="Filter by Genre"
          className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] focus:border-white/25 px-3 py-2 text-xs text-zinc-200 outline-none"
        >
          <option value="ALL">All Genres</option>
          {GENRE_LIST.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <input
          type="number"
          value={searchYear}
          onChange={(e) => {
            setSearchYear(e.target.value);
            resetPage();
          }}
          placeholder="Year (e.g. 2026)"
          aria-label="Filter by Release Year"
          className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] focus:border-white/25 px-3 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
        />

        <select
          value={searchLanguage}
          onChange={(e) => {
            setSearchLanguage(e.target.value);
            resetPage();
          }}
          aria-label="Filter by Original Language"
          className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] focus:border-white/25 px-3 py-2 text-xs text-zinc-200 outline-none"
        >
          <option value="ALL">All Languages</option>
          {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
            <option key={code} value={code}>
              {label} ({code})
            </option>
          ))}
        </select>

        <select
          value={searchMinRating}
          onChange={(e) => {
            setSearchMinRating(Number(e.target.value));
            resetPage();
          }}
          aria-label="Filter by Minimum Rating"
          className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] focus:border-white/25 px-3 py-2 text-xs text-zinc-200 outline-none"
        >
          <option value={0}>Any Rating</option>
          <option value={7}>Rating 7.0+</option>
          <option value={8}>Rating 8.0+</option>
          <option value={8.5}>Rating 8.5+</option>
        </select>

        <select
          value={searchSortBy}
          onChange={(e) => {
            setSearchSortBy(e.target.value);
            resetPage();
          }}
          aria-label="Sort Results"
          className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] focus:border-white/25 px-3 py-2 text-xs text-zinc-200 outline-none"
        >
          <option value="popularity">Sort: Popularity</option>
          <option value="rating">Sort: Highest Rated</option>
          <option value="year">Sort: Newest Year</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchMySubsOnly((v) => !v);
            resetPage();
          }}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            searchMySubsOnly
              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
              : 'bg-[#121216] border-white/[0.08] text-zinc-300 hover:bg-[#18181d]'
          }`}
        >
          {searchMySubsOnly ? '✓ My Subs Only' : 'My Subs Only'}
        </button>
      </div>

      {/* Popular chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Quick Picks:</span>
        {['Orbital', 'RRR', 'Thriller', 'Family', 'Science Fiction'].map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              setSearchQuery(chip);
              resetPage();
            }}
            className="min-h-[34px] px-3 py-1 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/[0.07] text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            {chip}
          </button>
        ))}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="min-h-[34px] px-3 py-1 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-xs font-semibold text-rose-200 transition-colors cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Results */}
      {paginatedSearchItems.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#121216] border border-white/[0.07] text-center space-y-3">
          <h3 className="text-base font-bold text-white">No Matching Titles Found</h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Try adjusting your search query, minimum rating, language, or subscription filter.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white text-black text-xs font-bold cursor-pointer hover:bg-zinc-200 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {paginatedSearchItems.map((item) => (
              <ContentCard
                key={item.id}
                item={item}
                isSaved={watchlistIds.includes(item.id)}
                onToggleWatchlist={onToggleWatchlist}
                onOpenDetail={onOpenTitleDetail}
                availability={availabilityMap[item.id]}
                subscribedProviders={subscribedProviders}
                onPlayDirect={onPlayDirect}
              />
            ))}
          </div>

          {totalSearchPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={searchPage <= 1}
                onClick={() => setSearchPage((p) => Math.max(1, p - 1))}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#121216] hover:bg-[#18181d] border border-white/[0.08] disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs font-semibold text-zinc-300 tabular-nums">
                Page {searchPage} of {totalSearchPages}
              </span>
              <button
                type="button"
                disabled={searchPage >= totalSearchPages}
                onClick={() => setSearchPage((p) => Math.min(totalSearchPages, p + 1))}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#121216] hover:bg-[#18181d] border border-white/[0.08] disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchScreen;
